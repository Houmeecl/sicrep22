'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card'
import { Button } from '@/app/components/ui/button'
import { Input } from '@/app/components/ui/input'
import { Label } from '@/app/components/ui/label'
import { Checkbox } from '@/app/components/ui/checkbox'
import { useAuth } from '@/app/lib/auth'
import { getSelectedCountry, getCountryConfig, getTranslations, getDashboardForRole } from '@/app/lib/countryContext'
import { Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [loginConfig, setLoginConfig] = useState<any>(null)
  const { login, isAuthenticated, user } = useAuth()
  const router = useRouter()
  
  const country = getSelectedCountry()
  const countryConfig = getCountryConfig(country)
  const translations = getTranslations(country)

  useEffect(() => {
    fetch('/api/login-config')
      .then(res => res.ok ? res.json() : null)
      .then(data => setLoginConfig(data))
      .catch(() => setLoginConfig(null))
  }, [])

  useEffect(() => {
    if (isAuthenticated && user) {
      const dashboardPath = getDashboardForRole(user.role)
      router.push(dashboardPath)
    }
  }, [isAuthenticated, user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      await login(username, password)
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión')
    } finally {
      setIsLoading(false)
    }
  }

  const displayImageUrl = loginConfig?.imageUrl || '/images/mining-energy.png'

  return (
    <div className="flex min-h-screen">
      <div 
        className="hidden lg:flex lg:w-1/2 bg-cover bg-center relative"
        style={{ 
          backgroundImage: `url(${displayImageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-black/20 to-black/40" />
        <div className="relative z-10 flex flex-col justify-center items-start p-16 text-white">
          <div className="h-24 w-auto mb-8 relative">
            <Image 
              src="/sicrep-logo.png" 
              alt="SICREP Logo" 
              width={200}
              height={96}
              className="drop-shadow-2xl object-contain"
              priority
            />
          </div>
          <h1 className="text-5xl font-bold mb-4 drop-shadow-2xl">
            {loginConfig?.title || translations.systemFull}
          </h1>
          <p className="text-xl text-white/95 max-w-md drop-shadow-lg font-medium">
            {loginConfig?.subtitle || `Plataforma profesional de trazabilidad NFC y gestión de cumplimiento ambiental según ${countryConfig.law}`}
          </p>
          <div className="mt-8 flex gap-4">
            <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20">
              <p className="text-sm font-semibold">Minería Sostenible</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20">
              <p className="text-sm font-semibold">Energía Renovable</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <motion.div
          className="w-full max-w-md space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            className="flex justify-center mb-8"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <Image
              src="/sicrep-logo.png"
              alt="SICREP Logo"
              width={128}
              height={64}
              className="object-contain"
              priority
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Card className="border-2 shadow-xl">
              <CardHeader className="space-y-2">
                <CardTitle className="text-2xl font-bold text-center">Iniciar Sesión</CardTitle>
                <CardDescription className="text-center">
                  Ingresa tus credenciales para acceder
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <motion.div
                      className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md"
                      data-testid="text-error"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      {error}
                    </motion.div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="username">Nombre de Usuario</Label>
                    <Input
                      id="username"
                      type="text"
                      placeholder="Ingresa tu nombre de usuario"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      disabled={isLoading}
                      data-testid="input-username"
                      className="h-11 transition-all focus:scale-[1.02]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Contraseña</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Ingresa tu contraseña"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={isLoading}
                      data-testid="input-password"
                      className="h-11 transition-all focus:scale-[1.02]"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember"
                      checked={rememberMe}
                      onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                      data-testid="checkbox-remember"
                    />
                    <Label
                      htmlFor="remember"
                      className="text-sm font-normal cursor-pointer"
                    >
                      Recordar Contraseña
                    </Label>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 relative overflow-hidden group"
                    disabled={isLoading}
                    data-testid="button-submit"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                      {isLoading ? 'Ingresando...' : 'Ingresar'}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Button>

                  <div className="text-center">
                    <a
                      href="#"
                      className="text-sm text-primary hover:underline transition-colors"
                      data-testid="link-forgot-password"
                    >
                      ¿Olvidaste tu contraseña?
                    </a>
                  </div>
                </form>

                <div className="mt-6 pt-6 border-t">
                  <p className="text-xs text-center text-muted-foreground">
                    Consulta el manual de plataforma para credenciales de acceso
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.p
            className="text-center text-sm text-muted-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            © 2025 SICREP. Sistema Integral de Acreditación REP.
          </motion.p>
        </motion.div>
      </div>
    </div>
  )
}
