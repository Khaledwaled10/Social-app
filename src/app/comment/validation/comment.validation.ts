import { z } from "zod";

// =========================
// Create Comment
// =========================

export const createCommentSchema = z.object({
  content: z.string().trim().min(1, "Comment content is required"),
});

// =========================
// Create Reply
// =========================

export const createReplySchema = z.object({
  content: z.string().trim().min(1, "Reply content is required"),
});

// =========================
// Update Comment / Reply
// =========================

export const updateCommentSchema = z.object({
  content: z.string().trim().min(1, "Comment content is required"),
});

// =========================
// Post ID Params
// =========================

export const postIdSchema = z.object({
  postId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid post ID"),
});

// =========================
// Comment ID Params
// =========================

export const commentIdSchema = z.object({
  commentId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid comment ID"),
});

// =========================
// Pagination Query
// =========================

export const commentQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),
});