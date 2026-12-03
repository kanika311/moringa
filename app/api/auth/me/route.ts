import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { sanitizeString } from '@/lib/utils';
import { updateProfileSchema } from '@/lib/validations/auth.schema';
import { User } from '@/models/User';

export const GET = apiHandler({ auth: 'user' }, async ({ user }) => {
  const doc = await User.findById(user!.id).lean();
  if (!doc) throw new AppError('User not found', 404);
  return apiSuccess({
    user: {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      avatar: doc.avatar,
      emailVerified: doc.emailVerified,
      status: doc.status,
      referralCode: doc.referralCode,
      sponsorId: doc.sponsorId?.toString() ?? null,
      level: doc.level,
      rank: doc.rank,
      walletBalance: doc.walletBalance,
      personalVolume: doc.personalVolume,
      teamVolume: doc.teamVolume,
      isActiveThisMonth: doc.isActiveThisMonth,
      mlmBlocked: doc.mlmBlocked,
      createdAt: doc.createdAt,
    },
  });
});

export const PATCH = apiHandler(
  { auth: 'user', schema: updateProfileSchema },
  async ({ user, body }) => {
    const updated = await User.findByIdAndUpdate(
      user!.id,
      {
        $set: {
          name: sanitizeString(body.name),
          phone: body.phone ? sanitizeString(body.phone) : undefined,
          avatar: body.avatar || undefined,
        },
      },
      { new: true }
    ).lean();

    if (!updated) throw new AppError('User not found', 404);
    return apiSuccess(
      {
        user: {
          id: updated._id.toString(),
          name: updated.name,
          email: updated.email,
          phone: updated.phone,
          avatar: updated.avatar,
        },
      },
      'Profile updated'
    );
  }
);
