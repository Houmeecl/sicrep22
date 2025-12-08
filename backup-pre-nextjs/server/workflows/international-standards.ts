/**
 * Estándares Internacionales de Certificación
 * ISO 14001, ISO 9001, GRI, CDP, Copper Mark, SA8000
 */

export interface InternationalStandard {
  id: string;
  name: string;
  fullName: string;
  organization: string;
  category: "environmental" | "quality" | "social" | "sustainability";
  requirements: StandardRequirement[];
  scoring: ScoringCriteria;
}

export interface StandardRequirement {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  mandatory: boolean;
  evidence: string[];
  auditPoints: number;
}

export interface ScoringCriteria {
  maxScore: number;
  passingScore: number;
  categories: {
    name: string;
    weight: number;
    maxPoints: number;
  }[];
}

/**
 * ISO 14001:2015 - Sistema de Gestión Ambiental
 */
export const ISO_14001: InternationalStandard = {
  id: "iso_14001",
  name: "ISO 14001",
  fullName: "ISO 14001:2015 - Environmental Management Systems",
  organization: "International Organization for Standardization",
  category: "environmental",
  requirements: [
    {
      id: "iso14001_4.1",
      code: "4.1",
      title: "Comprensión de la organización y su contexto",
      description: "La organización debe determinar las cuestiones externas e internas pertinentes",
      category: "Contexto de la Organización",
      mandatory: true,
      evidence: ["Análisis FODA", "Matriz de partes interesadas", "Análisis de contexto"],
      auditPoints: 5,
    },
    {
      id: "iso14001_4.2",
      code: "4.2",
      title: "Necesidades y expectativas de las partes interesadas",
      description: "Identificar partes interesadas y sus requisitos ambientales",
      category: "Contexto de la Organización",
      mandatory: true,
      evidence: ["Registro de partes interesadas", "Matriz de expectativas"],
      auditPoints: 5,
    },
    {
      id: "iso14001_5.1",
      code: "5.1",
      title: "Liderazgo y compromiso",
      description: "Alta dirección debe demostrar liderazgo y compromiso con SGA",
      category: "Liderazgo",
      mandatory: true,
      evidence: ["Política ambiental firmada", "Actas de revisión gerencial"],
      auditPoints: 10,
    },
    {
      id: "iso14001_6.1",
      code: "6.1",
      title: "Acciones para abordar riesgos y oportunidades",
      description: "Identificar y evaluar aspectos ambientales y requisitos legales",
      category: "Planificación",
      mandatory: true,
      evidence: [
        "Matriz de aspectos e impactos ambientales",
        "Matriz de requisitos legales",
        "Evaluación de riesgos ambientales",
      ],
      auditPoints: 15,
    },
    {
      id: "iso14001_6.2",
      code: "6.2",
      title: "Objetivos ambientales y planificación",
      description: "Establecer objetivos ambientales medibles y planes de acción",
      category: "Planificación",
      mandatory: true,
      evidence: ["Objetivos ambientales documentados", "Planes de acción", "Indicadores KPI"],
      auditPoints: 10,
    },
    {
      id: "iso14001_8.1",
      code: "8.1",
      title: "Planificación y control operacional",
      description: "Establecer controles operacionales para aspectos ambientales significativos",
      category: "Operación",
      mandatory: true,
      evidence: [
        "Procedimientos operacionales",
        "Controles de aspectos ambientales",
        "Criterios operacionales",
      ],
      auditPoints: 15,
    },
    {
      id: "iso14001_9.1",
      code: "9.1",
      title: "Seguimiento, medición, análisis y evaluación",
      description: "Monitorear y medir procesos relacionados con aspectos ambientales",
      category: "Evaluación del Desempeño",
      mandatory: true,
      evidence: [
        "Programa de monitoreo",
        "Registros de mediciones",
        "Análisis de tendencias",
      ],
      auditPoints: 10,
    },
    {
      id: "iso14001_10.1",
      code: "10.1",
      title: "Mejora continua",
      description: "Mejorar continuamente la idoneidad, adecuación y eficacia del SGA",
      category: "Mejora",
      mandatory: true,
      evidence: [
        "Planes de mejora",
        "Acciones correctivas",
        "Evidencias de mejora",
      ],
      auditPoints: 10,
    },
  ],
  scoring: {
    maxScore: 100,
    passingScore: 70,
    categories: [
      { name: "Contexto de la Organización", weight: 0.15, maxPoints: 15 },
      { name: "Liderazgo", weight: 0.15, maxPoints: 15 },
      { name: "Planificación", weight: 0.25, maxPoints: 25 },
      { name: "Operación", weight: 0.20, maxPoints: 20 },
      { name: "Evaluación del Desempeño", weight: 0.15, maxPoints: 15 },
      { name: "Mejora", weight: 0.10, maxPoints: 10 },
    ],
  },
};

