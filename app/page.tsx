'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LandingHero } from '@/app/components/LandingHero'
import { LandingContent } from '@/app/components/LandingContent'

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
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-white text-lg">Cargando...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen">
      <LandingHero />
      <LandingContent />
    </main>
  )
}
