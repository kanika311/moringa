'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, LogOut, Moon, Sun } from 'lucide-react';
import { AdminSidebar } from '@/components/admin/Sidebar';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/contexts/ThemeContext';
import type { AdminActor } from '@/types';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [admin, setAdmin] = useState<AdminActor | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (pathname === '/admin/login') return;
    fetch('/api/admin/auth/me', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data?.admin) {
          setAdmin(json.data.admin);
        }
      })
      .catch(() => {});
  }, [pathname]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST', credentials: 'include' });
    router.push('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        permissions={admin?.permissions || []}
      />
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-card px-6 py-3">
          <div>
            <p className="text-sm font-semibold">
              {admin ? `${admin.name} (${admin.roleName})` : 'Admin Workspace'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/notifications">
              <Button variant="ghost" size="icon" aria-label="Notifications">
                <Bell className="h-4 w-4" />
              </Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle Theme">
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Link href="/" target="_blank">
              <Button variant="outline" size="sm">
                View Store
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-red-600">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
