import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import mongoose from 'mongoose';

const formatBytes = (bytes: number): string => {
  return `${(bytes / (1024 * 1024)).toFixed(0)}MB`;
};

export const healthCheck = async (_req: Request, res: Response): Promise<void> => {
  const memory = process.memoryUsage();

  let dbStatus: { status: string; responseTime?: number; error?: string } = {
    status: 'disconnected',
  };
  let isHealthy = true;

  try {
    if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
      const start = Date.now();
      await mongoose.connection.db?.admin().ping();
      dbStatus = { status: 'connected', responseTime: Date.now() - start };
    } else {
      isHealthy = false;
      dbStatus = { status: 'disconnected', error: 'Database not connected' };
    }
  } catch (error) {
    isHealthy = false;
    dbStatus = {
      status: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown database error',
    };
  }

  const statusCode = isHealthy ? StatusCodes.OK : StatusCodes.SERVICE_UNAVAILABLE;

  res.status(statusCode).json({
    status: isHealthy ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    database: dbStatus,
    memory: {
      used: formatBytes(memory.heapUsed),
      total: formatBytes(memory.heapTotal),
    },
  });
};
