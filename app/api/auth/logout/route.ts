import { apiHandler, apiSuccess } from '@/lib/api';
import { clearCustomerCookies } from '@/lib/auth';

export const POST = apiHandler({ auth: 'none', skipDb: true }, async () => {
  const response = apiSuccess(null, 'Logged out');
  clearCustomerCookies(response);
  return response;
});
