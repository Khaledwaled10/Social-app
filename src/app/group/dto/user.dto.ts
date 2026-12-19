import { Types } from 'mongoose' ;
export interface CreateGroupDto{
    name:string
    users?:(string|Types.ObjectId)[]
   

}