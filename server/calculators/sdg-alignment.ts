/**
 * SDG/ODS Alignment System - UN Sustainable Development Goals
 * Maps SICREP activities to 17 UN SDGs (Objetivos de Desarrollo Sostenible)
 *
 * Based on UN SDG Framework 2030 + SICREP ESG Manual 2025
 */

// ============================================================================
// SDG DEFINITIONS
// ============================================================================

export enum SDGGoal {
  SDG_1 = 'SDG_1',   // No Poverty
  SDG_2 = 'SDG_2',   // Zero Hunger
  SDG_3 = 'SDG_3',   // Good Health and Well-being
  SDG_4 = 'SDG_4',   // Quality Education
  SDG_5 = 'SDG_5',   // Gender Equality
  SDG_6 = 'SDG_6',   // Clean Water and Sanitation
  SDG_7 = 'SDG_7',   // Affordable and Clean Energy
  SDG_8 = 'SDG_8',   // Decent Work and Economic Growth
  SDG_9 = 'SDG_9',   // Industry, Innovation and Infrastructure
  SDG_10 = 'SDG_10', // Reduced Inequalities
  SDG_11 = 'SDG_11', // Sustainable Cities and Communities
  SDG_12 = 'SDG_12', // Responsible Consumption and Production
  SDG_13 = 'SDG_13', // Climate Action
  SDG_14 = 'SDG_14', // Life Below Water
  SDG_15 = 'SDG_15', // Life on Land
  SDG_16 = 'SDG_16', // Peace, Justice and Strong Institutions
  SDG_17 = 'SDG_17', // Partnerships for the Goals
}

export interface SDGInfo {
  id: SDGGoal;
  number: number;
  titleEN: string;
  titleES: string;
  descriptionES: string;
  color: string; // Official UN SDG color
  icon: string; // Unicode emoji or icon identifier
  relevanceToSICREP: 'high' | 'medium' | 'low';
}

