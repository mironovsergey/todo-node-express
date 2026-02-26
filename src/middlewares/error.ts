import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { ERROR_CODES } from '../config/constants';
import { AppError } from '../utils/app-error';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(AppError.notFound(`Route ${req.method} ${req.path} not found`));
};

const normalizeError = (err: Error): AppError => {
  if (err instanceof AppError) {
    return err;
  }

  // Zod validation errors (from request body/query/params parsing)
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    return AppError.validation(details);
  }

  // Mongoose CastError (invalid ObjectId format)
  if (err.name === 'CastError') {
    return AppError.badRequest('Invalid ID format');
  }

  // Mongoose duplicate key (e.g. unique email constraint)
  if ('code' in err && err.code === 11000) {
    return AppError.conflict('Resource already exists');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return AppError.unauthorized('Invalid token', ERROR_CODES.INVALID_TOKEN);
  }

  if (err.name === 'TokenExpiredError') {
    return AppError.unauthorized('Token has expired', ERROR_CODES.TOKEN_EXPIRED);
  }

  // Malformed JSON in request body
  if (err instanceof SyntaxError && 'body' in err) {
    return AppError.badRequest('Invalid JSON');
  }

  // Everything else is an unexpected error
  return AppError.internal();
};

export const errorHandler: ErrorRequestHandler = (err: Error, _req, res, _next) => {
  const error = normalizeError(err);

  res.status(error.statusCode).json({
    success: false,
    error: {
      code: error.code,
      message: error.message,
      details: error.details,
    },
  });
};
