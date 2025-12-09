'use client'

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "./ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog"
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet"
import { Shield, Leaf, LogIn, FileText, CheckCircle2, Award, BarChart3, Menu, ArrowRight, Globe, Phone, Mail, MapPin } from "lucide-react"
import ThemeToggle from './ThemeToggle'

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

const phases = [
  { num: 1, title: "Solicitud", desc: "Registro inicial" },
  { num: 2, title: "Pago", desc: "Confirmación" },
  { num: 3, title: "Documentación", desc: "Revisión documental" },
  { num: 4, title: "Evaluación", desc: "Análisis preliminar" },
  { num: 5, title: "Visita", desc: "Inspección terreno" },
  { num: 6, title: "Análisis", desc: "Cumplimiento" },
  { num: 7, title: "Dictamen", desc: "Técnico" },
  { num: 8, title: "Comité", desc: "Aprobación" },
  { num: 9, title: "Certificado", desc: "Emisión" },
  { num: 10, title: "Seguimiento", desc: "Continuo" },
]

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
    { label: "Proceso", href: "#proceso" },
    { label: "Servicios", href: "#servicios" },
    { label: "Precios", href: "#precios" },
    { label: "Contacto", href: "#contacto" },
  ]
  
  return (
    <div className="bg-white dark:bg-slate-950">
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-white dark:bg-slate-900 shadow-sm border-b border-slate-200 dark:border-slate-800'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/sicrep-logo.png"
              alt="SICREP"
              className="h-9 w-auto"
              data-testid="img-sicrep-logo-header"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  isScrolled 
                    ? 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white' 
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
                data-testid={`link-nav-${item.label.toLowerCase()}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <Link href="/login" className="hidden md:block">
              <Button variant="outline" size="sm" data-testid="button-login-header">
                <LogIn className="w-4 h-4 mr-2" />
                Ingresar
              </Button>
            </Link>

            <Link href="/solicitar-certificacion" className="hidden md:block">
              <Button size="sm" className="bg-[#1a5f2a] hover:bg-[#145023] text-white" data-testid="button-start-header">
                Solicitar
              </Button>
            </Link>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <div className="flex flex-col gap-4 pt-8">
                  {navItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-base font-medium text-slate-700 dark:text-slate-300 hover:text-[#1a5f2a] py-2"
                      data-testid={`link-mobile-nav-${item.label.toLowerCase()}`}
                    >
                      {item.label}
                    </a>
                  ))}
                  <hr className="my-2 border-slate-200 dark:border-slate-700" />
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full" data-testid="button-login-mobile">
                      <LogIn className="w-4 h-4 mr-2" />
                      Ingresar
                    </Button>
                  </Link>
                  <Link href="/solicitar-certificacion" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-[#1a5f2a] hover:bg-[#145023]" data-testid="button-start-mobile">
                      Solicitar Acreditación
                    </Button>
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Hero - 2 Column Layout */}
      <section className="pt-24 pb-16 lg:pt-32 lg:pb-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Column - Content */}
            <div>
              <div className="inline-flex items-center gap-2 bg-[#1a5f2a]/10 dark:bg-[#1a5f2a]/20 border border-[#1a5f2a]/20 rounded-full px-4 py-1.5 mb-6">
                <Shield className="w-4 h-4 text-[#1a5f2a]" />
                <span className="text-sm font-medium text-[#1a5f2a]">Ley 20.920 Chile</span>
              </div>
              
              <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6 leading-tight">
                Acreditación REP para
                <span className="text-[#1a5f2a]"> Proveedores Locales</span>
              </h1>

              <p className="text-lg text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                Cumple con la Ley 20.920 y accede al mercado de BHP, Codelco y Antofagasta Minerals.
              </p>
              
              <p className="text-base text-slate-500 dark:text-slate-500 mb-8">
                Especializado en proveedores con menos de 300kg de embalaje anual.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <Link href="/solicitar-certificacion">
                  <Button size="lg" className="bg-[#1a5f2a] hover:bg-[#145023] text-white" data-testid="button-start-certification">
                    Solicitar Acreditación
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/presentacion">
                  <Button size="lg" variant="outline" data-testid="button-view-presentation">
                    Ver Demostración
                  </Button>
                </Link>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-200 dark:border-slate-800">
                <div data-testid="stat-providers">
                  <div className="text-3xl font-bold text-slate-900 dark:text-white" data-testid="text-stat-providers-value">500+</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">Proveedores Acreditados</div>
                </div>
                <div data-testid="stat-days">
                  <div className="text-3xl font-bold text-[#1a5f2a]" data-testid="text-stat-days-value">15</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">Días Promedio</div>
                </div>
                <div data-testid="stat-compliance">
                  <div className="text-3xl font-bold text-slate-900 dark:text-white" data-testid="text-stat-compliance-value">100%</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">Cumplimiento</div>
                </div>
              </div>
            </div>

            {/* Right Column - Image */}
            <div className="relative">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img 
                  src="/hero-bg.png" 
                  alt="Operación Minera"
                  className="w-full h-full object-cover"
                  data-testid="img-hero"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              
              {/* Floating Badge */}
              <div className="absolute -bottom-4 -left-4 bg-white dark:bg-slate-900 rounded-xl shadow-lg p-4 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#1a5f2a]/10 rounded-lg flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-[#1a5f2a]" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Copper Mark 2026</div>
                    <div className="text-xs text-slate-500">Listo para cumplir</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-10 border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-6">
            Acreditación reconocida por las principales mineras
          </p>
          <div className="flex flex-wrap gap-8 lg:gap-16 justify-center items-center" data-testid="trust-badges-container">
            {["BHP", "CODELCO", "AMSA", "Teck", "Anglo American"].map((company, index) => (
              <div
                key={company}
                className="text-xl font-semibold text-slate-400 dark:text-slate-500"
                data-testid={`trust-badge-${company.toLowerCase().replace(' ', '-')}`}
              >
                {company}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works - 10 Phases */}
      <section id="proceso" className="py-20 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
              Proceso de Acreditación REP
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              10 fases estructuradas para obtener tu certificación oficial
            </p>
          </div>

          <div className="relative">
            {/* Progress Line */}
            <div className="hidden lg:block absolute top-8 left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-700" />
            
            <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-4" data-testid="phases-container">
              {phases.map((phase, index) => (
                <div key={phase.num} className="relative text-center" data-testid={`phase-${phase.num}`}>
                  <div className="relative z-10 w-16 h-16 mx-auto bg-[#1a5f2a] text-white rounded-full flex items-center justify-center text-lg font-bold mb-3" data-testid={`phase-number-${phase.num}`}>
                    {phase.num}
                  </div>
                  <div className="text-sm font-medium text-slate-900 dark:text-white" data-testid={`phase-title-${phase.num}`}>{phase.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{phase.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="servicios" className="py-20 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
              Servicios Incluidos
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Todo lo necesario para cumplir con la normativa REP y ESG
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: "Acreditación REP",
                description: "Cumplimiento Ley 20.920, inscripción RETC automatizada, declaraciones anuales y certificado oficial.",
              },
              {
                icon: Leaf,
                title: "Sostenibilidad ESG",
                description: "Métricas ESG, huella de carbono, criterios Copper Mark 2026 y reportes de sostenibilidad.",
              },
              {
                icon: BarChart3,
                title: "Trazabilidad",
                description: "Verificación NFC/QR, registro blockchain inmutable y seguimiento de certificados.",
              }
            ].map((feature, index) => (
              <div
                key={feature.title}
                className="bg-white dark:bg-slate-800 rounded-xl p-8 border border-slate-200 dark:border-slate-700 hover:border-[#1a5f2a]/50 transition-colors"
                data-testid={`card-feature-${index + 1}`}
              >
                <div className="w-12 h-12 bg-[#1a5f2a]/10 rounded-xl flex items-center justify-center mb-5">
                  <feature.icon className="w-6 h-6 text-[#1a5f2a]" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regulatory Compliance */}
      <section id="normativa" className="py-20 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
              Cumplimiento Normativo
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Alineado con regulaciones chilenas e internacionales
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div
              className="bg-white dark:bg-slate-900 rounded-xl p-8 border border-slate-200 dark:border-slate-700"
              data-testid="card-ley-20920"
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Ley 20.920</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Responsabilidad Extendida del Productor</p>
                </div>
                <div className="w-12 h-12 bg-[#1a5f2a]/10 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-[#1a5f2a]" />
                </div>
              </div>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-[#1a5f2a] shrink-0" />
                  Inscripción RETC automatizada
                </li>
                <li className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-[#1a5f2a] shrink-0" />
                  Declaración anual de embalajes
                </li>
                <li className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-[#1a5f2a] shrink-0" />
                  Trazabilidad completa
                </li>
              </ul>
              <button
                onClick={() => openExtract('ley20920')}
                className="text-[#1a5f2a] hover:text-[#145023] flex items-center gap-2 font-medium text-sm"
                data-testid="button-extract-ley-20920"
              >
                <FileText className="w-4 h-4" />
                Ver extracto de la ley
              </button>
            </div>

            <div
              className="bg-white dark:bg-slate-900 rounded-xl p-8 border border-slate-200 dark:border-slate-700"
              data-testid="card-copper-mark"
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Copper Mark 2026</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Producción Responsable de Cobre</p>
                </div>
                <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6 text-amber-600" />
                </div>
              </div>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0" />
                  Criterios ESG verificados
                </li>
                <li className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0" />
                  Economía circular
                </li>
                <li className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0" />
                  Requisitos 2026
                </li>
              </ul>
              <button
                onClick={() => openExtract('copperMark')}
                className="text-amber-600 hover:text-amber-700 flex items-center gap-2 font-medium text-sm"
                data-testid="button-extract-copper-mark"
              >
                <FileText className="w-4 h-4" />
                Ver criterios Copper Mark
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing - Chile/Peru */}
      <section id="precios" className="py-20 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
              Precios por País
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Operación dual Chile y Perú
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Chile */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-8 border-2 border-[#1a5f2a]" data-testid="card-pricing-chile">
              <div className="flex items-center gap-3 mb-6">
                <Globe className="w-6 h-6 text-[#1a5f2a]" />
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Chile</h3>
              </div>
              <div className="mb-6">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Acreditación REP Base</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-900 dark:text-white">15 UF</span>
                  <span className="text-slate-500">inicial</span>
                </div>
                <div className="text-slate-600 dark:text-slate-400">+ 5 UF/mes</div>
              </div>
              <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Add-on Sostenibilidad</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-[#1a5f2a]">+8 UF</span>
                  <span className="text-slate-500">inicial + 2 UF/mes</span>
                </div>
              </div>
            </div>

            {/* Peru */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-8 border border-slate-200 dark:border-slate-700" data-testid="card-pricing-peru">
              <div className="flex items-center gap-3 mb-6">
                <Globe className="w-6 h-6 text-red-600" />
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Perú</h3>
              </div>
              <div className="mb-6">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Acreditación REP Base</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-900 dark:text-white">500 PEN</span>
                  <span className="text-slate-500">inicial</span>
                </div>
                <div className="text-slate-600 dark:text-slate-400">+ 150 PEN/mes</div>
              </div>
              <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Add-on Sostenibilidad</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-red-600">+300 PEN</span>
                  <span className="text-slate-500">inicial + 75 PEN/mes</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-10">
            <Link href="/solicitar-certificacion">
              <Button size="lg" className="bg-[#1a5f2a] hover:bg-[#145023] text-white" data-testid="button-cta-pricing">
                Comenzar Acreditación
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contacto" className="bg-slate-900 dark:bg-black text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div>
              <img
                src="/sicrep-logo.png"
                alt="SICREP"
                className="h-10 w-auto mb-4"
                data-testid="img-sicrep-logo-footer"
              />
              <p className="text-slate-400 text-sm leading-relaxed">
                Sistema Integral de Acreditación REP y Certificación de Sostenibilidad para proveedores locales.
              </p>
            </div>

            {/* Services */}
            <div>
              <h4 className="font-semibold text-white mb-4">Servicios</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors" data-testid="link-footer-acreditacion">Acreditación REP</a></li>
                <li><a href="#" className="hover:text-white transition-colors" data-testid="link-footer-sostenibilidad">Sostenibilidad ESG</a></li>
                <li><a href="#" className="hover:text-white transition-colors" data-testid="link-footer-trazabilidad">Trazabilidad Blockchain</a></li>
                <li><a href="#" className="hover:text-white transition-colors" data-testid="link-footer-reportes">Reportes RETC</a></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors" data-testid="link-footer-terminos">Términos de Servicio</a></li>
                <li><a href="#" className="hover:text-white transition-colors" data-testid="link-footer-privacidad">Política de Privacidad</a></li>
                <li><a href="https://www.bcn.cl/leychile/navegar?idNorma=1090894" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" data-testid="link-footer-ley20920">Ley 20.920</a></li>
                <li><a href="https://coppermark.org" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" data-testid="link-footer-coppermark">Copper Mark</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold text-white mb-4">Contacto</h4>
              <ul className="space-y-3 text-sm text-slate-400">
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <a href="mailto:acreditacion@sicrep.com" className="hover:text-white transition-colors" data-testid="link-footer-email">acreditacion@sicrep.com</a>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>+56 2 2345 6789</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5" />
                  <span>Santiago, Chile</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-500">
              © 2025 SICREP. Todos los derechos reservados.
            </p>
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span>Chile</span>
              <span>•</span>
              <span>Perú</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Regulatory Extract Dialog */}
      <Dialog open={!!selectedExtract} onOpenChange={() => setSelectedExtract(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="dialog-extract">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white" data-testid="dialog-extract-title">
              {currentExtract?.title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Extracto normativo oficial
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-4 rounded-lg font-mono leading-relaxed" data-testid="dialog-extract-content">
              {currentExtract?.extract}
            </pre>
            {currentExtract?.url && (
              <a
                href={currentExtract.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-4 text-[#1a5f2a] hover:text-[#145023] font-medium text-sm"
                data-testid="link-extract-source"
              >
                <FileText className="w-4 h-4" />
                Ver documento oficial
              </a>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
