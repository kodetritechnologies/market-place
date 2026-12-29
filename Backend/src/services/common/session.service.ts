import { ObjectId } from 'mongodb';
import { env } from '../../config/env.js';
import { AppError } from '../../constants/messages.js';
import { PERMISSIONS, PLATFORM_ROLES } from '../../constants/roles.js';
import { verifyPassword } from '../../helpers/password.helper.js';
import { generateOpaqueToken, sha256Hex, signAccessToken } from '../../helpers/token.helper.js';
import { col } from '../../models/collections.js';
import { UserDoc } from '../../models/types.js';

export async function resolveUserMembershipsAndPermissions(
  userId: ObjectId,
  platformRole: string,
  preferredOrgId?: ObjectId | null
) {
  const platformRoleDoc = await col('roles').findOne({ organization_id: null, name: platformRole });
  const permSet = new Set<string>(platformRoleDoc?.permissions ?? []);
  if (platformRole === PLATFORM_ROLES.SUPER_ADMIN) {
    permSet.add(PERMISSIONS.ADMIN_ALL);
  }

  const memberships = await col('organization_members').find({ user_id: userId, status: 'active' }).toArray();
  const activeMembership = preferredOrgId
    ? memberships.find((m) => m.organization_id.equals(preferredOrgId)) ?? memberships[0] ?? null
    : memberships[0] ?? null;

  let activeOrgRole: string | null = null;
  if (activeMembership) {
    activeOrgRole = activeMembership.role_name;
    const roleDoc = await col('roles').findOne({ _id: activeMembership.role_id });
    if (roleDoc) {
      for (const perm of roleDoc.permissions) permSet.add(perm);
    }
  }

  const orgIds = memberships.map((m) => m.organization_id);
  const orgs = orgIds.length
    ? await col('organizations').find({ _id: { $in: orgIds } }).toArray()
    : [];

  return {
    activeOrganizationId: activeMembership?.organization_id ?? null,
    activeOrgRole,
    permissions: Array.from(permSet),
    organizations: memberships.map((m) => {
      const org = orgs.find((o) => o._id.equals(m.organization_id));
      return {
        organization_id: m.organization_id.toHexString(),
        name: org?.name ?? '',
        organization_type: org?.organization_type ?? 'customer_business',
        role_name: m.role_name,
      };
    }),
  };
}

export async function issueSessionTokens(params: {
  user: UserDoc;
  activeOrganizationId?: ObjectId | null;
  userAgent?: string;
  ipAddress?: string;
}) {
  const ctx = await resolveUserMembershipsAndPermissions(
    params.user._id,
    params.user.platform_role,
    params.activeOrganizationId
  );

  const sessionId = new ObjectId();
  const rawRefresh = generateOpaqueToken(32);
  const refreshHash = sha256Hex(rawRefresh);
  const expiresAt = new Date(Date.now() + env.JWT_REFRESH_TTL_DAYS * 24 * 3600 * 1000);

  await col('sessions').insertOne({
    _id: sessionId,
    user_id: params.user._id,
    refresh_token_hash: refreshHash,
    active_organization_id: ctx.activeOrganizationId,
    device_details: { user_agent: params.userAgent },
    ip_address: params.ipAddress,
    expires_at: expiresAt,
    revoked_at: null,
    created_at: new Date(),
  });

  const accessToken = await signAccessToken({
    sub: params.user._id.toHexString(),
    email: params.user.email,
    platformRole: params.user.platform_role,
    activeOrganizationId: ctx.activeOrganizationId ? ctx.activeOrganizationId.toHexString() : null,
    sessionId: sessionId.toHexString(),
  });

  return {
    access_token: accessToken,
    refresh_token: rawRefresh,
    expires_in: env.JWT_ACCESS_TTL_SECONDS,
    user: {
      id: params.user._id.toHexString(),
      full_name: params.user.full_name,
      email: params.user.email,
      mobile: params.user.mobile,
      platform_role: params.user.platform_role,
      active_organization_id: ctx.activeOrganizationId ? ctx.activeOrganizationId.toHexString() : null,
      active_org_role: ctx.activeOrgRole,
      permissions: ctx.permissions,
      organizations: ctx.organizations,
      email_verified: params.user.email_verified,
      mobile_verified: params.user.mobile_verified,
    },
  };
}

export async function rotateRefreshToken(rawRefreshToken: string, ipAddress?: string) {
  const hash = sha256Hex(rawRefreshToken);
  const session = await col('sessions').findOne({
    refresh_token_hash: hash,
    revoked_at: null,
    expires_at: { $gt: new Date() },
  });

  if (!session) {
    throw AppError.unauthorized('Invalid or expired refresh token');
  }

  const user = await col('users').findOne({ _id: session.user_id, status: 'active' });
  if (!user) {
    throw AppError.unauthorized('Account inactive or missing');
  }

  const newRawRefresh = generateOpaqueToken(32);
  const newHash = sha256Hex(newRawRefresh);
  const newExpires = new Date(Date.now() + env.JWT_REFRESH_TTL_DAYS * 24 * 3600 * 1000);

  await col('sessions').updateOne(
    { _id: session._id },
    {
      $set: {
        refresh_token_hash: newHash,
        expires_at: newExpires,
        ip_address: ipAddress ?? session.ip_address,
      },
    }
  );

  const accessToken = await signAccessToken({
    sub: user._id.toHexString(),
    email: user.email,
    platformRole: user.platform_role,
    activeOrganizationId: session.active_organization_id ? session.active_organization_id.toHexString() : null,
    sessionId: session._id.toHexString(),
  });

  return {
    access_token: accessToken,
    refresh_token: newRawRefresh,
    expires_in: env.JWT_ACCESS_TTL_SECONDS,
  };
}

export async function revokeSession(params: { sessionId?: ObjectId | string | null; refreshToken?: string | null }) {
  const now = new Date();
  if (params.sessionId) {
    const sid =
      params.sessionId instanceof ObjectId
        ? params.sessionId
        : ObjectId.isValid(params.sessionId)
          ? new ObjectId(params.sessionId)
          : null;
    if (sid) {
      await col('sessions').updateOne({ _id: sid }, { $set: { revoked_at: now } });
    }
  }
  if (params.refreshToken) {
    await col('sessions').updateOne(
      { refresh_token_hash: sha256Hex(params.refreshToken) },
      { $set: { revoked_at: now } }
    );
  }
  return { logged_out: true };
}

export async function authenticateUserCredentials(identifier: string, password: string): Promise<UserDoc> {
  const normalized = identifier.trim();
  const user = await col('users').findOne({
    $or: [{ email: normalized.toLowerCase() }, { mobile: normalized }],
  });
  if (!user) throw AppError.unauthorized('Invalid credentials');
  if (user.status !== 'active') throw AppError.forbidden(`Account is ${user.status}`);

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) throw AppError.unauthorized('Invalid credentials');

  await col('users').updateOne({ _id: user._id }, { $set: { last_login_at: new Date() } });
  return user;
}
