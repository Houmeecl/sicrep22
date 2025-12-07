import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, ShieldCheck, Zap } from "lucide-react";
import { motion } from "framer-motion";
import logoImage from "@assets/Gemini_Generated_Image_6rcvqb6rcvqb6rcv_1765000015484.png";

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background ambient blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-green-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

      <main className="z-10 w-full max-w-md px-6 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-8"
        >
          <div className="relative mb-2 mx-auto flex items-center justify-center">
             <h1 className="text-5xl font-heading font-black text-primary tracking-tighter">
               SICREP
             </h1>
          </div>
          <h2 className="text-xl font-heading font-semibold text-foreground tracking-tight mt-2">
            Centro de Monitoreo
          </h2>
          <p className="text-muted-foreground mt-2 text-sm font-medium max-w-xs mx-auto">
            Sistema Integral de Control y Reportes en Tiempo Real
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="w-full space-y-3"
        >
          <Link href="/dashboard">
            <Button 
              size="lg" 
              className="w-full h-14 text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 group rounded-xl"
              data-testid="button-enter-dashboard"
            >
              Ingresar a la Plataforma
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          
          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-border/40">
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-card border border-border/50 shadow-sm hover:bg-accent/5 transition-colors cursor-default">
              <Zap className="h-5 w-5 text-yellow-500" />
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Energía</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-card border border-border/50 shadow-sm hover:bg-accent/5 transition-colors cursor-default">
              <ShieldCheck className="h-5 w-5 text-green-500" />
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Seguridad</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-card border border-border/50 shadow-sm hover:bg-accent/5 transition-colors cursor-default">
              <BarChart3 className="h-5 w-5 text-blue-500" />
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Datos</span>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="absolute bottom-6 text-xs text-muted-foreground/60 font-medium">
        © 2025 SICREP - Centro de Monitoreo
      </footer>
    </div>
  );
}