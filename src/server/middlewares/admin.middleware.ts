import type { ApiRequest } from '../types/http.js';
import { AppError, MESSAGES } from '../constants/messages.js';
import { PLATFORM_ROLES } from '../constants/roles.js';
import { AuthContext, hasPermission, requireAuth } from './auth.middleware.js';

export function requireAdmin(permission?: string) {
  return async (request: ApiRequest): Promise<void> => {
    if (!request.auth) await requireAuth(request);
    const auth = request.auth!;
    const isAdminRole =
      auth.platformRole === PLATFORM_ROLES.SUPER_ADMIN || auth.platformRole === PLATFORM_ROLES.PLATFORM_OPS;
    if (!isAdminRole) {
      throw AppError.forbidden(MESSAGES.ADMIN_REQUIRED);
    }
    if (permission && !hasPermission(auth, permission)) {
      throw AppError.forbidden(`Missing administrative permission: ${permission}`);
    }
  };
}

export function isAdminContext(auth?: AuthContext): boolean {
  if (!auth) return false;
  return (
    auth.platformRole === PLATFORM_ROLES.SUPER_ADMIN ||
    auth.platformRole === PLATFORM_ROLES.PLATFORM_OPS ||
    hasPermission(auth, 'admin:*')
  );
}
