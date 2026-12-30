import type { ApiRouter } from '../../types/http.js';
import { FrontendBookingController } from '../../controllers/frontend/booking.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline, requireBookingAccess } from '../../middlewares/policy.middleware.js';
import { validateBody, validateQuery } from '../../middlewares/validation.middleware.js';
import {
  bookingActionSchema,
  bookingFilterQuerySchema,
  createBookingSchema,
} from '../../validators/frontend/booking.validator.js';

export async function frontendBookingRoutes(app: ApiRouter) {
  app.get('/', { preHandler: pipeline(requireAuth, validateQuery(bookingFilterQuerySchema)) }, FrontendBookingController.list);
  app.post('/', { preHandler: pipeline(requireAuth, validateBody(createBookingSchema)) }, FrontendBookingController.create);
  app.get('/:id', { preHandler: pipeline(requireAuth, requireBookingAccess('participant')) }, FrontendBookingController.getDetail);

  app.post(
    '/:id/accept',
    { preHandler: pipeline(requireAuth, requireBookingAccess('vendor_manage'), validateBody(bookingActionSchema)) },
    FrontendBookingController.accept
  );
  app.post(
    '/:id/reject',
    { preHandler: pipeline(requireAuth, requireBookingAccess('vendor_manage'), validateBody(bookingActionSchema)) },
    FrontendBookingController.reject
  );
  app.post(
    '/:id/cancel',
    { preHandler: pipeline(requireAuth, requireBookingAccess('participant'), validateBody(bookingActionSchema)) },
    FrontendBookingController.cancel
  );
  app.post(
    '/:id/in-progress',
    { preHandler: pipeline(requireAuth, requireBookingAccess('vendor_manage'), validateBody(bookingActionSchema)) },
    FrontendBookingController.markInProgress
  );
  app.post(
    '/:id/complete',
    { preHandler: pipeline(requireAuth, requireBookingAccess('vendor_manage'), validateBody(bookingActionSchema)) },
    FrontendBookingController.complete
  );
  app.patch(
    '/:id/checklist',
    { preHandler: pipeline(requireAuth, requireBookingAccess('vendor_manage'), validateBody(bookingActionSchema)) },
    FrontendBookingController.toggleChecklist
  );
}
