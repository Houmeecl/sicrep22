'use client'

import { useState } from 'react'
import Link from 'next/link'

export function Pricing() {
  const [country, setCountry] = useState<'chile' | 'peru'>('chile')

  const plans = {
    chile: {
      base: {
        initial: '15 UF',
        monthly: '5 UF/mes',
        initialUsd: '~$600 USD',
        monthlyUsd: '~$200 USD',
      },
      sustainability: {
        initial: '+8 UF',
        monthly: '+2 UF/mes',
        initialUsd: '~$320 USD',
        monthlyUsd: '~$80 USD',
      },
    },
    peru: {
      base: {
        initial: 'S/. 500',
        monthly: 'S/. 150/mes',
        initialUsd: '~$130 USD',
        monthlyUsd: '~$40 USD',
      },
      sustainability: {
        initial: '+S/. 300',
        monthly: '+S/. 75/mes',
        initialUsd: '~$80 USD',
        monthlyUsd: '~$20 USD',
      },
    },
  }

  const currentPlan = plans[country]

  return (
    <section id="precios" className="py-20 lg:py-32 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Precios Transparentes
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            Planes diseñados para proveedores locales con menos de 300kg de empaque anual.
          </p>

          <div className="inline-flex items-center gap-2 p-1 bg-gray-200 rounded-lg">
            <button
              onClick={() => setCountry('chile')}
              className={`px-4 py-2 rounded-md font-medium transition ${
                country === 'chile'
                  ? 'bg-white text-sicrep-green shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Chile
            </button>
            <button
              onClick={() => setCountry('peru')}
              className={`px-4 py-2 rounded-md font-medium transition ${
                country === 'peru'
                  ? 'bg-white text-sicrep-green shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Perú
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm">
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Acreditación REP Base
              </h3>
              <p className="text-gray-600 text-sm">
                Cumplimiento Ley 20.920 completo
              </p>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-gray-900">{currentPlan.base.initial}</span>
                <span className="text-gray-500">inicial</span>
              </div>
              <div className="text-lg text-gray-700 mt-1">
                + {currentPlan.base.monthly}
              </div>
              <div className="text-sm text-gray-400 mt-1">
                {currentPlan.base.initialUsd} / {currentPlan.base.monthlyUsd}
              </div>
            </div>

            <ul className="space-y-3 mb-8">
              {[
                'Proceso completo 10 fases',
                'Evaluación documental',
                'Visita en terreno',
                'Certificado PDF oficial',
                'Código NFC/QR único',
                'Reportes RETC automáticos',
                'Soporte por email',
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-gray-600">
                  <svg className="w-5 h-5 text-sicrep-green flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>

            <Link
              href="/registro"
              className="block w-full py-3 text-center bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 transition"
            >
              Solicitar Acreditación
            </Link>
          </div>

          <div className="bg-sicrep-green rounded-2xl p-8 text-white relative overflow-hidden">
            <div className="absolute top-4 right-4 px-3 py-1 bg-white/20 rounded-full text-xs font-medium">
              Recomendado
            </div>

            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-2">
                REP + Sostenibilidad
              </h3>
              <p className="text-white/70 text-sm">
                Acreditación completa + Certificación ESG
              </p>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">{currentPlan.base.initial} {currentPlan.sustainability.initial}</span>
                <span className="text-white/70">inicial</span>
              </div>
              <div className="text-lg text-white/90 mt-1">
                + {currentPlan.base.monthly.replace('/mes', '')} {currentPlan.sustainability.monthly}
              </div>
            </div>

            <ul className="space-y-3 mb-8">
              {[
                'Todo lo del plan Base',
                'Score Copper Mark completo',
                'Huella de Carbono certificada',
                'Métricas ESG avanzadas',
                'Informe GRI compatible',
                'Registro Blockchain',
                'Bonos Verdes elegible',
                'Soporte prioritario',
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-white/90">
                  <svg className="w-5 h-5 text-green-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>

            <Link
              href="/registro?plan=sostenibilidad"
              className="block w-full py-3 text-center bg-white text-sicrep-green font-medium rounded-xl hover:bg-gray-100 transition"
            >
              Comenzar Ahora
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
