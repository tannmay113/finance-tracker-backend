import { FastifyReply, FastifyRequest } from 'fastify';
import { AccountService } from '../services/account.service.js';
import { validate } from '../../../utils/validate.js';
import { createAccountSchema, updateAccountSchema, accountIdSchema } from '../schemas/account.schema.js';
import { successResponse } from '../../../utils/api-response.js';

export class AccountController {
  constructor(private service: AccountService) {}

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(createAccountSchema, request.body);
    const account = await this.service.create(request.user!.id, { ...body, balance: body.balance ?? 0 });
    return reply.status(201).send(successResponse(account, 'Account created'));
  };

  findAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const accounts = await this.service.findAll(request.user!.id);
    return reply.send(successResponse(accounts));
  };

  findOne = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(accountIdSchema, request.params);
    const account = await this.service.findOne(id, request.user!.id);
    return reply.send(successResponse(account));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(accountIdSchema, request.params);
    const body = validate(updateAccountSchema, request.body);
    const account = await this.service.update(id, request.user!.id, body);
    return reply.send(successResponse(account, 'Account updated'));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(accountIdSchema, request.params);
    await this.service.delete(id, request.user!.id);
    return reply.send(successResponse(null, 'Account deleted'));
  };
}
