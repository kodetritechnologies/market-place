import { AppError } from '../../constants/messages.js';
import { PLATFORM_ROLES } from '../../constants/roles.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import { authenticateUserCredentials, issueSessionTokens, revokeSession } from '../common/session.service.js';

export async function loginAdmin(params: {
  identifier: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}) {
  const user = await authenticateUserCredentials(params.identifier, params.password);
  if (
    user.platform_role !== PLATFORM_ROLES.SUPER_ADMIN &&
    user.platform_role !== PLATFORM_ROLES.PLATFORM_OPS
  ) {
    throw AppError.forbidden('Admin console access requires platform administrator privileges');
  }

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
