import type { RequestHandler } from 'express';
import morgan from 'morgan';
import { env } from '../config/env';

export const requestLogger = (): RequestHandler => {
  if (env.NODE_ENV === 'test') {
    return (_req, _res, next) => next();
  }

  return morgan(env.LOG_LEVEL);
};
