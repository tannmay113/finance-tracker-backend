import { FastifyInstance } from 'fastify';
import { AccountService } from '../services/account.service.js';
import { AccountController } from '../controllers/account.controller.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';

export async function accountRoutes(app: FastifyInstance) {
  const service = new AccountService(app);
  const controller = new AccountController(service);

  app.addHook('onRequest', authenticate);

  app.post('/', { schema: { tags: ['Accounts'], security: [{ bearerAuth: [] }] } }, controller.create);
  app.get('/', { schema: { tags: ['Accounts'], security: [{ bearerAuth: [] }] } }, controller.findAll);
  app.get('/:id', { schema: { tags: ['Accounts'], security: [{ bearerAuth: [] }] } }, controller.findOne);
  app.patch('/:id', { schema: { tags: ['Accounts'], security: [{ bearerAuth: [] }] } }, controller.update);
  app.delete('/:id', { schema: { tags: ['Accounts'], security: [{ bearerAuth: [] }] } }, controller.delete);
}
