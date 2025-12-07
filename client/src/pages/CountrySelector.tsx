import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function CountrySelector() {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);

  const selectCountry = (country: "chile" | "peru") => {
    setLoading(true);
    localStorage.setItem("selectedCountry", country);
    setTimeout(() => {
      setLocation("/login");
    }, 500);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 left-10 w-72 h-72 bg-red-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      </div>

      <div className="relative z-10 w-full max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Bienvenido a SICREP
          </h1>
          <p className="text-xl text-slate-300">
            Sistema de Acreditación de Responsabilidad Extendida del Productor
          </p>
          <p className="text-slate-400 mt-2">
            Selecciona tu país para comenzar
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {/* CHILE */}
          <Card
            onClick={() => selectCountry("chile")}
            className="overflow-hidden cursor-pointer group transition-all duration-300 hover-elevate"
            data-testid="button-select-chile"
          >
            <div className="relative h-64 bg-gradient-to-br from-blue-600 to-red-600 flex items-center justify-center overflow-hidden">
              <svg className="w-32 h-32 opacity-70" viewBox="0 0 1000 667" xmlns="http://www.w3.org/2000/svg">
                <rect width="1000" height="667" fill="#0039a6"/>
                <rect y="334" width="1000" height="333" fill="#ffffff"/>
                <rect y="501" width="1000" height="166" fill="#d52b1e"/>
              </svg>
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all"></div>
            </div>
            <div className="p-6 bg-white dark:bg-slate-950">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                CHILE
              </h2>
              <p className="text-slate-600 dark:text-slate-300 mb-4">
                Acreditación REP según Ley 20.920
              </p>
              <Button
                className="w-full"
                disabled={loading}
                data-testid="confirm-chile"
              >
                {loading ? "Cargando..." : "Continuar"}
              </Button>
            </div>
          </Card>

          {/* PERÚ */}
          <Card
            onClick={() => selectCountry("peru")}
            className="overflow-hidden cursor-pointer group transition-all duration-300 hover-elevate"
            data-testid="button-select-peru"
          >
            <div className="relative h-64 bg-gradient-to-br from-red-600 via-white to-red-600 flex items-center justify-center overflow-hidden">
              <svg className="w-32 h-32" viewBox="0 0 1000 667" xmlns="http://www.w3.org/2000/svg">
                <rect width="333" height="667" fill="#ce1126"/>
                <rect x="333" width="334" height="667" fill="#ffffff"/>
                <rect x="667" width="333" height="667" fill="#002664"/>
              </svg>
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all"></div>
            </div>
            <div className="p-6 bg-white dark:bg-slate-950">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                PERÚ
              </h2>
              <p className="text-slate-600 dark:text-slate-300 mb-4">
                Sistema de Acreditación Peruana (SAP)
              </p>
              <Button
                className="w-full"
                disabled={loading}
                data-testid="confirm-peru"
              >
                {loading ? "Cargando..." : "Continuar"}
              </Button>
            </div>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <p className="text-slate-400 text-sm">
            © 2025 SICREP - Responsabilidad Extendida del Productor
          </p>
        </div>
      </div>
    </div>
  );
}
