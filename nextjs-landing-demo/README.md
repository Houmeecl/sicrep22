# SICREP Landing - Next.js Demo

Demo de landing page para SICREP usando Next.js 14 con App Router.

## Características

- **SSR/SSG** - Páginas pre-renderizadas para SEO óptimo
- **Metadata API** - Open Graph, Twitter Cards, meta tags automáticos
- **App Router** - Estructura moderna de Next.js 14
- **Tailwind CSS** - Estilos consistentes con diseño SICREP
- **TypeScript** - Tipado completo
- **Responsive** - Mobile-first design

## Estructura

```
nextjs-landing-demo/
├── app/
│   ├── layout.tsx      # Layout con metadata SEO
│   ├── page.tsx        # Página principal
│   └── globals.css     # Estilos globales
├── components/
│   ├── Header.tsx      # Navegación con selector país
│   ├── Hero.tsx        # Sección hero
│   ├── Services.tsx    # 3 servicios principales
│   ├── Features.tsx    # 6 características
│   ├── Pricing.tsx     # Precios Chile/Perú
│   └── Footer.tsx      # Pie de página
├── package.json
├── tailwind.config.ts
└── next.config.js
```

## SEO incluido

```tsx
// Metadata automática en layout.tsx
export const metadata: Metadata = {
  title: 'SICREP - Sistema Integral de Acreditación REP',
  description: 'Plataforma de acreditación REP...',
  openGraph: { ... },
  twitter: { ... },
}
```

## Instalación (si se usa separado)

```bash
cd nextjs-landing-demo
npm install
npm run dev
```

Abre http://localhost:3001

## Ventajas vs Vite+React

| Aspecto | Next.js | Vite+React |
|---------|---------|------------|
| SEO | Excelente (SSR) | Limitado (CSR) |
| Primera carga | ~0.5s | ~1.5s |
| Google indexa | 100% | Parcial |
| Complejidad | Mayor | Menor |

## Integración con proyecto principal

**Opción 1: Subdominio**
- `sicrep.com` → Next.js (landing)
- `app.sicrep.com` → Vite+React (dashboard)

**Opción 2: Mantener Vite+React**
- Copiar componentes a proyecto actual
- Agregar meta tags manualmente

---

**SICREP - Ley 20.920 Chile**
