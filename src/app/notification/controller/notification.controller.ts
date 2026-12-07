import { Request, Response, NextFunction } from "express";
import { inject, injectable } from "tsyringe";

import { TOKENS } from "../../../common/di/tokens";
import { NotificationService } from "../service/notification.service";
import { AppError } from "../../../pkj/error/appError";

@injectable()
export class NotificationController {
  constructor(
    @inject(TOKENS.NotificationService)
    private notificationService: NotificationService
  ) {}

  getNotifications = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
          if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }
      const recipientId = req.user.id;
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;

      const result = await this.notificationService.getNotifications(
        recipientId,
        page,
        limit
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  getUnreadNotifications = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
          if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }
      const recipientId = req.user.id;

      const notifications =
        await this.notificationService.getUnreadNotifications(recipientId);

      res.status(200).json({
        success: true,
        data: notifications,
      });
    } catch (error) {
      next(error);
    }
  };

  markAsRead = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
          if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }
      const recipientId = req.user.id;
      const { notificationId } = req.params;

      if (typeof notificationId !== "string") {
  throw new AppError("Invalid notification ID", 400);
}

      const notification = await this.notificationService.markAsRead(
        recipientId,
        notificationId
      );

      res.status(200).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  };

  markAllAsRead = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
        
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }
        
        const recipientId = req.user.id;
      const result =
        await this.notificationService.markAllAsRead(recipientId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}