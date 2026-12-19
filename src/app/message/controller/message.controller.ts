import { Request, Response, NextFunction } from "express";
import { inject, injectable } from "tsyringe";

import { MessageService } from "../service/message.service";
import { TOKENS } from "../../../common/di/tokens";
import { AppError } from "../../../pkj/error/appError";

@injectable()
export class MessageController {
  constructor(
    @inject(TOKENS.MessageService)
    private readonly messageService: MessageService
  ) {}

  getConversation = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      const { type, id } = req.params;

      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      if (type !== "private" && type !== "group") {
        throw new AppError("Invalid conversation type", 400);
      }

      const messages = await this.messageService.getConversation(
        userId,
        id as string,
        type
      );

      return res.status(200).json({
        success: true,
        data: messages,
      });
    } catch (error) {
      next(error);
    }
  };
}