'use client'

export type Country = 'chile' | 'peru';

const STORAGE_KEY = 'sicrep_selected_country';

export function getSelectedCountry(): Country {
  if (typeof window === 'undefined') return 'chile';
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'chile' || stored === 'peru') {
    return stored;
  }
  return 'chile';
}

export function setSelectedCountry(country: Country): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, country);
}

export function clearSelectedCountry(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export const countryConfig = {
  chile: {
    name: 'Chile',
    flag: '🇨🇱',
    currency: 'UF',
    law: 'Ley 20.920',
    regulator: 'SERNAP/RETC',
    pricing: {
      initial: 15,
      monthly: 5,
      sustainabilityInitial: 8,
      sustainabilityMonthly: 2,
    },
  },
  peru: {
    name: 'Perú',
    flag: '🇵🇪',
    currency: 'PEN',
    law: 'Ley de Gestión de Residuos',
    regulator: 'MINAM',
    pricing: {
      initial: 500,
      monthly: 150,
      sustainabilityInitial: 300,
      sustainabilityMonthly: 75,
    },
  },
};

export function getCountryConfig(country: Country = getSelectedCountry()) {
  return countryConfig[country];
}

export const translations = {
  chile: {
    system: 'SICREP',
    systemFull: 'Sistema Integral de Acreditación REP',
    law: 'Ley 20.920',
    process: 'Acreditación',
    status: 'Acreditado',
    document: 'Certificado REP',
    welcomeTitle: 'Bienvenido a SICREP',
    welcomeDesc: 'Sistema de Acreditación de Responsabilidad Extendida del Productor',
    initialPrice: '15 UF',
    monthlyPrice: '5 UF/mes',
  },
  peru: {
    system: 'SAP',
    systemFull: 'Sistema de Acreditación Peruana',
    law: 'Ley de Responsabilidad Extendida del Productor',
    process: 'Verificación',
    status: 'Verificado',
    document: 'Certificado de Conformidad',
    welcomeTitle: 'Bienvenido a SAP',
    welcomeDesc: 'Sistema de Acreditación de Responsabilidad Extendida del Productor - Perú',
    initialPrice: '500 PEN',
    monthlyPrice: '150 PEN/mes',
  },
};

export function getTranslations(country: Country) {
  return translations[country];
}

export const ROLE_DASHBOARD_MAP: Record<string, string> = {
  super_admin: '/dashboard/admin',
  admin: '/dashboard/admin',
  gerente_general: '/dashboard/gerente-general',
  manager_operaciones: '/dashboard/manager-operaciones',
  cps: '/dashboard/cps',
  evaluador: '/dashboard/evaluador',
  auditor: '/dashboard/auditor',
  comite: '/dashboard/comite',
  proveedor: '/dashboard/proveedor',
  sustentabilidad_empresas: '/dashboard/sustentabilidad-empresas',
  viewer: '/dashboard/viewer',
  analista: '/dashboard/analista',
  coordinador: '/dashboard/coordinador',
  tecnico: '/dashboard/tecnico',
  inspector: '/dashboard/inspector',
  supervisor: '/dashboard/supervisor',
  monitoreo: '/monitor',
};

export function getDashboardForRole(role: string): string {
  return ROLE_DASHBOARD_MAP[role] || '/dashboard/viewer';
}
