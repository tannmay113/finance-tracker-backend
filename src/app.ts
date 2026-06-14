import Fastify, { FastifyInstance } from 'fastify';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/error-handler.js';
import prismaPlugin from './plugins/prisma.js';
import securityPlugin from './plugins/security.js';
import jwtPlugin from './plugins/jwt.js';
import swaggerPlugin from './plugins/swagger.js';
import { registerRoutes } from './routes/index.js';
import { successResponse } from './utils/api-response.js';

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: env.NODE_ENV === 'production' ? 'info' : 'debug',
      transport:
        env.NODE_ENV !== 'production'
          ? { target: 'pino-pretty', options: { colorize: true } }
          : undefined,
    },
  });

  app.setErrorHandler(errorHandler);

  await app.register(prismaPlugin);
  await app.register(securityPlugin);
  await app.register(jwtPlugin);
  await app.register(swaggerPlugin);

  app.get('/health', {
    schema: {
      tags: ['Health'],
      description: 'Health check endpoint',
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                status: { type: 'string' },
                timestamp: { type: 'string' },
                uptime: { type: 'number' },
              },
            },
          },
        },
      },
    },
    handler: async () =>
      successResponse({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      }),
  });

  await app.register(
    async (api) => {
      await registerRoutes(api);
    },
    { prefix: env.API_PREFIX },
  );

  return app;
}
