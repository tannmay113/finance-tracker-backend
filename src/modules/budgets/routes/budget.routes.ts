import { FastifyInstance } from 'fastify';
import { BudgetService } from '../services/budget.service.js';
import { BudgetController } from '../controllers/budget.controller.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';

export async function budgetRoutes(app: FastifyInstance) {
  const service = new BudgetService(app);
  const controller = new BudgetController(service);

  app.addHook('onRequest', authenticate);

  app.post('/', { schema: { tags: ['Budgets'], security: [{ bearerAuth: [] }] } }, controller.create);
  app.get('/', { schema: { tags: ['Budgets'], security: [{ bearerAuth: [] }] } }, controller.findAll);
  app.get('/:id', { schema: { tags: ['Budgets'], security: [{ bearerAuth: [] }] } }, controller.findOne);
  app.patch('/:id', { schema: { tags: ['Budgets'], security: [{ bearerAuth: [] }] } }, controller.update);
  app.delete('/:id', { schema: { tags: ['Budgets'], security: [{ bearerAuth: [] }] } }, controller.delete);
}
