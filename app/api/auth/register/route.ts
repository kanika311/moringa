import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { issueCustomerTokens, setCustomerCookies } from '@/lib/auth';
import { buildVerificationEmailHtml, sendEmail } from '@/lib/mailer';
import { generateReferralCode, sanitizeString } from '@/lib/utils';
import { registerSchema } from '@/lib/validations/auth.schema';
import { User } from '@/models/User';

export const POST = apiHandler(
  {
    auth: 'none',
    schema: registerSchema,
    rateLimit: { limit: 15, windowMs: 60_000 },
  },
  async ({ req, body }) => {
    const existing = await User.findOne({ email: body.email });
    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    let sponsorId = null;
    let path = '';
    let level = 0;

    if (body.referralCode && body.referralCode.trim().length > 0) {
      const sponsor = await User.findOne({
        referralCode: body.referralCode.trim().toUpperCase(),
        status: 'active',
      });
      if (!sponsor) {
        throw new AppError('Invalid or inactive referral code', 400);
      }
      sponsorId = sponsor._id;
      path = sponsor.path ? `${sponsor.path}/${sponsor._id.toString()}` : sponsor._id.toString();
      level = sponsor.level + 1;
    }

    let uniqueCode = generateReferralCode();
    for (let i = 0; i < 5; i++) {
      const taken = await User.exists({ referralCode: uniqueCode });
      if (!taken) break;
      uniqueCode = generateReferralCode();
    }

    const passwordHash = await bcrypt.hash(body.password, 12);
    const emailVerifyToken = crypto.randomBytes(24).toString('hex');

    const user = await User.create({
      name: sanitizeString(body.name),
      email: body.email,
      phone: body.phone ? sanitizeString(body.phone) : undefined,
      passwordHash,
      emailVerified: false,
      emailVerifyToken,
      referralCode: uniqueCode,
      sponsorId,
      path,
      level,
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verifyUrl = `${appUrl}/verify-email?token=${emailVerifyToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Verify your Moringa Pure email',
      html: buildVerificationEmailHtml(user.name, verifyUrl),
    }).catch(() => {});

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
      'Account registered successfully',
      201
    );
    setCustomerCookies(response, accessToken, refreshToken, req);
    return response;
  }
);
