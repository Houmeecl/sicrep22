# MANUAL DE DIAGRAMAS Y FLUJOS
## Plataforma de Reciclaje Gamificado (White-Label)
## Edward Venegas - Propiedad Intelectual

**Version:** 1.0  
**Fecha:** Noviembre 2025  
**Clasificacion:** DOCUMENTACION TECNICA

---

## INDICE

1. [Arquitectura del Sistema](#1-arquitectura-del-sistema)
2. [Diagrama de Base de Datos](#2-diagrama-de-base-de-datos)
3. [Flujos de Usuario](#3-flujos-de-usuario)
4. [Flujos de Datos](#4-flujos-de-datos)
5. [Diagramas de Estado](#5-diagramas-de-estado)
6. [Diagramas de Secuencia](#6-diagramas-de-secuencia)
7. [Flujos del Panel Admin](#7-flujos-del-panel-admin)
8. [Integraciones Externas](#8-integraciones-externas)

---

## 1. ARQUITECTURA DEL SISTEMA

### 1.1 Arquitectura General (Vista de Alto Nivel)

```
+==================================================================+
||                    ARQUITECTURA GENERAL                         ||
+==================================================================+

                        +------------------+
                        |    USUARIOS      |
                        |  (PWA / Browser) |
                        +--------+---------+
                                 |
                                 | HTTPS
                                 v
+------------------------------------------------------------------+
|                         CDN / PROXY                               |
|                    (Cloudflare / Replit)                          |
+------------------------------------------------------------------+
                                 |
                                 v
+------------------------------------------------------------------+
|                                                                    |
|                    SERVIDOR APLICACION                            |
|                      (Express.js)                                 |
|                                                                    |
|  +------------------------+  +------------------------+           |
|  |     FRONTEND           |  |      BACKEND           |           |
|  |     (React/Vite)       |  |      (API REST)        |           |
|  |                        |  |                        |           |
|  |  - Componentes UI      |  |  - Rutas API           |           |
|  |  - Estado (TanStack)   |  |  - Autenticacion       |           |
|  |  - PWA Service Worker  |  |  - Logica de Negocio   |           |
|  |  - Mapas (Leaflet)     |  |  - Gamificacion        |           |
|  +------------------------+  +------------------------+           |
|                                                                    |
+------------------------------------------------------------------+
         |                              |
         v                              v
+------------------+          +------------------+
|   SERVICIOS      |          |   BASE DE DATOS  |
|   EXTERNOS       |          |   PostgreSQL     |
|                  |          |   (Neon)         |
| - Gemini AI      |          |                  |
| - Google Maps    |          | - 15+ Tablas     |
| - Push Notif.    |          | - Indices        |
+------------------+          +------------------+

+==================================================================+
```

### 1.2 Arquitectura de Componentes Frontend

```
+==================================================================+
||                   FRONTEND - REACT                              ||
+==================================================================+

                         +------------------+
                         |      App.tsx     |
                         |   (Router Main)  |
                         +--------+---------+
                                  |
          +-------------------+---+---+-------------------+
          |                   |       |                   |
          v                   v       v                   v
    +----------+        +----------+  +----------+  +----------+
    | AuthProv |        |QueryProv |  |TooltipPr |  | Sidebar  |
    | ider     |        |ider      |  |ovider    |  | Provider |
    +----------+        +----------+  +----------+  +----------+
          |
          v
+------------------------------------------------------------------+
|                         PAGINAS                                   |
+------------------------------------------------------------------+
|                                                                    |
|  +------------+  +------------+  +------------+  +------------+   |
|  |   Login    |  |  Dashboard |  |    Map     |  |   Scan     |   |
|  |  /login    |  |   /app     |  |   /map     |  |   /scan    |   |
|  +------------+  +------------+  +------------+  +------------+   |
|                                                                    |
|  +------------+  +------------+  +------------+  +------------+   |
|  |  Prizes    |  |   Teams    |  |   Admin    |  |  Marketing |   |
|  |  /prizes   |  |  /teams    |  |  /admin    |  | /marketing |   |
|  +------------+  +------------+  +------------+  +------------+   |
|                                                                    |
|  +------------+  +------------+  +------------+  +------------+   |
|  | GiftCards  |  | ReGiraGo   |  |   Manual   |  | Leaderboard|   |
|  |/gift-cards |  |/regirago   |  |  /manual   |  |/leaderboard|   |
|  +------------+  +------------+  +------------+  +------------+   |
|                                                                    |
+------------------------------------------------------------------+
          |
          v
+------------------------------------------------------------------+
|                      COMPONENTES UI                               |
+------------------------------------------------------------------+
|                                                                    |
|  NAVEGACION         GAMIFICACION        RECICLAJE                 |
|  -----------        ------------        ---------                 |
|  - Sidebar          - LevelUpAnim       - EnhancedScanner         |
|  - Navbar           - StreakCalendar    - PhotoCaptureScanner     |
|  - BottomNav        - AchievementCard   - BarcodeScanner          |
|                     - LeaderboardCard   - MaterialSelector        |
|                     - LuckyWheel        - RecyclingMap            |
|                                                                    |
|  PREMIOS            USUARIO             ADMIN                     |
|  -------            -------             -----                     |
|  - PrizeCard        - UserDashboard     - AdminDashboard          |
|  - GiftCardDesign   - ProfileCard       - DataTables              |
|  - RedemptionFlow   - TeamDashboard     - ChartComponents         |
|                     - AvatarSelector    - CRUDForms               |
|                                                                    |
|  PWA                UTILIDADES                                    |
|  ---                ----------                                    |
|  - PWAInstallBanner - ConnectionStatus                            |
|  - PWAInstallButton - LoadingSpinner                              |
|  - OfflineIndicator - ErrorBoundary                               |
|                                                                    |
+------------------------------------------------------------------+

+==================================================================+
```

### 1.3 Arquitectura Backend

```
+==================================================================+
||                    BACKEND - EXPRESS                            ||
+==================================================================+

                    +----------------------+
                    |     index.ts         |
                    |  (Entry Point)       |
                    +----------+-----------+
                               |
            +------------------+------------------+
            |                  |                  |
            v                  v                  v
     +-------------+    +-------------+    +-------------+
     |   vite.ts   |    |  routes.ts  |    |  auth.ts    |
     | (Dev Server)|    | (API Routes)|    |(Sessions)   |
     +-------------+    +------+------+    +-------------+
                               |
         +---------------------+---------------------+
         |          |          |          |          |
         v          v          v          v          v
    +--------+ +--------+ +--------+ +--------+ +--------+
    |  Auth  | |Contain-| | Prizes | | Teams  | | Admin  |
    | Routes | |  ers   | | Routes | | Routes | | Routes |
    +--------+ +--------+ +--------+ +--------+ +--------+
         |          |          |          |          |
         +----------+----------+----------+----------+
                               |
                               v
                    +----------------------+
                    |     storage.ts       |
                    |  (Data Access Layer) |
                    +----------+-----------+
                               |
                               v
                    +----------------------+
                    |    Drizzle ORM       |
                    +----------+-----------+
                               |
                               v
                    +----------------------+
                    |     PostgreSQL       |
                    |      (Neon)          |
                    +----------------------+

+==================================================================+
```

---

## 2. DIAGRAMA DE BASE DE DATOS

### 2.1 Modelo Entidad-Relacion Completo

```
+==================================================================+
||              DIAGRAMA ENTIDAD-RELACION                         ||
+==================================================================+

                         +------------------+
                         |    companies     |
                         +------------------+
                         | PK: id           |
                         | name             |
                         | description      |
                         | logoUrl          |
                         | rut (UNIQUE)     |
                         | email            |
                         | isActive         |
                         | totalPoints      |
                         +--------+---------+
                                  |
                                  | 1:N
                                  v
+------------------+     +------------------+     +------------------+
|     teams        |<----|      users       |---->| recyclingPoints  |
+------------------+  N:1+------------------+ 1:N +------------------+
| PK: id           |     | PK: id           |     | PK: id           |
| name             |     | username (UNQ)   |     | name             |
| description      |     | email (UNIQUE)   |     | latitude         |
| avatarUrl        |     | password (hash)  |     | longitude        |
| captainId (FK)   |---->| name             |     | address          |
| inviteCode       |     | role             |     | acceptedMaterials|
| isPublic         |     | points           |     | qrCode (UNIQUE)  |
| maxMembers       |     | currentStreak    |     | isActive         |
| totalPoints      |     | longestStreak    |     | createdBy (FK)   |
+------------------+     | avatarId         |     +--------+---------+
                         | teamId (FK)      |              |
                         | companyId (FK)   |              |
                         | unlockedBadges[] |              |
                         +--------+---------+              |
                                  |                        |
          +-----------+-----------+-----------+            |
          |           |           |           |            |
          v           v           v           v            |
   +----------+ +----------+ +----------+ +----------+     |
   |containers| |transact- | |redemp-   | |raffleT-  |     |
   |          | |ions      | |tions     | |ickets    |     |
   +----------+ +----------+ +----------+ +----------+     |
   |PK: id    | |PK: id    | |PK: id    | |PK: id    |     |
   |userId FK | |userId FK | |userId FK | |userId FK |     |
   |barcode   | |type      | |prizeId FK| |raffleId  |     |
   |container | |amount    | |status    | |ticketNum |     |
   |Type      | |descript- | |qrCode    | +----------+     |
   |photoUrl  | |ion       | +----+-----+      |           |
   |pointsAwa | |relatedId |      |            |           |
   |rded      | +----------+      |            |           |
   |recycling |                   v            v           |
   |PointId FK+----------->+----------+ +----------+       |
   |container |            |  prizes  | | raffles  |       |
   |Hash      |            +----------+ +----------+       |
   +----------+            |PK: id    | |PK: id    |       |
                           |name      | |name      |       |
                           |descript- | |prize     |       |
                           |ion       | |entryPts  |       |
                           |imageUrl  | |maxPartic |       |
                           |points    | |status    |       |
                           |stock     | |winnerId  |       |
                           |category  | |startDate |       |
                           |isActive  | |endDate   |       |
                           +----------+ +----------+       |
                                                           |
+------------------+     +------------------+              |
|   giftCards      |     |   gameScores     |              |
+------------------+     +------------------+              |
| PK: id           |     | PK: id           |              |
| code (UNIQUE)    |     | userId (FK)      |              |
| senderId (FK)    |     | score            |              |
| recipientEmail   |     | charactersFound  |              |
| points           |     | playedAt         |              |
| message          |     +------------------+              |
| designType       |                                       |
| isRedeemed       |     +------------------+              |
| redeemedBy (FK)  |     | competitions     |              |
+------------------+     +------------------+              |
                         | PK: id           |              |
+------------------+     | name             |              |
| brandingSettings |     | description      |              |
+------------------+     | startDate        |              |
| PK: id           |     | endDate          |              |
| companyName      |     | prize            |              |
| logoUrl          |     | targetMaterial   |              |
| primaryColor     |     | isActive         |              |
| secondaryColor   |     +------------------+              |
| accentColor      |                                       |
| tagline          |     +------------------+              |
| contactEmail     |     |   vipCodes       |              |
| socialLinks      |     +------------------+              |
+------------------+     | PK: id           |              |
                         | code (UNIQUE)    |              |
                         | bonusPoints      |              |
                         | usedBy (FK)      |              |
                         | expiresAt        |              |
                         | isActive         |              |
                         +------------------+              |

+==================================================================+
```

---

## 3. FLUJOS DE USUARIO

### 3.1 Flujo de Registro y Onboarding

```
+==================================================================+
||                FLUJO DE REGISTRO DE USUARIO                     ||
+==================================================================+

     +-------------+
     |   INICIO    |
     | (Landing)   |
     +------+------+
            |
            v
     +-------------+
     | Click       |
     | "Registrar" |
     +------+------+
            |
            v
+--------------------+
|  FORMULARIO        |
|  REGISTRO          |
|--------------------|
| - Username         |
| - Email            |
| - Password         |
| - Nombre           |
| - Codigo VIP       |
| - Acepto Terminos  |
+----------+---------+
           |
           v
    +-------------+     NO      +------------------+
    | Codigo VIP  +------------>| ERROR:           |
    | Valido?     |             | "Codigo invalido"|
    +------+------+             +------------------+
           | SI
           v
    +-------------+     NO      +------------------+
    | Username    +------------>| ERROR:           |
    | Disponible? |             | "Usuario existe" |
    +------+------+             +------------------+
           | SI
           v
    +-------------+     NO      +------------------+
    | Email       +------------>| ERROR:           |
    | Disponible? |             | "Email existe"   |
    +------+------+             +------------------+
           | SI
           v
+--------------------+
| CREAR CUENTA       |
| - Hash password    |
| - Crear usuario    |
| - Crear sesion     |
+----------+---------+
           |
           v
+--------------------+
|  ONBOARDING        |
|  (4 pasos)         |
|--------------------|
| 1. Bienvenida      |
| 2. Como funciona   |
| 3. ReGira Clan     |
| 4. Primer objetivo |
+----------+---------+
           |
           v
     +-------------+
     |  DASHBOARD  |
     |  USUARIO    |
     +-------------+

+==================================================================+
```

### 3.2 Flujo de Reciclaje Completo

```
+==================================================================+
||              FLUJO DE RECICLAJE DE ENVASE                       ||
+==================================================================+

     +-------------+
     |  DASHBOARD  |
     +------+------+
            |
            v
     +-------------+
     | Click       |
     | "Reciclar"  |
     +------+------+
            |
            v
+-------------------------+
|   SELECCIONAR METODO    |
+-------------------------+
     |              |
     v              v
+---------+    +---------+
| ESCANEAR|    |  FOTO   |
| QR/BAR  |    |   IA    |
+----+----+    +----+----+
     |              |
     v              v
+---------+    +------------------------+
|Detectar |    | Capturar foto          |
|codigo   |    +------------------------+
+---------+    | Enviar a Gemini Vision |
     |         +------------------------+
     |              |
     v              v
+-------------------------+
|  TIPO DE ENVASE         |
|  IDENTIFICADO           |
|-------------------------|
| - plastic               |
| - aluminum              |
| - glass                 |
| - paper                 |
+------------+------------+
             |
             v
+-------------------------+
|   VALIDAR UBICACION     |
+-------------------------+
       |            |
       v            v
  +---------+  +---------+
  |ESCANEAR |  | MANUAL  |
  |QR PUNTO |  | (GPS)   |
  +----+----+  +----+----+
       |            |
       v            v
+-------------------------+
|  PUNTO VERDE VALIDADO   |
|  - Nombre del punto     |
|  - Distancia: < 100m    |
+------------+------------+
             |
             v
+-------------------------+
|   CONFIRMAR DEPOSITO    |
|   [DEPOSITAR AHORA]     |
+------------+------------+
             |
             v
+==========================+
||   PROCESAR RECICLAJE   ||
+==========================+
| 1. Crear registro       |
| 2. Calcular puntos base |
| 3. Aplicar bonus racha  |
| 4. Verificar nivel up   |
| 5. Verificar badges     |
| 6. Actualizar streak    |
+==========================+
             |
             v
+-------------------------+
|   RESULTADO             |
|-------------------------|
| Puntos ganados: +15     |
| Bonus racha: +5         |
| Total: 20 puntos        |
|                         |
| [CELEBRACION ANIMADA]   |
|                         |
| Nuevo nivel? -> Anim.   |
| Nueva insignia? -> Show |
+------------+------------+
             |
             v
     +-------------+
     |  DASHBOARD  |
     | ACTUALIZADO |
     +-------------+

+==================================================================+
```

### 3.3 Flujo de Canje de Premios

```
+==================================================================+
||                FLUJO DE CANJE DE PREMIOS                        ||
+==================================================================+

     +-------------+
     |  DASHBOARD  |
     +------+------+
            |
            v
     +-------------+
     | Ir a        |
     | "Premios"   |
     +------+------+
            |
            v
+-------------------------+
|   CATALOGO DE PREMIOS   |
|-------------------------|
| [Filtros por categoria] |
|                         |
| +-----+ +-----+ +-----+ |
| |Premio| |Premio| |Premio||
| | 100p | | 250p | | 500p ||
| +-----+ +-----+ +-----+ |
+------------+------------+
             |
             v
+-------------------------+
|   SELECCIONAR PREMIO    |
|-------------------------|
| Nombre: Termo Ecologico |
| Puntos: 500             |
| Stock: 5                |
|                         |
| [VER DETALLE]           |
+------------+------------+
             |
             v
    +-------------+     NO      +------------------+
    | Puntos      +------------>| MENSAJE:         |
    | Suficientes?|             | "Te faltan X pts"|
    +------+------+             +------------------+
           | SI
           v
+-------------------------+
|   CONFIRMAR CANJE       |
|-------------------------|
| Premio: Termo Ecologico |
| Costo: 500 puntos       |
|                         |
| [CONFIRMAR] [CANCELAR]  |
+------------+------------+
             |
             v
+==========================+
||    PROCESAR CANJE      ||
+==========================+
| 1. Descontar puntos     |
| 2. Reducir stock        |
| 3. Crear redemption     |
| 4. Generar QR           |
+==========================+
             |
             v
+-------------------------+
|   CANJE EXITOSO         |
|-------------------------|
| [QR CODE]               |
|                         |
| Codigo: ABC123          |
| Valido hasta: 30 dias   |
|                         |
| Presenta en tienda      |
+-------------------------+

+==================================================================+
```

---

## 4. FLUJOS DE DATOS

### 4.1 Flujo de Autenticacion

```
+==================================================================+
||                FLUJO DE AUTENTICACION                           ||
+==================================================================+

CLIENTE                     SERVIDOR                    BD
   |                           |                         |
   |   POST /api/auth/login    |                         |
   | { username, password }    |                         |
   |-------------------------->|                         |
   |                           |   SELECT user           |
   |                           |   WHERE username        |
   |                           |------------------------>|
   |                           |                         |
   |                           |   { user data }         |
   |                           |<------------------------|
   |                           |                         |
   |                           |   bcrypt.compare()      |
   |                           |                         |
   |                           |   [Password Match?]     |
   |                           |         |               |
   |                           |    SI   |   NO          |
   |                           |    v    v               |
   |                           | CREATE  | 401 Error    |
   |                           | SESSION |              |
   |                           |    |    |              |
   |   Set-Cookie: sid=xxx     |<---|    |              |
   |   { user }                |         |              |
   |<--------------------------|         |              |
   |                           |         |              |
   |   200 OK                  |   401 Unauthorized     |
   |                           |                        |

+==================================================================+
```

### 4.2 Flujo de Reciclaje con IA

```
+==================================================================+
||              FLUJO DE DETECCION CON GEMINI                      ||
+==================================================================+

CLIENTE               SERVIDOR              GEMINI AI           BD
   |                     |                      |                |
   |  POST /detect       |                      |                |
   |  { imageBase64 }    |                      |                |
   |-------------------->|                      |                |
   |                     |   generateContent()  |                |
   |                     |   { image, prompt }  |                |
   |                     |--------------------->|                |
   |                     |                      |                |
   |                     |   { material,        |                |
   |                     |     confidence,      |                |
   |                     |     description }    |                |
   |                     |<---------------------|                |
   |                     |                      |                |
   |   { detected }      |                      |                |
   |<--------------------|                      |                |
   |                     |                      |                |
   |  POST /containers   |                      |                |
   |  { material, loc }  |                      |                |
   |-------------------->|                      |                |
   |                     |   INSERT container   |                |
   |                     |   UPDATE user points |                |
   |                     |----------------------|--------------->|
   |                     |                      |                |
   |                     |   { success }        |                |
   |                     |<---------------------|----------------|
   |                     |                      |                |
   |   { points, level } |                      |                |
   |<--------------------|                      |                |

+==================================================================+
```

---

## 5. DIAGRAMAS DE ESTADO

### 5.1 Estados de Usuario

```
+==================================================================+
||                  ESTADOS DE USUARIO                             ||
+==================================================================+

                    +-------------+
                    |   NUEVO     |
                    |  (Registro) |
                    +------+------+
                           |
                           v
                    +-------------+
                    |   ACTIVO    |
                    | (Reciclando)|
                    +------+------+
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
   +-------------+  +-------------+  +-------------+
   |   RACHA     |  |   NIVEL     |  |   VIP       |
   |  (Streak)   |  |   SUBIDO    |  | (Codigo)    |
   +------+------+  +------+------+  +------+------+
          |                |                |
          +----------------+----------------+
                           |
                           v
                    +-------------+
                    |   INACTIVO  |
                    | (30+ dias)  |
                    +------+------+
                           |
                           v
                    +-------------+
                    |  DORMIDO    |
                    | (90+ dias)  |
                    +-------------+

+==================================================================+
```

### 5.2 Estados de Premio/Canje

```
+==================================================================+
||                ESTADOS DE REDENCION                             ||
+==================================================================+

+-------------+     +-------------+     +-------------+
|  PENDIENTE  |---->|  APROBADO   |---->|  ENTREGADO  |
+-------------+     +-------------+     +-------------+
      |                   |
      |                   |
      v                   v
+-------------+     +-------------+
|  RECHAZADO  |     |  EXPIRADO   |
+-------------+     +-------------+

Estados:
- PENDIENTE:  Canje solicitado, esperando validacion
- APROBADO:   QR generado, listo para canjear
- ENTREGADO:  Premio fisicamente entregado
- RECHAZADO:  Canje no autorizado
- EXPIRADO:   Paso el tiempo de validez

+==================================================================+
```

---

## 6. DIAGRAMAS DE SECUENCIA

### 6.1 Secuencia Completa de Reciclaje

```
+==================================================================+
||           SECUENCIA: RECICLAJE COMPLETO                         ||
+==================================================================+

Usuario      App       Scanner      API       Gemini      DB
   |          |           |          |          |          |
   |  Abrir   |           |          |          |          |
   |  Scanner |           |          |          |          |
   |--------->|           |          |          |          |
   |          |  Activar  |          |          |          |
   |          |  Camara   |          |          |          |
   |          |---------->|          |          |          |
   |          |           |          |          |          |
   |  Captura |           |          |          |          |
   |  Foto    |           |          |          |          |
   |--------->|           |          |          |          |
   |          |    Enviar imagen     |          |          |
   |          |-----------------------|--------->|          |
   |          |           |          |          |          |
   |          |           |   Detectar tipo     |          |
   |          |           |          |--------->|          |
   |          |           |          |          |          |
   |          |           |          |   {tipo} |          |
   |          |           |          |<---------|          |
   |          |           |          |          |          |
   |          |  Mostrar resultado   |          |          |
   |<---------|-----------|----------|          |          |
   |          |           |          |          |          |
   |  Confirmar           |          |          |          |
   |  Deposito|           |          |          |          |
   |--------->|           |          |          |          |
   |          |           |  POST /containers   |          |
   |          |-----------------------|--------->|          |
   |          |           |          |          |          |
   |          |           |          |  INSERT  |          |
   |          |           |          |--------->|--------->|
   |          |           |          |          |          |
   |          |           |          |  UPDATE  |          |
   |          |           |          |  points  |          |
   |          |           |          |--------->|--------->|
   |          |           |          |          |          |
   |          |  Animacion celebracion          |          |
   |<---------|-----------|----------|          |          |
   |          |           |          |          |          |

+==================================================================+
```

---

## 7. FLUJOS DEL PANEL ADMIN

### 7.1 Flujo de Gestion de Usuarios

```
+==================================================================+
||               FLUJO ADMIN: GESTION USUARIOS                     ||
+==================================================================+

     +-------------+
     | ADMIN LOGIN |
     +------+------+
            |
            v
     +-------------+
     |  DASHBOARD  |
     |    ADMIN    |
     +------+------+
            |
            v
+-------------------------+
|   LISTA DE USUARIOS     |
|-------------------------|
| [Buscar] [Filtrar]      |
|                         |
| Usuario1  | Ver | Edit  |
| Usuario2  | Ver | Edit  |
| Usuario3  | Ver | Edit  |
+------------+------------+
             |
     +-------+-------+
     |               |
     v               v
+----------+    +----------+
| VER      |    | EDITAR   |
| DETALLE  |    | USUARIO  |
+----------+    +----+-----+
                     |
         +-----------+-----------+
         |           |           |
         v           v           v
    +--------+  +--------+  +--------+
    | Cambiar|  | Ajustar|  | Cambiar|
    |  Rol   |  | Puntos |  | Estado |
    +--------+  +--------+  +--------+
         |           |           |
         v           v           v
    +--------------------------------+
    |     GUARDAR CAMBIOS            |
    +--------------------------------+

+==================================================================+
```

### 7.2 Flujo de Gestion de Premios

```
+==================================================================+
||               FLUJO ADMIN: GESTION PREMIOS                      ||
+==================================================================+

     +-------------+
     |    ADMIN    |
     +------+------+
            |
            v
+-------------------------+
|   CATALOGO PREMIOS      |
|   (Vista Admin)         |
|-------------------------|
| [+ Nuevo Premio]        |
|                         |
| Premio1 | 100pts | Edit |
| Premio2 | 250pts | Edit |
+------------+------------+
             |
     +-------+-------+
     |               |
     v               v
+----------+    +----------+
| NUEVO    |    | EDITAR   |
| PREMIO   |    | PREMIO   |
+----+-----+    +----+-----+
     |               |
     v               v
+-------------------------+
|   FORMULARIO PREMIO     |
|-------------------------|
| Nombre: [            ]  |
| Descripcion: [       ]  |
| Puntos: [   ]           |
| Stock: [   ]            |
| Categoria: [v]          |
| Imagen: [Subir]         |
| Activo: [x]             |
|                         |
| [GUARDAR] [CANCELAR]    |
+-------------------------+

+==================================================================+
```

---

## 8. INTEGRACIONES EXTERNAS

### 8.1 Diagrama de Integraciones

```
+==================================================================+
||                INTEGRACIONES EXTERNAS                           ||
+==================================================================+

                         +------------------+
                         |   PLATAFORMA     |
                         |    REGIRA        |
                         +--------+---------+
                                  |
          +-----------------------+-----------------------+
          |                       |                       |
          v                       v                       v
+------------------+    +------------------+    +------------------+
|   GEMINI AI      |    |   GOOGLE MAPS    |    |   PUSH NOTIF     |
|                  |    |                  |    |   (Web Push)     |
+------------------+    +------------------+    +------------------+
|                  |    |                  |    |                  |
| - Vision API     |    | - Geocoding      |    | - VAPID Keys     |
| - Deteccion de   |    | - Direcciones    |    | - Subscriptions  |
|   envases        |    | - Validacion     |    | - Send notif.    |
|                  |    |   ubicacion      |    |                  |
+------------------+    +------------------+    +------------------+

          |                       |                       |
          v                       v                       v
+------------------+    +------------------+    +------------------+
|   LEAFLET        |    |   NEON           |    |   CLOUDFLARE     |
|   (OSM)          |    |   (PostgreSQL)   |    |   (CDN)          |
+------------------+    +------------------+    +------------------+
|                  |    |                  |    |                  |
| - Mapas          |    | - Base de datos  |    | - Cache          |
| - Marcadores     |    | - Serverless     |    | - SSL/TLS        |
| - Clusters       |    | - Conexion pool  |    | - DDoS protect   |
|                  |    |                  |    |                  |
+------------------+    +------------------+    +------------------+

+==================================================================+
```

### 8.2 Flujo de Notificaciones Push

```
+==================================================================+
||              FLUJO DE NOTIFICACIONES PUSH                       ||
+==================================================================+

SERVIDOR            PUSH SERVICE           CLIENTE
    |                    |                    |
    |  Evento:           |                    |
    |  - Nueva           |                    |
    |    competencia     |                    |
    |  - Premio          |                    |
    |    disponible      |                    |
    |  - Racha en        |                    |
    |    peligro         |                    |
    |                    |                    |
    |  webpush.send()    |                    |
    |------------------->|                    |
    |                    |   Push Message     |
    |                    |------------------->|
    |                    |                    |
    |                    |                    |  [Notificacion]
    |                    |                    |  Titulo: ...
    |                    |                    |  Cuerpo: ...
    |                    |                    |
    |                    |                    |  Click ->
    |                    |                    |  Abrir App
    |                    |                    |

+==================================================================+
```

---

## 9. RESUMEN DE PERSONAJES REGIRA CLAN

```
+==================================================================+
||                    REGIRA CLAN                                  ||
+==================================================================+

+------------+  +------------+  +------------+
|  GIRA BOT  |  | PETRA PET  |  |  LATA LIN  |
|   [G]      |  |    [P]     |  |    [L]     |
| Tetra Pak  |  |  Plastico  |  |  Aluminio  |
+------------+  +------------+  +------------+

+------------+  +------------+  +------------+
|VIVI VIDRIO |  |   FLEXI    |  | CARTO MAX  |
|    [V]     |  |    [F]     |  |    [C]     |
|   Vidrio   |  | Envolturas |  |   Papel    |
+------------+  +------------+  +------------+

Cada personaje representa un tipo de material reciclable
y guia a los usuarios en su experiencia de reciclaje.

+==================================================================+
```

---

*Manual de Diagramas y Flujos*
*Plataforma de Reciclaje Gamificado (White-Label)*
*Edward Venegas - Propiedad Intelectual*
*Noviembre 2025*
