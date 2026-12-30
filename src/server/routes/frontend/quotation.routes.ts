import type { ApiRouter } from '../../types/http.js';
import { FrontendQuotationController } from '../../controllers/frontend/quotation.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateBody } from '../../middlewares/validation.middleware.js';
import {
  createLeadSchema,
  createQuotationSchema,
  grantLeadConsentSchema,
  reviseQuotationSchema,
} from '../../validators/frontend/booking.validator.js';

export async function frontendQuotationRoutes(app: ApiRouter) {
  app.get('/leads', { preHandler: pipeline(requireAuth) }, FrontendQuotationController.listLeads);
  app.post('/leads', { preHandler: pipeline(requireAuth, validateBody(createLeadSchema)) }, FrontendQuotationController.createLead);
  app.post(
    '/leads/:id/consent',
    { preHandler: pipeline(requireAuth, validateBody(grantLeadConsentSchema)) },
    FrontendQuotationController.grantConsent
  );

  app.get('/quotations', { preHandler: pipeline(requireAuth) }, FrontendQuotationController.listQuotations);
  app.post(
    '/quotations',
    { preHandler: pipeline(requireAuth, validateBody(createQuotationSchema)) },
    FrontendQuotationController.createQuotation
  );
  app.get('/quotations/:id', { preHandler: pipeline(requireAuth) }, FrontendQuotationController.getQuotationDetail);
  app.patch(
    '/quotations/:id/revise',
    { preHandler: pipeline(requireAuth, validateBody(reviseQuotationSchema)) },
    FrontendQuotationController.revise
  );
  app.post('/quotations/:id/shortlist', { preHandler: pipeline(requireAuth) }, FrontendQuotationController.shortlist);
  app.post('/quotations/:id/accept', { preHandler: pipeline(requireAuth) }, FrontendQuotationController.accept);
  app.post('/quotations/:id/reject', { preHandler: pipeline(requireAuth) }, FrontendQuotationController.reject);
  app.post(
    '/quotations/:id/convert-to-booking',
    { preHandler: pipeline(requireAuth) },
    FrontendQuotationController.convertToBooking
  );
}