/**
 * GRI Standards - Global Reporting Initiative
 */
export const GRI_STANDARDS: InternationalStandard = {
  id: "gri_standards",
  name: "GRI Standards",
  fullName: "GRI Standards - Sustainability Reporting",
  organization: "Global Reporting Initiative",
  category: "sustainability",
  requirements: [
    {
      id: "gri_102",
      code: "GRI 102",
      title: "Contenidos Generales",
      description: "Información general sobre la organización y sus prácticas de reporting",
      category: "Universal Standards",
      mandatory: true,
      evidence: ["Perfil organizacional", "Estrategia", "Ética e integridad"],
      auditPoints: 15,
    },
    {
      id: "gri_301",
      code: "GRI 301",
      title: "Materiales",
      description: "Gestión de materiales y economía circular",
      category: "Environmental",
      mandatory: true,
      evidence: [
        "Peso o volumen de materiales",
        "Porcentaje de materiales reciclados",
        "Productos recuperados",
      ],
      auditPoints: 15,
    },
    {
      id: "gri_302",
      code: "GRI 302",
      title: "Energía",
      description: "Consumo energético y eficiencia",
      category: "Environmental",
      mandatory: true,
      evidence: [
        "Consumo energético dentro de la organización",
        "Intensidad energética",
        "Reducción del consumo",
      ],
      auditPoints: 15,
    },
    {
      id: "gri_305",
      code: "GRI 305",
      title: "Emisiones",
      description: "Emisiones de GEI (Gases de Efecto Invernadero)",
      category: "Environmental",
      mandatory: true,
      evidence: [
        "Emisiones directas Scope 1",
        "Emisiones indirectas Scope 2",
        "Otras emisiones indirectas Scope 3",
        "Intensidad de emisiones",
      ],
      auditPoints: 20,
    },
    {
      id: "gri_306",
      code: "GRI 306",
      title: "Residuos",
      description: "Gestión de residuos y economía circular",
      category: "Environmental",
      mandatory: true,
      evidence: [
        "Generación de residuos",
        "Residuos por tipo y método de disposición",
        "Residuos desviados de disposición",
      ],
      auditPoints: 15,
    },
    {
      id: "gri_308",
      code: "GRI 308",
      title: "Evaluación Ambiental de Proveedores",
      description: "Screening ambiental de proveedores",
      category: "Environmental",
      mandatory: false,
      evidence: [
        "Nuevos proveedores evaluados",
        "Impactos ambientales negativos en cadena de suministro",
      ],
      auditPoints: 10,
    },
  ],
  scoring: {
    maxScore: 100,
    passingScore: 65,
    categories: [
      { name: "Universal Standards", weight: 0.20, maxPoints: 20 },
      { name: "Environmental", weight: 0.80, maxPoints: 80 },
    ],
  },
};

/**
 * CDP Climate Change - Carbon Disclosure Project
 */
