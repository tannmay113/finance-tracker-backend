import { PrismaClient, RecurringFrequency, TransactionType } from '@prisma/client';

export class RecurringTransactionRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: {
    amount: number;
    description?: string;
    type: TransactionType;
    frequency: RecurringFrequency;
    nextExecutionDate: Date;
    accountId?: string;
    categoryId?: string;
    userId: string;
  }) {
    return this.prisma.recurringTransaction.create({ data });
  }

  findMany(userId: string) {
    return this.prisma.recurringTransaction.findMany({
      where: { userId },
      orderBy: { nextExecutionDate: 'asc' },
    });
  }

  findById(id: string, userId: string) {
    return this.prisma.recurringTransaction.findFirst({ where: { id, userId } });
  }

  findDue(date: Date) {
    return this.prisma.recurringTransaction.findMany({
      where: { isActive: true, nextExecutionDate: { lte: date } },
    });
  }

  update(id: string, data: Record<string, unknown>) {
    return this.prisma.recurringTransaction.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.recurringTransaction.delete({ where: { id } });
  }
}
