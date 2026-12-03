import { z } from 'zod';

export const mlmPlanSchema = z.object({
  name: z.string().trim().min(2).max(100),
  planType: z.enum(['unilevel']).default('unilevel'),
  maxDepth: z.number().int().min(1).max(15).default(5),
  directCommissionPercent: z.number().min(0).max(50),
  levels: z
    .array(
      z.object({
        level: z.number().int().min(1).max(15),
        percentage: z.number().min(0).max(50),
        minRankRequired: z.string().optional(),
      })
    )
    .min(1),
  triggerOn: z.enum(['payment', 'delivery']).default('payment'),
  monthlyMinPersonalBv: z.number().min(0).default(100),
  minWithdrawalAmount: z.number().min(100).default(500),
  tdsPercent: z.number().min(0).max(30).default(5),
  requireKycForWithdrawal: z.boolean().default(true),
  isActive: z.boolean().default(true),
});

export const rankSchema = z.object({
  name: z.string().trim().min(2).max(60),
  order: z.number().int().min(1),
  minPersonalVolume: z.number().min(0),
  minTeamVolume: z.number().min(0),
  minActiveDirects: z.number().int().min(0),
  bonusPercentage: z.number().min(0).max(25).default(0),
  flatBonus: z.number().min(0).default(0),
  badgeColor: z.string().default('#2E7D32'),
});

export const withdrawalRequestSchema = z.object({
  amount: z.number().min(100),
  method: z.enum(['bank', 'upi']),
  upiId: z.string().trim().optional(),
  bankName: z.string().trim().optional(),
  accountNumber: z.string().trim().optional(),
  ifscCode: z.string().trim().toUpperCase().optional(),
  accountHolderName: z.string().trim().optional(),
});

export const kycSubmitSchema = z.object({
  panNumber: z.string().trim().toUpperCase().min(10).max(10),
  aadhaarLast4: z.string().trim().length(4),
  bankAccountNumber: z.string().trim().min(6).max(24),
  ifscCode: z.string().trim().toUpperCase().min(6).max(15),
  accountHolderName: z.string().trim().min(2).max(100),
  panImageUrl: z.string().trim().min(1),
  aadhaarImageUrl: z.string().trim().min(1),
  bankProofUrl: z.string().trim().min(1),
});

export const walletAdjustSchema = z.object({
  userId: z.string().min(1),
  type: z.enum(['credit', 'debit']),
  amount: z.number().positive(),
  reason: z.string().trim().min(5).max(300),
});