export const SDG_CATALOG: Record<SDGGoal, SDGInfo> = {
  [SDGGoal.SDG_1]: {
    id: SDGGoal.SDG_1,
    number: 1,
    titleEN: 'No Poverty',
    titleES: 'Fin de la Pobreza',
    descriptionES: 'Erradicar la pobreza en todas sus formas en todo el mundo',
    color: '#E5243B',
    icon: '🏚️',
    relevanceToSICREP: 'low',
  },
  [SDGGoal.SDG_2]: {
    id: SDGGoal.SDG_2,
    number: 2,
    titleEN: 'Zero Hunger',
    titleES: 'Hambre Cero',
    descriptionES: 'Poner fin al hambre, lograr la seguridad alimentaria y la mejora de la nutrición',
    color: '#DDA63A',
    icon: '🌾',
    relevanceToSICREP: 'low',
  },
  [SDGGoal.SDG_3]: {
    id: SDGGoal.SDG_3,
    number: 3,
    titleEN: 'Good Health and Well-being',
    titleES: 'Salud y Bienestar',
    descriptionES: 'Garantizar una vida sana y promover el bienestar para todos',
    color: '#4C9F38',
    icon: '🏥',
    relevanceToSICREP: 'medium',
  },
  [SDGGoal.SDG_4]: {
    id: SDGGoal.SDG_4,
    number: 4,
    titleEN: 'Quality Education',
    titleES: 'Educación de Calidad',
    descriptionES: 'Garantizar una educación inclusiva, equitativa y de calidad',
    color: '#C5192D',
    icon: '📚',
    relevanceToSICREP: 'medium',
  },
  [SDGGoal.SDG_5]: {
    id: SDGGoal.SDG_5,
    number: 5,
    titleEN: 'Gender Equality',
    titleES: 'Igualdad de Género',
    descriptionES: 'Lograr la igualdad de género y empoderar a todas las mujeres y niñas',
    color: '#FF3A21',
    icon: '⚖️',
    relevanceToSICREP: 'high',
  },
  [SDGGoal.SDG_6]: {
    id: SDGGoal.SDG_6,
    number: 6,
    titleEN: 'Clean Water and Sanitation',
    titleES: 'Agua Limpia y Saneamiento',
    descriptionES: 'Garantizar la disponibilidad y gestión sostenible del agua',
    color: '#26BDE2',
    icon: '💧',
    relevanceToSICREP: 'high',
  },
  [SDGGoal.SDG_7]: {
    id: SDGGoal.SDG_7,
    number: 7,
    titleEN: 'Affordable and Clean Energy',
    titleES: 'Energía Asequible y No Contaminante',
    descriptionES: 'Garantizar el acceso a energía asequible, fiable, sostenible y moderna',
    color: '#FCC30B',
    icon: '⚡',
    relevanceToSICREP: 'high',
  },
  [SDGGoal.SDG_8]: {
    id: SDGGoal.SDG_8,
    number: 8,
    titleEN: 'Decent Work and Economic Growth',
    titleES: 'Trabajo Decente y Crecimiento Económico',
    descriptionES: 'Promover el crecimiento económico sostenido, inclusivo y sostenible',
    color: '#A21942',
    icon: '💼',
    relevanceToSICREP: 'high',
  },
  [SDGGoal.SDG_9]: {
    id: SDGGoal.SDG_9,
    number: 9,
    titleEN: 'Industry, Innovation and Infrastructure',
    titleES: 'Industria, Innovación e Infraestructura',
    descriptionES: 'Construir infraestructuras resilientes, promover la industrialización inclusiva',
    color: '#FD6925',
    icon: '🏭',
    relevanceToSICREP: 'high',
  },
  [SDGGoal.SDG_10]: {
    id: SDGGoal.SDG_10,
    number: 10,
    titleEN: 'Reduced Inequalities',
    titleES: 'Reducción de las Desigualdades',
    descriptionES: 'Reducir la desigualdad en los países y entre ellos',
    color: '#DD1367',
    icon: '🤝',
    relevanceToSICREP: 'medium',
  },
  [SDGGoal.SDG_11]: {
    id: SDGGoal.SDG_11,
    number: 11,
    titleEN: 'Sustainable Cities and Communities',
    titleES: 'Ciudades y Comunidades Sostenibles',
    descriptionES: 'Lograr que las ciudades sean inclusivas, seguras, resilientes y sostenibles',
    color: '#FD9D24',
    icon: '🏙️',
    relevanceToSICREP: 'medium',
  },
  [SDGGoal.SDG_12]: {
    id: SDGGoal.SDG_12,
    number: 12,
    titleEN: 'Responsible Consumption and Production',
    titleES: 'Producción y Consumo Responsable',
    descriptionES: 'Garantizar modalidades de consumo y producción sostenibles',
    color: '#BF8B2E',
    icon: '♻️',
    relevanceToSICREP: 'high',
  },
  [SDGGoal.SDG_13]: {
    id: SDGGoal.SDG_13,
    number: 13,
    titleEN: 'Climate Action',
    titleES: 'Acción por el Clima',
    descriptionES: 'Adoptar medidas urgentes para combatir el cambio climático',
    color: '#3F7E44',
    icon: '🌍',
    relevanceToSICREP: 'high',
  },
  [SDGGoal.SDG_14]: {
    id: SDGGoal.SDG_14,
    number: 14,
    titleEN: 'Life Below Water',
    titleES: 'Vida Submarina',
    descriptionES: 'Conservar y utilizar sosteniblemente los océanos, mares y recursos marinos',
    color: '#0A97D9',
    icon: '🐠',
    relevanceToSICREP: 'low',
  },
  [SDGGoal.SDG_15]: {
    id: SDGGoal.SDG_15,
    number: 15,
    titleEN: 'Life on Land',
    titleES: 'Vida de Ecosistemas Terrestres',
    descriptionES: 'Proteger, restablecer y promover el uso sostenible de ecosistemas terrestres',
    color: '#56C02B',
    icon: '🌳',
    relevanceToSICREP: 'medium',
  },
  [SDGGoal.SDG_16]: {
    id: SDGGoal.SDG_16,
    number: 16,
    titleEN: 'Peace, Justice and Strong Institutions',
    titleES: 'Paz, Justicia e Instituciones Sólidas',
    descriptionES: 'Promover sociedades pacíficas e inclusivas, acceso a la justicia',
    color: '#00689D',
    icon: '⚖️',
    relevanceToSICREP: 'high',
  },
  [SDGGoal.SDG_17]: {
    id: SDGGoal.SDG_17,
    number: 17,
    titleEN: 'Partnerships for the Goals',
    titleES: 'Alianzas para Lograr los Objetivos',
    descriptionES: 'Fortalecer los medios de ejecución y revitalizar la alianza mundial',
    color: '#19486A',
    icon: '🤝',
    relevanceToSICREP: 'medium',
  },
};

