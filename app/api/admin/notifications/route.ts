import { z } from 'zod';
import { apiHandler, apiSuccess } from '@/lib/api';
import { PERMISSIONS } from '@/lib/rbac';
import { Notification } from '@/models/Notification';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.NOTIFICATIONS_VIEW },
  async () => {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ recipientType: 'admin' })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Notification.countDocuments({ recipientType: 'admin', isRead: false }),
    ]);

    return apiSuccess({ notifications, unreadCount });
  }
);

const markReadSchema = z.object({
  id: z.string().optional(),
  markAll: z.boolean().optional(),
});

export const PATCH = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.NOTIFICATIONS_VIEW,
    schema: markReadSchema,
  },
  async ({ body }) => {
    if (body.markAll) {
      await Notification.updateMany(
        { recipientType: 'admin', isRead: false },
        { $set: { isRead: true } }
      );
    } else if (body.id) {
      await Notification.findByIdAndUpdate(body.id, { $set: { isRead: true } });
    }
    return apiSuccess(null, 'Notifications updated');
  }
);
