import { RecurringFrequency, TransactionType } from '@prisma/client';
import { FastifyInstance } from 'fastify';
import { RecurringTransactionRepository } from '../repositories/recurring-transaction.repository.js';
import { NotFoundError } from '../../../utils/errors.js';

export function getNextExecutionDate(current: Date, frequency: RecurringFrequency): Date {
  const next = new Date(current);
  switch (frequency) {
    case 'DAILY':
      next.setDate(next.getDate() + 1);
      break;
    case 'WEEKLY':
      next.setDate(next.getDate() + 7);
      break;
    case 'MONTHLY':
      next.setMonth(next.getMonth() + 1);
      break;
    case 'YEARLY':
      next.setFullYear(next.getFullYear() + 1);
      break;
  }
  return next;
}

export class RecurringTransactionService {
  private repo: RecurringTransactionRepository;

  constructor(private app: FastifyInstance) {
    this.repo = new RecurringTransactionRepository(app.prisma);
  }

  create(userId: string, data: {
    amount: number;
    description?: string;
    type: TransactionType;
    frequency: RecurringFrequency;
    nextExecutionDate: Date;
    accountId?: string;
    categoryId?: string;
  }) {
    return this.repo.create({ ...data, userId });
  }

  findAll(userId: string) {
    return this.repo.findMany(userId);
  }

  async findOne(id: string, userId: string) {
    const item = await this.repo.findById(id, userId);
    if (!item) throw new NotFoundError('Recurring transaction not found');
    return item;
  }

  async update(id: string, userId: string, data: Record<string, unknown>) {
    await this.findOne(id, userId);
    return this.repo.update(id, data);
  }

  async delete(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.repo.delete(id);
  }

  async processDueTransactions() {
    const due = await this.repo.findDue(new Date());
    let processed = 0;

    for (const recurring of due) {
      if (!recurring.accountId) {
        await this.repo.update(recurring.id, {
          nextExecutionDate: getNextExecutionDate(recurring.nextExecutionDate, recurring.frequency),
        });
        continue;
      }

      await this.app.prisma.$transaction(async () => {
        await this.app.prisma.transaction.create({
          data: {
            amount: recurring.amount,
            description: recurring.description ?? `Recurring: ${recurring.frequency}`,
            date: new Date(),
            type: recurring.type,
            accountId: recurring.accountId!,
            categoryId: recurring.categoryId,
            userId: recurring.userId,
          },
        });

        const delta = recurring.type === 'INCOME' ? Number(recurring.amount) : -Number(recurring.amount);
        if (recurring.type !== 'TRANSFER') {
          await this.app.prisma.account.update({
            where: { id: recurring.accountId! },
            data: { balance: { increment: delta } },
          });
        }

        await this.repo.update(recurring.id, {
          nextExecutionDate: getNextExecutionDate(recurring.nextExecutionDate, recurring.frequency),
        });
      });

      processed++;
    }

    return { processed };
  }
}
