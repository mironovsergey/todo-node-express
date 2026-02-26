import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';

const accessPayloadSchema = z.object({
  userId: z.string(),
  type: z.literal('access'),
  iat: z.number().optional(),
  exp: z.number().optional(),
});

const refreshPayloadSchema = z.object({
  userId: z.string(),
  type: z.literal('refresh'),
  tokenId: z.string(),
  iat: z.number().optional(),
  exp: z.number().optional(),
});

export type AccessPayload = z.infer<typeof accessPayloadSchema>;
export type RefreshPayload = z.infer<typeof refreshPayloadSchema>;

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

const multipliers = { s: 1, m: 60, h: 3600, d: 86400 } as const;

type TimeUnit = keyof typeof multipliers;

const parseTimeToSeconds = (time: string): number => {
  const match = time.match(/^(\d+)([smhd])$/);

  if (!match?.[1] || !match[2]) {
    throw new Error(`Invalid time format: "${time}". Expected: <number><s|m|h|d>`);
  }

  const value = parseInt(match[1], 10);
  const unit = match[2] as TimeUnit;

  return value * multipliers[unit];
};

export const ACCESS_TOKEN_TTL = parseTimeToSeconds(env.JWT_ACCESS_EXPIRES_IN);
export const REFRESH_TOKEN_TTL = parseTimeToSeconds(env.JWT_REFRESH_EXPIRES_IN);

export const generateAccessToken = (userId: string): string => {
  return jwt.sign({ userId, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL,
  });
};

export const generateRefreshToken = (userId: string): { token: string; tokenId: string } => {
  const tokenId = crypto.randomUUID();

  const token = jwt.sign({ userId, type: 'refresh', tokenId }, env.JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TOKEN_TTL,
  });

  return { token, tokenId };
};

export const generateTokenPair = (userId: string): { tokens: TokenPair; tokenId: string } => {
  const accessToken = generateAccessToken(userId);
  const { token: refreshToken, tokenId } = generateRefreshToken(userId);

  return {
    tokens: { accessToken, refreshToken, expiresIn: ACCESS_TOKEN_TTL },
    tokenId,
  };
};

export const verifyAccessToken = (token: string): AccessPayload => {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  return accessPayloadSchema.parse(decoded);
};

export const verifyRefreshToken = (token: string): RefreshPayload => {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  return refreshPayloadSchema.parse(decoded);
};

export const hashToken = (token: string): string => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

export const getExpirationDate = (seconds: number): Date => {
  return new Date(Date.now() + seconds * 1000);
};
