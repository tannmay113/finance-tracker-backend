import { FastifyInstance } from 'fastify';
import { BudgetRepository } from '../repositories/budget.repository.js';
import { AuditService } from '../../../services/audit.service.js';
import { NotificationService } from '../../../services/notification.service.js';
import { ConflictError, NotFoundError } from '../../../utils/errors.js';

export class BudgetService {
  private repo: BudgetRepository;
  private audit: AuditService;
  private notifications: NotificationService;

  constructor(private app: FastifyInstance) {
    this.repo = new BudgetRepository(app.prisma);
    this.audit = new AuditService(app.prisma);
    this.notifications = new NotificationService(app.prisma);
  }

  async create(userId: string, data: {
    name: string; amount: number; month: number; year: number; categoryId: string;
  }) {
    const category = await this.app.prisma.category.findFirst({
      where: { id: data.categoryId, userId },
    });
    if (!category) throw new NotFoundError('Category not found');

    try {
      return await this.repo.create({ ...data, userId });
    } catch {
      throw new ConflictError('Budget already exists for this category and month');
    }
  }

  async findAll(userId: string, month?: number, year?: number) {
    const budgets = await this.repo.findMany(userId, month, year);
    return Promise.all(
      budgets.map(async (budget) => {
        const spent = await this.repo.getSpentForCategory(userId, budget.categoryId, budget.month, budget.year);
        const spentAmount = Number(spent._sum.amount ?? 0);
        const budgetAmount = Number(budget.amount);
        const percentUsed = budgetAmount > 0 ? (spentAmount / budgetAmount) * 100 : 0;
        return {
          ...budget,
          spent: spentAmount,
          remaining: budgetAmount - spentAmount,
          percentUsed,
          alert: percentUsed >= 80,
        };
      }),
    );
  }

  async findOne(id: string, userId: string) {
    const budget = await this.repo.findById(id, userId);
    if (!budget) throw new NotFoundError('Budget not found');
    const spent = await this.repo.getSpentForCategory(userId, budget.categoryId, budget.month, budget.year);
    const spentAmount = Number(spent._sum.amount ?? 0);
    const budgetAmount = Number(budget.amount);
    return {
      ...budget,
      spent: spentAmount,
      remaining: budgetAmount - spentAmount,
      percentUsed: budgetAmount > 0 ? (spentAmount / budgetAmount) * 100 : 0,
    };
  }

  async update(id: string, userId: string, data: Record<string, unknown>) {
    await this.findOne(id, userId);
    const budget = await this.repo.update(id, data);
    await this.audit.log(userId, 'UPDATED', 'Budget', id, data);

    const spent = await this.repo.getSpentForCategory(userId, budget.categoryId, budget.month, budget.year);
    const percentUsed = Number(budget.amount) > 0 ? (Number(spent._sum.amount ?? 0) / Number(budget.amount)) * 100 : 0;
    if (percentUsed >= 80) {
      await this.notifications.createBudgetAlert(userId, budget.name, percentUsed);
    }

    return budget;
  }

  async delete(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.repo.delete(id);
  }
}
