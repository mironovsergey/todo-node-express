import type { RequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { AppError } from '../utils/app-error';

export const corsMiddleware = (): RequestHandler => {
  const origins = env.CORS_ORIGIN.split(',').map((origin) => origin.trim());
  const isWildcard = origins.includes('*');

  return cors({
    origin: isWildcard ? '*' : origins,
    credentials: !isWildcard,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
    maxAge: 86400,
  });
};

export const helmetMiddleware = (): RequestHandler => {
  return helmet();
};

export const rateLimitMiddleware = (): RequestHandler => {
  return rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(AppError.tooManyRequests(Math.ceil(env.RATE_LIMIT_WINDOW_MS / 1000)));
    },
  });
};

// Stricter limit for auth endpoints (brute-force protection)
const AUTH_RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000,
  MAX_REQUESTS: 10,
} as const;

export const authRateLimitMiddleware = (): RequestHandler => {
  return rateLimit({
    windowMs: AUTH_RATE_LIMIT.WINDOW_MS,
    max: AUTH_RATE_LIMIT.MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    handler: (_req, _res, next) => {
      next(AppError.tooManyRequests(Math.ceil(AUTH_RATE_LIMIT.WINDOW_MS / 1000)));
    },
  });
};
