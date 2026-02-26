import { connectDatabase, disconnectDatabase } from './config/database';
import { env } from './config/env';
import app from './app';

const startServer = async (): Promise<void> => {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    console.info(`🚀 Todo API Server is running on port ${env.PORT}`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.info(`\n${signal} received, shutting down gracefully...`);

    const forceExit = setTimeout(() => {
      console.error('⚠️ Could not close connections in time, forcefully exiting');
      process.exit(1);
    }, 10_000);

    forceExit.unref();

    try {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
      console.info('✅ HTTP server closed');

      await disconnectDatabase();
      console.info('✅ MongoDB disconnected');

      process.exit(0);
    } catch (error) {
      console.error('❌ Error during shutdown:', error);
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
};

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  throw reason;
});

void startServer();
