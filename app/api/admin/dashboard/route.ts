import { apiHandler, apiSuccess } from '@/lib/api';
import { PERMISSIONS } from '@/lib/rbac';
import { Order } from '@/models/Order';
import { Product } from '@/models/Product';
import { User } from '@/models/User';
import { Commission } from '@/models/mlm/Commission';
import { Withdrawal } from '@/models/mlm/Withdrawal';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.DASHBOARD_VIEW },
  async () => {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalOrders,
      totalCustomers,
      newUsers30d,
      revenueAgg,
      dailyRevenue,
      topProducts,
      lowStockProducts,
      commissionAgg,
      pendingWithdrawals,
      recentOrders,
    ] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Order.aggregate<{ totalSales: number; avgOrder: number }>([
        { $match: { orderStatus: { $nin: ['cancelled', 'returned'] } } },
        {
          $group: {
            _id: null,
            totalSales: { $sum: '$totalAmount' },
            avgOrder: { $avg: '$totalAmount' },
          },
        },
      ]),
      Order.aggregate<{ _id: string; revenue: number; orders: number }>([
        {
          $match: {
            createdAt: { $gte: thirtyDaysAgo },
            orderStatus: { $nin: ['cancelled', 'returned'] },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate<{ _id: string; name: string; sold: number; revenue: number }>([
        { $match: { orderStatus: { $nin: ['cancelled', 'returned'] } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            name: { $first: '$items.name' },
            sold: { $sum: '$items.quantity' },
            revenue: { $sum: '$items.lineTotal' },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 5 },
      ]),
      Product.find({
        $expr: {
          $gt: [
            {
              $size: {
                $filter: {
                  input: '$variants',
                  as: 'v',
                  cond: { $lte: ['$$v.stock', '$$v.lowStockThreshold'] },
                },
              },
            },
            0,
          ],
        },
      })
        .select('name slug variants')
        .limit(10)
        .lean(),
      Commission.aggregate<{ totalCredited: number; count: number }>([
        { $match: { status: 'credited' } },
        {
          $group: {
            _id: null,
            totalCredited: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
      Withdrawal.aggregate<{ totalAmount: number; count: number }>([
        { $match: { status: 'pending' } },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
      Order.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    return apiSuccess({
      kpis: {
        totalSales: revenueAgg[0]?.totalSales ?? 0,
        avgOrderValue: revenueAgg[0]?.avgOrder ?? 0,
        totalOrders,
        totalCustomers,
        newUsers30d,
        totalCommissionsPaid: commissionAgg[0]?.totalCredited ?? 0,
        pendingWithdrawalsCount: pendingWithdrawals[0]?.count ?? 0,
        pendingWithdrawalsAmount: pendingWithdrawals[0]?.totalAmount ?? 0,
      },
      dailyRevenue,
      topProducts,
      lowStockProducts,
      recentOrders,
    });
  }
);
