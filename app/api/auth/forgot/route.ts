import crypto from 'crypto';
import { apiHandler, apiSuccess } from '@/lib/api';
import { buildResetPasswordEmailHtml, sendEmail } from '@/lib/mailer';
import { forgotPasswordSchema } from '@/lib/validations/auth.schema';
import { User } from '@/models/User';

export const POST = apiHandler(
  {
    auth: 'none',
    schema: forgotPasswordSchema,
    rateLimit: { limit: 10, windowMs: 60_000 },
  },
  async ({ body }) => {
    const user = await User.findOne({ email: body.email });
    if (user) {
      const token = crypto.randomBytes(24).toString('hex');
      user.resetPasswordToken = token;
      user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const resetUrl = `${appUrl}/reset?token=${token}`;
      await sendEmail({
        to: user.email,
        subject: 'Reset your Moringa Pure password',
        html: buildResetPasswordEmailHtml(user.name, resetUrl),
      }).catch(() => {});
    }

    return apiSuccess(
      null,
      'If an account exists with this email, a password reset link has been sent.'
    );
  }
);
