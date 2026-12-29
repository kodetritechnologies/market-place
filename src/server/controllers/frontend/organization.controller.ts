import type { FastifyReply, FastifyRequest } from 'fastify';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import {
  createOrganizationForUser,
  inviteOrganizationMember,
  listOrganizationMembers,
  listRbacRoles,
  listUserOrganizations,
  updateOrganizationMember,
} from '../../services/frontend/organization.service.js';

export const FrontendOrganizationController = {
  listMine: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listUserOrganizations(request.auth!));
  },

  create: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createOrganizationForUser(request.auth!, body));
  },

  listMembers: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    return sendSuccess(reply, await listOrganizationMembers(params.id));
  },

  inviteMember: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendCreated(reply, await inviteOrganizationMember(request.auth!, params.id, body));
  },

  updateMember: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string; memberId: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateOrganizationMember(params.id, params.memberId, body));
  },

  listRoles: async (_request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listRbacRoles());
  },
};
