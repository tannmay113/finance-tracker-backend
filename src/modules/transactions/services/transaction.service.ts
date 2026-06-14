import { Prisma, TransactionType } from '@prisma/client';
import { FastifyInstance } from 'fastify';
import { TransactionRepository } from '../repositories/transaction.repository.js';
import { AuditService } from '../../../services/audit.service.js';
import { NotFoundError } from '../../../utils/errors.js';
import { buildPaginatedResult, getPaginationParams } from '../../../utils/pagination.js';

export class TransactionService {
  private repo: TransactionRepository;
  private audit: AuditService;

  constructor(private app: FastifyInstance) {
    this.repo = new TransactionRepository(app.prisma);
    this.audit = new AuditService(app.prisma);
  }

  private getBalanceDelta(type: TransactionType, amount: number): number {
    if (type === 'INCOME') return amount;
    if (type === 'EXPENSE') return -amount;
    return 0;
  }

  private async updateAccountBalance(accountId: string, delta: number) {
    await this.app.prisma.account.update({
      where: { id: accountId },
      data: { balance: { increment: delta } },
    });
  }

  async create(userId: string, data: {
    amount: number;
    description?: string;
    date: Date;
    type: TransactionType;
    accountId: string;
    categoryId?: string;
  }) {
    const account = await this.app.prisma.account.findFirst({
      where: { id: data.accountId, userId },
    });
    if (!account) throw new NotFoundError('Account not found');

    const transaction = await this.app.prisma.$transaction(async () => {
      const tx = await this.repo.create({ ...data, userId });
      const delta = this.getBalanceDelta(data.type, data.amount);
      if (delta !== 0) await this.updateAccountBalance(data.accountId, delta);
      return tx;
    });

    await this.audit.log(userId, 'CREATED', 'Transaction', transaction.id, { amount: data.amount, type: data.type });
    return transaction;
  }

  async findAll(userId: string, filters: {
    page: number; limit: number; sortBy: string; sortOrder: 'asc' | 'desc';
    type?: TransactionType; categoryId?: string; accountId?: string;
    search?: string; startDate?: Date; endDate?: Date;
  }) {
    const { skip, take, page, limit } = getPaginationParams(filters);
    const where: Prisma.TransactionWhereInput = {};

    if (filters.type) where.type = filters.type;
    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.accountId) where.accountId = filters.accountId;
    if (filters.search) where.description = { contains: filters.search, mode: 'insensitive' };
    if (filters.startDate || filters.endDate) {
      where.date = {};
      if (filters.startDate) where.date.gte = filters.startDate;
      if (filters.endDate) where.date.lte = filters.endDate;
    }

    const orderBy = { [filters.sortBy]: filters.sortOrder } as Prisma.TransactionOrderByWithRelationInput;
    const [items, total] = await Promise.all([
      this.repo.findMany(userId, where, skip, take, orderBy),
      this.repo.count(userId, where),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  async findOne(id: string, userId: string) {
    const transaction = await this.repo.findById(id, userId);
    if (!transaction) throw new NotFoundError('Transaction not found');
    return transaction;
  }

  async update(id: string, userId: string, data: Partial<{
    amount: number; description?: string; date: Date;
    type: TransactionType; accountId: string; categoryId?: string | null;
  }>) {
    const existing = await this.findOne(id, userId);

    const transaction = await this.app.prisma.$transaction(async () => {
      const oldDelta = this.getBalanceDelta(existing.type, Number(existing.amount));
      if (oldDelta !== 0) await this.updateAccountBalance(existing.accountId, -oldDelta);

      const updated = await this.repo.update(id, data);
      const newType = data.type ?? existing.type;
      const newAmount = data.amount ?? Number(existing.amount);
      const newAccountId = data.accountId ?? existing.accountId;
      const newDelta = this.getBalanceDelta(newType, newAmount);
      if (newDelta !== 0) await this.updateAccountBalance(newAccountId, newDelta);

      return updated;
    });

    await this.audit.log(userId, 'UPDATED', 'Transaction', id, data as Record<string, unknown>);
    return transaction;
  }

  async delete(id: string, userId: string) {
    const existing = await this.findOne(id, userId);

    await this.app.prisma.$transaction(async () => {
      const delta = this.getBalanceDelta(existing.type, Number(existing.amount));
      if (delta !== 0) await this.updateAccountBalance(existing.accountId, -delta);
      await this.repo.delete(id);
    });

    await this.audit.log(userId, 'DELETED', 'Transaction', id);
  }
}
