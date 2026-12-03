import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface INotification extends Document {
  recipientType: 'admin' | 'user';
  recipientId?: mongoose.Types.ObjectId | null;
  type: 'order' | 'low_stock' | 'withdrawal' | 'kyc' | 'commission' | 'system';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipientType: { type: String, enum: ['admin', 'user'], required: true, index: true },
    recipientId: { type: Schema.Types.ObjectId, default: null, index: true },
    type: {
      type: String,
      enum: ['order', 'low_stock', 'withdrawal', 'kyc', 'commission', 'system'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>('Notification', NotificationSchema);
