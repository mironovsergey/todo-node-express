import type { HydratedDocument, Model } from 'mongoose';
import mongoose, { Schema } from 'mongoose';
import type { TodoPriority } from '../config/constants';
import { TODO_PRIORITIES } from '../config/constants';

export interface ITodo {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string | null;
  completed: boolean;
  priority: TodoPriority;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export type TodoDocument = HydratedDocument<ITodo>;

const todoSchema = new Schema<ITodo, Model<ITodo>>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: null,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: TODO_PRIORITIES,
      default: 'medium',
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        const { _id, __v, ...rest } = ret;
        return { id: String(_id), ...rest, userId: String(rest.userId) };
      },
    },
  },
);

todoSchema.index({ userId: 1, createdAt: -1 });

export const Todo = mongoose.model<ITodo>('Todo', todoSchema);
