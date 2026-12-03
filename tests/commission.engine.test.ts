import { describe, expect, it, vi, beforeEach } from 'vitest';
import { getUplineIds } from '@/lib/services/mlm/tree.service';
import { roundMoney } from '@/lib/utils';

// Mock DB + models for deterministic testing of commission engine idempotency & reversal
const mockState = vi.hoisted(() => ({
  order: {
    _id: { toString: () => '650000000000000000000001' as string },
    orderNumber: 'MRG-TEST-001',
    userId: { toString: () => '650000000000000000000010' as string },
    items: [{ mlmEligible: true, bv: 1000, pv: 100, quantity: 1 }],
    commissionProcessed: false,
    commissionReversed: false,
    save: async () => {},
  },
  buyer: null as null | Record<string, unknown>,
  l1Sponsor: null as null | Record<string, unknown>,
  l2Sponsor: null as null | Record<string, unknown>,
  commissions: [] as Array<Record<string, unknown>>,
  walletCredits: [] as Array<{ userId: string; amount: number }>,
  walletDebits: [] as Array<{ userId: string; amount: number }>,
}));

vi.mock('@/lib/audit', () => ({
  createNotification: async () => {},
}));

vi.mock('@/lib/services/mlm/rank.service', () => ({
  recalculateUserRank: async () => 'Starter',
}));

vi.mock('@/lib/services/mlm/wallet.service', () => ({
  creditWallet: async (p: { userId: string; amount: number }) => {
    mockState.walletCredits.push({ userId: p.userId, amount: p.amount });
    return p.amount;
  },
  debitWallet: async (p: { userId: string; amount: number }) => {
    mockState.walletDebits.push({ userId: p.userId, amount: p.amount });
    return { debited: p.amount, balanceAfter: 0 };
  },
}));

vi.mock('@/models/mlm/MlmPlan', () => ({
  MlmPlan: {
    findOne: () => ({
      session: () => ({
        lean: async () => ({
          isActive: true,
          maxDepth: 5,
          directCommissionPercent: 10,
          monthlyMinPersonalBv: 100,
          levels: [
            { level: 1, percentage: 10 },
            { level: 2, percentage: 5 },
          ],
        }),
      }),
    }),
  },
}));

vi.mock('@/models/mlm/Rank', () => ({
  Rank: {
    find: () => ({
      session: () => ({
        lean: async () => [{ name: 'Starter', order: 1, bonusPercentage: 0 }],
      }),
    }),
  },
}));

vi.mock('@/models/Order', () => ({
  Order: {
    findById: () => ({
      session: async () => mockState.order,
    }),
    findOneAndUpdate: async (filter: { commissionProcessed: boolean }) => {
      if (mockState.order.commissionProcessed !== filter.commissionProcessed) {
        return null;
      }
      mockState.order.commissionProcessed = true;
      return mockState.order;
    },
  },
}));

vi.mock('@/models/User', () => ({
  User: {
    findById: () => ({
      session: () => ({
        lean: async () => mockState.buyer,
        then: (resolve: (val: unknown) => void) => resolve(mockState.buyer),
      }),
    }),
    find: () => ({
      session: async () => [mockState.l1Sponsor, mockState.l2Sponsor].filter(Boolean),
    }),
    updateMany: async () => {},
  },
}));

vi.mock('@/models/mlm/Commission', () => ({
  Commission: {
    create: async (docs: Array<Record<string, unknown>>) => {
      mockState.commissions.push(...docs.map((d) => ({ ...d, save: async () => {} })));
      return docs;
    },
    find: () => ({
      session: async () => mockState.commissions.filter((c) => c.status === 'credited'),
    }),
  },
}));

import {
  getMonthKey,
  processOrderCommissions,
  reverseOrderCommissions,
} from '@/lib/services/mlm/commission.engine';

describe('MLM Tree & Commission Engine', () => {
  const rootId = { toString: () => '650000000000000000000008' };
  const l1Id = { toString: () => '650000000000000000000009' };
  const buyerId = { toString: () => '650000000000000000000010' };

  beforeEach(() => {
    const monthKey = getMonthKey();
    mockState.order.commissionProcessed = false;
    mockState.order.commissionReversed = false;
    mockState.order.userId = buyerId;
    mockState.commissions = [];
    mockState.walletCredits = [];
    mockState.walletDebits = [];

    mockState.buyer = {
      _id: buyerId,
      path: `${rootId.toString()}/${l1Id.toString()}`,
      personalVolume: 0,
      monthlyPersonalBv: 0,
      lastActiveMonth: monthKey,
      isActiveThisMonth: false,
      save: async () => {},
    };

    mockState.l1Sponsor = {
      _id: l1Id,
      status: 'active',
      mlmBlocked: false,
      rank: 'Starter',
      teamVolume: 0,
      monthlyPersonalBv: 200,
      lastActiveMonth: monthKey,
      isActiveThisMonth: true,
      save: async () => {},
    };

    mockState.l2Sponsor = {
      _id: rootId,
      status: 'active',
      mlmBlocked: false,
      rank: 'Starter',
      teamVolume: 0,
      monthlyPersonalBv: 0,
      lastActiveMonth: monthKey,
      isActiveThisMonth: false, // Inactive this month -> commission blocked
      save: async () => {},
    };
  });

  it('extracts ordered upline IDs from materialized path (closest sponsor first)', () => {
    const uplines = getUplineIds({ path: 'rootId/lvl1Id/lvl2Id/lvl3Id' });
    expect(uplines).toEqual(['lvl3Id', 'lvl2Id', 'lvl1Id', 'rootId']);
  });

  it('computes multi-level unilevel payouts accurately with 2-decimal rounding', () => {
    const eligibleBv = 499;
    const rates = [10, 5, 3, 2, 1];
    const payouts = rates.map((pct) => roundMoney((eligibleBv * pct) / 100));
    expect(payouts).toEqual([49.9, 24.95, 14.97, 9.98, 4.99]);
  });

  it('credits active L1 sponsor, blocks inactive L2 sponsor, and enforces idempotency', async () => {
    const first = await processOrderCommissions(mockState.order._id.toString());
    expect(first).toEqual({ processed: true, commissionsCreated: 1 });
    expect(mockState.walletCredits).toEqual([{ userId: l1Id.toString(), amount: 100 }]);
    expect(mockState.commissions.some((c) => c.status === 'blocked')).toBe(true);

    // Second invocation on same order is idempotent (no duplicate payout)
    const second = await processOrderCommissions(mockState.order._id.toString());
    expect(second).toEqual({ processed: false, commissionsCreated: 0 });
    expect(mockState.walletCredits).toHaveLength(1);
  });

  it('reverses credited commissions on cancellation or refund', async () => {
    await processOrderCommissions(mockState.order._id.toString());
    const reversal = await reverseOrderCommissions(
      mockState.order._id.toString(),
      'Order cancelled'
    );
    expect(reversal).toEqual({ reversedCount: 1 });
    expect(mockState.walletDebits).toEqual([{ userId: l1Id.toString(), amount: 100 }]);
  });
});
