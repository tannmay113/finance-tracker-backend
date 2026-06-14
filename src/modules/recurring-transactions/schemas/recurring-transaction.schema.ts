import { z } from 'zod';

export const frequencyEnum = z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']);
export const transactionTypeEnum = z.enum(['INCOME', 'EXPENSE', 'TRANSFER']);

export const createRecurringSchema = z.object({
  amount: z.coerce.number().positive(),
  description: z.string().max(500).optional(),
  type: transactionTypeEnum.default('EXPENSE'),
  frequency: frequencyEnum,
  nextExecutionDate: z.coerce.date(),
  accountId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
});

export const updateRecurringSchema = z.object({
  amount: z.coerce.number().positive().optional(),
  description: z.string().max(500).optional(),
  type: transactionTypeEnum.optional(),
  frequency: frequencyEnum.optional(),
  nextExecutionDate: z.coerce.date().optional(),
  accountId: z.string().uuid().nullable().optional(),
  categoryId: z.string().uuid().nullable().optional(),
  isActive: z.boolean().optional(),
});

export const recurringIdSchema = z.object({
  id: z.string().uuid(),
});
