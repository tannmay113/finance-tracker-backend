import { PrismaClient } from '@prisma/client';

export class BudgetRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: {
    name: string;
    amount: number;
    month: number;
    year: number;
    categoryId: string;
    userId: string;
  }) {
    return this.prisma.budget.create({
      data,
      include: { category: true },
    });
  }

  findMany(userId: string, month?: number, year?: number) {
    return this.prisma.budget.findMany({
      where: {
        userId,
        ...(month ? { month } : {}),
        ...(year ? { year } : {}),
      },
      include: { category: true },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });
  }

  findById(id: string, userId: string) {
    return this.prisma.budget.findFirst({
      where: { id, userId },
      include: { category: true },
    });
  }

  update(id: string, data: Record<string, unknown>) {
    return this.prisma.budget.update({
      where: { id },
      data,
      include: { category: true },
    });
  }

  delete(id: string) {
    return this.prisma.budget.delete({ where: { id } });
  }

  getSpentForCategory(userId: string, categoryId: string, month: number, year: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);
    return this.prisma.transaction.aggregate({
      where: {
        userId,
        categoryId,
        type: 'EXPENSE',
        date: { gte: startDate, lte: endDate },
      },
      _sum: { amount: true },
    });
  }
}
