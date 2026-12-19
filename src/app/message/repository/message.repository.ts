import { Model } from "mongoose";
import { inject, injectable } from "tsyringe";
import { IMessage, OnModel } from "../model/message.model";
import { AbstractRepository } from "../../../common/db/db.abstract";
import { TOKENS } from "../../../common/di/tokens";

@injectable()
export class MessageRepository extends AbstractRepository<IMessage> {
  constructor(@inject(TOKENS.MessageModel) model: Model<IMessage>) {
    super(model);
  }

  async getConversation(
    userId: string,
    targetId: string,
    onModel: OnModel
  ) {
    const filter =
      onModel === OnModel.Group
        ? {
            onModel,
            to: targetId,
          }
        : {
            onModel,
            $or: [
              { from: userId, to: targetId },
              { from: targetId, to: userId },
            ],
          };

    return this.model
      .find(filter)
      .sort({ createdAt: 1 })
      .populate("from", "userName profilePicturePath");
  }
}