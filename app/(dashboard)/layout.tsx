'use client'

import { SidebarProvider, SidebarTrigger } from "@/app/components/ui/sidebar";
import { AppSidebar } from "@/app/components/AppSidebar";
import { AppBreadcrumbs } from "@/app/components/AppBreadcrumbs";
import ThemeToggle from "@/app/components/ThemeToggle";
import UserMenu from "@/app/components/UserMenu";
import NotificationBell from "@/app/components/NotificationBell";
import ProtectedRoute from "@/app/components/ProtectedRoute";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sidebarStyle = {
    "--sidebar-width": "280px",
    "--sidebar-width-icon": "72px",
  } as React.CSSProperties;

  return (
    <ProtectedRoute>
      <SidebarProvider style={sidebarStyle}>
        <div className="flex h-screen w-full bg-gradient-to-br from-background via-background to-accent/5">
          <AppSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center justify-between gap-4 px-4 py-3 border-b bg-background/95 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80 shadow-sm transition-all duration-300">
              <div className="flex items-center gap-3">
                <SidebarTrigger
                  data-testid="button-sidebar-toggle"
                  className="hover:bg-accent/50 transition-all hover:scale-110"
                />
                <AppBreadcrumbs />
              </div>
              <div className="flex items-center gap-2">
                <NotificationBell />
                <ThemeToggle />
                <UserMenu />
              </div>
            </header>
            <main
              className="flex-1 overflow-auto p-6 scroll-smooth"
              data-testid="dashboard-main-content"
              style={{
                scrollbarGutter: 'stable',
              }}
            >
              <div className="max-w-[1600px] mx-auto">
                {children}
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
