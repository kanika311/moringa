import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { runPayoutAndRankCycle } from '@/lib/services/mlm/payout.service';

async function handleCron(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get('authorization');
  const headerSecret = req.headers.get('x-cron-secret');
  const token = authHeader?.replace('Bearer ', '').trim() || headerSecret;

  if (!secret || token !== secret) {
    throw new AppError('Unauthorized cron invocation', 401);
  }

  const summary = await runPayoutAndRankCycle();
  return apiSuccess(summary, 'Payout and rank cycle completed');
}

export const POST = apiHandler({ auth: 'none' }, async ({ req }) => handleCron(req));
export const GET = apiHandler({ auth: 'none' }, async ({ req }) => handleCron(req));
