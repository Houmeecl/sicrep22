# Manual del Evaluador y Auditor
## Sistema SICREP - Acreditación REP (Ley 20.920)

---

## 1. Introducción

Este manual describe los procedimientos para **Evaluadores** y **Auditores** del sistema SICREP en el proceso de **Acreditación REP Inicial**, que es distinto al proceso de **Trazabilidad**.

### Diferencia entre Acreditación y Trazabilidad

| Proceso | Objetivo | Responsable | Resultado |
|---------|----------|-------------|-----------|
| **Acreditación Inicial** | Verificar cumplimiento Ley 20.920 | Evaluador/Auditor | Certificado REP |
| **Trazabilidad** | Seguimiento de empaques en cadena de suministro | Sistema NFC/QR | Eventos registrados |

---

## 2. Acceso al Sistema

### Credenciales Evaluador
- **Usuario:** `evaluador1`
- **Contraseña:** `evaluador123`
- **Rol:** Evaluador

### Credenciales Auditor
- **Usuario:** `auditor1`
- **Contraseña:** `auditor123`
- **Rol:** Auditor

---

## 3. Proceso de Acreditación Inicial (10 Fases)

### Fase 0: Solicitud Inicial
**Responsable:** Proveedor (automático)

El proveedor completa el formulario online con:
- Datos de la empresa (RUT, razón social)
- Certificado de vigencia
- Declaración de volumen (<300 kg/año)

**Acción del Evaluador:** Ninguna (fase automática)

---

### Fase 1: Pago Pendiente
**Responsable:** Proveedor

El sistema genera orden de pago:
- Monto: $250.000 CLP (Chile) o 500 PEN (Perú)
- Métodos: Transferencia, WebPay

**Acción del Evaluador:** 
1. Verificar comprobante de pago
2. Validar factura emitida
3. Marcar checklist: `pago_realizado`, `factura_emitida`

---

### Fase 2: Revisión Documental
**Responsable:** Evaluador

**Documentos a revisar:**
| Documento | Obligatorio | Verificar |
|-----------|-------------|-----------|
| Manual de Gestión Ambiental | Sí | Contenido completo |
| Política de Sustentabilidad | Sí | Firmada por gerencia |
| Licencias Ambientales | Sí | Vigentes |
| Fichas Técnicas Materiales | Sí | Especificaciones claras |
| Certificados Proveedores | No | Si aplica |
| Plan Gestión Residuos | Sí | Según normativa |

**Procedimiento:**
1. Acceder a `/evaluaciones`
2. Seleccionar certificación en fase "Revisión Documental"
3. Revisar cada documento subido
4. Completar checklist:
   - `manual_gestion` - Manual completo
   - `politica_sust` - Política firmada
   - `licencias` - Vigentes
   - `fichas_tecnicas` - Especificaciones
   - `plan_residuos` - Conforme a norma

5. Si hay observaciones: Agregar notas y solicitar corrección
6. Si todo conforme: Avanzar a siguiente fase

---

### Fase 3: Evaluación Preliminar
**Responsable:** Evaluador

**Objetivo:** Evaluar cumplimiento técnico inicial

**Documentos requeridos:**
- Informe de Autoevaluación
- Matriz de Cumplimiento Legal
- Evidencias Fotográficas

**Procedimiento:**
1. Revisar autoevaluación del proveedor
2. Verificar matriz de cumplimiento legal
3. Analizar evidencias fotográficas
4. Identificar gaps de cumplimiento
5. Documentar observaciones preliminares

**Checklist:**
- `autoevaluacion` - Completada correctamente
- `matriz_legal` - Sin incumplimientos graves
- `evidencias` - Suficientes y claras
- `respuestas` - Observaciones respondidas

---

### Fase 4: Visita en Terreno
**Responsable:** Evaluador de Campo

**Preparación:**
1. Coordinar fecha con proveedor (Google Calendar integrado)
2. Verificar protocolo de seguridad
3. Confirmar contacto en terreno

**Durante la visita:**
1. Verificar instalaciones físicas
2. Revisar procesos operativos
3. Entrevistar personal clave
4. Documentar hallazgos con fotos
5. Completar formulario de inspección

**Checklist:**
- `fecha_coordinada` - Confirmada
- `protocolo_seg` - Aprobado
- `contacto_asignado` - Disponible
- `instalaciones` - Conformes
- `visita_realizada` - Completada

---

### Fase 5: Análisis de Cumplimiento
**Responsable:** Evaluador Técnico

**Objetivo:** Analizar hallazgos y determinar no conformidades

**Clasificación de hallazgos:**

| Tipo | Descripción | Acción |
|------|-------------|--------|
| **No Conformidad Mayor** | Incumplimiento crítico de requisitos | Requiere corrección inmediata |
| **No Conformidad Menor** | Desviación parcial | Plan de acción en 30 días |
| **Observación** | Oportunidad de mejora | Recomendación |
| **Fortaleza** | Buena práctica identificada | Documentar |

