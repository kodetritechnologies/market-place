import crypto from 'node:crypto';
import { ObjectId } from 'mongodb';
import { AppError } from '../../constants/messages.js';
import { env } from '../../config/env.js';
import { ORG_ROLES, PLATFORM_ROLES } from '../../constants/roles.js';
import { parseObjectId } from '../../helpers/objectId.helper.js';
import { hashPassword } from '../../helpers/password.helper.js';
import { uniqueSlug } from '../../helpers/slug.helper.js';
import { generateNumericOtp, sha256Hex, timingSafeEqualHex } from '../../helpers/token.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import { sendTransactionalEmail } from '../common/email.service.js';
import {
  authenticateUserCredentials,
  issueSessionTokens,
  revokeSession,
  rotateRefreshToken,
} from '../common/session.service.js';

export async function registerUser(params: {
  full_name: string;
  email: string;
  mobile: string;
  password?: string;
  account_type: 'customer_individual' | 'customer_business' | 'individual_vendor' | 'vendor_company';
  organization_name?: string;
  city_name?: string;
  gstin?: string;
  marketing_whatsapp?: boolean;
  userAgent?: string;
  ipAddress?: string;
}) {
  const emailLower = params.email.trim().toLowerCase();
  const mobileClean = params.mobile.trim();

  const existing = await col('users').findOne({ $or: [{ email: emailLower }, { mobile: mobileClean }] });
  if (existing) {
    throw AppError.conflict('An account with this email or mobile number already exists');
  }

  const now = new Date();
  const userId = new ObjectId();
  const passwordHash = await hashPassword(params.password || crypto.randomBytes(24).toString('base64url'));

  await col('users').insertOne({
    _id: userId,
    full_name: params.full_name.trim(),
    email: emailLower,
    mobile: mobileClean,
    password_hash: passwordHash,
    email_verified: false,
    mobile_verified: false,
    platform_role: PLATFORM_ROLES.CUSTOMER,
    status: 'active',
    last_login_at: now,
    privacy_consent: {
      marketing_whatsapp: Boolean(params.marketing_whatsapp),
      terms_accepted_at: now,
    },
    created_at: now,
    updated_at: now,
  });

  await col('customer_profiles').insertOne({
    _id: new ObjectId(),
    user_id: userId,
    customer_type: params.account_type === 'customer_business' ? 'business' : 'individual',
    preferences: { preferred_categories: [] },
    created_at: now,
    updated_at: now,
  });

  let createdOrgId: ObjectId | null = null;

  if (params.account_type !== 'customer_individual') {
    const orgType = params.account_type;
    const roleName =
      orgType === 'customer_business'
        ? ORG_ROLES.CUSTOMER_OWNER
        : orgType === 'individual_vendor'
          ? ORG_ROLES.INDIVIDUAL_VENDOR
          : ORG_ROLES.COMPANY_OWNER;

    const orgRole = await col('roles').findOne({ organization_id: null, name: roleName });
    if (!orgRole) throw AppError.badRequest(`System role missing: ${roleName}`);

    const orgName = params.organization_name?.trim() || `${params.full_name.trim()} ${orgType.includes('vendor') ? 'Events' : 'Workspace'}`;
    createdOrgId = new ObjectId();

    await col('organizations').insertOne({
      _id: createdOrgId,
      name: orgName,
      slug: uniqueSlug(orgName),
      organization_type: orgType,
      owner_user_id: userId,
      business_details: params.gstin ? { gstin: params.gstin } : undefined,
      status: 'active',
      created_at: now,
      updated_at: now,
    });

    await col('organization_members').insertOne({
      _id: new ObjectId(),
      organization_id: createdOrgId,
      user_id: userId,
      role_id: orgRole._id,
      role_name: roleName,
      status: 'active',
      joined_at: now,
      created_at: now,
      updated_at: now,
    });

    if (orgType === 'customer_business') {
      await col('customer_organizations').insertOne({
        _id: new ObjectId(),
        organization_id: createdOrgId,
        created_by: userId,
        billing_details: { billing_name: orgName, gstin: params.gstin, billing_email: emailLower },
        status: 'active',
        created_at: now,
        updated_at: now,
      });
    } else {
      await col('vendor_profiles').insertOne({
        _id: new ObjectId(),
        organization_id: createdOrgId,
        owner_user_id: userId,
        vendor_type: orgType === 'individual_vendor' ? 'individual' : 'company',
        display_name: orgName,
        slug: uniqueSlug(orgName),
        description: `${orgName} on AAYOJAN Event Ecosystem Platform.`,
        experience_years: 1,
        verification_status: 'draft',
        average_rating: 0,
        rating_count: 0,
        primary_city_name: params.city_name?.trim() || 'Indore',
        response_metrics: { response_count: 0, avg_response_minutes: null, response_rate_pct: null },
        is_featured: false,
        direct_booking_enabled: true,
        status: 'active',
        created_at: now,
        updated_at: now,
      });
    }
  }

  const userDoc = await col('users').findOne({ _id: userId });
  if (!userDoc) throw AppError.notFound('User registration error');

  await sendTransactionalEmail({
    to: emailLower,
    subject: 'Welcome to AAYOJAN Event Platform',
    previewText: `Hi ${userDoc.full_name}, your account has been created.`,
  });

  return issueSessionTokens({
    user: userDoc,
    activeOrganizationId: createdOrgId,
    userAgent: params.userAgent,
    ipAddress: params.ipAddress,
  });
}

