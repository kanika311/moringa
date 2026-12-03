import { NextRequest, NextResponse } from 'next/server';
import { apiError } from '@/lib/api';
import { getCurrentAdmin, getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { generateInvoicePdf } from '@/lib/invoice';
import { Order } from '@/models/Order';
import { Setting } from '@/models/Setting';

export async function GET(
  _req: NextRequest,
  context: { params: { orderId: string } }
) {
  try {
    const admin = await getCurrentAdmin();
    const user = admin ? null : await getCurrentUser();

    if (!admin && !user) {
      return apiError('Authentication required', 401);
    }

    await connectDB();
    const order = await Order.findById(context.params.orderId);
    if (!order) {
      return apiError('Order not found', 404);
    }

    if (!admin && order.userId.toString() !== user!.id) {
      return apiError('Unauthorized access to invoice', 403);
    }

    const settings = await Setting.findOne({ key: 'global' }).lean();
    const pdfBuffer = await generateInvoicePdf(order, {
      siteName: settings?.siteName || 'Moringa Pure',
      address: settings?.address || 'Coimbatore, Tamil Nadu, India',
      contactEmail: settings?.contactEmail || 'support@moringapure.com',
      contactPhone: settings?.contactPhone || '+91 98765 43210',
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${order.orderNumber}.pdf"`,
      },
    });
  } catch (err) {
    console.error('[Invoice PDF Error]', err);
    return apiError('Failed to generate invoice', 500);
  }
}
