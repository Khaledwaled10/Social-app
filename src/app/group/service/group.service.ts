import { randomUUID } from "crypto";

import { GroupRepository } from "../repository/group.repository";
import { CreateGroupDto } from "../dto/user.dto";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../common/di/tokens";
import { AppError } from "../../../pkj/error/appError";
@injectable()
export class GroupService {
  constructor(
@inject(TOKENS.GroupRepository) private groupRepository:GroupRepository
  ) {}

  async createGroup(userId: string, dto: CreateGroupDto) {
    const users = new Set([
      userId,
      ...(dto.users ?? []).map(String),
    ]);

  

    return await this.groupRepository.create({
      name: dto.name,
      roomId: randomUUID(),
      users: [...users],
      admins: [userId],
    });
  }


    async getGroups(userId: string) {
    const groups = await this.groupRepository.getGroups(userId);

    return groups;
  }




  async getSpecificGroup(groupId: string, userId: string) {
  const group = await this.groupRepository.getSpecificGroup(
    groupId,
    userId
  );

  if (!group) {
    throw new AppError("Group not found", 404);
  }

  return group;
}

  



}