import { FastifyInstance } from 'fastify';
import { GoalService } from '../services/goal.service.js';
import { GoalController } from '../controllers/goal.controller.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';

export async function goalRoutes(app: FastifyInstance) {
  const service = new GoalService(app);
  const controller = new GoalController(service);

  app.addHook('onRequest', authenticate);

  app.post('/', { schema: { tags: ['Goals'], security: [{ bearerAuth: [] }] } }, controller.create);
  app.get('/', { schema: { tags: ['Goals'], security: [{ bearerAuth: [] }] } }, controller.findAll);
  app.get('/:id', { schema: { tags: ['Goals'], security: [{ bearerAuth: [] }] } }, controller.findOne);
  app.patch('/:id', { schema: { tags: ['Goals'], security: [{ bearerAuth: [] }] } }, controller.update);
  app.delete('/:id', { schema: { tags: ['Goals'], security: [{ bearerAuth: [] }] } }, controller.delete);
}
