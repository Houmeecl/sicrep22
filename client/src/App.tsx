import { Switch, Route, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { AuthProvider } from "./lib/auth";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { AppBreadcrumbs } from "@/components/AppBreadcrumbs";
import ThemeToggle from "@/components/ThemeToggle";
import NotificationBell from "@/components/NotificationBell";
import UserMenu from "@/components/UserMenu";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getSelectedCountry } from "./lib/countryContext";

import CountrySelector from "@/pages/CountrySelector";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Certifications from "@/pages/Certifications";
import CertificationDetail from "@/pages/CertificationDetail";
import CPSPage from "@/pages/CPSPage";
import Providers from "@/pages/Providers";
import ProvidersDirectory from "@/pages/ProvidersDirectory";
import Traceability from "@/pages/Traceability";
import TraceabilityLanding from "@/pages/TraceabilityLanding";
import ESG from "@/pages/ESG";
import ESGDashboard from "@/pages/ESGDashboard";
import Roles from "@/pages/Roles";
import UserManagement from "@/pages/UserManagement";
import PackagingCertification from "@/pages/PackagingCertification";
import ShipmentsList from "@/pages/ShipmentsList";
import ValidateQR from "@/pages/ValidateQR";
import ValidateNFC from "@/pages/ValidateNFC";
import LoginSettings from "@/pages/LoginSettings";
import NFCScanner from "@/pages/NFCScanner";
import GenerateSeal from "@/pages/GenerateSeal";
import NFCTraceability from "@/pages/NFCTraceability";
import Reports from "@/pages/Reports";
import Manual from "@/pages/Manual";
import Procedimientos from "@/pages/Procedimientos";
import SolicitarCertificacion from "@/pages/SolicitarCertificacion";
import AutoEvaluacion from "@/pages/AutoEvaluacion";
import Presentacion from "@/pages/Presentacion";
import DocumentosEjemplo from "@/pages/DocumentosEjemplo";
import Solicitudes from "@/pages/admin/Solicitudes";
import CalendarManagement from "@/pages/admin/CalendarManagement";
import AdminPanel from "@/pages/admin/AdminPanel";
import Agent from "@/pages/Agent";
import CoursesPage from "@/pages/CoursesPage";
import CourseDetailPage from "@/pages/CourseDetailPage";
import NotFound from "@/pages/not-found";

// Monitor-Sicrep Pages
import MonitorDashboard from "@/pages/monitor/MonitorDashboard";
import MonitorESG from "@/pages/monitor/MonitorESG";
import MonitorCarbon from "@/pages/monitor/MonitorCarbon";
import MonitorTraceability from "@/pages/monitor/MonitorTraceability";
import MonitorSolar from "@/pages/monitor/MonitorSolar";
import MonitorCameras from "@/pages/monitor/MonitorCameras";
import MonitorBlockchain from "@/pages/monitor/MonitorBlockchain";

// Standalone Widget Pages
import SolarStandalone from "@/pages/standalone/SolarStandalone";
import CamerasStandalone from "@/pages/standalone/CamerasStandalone";
import BlockchainStandalone from "@/pages/standalone/BlockchainStandalone";

// Role-specific dashboards
import AdminDashboard from "@/pages/dashboards/AdminDashboard";
import GerenteGeneralDashboard from "@/pages/dashboards/GerenteGeneralDashboard";
import ManagerOperacionesDashboard from "@/pages/dashboards/ManagerOperacionesDashboard";
import CPSDashboard from "@/pages/dashboards/CPSDashboard";
import EvaluadorDashboard from "@/pages/dashboards/EvaluadorDashboard";
import AuditorDashboard from "@/pages/dashboards/AuditorDashboard";
import ComiteDashboard from "@/pages/dashboards/ComiteDashboard";
import ProveedorDashboard from "@/pages/dashboards/ProveedorDashboard";
import SustentabilidadEmpresasDashboard from "@/pages/dashboards/SustentabilidadEmpresasDashboard";
import ViewerDashboard from "@/pages/dashboards/ViewerDashboard";
import AnalistaDashboard from "@/pages/dashboards/AnalistaDashboard";
import CoordinadorDashboard from "@/pages/dashboards/CoordinadorDashboard";
import TecnicoDashboard from "@/pages/dashboards/TecnicoDashboard";
import InspectorDashboard from "@/pages/dashboards/InspectorDashboard";
import SupervisorDashboard from "@/pages/dashboards/SupervisorDashboard";
import MonitoreoDashboard from "@/pages/dashboards/MonitoreoDashboard";
import ControlDashboard from "@/pages/dashboards/ControlDashboard";
import PanelesSaaS from "@/pages/PanelesSaaS";

