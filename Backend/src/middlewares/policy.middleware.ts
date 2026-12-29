import type { FastifyRequest, preHandlerHookHandler } from 'fastify';
import { ObjectId } from 'mongodb';
import { AppError } from '../constants/messages.js';
import { PERMISSIONS, PLATFORM_ROLES } from '../constants/roles.js';
import { parseObjectId } from '../helpers/objectId.helper.js';
import { col } from '../models/collections.js';
import { isAdminContext } from './admin.middleware.js';
import { AuthContext, requireAuth } from './auth.middleware.js';

export async function assertVendorAccess(auth: AuthContext, vendorId: ObjectId, requiredPermission?: string) {
  const vendor = await col('vendor_profiles').findOne({ _id: vendorId });
  if (!vendor) throw AppError.notFound('Vendor profile not found');

  if (isAdminContext(auth)) return { vendor, membership: null };

  const membership = await col('organization_members').findOne({
    organization_id: vendor.organization_id,
    user_id: auth.userId,
    status: 'active',
  });

  if (!membership && !vendor.owner_user_id.equals(auth.userId)) {
    throw AppError.forbidden('You do not belong to this vendor organization');
  }

  if (requiredPermission && membership) {
    const role = await col('roles').findOne({ _id: membership.role_id });
    const perms = role?.permissions ?? [];
    if (!perms.includes(requiredPermission) && !vendor.owner_user_id.equals(auth.userId)) {
      throw AppError.forbidden(`Organization role lacks permission: ${requiredPermission}`);
    }
  }

  return { vendor, membership };
}

export async function getActiveVendorForUser(auth: AuthContext, requestedVendorId?: string | null) {
  if (requestedVendorId && ObjectId.isValid(requestedVendorId)) {
    const { vendor } = await assertVendorAccess(auth, new ObjectId(requestedVendorId));
    return vendor;
  }

  if (auth.activeOrganizationId) {
    const vendorByOrg = await col('vendor_profiles').findOne({ organization_id: auth.activeOrganizationId });
    if (vendorByOrg) return vendorByOrg;
  }

  const memberships = await col('organization_members').find({ user_id: auth.userId, status: 'active' }).toArray();
  const orgIds = memberships.map((m) => m.organization_id);
  const vendor = await col('vendor_profiles').findOne({
    $or: [{ owner_user_id: auth.userId }, { organization_id: { $in: orgIds } }],
  });
  if (!vendor) throw AppError.notFound('No vendor business profile found for this account');
  return vendor;
}

export async function assertEventAccess(auth: AuthContext, eventId: ObjectId) {
  const event = await col('events').findOne({ _id: eventId });
  if (!event) throw AppError.notFound('Event not found');

  if (isAdminContext(auth) || event.customer_user_id.equals(auth.userId)) return event;

  if (event.customer_organization_id && event.visibility === 'organization') {
    const member = await col('organization_members').findOne({
      organization_id: event.customer_organization_id,
      user_id: auth.userId,
      status: 'active',
    });
    if (member) return event;
  }
  throw AppError.forbidden('You do not have access to this event workspace');
}

export function requireVendorContext(
  requiredPermission?: string,
  source: 'param_id' | 'active_org' = 'param_id'
): preHandlerHookHandler {
  return async (request: FastifyRequest): Promise<void> => {
    if (!request.auth) await requireAuth(request);
    if (source === 'param_id') {
      const params = request.params as { id?: string; vendorId?: string };
      const rawId = params.id ?? params.vendorId;
      if (!rawId) throw AppError.badRequest('Missing vendor identifier');
      const vendorId = parseObjectId(rawId, 'vendorId');
      const { vendor, membership } = await assertVendorAccess(request.auth!, vendorId, requiredPermission);
      request.vendorContext = vendor;
      request.vendorMembership = membership;
      return;
    }

    const query = request.query as { vendor_id?: string };
    const vendor = await getActiveVendorForUser(request.auth!, query?.vendor_id);
    const { membership } = await assertVendorAccess(request.auth!, vendor._id, requiredPermission);
    request.vendorContext = vendor;
    request.vendorMembership = membership;
  };
}

export function requireEventContext(paramKey = 'id'): preHandlerHookHandler {
  return async (request: FastifyRequest): Promise<void> => {
    if (!request.auth) await requireAuth(request);
    const params = request.params as Record<string, string>;
    const eventId = parseObjectId(params[paramKey], 'eventId');
    request.eventContext = await assertEventAccess(request.auth!, eventId);
  };
}

