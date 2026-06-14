import { FastifyReply, FastifyRequest } from 'fastify';
import { CategoryService } from '../services/category.service.js';
import { validate, z } from '../../../utils/validate.js';
import { createCategorySchema, updateCategorySchema, categoryIdSchema, categoryTypeEnum } from '../schemas/category.schema.js';
import { successResponse } from '../../../utils/api-response.js';

export class CategoryController {
  constructor(private service: CategoryService) {}

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = validate(createCategorySchema, request.body);
    const category = await this.service.create(request.user!.id, body);
    return reply.status(201).send(successResponse(category, 'Category created'));
  };

  findAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = validate(z.object({ type: categoryTypeEnum.optional() }), request.query);
    const categories = await this.service.findAll(request.user!.id, query.type);
    return reply.send(successResponse(categories));
  };

  findOne = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(categoryIdSchema, request.params);
    const category = await this.service.findOne(id, request.user!.id);
    return reply.send(successResponse(category));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(categoryIdSchema, request.params);
    const body = validate(updateCategorySchema, request.body);
    const category = await this.service.update(id, request.user!.id, body);
    return reply.send(successResponse(category, 'Category updated'));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = validate(categoryIdSchema, request.params);
    await this.service.delete(id, request.user!.id);
    return reply.send(successResponse(null, 'Category deleted'));
  };

  getUsage = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = validate(
      z.object({ month: z.coerce.number().int().min(1).max(12), year: z.coerce.number().int() }),
      request.query,
    );
    const usage = await this.service.getUsage(request.user!.id, query.month, query.year);
    return reply.send(successResponse(usage));
  };
}
