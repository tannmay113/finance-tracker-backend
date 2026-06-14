import { z } from 'zod';

export const goalStatusEnum = z.enum(['ACTIVE', 'COMPLETED']);

export const createGoalSchema = z.object({
  name: z.string().min(1).max(100),
  targetAmount: z.coerce.number().positive(),
  savedAmount: z.coerce.number().min(0).default(0),
  targetDate: z.coerce.date(),
});

export const updateGoalSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  targetAmount: z.coerce.number().positive().optional(),
  savedAmount: z.coerce.number().min(0).optional(),
  targetDate: z.coerce.date().optional(),
  status: goalStatusEnum.optional(),
});

export const goalIdSchema = z.object({
  id: z.string().uuid(),
});
