import { FastifyInstance } from 'fastify';
import { authRoutes } from '../modules/auth/routes/auth.routes.js';
import { userRoutes } from '../modules/users/routes/user.routes.js';
import { accountRoutes } from '../modules/accounts/routes/account.routes.js';
import { transactionRoutes } from '../modules/transactions/routes/transaction.routes.js';
import { categoryRoutes } from '../modules/categories/routes/category.routes.js';
import { budgetRoutes } from '../modules/budgets/routes/budget.routes.js';
import { goalRoutes } from '../modules/goals/routes/goal.routes.js';
import { dashboardRoutes } from '../modules/dashboard/routes/dashboard.routes.js';
import { notificationRoutes } from '../modules/notifications/routes/notification.routes.js';
import { recurringTransactionRoutes } from '../modules/recurring-transactions/routes/recurring-transaction.routes.js';

export async function registerRoutes(app: FastifyInstance) {
  await app.register(authRoutes, { prefix: '/auth' });
  await app.register(userRoutes, { prefix: '/users' });
  await app.register(accountRoutes, { prefix: '/accounts' });
  await app.register(transactionRoutes, { prefix: '/transactions' });
  await app.register(categoryRoutes, { prefix: '/categories' });
  await app.register(budgetRoutes, { prefix: '/budgets' });
  await app.register(goalRoutes, { prefix: '/goals' });
  await app.register(dashboardRoutes, { prefix: '/dashboard' });
  await app.register(notificationRoutes, { prefix: '/notifications' });
  await app.register(recurringTransactionRoutes, { prefix: '/recurring-transactions' });
}
