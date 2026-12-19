import { Model } from "mongoose";
import { IGroup } from "../model/group.model";
import { AbstractRepository } from "../../../common/db/db.abstract";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../common/di/tokens";

@injectable()
export class GroupRepository extends AbstractRepository<IGroup> {
  constructor(
    @inject(TOKENS.GroupModel) model: Model<IGroup>
  ) {
    super(model);
    
}


async getGroups(userId: string) {
  return await this.model
    .find({ users: userId })
    .populate({
      path: "users",
      select: "userName email profilePicturePath",
    })
    .populate({
      path: "admins",
      select: "userName email profilePicturePath",
    });
}

async getSpecificGroup(groupId: string, userId: string) {
  return await this.model
    .findOne({
      _id: groupId,
      users: userId,
    })
    .populate({
      path: "users",
      select: "userName email profilePicturePath",
    })
    .populate({
      path: "admins",
      select: "userName email profilePicturePath",
    });
}


}