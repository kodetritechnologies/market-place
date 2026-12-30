import { AppError } from '../../constants/messages.js';
import { env } from '../../config/env.js';
import { PLATFORM_ROLES } from '../../constants/roles.js';
import { sha256Hex, timingSafeEqualHex } from '../../helpers/token.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import { authenticateUserCredentials, issueSessionTokens, revokeSession } from '../common/session.service.js';
import { requestOtpCode } from '../frontend/auth.service.js';

function assertAdminRole(role?: string | null) {
  if (role !== PLATFORM_ROLES.SUPER_ADMIN && role !== PLATFORM_ROLES.PLATFORM_OPS) {
    throw AppError.forbidden('Admin console access requires platform administrator privileges');
  }
}

export async function loginAdmin(params: {
  identifier: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}) {
  const user = await authenticateUserCredentials(params.identifier, params.password);
  assertAdminRole(user.platform_role);

  return issueSessionTokens({
    user,
    activeOrganizationId: null,
    userAgent: params.userAgent,
    ipAddress: params.ipAddress,
  });
}

export async function requestAdminOtp(identifier: string) {
  const normalized = identifier.includes('@') ? identifier.trim().toLowerCase() : identifier.trim();
  const user = await col('users').findOne({
    $or: [{ email: normalized.toLowerCase() }, { mobile: normalized }],
  });
  if (!user) throw AppError.notFound('Admin account not found');
  assertAdminRole(user.platform_role);
  if (user.status !== 'active') throw AppError.forbidden('Admin account is not active');

  return requestOtpCode({
    target: normalized,
    channel: normalized.includes('@') ? 'email' : 'mobile',
    purpose: 'login',
    userId: user._id,
  });
}

export async function verifyAdminOtp(params: {
  identifier: string;
  code: string;
  userAgent?: string;
  ipAddress?: string;
}) {
  const normalized = params.identifier.includes('@')
    ? params.identifier.trim().toLowerCase()
    : params.identifier.trim();

  const user = await col('users').findOne({
    $or: [{ email: normalized.toLowerCase() }, { mobile: normalized }],
  });
  if (!user) throw AppError.notFound('Admin account not found');
  assertAdminRole(user.platform_role);
  if (user.status !== 'active') throw AppError.forbidden('Admin account is not active');

  const record = await col('otp_verifications').findOne(
    { target: normalized, purpose: 'login', verified_at: null, expires_at: { $gt: new Date() } },
    { sort: { created_at: -1 } }
  );
  if (!record) throw AppError.badRequest('No active OTP found or OTP expired');
  if (record.attempts >= 5) throw AppError.tooManyRequests('Maximum OTP verification attempts exceeded');

  const isDevBypass = env.NODE_ENV !== 'production' && params.code === '123456';
  const expectedHash = sha256Hex(params.code);
  if (!isDevBypass && !timingSafeEqualHex(record.code_hash, expectedHash)) {
    await col('otp_verifications').updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
    throw AppError.badRequest('Invalid OTP code');
  }

  await col('otp_verifications').updateOne({ _id: record._id }, { $set: { verified_at: new Date() } });

  return issueSessionTokens({
    user,
    activeOrganizationId: null,
    userAgent: params.userAgent,
    ipAddress: params.ipAddress,
  });
}

export async function getAdminProfile(auth: AuthContext) {
  const user = await col('users').findOne({ _id: auth.userId }, { projection: { password_hash: 0 } });
  if (!user) throw AppError.notFound('Admin account not found');
  return {
    id: user._id.toHexString(),
    full_name: user.full_name,
    email: user.email,
    mobile: user.mobile,
    platform_role: user.platform_role,
    permissions: auth.permissions,
    status: user.status,
  };
}

export async function logoutAdmin(auth?: AuthContext, refreshToken?: string | null) {
  return revokeSession({ sessionId: auth?.sessionId ?? null, refreshToken });
}
