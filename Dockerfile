# SICREP - Sistema de Certificación REP
# Dockerfile para despliegue en ambientes con Docker

FROM node:20-alpine AS base

WORKDIR /app

# Instalar dependencias del sistema necesarias para bcrypt y otras libs nativas
RUN apk add --no-cache python3 make g++ libc6-compat

# Copiar archivos de dependencias
COPY package.json package-lock.json ./

# ============================================
# Etapa de desarrollo
# ============================================
FROM base AS development

RUN npm ci

COPY . .

EXPOSE 5000

CMD ["npm", "run", "dev"]

# ============================================
# Etapa de construcción
# ============================================
FROM base AS builder

RUN npm ci

COPY . .

# Construir la aplicación
RUN npm run build

# ============================================
# Etapa de producción
# ============================================
FROM node:20-alpine AS production

WORKDIR /app

# Instalar solo dependencias de producción
RUN apk add --no-cache libc6-compat

COPY package.json package-lock.json ./
RUN npm ci --only=production

# Copiar archivos construidos
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/shared ./shared
COPY --from=builder /app/server ./server

# Usuario no-root para seguridad
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 sicrep && \
    chown -R sicrep:nodejs /app

USER sicrep

EXPOSE 5000

ENV NODE_ENV=production
ENV PORT=5000

CMD ["node", "dist/index.js"]
