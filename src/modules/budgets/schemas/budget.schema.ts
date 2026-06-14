import { z } from 'zod';

export const createBudgetSchema = z.object({
  name: z.string().min(1).max(100),
  amount: z.coerce.number().positive(),
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2000),
  categoryId: z.string().uuid(),
});

export const updateBudgetSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  amount: z.coerce.number().positive().optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2000).optional(),
  categoryId: z.string().uuid().optional(),
});

export const budgetIdSchema = z.object({
  id: z.string().uuid(),
});

export const budgetFilterSchema = z.object({
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().optional(),
});
