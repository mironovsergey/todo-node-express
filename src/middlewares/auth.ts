import type { RequestHandler } from 'express';
import { ZodError } from 'zod';
import { ERROR_CODES } from '../config/constants';
import { AppError } from '../utils/app-error';
import { verifyAccessToken } from '../utils/jwt';

export const authenticate: RequestHandler = (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw AppError.unauthorized('No token provided', ERROR_CODES.UNAUTHORIZED_ACCESS);
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);
    req.user = { userId: payload.userId };
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      throw AppError.unauthorized('Invalid token', ERROR_CODES.INVALID_TOKEN);
    }

    throw error;
  }
};
