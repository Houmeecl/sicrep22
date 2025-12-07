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
        <p className="text-xs text-white/70 uppercase tracking-widest">Sistema Integral de Acreditación REP</p>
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
          <span className="text-sm font-medium text-white">Acreditación bajo Ley 20.920</span>
        </div>
        
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
          Acreditación REP Automatizada<br />
          <span className="text-primary">para la Industria Minera</span>
        </h1>

        <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto mb-4">
          Cumple con Ley 20.920 y Copper Mark en semanas, no meses.
        </p>

        <p className="text-lg text-white/70 max-w-2xl mx-auto mb-10">
          Trazabilidad blockchain, certificación automática y reportes ESG en una sola plataforma.
        </p>

        <div className="flex flex-wrap gap-4 justify-center mb-12">
          <Link href="/solicitar-certificacion">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-white text-lg px-8 py-6 shadow-2xl shadow-primary/30" data-testid="button-start-certification">
              Solicitar Acreditación
              <Shield className="w-5 h-5 ml-2" />
            </Button>
          </Link>
          <Link href="/presentacion">
            <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 text-lg px-8 py-6" data-testid="button-view-presentation">
              <Presentation className="w-5 h-5 mr-2" />
              Ver Demo
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 text-lg px-8 py-6" data-testid="button-login">
              <LogIn className="w-5 h-5 mr-2" />
              Iniciar Sesión
            </Button>
          </Link>
        </div>

        {/* Social Proof con estadísticas */}
        <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto mb-12 text-white">
          <div className="text-center">
            <div className="text-4xl font-bold mb-1">500+</div>
            <div className="text-sm text-white/70">Certificaciones Emitidas</div>
          </div>
          <div className="text-center border-x border-white/20">
            <div className="text-4xl font-bold mb-1">15 días</div>
            <div className="text-sm text-white/70">Promedio de Acreditación</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold mb-1">100%</div>
            <div className="text-sm text-white/70">Cumplimiento Legal</div>
          </div>
        </div>

        {/* Sección de Respaldo - Mineras que confían */}
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 mb-8" data-testid="mining-companies-requirement">
          <p className="text-white/70 text-sm uppercase tracking-wider mb-4">
            Empresas que confían en SICREP
          </p>
          <div className="flex flex-wrap gap-6 justify-center items-center mb-4">
            <div className="bg-white/10 rounded-lg px-6 py-3 border border-white/20">
              <span className="text-white font-bold text-xl">CODELCO</span>
            </div>
            <div className="bg-white/10 rounded-lg px-6 py-3 border border-white/20">
              <span className="text-white font-bold text-xl">BHP</span>
            </div>
            <div className="bg-white/10 rounded-lg px-6 py-3 border border-white/20">
              <span className="text-white font-bold text-xl">AMSA</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 justify-center text-sm text-white/80">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-primary" />
              Copper Mark Certified
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-primary" />
              Ley 20.920
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-primary" />
              Minería Sostenible 2050
            </span>
          </div>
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
