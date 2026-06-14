import { PrismaClient } from '@prisma/client';

export class NotificationService {
  constructor(private prisma: PrismaClient) {}

  async create(userId: string, title: string, message: string) {
    return this.prisma.notification.create({
      data: { userId, title, message },
    });
  }

  async createBudgetAlert(userId: string, budgetName: string, percentUsed: number) {
    return this.create(
      userId,
      'Budget Alert',
      `Budget "${budgetName}" is at ${percentUsed.toFixed(0)}% of its limit.`,
    );
  }
}
