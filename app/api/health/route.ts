import { apiHandler, apiSuccess } from '@/lib/api';

export const GET = apiHandler({ auth: 'none', skipDb: true }, async () => {
  return apiSuccess({ status: 'ok', timestamp: new Date().toISOString() }, 'Healthy');
});
