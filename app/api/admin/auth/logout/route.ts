import { apiHandler, apiSuccess } from '@/lib/api';
import { clearAdminCookies } from '@/lib/auth';

export const POST = apiHandler({ auth: 'none', skipDb: true }, async () => {
  const response = apiSuccess(null, 'Admin logged out');
  clearAdminCookies(response);
  return response;
});
