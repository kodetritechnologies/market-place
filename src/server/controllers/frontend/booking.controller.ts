import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody, getQuery } from '../../middlewares/validation.middleware.js';
import {
  createDirectBooking,
  getBookingDetail,
  listUserBookings,
  toggleBookingChecklistItem,
  transitionBookingState,
} from '../../services/frontend/booking.service.js';

export const FrontendBookingController = {
  list: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<any>(request);
    return sendSuccess(reply, await listUserBookings(request.auth!, q));
  },

  create: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createDirectBooking(request.auth!, body));
  },

  getDetail: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await getBookingDetail(request.bookingContext!));
  },

  accept: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<{ reason?: string }>(request);
    return sendSuccess(
      reply,
      await transitionBookingState(request.auth!, request.bookingContext!, 'awaiting_payment', body.reason)
    );
  },

  reject: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<{ reason?: string }>(request);
    return sendSuccess(
      reply,
      await transitionBookingState(request.auth!, request.bookingContext!, 'rejected', body.reason)
    );
  },

  cancel: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<{ reason?: string }>(request);
    return sendSuccess(
      reply,
      await transitionBookingState(request.auth!, request.bookingContext!, 'cancelled', body.reason)
    );
  },

  markInProgress: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<{ reason?: string }>(request);
    return sendSuccess(
      reply,
      await transitionBookingState(request.auth!, request.bookingContext!, 'in_progress', body.reason)
    );
  },

  complete: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<{ reason?: string }>(request);
    return sendSuccess(
      reply,
      await transitionBookingState(request.auth!, request.bookingContext!, 'completed', body.reason)
    );
  },

  toggleChecklist: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<{ checklist_item_id?: string; checklist_done?: boolean }>(request);
    return sendSuccess(
      reply,
      await toggleBookingChecklistItem(
        request.bookingContext!,
        body.checklist_item_id ?? '',
        Boolean(body.checklist_done)
      )
    );
  },
};
