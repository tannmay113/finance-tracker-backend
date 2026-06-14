import { FastifyReply, FastifyRequest } from 'fastify';
import { NotificationService } from '../services/notification.service.js';
import { validate } from '../../../utils/validate.js';
import { notificationIdSchema, notificationFilterSchema } from '../schemas/notification.schema.js';
import { successResponse } from '../../../utils/api-response.js';

export class NotificationController {
  constructor(private service: NotificationService) {}

  findAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = validate(notificationFilterSchema, request.query);
    const result = await this.service.findAll(
      request.user!.id,
      query.isRead,
      query.page ?? 1,
      query.limit ?? 20,
    );
    return reply.send(successResponse(result));
  };

  getUnreadCount = async (request: FastifyRequest, reply: FastifyReply) => {
    const count = await this.service.getUnreadCount(request.user!.id);
    return reply.send(successResponse({ count }));
  };

  markAsRead = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(notificationIdSchema, request.params);
    const notification = await this.service.markAsRead(id, request.user!.id);
    return reply.send(successResponse(notification, 'Marked as read'));
  };

  markAllAsRead = async (request: FastifyRequest, reply: FastifyReply) => {
    await this.service.markAllAsRead(request.user!.id);
    return reply.send(successResponse(null, 'All notifications marked as read'));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(notificationIdSchema, request.params);
    await this.service.delete(id, request.user!.id);
    return reply.send(successResponse(null, 'Notification deleted'));
  };
}
