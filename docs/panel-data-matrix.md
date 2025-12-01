# Paneles SICREP y Cobertura de Certificados

Este resumen cruza cada panel declarado en `shared/panel-permissions.ts` con la pantalla o componente que lo implementa y describe qué información puede emitir (certificados unitarios vs consolidados) y qué controles de visibilidad deben aplicarse en escenarios multi-tenant como el de BHP.

## dashboard (`/dashboard`)
- **Fuente:** `client/src/pages/Dashboard.tsx`.
- **Datos:** tarjetas de actividad y flujo de certificación (`DashboardStats`, `CertificationWorkflow`) junto con el feed de `/api/activity` que muestra tipo, estado y fecha (`client/src/pages/Dashboard.tsx:12-71`).
- **Certificados:** vista únicamente agregada; no genera documentos.
- **Visibilidad:** redirige automáticamente a dashboards específicos de rol (`getDashboardForRole`). Requiere que los endpoints usados (`/api/activity`) filtren por compañía cuando se trate de clientes ancla.

## reports (`/reports`)
- **Fuente:** `client/src/pages/Reports.tsx`.
- **Datos:** permite seleccionar certificaciones, métricas ESG y generar informes PDF ejecutivos, por proveedor, de cumplimiento y ESG con secciones de trazabilidad y legal (`client/src/pages/Reports.tsx:250-420`).
- **Certificados:** soporta ambos modos: flujo por certificación (`generateCertificationFlowPDF`) y reportes consolidados (`generatePDF` para tipos `executive`, `provider`, `compliance`, `esg`).
- **Visibilidad:** al generar informes por proveedor (`type === 'provider'`) se debe asegurar que el `providerId` pertenezca al tenant activo antes de poblar el PDF.

## certifications (`/certifications`)
- **Fuente:** `client/src/pages/Certifications.tsx`.
- **Datos:** listado filtrable, exportación CSV, carga de documentos y creación de nuevas certificaciones; consume `/api/certifications`, `/api/providers` y `/api/certification-documents` (`client/src/pages/Certifications.tsx:18-118`).
- **Certificados:** este panel orquesta certificados unitarios (cada fila representa un código `CERT-CL-...`). Genera exportaciones CSV por registro.
- **Visibilidad:** cuando el usuario sea cliente (BHP) debe restringirse a certificaciones donde `companyId === tenant` o `clientName === BHP`. Actualmente sólo se filtra por rol al subir documentos, por lo que se recomienda ajustar los endpoints `/api/certifications`.

## cps (`/cps`)
- **Fuente:** `client/src/pages/CPSPage.tsx`.
- **Datos:** catálogo de Certificados de Producto Sustentable con búsqueda por código, material o tipo (`client/src/pages/CPSPage.tsx:1-54`).
- **Certificados:** base técnica para seleccionar CPS en flujos de certificación, no genera PDFs directamente.
- **Visibilidad:** debería limitar resultados a CPS pertenecientes al proveedor/cliente cuando se trabaje con cuentas dedicadas.

## packaging (`/packaging`)
- **Fuente:** `client/src/pages/PackagingCertification.tsx`.
- **Datos:** asistente para componer componentes de embalaje, calcular reciclabilidad y crear registros en `/api/shipments`; también genera QR y certifica el despacho (`client/src/pages/PackagingCertification.tsx:1-86`).
- **Certificados:** crea registros que luego producen certificados unitarios por despacho (`/api/shipments/:id/certificate`).
- **Visibilidad:** usar el `providerId` seleccionado para validar que coincida con la compañía del usuario al momento de crear/certificar.

