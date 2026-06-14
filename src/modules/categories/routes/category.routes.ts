import { FastifyInstance } from 'fastify';
import { CategoryService } from '../services/category.service.js';
import { CategoryController } from '../controllers/category.controller.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';

export async function categoryRoutes(app: FastifyInstance) {
  const service = new CategoryService(app);
  const controller = new CategoryController(service);

  app.addHook('onRequest', authenticate);

  app.post('/', { schema: { tags: ['Categories'], security: [{ bearerAuth: [] }] } }, controller.create);
  app.get('/', { schema: { tags: ['Categories'], security: [{ bearerAuth: [] }] } }, controller.findAll);
  app.get('/usage', { schema: { tags: ['Categories'], security: [{ bearerAuth: [] }] } }, controller.getUsage);
  app.get('/:id', { schema: { tags: ['Categories'], security: [{ bearerAuth: [] }] } }, controller.findOne);
  app.patch('/:id', { schema: { tags: ['Categories'], security: [{ bearerAuth: [] }] } }, controller.update);
  app.delete('/:id', { schema: { tags: ['Categories'], security: [{ bearerAuth: [] }] } }, controller.delete);
}
