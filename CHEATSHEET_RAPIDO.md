# 🚀 SICREP - Cheat Sheet Rápido

## 📝 Información Esencial

```
Proyecto:    SICREP (Sistema de Certificación REP)
Tech Stack:  React + Node.js + PostgreSQL + Docker
Puerto:      5000
```

---

## ⚡ Comandos Más Usados

### Conectar al Servidor
```bash
ssh root@TU_IP
```

### Ver Estado
```bash
cd /opt/sicrep
docker-compose ps
```

### Ver Logs
```bash
docker-compose logs -f app-prod
```

### Reiniciar App
```bash
docker-compose restart app-prod
```

### Detener Todo
```bash
docker-compose down
```

### Levantar Todo
```bash
docker-compose --profile production up -d
```

### Actualizar App
```bash
cd /opt/sicrep
git pull
docker-compose --profile production up -d --build
```

### Backup Manual
```bash
/root/backup-sicrep.sh
```

### Ver Backups
```bash
ls -lh /backups/sicrep/
```

---

## 💰 Planes Recomendados

| Plan | RAM | CPU | Disco | Precio | Para |
|------|-----|-----|-------|--------|------|
| **Testing** | 1GB | 1 | 25GB | $6 | MVP/Pruebas |
| **Inicio** ⭐ | 2GB | 1 | 50GB | $12 | Primeros clientes |
| **Producción** 🚀 | 4GB | 2 | 80GB | $24 | 50-200 empresas |
| **Escala** | 8GB | 4 | 160GB | $48 | 200+ empresas |

---

## 🌍 Regiones (para Chile)

```
1. Toronto (tor1)     - ~180ms ⭐ MEJOR
2. São Paulo (sao1)   - ~180ms
3. New York (nyc1)    - ~200ms
4. San Francisco (sfo3) - ~150ms
```

---

## 📂 Estructura de Archivos

```
/opt/sicrep/              # Tu aplicación
/backups/sicrep/          # Backups de BD
/var/log/nginx/           # Logs de Nginx
/root/backup-sicrep.sh    # Script de backup
```

---

## 🔧 Variables de Entorno (.env)

```env
POSTGRES_PASSWORD=tu_password_segura
DATABASE_URL=postgresql://sicrep_user:tu_password@postgres:5432/sicrep
SESSION_SECRET=$(openssl rand -base64 32)
NODE_ENV=production
PORT=5000
```

---

## 🔥 Comandos de Emergencia

### App no responde
```bash
docker-compose restart
docker-compose logs app-prod
```

### Base de datos no conecta
```bash
docker-compose restart postgres
docker-compose logs postgres
```

### Sin espacio en disco
```bash
df -h
docker system prune -a
find /backups/sicrep -mtime +7 -delete
```

### Alta CPU
```bash
htop
docker stats
```

### Restaurar backup
```bash
gunzip < /backups/sicrep/backup_FECHA.sql.gz | \
  docker exec -i sicrep-db psql -U sicrep_user sicrep
```

---

## 🌐 URLs Importantes

```
Dashboard:   https://cloud.digitalocean.com/droplets
API Tokens:  https://cloud.digitalocean.com/account/api/tokens
Docs:        https://docs.digitalocean.com
```

---

## 📞 Información de Contacto

```
Soporte DO:  https://www.digitalocean.com/support
Community:   https://www.digitalocean.com/community
```

---

## ✅ Checklist de Deployment

```
☐ Droplet creado
☐ SSH configurado
☐ Docker instalado
☐ Proyecto subido
☐ .env configurado
☐ App corriendo
☐ Dominio configurado (opcional)
☐ SSL activo (opcional)
☐ Backups funcionando
☐ Monitoring activo
```

---

## 🎯 Quick Start (30 segundos)

```bash
# 1. Conectar
ssh root@TU_IP

# 2. Ir al proyecto
cd /opt/sicrep

# 3. Configurar
cp .env.example .env && nano .env

# 4. Levantar
docker-compose --profile production up -d

# 5. Ver logs
docker-compose logs -f

# 6. Abrir navegador
# http://TU_IP:5000
```

---

## 💾 Backup/Restore One-Liners

```bash
# Backup ahora
docker exec sicrep-db pg_dump -U sicrep_user sicrep | gzip > backup.sql.gz

# Restaurar
gunzip < backup.sql.gz | docker exec -i sicrep-db psql -U sicrep_user sicrep

# Copiar backup a local
scp root@TU_IP:/backups/sicrep/backup_*.sql.gz ./
```

---

## 🔒 Seguridad Básica

```bash
# Ver intentos de login fallidos
tail -f /var/log/auth.log

# Ver estado firewall
ufw status

# Ver alertas fail2ban
fail2ban-client status
```

---

**Guarda este archivo para referencia rápida!** 📌
