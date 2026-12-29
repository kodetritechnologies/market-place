import type { FastifyInstance } from 'fastify';
import { UploadController } from '../../controllers/common/upload.controller.js';
import { optionalAuth, requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { parseMultipartUpload } from '../../middlewares/upload.middleware.js';

export async function uploadRoutes(app: FastifyInstance) {
  app.post(
    '/uploads',
    { preHandler: pipeline(requireAuth, parseMultipartUpload) },
    UploadController.uploadMedia
  );
  app.get(
    '/uploads/private/:assetId',
    { preHandler: pipeline(optionalAuth) },
    UploadController.streamPrivateMedia
  );
}
