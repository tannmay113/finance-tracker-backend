import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { FastifyInstance } from 'fastify';
import { AuthRepository } from '../repositories/auth.repository.js';
import {
  RegisterInput,
  LoginInput,
} from '../schemas/auth.schema.js';
import { ConflictError, UnauthorizedError, NotFoundError, ValidationError } from '../../../utils/errors.js';
import { emailService, generateToken } from '../../../services/email.service.js';

const SALT_ROUNDS = 12;

export class AuthService {
  private repo: AuthRepository;

  constructor(
    private app: FastifyInstance,
  ) {
    this.repo = new AuthRepository(app.prisma);
  }

  private sanitizeUser(user: {
    id: string;
    name: string;
    email: string;
    role: string;
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return user;
  }

  private async generateTokens(user: { id: string; email: string; role: Role }) {
    const accessToken = this.app.jwt.sign({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    const refreshToken = generateToken();
    await this.repo.update(user.id, { refreshToken });
    return { accessToken, refreshToken };
  }

  async register(input: RegisterInput) {
    const existing = await this.repo.findByEmail(input.email);
    if (existing) throw new ConflictError('Email already registered');

    const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);
    const verificationToken = generateToken();

    const user = await this.repo.create({
      name: input.name,
      email: input.email,
      password: hashedPassword,
      emailVerificationToken: verificationToken,
    });

    await emailService.sendVerificationEmail(input.email, verificationToken);

    const tokens = await this.generateTokens(user);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async login(input: LoginInput) {
    const user = await this.repo.findByEmail(input.email);
    if (!user) throw new UnauthorizedError('Invalid email or password');

    const valid = await bcrypt.compare(input.password, user.password);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    const tokens = await this.generateTokens(user);
    const { password: _, refreshToken: __, ...safeUser } = user;
    return {
      user: {
        id: safeUser.id,
        name: safeUser.name,
        email: safeUser.email,
        role: safeUser.role,
        isVerified: safeUser.isVerified,
        createdAt: safeUser.createdAt,
        updatedAt: safeUser.updatedAt,
      },
      ...tokens,
    };
  }

  async logout(userId: string) {
    await this.repo.update(userId, { refreshToken: null });
  }

  async refresh(refreshToken: string) {
    const user = await this.repo.findByRefreshToken(refreshToken);
    if (!user) throw new UnauthorizedError('Invalid refresh token');

    const accessToken = this.app.jwt.sign({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    return { accessToken };
  }

  async forgotPassword(email: string) {
    const user = await this.repo.findByEmail(email);
    if (!user) return { message: 'If the email exists, a reset link has been sent' };

    const token = generateToken();
    const expires = new Date(Date.now() + 60 * 60 * 1000);
    await this.repo.update(user.id, {
      passwordResetToken: token,
      passwordResetExpires: expires,
    });
    await emailService.sendPasswordResetEmail(email, token);
    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(token: string, password: string) {
    const user = await this.repo.findByResetToken(token);
    if (!user) throw new ValidationError('Invalid or expired reset token');

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    await this.repo.update(user.id, {
      password: hashedPassword,
      passwordResetToken: null,
      passwordResetExpires: null,
    });
    return { message: 'Password reset successfully' };
  }

  async verifyEmail(token: string) {
    const user = await this.repo.findByVerificationToken(token);
    if (!user) throw new ValidationError('Invalid verification token');

    await this.repo.update(user.id, {
      isVerified: true,
      emailVerificationToken: null,
    });
    return { message: 'Email verified successfully' };
  }

  async getMe(userId: string) {
    const user = await this.repo.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }
}
