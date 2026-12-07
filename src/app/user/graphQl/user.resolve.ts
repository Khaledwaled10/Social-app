import { container } from "tsyringe";
import { UserRepository } from "../repository/user.repository";
import { TOKENS } from "../../../common/di/tokens";
import { AppError } from "../../../pkj/error/appError";


const userRepository = container.resolve<UserRepository>(
  TOKENS.UserRepository
);


export const graphQlResolver =async function (parent:any,args:{id:string}) {
  
    const userId=args.id;
    const user=await userRepository.getOne(userId)
if(!user) throw new AppError('user not found',404);
return user;

};
