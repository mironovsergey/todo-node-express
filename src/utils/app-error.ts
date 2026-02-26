import { StatusCodes } from 'http-status-codes';
import { ERROR_CODES, type ErrorCode } from '../config/constants';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details: Record<string, unknown>[];

  constructor(
    message: string,
    statusCode: number,
    code: ErrorCode,
    details: Record<string, unknown>[] = [],
  ) {
    super(message);

    this.statusCode = statusCode;
    this.code = code;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message: string, code: ErrorCode = ERROR_CODES.BAD_REQUEST): AppError {
    return new AppError(message, StatusCodes.BAD_REQUEST, code);
  }

  static unauthorized(
    message: string,
    code: ErrorCode = ERROR_CODES.UNAUTHORIZED_ACCESS,
  ): AppError {
    return new AppError(message, StatusCodes.UNAUTHORIZED, code);
  }

  static forbidden(message: string): AppError {
    return new AppError(message, StatusCodes.FORBIDDEN, ERROR_CODES.FORBIDDEN);
  }

  static notFound(message: string, code: ErrorCode = ERROR_CODES.NOT_FOUND): AppError {
    return new AppError(message, StatusCodes.NOT_FOUND, code);
  }

  static conflict(message: string, code: ErrorCode = ERROR_CODES.CONFLICT): AppError {
    return new AppError(message, StatusCodes.CONFLICT, code);
  }

  static validation(details: Record<string, unknown>[], message = 'Validation failed'): AppError {
    return new AppError(message, StatusCodes.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR, details);
  }

  static tooManyRequests(retryAfter: number): AppError {
    return new AppError(
      'Too many requests, please try again later',
      StatusCodes.TOO_MANY_REQUESTS,
      ERROR_CODES.RATE_LIMIT_EXCEEDED,
      [{ retryAfter }],
    );
  }

  static internal(message = 'An unexpected error occurred'): AppError {
    return new AppError(message, StatusCodes.INTERNAL_SERVER_ERROR, ERROR_CODES.INTERNAL_ERROR);
  }
}
