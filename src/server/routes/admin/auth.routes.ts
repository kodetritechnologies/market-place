import type { ApiRouter } from '../../types/http.js';
import { AdminAuthController } from '../../controllers/admin/auth.controller.js';
import { requireAdmin } from '../../middlewares/admin.middleware.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateBody } from '../../middlewares/validation.middleware.js';
import {
  adminLoginSchema,
  adminOtpRequestSchema,
  adminOtpVerifySchema,
} from '../../validators/admin/auth.validator.js';

export async function adminAuthRoutes(app: ApiRouter) {
  app.post('/login', { preHandler: pipeline(validateBody(adminLoginSchema)) }, AdminAuthController.login);
  app.post('/otp/request', { preHandler: pipeline(validateBody(adminOtpRequestSchema)) }, AdminAuthController.requestOtp);
  app.post('/otp/verify', { preHandler: pipeline(validateBody(adminOtpVerifySchema)) }, AdminAuthController.verifyOtp);
  app.get('/me', { preHandler: pipeline(requireAuth, requireAdmin()) }, AdminAuthController.me);
  app.post('/logout', AdminAuthController.logout);
}
