import { FastifyReply, FastifyRequest } from 'fastify';
import { DashboardService } from '../services/dashboard.service.js';
import { validate, z } from '../../../utils/validate.js';
import { successResponse } from '../../../utils/api-response.js';

const periodSchema = z.object({
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().optional(),
});

export class DashboardController {
  constructor(private service: DashboardService) {}

  getOverview = async (request: FastifyRequest, reply: FastifyReply) => {
    const data = await this.service.getOverview(request.user!.id);
    return reply.send(successResponse(data));
  };

  getMonthlyReport = async (request: FastifyRequest, reply: FastifyReply) => {
    const now = new Date();
    const query = validate(periodSchema, request.query);
    const data = await this.service.getMonthlyReport(
      request.user!.id,
      query.month ?? now.getMonth() + 1,
      query.year ?? now.getFullYear(),
    );
    return reply.send(successResponse(data));
  };

  getYearlyReport = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = validate(periodSchema, request.query);
    const data = await this.service.getYearlyReport(
      request.user!.id,
      query.year ?? new Date().getFullYear(),
    );
    return reply.send(successResponse(data));
  };

  getExpenseBreakdown = async (request: FastifyRequest, reply: FastifyReply) => {
    const now = new Date();
    const query = validate(periodSchema, request.query);
    const data = await this.service.getExpenseBreakdown(
      request.user!.id,
      query.month ?? now.getMonth() + 1,
      query.year ?? now.getFullYear(),
    );
    return reply.send(successResponse(data));
  };

  getSavingsRate = async (request: FastifyRequest, reply: FastifyReply) => {
    const now = new Date();
    const query = validate(periodSchema, request.query);
    const data = await this.service.getSavingsRate(
      request.user!.id,
      query.month ?? now.getMonth() + 1,
      query.year ?? now.getFullYear(),
    );
    return reply.send(successResponse(data));
  };

  getFinancialScore = async (request: FastifyRequest, reply: FastifyReply) => {
    const data = await this.service.getFinancialScore(request.user!.id);
    return reply.send(successResponse(data));
  };
}
