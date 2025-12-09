'use client'

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { motion, useScroll, useTransform } from "framer-motion"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Card, CardContent } from "./ui/card"
import {
  Shield,
  Leaf,
  CheckCircle2,
  Award,
  BarChart3,
  ArrowRight,
  Globe,
  Sparkles,
  Zap,
  TrendingUp,
  Users,
  Package,
  FileCheck,
  ChevronDown,
  PlayCircle,
  Star
} from "lucide-react"
import ThemeToggle from './ThemeToggle'

const stats = [
  { value: "300kg", label: "Límite anual exento", icon: Package },
  { value: "10", label: "Fases certificación", icon: FileCheck },
  { value: "100%", label: "Cumplimiento REP", icon: CheckCircle2 },
  { value: "24/7", label: "Trazabilidad NFC", icon: Zap },
]

const features = [
  {
    icon: Shield,
    title: "Acreditación REP Oficial",
    description: "Cumplimiento Ley 20.920 para proveedores < 300kg/año",
    color: "from-emerald-500 to-teal-600"
  },
  {
    icon: Leaf,
    title: "Certificación ESG",
    description: "Métricas de sostenibilidad y Carbon Footprint ISO 14067",
    color: "from-green-500 to-emerald-600"
  },
  {
    icon: BarChart3,
    title: "Trazabilidad NFC/QR",
    description: "Seguimiento completo de embalajes con blockchain",
    color: "from-blue-500 to-cyan-600"
  },
  {
    icon: Award,
    title: "Copper Mark Ready",
    description: "Requisitos minería responsable 2026",
    color: "from-purple-500 to-pink-600"
  },
]

const certificationSteps = [
  { step: 1, title: "Solicitud", time: "1 día", icon: FileCheck },
  { step: 2, title: "Documentación", time: "3-5 días", icon: Shield },
  { step: 3, title: "Evaluación", time: "2-3 días", icon: BarChart3 },
  { step: 4, title: "Certificado", time: "1 día", icon: Award },
]

export function ModernLandingHero() {
  const [isVisible, setIsVisible] = useState(false)
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 300], [1, 0])
  const scale = useTransform(scrollY, [0, 300], [1, 0.8])

  useEffect(() => {
    setIsVisible(true)
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100, damping: 20 }
    }
  }

  const floatingAnimation = {
    y: [0, -10, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-background via-background to-accent/5">
      {/* Animated background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)] opacity-20" />

      {/* Gradient orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000" />

      <motion.div
        style={{ opacity, scale }}
        className="relative z-10"
      >
        {/* Navigation */}
        <motion.nav
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="container mx-auto px-4 py-6"
        >
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20">
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="font-bold text-xl bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  SICREP
                </span>
                <Badge variant="secondary" className="text-xs">2025</Badge>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link href="#proceso" className="text-sm font-medium hover:text-primary transition-colors">
                Proceso
              </Link>
              <Link href="#beneficios" className="text-sm font-medium hover:text-primary transition-colors">
                Beneficios
              </Link>
              <Link href="#precios" className="text-sm font-medium hover:text-primary transition-colors">
                Precios
              </Link>
              <ThemeToggle />
              <Button asChild size="sm" className="relative group">
                <Link href="/login">
                  Ingresar
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>
          </div>
        </motion.nav>

        {/* Hero Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="container mx-auto px-4 py-20 md:py-32"
        >
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div className="space-y-8">
              <motion.div variants={itemVariants}>
                <Badge variant="outline" className="mb-4 px-4 py-1.5 text-sm bg-emerald-500/10 border-emerald-500/20">
                  <Sparkles className="w-3 h-3 mr-2 inline" />
                  Certificación REP + ESG para PYMES
                </Badge>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="text-5xl md:text-7xl font-bold tracking-tight leading-tight"
              >
                <span className="block">Acreditación</span>
                <span className="block bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  REP Simplificada
                </span>
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="text-xl text-muted-foreground max-w-xl"
              >
                Sistema integral de certificación para proveedores locales con{" "}
                <span className="font-bold text-foreground">menos de 300 kg/año</span>.
                Cumple Ley 20.920 y requisitos Copper Mark 2026.
              </motion.p>

              <motion.div
                variants={itemVariants}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Button size="lg" className="text-lg px-8 py-6 relative group overflow-hidden">
                  <span className="relative z-10">Iniciar Acreditación</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-600 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                  <ArrowRight className="w-5 h-5 ml-2 relative z-10 group-hover:translate-x-1 transition-transform" />
                </Button>

                <Button size="lg" variant="outline" className="text-lg px-8 py-6 group">
                  <PlayCircle className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                  Ver Demo
                </Button>
              </motion.div>

              {/* Stats */}
              <motion.div
                variants={itemVariants}
                className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8"
              >
                {stats.map((stat, idx) => {
                  const Icon = stat.icon
                  return (
                    <div key={idx} className="text-center p-4 rounded-xl bg-accent/50 border border-border/50 hover:border-primary/50 transition-colors">
                      <Icon className="w-6 h-6 mx-auto mb-2 text-primary" />
                      <div className="text-2xl font-bold mb-1">{stat.value}</div>
                      <div className="text-xs text-muted-foreground">{stat.label}</div>
                    </div>
                  )
                })}
              </motion.div>
            </div>

            {/* Right Column - Visual */}
            <motion.div
              variants={itemVariants}
              className="relative"
            >
              <motion.div
                animate={floatingAnimation}
                className="relative"
              >
                {/* Main card */}
                <Card className="relative z-10 border-2 shadow-2xl overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-blue-500/10" />
                  <CardContent className="p-8 relative">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="px-3 py-1">
                          Certificación en curso
                        </Badge>
                        <Badge className="bg-emerald-500 px-3 py-1">
                          <TrendingUp className="w-3 h-3 mr-1" />
                          85% completo
                        </Badge>
                      </div>

                      <div className="space-y-4">
                        {certificationSteps.map((step) => {
                          const Icon = step.icon
                          return (
                            <motion.div
                              key={step.step}
                              whileHover={{ x: 4 }}
                              className="flex items-center gap-4 p-4 rounded-lg bg-background/50 border border-border/50 hover:border-primary/50 transition-colors cursor-pointer"
                            >
                              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                                <Icon className="w-5 h-5 text-primary" />
                              </div>
                              <div className="flex-1">
                                <div className="font-semibold">{step.title}</div>
                                <div className="text-xs text-muted-foreground">{step.time}</div>
                              </div>
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            </motion.div>
                          )
                        })}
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
                  <div className="px-4 py-2 bg-blue-500 text-white rounded-full shadow-lg flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    <span className="font-bold text-sm">Copper Mark</span>
                  </div>
                </motion.div>
              </motion.div>

              {/* Background decoration */}
              <div className="absolute -inset-4 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 blur-3xl -z-10 rounded-full" />
            </motion.div>
          </div>
        </motion.section>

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

      {/* Features Section */}
      <section id="beneficios" className="relative py-20 bg-accent/50">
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
            <h2 className="text-4xl font-bold mb-4">
              Certificación Integral
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              REP + ESG + Trazabilidad NFC en un solo sistema
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                  <Card className="h-full border-2 hover:border-primary/50 hover:shadow-xl transition-all">
                    <CardContent className="p-6 space-y-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-bold">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
