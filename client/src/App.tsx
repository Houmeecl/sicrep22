import { lazy, Suspense, useEffect } from "react";
import { Switch, Route, useLocation, Redirect } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { AuthProvider } from "./lib/auth";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { AppBreadcrumbs } from "@/components/AppBreadcrumbs";
import ThemeToggle from "@/components/ThemeToggle";
import UserMenu from "@/components/UserMenu";
import ProtectedRoute from "@/components/ProtectedRoute";
import PageLoader from "@/components/PageLoader";

// Critical pages - loaded immediately
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import NotFound from "@/pages/not-found";

// Lazy-loaded pages for code splitting
const Certifications = lazy(() => import("@/pages/Certifications"));
const CertificationDetail = lazy(() => import("@/pages/CertificationDetail"));
const CPSPage = lazy(() => import("@/pages/CPSPage"));
const Providers = lazy(() => import("@/pages/Providers"));
const ProvidersDirectory = lazy(() => import("@/pages/ProvidersDirectory"));
const Traceability = lazy(() => import("@/pages/Traceability"));
const TraceabilityLanding = lazy(() => import("@/pages/TraceabilityLanding"));
const ESG = lazy(() => import("@/pages/ESG"));
const Roles = lazy(() => import("@/pages/Roles"));
const UserManagement = lazy(() => import("@/pages/UserManagement"));
const PackagingCertification = lazy(() => import("@/pages/PackagingCertification"));
const ShipmentsList = lazy(() => import("@/pages/ShipmentsList"));
const ValidateQR = lazy(() => import("@/pages/ValidateQR"));
const ValidateNFC = lazy(() => import("@/pages/ValidateNFC"));
const NFCTrack = lazy(() => import("@/pages/NFCTrack"));
const NFCScanning = lazy(() => import("@/pages/NFCScanning"));
const DigitalPassport = lazy(() => import("@/pages/DigitalPassport"));
const LoginSettings = lazy(() => import("@/pages/LoginSettings"));
const Reports = lazy(() => import("@/pages/Reports"));
const Manual = lazy(() => import("@/pages/Manual"));
const Procedimientos = lazy(() => import("@/pages/Procedimientos"));
const SolicitarCertificacion = lazy(() => import("@/pages/SolicitarCertificacion"));
const AutoEvaluacion = lazy(() => import("@/pages/AutoEvaluacion"));
const Solicitudes = lazy(() => import("@/pages/admin/Solicitudes"));
const PublicInscripcion = lazy(() => import("@/pages/PublicInscripcion"));
const FieldEvaluation = lazy(() => import("@/pages/FieldEvaluation"));

// Role-specific dashboards - lazy loaded
const AdminDashboard = lazy(() => import("@/pages/dashboards/AdminDashboard"));
const GerenteGeneralDashboard = lazy(() => import("@/pages/dashboards/GerenteGeneralDashboard"));
const ManagerOperacionesDashboard = lazy(() => import("@/pages/dashboards/ManagerOperacionesDashboard"));
const CPSDashboard = lazy(() => import("@/pages/dashboards/CPSDashboard"));
const EvaluadorDashboard = lazy(() => import("@/pages/dashboards/EvaluadorDashboard"));
const AuditorDashboard = lazy(() => import("@/pages/dashboards/AuditorDashboard"));
const ComiteDashboard = lazy(() => import("@/pages/dashboards/ComiteDashboard"));
const ProveedorDashboard = lazy(() => import("@/pages/dashboards/ProveedorDashboard"));
const ClienteMineriaDashboard = lazy(() => import("@/pages/dashboards/ClienteMineriaDashboard"));
const ViewerDashboard = lazy(() => import("@/pages/dashboards/ViewerDashboard"));
const AnalistaDashboard = lazy(() => import("@/pages/dashboards/AnalistaDashboard"));
const CoordinadorDashboard = lazy(() => import("@/pages/dashboards/CoordinadorDashboard"));
const TecnicoDashboard = lazy(() => import("@/pages/dashboards/TecnicoDashboard"));
const InspectorDashboard = lazy(() => import("@/pages/dashboards/InspectorDashboard"));
const SupervisorDashboard = lazy(() => import("@/pages/dashboards/SupervisorDashboard"));
const ProgramadorNFCDashboard = lazy(() => import("@/pages/dashboards/ProgramadorNFCDashboard"));

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
      <Route path="/">
        <Redirect to="/home" />
      </Route>
      <Route path="/home" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/verify">
        <TraceabilityLanding />
      </Route>
      <Route path="/solicitar-certificacion">
        <SolicitarCertificacion />
      </Route>
      <Route path="/auto-evaluacion">
        <AutoEvaluacion />
      </Route>
      <Route path="/inscripcion">
        <PublicInscripcion />
      </Route>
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
      <Route path="/evaluacion-terreno/:certId">
        <ProtectedRoute>
          <FieldEvaluation />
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
          <ESG />
        </ProtectedRoute>
      </Route>
      <Route path="/roles">
        <ProtectedRoute allowedRoles={['admin']}>
          <Roles />
        </ProtectedRoute>
      </Route>
      <Route path="/user-management">
        <ProtectedRoute allowedRoles={['admin']}>
          <UserManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/login-settings">
        <ProtectedRoute allowedRoles={['admin']}>
          <LoginSettings />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/solicitudes">
        <ProtectedRoute allowedRoles={['admin']}>
          <Solicitudes />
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
      <Route path="/procedimientos">
        <Procedimientos />
      </Route>
      
      {/* Role-specific Dashboards */}
      <Route path="/dashboard/admin">
        <ProtectedRoute allowedRoles={['admin']}>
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
      <Route path="/dashboard/cliente-mineria">
        <ProtectedRoute allowedRoles={['cliente_mineria']}>
          <ClienteMineriaDashboard />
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
      <Route path="/dashboard/programador-nfc">
        <ProtectedRoute allowedRoles={['programador_nfc', 'admin']}>
          <ProgramadorNFCDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/validate/:qrCode">
        <ValidateQR />
      </Route>
      <Route path="/validate-nfc">
        <ValidateNFC />
      </Route>
      <Route path="/nfc-scanning">
        <ProtectedRoute allowedRoles={['viewer', 'inspector', 'cliente_mineria', 'auditor', 'admin', 'tecnico']}>
          <NFCScanning />
        </ProtectedRoute>
      </Route>
      <Route path="/pasaporte-digital/:qrCode">
        <DigitalPassport />
      </Route>
      <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

export default function App() {
  const [location] = useLocation();
  const isPublicRoute = location === "/" || location === "/home" || location === "/login" || location === "/verify" || location === "/solicitar-certificacion" || location === "/auto-evaluacion" || location === "/procedimientos" || location === "/inscripcion" || location.startsWith("/validate/") || location === "/validate-nfc" || location.startsWith("/pasaporte-digital/");
  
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