export const CDP_CLIMATE: InternationalStandard = {
  id: "cdp_climate",
  name: "CDP Climate Change",
  fullName: "CDP Climate Change Questionnaire",
  organization: "Carbon Disclosure Project",
  category: "environmental",
  requirements: [
    {
      id: "cdp_cc1",
      code: "CC1",
      title: "Gobernanza del Cambio Climático",
      description: "Supervisión del consejo sobre cuestiones relacionadas con el clima",
      category: "Governance",
      mandatory: true,
      evidence: ["Estructura de gobernanza", "Responsabilidades del consejo"],
      auditPoints: 10,
    },
    {
      id: "cdp_cc2",
      code: "CC2",
      title: "Riesgos y Oportunidades Climáticas",
      description: "Identificación de riesgos y oportunidades relacionados con el clima",
      category: "Risk Management",
      mandatory: true,
      evidence: [
        "Evaluación de riesgos climáticos",
        "Análisis de escenarios",
        "Impactos financieros",
      ],
      auditPoints: 20,
    },
    {
      id: "cdp_cc6",
      code: "CC6",
      title: "Emisiones Scope 1 y 2",
      description: "Emisiones de GEI directas e indirectas de energía",
      category: "Emissions",
      mandatory: true,
      evidence: [
        "Inventario de emisiones Scope 1",
        "Inventario de emisiones Scope 2",
        "Metodología de cálculo",
      ],
      auditPoints: 25,
    },
    {
      id: "cdp_cc7",
      code: "CC7",
      title: "Emisiones Scope 3",
      description: "Otras emisiones indirectas en la cadena de valor",
      category: "Emissions",
      mandatory: true,
      evidence: [
        "Inventario Scope 3 por categoría",
        "Emisiones upstream",
        "Emisiones downstream",
      ],
      auditPoints: 20,
    },
    {
      id: "cdp_cc11",
      code: "CC11",
      title: "Precio Interno del Carbono",
      description: "Uso de precios internos del carbono",
      category: "Strategy",
      mandatory: false,
      evidence: ["Precio sombra del carbono", "Tasa interna de carbono"],
      auditPoints: 10,
    },
    {
      id: "cdp_cc12",
      code: "CC12",
      title: "Compromiso con Actores de la Cadena de Valor",
      description: "Engagement con proveedores y clientes sobre cambio climático",
      category: "Engagement",
      mandatory: true,
      evidence: [
        "Estrategia de engagement",
        "Métricas de proveedores",
        "Iniciativas de colaboración",
      ],
      auditPoints: 15,
    },
  ],
  scoring: {
    maxScore: 100,
    passingScore: 70,
    categories: [
      { name: "Governance", weight: 0.10, maxPoints: 10 },
      { name: "Risk Management", weight: 0.20, maxPoints: 20 },
      { name: "Emissions", weight: 0.45, maxPoints: 45 },
      { name: "Strategy", weight: 0.10, maxPoints: 10 },
      { name: "Engagement", weight: 0.15, maxPoints: 15 },
    ],
  },
};

/**
 * Copper Mark - Responsible Production Standard
 */
