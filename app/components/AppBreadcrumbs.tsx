'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/app/components/ui/breadcrumb";
import { ChevronRight, Home } from "lucide-react";

interface RouteMetadata {
  label: string;
  parent?: string;
}

export const ROUTE_METADATA: Record<string, RouteMetadata> = {
  '/dashboard': { label: 'Dashboard' },
  '/certifications': { label: 'Acreditaciones', parent: '/dashboard' },
  '/certifications/:id': { label: 'Detalle Acreditación', parent: '/certifications' },
  '/cps': { label: 'Sistemas CPS', parent: '/dashboard' },
  '/providers': { label: 'Proveedores', parent: '/dashboard' },
  '/providers-directory': { label: 'Directorio Acreditados', parent: '/dashboard' },
  '/traceability': { label: 'Trazabilidad', parent: '/dashboard' },
  '/esg': { label: 'ESG', parent: '/dashboard' },
  '/reports': { label: 'Informes', parent: '/dashboard' },
  '/manual': { label: 'Manual', parent: '/dashboard' },
  '/procedimientos': { label: 'Procedimientos', parent: '/dashboard' },
  '/packaging': { label: 'Embalajes', parent: '/certifications' },
  '/shipments': { label: 'Despachos', parent: '/dashboard' },
  '/roles': { label: 'Roles', parent: '/dashboard' },
  '/user-management': { label: 'Usuarios', parent: '/dashboard' },
  '/login-settings': { label: 'Config. Login', parent: '/dashboard' },
  '/admin/solicitudes': { label: 'Solicitudes', parent: '/dashboard' },
  '/validate-qr': { label: 'Validar QR', parent: '/dashboard' },
  '/validate-nfc': { label: 'Validar NFC', parent: '/dashboard' },
  '/monitoreo': { label: 'Monitoreo', parent: '/dashboard' },
  '/control': { label: 'Control', parent: '/dashboard' },
};

export function AppBreadcrumbs() {
  const pathname = usePathname();

  const buildBreadcrumbTrail = (path: string): RouteMetadata[] => {
    const trail: RouteMetadata[] = [];
    let currentPath = path;

    while (currentPath) {
      let metadata = ROUTE_METADATA[currentPath];
      
      if (!metadata) {
        const matchingKey = Object.keys(ROUTE_METADATA).find(key => {
          const pattern = key.replace(/:[^/]+/g, '[^/]+');
          const regex = new RegExp(`^${pattern}$`);
          return regex.test(currentPath);
        });
        
        if (matchingKey) {
          metadata = ROUTE_METADATA[matchingKey];
        }
      }
      
      if (!metadata) break;
      
      trail.unshift({ ...metadata, parent: currentPath });
      currentPath = metadata.parent || '';
    }

    return trail;
  };

  const breadcrumbs = buildBreadcrumbTrail(pathname);

  if (breadcrumbs.length === 0) {
    return null;
  }

  return (
    <Breadcrumb data-testid="breadcrumbs">
      <BreadcrumbList>
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                href="/dashboard"
                data-testid="breadcrumb-home"
                className="hover:bg-accent/50 p-1 rounded transition-all hover:scale-110"
              >
                <Home className="w-4 h-4" />
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </motion.div>

        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          const path = crumb.parent as string;

          return (
            <motion.div
              key={path}
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <BreadcrumbSeparator>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage
                    data-testid={`breadcrumb-current`}
                    className="font-semibold text-foreground"
                  >
                    {crumb.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link
                      href={path}
                      data-testid={`breadcrumb-${path.replace('/', '')}`}
                      className="hover:text-primary transition-colors hover:underline underline-offset-4"
                    >
                      {crumb.label}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </motion.div>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
