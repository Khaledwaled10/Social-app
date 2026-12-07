import { Router } from "express";
import { container } from "tsyringe";

import { TOKENS } from "../../common/di/tokens";
import { NotificationController } from "./controller/notification.controller";
import { guard } from "../../common/auth/guard";

// استبدل المسار واسم الـ guard بنفس المستخدمين في comment.router.ts

const notificationRouter = Router();

const notificationController = container.resolve<NotificationController>(
  TOKENS.NotificationController
);

// كلroutes الإشعارات تحتاج تسجيل دخول
notificationRouter.use(guard);

// جلب إشعارات المستخدم مع pagination
notificationRouter.get("/", notificationController.getNotifications);

// جلب الإشعارات غير المقروءة
notificationRouter.get("/unread", notificationController.getUnreadNotifications);

// تعليم كل الإشعارات كمقروءة
notificationRouter.patch("/read-all", notificationController.markAllAsRead);

// تعليم إشعار محدد كمقروء
notificationRouter.patch("/:notificationId/read", notificationController.markAsRead);

export default notificationRouter ;