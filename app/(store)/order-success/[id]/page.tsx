import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { connectDB } from '@/lib/db';
import { formatCurrency } from '@/lib/utils';
import { Order } from '@/models/Order';

export const dynamic = 'force-dynamic';

export default async function OrderSuccessPage({
  params,
}: {
  params: { id: string };
}) {
  await connectDB();
  const order = await Order.findById(params.id).lean();

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Order Not Found</h1>
        <Link href="/shop" className="mt-4 inline-block">
          <Button>Continue Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-moringa-200 bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-moringa-100 text-moringa-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-moringa-900">
          Thank You for Your Order!
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Order <span className="font-semibold text-foreground">#{order.orderNumber}</span> is{' '}
          <span className="uppercase font-semibold text-moringa-700">{order.orderStatus}</span>.
        </p>

        <div className="mt-6 rounded-2xl bg-cream-50 p-4 text-left text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Payment Method</span>
            <span className="font-medium uppercase">{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Payment Status</span>
            <span className="font-medium uppercase">{order.paymentStatus}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Order Total</span>
            <span className="font-bold text-moringa-800">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Earned BV / PV</span>
            <span className="font-medium text-moringa-700">
              {order.totalBv} BV / {order.totalPv} PV
            </span>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a href={`/api/invoice/${order._id.toString()}`}>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Download PDF Invoice
            </Button>
          </a>
          <Link href="/account/orders">
            <Button>View My Orders</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
