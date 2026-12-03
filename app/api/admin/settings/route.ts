import { apiHandler, apiSuccess } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { siteSettingsSchema } from '@/lib/validations/admin.schema';
import { Setting } from '@/models/Setting';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.SETTINGS_MANAGE },
  async () => {
    const existing = await Setting.findOne({ key: 'global' }).lean();
    const settings = existing ?? (await Setting.create({ key: 'global' })).toObject();
    return apiSuccess({ settings });
  }
);

export const PUT = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.SETTINGS_MANAGE,
    schema: siteSettingsSchema,
  },
  async ({ admin, body }) => {
    const settings = await Setting.findOneAndUpdate(
      { key: 'global' },
      { $set: { ...body, key: 'global' } },
      { upsert: true, new: true }
    );

    await logAdminAction({
      admin: admin!,
      action: 'settings.update',
      entityType: 'Setting',
      entityId: settings._id.toString(),
    });

    return apiSuccess({ settings }, 'Settings saved');
  }
);
