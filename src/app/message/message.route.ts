import { Router } from "express";
import { container } from "tsyringe";

import { guard } from "../../common/auth/guard";
import { TOKENS } from "../../common/di/tokens";
import { MessageController } from "./controller/message.controller";

const messageRouter = Router();

const messageController = container.resolve<MessageController>(
  TOKENS.MessageController
);

messageRouter.get(
  "/:type/:id",
  guard,
  messageController.getConversation
);

export default messageRouter;