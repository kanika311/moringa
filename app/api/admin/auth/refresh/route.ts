import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { issueAdminTokens, setAdminCookies, verifyRefreshToken } from '@/lib/auth';
import { ADMIN_REFRESH_COOKIE } from '@/lib/jwt';
import { Admin } from '@/models/Admin';
import '@/models/Role';

export const POST = apiHandler({ auth: 'none' }, async ({ req }) => {
  const token = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value;
  if (!token) throw new AppError('Admin refresh token missing', 401);

  const payload = await verifyRefreshToken(token);
  if (!payload || payload.actorType !== 'admin') {
    throw new AppError('Invalid admin refresh token', 401);
  }

  const admin = await Admin.findById(payload.sub).populate('roleId');
  if (!admin || !admin.isActive || admin.tokenVersion !== payload.tokenVersion) {
    throw new AppError('Admin session expired', 401);
  }

  const roleDoc = admin.roleId as unknown as {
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
    'Admin session refreshed'
  );
  setAdminCookies(response, accessToken, refreshToken, req);
  return response;
});