export const COPPER_MARK: InternationalStandard = {
  id: "copper_mark",
  name: "Copper Mark",
  fullName: "The Copper Mark - Responsible Production",
  organization: "The Copper Mark Company",
  category: "sustainability",
  requirements: [
    {
      id: "cm_env1",
      code: "ENV-1",
      title: "Gestión Ambiental",
      description: "Sistema de gestión ambiental efectivo",
      category: "Environmental Stewardship",
      mandatory: true,
      evidence: ["Sistema de gestión certificado", "Política ambiental", "Procedimientos"],
      auditPoints: 15,
    },
    {
      id: "cm_env2",
      code: "ENV-2",
      title: "Emisiones y Calidad del Aire",
      description: "Control de emisiones atmosféricas",
      category: "Environmental Stewardship",
      mandatory: true,
      evidence: ["Inventario de emisiones", "Monitoreo de calidad del aire", "Controles"],
      auditPoints: 12,
    },
    {
      id: "cm_env3",
      code: "ENV-3",
      title: "Eficiencia Energética y GEI",
      description: "Gestión de energía y gases de efecto invernadero",
      category: "Environmental Stewardship",
      mandatory: true,
      evidence: ["Huella de carbono", "Plan de reducción", "Eficiencia energética"],
      auditPoints: 15,
    },
    {
      id: "cm_env4",
      code: "ENV-4",
      title: "Gestión de Residuos",
      description: "Minimización y gestión responsable de residuos",
      category: "Environmental Stewardship",
      mandatory: true,
      evidence: ["Plan de gestión de residuos", "Tasas de reciclaje", "Economía circular"],
      auditPoints: 13,
    },
    {
      id: "cm_sup1",
      code: "SUP-1",
      title: "Due Diligence de Proveedores",
      description: "Evaluación de riesgos ESG en cadena de suministro",
      category: "Supply Chain",
      mandatory: true,
      evidence: [
        "Política de proveedores",
        "Evaluaciones de riesgo",
        "Auditorías de proveedores",
      ],
      auditPoints: 15,
    },
    {
      id: "cm_com1",
      code: "COM-1",
      title: "Engagement con Comunidades",
      description: "Consulta y participación comunitaria",
      category: "Community Relations",
      mandatory: true,
      evidence: [
        "Plan de relacionamiento comunitario",
        "Consultas realizadas",
        "Mecanismo de quejas",
      ],
      auditPoints: 15,
    },
    {
      id: "cm_hum1",
      code: "HUM-1",
      title: "Derechos Humanos",
      description: "Respeto y promoción de derechos humanos",
      category: "Human Rights",
      mandatory: true,
      evidence: ["Due diligence DDHH", "Política de DDHH", "Capacitaciones"],
      auditPoints: 15,
    },
  ],
  scoring: {
    maxScore: 100,
    passingScore: 75,
    categories: [
      { name: "Environmental Stewardship", weight: 0.45, maxPoints: 45 },
      { name: "Supply Chain", weight: 0.15, maxPoints: 15 },
      { name: "Community Relations", weight: 0.15, maxPoints: 15 },
      { name: "Human Rights", weight: 0.15, maxPoints: 15 },
      { name: "Business Integrity", weight: 0.10, maxPoints: 10 },
    ],
  },
};

/**
 * Mapa de todos los estándares disponibles
 */
export const INTERNATIONAL_STANDARDS: Record<string, InternationalStandard> = {
  iso_14001: ISO_14001,
  gri_standards: GRI_STANDARDS,
  cdp_climate: CDP_CLIMATE,
  copper_mark: COPPER_MARK,
};

/**
 * Calcula score basado en evidencias y cumplimiento
 */
export function calculateStandardScore(
  standardId: string,
  completedRequirements: string[],
  evidence: Record<string, any>
): {
  totalScore: number;
  categoryScores: Record<string, number>;
  passed: boolean;
  missingRequirements: string[];
} {
  const standard = INTERNATIONAL_STANDARDS[standardId];
  if (!standard) {
    throw new Error(`Standard ${standardId} not found`);
  }

  let totalScore = 0;
  const categoryScores: Record<string, number> = {};
  const missingRequirements: string[] = [];

  for (const req of standard.requirements) {
    if (completedRequirements.includes(req.id)) {
      totalScore += req.auditPoints;
      categoryScores[req.category] =
        (categoryScores[req.category] || 0) + req.auditPoints;
    } else if (req.mandatory) {
      missingRequirements.push(`${req.code}: ${req.title}`);
    }
  }

  return {
    totalScore,
    categoryScores,
    passed: totalScore >= standard.scoring.passingScore,
    missingRequirements,
  };
}

/**
 * Obtiene requisitos de un estándar específico
 */
export function getStandardRequirements(standardId: string): StandardRequirement[] {
  const standard = INTERNATIONAL_STANDARDS[standardId];
  return standard ? standard.requirements : [];
}
