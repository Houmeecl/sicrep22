import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Shield, Leaf, LogIn, Presentation, ExternalLink, FileText } from "lucide-react";
import heroImage from "@assets/generated_images/Mining_trucks_with_wind_turbines_2fe45c1a.png";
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
  },
  mineria2050: {
    title: "Política Nacional de Minería 2050",
    url: "https://www.politicanacionalminera.cl/",
    extract: `Política Nacional de Minería 2050 - Chile

EJE 3: MINERÍA SUSTENTABLE

Objetivo 3.1 - Economía Circular:
"Promover la transición hacia una economía circular en el sector minero, reduciendo la generación de residuos y maximizando la valorización de materiales."

Meta 2030:
• 100% de proveedores críticos con certificación ambiental
• Trazabilidad completa de la cadena de suministro
• Reducción del 30% en residuos de embalaje

Meta 2050:
• Cero residuos a vertedero
• 100% de materiales valorizados o reciclados

IMPLICANCIA PARA PROVEEDORES:
Los proveedores de la industria minera chilena deberán demostrar cumplimiento con estándares de sostenibilidad y economía circular para mantener contratos con empresas mineras.`
  },
  retc: {
    title: "RETC - Registro de Emisiones y Transferencias",
    url: "https://retc.mma.gob.cl/",
    extract: `Registro de Emisiones y Transferencias de Contaminantes (RETC)

¿Qué es el RETC?
Base de datos pública que registra las emisiones, residuos y transferencias de contaminantes de establecimientos industriales en Chile.

OBLIGACIÓN PARA PRODUCTORES REP:

Declaración Anual (Art. 24 D.S. 12/2020):
Todos los productores de productos prioritarios, incluso los exentos de metas, DEBEN declarar anualmente:
• Cantidad de productos introducidos al mercado (kg)
• Tipo de materiales utilizados
• Composición de embalajes

Plazo: 31 de marzo de cada año

Sanciones por no declarar:
• Multas de 1 a 10.000 UTA
• Inhabilidad para contratar con el Estado
• Publicación en registro de infractores

SICREP automatiza la generación de datos para declaración RETC, asegurando cumplimiento sin errores.`
  },
  ods: {
    title: "ODS ONU - Objetivos de Desarrollo Sostenible",
    url: "https://sdgs.un.org/goals",
    extract: `Objetivos de Desarrollo Sostenible - Naciones Unidas

ODS relevantes para REP y economía circular:

ODS 12 - Producción y Consumo Responsables:
"Garantizar modalidades de consumo y producción sostenibles"
• Meta 12.4: Gestión ecológica de productos químicos y residuos
• Meta 12.5: Reducir generación de desechos mediante reciclaje

ODS 13 - Acción por el Clima:
"Adoptar medidas urgentes para combatir el cambio climático"
• Reducción de huella de carbono en cadena de suministro
• Trazabilidad de emisiones por producto

ODS 17 - Alianzas para los Objetivos:
"Fortalecer los medios de implementación y revitalizar la alianza mundial"
• Colaboración público-privada para cumplimiento ambiental

SICREP alinea cada certificación con los ODS, generando reportes ESG que demuestran contribución a metas globales.`
  },
  gransic: {
    title: "GRANSIC - Sistemas de Gestión Colectiva",
    url: "https://mma.gob.cl/ley-rep-lanzan-nueva-plataforma-para-que-sistemas-de-gestion-informen-el-cumplimiento-de-metas/",
    extract: `Sistemas de Gestión Colectiva (GRANSIC) - Ley REP

¿Qué son los GRANSIC?
Grandes Sistemas de Gestión Colectiva: organizaciones integradas por 20+ productores que cumplen metas de recolección y valorización de forma conjunta.

SISTEMAS ACTIVOS EN CHILE:

Para Envases y Embalajes:
• ReSimple - Primer GRANSIC aprobado (AB-Chile)
• GIRO - New Hope Ecotech, 150+ empresas
• ProREP - Envases industriales/comerciales
• CampoLimpio - Envases sector agrícola

Para Neumáticos:
• Econeu SPA - 26 empresas, modelo europeo

INTEGRACIÓN CON SICREP:
Tu informe de trazabilidad SICREP se entrega directamente al GRANSIC de tu cliente minero, facilitando:
• Reporte automático de kg de embalaje
• Trazabilidad verificable por QR/NFC
• Cumplimiento de metas del sistema colectivo
• Datos listos para plataforma REP-SG del MMA

BENEFICIO: El cliente minero recibe datos validados para su declaración al sistema de gestión colectivo.`
  }
};

