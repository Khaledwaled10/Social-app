
import { ExtendedError, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export const socketAuth = (
  socket: Socket,
  next: (err?: ExtendedError) => void
) => {
  try {
    // قراءة Cookie من Socket handshake
    const cookieHeader = socket.handshake.headers.cookie;

    if (!cookieHeader) {
      return next(new Error("UNAUTHORIZED"));
    }

    // استخراج access_token
    const cookies = cookieHeader.split(";");

    const accessCookie = cookies.find((cookie) =>
      cookie.trim().startsWith("access_token=")
    );

    if (!accessCookie) {
      return next(new Error("UNAUTHORIZED"));
    }

    const token = decodeURIComponent(
      accessCookie.trim().substring("access_token=".length)
    );

    if (!token) {
      return next(new Error("UNAUTHORIZED"));
    }

    // التحقق من JWT
    const payload = jwt.verify(token, env.jwt.secretKey);

    socket.data.user = payload;

    next();
  } catch (error) {
    next(new Error("UNAUTHORIZED"));
  }
};
