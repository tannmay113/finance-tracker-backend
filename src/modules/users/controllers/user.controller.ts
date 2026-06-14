import { FastifyReply, FastifyRequest } from 'fastify';
import { UserService } from '../services/user.service.js';
import { validate } from '../../../utils/validate.js';
import { updateProfileSchema, changePasswordSchema, updateSettingsSchema } from '../schemas/user.schema.js';
import { paginationSchema } from '../../../utils/pagination.js';
import { successResponse } from '../../../utils/api-response.js';

export class UserController {
  constructor(private service: UserService) {}

  getProfile = async (request: FastifyRequest, reply: FastifyReply) => {
    const user = await this.service.getProfile(request.user!.id);
    return reply.send(successResponse(user));
  };

  updateProfile = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(updateProfileSchema, request.body);
    const user = await this.service.updateProfile(request.user!.id, body);
    return reply.send(successResponse(user, 'Profile updated'));
  };

  changePassword = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(changePasswordSchema, request.body);
    const result = await this.service.changePassword(request.user!.id, body.currentPassword, body.newPassword);
    return reply.send(successResponse(result, result.message));
  };

  updateSettings = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(updateSettingsSchema, request.body);
    const settings = await this.service.updateSettings(request.user!.id, body);
    return reply.send(successResponse(settings, 'Settings updated'));
  };

  listUsers = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = validate(paginationSchema, request.query);
    const result = await this.service.listUsers(query.page ?? 1, query.limit ?? 10);
    return reply.send(successResponse(result));
  };
}
