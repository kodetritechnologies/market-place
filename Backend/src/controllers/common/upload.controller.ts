import type { FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../../constants/messages.js';
import { sendCreated } from '../../helpers/response.helper.js';
import { resolvePrivateMediaStream, saveUploadedMedia } from '../../services/common/upload.service.js';

export const UploadController = {
  uploadMedia: async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.uploadedFile) {
      throw AppError.badRequest('Multipart file payload is required');
    }
    const q = request.query as { purpose?: any; visibility?: 'public' | 'private'; vendor_id?: string };
    const result = await saveUploadedMedia(request.auth!, request.uploadedFile, {
      purpose: q.purpose,
      visibility: q.visibility,
      vendorId: q.vendor_id,
    });
    return sendCreated(reply, result);
  },

  streamPrivateMedia: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { assetId: string };
    const q = request.query as { expires?: string; sig?: string };
    const file = await resolvePrivateMediaStream({
      assetId: params.assetId,
      expires: q.expires,
      sig: q.sig,
      auth: request.auth ?? null,
    });
    reply.header('Content-Type', file.mimeType);
    reply.header('Content-Disposition', `inline; filename="${file.fileName}"`);
    return reply.send(file.buffer);
  },
};
