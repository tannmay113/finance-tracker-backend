import { AccountType, PrismaClient } from '@prisma/client';

export class AccountRepository {
  constructor(private prisma: PrismaClient) {}

  create(userId: string, data: { name: string; type: AccountType; balance: number }) {
    return this.prisma.account.create({ data: { ...data, userId } });
  }

  findByUser(userId: string) {
    return this.prisma.account.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  findById(id: string, userId: string) {
    return this.prisma.account.findFirst({ where: { id, userId } });
  }

  update(id: string, data: Partial<{ name: string; type: AccountType; balance: number }>) {
    return this.prisma.account.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.account.delete({ where: { id } });
  }

  getTotalBalance(userId: string) {
    return this.prisma.account.aggregate({
      where: { userId },
      _sum: { balance: true },
    });
  }
}