type ExtractKey = keyof typeof regulatoryExtracts;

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
  const [selectedExtract, setSelectedExtract] = useState<ExtractKey | null>(null);
  
  const openExtract = (key: ExtractKey) => {
    setSelectedExtract(key);
  };

  const currentExtract = selectedExtract ? regulatoryExtracts[selectedExtract] : null;
  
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

        {/* Sección de Exigencias Regulatorias */}
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 mb-8" data-testid="regulatory-requirements">
          <p className="text-white/70 text-sm uppercase tracking-wider mb-4">
            Exigencias que cumplimos
          </p>
          <div className="flex flex-wrap gap-3 justify-center items-center">
            {/* Ley 20.920 */}
            <div className="bg-white/10 rounded-lg px-4 py-2 border border-white/20 text-center" data-testid="card-ley-20920">
              <span className="text-white font-bold text-sm">Ley 20.920</span>
              <p className="text-white/60 text-xs">Exentos pero obligados</p>
              <div className="flex gap-1 mt-2 justify-center">
                <button 
                  onClick={() => openExtract('ley20920')}
                  className="text-xs text-primary hover:text-primary/80 underline flex items-center gap-1"
                  data-testid="button-extract-ley-20920"
                >
                  <FileText className="w-3 h-3" />
                  Ver extracto
                </button>
                <a 
                  href="https://www.bcn.cl/leychile/navegar?idNorma=1090894"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-white/60 hover:text-white underline flex items-center gap-1"
                  data-testid="link-ley-20920"
                >
                  <ExternalLink className="w-3 h-3" />
                  Fuente
                </a>
              </div>
            </div>

            {/* Copper Mark */}
            <div className="bg-white/10 rounded-lg px-4 py-2 border border-white/20 text-center" data-testid="card-copper-mark">
              <span className="text-white font-bold text-sm">Copper Mark 2026</span>
              <p className="text-white/60 text-xs">Producción Responsable</p>
              <div className="flex gap-1 mt-2 justify-center">
                <button 
                  onClick={() => openExtract('copperMark')}
                  className="text-xs text-primary hover:text-primary/80 underline flex items-center gap-1"
                  data-testid="button-extract-copper-mark"
                >
                  <FileText className="w-3 h-3" />
                  Ver extracto
                </button>
                <a 
                  href="https://coppermark.org/standards/the-copper-mark-criteria/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-white/60 hover:text-white underline flex items-center gap-1"
                  data-testid="link-copper-mark"
                >
                  <ExternalLink className="w-3 h-3" />
                  Fuente
                </a>
              </div>
            </div>

            {/* Minería 2050 */}
            <div className="bg-white/10 rounded-lg px-4 py-2 border border-white/20 text-center" data-testid="card-mineria-2050">
              <span className="text-white font-bold text-sm">Minería 2050</span>
              <p className="text-white/60 text-xs">Política Nacional</p>
              <div className="flex gap-1 mt-2 justify-center">
                <button 
                  onClick={() => openExtract('mineria2050')}
                  className="text-xs text-primary hover:text-primary/80 underline flex items-center gap-1"
                  data-testid="button-extract-mineria-2050"
                >
                  <FileText className="w-3 h-3" />
                  Ver extracto
                </button>
                <a 
                  href="https://www.politicanacionalminera.cl/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-white/60 hover:text-white underline flex items-center gap-1"
                  data-testid="link-mineria-2050"
                >
                  <ExternalLink className="w-3 h-3" />
                  Fuente
                </a>
              </div>
            </div>

            {/* RETC */}
            <div className="bg-white/10 rounded-lg px-4 py-2 border border-white/20 text-center" data-testid="card-retc">
              <span className="text-white font-bold text-sm">RETC</span>
              <p className="text-white/60 text-xs">Emisiones y Transferencias</p>
              <div className="flex gap-1 mt-2 justify-center">
                <button 
                  onClick={() => openExtract('retc')}
                  className="text-xs text-primary hover:text-primary/80 underline flex items-center gap-1"
                  data-testid="button-extract-retc"
                >
                  <FileText className="w-3 h-3" />
                  Ver extracto
                </button>
                <a 
                  href="https://retc.mma.gob.cl/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-white/60 hover:text-white underline flex items-center gap-1"
                  data-testid="link-retc"
                >
                  <ExternalLink className="w-3 h-3" />
                  Fuente
                </a>
              </div>
            </div>

            {/* ODS ONU */}
            <div className="bg-white/10 rounded-lg px-4 py-2 border border-white/20 text-center" data-testid="card-ods">
              <span className="text-white font-bold text-sm">ODS ONU</span>
              <p className="text-white/60 text-xs">Desarrollo Sostenible</p>
              <div className="flex gap-1 mt-2 justify-center">
                <button 
                  onClick={() => openExtract('ods')}
                  className="text-xs text-primary hover:text-primary/80 underline flex items-center gap-1"
                  data-testid="button-extract-ods"
                >
                  <FileText className="w-3 h-3" />
                  Ver extracto
                </button>
                <a 
                  href="https://sdgs.un.org/goals"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-white/60 hover:text-white underline flex items-center gap-1"
                  data-testid="link-ods"
                >
                  <ExternalLink className="w-3 h-3" />
                  Fuente
                </a>
              </div>
            </div>

            {/* GRANSIC */}
            <div className="bg-primary/20 rounded-lg px-4 py-2 border border-primary/30 text-center" data-testid="card-gransic">
              <span className="text-white font-bold text-sm">GRANSIC</span>
              <p className="text-white/60 text-xs">Entregamos tu informe</p>
              <div className="flex gap-1 mt-2 justify-center">
                <button 
                  onClick={() => openExtract('gransic')}
                  className="text-xs text-primary hover:text-primary/80 underline flex items-center gap-1"
                  data-testid="button-extract-gransic"
                >
                  <FileText className="w-3 h-3" />
                  Ver extracto
                </button>
                <a 
                  href="https://mma.gob.cl/ley-rep-lanzan-nueva-plataforma-para-que-sistemas-de-gestion-informen-el-cumplimiento-de-metas/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-white/60 hover:text-white underline flex items-center gap-1"
                  data-testid="link-gransic"
                >
                  <ExternalLink className="w-3 h-3" />
                  Fuente
                </a>
              </div>
            </div>

          </div>
        </div>
        
        <div className="pt-6 border-t border-white/20" data-testid="brand-attribution">
          <p className="text-white/70 text-sm">
            Una empresa de <span className="font-semibold text-white" data-testid="text-regira-brand">ReGira Innovación</span>
          </p>
        </div>
      </div>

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
