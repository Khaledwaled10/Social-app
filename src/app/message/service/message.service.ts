import { inject, injectable } from "tsyringe";

import { MessageRepository } from "../repository/message.repository";
import { GroupRepository } from "../../group/repository/group.repository";

import { TOKENS } from "../../../common/di/tokens";
import { AppError } from "../../../pkj/error/appError";
import { OnModel } from "../model/message.model";

@injectable()
export class MessageService {
  constructor(
    @inject(TOKENS.MessageRepository)
    private readonly messageRepository: MessageRepository,

    @inject(TOKENS.GroupRepository)
    private readonly groupRepository: GroupRepository
  ) {}

  async getConversation(
    userId: string,
    targetId: string,
    type: "private" | "group"
  ) {
    if (type === "group") {
      const group = await this.groupRepository.getSpecificGroup(
        targetId,
        userId
      );

      if (!group) {
        throw new AppError("Group not found", 404);
      }
    }

    const onModel =
      type === "group" ? OnModel.Group : OnModel.User;

    return this.messageRepository.getConversation(
      userId,
      targetId,
      onModel
    );
  }
}