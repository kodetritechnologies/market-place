import type { ApiRouter } from '../../types/http.js';
import { FrontendOrganizationController } from '../../controllers/frontend/organization.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline, requireOrgManagerAccess } from '../../middlewares/policy.middleware.js';
import { validateBody } from '../../middlewares/validation.middleware.js';
import {
  createOrganizationSchema,
  inviteOrgMemberSchema,
  updateMemberRoleSchema,
} from '../../validators/frontend/user.validator.js';

export async function frontendOrganizationRoutes(app: ApiRouter) {
  app.get('/organizations', { preHandler: pipeline(requireAuth) }, FrontendOrganizationController.listMine);
  app.post(
    '/organizations',
    { preHandler: pipeline(requireAuth, validateBody(createOrganizationSchema)) },
    FrontendOrganizationController.create
  );
  app.get(
    '/organizations/:id/members',
    { preHandler: pipeline(requireAuth, requireOrgManagerAccess()) },
    FrontendOrganizationController.listMembers
  );
  app.post(
    '/organizations/:id/members',
    { preHandler: pipeline(requireAuth, requireOrgManagerAccess(), validateBody(inviteOrgMemberSchema)) },
    FrontendOrganizationController.inviteMember
  );
  app.patch(
    '/organizations/:id/members/:memberId',
    { preHandler: pipeline(requireAuth, requireOrgManagerAccess(), validateBody(updateMemberRoleSchema)) },
    FrontendOrganizationController.updateMember
  );

  app.get('/rbac/roles', { preHandler: pipeline(requireAuth) }, FrontendOrganizationController.listRoles);
}
