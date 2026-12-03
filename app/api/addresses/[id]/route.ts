import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { addressSchema } from '@/lib/validations/order.schema';
import { Address } from '@/models/Address';

export const PATCH = apiHandler(
  { auth: 'user', schema: addressSchema.partial() },
  async ({ user, params, body }) => {
    if (body.isDefault) {
      await Address.updateMany({ userId: user!.id }, { $set: { isDefault: false } });
    }
    const updated = await Address.findOneAndUpdate(
      { _id: params.id, userId: user!.id },
      { $set: body },
      { new: true }
    );
    if (!updated) throw new AppError('Address not found', 404);
    return apiSuccess({ address: updated }, 'Address updated');
  }
);

export const DELETE = apiHandler({ auth: 'user' }, async ({ user, params }) => {
  const deleted = await Address.findOneAndDelete({
    _id: params.id,
    userId: user!.id,
  });
  if (!deleted) throw new AppError('Address not found', 404);
  return apiSuccess(null, 'Address deleted');
});
