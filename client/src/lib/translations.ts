import { Country, getCountryConfig } from "./countryContext";

export const translations = {
  chile: {
    system: "SICREP",
    systemFull: "Sistema Integral de Acreditación REP",
    law: "Ley 20.920",
    process: "Acreditación",
    status: "Acreditado",
    document: "Certificado REP",
    welcomeTitle: "Bienvenido a SICREP",
    welcomeDesc: "Sistema de Acreditación de Responsabilidad Extendida del Productor",
    initialPrice: "15 UF",
    monthlyPrice: "5 UF/mes",
  },
  peru: {
    system: "SAP",
    systemFull: "Sistema de Acreditación Peruana",
    law: "Ley de Responsabilidad Extendida del Productor",
    process: "Verificación",
    status: "Verificado",
    document: "Certificado de Conformidad",
    welcomeTitle: "Bienvenido a SAP",
    welcomeDesc: "Sistema de Acreditación de Responsabilidad Extendida del Productor - Perú",
    initialPrice: "500 PEN",
    monthlyPrice: "150 PEN/mes",
  },
};

export const getTranslations = (country: Country) => {
  return translations[country];
};

export const t = (key: keyof typeof translations.chile, country: Country) => {
  return translations[country]?.[key] || translations.chile[key];
};
