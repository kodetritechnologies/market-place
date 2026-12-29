import type { FastifyInstance } from 'fastify';
import { FrontendAuthController } from '../../controllers/frontend/auth.controller.js';
import { optionalAuth, requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateBody } from '../../middlewares/validation.middleware.js';
import {
  loginSchema,
  otpRequestSchema,
  otpVerifySchema,
  refreshTokenSchema,
  registerSchema,
  switchContextSchema,
} from '../../validators/frontend/auth.validator.js';

export async function frontendAuthRoutes(app: FastifyInstance) {
  app.post('/register', { preHandler: pipeline(validateBody(registerSchema)) }, FrontendAuthController.register);
  app.post('/login', { preHandler: pipeline(validateBody(loginSchema)) }, FrontendAuthController.login);
  app.post(
    '/otp/request',
    {
      config: { rateLimit: { max: 8, timeWindow: '1 minute' } },
      preHandler: pipeline(optionalAuth, validateBody(otpRequestSchema)),
    },
    FrontendAuthController.requestOtp
  );
  app.post('/otp/verify', { preHandler: pipeline(validateBody(otpVerifySchema)) }, FrontendAuthController.verifyOtp);
  app.post('/refresh', { preHandler: pipeline(validateBody(refreshTokenSchema)) }, FrontendAuthController.refresh);
  app.post('/logout', { preHandler: pipeline(optionalAuth) }, FrontendAuthController.logout);
  app.get('/me', { preHandler: pipeline(requireAuth) }, FrontendAuthController.me);
  app.post(
    '/switch-context',
    { preHandler: pipeline(requireAuth, validateBody(switchContextSchema)) },
    FrontendAuthController.switchContext
  );
}
