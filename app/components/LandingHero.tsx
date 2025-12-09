'use client'

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "./ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog"
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet"
import { Shield, Leaf, CheckCircle2, Award, BarChart3, Menu, ArrowRight, Globe, Phone, Mail, MapPin, Play, Star, Users, Clock, TrendingUp, FileText, Network, ShieldCheck, QrCode, Smartphone, Lock, FileCheck, Timer, Building2, Zap, Link2, Scan, Route, History, Flame, ExternalLink } from "lucide-react"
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

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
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
    { label: "Proceso", href: "#proceso" },
    { label: "Servicios", href: "#servicios" },
    { label: "Precios", href: "#precios" },
    { label: "Contacto", href: "#contacto" },
  ]
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      {/* Header - Clean & Minimal */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg shadow-sm border-b border-slate-200/50 dark:border-slate-800/50'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/sicrep-logo.png"
              alt="SICREP"
              className="h-10 w-auto"
              data-testid="img-sicrep-logo-header"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-10">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                data-testid={`link-nav-${item.label.toLowerCase()}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-4">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" size="sm" data-testid="button-login">
                Iniciar Sesión
              </Button>
            </Link>
            <Link href="/solicitar-certificacion">
              <Button 
                size="sm" 
                className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/25"
                data-testid="button-start-header"
              >
                Comenzar
              </Button>
            </Link>
          </div>

          {/* Mobile menu */}
          <div className="flex lg:hidden items-center gap-3">
            <ThemeToggle />
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <nav className="flex flex-col gap-6 mt-8">
                  {navItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-lg font-medium text-slate-700 dark:text-slate-300"
                      data-testid={`link-mobile-nav-${item.label.toLowerCase()}`}
                    >
                      {item.label}
                    </a>
                  ))}
                  <div className="pt-6 border-t border-slate-200 dark:border-slate-700 space-y-4">
                    <Link href="/login">
                      <Button variant="outline" className="w-full" data-testid="button-mobile-login">Iniciar Sesión</Button>
                    </Link>
                    <Link href="/solicitar-certificacion">
                      <Button className="w-full bg-emerald-600 hover:bg-emerald-700" data-testid="button-mobile-start">Comenzar</Button>
                    </Link>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Hero Section - Modern & Clean */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
        
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div 
            className="max-w-4xl mx-auto text-center"
            initial="initial"
            animate="animate"
            variants={staggerContainer}
          >
            {/* Badge */}
            <motion.div 
              variants={fadeInUp}
              className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-full px-4 py-2 mb-8"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                Ley 20.920 Chile · Cumplimiento 2024
              </span>
            </motion.div>

            {/* Main headline */}
            <motion.h1 
              variants={fadeInUp}
              className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-slate-900 dark:text-white mb-8"
            >
              Acreditación REP
              <span className="block text-emerald-600 dark:text-emerald-400">para Minería</span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p 
              variants={fadeInUp}
              className="text-xl lg:text-2xl text-slate-600 dark:text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed"
            >
              Certifica tu empresa en 15 días y accede al mercado de 
              <span className="font-semibold text-slate-900 dark:text-white"> BHP, Codelco y Antofagasta Minerals</span>
            </motion.p>

            {/* CTA Buttons */}
            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
            >
              <Link href="/solicitar-certificacion">
                <Button 
                  size="lg" 
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-lg px-8 py-6 shadow-xl shadow-emerald-500/30 transition-all hover:shadow-2xl hover:shadow-emerald-500/40 hover:-translate-y-0.5"
                  data-testid="button-start-certification"
                >
                  Solicitar Acreditación
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/presentacion">
                <Button 
                  size="lg" 
                  variant="outline"
                  className="text-lg px-8 py-6 border-2"
                  data-testid="button-view-presentation"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Ver Demo
                </Button>
              </Link>
            </motion.div>

            {/* Stats Row */}
            <motion.div 
              variants={fadeInUp}
              className="grid grid-cols-3 gap-8 max-w-2xl mx-auto"
            >
              <div className="text-center" data-testid="stat-providers">
                <div className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white" data-testid="text-stat-providers-value">500+</div>
                <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">Proveedores Acreditados</div>
              </div>
              <div className="text-center" data-testid="stat-days">
                <div className="text-4xl lg:text-5xl font-bold text-emerald-600" data-testid="text-stat-days-value">15</div>
                <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">Días Promedio</div>
              </div>
              <div className="text-center" data-testid="stat-compliance">
                <div className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white" data-testid="text-stat-compliance-value">100%</div>
                <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">Cumplimiento RETC</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Trust Badges - Logos */}
      <section className="py-16 border-y border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <p className="text-center text-sm font-medium text-slate-500 dark:text-slate-400 mb-10 uppercase tracking-wider">
            Reconocido por las principales mineras de Chile y Perú
          </p>
          <div className="flex flex-wrap gap-12 lg:gap-20 justify-center items-center" data-testid="trust-badges-container">
            {["BHP", "CODELCO", "AMSA", "Teck", "Anglo American"].map((company) => (
              <div
                key={company}
                className="text-2xl font-bold text-slate-300 dark:text-slate-600 hover:text-slate-400 dark:hover:text-slate-500 transition-colors"
                data-testid={`trust-badge-${company.toLowerCase().replace(' ', '-')}`}
              >
                {company}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section - Horizontal Timeline */}
      <section id="proceso" className="py-24 lg:py-32 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div 
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              Proceso de Acreditación
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              10 fases estructuradas con seguimiento en tiempo real
            </p>
          </motion.div>

          {/* Timeline */}
          <div className="relative" data-testid="phases-container">
            {/* Progress Line */}
            <div className="hidden lg:block absolute top-12 left-0 right-0 h-1 bg-gradient-to-r from-emerald-200 via-emerald-500 to-emerald-200 dark:from-emerald-900 dark:via-emerald-600 dark:to-emerald-900 rounded-full" />
            
            <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-4 lg:gap-2">
              {phases.map((phase, index) => (
                <motion.div 
                  key={phase.num} 
                  className="relative text-center group"
                  data-testid={`phase-${phase.num}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div 
                    className="relative z-10 w-14 h-14 lg:w-16 lg:h-16 mx-auto bg-emerald-600 group-hover:bg-emerald-500 text-white rounded-full flex items-center justify-center text-lg font-bold mb-4 shadow-lg shadow-emerald-500/20 transition-all group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-emerald-500/30"
                    data-testid={`phase-number-${phase.num}`}
                  >
                    {phase.num}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white" data-testid={`phase-title-${phase.num}`}>
                    {phase.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{phase.desc}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Blockchain Hero Section - NEW */}
      <section className="py-24 lg:py-32 bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-800 relative overflow-hidden">
        {/* Animated blockchain network background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-32 h-32 border-2 border-white rounded-full animate-pulse" />
          <div className="absolute top-1/3 right-1/4 w-24 h-24 border-2 border-white rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
          <div className="absolute bottom-1/4 left-1/3 w-28 h-28 border-2 border-white rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-6 py-2 mb-6">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <Network className="w-4 h-4 text-white" />
              <span className="text-white font-medium">Blockchain en Polygon · Inmutable y Verificable</span>
            </div>

            <h2 className="text-4xl lg:text-6xl font-bold text-white mb-6">
              Trazabilidad Total con<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-300">
                Blockchain + NFC
              </span>
            </h2>
            <p className="text-xl lg:text-2xl text-violet-100 max-w-3xl mx-auto leading-relaxed">
              Cada certificado, despacho y documento generado se registra en blockchain y puede verificarse instantáneamente con NFC o QR
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: Link2,
                title: "Registro Blockchain",
                desc: "Todos los certificados se registran automáticamente en Polygon con hash inmutable",
                stat: "100%"
              },
              {
                icon: Smartphone,
                title: "Verificación NFC",
                desc: "Tags NFC en productos permiten verificación instantánea con cualquier smartphone",
                stat: "<1seg"
              },
              {
                icon: Route,
                title: "Trazabilidad Completa",
                desc: "Seguimiento desde producción hasta entrega con eventos registrados en blockchain",
                stat: "24/7"
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="w-14 h-14 mx-auto mb-4 bg-white/20 rounded-xl flex items-center justify-center">
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-violet-200 text-sm mb-4">{feature.desc}</p>
                <div className="text-3xl font-bold text-emerald-300">{feature.stat}</div>
              </motion.div>
            ))}
          </div>

          {/* Live Demo Link */}
          <motion.div
            className="text-center mt-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            <Link href="/validate-nfc">
              <Button
                size="lg"
                className="bg-white text-violet-700 hover:bg-violet-50 text-lg px-8 py-6 shadow-2xl"
              >
                <Scan className="w-5 h-5 mr-2" />
                Probar Verificación NFC en Vivo
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="servicios" className="py-24 lg:py-32 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              Todo incluido
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Cumplimiento REP, sostenibilidad ESG y trazabilidad blockchain en una sola plataforma
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: "Acreditación REP",
                description: "Cumplimiento Ley 20.920, inscripción RETC automatizada, declaraciones anuales y certificado oficial con firma digital.",
                color: "emerald",
                link: "/solicitar-certificacion"
              },
              {
                icon: Leaf,
                title: "Sostenibilidad ESG",
                description: "Métricas ESG integradas, huella de carbono automática, criterios Copper Mark 2026 y reportes de sostenibilidad.",
                color: "blue",
                link: "/documentos-ejemplo"
              },
              {
                icon: BarChart3,
                title: "Trazabilidad Blockchain",
                description: "Verificación NFC/QR instantánea, registro inmutable en Polygon y seguimiento completo de certificados.",
                color: "violet",
                link: "/validate-nfc",
                highlight: true
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                className={`relative bg-white dark:bg-slate-800/50 rounded-2xl p-8 lg:p-10 border ${
                  feature.highlight
                    ? 'border-violet-400 dark:border-violet-600 shadow-xl shadow-violet-500/20'
                    : 'border-slate-200/50 dark:border-slate-700/50 hover:border-emerald-300 dark:hover:border-emerald-700'
                } transition-all hover:shadow-xl hover:-translate-y-1 group`}
                data-testid={`card-feature-${index + 1}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                {feature.highlight && (
                  <div className="absolute -top-3 -right-3 bg-violet-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    DESTACADO
                  </div>
                )}
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 ${
                  feature.color === 'emerald' ? 'bg-emerald-100 dark:bg-emerald-900/50' :
                  feature.color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/50' :
                  'bg-violet-100 dark:bg-violet-900/50'
                }`}>
                  <feature.icon className={`w-7 h-7 ${
                    feature.color === 'emerald' ? 'text-emerald-600' :
                    feature.color === 'blue' ? 'text-blue-600' :
                    'text-violet-600'
                  }`} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                  {feature.description}
                </p>
                <Link href={feature.link}>
                  <Button
                    variant="outline"
                    className={`w-full ${
                      feature.highlight
                        ? 'border-violet-500 text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-900/30'
                        : ''
                    }`}
                  >
                    {feature.highlight ? (
                      <>
                        <ExternalLink className="w-4 h-4 mr-1" />
                        Ver en Vivo
                      </>
                    ) : 'Más información →'}
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* NFC Technology Showcase - NEW */}
      <section className="py-24 lg:py-32 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 bg-violet-100 dark:bg-violet-900/30 border border-violet-300 dark:border-violet-700 rounded-full px-4 py-2 mb-6">
                <Smartphone className="w-5 h-5 text-violet-600" />
                <span className="text-sm font-medium text-violet-700 dark:text-violet-300">Tecnología NFC</span>
              </div>

              <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
                Cada Producto con<br />
                <span className="text-violet-600">Tag NFC Integrado</span>
              </h2>

              <p className="text-xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                Todos los productos certificados incluyen tag NFC que permite verificación instantánea sin aplicaciones adicionales. Solo acerca tu smartphone.
              </p>

              <div className="space-y-4 mb-8">
                {[
                  { icon: Timer, text: "Verificación en <1 segundo con cualquier smartphone" },
                  { icon: Lock, text: "Imposible de falsificar - Hash único en blockchain" },
                  { icon: Route, text: "Tracking completo: Origen → Transporte → Destino" },
                  { icon: History, text: "Historial completo de eventos y manipulaciones" }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-4 h-4 text-violet-600" />
                    </div>
                    <span className="text-slate-700 dark:text-slate-300">{item.text}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <Link href="/validate-nfc">
                  <Button size="lg" className="bg-violet-600 hover:bg-violet-700 text-white">
                    <Scan className="w-5 h-5 mr-2" />
                    Probar Escaneo NFC
                  </Button>
                </Link>
                <Link href="/documentos-ejemplo">
                  <Button size="lg" variant="outline">
                    <FileText className="w-5 h-5 mr-2" />
                    Ver Ejemplos PDF
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              className="relative"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              {/* NFC Visualization */}
              <div className="relative bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/50 dark:to-purple-950/50 rounded-3xl p-12 border-2 border-violet-200 dark:border-violet-800">
                {/* Animated phone */}
                <div className="relative mx-auto w-64 h-96 bg-slate-900 rounded-[3rem] shadow-2xl border-8 border-slate-800 overflow-hidden">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-8 bg-slate-800 rounded-b-3xl"></div>
                  <div className="mt-12 px-6">
                    <div className="bg-white rounded-2xl p-6 shadow-lg">
                      <div className="text-center mb-4">
                        <div className="w-16 h-16 mx-auto bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center animate-pulse">
                          <Smartphone className="w-8 h-8 text-white" />
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 text-center font-medium mb-2">Certificado Verificado</p>
                      <div className="text-center">
                        <div className="text-emerald-600 text-sm font-bold mb-1 flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          VÁLIDO
                        </div>
                        <div className="text-xs text-slate-500">Hash: 0x8f3a...</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Animated waves */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72">
                  <div className="absolute inset-0 border-4 border-violet-400 rounded-full animate-ping opacity-20"></div>
                  <div className="absolute inset-8 border-4 border-violet-400 rounded-full animate-ping opacity-40" style={{ animationDelay: '0.5s' }}></div>
                  <div className="absolute inset-16 border-4 border-violet-400 rounded-full animate-ping opacity-60" style={{ animationDelay: '1s' }}></div>
                </div>
              </div>

              {/* Stats badges */}
              <div className="absolute -top-6 -left-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg p-4 border border-slate-200 dark:border-slate-700">
                <div className="text-2xl font-bold text-violet-600">100K+</div>
                <div className="text-xs text-slate-500">Tags NFC activos</div>
              </div>
              <div className="absolute -bottom-6 -right-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg p-4 border border-slate-200 dark:border-slate-700">
                <div className="text-2xl font-bold text-emerald-600">99.9%</div>
                <div className="text-xs text-slate-500">Tasa de lectura</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Regulatory Compliance */}
      <section id="normativa" className="py-24 lg:py-32 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div 
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              Cumplimiento Normativo
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-400">
              Alineado con regulaciones chilenas e internacionales
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <motion.div
              className="bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/30 dark:to-slate-900 rounded-2xl p-8 lg:p-10 border border-emerald-200/50 dark:border-emerald-800/50"
              data-testid="card-ley-20920"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Ley 20.920</h3>
                  <p className="text-slate-600 dark:text-slate-400">Responsabilidad Extendida del Productor</p>
                </div>
                <Shield className="w-10 h-10 text-emerald-600" />
              </div>
              <ul className="space-y-3 text-slate-600 dark:text-slate-400 mb-6">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span>Inscripción RETC automatizada</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span>Declaraciones anuales preprocesadas</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span>Certificado oficial con QR verificable</span>
                </li>
              </ul>
              <Button 
                variant="outline" 
                onClick={() => openExtract('ley20920')}
                className="w-full border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/50"
                data-testid="button-view-ley-20920"
              >
                Ver extracto normativo
              </Button>
            </motion.div>

            <motion.div
              className="bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/30 dark:to-slate-900 rounded-2xl p-8 lg:p-10 border border-amber-200/50 dark:border-amber-800/50"
              data-testid="card-copper-mark"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Copper Mark 2026</h3>
                  <p className="text-slate-600 dark:text-slate-400">Producción Responsable de Cobre</p>
                </div>
                <Award className="w-10 h-10 text-amber-600" />
              </div>
              <ul className="space-y-3 text-slate-600 dark:text-slate-400 mb-6">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span>Criterios ESG integrados</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span>Trazabilidad completa de proveedores</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span>Preparado para requisitos 2026</span>
                </li>
              </ul>
              <Button 
                variant="outline" 
                onClick={() => openExtract('copperMark')}
                className="w-full border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/50"
                data-testid="button-view-copper-mark"
              >
                Ver criterios Copper Mark
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="precios" className="py-24 lg:py-32 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div 
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              Precios por País
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-400">
              Adaptado a regulaciones locales de Chile y Perú
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Plan Base */}
            <motion.div
              className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-lg"
              data-testid="pricing-base"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-slate-100 dark:bg-slate-700 p-6 text-center border-b border-slate-200 dark:border-slate-600">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">Plan Base</span>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">Acreditación REP</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm">Ley 20.920 - Cumplimiento básico</p>
              </div>
              <div className="p-8">
                <div className="text-center mb-8">
                  <div className="text-sm text-slate-500 dark:text-slate-400 mb-2">Desde</div>
                  <div className="text-4xl font-bold text-slate-900 dark:text-white">$590.000 <span className="text-lg font-normal">CLP</span></div>
                  <div className="text-slate-500 dark:text-slate-400">setup + $195.000 CLP/mes</div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">IVA incluido</div>
                </div>
                <ul className="space-y-4 mb-8">
                  {["Acreditación REP completa", "Inscripción RETC oficial", "Certificado con firma digital", "Mesa de ayuda 24/7", "Implementación en 5 días"].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/solicitar-certificacion">
                  <Button className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-slate-600 dark:hover:bg-slate-500" data-testid="button-pricing-base">
                    Solicitar Propuesta
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Plan Compliance+ */}
            <motion.div
              className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border-2 border-emerald-500 shadow-xl relative"
              data-testid="pricing-compliance"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                Recomendado
              </div>
              <div className="bg-emerald-600 p-6 text-center">
                <span className="text-sm font-medium text-emerald-100 uppercase tracking-wide">Plan Compliance+</span>
                <h3 className="text-2xl font-bold text-white mt-2">REP + Sostenibilidad</h3>
                <p className="text-emerald-100 text-sm">Copper Mark 2026 Ready</p>
              </div>
              <div className="p-8">
                <div className="text-center mb-8">
                  <div className="text-sm text-slate-500 dark:text-slate-400 mb-2">Desde</div>
                  <div className="text-4xl font-bold text-slate-900 dark:text-white">$905.000 <span className="text-lg font-normal">CLP</span></div>
                  <div className="text-slate-500 dark:text-slate-400">setup + $275.000 CLP/mes</div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">IVA incluido</div>
                </div>
                <ul className="space-y-4 mb-8">
                  {["Todo del Plan Base", "Certificación ESG completa", "Huella de carbono calculada", "Registro blockchain inmutable", "Preparación Copper Mark 2026", "Auditorías ISO 14001"].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/solicitar-certificacion?plan=compliance">
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" data-testid="button-pricing-compliance">
                    Solicitar Propuesta
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>

          <p className="text-center text-slate-500 dark:text-slate-400 mt-8">
            Precios válidos para Chile. Contáctenos para operaciones en Perú.
          </p>
        </div>
      </section>

      {/* Auditor Interno Section */}
      <section id="auditor" className="py-20 lg:py-28 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 bg-amber-100 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700 rounded-full px-4 py-2 mb-6">
                <Award className="w-4 h-4 text-amber-600" />
                <span className="text-sm font-medium text-amber-700 dark:text-amber-300">Requisito Obligatorio</span>
              </div>

              <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white mb-6">
                Auditor Interno REP
              </h2>

              <p className="text-lg text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                Para mantener la acreditación REP, su empresa debe contar con un <strong>Auditor Interno certificado</strong> que supervise el cumplimiento continuo de la Ley 20.920.
              </p>

              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-6 mb-6 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">OTEC Capacitadora</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Centro de Formación Acreditado SENCE</p>
                  </div>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  El curso es impartido por <strong>OTEC Sostenibilidad Chile</strong>, organismo técnico de capacitación certificado por SENCE, especializado en normativa ambiental y sistemas de gestión REP.
                </p>
              </div>

              <div className="flex gap-4">
                <Link href="/curso-auditor">
                  <Button className="bg-amber-600 hover:bg-amber-700 text-white" data-testid="button-curso-auditor">
                    Inscribir Auditor
                  </Button>
                </Link>
                <Link href="/contacto">
                  <Button variant="outline" data-testid="button-consultar-curso">
                    Consultar Fechas
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-8 border border-slate-200 dark:border-slate-700">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600" />
                  Temario del Curso (24 hrs)
                </h3>
                <ul className="space-y-3">
                  {[
                    "Marco legal Ley 20.920 y reglamentos",
                    "Sistema REP y categorías de productos",
                    "Declaración RETC y plazos",
                    "Auditoría interna: planificación y ejecución",
                    "No conformidades y acciones correctivas",
                    "Trazabilidad de embalajes y residuos",
                    "Documentación y registros obligatorios",
                    "Preparación para auditorías externas"
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-slate-600 dark:text-slate-400">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">24 hrs</div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">Duración</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">$180.000</div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">Por persona</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 lg:py-32 bg-gradient-to-br from-emerald-600 to-emerald-700 dark:from-emerald-800 dark:to-emerald-900">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
              ¿Listo para certificarte?
            </h2>
            <p className="text-xl text-emerald-100 mb-10 max-w-2xl mx-auto">
              Únete a más de 500 proveedores que ya venden a las principales mineras con acreditación REP oficial
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/solicitar-certificacion">
                <Button 
                  size="lg" 
                  className="bg-white text-emerald-700 hover:bg-emerald-50 text-lg px-8 py-6 shadow-xl"
                  data-testid="button-cta-final"
                >
                  Solicitar Acreditación
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/contacto">
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-2 border-white text-white hover:bg-white/10 text-lg px-8 py-6"
                  data-testid="button-contact-sales"
                >
                  Contactar Ventas
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contacto" className="bg-slate-900 dark:bg-slate-950 text-slate-400 py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div className="md:col-span-1">
              <img
                src="/sicrep-logo.png"
                alt="SICREP"
                className="h-10 w-auto mb-4 brightness-200"
                data-testid="img-sicrep-logo-footer"
              />
              <p className="text-sm leading-relaxed">
                Sistema Integral de Acreditación REP y Certificación de Sostenibilidad para proveedores locales del sector minero.
              </p>
            </div>

            {/* Services */}
            <div>
              <h4 className="font-semibold text-white mb-4">Servicios</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#servicios" className="hover:text-white transition-colors" data-testid="link-footer-acreditacion">Acreditación REP</a></li>
                <li><a href="#servicios" className="hover:text-white transition-colors" data-testid="link-footer-esg">Sostenibilidad ESG</a></li>
                <li><a href="#servicios" className="hover:text-white transition-colors" data-testid="link-footer-blockchain">Trazabilidad Blockchain</a></li>
                <li><a href="#servicios" className="hover:text-white transition-colors" data-testid="link-footer-retc">Reportes RETC</a></li>
              </ul>
            </div>

            {/* Regulatory */}
            <div>
              <h4 className="font-semibold text-white mb-4">Normativa</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#normativa" className="hover:text-white transition-colors" data-testid="link-footer-ley20920">Ley 20.920</a></li>
                <li><a href="#normativa" className="hover:text-white transition-colors" data-testid="link-footer-retc-chile">RETC Chile</a></li>
                <li><a href="#normativa" className="hover:text-white transition-colors" data-testid="link-footer-copper-mark">Copper Mark 2026</a></li>
                <li><a href="#normativa" className="hover:text-white transition-colors" data-testid="link-footer-iso">ISO 14001</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold text-white mb-4">Contacto</h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-emerald-500" />
                  <a href="mailto:acreditacion@sicrep.com" className="hover:text-white transition-colors" data-testid="link-footer-email">
                    acreditacion@sicrep.com
                  </a>
                </li>
                <li className="flex items-center gap-3" data-testid="text-footer-phone">
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <span>+56 2 2345 6789</span>
                </li>
                <li className="flex items-center gap-3" data-testid="text-footer-location">
                  <MapPin className="w-4 h-4 text-emerald-500" />
                  <span>Santiago, Chile</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm" data-testid="text-footer-copyright">© 2024 SICREP. Todos los derechos reservados.</p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="hover:text-white transition-colors" data-testid="link-footer-terms">Términos de Uso</a>
              <a href="#" className="hover:text-white transition-colors" data-testid="link-footer-privacy">Política de Privacidad</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Regulatory Extract Dialog */}
      <Dialog open={!!selectedExtract} onOpenChange={() => setSelectedExtract(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">{currentExtract?.title}</DialogTitle>
            <DialogDescription>
              <a
                href={currentExtract?.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                data-testid="link-dialog-official-doc"
              >
                Ver documento oficial completo →
              </a>
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 p-6 bg-slate-50 dark:bg-slate-900 rounded-lg">
            <pre className="text-sm whitespace-pre-wrap font-mono text-slate-700 dark:text-slate-300">
              {currentExtract?.extract}
            </pre>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default LandingHero
