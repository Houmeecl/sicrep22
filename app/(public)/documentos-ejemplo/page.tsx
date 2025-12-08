"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { FileText, Download, CheckCircle, Leaf, Award, Package, Shield, ClipboardCheck } from "lucide-react";

interface DocumentoEjemplo {
  id: string;
  nombre: string;
  descripcion: string;
  archivo: string;
  categoria: "certificado" | "informe" | "sello";
  icono: typeof FileText;
}

const documentos: DocumentoEjemplo[] = [
  {
    id: "cert-rep",
    nombre: "Certificado REP Oficial",
    descripcion: "Certificado de Acreditación REP conforme a Ley 20.920 para proveedores acreditados",
    archivo: "/prueba/01-certificado-rep-oficial.pdf",
    categoria: "certificado",
    icono: Award
  },
  {
    id: "bono-verde",
    nombre: "Certificado Bono Verde",
    descripcion: "Certificado de compensación de huella de carbono y créditos verdes",
    archivo: "/prueba/02-certificado-bono-verde.pdf",
    categoria: "certificado",
    icono: Leaf
  },
  {
    id: "esg-huella",
    nombre: "Informe ESG y Huella de Carbono",
    descripcion: "Reporte detallado de métricas ESG y cálculo de huella de carbono",
    archivo: "/prueba/03-informe-esg-huella-carbono.pdf",
    categoria: "informe",
    icono: ClipboardCheck
  },
  {
    id: "iso-auditoria",
    nombre: "Certificado ISO y Auditoría",
    descripcion: "Certificación de cumplimiento ISO 14001 y registro de auditoría",
    archivo: "/prueba/04-certificado-iso-auditoria.pdf",
    categoria: "certificado",
    icono: CheckCircle
  },
  {
    id: "embalaje",
    nombre: "Certificado de Embalaje",
    descripcion: "Certificación de materiales de embalaje según normativa REP",
    archivo: "/prueba/05-certificado-embalaje.pdf",
    categoria: "certificado",
    icono: Package
  },
  {
    id: "sello-pequeno",
    nombre: "Sello SICREP (Pequeño)",
    descripcion: "Sello oficial SICREP tamaño pequeño para etiquetado de productos",
    archivo: "/prueba/06a-sello-sicrep-pequeno.pdf",
    categoria: "sello",
    icono: Shield
  },
  {
    id: "sello-mediano",
    nombre: "Sello SICREP (Mediano)",
    descripcion: "Sello oficial SICREP tamaño mediano para documentos",
    archivo: "/prueba/06b-sello-sicrep-mediano.pdf",
    categoria: "sello",
    icono: Shield
  },
  {
    id: "sello-grande",
    nombre: "Sello SICREP (Grande)",
    descripcion: "Sello oficial SICREP tamaño grande para certificados",
    archivo: "/prueba/06c-sello-sicrep-grande.pdf",
    categoria: "sello",
    icono: Shield
  },
  {
    id: "reporte-eval",
    nombre: "Reporte de Evaluación",
    descripcion: "Informe técnico de evaluación de proveedor",
    archivo: "/prueba/07-reporte-evaluacion.pdf",
    categoria: "informe",
    icono: FileText
  }
];

const categoriaColor = {
  certificado: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  informe: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  sello: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
};

const categoriaLabel = {
  certificado: "Certificado",
  informe: "Informe",
  sello: "Sello"
};

export default function DocumentosEjemplo() {
  const handleDownload = (archivo: string) => {
    window.open(archivo, "_blank");
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2" data-testid="text-page-title">
          Documentos de Ejemplo
        </h1>
        <p className="text-muted-foreground">
          Descargue ejemplos de los certificados e informes generados por SICREP según la Ley 20.920
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {documentos.map((doc) => {
          const IconComponent = doc.icono;
          return (
            <Card key={doc.id} className="hover-elevate" data-testid={`card-documento-${doc.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <IconComponent className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{doc.nombre}</CardTitle>
                    </div>
                  </div>
                  <Badge className={categoriaColor[doc.categoria]} variant="secondary">
                    {categoriaLabel[doc.categoria]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-4">{doc.descripcion}</CardDescription>
                <Button 
                  onClick={() => handleDownload(doc.archivo)}
                  className="w-full gap-2"
                  variant="outline"
                  data-testid={`button-download-${doc.id}`}
                >
                  <Download className="h-4 w-4" />
                  Descargar PDF
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="mt-8 border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <Shield className="h-5 w-5" />
            Información Legal
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            Estos documentos son ejemplos demostrativos del sistema SICREP. Los certificados 
            oficiales son generados únicamente para proveedores acreditados tras completar 
            el proceso de evaluación establecido por la Ley 20.920.
          </p>
          <p>
            Para iniciar su proceso de acreditación REP, contacte a nuestro equipo en{" "}
            <a 
              href="mailto:acreditacion@sicrep.com" 
              className="text-primary hover:underline"
              data-testid="link-contacto-email"
            >
              acreditacion@sicrep.com
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
