import { FastifyInstance } from 'fastify';
import { DashboardService } from '../services/dashboard.service.js';
import { DashboardController } from '../controllers/dashboard.controller.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';

export async function dashboardRoutes(app: FastifyInstance) {
  const service = new DashboardService(app);
  const controller = new DashboardController(service);

  app.addHook('onRequest', authenticate);

  app.get('/', { schema: { tags: ['Dashboard'], security: [{ bearerAuth: [] }] } }, controller.getOverview);
  app.get('/reports/monthly', { schema: { tags: ['Dashboard'], security: [{ bearerAuth: [] }] } }, controller.getMonthlyReport);
  app.get('/reports/yearly', { schema: { tags: ['Dashboard'], security: [{ bearerAuth: [] }] } }, controller.getYearlyReport);
  app.get('/analytics/expense-breakdown', { schema: { tags: ['Dashboard'], security: [{ bearerAuth: [] }] } }, controller.getExpenseBreakdown);
  app.get('/analytics/savings-rate', { schema: { tags: ['Dashboard'], security: [{ bearerAuth: [] }] } }, controller.getSavingsRate);
  app.get('/analytics/financial-score', { schema: { tags: ['Dashboard'], security: [{ bearerAuth: [] }] } }, controller.getFinancialScore);
}
