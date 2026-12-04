import bcrypt from 'bcryptjs';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { issueCustomerTokens, setCustomerCookies } from '@/lib/auth';
import { loginSchema } from '@/lib/validations/auth.schema';
import { User } from '@/models/User';

export const POST = apiHandler(
  {
    auth: 'none',
    schema: loginSchema,
    rateLimit: { limit: 20, windowMs: 60_000 },
  },
  async ({ req, body }) => {
    const user = await User.findOne({ email: body.email }).select('+passwordHash');
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    if (user.status === 'blocked') {
      throw new AppError('Your account has been suspended. Please contact support.', 403);
    }

    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid email or password', 401);
    }

    const { accessToken, refreshToken } = await issueCustomerTokens(user);
    const response = apiSuccess(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          phone: user.phone,
          referralCode: user.referralCode,
          rank: user.rank,
          walletBalance: user.walletBalance,
          emailVerified: user.emailVerified,
        },
      },
      'Logged in successfully'
    );
    setCustomerCookies(response, accessToken, refreshToken, req);
    return response;
  }
);
