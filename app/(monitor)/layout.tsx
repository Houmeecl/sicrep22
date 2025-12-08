'use client'

import { SidebarProvider, SidebarTrigger } from "@/app/components/ui/sidebar";
import { AppSidebar } from "@/app/components/AppSidebar";
import { AppBreadcrumbs } from "@/app/components/AppBreadcrumbs";
import ThemeToggle from "@/app/components/ThemeToggle";
import UserMenu from "@/app/components/UserMenu";
import NotificationBell from "@/app/components/NotificationBell";
import ProtectedRoute from "@/app/components/ProtectedRoute";

export default function MonitorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sidebarStyle = {
    "--sidebar-width": "280px",
    "--sidebar-width-icon": "72px",
  } as React.CSSProperties;

  return (
    <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones', 'monitoreo']}>
      <SidebarProvider style={sidebarStyle}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center justify-between gap-4 px-4 py-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <div className="flex items-center gap-3">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <AppBreadcrumbs />
              </div>
              <div className="flex items-center gap-2">
                <NotificationBell />
                <ThemeToggle />
                <UserMenu />
              </div>
            </header>
            <main className="flex-1 overflow-auto p-6" data-testid="monitor-main-content">
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
