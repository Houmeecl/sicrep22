import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Shield, Leaf, LogIn, Presentation, ExternalLink, FileText, CheckCircle2, Building2, Truck, Recycle, Award, BarChart3 } from "lucide-react";
import { Link } from "wouter";

const regulatoryExtracts = {
  ley20920: {
    title: "Ley 20.920 - Responsabilidad Extendida del Productor",
    url: "https://www.bcn.cl/leychile/navegar?idNorma=1090894",
    extract: `Artículo 2°.- Definiciones:
    
"Productor de un producto prioritario": Persona natural o jurídica que, independiente de la técnica de venta utilizada, incluidas la venta a distancia y la electrónica: fabrica, produce o desarrolla un producto bajo su propia marca; o revende en el mercado productos fabricados por terceros bajo su propia marca.

Artículo 24°.- Exención para pequeños productores:
Los productores que introduzcan al mercado menos de 300 kg de productos prioritarios al año estarán EXENTOS de cumplir las metas de recolección y valorización.

Sin embargo, DEBEN:
• Inscribirse en el Registro de Emisiones y Transferencias de Contaminantes (RETC)
• Declarar anualmente las cantidades introducidas al mercado
• Mantener trazabilidad de sus productos y embalajes

INTERPRETACIÓN SICREP: Los proveedores mineros que venden productos con embalaje son considerados "productores" bajo esta ley, aunque estén exentos de metas si manejan menos de 300 kg/año.`
  },
  copperMark: {
    title: "Copper Mark 2026 - Criterios de Producción Responsable",
    url: "https://coppermark.org/standards/the-copper-mark-criteria/",
    extract: `The Copper Mark Criteria - Requisitos para 2026:

Criterio 31 - Gestión de Residuos:
"Los sitios deben implementar un sistema de gestión de residuos que incluya la minimización, segregación, almacenamiento seguro y disposición responsable de todos los residuos."

Criterio 32 - Economía Circular:
"Se espera que los sitios promuevan principios de economía circular, incluyendo la extensión de vida útil de productos, reutilización y reciclaje."

REQUISITO PARA PROVEEDORES (Nuevo 2026):
Las mineras certificadas Copper Mark deberán exigir a sus proveedores demostrar cumplimiento con regulaciones ambientales locales, incluyendo:
• Trazabilidad de embalajes y productos
• Declaración RETC vigente
• Evidencia de gestión responsable de residuos

IMPACTO: Proveedores sin acreditación REP no podrán vender a mineras Copper Mark a partir de 2026.`
  }
};

type ExtractKey = keyof typeof regulatoryExtracts;

