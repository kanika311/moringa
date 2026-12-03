import bcrypt from 'bcryptjs';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { resetPasswordSchema } from '@/lib/validations/auth.schema';
import { User } from '@/models/User';

export const POST = apiHandler(
  {
    auth: 'none',
    schema: resetPasswordSchema,
    rateLimit: { limit: 10, windowMs: 60_000 },
  },
  async ({ body }) => {
    const user = await User.findOne({
      resetPasswordToken: body.token,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!user) {
      throw new AppError('Invalid or expired password reset token', 400);
    }

    user.passwordHash = await bcrypt.hash(body.password, 12);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    user.tokenVersion += 1;
    await user.save();

    return apiSuccess(null, 'Password reset successfully. Please log in.');
  }
);
