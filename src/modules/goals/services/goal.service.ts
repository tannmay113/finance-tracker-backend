import { GoalStatus } from '@prisma/client';
import { FastifyInstance } from 'fastify';
import { GoalRepository } from '../repositories/goal.repository.js';
import { AuditService } from '../../../services/audit.service.js';
import { NotFoundError } from '../../../utils/errors.js';

export class GoalService {
  private repo: GoalRepository;
  private audit: AuditService;

  constructor(app: FastifyInstance) {
    this.repo = new GoalRepository(app.prisma);
    this.audit = new AuditService(app.prisma);
  }

  private enrichGoal(goal: {
    id: string;
    name: string;
    targetAmount: unknown;
    savedAmount: unknown;
    targetDate: Date;
    status: GoalStatus;
    userId: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    const target = Number(goal.targetAmount);
    const saved = Number(goal.savedAmount);
    return {
      ...goal,
      targetAmount: target,
      savedAmount: saved,
      percentComplete: target > 0 ? Math.min((saved / target) * 100, 100) : 0,
    };
  }

  async create(userId: string, data: {
    name: string; targetAmount: number; savedAmount: number; targetDate: Date;
  }) {
    const goal = await this.repo.create({ ...data, userId });
    return this.enrichGoal(goal);
  }

  async findAll(userId: string, status?: GoalStatus) {
    const goals = await this.repo.findMany(userId, status);
    return goals.map((g) => this.enrichGoal(g));
  }

  async findOne(id: string, userId: string) {
    const goal = await this.repo.findById(id, userId);
    if (!goal) throw new NotFoundError('Goal not found');
    return this.enrichGoal(goal);
  }

  async update(id: string, userId: string, data: Record<string, unknown>) {
    const existing = await this.findOne(id, userId);
    const updateData = { ...data };

    if (data.savedAmount !== undefined || data.targetAmount !== undefined) {
      const saved = Number(data.savedAmount ?? existing.savedAmount);
      const target = Number(data.targetAmount ?? existing.targetAmount);
      if (saved >= target) updateData.status = 'COMPLETED';
    }

    const goal = await this.repo.update(id, updateData);
    await this.audit.log(userId, 'UPDATED', 'Goal', id, data);
    return this.enrichGoal(goal);
  }

  async delete(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.repo.delete(id);
  }
}
