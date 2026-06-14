import { FastifyInstance } from 'fastify';
import { Role } from '@prisma/client';
import { UserService } from '../services/user.service.js';
import { UserController } from '../controllers/user.controller.js';
import { authenticate, authorize } from '../../../middlewares/auth.middleware.js';

export async function userRoutes(app: FastifyInstance) {
  const service = new UserService(app);
  const controller = new UserController(service);

  app.addHook('onRequest', authenticate);

  app.get('/profile', { schema: { tags: ['Users'], security: [{ bearerAuth: [] }] } }, controller.getProfile);
  app.patch('/profile', { schema: { tags: ['Users'], security: [{ bearerAuth: [] }] } }, controller.updateProfile);
  app.post('/change-password', { schema: { tags: ['Users'], security: [{ bearerAuth: [] }] } }, controller.changePassword);
  app.patch('/settings', { schema: { tags: ['Users'], security: [{ bearerAuth: [] }] } }, controller.updateSettings);

  app.get('/', {
    schema: { tags: ['Users'], security: [{ bearerAuth: [] }] },
    preHandler: authorize(Role.ADMIN),
  }, controller.listUsers);
}
