import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";

import { TOKENS } from "../../../common/di/tokens";
import { AppError } from "../../../pkj/error/appError";
import { INotification, NotificationType } from "../../../common/interface/interface";
import { NotificationRepository } from "../repository/notification.repository";

import { UserRepository } from "../../user/repository/user.repository";
import { FirebaseProvider } from "../../../pkj/email/firebase";
import { ICacheProvider } from "../../../pkj/cache/redis";

@injectable()
export class NotificationService {
  
    constructor(
  @inject(TOKENS.NotificationRepository)
  private notificationRepository: NotificationRepository,

  @inject(TOKENS.UserRepository)
  private userRepository: UserRepository,
  @inject(TOKENS.CacheProvider)
  private cacheProvider: ICacheProvider,
  @inject(TOKENS.FirebaseProvider)
  private firebaseProvider: FirebaseProvider
) {}



  private validateId(id: string, message: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError(message, 400);
    }
  }

  private getPagination(page = 1, limit = 10) {
    const currentPage = Math.max(1, Number(page) || 1);
    const currentLimit = Math.min(50, Math.max(1, Number(limit) || 10));

    return {
      page: currentPage,
      limit: currentLimit,
    };
  }

  // إنشاء إشعار


createNotification = async (
  recipientId: string,
  senderId: string,
  type: NotificationType,
  targetId: string,
  title: string,
  body: string
) => {
  this.validateId(recipientId, "Invalid recipient ID");
  this.validateId(senderId, "Invalid sender ID");
  this.validateId(targetId, "Invalid target ID");

  if (!Object.values(NotificationType).includes(type)) {
    throw new AppError("Invalid notification type", 400);
  }

  const notificationId = new Types.ObjectId();
  const createdAt = new Date();

  const notification: INotification = {
    notification_id: notificationId,
    recipient_id: new Types.ObjectId(recipientId),
    sender_id: new Types.ObjectId(senderId),
    type,
    target_id: new Types.ObjectId(targetId),
    is_read: false,
    created_at: createdAt,
  };

  const notificationKey = `notification:${notificationId.toString()}`;
  const recipientNotificationsKey = `notifications:${recipientId}`;

  // 15 يوم بالثواني
  const ttl = 15 * 24 * 60 * 60;

  // تخزين بيانات الإشعار مع TTL
  await this.cacheProvider.set(
    notificationKey,
    JSON.stringify(notification),
    ttl
  );

  // إضافة الإشعار لقائمة المستلم، مرتبة حسب وقت الإنشاء
  await this.cacheProvider.zadd(
    recipientNotificationsKey,
    createdAt.getTime(),
    notificationId.toString()
  );

  // إرسال الـ push زي ما كان
  const tokens = await this.userRepository.getFCMTokens(recipientId);

  const results = await Promise.allSettled(
    tokens.map((token) =>
      this.firebaseProvider.sendNotfication(token, title, body)
    )
  );

  const failedCount = results.filter(
    (result) => result.status === "rejected"
  ).length;

  if (failedCount > 0) {
    console.error(`Failed to send ${failedCount} notification push(es)`);
  }

  return notification;
};


  // جلب إشعارات المستخدم مع pagination
  getNotifications = async (
    recipientId: string,
    page?: number,
    limit?: number
  ) => {
    this.validateId(recipientId, "Invalid recipient ID");

    const pagination = this.getPagination(page, limit);

    const notifications = await this.notificationRepository.findByRecipient(
      recipientId,
      pagination.page,
      pagination.limit
    );

    return {
      notifications,
      pagination,
    };
  };

  // جلب الإشعارات غير المقروءة
  getUnreadNotifications = async (recipientId: string) => {
    this.validateId(recipientId, "Invalid recipient ID");

    return this.notificationRepository.findUnreadByRecipient(recipientId);
  };

  // تعليم إشعار واحد كمقروء
  markAsRead = async (
    recipientId: string,
    notificationId: string
  ) => {
    this.validateId(recipientId, "Invalid recipient ID");
    this.validateId(notificationId, "Invalid notification ID");

    const notification = await this.notificationRepository.markAsRead(
      notificationId,
      recipientId
    );

    if (!notification) {
      throw new AppError("Notification not found", 404);
    }

    return notification;
  };

  // تعليم كل إشعارات المستخدم كمقروءة
  markAllAsRead = async (recipientId: string) => {
    this.validateId(recipientId, "Invalid recipient ID");

    return this.notificationRepository.markAllAsRead(recipientId);
  };
}