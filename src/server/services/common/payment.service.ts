import crypto from 'node:crypto';
import { env } from '../../config/env.js';
import { hmacSha256Hex, timingSafeEqualHex } from '../../helpers/token.helper.js';
import { col } from '../../models/collections.js';

export interface PaymentGatewayConfig {
  mode: 'sandbox' | 'razorpay';
  keyId: string;
  keySecret: string;
  webhookSecret: string;
}

export async function getPaymentGatewayConfig(): Promise<PaymentGatewayConfig> {
  const docs = await col('platform_settings')
    .find({
      key: {
        $in: [
          'payment_gateway_mode',
          'razorpay_key_id',
          'razorpay_key_secret',
          'razorpay_webhook_secret',
        ],
      },
    })
    .toArray();

  const map = new Map<string, unknown>();
  for (const d of docs) {
    map.set(d.key, d.value);
  }

  const mode = map.get('payment_gateway_mode') === 'razorpay' ? 'razorpay' : 'sandbox';
  return {
    mode,
    keyId: String(map.get('razorpay_key_id') ?? '').trim(),
    keySecret: String(map.get('razorpay_key_secret') ?? '').trim(),
    webhookSecret: String(map.get('razorpay_webhook_secret') ?? '').trim(),
  };
}

export async function getGatewaySigningSecret(gateway: 'sandbox' | 'razorpay'): Promise<string> {
  if (gateway === 'razorpay') {
    const cfg = await getPaymentGatewayConfig();
    if (cfg.keySecret) return cfg.keySecret;
  }
  return env.JWT_REFRESH_SECRET;
}

export async function createGatewayOrder(params: { amountPaise: number; receipt: string }) {
  const cfg = await getPaymentGatewayConfig();
  const gateway: 'sandbox' | 'razorpay' = cfg.mode;
  const orderId = `order_${crypto.randomBytes(8).toString('hex')}`;
  return {
    gateway,
    gateway_order_id: orderId,
    amount_paise: params.amountPaise,
    currency: 'INR' as const,
    receipt: params.receipt,
    key_id: cfg.keyId || 'rzp_sandbox_AAYOJAN',
  };
}

export async function computeGatewaySignature(
  orderId: string,
  paymentId: string,
  gateway: 'sandbox' | 'razorpay'
): Promise<string> {
  const secret = await getGatewaySigningSecret(gateway);
  return hmacSha256Hex(`${orderId}|${paymentId}`, secret);
}

export async function verifyGatewaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  gateway: 'sandbox' | 'razorpay';
}): Promise<boolean> {
  const expected = await computeGatewaySignature(params.orderId, params.paymentId, params.gateway);
  return timingSafeEqualHex(expected, params.signature);
}

export async function verifyWebhookSignature(rawBody: string, headerSignature: string): Promise<boolean> {
  const cfg = await getPaymentGatewayConfig();
  if (!cfg.webhookSecret) return false;
  const expected = hmacSha256Hex(rawBody, cfg.webhookSecret);
  return timingSafeEqualHex(expected, headerSignature);
}
