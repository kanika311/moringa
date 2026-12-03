import { apiHandler, apiSuccess } from '@/lib/api';
import { createNotification } from '@/lib/audit';
import { kycSubmitSchema } from '@/lib/validations/mlm.schema';
import { Kyc } from '@/models/mlm/Kyc';

export const GET = apiHandler({ auth: 'user' }, async ({ user }) => {
  const kyc = await Kyc.findOne({ userId: user!.id }).lean();
  return apiSuccess({ kyc });
});

export const POST = apiHandler(
  { auth: 'user', schema: kycSubmitSchema },
  async ({ user, body }) => {
    const kyc = await Kyc.findOneAndUpdate(
      { userId: user!.id },
      {
        $set: {
          ...body,
          status: 'pending',
          rejectionReason: undefined,
        },
      },
      { upsert: true, new: true }
    );

    await createNotification({
      recipientType: 'admin',
      type: 'kyc',
      title: 'KYC Verification Submitted',
      message: `${user!.name} submitted KYC documents for review.`,
      link: '/admin/mlm/kyc',
    });

    return apiSuccess({ kyc }, 'KYC documents submitted for review', 201);
  }
);
