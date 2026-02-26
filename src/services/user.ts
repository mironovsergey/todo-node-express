import { ERROR_CODES } from '../config/constants';
import { RefreshToken } from '../models/refresh-token';
import { Todo } from '../models/todo';
import { User, type UserDocument } from '../models/user';
import { AppError } from '../utils/app-error';
import { comparePassword, hashPassword } from '../utils/password';
import type { UpdateProfileInput, ChangePasswordInput } from '../validators/user';

export const getProfile = async (userId: string): Promise<UserDocument> => {
  const user = await User.findById(userId);

  if (!user) {
    throw AppError.notFound('User not found', ERROR_CODES.USER_NOT_FOUND);
  }

  return user;
};

export const updateProfile = async (
  userId: string,
  data: UpdateProfileInput,
): Promise<UserDocument> => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: data },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw AppError.notFound('User not found', ERROR_CODES.USER_NOT_FOUND);
  }

  return user;
};

export const deleteAccount = async (userId: string, password: string): Promise<void> => {
  const user = await User.findById(userId).select('+password');

  if (!user) {
    throw AppError.notFound('User not found', ERROR_CODES.USER_NOT_FOUND);
  }

  const isValidPassword = await comparePassword(password, user.password);

  if (!isValidPassword) {
    throw AppError.unauthorized('Invalid password', ERROR_CODES.INVALID_CREDENTIALS);
  }

  await Promise.all([
    Todo.deleteMany({ userId }),
    RefreshToken.deleteMany({ userId }),
    User.deleteOne({ _id: userId }),
  ]);
};

export const changePassword = async (userId: string, data: ChangePasswordInput): Promise<void> => {
  const user = await User.findById(userId).select('+password');

  if (!user) {
    throw AppError.notFound('User not found', ERROR_CODES.USER_NOT_FOUND);
  }

  const isValidPassword = await comparePassword(data.currentPassword, user.password);

  if (!isValidPassword) {
    throw AppError.unauthorized(
      'Current password is incorrect',
      ERROR_CODES.INVALID_CURRENT_PASSWORD,
    );
  }

  user.password = await hashPassword(data.newPassword);
  await user.save();
};

export interface SessionInfo {
  id: string;
  createdAt: Date;
  expiresAt: Date;
  userAgent: string | null;
  ipAddress: string | null;
  current: boolean;
}

export const getSessions = async (
  userId: string,
  currentTokenId?: string,
): Promise<SessionInfo[]> => {
  const tokens = await RefreshToken.find({
    userId,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  return tokens.map((token) => ({
    id: token.tokenId,
    createdAt: token.createdAt,
    expiresAt: token.expiresAt,
    userAgent: token.userAgent ?? null,
    ipAddress: token.ipAddress ?? null,
    current: token.tokenId === currentTokenId,
  }));
};
