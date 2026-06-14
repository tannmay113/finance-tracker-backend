import { FastifyInstance } from 'fastify';
import { RecurringTransactionService } from '../services/recurring-transaction.service.js';
import { RecurringTransactionController } from '../controllers/recurring-transaction.controller.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';

export async function recurringTransactionRoutes(app: FastifyInstance) {
  const service = new RecurringTransactionService(app);
  const controller = new RecurringTransactionController(service);

  app.addHook('onRequest', authenticate);

  app.post('/', { schema: { tags: ['Recurring Transactions'], security: [{ bearerAuth: [] }] } }, controller.create);
  app.get('/', { schema: { tags: ['Recurring Transactions'], security: [{ bearerAuth: [] }] } }, controller.findAll);
  app.get('/:id', { schema: { tags: ['Recurring Transactions'], security: [{ bearerAuth: [] }] } }, controller.findOne);
  app.patch('/:id', { schema: { tags: ['Recurring Transactions'], security: [{ bearerAuth: [] }] } }, controller.update);
  app.delete('/:id', { schema: { tags: ['Recurring Transactions'], security: [{ bearerAuth: [] }] } }, controller.delete);
}
