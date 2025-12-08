import Link from 'next/link'

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center hero-gradient overflow-hidden">
      <div className="absolute inset-0 bg-[url('/hero-mining.jpg')] bg-cover bg-center opacity-20" />
      
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/90 text-sm mb-8">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Cumplimiento Ley 20.920 Chile
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
          Acreditación REP para
          <span className="block text-green-300">Proveedores Locales</span>
        </h1>

        <p className="text-lg sm:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
          Plataforma integral de acreditación REP y certificación de sostenibilidad 
          para la industria minera. Métricas ESG, Copper Mark y trazabilidad blockchain.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/solicitar-certificacion"
            className="w-full sm:w-auto px-8 py-4 bg-white text-[#1a5f2a] font-semibold rounded-xl hover:bg-gray-100 transition shadow-lg shadow-black/20"
            data-testid="link-solicitar-hero"
          >
            Solicitar Acreditación
          </Link>
          <Link
            href="/verify"
            className="w-full sm:w-auto px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-xl border border-white/30 hover:bg-white/20 transition"
            data-testid="link-verificar-hero"
          >
            Verificar Certificado
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { value: '500+', label: 'Proveedores Acreditados' },
            { value: '12', label: 'Empresas Mineras' },
            { value: '98%', label: 'Tasa de Cumplimiento' },
            { value: '24/7', label: 'Trazabilidad NFC' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl sm:text-4xl font-bold text-white">{stat.value}</div>
              <div className="text-sm text-white/60 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <svg className="w-6 h-6 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  )
}
