import { z } from 'zod';
import { passwordSchema } from './user';

export const signupSchema = z.object({
  email: z.email({ error: 'Invalid email format' }),
  password: passwordSchema,
  name: z.string().max(100, 'Name cannot exceed 100 characters').optional(),
});

export const signinSchema = z.object({
  email: z.email({ error: 'Invalid email format' }),
  password: z.string().min(1, 'Password is required'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const signoutSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type SigninInput = z.infer<typeof signinSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type SignoutInput = z.infer<typeof signoutSchema>;