// ============================================================================
// SICREP ACTIVITY MAPPING
// ============================================================================

export interface SICREPActivity {
  category: 'environmental' | 'social' | 'governance' | 'operational';
  activityType: string;
  description: string;
  mappedSDGs: Array<{
    sdg: SDGGoal;
    relevance: 'primary' | 'secondary';
    contribution: number; // 0-100 (how much this activity contributes)
    specificTargets: string[]; // UN target numbers (e.g., "12.5", "13.3")
  }>;
}

/**
 * SICREP Activity Catalog with SDG mappings
 */
export const SICREP_ACTIVITY_CATALOG: SICREPActivity[] = [
  // ENVIRONMENTAL ACTIVITIES
  {
    category: 'environmental',
    activityType: 'carbon_footprint_reduction',
    description: 'Reducción de huella de carbono en embalajes',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_13,
        relevance: 'primary',
        contribution: 90,
        specificTargets: ['13.2', '13.3'], // Climate action
      },
      {
        sdg: SDGGoal.SDG_12,
        relevance: 'secondary',
        contribution: 70,
        specificTargets: ['12.2', '12.5'], // Sustainable consumption
      },
    ],
  },
  {
    category: 'environmental',
    activityType: 'recyclability_improvement',
    description: 'Aumento de reciclabilidad de materiales (>76%)',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_12,
        relevance: 'primary',
        contribution: 95,
        specificTargets: ['12.2', '12.4', '12.5'], // Sustainable management, waste reduction
      },
      {
        sdg: SDGGoal.SDG_11,
        relevance: 'secondary',
        contribution: 60,
        specificTargets: ['11.6'], // Environmental impact of cities
      },
    ],
  },
  {
    category: 'environmental',
    activityType: 'renewable_energy_use',
    description: 'Uso de energía renovable en producción',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_7,
        relevance: 'primary',
        contribution: 90,
        specificTargets: ['7.2', '7.3'], // Renewable energy, energy efficiency
      },
      {
        sdg: SDGGoal.SDG_13,
        relevance: 'secondary',
        contribution: 75,
        specificTargets: ['13.2'], // Climate action
      },
    ],
  },
  {
    category: 'environmental',
    activityType: 'water_management',
    description: 'Gestión eficiente de recursos hídricos',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_6,
        relevance: 'primary',
        contribution: 85,
        specificTargets: ['6.3', '6.4'], // Water quality, water-use efficiency
      },
      {
        sdg: SDGGoal.SDG_12,
        relevance: 'secondary',
        contribution: 50,
        specificTargets: ['12.2'], // Sustainable management
      },
    ],
  },
  {
    category: 'environmental',
    activityType: 'waste_management_program',
    description: 'Programa de gestión de residuos certificado',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_12,
        relevance: 'primary',
        contribution: 90,
        specificTargets: ['12.4', '12.5'], // Waste management
      },
      {
        sdg: SDGGoal.SDG_11,
        relevance: 'secondary',
        contribution: 65,
        specificTargets: ['11.6'], // Environmental impact
      },
    ],
  },

  // SOCIAL ACTIVITIES
  {
    category: 'social',
    activityType: 'worker_safety',
    description: 'Seguridad laboral y prevención de accidentes',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_8,
        relevance: 'primary',
        contribution: 85,
        specificTargets: ['8.8'], // Safe working environments
      },
      {
        sdg: SDGGoal.SDG_3,
        relevance: 'secondary',
        contribution: 70,
        specificTargets: ['3.9'], // Health and well-being
      },
    ],
  },
  {
    category: 'social',
    activityType: 'employee_training',
    description: 'Capacitación y desarrollo de empleados',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_4,
        relevance: 'primary',
        contribution: 80,
        specificTargets: ['4.3', '4.4'], // Education, skills for employment
      },
      {
        sdg: SDGGoal.SDG_8,
        relevance: 'secondary',
        contribution: 70,
        specificTargets: ['8.2'], // Economic productivity through skills
      },
    ],
  },
  {
    category: 'social',
    activityType: 'gender_equality',
    description: 'Políticas de igualdad de género y diversidad',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_5,
        relevance: 'primary',
        contribution: 90,
        specificTargets: ['5.1', '5.5'], // Gender equality, women in leadership
      },
      {
        sdg: SDGGoal.SDG_10,
        relevance: 'secondary',
        contribution: 75,
        specificTargets: ['10.2', '10.3'], // Reduced inequalities
      },
    ],
  },
  {
    category: 'social',
    activityType: 'fair_wages',
    description: 'Cumplimiento de salarios justos',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_8,
        relevance: 'primary',
        contribution: 85,
        specificTargets: ['8.5'], // Equal pay for equal work
      },
      {
        sdg: SDGGoal.SDG_10,
        relevance: 'secondary',
        contribution: 60,
        specificTargets: ['10.4'], // Fiscal policies for equality
      },
    ],
  },
  {
    category: 'social',
    activityType: 'community_engagement',
    description: 'Programas de involucramiento comunitario',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_11,
        relevance: 'primary',
        contribution: 75,
        specificTargets: ['11.3'], // Inclusive urbanization
      },
      {
        sdg: SDGGoal.SDG_17,
        relevance: 'secondary',
        contribution: 65,
        specificTargets: ['17.17'], // Partnerships
      },
    ],
  },

  // GOVERNANCE ACTIVITIES
  {
    category: 'governance',
    activityType: 'ethics_anticorruption',
    description: 'Código de ética y políticas anti-corrupción',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_16,
        relevance: 'primary',
        contribution: 90,
        specificTargets: ['16.5', '16.6'], // Reduce corruption, effective institutions
      },
      {
        sdg: SDGGoal.SDG_17,
        relevance: 'secondary',
        contribution: 60,
        specificTargets: ['17.14'], // Policy coherence
      },
    ],
  },
  {
    category: 'governance',
    activityType: 'transparency_reporting',
    description: 'Reportes de sostenibilidad y transparencia',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_12,
        relevance: 'primary',
        contribution: 70,
        specificTargets: ['12.6'], // Sustainability reporting
      },
      {
        sdg: SDGGoal.SDG_16,
        relevance: 'secondary',
        contribution: 75,
        specificTargets: ['16.6'], // Accountable institutions
      },
    ],
  },
  {
    category: 'governance',
    activityType: 'supplier_esg_screening',
    description: 'Evaluación ESG de proveedores',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_12,
        relevance: 'primary',
        contribution: 80,
        specificTargets: ['12.7'], // Sustainable public procurement
      },
      {
        sdg: SDGGoal.SDG_17,
        relevance: 'secondary',
        contribution: 70,
        specificTargets: ['17.16'], // Multi-stakeholder partnerships
      },
    ],
  },

  // OPERATIONAL ACTIVITIES
  {
    category: 'operational',
    activityType: 'blockchain_traceability',
    description: 'Trazabilidad con blockchain y NFC',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_9,
        relevance: 'primary',
        contribution: 75,
        specificTargets: ['9.4', '9.5'], // Sustainable infrastructure, innovation
      },
      {
        sdg: SDGGoal.SDG_12,
        relevance: 'secondary',
        contribution: 70,
        specificTargets: ['12.8'], // Information for sustainable lifestyles
      },
    ],
  },
  {
    category: 'operational',
    activityType: 'rep_compliance',
    description: 'Cumplimiento Ley REP 20.920',
    mappedSDGs: [
      {
        sdg: SDGGoal.SDG_12,
        relevance: 'primary',
        contribution: 95,
        specificTargets: ['12.4', '12.5'], // Waste management, recycling
      },
      {
        sdg: SDGGoal.SDG_16,
        relevance: 'secondary',
        contribution: 55,
        specificTargets: ['16.6'], // Effective institutions
      },
    ],
  },
];