function Router() {
  const [location] = useLocation();
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  useEffect(() => {
    const country = getSelectedCountry();
    setSelectedCountry(country);
  }, []);

  // Show country selector on first visit
  if (selectedCountry === null) {
    return (
      <Switch>
        <Route path="/" component={CountrySelector} />
        <Route component={CountrySelector} />
      </Switch>
    );
  }

  // If no country is selected and not on root, redirect to root
  if (!selectedCountry && location !== "/") {
    return <CountrySelector />;
  }

  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/verify" component={TraceabilityLanding} />
      <Route path="/solicitar-certificacion" component={SolicitarCertificacion} />
      <Route path="/auto-evaluacion" component={AutoEvaluacion} />
      <Route path="/presentacion" component={Presentacion} />
      <Route path="/documentos-ejemplo" component={DocumentosEjemplo} />
      <Route path="/dashboard">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/certifications/:id">
        <ProtectedRoute>
          <CertificationDetail />
        </ProtectedRoute>
      </Route>
      <Route path="/certifications">
        <ProtectedRoute>
          <Certifications />
        </ProtectedRoute>
      </Route>
      <Route path="/cps">
        <ProtectedRoute>
          <CPSPage />
        </ProtectedRoute>
      </Route>
      <Route path="/providers">
        <ProtectedRoute>
          <Providers />
        </ProtectedRoute>
      </Route>
      <Route path="/providers-directory">
        <ProtectedRoute>
          <ProvidersDirectory />
        </ProtectedRoute>
      </Route>
      <Route path="/traceability">
        <ProtectedRoute>
          <Traceability />
        </ProtectedRoute>
      </Route>
      <Route path="/esg">
        <ProtectedRoute>
          <ESGDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/roles">
        <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
          <Roles />
        </ProtectedRoute>
      </Route>
      <Route path="/user-management">
        <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
          <UserManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/login-settings">
        <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
          <LoginSettings />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/solicitudes">
        <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
          <Solicitudes />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/calendar">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'evaluador_principal', 'evaluador_campo']}>
          <CalendarManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/panel">
        <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
          <AdminPanel />
        </ProtectedRoute>
      </Route>
      <Route path="/packaging">
        <ProtectedRoute>
          <PackagingCertification />
        </ProtectedRoute>
      </Route>
      <Route path="/shipments">
        <ProtectedRoute>
          <ShipmentsList />
        </ProtectedRoute>
      </Route>
      <Route path="/reports">
        <ProtectedRoute>
          <Reports />
        </ProtectedRoute>
      </Route>
      <Route path="/manual">
        <ProtectedRoute>
          <Manual />
        </ProtectedRoute>
      </Route>
      <Route path="/procedimientos" component={Procedimientos} />
      <Route path="/agent">
        <ProtectedRoute>
          <Agent />
        </ProtectedRoute>
      </Route>
      <Route path="/paneles-saas">
        <ProtectedRoute>
          <PanelesSaaS />
        </ProtectedRoute>
      </Route>

      {/* Role-specific Dashboards */}
      <Route path="/dashboard/admin">
        <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/gerente-general">
        <ProtectedRoute allowedRoles={['gerente_general']}>
          <GerenteGeneralDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/manager-operaciones">
        <ProtectedRoute allowedRoles={['manager_operaciones']}>
          <ManagerOperacionesDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/cps">
        <ProtectedRoute allowedRoles={['cps']}>
          <CPSDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/evaluador">
        <ProtectedRoute allowedRoles={['evaluador']}>
          <EvaluadorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/auditor">
        <ProtectedRoute allowedRoles={['auditor']}>
          <AuditorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/comite">
        <ProtectedRoute allowedRoles={['comite']}>
          <ComiteDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/proveedor">
        <ProtectedRoute allowedRoles={['proveedor']}>
          <ProveedorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/sustentabilidad-empresas">
        <ProtectedRoute allowedRoles={['sustentabilidad_empresas']}>
          <SustentabilidadEmpresasDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/viewer">
        <ProtectedRoute allowedRoles={['viewer']}>
          <ViewerDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/analista">
        <ProtectedRoute allowedRoles={['analista']}>
          <AnalistaDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/coordinador">
        <ProtectedRoute allowedRoles={['coordinador']}>
          <CoordinadorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/tecnico">
        <ProtectedRoute allowedRoles={['tecnico']}>
          <TecnicoDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/inspector">
        <ProtectedRoute allowedRoles={['inspector']}>
          <InspectorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/supervisor">
        <ProtectedRoute allowedRoles={['supervisor']}>
          <SupervisorDashboard />
        </ProtectedRoute>
      </Route>

      {/* Monitoring and Control Panels */}
      <Route path="/monitoreo">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <MonitoreoDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/control">
        <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
          <ControlDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/validate/:qrCode" component={ValidateQR} />
      <Route path="/validate-nfc" component={ValidateNFC} />

      {/* PWA Routes */}
      <Route path="/nfc-scanner" component={NFCScanner} />
      <Route path="/generate-seal">
        <ProtectedRoute>
          <GenerateSeal />
        </ProtectedRoute>
      </Route>
      <Route path="/nfc-traceability" component={NFCTraceability} />

      {/* Courses - Training System */}
      <Route path="/courses/:id">
        <ProtectedRoute>
          <CourseDetailPage />
        </ProtectedRoute>
      </Route>
      <Route path="/courses">
        <ProtectedRoute>
          <CoursesPage />
        </ProtectedRoute>
      </Route>

      {/* Monitor-Sicrep Pages */}
      <Route path="/monitor">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <MonitorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/monitor/solar">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <MonitorSolar />
        </ProtectedRoute>
      </Route>
      <Route path="/monitor/cameras">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <MonitorCameras />
        </ProtectedRoute>
      </Route>
      <Route path="/monitor/blockchain">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <MonitorBlockchain />
        </ProtectedRoute>
      </Route>
      <Route path="/monitor/esg">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <MonitorESG />
        </ProtectedRoute>
      </Route>
      <Route path="/monitor/carbon">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <MonitorCarbon />
        </ProtectedRoute>
      </Route>
      <Route path="/monitor/traceability">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <MonitorTraceability />
        </ProtectedRoute>
      </Route>

      {/* Standalone Widget Windows */}
      <Route path="/standalone/solar">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <SolarStandalone />
        </ProtectedRoute>
      </Route>
      <Route path="/standalone/cameras">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <CamerasStandalone />
        </ProtectedRoute>
      </Route>
      <Route path="/standalone/blockchain">
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'gerente_general', 'manager_operaciones']}>
          <BlockchainStandalone />
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const [location] = useLocation();
  const isPublicRoute = location === "/" || location === "/login" || location === "/verify" || location === "/solicitar-certificacion" || location === "/auto-evaluacion" || location === "/presentacion" || location.startsWith("/validate/") || location === "/validate-nfc" || location === "/nfc-scanner" || location === "/nfc-traceability" || location.startsWith("/standalone/") || location.startsWith("/monitor");
  
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          {isPublicRoute ? (
            <div className="min-h-screen">
              <Router />
            </div>
          ) : (
            <SidebarProvider style={style as React.CSSProperties}>
              <div className="flex h-screen w-full">
                <AppSidebar />
                <div className="flex flex-col flex-1 overflow-hidden">
                  <header className="flex items-center justify-between p-4 border-b bg-background">
                    <div className="flex items-center gap-4">
                      <SidebarTrigger data-testid="button-sidebar-toggle" />
                      <AppBreadcrumbs />
                    </div>
                    <div className="flex items-center gap-2">
                      <NotificationBell />
                      <ThemeToggle />
                      <UserMenu />
                    </div>
                  </header>
                  <main className="flex-1 overflow-auto p-6">
                    <Router />
                  </main>
                </div>
              </div>
            </SidebarProvider>
          )}
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
