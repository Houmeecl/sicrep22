import React from 'react';

// Componente de fondo temático con minería, energía eólica y acuicultura
export default function IndustryBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Capa base con gradient minero */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-blue-900/90 to-emerald-900/95 dark:from-slate-950/98 dark:via-blue-950/95 dark:to-emerald-950/98"></div>

      {/* Imagen de fondo (reemplazar con tu imagen de Canva) */}
      <div
        className="absolute inset-0 opacity-20 bg-cover bg-center mix-blend-overlay"
        style={{
          backgroundImage: "url('/images/mining-energy.png')",
        }}
      ></div>

      {/* Patrones decorativos con SVG */}
      <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* Patrón de aspas de viento */}
          <pattern id="windTurbines" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
            <g transform="translate(100, 100)">
              {/* Torre */}
              <line x1="0" y1="0" x2="0" y2="60" stroke="currentColor" strokeWidth="3" className="text-cyan-300" />
              {/* Aspas */}
              <line x1="0" y1="-40" x2="0" y2="0" stroke="currentColor" strokeWidth="2" className="text-cyan-400" />
              <line x1="-35" y1="20" x2="0" y2="0" stroke="currentColor" strokeWidth="2" className="text-cyan-400" />
              <line x1="35" y1="20" x2="0" y2="0" stroke="currentColor" strokeWidth="2" className="text-cyan-400" />
              <circle cx="0" cy="0" r="4" fill="currentColor" className="text-cyan-500" />
            </g>
          </pattern>

          {/* Patrón de montañas mineras */}
          <pattern id="mountains" x="0" y="0" width="300" height="150" patternUnits="userSpaceOnUse">
            <path d="M0,100 L50,40 L100,80 L150,20 L200,70 L250,50 L300,90 L300,150 L0,150 Z"
                  fill="currentColor" className="text-slate-700" opacity="0.3" />
            <path d="M0,120 L60,70 L120,100 L180,50 L240,85 L300,110 L300,150 L0,150 Z"
                  fill="currentColor" className="text-slate-600" opacity="0.4" />
          </pattern>

          {/* Patrón de mejillones */}
          <pattern id="mussels" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            {/* Mejillón 1 */}
            <ellipse cx="25" cy="30" rx="8" ry="12" fill="currentColor" className="text-blue-800" opacity="0.6" />
            <ellipse cx="25" cy="30" rx="6" ry="10" fill="currentColor" className="text-blue-900" opacity="0.4" />

            {/* Mejillón 2 */}
            <ellipse cx="50" cy="60" rx="7" ry="11" fill="currentColor" className="text-blue-800" opacity="0.6" />
            <ellipse cx="50" cy="60" rx="5" ry="9" fill="currentColor" className="text-blue-900" opacity="0.4" />

            {/* Mejillón 3 */}
            <ellipse cx="75" cy="40" rx="9" ry="13" fill="currentColor" className="text-blue-800" opacity="0.6" />
            <ellipse cx="75" cy="40" rx="7" ry="11" fill="currentColor" className="text-blue-900" opacity="0.4" />
          </pattern>

          {/* Patrón de engranajes industriales */}
          <pattern id="gears" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
            <circle cx="60" cy="60" r="20" fill="none" stroke="currentColor" strokeWidth="3" className="text-amber-600" opacity="0.4" />
            {Array.from({ length: 8 }).map((_, i) => {
              const angle = (i * Math.PI) / 4;
              const x1 = 60 + Math.cos(angle) * 20;
              const y1 = 60 + Math.sin(angle) * 20;
              const x2 = 60 + Math.cos(angle) * 28;
              const y2 = 60 + Math.sin(angle) * 28;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-amber-700"
                  opacity="0.3"
                />
              );
            })}
          </pattern>
        </defs>

        {/* Aplicar patrones en diferentes posiciones */}
        <rect x="0" y="0" width="100%" height="40%" fill="url(#windTurbines)" />
        <rect x="0" y="60%" width="100%" height="40%" fill="url(#mountains)" />
        <rect x="0" y="70%" width="100%" height="30%" fill="url(#mussels)" />
        <rect x="60%" y="0" width="40%" height="100%" fill="url(#gears)" opacity="0.5" />
      </svg>

      {/* Partículas flotantes */}
      <div className="absolute inset-0">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-float"
            style={{
              width: `${Math.random() * 4 + 2}px`,
              height: `${Math.random() * 4 + 2}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: i % 3 === 0 ? '#10b981' : i % 3 === 1 ? '#06b6d4' : '#f59e0b',
              opacity: Math.random() * 0.3 + 0.1,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${Math.random() * 10 + 10}s`,
            }}
          />
        ))}
      </div>

      {/* Overlay de profundidad */}
      <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-background/40"></div>

      {/* Efecto de brillo en los bordes */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500/10 via-transparent to-transparent"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent"></div>
    </div>
  );
}