export function requireServiceOwner(
  entity: 'service' | 'package' | 'portfolio',
  requiredPermission: string
): preHandlerHookHandler {
  return async (request: FastifyRequest): Promise<void> => {
    if (!request.auth) await requireAuth(request);
    const params = request.params as Record<string, string>;
    let vendorId: ObjectId | null = null;

    if (entity === 'service') {
      const svc = await col('vendor_services').findOne({ _id: parseObjectId(params.serviceId, 'serviceId') });
      if (!svc) throw AppError.notFound('Service not found');
      vendorId = svc.vendor_id;
    } else if (entity === 'package') {
      const pkg = await col('service_packages').findOne({ _id: parseObjectId(params.packageId, 'packageId') });
      if (!pkg) throw AppError.notFound('Package not found');
      vendorId = pkg.vendor_id;
    } else {
      const item = await col('vendor_portfolio').findOne({ _id: parseObjectId(params.itemId, 'itemId') });
      if (!item) throw AppError.notFound('Portfolio item not found');
      vendorId = item.vendor_id;
    }

    const { vendor, membership } = await assertVendorAccess(request.auth!, vendorId, requiredPermission);
    request.vendorContext = vendor;
    request.vendorMembership = membership;
  };
}

export function requireOrgManagerAccess(): preHandlerHookHandler {
  return async (request: FastifyRequest): Promise<void> => {
    if (!request.auth) await requireAuth(request);
    const params = request.params as { id: string };
    const orgId = parseObjectId(params.id, 'organizationId');
    const auth = request.auth!;
    if (auth.platformRole === PLATFORM_ROLES.SUPER_ADMIN) return;

    const org = await col('organizations').findOne({ _id: orgId });
    if (!org) throw AppError.notFound('Organization not found');
    if (org.owner_user_id.equals(auth.userId)) return;

    const member = await col('organization_members').findOne({
      organization_id: orgId,
      user_id: auth.userId,
      status: 'active',
    });
    if (!member) throw AppError.forbidden('Not a member of this organization');
    const role = await col('roles').findOne({ _id: member.role_id });
    if (!role?.permissions.includes(PERMISSIONS.VENDOR_TEAM_MANAGE)) {
      throw AppError.forbidden('You do not have permission to manage organization members');
    }
  };
}

export function requireBookingAccess(
  mode: 'participant' | 'vendor_manage' | 'vendor_read',
  paramKey = 'id'
): preHandlerHookHandler {
  return async (request: FastifyRequest): Promise<void> => {
    if (!request.auth) await requireAuth(request);
    const params = request.params as Record<string, string>;
    const bookingId = parseObjectId(params[paramKey], 'bookingId');
    const booking = await col('bookings').findOne({ _id: bookingId });
    if (!booking) throw AppError.notFound('Booking not found');

    const auth = request.auth!;
    if (mode === 'vendor_manage' || mode === 'vendor_read') {
      const perm = mode === 'vendor_manage' ? PERMISSIONS.BOOKING_MANAGE : PERMISSIONS.BOOKING_READ;
      await assertVendorAccess(auth, booking.vendor_id, perm);
      request.bookingContext = booking;
      return;
    }

    if (isAdminContext(auth) || booking.customer_user_id.equals(auth.userId)) {
      request.bookingContext = booking;
      return;
    }

    try {
      await assertVendorAccess(auth, booking.vendor_id);
      request.bookingContext = booking;
      return;
    } catch {
      if (booking.customer_organization_id) {
        const m = await col('organization_members').findOne({
          organization_id: booking.customer_organization_id,
          user_id: auth.userId,
          status: 'active',
        });
        if (m) {
          request.bookingContext = booking;
          return;
        }
      }
      throw AppError.forbidden('You do not have access to this booking');
    }
  };
}

export function requireConversationParticipant(): preHandlerHookHandler {
  return async (request: FastifyRequest): Promise<void> => {
    if (!request.auth) await requireAuth(request);
    const params = request.params as { id: string };
    const convId = parseObjectId(params.id, 'conversationId');
    const conv = await col('conversations').findOne({ _id: convId });
    if (!conv) throw AppError.notFound('Conversation not found');
    if (!conv.participant_ids.some((pid) => pid.equals(request.auth!.userId))) {
      throw AppError.forbidden('You are not a participant in this conversation');
    }
    request.conversationContext = conv;
  };
}

export function pipeline(...middlewares: preHandlerHookHandler[]): preHandlerHookHandler[] {
  return middlewares;
}
