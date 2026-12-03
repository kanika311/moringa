import type { ClientSession } from 'mongoose';
import { createNotification } from '@/lib/audit';
import { roundMoney } from '@/lib/utils';
import { Order } from '@/models/Order';
import { User } from '@/models/User';
import { Commission } from '@/models/mlm/Commission';
import { MlmPlan } from '@/models/mlm/MlmPlan';
import { Rank } from '@/models/mlm/Rank';
import { recalculateUserRank } from './rank.service';
import { getUplineIds } from './tree.service';
import { creditWallet, debitWallet } from './wallet.service';

export function getMonthKey(date = new Date()): string {
  return date.toISOString().slice(0, 7);
}

export async function processOrderCommissions(
  orderId: string,
  session?: ClientSession
): Promise<{ processed: boolean; commissionsCreated: number }> {
  const order = await Order.findById(orderId).session(session ?? null);
  if (!order) {
    throw new Error('Order not found for commission processing');
  }

  if (order.commissionProcessed) {
    return { processed: false, commissionsCreated: 0 };
  }

  const plan = await MlmPlan.findOne({ isActive: true }).session(session ?? null).lean();
  if (!plan) {
    order.commissionProcessed = true;
    await order.save({ session });
    return { processed: false, commissionsCreated: 0 };
  }

  // Calculate total eligible BV from order items
  const eligibleBv = roundMoney(
    order.items
      .filter((i) => i.mlmEligible)
      .reduce((sum, i) => sum + i.bv * i.quantity, 0)
  );

  // Atomically claim commission processing for idempotency
  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, commissionProcessed: false },
    { $set: { commissionProcessed: true } },
    { new: true, session }
  );
  if (!claimed) {
    return { processed: false, commissionsCreated: 0 };
  }

  if (eligibleBv <= 0) {
    return { processed: true, commissionsCreated: 0 };
  }

  const buyer = await User.findById(order.userId).session(session ?? null);
  if (!buyer) {
    return { processed: true, commissionsCreated: 0 };
  }

  const monthKey = getMonthKey();
  const nextMonthlyBv =
    buyer.lastActiveMonth === monthKey
      ? roundMoney(buyer.monthlyPersonalBv + eligibleBv)
      : eligibleBv;

  buyer.personalVolume = roundMoney(buyer.personalVolume + eligibleBv);
  buyer.monthlyPersonalBv = nextMonthlyBv;
  buyer.lastActiveMonth = monthKey;
  buyer.isActiveThisMonth = nextMonthlyBv >= plan.monthlyMinPersonalBv;
  await buyer.save({ session });

  const uplineIds = getUplineIds(buyer).slice(0, plan.maxDepth);
  if (uplineIds.length === 0) {
    await recalculateUserRank(buyer._id.toString(), session);
    return { processed: true, commissionsCreated: 0 };
  }

  const ranks = await Rank.find().session(session ?? null).lean();
  const rankOrderMap = new Map(ranks.map((r) => [r.name, r.order]));
  const rankBonusMap = new Map(ranks.map((r) => [r.name, r.bonusPercentage]));

  const uplines = await User.find({ _id: { $in: uplineIds } }).session(session ?? null);
  const uplineMap = new Map(uplines.map((u) => [u._id.toString(), u]));

  let commissionsCreated = 0;

  for (let idx = 0; idx < uplineIds.length; idx++) {
    const level = idx + 1;
    const upline = uplineMap.get(uplineIds[idx]);
    if (!upline) continue;

    // Increment team volume for every upline within plan depth
    upline.teamVolume = roundMoney(upline.teamVolume + eligibleBv);
    await upline.save({ session });

    const levelRule = plan.levels.find((l) => l.level === level);
    const basePercent =
      level === 1
        ? levelRule?.percentage ?? plan.directCommissionPercent
        : levelRule?.percentage ?? 0;

    if (basePercent <= 0) continue;

    // Check eligibility: active user, not mlmBlocked, active this month (if monthly minimum > 0), and rank met
    const meetsMonthly =
      plan.monthlyMinPersonalBv <= 0 ||
      (upline.isActiveThisMonth &&
        (upline.lastActiveMonth === monthKey || upline.monthlyPersonalBv >= plan.monthlyMinPersonalBv));

    const requiredRankOrder = levelRule?.minRankRequired
      ? rankOrderMap.get(levelRule.minRankRequired) ?? 0
      : 0;
    const uplineRankOrder = rankOrderMap.get(upline.rank) ?? 1;
    const meetsRank = uplineRankOrder >= requiredRankOrder;

    const commissionType = level === 1 ? 'direct' : 'level';
    const rawAmount = roundMoney((eligibleBv * basePercent) / 100);

    if (upline.status !== 'active' || upline.mlmBlocked || !meetsMonthly || !meetsRank) {
      await Commission.create(
        [
          {
            orderId: order._id,
            orderNumber: order.orderNumber,
            buyerId: buyer._id,
            userId: upline._id,
            level,
            type: commissionType,
            baseBv: eligibleBv,
            percentage: basePercent,
            amount: rawAmount,
            status: 'blocked',
            note: upline.mlmBlocked
              ? 'User blocked from MLM commissions'
              : !meetsMonthly
                ? 'Monthly minimum personal BV not met'
                : !meetsRank
                  ? `Requires rank ${levelRule?.minRankRequired}`
                  : 'Account inactive',
          },
        ],
        { session }
      );
      continue;
    }

    if (rawAmount > 0) {
      await Commission.create(
        [
          {
            orderId: order._id,
            orderNumber: order.orderNumber,
            buyerId: buyer._id,
            userId: upline._id,
            level,
            type: commissionType,
            baseBv: eligibleBv,
            percentage: basePercent,
            amount: rawAmount,
            status: 'credited',
            note: `L${level} commission from order ${order.orderNumber}`,
          },
        ],
        { session }
      );

      await creditWallet({
        userId: upline._id.toString(),
        amount: rawAmount,
        category: 'commission',
        referenceType: 'Order',
        referenceId: order._id.toString(),
        level,
        description: `Level ${level} commission (${basePercent}%) on Order #${order.orderNumber}`,
        session,
      });
      commissionsCreated += 1;

      // Rank override bonus if upline holds a rank with bonusPercentage > 0
      const rankBonusPct = rankBonusMap.get(upline.rank) ?? 0;
      if (rankBonusPct > 0) {
        const rankBonusAmt = roundMoney((eligibleBv * rankBonusPct) / 100);
        if (rankBonusAmt > 0) {
          await Commission.create(
            [
              {
                orderId: order._id,
                orderNumber: order.orderNumber,
                buyerId: buyer._id,
                userId: upline._id,
                level,
                type: 'rank_bonus',
                baseBv: eligibleBv,
                percentage: rankBonusPct,
                amount: rankBonusAmt,
                status: 'credited',
                note: `${upline.rank} rank bonus (${rankBonusPct}%) on Order #${order.orderNumber}`,
              },
            ],
            { session }
          );

          await creditWallet({
            userId: upline._id.toString(),
            amount: rankBonusAmt,
            category: 'rank_bonus',
            referenceType: 'Order',
            referenceId: order._id.toString(),
            level,
            description: `${upline.rank} rank bonus on Order #${order.orderNumber}`,
            session,
          });
        }
      }

      await createNotification({
        recipientType: 'user',
        recipientId: upline._id.toString(),
        type: 'commission',
        title: 'Commission Credited',
        message: `You earned ₹${rawAmount.toFixed(2)} (Level ${level}) from Order #${order.orderNumber}.`,
        link: '/account/mlm/commissions',
      });
    }

    await recalculateUserRank(upline._id.toString(), session);
  }

  await recalculateUserRank(buyer._id.toString(), session);
  return { processed: true, commissionsCreated };
}

