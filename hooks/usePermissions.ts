'use client';

import { hasPermission, type Permission } from '@/lib/rbac';

export function usePermissions(permissions: string[] | undefined) {
  return {
    can: (permission: Permission) => hasPermission(permissions, permission),
  };
}
