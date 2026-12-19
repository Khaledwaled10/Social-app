import { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { socketAuth } from "./socket.auth";
import { container } from "tsyringe";
import { MessageService } from "../../app/message/service/message.service";
import { TOKENS } from "../di/tokens";

export function initSocket(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:5500",
      credentials: true,
    },
  });

  io.use(socketAuth);

  io.on("connection", (socket) => {
    const userId = socket.data.user.id;

    console.log("New user connected:", socket.id);
    console.log("Authenticated user:", userId);

    socket.join(`user:${userId}`);

    socket.on("messages:load", async ({ type, targetId }, callback) => {
      try {
        if (!["private", "group"].includes(type)) {
          return callback?.({
            success: false,
            message: "Invalid conversation type",
          });
        }

        const messageService = container.resolve<MessageService>(
          TOKENS.MessageService
        );

        const messages = await messageService.getConversation(
          userId,
          targetId,
          type
        );

        callback?.({
          success: true,
          data: messages,
        });
      } catch (error) {
        console.error("Load messages error:", error);

        callback?.({
          success: false,
          message: "Failed to load messages",
        });
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  return io;
}