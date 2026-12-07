
import { Gender, Provider } from "../enum/Uenum";
import { Types } from "mongoose";

export interface Iuser {
  userName: string;
  email: string;
  password: string;
  provider: Provider;
  gender: Gender;

  isVerified?: boolean;
  profilePicturePath?: string;
  FCMTokens: string[];

  bio?: string;
  isPrivate: boolean;
  isDeleted: boolean;

  followersCount: number;
  followingCount: number;
}

export interface IGooglePayload {
  sub: string;
  email: string;
  name: string;
  picture?: string;
  email_verified: boolean;
}



export enum NotificationType {
  FOLLOW = "follow",
  FOLLOW_REQUEST = "follow_request",
  COMMENT = "comment",
  REPLY = "reply",
  LIKE = "like",
}
export interface INotification {
  
  notification_id: Types.ObjectId;
  recipient_id: Types.ObjectId;
  sender_id: Types.ObjectId;
  type: NotificationType;
  target_id: Types.ObjectId;
  is_read: boolean;
  created_at: Date;
}