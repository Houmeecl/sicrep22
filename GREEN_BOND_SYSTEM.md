# Sistema de Bonos Verdes basado en Trazabilidad

## Descripción General

El sistema de bonos verdes genera certificados Green Bond automáticamente a partir de datos reales de trazabilidad de despachos certificados. A diferencia de las certificaciones REP tradicionales (que se basan en cumplimiento de requisitos), los bonos verdes se derivan de métricas ambientales verificables.

## Diferencias Clave

### Certificación REP (Compliance-based)
- **Origen**: Cumplimiento de requisitos documentales, operativos y de valor agregado
- **Generación**: Manual, basada en evaluación y auditoría
- **Criterios**: Puntajes de evaluación (mínimo 60/100)
- **Endpoint**: `/api/certifications/:id/pdf`

### Bonos Verdes (Traceability-based)
- **Origen**: Datos reales de trazabilidad de despachos certificados
- **Generación**: Automática, basada en métricas ambientales calculadas
- **Criterios**: Métricas de sostenibilidad (reciclabilidad, carbono, economía circular)
- **Endpoints**: Ver sección de API

## Métricas Calculadas

El sistema calcula automáticamente:

1. **Créditos de Carbono** (tCO2e)
   - Basado en carbono evitado por reciclaje
   - 1.8 kg CO2 evitado por kg reciclado

2. **Tasa de Reciclaje** (%)
   - Porcentaje de peso reciclable vs total
   - Mínimo requerido: 60%

3. **Score de Economía Circular** (0-100)
   - 40% peso: Tasa de reciclaje
   - 20% peso: Uso de energía solar
   - 30% peso: Reducción de residuos
   - 10% peso: Créditos de carbono

4. **Energía Solar Utilizada** (kWh)
   - Estimación: 0.5 kWh por kg procesado con solar

5. **Agua Ahorrada** (litros)
   - Estimación: 12 litros por kg reciclado

6. **Emisiones Evitadas** (kg CO2)
   - Calculado a partir de materiales reciclados

## Criterios de Calificación

Un proveedor/despacho califica para bono verde si cumple:

1. ✅ Tasa de reciclaje ≥ 60%
2. ✅ Créditos de carbono ≥ 0.5 tCO2e
3. ✅ Score de economía circular ≥ 70

Si no califica, el sistema proporciona:
- Lista de razones específicas
- Score ajustado
- Recomendaciones de mejora

## API Endpoints

### 1. Generar Bono Verde de un Despacho

```http
POST /api/shipments/:id/green-bond
Authorization: Bearer token

Body (opcional):
{
  "projectName": "Nombre personalizado del proyecto"
}
```

**Respuesta**: PDF del certificado de bono verde

**Headers de respuesta**:
- `X-Carbon-Credits`: Créditos de carbono generados (tCO2e)
- `X-Circular-Score`: Score de economía circular (0-100)
- `X-Generated-Pdf-Path`: Ruta del PDF guardado

**Requisitos**:
- El despacho debe estar certificado (`certifiedAt` no null)
- Debe cumplir con los criterios de calificación

### 2. Generar Bono Verde Agregado de un Proveedor

```http
POST /api/providers/:id/green-bond/aggregate
Authorization: Bearer token

Body:
{
  "startDate": "2024-01-01",  // opcional
  "endDate": "2024-12-31"     // opcional
}
```

**Respuesta**: PDF del certificado de bono verde agregado

**Headers de respuesta**:
- `X-Total-Shipments`: Número de despachos incluidos
- `X-Total-Carbon-Credits`: Total de créditos de carbono (tCO2e)
- `X-Generated-Pdf-Path`: Ruta del PDF guardado

**Descripción**:
Agrega todos los despachos certificados del proveedor en el período especificado y genera un bono verde consolidado.

### 3. Verificar Calificación para Bono Verde

```http
GET /api/providers/:id/green-bond/qualify
Authorization: Bearer token
```

**Respuesta JSON**:
```json
{
  "qualifies": true,
  "reasons": [
    "Cumple todos los requisitos para Bono Verde"
  ],
  "score": 78,
  "recommendations": [
    "Aumentar tasa de reciclaje del 65% al 80%+ para mejor valorización"
  ],
  "metrics": {
    "totalCarbonCredits": 2.5,
    "recyclingRate": 65.0,
    "wasteReduction": 1500,
    "circularEconomyScore": 78,
    "solarEnergyUsed": 0,
    "waterSaved": 18000,
    "emissionsAvoided": 2700
  },
  "shipmentCount": 12
}
```

**Descripción**:
Verifica si un proveedor califica para bonos verdes basándose en sus despachos certificados de los últimos 30 días.

## Flujo de Trabajo Típico

### Caso 1: Bono Verde Individual

1. **Crear despacho**
   ```http
   POST /api/shipments
   ```

2. **Certificar despacho**
   ```http
   POST /api/shipments/:id/certify
   ```

