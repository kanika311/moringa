import { apiHandler, apiSuccess } from '@/lib/api';
import { sanitizeString } from '@/lib/utils';
import { addressSchema } from '@/lib/validations/order.schema';
import { Address } from '@/models/Address';

export const GET = apiHandler({ auth: 'user' }, async ({ user }) => {
  const addresses = await Address.find({ userId: user!.id })
    .sort({ isDefault: -1, createdAt: -1 })
    .lean();
  return apiSuccess({ addresses });
});

export const POST = apiHandler(
  { auth: 'user', schema: addressSchema },
  async ({ user, body }) => {
    if (body.isDefault) {
      await Address.updateMany({ userId: user!.id }, { $set: { isDefault: false } });
    }

    const address = await Address.create({
      userId: user!.id,
      label: sanitizeString(body.label || 'Home'),
      fullName: sanitizeString(body.fullName),
      phone: sanitizeString(body.phone),
      line1: sanitizeString(body.line1),
      line2: body.line2 ? sanitizeString(body.line2) : undefined,
      city: sanitizeString(body.city),
      state: sanitizeString(body.state),
      postalCode: sanitizeString(body.postalCode),
      country: sanitizeString(body.country || 'India'),
      isDefault: Boolean(body.isDefault),
    });

    return apiSuccess({ address }, 'Address saved', 201);
  }
);
