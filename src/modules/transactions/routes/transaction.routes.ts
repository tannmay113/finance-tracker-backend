import { FastifyInstance } from 'fastify';
import { TransactionService } from '../services/transaction.service.js';
import { TransactionController } from '../controllers/transaction.controller.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';

export async function transactionRoutes(app: FastifyInstance) {
  const service = new TransactionService(app);
  const controller = new TransactionController(service);

  app.addHook('onRequest', authenticate);

  app.post('/', { schema: { tags: ['Transactions'], security: [{ bearerAuth: [] }] } }, controller.create);
  app.get('/', { schema: { tags: ['Transactions'], security: [{ bearerAuth: [] }] } }, controller.findAll);
  app.get('/:id', { schema: { tags: ['Transactions'], security: [{ bearerAuth: [] }] } }, controller.findOne);
  app.patch('/:id', { schema: { tags: ['Transactions'], security: [{ bearerAuth: [] }] } }, controller.update);
  app.delete('/:id', { schema: { tags: ['Transactions'], security: [{ bearerAuth: [] }] } }, controller.delete);
}
