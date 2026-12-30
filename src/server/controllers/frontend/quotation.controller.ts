import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import {
  convertQuotationToBooking,
  createEventLead,
  decideOnQuotation,
  getQuotationDetail,
  grantLeadConsentToVendor,
  listLeadsForUserOrVendor,
  listQuotations,
  reviseQuotation,
  submitQuotationForLead,
} from '../../services/frontend/quotation.service.js';

export const FrontendQuotationController = {
  createLead: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createEventLead(request.auth!, body));
  },

  listLeads: async (request: ApiRequest, reply: ApiReply) => {
    const q = request.query as { mode?: string; page?: number; limit?: number };
    return sendSuccess(reply, await listLeadsForUserOrVendor(request.auth!, q));
  },

  grantConsent: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ vendor_id: string; share_exact_venue: boolean }>(request);
    return sendSuccess(reply, await grantLeadConsentToVendor(request.auth!, params.id, body));
  },

  createQuotation: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await submitQuotationForLead(request.auth!, body));
  },

  listQuotations: async (request: ApiRequest, reply: ApiReply) => {
    const q = request.query as { event_id?: string; lead_id?: string };
    return sendSuccess(reply, await listQuotations(request.auth!, q));
  },

  getQuotationDetail: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    return sendSuccess(reply, await getQuotationDetail(request.auth!, params.id));
  },

  revise: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await reviseQuotation(request.auth!, params.id, body));
  },

  shortlist: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    return sendSuccess(reply, await decideOnQuotation(request.auth!, params.id, 'shortlisted'));
  },

  accept: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    return sendSuccess(reply, await decideOnQuotation(request.auth!, params.id, 'accepted'));
  },

  reject: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    return sendSuccess(reply, await decideOnQuotation(request.auth!, params.id, 'rejected'));
  },

  convertToBooking: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    return sendCreated(reply, await convertQuotationToBooking(request.auth!, params.id));
  },
};
