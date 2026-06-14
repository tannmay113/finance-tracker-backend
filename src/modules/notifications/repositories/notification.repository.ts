import { PrismaClient } from '@prisma/client';

export class NotificationRepository {
  constructor(private prisma: PrismaClient) {}

  findMany(userId: string, isRead: boolean | undefined, skip: number, take: number) {
    return this.prisma.notification.findMany({
      where: { userId, ...(isRead !== undefined ? { isRead } : {}) },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  count(userId: string, isRead?: boolean) {
    return this.prisma.notification.count({
      where: { userId, ...(isRead !== undefined ? { isRead } : {}) },
    });
  }

  findById(id: string, userId: string) {
    return this.prisma.notification.findFirst({ where: { id, userId } });
  }

  markAsRead(id: string) {
    return this.prisma.notification.update({ where: { id }, data: { isRead: true } });
  }

  markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
  }

  delete(id: string) {
    return this.prisma.notification.delete({ where: { id } });
  }

  getUnreadCount(userId: string) {
    return this.prisma.notification.count({ where: { userId, isRead: false } });
  }
}
