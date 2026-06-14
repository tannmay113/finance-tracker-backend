import { FastifyInstance } from 'fastify';
import { NotificationService } from '../services/notification.service.js';
import { NotificationController } from '../controllers/notification.controller.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';

export async function notificationRoutes(app: FastifyInstance) {
  const service = new NotificationService(app);
  const controller = new NotificationController(service);

  app.addHook('onRequest', authenticate);

  app.get('/', { schema: { tags: ['Notifications'], security: [{ bearerAuth: [] }] } }, controller.findAll);
  app.get('/unread-count', { schema: { tags: ['Notifications'], security: [{ bearerAuth: [] }] } }, controller.getUnreadCount);
  app.patch('/read-all', { schema: { tags: ['Notifications'], security: [{ bearerAuth: [] }] } }, controller.markAllAsRead);
  app.patch('/:id/read', { schema: { tags: ['Notifications'], security: [{ bearerAuth: [] }] } }, controller.markAsRead);
  app.delete('/:id', { schema: { tags: ['Notifications'], security: [{ bearerAuth: [] }] } }, controller.delete);
}
