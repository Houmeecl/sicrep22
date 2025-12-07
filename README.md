# SICREP 🇨🇱🇵🇪

## Sistema Integral de Acreditación y Certificación REP + Sostenibilidad

**SICREP** es una plataforma SaaS especializada en **acreditación REP (Ley 20.920)** + **certificación de sostenibilidad** para **proveedores locales con <300kg de empaque anual** en Chile y Perú.

---

## 🎯 Propósito

Simplificar y acelerar el proceso de acreditación REP combinado con certificación de sostenibilidad para pequeños y medianos proveedores que venden a empresas mineras (BHP, Codelco, Antofagasta, etc.).

---

## ✨ Características Principales

### 🏆 Acreditación REP (Ley 20.920)
- ✅ **10 fases estructuradas** - Desde solicitud hasta activación
- ✅ **Códigos únicos** - SICREP-CERT-YYYY-XXXXX (inmutable)
- ✅ **Certificado oficial** - PDF descargable con sello
- ✅ **Reporte RETC automático** - Integración con SERNAP

### ♻️ Certificación de Sostenibilidad
- ✅ **ESG Scorecard** - Métricas ambiental, social, gobernanza
- ✅ **Carbon Footprint** - Cálculo de huella de carbono
- ✅ **Certificaciones externas** - ISO 14001, Copper Mark, GRI
- ✅ **Compliance tracking** - Seguimiento de metas

### 🔍 Verificación NFC+QR
- ✅ **Escaneo en puntos de recepción** - BHP, Codelco, etc
- ✅ **Verificación instantánea** - Confirmación de acreditación
- ✅ **Trazabilidad** - Historial de escaneos
- ✅ **Etiquetas físicas** - Tags NFC/RFID

### 🌐 Soporte a Proveedores Locales
- ✅ **Portal dedicado** - Dashboard personalizado
- ✅ **Evaluaciones in-situ** - Equipo especializado
- ✅ **Seguimiento personalizado** - Contacto directo
- ✅ **Red de acreditados** - Directorio público

---

## 🏗️ Estructura Técnica

```
SICREP/
├── client/              # Frontend (React 18 + TypeScript)
├── server/              # Backend (Node.js + Express)
├── shared/              # Código compartido
└── docs/                # Documentación técnica
```

### Tech Stack

| Capa | Tecnología |
|------|-----------|
| **Frontend** | React 18, TypeScript, Vite, Wouter, TanStack Query |
| **Backend** | Node.js, Express.js, TypeScript, Drizzle ORM |
| **Database** | PostgreSQL (Neon - serverless) |
| **Styling** | Tailwind CSS, shadcn/ui, Radix UI |
| **Email** | Resend (acreditacion@sicrep.com) |
| **Calendar** | Google Calendar API |
| **Blockchain** | Polygon Mumbai (testnet) |
| **CRM** | HubSpot |

---

## 🚀 Quick Start

### Requisitos
- Node.js 18+
- npm o yarn
- PostgreSQL 14+ (o usar Neon serverless)

### Instalación

```bash
# Clonar repositorio
git clone https://github.com/[user]/sicrep.git
cd sicrep

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Crear base de datos
npx drizzle-kit push

# Ejecutar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:5000`

---

## 🔑 Sistema de Códigos Propios

SICREP genera **8 tipos de códigos únicos** automáticamente:

### 1. Certificación REP
```
SICREP-CERT-2025-00142
├─ Uso: Identificador oficial
├─ Ubicación: Certificado PDF
└─ Propiedad: Proveedor
```

### 2. Verificación (QR/NFC)
```
SICREP-VER-A7K2M9P5Q8X1
├─ Uso: Escanear en BHP, Codelco
├─ Ubicación: Etiqueta QR+NFC
└─ Seguridad: Hash criptográfico
```

### 3. Etiqueta NFC Física
```
SICREP-NFC-A1B2C3D4E5F6G7H8
├─ Uso: Tag RFID en empaques
├─ Lectura: Cercana (NFC)
└─ Blockchain: Verificación inmutable
```

### 4-8. Otros (Lote, RETC, Rastreo, Auditoría, Sello)
Ver [TECHNICAL_STRUCTURE.md](./TECHNICAL_STRUCTURE.md) para detalles completos.

---

## 📦 Códigos de Empaque

**13 códigos estándar** según Ley 20.920:

