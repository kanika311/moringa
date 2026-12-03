import { NextResponse } from 'next/server';
import { apiHandler, apiSuccess } from '@/lib/api';
import { PERMISSIONS } from '@/lib/rbac';
import { Order } from '@/models/Order';
import { Commission } from '@/models/mlm/Commission';
import { Withdrawal } from '@/models/mlm/Withdrawal';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.REPORTS_VIEW },
  async ({ req }) => {
    const sp = req.nextUrl.searchParams;
    const type = sp.get('type') || 'sales';
    const format = sp.get('format') || 'json';
    const from = sp.get('from') ? new Date(sp.get('from')!) : new Date(Date.now() - 30 * 86400_000);
    const to = sp.get('to') ? new Date(sp.get('to')!) : new Date();

    let rows: Array<Record<string, unknown>> = [];

    if (type === 'sales' || type === 'tax') {
      const orders = await Order.find({
        createdAt: { $gte: from, $lte: to },
        orderStatus: { $nin: ['cancelled', 'returned'] },
      })
        .sort({ createdAt: -1 })
        .lean();

      rows = orders.map((o) => ({
        orderNumber: o.orderNumber,
        date: new Date(o.createdAt).toISOString().slice(0, 10),
        customer: o.shippingAddress.fullName,
        subtotal: o.subtotal,
        discount: o.discount,
        gstAmount: o.gstAmount,
        shippingFee: o.shippingFee,
        totalAmount: o.totalAmount,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        orderStatus: o.orderStatus,
      }));
    } else if (type === 'products') {
      rows = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: from, $lte: to },
            orderStatus: { $nin: ['cancelled', 'returned'] },
          },
        },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.sku',
            productName: { $first: '$items.name' },
            variantName: { $first: '$items.variantName' },
            unitsSold: { $sum: '$items.quantity' },
            revenue: { $sum: '$items.lineTotal' },
            totalBv: { $sum: { $multiply: ['$items.bv', '$items.quantity'] } },
          },
        },
        { $sort: { revenue: -1 } },
      ]);
    } else if (type === 'commissions') {
      const comms = await Commission.find({
        createdAt: { $gte: from, $lte: to },
      })
        .populate('userId', 'name email referralCode')
        .sort({ createdAt: -1 })
        .lean();

      rows = comms.map((c) => {
        const u = c.userId as unknown as { name?: string; email?: string; referralCode?: string };
        return {
          date: new Date(c.createdAt).toISOString().slice(0, 10),
          orderNumber: c.orderNumber,
          earnerName: u?.name || '',
          earnerCode: u?.referralCode || '',
          level: c.level,
          type: c.type,
          baseBv: c.baseBv,
          percentage: c.percentage,
          amount: c.amount,
          status: c.status,
        };
      });
    } else if (type === 'payouts') {
      const withdrawals = await Withdrawal.find({
        createdAt: { $gte: from, $lte: to },
      })
        .populate('userId', 'name email referralCode')
        .sort({ createdAt: -1 })
        .lean();

      rows = withdrawals.map((w) => {
        const u = w.userId as unknown as { name?: string; email?: string; referralCode?: string };
        return {
          date: new Date(w.createdAt).toISOString().slice(0, 10),
          user: u?.name || '',
          referralCode: u?.referralCode || '',
          method: w.method,
          grossAmount: w.amount,
          tdsAmount: w.tdsAmount,
          netPayable: w.netPayable,
          status: w.status,
          transactionRef: w.transactionRef || '',
          upiOrAccount: w.payoutDetails.upiId || w.payoutDetails.accountNumber || '',
          ifsc: w.payoutDetails.ifscCode || '',
        };
      });
    }

    if (format === 'csv') {
      const headers = rows.length > 0 ? Object.keys(rows[0]) : ['no_data'];
      const csvLines = [
        headers.join(','),
        ...rows.map((r) =>
          headers
            .map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`)
            .join(',')
        ),
      ];
      return new NextResponse(csvLines.join('\n'), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${type}-report.csv"`,
        },
      });
    }

    return apiSuccess({ type, rows });
  }
);
