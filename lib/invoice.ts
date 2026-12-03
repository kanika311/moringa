import PDFDocument from 'pdfkit';
import type { IOrder } from '@/models/Order';

export async function generateInvoicePdf(
  order: IOrder,
  storeInfo: { siteName: string; address: string; contactEmail: string; contactPhone: string }
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', (err: Error) => reject(err));

    // Header
    doc
      .fillColor('#2E7D32')
      .fontSize(22)
      .text(storeInfo.siteName, { continued: false });
    doc
      .fillColor('#444444')
      .fontSize(9)
      .text(storeInfo.address)
      .text(`${storeInfo.contactEmail} | ${storeInfo.contactPhone}`);

    doc.moveUp(3);
    doc
      .fillColor('#111111')
      .fontSize(16)
      .text('TAX INVOICE', { align: 'right' })
      .fontSize(10)
      .text(`Invoice #: INV-${order.orderNumber}`, { align: 'right' })
      .text(`Order #: ${order.orderNumber}`, { align: 'right' })
      .text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, { align: 'right' });

    doc.moveDown(2);
    doc.strokeColor('#C5E1A5').lineWidth(1).moveTo(48, doc.y).lineTo(547, doc.y).stroke();
    doc.moveDown(1);

    // Billing / Shipping Address
    doc.fillColor('#2E7D32').fontSize(11).text('Ship To:');
    doc
      .fillColor('#222222')
      .fontSize(10)
      .text(order.shippingAddress.fullName)
      .text(order.shippingAddress.line1)
      .text(
        [
          order.shippingAddress.line2,
          order.shippingAddress.city,
          order.shippingAddress.state,
          order.shippingAddress.postalCode,
        ]
          .filter(Boolean)
          .join(', ')
      )
      .text(`Phone: ${order.shippingAddress.phone}`);

    doc.moveDown(1.5);

    // Table Header
    const startY = doc.y;
    doc.rect(48, startY, 499, 22).fill('#F1F8E9');
    doc.fillColor('#1B5E20').fontSize(9);
    doc.text('Product', 56, startY + 6, { width: 210 });
    doc.text('SKU', 270, startY + 6, { width: 75 });
    doc.text('Qty', 350, startY + 6, { width: 35, align: 'right' });
    doc.text('Rate (INR)', 395, startY + 6, { width: 65, align: 'right' });
    doc.text('Total (INR)', 468, startY + 6, { width: 70, align: 'right' });

    let y = startY + 28;
    doc.fillColor('#222222').fontSize(9);
    for (const item of order.items) {
      doc.text(`${item.name} (${item.variantName})`, 56, y, { width: 210 });
      doc.text(item.sku, 270, y, { width: 75 });
      doc.text(String(item.quantity), 350, y, { width: 35, align: 'right' });
      doc.text(item.unitPrice.toFixed(2), 395, y, { width: 65, align: 'right' });
      doc.text(item.lineTotal.toFixed(2), 468, y, { width: 70, align: 'right' });
      y += 22;
    }

    doc.strokeColor('#E0E0E0').moveTo(48, y + 6).lineTo(547, y + 6).stroke();
    y += 18;

    const addSummaryRow = (label: string, val: string, bold = false) => {
      doc
        .fontSize(bold ? 11 : 9)
        .fillColor(bold ? '#1B5E20' : '#333333')
        .text(label, 340, y, { width: 120, align: 'right' })
        .text(val, 468, y, { width: 70, align: 'right' });
      y += 18;
    };

    addSummaryRow('Subtotal:', `INR ${order.subtotal.toFixed(2)}`);
    if (order.discount > 0) {
      addSummaryRow('Discount:', `-INR ${order.discount.toFixed(2)}`);
    }
    addSummaryRow('GST (Included/Tax):', `INR ${order.gstAmount.toFixed(2)}`);
    addSummaryRow('Shipping:', `INR ${order.shippingFee.toFixed(2)}`);
    if (order.walletUsed > 0) {
      addSummaryRow('Wallet Used:', `-INR ${order.walletUsed.toFixed(2)}`);
    }
    addSummaryRow('Grand Total:', `INR ${order.totalAmount.toFixed(2)}`, true);

    doc.moveDown(2);
    doc
      .fillColor('#666666')
      .fontSize(8)
      .text(
        `Payment Method: ${order.paymentMethod.toUpperCase()} | Payment Status: ${order.paymentStatus.toUpperCase()}`,
        48
      )
      .text('This is a computer-generated invoice and does not require a physical signature.', 48);

    doc.end();
  });
}
