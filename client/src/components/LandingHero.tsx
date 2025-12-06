import { Button } from "@/components/ui/button";
import { Shield, CheckCircle, Leaf, LogIn, Search, Presentation, Globe, Target } from "lucide-react";
import heroImage from "@assets/generated_images/Mining_trucks_with_wind_turbines_2fe45c1a.png";
import { Link } from "wouter";

function SicrepLogo() {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="relative">
        <div className="w-16 h-16 bg-gradient-to-br from-primary to-chart-1 rounded-xl flex items-center justify-center shadow-lg">
          <Shield className="w-10 h-10 text-white" />
        </div>
        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-chart-2 rounded-full flex items-center justify-center">
          <Leaf className="w-4 h-4 text-white" />
        </div>
      </div>
      <div className="text-left">
        <h2 className="text-2xl font-bold text-white tracking-tight">SICREP</h2>
        <p className="text-xs text-white/70 uppercase tracking-widest">Sistema Integral de Certificación REP</p>
      </div>
    </div>
  );
}

export default function LandingHero() {
  
  return (
    <div className="relative min-h-[700px] flex items-center justify-center overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80" />
      
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="flex justify-center mb-4">
          <SicrepLogo />
        </div>
        
        <div className="inline-flex items-center gap-2 bg-primary/20 backdrop-blur-sm border border-primary/30 rounded-full px-4 py-2 mb-6">
          <Shield className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-white">Certificación bajo Ley 20.920</span>
        </div>
        
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
          Sistema de Acreditación REP
        </h1>
        
        <div className="flex flex-wrap gap-3 justify-center mb-6">
          <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1.5 text-sm text-white">
            <CheckCircle className="w-4 h-4 text-primary" />
            Cumplimiento Ley 20.920
          </span>
          <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1.5 text-sm text-white">
            <Leaf className="w-4 h-4 text-chart-2" />
            Métricas ESG
          </span>
          <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1.5 text-sm text-white">
            <Globe className="w-4 h-4 text-blue-400" />
            ODS - Naciones Unidas
          </span>
          <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1.5 text-sm text-white">
            <Target className="w-4 h-4 text-orange-400" />
            Hoja de Ruta Minería Sostenible
          </span>
        </div>
        
        <p className="text-lg text-white/90 max-w-3xl mx-auto mb-8">
          Plataforma profesional de trazabilidad NFC y gestión de cumplimiento ambiental.
          Alineado con Política Nacional Minera 2050 y certificación Copper Mark.
        </p>
        
        <div className="flex flex-wrap gap-4 justify-center mb-10">
          <Link href="/presentacion">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-white border border-primary" data-testid="button-view-presentation">
              <Presentation className="w-4 h-4 mr-2" />
              Ver Presentación
            </Button>
          </Link>
          <Link href="/verify">
            <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20" data-testid="button-verify-traceability">
              <Search className="w-4 h-4 mr-2" />
              Verificar Trazabilidad
            </Button>
          </Link>
          <Link href="/solicitar-certificacion">
            <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20" data-testid="button-start-certification">
              Iniciar Certificación
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20" data-testid="button-login-hero">
              <LogIn className="w-4 h-4 mr-2" />
              Ingresar
            </Button>
          </Link>
        </div>
        
        <div className="flex flex-wrap gap-8 justify-center text-white/90 mb-10">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-primary" />
            <span>15 UF Certificación Inicial</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-primary" />
            <span>5 UF/mes Plataforma</span>
          </div>
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-primary" />
            <span>Trazabilidad NFC</span>
          </div>
        </div>
        
        {/* Sección de Respaldo - Mineras que exigen trazabilidad */}
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 mb-8" data-testid="mining-companies-requirement">
          <p className="text-white/70 text-sm uppercase tracking-wider mb-4">
            Trazabilidad exigida para certificación Copper Mark
          </p>
          <div className="flex flex-wrap gap-6 justify-center items-center mb-4">
            <div className="bg-white/10 rounded-lg px-5 py-3 border border-white/20">
              <span className="text-white font-bold text-lg">CODELCO</span>
            </div>
            <div className="bg-white/10 rounded-lg px-5 py-3 border border-white/20">
              <span className="text-white font-bold text-lg">BHP</span>
            </div>
            <div className="bg-white/10 rounded-lg px-5 py-3 border border-white/20">
              <span className="text-white font-bold text-lg">AMSA</span>
              <span className="block text-white/60 text-xs">Antofagasta Minerals</span>
            </div>
          </div>
          <p className="text-white/60 text-sm">
            Alineado con <strong className="text-white/90">Política Nacional Minera 2050</strong> y los <strong className="text-white/90">17 ODS de Naciones Unidas</strong>
          </p>
        </div>
        
        <div className="pt-6 border-t border-white/20" data-testid="brand-attribution">
          <p className="text-white/70 text-sm">
            Una empresa de <span className="font-semibold text-white" data-testid="text-regira-brand">ReGira Innovación</span>
          </p>
        </div>
      </div>
    </div>
  );
}
