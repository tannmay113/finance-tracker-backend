import { GoalStatus, PrismaClient } from '@prisma/client';

export class GoalRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: {
    name: string;
    targetAmount: number;
    savedAmount: number;
    targetDate: Date;
    userId: string;
  }) {
    return this.prisma.goal.create({ data });
  }

  findMany(userId: string, status?: GoalStatus) {
    return this.prisma.goal.findMany({
      where: { userId, ...(status ? { status } : {}) },
      orderBy: { targetDate: 'asc' },
    });
  }

  findById(id: string, userId: string) {
    return this.prisma.goal.findFirst({ where: { id, userId } });
  }

  update(id: string, data: Record<string, unknown>) {
    return this.prisma.goal.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.goal.delete({ where: { id } });
  }
}
