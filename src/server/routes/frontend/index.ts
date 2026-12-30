import type { ApiRouter } from '../../types/http.js';
import { frontendAuthRoutes } from './auth.routes.js';
import { frontendBookingRoutes } from './booking.routes.js';
import { frontendEngagementRoutes } from './engagement.routes.js';
import { frontendEventRoutes } from './event.routes.js';
import { frontendOrganizationRoutes } from './organization.routes.js';
import { frontendPaymentRoutes } from './payment.routes.js';
import { frontendQuotationRoutes } from './quotation.routes.js';
import { frontendSearchRoutes } from './search.routes.js';
import { uploadRoutes } from './upload.routes.js';
import { frontendUserRoutes } from './user.routes.js';
import { frontendVendorRoutes } from './vendor.routes.js';
import { frontendVendorBusinessRoutes } from './vendorBusiness.routes.js';

export async function registerFrontendRoutes(app: ApiRouter) {
  await app.register(frontendAuthRoutes, { prefix: '/auth' });
  await app.register(frontendUserRoutes);
  await app.register(frontendOrganizationRoutes);
  await app.register(frontendSearchRoutes);
  await app.register(frontendVendorRoutes);
  await app.register(frontendEventRoutes, { prefix: '/events' });
  await app.register(frontendBookingRoutes, { prefix: '/bookings' });
  await app.register(frontendQuotationRoutes);
  await app.register(frontendPaymentRoutes);
  await app.register(frontendVendorBusinessRoutes);
  await app.register(frontendEngagementRoutes);
  await app.register(uploadRoutes);
}