// ============================================================================
// SDG ALIGNMENT CALCULATION
// ============================================================================

export interface SDGAlignmentInput {
  activities: Array<{
    activityType: string;
    implemented: boolean;
    performanceScore: number; // 0-100
  }>;
}

export interface SDGContribution {
  sdg: SDGGoal;
  sdgInfo: SDGInfo;
  totalContribution: number; // 0-100
  primaryActivities: string[];
  secondaryActivities: string[];
  specificTargets: string[];
  status: 'excellent' | 'good' | 'moderate' | 'low' | 'none';
}

export interface SDGAlignmentResult {
  overallAlignment: number; // 0-100 (average across all relevant SDGs)
  totalSDGsAddressed: number; // How many SDGs are being addressed
  sdgContributions: SDGContribution[];
  topSDGs: SDGContribution[]; // Top 5 SDGs by contribution
  gapsAndOpportunities: string[];
  alignmentClassification: 'industry_leader' | 'strong' | 'average' | 'emerging' | 'minimal';
}

/**
 * Calculate SDG alignment based on SICREP activities
 */
export function calculateSDGAlignment(input: SDGAlignmentInput): SDGAlignmentResult {
  const sdgMap = new Map<SDGGoal, {
    totalContribution: number;
    primaryActivities: string[];
    secondaryActivities: string[];
    targetsSet: Set<string>;
  }>();

  // Initialize all relevant SDGs
  Object.values(SDGGoal).forEach(sdg => {
    sdgMap.set(sdg, {
      totalContribution: 0,
      primaryActivities: [],
      secondaryActivities: [],
      targetsSet: new Set(),
    });
  });

  // Process each activity
  input.activities.forEach(activity => {
    if (!activity.implemented) return;

    const activityDef = SICREP_ACTIVITY_CATALOG.find(
      a => a.activityType === activity.activityType
    );

    if (!activityDef) return;

    activityDef.mappedSDGs.forEach(mapping => {
      const sdgData = sdgMap.get(mapping.sdg)!;

      // Calculate contribution: base contribution × performance score
      const contribution = (mapping.contribution / 100) * (activity.performanceScore / 100) * 100;

      sdgData.totalContribution += contribution;

      // Track activities
      if (mapping.relevance === 'primary') {
        sdgData.primaryActivities.push(activityDef.description);
      } else {
        sdgData.secondaryActivities.push(activityDef.description);
      }

      // Track targets
      mapping.specificTargets.forEach(target => sdgData.targetsSet.add(target));
    });
  });

  // Build SDG contributions
  const sdgContributions: SDGContribution[] = [];

  sdgMap.forEach((data, sdg) => {
    const normalizedContribution = Math.min(100, data.totalContribution);

    let status: SDGContribution['status'];
    if (normalizedContribution >= 80) status = 'excellent';
    else if (normalizedContribution >= 60) status = 'good';
    else if (normalizedContribution >= 40) status = 'moderate';
    else if (normalizedContribution >= 20) status = 'low';
    else status = 'none';

    sdgContributions.push({
      sdg,
      sdgInfo: SDG_CATALOG[sdg],
      totalContribution: Number(normalizedContribution.toFixed(1)),
      primaryActivities: data.primaryActivities,
      secondaryActivities: data.secondaryActivities,
      specificTargets: Array.from(data.targetsSet).sort(),
      status,
    });
  });

  // Sort by contribution
  sdgContributions.sort((a, b) => b.totalContribution - a.totalContribution);

  // Calculate overall alignment (average of SDGs with contribution > 0)
  const activeSDGs = sdgContributions.filter(s => s.totalContribution > 0);
  const overallAlignment = activeSDGs.length > 0
    ? activeSDGs.reduce((sum, s) => sum + s.totalContribution, 0) / activeSDGs.length
    : 0;

  // Top 5 SDGs
  const topSDGs = sdgContributions.slice(0, 5);

  // Classification
  let alignmentClassification: SDGAlignmentResult['alignmentClassification'];
  if (overallAlignment >= 75 && activeSDGs.length >= 10) alignmentClassification = 'industry_leader';
  else if (overallAlignment >= 60 && activeSDGs.length >= 7) alignmentClassification = 'strong';
  else if (overallAlignment >= 45 && activeSDGs.length >= 5) alignmentClassification = 'average';
  else if (overallAlignment >= 30 || activeSDGs.length >= 3) alignmentClassification = 'emerging';
  else alignmentClassification = 'minimal';

  // Gaps and Opportunities
  const gapsAndOpportunities = identifySDGGaps(sdgContributions, input.activities);

  return {
    overallAlignment: Number(overallAlignment.toFixed(1)),
    totalSDGsAddressed: activeSDGs.length,
    sdgContributions,
    topSDGs,
    gapsAndOpportunities,
    alignmentClassification,
  };
}

