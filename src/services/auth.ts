import { ERROR_CODES } from '../config/constants';
import { RefreshToken } from '../models/refresh-token';
import { User, type UserDocument } from '../models/user';
import { AppError } from '../utils/app-error';
import {
  generateTokenPair,
  getExpirationDate,
  hashToken,
  verifyRefreshToken,
  REFRESH_TOKEN_TTL,
  type TokenPair,
} from '../utils/jwt';
import { comparePassword, hashPassword } from '../utils/password';

export interface AuthResult {
  user: UserDocument;
  tokens: TokenPair;
}

export interface SessionMetadata {
  userAgent?: string;
  ipAddress?: string;
}

const saveRefreshToken = async (
  userId: string,
  tokens: TokenPair,
  tokenId: string,
  metadata?: SessionMetadata,
): Promise<void> => {
  await RefreshToken.create({
    userId,
    tokenHash: hashToken(tokens.refreshToken),
    tokenId,
    expiresAt: getExpirationDate(REFRESH_TOKEN_TTL),
    userAgent: metadata?.userAgent ?? null,
    ipAddress: metadata?.ipAddress ?? null,
  });
};

export const signup = async (
  email: string,
  password: string,
  name?: string,
  metadata?: SessionMetadata,
): Promise<AuthResult> => {
  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    throw AppError.conflict('User with this email already exists', ERROR_CODES.USER_ALREADY_EXISTS);
  }

  const hashedPassword = await hashPassword(password);
  const user = await User.create({
    email,
    password: hashedPassword,
    name: name ?? null,
  });

  const { tokens, tokenId } = generateTokenPair(user.id);
  await saveRefreshToken(user.id, tokens, tokenId, metadata);

  return { user, tokens };
};

export const signin = async (
  email: string,
  password: string,
  metadata?: SessionMetadata,
): Promise<AuthResult> => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user) {
    throw AppError.unauthorized('Invalid email or password', ERROR_CODES.INVALID_CREDENTIALS);
  }

  const isValidPassword = await comparePassword(password, user.password);

  if (!isValidPassword) {
    throw AppError.unauthorized('Invalid email or password', ERROR_CODES.INVALID_CREDENTIALS);
  }

  const { tokens, tokenId } = generateTokenPair(user.id);
  await saveRefreshToken(user.id, tokens, tokenId, metadata);

  return { user, tokens };
};

export const refresh = async (refreshToken: string): Promise<TokenPair> => {
  const payload = verifyRefreshToken(refreshToken);
  const tokenHash = hashToken(refreshToken);
  const storedToken = await RefreshToken.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  });

  if (!storedToken) {
    throw AppError.unauthorized(
      'Invalid or expired refresh token',
      ERROR_CODES.INVALID_REFRESH_TOKEN,
    );
  }

  // Delete old token (single-use rotation)
  await RefreshToken.deleteOne({ tokenHash });

  // Generate new pair
  const { tokens, tokenId } = generateTokenPair(payload.userId);
  await saveRefreshToken(payload.userId, tokens, tokenId, {
    userAgent: storedToken.userAgent ?? undefined,
    ipAddress: storedToken.ipAddress ?? undefined,
  });

  return tokens;
};

export const signout = async (refreshToken: string): Promise<void> => {
  const tokenHash = hashToken(refreshToken);
  await RefreshToken.deleteOne({ tokenHash });
};

export const signoutAll = async (userId: string): Promise<number> => {
  const result = await RefreshToken.deleteMany({ userId });
  return result.deletedCount;
};
