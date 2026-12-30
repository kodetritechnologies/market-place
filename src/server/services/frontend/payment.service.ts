import { ObjectId } from 'mongodb';
import { withTransaction } from '../../config/database.js';
import { AppError } from '../../constants/messages.js';
import { parseObjectId } from '../../helpers/objectId.helper.js';
import { generateCode } from '../../helpers/slug.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import {
  computeGatewaySignature,
  createGatewayOrder,
  getPaymentGatewayConfig,
  verifyGatewaySignature,
  verifyWebhookSignature,
} from '../common/payment.service.js';
import { createNotification } from '../common/notification.service.js';

export async function initiatePaymentOrder(
  auth: AuthContext,
  input: {
    booking_id?: string;
    subscription_id?: string;
    payment_type: 'advance' | 'balance' | 'full' | 'subscription' | 'featured_listing' | 'lead_pack';
    amount_paise?: number;
    idempotency_key: string;
  }
) {
  const existing = await col('payments').findOne({
    customer_user_id: auth.userId,
    idempotency_key: input.idempotency_key,
  });
  if (existing) return existing;

  let amountPaise = input.amount_paise ?? 0;
  let bookingObjId: ObjectId | null = null;
  let vendorId: ObjectId | null = null;
  let subscriptionObjId: ObjectId | null = null;

  if (input.booking_id) {
    bookingObjId = parseObjectId(input.booking_id, 'booking_id');
    const booking = await col('bookings').findOne({ _id: bookingObjId });
    if (!booking) throw AppError.notFound('Booking not found');
    vendorId = booking.vendor_id;

    if (!input.amount_paise) {
      if (input.payment_type === 'advance') {
        amountPaise = booking.price_snapshot.advance_required_paise || Math.floor(booking.payment_summary.balance_paise * 0.3);
      } else {
        amountPaise = booking.payment_summary.balance_paise;
      }
    }
  } else if (input.subscription_id) {
    subscriptionObjId = parseObjectId(input.subscription_id, 'subscription_id');
    const sub = await col('subscriptions').findOne({ _id: subscriptionObjId });
    if (!sub) throw AppError.notFound('Subscription not found');
    amountPaise = input.amount_paise ?? sub.price_paise;
    vendorId = sub.vendor_id;
  }

  if (amountPaise <= 0) throw AppError.badRequest('Payment amount must be positive in paise');

  const receipt = generateCode('RCPT');
  const gwOrder = await createGatewayOrder({ amountPaise, receipt });
  const now = new Date();

  const paymentDoc = {
    _id: new ObjectId(),
    booking_id: bookingObjId,
    subscription_id: subscriptionObjId,
    customer_user_id: auth.userId,
    vendor_id: vendorId,
    amount_paise: amountPaise,
    currency: 'INR' as const,
    gateway: gwOrder.gateway,
    gateway_order_id: gwOrder.gateway_order_id,
    payment_status: 'created' as const,
    payment_type: input.payment_type,
    idempotency_key: input.idempotency_key,
    receipt_number: receipt,
    created_at: now,
    updated_at: now,
  };

  await col('payments').insertOne(paymentDoc);
  return {
    payment: paymentDoc,
    checkout: gwOrder,
  };
}

