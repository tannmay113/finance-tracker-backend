import { FastifyReply, FastifyRequest } from 'fastify';
import { AuthService } from '../services/auth.service.js';
import { validate } from '../../../utils/validate.js';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../schemas/auth.schema.js';
import { successResponse } from '../../../utils/api-response.js';

export class AuthController {
  constructor(private service: AuthService) {}

  register = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(registerSchema, request.body);
    const result = await this.service.register(body);
    return reply.status(201).send(successResponse(result, 'Registration successful'));
  };

  login = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(loginSchema, request.body);
    const result = await this.service.login(body);
    return reply.send(successResponse(result, 'Login successful'));
  };

  logout = async (request: FastifyRequest, reply: FastifyReply) => {
    await this.service.logout(request.user!.id);
    return reply.send(successResponse(null, 'Logout successful'));
  };

  refresh = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(refreshTokenSchema, request.body);
    const result = await this.service.refresh(body.refreshToken);
    return reply.send(successResponse(result, 'Token refreshed'));
  };

  forgotPassword = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(forgotPasswordSchema, request.body);
    const result = await this.service.forgotPassword(body.email);
    return reply.send(successResponse(result, result.message));
  };

  resetPassword = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(resetPasswordSchema, request.body);
    const result = await this.service.resetPassword(body.token, body.password);
    return reply.send(successResponse(result, result.message));
  };

  verifyEmail = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(verifyEmailSchema, request.body);
    const result = await this.service.verifyEmail(body.token);
    return reply.send(successResponse(result, result.message));
  };

  me = async (request: FastifyRequest, reply: FastifyReply) => {
    const user = await this.service.getMe(request.user!.id);
    return reply.send(successResponse(user));
  };
}
