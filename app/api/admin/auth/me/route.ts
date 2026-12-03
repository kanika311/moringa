import { apiHandler, apiSuccess } from '@/lib/api';

export const GET = apiHandler({ auth: 'admin' }, async ({ admin }) => {
  return apiSuccess({ admin });
});
