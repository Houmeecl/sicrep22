'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { EnhancedLandingHero } from '@/app/components/EnhancedLandingHero'

export default function HomePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [hasCountry, setHasCountry] = useState(false)

  useEffect(() => {
    const selectedCountry = localStorage.getItem('sicrep_selected_country')
    if (!selectedCountry) {
      router.push('/country-selector')
    } else {
      setHasCountry(true)
      setIsLoading(false)
    }
  }, [router])

  if (isLoading && !hasCountry) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900">
        <div className="relative">
          {/* Animated logo or spinner */}
          <div className="w-20 h-20 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-emerald-400 rounded-full animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
        </div>
        <p className="text-white text-lg font-medium mt-6 animate-pulse">Cargando SICREP...</p>
        <p className="text-emerald-300 text-sm mt-2">Sistema Integral de Acreditación REP</p>
      </div>
    )
  }

  return (
    <main className="min-h-screen">
      <EnhancedLandingHero />
    </main>
  )
}
