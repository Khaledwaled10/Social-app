import { Schema, Types, model } from "mongoose";
import {
  INotification,
  NotificationType,
} from "../../../common/interface/interface";

const notificationSchema = new Schema<INotification>(
  {
    
notification_id: {
  type: Schema.Types.ObjectId,
  default: () => new Types.ObjectId(),
  required: true,
  unique: true,
},
    recipient_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    sender_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
    },

    target_id: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    is_read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: false,
    },
  }
);

notificationSchema.index({
  recipient_id: 1,
  is_read: 1,
  created_at: -1,
});

export const Notification = model<INotification>(
  "Notification",
  notificationSchema
);