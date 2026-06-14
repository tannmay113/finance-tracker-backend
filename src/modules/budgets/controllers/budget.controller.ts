import { FastifyReply, FastifyRequest } from 'fastify';
import { BudgetService } from '../services/budget.service.js';
import { validate } from '../../../utils/validate.js';
import { createBudgetSchema, updateBudgetSchema, budgetIdSchema, budgetFilterSchema } from '../schemas/budget.schema.js';
import { successResponse } from '../../../utils/api-response.js';

export class BudgetController {
  constructor(private service: BudgetService) {}

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(createBudgetSchema, request.body);
    const budget = await this.service.create(request.user!.id, body);
    return reply.status(201).send(successResponse(budget, 'Budget created'));
  };

  findAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = validate(budgetFilterSchema, request.query);
    const budgets = await this.service.findAll(request.user!.id, query.month, query.year);
    return reply.send(successResponse(budgets));
  };

  findOne = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(budgetIdSchema, request.params);
    const budget = await this.service.findOne(id, request.user!.id);
    return reply.send(successResponse(budget));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(budgetIdSchema, request.params);
    const body = validate(updateBudgetSchema, request.body);
    const budget = await this.service.update(id, request.user!.id, body);
    return reply.send(successResponse(budget, 'Budget updated'));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(budgetIdSchema, request.params);
    await this.service.delete(id, request.user!.id);
    return reply.send(successResponse(null, 'Budget deleted'));
  };
}
