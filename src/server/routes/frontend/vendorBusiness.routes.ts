import type { FastifyInstance } from 'fastify';
import { PERMISSIONS } from '../../constants/roles.js';
import { FrontendVendorBusinessController } from '../../controllers/frontend/vendorBusiness.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline, requireVendorContext } from '../../middlewares/policy.middleware.js';
import { validateBody } from '../../middlewares/validation.middleware.js';
import {
  activateSubscriptionSchema,
  assignStaffSchema,
  createBookingTaskSchema,
  createVendorCustomerSchema,
  createVendorResourceSchema,
  updateBookingTaskStatusSchema,
} from '../../validators/frontend/engagement.validator.js';

export async function frontendVendorBusinessRoutes(app: FastifyInstance) {
  app.get(
    '/vendor-business/dashboard',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.BOOKING_READ, 'active_org')) },
    FrontendVendorBusinessController.dashboard
  );
  app.get(
    '/vendor-business/earnings',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.VENDOR_FINANCE_READ, 'active_org')) },
    FrontendVendorBusinessController.earnings
  );
  app.get(
    '/vendor-business/customers',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.VENDOR_CUSTOMERS_MANAGE, 'active_org')) },
    FrontendVendorBusinessController.listCustomers
  );
  app.post(
    '/vendor-business/customers',
    {
      preHandler: pipeline(
        requireAuth,
        requireVendorContext(PERMISSIONS.VENDOR_CUSTOMERS_MANAGE, 'active_org'),
        validateBody(createVendorCustomerSchema)
      ),
    },
    FrontendVendorBusinessController.createCustomer
  );
  app.get(
    '/vendor-business/resources',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.BOOKING_READ, 'active_org')) },
    FrontendVendorBusinessController.listResources
  );
  app.post(
    '/vendor-business/resources',
    {
      preHandler: pipeline(
        requireAuth,
        requireVendorContext(PERMISSIONS.BOOKING_MANAGE, 'active_org'),
        validateBody(createVendorResourceSchema)
      ),
    },
    FrontendVendorBusinessController.createResource
  );
  app.get(
    '/vendor-business/staff-assignments',
    { preHandler: pipeline(requireAuth, requireVendorContext(PERMISSIONS.BOOKING_READ, 'active_org')) },
    FrontendVendorBusinessController.listStaffAndTasks
  );
  app.post(
    '/vendor-business/staff-assignments',
    {
      preHandler: pipeline(
        requireAuth,
        requireVendorContext(PERMISSIONS.VENDOR_STAFF_ASSIGN, 'active_org'),
        validateBody(assignStaffSchema)
      ),
    },
    FrontendVendorBusinessController.assignStaff
  );
  app.post(
    '/vendor-business/tasks',
    {
      preHandler: pipeline(
        requireAuth,
        requireVendorContext(PERMISSIONS.BOOKING_MANAGE, 'active_org'),
        validateBody(createBookingTaskSchema)
      ),
    },
    FrontendVendorBusinessController.createTask
  );
  app.patch(
    '/vendor-business/tasks/:taskId',
    {
      preHandler: pipeline(
        requireAuth,
        requireVendorContext(PERMISSIONS.BOOKING_READ, 'active_org'),
        validateBody(updateBookingTaskStatusSchema)
      ),
    },
    FrontendVendorBusinessController.updateTaskStatus
  );

  app.get('/subscriptions/plans', FrontendVendorBusinessController.listPlans);
  app.post(
    '/subscriptions/activate',
    {
      preHandler: pipeline(
        requireAuth,
        requireVendorContext(PERMISSIONS.VENDOR_FINANCE_READ, 'active_org'),
        validateBody(activateSubscriptionSchema)
      ),
    },
    FrontendVendorBusinessController.activateSubscription
  );
}
