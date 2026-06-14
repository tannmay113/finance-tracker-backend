import { buildApp } from './app.js';
import { env } from './config/env.js';
import { startRecurringTransactionCron } from './jobs/recurring-transaction.cron.js';

async function start() {
  try {
    const app = await buildApp();

    if (env.NODE_ENV !== 'test') {
      startRecurringTransactionCron(app);
    }

    await app.listen({ port: env.PORT, host: env.HOST });

    app.log.info(`Server running at http://${env.HOST}:${env.PORT}`);
    app.log.info(`API prefix: ${env.API_PREFIX}`);
    if (env.SWAGGER_ENABLED) {
      app.log.info(`Swagger docs: http://${env.HOST}:${env.PORT}/docs`);
    }
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
