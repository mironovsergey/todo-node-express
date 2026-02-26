import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as todoService from '../services/todo';
import {
  createTodoSchema,
  updateTodoSchema,
  todoIdParamSchema,
  todoQuerySchema,
  bulkDeleteSchema,
} from '../validators/todo';

export const createTodo = async (req: Request, res: Response): Promise<void> => {
  const data = createTodoSchema.parse(req.body);

  const todo = await todoService.createTodo(req.user!.userId, data);

  res.status(StatusCodes.CREATED).json({
    success: true,
    message: 'Todo created successfully',
    data: { todo: todo.toJSON() },
  });
};

export const getTodos = async (req: Request, res: Response): Promise<void> => {
  const query = todoQuerySchema.parse(req.query);

  const { todos, pagination } = await todoService.getTodos(req.user!.userId, query);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      todos: todos.map((todo) => todo.toJSON()),
      pagination,
    },
  });
};

export const getTodoById = async (req: Request, res: Response): Promise<void> => {
  const { id } = todoIdParamSchema.parse(req.params);

  const todo = await todoService.getTodoById(req.user!.userId, id);

  res.status(StatusCodes.OK).json({
    success: true,
    data: { todo: todo.toJSON() },
  });
};

export const updateTodo = async (req: Request, res: Response): Promise<void> => {
  const { id } = todoIdParamSchema.parse(req.params);
  const data = updateTodoSchema.parse(req.body);

  const todo = await todoService.updateTodo(req.user!.userId, id, data);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Todo updated successfully',
    data: { todo: todo.toJSON() },
  });
};

export const deleteTodo = async (req: Request, res: Response): Promise<void> => {
  const { id } = todoIdParamSchema.parse(req.params);

  await todoService.deleteTodo(req.user!.userId, id);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Todo deleted successfully',
  });
};

export const toggleTodo = async (req: Request, res: Response): Promise<void> => {
  const { id } = todoIdParamSchema.parse(req.params);

  const todo = await todoService.toggleTodo(req.user!.userId, id);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Todo status toggled successfully',
    data: { todo: todo.toJSON() },
  });
};

export const bulkDeleteTodos = async (req: Request, res: Response): Promise<void> => {
  const { ids } = bulkDeleteSchema.parse(req.body);

  const deletedCount = await todoService.bulkDeleteTodos(req.user!.userId, ids);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Todos deleted successfully',
    data: { deletedCount },
  });
};

export const getTodoStats = async (req: Request, res: Response): Promise<void> => {
  const stats = await todoService.getTodoStats(req.user!.userId);

  res.status(StatusCodes.OK).json({
    success: true,
    data: { stats },
  });
};

export const getTodoTags = async (req: Request, res: Response): Promise<void> => {
  const tags = await todoService.getTodoTags(req.user!.userId);

  res.status(StatusCodes.OK).json({
    success: true,
    data: { tags },
  });
};
