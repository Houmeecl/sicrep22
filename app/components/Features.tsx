export function Features() {
  const features = [
    {
      title: 'Proceso de 10 Fases',
      description: 'Workflow estructurado desde solicitud hasta seguimiento continuo',
      icon: '01',
    },
    {
      title: 'Reportes RETC',
      description: 'Generación automática de reportes para SERNAP/RETC',
      icon: '02',
    },
    {
      title: 'Certificados PDF',
      description: '8 tipos de documentos oficiales con firma digital',
      icon: '03',
    },
    {
      title: 'Score Copper Mark',
      description: 'Evaluación de 32 indicadores de minería responsable',
      icon: '04',
    },
    {
      title: 'Huella de Carbono',
      description: 'Cálculo con factores IPCC y EPA actualizados',
      icon: '05',
    },
    {
      title: 'Verificación NFC/QR',
      description: 'Escaneo instantáneo en puntos de recepción',
      icon: '06',
    },
  ]

  return (
    <section id="caracteristicas" className="py-20 lg:py-32 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6">
              Todo lo que necesitas para
              <span className="text-gradient"> cumplimiento REP</span>
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
              SICREP integra todas las herramientas necesarias para que proveedores 
              locales con menos de 300kg de empaque anual cumplan con la Ley 20.920 
              y accedan a certificación de sostenibilidad.
            </p>

            <div className="flex items-center gap-6 mb-8">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full bg-[#1a5f2a]/20 border-2 border-white dark:border-gray-950 flex items-center justify-center text-sm font-medium text-[#1a5f2a]"
                  >
                    {['BH', 'CD', 'AM', 'SQ'][i - 1]}
                  </div>
                ))}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <span className="font-semibold text-gray-900 dark:text-white">12+ empresas mineras</span>
                <br />
                confían en nuestros proveedores
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-[#1a5f2a]/30 hover:bg-[#1a5f2a]/5 transition group"
              >
                <div className="text-2xl font-bold text-[#1a5f2a]/30 group-hover:text-[#1a5f2a]/50 transition mb-3">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
