import { FastifyInstance } from 'fastify';
import { CategoryRepository } from '../repositories/category.repository.js';
import { ConflictError, NotFoundError } from '../../../utils/errors.js';

export class CategoryService {
  private repo: CategoryRepository;

  constructor(app: FastifyInstance) {
    this.repo = new CategoryRepository(app.prisma);
  }

  async create(userId: string, data: { name: string; type: 'INCOME' | 'EXPENSE' }) {
    try {
      return await this.repo.create(userId, data);
    } catch {
      throw new ConflictError('Category with this name and type already exists');
    }
  }

  findAll(userId: string, type?: 'INCOME' | 'EXPENSE') {
    return this.repo.findByUser(userId, type);
  }

  async findOne(id: string, userId: string) {
    const category = await this.repo.findById(id, userId);
    if (!category) throw new NotFoundError('Category not found');
    return category;
  }

  async update(id: string, userId: string, data: Partial<{ name: string; type: 'INCOME' | 'EXPENSE' }>) {
    await this.findOne(id, userId);
    try {
      return await this.repo.update(id, data);
    } catch {
      throw new ConflictError('Category with this name and type already exists');
    }
  }

  async delete(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.repo.delete(id);
  }

  async getUsage(userId: string, month: number, year: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);
    const usage = await this.repo.getUsageByCategory(userId, startDate, endDate);
    const categories = await this.repo.findByUser(userId, 'EXPENSE');
    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
    return usage.map((u) => ({
      categoryId: u.categoryId,
      categoryName: categoryMap.get(u.categoryId!) ?? 'Unknown',
      total: Number(u._sum.amount ?? 0),
    }));
  }
}
