import { NextResponse } from 'next/server'

export async function GET() {
  // Simulación de datos en tiempo real
  // En producción, esto consultaría la base de datos
  const stats = {
    totalCertifications: 450,
    activeProviders: 127,
    approvalRate: 88.2,
    averageESGScore: 87.5,
    monthlyGrowth: {
      certifications: 12.5,
      providers: 8.3,
      approvalRate: 3.1,
      esgScore: 2.8,
    },
    recentActivity: [
      {
        id: 1,
        type: 'certification',
        provider: 'MinTech SA',
        action: 'Certificación aprobada',
        timestamp: new Date().toISOString(),
      },
      {
        id: 2,
        type: 'esg',
        provider: 'EcoPackaging',
        action: 'Métricas ESG actualizadas',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 3,
        type: 'provider',
        provider: 'GreenSupply',
        action: 'Nuevo proveedor registrado',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
      },
    ],
    topProviders: [
      { name: 'MinTech SA', score: 95, certifications: 24 },
      { name: 'EcoPackaging', score: 92, certifications: 18 },
      { name: 'GreenSupply', score: 88, certifications: 15 },
      { name: 'SustainCorp', score: 85, certifications: 12 },
      { name: 'CleanMining', score: 90, certifications: 20 },
    ],
  }

  return NextResponse.json(stats)
}
