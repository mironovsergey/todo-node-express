import compression from 'compression';
import express from 'express';
import { API_PREFIX } from './config/constants';
import { errorHandler, notFoundHandler } from './middlewares/error';
import { requestLogger } from './middlewares/logger';
import { corsMiddleware, helmetMiddleware, rateLimitMiddleware } from './middlewares/security';
import healthRoutes from './routes/health';
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import todoRoutes from './routes/todo';

const app = express();

app.set('trust proxy', 1);

app.use(helmetMiddleware());
app.use(corsMiddleware());
app.use(rateLimitMiddleware());
app.use(requestLogger());
app.use(express.json({ limit: '10kb' }));
app.use(compression());

app.use(`${API_PREFIX}/health`, healthRoutes);
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/users`, userRoutes);
app.use(`${API_PREFIX}/todos`, todoRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
