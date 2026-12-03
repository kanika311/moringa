import './load-env';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../lib/db';
import { getMonthKey, processOrderCommissions } from '../lib/services/mlm/commission.engine';
import { generateOrderNumber } from '../lib/utils';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { User, type IUser } from '../models/User';
import { Kyc } from '../models/mlm/Kyc';

async function seedMlmDemo() {
  await connectDB();
  console.log('Seeding MLM demo network...');

  const passwordHash = await bcrypt.hash('Partner@123', 12);
  const monthKey = getMonthKey();

  const upsertPartner = async (data: {
    name: string;
    email: string;
    referralCode: string;
    sponsor?: IUser;
  }): Promise<IUser> => {
    const existing = await User.findOne({ email: data.email });
    if (existing) return existing;
    const path = data.sponsor
      ? data.sponsor.path
        ? `${data.sponsor.path}/${data.sponsor._id.toString()}`
        : data.sponsor._id.toString()
      : '';
    const level = data.sponsor ? data.sponsor.level + 1 : 0;

    return User.create({
      name: data.name,
      email: data.email,
      phone: '9876543210',
      passwordHash,
      emailVerified: true,
      referralCode: data.referralCode,
      sponsorId: data.sponsor ? data.sponsor._id : null,
      path,
      level,
      monthlyPersonalBv: 200,
      lastActiveMonth: monthKey,
      isActiveThisMonth: true,
    });
  };

  const root = await upsertPartner({
    name: 'Aarav Moringa Leader',
    email: 'leader@moringapure.com',
    referralCode: 'MRGLEAD1',
  });

  const l1a = await upsertPartner({
    name: 'Priya Wellness (L1)',
    email: 'priya@moringapure.com',
    referralCode: 'MRGPRIY1',
    sponsor: root,
  });

  const l1b = await upsertPartner({
    name: 'Karthik Organic (L1)',
    email: 'karthik@moringapure.com',
    referralCode: 'MRGKART1',
    sponsor: root,
  });

  const l2a = await upsertPartner({
    name: 'Meera Nutrition (L2)',
    email: 'meera@moringapure.com',
    referralCode: 'MRGMEER2',
    sponsor: l1a,
  });

  const l3a = await upsertPartner({
    name: 'Suresh Herbal (L3)',
    email: 'suresh@moringapure.com',
    referralCode: 'MRGSURE3',
    sponsor: l2a,
  });

  await Kyc.findOneAndUpdate(
    { userId: root._id },
    {
      $setOnInsert: {
        userId: root._id,
        panNumber: 'ABCDE1234F',
        aadhaarLast4: '4321',
        bankAccountNumber: '123456789012',
        ifscCode: 'SBIN0001234',
        accountHolderName: root.name,
        panImageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        aadhaarImageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        bankProofUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        status: 'approved',
      },
    },
    { upsert: true }
  );

  // Create sample paid orders from downlines and run commission engine
  const product = await Product.findOne({ status: 'published' });
  if (product && product.variants[0]) {
    const v = product.variants[0];
    for (const buyer of [l1a, l1b, l2a, l3a]) {
      const existingOrder = await Order.findOne({ userId: buyer._id });
      if (!existingOrder) {
        const order = await Order.create({
          orderNumber: generateOrderNumber(),
          userId: buyer._id,
          items: [
            {
              productId: product._id,
              variantId: v._id,
              name: product.name,
              variantName: v.name,
              sku: v.sku,
              image: product.images[0]?.url || '/images/placeholder-product.svg',
              quantity: 2,
              unitPrice: v.price,
              mrp: v.mrp,
              bv: v.bv,
              pv: v.pv,
              gstRate: product.gstRate,
              mlmEligible: true,
              lineTotal: v.price * 2,
            },
          ],
          shippingAddress: {
            fullName: buyer.name,
            phone: '9876543210',
            line1: '42 Leaf Avenue',
            city: 'Coimbatore',
            state: 'Tamil Nadu',
            postalCode: '641001',
            country: 'India',
          },
          subtotal: v.price * 2,
          discount: 0,
          shippingFee: 0,
          gstAmount: Math.round((v.price * 2 * 5) / 105),
          walletUsed: 0,
          totalAmount: v.price * 2,
          payableAmount: v.price * 2,
          totalBv: v.bv * 2,
          totalPv: v.pv * 2,
          paymentMethod: 'razorpay',
          paymentStatus: 'paid',
          orderStatus: 'delivered',
          stockDeducted: true,
          commissionProcessed: false,
        });
        await processOrderCommissions(order._id.toString());
      }
    }
  }

  console.log('Demo MLM network seeded!');
  console.log('Root Partner Login: leader@moringapure.com / Partner@123 (Code: MRGLEAD1)');
  await mongoose.disconnect();
}

seedMlmDemo().catch((err) => {
  console.error(err);
  process.exit(1);
});
