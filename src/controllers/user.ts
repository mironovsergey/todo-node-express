import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as userService from '../services/user';
import { updateProfileSchema, changePasswordSchema, deleteAccountSchema } from '../validators/user';

export const getProfile = async (req: Request, res: Response): Promise<void> => {
  const user = await userService.getProfile(req.user!.userId);

  res.status(StatusCodes.OK).json({
    success: true,
    data: { user: user.toJSON() },
  });
};

export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  const data = updateProfileSchema.parse(req.body);

  const user = await userService.updateProfile(req.user!.userId, data);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: user.toJSON() },
  });
};

export const deleteAccount = async (req: Request, res: Response): Promise<void> => {
  const { password } = deleteAccountSchema.parse(req.body);

  await userService.deleteAccount(req.user!.userId, password);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Account deleted successfully',
  });
};

export const changePassword = async (req: Request, res: Response): Promise<void> => {
  const data = changePasswordSchema.parse(req.body);

  await userService.changePassword(req.user!.userId, data);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Password changed successfully',
  });
};

export const getSessions = async (req: Request, res: Response): Promise<void> => {
  const sessions = await userService.getSessions(req.user!.userId);

  res.status(StatusCodes.OK).json({
    success: true,
    data: { sessions },
  });
};
