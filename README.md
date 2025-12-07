# SICREP 🇨🇱🇵🇪

## Sistema Integral de Acreditación y Certificación REP + Sostenibilidad

**SICREP** es una plataforma SaaS para **acreditación REP (Ley 20.920)** + **certificación de sostenibilidad** para **proveedores locales con <300kg de empaque anual** en Chile y Perú.

---

## 🎯 Propósito

Simplificar el proceso de acreditación REP combinado con certificación de sostenibilidad para pequeños y medianos proveedores que venden a empresas mineras (BHP, Codelco, Antofagasta, etc.).

---

## ✨ Características Principales

### 🏆 Acreditación REP (Ley 20.920)
- ✅ **10 fases estructuradas** - Desde solicitud hasta activación
- ✅ **Códigos únicos** - SICREP-CERT-YYYY-XXXXX
- ✅ **8 tipos de certificados PDF** - Oficiales y descargables
- ✅ **Reporte RETC automático** - Integración con SERNAP

### ♻️ Certificación de Sostenibilidad
- ✅ **ESG Scorecard** - Métricas ambiental, social, gobernanza
- ✅ **Carbon Footprint** - Cálculo de huella de carbono
- ✅ **Certificaciones externas** - ISO 14001, Copper Mark, GRI

### 🔍 Verificación NFC+QR
- ✅ **Escaneo en puntos de recepción** - BHP, Codelco, etc
- ✅ **Verificación instantánea** - Confirmación de acreditación
- ✅ **Trazabilidad blockchain** - Polygon Mainnet

### 📊 Sistema de Monitoreo
- ✅ **Centro de Control** - Dashboard tiempo real
- ✅ **Paneles Solares** - Monitoreo energía
- ✅ **Indicadores ESG** - Métricas en vivo
- ✅ **Huella de Carbono** - Tracking emisiones

---

## 🏗️ Estructura Técnica

```
SICREP/
├── client/              # Frontend (React 18 + TypeScript)
├── server/              # Backend (Node.js + Express)
├── shared/              # Código compartido
├── public/prueba/       # PDFs de ejemplo
└── generated-pdfs/      # PDFs generados
```

### Tech Stack

| Capa | Tecnología |
|------|-----------|
| **Frontend** | React 18, TypeScript, Vite, Wouter, TanStack Query |
| **Backend** | Node.js, Express.js, TypeScript, Drizzle ORM |
| **Database** | PostgreSQL (Neon serverless) |
| **Styling** | Tailwind CSS, shadcn/ui, Radix UI |
| **Email** | Resend (acreditacion@sicrep.com) |
| **Calendar** | Google Calendar API |
| **Blockchain** | Polygon Mainnet |
| **CRM** | HubSpot |

---

## 📄 PDFs Oficiales

SICREP genera **8 tipos de documentos oficiales**:

| # | Documento | Descripción |
|---|-----------|-------------|
| 1 | Certificado REP Oficial | Acreditación Ley 20.920 |
| 2 | Certificado Bono Verde | Compensación carbono |
| 3 | Informe ESG | Métricas sostenibilidad |
| 4 | Certificado ISO Auditoría | Cumplimiento normas |
| 5 | Certificado Embalaje | Materiales acreditados |
| 6 | Sello SICREP | 3 tamaños disponibles |
| 7 | Reporte Evaluación | Detalle de puntajes |

---

## 🔗 Integraciones

| Servicio | Estado | Función |
|----------|--------|---------|
| ✅ Resend | Conectado | Email transaccional |
| ✅ Google Calendar | Conectado | Evaluaciones |
| ✅ HubSpot | Conectado | CRM sync |
| ✅ OpenAI | Conectado | AI features |
| ⏳ Polygon | Pendiente | Blockchain |
| 📋 FirmaGob | Trámite | Firma digital |

---

## 🚀 Quick Start

```bash
# Instalar dependencias
npm install

# Ejecutar desarrollo
npm run dev
```

La aplicación estará en `http://localhost:5000`

---

## 🔑 Sistema de Códigos

```
SICREP-CERT-2025-00142    → Certificación REP
SICREP-VER-A7K2M9P5Q8X1   → Verificación QR/NFC
SICREP-NFC-A1B2C3D4E5F6   → Tag NFC físico
SICREP-BATCH-20251207     → Lote producción
RETC-SICREP-20251207      → Reporte oficial
SICREP-TRACK-XXXX         → Rastreo
SICREP-AUDIT-XXXX         → Auditoría
SICREP-SEAL-2025-XXXX     → Sello PDF
```

---

## 📱 Roles de Usuario

```
ADMIN       → Usuarios, Proveedores, Calendario, RETC, Analytics, Monitor
EVALUATOR   → Evaluaciones, Calendario, Certificaciones, Sostenibilidad
PROVIDER    → Mi Acreditación, Sostenibilidad, Descargas, Contacto
VIEWER      → Directorio público, Estadísticas
```

---

## 🌍 Soporte Multi-País

### Chile 🇨🇱
- Regulación: Ley 20.920
- Autoridad: SERNAP/RETC
- Precio: 15 UF inicial + 5 UF/mes

### Perú 🇵🇪
- Regulación: Equivalentes
- Autoridad: MINAM/PRODUCE
- Precio: 500 PEN inicial + 150 PEN/mes

---

## 📊 Flujo de 10 Fases

```
1. Solicitud Inicial
2. Pago Pendiente
3. Revisión Documental
4. Evaluación Preliminar
5. Visita Terreno
6. Análisis Cumplimiento
7. Dictamen Técnico
8. Aprobación Comité
9. Emisión Certificado
10. Publicación/Seguimiento

⏱️ Tiempo promedio: 30-45 días
```

---

## 📚 Documentación

- [TECHNICAL_STRUCTURE.md](./TECHNICAL_STRUCTURE.md) - Arquitectura
- [replit.md](./replit.md) - Configuración proyecto
- [TERMS_OF_SERVICE.md](./TERMS_OF_SERVICE.md) - Términos
- [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) - Privacidad

---

## 📞 Soporte

📧 **Email:** acreditacion@sicrep.com  
🌐 **Website:** https://sicrep.com

---

**SICREP** - Acreditación REP + Sostenibilidad + Proveedores Locales

**Última actualización:** 07 Diciembre 2025  
**Versión:** 1.1.0  
**Estado:** Production Ready
