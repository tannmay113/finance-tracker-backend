import crypto from 'crypto';
import { env } from '../config/env.js';

export class EmailService {
  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const link = `${env.APP_URL}/verify-email?token=${token}`;
    this.logEmail('Verification', email, `Verify your email: ${link}`);
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const link = `${env.APP_URL}/reset-password?token=${token}`;
    this.logEmail('Password Reset', email, `Reset your password: ${link}`);
  }

  private logEmail(type: string, to: string, body: string): void {
    if (env.NODE_ENV !== 'production') {
      console.log(`[Email:${type}] To: ${to}\n${body}`);
    }
  }
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export const emailService = new EmailService();
