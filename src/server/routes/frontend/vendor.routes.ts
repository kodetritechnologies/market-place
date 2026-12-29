import type { FastifyInstance } from 'fastify';
import { PERMISSIONS } from '../../constants/roles.js';
import { FrontendVendorController } from '../../controllers/frontend/vendor.controller.js';
import { optionalAuth, requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline, requireServiceOwner, requireVendorContext } from '../../middlewares/policy.middleware.js';
import { validateBody } from '../../middlewares/validation.middleware.js';
import { createCalendarBlockSchema } from '../../validators/frontend/booking.validator.js';
import {
  addServiceAreaSchema,
  createPackageSchema,
  createPortfolioSchema,
  createServiceSchema,
  createVendorProfileSchema,
  submitVerificationSchema,
  updatePackageSchema,
  updateServiceSchema,
  updateVendorProfileSchema,
} from '../../validators/frontend/vendor.validator.js';

export async function frontendVendorRoutes(app: FastifyInstance) {
  app.get('/vendors/me', { preHandler: pipeline(requireAuth) }, FrontendVendorController.getMine);
  app.get('/vendors/:slugOrId', { preHandler: pipeline(optionalAuth) }, FrontendVendorController.getDetail);
  app.post(
    '/vendors',
    { preHandler: pipeline(requireAuth, validateBody(createVendorProfileSchema)) },
    FrontendVendorController.createProfile
  );
  app.patch(
    '/vendors/:id',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.VENDOR_PROFILE_WRITE, 'param_id'), validateBody(updateVendorProfileSchema)) },
    FrontendVendorController.updateProfile
  );
  app.post(
    '/vendors/:id/verification',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.VENDOR_PROFILE_WRITE, 'param_id'), validateBody(submitVerificationSchema)) },
    FrontendVendorController.submitVerification
  );
  app.post(
    '/vendors/:id/service-areas',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.VENDOR_PROFILE_WRITE, 'param_id'), validateBody(addServiceAreaSchema)) },
    FrontendVendorController.addServiceArea
  );

  // Services & Packages
  app.post(
    '/vendors/:id/services',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.VENDOR_SERVICES_WRITE, 'param_id'), validateBody(createServiceSchema)) },
    FrontendVendorController.createService
  );
  app.patch(
    '/services/:serviceId',
    { preHandler: pipeline(requireAuth, requireServiceOwner('service', PERMISSIONS.VENDOR_SERVICES_WRITE), validateBody(updateServiceSchema)) },
    FrontendVendorController.updateService
  );
  app.delete(
    '/services/:serviceId',
    { preHandler: pipeline(requireAuth, requireServiceOwner('service', PERMISSIONS.VENDOR_SERVICES_WRITE)) },
    FrontendVendorController.deleteService
  );

  app.post(
    '/services/:serviceId/packages',
    { preHandler: pipeline(requireAuth, requireServiceOwner('service', PERMISSIONS.VENDOR_SERVICES_WRITE), validateBody(createPackageSchema)) },
    FrontendVendorController.createPackage
  );
  app.patch(
    '/packages/:packageId',
    { preHandler: pipeline(requireAuth, requireServiceOwner('package', PERMISSIONS.VENDOR_SERVICES_WRITE), validateBody(updatePackageSchema)) },
    FrontendVendorController.updatePackage
  );
  app.delete(
    '/packages/:packageId',
    { preHandler: pipeline(requireAuth, requireServiceOwner('package', PERMISSIONS.VENDOR_SERVICES_WRITE)) },
    FrontendVendorController.deletePackage
  );

  // Portfolio (vendor-supplied only)
  app.post(
    '/vendors/:id/portfolio',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.VENDOR_PORTFOLIO_WRITE, 'param_id'), validateBody(createPortfolioSchema)) },
    FrontendVendorController.createPortfolio
  );
  app.delete(
    '/portfolio/:itemId',
    { preHandler: pipeline(requireAuth, requireServiceOwner('portfolio', PERMISSIONS.VENDOR_PORTFOLIO_WRITE)) },
    FrontendVendorController.deletePortfolio
  );

  // Calendar Availability
  app.get(
    '/calendar',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.BOOKING_READ, 'active_org')) },
    FrontendVendorController.getCalendar
  );
  app.post(
    '/calendar/block',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.VENDOR_CALENDAR_WRITE, 'active_org'), validateBody(createCalendarBlockSchema)) },
    FrontendVendorController.updateCalendar
  );
}
