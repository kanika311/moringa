import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import {
  clearCustomerCookies,
  issueCustomerTokens,
  setCustomerCookies,
  verifyRefreshToken,
} from '@/lib/auth';
import { CUSTOMER_REFRESH_COOKIE } from '@/lib/jwt';
import { User } from '@/models/User';

export const POST = apiHandler({ auth: 'none' }, async ({ req }) => {
  const token = req.cookies.get(CUSTOMER_REFRESH_COOKIE)?.value;
  if (!token) {
    throw new AppError('Refresh token missing', 401);
  }

  const payload = await verifyRefreshToken(token);
  if (!payload || payload.actorType !== 'user') {
    const res = apiSuccess(null, 'Session expired');
    clearCustomerCookies(res);
    throw new AppError('Invalid refresh token', 401);
  }

  const user = await User.findById(payload.sub);
  if (!user || user.status === 'blocked' || user.tokenVersion !== payload.tokenVersion) {
    throw new AppError('Session no longer valid', 401);
  }

  const { accessToken, refreshToken } = await issueCustomerTokens(user);
  const response = apiSuccess(
    {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        referralCode: user.referralCode,
        rank: user.rank,
        walletBalance: user.walletBalance,
      },
    },
    'Session refreshed'
  );
  setCustomerCookies(response, accessToken, refreshToken, req);
  return response;
});
