import mongoose from 'mongoose';
import { ERROR_CODES } from '../config/constants';
import { Todo, type TodoDocument } from '../models/todo';
import { AppError } from '../utils/app-error';
import type {
  CreateTodoInput,
  UpdateTodoInput,
  TodoQuery,
  BulkDeleteInput,
} from '../validators/todo';

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface TodoListResult {
  todos: TodoDocument[];
  pagination: PaginationMeta;
}

export interface TodoStats {
  total: number;
  completed: number;
  pending: number;
  byPriority: {
    low: number;
    medium: number;
    high: number;
  };
  totalTags: number;
  topTags: TagCount[];
}

export interface TagCount {
  tag: string;
  count: number;
}

const buildFilterQuery = (userId: string, options: TodoQuery): Record<string, unknown> => {
  const query: Record<string, unknown> = { userId };

  if (options.completed !== undefined) {
    query.completed = options.completed;
  }

  if (options.priority) {
    query.priority = options.priority;
  }

  if (options.tags && options.tags.length > 0) {
    query.tags = { $in: options.tags };
  }

  if (options.search) {
    const searchRegex = new RegExp(options.search, 'i');
    query.$or = [{ title: searchRegex }, { description: searchRegex }];
  }

  return query;
};

export const createTodo = async (userId: string, data: CreateTodoInput): Promise<TodoDocument> => {
  return Todo.create({ userId, ...data });
};

export const getTodos = async (userId: string, options: TodoQuery): Promise<TodoListResult> => {
  const query = buildFilterQuery(userId, options);
  const skip = (options.page - 1) * options.limit;
  const sortOrder = options.order === 'asc' ? 1 : -1;

  const [todos, totalItems] = await Promise.all([
    Todo.find(query)
      .sort({ [options.sortBy]: sortOrder })
      .skip(skip)
      .limit(options.limit),
    Todo.countDocuments(query),
  ]);

  const totalPages = Math.ceil(totalItems / options.limit);

  return {
    todos,
    pagination: {
      currentPage: options.page,
      totalPages,
      totalItems,
      itemsPerPage: options.limit,
      hasNextPage: options.page < totalPages,
      hasPreviousPage: options.page > 1,
    },
  };
};

export const getTodoById = async (userId: string, todoId: string): Promise<TodoDocument> => {
  const todo = await Todo.findOne({ _id: todoId, userId });

  if (!todo) {
    throw AppError.notFound('Todo not found', ERROR_CODES.TODO_NOT_FOUND);
  }

  return todo;
};

export const updateTodo = async (
  userId: string,
  todoId: string,
  data: UpdateTodoInput,
): Promise<TodoDocument> => {
  const todo = await Todo.findOneAndUpdate(
    { _id: todoId, userId },
    { $set: data },
    { new: true, runValidators: true },
  );

  if (!todo) {
    throw AppError.notFound('Todo not found', ERROR_CODES.TODO_NOT_FOUND);
  }

  return todo;
};

export const deleteTodo = async (userId: string, todoId: string): Promise<void> => {
  const result = await Todo.deleteOne({ _id: todoId, userId });

  if (result.deletedCount === 0) {
    throw AppError.notFound('Todo not found', ERROR_CODES.TODO_NOT_FOUND);
  }
};

export const toggleTodo = async (userId: string, todoId: string): Promise<TodoDocument> => {
  const todo = await Todo.findOne({ _id: todoId, userId });

  if (!todo) {
    throw AppError.notFound('Todo not found', ERROR_CODES.TODO_NOT_FOUND);
  }

  todo.completed = !todo.completed;
  await todo.save();

  return todo;
};

export const bulkDeleteTodos = async (
  userId: string,
  ids: BulkDeleteInput['ids'],
): Promise<number> => {
  const result = await Todo.deleteMany({
    _id: { $in: ids },
    userId,
  });

  return result.deletedCount;
};

export const getTodoStats = async (userId: string): Promise<TodoStats> => {
  const objectId = new mongoose.Types.ObjectId(userId);
  const filter = { userId: objectId };

  const [total, completed, priorityCounts, tagCounts] = await Promise.all([
    Todo.countDocuments(filter),
    Todo.countDocuments({ ...filter, completed: true }),
    Todo.aggregate<{ _id: string; count: number }>([
      { $match: filter },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Todo.aggregate<{ tag: string; count: number }>([
      { $match: filter },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, tag: '$_id', count: 1 } },
    ]),
  ]);

  const getPriorityCount = (priority: string): number =>
    priorityCounts.find((p) => p._id === priority)?.count ?? 0;

  return {
    total,
    completed,
    pending: total - completed,
    byPriority: {
      low: getPriorityCount('low'),
      medium: getPriorityCount('medium'),
      high: getPriorityCount('high'),
    },
    totalTags: tagCounts.length,
    topTags: tagCounts.slice(0, 3),
  };
};

export const getTodoTags = async (userId: string): Promise<TagCount[]> => {
  const objectId = new mongoose.Types.ObjectId(userId);

  return Todo.aggregate([
    { $match: { userId: objectId } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { _id: 0, tag: '$_id', count: 1 } },
  ]);
};