## shipments (`/shipments`)
- **Fuente:** `client/src/pages/ShipmentsList.tsx`.
- **Datos:** tabla de despachos con entrega, descarga de PDF local (`generateCertificatePDF`) y QR (`client/src/pages/ShipmentsList.tsx:1-60`).
- **Certificados:** unitarios, enlazados a `/api/shipments/:id/certificate` y `generatePackagingCertificate`.
- **Visibilidad:** el backend ya filtra despachos por proveedor cuando el rol es `proveedor` (`server/routes.ts:1409-1438`); para clientes como BHP se debe extender el filtro para cruzar `clientName`/`clientRut` con su tenant antes de exponer datos.

## traceability (`/traceability`)
- **Fuente:** `client/src/pages/Traceability.tsx` + `client/src/components/NFCTraceability.tsx`.
- **Datos:** timeline de eventos NFC/QR (tag, hash, ubicación, responsable) renderizado en mosaico (`client/src/components/NFCTraceability.tsx:6-111`).
- **Certificados:** no emite PDF pero actúa como visor de eventos unitarios; ideal para auditar un código específico.
- **Visibilidad:** cada evento debe cargarse desde `/api/certifications/:id/nfc-events`, que ya exige autenticación; filtrar por `providerId` o `receivingCompanyId` para clientes.

## esg (`/esg`)
- **Fuente:** `client/src/pages/ESG.tsx`.
- **Datos:** tarjetas y gráficas basadas en `/api/esg-metrics`, mostrando CO₂ evitado, reciclaje, agua y energía (`client/src/pages/ESG.tsx:1-52`).
- **Certificados:** consolidados; complementa el endpoint `/api/providers/:id/esg-report` que genera PDF por proveedor.
- **Visibilidad:** métricas deberían segmentarse por `providerId` o `companyId` cuando el usuario no sea admin, evitando compartir KPIs transversales con clientes.

## validate-qr (`/validate-qr`)
- **Fuente:** `client/src/pages/ValidateQR.tsx`.
- **Datos:** verificación pública de despachos usando `/api/validate/:qrCode`, mostrando cliente final, estado, componentes y permitiendo descargar el PDF unitario (`client/src/pages/ValidateQR.tsx:1-80`).
- **Certificados:** unitario (el QR apunta a un `shipment` específico).
- **Visibilidad:** es público pero sólo revela datos del envío consultado; asegúrese de no incluir información de otros proveedores dentro de la respuesta.

## validate-nfc (`/validate-nfc`)
- **Fuente:** `client/src/pages/ValidateNFC.tsx`.
- **Datos:** formulario para consultar tags, incrementa `scanCount`, obtiene certificación y proveedor asociados (`client/src/pages/ValidateNFC.tsx:1-70`).
- **Certificados:** unitario por tag/certificación.
- **Visibilidad:** aunque requiere autenticación para los catálogos, la respuesta debe recortarse a los campos necesarios para el cliente que operó el escaneo.

## manual (`/manual`)
- **Fuente:** `client/src/pages/Manual.tsx`.
- **Datos:** genera borradores PDF (proveedor, ejecutivo, auditoría) con placeholders para campos de certificación y trazabilidad (`client/src/pages/Manual.tsx:1-74`).
- **Certificados:** consolidados pero en formato plantilla editable.
- **Visibilidad:** puede compartirse con cualquier actor; si se personaliza para BHP limitar los datos autocompletados a sus proveedores.

## procedimientos (`/procedimientos`)
- **Fuente:** `client/src/pages/Procedimientos.tsx`.
- **Datos:** tabs con guías para empresas, administradores, workflow, roles, trazabilidad y soporte (`client/src/pages/Procedimientos.tsx:1-56`).
- **Certificados:** documento narrativo, no genera archivos.
- **Visibilidad:** se recomienda exponer sólo los tabs relevantes según rol para evitar revelar procesos internos.

## providers (`/providers`)
- **Fuente:** `client/src/pages/Providers.tsx`.
- **Datos:** monitorea capacidad utilizada vs máxima por proveedor, estado y alertas (`client/src/pages/Providers.tsx:1-74`).
- **Certificados:** sirve de contexto para certificados unitarios (quién los emite) y para consolidar estados.
- **Visibilidad:** para clientes (BHP), sólo deben mostrarse proveedores que tengan relación contractual con ellos.

