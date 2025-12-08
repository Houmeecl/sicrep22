'use client'

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { motion, useInView } from "framer-motion"
import { Button } from "./ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog"
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet"
import { Shield, Leaf, LogIn, Presentation, ExternalLink, FileText, CheckCircle2, Award, BarChart3, Menu, X } from "lucide-react"
import ThemeToggle from '@/app/components/ThemeToggle'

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
}

type ExtractKey = keyof typeof regulatoryExtracts

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  useEffect(() => {
    if (isInView) {
      const duration = 2000
      const steps = 60
      const increment = value / steps
      let current = 0
      const timer = setInterval(() => {
        current += increment
        if (current >= value) {
          setCount(value)
          clearInterval(timer)
        } else {
          setCount(Math.floor(current))
        }
      }, duration / steps)
      return () => clearInterval(timer)
    }
  }, [isInView, value])

  return (
    <span ref={ref}>
      {count}{suffix}
    </span>
  )
}

export function LandingHero() {
  const [selectedExtract, setSelectedExtract] = useState<ExtractKey | null>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const openExtract = (key: ExtractKey) => {
    setSelectedExtract(key)
  }

  const currentExtract = selectedExtract ? regulatoryExtracts[selectedExtract] : null

  const navItems = [
    { label: "Servicios", href: "#servicios" },
    { label: "Precios", href: "#precios" },
    { label: "Normativa", href: "#normativa" },
    { label: "Contacto", href: "#contacto" },
  ]
  
  return (
    <div className="relative">
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? 'bg-slate-900/95 backdrop-blur-md shadow-lg py-3' 
            : 'bg-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img 
              src="/sicrep-logo.png" 
              alt="SICREP" 
              className="h-10 w-auto"
              data-testid="img-sicrep-logo-header"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-white/70 hover:text-white transition-colors"
                data-testid={`link-nav-${item.label.toLowerCase()}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="text-white/70 hover:text-white">
              <ThemeToggle />
            </div>

            <Link href="/login" className="hidden md:block">
              <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10" data-testid="button-login-header">
                <LogIn className="w-4 h-4 mr-2" />
                Ingresar
              </Button>
            </Link>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" className="text-white" data-testid="button-mobile-menu">
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-slate-900 border-slate-800">
                <div className="flex flex-col gap-6 pt-8">
                  {navItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-lg font-medium text-white/80 hover:text-white"
                      data-testid={`link-mobile-nav-${item.label.toLowerCase()}`}
                    >
                      {item.label}
                    </a>
                  ))}
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-emerald-500 hover:bg-emerald-600" data-testid="button-login-mobile">
                      <LogIn className="w-4 h-4 mr-2" />
                      Ingresar
                    </Button>
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('/hero-bg.png')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/70 via-slate-900/60 to-slate-900/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/20 to-transparent" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 pt-24 pb-16">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-block mb-8"
            >
              <img 
                src="/sicrep-logo.png" 
                alt="SICREP - Sistema Integral de Certificación REP" 
                className="h-32 md:h-44 w-auto mx-auto drop-shadow-[0_0_60px_rgba(34,197,94,0.4)]"
                data-testid="img-sicrep-logo"
              />
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-5 py-2 mb-8 backdrop-blur-sm"
            >
              <Shield className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium text-emerald-300">Acreditación Oficial bajo Ley 20.920</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight tracking-tight"
            >
              Acreditación REP para
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-green-300 to-emerald-400">
                Proveedores Locales
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="text-xl md:text-2xl text-white/80 max-w-3xl mx-auto mb-4"
            >
              Cumple con la Ley 20.920 y vende a BHP, Codelco y Antofagasta Minerals
            </motion.p>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="text-base text-white/50 max-w-2xl mx-auto mb-10"
            >
              Plataforma especializada en acreditación REP + sostenibilidad para proveedores con menos de 300kg de embalaje anual
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="flex flex-wrap gap-4 justify-center"
            >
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
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="grid grid-cols-3 gap-8 max-w-3xl mx-auto mt-20"
          >
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                <AnimatedCounter value={500} suffix="+" />
              </div>
              <div className="text-sm text-white/50">Proveedores Locales Acreditados</div>
            </div>
            <div className="text-center border-x border-white/10 px-4">
              <div className="text-4xl md:text-5xl font-bold text-emerald-400 mb-2">
                <AnimatedCounter value={15} />
              </div>
              <div className="text-sm text-white/50">Días promedio</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                <AnimatedCounter value={100} suffix="%" />
              </div>
              <div className="text-sm text-white/50">Cumplimiento Legal</div>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <div className="w-1.5 h-3 bg-white/50 rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      <section id="servicios" className="py-24 px-6 bg-slate-900">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              ¿Por qué SICREP?
            </h2>
            <p className="text-lg text-white/60 max-w-2xl mx-auto">
              Diseñado específicamente para proveedores locales de minería
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: "Acreditación REP",
                description: "Cumple con la Ley 20.920 aunque estés exento de metas. Obtén tu certificado oficial.",
                color: "emerald"
              },
              {
                icon: Leaf,
                title: "Sostenibilidad ESG",
                description: "Métricas ESG, huella de carbono y certificaciones Copper Mark listas para 2026.",
                color: "green"
              },
              {
                icon: BarChart3,
                title: "Trazabilidad Blockchain",
                description: "Verificación NFC/QR y registro inmutable en blockchain para cada certificado.",
                color: "teal"
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 hover:border-emerald-500/30 transition-all duration-300"
                data-testid={`card-feature-${index + 1}`}
              >
                <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-500/30 transition-colors">
                  <feature.icon className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-white/60 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 bg-slate-950/50">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <p className="text-sm text-white/40 uppercase tracking-wider mb-8">
              Vende a las principales mineras de Chile
            </p>
            <div className="flex flex-wrap gap-12 justify-center items-center">
              {["BHP", "CODELCO", "AMSA", "Teck", "Anglo American"].map((company, index) => (
                <motion.div
                  key={company}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="text-2xl md:text-3xl font-bold text-white/40 hover:text-white/70 transition-colors cursor-default"
                >
                  {company}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section id="normativa" className="py-24 px-6 bg-slate-900">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Cumplimiento Normativo
            </h2>
            <p className="text-lg text-white/60">
              Te ayudamos a cumplir con todas las exigencias regulatorias
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-emerald-900/40 to-emerald-950/40 border border-emerald-500/20 rounded-2xl p-8 hover:border-emerald-500/40 transition-all" 
              data-testid="card-ley-20920"
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">Ley 20.920</h3>
                  <p className="text-sm text-white/60">Responsabilidad Extendida del Productor</p>
                </div>
                <div className="w-14 h-14 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                  <Shield className="w-7 h-7 text-emerald-400" />
                </div>
              </div>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center gap-3 text-white/70">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  Inscripción RETC automatizada
                </li>
                <li className="flex items-center gap-3 text-white/70">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  Declaración anual de embalajes
                </li>
                <li className="flex items-center gap-3 text-white/70">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  Trazabilidad completa
                </li>
              </ul>
              <button 
                onClick={() => openExtract('ley20920')}
                className="text-emerald-400 hover:text-emerald-300 flex items-center gap-2 font-medium transition-colors"
                data-testid="button-extract-ley-20920"
              >
                <FileText className="w-5 h-5" />
                Ver extracto de la ley
              </button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-amber-900/40 to-amber-950/40 border border-amber-500/20 rounded-2xl p-8 hover:border-amber-500/40 transition-all" 
              data-testid="card-copper-mark"
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">Copper Mark 2026</h3>
                  <p className="text-sm text-white/60">Producción Responsable de Cobre</p>
                </div>
                <div className="w-14 h-14 bg-amber-500/20 rounded-xl flex items-center justify-center">
                  <Award className="w-7 h-7 text-amber-400" />
                </div>
              </div>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center gap-3 text-white/70">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  Criterios ESG verificados
                </li>
                <li className="flex items-center gap-3 text-white/70">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  Economía circular
                </li>
                <li className="flex items-center gap-3 text-white/70">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  Requisito 2026 para proveedores
                </li>
              </ul>
              <button 
                onClick={() => openExtract('copperMark')}
                className="text-amber-400 hover:text-amber-300 flex items-center gap-2 font-medium transition-colors"
                data-testid="button-extract-copper-mark"
              >
                <FileText className="w-5 h-5" />
                Ver requisitos
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="precios" className="py-24 px-6 bg-slate-950">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Comienza tu acreditación hoy
            </h2>
            <p className="text-lg text-white/60 mb-12">
              Proceso 100% online. Certificado oficial en 15 días.
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-gradient-to-br from-emerald-900/50 via-emerald-800/30 to-emerald-900/50 border-2 border-emerald-500/30 rounded-3xl p-10 mb-8 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-green-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative z-10">
              <div className="flex flex-wrap gap-8 justify-center items-center mb-8">
                <div className="text-center">
                  <div className="text-5xl md:text-6xl font-bold text-white">15 UF</div>
                  <div className="text-white/50 mt-2">Pago inicial</div>
                </div>
                <div className="text-5xl text-white/20">+</div>
                <div className="text-center">
                  <div className="text-5xl md:text-6xl font-bold text-emerald-400">5 UF</div>
                  <div className="text-white/50 mt-2">Mensual</div>
                </div>
              </div>
              
              <p className="text-white/40 mb-8 max-w-lg mx-auto">
                Incluye: Acreditación REP, certificados digitales, reportes RETC, trazabilidad blockchain y soporte dedicado
              </p>
              
              <Link href="/solicitar-certificacion">
                <Button 
                  size="lg" 
                  className="bg-emerald-500 hover:bg-emerald-600 text-white text-xl px-12 py-7 rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all hover:scale-[1.02]"
                  data-testid="button-start-certification-cta"
                >
                  Comenzar Ahora
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <footer id="contacto" className="py-16 px-6 border-t border-white/10 bg-slate-950">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <img 
                src="/sicrep-logo.png" 
                alt="SICREP" 
                className="h-10 w-auto mb-4 opacity-80"
              />
              <p className="text-white/40 text-sm leading-relaxed">
                Sistema Integral de Certificación REP para proveedores locales de minería.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Servicios</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-white/50 hover:text-white text-sm transition-colors" data-testid="link-footer-acreditacion">Acreditación REP</a></li>
                <li><a href="#" className="text-white/50 hover:text-white text-sm transition-colors" data-testid="link-footer-esg">Certificación ESG</a></li>
                <li><a href="#" className="text-white/50 hover:text-white text-sm transition-colors" data-testid="link-footer-trazabilidad">Trazabilidad</a></li>
                <li><a href="#" className="text-white/50 hover:text-white text-sm transition-colors" data-testid="link-footer-retc">Reportes RETC</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-white/50 hover:text-white text-sm transition-colors" data-testid="link-footer-terms">Términos de uso</a></li>
                <li><a href="#" className="text-white/50 hover:text-white text-sm transition-colors" data-testid="link-footer-privacy">Política de privacidad</a></li>
                <li><a href="#" className="text-white/50 hover:text-white text-sm transition-colors" data-testid="link-footer-law">Ley 20.920</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Contacto</h4>
              <ul className="space-y-2">
                <li className="text-white/50 text-sm">acreditacion@sicrep.com</li>
                <li className="text-white/50 text-sm">Santiago, Chile</li>
                <li className="text-white/50 text-sm">Lima, Perú</li>
              </ul>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/10">
            <p className="text-white/40 text-sm">
              © 2025 SICREP. Una empresa de <span className="text-white/60 font-medium" data-testid="text-regira-brand">ReGira Innovación</span>
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-white/40 hover:text-white transition-colors" data-testid="link-social-twitter">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
              </a>
              <a href="#" className="text-white/40 hover:text-white transition-colors" data-testid="link-social-linkedin">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>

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
                    data-testid="link-external-document"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Ver documento completo
                  </a>
                  <Button variant="outline" onClick={() => setSelectedExtract(null)} data-testid="button-close-dialog">
                    Cerrar
                  </Button>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  )
}
