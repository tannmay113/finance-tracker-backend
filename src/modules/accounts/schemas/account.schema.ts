import { z } from 'zod';

export const accountTypeEnum = z.enum(['CASH', 'BANK', 'WALLET', 'CREDIT_CARD']);

export const createAccountSchema = z.object({
  name: z.string().min(1).max(100),
  type: accountTypeEnum,
  balance: z.coerce.number().default(0),
});

export const updateAccountSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: accountTypeEnum.optional(),
  balance: z.coerce.number().optional(),
});

export const accountIdSchema = z.object({
  id: z.string().uuid(),
});
