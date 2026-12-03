export const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard:view',
  PRODUCTS_READ: 'products:read',
  PRODUCTS_WRITE: 'products:write',
  CATEGORIES_MANAGE: 'categories:manage',
  ORDERS_READ: 'orders:read',
  ORDERS_WRITE: 'orders:write',
  CUSTOMERS_READ: 'customers:read',
  CUSTOMERS_WRITE: 'customers:write',
  COUPONS_MANAGE: 'coupons:manage',
  REVIEWS_MODERATE: 'reviews:moderate',
  CMS_MANAGE: 'cms:manage',
  MLM_READ: 'mlm:read',
  MLM_MANAGE: 'mlm:manage',
  WITHDRAWALS_APPROVE: 'withdrawals:approve',
  KYC_APPROVE: 'kyc:approve',
  WALLET_ADJUST: 'wallet:adjust',
  REPORTS_VIEW: 'reports:view',
  SETTINGS_MANAGE: 'settings:manage',
  AUDIT_VIEW: 'audit:view',
  STAFF_MANAGE: 'staff:manage',
  NOTIFICATIONS_VIEW: 'notifications:view',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS: Permission[] = Object.values(PERMISSIONS);

export const DEFAULT_ROLES: Record<string, { description: string; permissions: Permission[] }> = {
  'Super Admin': {
    description: 'Full unrestricted access across store, MLM, staff, and settings.',
    permissions: ALL_PERMISSIONS,
  },
  Manager: {
    description: 'Manage products, categories, orders, customers, coupons, MLM, and reports.',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.PRODUCTS_READ,
      PERMISSIONS.PRODUCTS_WRITE,
      PERMISSIONS.CATEGORIES_MANAGE,
      PERMISSIONS.ORDERS_READ,
      PERMISSIONS.ORDERS_WRITE,
      PERMISSIONS.CUSTOMERS_READ,
      PERMISSIONS.CUSTOMERS_WRITE,
      PERMISSIONS.COUPONS_MANAGE,
      PERMISSIONS.REVIEWS_MODERATE,
      PERMISSIONS.MLM_READ,
      PERMISSIONS.MLM_MANAGE,
      PERMISSIONS.WITHDRAWALS_APPROVE,
      PERMISSIONS.KYC_APPROVE,
      PERMISSIONS.REPORTS_VIEW,
      PERMISSIONS.NOTIFICATIONS_VIEW,
    ],
  },
  Support: {
    description: 'Handle customer inquiries, order updates, KYC checks, and review moderation.',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.PRODUCTS_READ,
      PERMISSIONS.ORDERS_READ,
      PERMISSIONS.ORDERS_WRITE,
      PERMISSIONS.CUSTOMERS_READ,
      PERMISSIONS.REVIEWS_MODERATE,
      PERMISSIONS.MLM_READ,
      PERMISSIONS.KYC_APPROVE,
      PERMISSIONS.NOTIFICATIONS_VIEW,
    ],
  },
  'Content Editor': {
    description: 'Manage CMS pages, banners, blog, FAQ, testimonials, and product content.',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.PRODUCTS_READ,
      PERMISSIONS.PRODUCTS_WRITE,
      PERMISSIONS.CATEGORIES_MANAGE,
      PERMISSIONS.CMS_MANAGE,
      PERMISSIONS.REVIEWS_MODERATE,
    ],
  },
};

export function hasPermission(userPermissions: string[] | undefined, required: Permission): boolean {
  if (!userPermissions || userPermissions.length === 0) return false;
  if (userPermissions.includes('*')) return true;
  return userPermissions.includes(required);
}

export function hasAnyPermission(
  userPermissions: string[] | undefined,
  required: Permission[]
): boolean {
  if (required.length === 0) return true;
  return required.some((p) => hasPermission(userPermissions, p));
}
