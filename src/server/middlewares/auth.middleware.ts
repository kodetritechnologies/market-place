import type { FastifyRequest } from 'fastify';
import { ObjectId } from 'mongodb';
import { AppError, MESSAGES } from '../constants/messages.js';
import { PERMISSIONS, PLATFORM_ROLES } from '../constants/roles.js';
import { verifyAccessToken } from '../helpers/token.helper.js';
import { col } from '../models/collections.js';
import type {
  BookingDoc,
  ConversationDoc,
  EventDoc,
  OrganizationMemberDoc,
  VendorProfileDoc,
} from '../models/types.js';

export interface AuthContext {
  userId: ObjectId;
  email: string;
  platformRole: string;
  activeOrganizationId: ObjectId | null;
  activeOrgRole: string | null;
  permissions: string[];
  sessionId: ObjectId | null;
}

declare module 'fastify' {
  interface FastifyRequest {
    auth?: AuthContext;
    validatedBody?: unknown;
    validatedQuery?: unknown;
    validatedParams?: unknown;
    vendorContext?: VendorProfileDoc;
    vendorMembership?: OrganizationMemberDoc | null;
    eventContext?: EventDoc;
    bookingContext?: BookingDoc;
    conversationContext?: ConversationDoc;
    uploadedFile?: {
      originalName: string;
      mimeType: string;
      buffer: Buffer;
    };
  }
}

export function extractBearerToken(request: FastifyRequest): string | null {
  const header = request.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7).trim();
  const cookies = request.cookies as Record<string, string> | undefined;
  return cookies?.sarthak_access_token ?? null;
}

export async function resolveAuthContext(token: string, overrideOrgId: string | null = null): Promise<AuthContext> {
  const { payload } = await verifyAccessToken(token);
  const userIdStr = payload.sub;
  if (!userIdStr || !ObjectId.isValid(userIdStr)) {
    throw AppError.unauthorized('Invalid token subject');
  }

  const userId = new ObjectId(userIdStr);
  const user = await col('users').findOne({ _id: userId, status: 'active' });
  if (!user) throw AppError.unauthorized('Account is inactive or not found');

  const platformRoleDoc = await col('roles').findOne({ organization_id: null, name: user.platform_role });
  const permSet = new Set<string>(platformRoleDoc?.permissions ?? []);

  let activeOrganizationId: ObjectId | null = null;
  let activeOrgRole: string | null = null;

  const candidateOrgStr =
    overrideOrgId ?? (typeof payload.activeOrganizationId === 'string' ? payload.activeOrganizationId : null);
  if (candidateOrgStr && ObjectId.isValid(candidateOrgStr)) {
    const orgId = new ObjectId(candidateOrgStr);
    const membership = await col('organization_members').findOne({
      organization_id: orgId,
      user_id: userId,
      status: 'active',
    });
    if (membership) {
      activeOrganizationId = orgId;
      activeOrgRole = membership.role_name;
      const orgRoleDoc = await col('roles').findOne({ _id: membership.role_id });
      if (orgRoleDoc) {
        for (const p of orgRoleDoc.permissions) permSet.add(p);
      }
    }
  } else {
    const firstMembership = await col('organization_members').findOne({ user_id: userId, status: 'active' });
    if (firstMembership) {
      activeOrganizationId = firstMembership.organization_id;
      activeOrgRole = firstMembership.role_name;
      const orgRoleDoc = await col('roles').findOne({ _id: firstMembership.role_id });
      if (orgRoleDoc) {
        for (const p of orgRoleDoc.permissions) permSet.add(p);
      }
    }
  }

  const sessionId =
    typeof payload.sessionId === 'string' && ObjectId.isValid(payload.sessionId)
      ? new ObjectId(payload.sessionId)
      : null;

  return {
    userId,
    email: user.email,
    platformRole: user.platform_role,
    activeOrganizationId,
    activeOrgRole,
    permissions: Array.from(permSet),
    sessionId,
  };
}

export async function requireAuth(request: FastifyRequest): Promise<void> {
  const token = extractBearerToken(request);
  if (!token) throw AppError.unauthorized(MESSAGES.AUTH_REQUIRED);
  const orgHeader = request.headers['x-organization-id'];
  const overrideOrgId = typeof orgHeader === 'string' ? orgHeader : null;
  try {
    request.auth = await resolveAuthContext(token, overrideOrgId);
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw AppError.unauthorized('Invalid or expired access token');
  }
}

export async function optionalAuth(request: FastifyRequest): Promise<void> {
  const token = extractBearerToken(request);
  if (!token) return;
  const orgHeader = request.headers['x-organization-id'];
  const overrideOrgId = typeof orgHeader === 'string' ? orgHeader : null;
  try {
    request.auth = await resolveAuthContext(token, overrideOrgId);
  } catch {
    // Ignore optional auth errors
  }
}

export function hasPermission(auth: AuthContext | undefined, permission: string): boolean {
  if (!auth) return false;
  if (auth.platformRole === PLATFORM_ROLES.SUPER_ADMIN || auth.permissions.includes(PERMISSIONS.ADMIN_ALL)) {
    return true;
  }
  return auth.permissions.includes(permission);
}

export function requirePermission(permission: string) {
  return async (request: FastifyRequest): Promise<void> => {
    if (!request.auth) await requireAuth(request);
    if (!request.auth || !hasPermission(request.auth, permission)) {
      throw AppError.forbidden(`Missing required permission: ${permission}`);
    }
  };
}
