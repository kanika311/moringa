import { apiHandler, apiSuccess } from '@/lib/api';
import { PERMISSIONS } from '@/lib/rbac';
import { parsePagination } from '@/lib/utils';
import { AuditLog } from '@/models/AuditLog';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.AUDIT_VIEW },
  async ({ req }) => {
    const { page, limit, skip } = parsePagination(req.nextUrl.searchParams);
    const [items, total] = await Promise.all([
      AuditLog.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      AuditLog.countDocuments(),
    ]);

    return apiSuccess({
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  }
);
