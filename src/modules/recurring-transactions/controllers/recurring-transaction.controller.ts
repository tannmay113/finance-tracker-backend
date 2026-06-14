import { FastifyReply, FastifyRequest } from 'fastify';
import { RecurringTransactionService } from '../services/recurring-transaction.service.js';
import { validate } from '../../../utils/validate.js';
import { createRecurringSchema, updateRecurringSchema, recurringIdSchema } from '../schemas/recurring-transaction.schema.js';
import { successResponse } from '../../../utils/api-response.js';

export class RecurringTransactionController {
  constructor(private service: RecurringTransactionService) {}

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(createRecurringSchema, request.body);
    const item = await this.service.create(request.user!.id, { ...body, type: body.type ?? 'EXPENSE' });
    return reply.status(201).send(successResponse(item, 'Recurring transaction created'));
  };

  findAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const items = await this.service.findAll(request.user!.id);
    return reply.send(successResponse(items));
  };

  findOne = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(recurringIdSchema, request.params);
    const item = await this.service.findOne(id, request.user!.id);
    return reply.send(successResponse(item));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(recurringIdSchema, request.params);
    const body = validate(updateRecurringSchema, request.body);
    const item = await this.service.update(id, request.user!.id, body);
    return reply.send(successResponse(item, 'Recurring transaction updated'));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(recurringIdSchema, request.params);
    await this.service.delete(id, request.user!.id);
    return reply.send(successResponse(null, 'Recurring transaction deleted'));
  };
}
