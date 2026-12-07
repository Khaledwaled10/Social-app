import { Router } from "express";
import { guard } from "../../common/auth/guard";
import { TOKENS } from "../../common/di/tokens";
import container from "../../common/di/container";
import { CommentController } from "./controller/comment.controller";


import {
  createCommentSchema,
  createReplySchema,
  updateCommentSchema,
  postIdSchema,
  commentIdSchema,
  commentQuerySchema,
} from "./validation/comment.validation";
import { validationBody, validationParams, validationQuery } from "../../common/validation/validation";

const commentRouter = Router();

const commentController =
  container.resolve<CommentController>(TOKENS.CommentController);

// =========================
// Create Comment
// =========================

commentRouter.post(
  "/post/:postId",
  guard,
  validationParams(postIdSchema),
  validationBody(createCommentSchema),
  commentController.createComment
);

// =========================
// Get Post Comments
// =========================

commentRouter.get(
  "/post/:postId",
  validationParams(postIdSchema),
  validationQuery(commentQuerySchema),
  commentController.getPostComments
);

// =========================
// Get Single Comment
// =========================

commentRouter.get(
  "/:commentId",
  validationParams(commentIdSchema),
  commentController.getCommentById
);

// =========================
// Create Reply
// =========================

commentRouter.post(
  "/:commentId/replies",
  guard,
  validationParams(commentIdSchema),
  validationBody(createReplySchema),
  commentController.createReply
);

// =========================
// Get Replies
// =========================

commentRouter.get(
  "/:commentId/replies",
  validationParams(commentIdSchema),
  validationQuery(commentQuerySchema),
  commentController.getReplies
);

// =========================
// Update Comment / Reply
// =========================

commentRouter.patch(
  "/:commentId",
  guard,
  validationParams(commentIdSchema),
  validationBody(updateCommentSchema),
  commentController.updateComment
);

// =========================
// Delete Comment / Reply
// =========================

commentRouter.delete(
  "/:commentId",
  guard,
  validationParams(commentIdSchema),
  commentController.deleteComment
);

export default commentRouter;