# Guía para Crear Fondos en Canva

## 🎨 Imagen de Fondo Temática

### Elementos a incluir en tu diseño de Canva:

1. **Minería** 🏔️
   - Minas a cielo abierto
   - Minerales (cobre, oro)
   - Equipamiento minero
   - Montañas y terrenos rocosos

2. **Energía Eólica** 💨
   - Turbinas eólicas (aspas de viento)
   - Paisajes con parques eólicos
   - Líneas de transmisión
   - Cielo con nubes dinámicas

3. **Acuicultura/Mejillones** 🦪
   - Mejillones (mussels)
   - Cuerdas de cultivo
   - Agua oceánica
   - Sostenibilidad marina

---

## 📐 Especificaciones Técnicas

### Tamaño recomendado:
- **Ancho:** 1920px
- **Alto:** 1080px o más
- **Formato:** PNG con transparencia o JPG

### Estilo visual:
- **Tonalidad:** Azules, verdes, grises metálicos
- **Opacidad:** 20-40% (será aplicada por CSS)
- **Estilo:** Profesional, industrial, sostenible

---

## 🎯 Pasos para Crear en Canva

### 1. Accede a Canva
Ve a [www.canva.com](https://www.canva.com) y crea una cuenta gratuita

### 2. Crear nuevo diseño
- Click en "Crear un diseño"
- Selecciona "Dimensiones personalizadas"
- Ingresa: 1920 x 1080 px

### 3. Buscar elementos
En la barra de búsqueda de Canva, busca:
- "mining industry"
- "wind turbines"
- "mussels aquaculture"
- "renewable energy"
- "sustainable mining"

### 4. Componer la imagen
- Coloca turbinas eólicas en la parte superior/lateral
- Añade elementos mineros en el centro/fondo
- Incluye mejillones o elementos marinos en la parte inferior
- Usa filtros y ajustes de opacidad para un look cohesivo

### 5. Ajustar colores
Paleta sugerida:
- **Azul océano:** #0891b2 (cyan-600)
- **Verde sostenible:** #10b981 (emerald-500)
- **Gris metálico:** #64748b (slate-500)
- **Ámbar industrial:** #f59e0b (amber-500)

---

## 💾 Exportar y Usar

### Paso 1: Descargar desde Canva
1. Click en "Compartir"
2. Selecciona "Descargar"
3. Formato: **PNG** (recomendado) o **JPG**
4. Calidad: **Alta**

### Paso 2: Guardar en el proyecto
Guarda tu imagen con el nombre:
```
industry-background.png
```

### Paso 3: Ubicar en la carpeta correcta
Coloca el archivo en:
```
/home/runner/workspace/public/images/
```

### Paso 4: Actualizar el código
Abre el archivo: `client/src/components/IndustryBackground.tsx`

Y cambia esta línea (línea ~14):
```typescript
backgroundImage: "url('/images/mining-energy.png')",
```

Por:
```typescript
backgroundImage: "url('/images/industry-background.png')",
```

---

## ✨ Ejemplos de Composiciones

### Opción 1: Horizontal dividido
```
[Turbinas eólicas - cielo] (40% superior)
[Minería - terreno]        (40% central)
[Mejillones - océano]      (20% inferior)
```

### Opción 2: Colage integrado
```
Fondo: Montaña minera difuminada
Lateral izquierdo: Turbinas eólicas
Lateral derecho: Cultivo de mejillones
```

### Opción 3: Overlay translúcido
```
Base: Paisaje minero
Capa 1: Siluetas de turbinas (30% opacidad)
Capa 2: Texturas de mejillones (20% opacidad)
```

---

## 🎨 Recursos Gratuitos en Canva

Busca estos términos para encontrar elementos gratis:
- ✅ "wind turbine illustration"
- ✅ "mining icon"
- ✅ "sustainable energy"
- ✅ "ocean pattern"
- ✅ "industrial background"

---

## 🚀 Resultado Final

Una vez implementado, verás:
- ✨ Fondo temático profesional
- 🎭 Patrones SVG decorativos superpuestos
- ⭐ Partículas flotantes animadas
- 🌈 Gradients cohesivos con la marca

---

## 💡 Consejos Adicionales

1. **Mantén el contraste:** El fondo debe ser sutil para no competir con el contenido
2. **Usa filtros:** Aplica desenfoque o blur para suavizar
3. **Versión dark mode:** Considera crear una versión más oscura
4. **Optimiza el tamaño:** Comprime la imagen para mejor rendimiento (usa TinyPNG)

---

## 🔗 Alternativas si no usas Canva

- **Unsplash:** [unsplash.com](https://unsplash.com) - Fotos gratis
- **Pexels:** [pexels.com](https://pexels.com) - Videos y fotos
- **Freepik:** [freepik.com](https://freepik.com) - Vectores e ilustraciones

Términos de búsqueda:
- "renewable energy mining"
- "wind farm sustainability"
- "mussel aquaculture"
- "industrial sustainability"

---

¿Necesitas ayuda? El código actual ya tiene un fondo funcional con patrones SVG mientras creas tu imagen personalizada!
