import mongoose from 'mongoose';
import { env } from './env';

const options: mongoose.ConnectOptions = {
  minPoolSize: 2,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  retryWrites: true,
};

let eventsRegistered = false;

const registerEvents = (): void => {
  if (eventsRegistered) {
    return;
  }

  mongoose.connection.on('connected', () => {
    console.info('✅ MongoDB connected successfully');
  });

  mongoose.connection.on('error', (error) => {
    console.error('❌ MongoDB connection error:', error);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('⚠️ MongoDB disconnected');
  });

  eventsRegistered = true;
};

export const connectDatabase = async (): Promise<void> => {
  registerEvents();
  await mongoose.connect(env.MONGODB_URI, options);
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.connection.close();
};
