/**
 * Sistema Avanzado de Exportación a Excel/CSV
 * Soporta múltiples hojas, formato y estilos
 */

export interface ExcelSheet {
  name: string
  headers: string[]
  data: any[][]
  totals?: (string | number)[]
}

export interface ExcelExportOptions {
  filename: string
  sheets: ExcelSheet[]
  includeTimestamp?: boolean
}

/**
 * Exportación a CSV Simple (una sola tabla)
 */
export function exportToCSV(
  headers: string[],
  data: any[][],
  filename: string
) {
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      row.map(cell => {
        // Escape commas and quotes
        const cellStr = String(cell || '')
        if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
          return `"${cellStr.replace(/"/g, '""')}"`
        }
        return cellStr
      }).join(',')
    )
  ].join('\n')

  downloadFile(csvContent, filename, 'text/csv;charset=utf-8;')
}

/**
 * Exportación a Excel (múltiples hojas simuladas con separadores)
 * Para true Excel con estilos, usar una librería como xlsx
 */
export function exportToExcel(options: ExcelExportOptions) {
  let content = ''

  options.sheets.forEach((sheet, idx) => {
    if (idx > 0) {
      content += '\n\n\n'
    }

    // Sheet name
    content += `=== ${sheet.name} ===\n`

    // Headers
    content += sheet.headers.join(',') + '\n'

    // Data
    sheet.data.forEach(row => {
      content += row.map(cell => {
        const cellStr = String(cell || '')
        if (cellStr.includes(',') || cellStr.includes('"')) {
          return `"${cellStr.replace(/"/g, '""')}"`
        }
        return cellStr
      }).join(',') + '\n'
    })

    // Totals row
    if (sheet.totals) {
      content += '\nTOTALES:,' + sheet.totals.slice(1).join(',') + '\n'
    }
  })

  const timestamp = options.includeTimestamp !== false
    ? `_${new Date().toISOString().split('T')[0]}`
    : ''

  downloadFile(content, `${options.filename}${timestamp}.csv`, 'text/csv;charset=utf-8;')
}

/**
 * Exportación avanzada con formato Excel real usando SheetJS (xlsx)
 * Requiere: npm install xlsx
 */
export async function exportToXLSX(options: ExcelExportOptions) {
  try {
    // Dynamic import para no cargar xlsx si no se usa
    const XLSX = await import('xlsx')

    const workbook = XLSX.utils.book_new()

    options.sheets.forEach(sheet => {
      // Crear datos con headers
      const wsData = [
        sheet.headers,
        ...sheet.data
      ]

      // Agregar totales si existen
      if (sheet.totals) {
        wsData.push(sheet.totals)
      }

      // Crear worksheet
      const ws = XLSX.utils.aoa_to_sheet(wsData)

      // Aplicar anchos de columna
      const colWidths = sheet.headers.map(() => ({ wch: 15 }))
      ws['!cols'] = colWidths

      // Agregar al workbook
      XLSX.utils.book_append_sheet(workbook, ws, sheet.name.substring(0, 31))
    })

    const timestamp = options.includeTimestamp !== false
      ? `_${new Date().toISOString().split('T')[0]}`
      : ''

    // Descargar
    XLSX.writeFile(workbook, `${options.filename}${timestamp}.xlsx`)
  } catch (error) {
    console.error('Error exporting to XLSX:', error)
    // Fallback to CSV
    exportToExcel(options)
  }
}

/**
 * Exportación a JSON
 */
export function exportToJSON(data: any, filename: string) {
  const jsonContent = JSON.stringify(data, null, 2)
  const timestamp = `_${new Date().toISOString().split('T')[0]}`
  downloadFile(jsonContent, `${filename}${timestamp}.json`, 'application/json')
}

/**
 * Helper para descargar archivos
 */
function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// ==================== TEMPLATES ESPECÍFICOS SICREP ====================

/**
 * Exportar certificaciones a Excel
 */
export function exportCertificationsToExcel(
  certifications: any[],
  providers: any[],
  filename: string = 'SICREP_Certificaciones'
) {
  const certSheet: ExcelSheet = {
    name: 'Certificaciones',
    headers: [
      'Código',
      'Proveedor',
      'Estado',
      'Fase',
      'Fecha Creación',
      'Fecha Actualización'
    ],
    data: certifications.map(cert => {
      const provider = providers.find(p => p.id === cert.providerId)
      return [
        cert.certificationCode || cert.code,
        provider?.name || 'N/A',
        cert.status.replace(/_/g, ' ').toUpperCase(),
        cert.currentPhase.replace(/_/g, ' '),
        new Date(cert.createdAt).toLocaleDateString('es-CL'),
        new Date(cert.updatedAt).toLocaleDateString('es-CL')
      ]
    })
  }

  exportToExcel({
    filename,
    sheets: [certSheet]
  })
}

