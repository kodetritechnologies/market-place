import type { FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from '../constants/messages.js';

export function registerErrorMiddleware(app: FastifyInstance): void {
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        success: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      });
    }

    if (error instanceof ZodError) {
      return reply.status(400).send({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: error.flatten(),
        },
      });
    }

    const errObj = error as { statusCode?: number; code?: number; message?: string };

    if (errObj.statusCode === 429) {
      return reply.status(429).send({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please try again shortly.',
        },
      });
    }

    if (errObj.code === 11000) {
      return reply.status(409).send({
        success: false,
        error: {
          code: 'DUPLICATE_RESOURCE',
          message: 'A record with the same unique identifier already exists.',
        },
      });
    }

    request.log.error({ err: error }, 'Unhandled API error');
    const statusCode = errObj.statusCode ?? 500;
    return reply.status(statusCode >= 400 ? statusCode : 500).send({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: statusCode < 500 && errObj.message ? errObj.message : 'An unexpected server error occurred',
      },
    });
  });
}
