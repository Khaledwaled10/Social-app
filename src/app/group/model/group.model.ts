import { Types } from "mongoose";
import mongoose, { Schema, model } from "mongoose";

export interface IGroup{
    name:string,
    roomId:string,
    users:(string|Types.ObjectId)[];
    admins:(string|Types.ObjectId)[];
    createdAt?:Date;
    updatedAt?:Date;
}



const groupSchema = new Schema<IGroup>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    roomId: {
      type: String,
      required: true,
      unique: true,
    },

    users: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    admins: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const GroupModel = model<IGroup>("Group", groupSchema);