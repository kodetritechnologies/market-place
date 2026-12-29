import type { FastifyReply, FastifyRequest } from 'fastify';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import {
  addEventDocument,
  addEventRequirement,
  addEventTask,
  createEventWorkspace,
  getEventWorkspaceDetail,
  listUserEvents,
  updateEventTask,
  updateEventWorkspace,
} from '../../services/frontend/event.service.js';

export const FrontendEventController = {
  list: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = request.query as { page?: number; limit?: number; status?: string };
    return sendSuccess(reply, await listUserEvents(request.auth!, q));
  },

  create: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createEventWorkspace(request.auth!, body));
  },

  getDetail: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    return sendSuccess(reply, await getEventWorkspaceDetail(request.auth!, params.id));
  },

  update: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateEventWorkspace(request.auth!, params.id, body));
  },

  addRequirement: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendCreated(reply, await addEventRequirement(request.auth!, params.id, body));
  },

  addTask: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendCreated(reply, await addEventTask(request.auth!, params.id, body));
  },

  updateTask: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string; taskId: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateEventTask(request.auth!, params.id, params.taskId, body));
  },

  addDocument: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendCreated(reply, await addEventDocument(request.auth!, params.id, body));
  },
};