async function settleVerifiedPaymentTransaction(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}) {
  const payment = await col('payments').findOne({ gateway_order_id: params.orderId });
  if (!payment) throw AppError.notFound('Payment order not found');

  if (payment.payment_status === 'verified') {
    return { payment, already_verified: true };
  }

  const valid = await verifyGatewaySignature({
    orderId: params.orderId,
    paymentId: params.paymentId,
    signature: params.signature,
    gateway: payment.gateway,
  });

  if (!valid) {
    await col('payments').updateOne(
      { _id: payment._id },
      { $set: { payment_status: 'failed', updated_at: new Date() } }
    );
    throw AppError.badRequest('Invalid payment gateway HMAC signature');
  }

  const now = new Date();
  await withTransaction(async (session) => {
    await col('payments').updateOne(
      { _id: payment._id },
      {
        $set: {
          gateway_payment_id: params.paymentId,
          gateway_signature: params.signature,
          payment_status: 'verified',
          verified_at: now,
          updated_at: now,
        },
      },
      { session }
    );

    if (payment.booking_id) {
      const booking = await col('bookings').findOne({ _id: payment.booking_id }, { session });
      if (booking) {
        const newPaid = booking.payment_summary.paid_paise + payment.amount_paise;
        const newBalance = Math.max(0, booking.payment_summary.total_paise - newPaid);
        const shouldConfirm = ['requested', 'awaiting_vendor', 'accepted', 'awaiting_payment'].includes(booking.booking_status);
        const nextStatus = shouldConfirm ? 'confirmed' : booking.booking_status;

        await col('bookings').updateOne(
          { _id: booking._id },
          {
            $set: {
              'payment_summary.paid_paise': newPaid,
              'payment_summary.balance_paise': newBalance,
              booking_status: nextStatus,
              ...(shouldConfirm && !booking.confirmed_at ? { confirmed_at: now } : {}),
              updated_at: now,
            },
          },
          { session }
        );

        if (shouldConfirm) {
          await col('availability_slots').updateOne(
            { booking_id: booking._id },
            { $set: { status: 'confirmed', expires_at: null, updated_at: now } },
            { session }
          );
          await col('booking_status_history').insertOne(
            {
              _id: new ObjectId(),
              booking_id: booking._id,
              previous_status: booking.booking_status,
              new_status: 'confirmed',
              changed_by: payment.customer_user_id,
              reason: `Confirmed via verified payment ${params.paymentId}`,
              created_at: now,
            },
            { session }
          );
        }

        // Accrue platform commission ledger once upon first confirmed payment
        const existingCommission = await col('commissions').findOne({ booking_id: booking._id }, { session });
        if (!existingCommission) {
          await col('commissions').insertOne(
            {
              _id: new ObjectId(),
              booking_id: booking._id,
              vendor_id: booking.vendor_id,
              gross_amount_paise: booking.payment_summary.total_paise,
              commission_rate_bps: booking.payment_summary.commission_rate_bps,
              commission_amount_paise: booking.payment_summary.commission_paise,
              tax_amount_paise: booking.price_snapshot.tax_paise,
              net_payable_paise: booking.payment_summary.vendor_net_payable_paise,
              status: 'accrued',
              created_at: now,
              updated_at: now,
            },
            { session }
          );
        }

        // Issue invoice document
        const [vendor, customer] = await Promise.all([
          col('vendor_profiles').findOne({ _id: booking.vendor_id }, { session }),
          col('users').findOne({ _id: booking.customer_user_id }, { session }),
        ]);

        await col('invoices').insertOne(
          {
            _id: new ObjectId(),
            booking_id: booking._id,
            payment_id: payment._id,
            invoice_number: generateCode('INV'),
            issuer: { name: vendor?.display_name ?? 'AAYOJAN Vendor' },
            recipient: { name: customer?.full_name ?? 'Customer', email: customer?.email },
            line_items: [
              {
                label: `${booking.price_snapshot.service_title} (${payment.payment_type})`,
                amount_paise: payment.amount_paise,
              },
            ],
            tax_details: {
              taxable_paise: booking.price_snapshot.base_price_paise,
              gst_paise: booking.price_snapshot.tax_paise,
            },
            total_amount_paise: payment.amount_paise,
            issued_at: now,
          },
          { session }
        );

        if (vendor) {
          await createNotification({
            userId: vendor.owner_user_id,
            type: 'payment_verified',
            title: `Payment verified for ${booking.booking_number}`,
            message: `Received Rs ${(payment.amount_paise / 100).toLocaleString('en-IN')} (${payment.payment_type}).`,
            referenceType: 'booking',
            referenceId: booking._id,
          });
        }
      }
    } else if (payment.subscription_id) {
      await col('subscriptions').updateOne(
        { _id: payment.subscription_id },
        { $set: { status: 'active', updated_at: now } },
        { session }
      );
    }
  });

  return { payment: await col('payments').findOne({ _id: payment._id }), already_verified: false };
}

