
import mongoose, { Schema, model } from "mongoose";
import { Types } from "mongoose";

export enum OnModel {
  User = "User",
  Group = "Group",
}

export interface IMessage {
  text: string;
  from: string | Types.ObjectId;
  to: string | Types.ObjectId;
  onModel: OnModel;
  createdAt?: Date;
  updatedAt?: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },

    from: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    to: {
      type: Schema.Types.ObjectId,
      refPath: "onModel",
      required: true,
    },

    onModel: {
      type: String,
      enum: Object.values(OnModel),
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const MessageModel = model<IMessage>(
  "Message",
  messageSchema
);