```
PKG-PC-001  → Papel/Cartón - Contacto directo
PKG-PL-001  → Plástico PET
PKG-GL-001  → Vidrio botellas
PKG-MT-001  → Aluminio cans
... y 9 más (ver documentación)
```

---

## 🔒 Seguridad

- ✅ **Autenticación:** JWT + bcrypt password hashing
- ✅ **Autorización:** RBAC (Role-Based Access Control)
- ✅ **Datos sensibles:** Variables de entorno + secrets
- ✅ **HTTPS:** Requerido en producción
- ✅ **Auditoría:** Código SICREP-AUDIT-YYYYMMDD-XXXXXX para cada acción

---

## 📱 Acceso a Paneles

Según rol:

```
ADMIN
  └─ Usuarios, Proveedores, Calendario, RETC, Analytics

EVALUATOR
  └─ Evaluaciones, Calendario, Certificaciones, Sostenibilidad

PROVIDER
  └─ Mi Acreditación, Sostenibilidad, Descargas, Contacto

VIEWER
  └─ Directorio público, Estadísticas
```

---

## 📧 Email & Notificaciones

Configurado con **Resend** desde `acreditacion@sicrep.com`:

- 📬 Bienvenida a plataforma
- ✅ Aprobación de acreditación
- ❌ Rechazo de acreditación
- 📅 Recordatorio de evaluación
- ⏰ Alerta de expiración
- 📄 Certificado disponible

---

## 🌍 Soporte Multi-País

### Chile 🇨🇱
```
Regulación: Ley 20.920
Autoridad: SERNAP/RETC
Precio: 15 UF inicial + 5 UF/mes
Moneda: UF o CLP
```

### Perú 🇵🇪
```
Regulación: Equivalentes
Autoridad: MINAM/PRODUCE
Precio: 500 PEN inicial + 150 PEN/mes
Moneda: PEN
```

---

## 📊 Flujo de 10 Fases

```
1. Solicitud Inicial       ────────┐
2. Revisión Documental             ├─→ Acreditación REP
3. Evaluación Preliminar           │
4. Inspección In-Situ              │
5. Análisis de Empaque             │
6. Plan de Cumplimiento            │
7. Validación de Sistemas          │
8. Aprobación Comité               │
9. Emisión de Certificado          │
10. Activación (Acreditado) ───────┘

⏱️ Tiempo promedio: 30-45 días
```

---

## 🔗 Integraciones

- **Resend** - Transactional email
- **Google Calendar** - Scheduling evaluations
- **HubSpot** - CRM for prospects
- **Notion** - Task management
- **Polygon** - Blockchain for immutability
- **NFC/RFID** - Physical tag scanning

---

## 📚 Documentación

- [TECHNICAL_STRUCTURE.md](./TECHNICAL_STRUCTURE.md) - Arquitectura detallada
- [replit.md](./replit.md) - Configuración del proyecto
- [LICENSE](./LICENSE) - Licencia MIT
- [TERMS_OF_SERVICE.md](./TERMS_OF_SERVICE.md) - Términos legales
- [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) - Política de privacidad
- [COPYRIGHT.md](./COPYRIGHT.md) - Derechos de autor

---

## 👨‍💻 Desarrollo

### Scripts Disponibles

```bash
# Desarrollo
npm run dev                 # Frontend + Backend (watch mode)

# Build
npm run build               # Compilación producción
npm start                   # Iniciar servidor

# Database
npx drizzle-kit push        # Sincronizar schema
npm run seed                # Cargar datos iniciales

# Testing
npm run test                # Unit tests
npm run test:e2e            # E2E tests

# Linting
npm run lint                # ESLint
npm run format              # Prettier
```

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el repositorio
2. Crea una rama (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto está bajo licencia **MIT** - ver [LICENSE](./LICENSE) para detalles.

---

## 📞 Soporte

Para preguntas o soporte:

📧 **Email:** acreditacion@sicrep.com  
🌐 **Website:** https://sicrep.com  
📱 **WhatsApp:** [Contacto local]

---

## 🏆 Reconocimientos

Construido con ❤️ para apoyar proveedores locales y sostenibilidad.

**SICREP** - Acreditación REP + Sostenibilidad + Proveedores Locales

---

**Última actualización:** Diciembre 2025  
**Versión:** 1.0.0  
**Estado:** Production Ready
