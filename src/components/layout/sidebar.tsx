'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Building2,
  FolderKanban,
  CheckSquare,
  FileText,
  BarChart3,
  Settings,
  Shield,
  Droplets,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { usePermissionsStore } from '@/store/permissions.store';
import type { CrmModule } from '@/types/permissions.types';

const navItems: { href: string; label: string; icon: typeof LayoutDashboard; module: CrmModule }[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, module: 'DASHBOARD' },
  { href: '/leads', label: 'Leads', icon: Users, module: 'LEADS' },
  { href: '/customers', label: 'Customers', icon: Building2, module: 'CUSTOMERS' },
  { href: '/project-enquiries', label: 'Project Enquiries', icon: FolderKanban, module: 'PROJECTS' },
  { href: '/tasks', label: 'Follow Ups', icon: CheckSquare, module: 'FOLLOW_UPS' },
  { href: '/quotations', label: 'Quotations', icon: FileText, module: 'QUOTATIONS' },
  { href: '/reports', label: 'Reports', icon: BarChart3, module: 'REPORTS' },
  { href: '/users', label: 'Users', icon: Shield, module: 'USER_MANAGEMENT' },
  { href: '/settings', label: 'Settings', icon: Settings, module: 'SETTINGS' },
];

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const modules = usePermissionsStore((s) => s.modules);
  const canAccess = usePermissionsStore((s) => s.canAccess);

  const items =
    modules.length > 0 ? navItems.filter((item) => canAccess(item.module)) : navItems;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onClose} aria-hidden />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-sidebar text-sidebar-foreground transition-transform lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold leading-tight">Aquasafe</span>
              <span className="block text-xs text-muted-foreground">Trading CRM</span>
            </div>
          </Link>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-4 text-xs text-muted-foreground">© 2026 Aquasafe Trading UAE</div>
      </aside>
    </>
  );
}