export async function loginUser(params: {
  identifier: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}) {
  const user = await authenticateUserCredentials(params.identifier, params.password);
  return issueSessionTokens({
    user,
    userAgent: params.userAgent,
    ipAddress: params.ipAddress,
  });
}

export async function requestOtpCode(params: {
  target: string;
  channel: 'mobile' | 'email';
  purpose: 'register' | 'login' | 'verify_contact';
  userId?: ObjectId;
}) {
  const targetClean = params.channel === 'email' ? params.target.trim().toLowerCase() : params.target.trim();
  const recentCount = await col('otp_verifications').countDocuments({
    target: targetClean,
    created_at: { $gt: new Date(Date.now() - 10 * 60 * 1000) },
  });
  if (recentCount >= 5) {
    throw AppError.tooManyRequests('Too many OTP requests. Please wait 10 minutes before retrying.');
  }

  const isDev = env.NODE_ENV !== 'production';
  const otpCode = isDev ? '123456' : generateNumericOtp(6);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await col('otp_verifications').insertOne({
    _id: new ObjectId(),
    target: targetClean,
    channel: params.channel,
    purpose: params.purpose,
    code_hash: sha256Hex(otpCode),
    user_id: params.userId ?? null,
    attempts: 0,
    expires_at: expiresAt,
    verified_at: null,
    created_at: new Date(),
  });

  if (params.channel === 'email') {
    await sendTransactionalEmail({
      to: targetClean,
      subject: 'Your AAYOJAN Verification OTP',
      previewText: `Your 6-digit verification code is valid for 10 minutes.`,
    });
  }

  return {
    sent: true,
    channel: params.channel,
    expires_in_seconds: 600,
    ...(env.OTP_DEBUG_ECHO ? { debug_otp: otpCode } : {}),
  };
}

