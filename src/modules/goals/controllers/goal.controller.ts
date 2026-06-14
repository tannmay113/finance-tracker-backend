import { FastifyReply, FastifyRequest } from 'fastify';
import { GoalService } from '../services/goal.service.js';
import { validate, z } from '../../../utils/validate.js';
import { createGoalSchema, updateGoalSchema, goalIdSchema, goalStatusEnum } from '../schemas/goal.schema.js';
import { successResponse } from '../../../utils/api-response.js';

export class GoalController {
  constructor(private service: GoalService) {}

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(createGoalSchema, request.body);
    const goal = await this.service.create(request.user!.id, { ...body, savedAmount: body.savedAmount ?? 0 });
    return reply.status(201).send(successResponse(goal, 'Goal created'));
  };

  findAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = validate(z.object({ status: goalStatusEnum.optional() }), request.query);
    const goals = await this.service.findAll(request.user!.id, query.status);
    return reply.send(successResponse(goals));
  };

  findOne = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(goalIdSchema, request.params);
    const goal = await this.service.findOne(id, request.user!.id);
    return reply.send(successResponse(goal));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(goalIdSchema, request.params);
    const body = validate(updateGoalSchema, request.body);
    const goal = await this.service.update(id, request.user!.id, body);
    return reply.send(successResponse(goal, 'Goal updated'));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(goalIdSchema, request.params);
    await this.service.delete(id, request.user!.id);
    return reply.send(successResponse(null, 'Goal deleted'));
  };
}