function identifySDGGaps(
  contributions: SDGContribution[],
  activities: SDGAlignmentInput['activities']
): string[] {
  const gaps: string[] = [];

  // High-relevance SDGs with low contribution
  const highRelevanceSDGs = [
    SDGGoal.SDG_5, SDGGoal.SDG_6, SDGGoal.SDG_7, SDGGoal.SDG_8,
    SDGGoal.SDG_9, SDGGoal.SDG_12, SDGGoal.SDG_13, SDGGoal.SDG_16,
  ];

  highRelevanceSDGs.forEach(sdgGoal => {
    const contribution = contributions.find(c => c.sdg === sdgGoal);
    if (contribution && contribution.totalContribution < 50) {
      gaps.push(
        `${contribution.sdgInfo.titleES} (ODS ${contribution.sdgInfo.number}): Contribución ${contribution.totalContribution}% - OPORTUNIDAD DE MEJORA`
      );
    }
  });

  // Specific activity recommendations
  const implementedActivities = new Set(
    activities.filter(a => a.implemented).map(a => a.activityType)
  );

  const missingHighImpact = [
    { type: 'carbon_footprint_reduction', sdg: 'ODS 13 (Acción por el Clima)' },
    { type: 'recyclability_improvement', sdg: 'ODS 12 (Consumo Responsable)' },
    { type: 'renewable_energy_use', sdg: 'ODS 7 (Energía Limpia)' },
    { type: 'ethics_anticorruption', sdg: 'ODS 16 (Paz y Justicia)' },
  ];

  missingHighImpact.forEach(activity => {
    if (!implementedActivities.has(activity.type)) {
      gaps.push(`Implementar actividad de ${activity.type} para fortalecer ${activity.sdg}`);
    }
  });

  return gaps.slice(0, 8); // Top 8 gaps
}

