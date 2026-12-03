import { apiHandler, apiSuccess } from '@/lib/api';
import { requestWithdrawal } from '@/lib/services/mlm/payout.service';
import { parsePagination } from '@/lib/utils';
import { withdrawalRequestSchema } from '@/lib/validations/mlm.schema';
import { Withdrawal } from '@/models/mlm/Withdrawal';

export const GET = apiHandler({ auth: 'user' }, async ({ req, user }) => {
  const { page, limit, skip } = parsePagination(req.nextUrl.searchParams);

  const [items, total] = await Promise.all([
    Withdrawal.find({ userId: user!.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Withdrawal.countDocuments({ userId: user!.id }),
  ]);

  return apiSuccess({
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
});

export const POST = apiHandler(
  { auth: 'user', schema: withdrawalRequestSchema },
  async ({ user, body }) => {
    const withdrawal = await requestWithdrawal({
      userId: user!.id,
      amount: body.amount,
      method: body.method,
      upiId: body.upiId,
      bankName: body.bankName,
      accountNumber: body.accountNumber,
      ifscCode: body.ifscCode,
      accountHolderName: body.accountHolderName,
    });

    return apiSuccess({ withdrawal }, 'Withdrawal request submitted', 201);
  }
);
