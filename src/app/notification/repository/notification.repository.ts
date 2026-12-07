import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../common/db/db.abstract";
import { INotification } from "../../../common/interface/interface";
import { Notification } from "../model/notification.model";

@injectable()
export class NotificationRepository extends AbstractRepository<INotification> {
  constructor() {
    super(Notification);
  }

  async findByRecipient(recipientId: string, page = 1, limit = 10) {
    return Notification.find({ recipient_id: recipientId })
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
  }

  async findUnreadByRecipient(recipientId: string) {
    return Notification.find({
      recipient_id: recipientId,
      is_read: false,
    }).sort({ created_at: -1 });
  }

  async markAsRead(notificationId: string, recipientId: string) {
    return Notification.findOneAndUpdate(
      {
        notification_id: notificationId,
        recipient_id: recipientId,
      },
      { is_read: true },
      { new: true }
    );
  }

  async markAllAsRead(recipientId: string) {
    return Notification.updateMany(
      {
        recipient_id: recipientId,
        is_read: false,
      },
      { is_read: true }
    );
  }
}