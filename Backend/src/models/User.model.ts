import { ObjectId } from 'mongodb';
import { PLATFORM_ROLES } from '../constants/roles.js';
import { col } from './collections.js';

export const UserModel = {
  collection: () => col('users'),
  findByIdSafe: (id: ObjectId) => col('users').findOne({ _id: id }, { projection: { password_hash: 0 } }),
  findByIdentifier: (identifier: string) =>
    col('users').findOne({ $or: [{ email: identifier.toLowerCase() }, { mobile: identifier }] }),
};

export const AdminModel = {
  findActiveAdmins: () =>
    col('users')
      .find(
        { platform_role: { $in: [PLATFORM_ROLES.SUPER_ADMIN, PLATFORM_ROLES.PLATFORM_OPS] }, status: 'active' },
        { projection: { password_hash: 0 } }
      )
      .toArray(),
  findAdminByIdentifier: (identifier: string) =>
    col('users').findOne({
      $or: [{ email: identifier.toLowerCase() }, { mobile: identifier }],
      platform_role: { $in: [PLATFORM_ROLES.SUPER_ADMIN, PLATFORM_ROLES.PLATFORM_OPS] },
      status: 'active',
    }),
};

export const VendorModel = {
  profiles: () => col('vendor_profiles'),
  verifications: () => col('vendor_verifications'),
  services: () => col('vendor_services'),
  packages: () => col('service_packages'),
  portfolio: () => col('vendor_portfolio'),
  serviceAreas: () => col('vendor_service_areas'),
  categories: () => col('vendor_categories'),
};

export const BookingModel = {
  bookings: () => col('bookings'),
  history: () => col('booking_status_history'),
  availability: () => col('availability_slots'),
};

export const EventModel = {
  events: () => col('events'),
  requirements: () => col('event_requirements'),
  tasks: () => col('event_tasks'),
  documents: () => col('event_documents'),
  leads: () => col('event_leads'),
  quotations: () => col('quotations'),
};
