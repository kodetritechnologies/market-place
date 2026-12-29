import type { FastifyReply, FastifyRequest } from 'fastify';
import { sendSuccess } from '../../helpers/response.helper.js';
import {
  listUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/common/notification.service.js';
import { getUserFavorites, toggleUserFavorite } from '../../services/frontend/user.service.js';

export const FrontendUserController = {
  getFavorites: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await getUserFavorites(request.auth!));
  },

  toggleFavorite: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { vendorId: string };
    return sendSuccess(reply, await toggleUserFavorite(request.auth!, params.vendorId));
  },

  listNotifications: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = request.query as { page?: number; limit?: number; unread_only?: string };
    return sendSuccess(
      reply,
      await listUserNotifications(request.auth!.userId.toHexString(), {
        page: q.page ? Number(q.page) : undefined,
        limit: q.limit ? Number(q.limit) : undefined,
        unread_only: q.unread_only === 'true',
      })
    );
  },

  markRead: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    return sendSuccess(reply, await markNotificationRead(request.auth!.userId.toHexString(), params.id));
  },

  markAllRead: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await markAllNotificationsRead(request.auth!.userId.toHexString()));
  },
};
