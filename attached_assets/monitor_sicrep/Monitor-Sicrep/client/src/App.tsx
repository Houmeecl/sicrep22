import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import SolarAreasPage from "@/pages/solar-areas";
import ESGPage from "@/pages/esg";
import CarbonPage from "@/pages/carbon";
import TraceabilityPage from "@/pages/traceability";
import StandaloneSolar from "@/pages/standalone/solar";
import StandaloneCameras from "@/pages/standalone/cameras";
import StandaloneBlockchain from "@/pages/standalone/blockchain";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/dashboard/solar" component={Dashboard} />
      <Route path="/dashboard/solar/areas" component={SolarAreasPage} />
      <Route path="/dashboard/cameras" component={Dashboard} />
      <Route path="/dashboard/esg" component={ESGPage} />
      <Route path="/dashboard/carbon" component={CarbonPage} />
      <Route path="/dashboard/traceability" component={TraceabilityPage} />
      {/* Standalone routes for multi-screen support */}
      <Route path="/standalone/solar" component={StandaloneSolar} />
      <Route path="/standalone/cameras" component={StandaloneCameras} />
      <Route path="/standalone/blockchain" component={StandaloneBlockchain} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;