import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';
import { errorResponse } from '../utils/api-response.js';
import { env } from '../config/env.js';

export function errorHandler(
  error: FastifyError | Error,
  _request: FastifyRequest,
  reply: FastifyReply,
) {
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send(errorResponse(error.message, error.errors));
  }

  if (error instanceof ZodError) {
    const errors = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
    return reply.status(400).send(errorResponse('Validation failed', errors));
  }

  if ('statusCode' in error && error.statusCode === 429) {
    return reply.status(429).send(errorResponse('Too many requests', []));
  }

  const message = env.NODE_ENV === 'production' ? 'Internal server error' : error.message;

  if (env.NODE_ENV !== 'production') {
    console.error(error);
  }

  return reply.status(500).send(errorResponse(message, []));
}
