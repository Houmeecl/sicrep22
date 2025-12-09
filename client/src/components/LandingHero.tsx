import React, { useState, useEffect, useRef } from "react"
import { Link } from "wouter"
import { motion, useScroll, useTransform } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Shield,
  Leaf,
  CheckCircle2,
  Award,
  BarChart3,
  ArrowRight,
  Sparkles,
  Zap,
  TrendingUp,
  Package,
  FileCheck,
  ChevronDown,
  Star,
  Wifi,
  Menu,
  Mail,
  Phone,
  MapPin,
  Users,
  FileText,
  ClipboardCheck,
  Search,
  Eye,
  CheckSquare,
  Calendar,
  Clock,
  ArrowDownRight
} from "lucide-react"
import ThemeToggle from './ThemeToggle'
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

// Particle system using canvas
const ParticleCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Particle class
    class Particle {
      x: number
      y: number
      size: number
      speedX: number
      speedY: number
      color: string

      constructor() {
        this.x = Math.random() * canvas.width
        this.y = Math.random() * canvas.height
        this.size = Math.random() * 3 + 1
        this.speedX = Math.random() * 0.5 - 0.25
        this.speedY = Math.random() * 0.5 - 0.25
        // Green/emerald theme colors
        const colors = ['rgba(16, 185, 129, 0.3)', 'rgba(5, 150, 105, 0.2)', 'rgba(6, 182, 212, 0.2)']
        this.color = colors[Math.floor(Math.random() * colors.length)]
      }

      update() {
        this.x += this.speedX
        this.y += this.speedY

        // Wrap around edges
        if (this.x > canvas.width) this.x = 0
        if (this.x < 0) this.x = canvas.width
        if (this.y > canvas.height) this.y = 0
        if (this.y < 0) this.y = canvas.height
      }

      draw() {
        if (!ctx) return
        ctx.fillStyle = this.color
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Create particles
    const particleCount = 80
    const particles: Particle[] = []
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle())
    }

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update and draw particles
      particles.forEach(particle => {
        particle.update()
        particle.draw()
      })

      // Connect nearby particles
      particles.forEach((p1, i) => {
        particles.slice(i + 1).forEach(p2 => {
          const dx = p1.x - p2.x
          const dy = p1.y - p2.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < 120) {
            ctx.beginPath()
            ctx.strokeStyle = `rgba(16, 185, 129, ${0.1 * (1 - distance / 120)})`
            ctx.lineWidth = 1
            ctx.moveTo(p1.x, p1.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.stroke()
          }
        })
      })

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ opacity: 0.4 }}
    />
  )
}

const stats = [
  { value: "500+", label: "Proveedores Acreditados", icon: Users },
  { value: "15", label: "Días Promedio", icon: FileCheck },
  { value: "100%", label: "Cumplimiento REP", icon: CheckCircle2 },
  { value: "24/7", label: "Trazabilidad NFC", icon: Zap },
]

const features = [
  {
    icon: Shield,
    title: "Acreditación REP Oficial",
    description: "Cumplimiento Ley 20.920 para proveedores < 300kg/año con inscripción RETC automatizada",
    gradient: "from-emerald-500 to-teal-600",
    price: "15 UF setup"
  },
  {
    icon: Leaf,
    title: "Certificación ESG",
    description: "Métricas de sostenibilidad, Carbon Footprint ISO 14067 y preparación Copper Mark 2026",
    gradient: "from-green-500 to-emerald-600",
    price: "Incluido en Compliance+"
  },
  {
    icon: Wifi,
    title: "Trazabilidad Blockchain + NFC",
    description: "Seguimiento completo con registro inmutable en Polygon y verificación NFC instantánea",
    gradient: "from-violet-500 to-purple-600",
    price: "Verificación <1 seg",
    highlight: true
  },
]

