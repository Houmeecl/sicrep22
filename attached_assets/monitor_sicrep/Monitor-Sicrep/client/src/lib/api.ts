import type { Company, SolarPanel, SolarArea, Camera, Measurement, Alert, EsgMetric, CarbonEmission, TraceabilityRecord } from "@shared/schema";

const API_BASE = "/api";

async function fetchAPI<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, options);
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }
  return response.json();
}

export const api = {
  companies: {
    getAll: () => fetchAPI<Company[]>("/companies"),
    getById: (id: number) => fetchAPI<Company>(`/companies/${id}`),
  },
  
  solarPanels: {
    getByCompany: (companyId: number) => 
      fetchAPI<SolarPanel[]>(`/companies/${companyId}/solar-panels`),
    update: (id: number, data: Partial<SolarPanel>) =>
      fetchAPI<SolarPanel>(`/solar-panels/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
  },
  
  solarAreas: {
    getByPanel: (panelId: number) =>
      fetchAPI<SolarArea[]>(`/solar-panels/${panelId}/areas`),
    getById: (id: number) => fetchAPI<SolarArea>(`/solar-areas/${id}`),
    update: (id: number, data: Partial<SolarArea>) =>
      fetchAPI<SolarArea>(`/solar-areas/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
  },
  
  cameras: {
    getByCompany: (companyId: number) => 
      fetchAPI<Camera[]>(`/companies/${companyId}/cameras`),
  },
  
  measurements: {
    getByCompany: (companyId: number, limit?: number) =>
      fetchAPI<Measurement[]>(`/companies/${companyId}/measurements${limit ? `?limit=${limit}` : ""}`),
    create: (data: Omit<Measurement, "id" | "timestamp">) =>
      fetchAPI<Measurement>("/measurements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
  },
  
  alerts: {
    getByCompany: (companyId: number, includeResolved = false) =>
      fetchAPI<Alert[]>(`/companies/${companyId}/alerts?includeResolved=${includeResolved}`),
    resolve: (id: number) =>
      fetchAPI<Alert>(`/alerts/${id}/resolve`, { method: "PATCH" }),
  },
  
  esgMetrics: {
    getByCompany: (companyId: number) =>
      fetchAPI<EsgMetric[]>(`/companies/${companyId}/esg-metrics`),
    create: (data: Omit<EsgMetric, "id" | "recordedAt">) =>
      fetchAPI<EsgMetric>("/esg-metrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
  },
  
  carbonEmissions: {
    getByCompany: (companyId: number) =>
      fetchAPI<CarbonEmission[]>(`/companies/${companyId}/carbon-emissions`),
    create: (data: Omit<CarbonEmission, "id" | "recordedAt">) =>
      fetchAPI<CarbonEmission>("/carbon-emissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
  },
  
  traceability: {
    getByCompany: (companyId: number) =>
      fetchAPI<TraceabilityRecord[]>(`/companies/${companyId}/traceability`),
    getById: (id: number) => fetchAPI<TraceabilityRecord>(`/traceability/${id}`),
    create: (data: Omit<TraceabilityRecord, "id" | "startedAt">) =>
      fetchAPI<TraceabilityRecord>("/traceability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<TraceabilityRecord>) =>
      fetchAPI<TraceabilityRecord>(`/traceability/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
  },
};
