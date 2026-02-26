import { z } from 'zod';
import { PAGINATION, SORT_FIELDS, SORT_ORDERS, TODO_PRIORITIES } from '../config/constants';

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format');

export const createTodoSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title cannot exceed 200 characters'),
  description: z.string().max(1000, 'Description cannot exceed 1000 characters').optional(),
  priority: z.enum(TODO_PRIORITIES).default('medium'),
  tags: z.array(z.string().max(30, 'Each tag cannot exceed 30 characters')).default([]),
});

export const updateTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'Title cannot be empty')
    .max(200, 'Title cannot exceed 200 characters')
    .optional(),
  description: z
    .string()
    .max(1000, 'Description cannot exceed 1000 characters')
    .nullable()
    .optional(),
  priority: z.enum(TODO_PRIORITIES).optional(),
  tags: z.array(z.string().max(30, 'Each tag cannot exceed 30 characters')).optional(),
});

export const todoIdParamSchema = z.object({
  id: objectIdSchema,
});

export const todoQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
  limit: z.coerce.number().int().min(1).max(PAGINATION.MAX_LIMIT).default(PAGINATION.DEFAULT_LIMIT),
  sortBy: z.enum(SORT_FIELDS).default('createdAt'),
  order: z.enum(SORT_ORDERS).default('desc'),
  completed: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  priority: z.enum(TODO_PRIORITIES).optional(),
  search: z.string().min(1).max(100).optional(),
  tags: z
    .string()
    .transform((val) =>
      val
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    )
    .optional(),
});

export const bulkDeleteSchema = z.object({
  ids: z
    .array(objectIdSchema)
    .min(1, 'At least one ID is required')
    .max(100, 'Cannot delete more than 100 todos at once'),
});

export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type TodoIdParam = z.infer<typeof todoIdParamSchema>;
export type TodoQuery = z.infer<typeof todoQuerySchema>;
export type BulkDeleteInput = z.infer<typeof bulkDeleteSchema>;
