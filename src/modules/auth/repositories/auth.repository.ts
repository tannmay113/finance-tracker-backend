import { PrismaClient } from '@prisma/client';

export class AuthRepository {
  constructor(private prisma: PrismaClient) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  findByVerificationToken(token: string) {
    return this.prisma.user.findFirst({ where: { emailVerificationToken: token } });
  }

  findByResetToken(token: string) {
    return this.prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpires: { gt: new Date() },
      },
    });
  }

  findByRefreshToken(refreshToken: string) {
    return this.prisma.user.findFirst({ where: { refreshToken } });
  }

  create(data: {
    name: string;
    email: string;
    password: string;
    emailVerificationToken: string;
  }) {
    return this.prisma.user.create({
      data: {
        ...data,
        settings: { create: {} },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  update(id: string, data: Record<string, unknown>) {
    return this.prisma.user.update({ where: { id }, data });
  }
}