/**
 * Exportar proveedores a Excel
 */
export function exportProvidersToExcel(
  providers: any[],
  filename: string = 'SICREP_Proveedores'
) {
  const providerSheet: ExcelSheet = {
    name: 'Proveedores',
    headers: [
      'Nombre',
      'RUT',
      'Capacidad Actual (kg)',
      'Capacidad Máxima (kg)',
      'Estado',
      'Tipo REP',
      'Email',
      'Teléfono'
    ],
    data: providers.map(p => [
      p.name,
      p.rut,
      p.currentCapacity,
      p.maxCapacity,
      p.status,
      p.repType || 'N/A',
      p.email || 'N/A',
      p.phone || 'N/A'
    ])
  }

  exportToExcel({
    filename,
    sheets: [providerSheet]
  })
}

/**
 * Exportar métricas ESG a Excel
 */
export function exportESGToExcel(
  esgMetrics: any[],
  filename: string = 'SICREP_Metricas_ESG'
) {
  const esgSheet: ExcelSheet = {
    name: 'Métricas ESG',
    headers: [
      'ID Certificación',
      'CO2 (tons)',
      'Reciclabilidad (%)',
      'Uso Agua (m³)',
      'Energía Renovable (%)',
      'Copper Mark',
      'Fecha'
    ],
    data: esgMetrics.map(esg => [
      esg.certificationId,
      esg.co2EmissionsTons,
      esg.recyclingRate,
      esg.waterUsageM3,
      esg.renewableEnergyPercent,
      esg.copperMarkCompliant ? 'Sí' : 'No',
      new Date(esg.createdAt).toLocaleDateString('es-CL')
    ])
  }

  // Calcular promedios
  const totals = [
    'PROMEDIOS',
    (esgMetrics.reduce((sum, e) => sum + parseFloat(e.co2EmissionsTons || 0), 0) / esgMetrics.length).toFixed(2),
    (esgMetrics.reduce((sum, e) => sum + parseFloat(e.recyclingRate || 0), 0) / esgMetrics.length).toFixed(2),
    (esgMetrics.reduce((sum, e) => sum + parseFloat(e.waterUsageM3 || 0), 0) / esgMetrics.length).toFixed(2),
    (esgMetrics.reduce((sum, e) => sum + parseFloat(e.renewableEnergyPercent || 0), 0) / esgMetrics.length).toFixed(2),
    '',
    ''
  ]

  esgSheet.totals = totals

  exportToExcel({
    filename,
    sheets: [esgSheet]
  })
}

/**
 * Exportar informe completo (múltiples hojas)
 */
export function exportFullReport(
  certifications: any[],
  providers: any[],
  esgMetrics: any[],
  filename: string = 'SICREP_Informe_Completo'
) {
  const sheets: ExcelSheet[] = []

  // Sheet 1: Resumen
  sheets.push({
    name: 'Resumen',
    headers: ['Métrica', 'Valor'],
    data: [
      ['Total Certificaciones', certifications.length],
      ['Certificaciones Activas', certifications.filter(c => c.status === 'approved' || c.status === 'active').length],
      ['Total Proveedores', providers.length],
      ['Proveedores Activos', providers.filter(p => p.status === 'active').length],
      ['Métricas ESG Registradas', esgMetrics.length],
      ['Fecha de Generación', new Date().toLocaleDateString('es-CL')]
    ]
  })

  // Sheet 2: Certificaciones
  sheets.push({
    name: 'Certificaciones',
    headers: ['Código', 'Proveedor', 'Estado', 'Fase', 'Fecha'],
    data: certifications.map(cert => {
      const provider = providers.find(p => p.id === cert.providerId)
      return [
        cert.certificationCode || cert.code,
        provider?.name || 'N/A',
        cert.status,
        cert.currentPhase,
        new Date(cert.createdAt).toLocaleDateString('es-CL')
      ]
    })
  })

  // Sheet 3: Proveedores
  sheets.push({
    name: 'Proveedores',
    headers: ['Nombre', 'RUT', 'Capacidad Actual', 'Capacidad Máxima', 'Estado'],
    data: providers.map(p => [
      p.name,
      p.rut,
      p.currentCapacity,
      p.maxCapacity,
      p.status
    ])
  })

  // Sheet 4: ESG
  if (esgMetrics.length > 0) {
    sheets.push({
      name: 'Métricas ESG',
      headers: ['Certificación', 'CO2', 'Reciclabilidad', 'Agua', 'Energía Renovable'],
      data: esgMetrics.map(esg => [
        esg.certificationId,
        esg.co2EmissionsTons,
        esg.recyclingRate,
        esg.waterUsageM3,
        esg.renewableEnergyPercent
      ])
    })
  }

  exportToExcel({
    filename,
    sheets
  })
}