**Procedimiento:**
1. Compilar hallazgos de fases anteriores
2. Clasificar cada hallazgo
3. Solicitar Plan de Acción Correctiva
4. Revisar evidencias de corrección
5. Verificar implementación

**Checklist:**
- `informe_hallazgos` - Completo
- `no_conformidades` - Clasificadas
- `plan_accion` - Recibido
- `evidencias_correccion` - Verificadas
- `verificacion` - Aprobada

---

### Fase 6: Dictamen Técnico
**Responsable:** Auditor

**Objetivo:** Emitir dictamen técnico final

**Cálculo de Scores:**

```
SCORE ESG = Σ(Métrica × Peso)

Componentes:
- Reducción CO2: 30%
- Reciclabilidad: 25%
- Eficiencia Agua: 20%
- Eficiencia Energía: 15%
- Trazabilidad: 10%
```

**Procedimiento:**
1. Revisar informe de cumplimiento
2. Calcular scores ESG automáticamente
3. Evaluar score Copper Mark
4. Emitir recomendación:
   - **Aprobar** - Score ≥70 y sin NC Mayores
   - **Aprobar con condiciones** - Score ≥60 con NC Menores
   - **Rechazar** - Score <60 o NC Mayores pendientes

**Checklist:**
- `informe_tecnico` - Elaborado
- `scores_calculados` - Verificados
- `recomendacion` - Emitida

---

### Fase 7: Aprobación Comité
**Responsable:** Comité de Certificación

**Procedimiento:**
1. Presentar caso ante comité
2. Revisar dictamen técnico
3. Deliberar y votar
4. Emitir resolución

**Quorum:** Mínimo 3 miembros
**Aprobación:** Mayoría simple

**Checklist:**
- `presentacion` - Realizada
- `votacion` - Efectuada
- `acta` - Firmada
- `resolucion` - Emitida

---

### Fase 8: Emisión de Certificado
**Responsable:** Administrador

**Acciones automáticas:**
1. Generar código SICREP-CERT-YYYY-XXXXX
2. Crear certificado PDF oficial
3. Asignar código NFC (SICREP-NFC-XXXX)
4. Generar sello SICREP
5. Registrar en blockchain (si disponible)

**Checklist:**
- `certificado_generado` - PDF creado
- `nfc_asignado` - Tag generado
- `sello_creado` - Sello aplicado
- `blockchain` - Hash registrado

---

### Fase 9: Publicación
**Responsable:** Sistema (automático)

**Acciones:**
1. Publicar en directorio de proveedores
2. Notificar al proveedor por email
3. Habilitar descarga de certificado

---

### Fase 10: Seguimiento
**Responsable:** Auditor

**Actividades de seguimiento:**
- Auditorías semestrales
- Reportes trimestrales
- Verificación de cumplimiento continuo
- Renovación anual

---

## 4. Criterios de Evaluación Técnica

### Score Mínimo por Categoría

| Categoría | Mínimo Aprobación | Óptimo |
|-----------|-------------------|--------|
| Reciclabilidad | 60% | 85%+ |
| Reducción CO2 | 40% | 60%+ |
| Documentación | 80% | 100% |
| Trazabilidad | 50% | 80%+ |
| **Score Copper Mark** | **60** | **75+** |

### Factores de Emisión (kg CO2e/kg)

| Material | Virgen | Reciclado |
|----------|--------|-----------|
| Metales | 8.9 | 0.89 |
| Plásticos | 6.0 | 2.1 |
| Papel/Cartón | 1.32 | 0.77 |
| Vidrio | 0.85 | 0.59 |

---

## 5. Formularios y Reportes

### Reportes Disponibles

| Reporte | Generación | Formato |
|---------|------------|---------|
| Informe de Evaluación | Por certificación | PDF |
| Dictamen Técnico | Fase 6 | PDF |
| Certificado REP | Fase 8 | PDF oficial |
| Reporte ESG | Por proveedor | PDF |
| Sello SICREP | Fase 8 | PNG/PDF |

### Generación de Reportes

1. Ir a `/certificaciones/{id}`
2. Seleccionar "Generar PDF"
3. Elegir tipo de reporte
4. Descargar o enviar por email

---

## 6. Integración con Calendario

Las evaluaciones se sincronizan automáticamente con Google Calendar:

1. Al coordinar visita → Se crea evento
2. Recordatorios automáticos: 24h y 1h antes
3. Invitación enviada al proveedor

---

## 7. Soporte

**Email:** evaluadores@sicrep.com
**Teléfono:** +56 2 1234 5678
**Horario:** Lunes a Viernes, 9:00 - 18:00

---

**Versión:** 1.0.0
**Fecha:** Diciembre 2025
**SICREP - Sistema Integral de Certificación REP**