export async function verifyClientPayment(input: {
  gateway_order_id: string;
  gateway_payment_id: string;
  gateway_signature: string;
}) {
  return settleVerifiedPaymentTransaction({
    orderId: input.gateway_order_id,
    paymentId: input.gateway_payment_id,
    signature: input.gateway_signature,
  });
}

export async function completeSandboxTestPayment(orderId: string) {
  const cfg = await getPaymentGatewayConfig();
  if (cfg.mode !== 'sandbox') {
    throw AppError.forbidden('Sandbox payment helper is only enabled when payment gateway mode is sandbox');
  }
  const payment = await col('payments').findOne({ gateway_order_id: orderId });
  if (!payment) throw AppError.notFound('Payment order not found');
  const fakePaymentId = `pay_sbx_${Date.now()}`;
  const sig = await computeGatewaySignature(orderId, fakePaymentId, payment.gateway);
  return settleVerifiedPaymentTransaction({ orderId, paymentId: fakePaymentId, signature: sig });
}

export async function handlePaymentWebhook(rawBody: string, headerSignature: string, payload: any) {
  if (!(await verifyWebhookSignature(rawBody, headerSignature))) {
    throw AppError.forbidden('Invalid webhook signature');
  }
  const entity = payload?.payload?.payment?.entity;
  if (entity?.order_id && entity?.id && payload?.event === 'payment.captured') {
    const payment = await col('payments').findOne({ gateway_order_id: entity.order_id });
    if (payment) {
      const sig = await computeGatewaySignature(entity.order_id, entity.id, payment.gateway);
      return settleVerifiedPaymentTransaction({ orderId: entity.order_id, paymentId: entity.id, signature: sig });
    }
  }
  return { processed: true };
}

export async function listBookingPayments(bookingId: string) {
  const id = parseObjectId(bookingId, 'bookingId');
  const [payments, invoices, refunds] = await Promise.all([
    col('payments').find({ booking_id: id }).sort({ created_at: -1 }).toArray(),
    col('invoices').find({ booking_id: id }).sort({ issued_at: -1 }).toArray(),
    col('refunds').find({ booking_id: id }).sort({ created_at: -1 }).toArray(),
  ]);
  return { payments, invoices, refunds };
}

export async function requestBookingRefund(
  auth: AuthContext,
  input: { payment_id: string; refund_amount_paise: number; reason: string }
) {
  const paymentObjId = parseObjectId(input.payment_id, 'payment_id');
  const payment = await col('payments').findOne({ _id: paymentObjId, payment_status: 'verified' });
  if (!payment || !payment.booking_id) {
    throw AppError.notFound('Verified booking payment not found');
  }
  if (input.refund_amount_paise > payment.amount_paise) {
    throw AppError.badRequest('Refund amount cannot exceed original paid amount');
  }

  const now = new Date();
  const refundDoc = {
    _id: new ObjectId(),
    payment_id: payment._id,
    booking_id: payment.booking_id,
    refund_amount_paise: input.refund_amount_paise,
    reason: input.reason,
    refund_status: 'processed' as const,
    gateway_refund_id: `rfnd_${Date.now()}`,
    initiated_by: auth.userId,
    processed_at: now,
    created_at: now,
  };

  await col('refunds').insertOne(refundDoc);
  await col('bookings').updateOne(
    { _id: payment.booking_id },
    { $inc: { 'payment_summary.refunded_paise': input.refund_amount_paise }, $set: { updated_at: now } }
  );

  return refundDoc;
}