// Enhanced certification flow with detailed steps
const certificationFlow = [
  {
    phase: "Inicio",
    steps: [
      { id: 1, title: "Solicitud Inicial", desc: "Registro y documentación básica", icon: FileText, duration: "1 día" },
      { id: 2, title: "Pago", desc: "Confirmación y facturación", icon: CheckSquare, duration: "1 día" },
    ]
  },
  {
    phase: "Evaluación",
    steps: [
      { id: 3, title: "Revisión Documental", desc: "Análisis de documentación", icon: Search, duration: "2-3 días" },
      { id: 4, title: "Evaluación Preliminar", desc: "Verificación de requisitos", icon: ClipboardCheck, duration: "2 días" },
      { id: 5, title: "Visita Técnica", desc: "Inspección en terreno", icon: Eye, duration: "1 día" },
    ]
  },
  {
    phase: "Análisis",
    steps: [
      { id: 6, title: "Análisis de Cumplimiento", desc: "Evaluación de resultados", icon: BarChart3, duration: "2 días" },
      { id: 7, title: "Dictamen Técnico", desc: "Informe de evaluación", icon: FileCheck, duration: "1 día" },
    ]
  },
  {
    phase: "Certificación",
    steps: [
      { id: 8, title: "Comité de Certificación", desc: "Revisión final", icon: Users, duration: "1 día" },
      { id: 9, title: "Emisión Certificado", desc: "Certificado oficial REP", icon: Award, duration: "1 día" },
      { id: 10, title: "Seguimiento", desc: "Monitoreo continuo", icon: Calendar, duration: "Continuo" },
    ]
  }
]

