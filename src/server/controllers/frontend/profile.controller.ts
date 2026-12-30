import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import { getCurrentUserProfile } from '../../services/frontend/auth.service.js';
import { updateUserProfile } from '../../services/frontend/user.service.js';

export const FrontendProfileController = {
  getProfile: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await getCurrentUserProfile(request.auth!));
  },

  updateProfile: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateUserProfile(request.auth!, body));
  },
};
