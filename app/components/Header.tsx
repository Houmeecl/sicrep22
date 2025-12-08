'use client'

import { useState } from 'react'
import Link from 'next/link'

export function Header() {
  const [country, setCountry] = useState<'chile' | 'peru'>('chile')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-gray-950/95 backdrop-blur-sm border-b border-gray-100 dark:border-gray-800">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1a5f2a] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="font-bold text-xl text-gray-900 dark:text-white">SICREP</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <Link href="#servicios" className="text-gray-600 dark:text-gray-300 hover:text-[#1a5f2a] dark:hover:text-green-400 transition">
              Servicios
            </Link>
            <Link href="#caracteristicas" className="text-gray-600 dark:text-gray-300 hover:text-[#1a5f2a] dark:hover:text-green-400 transition">
              Características
            </Link>
            <Link href="#precios" className="text-gray-600 dark:text-gray-300 hover:text-[#1a5f2a] dark:hover:text-green-400 transition">
              Precios
            </Link>
            <Link href="#contacto" className="text-gray-600 dark:text-gray-300 hover:text-[#1a5f2a] dark:hover:text-green-400 transition">
              Contacto
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <select
              value={country}
              onChange={(e) => {
                setCountry(e.target.value as 'chile' | 'peru')
                if (typeof window !== 'undefined') {
                  localStorage.setItem('selectedCountry', e.target.value)
                }
              }}
              className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1a5f2a]"
              data-testid="select-country"
            >
              <option value="chile">Chile</option>
              <option value="peru">Perú</option>
            </select>

            <Link
              href="/login"
              className="hidden sm:inline-flex px-4 py-2 text-[#1a5f2a] border border-[#1a5f2a] rounded-lg hover:bg-[#1a5f2a] hover:text-white transition"
              data-testid="link-login"
            >
              Iniciar Sesión
            </Link>

            <Link
              href="/solicitar-certificacion"
              className="px-4 py-2 bg-[#1a5f2a] text-white rounded-lg hover:bg-[#145222] transition"
              data-testid="link-comenzar"
            >
              Comenzar
            </Link>

            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              <svg className="w-6 h-6 text-gray-900 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 dark:border-gray-800">
            <div className="flex flex-col gap-4">
              <Link href="#servicios" className="text-gray-600 dark:text-gray-300 hover:text-[#1a5f2a]">Servicios</Link>
              <Link href="#caracteristicas" className="text-gray-600 dark:text-gray-300 hover:text-[#1a5f2a]">Características</Link>
              <Link href="#precios" className="text-gray-600 dark:text-gray-300 hover:text-[#1a5f2a]">Precios</Link>
              <Link href="#contacto" className="text-gray-600 dark:text-gray-300 hover:text-[#1a5f2a]">Contacto</Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
