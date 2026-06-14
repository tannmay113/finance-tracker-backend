import { FastifyInstance } from 'fastify';
import { AuthService } from '../services/auth.service.js';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';

export async function authRoutes(app: FastifyInstance) {
  const service = new AuthService(app);
  const controller = new AuthController(service);

  app.post('/register', { schema: { tags: ['Auth'] } }, controller.register);
  app.post('/login', { schema: { tags: ['Auth'] } }, controller.login);
  app.post('/refresh', { schema: { tags: ['Auth'] } }, controller.refresh);
  app.post('/forgot-password', { schema: { tags: ['Auth'] } }, controller.forgotPassword);
  app.post('/reset-password', { schema: { tags: ['Auth'] } }, controller.resetPassword);
  app.post('/verify-email', { schema: { tags: ['Auth'] } }, controller.verifyEmail);

  app.post('/logout', { schema: { tags: ['Auth'], security: [{ bearerAuth: [] }] }, preHandler: authenticate }, controller.logout);
  app.get('/me', { schema: { tags: ['Auth'], security: [{ bearerAuth: [] }] }, preHandler: authenticate }, controller.me);
}
