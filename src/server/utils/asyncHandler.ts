import type { FastifyReply, FastifyRequest } from 'fastify';

export type RouteHandlerFn = (request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;

export function asyncHandler(fn: RouteHandlerFn): RouteHandlerFn {
  return async (request: FastifyRequest, reply: FastifyReply) => fn(request, reply);
}
