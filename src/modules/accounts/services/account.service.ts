import { FastifyInstance } from 'fastify';
import { AccountRepository } from '../repositories/account.repository.js';
import { NotFoundError } from '../../../utils/errors.js';

export class AccountService {
  private repo: AccountRepository;

  constructor(app: FastifyInstance) {
    this.repo = new AccountRepository(app.prisma);
  }

  create(userId: string, data: { name: string; type: 'CASH' | 'BANK' | 'WALLET' | 'CREDIT_CARD'; balance: number }) {
    return this.repo.create(userId, data);
  }

  findAll(userId: string) {
    return this.repo.findByUser(userId);
  }

  async findOne(id: string, userId: string) {
    const account = await this.repo.findById(id, userId);
    if (!account) throw new NotFoundError('Account not found');
    return account;
  }

  async update(id: string, userId: string, data: Partial<{ name: string; type: 'CASH' | 'BANK' | 'WALLET' | 'CREDIT_CARD'; balance: number }>) {
    await this.findOne(id, userId);
    return this.repo.update(id, data);
  }

  async delete(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.repo.delete(id);
  }
}
