import { z } from 'zod';

export const transactionTypeEnum = z.enum(['INCOME', 'EXPENSE', 'TRANSFER']);

export const createTransactionSchema = z.object({
  amount: z.coerce.number().positive(),
  description: z.string().max(500).optional(),
  date: z.coerce.date(),
  type: transactionTypeEnum,
  accountId: z.string().uuid(),
  categoryId: z.string().uuid().optional(),
});

export const updateTransactionSchema = z.object({
  amount: z.coerce.number().positive().optional(),
  description: z.string().max(500).optional(),
  date: z.coerce.date().optional(),
  type: transactionTypeEnum.optional(),
  accountId: z.string().uuid().optional(),
  categoryId: z.string().uuid().nullable().optional(),
});

export const transactionIdSchema = z.object({
  id: z.string().uuid(),
});

export const transactionFilterSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.enum(['date', 'amount', 'createdAt']).default('date'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  type: transactionTypeEnum.optional(),
  categoryId: z.string().uuid().optional(),
  accountId: z.string().uuid().optional(),
  search: z.string().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});
