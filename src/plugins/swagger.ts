import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { FastifyInstance } from 'fastify';
import { env } from '../config/env.js';

const swaggerPlugin = fp(async (fastify: FastifyInstance) => {
  if (!env.SWAGGER_ENABLED) return;

  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'Personal Finance Tracker API',
        description: 'REST API for Personal Finance Tracker application',
        version: '1.0.0',
      },
      servers: [
        {
          url: `http://localhost:${env.PORT}${env.API_PREFIX}`,
          description: 'Development server',
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
      tags: [
        { name: 'Health', description: 'Health check endpoints' },
        { name: 'Auth', description: 'Authentication endpoints' },
        { name: 'Users', description: 'User management' },
        { name: 'Accounts', description: 'Account management' },
        { name: 'Transactions', description: 'Transaction management' },
        { name: 'Categories', description: 'Category management' },
        { name: 'Budgets', description: 'Budget management' },
        { name: 'Goals', description: 'Goal management' },
        { name: 'Dashboard', description: 'Dashboard analytics' },
        { name: 'Notifications', description: 'Notification management' },
        { name: 'Recurring Transactions', description: 'Recurring transaction management' },
      ],
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
  });
});

export default swaggerPlugin;