export async function verifyOtpCode(params: {
  target: string;
  purpose: 'register' | 'login' | 'verify_contact';
  code: string;
  userAgent?: string;
  ipAddress?: string;
}) {
  const targetClean = params.target.includes('@') ? params.target.trim().toLowerCase() : params.target.trim();
  const record = await col('otp_verifications').findOne(
    { target: targetClean, purpose: params.purpose, verified_at: null, expires_at: { $gt: new Date() } },
    { sort: { created_at: -1 } }
  );

  if (!record) throw AppError.badRequest('No active OTP found or OTP expired');
  if (record.attempts >= 5) throw AppError.tooManyRequests('Maximum OTP verification attempts exceeded');

  const expectedHash = sha256Hex(params.code);
  const isDevBypass = env.NODE_ENV !== 'production' && params.code === '123456';
  if (!isDevBypass && !timingSafeEqualHex(record.code_hash, expectedHash)) {
    await col('otp_verifications').updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
    throw AppError.badRequest('Invalid OTP code');
  }

  const now = new Date();
  await col('otp_verifications').updateOne({ _id: record._id }, { $set: { verified_at: now } });

  const matchedUser = await col('users').findOne({
    $or: [{ email: targetClean.toLowerCase() }, { mobile: targetClean }],
  });

  if (matchedUser) {
    const updateField = targetClean.includes('@') ? { email_verified: true } : { mobile_verified: true };
    await col('users').updateOne({ _id: matchedUser._id }, { $set: { ...updateField, updated_at: now } });
    if (params.purpose === 'login') {
      return issueSessionTokens({
        user: matchedUser,
        userAgent: params.userAgent,
        ipAddress: params.ipAddress,
      });
    }
  }

  return { verified: true, target: targetClean };
}

export async function refreshAuthSession(rawRefreshToken: string, ipAddress?: string) {
  return rotateRefreshToken(rawRefreshToken, ipAddress);
}

export async function logoutAuthSession(auth?: AuthContext, refreshToken?: string | null) {
  return revokeSession({ sessionId: auth?.sessionId ?? null, refreshToken });
}

export async function switchActiveOrganization(auth: AuthContext, organizationId: string | null) {
  const user = await col('users').findOne({ _id: auth.userId, status: 'active' });
  if (!user) throw AppError.notFound('User not found');

  let targetOrgId: ObjectId | null = null;
  if (organizationId) {
    targetOrgId = parseObjectId(organizationId, 'organization_id');
    const membership = await col('organization_members').findOne({
      organization_id: targetOrgId,
      user_id: auth.userId,
      status: 'active',
    });
    if (!membership) throw AppError.forbidden('You do not belong to that organization');
  }

  return issueSessionTokens({ user, activeOrganizationId: targetOrgId });
}

export async function getCurrentUserProfile(auth: AuthContext) {
  const user = await col('users').findOne({ _id: auth.userId }, { projection: { password_hash: 0 } });
  if (!user) throw AppError.notFound('User not found');

  const [customerProfile, memberships, vendorProfile] = await Promise.all([
    col('customer_profiles').findOne({ user_id: auth.userId }),
    col('organization_members').find({ user_id: auth.userId, status: 'active' }).toArray(),
    auth.activeOrganizationId
      ? col('vendor_profiles').findOne({ organization_id: auth.activeOrganizationId })
      : col('vendor_profiles').findOne({ owner_user_id: auth.userId }),
  ]);

  const orgIds = memberships.map((m) => m.organization_id);
  const organizations = orgIds.length
    ? await col('organizations').find({ _id: { $in: orgIds } }).toArray()
    : [];

  return {
    id: user._id.toHexString(),
    full_name: user.full_name,
    email: user.email,
    mobile: user.mobile,
    platform_role: user.platform_role,
    email_verified: user.email_verified,
    mobile_verified: user.mobile_verified,
    status: user.status,
    active_organization_id: auth.activeOrganizationId ? auth.activeOrganizationId.toHexString() : null,
    active_org_role: auth.activeOrgRole,
    permissions: auth.permissions,
    customer_profile: customerProfile,
    vendor_profile: vendorProfile,
    organizations: memberships.map((m) => ({
      organization_id: m.organization_id.toHexString(),
      name: organizations.find((o) => o._id.equals(m.organization_id))?.name ?? '',
      organization_type: organizations.find((o) => o._id.equals(m.organization_id))?.organization_type ?? 'customer_business',
      role_name: m.role_name,
    })),
  };
}