export default function LandingHero() {
  const [isVisible, setIsVisible] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 300], [1, 0])
  const scale = useTransform(scrollY, [0, 300], [1, 0.95])

  useEffect(() => {
    setIsVisible(true)
  }, [])

  const navItems = [
    { label: "Proceso", href: "#proceso" },
    { label: "Servicios", href: "#servicios" },
    { label: "Auditoría", href: "#auditoria" },
    { label: "Precios", href: "#precios" },
    { label: "Contacto", href: "#contacto" },
  ]

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated Canvas Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-emerald-500/5 dark:to-emerald-500/10">
        <ParticleCanvas />
      </div>

      {/* Gradient orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

      <motion.div style={{ opacity, scale }} className="relative z-10">
        {/* Navigation */}
        <motion.nav
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="container mx-auto px-4 py-6"
        >
          <div className="flex items-center justify-between">
            <Link href="/">
              <a className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <span className="font-bold text-xl bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                    SICREP
                  </span>
                  <Badge variant="secondary" className="text-xs">2025</Badge>
                </div>
              </a>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium hover:text-primary transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <ThemeToggle />
              <Link href="/login">
                <Button size="sm" variant="ghost">Ingresar</Button>
              </Link>
              <Link href="/solicitar-certificacion">
                <Button size="sm" className="relative group">
                  Comenzar
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>

            {/* Mobile menu */}
            <div className="flex md:hidden items-center gap-3">
              <ThemeToggle />
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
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
                        className="text-lg font-medium"
                      >
                        {item.label}
                      </a>
                    ))}
                    <div className="pt-6 border-t space-y-4">
                      <Link href="/login">
                        <Button variant="outline" className="w-full">Ingresar</Button>
                      </Link>
                      <Link href="/solicitar-certificacion">
                        <Button className="w-full">Comenzar</Button>
                      </Link>
                    </div>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </motion.nav>

        {/* Hero Section */}
        <section className="container mx-auto px-4 py-20 md:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={isVisible ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <Badge variant="outline" className="mb-4 px-4 py-1.5 text-sm bg-emerald-500/10 border-emerald-500/20">
                <Sparkles className="w-3 h-3 mr-2 inline" />
                Certificación REP + ESG para Minería
              </Badge>

              <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight">
                <span className="block">Acreditación</span>
                <span className="block bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  REP Simplificada
                </span>
              </h1>

              <p className="text-xl text-muted-foreground max-w-xl leading-relaxed">
                Certifica tu empresa en <span className="font-bold text-foreground">15 días</span> y accede al mercado de{" "}
                <span className="font-bold text-foreground">BHP, Codelco y Antofagasta Minerals</span> con trazabilidad blockchain.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/solicitar-certificacion">
                  <Button size="lg" className="text-lg px-8 py-6 relative group overflow-hidden">
                    <span className="relative z-10">Solicitar Acreditación</span>
                    <ArrowRight className="w-5 h-5 ml-2 relative z-10 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>

                <Link href="/validate-nfc">
                  <Button size="lg" variant="outline" className="text-lg px-8 py-6 group">
                    <Wifi className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                    Ver Demo NFC
                  </Button>
                </Link>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8">
                {stats.map((stat, idx) => {
                  const Icon = stat.icon
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={isVisible ? { opacity: 1, y: 0 } : {}}
                      transition={{ delay: 0.2 + idx * 0.1 }}
                      className="text-center p-4 rounded-xl bg-accent/50 border border-border/50 hover:border-primary/50 transition-all hover:shadow-lg"
                    >
                      <Icon className="w-6 h-6 mx-auto mb-2 text-primary" />
                      <div className="text-2xl font-bold mb-1">{stat.value}</div>
                      <div className="text-xs text-muted-foreground">{stat.label}</div>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>

            {/* Right Column - Enhanced Certification Flow */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={isVisible ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <Card className="relative z-10 border-2 shadow-2xl overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-violet-500/10" />
                  <CardContent className="p-8 relative">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="px-3 py-1">
                          Proceso Certificación
                        </Badge>
                        <Badge className="bg-emerald-500 px-3 py-1">
                          <Clock className="w-3 h-3 mr-1" />
                          10-15 días
                        </Badge>
                      </div>

                      <div className="space-y-4">
                        {/* Phase 1 - Inicio */}
                        <div className="space-y-2">
                          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Fase 1: Inicio</div>
                          {certificationFlow[0].steps.slice(0, 2).map((step) => {
                            const Icon = step.icon
                            return (
                              <motion.div
                                key={step.id}
                                whileHover={{ x: 4 }}
                                className="flex items-center gap-3 p-3 rounded-lg bg-background/50 border border-border/50 hover:border-emerald-500/50 transition-colors"
                              >
                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500/10">
                                  <Icon className="w-4 h-4 text-emerald-600" />
                                </div>
                                <div className="flex-1">
                                  <div className="text-sm font-semibold">{step.title}</div>
                                  <div className="text-xs text-muted-foreground">{step.duration}</div>
                                </div>
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              </motion.div>
                            )
                          })}
                        </div>

                        {/* Phase 2 - Evaluación */}
                        <div className="space-y-2">
                          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Fase 2: Evaluación</div>
                          {certificationFlow[1].steps.slice(0, 2).map((step) => {
                            const Icon = step.icon
                            return (
                              <motion.div
                                key={step.id}
                                whileHover={{ x: 4 }}
                                className="flex items-center gap-3 p-3 rounded-lg bg-background/50 border border-border/50 hover:border-blue-500/50 transition-colors"
                              >
                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/10">
                                  <Icon className="w-4 h-4 text-blue-600" />
                                </div>
                                <div className="flex-1">
                                  <div className="text-sm font-semibold">{step.title}</div>
                                  <div className="text-xs text-muted-foreground">{step.duration}</div>
                                </div>
                                <Clock className="w-4 h-4 text-blue-600" />
                              </motion.div>
                            )
                          })}
                        </div>

                        {/* Final Phase - Certificación */}
                        <div className="space-y-2">
                          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Fase Final</div>
                          <motion.div
                            whileHover={{ x: 4 }}
                            className="flex items-center gap-3 p-3 rounded-lg bg-background/50 border border-border/50 hover:border-violet-500/50 transition-colors"
                          >
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-violet-500/10">
                              <Award className="w-4 h-4 text-violet-600" />
                            </div>
                            <div className="flex-1">
                              <div className="text-sm font-semibold">Emisión Certificado</div>
                              <div className="text-xs text-muted-foreground">Certificado REP oficial</div>
                            </div>
                            <Star className="w-4 h-4 text-violet-600 fill-violet-600" />
                          </motion.div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Floating badges */}
                <motion.div
                  animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute -top-6 -right-6 z-20"
                >
                  <div className="px-4 py-2 bg-emerald-500 text-white rounded-full shadow-lg flex items-center gap-2">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="font-bold text-sm">REP Certificado</span>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 10, 0], rotate: [0, -5, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, delay: 0.5 }}
                  className="absolute -bottom-4 -left-4 z-20"
                >
                  <div className="px-4 py-2 bg-violet-500 text-white rounded-full shadow-lg flex items-center gap-2">
                    <Wifi className="w-4 h-4" />
                    <span className="font-bold text-sm">NFC + Blockchain</span>
                  </div>
                </motion.div>
              </motion.div>

              <div className="absolute -inset-4 bg-gradient-to-r from-emerald-500/20 to-violet-500/20 blur-3xl -z-10 rounded-full" />
            </motion.div>
          </div>
        </section>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex flex-col items-center gap-2 text-muted-foreground"
          >
            <span className="text-xs font-medium">Descubre más</span>
            <ChevronDown className="w-5 h-5" />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Trust Badges */}
      <section className="relative py-16 border-y border-border/50 bg-accent/20">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm font-medium text-muted-foreground mb-10 uppercase tracking-wider">
            Reconocido por las principales mineras de Chile y Perú
          </p>
          <div className="flex flex-wrap gap-12 lg:gap-20 justify-center items-center">
            {["BHP", "CODELCO", "AMSA", "Teck", "Anglo American"].map((company) => (
              <div
                key={company}
                className="text-2xl font-bold text-muted-foreground/30 hover:text-muted-foreground/50 transition-colors"
              >
                {company}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cómo Iniciar Section */}
      <section id="como-iniciar" className="relative py-24 lg:py-32">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Cómo Iniciar tu Acreditación
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Proceso simple en 3 pasos para comenzar tu certificación REP
            </p>
          </motion.div>

          <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8">
            {/* Paso 1: Solicitud */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0 }}
            >
              <Card className="border-2 border-emerald-500/50 hover:shadow-xl transition-all h-full">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center text-3xl font-bold mb-6 mx-auto">
                    1
                  </div>
                  <h3 className="text-2xl font-bold text-center mb-4">Solicitud</h3>
                  <p className="text-muted-foreground text-center mb-6">
                    Completa el formulario online con los datos de tu empresa
                  </p>

                  <div className="space-y-3 mb-6">
                    <div className="text-sm font-semibold mb-2">Documentos requeridos:</div>
                    {[
                      "RUT de la empresa",
                      "Certificado de inicio de actividades",
                      "Declaración de volumen anual",
                      "Contacto representante legal"
                    ].map((doc, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{doc}</span>
                      </div>
                    ))}
                  </div>

                  <Link href="/solicitar-certificacion">
                    <Button className="w-full" variant="outline">
                      Iniciar Solicitud
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>

            {/* Paso 2: Pago */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-2 border-blue-500/50 hover:shadow-xl transition-all h-full">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-blue-500 text-white rounded-full flex items-center justify-center text-3xl font-bold mb-6 mx-auto">
                    2
                  </div>
                  <h3 className="text-2xl font-bold text-center mb-4">Pago</h3>
                  <p className="text-muted-foreground text-center mb-6">
                    Recibe cotización y confirma con pago seguro
                  </p>

                  <div className="space-y-3 mb-6">
                    <div className="text-sm font-semibold mb-2">Métodos de pago:</div>
                    {[
                      "Transferencia bancaria",
                      "Tarjeta de crédito/débito",
                      "WebPay Plus",
                      "Factura 30 días (empresas)"
                    ].map((method, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{method}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-blue-600">15 UF</div>
                    <div className="text-xs text-muted-foreground">Setup + 5 UF/mes</div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Paso 3: Confirmación */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-2 border-violet-500/50 hover:shadow-xl transition-all h-full">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-violet-500 text-white rounded-full flex items-center justify-center text-3xl font-bold mb-6 mx-auto">
                    3
                  </div>
                  <h3 className="text-2xl font-bold text-center mb-4">Confirmación</h3>
                  <p className="text-muted-foreground text-center mb-6">
                    Accede a tu panel y comienza el proceso
                  </p>

                  <div className="space-y-3 mb-6">
                    <div className="text-sm font-semibold mb-2">Recibirás inmediatamente:</div>
                    {[
                      "Credenciales de acceso",
                      "Usuario automático generado",
                      "Notificación por email",
                      "Guía del proceso completo"
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <Star className="w-4 h-4 text-violet-600 flex-shrink-0 mt-0.5 fill-violet-600" />
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-violet-50 dark:bg-violet-950/30 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-violet-600">¡Listo!</div>
                    <div className="text-xs text-muted-foreground">Comienza en minutos</div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="servicios" className="relative py-24 lg:py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge variant="outline" className="mb-4">
              <Zap className="w-3 h-3 mr-2" />
              Todo en una plataforma
            </Badge>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              Certificación Integral
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              REP + ESG + Trazabilidad Blockchain en un solo sistema
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((feature, idx) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -8 }}
                >
                  <Card className={`h-full border-2 hover:shadow-xl transition-all relative ${
                    feature.highlight ? 'border-violet-500' : 'hover:border-primary/50'
                  }`}>
                    {feature.highlight && (
                      <div className="absolute -top-3 -right-3 bg-violet-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                        DESTACADO
                      </div>
                    )}
                    <CardContent className="p-6 space-y-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-bold">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                      <div className="pt-4 border-t">
                        <Badge variant="outline" className="text-xs">
                          {feature.price}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Detailed Process Flow Section */}
      <section id="proceso" className="relative py-24 lg:py-32 bg-accent/20">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Flujo de Certificación
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              10 pasos estructurados con seguimiento en tiempo real - Proceso completo en 10-15 días
            </p>
          </motion.div>

          {/* Detailed flow with phases */}
          <div className="max-w-6xl mx-auto space-y-12">
            {certificationFlow.map((phase, phaseIdx) => (
              <motion.div
                key={phase.phase}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: phaseIdx * 0.1 }}
              >
                <div className="mb-6">
                  <Badge className={`text-sm px-4 py-1.5 ${
                    phaseIdx === 0 ? 'bg-emerald-500' :
                    phaseIdx === 1 ? 'bg-blue-500' :
                    phaseIdx === 2 ? 'bg-amber-500' : 'bg-violet-500'
                  }`}>
                    {phase.phase}
                  </Badge>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {phase.steps.map((step, stepIdx) => {
                    const Icon = step.icon
                    return (
                      <motion.div
                        key={step.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: stepIdx * 0.05 }}
                        whileHover={{ y: -4 }}
                      >
                        <Card className="border-2 hover:border-primary/50 hover:shadow-lg transition-all">
                          <CardContent className="p-6">
                            <div className="flex items-start gap-4 mb-3">
                              <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${
                                phaseIdx === 0 ? 'bg-emerald-500/10' :
                                phaseIdx === 1 ? 'bg-blue-500/10' :
                                phaseIdx === 2 ? 'bg-amber-500/10' : 'bg-violet-500/10'
                              }`}>
                                <Icon className={`w-6 h-6 ${
                                  phaseIdx === 0 ? 'text-emerald-600' :
                                  phaseIdx === 1 ? 'text-blue-600' :
                                  phaseIdx === 2 ? 'text-amber-600' : 'text-violet-600'
                                }`} />
                              </div>
                              <div className="flex-1">
                                <div className="text-sm text-muted-foreground mb-1">Paso {step.id}</div>
                                <h3 className="font-bold text-lg">{step.title}</h3>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3">{step.desc}</p>
                            <div className="flex items-center gap-2 text-xs">
                              <Clock className="w-3 h-3" />
                              <span className="font-medium">{step.duration}</span>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    )
                  })}
                </div>

                {/* Arrow connector between phases */}
                {phaseIdx < certificationFlow.length - 1 && (
                  <div className="flex justify-center my-6">
                    <ArrowDownRight className="w-8 h-8 text-muted-foreground/30" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Flujo por Rol Section */}
      <section id="flujo-roles" className="relative py-24 lg:py-32 bg-gradient-to-b from-transparent via-primary/5 to-transparent">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge variant="outline" className="mb-4">
              <Users className="w-3 h-3 mr-2" />
              Roles y Responsabilidades
            </Badge>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              Flujo por Rol
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Cada rol tiene responsabilidades específicas durante el proceso de certificación
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {/* Proveedor */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0 }}
            >
              <Card className="h-full border-2 border-emerald-500/30 hover:border-emerald-500 hover:shadow-xl transition-all">
                <CardHeader>
                  <div className="w-14 h-14 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-4">
                    <Package className="w-7 h-7 text-emerald-600" />
                  </div>
                  <CardTitle className="text-xl">Proveedor</CardTitle>
                  <CardDescription>Empresa que solicita acreditación</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Solicita acreditación REP</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Sube documentación requerida</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Recibe visita técnica</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Obtiene certificado oficial</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Mantiene cumplimiento continuo</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Evaluador */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <Card className="h-full border-2 border-blue-500/30 hover:border-blue-500 hover:shadow-xl transition-all">
                <CardHeader>
                  <div className="w-14 h-14 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4">
                    <ClipboardCheck className="w-7 h-7 text-blue-600" />
                  </div>
                  <CardTitle className="text-xl">Evaluador</CardTitle>
                  <CardDescription>Especialista que evalúa cumplimiento</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Revisa documentación técnica</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Realiza visita técnica en terreno</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Emite dictamen técnico fundado</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Aprueba o rechaza solicitud</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Realiza seguimiento post-certificación</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Auditor Interno */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Card className="h-full border-2 border-amber-500/30 hover:border-amber-500 hover:shadow-xl transition-all">
                <CardHeader>
                  <div className="w-14 h-14 bg-amber-500/10 rounded-xl flex items-center justify-center mb-4">
                    <Award className="w-7 h-7 text-amber-600" />
                  </div>
                  <CardTitle className="text-xl">Auditor Interno</CardTitle>
                  <CardDescription>Supervisa cumplimiento continuo</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Supervisa cumplimiento normativo</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Realiza auditorías internas periódicas</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Reporta no conformidades detectadas</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Mantiene documentación actualizada</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Capacita al equipo interno</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Administrador */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Card className="h-full border-2 border-violet-500/30 hover:border-violet-500 hover:shadow-xl transition-all">
                <CardHeader>
                  <div className="w-14 h-14 bg-violet-500/10 rounded-xl flex items-center justify-center mb-4">
                    <Users className="w-7 h-7 text-violet-600" />
                  </div>
                  <CardTitle className="text-xl">Administrador</CardTitle>
                  <CardDescription>Gestiona el sistema completo</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-violet-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Gestiona usuarios y permisos</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-violet-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Asigna evaluadores a solicitudes</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-violet-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Supervisa todo el proceso</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-violet-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Genera reportes y estadísticas</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-violet-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm">Administra configuración del sistema</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Interactive Flow Diagram */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 max-w-5xl mx-auto"
          >
            <Card className="border-2 bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-950/20 dark:to-blue-950/20">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold text-center mb-8">Interacción Durante la Certificación</h3>
                <div className="grid md:grid-cols-3 gap-6 items-center">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-3">
                      <Package className="w-8 h-8" />
                    </div>
                    <p className="font-bold">Proveedor</p>
                    <p className="text-sm text-muted-foreground mt-1">Solicita y documenta</p>
                  </div>

                  <div className="flex items-center justify-center">
                    <ArrowRight className="w-8 h-8 text-muted-foreground hidden md:block" />
                  </div>

                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-500 text-white rounded-full flex items-center justify-center mx-auto mb-3">
                      <ClipboardCheck className="w-8 h-8" />
                    </div>
                    <p className="font-bold">Evaluador</p>
                    <p className="text-sm text-muted-foreground mt-1">Evalúa y certifica</p>
                  </div>
                </div>

                <div className="flex items-center justify-center my-6">
                  <div className="h-12 w-px bg-muted-foreground/30"></div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 items-center">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-amber-500 text-white rounded-full flex items-center justify-center mx-auto mb-3">
                      <Award className="w-8 h-8" />
                    </div>
                    <p className="font-bold">Auditor Interno</p>
                    <p className="text-sm text-muted-foreground mt-1">Mantiene cumplimiento</p>
                  </div>

                  <div className="text-center">
                    <div className="w-16 h-16 bg-violet-500 text-white rounded-full flex items-center justify-center mx-auto mb-3">
                      <Users className="w-8 h-8" />
                    </div>
                    <p className="font-bold">Administrador</p>
                    <p className="text-sm text-muted-foreground mt-1">Supervisa todo</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Auditoría Section */}
      <section id="auditoria" className="relative py-24 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Badge variant="outline" className="mb-6 px-4 py-1.5 bg-amber-500/10 border-amber-500/20">
                <Award className="w-4 h-4 mr-2 inline text-amber-600" />
                Requisito Obligatorio
              </Badge>

              <h2 className="text-4xl lg:text-5xl font-bold mb-6">
                Auditor Interno REP
              </h2>

              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Para mantener la acreditación REP, su empresa debe contar con un{" "}
                <span className="font-bold text-foreground">Auditor Interno certificado</span> que supervise
                el cumplimiento continuo de la Ley 20.920.
              </p>

              <Card className="border-2 border-amber-200 dark:border-amber-800 mb-6">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-xl flex items-center justify-center">
                      <FileText className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-bold">Programa de Capacitación</h4>
                      <p className="text-sm text-muted-foreground">Temario Requerido por Ley</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proporcionamos el <strong>programa de capacitación completo</strong> con el temario
                    requerido para certificar Auditores Internos REP. Por normativa, el certificador
                    no puede impartir cursos directamente.
                  </p>
                </CardContent>
              </Card>

              <div className="flex gap-4">
                <a href="#contacto">
                  <Button size="lg" className="bg-amber-600 hover:bg-amber-700">
                    <FileText className="w-5 h-5 mr-2" />
                    Solicitar Temario
                  </Button>
                </a>
                <a href="#contacto">
                  <Button size="lg" variant="outline">Más Información</Button>
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Card className="border-2">
                <CardContent className="p-8">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-emerald-600" />
                    Programa de Capacitación Requerido
                  </h3>

                  <p className="text-sm text-muted-foreground mb-6">
                    Contenidos mínimos que debe cubrir la capacitación de Auditores Internos REP
                    según la normativa vigente:
                  </p>

                  <div className="space-y-4 mb-8">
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
                      <div key={idx} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-6">
                    <div className="bg-amber-50 dark:bg-amber-950/30 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="w-5 h-5 text-amber-600" />
                        <span className="font-bold text-amber-900 dark:text-amber-100">Duración Recomendada</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Mínimo 24 horas de capacitación teórico-práctica
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="precios" className="relative py-24 lg:py-32 bg-accent/20">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Precios en UF
            </h2>
            <p className="text-xl text-muted-foreground mb-2">
              Adaptado a regulaciones de Chile y Perú
            </p>
            <p className="text-sm text-muted-foreground">
              * Precios sujetos a variación según valor UF vigente
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Plan Base */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Card className="border-2 hover:border-primary/50 transition-all h-full">
                <CardContent className="p-8">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold mb-2">Plan Base</h3>
                    <p className="text-muted-foreground text-sm mb-6">Acreditación REP Completa</p>
                    <div className="space-y-2">
                      <div className="text-5xl font-bold text-emerald-600">15 UF</div>
                      <div className="text-sm text-muted-foreground">Instalación (pago único)</div>
                      <div className="text-3xl font-bold mt-4">5 UF<span className="text-lg font-normal text-muted-foreground">/mes</span></div>
                      <div className="text-sm text-muted-foreground">Mantenimiento mensual</div>
                    </div>
                  </div>

                  <div className="space-y-3 mb-8">
                    <div className="text-sm font-semibold mb-4">Incluye:</div>
                    {[
                      "Acreditación REP completa Ley 20.920",
                      "Inscripción RETC oficial automatizada",
                      "Certificado con firma digital y QR",
                      "Mesa de ayuda 24/7",
                      "Implementación en 5 días hábiles",
                      "Declaraciones anuales preprocesadas"
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>

                  <Link href="/solicitar-certificacion?plan=base">
                    <Button className="w-full" size="lg">
                      Solicitar Propuesta
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>

            {/* Plan Compliance+ */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-2 border-emerald-500 shadow-2xl relative h-full">
                <div className="absolute -top-3 -right-3 bg-emerald-500 text-white text-xs font-bold px-4 py-1.5 rounded-full z-10">
                  ⭐ RECOMENDADO
                </div>
                <CardContent className="p-8 bg-gradient-to-br from-emerald-50/50 to-white dark:from-emerald-950/20 dark:to-background">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold mb-2">Plan Compliance+</h3>
                    <p className="text-muted-foreground text-sm mb-6">REP + ESG + Blockchain</p>
                    <div className="space-y-2">
                      <div className="text-5xl font-bold text-emerald-600">28 UF</div>
                      <div className="text-sm text-muted-foreground">Instalación (pago único)</div>
                      <div className="text-3xl font-bold mt-4">8 UF<span className="text-lg font-normal text-muted-foreground">/mes</span></div>
                      <div className="text-sm text-muted-foreground">Mantenimiento mensual</div>
                    </div>
                    <Badge className="mt-4 bg-violet-500">Copper Mark 2026 Ready</Badge>
                  </div>

                  <div className="space-y-3 mb-8">
                    <div className="text-sm font-semibold mb-4">Incluye todo del Plan Base más:</div>
                    {[
                      "Certificación ESG completa",
                      "Huella de carbono automática ISO 14067",
                      "Registro blockchain inmutable (Polygon)",
                      "Tags NFC con verificación instantánea",
                      "Preparación Copper Mark 2026",
                      "Auditorías ISO 14001",
                      "Reportes de sostenibilidad",
                      "Trazabilidad completa de productos"
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm font-medium">{item}</span>
                      </div>
                    ))}
                  </div>

                  <Link href="/solicitar-certificacion?plan=compliance">
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700" size="lg">
                      Solicitar Propuesta
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-8">
            * Valores en UF. Facturación en pesos chilenos según valor UF del día de pago.
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 lg:py-32 bg-gradient-to-br from-emerald-600 to-emerald-700 dark:from-emerald-800 dark:to-emerald-900">
        <div className="container mx-auto px-4 text-center">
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
                <Button size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50 text-lg px-8 py-6 shadow-xl">
                  Solicitar Acreditación
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/validate-nfc">
                <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white/10 text-lg px-8 py-6">
                  <Wifi className="w-5 h-5 mr-2" />
                  Probar Demo NFC
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contacto" className="relative bg-slate-900 dark:bg-slate-950 text-slate-400 py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-emerald-500" />
                <span className="font-bold text-xl text-white">SICREP</span>
              </div>
              <p className="text-sm leading-relaxed">
                Sistema Integral de Acreditación REP y Certificación de Sostenibilidad para el sector minero.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Servicios</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#servicios" className="hover:text-white transition-colors">Acreditación REP</a></li>
                <li><a href="#servicios" className="hover:text-white transition-colors">Sostenibilidad ESG</a></li>
                <li><a href="#servicios" className="hover:text-white transition-colors">Trazabilidad Blockchain</a></li>
                <li><a href="#auditoria" className="hover:text-white transition-colors">Auditoría Interna</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Normativa</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Ley 20.920</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Copper Mark 2026</a></li>
                <li><a href="#" className="hover:text-white transition-colors">ISO 14001</a></li>
                <li><a href="#" className="hover:text-white transition-colors">ISO 14067</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Contacto</h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-emerald-500" />
                  <a href="mailto:acreditacion@sicrep.com" className="hover:text-white transition-colors">
                    acreditacion@sicrep.com
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <span>+56 2 2345 6789</span>
                </li>
                <li className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-emerald-500" />
                  <span>Santiago, Chile</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm">© 2025 SICREP. Todos los derechos reservados.</p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="hover:text-white transition-colors">Términos de Uso</a>
              <a href="#" className="hover:text-white transition-colors">Política de Privacidad</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
