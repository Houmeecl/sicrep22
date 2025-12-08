import { Shield, BarChart3, Fingerprint } from 'lucide-react'

export function Services() {
  const services = [
    {
      icon: Shield,
      title: 'Acreditación REP',
      description: 'Proceso completo de 10 fases para cumplimiento de Ley 20.920. Evaluación documental, visita en terreno y certificación oficial.',
    },
    {
      icon: BarChart3,
      title: 'Métricas ESG',
      description: 'Indicadores ambientales, sociales y de gobernanza. Scoring Copper Mark, huella de carbono y eficiencia de recursos.',
    },
    {
      icon: Fingerprint,
      title: 'Trazabilidad Blockchain',
      description: 'Registro inmutable de certificados en Polygon. Verificación NFC/QR instantánea en puntos de recepción minera.',
    },
  ]

  return (
    <section id="servicios" className="py-20 lg:py-32 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Servicios Integrales
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Plataforma completa para acreditación REP y certificación de sostenibilidad
            para proveedores locales de la industria minera.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {services.map((service) => (
            <div
              key={service.title}
              className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm hover:shadow-lg transition-shadow border border-gray-100 dark:border-gray-700"
            >
              <div className="w-16 h-16 bg-[#1a5f2a]/10 rounded-xl flex items-center justify-center text-[#1a5f2a] mb-6">
                <service.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                {service.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