## providers-directory (`/providers-directory`)
- **Fuente:** `client/src/pages/ProvidersDirectory.tsx`.
- **Datos:** catálogo público con filtros, estadísticas y vínculo directo a certificaciones activas (`client/src/pages/ProvidersDirectory.tsx:1-92`).
- **Certificados:** listado consolidado; desde aquí se derivan descargas unitarias.
- **Visibilidad:** requiere filtros por `client` cuando la lista se exponga a un comprador específico.

## roles (`/roles`)
- **Fuente:** `client/src/pages/Roles.tsx` + `client/src/components/RoleSelector.tsx`.
- **Datos:** catálogo visual de roles/atribuciones, pensado para admins al definir permisos (`client/src/components/RoleSelector.tsx:7-97`).
- **Certificados:** no aplica.
- **Visibilidad:** restringido a administradores (panel marcado `isAdmin` en `shared/panel-permissions.ts`).

## user-management (`/user-management`)
- **Fuente:** `client/src/pages/UserManagement.tsx`.
- **Datos:** CRUD de usuarios y empresas, asignación de roles y paneles personalizados (`client/src/pages/UserManagement.tsx:85-135`).
- **Certificados:** habilita cuentas que después pueden emitir certificados.
- **Visibilidad:** restringido a admins; cualquier usuario creado para BHP debe tener `customPanels` limitados para evitar acceso a información transversal.

## login-settings (`/login-settings`)
- **Fuente:** `client/src/pages/LoginSettings.tsx`.
- **Datos:** personalización de imágenes y textos del login guardados vía `/api/login-config` (`client/src/pages/LoginSettings.tsx:1-40`).
- **Certificados:** sin impacto directo.
- **Visibilidad:** sólo admins.

## solicitudes (`/admin/solicitudes`)
- **Fuente:** `client/src/pages/admin/Solicitudes.tsx`.
- **Datos:** tablero de solicitudes con tabla, revisión, aprobación y rechazo, así como diálogo de notas y documentos (`client/src/pages/admin/Solicitudes.tsx:1-80`).
- **Certificados:** genera registros iniciales que luego se transforman en certificaciones individuales; cada decisión afecta a una empresa.
- **Visibilidad:** sólo gestores/Gransic; los clientes no deberían acceder a estados de otras empresas.

## Consideraciones para certificados por empresa vs consolidado
- Los certificados unitarios provienen de `/api/certifications/:id/pdf`, `/api/shipments/:id/certificate`, `/api/certifications/:id/seal` y `/api/green-bonds/:id/certificate`. Estos deben validar que el `providerId` o `clientName` pertenezca al solicitante antes de entregar el PDF.
- Los informes consolidados (`/api/providers/:id/esg-report`, reportes del panel `reports`, plantillas del panel `manual`) agrupan datos de múltiples certificaciones. Para casos como BHP, se recomienda fijar `providerId` o `receivingCompanyId` en la URL/consulta y aplicar filtros adicionales en cada endpoint antes de generar el documento.

## Control de visibilidad para clientes ancla (ej. BHP)
- **Shipments:** ya existe filtrado por proveedor (`server/routes.ts:1409-1438`). Se debe extender para clientes agregando una rama `if (role === 'cliente_mineria')` que compare `shipment.clientRut` o `shipment.clientName` contra el tenant.
- **Certifications/Reports/ESG:** replicar el mismo patrón: tomar `req.session.user.companyId` o `rut` y filtrar resultados antes de retornarlos o usarlos en PDFs. Esto evita que BHP vea certificados de otros clientes.
- **Panel assignment:** usar `customPanels` en `client/src/pages/UserManagement.tsx:95-134` para entregar a BHP solo `reports`, `validate-qr`, `traceability`, etc., dejando fuera paneles operativos.
