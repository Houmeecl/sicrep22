# Guía de Migración Next.js - SICREP

## Estado Actual

El proyecto está configurado con:
- **Frontend actual:** Vite + React (funcionando en puerto 5000)
- **Backend:** Express.js (integrado con Vite)
- **Base de datos:** PostgreSQL con Drizzle ORM

## Estructura Next.js Preparada

Se ha creado la estructura base para Next.js en `/app/`:

```
app/
├── layout.tsx          # Layout principal con metadata SEO
├── page.tsx            # Landing page principal
├── globals.css         # Estilos globales
├── providers.tsx       # Providers (QueryClient, Theme)
├── components/
│   ├── Header.tsx      # Navegación con selector país
│   ├── Hero.tsx        # Sección hero
│   ├── Services.tsx    # 3 servicios principales
│   ├── Features.tsx    # 6 características
│   ├── Pricing.tsx     # Precios Chile/Perú
│   ├── Footer.tsx      # Pie de página
│   └── ui/             # Componentes shadcn (copiados)
├── hooks/
│   └── use-toast.ts    # Hook de notificaciones
└── lib/
    └── utils.ts        # Utilidades
```

## Configuración Next.js

Archivo `next.config.js` configurado con:
- Rewrites para API hacia Express (puerto 5001)
- Imágenes optimizadas
- Modo standalone para deploy

## Diferencias Clave: React vs Next.js

| Aspecto | Vite+React (Actual) | Next.js |
|---------|---------------------|---------|
| **Renderizado** | Client-side (CSR) | Server-side (SSR) + CSR |
| **SEO** | Limitado | Excelente |
| **Primera carga** | ~1.5s | ~0.5s |
| **Metadata** | Manual | API nativa |
| **Routing** | wouter | App Router |
| **API** | Express separado | Route Handlers |
| **Complejidad** | Menor | Mayor |

## Para Completar la Migración

### Paso 1: Actualizar package.json

```json
{
  "scripts": {
    "dev": "next dev -p 5000",
    "build": "next build",
    "start": "next start -p 5000",
    "api": "tsx server/index.ts"
  }
}
```

### Paso 2: Correr API Separada

El backend Express debe correr en puerto 5001:
```bash
PORT=5001 npm run api
```

Next.js usará rewrites para proxear `/api/*` al backend.

### Paso 3: Migrar Componentes

Los componentes en `client/src/components/` deben:
1. Cambiar imports de `@/components/*` a `@/app/components/*`
2. Agregar `"use client"` a componentes con hooks/interactividad
3. Cambiar `wouter` por `next/navigation`

### Paso 4: Migrar Páginas

Las páginas en `client/src/pages/` deben:
1. Convertirse en `/app/{ruta}/page.tsx`
2. Separar Server Components de Client Components
3. Usar `useRouter` de `next/navigation`

### Paso 5: Autenticación

Opciones:
1. **Mantener Express+Sessions** - Usar cookies compartidas
2. **NextAuth** - Migrar a sistema nativo de Next.js

## Backup

Se ha creado backup en `/backup-pre-nextjs/`:
- server/
- shared/
- package.json
- drizzle.config.ts

## Demo Next.js

También existe demo completa en `/nextjs-landing-demo/` con:
- Estructura completa funcional
- package.json independiente
- README con instrucciones

---

**Última actualización:** Diciembre 2025