export async function reverseOrderCommissions(
  orderId: string,
  reason = 'Order cancelled or returned',
  session?: ClientSession
): Promise<{ reversedCount: number }> {
  const order = await Order.findById(orderId).session(session ?? null);
  if (!order || !order.commissionProcessed || order.commissionReversed) {
    return { reversedCount: 0 };
  }

  const eligibleBv = roundMoney(
    order.items
      .filter((i) => i.mlmEligible)
      .reduce((sum, i) => sum + i.bv * i.quantity, 0)
  );

  // Revert personal volume on buyer
  if (eligibleBv > 0) {
    const buyer = await User.findById(order.userId).session(session ?? null);
    if (buyer) {
      buyer.personalVolume = Math.max(0, roundMoney(buyer.personalVolume - eligibleBv));
      buyer.monthlyPersonalBv = Math.max(0, roundMoney(buyer.monthlyPersonalBv - eligibleBv));
      await buyer.save({ session });
    }
  }

  const creditedCommissions = await Commission.find({
    orderId: order._id,
    status: 'credited',
  }).session(session ?? null);

  let reversedCount = 0;

  for (const comm of creditedCommissions) {
    comm.status = 'reversed';
    comm.note = `${comm.note || ''} | Reversed: ${reason}`.trim();
    await comm.save({ session });

    await debitWallet({
      userId: comm.userId.toString(),
      amount: comm.amount,
      category: 'commission_reversal',
      referenceType: 'Order',
      referenceId: order._id.toString(),
      description: `Commission reversal for Order #${order.orderNumber}: ${reason}`,
      allowPartialClamp: true,
      session,
    });
    reversedCount += 1;
  }

  // Revert team volume for uplines
  if (eligibleBv > 0) {
    const buyer = await User.findById(order.userId).session(session ?? null).lean();
    if (buyer) {
      const uplineIds = getUplineIds(buyer);
      if (uplineIds.length > 0) {
        await User.updateMany(
          { _id: { $in: uplineIds } },
          { $inc: { teamVolume: -eligibleBv } },
          { session }
        );
      }
    }
  }

  order.commissionReversed = true;
  await order.save({ session });

  return { reversedCount };
}
