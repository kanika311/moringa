import './load-env';
import mongoose from 'mongoose';
import { connectDB } from '../lib/db';
import { runPayoutAndRankCycle } from '../lib/services/mlm/payout.service';

async function main() {
  await connectDB();
  const result = await runPayoutAndRankCycle();
  console.log('Payout & Rank Cycle Result:', result);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
