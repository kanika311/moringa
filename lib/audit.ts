import { AuditLog } from '@/models/AuditLog';
import { Notification } from '@/models/Notification';
import type { AdminActor } from '@/types';

export async function logAdminAction(params: {
  admin: AdminActor;
  action: string;
  entityType: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}) {
  try {
    await AuditLog.create({
      adminId: params.admin.id,
      adminName: params.admin.name,
      adminEmail: params.admin.email,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      details: params.details,
      ipAddress: params.ipAddress,
    });
  } catch (err) {
    console.error('[AuditLog Error]', err);
  }
}

export async function createNotification(params: {
  recipientType: 'admin' | 'user';
  recipientId?: string | null;
  type: 'order' | 'low_stock' | 'withdrawal' | 'kyc' | 'commission' | 'system';
  title: string;
  message: string;
  link?: string;
}) {
  try {
    await Notification.create({
      recipientType: params.recipientType,
      recipientId: params.recipientId ?? null,
      type: params.type,
      title: params.title,
      message: params.message,
      link: params.link,
    });
  } catch (err) {
    console.error('[Notification Error]', err);
  }
}
