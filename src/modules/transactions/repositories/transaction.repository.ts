import { Prisma, PrismaClient, TransactionType } from '@prisma/client';

export class TransactionRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: {
    amount: number;
    description?: string;
    date: Date;
    type: TransactionType;
    accountId: string;
    categoryId?: string;
    userId: string;
  }) {
    return this.prisma.transaction.create({
      data,
      include: { account: true, category: true },
    });
  }

  findMany(userId: string, where: Prisma.TransactionWhereInput, skip: number, take: number, orderBy: Prisma.TransactionOrderByWithRelationInput) {
    return this.prisma.transaction.findMany({
      where: { userId, ...where },
      skip,
      take,
      orderBy,
      include: { account: true, category: true },
    });
  }

  count(userId: string, where: Prisma.TransactionWhereInput) {
    return this.prisma.transaction.count({ where: { userId, ...where } });
  }

  findById(id: string, userId: string) {
    return this.prisma.transaction.findFirst({
      where: { id, userId },
      include: { account: true, category: true },
    });
  }

  update(id: string, data: Prisma.TransactionUpdateInput) {
    return this.prisma.transaction.update({
      where: { id },
      data,
      include: { account: true, category: true },
    });
  }

  delete(id: string) {
    return this.prisma.transaction.delete({ where: { id } });
  }

  sumByType(userId: string, type: TransactionType, startDate?: Date, endDate?: Date) {
    return this.prisma.transaction.aggregate({
      where: {
        userId,
        type,
        ...(startDate && endDate ? { date: { gte: startDate, lte: endDate } } : {}),
      },
      _sum: { amount: true },
    });
  }

  groupByMonth(userId: string, type: TransactionType, year: number) {
    return this.prisma.$queryRaw<{ month: number; total: number }[]>`
      SELECT EXTRACT(MONTH FROM date)::int as month, SUM(amount)::float as total
      FROM transactions
      WHERE user_id = ${userId}::uuid AND type = ${type}::"TransactionType"
        AND EXTRACT(YEAR FROM date) = ${year}
      GROUP BY EXTRACT(MONTH FROM date)
      ORDER BY month
    `;
  }
}
