import type { FastifyInstance } from 'fastify';
import { FrontendEventController } from '../../controllers/frontend/event.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline, requireEventContext } from '../../middlewares/policy.middleware.js';
import { validateBody } from '../../middlewares/validation.middleware.js';
import {
  createEventDocumentSchema,
  createEventRequirementSchema,
  createEventSchema,
  createEventTaskSchema,
  updateEventSchema,
  updateEventTaskSchema,
} from '../../validators/frontend/booking.validator.js';

export async function frontendEventRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: pipeline(requireAuth) }, FrontendEventController.list);
  app.post('/', { preHandler: pipeline(requireAuth, validateBody(createEventSchema)) }, FrontendEventController.create);
  app.get('/:id', { preHandler: pipeline(requireAuth, requireEventContext('id')) }, FrontendEventController.getDetail);
  app.patch('/:id', { preHandler: pipeline(requireAuth, requireEventContext('id'), validateBody(updateEventSchema)) }, FrontendEventController.update);
  app.post(
    '/:id/requirements',
    { preHandler: pipeline(requireAuth, requireEventContext('id'), validateBody(createEventRequirementSchema)) },
    FrontendEventController.addRequirement
  );
  app.post(
    '/:id/tasks',
    { preHandler: pipeline(requireAuth, requireEventContext('id'), validateBody(createEventTaskSchema)) },
    FrontendEventController.addTask
  );
  app.patch(
    '/:id/tasks/:taskId',
    { preHandler: pipeline(requireAuth, requireEventContext('id'), validateBody(updateEventTaskSchema)) },
    FrontendEventController.updateTask
  );
  app.post(
    '/:id/documents',
    { preHandler: pipeline(requireAuth, requireEventContext('id'), validateBody(createEventDocumentSchema)) },
    FrontendEventController.addDocument
  );
}
