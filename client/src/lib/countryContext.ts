export type Country = "chile" | "peru";

export const getSelectedCountry = (): Country => {
  if (typeof window === "undefined") return "chile";
  const stored = localStorage.getItem("selectedCountry");
  return (stored as Country) || "chile";
};

export const setSelectedCountry = (country: Country) => {
  localStorage.setItem("selectedCountry", country);
};

export const clearSelectedCountry = () => {
  localStorage.removeItem("selectedCountry");
};

// System configuration per country
export const countryConfig = {
  chile: {
    name: "Chile",
    law: "Ley 20.920",
    system: "SICREP",
    currency: "UF",
    language: "es-CL",
    region: "cl",
    pricingInitial: 15,
    pricingMonthly: 5,
  },
  peru: {
    name: "Perú",
    law: "Ley de Responsabilidad Extendida del Productor",
    system: "SAP - Sistema de Acreditación Peruana",
    currency: "PEN",
    language: "es-PE",
    region: "pe",
    pricingInitial: 500,
    pricingMonthly: 150,
  },
};

export const getCountryConfig = (country: Country = getSelectedCountry()) => {
  return countryConfig[country];
};
