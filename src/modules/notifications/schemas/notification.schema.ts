import { z } from 'zod';

export const notificationIdSchema = z.object({
  id: z.string().uuid(),
});

export const notificationFilterSchema = z.object({
  isRead: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
