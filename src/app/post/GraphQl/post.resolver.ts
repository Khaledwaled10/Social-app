import { container } from "tsyringe";
import { TOKENS } from "../../../common/di/tokens";
import { PostService } from "../service/post.service";
import { CreatePostDto } from "../dto/post.dto";



const postService=container.resolve<PostService>(TOKENS.PostService)

export async function addPostResolver(_parent:any,args:CreatePostDto,context:any){
const post=await postService.createPost("123456123456123456123456",args)
return {message:"post created success",success:true,data:post}
}