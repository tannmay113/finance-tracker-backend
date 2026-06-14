import { CategoryType, PrismaClient } from '@prisma/client';

export class CategoryRepository {
  constructor(private prisma: PrismaClient) {}

  create(userId: string, data: { name: string; type: CategoryType }) {
    return this.prisma.category.create({ data: { ...data, userId } });
  }

  findByUser(userId: string, type?: CategoryType) {
    return this.prisma.category.findMany({
      where: { userId, ...(type ? { type } : {}) },
      orderBy: { name: 'asc' },
      include: { _count: { select: { transactions: true } } },
    });
  }

  findById(id: string, userId: string) {
    return this.prisma.category.findFirst({
      where: { id, userId },
      include: { _count: { select: { transactions: true } } },
    });
  }

  update(id: string, data: Partial<{ name: string; type: CategoryType }>) {
    return this.prisma.category.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.category.delete({ where: { id } });
  }

  getUsageByCategory(userId: string, startDate: Date, endDate: Date) {
    return this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: {
        userId,
        type: 'EXPENSE',
        date: { gte: startDate, lte: endDate },
        categoryId: { not: null },
      },
      _sum: { amount: true },
    });
  }
}
