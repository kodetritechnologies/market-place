import type { FastifyRequest, preHandlerHookHandler } from 'fastify';
import { ZodTypeAny, z } from 'zod';
import { AppError } from '../constants/messages.js';

export function validateBody<T extends ZodTypeAny>(schema: T): preHandlerHookHandler {
  return async (request: FastifyRequest): Promise<void> => {
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      throw AppError.badRequest('Request body validation failed', parsed.error.flatten(), 'VALIDATION_ERROR');
    }
    request.validatedBody = parsed.data as z.infer<T>;
  };
}

export function validateQuery<T extends ZodTypeAny>(schema: T): preHandlerHookHandler {
  return async (request: FastifyRequest): Promise<void> => {
    const parsed = schema.safeParse(request.query);
    if (!parsed.success) {
      throw AppError.badRequest('Query parameter validation failed', parsed.error.flatten(), 'VALIDATION_ERROR');
    }
    request.validatedQuery = parsed.data as z.infer<T>;
  };
}

export function validateParams<T extends ZodTypeAny>(schema: T): preHandlerHookHandler {
  return async (request: FastifyRequest): Promise<void> => {
    const parsed = schema.safeParse(request.params);
    if (!parsed.success) {
      throw AppError.badRequest('Route parameter validation failed', parsed.error.flatten(), 'VALIDATION_ERROR');
    }
    request.validatedParams = parsed.data as z.infer<T>;
  };
}

export function getBody<T>(request: FastifyRequest): T {
  return (request.validatedBody ?? request.body) as T;
}

export function getQuery<T>(request: FastifyRequest): T {
  return (request.validatedQuery ?? request.query) as T;
}
