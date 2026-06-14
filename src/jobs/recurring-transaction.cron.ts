import cron from 'node-cron';
import { FastifyInstance } from 'fastify';
import { RecurringTransactionService } from '../modules/recurring-transactions/services/recurring-transaction.service.js';

export function startRecurringTransactionCron(app: FastifyInstance) {
  cron.schedule('0 * * * *', async () => {
    try {
      const service = new RecurringTransactionService(app);
      const result = await service.processDueTransactions();
      if (result.processed > 0) {
        app.log.info(`Processed ${result.processed} recurring transactions`);
      }
    } catch (error) {
      app.log.error(error, 'Failed to process recurring transactions');
    }
  });

  app.log.info('Recurring transaction cron job scheduled (every hour)');
}
