'use client'

import { RoleDashboardRouter } from "@/app/components/role-dashboards/RoleDashboardRouter";

interface StatsData {
  certifications: number;
  providers: number;
  packages: number;
  esgScore: number;
}

interface ActivityItem {
  id: string;
  type: string;
  title: string;
  status: string;
  createdAt: string;
}

// Mock chart data - en producción esto vendría de la API
const mockChartData = [
  { mes: 'Ene', acreditaciones: 12, proveedores: 8 },
  { mes: 'Feb', acreditaciones: 19, proveedores: 12 },
  { mes: 'Mar', acreditaciones: 15, proveedores: 10 },
  { mes: 'Abr', acreditaciones: 25, proveedores: 18 },
  { mes: 'May', acreditaciones: 32, proveedores: 22 },
  { mes: 'Jun', acreditaciones: 38, proveedores: 28 },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 100 }
  }
};

export default function DashboardPage() {
  return <RoleDashboardRouter />
}