3. **Verificar calificación** (opcional)
   ```http
   GET /api/providers/:providerId/green-bond/qualify
   ```

4. **Generar bono verde**
   ```http
   POST /api/shipments/:id/green-bond
   ```

### Caso 2: Bono Verde Agregado Anual

1. El proveedor acumula despachos certificados durante el año

2. **Al final del período**:
   ```http
   POST /api/providers/:id/green-bond/aggregate
   {
     "startDate": "2024-01-01",
     "endDate": "2024-12-31"
   }
   ```

3. Se genera un certificado consolidado con métricas agregadas

## Datos de Trazabilidad Utilizados

El sistema extrae automáticamente:

- **Despacho**: Peso total, peso reciclable, reciclabilidad
- **Componentes**: Materiales, pesos, reciclabilidad individual
- **Proveedor**: Nombre, RUT, dirección
- **Blockchain**: Hash de verificación del despacho
- **Certificación**: Fecha de certificación, usuario certificador

## Alineación con ODS

Los bonos verdes se alinean automáticamente con:

- **ODS 12**: Producción y Consumo Responsables
  - Tasa de reciclaje certificada
  - Residuos valorizados

- **ODS 13**: Acción por el Clima
  - Créditos de carbono verificables
  - Emisiones evitadas

- **ODS 7**: Energía Asequible y No Contaminante (si aplica)
  - Uso de energía solar en operaciones

## Impacto ESG Incluido

Cada certificado incluye métricas ESG verificables:

1. **Huella de Carbono**
   - Valor: kg CO2 evitados
   - Verificación: Trazabilidad blockchain

2. **Tasa de Reciclaje**
   - Valor: Porcentaje
   - Detalle: kg de materiales recuperados

3. **Economía Circular**
   - Score: 0-100
   - Base: Métricas de sostenibilidad

4. **Energía Solar** (si aplica)
   - Valor: kWh utilizados
   - Descripción: Energía renovable en proceso

## Recomendaciones del Sistema

Si un proveedor no califica o tiene bajo score, el sistema proporciona recomendaciones específicas:

- ♻️ Aumentar tasa de reciclaje objetivo
- ☀️ Implementar energía solar (+20 puntos)
- 📈 Incrementar volumen para más créditos
- 🔄 Optimizar procesos de economía circular
- 💧 Mejorar recuperación para ahorro de agua

## Tokenización y Blockchain

Cada bono verde incluye:

- **Token ID**: `BOND-{RUT}-{timestamp}`
- **Blockchain Hash**: Verificación en sistema blockchain
- **Firma Digital**: Firma electrónica del emisor
- **Trazabilidad**: Vinculación a despachos originales

## Almacenamiento de PDFs

Los certificados se guardan en:
```
/generated-pdfs/green-bonds/
  Bono-Verde-{shipmentCode}.pdf          # Individual
  Bono-Verde-Agregado-{providerRut}.pdf  # Agregado
```

## Logs de Actividad

El sistema registra automáticamente:

- ✅ Generación de bonos verdes
- 📊 Métricas calculadas (tCO2e, score)
- ❌ Intentos fallidos (razones)
- 💡 Recomendaciones proporcionadas

## Próximas Mejoras

### ✅ COMPLETADO: Campo `solarPowered` en proveedores
El campo `solarPowered` ha sido agregado al schema de proveedores:

```typescript
solarPowered: boolean("solar_powered").notNull().default(false)
```

**Implementación:**
- ✅ Campo agregado al schema en `shared/schema.ts`
- ✅ Actualizado en cálculos de bonos verdes (3 ubicaciones en `server/routes.ts`)
- ✅ Datos de seed actualizados con ejemplos de proveedores con/sin energía solar
- ✅ Indicador visual en UI (badge con ícono solar en páginas de proveedores)

### TODO: Integrar datos GPS reales
Para cálculos precisos de distancia y emisiones de transporte.

### TODO: Configurar factores de emisión por material
Personalizar el factor de 2.5 kg CO2/kg según tipo de material.

## Ejemplo de Uso en Frontend

```typescript
// Verificar si califica
const qualification = await fetch(`/api/providers/${providerId}/green-bond/qualify`);
const data = await qualification.json();

if (data.qualifies) {
  // Generar bono verde
  const response = await fetch(`/api/shipments/${shipmentId}/green-bond`, {
    method: 'POST',
    body: JSON.stringify({
      projectName: 'Proyecto REP 2024'
    })
  });

  // Descargar PDF
  const blob = await response.blob();
  const carbonCredits = response.headers.get('X-Carbon-Credits');
  console.log(`Bono generado con ${carbonCredits} tCO2e`);
} else {
  // Mostrar recomendaciones
  console.log('Recomendaciones:', data.recommendations);
}
```

## Soporte

Para más información sobre:
- **Certificaciones REP**: Ver `/api/certifications/:id/pdf`
- **Trazabilidad**: Ver `/api/shipments/:id/trace`
- **Blockchain**: Ver documentación de `blockchainService`
