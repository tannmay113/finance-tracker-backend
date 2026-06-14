import bcrypt from 'bcryptjs';
import { FastifyInstance } from 'fastify';
import { UserRepository } from '../repositories/user.repository.js';
import { ConflictError, NotFoundError, UnauthorizedError } from '../../../utils/errors.js';

export class UserService {
  private repo: UserRepository;

  constructor(app: FastifyInstance) {
    this.repo = new UserRepository(app.prisma);
  }

  async getProfile(userId: string) {
    const user = await this.repo.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  async updateProfile(userId: string, data: { name?: string; email?: string }) {
    if (data.email) {
      const existing = await this.repo.findByEmail(data.email);
      if (existing && existing.id !== userId) throw new ConflictError('Email already in use');
    }
    return this.repo.updateProfile(userId, data);
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const profile = await this.repo.findById(userId);
    if (!profile) throw new NotFoundError('User not found');
    const user = await this.repo.findByEmail(profile.email);
    if (!user) throw new NotFoundError('User not found');
    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) throw new UnauthorizedError('Current password is incorrect');
    const hashed = await bcrypt.hash(newPassword, 12);
    await this.repo.updatePassword(userId, hashed);
    return { message: 'Password updated successfully' };
  }

  async updateSettings(userId: string, data: Record<string, unknown>) {
    return this.repo.upsertSettings(userId, data);
  }

  async listUsers(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.repo.findAll(skip, limit),
      this.repo.count(),
    ]);
    return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }
}
