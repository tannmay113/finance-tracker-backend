import { z } from 'zod';

export const categoryTypeEnum = z.enum(['INCOME', 'EXPENSE']);

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  type: categoryTypeEnum,
});

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: categoryTypeEnum.optional(),
});

export const categoryIdSchema = z.object({
  id: z.string().uuid(),
});
