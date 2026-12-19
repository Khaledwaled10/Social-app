import { container } from "tsyringe";
import { TOKENS } from "../../../common/di/tokens";
import { PostService } from "../service/post.service";
import { CreatePostDto } from "../dto/post.dto";
import  jwt  from 'jsonwebtoken';
import { env } from "../../../common/config/env";



const postService=container.resolve<PostService>(TOKENS.PostService)
export async function addPostResolver(
  _parent: unknown,
  args: CreatePostDto,
  context: any
) {
  const accessToken = context.auth.accessToken;

  if (!accessToken) {
    throw new Error("Authentication required");
  }

  const payload = jwt.verify(accessToken, env.jwt.secretKey);

  if (typeof payload === "string" || !payload.id) {
    throw new Error("Invalid access token");
  }

  const post = await postService.createPost(payload.id, args);

  return {
    message: "post created success",
    success: true,
    data: post,
  };
}