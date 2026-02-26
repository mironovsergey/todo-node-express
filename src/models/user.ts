import type { HydratedDocument, Model } from 'mongoose';
import mongoose, { Schema } from 'mongoose';

export interface IUser {
  email: string;
  password: string;
  name?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;

const userSchema = new Schema<IUser, Model<IUser>>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    name: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        const { _id, __v, password, ...rest } = ret;
        return { id: String(_id), ...rest };
      },
    },
  },
);

export const User = mongoose.model<IUser>('User', userSchema);
