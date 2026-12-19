import jwt from "jsonwebtoken";
import { env } from "../config/env";

interface TokenPayload {
  id: string;
  email: string;
}


export function genrateToken(payload: TokenPayload) {
  const accessToken = jwt.sign(
    payload,
    env.jwt.secretKey,
    { expiresIn: "1600m" }
  );

  const refreshToken = jwt.sign(
    payload,
    env.jwt.secretKey,
    { expiresIn: "7d" }
  );

  return {
    accessToken,
    refreshToken,
  };
}


export function verifyAccessToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.jwt.secretKey);

  if (typeof decoded === "string" || !decoded.id) {
    throw new Error("Invalid access token");
  }

  return {
    id: decoded.id,
    email:decoded.email 
  };
}