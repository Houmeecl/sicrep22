'use client'

import { useState } from 'react'
import Link from 'next/link'

export function Header() {
  const [country, setCountry] = useState<'chile' | 'peru'>('chile')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sicrep-green rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="font-bold text-xl text-gray-900">SICREP</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <Link href="#servicios" className="text-gray-600 hover:text-sicrep-green transition">
              Servicios
            </Link>
            <Link href="#caracteristicas" className="text-gray-600 hover:text-sicrep-green transition">
              Características
            </Link>
            <Link href="#precios" className="text-gray-600 hover:text-sicrep-green transition">
              Precios
            </Link>
            <Link href="#contacto" className="text-gray-600 hover:text-sicrep-green transition">
              Contacto
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value as 'chile' | 'peru')}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sicrep-green"
            >
              <option value="chile">Chile</option>
              <option value="peru">Perú</option>
            </select>

            <Link
              href="/login"
              className="hidden sm:inline-flex px-4 py-2 text-sicrep-green border border-sicrep-green rounded-lg hover:bg-sicrep-green hover:text-white transition"
            >
              Iniciar Sesión
            </Link>

            <Link
              href="/registro"
              className="px-4 py-2 bg-sicrep-green text-white rounded-lg hover:bg-sicrep-green-dark transition"
            >
              Comenzar
            </Link>

            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <div className="flex flex-col gap-4">
              <Link href="#servicios" className="text-gray-600 hover:text-sicrep-green">Servicios</Link>
              <Link href="#caracteristicas" className="text-gray-600 hover:text-sicrep-green">Características</Link>
              <Link href="#precios" className="text-gray-600 hover:text-sicrep-green">Precios</Link>
              <Link href="#contacto" className="text-gray-600 hover:text-sicrep-green">Contacto</Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