export default function LandingHero() {
  const [selectedExtract, setSelectedExtract] = useState<ExtractKey | null>(null);
  
  const openExtract = (key: ExtractKey) => {
    setSelectedExtract(key);
  };

  const currentExtract = selectedExtract ? regulatoryExtracts[selectedExtract] : null;
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1f0a] via-[#0d2810] to-[#051505]">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/sicrep-logo.png" 
              alt="SICREP" 
              className="h-12 w-auto"
              data-testid="img-sicrep-logo-header"
            />
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10" data-testid="button-login-header">
                <LogIn className="w-4 h-4 mr-2" />
                Ingresar
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto">
          {/* Logo Central Grande */}
          <div className="text-center mb-12">
            <div className="inline-block mb-8">
              <img 
                src="/sicrep-logo.png" 
                alt="SICREP - Sistema Integral de Certificación REP" 
                className="h-40 md:h-52 w-auto mx-auto drop-shadow-[0_0_50px_rgba(34,197,94,0.3)]"
                data-testid="img-sicrep-logo"
              />
            </div>
            
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-5 py-2 mb-8">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium text-emerald-300">Acreditación Oficial bajo Ley 20.920</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight tracking-tight">
              Acreditación REP para
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-300">
                Proveedores Mineros
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-white/70 max-w-3xl mx-auto mb-4">
              Cumple con la Ley 20.920 y vende a BHP, Codelco y Antofagasta Minerals
            </p>

            <p className="text-base text-white/50 max-w-2xl mx-auto mb-10">
              Plataforma especializada en acreditación REP + sostenibilidad para proveedores con menos de 300kg de embalaje anual
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/solicitar-certificacion">
                <Button 
                  size="lg" 
                  className="bg-emerald-500 hover:bg-emerald-600 text-white text-lg px-8 py-6 rounded-xl shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 hover:scale-[1.02]" 
                  data-testid="button-start-certification"
                >
                  Solicitar Acreditación
                  <Shield className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/presentacion">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="bg-white/5 backdrop-blur-sm border-white/20 text-white hover:bg-white/10 text-lg px-8 py-6 rounded-xl" 
                  data-testid="button-view-presentation"
                >
                  <Presentation className="w-5 h-5 mr-2" />
                  Ver Demostración
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto mt-16 mb-20">
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">500+</div>
              <div className="text-sm text-white/50">Proveedores Acreditados</div>
            </div>
            <div className="text-center border-x border-white/10 px-4">
              <div className="text-4xl md:text-5xl font-bold text-emerald-400 mb-2">15</div>
              <div className="text-sm text-white/50">Días promedio</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">100%</div>
              <div className="text-sm text-white/50">Cumplimiento Legal</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-black/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              ¿Por qué SICREP?
            </h2>
            <p className="text-lg text-white/60 max-w-2xl mx-auto">
              Diseñado específicamente para proveedores locales de la industria minera
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all" data-testid="card-feature-1">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Acreditación REP</h3>
              <p className="text-white/60">
                Cumple con la Ley 20.920 aunque estés exento de metas. Obtén tu certificado oficial.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all" data-testid="card-feature-2">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-4">
                <Leaf className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Sostenibilidad ESG</h3>
              <p className="text-white/60">
                Métricas ESG, huella de carbono y certificaciones Copper Mark listas para 2026.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all" data-testid="card-feature-3">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Trazabilidad Blockchain</h3>
              <p className="text-white/60">
                Verificación NFC/QR y registro inmutable en blockchain para cada certificado.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clientes Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm text-white/40 uppercase tracking-wider mb-4">
              Vende a las principales mineras de Chile
            </p>
            <div className="flex flex-wrap gap-8 justify-center items-center opacity-50">
              <div className="text-2xl font-bold text-white/60">BHP</div>
              <div className="text-2xl font-bold text-white/60">CODELCO</div>
              <div className="text-2xl font-bold text-white/60">AMSA</div>
              <div className="text-2xl font-bold text-white/60">Teck</div>
              <div className="text-2xl font-bold text-white/60">Anglo American</div>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance Cards */}
      <section className="py-20 px-6 bg-black/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Cumplimiento Normativo
            </h2>
            <p className="text-lg text-white/60">
              Te ayudamos a cumplir con todas las exigencias regulatorias
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Ley 20.920 */}
            <div className="bg-gradient-to-br from-emerald-900/40 to-emerald-950/40 border border-emerald-500/20 rounded-2xl p-6" data-testid="card-ley-20920">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Ley 20.920</h3>
                  <p className="text-sm text-white/60">Responsabilidad Extendida del Productor</p>
                </div>
                <Shield className="w-8 h-8 text-emerald-400" />
              </div>
              <ul className="space-y-2 mb-4">
                <li className="flex items-center gap-2 text-sm text-white/70">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Inscripción RETC automatizada
                </li>
                <li className="flex items-center gap-2 text-sm text-white/70">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Declaración anual de embalajes
                </li>
                <li className="flex items-center gap-2 text-sm text-white/70">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Trazabilidad completa
                </li>
              </ul>
              <button 
                onClick={() => openExtract('ley20920')}
                className="text-sm text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                data-testid="button-extract-ley-20920"
              >
                <FileText className="w-4 h-4" />
                Ver extracto de la ley
              </button>
            </div>

            {/* Copper Mark */}
            <div className="bg-gradient-to-br from-amber-900/40 to-amber-950/40 border border-amber-500/20 rounded-2xl p-6" data-testid="card-copper-mark">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Copper Mark 2026</h3>
                  <p className="text-sm text-white/60">Producción Responsable de Cobre</p>
                </div>
                <Award className="w-8 h-8 text-amber-400" />
              </div>
              <ul className="space-y-2 mb-4">
                <li className="flex items-center gap-2 text-sm text-white/70">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  Criterios ESG verificados
                </li>
                <li className="flex items-center gap-2 text-sm text-white/70">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  Economía circular
                </li>
                <li className="flex items-center gap-2 text-sm text-white/70">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  Requisito 2026 para proveedores
                </li>
              </ul>
              <button 
                onClick={() => openExtract('copperMark')}
                className="text-sm text-amber-400 hover:text-amber-300 flex items-center gap-1"
                data-testid="button-extract-copper-mark"
              >
                <FileText className="w-4 h-4" />
                Ver requisitos
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Comienza tu acreditación hoy
          </h2>
          <p className="text-lg text-white/60 mb-8">
            Proceso 100% online. Certificado oficial en 15 días.
          </p>
          
          <div className="bg-gradient-to-r from-emerald-900/50 to-emerald-800/50 border border-emerald-500/20 rounded-2xl p-8 mb-8">
            <div className="flex flex-wrap gap-6 justify-center items-center mb-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-white">15 UF</div>
                <div className="text-sm text-white/50">Pago inicial</div>
              </div>
              <div className="text-4xl text-white/20">+</div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">5 UF</div>
                <div className="text-sm text-white/50">Mensual</div>
              </div>
            </div>
            <p className="text-sm text-white/40 mb-6">
              Incluye: Acreditación REP, certificados digitales, reportes RETC y soporte dedicado
            </p>
            <Link href="/solicitar-certificacion">
              <Button 
                size="lg" 
                className="bg-emerald-500 hover:bg-emerald-600 text-white text-lg px-10 py-6 rounded-xl"
                data-testid="button-start-certification-cta"
              >
                Comenzar Ahora
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img 
                src="/sicrep-logo.png" 
                alt="SICREP" 
                className="h-8 w-auto opacity-70"
              />
            </div>
            <div className="text-center md:text-right">
              <p className="text-white/40 text-sm">
                Una empresa de <span className="text-white/60 font-medium" data-testid="text-regira-brand">ReGira Innovación</span>
              </p>
              <p className="text-white/30 text-xs mt-1">
                Santiago, Chile | Lima, Perú
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Modal de Extracto */}
      <Dialog open={!!selectedExtract} onOpenChange={() => setSelectedExtract(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-primary">
              {currentExtract?.title}
            </DialogTitle>
            <DialogDescription asChild>
              <div className="pt-4">
                <pre className="whitespace-pre-wrap text-sm text-foreground font-mono bg-muted p-4 rounded-lg">
                  {currentExtract?.extract}
                </pre>
                <div className="mt-4 flex justify-between items-center">
                  <a 
                    href={currentExtract?.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Ver documento completo
                  </a>
                  <Button variant="outline" onClick={() => setSelectedExtract(null)}>
                    Cerrar
                  </Button>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
