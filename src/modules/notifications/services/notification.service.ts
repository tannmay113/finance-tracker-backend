import { FastifyInstance } from 'fastify';
import { NotificationRepository } from '../repositories/notification.repository.js';
import { NotFoundError } from '../../../utils/errors.js';
import { buildPaginatedResult, getPaginationParams } from '../../../utils/pagination.js';

export class NotificationService {
  private repo: NotificationRepository;

  constructor(app: FastifyInstance) {
    this.repo = new NotificationRepository(app.prisma);
  }

  async findAll(userId: string, isRead: boolean | undefined, page: number, limit: number) {
    const { skip, take } = getPaginationParams({ page, limit, sortOrder: 'desc' });
    const [items, total] = await Promise.all([
      this.repo.findMany(userId, isRead, skip, take),
      this.repo.count(userId, isRead),
    ]);
    return buildPaginatedResult(items, total, page, limit);
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.repo.findById(id, userId);
    if (!notification) throw new NotFoundError('Notification not found');
    return this.repo.markAsRead(id);
  }

  markAllAsRead(userId: string) {
    return this.repo.markAllAsRead(userId);
  }

  async delete(id: string, userId: string) {
    const notification = await this.repo.findById(id, userId);
    if (!notification) throw new NotFoundError('Notification not found');
    return this.repo.delete(id);
  }

  getUnreadCount(userId: string) {
    return this.repo.getUnreadCount(userId);
  }
}
