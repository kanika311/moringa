import bcrypt from 'bcryptjs';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { issueAdminTokens, setAdminCookies } from '@/lib/auth';
import { loginSchema } from '@/lib/validations/auth.schema';
import { Admin } from '@/models/Admin';
import '@/models/Role';

export const POST = apiHandler(
  {
    auth: 'none',
    schema: loginSchema,
    rateLimit: { limit: 15, windowMs: 60_000 },
  },
  async ({ req, body }) => {
    const admin = await Admin.findOne({ email: body.email })
      .select('+passwordHash')
      .populate('roleId');

    if (!admin) {
      throw new AppError('Invalid credentials', 401);
    }
    if (!admin.isActive) {
      throw new AppError('Admin account is disabled', 403);
    }

    const valid = await bcrypt.compare(body.password, admin.passwordHash);
    if (!valid) {
      throw new AppError('Invalid credentials', 401);
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const roleDoc = admin.roleId as unknown as {
      _id: { toString(): string };
      name: string;
      permissions: string[];
    };

    const { accessToken, refreshToken } = await issueAdminTokens({
      _id: admin._id,
      email: admin.email,
      name: admin.name,
      roleName: roleDoc?.name || 'Staff',
      permissions: roleDoc?.permissions || [],
      tokenVersion: admin.tokenVersion,
    });

    const response = apiSuccess(
      {
        admin: {
          id: admin._id.toString(),
          name: admin.name,
          email: admin.email,
          roleName: roleDoc?.name || 'Staff',
          permissions: roleDoc?.permissions || [],
        },
      },
      'Admin login successful'
    );
    setAdminCookies(response, accessToken, refreshToken, req);
    return response;
  }
);