/**
 * Generate SDG report summary
 */
export function generateSDGReportSummary(result: SDGAlignmentResult): string {
  const lines: string[] = [];

  lines.push(`RESUMEN ALINEACIÓN CON ODS (Objetivos de Desarrollo Sostenible)`);
  lines.push(`====================================================================`);
  lines.push(``);
  lines.push(`Alineación General: ${result.overallAlignment}% (${result.alignmentClassification})`);
  lines.push(`Total ODS Abordados: ${result.totalSDGsAddressed}/17`);
  lines.push(``);
  lines.push(`TOP 5 ODS CON MAYOR CONTRIBUCIÓN:`);
  lines.push(`----------------------------------`);

  result.topSDGs.forEach((contribution, idx) => {
    if (contribution.totalContribution > 0) {
      lines.push(
        `${idx + 1}. ODS ${contribution.sdgInfo.number} - ${contribution.sdgInfo.titleES}: ${contribution.totalContribution}% (${contribution.status})`
      );
      lines.push(`   Actividades primarias: ${contribution.primaryActivities.length}`);
      lines.push(`   Metas específicas: ${contribution.specificTargets.join(', ')}`);
      lines.push(``);
    }
  });

  if (result.gapsAndOpportunities.length > 0) {
    lines.push(`OPORTUNIDADES DE MEJORA:`);
    lines.push(`------------------------`);
    result.gapsAndOpportunities.forEach((gap, idx) => {
      lines.push(`${idx + 1}. ${gap}`);
    });
  }

  return lines.join('\n');
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  SDG_CATALOG,
  SICREP_ACTIVITY_CATALOG,
  calculateSDGAlignment,
  generateSDGReportSummary,
};
