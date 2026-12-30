import type { ApiReply } from '../types/http.js';

export function sendSuccess<T>(reply: ApiReply, data: T, statusCode = 200) {
  return reply.status(statusCode).send({
    success: true,
    data,
  });
}

export function sendCreated<T>(reply: ApiReply, data: T) {
  return sendSuccess(reply, data, 201);
}
