import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { ALL_PERMISSIONS, PERMISSIONS } from '@/lib/rbac';
import { createRoleSchema, createStaffSchema } from '@/lib/validations/admin.schema';
import { Admin } from '@/models/Admin';
import { Role } from '@/models/Role';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.STAFF_MANAGE },
  async () => {
    const [roles, staff] = await Promise.all([
      Role.find().sort({ createdAt: 1 }).lean(),
      Admin.find().populate('roleId', 'name permissions').sort({ createdAt: -1 }).lean(),
    ]);
    return apiSuccess({ roles, staff, availablePermissions: ALL_PERMISSIONS });
  }
);

const staffActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('create-role'), data: createRoleSchema }),
  z.object({
    action: z.literal('update-role'),
    id: z.string().min(1),
    data: createRoleSchema.partial(),
  }),
  z.object({ action: z.literal('create-staff'), data: createStaffSchema }),
  z.object({
    action: z.literal('toggle-staff'),
    id: z.string().min(1),
    isActive: z.boolean(),
  }),
]);

export const POST = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.STAFF_MANAGE,
    schema: staffActionSchema,
  },
  async ({ admin, body }) => {
    if (body.action === 'create-role') {
      const role = await Role.create(body.data);
      await logAdminAction({
        admin: admin!,
        action: 'role.create',
        entityType: 'Role',
        entityId: role._id.toString(),
      });
      return apiSuccess({ role }, 'Role created', 201);
    }

    if (body.action === 'update-role') {
      const role = await Role.findByIdAndUpdate(
        body.id,
        { $set: body.data },
        { new: true }
      );
      if (!role) throw new AppError('Role not found', 404);
      await logAdminAction({
        admin: admin!,
        action: 'role.update',
        entityType: 'Role',
        entityId: role._id.toString(),
      });
      return apiSuccess({ role }, 'Role updated');
    }

    if (body.action === 'create-staff') {
      const existing = await Admin.findOne({ email: body.data.email });
      if (existing) throw new AppError('Staff email already exists', 409);

      const passwordHash = await bcrypt.hash(body.data.password, 12);
      const staff = await Admin.create({
        name: body.data.name,
        email: body.data.email,
        passwordHash,
        roleId: body.data.roleId,
        isActive: body.data.isActive,
      });

      await logAdminAction({
        admin: admin!,
        action: 'staff.create',
        entityType: 'Admin',
        entityId: staff._id.toString(),
      });
      return apiSuccess(
        { staff: { id: staff._id, name: staff.name, email: staff.email } },
        'Staff user created',
        201
      );
    }

    // toggle-staff
    if (body.id === admin!.id) {
      throw new AppError('You cannot disable your own account', 400);
    }
    const staff = await Admin.findByIdAndUpdate(
      body.id,
      { $set: { isActive: body.isActive } },
      { new: true }
    );
    if (!staff) throw new AppError('Staff member not found', 404);

    await logAdminAction({
      admin: admin!,
      action: 'staff.toggle',
      entityType: 'Admin',
      entityId: staff._id.toString(),
      details: { isActive: body.isActive },
    });
    return apiSuccess({ staff }, 'Staff status updated');
  }
);
