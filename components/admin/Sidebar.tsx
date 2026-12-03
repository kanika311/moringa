'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderTree,
  LayoutDashboard,
  Network,
  Package,
  Percent,
  Settings,
  Shield,
  ShoppingCart,
  Star,
  Users,
  ClipboardList,
} from 'lucide-react';
import { PERMISSIONS, hasPermission } from '@/lib/rbac';

const navGroups = [
  {
    title: 'Storefront',
    items: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, perm: PERMISSIONS.DASHBOARD_VIEW },
      { href: '/admin/products', label: 'Products', icon: Package, perm: PERMISSIONS.PRODUCTS_READ },
      { href: '/admin/categories', label: 'Categories', icon: FolderTree, perm: PERMISSIONS.CATEGORIES_MANAGE },
      { href: '/admin/orders', label: 'Orders', icon: ShoppingCart, perm: PERMISSIONS.ORDERS_READ },
      { href: '/admin/customers', label: 'Customers', icon: Users, perm: PERMISSIONS.CUSTOMERS_READ },
      { href: '/admin/coupons', label: 'Coupons', icon: Percent, perm: PERMISSIONS.COUPONS_MANAGE },
      { href: '/admin/reviews', label: 'Reviews', icon: Star, perm: PERMISSIONS.REVIEWS_MODERATE },
    ],
  },
  {
    title: 'MLM Network',
    items: [
      { href: '/admin/mlm', label: 'MLM Overview', icon: Network, perm: PERMISSIONS.MLM_READ },
      { href: '/admin/mlm/plan-config', label: 'Plan & Levels', icon: Settings, perm: PERMISSIONS.MLM_READ },
      { href: '/admin/mlm/ranks', label: 'Ranks', icon: Star, perm: PERMISSIONS.MLM_READ },
      { href: '/admin/mlm/network-tree', label: 'Network Tree', icon: Network, perm: PERMISSIONS.MLM_READ },
      { href: '/admin/mlm/commissions', label: 'Commissions', icon: BarChart3, perm: PERMISSIONS.MLM_READ },
      { href: '/admin/mlm/withdrawals', label: 'Withdrawals', icon: ShoppingCart, perm: PERMISSIONS.MLM_READ },
      { href: '/admin/mlm/kyc', label: 'KYC Reviews', icon: Shield, perm: PERMISSIONS.MLM_READ },
      { href: '/admin/mlm/wallet-adjust', label: 'Wallet Adjust', icon: ClipboardList, perm: PERMISSIONS.WALLET_ADJUST },
    ],
  },
  {
    title: 'CMS & System',
    items: [
      { href: '/admin/cms', label: 'CMS Manager', icon: FileText, perm: PERMISSIONS.CMS_MANAGE },
      { href: '/admin/reports', label: 'Reports & Export', icon: BarChart3, perm: PERMISSIONS.REPORTS_VIEW },
      { href: '/admin/notifications', label: 'Notifications', icon: Bell, perm: PERMISSIONS.NOTIFICATIONS_VIEW },
      { href: '/admin/audit-logs', label: 'Audit Logs', icon: ClipboardList, perm: PERMISSIONS.AUDIT_VIEW },
      { href: '/admin/staff-roles', label: 'Staff & Roles', icon: Shield, perm: PERMISSIONS.STAFF_MANAGE },
      { href: '/admin/settings', label: 'Site Settings', icon: Settings, perm: PERMISSIONS.SETTINGS_MANAGE },
    ],
  },
];

export function AdminSidebar({
  collapsed,
  setCollapsed,
  permissions,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  permissions: string[];
}) {
  const pathname = usePathname();

  return (
    <aside
      className={`sticky top-0 flex h-screen flex-col border-r bg-card transition-all duration-200 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="flex items-center justify-between border-b px-3 py-3.5">
        <Link href="/admin/dashboard" className="flex items-center gap-2 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.jpg"
            alt="Admin Logo"
            className="h-9 w-9 shrink-0 rounded-full object-cover border border-moringa-200"
          />
          {!collapsed && (
            <span className="truncate font-bold text-moringa-900 dark:text-moringa-200">
              Moringa Admin
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-1 hover:bg-muted"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {navGroups.map((group) => {
          const visible = group.items.filter((i) => hasPermission(permissions, i.perm));
          if (visible.length === 0) return null;
          return (
            <div key={group.title}>
              {!collapsed && (
                <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.title}
                </p>
              )}
              <nav className="space-y-0.5">
                {visible.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={item.label}
                      className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                        active
                          ? 'bg-moringa-700 text-white'
                          : 'text-foreground/80 hover:bg-muted'
                      }`}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </nav>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
