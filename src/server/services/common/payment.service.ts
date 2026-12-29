import crypto from 'node:crypto';
import { env } from '../../config/env.js';
import { hmacSha256Hex, timingSafeEqualHex } from '../../helpers/token.helper.js';

export function getGatewaySigningSecret(gateway: 'sandbox' | 'razorpay'): string {
  if (gateway === 'razorpay' && env.RAZORPAY_KEY_SECRET) {
    return env.RAZORPAY_KEY_SECRET;
  }
  return env.JWT_REFRESH_SECRET;
}

export function createGatewayOrder(params: { amountPaise: number; receipt: string }) {
  const gateway: 'sandbox' | 'razorpay' = env.PAYMENT_GATEWAY_MODE === 'razorpay' ? 'razorpay' : 'sandbox';
  const orderId = `order_${crypto.randomBytes(8).toString('hex')}`;
  return {
    gateway,
    gateway_order_id: orderId,
    amount_paise: params.amountPaise,
    currency: 'INR' as const,
    receipt: params.receipt,
    key_id: env.RAZORPAY_KEY_ID || 'rzp_sandbox_sarthak',
  };
}

export function computeGatewaySignature(orderId: string, paymentId: string, gateway: 'sandbox' | 'razorpay'): string {
  const secret = getGatewaySigningSecret(gateway);
  return hmacSha256Hex(`${orderId}|${paymentId}`, secret);
}

export function verifyGatewaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  gateway: 'sandbox' | 'razorpay';
}): boolean {
  const expected = computeGatewaySignature(params.orderId, params.paymentId, params.gateway);
  return timingSafeEqualHex(expected, params.signature);
}

export function verifyWebhookSignature(rawBody: string, headerSignature: string): boolean {
  const expected = hmacSha256Hex(rawBody, env.RAZORPAY_WEBHOOK_SECRET);
  return timingSafeEqualHex(expected, headerSignature);
}
