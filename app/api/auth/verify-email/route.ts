import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { verifyEmailSchema } from '@/lib/validations/auth.schema';
import { User } from '@/models/User';

export const POST = apiHandler(
  { auth: 'none', schema: verifyEmailSchema },
  async ({ body }) => {
    const user = await User.findOne({ emailVerifyToken: body.token }).select(
      '+emailVerifyToken'
    );
    if (!user) {
      throw new AppError('Invalid or expired verification token', 400);
    }

    user.emailVerified = true;
    user.emailVerifyToken = null;
    await user.save();

    return apiSuccess({ emailVerified: true }, 'Email verified successfully');
  }
);
