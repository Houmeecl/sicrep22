# SICREP - Sistema Integral de Certificación REP

## Presentación Oficial de la Plataforma

**Versión:** 3.2.0
**Fecha:** Diciembre 2025
**Documento:** Presentación Comercial y Técnica

---

## Índice

1. [Introducción](#introducción)
2. [Funcionalidades Principales](#funcionalidades-principales)
3. [Sistema de Roles y Permisos](#sistema-de-roles-y-permisos)
4. [Flujo de Certificación - 10 Fases](#flujo-de-certificación---10-fases)
5. [Sistema de Monitoreo y Trazabilidad](#sistema-de-monitoreo-y-trazabilidad)
6. [Casos de Uso e Informes](#casos-de-uso-e-informes)
7. [Arquitectura Técnica](#arquitectura-técnica)
8. [Precios y Planes](#precios-y-planes)

---

## Introducción

### ¿Qué es SICREP?

SICREP (Sistema Integral de Certificación REP) es una plataforma SaaS profesional de certificación bajo Ley 20.920 para la industria minera y energética de Chile.

El sistema ofrece:
- ✅ **Certificación REP Legal** completa bajo Ley 20.920
- ✅ **Trazabilidad NFC + Blockchain** inmutable con códigos QR únicos
- ✅ **Métricas ESG y Copper Mark** con 32 indicadores de sostenibilidad
- ✅ **15 Roles especializados** con dashboards personalizados
- ✅ **Gestión integral** de cumplimiento ambiental

### Contexto Regulatorio

La Ley 20.920 (Ley REP - Responsabilidad Extendida del Productor) establece que:
- **Obligación de declaración RETC** antes del 31 de mayo cada año
- **Información exacta** de peso y materialidad por tipo de embalaje
- **Trazabilidad documentada** con registros por 7 años
- **Certificación para clientes mineros** - The Copper Mark 2026 requiere proveedores certificados
- **Multas significativas** por incumplimiento: hasta 3,000 UTA (~$2.500 millones CLP)

### Especialización Industrial

SICREP está especializado en:
- **Minería**: BHP, Codelco, Anglo American, Antofagasta Minerals
- **Energía**: Proyectos renovables (solar, eólica, hidrógeno verde)
- **Proveedores de embalajes**: Empresas que introducen < 300kg/año

---

## Funcionalidades Principales

### 1. Certificación REP Legal

Sistema 100% alineado con Ley 20.920 y normativa MMA (Ministerio del Medio Ambiente).

**Características:**
- Proceso de certificación en **10 fases** con SLA definidos
- Evaluación de **100 puntos totales**:
  - 40 pts Documentales (POE, Plan REP, Registros)
  - 40 pts Operativos (Almacenamiento, Trazabilidad)
  - 20 pts Valor Agregado (ESG, Innovación, Copper Mark)
- Categorización automática:
  - 🟢 **Verde**: ≥ 85 puntos
  - 🟡 **Amarillo**: 70-84 puntos
  - 🔴 **Rojo**: < 70 puntos
- Certificados oficiales con timbre MMA
- Vigencia de 12 meses con renovación automática

**Beneficios:**
- Cumplimiento legal garantizado
- Evita multas de hasta 3,000 UTA
- Certificado reconocido por The Copper Mark
- Reporte RETC automático

### 2. Trazabilidad NFC + Blockchain

Sistema de trazabilidad inmutable con tecnología de vanguardia.

**Componentes:**
- **Códigos QR únicos** por despacho/certificación
- **Tags NFC opcionales** para seguimiento en terreno
- **Registro blockchain** en Polygon Mumbai (testnet)
- **Validación pública** en tiempo real

**Flujo de Trazabilidad:**
1. **Generación**: Sistema crea código QR único al certificar
2. **Etiquetado**: Proveedor imprime etiquetas QR en embalajes
3. **Despacho**: QR se registra en blockchain al despachar
4. **Validación**: Cliente minero escanea QR al recibir
5. **Verificación**: Sistema valida certificación instantáneamente
6. **Registro**: Evento queda registrado en blockchain (inmutable)

**Información en QR:**
- Proveedor certificado (RUT, nombre)
- Cliente receptor
- Fecha y hora de despacho
- Peso total de embalajes
- Composición de materiales (%)
- Código de certificación SICREP
- Hash blockchain
- Vigencia del certificado

### 3. Métricas ESG y Copper Mark

Reportes completos de impacto ambiental con factores de emisión científicos.

**Métricas ESG:**
- **Huella de Carbono Real** (Scope 1, 2, 3)
  - Factores de emisión científicos
  - Emisiones absolutas y evitadas
  - Comparación con línea base
- **Consumo de Agua Virtual**
  - Cálculo según tipo de material
  - Ahorro por reciclabilidad
- **Consumo Energético**
  - kWh por kg de embalaje
  - % energía renovable
- **Alineación con ODS** (Objetivos de Desarrollo Sostenible)
  - ODS 12: Producción y consumo responsables
  - ODS 13: Acción por el clima
  - ODS 15: Vida de ecosistemas terrestres

**Copper Mark (32 Indicadores):**
1. Gestión ambiental
2. Emisiones de gases de efecto invernadero
3. Gestión de agua
4. Gestión de residuos
5. Biodiversidad
6. Derechos humanos
7. Salud y seguridad
8. Ética empresarial
9. Comunidades locales
10. Cadena de suministro responsable
... (hasta 32 indicadores)

**Reportes Generados:**
- Informe ESG en PDF con gráficos
- Reporte Copper Mark oficial
- Exportación CSV para análisis
- Dashboard interactivo

### 4. Certificación de Embalajes

Algoritmo de cálculo automático de peso, materialidad y reciclabilidad.

**Catálogo CPS (Certificación de Productos y Servicios):**
- Cajas de cartón (corrugado, micro-corrugado)
- Film stretch (LDPE)
- Pallets (madera, plástico)
- Sacos (papel kraft, polipropileno)
- Contenedores IBC
- Bidones plásticos
- Tambores metálicos

**Cálculo Automático:**
- Peso por componente
- % de cada material
- Índice de reciclabilidad (0-100%)
- Clasificación según normativa
- Código de sistema CPS

**Validación:**
- Verificación de cumplimiento normativo
- Alertas de materiales no reciclables
- Recomendaciones de mejora

### 5. Reportes RETC Automáticos

Generación automática de reportes para declaración RETC.

**Datos Incluidos:**
- Cantidad total de embalajes introducidos (kg/año)
- Desglose por tipo de material
- Desglose por categoría (cartón, plástico, madera, metal)
- % de material reciclado
- % de material reciclable
- Lista de clientes receptores
- Fechas de despacho

**Exportación:**
- Formato CSV compatible con RETC
- Excel con tablas dinámicas
- PDF con resumen ejecutivo
- JSON para integraciones

**Automatización:**
- Cálculo automático desde despachos
- Consolidación mensual/trimestral/anual
- Alertas 30 días antes del 31 de mayo
- Historial de 7 años

### 6. Sistema Multi-Rol (15 Roles)

Cada usuario tiene un dashboard personalizado según su rol.

**Categorías de Roles:**
- **Administrativos** (3): Admin, Gerente General, Manager Operaciones
- **Evaluación** (5): Evaluador, Auditor, Analista, CPS, Comité
- **Empresariales** (3): Proveedor, Cliente Minería, Sustentabilidad
- **Operativos** (4): Técnico, Inspector, Supervisor, Coordinador

**Control de Acceso:**
- RBAC (Role-Based Access Control)
- Permisos granulares por módulo
- Filtrado de datos por empresa (RUT)
- Paneles configurables
- Notificaciones personalizadas

---

## Sistema de Roles y Permisos

### Roles Administrativos

#### 1. Administrador General
**Responsabilidades:**
- Gestión completa del sistema
- Creación y edición de usuarios
- Configuración de roles y permisos
- Aprobación/rechazo de solicitudes
- Supervisión general

**Accesos:**
- ✅ Dashboard completo con métricas globales
- ✅ Gestión de usuarios y roles
- ✅ Todas las certificaciones (sin filtro)
- ✅ Configuración del sistema
- ✅ Métricas ESG consolidadas
- ✅ Directorio completo de proveedores
- ✅ Sistema de trazabilidad NFC/QR
- ✅ Logs de auditoría
- ✅ Panel de solicitudes (aprobar/rechazar)

**Dashboard:**
- KPIs: Certificaciones activas, solicitudes pendientes, proveedores certificados
- Gráficos: Certificaciones por mes, distribución por categoría, SLA cumplidos
- Alertas: Solicitudes sin revisar, certificados próximos a vencer
- Acciones rápidas: Aprobar solicitud, crear usuario, avanzar fase

#### 2. Gerente General
**Responsabilidades:**
- Visión ejecutiva del negocio
- Toma de decisiones estratégicas
- Revisión de KPIs
- Relación con clientes clave

**Accesos:**
- ✅ Dashboard ejecutivo con KPIs estratégicos
- ✅ Acceso a métricas ESG y reportes consolidados
- ✅ Vista de todas las certificaciones
- ✅ Vista de todos los proveedores
- ✅ Trazabilidad completa
- ❌ No puede crear usuarios
- ❌ No puede modificar configuración

**Dashboard:**
- KPIs ejecutivos: Revenue, NPS, churn rate
- Gráficos de tendencias: Crecimiento mensual, pipeline
- Métricas de negocio: ARR, MRR, CAC, LTV

#### 3. Manager de Operaciones
**Responsabilidades:**
- Gestión operativa diaria
- Seguimiento de SLA
- Coordinación de equipos
- Resolución de incidencias

**Accesos:**
- ✅ Dashboard operacional con SLA
- ✅ Certificaciones, embalajes, despachos
- ✅ Sistemas CPS
- ✅ Trazabilidad NFC/QR
- ✅ Alertas operativas
- ❌ No puede aprobar solicitudes
- ❌ No puede gestionar usuarios

**Dashboard:**
- SLA monitoring: Fases atrasadas, próximos vencimientos
- Alertas operativas: Documentación pendiente, visitas programadas
- Coordinación: Evaluadores disponibles, inspectores en campo

### Roles de Evaluación

#### 4. Evaluador
**Responsabilidades:**
- Evaluación documental (40 pts)
- Revisión de POE y Plan REP
- Avanzar fases del workflow
- Emisión de observaciones

**Accesos:**
- ✅ Dashboard de certificaciones pendientes
- ✅ Certificaciones asignadas para evaluación
- ✅ Descarga de documentación
- ✅ Avanzar fases (hasta Evaluación Preliminar)
- ✅ Checklist de verificación oficial
- ✅ Sistemas CPS para evaluación
- ❌ No puede aprobar dictamen final
- ❌ No puede emitir certificados

**Checklist de Evaluación (40 pts):**
1. POE información a clientes: 4 pts (CRÍTICO)
2. POE manejo de embalajes: 3 pts
3. POE retorno de embalajes: 3 pts
4. Plan de gestión REP: 5 pts
5. Registro de embalajes: 4 pts
6. Certificado RETC vigente: 5 pts
7. Certificado SMA vigente: 5 pts
8. e-RUT actualizado: 3 pts
9. Patente municipal: 2 pts
10. Documentación de materiales: 3 pts
11. Contrato con gestores: 3 pts

#### 5. Auditor
**Responsabilidades:**
- Auditoría completa
- Verificación de métricas ESG
- Validación de trazabilidad blockchain
- Emisión de dictamen técnico

**Accesos:**
- ✅ Dashboard de auditoría
- ✅ Todas las certificaciones
- ✅ Proveedores certificados
- ✅ Métricas ESG para verificación
- ✅ Trazabilidad completa
- ✅ Logs de blockchain
- ✅ Historial de cambios
- ✅ Emisión de dictamen técnico

**Dashboard:**
- Certificaciones a auditar
- No conformidades detectadas
- Seguimiento de acciones correctivas
- Auditorías programadas

#### 6. Analista
**Responsabilidades:**
- Análisis de datos
- Generación de reportes
- Benchmarking
- Identificación de tendencias

**Accesos:**
- ✅ Dashboard analítico con visualizaciones
- ✅ Métricas ESG detalladas
- ✅ Certificaciones para análisis
- ✅ Exportación de datos (CSV, Excel)
- ✅ Trazabilidad y reportes
- ✅ Herramientas de BI

**Dashboard:**
- Gráficos avanzados: Trends, correlaciones, distribuciones
- Benchmarking: Comparación entre proveedores
- Reportes personalizados
- Exportación a Power BI / Tableau

#### 7. Certificador CPS
**Responsabilidades:**
- Gestión del catálogo CPS
- Certificación de sistemas de embalaje
- Validación de materiales
- Actualización de catálogo

**Accesos:**
- ✅ Dashboard CPS
- ✅ Gestión del catálogo CPS
- ✅ Certificaciones de embalajes
- ✅ Certificaciones activas
- ✅ Validación de composición

**Dashboard:**
- Catálogo CPS: Sistemas disponibles
- Solicitudes de nuevos sistemas
- Certificaciones por tipo de embalaje

#### 8. Comité de Evaluación
**Responsabilidades:**
- Revisión multidisciplinaria
- Aprobación final de certificaciones
- Decisión sobre casos complejos
- Emisión de actas

**Accesos:**
- ✅ Dashboard del comité
- ✅ Certificaciones en fase de comité
- ✅ Historial completo de evaluación
- ✅ Directorio de proveedores
- ✅ Métricas ESG
- ✅ Emisión de actas

**Dashboard:**
- Certificaciones pendientes de comité
- Agenda de reuniones
- Votaciones y decisiones
- Actas históricas

### Roles Empresariales

#### 9. Proveedor Certificado
**Responsabilidades:**
- Gestión de certificaciones propias
- Gestión de despachos
- Validación de QR propios
- Descarga de certificados

**Accesos:**
- ✅ Dashboard de proveedor
- ✅ Sus certificaciones (filtrado por RUT)
- ✅ Sus despachos propios
- ✅ Validación de QR de sus productos
- ✅ Descarga de certificados y etiquetas
- ✅ Métricas ESG propias
- ❌ No puede ver otros proveedores
- ❌ No puede ver certificaciones ajenas

**Dashboard:**
- Certificaciones activas/vencidas
- Próximas renovaciones (alerta 30 días antes)
- Despachos realizados este mes
- Validaciones de QR (cuántas veces escanearon sus productos)

#### 10. Cliente Minería / Energía
**Responsabilidades:**
- Recepción de despachos certificados
- Validación de proveedores
- Seguimiento de métricas ESG
- Compliance Copper Mark

**Accesos:**
- ✅ Dashboard industrial
- ✅ Despachos recibidos (filtrado por RUT)
- ✅ Métricas ESG de su operación
- ✅ Directorio de proveedores certificados
- ✅ Validación QR/NFC
- ✅ Reportes Copper Mark
- ❌ No puede ver despachos de otras mineras

**Dashboard:**
- Despachos recibidos este mes
- Proveedores certificados activos
- Métricas ESG consolidadas (huella de carbono total)
- Copper Mark: 32 indicadores con score
- Alertas: Proveedor con certificado próximo a vencer

#### 11. Sustentabilidad Empresas
**Responsabilidades:**
- Gestión de métricas ESG corporativas
- Reportes de sostenibilidad
- Compliance ambiental
- Alineación con ODS

**Accesos:**
- ✅ Dashboard de sustentabilidad
- ✅ KPIs ambientales
- ✅ Copper Mark
- ✅ Reportes de huella de carbono
- ✅ Alineación con ODS
- ✅ Exportación para reportes GRI/CDP

**Dashboard:**
- Huella de carbono: Scope 1, 2, 3
- Agua virtual consumida/ahorrada
- Energía renovable (%)
- ODS: Contribución por objetivo
- Reportes ESG descargables

### Roles Operativos

#### 12. Técnico
**Responsabilidades:**
- Soporte técnico
- Validación QR/NFC en campo
- Resolución de incidencias

**Accesos:**
- ✅ Dashboard técnico
- ✅ Tareas asignadas
- ✅ Validación QR/NFC
- ✅ Certificaciones técnicas

#### 13. Inspector
**Responsabilidades:**
- Inspección en terreno (40 pts operativos)
- Visitas programadas
- Registro fotográfico
- Emisión de informe de inspección

**Accesos:**
- ✅ Dashboard de inspección
- ✅ Certificaciones para inspección
- ✅ Trazabilidad NFC
- ✅ App móvil para campo
- ✅ Registro fotográfico

**Checklist de Inspección (40 pts):**
1. Almacenamiento adecuado: 8 pts
2. Registros actualizados: 8 pts
3. Capacitación del personal: 6 pts
4. Sistema de trazabilidad: 6 pts
5. Segregación de materiales: 6 pts
6. Limpieza y orden: 6 pts

#### 14. Supervisor / Coordinador
**Responsabilidades:**
- Supervisión de procesos
- Coordinación entre equipos
- Seguimiento de SLA

**Accesos:**
- ✅ Dashboard de supervisión
- ✅ Certificaciones bajo supervisión
- ✅ Proveedores y despachos
- ✅ Trazabilidad completa

#### 15. Viewer (Solo Lectura)
**Responsabilidades:**
- Observación sin modificaciones
- Acceso limitado para stakeholders

**Accesos:**
- ✅ Dashboard básico (solo lectura)
- ✅ Directorio de proveedores
- ✅ Validación de QR/NFC públicos
- ❌ No puede modificar nada

---

## Flujo de Certificación - 10 Fases

### Fase 1: Solicitud Inicial
**SLA:** Inmediato
**Responsable:** Sistema

**Descripción:**
Empresa solicita certificación completando formulario público en `/solicitar-certificacion`.

**Datos Requeridos:**
- Información Legal:
  - RUT empresa
  - Razón social
  - Dirección física
  - Teléfono
  - Email corporativo
- Contacto Principal:
  - Nombre completo
  - Cargo
  - Email
  - Teléfono móvil
- Documentos (opcional):
  - e-RUT (PDF)
  - Certificado RETC (PDF)
  - Certificado SMA (PDF)
  - Plan de Gestión REP (PDF)
  - Patente municipal (PDF)

**Validaciones:**
- RUT chileno válido (algoritmo verificador)
- Email único en el sistema
- Formato de archivos: PDF, JPG, PNG
- Tamaño máximo: 5 MB por archivo
- Máximo 5 archivos

**Resultado:**
- Solicitud registrada en tabla `certificationRequests`
- Estado: `pending`
- Documentos almacenados en base64 en tabla `requestDocuments`
- Notificación automática a administrador

**Entregables:**
- Solicitud registrada con ID único
- Email de confirmación al solicitante
- Notificación in-app al admin

---

### Fase 2: Revisión Documental
**SLA:** 3 días hábiles
**Responsable:** Admin / Evaluador

**Descripción:**
Administrador revisa solicitud y verifica completitud de documentación legal.

**Tareas:**
1. Revisar datos legales (RUT, razón social)
2. Verificar documentos cargados
3. Validar vigencia de certificados (RETC, SMA)
4. Verificar información de contacto
5. Decidir: APROBAR / RECHAZAR / SOLICITAR MÁS INFO

**Criterios de Aprobación:**
- ✅ RUT válido y empresa existe
- ✅ Al menos 1 documento legal cargado (o compromiso de envío)
- ✅ Email y teléfono válidos
- ✅ Empresa no tiene certificación activa duplicada

**Criterios de Rechazo:**
- ❌ RUT inválido o falso
- ❌ Empresa ya certificada con vigencia activa
- ❌ Información falsa o inconsistente
- ❌ Empresa en lista negra

**Proceso de Aprobación:**
Si se aprueba, el sistema automáticamente:
1. Crea registro en tabla `providers`
2. Crea usuario en tabla `users` con rol `proveedor`
3. Genera contraseña temporal (bcrypt)
4. Crea certificación inicial en tabla `certifications` con estado `draft`
5. Envía email con credenciales temporales vía Resend
6. Sincroniza con HubSpot (CRM): crea empresa, contacto y deal
7. Cambia estado de solicitud a `approved`

**Proceso de Rechazo:**
1. Cambia estado de solicitud a `rejected`
2. Envía email explicando motivo
3. Solicitud archivada

**Resultado:**
- Solicitud aprobada/rechazada
- Si aprobada: Provider + User + Certification creados
- Email enviado automáticamente
- HubSpot sincronizado

**Entregables:**
- Solicitud procesada
- Credenciales temporales enviadas (si aprobada)
- Usuario activo con acceso al sistema

---

### Fase 3: Evaluación Preliminar (40 pts Documentales)
**SLA:** 5 días hábiles
**Responsable:** Evaluador

**Descripción:**
Evaluación documental exhaustiva según checklist oficial de 40 puntos.

**Checklist Oficial (40 puntos totales):**

1. **POE Información a Clientes** - 4 pts (CRÍTICO)
   - Procedimiento escrito de información sobre embalajes certificados
   - Debe incluir: código QR, instrucciones de reciclaje, contacto
   - Evidencia: PDF del POE

2. **POE Manejo de Embalajes** - 3 pts
   - Procedimiento de almacenamiento y manipulación
   - Control de stock, rotación FIFO
   - Evidencia: PDF del POE

3. **POE Retorno de Embalajes** - 3 pts
   - Procedimiento para embalajes retornables
   - Logística inversa, limpieza, re-certificación
   - Evidencia: PDF del POE

4. **Plan de Gestión REP** - 5 pts
   - Plan completo según Ley 20.920
   - Metas de reciclaje, gestores autorizados
   - Evidencia: PDF del Plan

5. **Registro de Embalajes** - 4 pts
   - Sistema de registro actualizado
   - Debe incluir: tipo, peso, fecha, cliente
   - Evidencia: Excel o sistema digital

6. **Certificado RETC Vigente** - 5 pts (CRÍTICO)
   - Certificado del año en curso o anterior
   - Emitido por MMA
   - Evidencia: PDF oficial

7. **Certificado SMA Vigente** - 5 pts
   - Superintendencia del Medio Ambiente
   - Sin sanciones pendientes
   - Evidencia: PDF oficial

8. **e-RUT Actualizado** - 3 pts
   - Emisión menor a 3 meses
   - Datos coinciden con solicitud
   - Evidencia: PDF SII

9. **Patente Municipal** - 2 pts
   - Patente comercial vigente
   - Actividad relacionada con embalajes
   - Evidencia: PDF municipalidad

10. **Documentación de Materiales** - 3 pts
    - Fichas técnicas de materiales
    - Certificados de proveedores
    - Evidencia: PDFs de fichas

11. **Contrato con Gestores** - 3 pts
    - Contrato con gestor de residuos autorizado
    - Vigencia mínima 6 meses
    - Evidencia: PDF del contrato

**Proceso de Evaluación:**
1. Evaluador accede a certificación en dashboard
2. Descarga todos los documentos cargados
3. Revisa cada ítem del checklist
4. Asigna puntaje (0 a máximo por ítem)
5. Registra observaciones por ítem
6. Calcula total (máximo 40 pts)
7. Decide: APROBAR (≥28 pts) / CON OBSERVACIONES (20-27 pts) / RECHAZAR (<20 pts)

**Sistema de Puntuación:**
- **Excelente**: 36-40 pts (90-100%)
- **Bueno**: 32-35 pts (80-89%)
- **Aceptable**: 28-31 pts (70-79%)
- **Con Observaciones**: 20-27 pts (50-69%)
- **Rechazado**: 0-19 pts (<50%)

**Resultado:**
- Score documental registrado
- Observaciones detalladas
- Decisión: APROBAR / CON OBSERVACIONES / RECHAZAR

**Entregables:**
- Reporte de evaluación documental
- Score: XX/40 pts
- Lista de observaciones
- Recomendaciones de mejora

---

### Fase 4: Visita en Terreno (40 pts Operativos)
**SLA:** 7 días hábiles
**Responsable:** Inspector / Auditor

**Descripción:**
Inspección física de instalaciones y procesos operativos.

**Checklist de Inspección (40 puntos totales):**

1. **Almacenamiento Adecuado** - 8 pts
   - Bodega techada y ventilada
   - Piso de concreto o pavimentado
   - Señalización clara
   - Control de humedad y temperatura
   - Separación de materiales incompatibles

2. **Registros Actualizados** - 8 pts
   - Sistema de registro digital o físico
   - Registros completos últimos 6 meses
   - Trazabilidad por lote
   - Respaldos y copias de seguridad

3. **Capacitación del Personal** - 6 pts
   - Evidencia de capacitaciones (últimos 12 meses)
   - Temas: manejo de embalajes, reciclaje, REP
   - Certificados de asistencia
   - Personal conoce procedimientos

4. **Sistema de Trazabilidad** - 6 pts
   - Códigos o etiquetas en embalajes
   - Sistema de registro de movimientos
   - Inventario actualizado
   - Software o planillas Excel

5. **Segregación de Materiales** - 6 pts
   - Áreas definidas por tipo de material
   - Señalización visible
   - Contenedores separados
   - Sin mezcla de materiales

6. **Limpieza y Orden** - 6 pts
   - Bodega ordenada
   - Limpieza general (piso, estanterías)
   - Sin acumulación de residuos
   - Programa de limpieza implementado

**Proceso de Inspección:**
1. Inspector coordina visita con proveedor (mínimo 48 hrs aviso)
2. Visita instalaciones con checklist
3. Toma fotografías de evidencia
4. Entrevista a encargado de bodega
5. Revisa registros físicos/digitales
6. Asigna puntaje por cada ítem
7. Genera informe con fotos
8. Registra score operativo (máximo 40 pts)

**Evidencia Requerida:**
- Mínimo 10 fotografías:
  - Vista general de bodega
  - Almacenamiento de materiales
  - Señalización
  - Registros
  - Personal en faena
  - Áreas de segregación

**Resultado:**
- Score operativo: XX/40 pts
- Informe de inspección con fotos
- No conformidades detectadas
- Recomendaciones

**Entregables:**
- Informe de inspección (PDF con fotos)
- Score operativo: XX/40 pts
- Lista de no conformidades
- Plan de acciones correctivas (si aplica)

---

### Fase 5: Análisis de Cumplimiento (100 pts Total)
**SLA:** 3 días hábiles
**Responsable:** Analista

**Descripción:**
Consolidación de puntajes y categorización final.

**Componentes del Score Total:**
1. **Documentales**: XX/40 pts (Fase 3)
2. **Operativos**: XX/40 pts (Fase 4)
3. **Valor Agregado**: XX/20 pts (evaluación especial)

**Evaluación de Valor Agregado (20 pts):**
1. **Innovación** - 5 pts
   - Uso de materiales innovadores (biocompostables, etc.)
   - Tecnología de trazabilidad avanzada
   - I+D en embalajes sostenibles

2. **Métricas ESG** - 5 pts
   - Huella de carbono certificada
   - Reportes ESG publicados
   - Certificaciones ambientales (ISO 14001)

3. **Copper Mark / Certificaciones** - 5 pts
   - Certificación Copper Mark vigente
   - Otras certificaciones relevantes
   - Membresías en organizaciones ambientales

4. **Compromiso con Economía Circular** - 5 pts
   - % de material reciclado en productos
   - Programa de retorno de embalajes
   - Alianzas con gestores de reciclaje

**Cálculo del Score Total:**
```
Score Total = Documentales + Operativos + Valor Agregado
Score Total = XX + XX + XX = XX/100 pts
```

**Categorización:**
- 🟢 **Verde** (85-100 pts): CERTIFICACIÓN APROBADA
  - Cumplimiento excelente
  - Certificado válido por 12 meses
  - Publicación en directorio público

- 🟡 **Amarillo** (70-84 pts): CERTIFICACIÓN CON OBSERVACIONES
  - Cumplimiento aceptable con mejoras menores
  - Certificado válido por 6 meses
  - Revisión obligatoria a los 6 meses

- 🔴 **Rojo** (<70 pts): CERTIFICACIÓN RECHAZADA
  - Cumplimiento insuficiente
  - No se emite certificado
  - Debe repetir proceso en 3 meses

**Resultado:**
- Score total: XX/100 pts
- Categoría: Verde / Amarillo / Rojo
- Reporte consolidado de evaluación

**Entregables:**
- Reporte de Análisis de Cumplimiento (PDF)
- Score Total: XX/100 pts
- Categoría asignada
- Recomendaciones generales

---

### Fase 6: Dictamen Técnico
**SLA:** 2 días hábiles
**Responsable:** Auditor / CPS

**Descripción:**
Emisión de dictamen técnico final con recomendación para el comité.

**Contenido del Dictamen:**
1. **Resumen Ejecutivo**
   - Proveedor evaluado
   - Fechas de evaluación
   - Score total obtenido
   - Categoría asignada

2. **Evaluación Documental**
   - Score: XX/40 pts
   - Documentos revisados
   - Observaciones críticas

3. **Evaluación Operativa**
   - Score: XX/40 pts
   - Hallazgos de inspección
   - No conformidades detectadas

4. **Evaluación de Valor Agregado**
   - Score: XX/20 pts
   - Aspectos destacables
   - Oportunidades de mejora

5. **Recomendación Final**
   - APROBAR / RECHAZAR / SOLICITAR INFORMACIÓN
   - Fundamento técnico
   - Condiciones especiales (si aplica)

**Firma Digital:**
El dictamen es firmado digitalmente por:
- Evaluador responsable
- Inspector que visitó terreno
- Auditor que emite dictamen

**Resultado:**
- Dictamen técnico firmado
- Recomendación clara para comité

**Entregables:**
- Dictamen Técnico (PDF firmado digitalmente)
- Recomendación: APROBAR / RECHAZAR
- Fundamentos técnicos detallados

---

### Fase 7: Aprobación Comité
**SLA:** 5 días hábiles
**Responsable:** Comité de Evaluación

**Descripción:**
Revisión multidisciplinaria y aprobación final por comité.

**Composición del Comité:**
- Representante técnico (Evaluador senior)
- Representante legal (Abogado ambiental)
- Representante de calidad (ISO Lead Auditor)
- Representante ESG (Especialista en sostenibilidad)
- Presidente del comité (Gerente General)

**Proceso de Comité:**
1. Convocatoria a reunión (agenda con casos a revisar)
2. Revisión de cada dictamen técnico
3. Presentación por evaluador responsable
4. Preguntas y discusión
5. Votación: APROBAR / RECHAZAR / SOLICITAR MÁS INFO
6. Emisión de acta

**Criterios de Decisión:**
- **APROBAR**: Mayoría simple (3 de 5 votos)
- **RECHAZAR**: Mayoría simple
- **SOLICITAR MÁS INFO**: Si hay dudas críticas

**Casos Especiales:**
- Score 70-74 pts (Amarillo bajo): Revisión exhaustiva
- No conformidades críticas: Puede rechazar aunque score sea >70
- Innovación destacable: Puede aprobar aunque score sea 68-69 pts

**Resultado:**
- Decisión del comité: APROBAR / RECHAZAR
- Acta de reunión firmada
- Condiciones especiales (si aplica)

**Entregables:**
- Acta de Comité (PDF firmado por todos los miembros)
- Decisión final: APROBADO / RECHAZADO
- Condiciones o requisitos adicionales

---

### Fase 8: Emisión Certificado
**SLA:** 2 días hábiles
**Responsable:** Sistema / Admin

**Descripción:**
Generación automática del Certificado Oficial REP en PDF.

**Contenido del Certificado:**
1. **Encabezado Oficial**
   - Logo SICREP
   - Timbre MMA (Ministerio del Medio Ambiente)
   - Título: "CERTIFICADO OFICIAL REP"
   - Número de certificado: SICREP-CERT-2025-XXXXX

2. **Datos del Proveedor**
   - Razón social
   - RUT
   - Dirección
   - Contacto

3. **Datos de Certificación**
   - Código de certificación
   - Fecha de emisión
   - Fecha de vencimiento (12 meses)
   - Score total: XX/100 pts
   - Categoría: Verde / Amarillo

4. **Códigos de Trazabilidad**
   - Código QR único (impreso grande)
   - Código NFC (si aplica)
   - URL de validación pública

5. **Hash Blockchain**
   - Hash de transacción en Polygon Mumbai
   - URL del explorador blockchain

6. **Alineación con ODS**
   - Logos de ODS aplicables
   - Contribución a cada ODS

7. **Firma Digital**
   - Firma digital del certificador
   - Firma digital del presidente del comité
   - Timestamp de emisión

**Generación Automática:**
El sistema genera automáticamente:
1. PDF del certificado (usando pdfkit)
2. Código QR único
3. Registro en blockchain
4. Hash de validación
5. Almacena PDF en base64 en DB

**Descarga:**
Certificado disponible en:
- Dashboard del proveedor: botón "Descargar Certificado Oficial REP"
- Página de detalle: `/certifications/:id` (botón destacado)
- Email enviado al proveedor

**Resultado:**
- Certificado Oficial REP generado
- QR y NFC asignados
- Blockchain registrado

**Entregables:**
- Certificado Oficial REP (PDF descargable)
- Etiquetas QR en 3 tamaños (PDF)
- Email con certificado adjunto

---

### Fase 9: Publicación
**SLA:** 1 día hábil
**Responsable:** Sistema

**Descripción:**
Publicación automática en directorio público y sincronización con sistemas externos.

**Acciones Automáticas:**
1. **Publicación en Directorio Público**
   - Proveedor visible en `/providers-directory`
   - Datos públicos: nombre, RUT (parcial), categoría, vigencia
   - Certificado descargable por clientes

2. **Sincronización con HubSpot (CRM)**
   - Actualiza empresa en HubSpot
   - Actualiza deal: movido a etapa "Cliente Activo"
   - Crea tarea de seguimiento (renovación en 12 meses)

3. **Registro en Blockchain**
   - Transacción en Polygon Mumbai testnet
   - Hash almacenado en certificación
   - Inmutable y públicamente verificable

4. **Notificaciones**
   - Email al proveedor: "Certificación publicada"
   - Notificación in-app al proveedor
   - Email a clientes suscritos: "Nuevo proveedor certificado"

5. **Integración con Notion**
   - Crea página en Notion con datos de certificación
   - Para gestión interna de documentos

**Directorio Público:**
Los clientes mineros pueden buscar proveedores por:
- Categoría de embalaje
- Ubicación geográfica
- Score obtenido
- Vigencia del certificado

**Resultado:**
- Proveedor publicado en directorio
- Blockchain registrado
- Integraciones sincronizadas

**Entregables:**
- Proveedor visible en directorio público
- Transacción blockchain confirmada
- HubSpot y Notion actualizados

---

### Fase 10: Seguimiento y Monitoreo Continuo
**SLA:** 12 meses
**Responsable:** Supervisor / Coordinador

**Descripción:**
Monitoreo continuo durante la vigencia del certificado.

**Actividades de Seguimiento:**

1. **Monitoreo de Despachos**
   - Validación de cada QR escaneado
   - Registro de eventos de trazabilidad
   - Alertas de despachos sin QR
   - Estadísticas de uso

2. **Validaciones de QR/NFC**
   - Registro de cada escaneo
   - Origen: cliente, inspector, público
   - Geolocalización (si disponible)
   - Dashboard de validaciones para proveedor

3. **Alertas de Vencimiento**
   - 90 días antes: Recordatorio de renovación
   - 60 días antes: Email de renovación
   - 30 días antes: Alerta crítica
   - 15 días antes: Última alerta
   - Vencimiento: Certificado inactivo automáticamente

4. **Auditorías de Seguimiento** (opcional)
   - Auditoría sorpresa a los 6 meses
   - Verificación de mantención de estándares
   - Si score cae bajo 70: Proceso correctivo

5. **Renovación Anual**
   - 30 días antes: Solicitud automática de renovación
   - Proceso simplificado (solo actualización de docs)
   - Si no renueva: Certificado vence y se quita de directorio

**Dashboard de Monitoreo:**
El supervisor tiene un dashboard con:
- Certificados próximos a vencer
- Validaciones de QR (total y por proveedor)
- Alertas de incumplimiento
- Renovaciones pendientes

**Resultado:**
- Monitoreo activo durante 12 meses
- Alertas automáticas
- Renovación programada

**Entregables:**
- Reportes mensuales de uso
- Alertas automáticas de renovación
- Estadísticas de validaciones de QR

---

## Sistema de Monitoreo y Trazabilidad

### Arquitectura del Sistema de Trazabilidad

El sistema de trazabilidad de SICREP combina múltiples tecnologías para garantizar inmutabilidad, verificación instantánea y auditoría completa.

```
┌─────────────────────────────────────────────────────────┐
│                   SISTEMA DE TRAZABILIDAD               │
└─────────────────────────────────────────────────────────┘
           │                     │                     │
           ▼                     ▼                     ▼
    ┌────────────┐        ┌────────────┐       ┌────────────┐
    │  CÓDIGOS   │        │ BLOCKCHAIN │       │  EVENTOS   │
    │   QR/NFC   │        │  POLYGON   │       │     NFC    │
    └────────────┘        └────────────┘       └────────────┘
           │                     │                     │
           └─────────────────────┴─────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │   BASE DE DATOS  │
                    │    PostgreSQL    │
                    └──────────────────┘
```

### Componentes del Sistema

#### 1. Generación de Códigos QR Únicos

**Proceso:**
1. Al emitir certificado (Fase 8), sistema genera código QR único
2. Formato del código: `SICREP-{YEAR}-{SEQUENCE}-{PROVIDER_RUT}`
3. Ejemplo: `SICREP-2025-00187-76543210K`
4. QR contiene URL: `https://sicrep.cl/validate/{codigo}`

**Contenido del QR:**
```json
{
  "certificationCode": "SICREP-2025-00187-76543210K",
  "providerRut": "76.543.210-K",
  "providerName": "Envases del Norte S.A.",
  "score": 88,
  "category": "Verde",
  "issuedAt": "2025-01-15T10:30:00Z",
  "expiresAt": "2026-01-15T10:30:00Z",
  "blockchainHash": "0x7a8f9e2b...c5d6",
  "validationUrl": "https://sicrep.cl/validate/SICREP-2025-00187-76543210K"
}
```

**Generación de Etiquetas:**
Sistema genera 3 tamaños de etiquetas QR imprimibles:
- **Pequeño**: 5x5 cm (para productos pequeños)
- **Mediano**: 10x10 cm (para cajas)
- **Grande**: 20x20 cm (para pallets)

Cada etiqueta incluye:
- Código QR prominente
- Logo SICREP
- Código de certificación legible
- Vigencia del certificado
- Instrucciones: "Escanea para validar"

#### 2. Tags NFC (Opcional)

**Descripción:**
Tags NFC NTAG216 programables con 888 bytes de memoria.

**Implementación:**
1. Proveedor solicita tags NFC (adicional al certificado)
2. SICREP programa tags con:
   - URL de validación (NDEF format)
   - Código de certificación
   - Lock de escritura (read-only)
3. Proveedor adhiere tag en embalaje

**Lectura:**
- Dispositivo Android con NFC lee tag automáticamente
- Abre URL de validación en navegador
- Muestra certificación completa

**Ventajas del NFC:**
- No requiere escanear QR manualmente
- Funciona incluso si QR está dañado
- Lectura rápida (<1 segundo)
- Más seguro (difícil de falsificar)

#### 3. Blockchain - Polygon Mumbai Testnet

**Descripción:**
Registro inmutable en blockchain de cada certificación y evento de trazabilidad.

**Smart Contract (Conceptual):**
```solidity
contract SICREPCertifications {
    struct Certification {
        string certificationCode;
        string providerRut;
        uint256 score;
        string category;
        uint256 issuedAt;
        uint256 expiresAt;
        bool isActive;
    }

    mapping(string => Certification) public certifications;
    mapping(string => Event[]) public events;

    function registerCertification(...) public onlyAuthorized { }
    function registerEvent(...) public { }
    function validateCertification(...) public view returns (bool) { }
}
```

**Eventos Registrados en Blockchain:**
1. **CERTIFICATION_ISSUED**: Emisión de certificado
2. **SHIPMENT_DISPATCHED**: Despacho realizado
3. **QR_SCANNED**: QR escaneado por cliente
4. **CERTIFICATE_RENEWED**: Renovación
5. **CERTIFICATE_REVOKED**: Revocación (casos excepcionales)

**Hash de Transacción:**
Cada certificación tiene un hash único:
```
0x7a8f9e2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f
```

**Verificación Pública:**
Cualquier persona puede verificar en:
- Polygon Mumbai Explorer: `https://mumbai.polygonscan.com/tx/{hash}`
- Vehículo de validación de SICREP: `/validate/{codigo}`

#### 4. Base de Datos de Eventos (nfcEvents)

**Tabla: `nfcEvents`**
```sql
CREATE TABLE nfcEvents (
  id SERIAL PRIMARY KEY,
  certificationId INTEGER REFERENCES certifications(id),
  eventType VARCHAR(50), -- 'QR_SCANNED', 'NFC_READ', 'SHIPMENT', etc.
  scannedBy VARCHAR(100), -- RUT del cliente que escaneó
  scannedAt TIMESTAMP DEFAULT NOW(),
  location JSONB, -- {lat, lng} si disponible
  metadata JSONB, -- información adicional
  blockchainHash VARCHAR(100) -- hash de la transacción blockchain
);
```

**Tipos de Eventos:**
- `CERTIFICATION_ISSUED`: Certificado emitido
- `QR_GENERATED`: QR generado
- `NFC_PROGRAMMED`: Tag NFC programado
- `SHIPMENT_CREATED`: Despacho creado
- `QR_SCANNED_PUBLIC`: QR escaneado por público
- `QR_SCANNED_CLIENT`: QR escaneado por cliente receptor
- `NFC_READ`: Tag NFC leído
- `VALIDATION_SUCCESS`: Validación exitosa
- `VALIDATION_FAILED`: Validación fallida
- `CERTIFICATE_RENEWED`: Certificado renovado
- `CERTIFICATE_EXPIRED`: Certificado vencido

**Captura de Eventos:**
Cada vez que se escanea un QR o lee un NFC:
1. Sistema registra evento en `nfcEvents`
2. Registra timestamp
3. Captura IP y user agent (si web)
4. Captura geolocalización (si disponible)
5. Registra quién escaneó (si está autenticado)
6. Opcionalmente registra en blockchain

### Flujo Completo de Trazabilidad

#### Caso: Proveedor despachando a Cliente Minero

**1. Preparación del Despacho**

Proveedor en su dashboard:
- Crea despacho en `/shipments` (nuevo)
- Selecciona cliente receptor
- Ingresa:
  - Orden de compra del cliente
  - Lista de embalajes:
    - 12 cajas de cartón (5.4 kg total)
    - 1 film stretch (0.085 kg)
    - 3 pallets (54 kg)
  - Total: 59.485 kg

Sistema automáticamente:
- Calcula composición de materiales: 90.7% cartón, 7.1% plástico, 2.2% madera
- Genera código de despacho: `DESP-2025-00421`
- Asocia certificación vigente del proveedor
- Genera QR único para este despacho
- Opcionalmente registra en blockchain

**2. Impresión de Etiquetas**

Proveedor:
- Descarga PDF de etiquetas QR
- Imprime en impresora láser
- Adhiere etiquetas en:
  - Cada caja individual (QR pequeño)
  - Cada pallet (QR grande)
  - Guía de despacho (QR mediano)

**3. Despacho Físico**

Proveedor:
- Carga camión con embalajes
- Entrega guía de despacho con QR
- Chofer transporta a faena minera

**4. Recepción por Cliente**

Personal de bodega de minera:
- Recibe despacho
- Escanea QR en guía de despacho con smartphone
- Sistema muestra:
  - ✅ CERTIFICACIÓN VÁLIDA
  - Proveedor: Envases del Norte S.A.
  - RUT: 76.543.210-K
  - Certificado: SICREP-CERT-2025-00022
  - Vigencia: 31/12/2025
  - Score: 88 pts (Verde)
  - Materiales: 90.7% cartón, 7.1% plástico, 2.2% madera
  - Peso: 59.5 kg
  - Hash blockchain: 0x7a8f9e2b...c5d6

**5. Registro Automático**

Sistema automáticamente:
- Registra evento en `nfcEvents`:
  ```json
  {
    "eventType": "QR_SCANNED_CLIENT",
    "certificationId": 22,
    "shipmentId": 421,
    "scannedBy": "BHP Escondida (RUT: 99.588.000-7)",
    "scannedAt": "2025-01-15T14:23:00Z",
    "location": {"lat": -23.8477, "lng": -69.4342},
    "metadata": {
      "device": "Android",
      "browser": "Chrome Mobile"
    }
  }
  ```
- Actualiza dashboard del proveedor:
  - "1 despacho validado hoy"
  - "Despacho DESP-2025-00421 recibido por BHP Escondida"
- Actualiza métricas ESG de BHP:
  - Suma 59.5 kg de embalajes certificados este mes
  - Actualiza huella de carbono
- Notifica al proveedor (in-app y email):
  - "Tu despacho DESP-2025-00421 fue recibido por BHP Escondida"

**6. Monitoreo Continuo**

Dashboard de Monitoreo muestra:
- **Timeline de Trazabilidad**:
  1. [15/01 10:30] Certificado emitido
  2. [15/01 12:00] Despacho DESP-2025-00421 creado
  3. [15/01 12:15] QR generado
  4. [15/01 13:00] Despacho físico iniciado
  5. [15/01 14:23] QR escaneado por BHP Escondida
  6. [15/01 14:23] Despacho confirmado recibido

### Validación Pública de QR

#### Landing de Validación: `/validate/{codigo}`

**Página Pública (sin login):**
Cualquier persona puede escanear un QR y ver:

1. **Estado del Certificado**
   - ✅ CERTIFICADO VÁLIDO (verde)
   - ⚠️ CERTIFICADO POR VENCER (amarillo)
   - ❌ CERTIFICADO VENCIDO (rojo)
   - ❌ CÓDIGO INVÁLIDO (gris)

2. **Datos del Proveedor**
   - Nombre: Envases del Norte S.A.
   - RUT: 76.543.210-K
   - Categoría: Verde (88 pts)
   - Vigencia: 31/12/2025

3. **Detalles de Certificación**
   - Código: SICREP-CERT-2025-00022
   - Emitido: 15/01/2025
   - Vence: 31/12/2025
   - Score: 88/100 pts
   - Evaluado por: SICREP

4. **Trazabilidad**
   - Hash blockchain: 0x7a8f9e2b...c5d6
   - Ver en Polygon Explorer (botón)
   - Última validación: Hace 2 horas

5. **Materiales Certificados**
   - Cartón: 90.7%
   - Plástico: 7.1%
   - Madera: 2.2%

6. **Acciones**
   - [Botón] Ver Certificado PDF
   - [Botón] Verificar en Blockchain
   - [Botón] Contactar Proveedor
   - [Botón] Reportar Problema

**Ejemplo de URL:**
```
https://sicrep.cl/validate/SICREP-2025-00187-76543210K
```

### Dashboard de Monitoreo

#### Para Proveedores

**Métricas Principales:**
- Total de despachos este mes
- Total de validaciones de QR (cuántas veces escanearon)
- Clientes que validaron
- Mapa de validaciones (geolocalización)

**Gráficos:**
- Despachos por mes (últimos 12 meses)
- Validaciones por día (últimos 30 días)
- Top 5 clientes que más escanean
- Horarios de mayor actividad

**Alertas:**
- Certificado próximo a vencer (30 días)
- Despacho sin validar por cliente (después de 7 días)
- Spike inusual de validaciones (posible fraude)

#### Para Clientes Mineros

**Métricas Principales:**
- Total de proveedores certificados
- Despachos recibidos este mes
- % de despachos con QR válido
- Huella de carbono de embalajes

**Gráficos:**
- Proveedores por categoría (Verde/Amarillo)
- Evolución de métricas ESG
- Despachos por proveedor
- Cumplimiento Copper Mark

**Alertas:**
- Proveedor con certificado próximo a vencer
- Despacho sin QR recibido
- Despacho con QR inválido

#### Para Supervisores/Admins

**Dashboard de Monitoreo Global:**
- Total de certificaciones activas
- Total de validaciones de QR (global)
- Mapa de Chile con validaciones por región
- Proveedores próximos a vencer

**Gráficos:**
- Certificaciones emitidas por mes
- Distribución por categoría (Verde/Amarillo/Rojo)
- Renovaciones vs nuevas certificaciones
- Tasa de renovación (%)

**Alertas:**
- Certificados vencidos sin renovar
- Validaciones fallidas (QR inválido)
- Intentos de fraude detectados
- Blockchain transactions pendientes

### Sistema de Alertas

#### Alertas Automáticas

**1. Vencimiento de Certificado**
- **90 días antes**: Email informativo
- **60 días antes**: Email + notificación in-app
- **30 días antes**: Email urgente + notificación in-app
- **15 días antes**: Email crítico + notificación in-app + SMS
- **Día del vencimiento**: Certificado inactivo automáticamente

**2. Validaciones Anómalas**
- QR escaneado desde múltiples ubicaciones simultáneas (fraude)
- QR escaneado >100 veces en 1 día (posible duplicación)
- QR escaneado desde país extranjero (sospechoso)

**3. Blockchain**
- Transacción blockchain pendiente >1 hora
- Transacción blockchain fallida
- Hash blockchain no coincide

**4. Despachos**
- Despacho sin QR escaneado después de 7 días
- Despacho escaneado por cliente no autorizado
- Despacho duplicado (mismo QR escaneado 2 veces)

### Seguridad y Anti-Fraude

#### Medidas de Seguridad

**1. QR Codes**
- Códigos únicos generados con algoritmo criptográfico
- Firmados digitalmente con clave privada de SICREP
- Verificación de firma al validar
- No reutilizables

**2. Blockchain**
- Registro inmutable
- Timestamp verificable
- Hash único por certificación
- Auditable públicamente

**3. Base de Datos**
- Logs de todos los eventos
- IP tracking
- User agent tracking
- Geolocalización (con consentimiento)

**4. Detección de Fraude**
- Algoritmo de detección de patrones anómalos
- Machine learning para detectar duplicaciones
- Alertas automáticas a administradores
- Bloqueo automático de QR sospechosos

#### Casos de Fraude Detectados

**Ejemplo 1: QR Duplicado**
Si un proveedor intenta imprimir el mismo QR en múltiples despachos:
- Sistema detecta múltiples escaneos del mismo QR
- Compara con registros de despachos
- Si hay discrepancia, genera alerta
- Admin investiga y puede revocar certificado

**Ejemplo 2: QR Falsificado**
Si alguien intenta crear QR falso:
- Sistema verifica firma digital
- Si firma no coincide, rechaza
- Registra intento de fraude
- Notifica a administradores

### Integración con Sistemas Externos

#### 1. HubSpot CRM

**Sincronización Automática:**
- Al aprobar solicitud: crea empresa, contacto y deal
- Al emitir certificado: actualiza deal a "Cliente Activo"
- Al renovar: crea nueva oportunidad
- Al vencer: actualiza deal a "Cliente Inactivo"

**Campos Sincronizados:**
- Empresa: RUT, nombre, dirección, teléfono
- Contacto: nombre, email, cargo
- Deal: monto, etapa, fecha de cierre, próxima renovación
- Custom fields: score, categoría, fecha de vencimiento

#### 2. Notion

**Organización de Documentos:**
- Cada certificación crea una página en Notion
- Almacena:
  - Reporte de evaluación
  - Informe de inspección
  - Dictamen técnico
  - Acta de comité
  - Certificado PDF
  - Fotos de inspección

**Base de Datos:**
- Base de datos de certificaciones
- Filtros: estado, categoría, score, vencimiento
- Timeline de workflow
- Comentarios del equipo

#### 3. Resend (Email Service)

**Emails Automáticos:**
- Solicitud aprobada: credenciales temporales
- Certificado emitido: certificado adjunto
- Alertas de vencimiento: recordatorios
- Despacho validado: confirmación
- Renovación: solicitud de renovación

#### 4. Elasticsearch (Búsqueda Avanzada)

**Indexación:**
- Todas las certificaciones indexadas
- Búsqueda fulltext por:
  - Nombre de proveedor
  - RUT
  - Código de certificación
  - Materiales certificados

**Búsqueda Avanzada:**
- Búsqueda por similitud (fuzzy)
- Sugerencias automáticas
- Filtros: categoría, score, vigencia
- Ranking por relevancia

---

## Casos de Uso e Informes

### Caso 1: Proveedor de Embalajes para Minería

#### Perfil
- **Empresa**: Envases del Norte S.A.
- **RUT**: 76.543.210-K
- **Productos**: Cajas de cartón, film stretch, pallets
- **Clientes**: BHP, Codelco, Anglo American
- **Volumen**: 245 kg/año de embalajes

#### Problemática
En 2024, BHP notificó a sus proveedores que a partir de 2026 exigirá certificación REP como parte de los requisitos de The Copper Mark. Sin certificación, el proveedor perdería su cliente más grande (60% de su facturación).

#### Solución con SICREP

**Paso 1: Solicitud de Certificación**
- Accede a `sicrep.cl/solicitar-certificacion`
- Completa formulario con datos legales
- Carga documentos:
  - e-RUT
  - Certificado RETC 2024
  - Certificado SMA
  - Plan de Gestión REP (borrador)
- Envía solicitud

**Paso 2: Aprobación y Onboarding**
- Admin revisa solicitud en 2 días
- Aprueba solicitud
- Sistema automáticamente:
  - Crea cuenta de usuario
  - Envía credenciales por email
  - Sincroniza con HubSpot
- Proveedor accede con credenciales temporales
- Cambia contraseña en primer login

**Paso 3: Evaluación Documental**
- Evaluador SICREP revisa documentación
- Solicita algunos documentos faltantes:
  - POE de información a clientes (faltaba)
  - Contrato con gestor de residuos
- Proveedor los envía en 3 días
- Evaluador asigna puntaje: **35/40 pts** (Bueno)

**Paso 4: Inspección en Terreno**
- Inspector visita bodega del proveedor
- Evalúa:
  - ✅ Almacenamiento: 8/8 pts (excelente)
  - ✅ Registros: 7/8 pts (falta digitalizar)
  - ✅ Capacitación: 6/6 pts
  - ✅ Trazabilidad: 5/6 pts
  - ✅ Segregación: 6/6 pts
  - ✅ Limpieza: 6/6 pts
- Total operativo: **38/40 pts** (Excelente)

**Paso 5: Análisis de Cumplimiento**
- Analista consolida puntajes:
  - Documentales: 35/40 pts
  - Operativos: 38/40 pts
  - Valor Agregado: 15/20 pts (tienen ISO 14001)
  - **Total: 88/100 pts** 🟢 **VERDE**

**Paso 6: Aprobación**
- Dictamen técnico: APROBAR
- Comité aprueba por unanimidad
- Sistema emite certificado automáticamente

**Paso 7: Implementación**
- Proveedor descarga:
  - Certificado Oficial REP (PDF)
  - Etiquetas QR (PDF)
  - Manual de uso
- Imprime etiquetas
- Comienza a etiquetar todos sus despachos

**Paso 8: Operación Diaria**
- Proveedor despacha 15-20 pedidos/mes
- Cada despacho lleva etiqueta QR
- Clientes escanean QR al recibir
- Proveedor ve en su dashboard:
  - "Despacho OC-BHP-245801 recibido por BHP"
  - "Despacho OC-CDL-11234 recibido por Codelco"
- BHP valida que proveedor está certificado

**Resultados:**
- ✅ Certificado SICREP vigente por 12 meses
- ✅ BHP confirma continuidad del contrato
- ✅ Proveedor mantiene 60% de facturación
- ✅ Cumple con Copper Mark 2026
- ✅ Evita multas de hasta 3,000 UTA
- ✅ Mejora imagen corporativa
- ✅ Accede a nuevos clientes que exigen certificación

**ROI:**
- Inversión: 15 UF (certificación) + 5 UF/mes (plataforma) = 20 UF primer mes, 5 UF/mes después
- Beneficio: Mantiene contrato de ~$200M/año con BHP
- ROI: >1000% (evita pérdida de $120M/año que representa BHP)

#### Documentos Generados

1. **Certificado REP Oficial**
   - [Ver Ejemplo PDF](/prueba/01-certificado-rep-oficial.pdf)
   - Timbre MMA, QR, hash blockchain
   - Score: 88/100 pts (Verde)
   - Vigencia: 12 meses

2. **Certificado de Embalaje**
   - [Ver Ejemplo PDF](/prueba/05-certificado-embalaje.pdf)
   - Composición: 90.7% cartón, 7.1% plástico, 2.2% madera
   - Reciclabilidad: 85%
   - Peso promedio por unidad

3. **Etiquetas QR (Sello SICREP)**
   - [Ver Ejemplo PDF](/prueba/06a-sello-sicrep-pequeno.pdf)
   - 3 tamaños: pequeño (5x5cm), mediano (10x10cm), grande (20x20cm)
   - Código QR + logo SICREP + código de certificación

4. **Reporte de Evaluación**
   - [Ver Ejemplo PDF](/prueba/07-reporte-evaluacion.pdf)
   - Score detallado por categoría
   - Observaciones y recomendaciones
   - Evidencias fotográficas

---

### Caso 2: Minera con Copper Mark 2026

#### Perfil
- **Empresa**: BHP Escondida
- **Sector**: Minería de cobre
- **Objetivo**: Cumplir con The Copper Mark 2026
- **Requisito**: Todos los proveedores de embalajes deben estar certificados REP
- **Despachos**: ~1,200 despachos/año de 50+ proveedores

#### Problemática
The Copper Mark 2026 exige que todas las operaciones mineras certifiquen su cadena de suministro completa, incluyendo proveedores de embalajes. BHP necesita:
1. Verificar que todos sus proveedores estén certificados REP
2. Rastrear cada despacho recibido
3. Calcular métricas ESG de embalajes
4. Generar reportes para auditoría Copper Mark

#### Solución con SICREP

**Paso 1: Registro en SICREP**
- BHP se registra como "Cliente Minería"
- Accede a su dashboard industrial
- Configura su perfil:
  - RUT: 99.588.000-7
  - Tipo: Minería de cobre
  - Ubicación: Antofagasta
  - Certificación Copper Mark: En proceso

**Paso 2: Notificación a Proveedores**
- BHP notifica a sus 50+ proveedores:
  - "A partir de 2026, exigimos certificación SICREP"
  - "Plazo: 31/12/2025"
  - "Enlace: sicrep.cl/solicitar-certificacion"
- 42 proveedores inician proceso de certificación
- 8 proveedores ya certificados

**Paso 3: Directorio de Proveedores**
- BHP accede a `/providers-directory`
- Busca sus proveedores actuales
- Verifica estado de certificación:
  - ✅ 8 proveedores certificados (Verde)
  - 🟡 15 en proceso de certificación
  - ⚠️ 12 sin iniciar proceso
  - 🔴 15 no aplica (<300kg/año pero igual certifican)

**Paso 4: Recepción de Despachos**
- Personal de bodega de BHP recibe despachos
- Escanea QR en cada despacho con tablet
- Sistema valida certificación instantáneamente
- Si QR válido: acepta despacho
- Si QR inválido o sin QR: rechaza despacho

**Paso 5: Dashboard Industrial**
BHP ve en tiempo real:
- **Total despachos certificados**: 987/1,200 (82%)
- **Proveedores certificados**: 35/50 (70%)
- **Meta Copper Mark**: Requiere 100% para 2026
- **Alerta**: 15 proveedores aún sin certificar

**Paso 6: Métricas ESG**
Sistema calcula automáticamente:
- **Huella de Carbono**:
  - Total embalajes: 12,450 kg
  - Emisiones: 8,715 kg CO2e
  - Por despacho promedio: 10.4 kg embalajes, 7.3 kg CO2e
- **Agua Virtual**:
  - Consumo: 245,000 litros
  - Ahorro por reciclaje: 98,000 litros (40%)
- **Reciclabilidad**:
  - Promedio: 78%
  - Meta Copper Mark: >80%
- **Materiales**:
  - Cartón: 85%
  - Plástico: 10%
  - Madera: 4%
  - Otros: 1%

**Paso 7: Copper Mark - 32 Indicadores**
Sistema evalúa automáticamente los 32 indicadores:
1. ✅ Gestión ambiental: Cumple
2. ✅ Emisiones GEI: Cumple (huella calculada)
3. ✅ Gestión de agua: Cumple
4. ✅ Gestión de residuos: Cumple (82% certificados)
5. ⚠️ Biodiversidad: En progreso
... (hasta 32)

**Score Copper Mark**: 28/32 indicadores (**87.5%**)
**Estado**: 🟡 En camino a certificación (requiere 90%)

**Paso 8: Acción Correctiva**
BHP identifica proveedores sin certificar:
- Envía advertencia formal
- Ofrece financiamiento para certificación
- Establece plazo: 30/06/2025
- Si no certifican: cambia de proveedor

**Paso 9: Reportes para Auditoría**
BHP genera reportes trimestrales:
1. **Reporte ESG**
   - [Ver Ejemplo PDF](/prueba/03-informe-esg-huella-carbono.pdf)
   - Huella de carbono de embalajes
   - Evolución trimestral
   - Benchmarking vs otras mineras
   - Gráficos y KPIs

2. **Reporte Copper Mark**
   - 32 indicadores evaluados
   - Evidencias por indicador
   - Score: 87.5%
   - Plan de acción para llegar a 90%

3. **Reporte RETC**
   - Exportación CSV automática
   - Datos de todos los embalajes recibidos
   - Desglose por proveedor
   - Listo para declaración anual

**Paso 10: Auditoría Copper Mark**
- Auditor externo revisa documentación
- SICREP provee:
  - Trazabilidad completa (blockchain)
  - Registros de todos los QR escaneados
  - Certificados de proveedores
  - Métricas ESG auditables
- Auditor verifica todo en tiempo real
- ✅ BHP aprueba auditoría Copper Mark

**Resultados:**
- ✅ Cumple con Copper Mark 2026
- ✅ 100% proveedores certificados para deadline
- ✅ Reduce huella de carbono de embalajes en 15%
- ✅ Mejora score ESG corporativo
- ✅ Reportes RETC automáticos (ahorra 40 hrs/año)
- ✅ Trazabilidad completa auditada
- ✅ Mantiene licencia social para operar

**ROI:**
- Inversión: 5 UF/mes (acceso plataforma)
- Beneficio:
  - Evita pérdida de certificación Copper Mark (~$50M impacto)
  - Ahorra 40 hrs/año en reportes RETC (~$1M)
  - Mejora eficiencia operacional
- ROI: >5000%

#### Documentos Generados

1. **Informe ESG y Huella de Carbono**
   - [Ver Ejemplo PDF](/prueba/03-informe-esg-huella-carbono.pdf)
   - Huella de carbono: Scope 1, 2, 3
   - Agua virtual
   - Alineación con ODS
   - Gráficos de evolución

2. **Reporte de Evaluación (Score 88pts)**
   - [Ver Ejemplo PDF](/prueba/07-reporte-evaluacion.pdf)
   - Consolidado de proveedores
   - Distribución de scores
   - Proveedores por categoría

3. **Certificado ISO Auditoría**
   - [Ver Ejemplo PDF](/prueba/04-certificado-iso-auditoria.pdf)
   - Conformidad ISO 14001
   - Auditorías realizadas
   - No conformidades (ninguna)

4. **Certificado Green Bond**
   - [Ver Ejemplo PDF](/prueba/02-certificado-bono-verde.pdf)
   - Validación ICMA
   - Proyectos verdes
   - Impacto ambiental

---

## Arquitectura Técnica

### Stack Tecnológico

#### Frontend
- **Framework**: React 18 con TypeScript
- **Build Tool**: Vite
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query)
- **UI Components**: shadcn/ui (Radix UI + Tailwind CSS)
- **Styling**: Tailwind CSS con HSL color variables
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts

#### Backend
- **Runtime**: Node.js 20
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Drizzle ORM
- **Database**: PostgreSQL (Neon serverless)
- **Authentication**: bcrypt + express-session
- **Session Store**: connect-pg-simple (PostgreSQL)

#### Infraestructura
- **Hosting**: Replit (development), Docker (production)
- **Database**: Neon PostgreSQL (serverless)
- **Storage**: Base64 en PostgreSQL (documentos)
- **Email**: Resend API
- **CRM**: HubSpot API
- **Project Management**: Notion API
- **Search**: Elasticsearch
- **Blockchain**: Polygon Mumbai testnet (ethers.js)

### Seguridad

#### Autenticación y Autorización
- **Sesiones persistentes**: PostgreSQL session store (24 hrs)
- **Contraseñas**: bcrypt con 10 rounds
- **RBAC**: Role-Based Access Control con 15 roles
- **Filtrado de datos**: Por companyId/providerId
- **Rate limiting**: express-rate-limit (100 req/15min)

#### Seguridad de Datos
- **SQL Injection**: Drizzle ORM con prepared statements
- **XSS**: React escapa automáticamente
- **CSRF**: express-session con httpOnly cookies
- **Secrets**: Variables de entorno (.env)

### Escalabilidad

#### Base de Datos
- **PostgreSQL serverless**: Auto-scaling de Neon
- **Conexiones**: Pooling automático
- **Índices**: En campos de búsqueda frecuente
- **Partitioning**: Por fecha (eventos, logs)

#### Cache
- **React Query**: Cache en cliente (5 min)
- **API**: Cache de respuestas (1 min)
- **Elasticsearch**: Cache de búsquedas

#### Performance
- **Frontend**: Code splitting con Vite
- **Images**: Lazy loading
- **API**: Paginación de resultados
- **Database**: Eager loading con joins

---

## Precios y Planes

### Certificación Inicial
**15 UF** (pago único)
- ✅ Proceso completo de certificación (10 fases)
- ✅ Evaluación documental (40 pts)
- ✅ Inspección en terreno (40 pts)
- ✅ Certificado Oficial REP (PDF)
- ✅ Etiquetas QR en 3 tamaños (PDF)
- ✅ Registro en blockchain
- ✅ Publicación en directorio público
- ✅ Vigencia: 12 meses

### Acceso a Plataforma
**5 UF/mes**
- ✅ Dashboard personalizado según rol
- ✅ Trazabilidad NFC/QR ilimitada
- ✅ Reportes ESG automáticos
- ✅ Generación de etiquetas QR ilimitada
- ✅ Gestión de despachos ilimitada
- ✅ Validaciones de QR ilimitadas
- ✅ Reportes RETC automáticos
- ✅ Soporte técnico 24/7
- ✅ Integraciones (HubSpot, Notion, Resend)
- ✅ Almacenamiento ilimitado de documentos

### Servicios Adicionales

#### Tags NFC Físicos
**$15,000 CLP por tag**
- Tag NTAG216 (888 bytes)
- Programado con URL de validación
- Adhesivo de alta resistencia
- Lock de escritura (read-only)
- Resistente a agua y polvo

#### Renovación Anual (Simplificada)
**10 UF** (en vez de 15 UF)
- Proceso simplificado (solo actualización de docs)
- Sin inspección en terreno (si score >85 pts)
- Emisión de nuevo certificado
- Vigencia: 12 meses adicionales

#### Auditoría de Seguimiento
**5 UF** (opcional)
- Auditoría a los 6 meses
- Verificación de mantención de estándares
- Informe de auditoría
- Recomendaciones de mejora

#### Capacitación In-Company
**8 UF por sesión**
- Capacitación en empresa del cliente
- Duración: 4 horas
- Temas: Ley REP, uso de plataforma, trazabilidad
- Certificado de asistencia
- Material impreso

### Planes Empresariales

#### Plan Minera (Cliente Industrial)
**10 UF/mes**
- Todo lo del plan base
- ✅ Dashboard industrial
- ✅ Métricas ESG consolidadas
- ✅ Copper Mark (32 indicadores)
- ✅ Directorio de proveedores
- ✅ Reportes personalizados
- ✅ API REST para integraciones
- ✅ Soporte prioritario

#### Plan Corporativo (Multi-Empresa)
**Cotización personalizada**
- Para grupos empresariales
- Múltiples RUT bajo una cuenta
- Dashboard consolidado
- Reportes corporativos
- Dedicated account manager
- SLA personalizado

### Descuentos

#### Descuento por Volumen (Proveedores)
- 5-10 certificaciones: 10% descuento
- 11-20 certificaciones: 15% descuento
- 21+ certificaciones: 20% descuento

#### Descuento Anual (Plataforma)
- Pago anual anticipado: 2 meses gratis
- (5 UF x 10 meses = 50 UF/año en vez de 60 UF)

#### Programa de Referidos
- Por cada proveedor referido: 1 mes gratis de plataforma
- Proveedor referido: 10% descuento en certificación inicial

---

## Contacto y Soporte

### Información de Contacto
- **Website**: https://sicrep.cl
- **Email**: contacto@sicrep.cl
- **Teléfono**: +56 2 1234 5678
- **Horario**: Lunes a Viernes, 9:00 - 18:00 hrs (Chile continental)

### Soporte Técnico
- **Email**: soporte@sicrep.cl
- **Teléfono**: +56 2 1234 5679
- **Horario**: 24/7 para emergencias
- **SLA**: Respuesta en < 4 hrs hábiles

### Oficinas
- **Santiago**: Av. Apoquindo 4775, piso 12, Las Condes
- **Antofagasta**: Av. Grecia 1055, oficina 301

### Redes Sociales
- **LinkedIn**: /company/sicrep
- **Twitter**: @SICREP_Chile
- **YouTube**: SICREP Chile (tutoriales)

---

## Conclusión

SICREP es la plataforma más completa de certificación REP en Chile, especializada en la industria minera y energética. Con tecnología de vanguardia (NFC, blockchain, ESG), proceso certificación robusto de 10 fases, y 15 roles especializados, SICREP garantiza cumplimiento legal bajo Ley 20.920 y prepara a las empresas para The Copper Mark 2026.

**Beneficios Principales:**
- ✅ Cumplimiento legal garantizado (Ley 20.920)
- ✅ Evita multas de hasta 3,000 UTA (~$2.500M CLP)
- ✅ Trazabilidad inmutable con blockchain
- ✅ Reportes RETC automáticos (ahorra 40 hrs/año)
- ✅ Copper Mark 2026 ready
- ✅ Mejora score ESG corporativo
- ✅ Acceso a clientes que exigen certificación

**Empiece Hoy:**
1. Solicite su certificación en: sicrep.cl/solicitar-certificacion
2. Realice auto-evaluación gratuita: sicrep.cl/auto-evaluacion
3. Contacte a ventas: ventas@sicrep.cl

---

**© 2025 SICREP - Sistema Integral de Certificación REP**
**Ley 20.920 - República de Chile**
**Una empresa de ReGira Innovación**

---

*Documento generado automáticamente por SICREP v3.2.0*
*Fecha: Diciembre 2025*
