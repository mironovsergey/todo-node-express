import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as authService from '../services/auth';
import { signupSchema, signinSchema, refreshSchema, signoutSchema } from '../validators/auth';

export const signup = async (req: Request, res: Response): Promise<void> => {
  const data = signupSchema.parse(req.body);

  const { user, tokens } = await authService.signup(data.email, data.password, data.name, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  });

  res.status(StatusCodes.CREATED).json({
    success: true,
    message: 'User registered successfully',
    data: { user: user.toJSON(), tokens },
  });
};

export const signin = async (req: Request, res: Response): Promise<void> => {
  const data = signinSchema.parse(req.body);

  const { user, tokens } = await authService.signin(data.email, data.password, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  });

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Login successful',
    data: { user: user.toJSON(), tokens },
  });
};

export const refresh = async (req: Request, res: Response): Promise<void> => {
  const data = refreshSchema.parse(req.body);

  const tokens = await authService.refresh(data.refreshToken);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Token refreshed successfully',
    data: { tokens },
  });
};

export const signout = async (req: Request, res: Response): Promise<void> => {
  const data = signoutSchema.parse(req.body);

  await authService.signout(data.refreshToken);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Logged out successfully',
  });
};

export const signoutAll = async (req: Request, res: Response): Promise<void> => {
  const sessionsTerminated = await authService.signoutAll(req.user!.userId);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Logged out from all devices successfully',
    data: { sessionsTerminated },
  });
};
