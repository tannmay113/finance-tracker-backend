import { FastifyReply, FastifyRequest } from 'fastify';
import { TransactionService } from '../services/transaction.service.js';
import { validate } from '../../../utils/validate.js';
import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionIdSchema,
  transactionFilterSchema,
} from '../schemas/transaction.schema.js';
import { successResponse } from '../../../utils/api-response.js';

export class TransactionController {
  constructor(private service: TransactionService) {}

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(createTransactionSchema, request.body);
    const transaction = await this.service.create(request.user!.id, body);
    return reply.status(201).send(successResponse(transaction, 'Transaction created'));
  };

  findAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = validate(transactionFilterSchema, request.query);
    const result = await this.service.findAll(request.user!.id, {
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      sortBy: query.sortBy ?? 'date',
      sortOrder: query.sortOrder ?? 'desc',
      type: query.type,
      categoryId: query.categoryId,
      accountId: query.accountId,
      search: query.search,
      startDate: query.startDate,
      endDate: query.endDate,
    });
    return reply.send(successResponse(result));
  };

  findOne = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(transactionIdSchema, request.params);
    const transaction = await this.service.findOne(id, request.user!.id);
    return reply.send(successResponse(transaction));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(transactionIdSchema, request.params);
    const body = validate(updateTransactionSchema, request.body);
    const transaction = await this.service.update(id, request.user!.id, body);
    return reply.send(successResponse(transaction, 'Transaction updated'));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(transactionIdSchema, request.params);
    await this.service.delete(id, request.user!.id);
    return reply.send(successResponse(null, 'Transaction deleted'));
  };
}
