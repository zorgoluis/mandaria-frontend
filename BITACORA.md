## 1.15.0 — Solicitar repartidor · 2026-12-17

Se incorporan la supervisión administrativa, la consulta de flotilla y el cierre del seguimiento al revocar el enlace. Rama `codex/restaurant-courier-call`, sin despliegue.

Para 1.15.0 se ejecutaron lint, compilación y la suite completa. Pasaron las 1900 pruebas en 101 archivos. La compilación avisó sobre el tamaño de algunos paquetes.

## 2026-12-17 — Revisión del contrato de eventos de restaurante

Se alineó la actividad administrativa con las operaciones en minúsculas de Mandaria y se tradujeron avisos de demora y vencimiento. Se comprobó el aislamiento de la vista de proveedor. Tras el ajuste pasaron 34 pruebas de llamadas y seguimiento y ESLint de ambos archivos editados. El build y la suite global corresponden a la verificación anterior. Sin publicación.

## 2026-12-17 — Supervisión de llamadas de restaurante

Rama codex/restaurant-courier-call desde 8141505. Consulta paginada /courier-calls para SUPER_ADMIN y /fleet-courier-calls para PROVIDER_ADMIN. El panel separa llamadas de viajes y limita la información económica y de eventos a administración. El seguimiento público reutiliza /track, detiene consultas ante HTTP 410 y presenta última actualización durante fallas temporales. El contrato de ubicación no informa ETA. El catálogo ya incluye los permisos requeridos.

Build y lint correctos. Primera suite con dos expectativas de navegación desactualizadas, corregidas. Repetición npm test -- --maxWorkers=5 con 1900/1900 aprobadas en 101 archivos. Prueba adicional focalizada de ubicación con 30/30 aprobadas. Capturas del panel aislado con datos sintéticos y Chrome en test-results/restaurant-{1440,820,390}.png sin desbordamiento horizontal. Sin interoperabilidad real ni despliegue.

## 2026-12-16 — Mandaria Web 1.14.1

Solicitud de incrementar versión y publicar en la rama QA con los cambios pendientes. El historial del conductor y Ver viajes de flotilla muestran hasta cinco envíos por página. Los listados de conductores y unidades conservan su tamaño. Sin migraciones ni cambios de API. Lint y compilación correctos. 1895 pruebas aprobadas. Con seis envíos sintéticos en Chrome se verificaron Siguiente y Anterior en el perfil del conductor y el informe de flotilla a 1440, 820 y 390 px. Se corrigió el simulador local de datos de perfil para la comprobación. Sin despliegue ni pruebas sobre datos reales.

## 2026-12-16 — Mandaria Web 1.14.0

Solicitud de incrementar versión y publicar en la rama QA con los cambios pendientes. El filtro Origen permite consultar Mandaria, Coita Eats y otras integraciones en solicitudes, cotizaciones y despachos. El portal de conductor permite alternar dos servicios y conserva la unidad para el segundo. Requiere Backend 1.20.0. Portal de desarrolladores sincronizado con OpenAPI B2B 1.20.0, incluidos los tiempos de preparación de 5 y 10 minutos. Lint y compilación correctos, 1893 pruebas aprobadas en 100 archivos. Manifiesto verificado con sync-public-b2b.mjs --check. La comprobación de Chrome con respuestas simuladas se realizó en la tarea anterior. Pendiente validación del catálogo en la instancia objetivo. Sin despliegue.

## Estado actual — 2026-12-04: portal de desarrolladores sincronizado con el contrato B2B 1.19.0

Solicitud del propietario: actualizar las copias del contrato B2B fuera del backend (pendiente del PR 82 de `mandaria-backend`, que publica `pickup-ready` y `courier-availability`). Rama `chore/sync-public-b2b-portal` desde `QA` b8655dd: commit 843bea8, subido; PR 58 hacia `QA` (https://github.com/zorgoluis/mandaria-frontend/pull/58), fusionado en `QA` (7dfb143) después de los PR 82 y 83 del backend.

El portal (`public/developers/assets`) tenía el contrato 1.13.3 con 20 operaciones. Ahora 1.19.0 con 26: `delivery-code`, las tres de `pickup-reference`, `pickup-ready` y `courier-availability`; ninguna se retira. Cambios:

- `scripts/sync-public-b2b.mjs`: las seis operaciones añadidas a la lista revisada.
- Copiados con el guion: `openapi-b2b.json`, `B2B-PUBLIC-GUIDE.md`, `B2B-WEBHOOKS.md` y `manifest.json` (los ejemplos no cambian de contenido).
- `scripts/b2b-public-boundary.json`: operaciones y 11 esquemas nuevos.
- Pruebas: conteo de operaciones 20 → 26 en `b2b-integrator-package.test.mjs` y `developers.test.tsx`.
- `docs/b2b-integrator-package/CHANGELOG.md`: entrada del 2026-12-04 para integradores.

Requiere el PR 82 del backend: la guía copiada ya no enlaza documentos internos (corregido allí) y el contrato oculta `customers:link`. El aviso «Borrador para revisión — no enviado/no publicado» del manifiesto se conserva: la publicación en el servidor sigue siendo un paso aparte.

Verificaciones en `VERIFICATION.md`.

Pendientes: desplegar el portal junto con o después del backend.

Registro de la fusión: rama `docs/record-b2b-merges`, commit 3528152; PR 59 hacia `QA` (https://github.com/zorgoluis/mandaria-frontend/pull/59), abierto sin fusionar.

---

## 2026-12-03: retiro del despacho del dueño y de `ADMIN_DISPATCH`

Solicitud del propietario: «Ya acepté los PR, retira ADMIN_DISPATCH y el despacho del dueño», con retiro completo en backend, web y app; las flotillas existentes pasan a `PAUSED` y las nuevas operan en `DRIVER_TAKE`. Rama `feat/retire-owner-dispatch`: commit 259ad8d, subido; PR 57 hacia `QA` (https://github.com/zorgoluis/mandaria-frontend/pull/57), fusionado en `QA` (b8655dd). Backend: PR 79; app: PR 22.

Cambios:
- Eliminados: `src/dispatch/pages.tsx` (servicios del dueño), `src/fleet/spending.tsx`, `src/delivery-assignments/panel.tsx` y `use-assignments.ts`, `src/execution/historical-recovery.tsx` y `historical-store.ts`, con sus pruebas. Fuera del menú y de las rutas: «Servicios».
- `dispatch` y `delivery-assignments` conservan solo lo que usa la auditoría de SUPER_ADMIN (`adminDispatches`, `adminAssignments.history`, insignias e historial).
- Flotilla: dos modos y dos capacidades (`canManageResources`, `canObserveServices`); cualquier otro modo no autoriza nada. Panel de SUPER_ADMIN con «Los conductores toman por su cuenta» y «En pausa»; el aviso de trabajo en curso solo aparece al querer reactivar.
- Ejecución: superficies `driver` y `admin`; el panel solo actúa para SUPER_ADMIN.

Verificaciones de esta tarea: en `VERIFICATION.md` (tipos, lint, build y 1889/1889 pruebas).

Pendientes: revisión en navegador; desplegar junto con el backend de la misma rama (la web anterior llamaría a rutas que ahora responden 404).

## Estado actual — 2026-12-03: corrección de tres hallazgos de la fase 5 en la web del dueño

Solicitud del propietario: «Sí, corrígelos» (hallazgos de la fase 5 de flotilla). Rama `docs/fleet-phase5-journey` desde `QA`: commit aee8973, subido; PR 56 hacia `QA` (https://github.com/zorgoluis/mandaria-frontend/pull/56), abierto sin fusionar. Versión del paquete sin cambio (1.13.0).

Cambios:
- Franja del proveedor (`src/fleet/gate.tsx`): ahora dice «Modo de operación: El dueño toma y asigna · Consultado: <fecha>». Ya no muestra el valor técnico del modo ni la revisión, y «Última actualización» pasó a «Consultado» porque la hora es la de la consulta. Los nombres de los modos se comparten con el panel de SUPER_ADMIN (`src/fleet/mode-names.ts`).
- «Salidas de flotilla» (`src/fleet-exit/pages.tsx`): «Inicio de afiliación», «Solicitada» y «Completada» usan el formato de fecha común en lugar de ISO.
- Ficha del conductor (`src/fleet/spending.tsx`): con la flotilla en toma directa (`DRIVER_TAKE`) el interruptor de gasto se sustituye por una explicación (cada toma se cubre con créditos de la flotilla; para cortar el gasto, suspender o dar de baja) y no se consulta la autorización. Corresponde a la decisión D10 del contrato de flotilla 2.0.0. En los demás modos el panel no cambia.
- Baja del conductor (`src/fleet-exit/commands.tsx`): cuando la consulta de afiliación responde 404 porque el conductor ya salió, se informa «La desvinculación se completó: el conductor ya no pertenece a esta flotilla. Tu sesión sigue vigente.» (o «No hay una afiliación vigente…» si no hay recibo en pantalla). «El acceso cambió… reautentica» queda sólo para 401, 403 y 404 de otras consultas. Los datos privados se siguen retirando igual.

Verificaciones de esta tarea: en `VERIFICATION.md`. No se revisó en navegador ni a 1440/820/390; son cambios de texto y de una rama condicional, cubiertos con pruebas de componentes.

Pendientes: «Solicitada» en el enlace «Ver salida» y la fecha de los avisos siguen en ISO (no estaban entre los hallazgos); revisión visual; sesión de SUPER_ADMIN y carga de archivos desde la web.

## Estado actual — 2026-12-02: fase 5 de flotilla, recorrido conjunto con la web del dueño (sin cambios de código)

Solicitud: fase 5 del contrato de flotilla 2.0.0 (recorrido conjunto). Rama `docs/fleet-phase5-journey` desde `QA` (dac592c, con los PR 54 y 55 fusionados), sin commit. Detalle del entorno y de los pasos en la bitácora y `VERIFICATION.md` del backend.

Recorrido en esta web, como dueño (PROVIDER_ADMIN) de una flotilla sintética contra una instancia local aislada: activación de cuenta por invitación, inicio de sesión, invitación de conductor, alta de unidad, activación y emparejamiento del conductor, analítico (antes y después de la baja) y baja del conductor desde «Salidas de flotilla». Todo PASS.

Hallazgos en esta web (no corregidos):
- Franja del proveedor: «Modo: ADMIN_DISPATCH · Revisión 0» sin traducir, y «Última actualización» con la hora de la consulta aunque el modo nunca cambió.
- «Salidas de flotilla»: «Inicio de afiliación» en formato ISO.
- Ficha del conductor: el panel «Gasto con créditos de la flotilla» sigue visible con la flotilla en toma directa y dice «Revocado», pero la toma directa no lo consulta.
- Tras aplicar la baja, junto al recibo `APPLIED` aparece «El acceso cambió… reautentica la misma cuenta» aunque la sesión del dueño sigue válida.

No ejecutado: la web como SUPER_ADMIN (incluido el panel «Modo de operación de la flotilla»), carga de imágenes documentales desde la web, revisión a 1440/820/390 y pruebas automáticas (no hubo cambios).

## Estado actual — 2026-12-02: modo de operación de la flotilla en la ficha del proveedor (SUPER_ADMIN), en PR hacia QA

Solicitud: pantalla de administración general para cambiar el modo de operación de una flotilla (contrato de flotilla 2.0.0 del backend). Sin ella no se podía pasar una flotilla a `DRIVER_TAKE` desde la web. Rama `feat/admin-fleet-operation-mode` desde `QA`: commit fab76b9, subido; PR 55 hacia `QA` (https://github.com/zorgoluis/mandaria-frontend/pull/55), abierto sin fusionar. La rama incorpora `QA` con el PR 54 (`feat/fleet-owner-web`) ya fusionado; el conflicto en esta bitácora y en `VERIFICATION.md` se resolvió conservando ambas entradas.

Cambios:
- Panel «Modo de operación de la flotilla» (`src/fleet/admin-mode.tsx`) en la ficha del proveedor (`/providers/:id`), sólo para proveedores `FLEET` y sólo para SUPER_ADMIN. Muestra el modo actual, el último cambio y el trabajo en curso (servicios reclamados, asignaciones activas, incidencias abiertas), y un botón por cada transición que el servidor declara en `allowedModes`. No calcula transiciones por su cuenta.
- Cada cambio pide confirmación con sus consecuencias. La de «Activar toma directa» advierte que habilita la baja de conductores por el dueño y la salida voluntaria, que no se pueden deshacer.
- Envía `PUT /admin/providers/:id/fleet-operation-mode` con `requestId` nuevo, la `expectedRevision` leída (cadena, sin pasar por número) y el modo. Tras aceptar o rechazar vuelve a leer el estado.
- Mensajes propios para `DRIVER_BUSY`, `PROVIDER_MODE_CHANGED`, `REVISION_CONFLICT` y `FLEET_OPERATION_FORBIDDEN` en este panel; el texto general de `DRIVER_BUSY` (asignación) no cambió.
- Depende de la ruta nueva del backend `GET /admin/providers/:id/fleet-operation-mode` (zorgoluis/mandaria-backend#74, sin fusionar). Con un backend sin esa ruta el panel muestra el error de lectura y no ofrece cambios.

Verificaciones NUEVAS: lint, `typecheck:test` y build PASS; suite completa 2011/2011. No se revisó en navegador a 1440/820/390 ni contra un backend real.

Pendientes: revisión visual; fusionar primero el PR 74 del backend.

## Estado actual — 2026-12-02: gestión del dueño de flotilla (contrato de flotilla 2.0.0, fase 4)

Solicitud: «arranca la fase 4» del contrato `FLEET-UNIFIED-DRIVER-CONTRACT.md` del backend (baja, zonas heredadas en solo lectura, analítico; retirar «tomar y asignar» del dueño). Rama `feat/fleet-owner-web` desde `QA` (`917c5f8`), sin commit. Versión sin cambios (1.13.0).

Cambios:
- **Analítico del dueño**, pantalla nueva `/provider/analytics` («Analítico» en el menú del dueño): periodo, totales de la flotilla, tabla por conductor con «Ver viajes» y tabla por unidad. Consume `GET /provider/analytics/summary`, `/drivers`, `/drivers/:driverId/deliveries` y `/vehicles` (backend 1.19.0). Solo PROVIDER_ADMIN; un SUPER_ADMIN ve un aviso y no se llama a la API.
- **Baja y reactivación de unidad** en la ficha del vehículo, solo para el dueño: «Dar de baja la unidad» (unidad activa) y «Reactivar la unidad» (unidad inactiva), con confirmación que explica el fin del emparejamiento. Usa `POST /provider/vehicles/:vehicleId/deactivate` y `/activate`. El selector «Cambiar estado» se conserva.
- **Menú del dueño**: vuelven «Repartidores», «Vehículos», «Salidas de flotilla» y «Envíos de mi flotilla». Estaban ocultos para todos los roles desde la decisión de operar solo independientes (entrada de octubre, «Flotilla/salida/invitaciones se ocultan de navegación»). Para SUPER_ADMIN el menú no cambia; «Asistencia y conciliación» sigue oculta.
- **Baja de conductor**: ya existía (`/fleet-exits`, «Consultar afiliación y salida de flotilla» en la ficha del repartidor). Solo cambian los textos de `FEATURE_DISABLED` y `FLEET_EXIT_DISABLED`: el backend ahora la permite únicamente con la flotilla en toma directa.

Sin cambios porque ya se cumplían: las zonas del dueño son de solo lectura (`MyCoverage` en «Mi proveedor»); «tomar y asignar» ya se deshabilita cuando la flotilla está en `DRIVER_TAKE` o `PAUSED` (`fleet/permissions.ts`) y «Servicios» muestra entonces solo el historial.

No hecho:
- No hay pantalla para que SUPER_ADMIN cambie el modo de operación de una flotilla (`PUT /admin/providers/:id/fleet-operation-mode`); hoy solo se puede por API.
- No se ocultan por defecto las unidades inactivas en la lista de vehículos.

Verificaciones NUEVAS: lint, `typecheck:test`, build y Prettier de los archivos tocados PASS; suite completa 2016/2016 en 102 archivos (9 pruebas nuevas: 5 del analítico y 4 de baja de unidad; ajustada la prueba de navegación del dueño). No se revisó en navegador a 1440/820/390 ni contra un backend real.

Pendientes: commit, push y PR cuando el propietario lo pida; revisión visual; recorrido conjunto (fase 5).

## Estado actual — 2026-11-30: «Comprar» sin regreso — reintento y cierre «No entregado» en administración

Solicitud: la web de administración debía poder operar la decisión 13 del propietario (backend PR #64, `PURCHASE_NO_RETURN_ENABLED`, apagado). Rama `feat/admin-comprar-no-return` desde `main` (`8b5021e`).

Cambios:
- En «Resolver con confirmación física» (incidencia de custodia, SUPER_ADMIN) hay dos resoluciones nuevas: «Reintentar entrega (segunda vuelta)» (`RETRY_DELIVERY`) y «Cerrar como no entregado» (`CLOSE_UNDELIVERED`). Sólo mandan `custodianConfirmed: true` además de los campos comunes, como exige #64.
- La API de administración no expone el flag. Las opciones nuevas aparecen sólo en un «Comprar» directo (`goods.paymentMode = COURIER_ADVANCE` e `integrationClientId = null`) ya recogido (fase PICKED_UP o posterior). Después se ajustan con lo que responde el servidor: con 409 `PURCHASE_RETURN_NOT_ALLOWED` desaparece la devolución y aparece un aviso; con 409 `PURCHASE_RESOLUTION_NOT_APPLICABLE`, o con el 400 de validación de un backend sin #64, desaparecen el reintento y el cierre; con `PURCHASE_RETRY_EXPIRED` o `_ALREADY_USED` desaparece sólo el reintento. Lo aprendido vive en memoria de la pestaña.
- El reintento pide marcar «El cliente pidió la segunda vuelta» (sólo en pantalla, no se envía). Explica que es por teléfono, un solo reintento dentro de 1 día desde la primera incidencia y que se cobra otra vez el envío como «Segunda vuelta», con el importe de la MQ aceptada (`deliveryQuote.amount`).
- El cierre explica: sin cobro, sin regreso a la tienda, acuerdo con el repartidor fuera del sistema y desactivación del cliente si fue broma.
- Errores 409 de #64 traducidos. La reconciliación de resoluciones perdidas reconoce los dos tipos nuevos: el reintento conserva la asignación ACTIVE y la custodia HELD con evento `RETRY`; el cierre se verifica como una devolución.
- «No entregado»: detalle de la solicitud (`CANCELLED` + `cancellationReason: UNDELIVERED`), detalle de la incidencia, progreso de ejecución y detalle del despacho. Para el detalle del despacho se lee la solicitud sólo si es un «Comprar» RETURNED. En el listado de despachos, un «Comprar» RETURNED dice «Devuelto o no entregado», porque la API del listado no los distingue. Nueva familia de badge `undelivered` (ámbar). El portal del cliente suma «No entregada».

Verificaciones NUEVAS: lint, `typecheck:test`, build, Prettier de los archivos tocados y diff-check PASS. Suite completa: 2007/2007 en 101 archivos, 26 pruebas nuevas. No se revisó en navegador a 1440/820/390 ni contra un backend real o con #64.

Pendientes: PR a `main`, revisión visual, y probar contra backend 1.18.0 con el flag encendido. Sugerido al backend: exponer en `adminDispatchView` el motivo de la solicitud o la resolución de cierre, para que el listado distinga «No entregado».

## Estado actual — 2026-11-30: pantalla del destino de avisos de mandaditos

Solicitud: crear en el admin la pantalla para registrar el destino de `mandadito.updated` y generar su secreto, que hasta ahora sólo se podía hacer con la API. Rama `feat/admin-mandaditos-webhook` desde `main` (`0a04ec5`).

Cambios:
- En el detalle de la integración, debajo del webhook B2B, hay un panel nuevo, «Avisos de mandaditos». Sólo lo ve SUPER_ADMIN.
- Reutiliza `WebhookSettings` y `SecretManager` con un canal `mandaditos` que llama a `/admin/integrations/:id/customer-delivery-webhook`. El panel registra la URL y los envíos, y genera o rota el secreto, que se muestra una sola vez.
- El panel avisa que `CUSTOMER_DELIVERY_WEBHOOKS_ENABLED` se enciende al final, y que en Coita Eats el secreto va en `MANDADITOS_WEBHOOK_SECRET`.
- El catálogo de permisos de credenciales suma `customers:link`, que el backend ya tenía. Sin ese permiso no se podía crear desde la web la credencial que Coita necesita para el vínculo.
- Nueva clase `.env-name` para que los nombres de variables partan en celular.

Verificaciones NUEVAS:
- lint, build, `typecheck:test` y la suite completa pasan: 1981/1981 pruebas en 100 archivos. Hay tres pruebas nuevas y se ajustó el catálogo de permisos.
- Se revisó en Chrome con HTTP sintético, sin backend ni cuentas, a 1440, 820 y 390 px: sin errores de consola ni desbordes horizontales. La generación del secreto se recorrió en los tres anchos.
- En la primera revisión, a 390 px la variable se salía del aviso; se corrigió y se volvió a revisar.
- No se probó contra el backend real.

Pendientes: PR a `main` y despliegue. Sin cambio de versión.

## Estado actual — 2026-11-27: Web 1.13.0 en QA

Solicitud: incrementar la versión por los cambios integrados en QA. Cambios: incremento menor 1.12.2 → 1.13.0 por el panel de reportes administrativos, paquete y ambas versiones raíz del lock sincronizados, etiqueta de administración y notas de entrega actualizadas. Entrega coordinada con backend 1.16.0; sin cambios en dependencias o comportamiento.

Verificaciones NUEVAS: build, lint y suite completa 1977/1977 en 100 archivos PASS sin fallos/omitidas; versiones y etiqueta en bundle consistentes, dependencias del lock sin cambios y diff-check PASS. Fetch confirmó QA local/remoto coincidentes antes del incremento. Las pruebas visuales e integración de reportes anteriores son históricas y no se repitieron. Resultado: incremento validado para publicación en QA. Pendientes operativos: migración backend 20261127000100_admin_reports y despliegue backend/Web; la versión no acredita activación del entorno.

## Estado actual — 2026-11-27: reportes publicados e integrados en QA

Resultado: rama codex/reportes-administracion publicada en origin; commit funcional b37d0f1. Merge explícito a QA 8c42ad3, publicado sin conflictos ni force push. Backend funcional f15da47 / merge 72c0746; Web funcional b37d0f1 / merge 8c42ad3. El árbol del merge coincide exactamente con su rama funcional; ambos repositorios quedaron limpios tras publicarlos.

Verificaciones NUEVAS: publicación normal aceptada por origin, comprobación del árbol integrado y estado de trabajo. Las pruebas registradas en la implementación anterior siguen siendo históricas; no hubo cambios funcionales posteriores ni repetición de suites durante esta publicación. Esta entrada cierra la solicitud de commit, push y merge a QA y conserva debajo las etapas previas. Pendiente operativo: aplicar 20261127000100_admin_reports y desplegar backend/Web. No se modificó main ni se ejecutó un despliegue o migración operativa.

## Estado actual — 2026-11-27: publicación de reportes e integración en QA

Solicitud: crear commits, publicar las ramas actuales e integrar los reportes administrativos en QA de backend y Web. Verificaciones NUEVAS de publicación: fetch origin, revisión de alcance e índice y diff-check; QA remoto continúa en la base de implementación. Se revisó el resultado guardado de la suite Web completa: 1977 aprobadas, sin fallos ni omitidas. Build, lint, tipos y 12 comprobaciones visuales son verificaciones históricas de implementación, no nuevas ejecuciones en esta publicación.

Se incluyen pantalla administrativa, pruebas, capturas sintéticas y documentación. Resultado de publicación y referencias se registrarán al confirmar los remotos. Pendiente operativo: aplicar la migración backend 20261127000100_admin_reports y desplegar backend/Web; la integración en Git no constituye un despliegue.

## Estado actual — 2026-11-27: reportes administrativos implementados y validados

Solicitud: usuario aprobó implementar el análisis de reportes completos. Rama codex/reportes-administracion desde QA. Cambios: acceso SUPER_ADMIN Reportes, rango inclusivo de hasta un año en México, filtros de zona/flotilla/tipo/conductor, gráficas de viajes/puntos/importes, ranking y perfiles con cero actividad, conexiones e inicios de sesión con cobertura explícita, exportación CSV de todas las páginas. Importes y puntos se mantienen separados; no se presenta utilidad neta. Backend añade rutas y migración, sin cambio de Driver ni variables.

Verificaciones NUEVAS: build/lint/typecheck:test PASS; suite completa FINAL 1977/1977 en 100 archivos, cero fallos/omitidas. Incluye 10 pruebas nuevas del módulo y control de ruta para PROVIDER_ADMIN. Chrome sintético:12/12 checks en1440/820/390; capturas inspeccionadas, tarjetas de conductores y etiquetas de gráfica legibles tras ajuste móvil. Evidencia en docs/checks/admin-reports-20261127/. No prueba Web contra backend real ni datos productivos; backend verificó sus rutas por separado con PostgreSQL local.

Incidencias resueltas: menú esperado actualizado con Reportes; una prueba previa de registro tenía una carrera entre mostrar código y finalizar la solicitud: se espera al botón habilitado antes de enviar. No cambio de producto de autenticación; se repitió toda la suite y pasó. Selectores visuales ajustados al texto compuesto de celdas; no se cuentan intentos fallidos como aceptación. Build conserva advertencia de bundles grandes; suites muestran avisos previos de mocks con datos indefinidos sin fallos finales.

Resultado: implementación local lista. README actualizado y evidencia sintética guardada. Pendientes operativos: aplicar migración backend20261127000100_admin_reports y desplegar backend/Web. Conexiones anteriores al registro no se reconstruyen. Sin commit, push, versión nueva, despliegue o configuración operativa.

## Estado actual — 2026-11-24: incremento de versión 1.12.2

Solicitud: incrementar la versión de parche y publicar en la rama actual `main`. Versión de 1.12.1 a 1.12.2. Verificaciones nuevas: Build de producción y comprobación de versión en paquete, lock y etiqueta de administración. Revisión del diff y del alcance del commit. El incremento reúne los cambios ya integrados. Pendiente la distribución o el despliegue.

## Estado actual — 2026-11-24: recargos publicados en la rama unificada

Commit funcional 3781669 publicado en origin/codex/recargos-horario-lluvia-manual. Rama local y remota coincidentes después del push; seguimiento configurado. Backend b0e424e, Web3781669 yDriver ecab99d reúnen la implementación y sus pruebas. Sin integración en QA/main ni despliegue nuevo; el entorno local previamente activado no se modificó.

## 2026-11-24 — Commit y push de lluvia automática

Solicitud: commitear y publicar en las ramas actuales de backend, Web y Driver. Verificaciones NUEVAS: lectura de continuidad, fetch origin, selección explícita de archivos, contraste SHA256 con evidencia probada, revisión de ausencia de credenciales en archivos seleccionados, diff-check del índice, push normal y coincidencia HEAD/ls-remote. 9 huellas de fuentes; las 1966 pruebas,27 escenarios sintéticos y5 comprobaciones de navegador local corresponden a implementación. No se repitieron suites en esta publicación al mantenerse las fuentes probadas.

Resultado: publicación funcional completada sin conflictos ni force push. Claves, .env, configuración/credenciales locales, temporales y artefactos privados quedaron fuera de Git. Esta entrada registra la publicación; las menciones inferiores sin commit/push describen etapas históricas. Pendientes: integración en ramas destino y despliegue fuera de local mediante tarea posterior.

## Estado histórico — 2026-11-24: recargos automáticos de lluvia

Rama codex/recargos-horario-lluvia-manual; lluvia automática configurable y Web local activa en http://127.0.0.1:5173 contra backend aislado127.0.0.1:3010. Validación nueva completa. Sin push/QA/producción.

## 2026-11-24 — Lluvia automática configurable y validación local

Solicitud: completar el precio con horario y lluvia, configurar desde administración y verificar el total hasta Driver. Cambios Web: nuevo tipo AUTOMATIC_RAIN con monto/zona/motivo, sin horario/vencimiento, estado condicionado a lluvia, desactivación existente; explica máximo manual/automático y ausencia de recargo cuando no hay lectura vigente. Monitoreo acepta WEATHER_MONITORING y avisa que sólo una regla explícita activa recargos.

Verificaciones NUEVAS:30/30 focalizadas,1966/1966 suite completa99 archivos; build/lint/typecheck:test PASS. Chrome HTTP sintético:15 escenarios de recargos y12 de monitoreo,1440/820/390, capturas1440/390 revisadas. Navegador contra backend local real:5 comprobaciones login/reglas/horario/atribución/aviso PASS; sin capturas ni contenido meteorológico persistido. Logs y evidencia en docs/checks/automatic-rain-20261124.json. Sin suite de Android en este repo; backend y Driver registran sus resultados por separado. Sin commit/push ni QA/producción.

## Estado histórico — 2026-11-24: recargos y piloto reunidos

Rama de trabajo única: codex/recargos-horario-lluvia-manual. Incluye recargos por horario, lluvia manual con vencimiento y piloto informativo Google Weather por zona. Cambio local conservando todas las fuentes probadas; sin push ni despliegue. La rama del piloto queda como referencia de origen, sin cambios exclusivos.

## 2026-11-24 — Consolidación de ambas etapas en la rama de recargos

Solicitud: reunir el piloto Google Weather con recargos por horario y lluvia manual por ser una misma actividad. Web: ambas ramas tenían el mismo HEAD y el piloto estaba sin commit; se trasladó íntegramente el trabajo local a codex/recargos-horario-lluvia-manual, sin divergencia ni resolución de conflictos. Ambas etapas se registran juntas en esa rama local. No cambia el comportamiento: Google Weather sigue informativo y sin cobro automático.

Verificaciones NUEVAS: comparación de referencias y huellas antes/después del cambio de rama, contraste con evidencia probada, revisión del conjunto de archivos y diff-check. 13 archivos locales preservados byte a byte al cambiar de rama; 9 huellas coinciden con las fuentes validadas. Se conservan build/lint y1964 pruebas de implementación, además de16 componentes y12 escenarios de navegador reejecutados en la tarea anterior. No se repitieron suites por este cambio de rama/documentación. Sin push, integración en QA/main, migración operativa, activación Google ni despliegue.

## Estado histórico — 2026-11-24: piloto de lluvia Google Weather

Rama local `codex/piloto-lluvia-google-weather` desde recargos publicados. Pantalla y menú SUPER_ADMIN **Piloto de lluvia** (`/weather-pilot`): configurar punto y habilitación por zona con motivo; consultar lluvia/sin lluvia/desconocido, caducidad y fallos. La selección de puntos se valida definitivamente en backend. No modifica recargos ni cotizaciones.

## 2026-11-24 — Segunda etapa: piloto meteorológico sin cobro

Solicitud: implementar Google Weather por zona sin cobro automático, coordinar agentes y probar. Cambios Web: cliente tipado GET/PUT, pantalla protegida y formulario de coordenadas con seis decimales; estado servidor deshabilitado y zona inactiva; renovación de listado cada 30 s sin forzar llamadas Google; caducidad basada en serverTime más reloj monotónico, incluyendo la latencia de recepción; lectura eliminada de estado al vencer, ocultar página y desmontar. No React Query cache para datos meteorológicos, localStorage, sessionStorage, exportación ni historial. Configuración incierta no reenvía; nueva configuración invalida respuestas anteriores. Atribución Google Maps y texto fuente junto al dato; se advierte que un punto no representa certeza de lluvia en toda la zona.

Verificaciones NUEVAS finales: 16/16 pruebas focalizadas PASS; suite completa 1964/1964 PASS en 99 archivos (137.83 s); build, tipos, lint, formato y diff-check PASS. Chrome con API simulada: 12/12 PASS a 1440/820/390, capturas revisadas sin desborde; servidor y navegador cerrados. Evidencia: `test-results/weather-pilot-all-final.log` y `test-results/weather-pilot/1795502997848/report.json`; manifiesto de fuentes en `docs/checks/weather-pilot-20261124.json`. Pase previo completo 1963/1963 PASS antes de añadir la regresión que incluye latencia de recepción en la caducidad; piloto y permisos/menú 70/70 en pase anterior de dos suites. Incidencia inicial: un helper de prueba intentó inspeccionar dato undefined de otra query; corregido. Mejorada alineación del checkbox tras revisión visual y recorrido completo repetido.

Sin Google real, datos operativos, backend real desde navegador, Android, meteorología automática facturable activada, versión, commit/push ni despliegue. Historial conservado.

## Estado histórico — 2026-11-24: recargos publicados en Git

Implementación Web publicada en origin/codex/recargos-horario-lluvia-manual, commit aa4646a. Push normal y coincidencia HEAD/remoto confirmados mediante ls-remote; seguimiento remoto configurado. Backend b8ca073 y Web aa4646a contienen la etapa1 coordinada. Sin integración nueva en QA/main ni despliegue.

## 2026-11-24 — Commit y push autorizados de recargos

Solicitud: publicar los cambios de recargos en backend y Web en la rama indicada. Cambios: commit funcional aa4646a y registro documental de publicación. Verificaciones NUEVAS: lectura de continuidad, fetch, revisión de selección/diff/índice, diff-check y comparación HEAD/ls-remote; sin force push. Backend: 24 huellas de fuentes coinciden con la evidencia de implementación. Se conservan las pruebas anteriores (backend999 unitarias y285 E2E; Web1948 y12 escenarios Chrome simulados), sin atribuir una nueva ejecución en esta publicación. Resultado: implementación publicada; esta entrada actualiza su continuidad.

Pendientes operativos: migración backend antes del despliegue y entrega a ramas de destino mediante instrucción posterior. El exportador documental B2B conserva su bloqueo previo de prosa preparationMinutes. No nuevas pruebas funcionales, cambios de producto, versión, configuración, DB, Docker ni despliegue en esta tarea. Las menciones inferiores sin commit/push describen etapas históricas.

## Estado histórico — 2026-11-24: recargos por horario y lluvia manual

Rama local `codex/recargos-horario-lluvia-manual`, desde QA limpio. Implementada administración SUPER_ADMIN en `/pricing-surcharges`: listado paginado por zona, creación de horario (días, zona horaria IANA, inicio/fin) o lluvia manual (vencimiento obligatorio), y desactivación con motivo. API backend coordinada en la misma tarea. Sin meteorología automática, comisiones, cambios Driver, versión, commit/push ni despliegue.

## 2026-11-24 — Administración de recargos: implementación y pruebas

Solicitud: implementar únicamente la primera etapa y ejecutar pruebas mediante agentes. Cambios: página y enlace de menú protegidos; cliente tipado; formulario de moneda heredada de zona y entrega local; horario nocturno con días de inicio explícitos; vencimiento ingresado en hora del dispositivo y enviado ISO; estados programado/vigente/vencido/desactivado; reglas superpuestas explicadas como máximo por concepto y suma horario+lluvia. Se conservan importes ya cotizados. Crear no reenvía automáticamente ante respuesta incierta; exige consultar listado. Modificar una regla consiste en desactivar y crear otra.

Verificaciones NUEVAS: 12/12 pruebas de UI, build, lint y tipos de pruebas PASS; Chrome con HTTP simulado 12/12 a 1440/820/390, capturas revisadas sin desborde, auxiliares cerrados. Ejecutor `scripts/verify-pricing-surcharges.mjs`, evidencia `test-results/pricing-surcharges/1795500690605/report.json`. Suite completa final: 1948/1948 PASS en 98 archivos, sin fallos ni omitidas (131.36 s), tras actualizar la expectativa del menú. No representa una aceptación contra API real.

Incidencias resueltas: faltaba localmente `heic-to/csp`; restaurado paquete 1.6.7 fijado en lock, integridad SHA512 verificada, sin modificar manifest/lock. Instalación offline inicial falló por metadatos de Playwright; no se alteró código ajeno. Lint inicial detectó helper exportado desde componente; separado en módulo de formato. Suite global inicial: 1947 PASS / 1 FAIL por expectativa de menú sin Recargos; actualizada y corrida completa final aprobada. Los intentos iniciales no cuentan como PASS. Historial anterior preservado.

## 2026-11-17 — Entrega Git de cuentas sin servicios

El usuario autorizó commit y push en las ramas actuales, sin despliegue. Web conserva chore/release-1.12.0 y versión 1.12.1; selección explícita de 13 archivos de esta función, sin artefactos ni credenciales. Suite completa nueva 1936/1936 en 97 archivos PASS; fuentes coincidentes con lint/build/tipos y visuales ya aprobados. Sin workflows/hooks/deployments en la revisión de GitHub de Web. Backend selecciona sus cambios preservando trabajo ajeno. La revisión Git que contiene esta entrada identifica la entrega; despliegue y migración compartida siguen pendientes. [Evidencia del commit](docs/UNUSED-DRIVER-ACCOUNTS-WEB-20261117.md).

## 2026-11-17 — Cuentas de conductor sin servicios: listado y baja lógica

Solicitud: listar usuarios conductor sin actividad en Independientes y permitir baja lógica, coordinando agentes. El usuario definió sin actividad como «nunca han tomado ni realizado un servicio». Implementados listado paginado/búsqueda/filtro de acceso y confirmación individual con motivo; incluye registros incompletos, excluye historial de cualquier participación e invitados/flotilla. Backend revalida bajo bloqueo compartido con TAKE, revoca acceso y conserva recursos/historial; recibo/auditoría persistentes en migración aditiva. Web sólo confirma respuesta del servidor y consulta por GET ante incertidumbre, sin reenvío automático.

Resultado: Web 102/102 pruebas focalizadas, tipos/lint/build y navegador simulado 18/18 a 1440/820/390 PASS. Backend 8/8 grupos HTTP/Nest/PostgreSQL reales, migración, tipos/lint focalizados y cierre propio PASS; ambos órdenes de carrera con TAKE comprobados. Intentos fallidos de preparación/expectativa del test preservados. Sin repetir la aceptación cX5fBG, sin versión/commit/push/despliegue ni bajas reales. Pendiente incorporación coordinada del contrato/migración en un despliegue autorizado. [Handoff](docs/UNUSED-DRIVER-ACCOUNTS-WEB-20261117.md).

## 2026-11-16 — Web 1.12.1: entrega de unidades inactivas

Nueva autorización explícita para incremento patch, commit y push normal en la rama actual chore/release-1.12.0. Package/lock y etiqueta sincronizados a 1.12.1; DOCUMENTARY, caché separada y recuperación conservan identidad/unidad/historial. Entrega compatible coordinada con backend 1.15.1. Sin despliegue, tag ni reapertura del ensayo cX5fBG cerrado.

Verificaciones nuevas: lint, build, tipos y suite completa 1902/1902 (95 archivos) PASS; Chrome simulado 18/18 a 1440/820/390 PASS. Historial previo y fallos de infraestructura conservados, sin convertir corridas interrumpidas en PASS. Revisión de GitHub sin workflows/hooks/deployments y selección explícita de archivos del alcance. [Handoff 1.12.1](docs/ONBOARDING-INACTIVE-WEB-1.12.1.md).

## 2026-11-16 — Cierre de continuidad de la aceptación conjunta

Manifiesto conjunto actualizado a PASS/CLOSED con huellas de evidencia. Coordinación confirmó backend apagado y ordenó detener la preparación de commit/push: no hubo escrituras Git; rama chore/release-1.12.0 y HEAD e47fb8b conservados. Build y tipos adicionales completados; lint y suite global iniciados se interrumpieron sin atribuirles PASS. Cambios locales intactos, sin despliegue. Detalles en [informe conjunto](docs/ONBOARDING-JOINT-WEB-20261116.md).

## 2026-11-16 — Aceptación Web contra Nest/PostgreSQL reales

Sesión nueva READY del coordinador, API39043/Web43591. Login, guardado y reentrada por UI conservaron UUID/fotos; un único submit dejó identidad/unidad en SUBMITTED revisiones12/6 y el conductor OFFLINE. Cuenta mixta consultada sin modificaciones:1 ACTIVE+2 INACTIVE e históricos REJECTED/WITHDRAWN/APPROVED. Web observó AVAILABLE/READY y OFFLINE/OFF después de las acciones de Driver. Logout/contextos finales y servidor Web propio cerrados; backend queda al coordinador.

Se conserva el fallo inicial de observación OFFLINE fuera de ventana y el fallo del validador de POST de consulta de imágenes, corregido sólo en harness y auditado sin replay; nuevas lecturas reales confirmaron el resultado. Sin cambios de producto, backend, versión, configuración, commit/push ni despliegue. [Informe y evidencia real](docs/ONBOARDING-JOINT-WEB-20261116.md).

## 2026-11-16 — Preparación de aceptación conjunta real

Preparado harness Web sobre build real, sin interceptar API, para la sesión sintética nueva Nest/PostgreSQL WSL del coordinador. Modos de alta/continuación/presentación, consulta mixta y observación de recepción sin CONNECT desde Web. Handoff backend todavía PREPARING; se espera mensaje explícito READY antes de login. Sin credenciales leídas ni aceptación real ejecutada. Producto y configuración real conservados. [Requisitos y ejecución](docs/ONBOARDING-JOINT-WEB-20261116.md).

## 2026-11-16 — Vista documental para unidades inactivas

Implementado localmente sobre chore/release-1.12.0/e47fb8b: alta, continuación, avance de Mi cuenta, observador de layout, recuperación de creación y catálogo de baja piden DOCUMENTARY explícitamente. Vista tipada y clave de caché separada; una respuesta de otra vista falla sin fallback. Se conservan UUID, revisiones, historial y autorización de recepción independiente del catálogo.

287/287 pruebas focalizadas y Chrome con HTTP simulado 18/18 a 1440/820/390; incluye INACTIVE/DRAFT, guardar/reentrar, presentar, resultados históricos y refetch tardío. Backend sólo leído, clúster sin arrancar, Web 1.12.0 intacta. Sin commit/push ni despliegue de esta implementación. [Contrato, archivos, pruebas y límites](docs/ONBOARDING-DOCUMENTARY-WEB-20261116.md).

## 2026-11-14 — Versión Web 1.12.0

Rama chore/release-1.12.0 desde QA dfcd56f, sin commit. La versión estaba en 1.11.0 desde el 24-oct (19d30bc); desde entonces QA suma 48 commits (27 feat, 8 fix), todos aditivos, por lo que corresponde una versión menor. Cambian `package.json` y `package-lock.json` (con `npm version --no-git-tag-version`, sin tag), la etiqueta del menú lateral de V1.10 a V1.12 (estaba desactualizada) y la nota de release en el README. Las funciones de conductores requieren el backend 1.15.0 (rama chore/release-1.15.0 de la sesión backend). Sin cambios de comportamiento ni despliegue.
## 2026-11-14 — Conductores conectados en el dashboard de admin

Misma rama fix/admin-review-table-layout, sin commit. Consume el backend 4ecf129 (feat/admin-independent-driver-search, local, sin push): GET /admin/drivers/availability-summary, sólo SUPER_ADMIN, agregación global. Conectado = disponibilidad declarada AVAILABLE o BUSY; no hay heartbeat. Población: User activo, sin baja, Driver ACTIVE, flotilla con proveedor activo o independiente aprobado. Los no operativos van en `excluded` y nunca cuentan como conectados ni desconectados; un independiente con turno de ofertas vencido cuenta como desconectado (`expiredConnections`).

Panel «Conductores ahora» en el dashboard, bajo «Pendientes de decisión». Muestra conectados (disponibles y en servicio), no conectados (con turnos vencidos), el desglose de flotilla e independientes y los que quedan fuera del conteo. Se refresca cada 30 s, indica la hora del dato y la fuente («según la disponibilidad que declara cada conductor»). Con un backend sin la ruta muestra aviso de versión. Estilos propios en driver-availability.css: dos columnas y una en celular.
## 2026-11-14 — Analítico e historial en Mi perfil del conductor

Misma rama fix/admin-review-table-layout, sin commit. Consume el backend e5e7c63 (feat/admin-independent-driver-search, local, sin push): GET /driver/activity/analytics y /deliveries, sólo rol DRIVER, con el Driver de la sesión y las mismas reglas que admin. Para el conductor, `dispatchStatus` es null si el servicio siguió con otro ejecutor; `deliveryFee` nunca es null porque el portal ya muestra el importe cotizado a independientes y flotilla.

- DriverActivity sirve a los dos casos: con driverId usa las rutas de admin; sin él, las del conductor. "Mi perfil" (/profile) lo muestra sólo al rol DRIVER.
- Vista del conductor: el MDR va sin enlace (el detalle es de admin) y la nota dice «no tu ganancia». Un importe ausente se muestra como «—» sólo por precaución.
- Historial de 8 a 6 columnas, también en la ficha de admin: zona bajo modalidad, placa bajo vehículo y cierre bajo la asignación; antes se cortaba a 1440.
## 2026-11-14 — Búsqueda por nombre en Independientes

Misma rama fix/admin-review-table-layout, sin commit. Consume el backend 9e92a92 (feat/admin-independent-driver-search, local, sin push): `search` en GET /admin/independent-drivers, de 1 a 100 caracteres tras recortar, sin distinguir mayúsculas ni acentos, `%` y `_` literales y combinable con status.

Campo «Buscar por nombre» (`.search`) junto al filtro de estado. Espera 300 ms, vuelve a la página 1 y se guarda en la URL (`q`); cambiar el estado conserva la búsqueda. Sin resultados nombra el término. Un backend sin `search` (400) muestra aviso de versión; el listado sin búsqueda no cambia.
## 2026-11-14 — Tabla de Revisión documental: diseño corregido

Rama fix/admin-review-table-layout desde QA f5542f4, sin commit. Causas: el área de la tabla mide 618 px a 1440 y el modo tarjetas empezaba bajo 620 px, por lo que el escritorio nunca veía tabla; `.review-table a` daba aspecto de botón a todo enlace, incluido el nombre del conductor; la tabla heredaba el `nowrap` global con columnas fijas y el texto se encimaba; en tarjetas, `1fr` no se encogía bajo la nota `nowrap` y desbordaba a 390 px (ya ocurría antes).

Cambios sólo en admin-review: tarjetas bajo 560 px; botón sólo en `.review-action`, nombre como enlace `.review-driver`; columnas 28/19/20 %, ajuste de texto y badge sin partir; tarjeta con `minmax(0, 1fr)`. Sin cambios de datos ni de comportamiento.
## 2026-11-14 — Analítico e historial de pedidos del conductor (SUPER_ADMIN)

Misma rama feat/admin-independent-verification-links, sin commit. Consume el backend 4f9f4bf (feat/admin-independent-verification-filters, local, sin push): GET /admin/drivers/:driverId/analytics y /deliveries, por Driver.id y días UTC.

- Ficha del independiente: periodo de 7, 30 o 90 días compartido por dos paneles. «Analítico» muestra entregados, tasa de entrega, asignación a entrega y días con actividad (StatCard), la gráfica diaria de entregados (una serie, color de marca, tooltip por barra) y el desglose por resultado con el importe cotizado. «Historial de pedidos» muestra la tabla de participaciones con enlace al MDR, resultado, modalidad, zona, importe, vehículo y fechas, con filtro por resultado y paginación.
- El importe se rotula como cotizado y nunca como ganancia: no hay registro de pago al conductor. Las métricas que el backend no calcula no se muestran.
- Backend sin las rutas: aviso de versión. DRIVER_NOT_FOUND se muestra como error.
- StatCard admite valor de texto y enlace opcional. Resultados en familias de color: in_progress azul, returned ámbar y transferred neutro (redesign.css y DESIGN-SYSTEM.md).

Pendiente: publicar el backend compatible y revisar a 1440/820/390 con datos reales.
## 2026-11-13 — Revisiones documentales vinculadas al independiente (SUPER_ADMIN)

Rama feat/admin-independent-verification-links desde QA f7ed11c, sin commit. Consume el contrato backend de feat/admin-independent-verification-filters (15db0c8, local, sin push): filtros independentProfileId/driverId en /admin/verification-cases, filas con subjectType/driverId/independentProfileId/driverName y scope.driverId sólo para SUPER_ADMIN.

- Detalle de revisión: LinkRow «Perfil del independiente» en el resumen lateral, sólo SUPER_ADMIN y ámbito independiente; identidad usa resourceId, unidad usa scope.driverId (sin él no enlaza). Flotilla y representante nunca enlazan.
- Ficha del independiente: panel «Revisiones documentales» filtrado por independentProfileId (no driverId, que también trae identidad de flotilla). Si alguna fila trae otro perfil se rechaza la página; backend sin el filtro (400) remite a la cola global.
- Cola de admin: tipo y nombre del conductor bajo cada revisión; el nombre enlaza a la ficha sólo si es independiente.
- Badge: submitted en familia ámbar y withdrawn en neutra (redesign.css y DESIGN-SYSTEM.md).

Pendiente: publicar backend compatible y revisar las pantallas a 1440/820/390 con datos reales.
## 2026-11-12 — Snapshot de dirección: actualización con QA y PR

Rama feat/prequote-stop-addresses (3b489fd) actualizada con merge de QA 0af444b, sin rebase ni push forzado. Código mezclado sin conflictos; sólo BITACORA y VERIFICATION, resueltas conservando todas las entradas en orden cronológico (las de QA del 23-oct en adelante arriba de la del 22-oct). Envío de stopAddresses sigue apagado por VITE_PREQUOTE_STOP_ADDRESSES hasta que el backend lo acepte. PR hacia QA; sin despliegue.
## 2026-11-07 — Entrega Git de recuperación de cargas y cupo

Commit y push autorizados por el propietario en las ramas actuales: Web feature/rediseno y backend QA. Incluye recuperación visible de operaciones pendientes en Web, cupo de imágenes VALIDATED, compatibilidad legacy, pruebas y continuidad. Revisión nueva: fuentes contrastadas con las doce huellas del manifiesto y ramas sincronizadas con origin antes de preparar los commits. Se reutilizan las pruebas de implementación ya documentadas (Web180, backend49, recorrido aislado y Chrome/WebKit); no se atribuye una nueva ejecución a esta entrega Git.

Sin despliegue, migración ni datos operativos. Artefactos locales ajenos de cuentas/VM excluidos. Las menciones inferiores «sin commit/push» describen la etapa anterior de implementación.

## 2026-11-07 — Recuperación de cupo tras cargas fallidas

Solicitud: corregir Web/backend y probar expedientes ya agotados, sin desplegar. Implementado cupo de diez imágenes VALIDATED vigentes; CREATED y REMOVED conservan historial sin consumirlo. Backend comprueba creación y confirmación bajo bloqueo; publica fileLimitMode=VALIDATED. Web conserva legacy si falta ese campo y permite nueva selección explícita en el asistente. Fallar al reemplazar no retira la imagen válida. Sin migración ni reparación de datos existentes.

Validación NUEVA: Web180 pruebas focalizadas (155 en tres archivos y25 en el pase final de uploads), backend49, tipos/builds/lint PASS. Nest/PostgreSQL/Chrome temporal:10 grupos de registro y6 de cupo PASS, incluidos expedientes antes agotados, concurrencia, replay, conservación y presentación final; clúster detenido. Chrome/WebKit táctil:8/8, diez fallos, refetch y recuperación sin duplicado. OpenAPI actualizado; no suite global ni teléfonos físicos. [Implementación, comandos y límites](docs/UPLOAD-QUOTA-RECOVERY.md) · [Evidencia](docs/upload-quota-recovery-evidence.json).

Sin commit/push, despliegue, variables, versión ni datos operativos. Publicar backend antes de Web cuando se autorice. Trabajo concurrente e historial inferior conservados.

## 2026-11-07 — Botón de carga bloqueado tras la vista previa móvil

Confirmado en el navegador: un selector CSS ocultaba el panel de recuperación del expediente cuando había una operación pendiente; «Cargar imagen» seguía bloqueado correctamente, pero no había acción visible para resolverlo. Se mantiene visible la consulta y se enlaza al aviso desde el formulario. Conserva foto seleccionada, protocolo de confirmación y controles del backend; sin ajuste de calidad ni eliminación de marcadores.

143/143 regresiones focalizadas, tipos de producto/pruebas y lint PASS. Chrome/WebKit con pantalla móvil y HTTP sintético8/8: refetch al regresar, ABSENT, cierre confirmado y COMPLETE_UPLOAD con respuesta perdida recuperado sin duplicar. [Continuidad y límites](docs/CAMERA-PHOTO-UPLOAD.md#seguimiento-botón-cargar-imagen-bloqueado-en-móvil). feature/rediseno, sin backend, commit/push ni despliegue de este seguimiento. Historial inferior conservado.

## 2026-11-06 — Entrega separada de la aceptación de reanudar registro

Revisados los dos scripts, capturas y manifiesto HTTP de la corrida 1793990706996. http.json coincide con el original: dos expedientes SUBMITTED, cinco adjuntos validados, un SUBMIT por expediente y cleanup confirmado. Nueva comprobación de sintaxis de ambos scripts y ESLint focalizado PASS; no nueva ejecución HTTP ni suite global. [Evidencia y límites](docs/evidence/account-resume-http-20261106/README.md).

Commit/push autorizado a QA sólo de esta aceptación, su helper/harness y continuidad. Cambios concurrentes de estilos/layout excluidos y preservados; Web 1.11.0 intacta, sin despliegue. El resultado HTTP inferior conserva su fecha, base e8e1886 y backend sintético 1.14.1.

## 2026-11-06 — Verificación global y entrega del detalle de independiente

Revisión del diff y verificación final aislada sobre e8e1886: 1818/1818 pruebas en 89 archivos (107,37 s), tipos/lint/build PASS. Primera suite en workspace también PASS (103,49 s); la copia aislada acredita sólo los siete archivos del rediseño, sin cambios simultáneos de estilos/layout ni harness de registro. Sin correcciones adicionales de producto ni cambios de permisos/timeouts. Aviso habitual del bundle Root 1265,13 kB. [Evidencia global y separación de alcance](docs/evidence/independent-detail-design-20261106/README.md#revisión-final-y-entrega-a-qa--2026-11-06).

Entrega Git autorizada a QA, versión 1.11.0 intacta; sin despliegue. Registro reanudable (evidencia HTTP, scripts y su entrada de continuidad) se conserva pendiente fuera de este commit, al igual que los cambios concurrentes del layout. Sin nueva ejecución HTTP/UI; historia inferior conservada.

## 2026-11-06 — Rediseño de Detalle de independiente

Contenido SUPER_ADMIN organizado en indicadores, habilitación/créditos/vehículos y columna de contacto/zonas/decisión. IDs copiables; motivo previo a suspender/rechazar, confirmación y errores del servidor conservados. Disponibilidad no se interpreta como conexión socket, ni falta de cuenta como saldo cero; teléfono privado mantiene su circuito. Menú y barra superior intactos.

175/175 pruebas focalizadas PASS; tipos, lint y build PASS. Chrome con API simulada a 1440/1000/390 px PASS, sin desbordamiento; selector de saldo ajustado al panel por la nueva repetición en el indicador. [Evidencia, capturas y límites](docs/evidence/independent-detail-design-20261106/README.md). No nueva suite global ni HTTP real. Cambios pendientes de reanudación del registro preservados. QA/1.11.0 sin commit/push ni despliegue; historial inferior conservado.

## 2026-11-06 — Reanudar desde Mi cuenta: HTTP/UI real aprobado

Nueva corrida 18:45:06Z–18:46:15Z sobre e8e1886, Chrome/Nest/PostgreSQL desechables. Cuenta creada por UI, términos aceptados, datos y dos fotos guardadas; logout y contextos de navegador nuevos recuperan el avance desde Mi cuenta sin duplicar vehículo o expedientes ni cambiar datos/revisiones. Teléfono requerido y fotos pendientes siguen bloqueando sus pasos. Tras completar cinco fotos, envío único por UI: dos SUBMITTED, un evento SUBMIT cada uno; Mi cuenta cambia a «Ver estado de mi solicitud» y lo conserva al volver a entrar. [Evidencia real, capturas, hashes y límites](docs/evidence/account-resume-http-20261106/README.md).

Sólo harness/helper nuevos; corregida la espera de menú lateral ausente en capturas del asistente, sin cambios de producto ni timeouts. Sintaxis/lint PASS. Backend efectivo 1.14.1 compilado en copia temporal de frontend, sin modificar sus fuentes o versión; Web permanece 1.11.0. Correo y almacenamiento locales sintéticos; no días transcurridos, producción o nueva suite global. Navegador/Web/Nest/almacenamiento/PostgreSQL propios detenidos. Sin backend/Driver, commit/push ni despliegue; historia conservada.
## 2026-11-06 — Revisión global y entrega de «Continuar mi registro»

Diff revisado en QA/base ab1d12e. Nueva suite global PASS a la primera: 1815/1815 pruebas en 88 archivos, 171,25 s. Tipos, lint y build PASS (código 0); aviso habitual Root 1260,66 kB. No hubo fallos que requirieran cambios de producto, configuración o timeouts. [Salidas y manifiesto final](docs/evidence/account-registration-20261106/README.md).

Se conserva el acceso al asistente, el avance guardado y la autoridad del backend; la tarjeta sólo consulta y distingue pendientes, borradores, enviados y aprobados. Capturas y prueba visual simulada anteriores preservadas, sin nueva ejecución HTTP real. Usuario autoriza commit/push de implementación, pruebas y evidencia a QA. Versión 1.11.0 intacta; sin backend/Driver ni despliegue. Historial inferior conservado.
## 2026-11-06 — Mi cuenta: continuar el registro guardado

Tarjeta DRIVER con «Continuar mi registro», resumen visual de correo, términos, Identidad y Unidad y estados distintos para borradores, revisión y aprobación. Lectura del onboarding por actor/entorno; errores no se presentan como datos faltantes. El enlace conserva el asistente y las validaciones actuales; no crea cuentas ni expedientes, no altera lo guardado y no añade autoguardado. Flotilla conserva consulta sin prometer presentación propia.

142/142 pruebas focalizadas PASS, tipos/lint/build PASS y Chrome simulado a 1280/390 px PASS. Texto final de borrador no supone faltantes desconocidos. [Evidencia, capturas y límites](docs/evidence/account-registration-20261106/README.md). Selector del harness documental actualizado, sin nueva ejecución HTTP real ni suite global. QA/1.11.0 intactos, sin backend/Driver, commit/push ni despliegue. Historia preservada.
## 2026-11-06 — Entrega Git de la verificación conjunta del contacto

Revisada y preparada para commit/push autorizado a QA la evidencia conjunta de 85be7a3 y 0d1a21f. Incluye las salidas registradas de 1806 pruebas, tipos, lint y build PASS, sin nuevas ejecuciones en esta revisión Git. Sólo documentación y continuidad; versión 1.11.0 y producto intactos, sin despliegue. Las entradas inferiores conservan el estado histórico previo a esta entrega.
## 2026-11-06 — Verificación conjunta de información y teléfono en QA

Verificados juntos 85be7a3 y 0d1a21f sobre HEAD 0d1a21f, Web 1.11.0. Nueva suite global PASS a la primera: 1806/1806 en 88 archivos, 133,70 s. Tipos, lint y build PASS (código 0); permanece el aviso conocido del chunk Root de 1256,74 kB. Sin fallos que requieran corrección ni cambios de producto, permisos, configuración o timeouts. [Comandos, salidas y manifiesto](docs/evidence/independent-contact-joint-20261106/README.md).

No se repitió HTTP/UI ni se arrancó backend: la aceptación real del informe anterior es histórica y conserva sus límites. Sólo evidencia y continuidad nuevas; backend/Driver y versión intactos. Sin commit/push ni despliegue. Historial preservado.
## 2026-11-06 — Entrega Git autorizada de la verificación HTTP del contacto

Revisados el harness, sus correcciones, el manifiesto HTTP PASS y las capturas enmascaradas. Usuario autoriza commit y push a QA. Se reutiliza la corrida real documentada de 16:45:26Z–16:46:08Z y su lint aprobado; la revisión Git sólo repite sintaxis y diff whitespace, no una nueva ejecución HTTP ni suite global. Chrome/Web/Nest/PostgreSQL propios constan detenidos. Versión 1.11.0 intacta, sin despliegue. Las entradas inferiores conservan los estados históricos anteriores a esta publicación.
## 2026-11-06 — HTTP real del teléfono declarado completado

El usuario autorizó una instancia desechable, superando el bloqueo de disponibilidad previo. Corrida final 2026-11-06T16:45:26.035Z–16:46:08.408Z: Nest/PostgreSQL aislados y Chrome real PASS. AVAILABLE/NOT_RECORDED/UNAVAILABLE, no-store, identidades distintas, 401/403/404, listado sin contacto, ficha SUPER_ADMIN, salida/reentrada, transiciones del fixture, 503 de recuperación y logout por UI. Capturas con teléfono enmascarado. Datos preparados sintéticamente, no onboarding ni edición por UI. [Manifiesto, resultados, correcciones y límites](docs/evidence/independent-contact-http-20261106/README.md).

Se añadió harness reproducible Web; fuentes backend compiladas en copia temporal con Prisma propio, sin modificar backend/Driver ni código de producto Web. Sintaxis y lint PASS; sin nueva suite global/tipos/build Web. Se corrigieron el cliente generado temporal y dos aserciones/sincronizaciones del harness; no se ampliaron timeouts ni relajaron permisos. Chrome, Vite, Nest y PostgreSQL propios detenidos. QA, versión 1.11.0, sin commit/push ni despliegue. Historial inferior conservado; HTTP real ya no está bloqueado para este recorrido aislado, sin acreditar producción o toda la matriz de retención/red.
## 2026-11-06 — Comprobación de prerrequisitos para HTTP real del contacto

Solicitud posterior a 85be7a3: completar HTTP local con datos sintéticos, sin modificar backend/Driver, versión ni publicar. Revisión nueva en sólo lectura de ADMIN-INDEPENDENT-CONTACT-HANDOFF-20261106.md, BITACORA backend y docs/checks/admin-independent-contact-20261106.json. El manifiesto registrado a 2026-11-06T16:16:43.6023438Z identifica run-HuU6QX y run-nXV7lg con clusterStopped=true; no suministra API activa ni fixtures/credenciales de aceptación Web. Esto acredita el estado documentado, no una comprobación de procesos actual.

HTTP real Web no ejecutado: falta URL local autorizada, manifiesto/build efectivo, referencias sintéticas para AVAILABLE/NOT_RECORDED/UNAVAILABLE y acceso privado para SUPER_ADMIN y roles negativos. Se solicitó al usuario esa referencia o autorización de arranque de una instancia desechable; la instrucción anterior prohíbe arrancar/reiniciar backend. No se sondearon puertos históricos, leyeron secretos, ejecutaron verificadores backend ni alteraron datos o procesos. Sin nuevas pruebas funcionales: las 1806 globales, 93 focalizadas y capturas simuladas anteriores siguen siendo históricas. El bloqueo HTTP permanece abierto; no se declara aceptación completa.
## 2026-11-06 — Entrega Git autorizada de información y contacto del independiente

Revisado el diff final de la ficha, contrato privado, pruebas y evidencia en QA. Usuario autoriza commit y push a la rama actual. Se conservan los resultados de la verificación anterior (1806 globales, 93 focalizadas, tipos/lint/build y Chrome simulado), sin atribuir una nueva ejecución a esta revisión Git. HTTP real continúa pendiente del entorno autorizado descrito en la evidencia. Versión 1.11.0 intacta; sin despliegue. Las entradas inferiores conservan los estados históricos anteriores a esta entrega.
## 2026-11-06 — Integración del teléfono declarado administrativo

Superado el bloqueo contractual de la entrada anterior: backend documenta declaredContact exclusivamente en GET administrativo por Driver.id. Web integra AVAILABLE, NOT_RECORDED, UNAVAILABLE y compatibilidad con respuesta antigua. El teléfono se mantiene fuera de QueryClient y persistencia; cancelación, aislamiento actor/conductor y sessionFence protegen navegación y respuestas tardías. Sin consulta alternativa de expedientes ni cambios del conductor.

Nueva suite global: 1806/1806 PASS en 88 archivos, 99,00 s; focalizadas 93/93. Tipos, lint y build PASS; se corrigió la separación del validador exigida por lint. Chrome con HTTP simulado PASS a 1280/390 px y capturas enmascaradas. HTTP real pendiente por falta de URL/build y fixtures de una instancia local autorizada; no se arrancó backend ni se atribuyeron sus pruebas a Web. [Contrato, comandos, evidencia y límites](docs/evidence/independent-contact-20261106/README.md). QA y versión 1.11.0 conservadas, sin commit/push ni despliegue.
## 2026-11-06 — Información de usuario en la ficha independiente

En QA, la ficha SUPER_ADMIN muestra nombre, correo, acceso activo/inactivo, identificadores distintos de usuario/conductor/perfil y fechas del perfil. Usa driver.user del GET /admin/drivers/:driverId/independent existente; respuestas antiguas sin user muestran «No disponible». Conserva habilitación, créditos, zonas y vehículos. Sin modificar versión, backend ni publicar.

Pendiente para completar el teléfono solicitado: independent-drivers.select.ts del backend sólo selecciona user.id/email/active. contactPhone pertenece a VerificationCase.data de identidad; el listado administrativo no admite filtro por conductor ni devuelve una referencia de expediente en este perfil. Se necesita una proyección administrativa autorizada con teléfono y referencia/procedencia del expediente, respetando restricciones documentales y ausencia de datos. No se recorren expedientes de otros usuarios ni se inventan campos/API. La pantalla distingue dato no expuesto de dato no registrado.

Validación local: 62/62 pruebas en driver-portal e independent-drivers-api con API simulada; tipos, lint y build PASS. La primera ejecución de Vitest falló al abrir un temporal del sandbox; repetición fuera de éste PASS. Sin aceptación HTTP real ni comprobación en producción. Aviso habitual de chunk grande.
## 2026-11-05 — Publicación autorizada del registro en QA

Solicitud: commit y push de la opción A y su diseño a la rama actual, con explicación de actualización en VM. Fetch nuevo: QA y origin/QA coinciden antes de la publicación; se revisa el diff y se seleccionan implementación, pruebas, documentación y evidencias sintéticas. Se reutilizan los resultados ya registrados (suite Web 1.773, revisión visual 165, tipos/lint/build y recorrido integrado final); no se atribuyen nuevas ejecuciones de pruebas a esta revisión Git. [Orden y requisitos para VM](docs/DRIVER-REGISTRATION-OPTION-A.md#actualización-en-vm). La autorización de Git no ejecuta el despliegue. Las entradas inferiores describen estados históricos anteriores al commit.

## 2026-11-05 — Diseño del registro de conductores

Rediseñadas las seis vistas de la opción A: entrada por correo, código, términos, datos, fotos y solicitud enviada. Identidad visual verde/crema, portada de escritorio, tarjetas móviles, pasos con estado, campos agrupados, consejos por documento y progreso de cargas. Estilos acotados al registro; conserva comandos y contrato backend. Pasaron 165 pruebas de las cuatro suites relacionadas, lint, tipos y build; recorrido real con Nest/PostgreSQL temporal y Chrome, incluidas recuperación y reanudación. Capturas de seis vistas en móvil/escritorio y comprobación de ancho a 320/390/768/1280 px en `docs/evidence/driver-registration-design-20261105`. Sin publicación.

## 2026-11-05 — Registro simplificado de conductores, opción A

Implementado en QA: correo y código de seis dígitos, acceso automático con la contraseña elegida, nombre precargado, asistente de aceptaciones/datos/fotos y envío conjunto de identidad y vehículo. Recupera el avance guardado y respuestas perdidas sin presentar dos veces. Web: 1.773/1.773 pruebas, tipos, lint y build PASS. Recorrido nuevo con Chrome/Nest/PostgreSQL temporal PASS; nueve grupos y capturas móvil/escritorio. Backend modificado de forma coordinada; requiere su migración y publicación antes de Web. [Contrato, evidencia y límites](docs/DRIVER-REGISTRATION-OPTION-A.md). Sin commit, push ni despliegue.

## 2026-11-04 — Permiso de lectura del código de entrega en Integraciones

Web 1.11.0 ofrece `deliveries:confirmation-code:read` junto a `deliveries:read` en Crear credencial. La casilla inicia desmarcada. Con API simulada se comprobó el POST con ambos permisos y con sólo lectura, la conservación de permisos existentes al cancelar y el rechazo de la creación en un único intento. Pasaron las 71 pruebas de `flows.test.tsx` e `integration-credentials-api.test.ts`, tipos, lint y build. Pendiente en la VM: publicar la Web y disponer de un backend desplegado que reconozca el permiso. Para consultar códigos de pedidos propios, Coita Eats necesita ambos permisos en su credencial.

## 2026-11-04 — Revisión documental y compatibilidad del listado en main

Se verificaron juntos el rediseño SUPER_ADMIN (`9e74505`) y la corrección del listado básico (`d4b583f`) en Web 1.11.0. La suite global completa pasó en la segunda corrida. El recorrido con 24 expedientes sintéticos confirmó filtros, paginación, conteos y pendientes contra la API local ampliada. La compatibilidad con la respuesta básica se comprobó en Vitest. [Evidencia conjunta](docs/evidence/admin-review-joint-20261104/README.md).

## 2026-11-04 — Identidad y Unidad verificadas juntas en main

Se verificaron `505ae52` y `b3591a7` en Web 1.11.0. La suite global, tipos, lint y build pasaron a la primera. Un nuevo recorrido desde Mi cuenta confirmó ambos expedientes en revisión tras volver a abrirlos como DRIVER. [Evidencia conjunta y capturas](docs/evidence/identity-unit-joint-20261104/README.md).

## 2026-11-04 — Presentación de Identidad y Unidad desde Mi cuenta

Un DRIVER sintético presentó ambos expedientes en Chromium contra Nest y PostgreSQL locales. Al volver a abrirlos se observaron en revisión, con cuatro imágenes en Identidad y una en Unidad. Se corrigieron la validación HTML del identificador de vehículo y los textos del resumen una vez enviado. [Evidencia HTTP/UI y reproducción](docs/evidence/driver-document-journey-20261104/README.md).

## 2026-11-04 — Guía de documentos para Identidad y Unidad

El repartidor puede identificar los datos pendientes, distinguir una carga incompleta de una imagen recibida y pasar a la confirmación cuando el expediente está listo. Para una unidad prestada, por ejemplo, la guía indica cómo completar la autorización aunque ya se haya recibido la tarjeta de circulación. Se actualizó el escenario visual de unidad propia para usar la política vigente. [Verificación y capturas](docs/evidence/identity-unit-guide-20261104/README.md).

## 2026-11-04 — Verificación conjunta de Mi verificación documental y código de entrega

En `main` se verificaron juntos `dd39ff3` y `9fa1c06`. Se corrigió el fixture del cierre LEGACY del repartidor para declarar `NOT_REQUIRED` y se añadieron dos pruebas de bloqueo. La suite global pasó con 1.750 pruebas en 86 archivos. Tipos, lint y build aprobados. Los cambios locales de esta revisión se limitan a las pruebas y su documentación. [Ejecuciones y evidencia](docs/evidence/web-verification-delivery-joint-20261104/README.md).

## 2026-11-03 — MDR-000001: entrega observada como CUSTOMER por HTTP real

Verificación de lectura a 2026-11-04T05:32:18.085Z (23:32:18 CDMX del 3 de noviembre). Reserva DELIVERY-CODE-B2C-A09B99DCF2, API local42929/backend1.13.7 según manifiesto del responsable; Web4270/1.11.0. dispatch82770d25-8a2e-4adc-83bd-e6a253138785, assignment01e2f07c-1794-4449-94be-76a291e3b01d. No confundir con MDR-000001 histórico de octubre.

GET CUSTOMER /customer/delivery-requests/MDR-000001/status:200, DELIVERED, terminalOutcome DELIVERED y deliveredAt2026-11-04T05:30:40.031Z (23:30:40 CDMX), policy REQUIRED/method CODE_VERIFIED. GET detalle:200, status CREATED corresponde al recurso de solicitud; no sustituye el estado logístico de /status. UI real recargada como titular: Entregada/Entregada, Código de entrega verificado, servicio finalizado y sin control para consultar código. Cobro declarado60 MXN, conservado como declaración del conductor, no pago verificado.

[Evidencia HTTP sanitizada](docs/evidence/delivery-confirmation-web-20261103/customer-terminal-http.json) · [Captura terminal](docs/evidence/delivery-confirmation-web-20261103/customer-terminal.png) · [Informe](docs/DELIVERY-CONFIRMATION-CODE-WEB-20261103.md). En esta comprobación: cero consultas de código, cero envíos al canal y cero comandos de cierre. Sólo login CUSTOMER y lecturas; sin mutaciones logísticas, SQL, cambios de producto o backend/Driver. No se repitieron suites/tipos/lint/build: los188 tests y cuatro capturas simuladas inferiores son históricos, no evidencia HTTP nueva. No acredita conteo de eventos, ledger/reembolso, UI Android ni toda la matriz negativa.

Antecedente de coordinación: envío privado único a05:30:27.823Z, sin acuse ACCEPTED_FOR_UI confirmado; no reenviado. El resultado terminal se acredita ahora mediante lectura independiente, no mediante ese acuse. El bloqueo inicial de instancia queda superado sólo para este recorrido sintético; historial conservado. Sin versión, commit/push ni despliegue.

## 2026-11-03 — Código de entrega B2C y Driver Web

Integración local del contrato1.0.0: lectura CUSTOMER explícita y temporal/no-store; código string con ceros, sin persistencia/caché/URL. Metadatos REQUIRED/NOT_REQUIRED y CODE_VERIFIED/ADMIN_ASSISTED separados, históricos sin metadato legibles sin habilitar bypass. Driver detallado pide6dígitos ASCII al finalizar AT_DROPOFF, revalida asignación/revisión/permisos y conserva cobro/hitos. Recuperación DELIVER admite REJECTED por GET/close, respeta pausa y canStartNewAttempt, sin autoenvío ni cambiar cuerpo bajo una clave previa. TAKE/RELEASE no se amplían con ese estado. Legacy sólo cierra con NOT_REQUIRED explícito y relectura vigente.

Verificación nueva:188/188 pruebas en9 archivos,18.58 s; tipos tests/producto, lint global, build y diff whitespace PASS. Aviso conocido de chunk Root1216.98 kB. Chromium local con HTTP simulado:4 capturas1280/390 con código enmascarado, cero mutaciones; no UI Android ni HTTP Nest. [Informe y matriz](docs/DELIVERY-CONFIRMATION-CODE-WEB-20261103.md) · [Pruebas](docs/evidence/delivery-confirmation-web-20261103/tests.txt) · [Visual](docs/evidence/delivery-confirmation-web-20261103/visual.json). No suite global nueva; resultados backend del handoff no se atribuyen a Web.

HTTP real bloqueado por falta de instancia autorizada con build/flag/clave y fixtures dedicados confirmados para este contrato. No se usa la API previa de contraseñas como acreditación ni se reinicia/resembra/activa entorno. Web1.11.0 intacta sobre c7c1e8f. Sin backend/Driver nativo/Coita, datos reales, .env, Docker, versión, commit/push, despliegue ni mensajes externos. Historial preservado.

## 2026-11-03 — Entrega Git de política de contraseñas

Revisado el diff final de8–128, sus pruebas y evidencia. Usuario autoriza commit/push a main; origin/main coincide con base171c851. Se conservan los resultados verificados de232 pruebas focalizadas, tipos, lint y build PASS; no se reejecutan por esta operación Git. Login histórico, APIs y versión1.11.0 intactos. La aceptación HTTP real sigue pendiente por indisponibilidad local documentada; publicar código no acredita despliegue. Sin force, backend/Driver ni despliegue. Las entradas inferiores conservan el estado local anterior a esta entrega.

## 2026-11-03 — Contraseñas nuevas8–128

Política común aplicada a invitaciones, confirmación independiente y CUSTOMER REGISTER/RESET. Sin composición obligatoria, trim ni normalización; validación previa a API y texto exacto preservado. Login histórico y contraseña actual intactos. Conteo Unicode por puntos de código, HTML admite pares sustitutos sin relajar máximo128 lógico. Corregida presentación del error local en ambos tipos de formulario; confirmación y manejo de tokens existentes preservados. Selector del harness Web actualizado, sin ejecutarlo.

Verificación nueva:232/232 pruebas en5 archivos,29.70 s; tipos tests/producto, lint global y build PASS; aviso conocido Root1210.48 kB. Primera/segunda corrida223/230 y226/230 detectaron mensajes genéricos al validar; corregido con error local tipado sin ampliar timeouts. [Informe](docs/PASSWORD-POLICY-WEB-20261103.md) · [Pruebas](docs/evidence/password-policy-20261103/tests.txt). No suite global nueva. HTTP real bloqueado:37795 rechaza conexión; build efectivo no comprobado, sin reiniciar ni mutar entorno. Pruebas backend del handoff no se atribuyen a Web.

Web1.11.0 intacta sobre171c851; sin backend/Driver, datos reales, configuración, commit/push ni despliegue. Historia preservada.

## 2026-11-02 — Entrega Git de catálogo CASH/PICKUP

Usuario autoriza commit y push a main de la corrección local y evidencia previamente verificadas (66 pruebas focalizadas, tipos, lint y build PASS). Revisado diff sin cambios adicionales de producto; origin/main coincide con base e6c3fb6. Versión1.11.0 intacta. No se reejecutan pruebas por esta operación Git. Los estados «local/no publicado» de informes y manifiesto inferiores describen el momento de captura; publicación de código no acredita despliegue en VM, que permanece pendiente. Sin force ni operación de credenciales reales.

## 2026-11-02 — Catálogo administrativo CASH/PICKUP

Añadido deliveries:pickup-reference:write a src/types/api.ts; catálogo/tipo/selector local de12 scopes alineado mediante comparación independiente con fuentes backend1.13.7. Los11 previos se conservan, selección opt-in, payload exacto/vacío y expiración intactos. Listado y rotación existentes correctos, sin mutaciones automáticas ni cambios de permisos reales. Único cambio de producto: catálogo; pruebas ampliadas en flows e integration-credentials-api.

Nueva verificación focal:66/66 pruebas,2 archivos,21.80 s; tipos tests/producto, lint global y build PASS. Fallos iniciales de tests nuevos corregidos (Response reutilizada y selector de alertas ambiguo), sin tiempos relajados. Aviso conocido de chunk Root1210.22 kB. No suite global ni HTTP/UI real nuevo; resultados anteriores históricos. [Informe, comandos y límites](docs/CASH-PICKUP-SCOPES-WEB-20261102.md) · [Evidencia](docs/evidence/cash-pickup-scopes-20261102/tests.txt) · [Build/hash candidato](docs/evidence/cash-pickup-scopes-20261102/candidate.json).

Web1.11.0 intacta, base e6c3fb6. Candidato local Root-DxG0CmoV.js; pendiente publicación autorizada. VM no inspeccionada: ausencia de los otros cinco CASH requiere revisar build servido, ruta/rol y assets, no se explica sólo por PICKUP. Sin backend/móvil/Coita, secretos/.env, flags, credenciales reales, commit/push ni despliegue.

## 2026-10-31 — Verificación conjunta: Mis vehículos, Identidad y Unidad

Revisado el diff conjunto sobre main/d4bf431: diseño de Mis vehículos con datos/estados reales del servicio; identidad sin ciudad/emisor requeridos y conservación histórica; fechas de licencia/autorización sin hora visible y preservación del instante no editado; contrato OWNED=null sin comprobante y recuperación de recibos históricos. No se detectaron correcciones adicionales de producto necesarias. Web1.11.0 intacta; package.json/package-lock.json sin cambios.

Verificación nueva: `npm test` PASS **1681/1681,84/84 archivos,96.21 s**, sin pruebas omitidas ni cambios de timeouts/configuración. Primera corrida incompleta:82 archivos/1658 pruebas pasaron y dos workers terminaron con código3221226505 en dispatch y delivery-requests; no se contó como verde. Repetición de la misma suite completa sin tipos/lint/build concurrentes PASS; causa exacta del cierre nativo no determinada. Logs inicial y final conservados. `npx tsc -b`, `npm run typecheck:test`, `npm run lint`, `npm run build` y `git diff --check` PASS. Aviso conocido de chunk Root1210.19 kB. [Evidencia conjunta](docs/evidence/combined-documentary-20261031/tests.txt) · [Primer intento](docs/evidence/combined-documentary-20261031/tests-initial-worker-crash.txt) · [Build](docs/evidence/combined-documentary-20261031/build.txt).

Pruebas globales simuladas; capturas previas de Mis vehículos/Identidad conservadas, no reejecutadas ni atribuidas a HTTP real. Sigue pendiente aceptación real OWNED=null: última consulta local a37795 rechazó conexión; no se reinició entorno ni se modificó backend/Driver. Commit/push a origin/main autorizados por usuario para esta entrega; sin cambio de versión ni despliegue.

## 2026-10-31 — Unidad propia: contrato OWNED=null integrado

Web consume null explícito sin documento adicional y conserva bloqueo frente a OWNERSHIP_PROOF antiguo o contrato incompleto/malformado. Categorías y gates centralizados; bicicleta sin formulario vacío, tarjeta vigente para otros tipos, renta/préstamo intactos. CREATED histórico no se completa ni bloquea por sí solo; VALIDATED conserva consulta. Error CATEGORY_RETIRED explícito y recibos sin URL recuperables sin PUT, reintento automático ni nueva clave. Identidad opcional, fechas y Mis vehículos preservados.

Nueva verificación simulada: 158/158 pruebas en cinco archivos,9.85 s; tipos producto/tests, lint global y build PASS (aviso conocido Root1210.19 kB). Prueba nueva de error tuvo selector ambiguo en dos intentos; corregido sin relajar comportamiento ni tiempos. No suite global ni aceptación HTTP/UI real: GET a127.0.0.1:37795/api/v1/verification-requirements rechaza conexión fuera del sandbox. No se obtuvo build/contrato efectivo ni se reinició el entorno. Requiere instancia sintética autorizada actualizada y operativa para alta/presentación/aprobación por UI. [Informe y límites](docs/UNIT-OWNERSHIP-PROOF-REMOVAL-20261031.md) · [Pruebas](docs/evidence/unit-ownership-null-20261031/tests.txt). Fuentes backend consultadas en sólo lectura; sus pruebas no se atribuyen a Web. Sin versión,commit/push ni despliegue.

## 2026-10-31 — Unidad sin solicitud de comprobante de propiedad

Web retira OWNERSHIP_PROOF de nuevas cargas, instrucciones y checklist; conserva adjuntos históricos y su consulta autorizada. No ofrece completar cargas CREATED de ese tipo. Backend todavía lo exige para OWNED: presentación bloqueada explícitamente hasta actualizar contrato, sin solicitar documentos adicionales. Backend consultado en sólo lectura, sin cambios ni nueva ejecución HTTP.

Verificación focal nueva: 137/137 pruebas en cinco archivos, 10.14 s; tipos producto/tests, lint focal y build PASS. Aviso conocido de chunk Root1209.68 kB. Primer intento Vitest falló por temporales del sandbox; repetición fuera del sandbox PASS. No suite global ni aceptación HTTP en este turno. [Alcance y pendiente backend](docs/UNIT-OWNERSHIP-PROOF-REMOVAL-20261031.md) · [Evidencia](docs/evidence/unit-ownership-removal-20261031/tests.txt). Cambios pendientes de vehículos, fechas e identidad preservados. Sin versión, commit/push ni despliegue.
## 2026-10-31 — Identidad sin ciudad ni emisor: integración Web completada

Backend local comprobado en sólo lectura: reglas opcionales y preserveIdentityLegacyFields aplicado dentro de UPDATE_CASE. Handoff IDENTITY-OPTIONAL-LEGACY-FIELDS-HANDOFF-20261031 confirma conservación por omisión, rechazo de null/vacíos y hashes de comandos intactos. [Huellas de fuentes consultadas](docs/evidence/identity-optional-web-20261031/backend-sources.json). No se acredita despliegue ni nueva ejecución HTTP Web.

Web retira ciudad/emisor del formulario y de payloads nuevos; tipos opcionales, checklist sin ciudad y lectura de licencia sin separadores vacíos cuando falta emisor. Datos históricos presentes siguen visibles en consulta. No se modifican marcadores, cuerpos de intentos previos, recibos ni recuperación. Se conservan cambios pendientes de Mis vehículos y fechas sin hora.

Verificación nueva:134/134 pruebas en5 suites completas (verification-pages,verification-recovery,verification-service,verification-upload,onboarding-production),11.07 s. Incluye campos ausentes, payload omite incluso valores históricos, fixture original intacto, presentación sin campos legacy y consulta con/sin valores históricos. Tipos producto/tests, lint focal y build PASS; aviso conocido Root1209.26 kB. Visual identity-redesign PASS,8 capturas1280/320,HTTP simulado. [Tests](docs/evidence/identity-optional-web-20261031/tests.txt) · [Visual](docs/evidence/identity-optional-web-20261031/visual.json). Cifras backend del handoff no se atribuyen a Web. Sin versión,commit/push,backend/móvil ni despliegue.

## 2026-10-31 — Licencia con fecha y simplificación de identidad pendiente

Vencimiento de licencia solicita sólo fecha; hora interna al final del día local convertida a UTC. Fecha no modificada conserva timestamp histórico. Añadida explicación de emisor como autoridad expedidora. Ciudad y emisor no retirados: backend exige operatingCity y license.issuer no vacíos y devuelve VERIFICATION_DATA_INVALID400 al omitirlos. No se fabrican datos desde zonas ni se modifica backend. Contrato requerido en [IDENTITY-SIMPLIFICATION-20261031](docs/IDENTITY-SIMPLIFICATION-20261031.md).

Verificación:50/50 pruebas de verification-pages,9.08 s; tsc -b y lint de forms/test PASS. Resultado local:test-results/license-date-only-tests.txt. Cambios previos de Mis vehículos y vencimiento de unidad preservados. Sin versión,commit/push ni despliegue.

## 2026-10-31 — Vencimiento de autorización: sólo fecha

Formulario de unidad solicita fecha opcional sin hora. Al elegir una fecha nueva, Web fija23:59:59.999 en hora local del navegador y convierte a UTC para el contrato existente. Si la fecha no cambia, conserva el timestamp guardado para no extender ni reducir autorizaciones al editar otros datos. Licencia mantiene su comportamiento anterior.

Verificación:49/49 pruebas de verification-pages,9.91 s, incluidos fin de día y conservación exacta; tsc -b y lint de forms.tsx/verification-pages.test.tsx PASS. Resultado local:test-results/unit-date-only-tests.txt. Cambios pendientes de Mis vehículos preservados. Sin versión,commit/push ni despliegue.

## 2026-10-31 — Mis vehículos: diseño documental

Pantalla adaptada al estilo de Mi verificación y Zonas: cabecera, pestañas, resumen calculado desde GET /driver/vehicles, tarjetas con identificador/tipo/estado y detalles reales, actualización explícita y enlace al onboarding existente. Categoría vigente se presenta en la columna lateral conservando la misma guarda DriverPortal. Sin acciones nuevas de edición/activación ni cambios de validación, permisos o cliente API. Estados de carga/error/vacío separados; error no se presenta como cero vehículos. Menú sin Servicios/Mi servicio conservado.

Verificación nueva:51/51 pruebas en2 suites completas,21.60 s, comando node node_modules/vitest/vitest.mjs run src/test/driver-portal.test.tsx src/test/navigation-roles.test.tsx. tsc -b, tsc --project tsconfig.test.json, eslint de pages.tsx y driver-portal.test.tsx y vite build PASS (2430 módulos; aviso conocido Root1209.47 kB). Suite global anterior histórica, no reejecutada.

node scripts/verify-vehicles-redesign.mjs PASS:6 capturas1280/320, lista con estados ACTIVE/SUSPENDED, vacío,error confirmado con Reintentar, sin overflow/errores de página/mutaciones. HTTP simulado, no nueva aceptación backend. [Reporte](docs/evidence/vehicles-ui-20261031/report.json) · [Tests](docs/evidence/vehicles-ui-20261031/tests.txt). Sin versión,commit/push,backend ni despliegue.

## 2026-10-31 — Verificación conjunta de Zonas y navegación DRIVER

Diff revisado: Zonas y disponibilidad sin gestión nueva de turno ni feed/ofertas; Servicios y Mi servicio retirados del menú principal y PortalTabs del repartidor. Se conservan contratos, revisiones string, recuperación de intenciones y permisos de otros roles. No se elimina el acceso por rutas históricas. No fue necesario corregir código adicional.

Suite GLOBAL nueva **1647/1647 PASS,84 archivos,110.77 s**, sin fallos ni omisiones. Tipos producto/tests, lint global y build PASS. Aviso de bundle Root1206.22 kB conservado. Nueva ejecución visual sintética:6 capturas1280/320, sin errores,desbordamiento ni mutaciones; no acredita backend real. [Comandos y resultados](docs/evidence/reception-combined-20261031/verification.json) · [Global](docs/evidence/reception-combined-20261031/global.txt) · [Visual](docs/evidence/reception-combined-20261031/visual.json).

Usuario autoriza commit/push del conjunto a main en github.com/zorgoluis/mandaria-frontend, sin force. Versión1.11.0 intacta, sin despliegue/backend/móvil. Historial y evidencias anteriores preservados.

## 2026-10-31 — Zonas y disponibilidad

Pantalla DRIVER rediseñada: franja de recepción/modo, selección de zona autorizada, disponibilidad real de /driver/me y checklist. Sin controles nuevos de turno ni consulta/listado de ofertas. Servicios/Mi servicio permanecen ocultos conforme a aclaración anterior, aunque el adjunto los enumeraba. Se conserva recuperación explícita de intenciones pendientes anteriores; no se crean START/RENEW/STOP desde esta pantalla. Selección de zona usa revisión string y requestId durable; conflicto refresca e informa sin nueva intención automática. Disponibilidad usa PATCH /driver/availability {availability}, sin campo de revisión que su DTO no admite; refresca ambas proyecciones. Recepción real OFF/PAUSED/PREVIEW/READY: no se inventa un modo LIVE. READY y canAttemptTake deben coincidir para indicar autorización de intento. Datos desconocidos/errores no habilitan cambios.

Nueva verificación:64/64 pruebas en3 archivos (reception-design,independent-operations,driver-portal),20.96 s; tsc -b, tsc --project tsconfig.test.json, lint de reception.tsx y reception-design.test.tsx y vite build PASS. Aviso conocido de chunk Root1206.22 kB preservado. Primer fixture excedía bigint del contrato: corregido a9007199254740993 sin tocar validador; nueva ejecución completa verde.

Arnés node scripts/verify-reception-redesign.mjs PASS,6 capturas1280/320 para OFF,READY y sin zonas; sin desbordamiento,errores ni mutaciones. HTTP simulado: no acredita backend real. [Reporte](docs/evidence/reception-ui-20261031/report.json) · [Tests](docs/evidence/reception-ui-20261031/tests.txt). Suite global anterior histórica. Cambios previos preservados; sin versión,commit/push,backend ni despliegue.

## 2026-10-31 — Corrección: servicios sólo en navegación de la app Driver

Aclaración del usuario: no se desea unificar Servicios/Mi servicio en Web, sino retirar ambas opciones del menú DRIVER y del contenedor PortalTabs. Retiradas ambas; deshecha la selección automática añadida en el turno anterior. No se eliminan endpoints ni rutas existentes, ni cambian permisos u otros roles. Esta entrada sustituye el alcance de la entrada inferior de acceso único.

Verificación:96/96 pruebas,3 archivos (driver-portal,navigation-roles,flows),19.45 s; tsc -b y lint de archivos afectados PASS. Evidencia local:test-results/driver-app-navigation.txt. Sin versión,commit,push ni despliegue.

## 2026-10-31 — Acceso único a Servicios para DRIVER

Retirada opción duplicada Mi servicio del menú principal y de PortalTabs. Servicios muestra directamente el servicio activo cuando existe; sin asignación muestra disponibles. Se conserva la ruta anterior y sus acciones para enlaces existentes; Servicios permanece resaltado. Sin cambio de permisos, comandos o APIs.

Verificación nueva:96/96 pruebas en3 archivos (driver-portal,navigation-roles,flows),18.61 s. Comando: node node_modules/vitest/vitest.mjs run src/test/driver-portal.test.tsx src/test/navigation-roles.test.tsx src/test/flows.test.tsx. Tipos tsc -b y lint de archivos afectados PASS. Evidencia local:test-results/unified-driver-services-final.txt. Suite global anterior histórica; no repetida aquí. Sin versión, commit,push ni despliegue.

## 2026-10-31 — Verificación conjunta y publicación autorizada

Mi verificación, Identidad y Unidad revisadas juntas con navegación por rol y evidencia. Suite GLOBAL nueva: **1643/1643 PASS,83 archivos,139.55 s**, sin omisiones. Tipos producto y tests, lint global y build PASS; aviso conocido Root1204.62 kB preservado. Lint ahora excluye únicamente artefactos generados test-results además de dist, evitando analizar copias temporales de backend.

Corregidas dos opciones exact no admitidas por tipos de Testing Library (el nombre string sigue siendo exacto) y una aserción previa de foco que necesitaba esperar al efecto React. Primera global1642 PASS/1 FAIL conservada; segunda global completa verde, sin ampliar timeout ni cambiar permisos. Tres arneses visuales reejecutados:24 capturas,1280/320,HTTP simulado,cero mutaciones; no nueva aceptación backend. [Comandos y resultados](docs/evidence/documentary-combined-20261031/verification.json) · [Suite global final](docs/evidence/documentary-combined-20261031/global-final.txt). Logs publicados sólo normalizan blancos finales; originales permanecen locales.

Usuario autoriza commit y push en rama actual main a origin github.com/zorgoluis/mandaria-frontend, sin force. Versión1.11.0 intacta. Sin despliegue ni cambios backend/móvil. Continuidad y evidencia anteriores preservadas.

## 2026-10-31 — Diseño de verificación de unidad

Área DRIVER de unidad adaptada al diseño documental: formulario de titular/serie, selector accesible OWNED/RENTED/BORROWED, vencimiento local convertido a UTC, categorías reales del checklist, carga privada con miniatura, historial y conservación plegable. Serie normalizada a mayúsculas sin espacios al guardar. No se inventan fechas ni estados; se conserva excepción de tarjeta de circulación de bicicleta, permisos de consulta en flotilla y comandos durables. Checklist de envío requiere datos persistidos y categorías VALIDATED, sin contar referencias retiradas como evidencia. Cambios previos y versión preservados.

Verificación nueva: 134/134 pruebas en cinco archivos completos mediante `node node_modules/vitest/vitest.mjs run src/test/verification-pages.test.tsx src/test/verification-upload.test.tsx src/test/onboarding-production.test.tsx src/test/retention-projection.test.tsx src/test/image-retention.test.tsx` (11.19 s). Primera ejecución:133 PASS/1 FAIL por clic antes de resolver permisos; el test ahora espera el botón habilitado, sin ampliar timeout. Lint `node node_modules/eslint/bin/eslint.js src/verification src/test/verification-pages.test.tsx` PASS; `tsc -b` PASS; `vite build` PASS,2428 módulos. Suite global no repetida.

`node scripts/verify-unit-redesign.mjs` PASS: ocho capturas1280/320, archivo inválido bloqueado, selección/quitar, modificación/reversión del borrador, conservación plegable, estado presentado de consulta, sin overflow ni mutaciones. HTTP simulado, no acredita backend/almacenamiento reales. [Reporte](docs/evidence/unit-ui-20261031/report.json) · [Tests](docs/evidence/unit-ui-20261031/tests.txt). Sin backend, versión, commit/push ni despliegue.

## 2026-10-30 — Diseño del expediente de identidad

Pantalla DRIVER reorganizada: encabezado/estado real, datos en dos columnas, selector de categorías, carga por clic/arrastre con miniatura y validación local de tipo/tamaño, progreso indeterminado (sin porcentaje inventado), historial y panel de envío. Guardar requiere modificación válida; presentar requiere datos guardados y categorías VALIDATED. Licencia requiere persistir su declaración y datos antes de cargar su evidencia. Se conservan comandos durables, confirmaciones, recuperación y permisos. Expediente presentado sin edición/carga; fecha de envío real. Conservación plegable con calendario acreditado en UTC, sin usar fechas de ejemplo ni deducir ausencia de obligaciones cuando no hay proyección. Historial no inventa notas que el DTO no devuelve. En móvil el envío precede al formulario.

Nueva verificación: 133/133 pruebas en cinco suites (verification-pages, verification-upload, onboarding-production, retention-projection, image-retention), 10.32 s. Comando: `node node_modules/vitest/vitest.mjs run src/test/verification-pages.test.tsx src/test/verification-upload.test.tsx src/test/onboarding-production.test.tsx src/test/retention-projection.test.tsx src/test/image-retention.test.tsx`. Lint: `node node_modules/eslint/bin/eslint.js src/verification src/layouts/AdminLayout.tsx src/test/verification-pages.test.tsx` sin diagnósticos; `tsc -b` y `vite build` PASS (2428 módulos, aviso Root1203.50 kB conservado). Suite global no repetida. Dos ejecuciones intermedias tuvieron fallos de expectativas: checklist vacío antes presentable y título ahora con chip; corregidas las fixtures completas y los selectores, conservando pruebas de conflicto/confirmación/privacidad.

`node scripts/verify-identity-redesign.mjs`: PASS, ocho capturas a1280/320, sin overflow ni errores ni mutaciones. Comprobados cambios válidos/reversión, archivo inválido, miniatura/quitar, solo lectura presentada y conservación plegable. HTTP interceptado sintético: no acredita backend/almacenamiento reales. [Reporte](docs/evidence/identity-ui-20261030/report.json) · [Pruebas](docs/evidence/identity-ui-20261030/tests.txt). Evidencia anterior preservada. Sin versión, commit/push, backend ni despliegue; cambios previos y .env.example conservados.

## 2026-10-30 — Diseño de Mi verificación documental

Área DRIVER reorganizada con estados reales, tarjetas, documentos Markdown plegables accesibles, consentimientos explícitos, recibo vigente, unidades, expedientes filtrables e historial lateral de cinco registros. Adaptación móvil y recuperación de operaciones conservada. El token de correo mantiene 43–128 caracteres (contrato real), con espera de reenvío de 60 s; control activo no se presenta como habilitación operativa.

Verificación nueva: 110/110 pruebas focalizadas en cinco archivos; Chromium sintético a 1280/320 px, ocho capturas, sin desbordamiento, errores ni mutaciones. No acredita HTTP real/backend. [Reporte visual](docs/evidence/documentary-ui-20261030/report.json) y [resultado de tests](docs/evidence/documentary-ui-20261030/tests.txt). Cambios previos de navegación y .env.example preservados. Versión intacta; sin backend, commit, push ni despliegue.

Comprobaciones finales: `node node_modules/eslint/bin/eslint.js . --ignore-pattern 'test-results/**'`, `node node_modules/typescript/bin/tsc -b` y `node node_modules/vite/bin/vite.js build`: PASS. Build conserva aviso de chunk >500 kB (Root 1196.11 kB). Lint sin exclusión encontró 824 errores en copias históricas de backend bajo test-results; no se presenta como verde global ni se modifican esas copias. Una ejecución duplicada de lint fue detenida. Pruebas: `node node_modules/vitest/vitest.mjs run src/test/verification-pages.test.tsx src/test/onboarding-production.test.tsx src/test/verification-recovery.test.ts src/test/verification-upload.test.tsx src/test/customer-profile-design.test.tsx` (110 PASS, 12.81 s). Visual: `node scripts/verify-documentary-redesign.mjs` PASS. Los cuatro fallos de regresión de una ejecución intermedia se corrigieron conservando la clave de caché/argumentos del historial original y evitando anunciar comprobante cuando no existe. Suite global no repetida.

## 2026-10-30 — Menú según rol

Mis envíos y Cuenta Negocio se muestran únicamente a CUSTOMER; se conservan las opciones administrativas, de proveedor y DRIVER según su rol, y las guardas de rutas existentes. Modificado AdminLayout, ajustadas expectativas de navegación y añadida matriz de los cuatro roles. Verificación nueva:59/59 pruebas en3 archivos (navigation-roles, flows, customer-profile-design), tipos producto tsc -b exit0. Sin versión, commit, push ni despliegue.

## 2026-10-28 — Verificación previa al commit y push autorizados

Usuario autoriza commit/push a rama actual main, ampliando restricciones previas. Diff revisado y archivos nuevos comprobados sin JWT/claves privadas/URLs firmadas completas; .env y test-results excluidos. Nueva suite GLOBAL1635/1635 PASS,82 archivos,0 omitidas,91.04s mediante comando directo Vitest. Dos intentos previos incompletos conservados localmente; no se cuentan como PASS. Tipos/lint Web/build anteriores permanecen identificados como históricos. [Resultado nuevo](docs/evidence/storage-web-20261028/commit-global-verification.json). Versión1.11.0 intacta; sin despliegue solicitado o ejecutado. Incluye implementación independiente acumulada y evidencia local de servicio/correctivo, preservando historial.

## 2026-10-28 — Correctivo motocicleta aprobado con autorización expresa

Anterior59d9cf1d-bad3-4377-962c-e9e4937fb76a WITHDRAWN/revisión8; correctivo real9864ae95-25d7-49d9-84b7-5a6a573b5ea7 APPROVED/revisión8. Misma motocicleta6a072e1f-c9ae-446a-b31b-c592427aa721/placa SYN-WEB-01 ahora ACTIVE por decisión documental; identidad/licencia original APPROVED/revisión14 sin cambios. Flujo UI/HTTP real, dos adjuntos nuevos validados, revisión SUPER_ADMIN y negativo DRIVER403 separado. Historial conservado. Driver OFFLINE, saldo0, zonas vacías/turno nulo; recepción OFF/RECEPTION_DISABLED, no READY.

Corrective-final y aserciones de conservación PASS; sintaxis/diff-check exit0. Fallos de origen/caché/throttling del harness conservados sin repetir mutaciones. Sólo harness/evidencia/docs nuevos; pruebas producto anteriores históricas. [Informe y capturas](docs/STORAGE-LOCAL-WEB-ACCEPTANCE-20261028.md). Sin servicios/Carlos/Coita/backend/móvil, versión, commit/push/deploy. Recursos propios cerrados, backend intacto.

## 2026-10-28 — Continuación documental original, aprobación parcial

Recuperado CREATE_UPLOAD original con clave proporcionada por usuario y GET de intento desde UI; adjunto vencido retirado explícitamente. Seis imágenes sintéticas nuevas subidas por PUT real/complete y visualizadas por DRIVER/SUPER_ADMIN. Identidad original APPROVED/revisión14, licencia MOTORCYCLE hasta2027-10-28; mismo vehículo/expedientes. Motocicleta SUBMITTED/revisión7, INACTIVE: primer409 VERIFICATION_PLATE_REQUIRED; placa completada por UI administrativa nueva sobre vehículo original; decisión posterior409 VERIFICATION_MATERIAL_CHANGED por snapshot ya presentado. No se sustituyó ni retiró el expediente para eludir la restricción. Recepción PAUSED/DOCUMENTARY_REQUIREMENTS, OFFLINE, saldo0, sin zona/turno.

Cambio Web: edición limitada de placa propia SUPER_ADMIN y aviso sobre expedientes presentados.15/15 focalizadas, tipos producto/tests y build exit0; sin suite global nueva. npm run lint sin exclusiones encontró824 errores en copias backend previas bajo test-results; no se alteraron esas copias. Resultado del lint Web delimitado en informe. [Informe, bloqueos, comandos y evidencia](docs/STORAGE-LOCAL-WEB-ACCEPTANCE-20261028.md). Sin backend/móvil/servicios/FCM/GPS, versión, commit/push/deploy. Navegador/Vite propios cerrados; backend compartido conservado.

## 2026-10-28 — Cierre observado del recorrido conjunto Carlos

HTTP/UI real SUPER_ADMIN a19:29 México: MDR-000001/MQ-000001, dispatch4daacb2e-8904-4113-8cc2-88f247d1863e DELIVERED; asignación abdbca5b-7c75-4a42-9182-5acbbc9f0225 COMPLETED a19:23:13.111. Ejecución revisión7/custodia DELIVERED, cinco avances y entrega en historial. Libro completo de Carlos:2 registros/1 página, recarga100 y único SERVICE_AWARD -5 del despacho, saldo95, cero SERVICE_REFUND. Movimiento e878e804-7232-449e-9c9b-9ab8b596a271. Observación posterior, sin comandos operativos Web ni atribuir taps Android a Web.

joint-final exit0; aserciones sobre respuestas y node --check exit0. [Evidencia, capturas y correlaciones](docs/INDEPENDENTS-LIVE-WEB-20261028.md). Acredita cierre/cargo/sin reembolso a la consulta; no cobro físico ni onboarding completo. STORAGE_UNAVAILABLE y servicio separado Pedro pendientes. Conservados versión/cambios previos; sin backend/móvil, commit/push o despliegue.

## 2026-10-28 — Despacho conjunto real observado, aún sin asignación

SUPER_ADMIN UI/HTTP confirmó MDR-000001 / MQ-000001, dispatchId4daacb2e-8904-4113-8cc2-88f247d1863e a18:53 México: Disponible, sin asignaciones, vigencia hasta19:50. Detalle/asignaciones200; ejecución404, sin acreditar hitos ni finalización. Cero comandos operativos Web; Carlos/Coita intactos. observe-joint exit0, captura y trazas en [informe HTTP real](docs/INDEPENDENTS-LIVE-WEB-20261028.md). READY/socket Carlos comunicado por usuario, no ejecutado por Web. Sin versión/commit/push/despliegue; pendientes documentales anteriores preservados.

## 2026-10-28 — Aceptación HTTP/UI contra backend1.13.5 encendido

Nueva evidencia real, separada de1633 unitarias/8 simuladas históricas: sa/Pedro login, NONE canónico+perfil404, PENDING/suspendido, recursos propios, Pedro READY por UI y feed vacío con poll. Registro público nuevo confirmado mediante outbox, términos aceptados, identidad/licencia y vehículo propio en borradores; SUPER_ADMIN leyó el expediente nuevo.

Bloqueo real: POST verification-cases/e8a1cae1-5966-40ea-b79e-2e855249c68c/uploads →503 STORAGE_UNAVAILABLE a2026-10-29T00:37:04.884Z; dejó carga incompleta/revisión3. Sin repetir ni aprobar/bypassear. Presentación y decisión pendientes de almacenamiento backend. Web preparado para observar despacho conjunto; no se recibieron referencias, no se creó/tomó servicio ni actuó por Carlos. TAKE/RELEASE Pedro reservado para otro servicio posterior autorizado.

[Informe, comandos, capturas, correlaciones y pendientes](docs/INDEPENDENTS-LIVE-WEB-20261028.md). Status/manifest comprobados antes de mutar; backend compartido intacto. Sólo harness/evidencia/continuidad nuevos; cambios previos preservados, Web1.11.0/main sin commit/push/deploy. No nueva suite global en este turno; node --check y git diff --check exit0. Historia inferior conservada.

## 2026-10-28 — Operación Web sólo con independientes

Decisión nueva: la experiencia visible se centra en expediente/aprobación, vehículo propio, créditos, zonas/turno, ofertas, servicio e historial. Flotilla/salida/invitaciones se ocultan de navegación, conservando implementación histórica, permisos y recuperación. Nueva lectura SUPER_ADMIN de categoría resuelve NONE sin perfil;404 de perfil no concede autoridad. FLEET/REVIEW_REQUIRED bloqueados. Primera habilitación exige referencia autorizada, motivo, revisión fresca y validación transaccional existente.

TAKE/RELEASE migrados a Idempotency-Key durable, body exacto y recibo keyed, separados por entorno/actor/despacho/operación. IndexedDB cifrado antes de POST, sin reenvío automático; GET/close recuperan clave original aun después de perder acceso al despacho. Cuenta restringida dispone de recuperación propia. Zonas/recepción, turno explícito y disponibilidad desde servidor; READY/PREVIEW separados, feed HTTP paginado y resnapshot. Cinco hitos, entrega detallada, declaración de efectivo e incidencia sólo DRIVER propio, revisión/assignmentId/clave; RELEASE bloqueado por custodia/cobro/incidencia. NoProviderAvailable no excluye independientes.

Nueva suite GLOBAL final1633/1633 PASS,81 archivos,0 omitidas;8 escenarios Chromium PASS con HTTP totalmente simulado, incluidas respuesta perdida/recarga/recibo de TAKE y RELEASE, NONE administrativo, PREVIEW, cinco hitos/completion y cobro. Capturas/contratos/huellas/comandos: [evidencia](docs/evidence/independents-only-20261028/verification.json). Tipos producto/tests, lint y build aislado verificados separadamente; warning conocido chunk>500kB. Se conservan corridas fallidas e incompletas, sin presentarlas como PASS ni sumar repeticiones.

Backend supervisor vuelve a informar offline/PostgreSQLfalse: URL/build/migraciones/flags vivos no acreditados. No se arrancó/resembró la instancia compartida. HTTP real actual PENDIENTE. Las59 pruebas backend de readiness y cifras previas siguen históricas, no aceptación Web ni Android/FCM. [Implementación, matriz y handoff](docs/INDEPENDENTS-ONLY-WEB-20261028.md). Requiere instancia sintética dedicada identificada y pedido originado por su cliente titular; no se inventa MDR ni usa servicio reservado. Web1.11.0/main intactos; sin backend/móvil, datos reales, configuración remota, Docker, commit/push, mensajes automáticos o despliegue. Historia inferior preservada.

## 2026-10-28 — Categorías y salida voluntaria DRIVER; entorno integrado pendiente

Continuación sin commit sobre main/ffb07b1, Web1.11.0 intacta. Añadidas navegación/rutas propias DRIVER, START VOLUNTARY_EXIT sin veto, recuperación durable por AFFILIATION sin exitId y motivo por rol; proveedor conserva OWNER/ADMIN y SUPER_ADMIN sin START. Independiente→flotilla bloqueado expresamente, incluso suspendido/rechazado. Se conservan cambios pendientes de categorías, zonas, asistencia y ejecución.

Verificación nueva: global1618/1618 en80 archivos,0 omitidas; focal68/68 en2 archivos; tipos producto/tests, lint y build aislado PASS. Chromium con HTTP simulado:5 escenarios PASS,0 errores de página, capturas de ACTIVE, APPLIED/PENDING recuperado tras recarga/respuesta perdida, ENDED/NONE, independiente suspendido y REVIEW_REQUIRED. No son pruebas HTTP reales. Warning conocido de chunk>500kB conservado.

Supervisor backend consultado sólo en lectura: offline/PostgreSQLfalse. URL/build/migraciones/flags vivos NO acreditados; no se reiniciaron compartidos. Harness SQL legado histórico deshabilitado; se requiere fixture backend. Los185 casos backend y6 grupos Web previos siguen siendo históricos. [Matriz, archivos, limitaciones y prerrequisitos](docs/DRIVER-CATEGORY-FLEET-EXIT-WEB-20261028.md), [resultados nuevos](docs/evidence/driver-exit-ui-20261028/verification.json). Pendientes explícitos: matriz HTTP actual, primera habilitación sin perfil canónico y recuperación durable RELEASE independiente (variante histórica sin clave aún vigente). Sin cambios backend/móvil/Coita, datos reales, versión, commit/push, despliegue ni mensajes.

## 2026-10-28 — Integración Web de categorías excluyentes 1.0.0

Backend ya publica contrato/handoff y migración66; se supera el bloqueo documental anterior sin eliminar historia. Web sobre main/ffb07b1, versión1.11.0 intacta. Nueva lectura canónica driverCategory separa pertenencia, aprobación e historial; no habilita por providerId ausente ni por APPROVED histórico. Se retira el selector de afiliados para aprobación independiente, se revalida rehabilitación y TAKE, se restringen nuevas ediciones de zonas incompatibles y se conserva ejecución/recuperación autorizada. SUPER_ADMIN dispone de conciliación explícita de legado con motivo, revisión y requestId, intención cifrada durable y replay exacto. Sin selector MODE nuevo ni baja/reafiliación inventada.

Resultados NUEVOS: suite global1613/1613 en80 archivos,0 omitidas; focal final posterior a ajustes menores128/128 en5 archivos. Tipos producto/tests, lint de todo código propio (excluye snapshots test-results/.tmp) y build aislado sin .env PASS; warning conocido chunk>500kB. Primera global1612/1613: fixture de finalización sin categoría canónica corregido, sin relajar permisos/tiempos ni omitir tests. HTTP Web6/6 grupos usando módulos reales→fetch→Nest/PostgreSQL WSL sintético, incluida aplicación de conciliación, conflicto y replay;16 grupos del runner backend reejecutados y atribuidos separadamente. Cluster/Nest propios cerrados;382 fuentes src/prisma coinciden con original. No navegador/Android acreditados por estas llamadas.

[Implementación, evidencia y handoff](docs/DRIVER-CATEGORY-EXCLUSIVITY-WEB.md), [manifiesto](docs/evidence/driver-category-20261028/verification.json). Bloqueo real: primera habilitación sin perfil, porque lectura administrativa canónica devuelve404 y no hay catálogo de candidatos; no se habilita a ciegas. No existen baja independiente general ni reafiliación existente. Pendientes navegador con recarga/dos pestañas, UI Driver, sockets multiinstancia y matriz integrada nueva con ACTIVE/TAKE tardío/asistencia. Fallos iniciales del harness y límites de fixture EXIT_PENDING documentados; HTTP/GPS anteriores históricos. Sin backend/móvil, configuración remota, datos reales, versión, commit/push, despliegue ni mensajes a agentes. Cambios previos de impacto/continuidad preservados.

## 2026-10-28 — Categorías excluyentes: impacto Web, contrato pendiente

Solicitud: Prompt2 del adjunto, exclusión de pertenencia FLEET/independiente, no prioridad entre capacidades. Revisión documental sobre main/ffb07b1 (árbol inicial limpio); no cambio de rama. Backend legible conserva F4/offer-mode y approve de perfil como capacidad adicional; no se encontró contrato revisado ni DTO canónico de pertenencia/cierre independiente. Se aplicó alternativa explícita del usuario: impacto y pendientes, sin implementar APIs inferidas.

Nuevo [informe de impacto y handoff](docs/DRIVER-EXCLUSIVE-CATEGORIES-WEB-IMPACT-20261028.md): incoherencias por ruta/campo/regla, archivos afectados, privacidad, concurrencia, recuperación, matriz de pruebas y siete requisitos de desbloqueo. Suspensión no es baja; EXIT_PENDING sigue FLEET; ENDED no aprueba independiente. Política de proveedor y ejecución/RELEASE/asistencia/movementContext preservados.

Comprobaciones nuevas: lectura de fuentes y documentación, revisión de diff. Sin pruebas funcionales/HTTP/mocks, tipos/lint/build nuevos; cifras previas históricas. Git backend no legible en sandbox, sin inferir su HEAD; fuentes sí consultadas. Sólo documentación Web y continuidad, sin código, backend/Android, configuración/versiones, mensajes, commit/push o despliegue. Historia conservada.

## 2026-10-26 — Revisión final y commit local QA de MDR-000001

Diff revisado sobre QA5173644: supervisor local de preparación, evidencia UI de reclamo/asignación, dos muestras GPS y continuidad. Sin cambios de producto, dependencias, configuración ni versión (Web1.11.0). Las menciones históricas «pendiente»/«sin commit» describen sus etapas originales; este commit incorpora el cierre posterior sin sobrescribirlas.

Revisión NUEVA: sintaxis Node, ESLint y Prettier del supervisor PASS; seis hashes históricos coinciden; seis copias GPS coinciden byte a byte con fuentes Driver/Coita; correlación de ambas muestras y los dos POST de negocio (claim200/assignment201) verificada. Capturas revisadas visualmente, registros sin credenciales/tokens. No se repitieron HTTP operativo, GPS, suite global, tipos ni build; sus cifras anteriores siguen históricas. Sin hallazgos nuevos de producto. Primera comparación nominal GPS indeterminada se conserva como limitación.

Evidencia GPS ahora autocontenida bajo docs/evidence/reserved-assignment-20261026/: coita-sample{1,2}-map.png, coita-sample{1,2}-observation.json y driver-sample{1,2}.jsonl. review-manifest.json registra origen, SHA256, correlaciones y alcance. Sólo datos sintéticos. Sin backend/móvil modificados, push o despliegue; no nuevas muestras ni hitos.

## 2026-10-26 — Acuse final del cierre GPS Driver

Responsable Driver confirma GPS detenido, servicio Android ausente y cierre exclusivo del AVD5582, conservando datos; Coita/servidores intactos. Muestra2: accuracy5m/delta0.173m reportados por Coita; muestra1 indeterminada por falta de coordenadas/accuracy conservadas. Sin nuevas capturas ni hitos. Detalle añadido al handoff PROVIDER-INTERACTIVE-LOCAL-20261026.md; PICKED_UP revisión4 intacto. Sin nuevas pruebas Web, commit/push o despliegue.

## 2026-10-26 — MDR-000001: PICKED_UP y dos muestras observadas

Web reclamó/asignó el pedido reservado a Ana/fleet1; Driver avanzó por UI real a PICKED_UP revisión4 (2026-10-27T04:47:35Z) y publicó dos posiciones simuladas mediante LocationManager/FGS. Coita capturó ambos marcadores/tiles RECENT: locationVersion="11"→"12", publicVersion="13", assignmentGeneration="4". capturedAt/receivedAt UTC:04:48:16.343/04:48:30.685 y04:51:49.530/04:52:03.342. Segunda enviada tras acuse/readiness de primera. GPS detenidoUI; asignación ACTIVE, sin completion.

[Handoff y evidencia](docs/PROVIDER-INTERACTIVE-LOCAL-20261026.md) conserva correlaciones, versiones de APK, fuentes Driver/Coita y límites. Segunda posición coincide nominal dentro1m; primera diferencia exacta sin causa acreditada. No se declara borrado por expiración, dispositivo físico, replay ni suite global nueva. Android atribuido a responsables. Web1.11.0/QA5173644 intactos, sin producto, commit/push o despliegue; historia/cambios previos conservados.

## 2026-10-26 — Pedido reservado reclamado y asignado por UI

Nueva autorización humana ejecutada: cadena checkout a6764b7a-b75c-4578-ba82-562df3fe9001→pedido cb9609f4-c9b5-40a3-8dce-148f1aa9db2d→intento4e86bc19-3bfa-4a6a-8502-62f2697aaa03→MDR-000001/MQ-000001→dispatch7e9272b5-10ca-4ceb-b1c1-3fbf78cbf632 comprobada por responsables antes de reclamar. UI claim20004:40:07.525Z y assignment20104:40:33.972Z; Ana/fleet1, ADMIN_DISPATCH. GET Web/Driver confirma assignment0aebcbc2-b8e1-45f2-b6c1-2c9c190f0ee9 ACTIVE; ejecuciónrev1 sin hito al asignar. Costo mostrado4créditos, envío55MXN CASH/RECIPIENT y comida PREPAID separados.

Handoff docs/PROVIDER-INTERACTIVE-LOCAL-20261026.md y captura/tráfico sanitizado docs/evidence/reserved-assignment-20261026/. Revisión automática inicial rechazó reclamo por externalReference distinta; resuelto mediante lectura de la cadena real, sin bypass. Driver/Coita coordinados para PICKED_UP y dos muestras LocationManager/FGS; muestras aún pendientes al registrar esta entrada. Sin nuevos tests de código, servicios reiniciados, flags, versión, commit/push ni despliegue. Historial conservado.

## 2026-10-26 — Handoff reservado/GPS: lectura21:31 México

Web5173 HTTP200, supervisor Mandaria56597 ready/PID41072; health404 no se interpreta como caída. Coita65397 ECONNREFUSED. Sin sesión UI disponible para revalidar datos privados. No hay asignación reservada acreditada en evidencia Web: MDR/dispatchId/assignmentId/orderId/fase y ACTIVE vigente pendientes. Datos UI originales históricos. Driver21:16 informó401/contexto, sin asignación y cero muestras; no es una comprobación nueva de Web. Dos muestras LocationManager/FGS PENDIENTES.

Actualizado docs/PROVIDER-INTERACTIVE-LOCAL-20261026.md con correlaciones, requisitos y límites. Sólo lecturas/status y documentación frontend; sin login, reinicios, mutaciones, GPS por script, flags, credenciales, FCM, mensajes externos, backend/App, commit/push ni despliegue. Historial preservado.

## 2026-10-26 — Web local preparada; reclamo/asignación pendientes

QA 5173644, Web1.11.0, árbol inicial limpio. Preview de build nuevo en localhost:5173, API efectiva127.0.0.1:56597/api/v1 comprobada en navegador real. Login PROVIDER_ADMIN, proveedorA, ADMIN_DISPATCH, conductores/vehículos y saldo100 verificados; lista de servicios disponibles vacía. Ana activa pero Desconectado; fleet1 activa y sin asignar. Sin despacho reservado/dispatchId confirmado: no reclamo, asignación, cargo, cancelación ni entrega. Handoff requiere recorrido Coita MPQ→conversión→consentimientoMQ→aceptación y revisión de elegibilidad del conductor.

NUEVO:143/143 regresiones con mocks en6archivos, tipos producto/tests, lint global, build aislado y sintaxis/lint supervisor PASS; warning chunk>500kB conservado.35 registros HTTP sanitizados, sin4xx/5xx, distintos de pruebas con mocks. No aceptación integral ni reejecución de cifras históricas. Frontend PID21788 queda encendido; backends intactos. Sin defectos nuevos de producto; sólo supervisor/evidencia/documentación, sin versión/commit/push/despliegue. [Informe y comandos](docs/PROVIDER-INTERACTIVE-LOCAL-20261026.md), [manifiesto](docs/provider-interactive-local-evidence.json). Historial inferior conservado.

## 2026-10-26 — Revisión y commit separado QA de aprobaciones

Diff final revisado sobre QA f3ae9c8, conservando el commit de sincronización1.13.3/B2B. Se incorpora el harness de revocación, replay, invalidación material y nueva propuesta con dos votos, junto con informes, evidencia HTTP y continuidad. Las9 huellas previas coinciden; informe16/16 completo, cero errores de navegador, backend sin cambios y entorno cerrado. Sin hallazgos ni correcciones adicionales.

Se reutilizan explícitamente las ejecuciones HTTP16/16 y regresiones93/93 de la verificación original; no se reejecutan durante esta revisión. La ausencia de TTL temporal sigue documentada y no se presenta como expiración probada. Commit local autorizado ahora; las menciones anteriores «sin commit» describen sus etapas originales. Web1.11.0 intacta; sin backend/móvil, push ni despliegue. Historia preservada.

## 2026-10-26 — Revisión y commit QA de sincronización 1.13.3/B2B

Diff revisado sobre QA 8dc67e6: metadatos públicos1.13.3, fuentes regenerables del paquete, evidencia y compatibilidad. Las24 huellas de sincronización y el ZIP coinciden; las9 huellas de aprobaciones pendientes permanecen intactas. Sin hallazgos ni correcciones adicionales. Se conservan los resultados recientes118/118,10/10, tipos/lint/build y navegador local; no son nuevas ejecuciones de esta revisión.

Commit local autorizado exclusivamente para sincronización/B2B. Harness, informes, evidencia HTTP y entradas de continuidad de aprobaciones se dejan pendientes mediante selección parcial de los documentos compartidos. ZIP local ignorado, sin envío/publicación; Web1.11.0 intacta, sin push ni despliegue. Las menciones previas «sin commit» describen sus etapas originales.

## 2026-10-26 — Sincronización documental backend 1.13.3

QA 8dc67e6, Web 1.11.0 intacta. Backend QA f2f942e046901551f4e4d144479d6b5bbeac0014/1.13.3 coincide con la entrega Git indicada; no acredita servicio remoto ni despliegue. Comparación canónica: OpenAPI público Web1.13.1→1.13.3 y backend interno/público1.13.2→1.13.3 sólo difieren en info.version. Schema administrativo idéntico; no se rehacen las siete secciones, movementContext ni asistencia, y no se integra FCM Android en Web.

Actualizados OpenAPI público/manifiesto mediante sync existente, textos del paquete y fecha del generador. ZIP local .tmp/b2b-integrator-package-2026-10-26.zip: 11 archivos permitidos, SHA256 a914ace0310c2afa17afde9974ec731f2d75a9fc7e1b4d299be281a2ec6e69c4. Extracción real, hashes, allowlist, enlaces y bytes deterministas PASS. Fuera de public/dist, ignorado por Git; paquete anterior conservado, sin envío.

Ejecuciones NUEVAS: comparación y sync --check PASS; 10/10 tests Node de paquete/rutas; 118/118 Vitest en5 archivos (25 portal+93 asistencia),10.61s; tipos/lint/build PASS; navegador local16 recorridos/10 descargas, cero errores/peticiones externas o API; formato script/manifiesto y whitespace PASS. Prettier OpenAPI señala formato ya presente en HEAD1.13.1: ambos logs conservados, se respeta la copia autorizada exacta. Aviso previo chunk>500kB persiste. Sin fallos nuevos funcionales.

[Informe, comandos, límites y paquete](docs/BACKEND-1.13.3-WEB-SYNCHRONIZATION.md); evidencia nueva docs/evidence/backend-1133-sync-2026-10-26/ y manifiesto docs/backend-1133-sync-evidence.json. Global1597 y HTTP16 anteriores HISTÓRICOS, no reejecutados porque no cambió comportamiento. Revocación/invalidez material probadas, TTL temporal ausente y distinto de expiración del cursor. Las nueve huellas de evidencia de aprobaciones pendiente permanecen intactas. Historial y cambios ajenos preservados; sin backend/App, dependencias/.env/flags, versión, Docker, commit/push, publicación o despliegue.

## 2026-10-26 — Revocación e invalidación de aprobaciones ASSISTED_RELEASE

Sobre QA 8dc67e6, Web 1.11.0 intacta, se amplía sólo el harness UNREACHABLE/NEW_ACTION. HTTP real NUEVO: revocar el segundo voto devuelve DRAFT/count=1; replay exacto estable; APPLY rechaza APPROVALS_REQUIRED sin efectos. Repetir el voto del otro actor no reemplaza el revocado. Reaprobar explícitamente restablece READY. Una contribución material por API invalida la propuesta: STALE/PROPOSAL_STALE sin efectos. Nueva propuesta exige dos votos nuevos; aplicación LIBERADO, recibo/replay y un único reembolso.

Bloqueo concreto: la aprobación no tiene TTL en OpenAPI/DTO, tabla AssistanceApproval ni votes/barrera SQL del backend 1.13.3. No se puede acreditar expiración temporal inexistente; no se alteraron relojes ni registros para simularla. Invalidación material y expiración de cursor no equivalen a caducidad del voto. [Contrato, recorrido y límites](docs/ASSISTED-RELEASE-APPROVAL-LIFECYCLE-HTTP.md).

Ejecuciones NUEVAS: node scripts/verify-admin-references-http.mjs, **16/16 grupos HTTP PASS** (aserciones ampliadas dentro de UNREACHABLE), cero errores de navegador, 65 migraciones, cursor expirado tras cinco minutos reales, cierre confirmado y fuentes backend sin cambios. Backend QA f2f942e, 1.13.3, copiado y compilado en entorno sintético aislado. Primer sondeo /health encontró ECONNREFUSED durante el arranque; el readiness posterior y el recorrido completo pasaron, sin cambiar tiempos.

Regresiones NUEVAS: npx vitest run src/test/admin-references.test.tsx src/test/admin-reference-access.test.tsx src/test/assistance.test.tsx src/test/assistance-api.test.ts, **93/93 PASS, 4 archivos, 7.31 s**. Sintaxis y Prettier PASS. Sin fallos de producto que corregir. Global1597/tipos/lint/build del pase conjunto anterior son HISTÓRICOS, no reejecutados. Evidencia en docs/evidence/approval-lifecycle-2026-10-26/ y manifiesto docs/approval-lifecycle-web-evidence.json.

Propuesta inicial en Web; sustituta, revisiones y aplicación por HTTP. No acredita UI Android ni llamadas humanas. Permanecen límites de otros proofSource, pérdida de rol/actividad de aprobadores y custodia/economía. Backend/móvil, versión, dependencias/configuración/.env intactos; cambios ajenos backend preservados. Sin Docker, datos reales, commit/push ni despliegue. Historia inferior preservada.

## 2026-10-26 — Revisión y commit local QA de la verificación conjunta

Diff final revisado sobre QA 5924964: sólo logs, manifiesto y continuidad de EXISTING_RELEASE, ACCESS_RECOVERED y UNREACHABLE. Las cuatro huellas SHA-256 coinciden y los logs respaldan 1597/1597 pruebas en 79 archivos, tipos/lint/build PASS. Sin hallazgos ni correcciones adicionales; aviso conocido de chunk >500 kB.

Se reutilizan las ejecuciones de la verificación conjunta inmediatamente anterior; no se ejecutaron nuevamente durante esta revisión. HTTP permanece histórico. Commit local autorizado ahora por el usuario; las menciones anteriores «sin commit» y commitCreated=false describen la etapa de ejecución. Web 1.11.0 intacta; sin cambios de producto, backend/móvil, push o despliegue. Historial preservado.

## 2026-10-26 — Verificación conjunta QA de las tres variantes de asistencia

Ejecuciones NUEVAS sobre QA `59249641962c6074e817e2277a98e4d3af540515`, con árbol inicial limpio y Web **1.11.0**: incluye EXISTING_RELEASE `79e938d`, ACCESS_RECOVERED `f52b782` y ASSISTED_RELEASE/UNREACHABLE `5924964`. AGENTS.md no existe en el repositorio ni en los ancestros consultados; continuidad y documentación actuales leídas.

- `npm test`: **1597/1597 PASS, 79/79 archivos**, 110.08 s, salida 0.
- `npm run typecheck:test`: PASS, salida 0.
- `npm run lint`: PASS, salida 0.
- `npm run build`: PASS, salida 0; conserva el aviso conocido de chunk >500 kB.

Suite global completa, sin omisiones ni cambios de permisos, configuración, concurrencia o tiempos. Se ejecutó fuera del sandbox por el ENOENT de temporales documentado anteriormente; no hubo fallo nuevo ni corrección necesaria. Tipos/lint/build ejecutados en el entorno habitual. Logs nuevos en `docs/evidence/qa-assistance-combined-2026-10-26/`; comandos, commits y huellas en [manifiesto conjunto](docs/qa-assistance-combined-evidence.json).

HTTP no se reejecutó en esta tarea: los informes previos de EXISTING_RELEASE (14), ACCESS_RECOVERED (15) y UNREACHABLE (16, incluye las tres variantes) permanecen históricos, sin atribuirlos a esta ejecución global. Las pruebas Web con mocks no acreditan nuevas llamadas Nest/PostgreSQL ni UI Android. Continúan los límites de cobertura exhaustiva de proofSource, expiración/revocación de aprobaciones, custodia/economía y operación remota descritos en los informes HTTP.

Sin cambios de producto, harness, versión, dependencias, backend o móvil; sin commit/push ni despliegue. Sólo evidencia y continuidad nuevas; historial inferior preservado.

## 2026-10-25 — Revisión y commit local QA de UNREACHABLE

Diff final revisado sobre QAf52b782: ASSISTED_RELEASE/NEW_ACTION/UNREACHABLE con inventario y doble aprobación, corrección del harness que reutiliza sesiones existentes, evidencia y continuidad. Las15 huellas previas coinciden; HTTP16/16 completo, cero errores de navegador, backend sin cambios por el harness y entorno cerrado. Dos sesiones de la misma identidad no suman dos votos; dos administradores distintos habilitan la aplicación y el replay conserva un único reembolso. Sin correcciones adicionales en esta revisión.

Se reutilizan explícitamente las ejecuciones recientes HTTP16/16 y regresiones93/93, sintaxis/formato PASS; no se reejecutaron ahora. Global1597 y tipos/lint/build anteriores siguen históricos. Backend utilizado1.13.3/f2f942e por trabajo ajeno, Web1.11.0 intacta. Commit local autorizado por el usuario; las menciones anteriores «sin commit» describen sus etapas originales. Sin backend/móvil, push ni despliegue; historial preservado.

## 2026-10-25 — ASSISTED_RELEASE UNREACHABLE con doble aprobación

Sobre QA f52b782 y Web1.11.0 intacta, se completa HTTP local de ASSISTED_RELEASE/NEW_ACTION/UNREACHABLE. Nueva asignación ACTIVE obtenida por Fleet TAKE; ORIGIN verificado con cuatro confirmaciones; constancia DRIVER UNREACHABLE vigente; inventario positivo. Sin constancia de no localización, el inventario se rechaza COUNTERPARTY_UNVERIFIED. La propuesta preparada en navegador exige dos votos: cero/uno rechazan APPLY; otra sesión de la misma identidad sigue contando uno. Segundo SUPER_ADMIN distinto produce READY; aplicación HTTP deja LIBERADO, asignación CANCELLED, dispatch OPEN y un solo reembolso. Consulta del intento y replay exacto conservan recibo; aplicar con nueva clave rechaza PROPOSAL_STALE sin duplicar efectos. No se registra un Fleet RELEASE adicional.

HTTP NUEVO `node scripts/verify-admin-references-http.mjs`: **16/16 PASS**, cero errores de navegador,65 migraciones, cursor expirado tras cinco minutos reales y cierre Nest/PostgreSQL confirmado. Incluye nuevamente ACCESS_RECOVERED y EXISTING_RELEASE/CONTACTABLE. Backend realmente ejecutado: QA `f2f942e046901551f4e4d144479d6b5bbeac0014`, paquete1.13.3 por trabajo ajeno;379 huellas coinciden con la copia compilada. Las15 fuentes de asistencia son iguales a la evidencia anterior1.13.2. No se restauró checkout ni se amplió alcance a FCM. Cambios ajenos BITACORA.md, docs/OFFER-FCM-DRIVER-AGENT-PROMPT.md y nul preservados.

Corrección del harness: primer ensayo HTTP429 por login adicional para segunda sesión. Se usan las sesiones ya creadas por API/navegador, sin ampliar límites de autenticación, relajar permisos o tiempos. Informe fallido conservado con cierre confirmado. Regresiones NUEVAS `npx vitest run src/test/admin-references.test.tsx src/test/admin-reference-access.test.tsx src/test/assistance.test.tsx src/test/assistance-api.test.ts`: **93/93 PASS,4 archivos**,8.40s. Sintaxis Node de los tres scripts y Prettier PASS. Global1597 y tipos/lint/build anteriores permanecen HISTÓRICOS, no se reejecutaron; no hubo cambios de producto.

Evidencia y fallos separados en `docs/evidence/unreachable-release-2026-10-25/`; manifiesto `docs/unreachable-release-web-evidence.json`; [recorrido y límites](docs/ASSISTED-RELEASE-UNREACHABLE-HTTP-VERIFICATION.md). Propuesta/lectura final en navegador; inventario, revisiones y aplicación por HTTP; actas humanas sintéticas. Se completa UNREACHABLE/NEW_ACTION con doble aprobación, sin afirmar matriz exhaustiva de proofSource, revocaciones/expiraciones, custodia o economía, llamadas reales, UI Android o disponibilidad remota. Sin backend/móvil, cambio de versión Web, dependencias/configuración/.env, Docker, commit/push ni despliegue. Historial preservado.

## 2026-10-25 — Revisión y commit local QA de ACCESS_RECOVERED

Diff final revisado sobre QA79e938d: harness ampliado hasta aplicación ACCESS_RECOVERED, consulta del recibo mediante receipt.result, replay y controles de sesión/servicio, evidencia y continuidad. Las 13 huellas previas coinciden; HTTP15/15 completo, sin errores de navegador, backend intacto y entorno cerrado. Una resolución, sesión vigente y asignación ACTIVE sin efectos físicos/económicos nuevos. Sin correcciones adicionales durante esta revisión.

Se reutilizan explícitamente las ejecuciones recientes HTTP15/15 y regresiones93/93, sintaxis/formato PASS; no se reejecutaron ahora. Global1597 y tipos/lint/build anteriores permanecen históricos. Commit local autorizado por el usuario, incluyendo evidencia fallida y final separadas. Las menciones anteriores «sin commit» describen sus etapas originales. Web1.11.0 intacta; sin backend/móvil, push o despliegue. Historial preservado.

## 2026-10-25 — ACCESS_RECOVERED aplicado y verificado por HTTP local

Sobre QA79e938d, Web1.11.0 intacta. Se amplía el harness existente: login DRIVER sintético posterior a la apertura, sesión seleccionada por newSessionId, propuesta Web con evidencia/identidad verificadas, rechazo APPROVALS_REQUIRED antes de revisión, aprobación por segundo SUPER_ADMIN y aplicación HTTP. El recibo devuelve ACCESO_RECUPERADO, la propuesta APPLIED; consulta del intento y replay exacto conservan el mismo resultado. GET y refresco Web confirman el estado. Una sola resolución; asignación ACTIVE con endedAt=null, dispatch/ejecución sin cambio, cero liberaciones y reembolsos; sesión vigente del conductor con refresh emitido desde la apertura y /driver/me200 antes/después. Tokens sólo en memoria, no en evidencia.

HTTP NUEVO: `node scripts/verify-admin-references-http.mjs` **15/15 PASS**, cero errores de navegador,65 migraciones, expiración real del cursor tras cinco minutos y cierre Nest/PostgreSQL confirmado. Incluye nuevamente EXISTING_RELEASE/CONTACTABLE sin duplicar efectos. Backend QA `204d4f712fb150f872e006a891595f8d64b6a2c7`,1.13.2,377 fuentes comprobadas; runtime compilado desde copia actual, no dist viejo. Cambios documentales ajenos backend (BITACORA, VERIFICATION, documentos OFFER-FCM y nul) preservados.

Único fallo nuevo: aserción del harness leía result directamente en la consulta de intentos; el contrato devuelve receipt.result. Se corrigió sólo el harness, se conservó el informe fallido y se repitió completo. Sin correcciones nuevas de producto ni backend. Pruebas NUEVAS: `npx vitest run src/test/admin-references.test.tsx src/test/admin-reference-access.test.tsx src/test/assistance.test.tsx src/test/assistance-api.test.ts` **93/93 PASS,4 archivos**,5.43s; sintaxis Node de ambos scripts y Prettier focalizado PASS. Global1597 y tipos/lint/build previos se conservan como HISTÓRICOS, no se reejecutaron para este cambio de harness.

Evidencia: `docs/evidence/access-recovered-2026-10-25/`; manifiesto `docs/access-recovered-web-evidence.json`; [recorrido y límites](docs/ACCESS-RECOVERED-HTTP-VERIFICATION.md). Propuesta/refresco en navegador; revisión y aplicación por HTTP. No se acredita UI Android, llamadas reales, revocación de todas las sesiones anteriores, UNREACHABLE/doble aprobación ni disponibilidad remota. Se resuelve el pendiente de aplicación ACCESS_RECOVERED, conservando entradas anteriores como historia. Sin backend/móvil, versión, dependencias/configuración/.env, Docker, commit/push o despliegue.

## 2026-10-25 — Revisión y commit local QA de EXISTING_RELEASE

Diff final revisado sobre QA9e4af36: recorrido HTTP completo EXISTING_RELEASE/CONTACTABLE, refresco de permisos con revisión invariable, regresión, harness y evidencia. Las 24 huellas previas de fuentes/documentación/evidencia coinciden; informe HTTP completo14/14, sin errores de navegador y con cierre confirmado. Sin nuevas correcciones de producto durante esta revisión. Suite global1597/1597, tipos/lint/build y HTTP14 se reutilizan del pase reciente comprobado; no son nuevas ejecuciones de esta revisión.

Commit local autorizado ahora por el usuario, incluyendo continuidad y avisos históricos actualizados. Las menciones anteriores «sin commit» corresponden a sus etapas originales. Versión1.11.0 intacta; backend/móvil sin cambios; sin push ni despliegue. Se conservan los límites de ACCESS_RECOVERED completo, UNREACHABLE y UI Android. Historial preservado.

## 2026-10-25 — Contraste del adjunto de referencias backend 1.13.2

El adjunto recibido vuelve a describir la integración ya implementada en QA9e4af36 y completada por los cambios pendientes de EXISTING_RELEASE. Se conserva íntegramente ese trabajo. Comprobación documental NUEVA: backend QA `204d4f712fb150f872e006a891595f8d64b6a2c7`, paquete1.13.2; 377 huellas de las fuentes ejecutadas coinciden con el checkout actual; 22 huellas de implementación/evidencia coinciden antes de esta actualización; schema Web de las siete secciones idéntico a OpenAPI. Los únicos cambios backend visibles siguen siendo BITACORA.md y nul, ajenos y preservados. AGENTS.md no existe en el repositorio ni ancestros consultados.

No fue necesario rehacer código de producto ni ejecutar otra vez las pruebas: se reutilizan explícitamente los resultados recientes del mismo árbol (global1597/1597, tipos/lint/build PASS, HTTP14/14 con cierre confirmado). Esto es un contraste documental y de huellas, no una nueva ejecución funcional. Se añaden avisos a los dos informes históricos para evitar interpretar contactSourceRef, participationId o movementContext como ausentes. Los límites de ACCESS_RECOVERED completo, UNREACHABLE y UI Android permanecen explícitos; EXISTING_RELEASE/CONTACTABLE está completado con datos sintéticos. Sin nuevo commit/push, versión, backend/móvil, Docker o despliegue. Historia preservada.

## 2026-10-25 — EXISTING_RELEASE completo por HTTP local

Ampliación sobre QA `9e4af36`, Web 1.11.0 intacta. Se completa el pendiente de EXISTING_RELEASE / CONTACTABLE con datos sintéticos: TAKE/RELEASE Fleet reales generan el recibo original; dos identidades verificadas y ocho confirmaciones; inventario positivo sin obligaciones; propuesta preparada en navegador; revisión HTTP de segundo SUPER_ADMIN; aplicación y replay exacto. GET y refresco Web confirman LIBERADO. Los controles antes/después conservan una liberación, un reembolso, asignación CANCELLED sin cambios y cero obligaciones/movimientos/cobro. Sin insertar recibos artificiales ni modificar estados de asistencia directamente en base.

Ejecución HTTP NUEVA: `node scripts/verify-admin-references-http.mjs`, **14/14 PASS**, cero errores de navegador, 65 migraciones, cursor expirado tras cinco minutos reales y Nest/PostgreSQL cerrados. Fuentes backend comprobadas sin cambios. Se verifican rechazos por inventario/confirmaciones ausentes y falta de aprobación; no se omiten barreras para completar el recorrido. Las declaraciones humanas son sintéticas; revisión/aplicación se ejercitan por HTTP, no se atribuyen a formularios Web.

Fallo Web verificado y corregido: Actualizar expediente conservaba referencias/permisos cuando el flag cambiaba sin incrementar la revisión. El contenido se renueva con dataUpdatedAt, reconsulta permisos y descarta preparación anterior, conservando el intento durable exterior. Regresión nueva incluida. El harness normaliza datetime-local para segundos cero. Una ejecución interrumpida no produjo informe y su PostgreSQL residual fue identificado/cerrado; no se declara PASS. Primera suite global bloqueada por ENOENT de temporales del sandbox (79 archivos sin tests ejecutados); repetida sin ese aislamiento, sin cambiar configuración o tiempos.

Validación NUEVA final: `npm test` **1597/1597 PASS, 79 archivos**,101.05s; tipos, lint, build y formato focalizado PASS. Archivo focalizado de asistencia **44/44 PASS**,5.98s. Permanece el aviso conocido de bundle>500kB. Informes fallidos y finales separados en `docs/evidence/existing-release-2026-10-25/`; [recorrido y límites](docs/EXISTING-RELEASE-HTTP-VERIFICATION.md), manifiesto `docs/existing-release-web-evidence.json`. Los informes anteriores (incluido HTTP12 y global1596) siguen siendo históricos; esta entrada resuelve su pendiente de EXISTING_RELEASE, no el de ACCESS_RECOVERED completo o UNREACHABLE/UI Android/operación real.

Sin cambios backend/móvil, versión, dependencias, configuración, .env, commit/push ni despliegue. Se preservan los cambios ajenos de backend BITACORA.md y nul; no se tocaron. Historia inferior intacta.

## 2026-10-25 — Revisión final y commit local QA de referencias administrativas

Diff revisado sobre QA b55f772, conservando los commits de B2B y zonas. Las 32 huellas de implementación y evidencia coincidieron antes de esta actualización. Sin correcciones adicionales de producto durante la revisión.

Comprobación NUEVA: `npx vitest run src/test/admin-references.test.tsx src/test/admin-reference-access.test.tsx src/test/assistance.test.tsx src/test/assistance-api.test.ts`: **92/92 PASS, 4 archivos**, 5.89s. Log archivado en `docs/evidence/qa-combined-admin-references-2026-10-25/admin-references-commit-review.txt`. La suite global 1596/1596, tipos, lint, build y HTTP 12/12 de la implementación anterior se conservan con huellas verificadas; no se reejecutaron en esta revisión. Cierre sintético confirmado en el reporte HTTP, sin errores de navegador. EXISTING_RELEASE completo sigue pendiente; ACCESS_RECOVERED acredita propuesta y barrera de revisión, no aplicación completa.

Commit local autorizado ahora por el usuario: integración, pruebas, evidencia HTTP y continuidad. La mención «sin commit» de la entrada anterior describe aquella etapa. Web 1.11.0 intacta; sin push, publicación, despliegue ni modificaciones backend/móvil. Historial preservado.

## 2026-10-25 — QA conjunta y referencias administrativas de asistencia

Verificados juntos los commits QA `263a4b9` (B2B/paquete) y `b55f772` (zonas). Baseline NUEVA antes de ampliar: `npm test` **1566/1566 PASS, 77 archivos**,108.61s; `npm run typecheck:test`, `npm run lint`, `npm run build` PASS. No se corrigieron fallos de esos commits ni se reutilizó la cifra histórica1563 como ejecución actual.

Por aclaración expresa del usuario se implementó después el adjunto de referencias administrativas: siete secciones tipadas/validadas contra OpenAPI, selectores SUPER_ADMIN, paginación completa, partes/canales autorizados, participación real para primera obligación, sesión y recibo original en propuestas, declaración SHIPPING_DECLARATION exacta y evidencia con hash del servidor. PROVIDER_ADMIN/movementContext, B2B, zonas y desvinculación conservados. Sin crear permisos desde caché. Catálogos sólo en memoria, cancelación/limpieza por actor/caso; cuerpos sensibles excluidos del intento durable y reinicio limitado a consulta/cierre técnico, conservando identidad y replay exacto en memoria.

Suite GLOBAL final NUEVA: `npm test` **1596/1596 PASS,79 archivos**,105.33s. Tipos de tests, lint global, build y formato focalizado PASS. Schema de respuesta generado comparado con OpenAPI local: coincidencia exacta. Se conserva aviso de bundle>500kB. Ningún test omitido, ningún permiso relajado y sin aumentar tiempos de pruebas para ocultar fallos.

HTTP NUEVO final: `node scripts/verify-admin-references-http.mjs` **12/12 comprobaciones PASS**, Nest/PostgreSQL sintéticos y65 migraciones. Incluye siete secciones/paginación, proveedor403 y cursores ajenos, fuente alterada/ajena/obsoleta, contribución→acta→identidad desde navegador, respuesta perdida/recibo/replay exacto, sesión→propuesta con barrera de revisión, primera obligación, parada→parte, cobro original→DECLARED sin modificar original, recibo histórico con requestId exacto,1280/320px/teclado/flagOFF y cursor expirado tras cinco minutos reales. Cierre Nest/PostgreSQL confirmado; fuentes backend verificadas sin cambio.0 errores de navegador. El recibo de liberación es fixture histórico; **no se acredita EXISTING_RELEASE completo**. Capturas revisadas sin referencias privadas, cuerpos o credenciales.

Backend leído: commit `204d4f7`, paquete1.13.2; ampliación asistencia1.0.0/schemaVersion1,65 migraciones. Su handoff refiere pruebas originales1.13.1, sin acreditar disponibilidad remota. Harness compila una copia actual en scratch WSL, utiliza dependencias locales, PostgreSQL desechable y datos sintéticos, bloquea red externa e ignora .env. El código/backend móvil no se modifica. Los43E2E/765unit/40B2B backend son HISTÓRICOS, no pruebas Web.

Fallos nuevos corregidos: el formulario UNKNOWN exigía importe HTML pese a enviar null; fixture unitario de evidencia incompleto; sincronización inicial del puente WSL; selección de evidencia obligatoria en inventario; fixture de conductor que intentaba usar una ruta LEGACY con modalidad DRIVER_TAKE (se usa el conductor sintético ya habilitado por APIs FLEET); fixture de huella obsoleta que violaba la restricción de asignación activa (sólo cambia updatedAt en datos desechables). No se modificaron reglas backend para resolverlos. La captura móvil se realiza con animaciones deshabilitadas para no fotografiar una transición del menú.

Documento de integración, contratos y límites: [FLEET-ASSISTANCE-ADMIN-REFERENCES-WEB.md](docs/FLEET-ASSISTANCE-ADMIN-REFERENCES-WEB.md). Evidencia nueva: `docs/evidence/qa-combined-admin-references-2026-10-25/`; manifiesto `docs/admin-references-web-evidence.json`. EXISTING_RELEASE completo permanece pendiente: el selector del recibo histórico no acredita inventario sin obligaciones, confirmaciones, aprobaciones ni aplicación. No se prueba UI Android, llamadas humanas, operación remota o proveedores reales. Web1.11.0 intacta; sin commit/push, publicación, despliegue, Docker ni .env. Historial inferior preservado.

## 2026-10-25 — Revisión y commit separado QA de zonas del independiente

Diff de zonas revisado sobre QA263a4b9, conservando el commit B2B separado. SUPER_ADMIN usa profileId real, catálogo activo paginado y protocolo de ofertas con requestId en body; intención cifrada y replay exacto, conflicto con revisión explícita y lista vacía confirmada. Se incluyen la estabilización de fixtures/etiquetas y maxWorkers4 documentados. Sin cambios adicionales de código de producto durante esta revisión.

Nueva comprobación: `npx vitest run src/test/independent-zones-api.test.ts src/test/independent-zones.test.tsx src/test/driver-portal.test.tsx src/test/delivery-assignments-api.test.ts src/test/delivery-assignments.test.tsx`:107/107 PASS,5 archivos. Las34 huellas anteriores de fuentes/evidencia verificadas coinciden (se excluyen los dos documentos compartidos de continuidad ampliados por B2B). HTTP18/18 PASS con cierre confirmado y backend intacto se reutiliza, no se reejecuta. Suite global1563/1563, tipos/lint/build previos permanecen como evidencia histórica, no nuevos resultados de esta revisión. Android UI sigue pendiente.

Commit local autorizado de zonas, pruebas, evidencia HTTP, handoff y continuidad; versión Web1.11.0 intacta. Manifiesto actualizado con huellas de revisión y Git, manteniendo la evidencia de la ejecución original. Sólo se normalizan espacios finales de logs y EOF documental para el diff; no se alteran comandos/resultados. Sin backend/móvil, push, publicación, despliegue ni activación. Historial inferior preservado.

## 2026-10-25 — Revisión y commit local QA del portal B2B

Diff B2B revisado; fuentes públicas, paquete regenerable y evidencia incluidos en commit local autorizado. Se preservan sin incluir los cambios pendientes de zonas (incluida su continuidad local). Se normalizan a LF las fuentes textuales del ZIP para regenerarlo idéntico tras checkout Windows; 10/10 comprobaciones de paquete/rutas reejecutadas PASS y SHA256 del ZIP sin cambio. Las 25 pruebas de portal, tipos/lint/build y navegador anteriores se reutilizan como evidencia, no como nueva ejecución. No se modifica versión ni se hace push, publicación, envío o despliegue.

## 2026-10-25 — Portal B2B sincronizado y paquete local para integradores

QA19d30bc, Web1.11.0 sin incremento. Sincronizadas las cinco fuentes públicas del backend1.13.1;20 operaciones método+ruta exactas y schemas de automaticDispatchSearch/search. Visor/descarga leen el mismo asset. Revalidación contra backend9af2185:1.13.0→1.13.1 sólo cambia info.version; búsqueda automática corrige atraso local y no se anuncia como novedad de1.13.1. Tres referencias fuera del paquete aprobado se resuelven a secciones públicas, sin copiar handoffs. Nueva navegación de búsqueda y tabla GPS corregida a320px. Se conservó el trabajo previo de zonas/desvinculación/asistencia.

Paquete local de11 archivos y ZIP determinista en `.tmp/b2b-integrator-package-2026-10-25.zip`, SHA256 `e2744137f5e5395d87b644fbeb1f540753662ddb0aa477becd59ccff16ac00f0`. Rotulado «Borrador para revisión — no enviado/no publicado», fuera de public/dist y sin enlace público al ZIP. Fuentes y regeneración: `docs/b2b-integrator-package/` y `node scripts/package-b2b-integrators.mjs`. Incluye cambios, matriz de disponibilidad, plan sintético, comunicación existente/nueva y manifiesto sin informes internos. Destinatario/canal/entorno/soporte/fecha y disponibilidad remota por confirmar; distribución requiere instrucción posterior.

Pruebas NUEVAS: `npx vitest run src/test/developers.test.tsx`25/25 PASS; `node --test scripts/b2b-integrator-package.test.mjs scripts/check-developers-entry.test.mjs`10/10 PASS; `node scripts/sync-public-b2b.mjs --check`, `npm run typecheck:test`, `npm run lint`, `npm run build` y formato focalizado PASS. Build conserva advertencia de chunk>500kB. Navegador `node scripts/verify-b2b-integrator-browser.mjs`:16 recorridos y10 descargas reales en1440/320px, MIME/bytes/schemas correctos,0 errores y0 llamadas externas/API, red externa bloqueada. ZIP real extraído por Windows, allowlist/hashes exactos y regeneración idéntica. Se corrigieron carreras del harness, mapeo de enlaces codificados y expectativas estáticas obsoletas TLS de nginx (configuración intacta).

No se ejecutó suite global Vitest ni HTTP funcional backend en esta tarea;1563 pruebas/18 HTTP de zonas y40 B2B backend son HISTÓRICOS, no resultados nuevos. No se declara disponibilidad remota ni receptor de integrador probado. [Informe y comandos](docs/B2B-INTEGRATOR-PACKAGE-WEB.md), [evidencia](docs/b2b-integrator-evidence.json). Sin modificar backend/móvil, .env, dependencias, datos reales, Docker, migraciones, versión, commit/push, despliegue, publicación, credenciales, mensajes o activación remota. Historial inferior preservado.

## 2026-10-25 — Zonas propias del independiente y sincronización backend 1.13.1

Web 1.11.0 sobre QA base 19d30bc, sin cambio de versión ni commit. Integración SUPER_ADMIN de GET/PUT offer-zones con profileId real, catálogo activo paginado, confirmación de lista vacía e intención cifrada durable por actor/entorno/perfil. Replay conserva body/requestId; el recibo histórico no sustituye proyección vigente; conflicto exige revisión humana. No se rehacen desvinculación 1.0.0 ni asistencia/movementContext.

Validación nueva: suite GLOBAL final `npm test` **1563/1563 PASS, 77 archivos**, 99.25s; tipos de tests, lint global, build y formato focalizado PASS. Se conservan advertencia de chunk >500kB y los informes históricos inferiores. Baseline de esta tarea:1508 PASS/20 FAIL; se corrigieron fixtures de trackingMode/etiquetas y se limitó la concurrencia jsdom a4 sin omitir tests ni ampliar deadlines. Los fallos nuevos de fixtures/composición y clic previo a habilitación también quedaron corregidos; pases intermedios archivados.

HTTP nuevo `node scripts/verify-client-sync-http.mjs`: **18 comprobaciones PASS** con Nest/PostgreSQL sintéticos en WSL; zonas visibles en lectura DRIVER sin selección/turno automáticos, pérdida de respuesta/replay, otro administrador, vaciado y flag OFF. Se reejecutaron salida/movementContext y se ampliaron ACCOUNT_CLOSING/reauth, cursor expirado tras cinco minutos reales y custodia resuelta por APIs existentes. Backend compilado desde fuentes actuales verificadas; procesos cerrados y backend intacto. Routing/mail simulados y FCM/socket desactivados. Esto no acredita UI Android ni reutiliza cifras históricas backend como resultados Web.

Implementación, matriz y límites: [informe](docs/INDEPENDENT-OFFER-ZONES-WEB.md). Reproducción móvil pendiente: [handoff](docs/INDEPENDENT-OFFER-ZONES-MOBILE-HANDOFF.md). Comandos, intentos fallidos, logs, capturas y huellas: [manifiesto](docs/client-sync-web-evidence.json), [evidencia](docs/evidence/client-sync-2026-10-25/report.json). No hay bloqueo local de zonas por el futuro contexto de asistencia. Retención de siete días y ciertos errores se cubren con Vitest simulado, no HTTP real. Sin backend/móvil, dependencias, .env, datos operativos, Docker, versión, commit/push, mensajes externos, despliegue o activación remota. Historial inferior preservado.

## 2026-10-24 — Revisión para commit local QA y versión Web 1.11.0

Diff final de desvinculación y transición independiente revisado; 41 huellas previas de implementación/evidencia coinciden. Versión Web incrementada de1.10.0 a1.11.0 en package.json y package-lock.json, sin cambios de dependencias; el contrato funcional permanece1.0.0. Build con1.11.0 PASS, con la advertencia conocida de chunk >500kB. Evidencia HTTP vigente:12 comprobaciones PASS; se reutiliza sin atribuir una nueva ejecución al cambio de versión. También se conservan63 pruebas nuevas PASS,325 focalizadas y los límites/fallos globales documentados abajo.

Commit local autorizado en QA con código, pruebas, continuidad y evidencia. El manifiesto registra esta revisión previa al commit y sus huellas; el SHA del commit corresponde a la revisión Git que contiene esta entrada. Sin push, despliegue, activación remota ni cambios backend/driver. Historial inferior preservado.

## 2026-10-24 — Desvinculación Web 1.0.0 implementada localmente

QA base 829d012. La autorización posterior sustituye el alcance documental previo: cliente tipado validado con OpenAPI, navegación proveedor/admin, START/RECHECK por capacidades, detalle histórico, avisos y recuperación cifrada por cuenta/entorno/proveedor implementados. SUPER_ADMIN no inicia salidas; APPLIED/PENDING no se presenta como desvinculación completada. Se conserva asistencia/movementContext y operación FLEET/independiente previa.

Validación Web: 325 pruebas focalizadas PASS; tras retirar recibos privados en memoria al perder autoridad y conservar el recibo COMPLETED ante el 404 esperado del contexto, 63 pruebas nuevas PASS y build PASS. Tipos, lint global y formato focalizado PASS. Suite global anterior al último ajuste: 1506 PASS/21 FAIL; 18 fallos de asignaciones (17 UI y1 etiquetas) coinciden con deuda histórica. Los3 fallos de dispatch/finalización sensibles a carga pasan al ejecutar sus archivos completos aparte (96/96). Se actualizaron las expectativas de navegación por sus enlaces vigentes. Build conserva advertencia de chunk >500kB.

HTTP final: 12 comprobaciones PASS, incluida conciliación histórica después de COMPLETED; procesos cerrados y backend intacto. Comandos, capturas, huellas y límites en [informe de integración](docs/FLEET-EXIT-INDEPENDENT-TRANSITION-WEB.md) y [manifiesto](docs/fleet-exit-web-evidence.json). No se atribuyen a Web las177 E2E/765 unitarias/40 B2B previas del backend. Se mantienen documentadas las ramas no ejecutadas por HTTP. Sin backend/driver, dependencias, configuración, .env o versión modificados; sin Docker, datos reales, commit/push, despliegue o activación remota. Historial inferior conservado.

## 2026-10-24 — Diseño Web de desvinculación y transición independiente 1.0.0

QA base 829d012; sólo diseño documental, sin implementación de la ampliación. [Documento de integración](docs/FLEET-EXIT-INDEPENDENT-TRANSITION-WEB-DESIGN.md): experiencias PROVIDER_ADMIN/SUPER_ADMIN separadas, navegación y archivos previstos, estados de afiliación/salida/elegibilidad, rutas/DTO futuros, intención cifrada y recuperación START por affiliationId, privacidad histórica, avisos HTTP y matriz X01–X30 prevista.

Comprobación documental y estática exclusivamente: cuatro documentos backend leídos en sólo lectura y recorridos Web contrastados. API nueva no disponible; no se ejecutaron pruebas funcionales, mocks ni HTTP. Pendientes concretos de scope provider, filtros de avisos, schema REJECTED, allowlist de cuenta restringida y selector Web de zonas identificados; políticas S1–S10 conservadas. Sin código, dependencias, configuración, .env, backend/driver, datos operativos, Docker, commit/push o despliegue. Asistencia/movementContext, FLEET e independiente previos permanecen vigentes. Historial inferior conservado.

## 2026-10-24 — Revisión y commit local de movimientos del proveedor

Diff final revisado para commit local autorizado en QA: movementContext PROVIDER_ADMIN, declaraciones, disputas, recuperación y evidencia HTTP. Las 33 huellas del manifiesto coinciden con fuentes y artefactos del pase validado; se reutilizan 158 pruebas focalizadas, 20 comprobaciones HTTP reales, tipos/lint/build y revisión visual. No se repiten suites ni se modifica código. Sin push, despliegue o activación. La revisión Git que contiene esta entrada identifica el commit; el manifiesto conserva el estado anterior al commit durante la verificación.

## 2026-10-24 — movementContext PROVIDER_ADMIN integrado localmente

Web vigente: C:/Users/zorgl/Documents/mandaria-frontend, QA base 1ec1a83. El backend actual ya ofrece proyección provider: se sustituye el bloqueo histórico general. Selección de combinaciones autorizadas, dinero exacto, declaración pendiente, disputa por movement.id y recuperación cifrada implementadas; las contrapartes ambiguas siguen bloqueadas con explicación.

Validación propia Web: 158 pruebas focalizadas, 20 comprobaciones HTTP reales contra Node/PostgreSQL aislados en WSL, tipos/lint/build PASS y revisión visual. Se conservan consola SUPER_ADMIN, FLEET 1.0.0 e independiente 1.1.0. Entorno de ensayo cerrado; backend intacto. [Informe vigente y límites](docs/FLEET-ASSISTANCE-PROVIDER-MOVEMENTS-WEB.md) · [Evidencia](docs/fleet-assistance-provider-movements-evidence.json). Activación remota/producción pendiente por separado; sin commit, push, despliegue ni cambios de .env. Las entradas inferiores son históricas.

## 2026-10-23 — Revisión para commit local de asistencia en QA

Commit local autorizado con implementación y evidencia HTTP actualizada; sin push ni despliegue. Diff revisado y huellas de fuentes/capturas contrastadas con el manifiesto: coinciden. Se reutilizan 119 pruebas focalizadas y 14 comprobaciones HTTP reales, tipos/lint/build y revisión visual del pase final, sin repetir suites ni modificar código. Los bloqueos de referencias backend siguen documentados; no se declara integración completa ni activación productiva. El SHA del commit se obtiene de la revisión Git que contiene esta entrada.

## 2026-10-23 — Asistencia Web contra backend actual (continuación)

QA base 7488fc8; se conserva la implementación previa. La ampliación movementContext es sólo DRIVER y no concede referencias al dueño. Ahora el upload conserva únicamente huellas, exige reselección del original tras reinicio y mantiene la reserva hasta confirmar atómicamente el siguiente paso. Selectores administrativos aprovechan identidades históricas y participationId de obligaciones existentes; filtros de estado, envío, proveedor y límite integrados. Proyecciones antiguas sin capacidades no conceden comandos.

[Informe vigente, pruebas y bloqueos exactos](docs/FLEET-ASSISTANCE-WEB-CURRENT.md). Validación final: 119 pruebas focalizadas, 14 comprobaciones HTTP real, tipos/lint/build PASS y capturas revisadas; entorno de ensayo cerrado. No se declara integración completa: faltan canales registrados, referencias propias del dueño y selectores documentados. Backend actual comparado con Windows y recompilado en scratch WSL para HTTP sintético. Sin .env compartidos, Docker, backend/driver modificados, proveedores reales, commit/push ni despliegue. Las entradas siguientes conservan los resultados históricos.

## 2026-10-23 — Asistencia y conciliación: Web local y HTTP

Web vigente en C:/Users/zorgl/Documents/mandaria-frontend, QA base 7488fc8. UI por rol, cliente tipado, intentos cifrados y recuperación, evidencia privada y propuestas/votos implementados. Chrome → Nest WSL → PostgreSQL sintético: 11 comprobaciones HTTP PASS; 95 pruebas focalizadas PASS, typecheck:test, lint y build PASS. Capturas dueño 1280/320 y admin 1280 revisadas. Suite global no repetida; fallos históricos no declarados resueltos.

Integración aún incompleta: faltan referencias autorizadas de canal registrado, participación, partes/movimientos propios y otros selectores; se bloquean comandos dependientes. El HTTP real confirmó que incluso admin recibe contactSourceRef redactado. [Implementación, recorridos y faltantes exactos](docs/FLEET-ASSISTANCE-WEB.md) · [Evidencia](docs/fleet-assistance-web-evidence.json). Backend/DB de prueba cerrados, fuentes backend intactas; sin .env, datos/proveedores reales, commit/push o despliegue. Esta entrada actualiza el contexto; las entradas inferiores conservan su historial.

## 2026-10-23 — Integración HTTP FLEET local verificada

Web vigente en C:/Users/zorgl/Documents/mandaria-frontend (QA, base 58f4d519). Chrome → Vite → Nest en WSL → PostgreSQL aislado: **10 escenarios PASS**, autenticación y autorización reales con identidades sintéticas. Recuperación de gasto tras respuesta perdida: mismo cuerpo/UUID, operaciones 2 → 3 → 3, ACTIVE conservado y ledger sin cambios. Corregido el mensaje del cursor malformado que el backend devuelve como 409 ECONOMIC_CONTEXT_CHANGED.

34 pruebas FLEET PASS; tipos de pruebas, build y lint focalizado PASS. Capturas 1280/320 revisadas. Backend y PostgreSQL de ensayo detenidos, auxiliares cerrados. Sin despliegue ni proveedores reales; sin cambios de .env, Docker o fuentes backend. [Informe HTTP](docs/FLEET-DIRECT-TAKE-HTTP-INTEGRATION.md) y [evidencia HTTP](docs/fleet-direct-take-http-evidence.json). Esta entrada sustituye el estado “integración pendiente” de las entradas históricas siguientes; sus resultados anteriores se conservan.

## 2026-10-23 — Web FLEET implementada localmente

Contexto vigente: C:/Users/zorgl/Documents/mandaria-frontend, rama QA, base 58f4d519; checkout inicialmente limpio, sin AGENTS.md. Se sustituye sólo el alcance anterior de diseño: contexto/capacidades, observación privada por segmentos y gasto por conductor implementados; ADMIN_DISPATCH preservado y DRIVER_TAKE/PAUSED sin mutaciones de envío. Contratos FLEET 1.0.0 e independiente 1.1.0 consultados en backend local, sólo lectura.

296 pruebas focalizadas finales PASS; suite completa previa al último endurecimiento 1352 PASS/20 fallos previos documentados. Build PASS; Chrome sintético 1280/320, foco/Enter y privacidad PASS. Tipos/lint y manifiesto final en [informe y límites](docs/FLEET-DIRECT-TAKE-WEB.md) y [evidencia](docs/fleet-direct-take-web-evidence.json). Integración HTTP real pendiente: WSL conserva clústeres de prueba detenidos, sin API activa. No confundir fixtures o evidencia backend histórica con E2E Web. Sin .env, Docker, backend/App, datos reales, commit/push, despliegue ni activación. Las entradas siguientes son historia preservada.

## 2026-10-22 — Snapshot de dirección por parada en precotización

Rama feat/prequote-stop-addresses desde QA 58f4d51, sin commit ni push. Causa: la precotización sólo guardaba coordenadas y Detalles reconstruía la dirección con geocodificación inversa, que devuelve el elemento más cercano al punto y no el lugar elegido. Web preparada para el contrato solicitado al backend: `stopAddresses` [{sequence, address}] fuera de `conditions`, opcional, sin precio ni hash.

Envío detrás de VITE_PREQUOTE_STOP_ADDRESSES (false por defecto; .env.example, Dockerfile y README) porque el ValidationPipe global del backend rechaza campos desconocidos. Sólo se envía texto elegido en autocompletado o búsqueda; mapa, dispositivo y etiquetas genéricas no. Lectura siempre activa: Detalles prellena el snapshot sin llamar a Google y conserva la geocodificación inversa para paradas sin snapshot. Ajustar precotización reutiliza lo editado en Detalles o, si no hay, el snapshot. Snapshots malformados, duplicados o >300 se ignoran. Coordenadas cotizadas y DeliveryStopDto.address obligatorio sin cambios.

Pendiente: backend con `stopAddresses` desplegado; después activar la variable en el build de QA y probar con navegador real. Sin backend real ni navegador en esta tarea.
## 2026-10-21 — Integración de main en QA

Merge de main 8b864c5 sobre QA 0409015 (base común 06d9766) en worktree mandaria-frontend-qa, rama merge/main-into-qa. Once conflictos resueltos conservando ambos lados: CSP de Google Maps de QA más blob: de main en img-src; transporte con rama blob de main y parseo estricto/Retry-After de QA; códigos BUSINESS/CUSTOMER y VERIFICATION/LICENSE unidos; Login con next=business y next=onboarding y redirección de sesión restringida; rutas de cliente y de verificación/baja juntas. Bitácoras, README e informe de compatibilidad conservan ambos historiales.

Ajustes propios de QA: main desactivó en Web la ejecución detallada porque su backend no la ofrece; QA sí la ofrece, así que se conservan ExecutionRecovery, la página y el enlace de incidencias de custodia (sin HistoricalOperationsNotice). sessionIdentity acepta CUSTOMER, que main rechazaba y habría impedido iniciar sesión a clientes. verification-entry envía a /dashboard los roles sin expediente propio.

Validación nueva: tsc -b, typecheck:test, ESLint y build PASS (advertencia previa chunk >500 kB). Vitest completo 1323/1344; las 21 fallas coinciden con QA limpio (22 fallas): 20 deterministas preexistentes en delivery-assignments y flows, más fallas intermitentes por carga que pasan aisladas. Dos pruebas ajustadas a la semántica de QA y una nueva para CUSTOMER. Sin navegador, backend real, push ni despliegue. Requiere backend QA con /auth/me?projection=session y los endpoints de verificación y baja de main.
## 2026-10-21 — Revisión para publicar historial en main

Commit/push autorizados. Fetch nuevo 0/0 e índice vacío; seis archivos propios revisados, sin cambios ajenos en este checkout. Se reutilizan 104 pruebas Web y 25 E2E backend de la tarea anterior, tipos/build/lint; no se repiten suites. Backend compatible requerido para la nueva consulta paginada. SHA remoto se comprobará tras push normal. Sin despliegue ni activación.
## 2026-10-21 — Historial de aceptaciones personales

Implementado en main base 7f4356b, inicialmente limpio. Nueva sección en onboarding con enlaces por ID/version/fecha, identificación vigente por receipt actual, paginación 20, estado vacío y fallo con reintento. Caché por actor/página, gcTime 0; desmontaje y cambio de página no muestran datos anteriores. No se almacenan URLs ni se envían aceptaciones. La lectura no modifica bloqueos de V2 ni admisión.

Requiere GET /api/v1/driver/verification-acceptances, implementado localmente en backend, sólo DRIVER personal autenticado. Respuesta paginada estándar, campos mínimos; máximo 100. Sin migraciones. Fallo del endpoint se muestra como error, nunca como pérdida del historial. Historial FLEET fuera de alcance.

Validación nueva: 104 pruebas PASS en archivos completos verification-pages (45), documentary-availability y onboarding-production (59); nuevos casos para V1/V2, paginación/carga, error/reintento y descarte de caché al desmontar. typecheck:test, ESLint focalizado, build y diff PASS. Advertencia previa chunk >500 kB. Backend: 25 E2E HTTP/PostgreSQL aislados, incluidos paginación, acceso propio, aislamiento ajeno y ningún cambio de aceptaciones. No navegador/VM nuevos; no acreditar integración desplegada. Evidencia anterior conservada.

Archivos propios: src/verification/acceptance-history.tsx (nuevo), pages.tsx, service.ts, src/test/verification-pages.test.tsx y continuidad. Sin activación, aceptación, aprobación sintética, commit, push ni despliegue. Pendiente desplegar backend/Web compatibles y comprobar navegación real.
## 2026-10-21 — Revisión para commit/push del enlace histórico

Autorizado publicar en main. Fetch nuevo: 0/0, índice vacío; cinco archivos propios revisados, sin cambios ajenos en este checkout. Se reutilizan 41 pruebas Web y 24 E2E backend, tipos/build/lint de la tarea anterior; no se repiten suites. Backend compatible requerido para recibir latestAcceptance. Diff e índice revisados; SHA remoto se confirmará tras push normal. Sin despliegue, aceptación de términos ni activación.
## 2026-10-21 — Enlace a aceptación histórica con versión vigente pendiente

Solicitud implementada en main base a97cec1e, inicialmente limpio. DriverOnboarding usa terms.acceptance vigente y, en su ausencia, terms.latestAcceptance como comprobante anterior con aclaración de que no sustituye términos vigentes. El campo es opcional: backend antiguo o valor null no generan enlace inventado. Mantiene bloqueos, casillas sin marcar y ausencia de envío automático. Backend compatible añade sólo referencia personal de lectura; sin migración.

Validación nueva: 41/41 en archivo completo verification-pages.test.tsx (cuatro casos nuevos), typecheck:test, ESLint focalizado, build y diff correctos. Build mantiene advertencia previa de chunk >500 kB. Backend validó 24/24 E2E con PostgreSQL aislado, conservando V1 antes/después de aceptación V2; no se ejecutó navegador ni VM para esta corrección. Fallos intermedios por inserción fuera del componente, aclaración ausente y consulta asíncrona corregidos y excluidos del resultado final.

Archivos: src/verification/pages.tsx, types.ts, src/test/verification-pages.test.tsx y estas bitácoras. Backend expone GET /api/v1/driver/onboarding -> terms.latestAcceptance {id,version,acceptedAt}|null, limitado a DRIVER personal del actor, orden fecha/id descendente. No cambia permisos, recuperación ni aceptaciones. Pendiente despliegue manual y verificación VM; no constituye historial completo. Sin activación, documentos reales, commit, push ni despliegue.
## 2026-10-21 — Revisión para publicar corrección del mensaje en main

Autorización explícita de commit/push sólo Web. Fetch nuevo: main a468d1e61897c573fde47e19a9a5dca74f53b196 sincronizada 0/0 e índice vacío. Revisados seis archivos propios: dos traductores, pruebas de páginas, informe y continuidad. Sin cambios ajenos en este checkout. Se reutiliza la validación anterior de 51 pruebas, tipos, lint y build; no se repiten suites. Diff sin errores. Push normal a origin/main; confirmación del SHA remoto se entregará al propietario. Los términos V2 permanecen exclusivamente como propuestas del repositorio backend. Sin publicación de textos, admisión ni despliegue.
## 2026-10-21 — Mensaje de documentos faltantes en confirmación

Main base a468d1e, checkout inicialmente limpio. Causa comprobada: useCommand notificaba con format.message, pero Confirm/ActionForm mostraba ApiError.message del normalizador general, sin traducción de VERIFICATION_DOCUMENTS_PENDING. Se añadió sólo ese código a normalizeError y se alineó la traducción documental: Faltan documentos requeridos con formato validado. Revisa las categorías del expediente y completa las cargas pendientes. No se inventa qué documento falta; backend no expone esa lista. Conflictos desconocidos conservan mensaje genérico y no se muestran cuerpos crudos.

Regresión nueva: identidad y unidad fallaron antes con el mensaje genérico; después pasan dentro del diálogo, un solo comando, misma revisión y cancelación sin reenvío. Validación final: 51/51 en archivos completos verification-pages.test.tsx (37) y verification-recovery.test.ts (14); typecheck:test, ESLint focalizado, build y diff correctos. Advertencia previa de chunk >500 kB permanece. Datos simulados; no nueva prueba de navegador, HTTP/VM o PostgreSQL.

No se modificaron permisos, recepción de archivos, comandos, marcadores, recuperación ni backend. Textos V2 de bicicletas preparados separadamente en backend/docs/legal-review-2026-10-21-bicycles, sin tocar las V1 publicadas. Sin publicación, admisión, commit, push o despliegue. Ver docs/DOCUMENTARY-MISSING-REQUIREMENTS-MESSAGE.md.
## 2026-10-20 — Publicación de excepción de bicicletas a main

Commit/push autorizados, sin despliegue ni admisión. Fetch nuevo: main base 62a4fcb sincronizada 0/0. Seis archivos propios revisados; no cambios ajenos en checkout. Evidencia reutilizada: 45 pruebas Web, build/tipos/lint de tarea anterior; no se repiten suites. Revisión nueva de diff, índice y remoto. Requiere backend que exponga registrationCardRequired; ausencia mantiene requisito conservador. SHA remoto se comprobará después del push normal.
## 2026-10-20 — Excepción documental de bicicletas

Main inicialmente limpio, base 62a4fcb. Se consume registrationCardRequired del detalle de expediente: sólo false explícito omite tarjeta de circulación en selector y explica excepción en formulario. Mantiene propiedad/uso autorizado y adjuntos históricos, sin inferir tipo por identificador. Ausencia/null conservan requisito para backend anterior. Backend debe publicar el campo calculado sobre tipo persistido. No permisos, mutaciones, recuperación ni flags modificados.

Validación nueva: 45/45 pruebas en verification-pages.test.tsx y verification-upload.test.tsx; build, typecheck:test y ESLint focalizado PASS. Incluye exención, requisitos conservadores y evidencia histórica. Advertencia de chunk >500 kB preexistente. Sin navegador/HTTP/PostgreSQL/VM en esta tarea. Backend valida 37 pruebas sintéticas de reglas/gate. No activar admisión, commit, push ni despliegue. No modifica los textos contractuales publicados ni elimina documentos. Pendiente integración del despliegue compatible. Historial preservado.
## 2026-10-20 — Revisión para publicar corrección del visor en main

Autorización del propietario: commit/push exclusivamente Web, sin despliegue ni admisión. Fetch nuevo de origin/main: 0/0 respecto a base 0e290ed180afd3aa3be08189bc20786d5d47cbd6. Siete archivos propios revisados: nginx.conf, evidence.tsx, verification-pages.test.tsx, arnés, informe y continuidad BITACORA/VERIFICATION. No había cambios ajenos en este checkout. Se reutiliza validación de la tarea anterior (40 pruebas, tipos, build, lint y navegador sintético para ambos roles); no se repiten suites ni se presenta como ejecución nueva. Revisión nueva: diff y contenido, remoto, índice y sintaxis del arnés. Publicación por push normal; SHA y resultado se confirmarán contra remoto. VM pendiente del despliegue manual del propietario; no cambios backend, secretos, admisión ni configuración efectiva.
## 2026-10-20 — Visor privado: CSP blob y errores de renderizado

Solicitud: corregir visor para conductor/SUPER_ADMIN sin activar admision ni desplegar. Base main 0e290ed180afd3aa3be08189bc20786d5d47cbd6, checkout inicialmente limpio. nginx img-src omitia blob:, utilizado por Evidence tras recuperar el archivo autenticado. Se permite blob: solo en img-src; no cambia acceso, proxy, caché, permisos ni otras directivas. Evidence confirma visualizacion solo tras onLoad; onError informa fallo y revoca URL. Cierre/desmontaje conservan revocacion.

Verificacion nueva: 40/40 en archivos completos verification-pages y verification-upload (incluye dos regresiones por rol), build, typecheck:test y ESLint focalizado PASS. Build mantiene advertencia de chunk >500 kB. Navegador local con componente compilado y CSP extraida de nginx: politica antigua reproduce fallo; corregida renderiza PNG sintetico 800x500 para DRIVER y SUPER_ADMIN; cierre elimina vista. Transporte simulado, sin backend/VM/Spaces ni prueba nueva de permisos HTTP. Capturas viewer-fixed-driver.png y viewer-fixed-admin.png en visualizaciones/documentary-synthetic. Arnes reproducible scripts/serve-evidence-csp.mjs recibe ruta PNG sintetica. No utilizar documentos reales.

Incidencias del desarrollo: primer script de edicion fallo por encoding y solo ejecuto 38 pruebas anteriores; corregido con UTF-8 y repetidos archivos completos: 40. Primer arranque de arnes sin VITE_API_URL mostro error; corregido con URL loopback explicita, sin leer .env. Ambos resultados incompletos excluidos de validacion final.

Pendiente: tras despliegue autorizado comprobar cabecera efectiva, visor con cuentas reales de prueba y capas proxy que puedan imponer otra CSP. No se ejecuta nginx/Docker. No cambia estado documental ni admision, sin commit/push/despliegue. Ver docs/EVIDENCE-VIEWER-CSP-FIX.md.

## 2026-10-20 — Revisión de commit/push autorizados a main

Fetch nuevo, main 950eca7 coincide con origin/main (0/0); índice vacío al comenzar. Selección exclusiva del ajuste administrativo sin alta, regresiones, informe/evidencia y continuidad. Cinco huellas coincidentes con validación final; no se repiten suites. Evidencia reutilizada: 57 Web y backend 27 unitarias/17 E2E. No se acredita navegador integrado. Commit/push autorizados; se verificará SHA remoto. Sin publicación de términos, cambios de configuración, activación, merge, VM ni despliegue.

## 2026-10-20 — Verificación final del layout de publicación

Corregida consulta residual de Warning exclusivamente en publicaciones SUPER_ADMIN; los otros flujos conservan sus controles. Recuperación y publicación probadas bajo VerificationLayout real. **57/57 únicos PASS** en dos archivos completos, sustituyendo las 30 anteriores; build/tipos/lint finales correctos. Huellas actualizadas; sin navegador real, commit/push/publicación/despliegue/activación.

## 2026-10-20 — Publicación sin habilitar alta

Implementado ajuste mínimo autorizado en main: pantalla administrativa consume runtimeEnvironment de policy, sin consultar requirements; entorno ausente/test bloqueado. Permisos, confirmaciones y recuperación intactos. [Informe](docs/PUBLICATION-WITHOUT-INTAKE.md).

Verificación nueva: 30/30 pruebas del archivo completo de onboarding production, build, tipos de pruebas, ESLint focalizado y diff PASS. Backend aparte 17 E2E PostgreSQL y 27 unitarias; no se acredita navegador integrado. Warning de bundle previo persiste. Sin publicar textos reales, cambiar flags, admisión, commit/push/despliegue. Cambios previos conservados.

## 2026-10-20 — Revisión para publicación de conservación Web

Commit/push autorizados sólo para feature/driver-verification. Base 97850b8c447c71d6ae245bc8df3ce46413650da2; fetch inicial 0/0. Producto y arneses coinciden con las huellas vigentes; se reutilizan los resultados históricos sin ejecutar suites o integración. Se añaden únicamente resumen portable, referencias y extracto de evidencia. Backend requerido aún incluye cambios sin commit sobre 2c458fc955f699ce958dabf5fe89dcc58892a031; no se declara una pareja publicada probada. Otros worktrees y cambios ajenos conservados. [Revisión, comprobaciones y límites](docs/RETENTION-WEB-PUBLICATION-REVIEW.md). El resultado remoto se comprueba al terminar; no hay merge, despliegue ni activación.

## Estado actual e historial — cierre conjunto de conservación, 2026-10-20

Solicitud: cerrar en una tarea las dependencias Backend/Web/Landing. Cierre conjunto completado en feature/driver-verification, HEAD 97850b8c447c71d6ae245bc8df3ce46413650da2 conservado, worktree fleet-representative-web. Contrato backend nuevo consumido en expediente y seguimiento: fechas desconocidas/no accesibles, excepciones con revisión/vigencia, historia depurada e incidencia posterior. Se preservan recuperación, caché y acciones.

Nuevas: 183 pruebas únicas en seis archivos completos; tipos producto/pruebas, build/lint PASS. Integración final CALENDAR/UNKNOWN/NOTICE/EXCEPTION/INCIDENT/PERMISSIONS PASS consolidada; PostgreSQL, backend y Web reales locales, correo/storage simulados, reloj controlado, escritorio/320. A–F y recuperación con un POST/0→1→1 siguen históricos. Correcciones finales de lectura cubiertas por 44 pruebas de los dos archivos completos; capturas anteriores no acreditan rótulos posteriores.

Pendientes exclusivamente externos: configuración efectiva/ensayo operativo de VM, avisos/calendario reales, copias/horizonte/custodia y cobertura efectiva de responsables ya designados. Decisiones sobre saldo/devoluciones y autorización final de textos siguen pendientes; no bloquean artificialmente el cierre del código. RESOLVED y GPS/App fuera de alcance. Trabajo previo/ajeno e historia conservados; procesos propios detenidos y bases sintéticas retenidas. Sin .env modificado, servicios reales, Docker, QA, commit, push, merge, despliegue, políticas publicadas ni activación.

[Informe canónico, matriz y pendientes](docs/RETENTION-WEB-PUBLICATION-REVIEW.md). Documentación y cambios locales sin commit.

# Bitácora — Mandaria Web

## 2026-10-20 — Conservación de imágenes a 30 días, cierre local

Implementación propia en feature/driver-verification, worktree fleet-representative-web, HEAD 97850b8c447c71d6ae245bc8df3ce46413650da2 sin cambios; sin commit/push. Calendario por folio, distinción proveedor/entrega, excepción IMAGE_ATTACHMENT, declaración de copias/restauración y confirmación SUPER_ADMIN con recuperación original. No se encontró AGENTS.md ni propuesta previa; matriz creada desde DTO/OpenAPI/servicio actuales. Otros worktrees y trabajo previo conservados.

A–F PASS completo en ensayo 1792525812779: Web/backend reales, PostgreSQL propio identificado antes de migrar, reloj inyectado y correo/storage simulados. Primer 1792525715228 falló sólo por seed REJECTED directo; corregido según transiciones backend y un único lanzamiento adicional. Recuperación: un POST, comandos/planes 0→1→1. B dos objetos sin residuos en simulador; C aviso fallido sin borrado/renovación; D excepción por Web conserva dos objetos; F cuenta ajena denegada y sin reapertura. Procesos propios detenidos y ambas bases conservadas.

33 pruebas nuevas + 215 regresiones afectadas distintas (248 casos); tipos producto/pruebas, lint/build finales PASS. Primer registro focalizado global exit 1 por selector nuevo y error posterior del wrapper; no se acredita globalmente PASS, aunque los ocho archivos de regresión terminaron completos. Archivos finales corregidos PASS. Chrome 155.0.8059.85, escritorio/320, teclado/foco/errores/texto largo, sin overflow. Tras revisión visual sólo cambió rótulo de INVENTORY sin confirmación y zona horaria, con regresión; A–F no repetido. Huellas integradas/actuales separadas: capturas históricas anteriores a ese texto.

Backend 2c458fc955f699ce958dabf5fe89dcc58892a031 + retención sin commit, migración 20261020000100_document_image_retention y formato 4. 27 huellas iguales antes/después; 16 también coinciden con evidencia backend histórica. Sus 123/53/33 no son pruebas nuevas ni pareja de SHA publicada probada. No GET titular por expediente ni detalle completo de excepciones: no inferir fechas/vigencia. Constancias limitadas; pendiente Spaces real, textos B/C/D/I, historia y capacidad operativa de Luis Fernando Salgado Gonzalez/Carlos Bryan Corado Suarez, ya designados. RESOLVED y Android/GPS separados. Sin backend/App/Landing, .env, políticas, QA, merge, despliegue o activación.

[Informe](docs/DOCUMENTARY-RETENTION-30D-WEB.md) · [Matriz](docs/DOCUMENTARY-RETENTION-30D-WEB-PROPOSAL.md) · [Evidencia](docs/retention-30d-web-evidence.json). Documentación local sin commit.


## 2026-10-20 — Cierre de publicación y referencia backend confirmada

Web publicó `6bdeda4021bf01d822746b97189759ba0cf07d7a` en `origin/feature/driver-verification`, desde `e657e715cadb1d6727fbde55a9202b6deaa2fdb9`, con 37 archivos propios. Consulta `ls-remote` satisfactoria: SHA remoto igual al local, 0/0 e índice/checkout limpios. Al continuar, fetch acotado confirma la misma referencia. Otros worktrees y cambios ajenos conservados. Este cierre añade sólo documentación; no cambia producto ni evidencia del ensayo.

El backend recibió concurrentemente el commit local `2c458fc955f699ce958dabf5fe89dcc58892a031`, rama `codex/fleet-representative-verification`. Ya no queda pendiente identificar su commit de implementación. Contraste en lectura: de las 26 referencias A–F, 19 archivos publicados conservan la huella probada y coinciden con los blobs del commit al normalizar LF; cuatro archivos dist y el borrador legal local también conservan sus bytes, pero no están publicados en ese commit. Los dos informes de diseño/implementación cambiaron editorialmente para registrar la revisión y excluir el enlace al borrador ajeno. Sus bytes publicados coinciden con la documentación local actual; no se presenta su huella antigua como vigente. Además, las 26 huellas de producto/contrato/arnés del informe backend coinciden con sus archivos y blobs publicados. No se consultó su remoto ni se modificó backend.

Dependencia concreta: ese contenido backend, migración `20261019000200_fleet_representative_verification` y recuperación formato 3. Es correspondencia de contenido con A–F histórico, no una ejecución nueva de la pareja de SHA ni validación de versiones mezcladas. Los informes backend aún mencionan Web pendiente desde su propio corte; no reabren A–F, acreditado en el informe Web. Se reutilizan las 40 focalizadas, tipos/lint/build y visual Chrome **155.0.8059.82**; las 130 anteriores siguen históricas y `spawn UNKNOWN` original sin causa determinada. Sin nuevas suites o servicios.

Pendientes reales: integración/despliegue coordinados futuros del backend compatible y su migración, textos/avisos/declaración aprobados y publicación autorizada, destino privado/CORS/custodia y preparación operativa. Recuperación posterior a revocación sigue limitada. No recepción real, activación, políticas publicadas ni LOCAL_TEST convertido; constancias parciales no garantizan eliminación total. V2 real en Spaces, RESOLVED y Android/GPS separados. Este cierre no ejecuta merge/rebase, QA, despliegue ni cambios backend/App/Landing.

[Informe Web](docs/FLEET-REPRESENTATIVE-WEB.md) y [registro de contraste](docs/fleet-representative-publication-review.json). Sólo este complemento documental se prepara para otro commit en la misma rama.

## 2026-10-19 — Revisión para publicar el expediente del representante

Revisión autorizada exclusivamente en `feature/driver-verification`, worktree `C:/Users/zorgl/.codex/worktrees/fleet-representative-web/mandaria-frontend`. HEAD inicial y origin tras fetch acotado: `e657e715cadb1d6727fbde55a9202b6deaa2fdb9`; 0 commits por delante y 0 por detrás, índice inicialmente vacío. Origin confirmado: https://github.com/zorgoluis/mandaria-frontend.git. Se revisan 36 archivos propios más el registro de publicación; no hay hunks ajenos detectados en este checkout. Los otros worktrees y los cuatro documentos pendientes del checkout principal se conservan.

Correspondencia comprobada: 33/33 huellas Web/arnés, 26/26 backend, 7/7 capturas, los seis reportes de segmentos y los dos reportes finales de pruebas. A–F sigue PASS consolidado con reanudaciones y fallos preservados; recuperación 0→1→1, un POST, selección A/B sin envío automático. Se reutilizan las 40 pruebas focalizadas (29+11), tipos app/test, lint, build y visual 1280/320/teclado. Las 130 anteriores siguen históricas; ninguna suite ni recorrido se ejecutó de nuevo para publicar. Navegador acreditado: Chrome **155.0.8059.82**; causa original de `spawn UNKNOWN` aún sin determinar.

Backend consultado sólo en lectura: rama `codex/fleet-representative-verification`, HEAD base `0fd7e2d058ba2c73c30f5edc21e229c11eefabdd` y cambios pertinentes todavía sin commit. Requiere contrato `FLEET-REPRESENTATIVE-PRIVATE-DOCUMENTS-IMPLEMENTATION.md`, migración `20261019000200_fleet_representative_verification`, recuperación formato 3 y las huellas probadas. SHA final backend pendiente; no se atribuye el ensayo a una pareja de SHA base ni se acredita un despliegue mixto.

Verificaciones nuevas de publicación: revisión del diff y archivos nuevos, 3 JSON de evidencia, 51 enlaces locales de informes y 141 imports relativos, sintaxis de seis scripts, siete capturas inspeccionadas, patrones de secretos y `git diff --check` PASS. No cambió producto. Git usa autocrlf: el inventario conserva SHA-256 de bytes locales y de texto normalizado LF para contrastar el índice sin confundir finales de línea con cambios funcionales.

Sólo evidencia sintética saneada: se excluyen .env, secretos operativos, URLs firmadas, documentos reales, perfiles, bases, node_modules, dist, logs/trazas y temporales; no se borran. Las credenciales literales del arnés son fixtures sintéticos de la base aislada, no credenciales operativas. Pendientes: backend compatible, textos y declaración aprobados para el tratamiento, publicación jurídica autorizada, almacenamiento privado/CORS/custodia y preparación operativa reales. Recuperación tras revocación limitada; constancias parciales no garantizan eliminación total. V2 real en Spaces, RESOLVED y Android/GPS permanecen separados. Sin cambios backend/App/Landing, QA, merge, rebase, despliegue, recepción real ni activación.

[Inventario y revisión previa](docs/fleet-representative-publication-review.json). Staging selectivo, commit y push con refspec exclusivo son los pasos siguientes autorizados; esta entrada no los acredita anticipadamente. El historial inferior conserva sus estados al momento de cada ensayo.

## 2026-10-19 — Cierre integrado A–F del representante privado

Autorizada investigación acotada y continuación del ensayo. Rama `feature/driver-verification`, HEAD `e657e715cadb1d6727fbde55a9202b6deaa2fdb9`, mismo worktree y cambios locales; no se cambiaron ramas ni se tocó el checkout principal main con sus cuatro documentos pendientes. AGENTS.md no localizado; README/continuidad/contrato leídos. Al iniciar coincidían 27 huellas Web, cuatro del arnés y 26 backend. Backend sólo lectura, base `0fd7e2d058ba2c73c30f5edc21e229c11eefabdd`, rama `codex/fleet-representative-verification`, implementación aún sin commit.

La prueba mínima con Google Chrome `155.0.8059.82`, sandbox habilitado y temporales/perfil propios pasó página local y teclado, sin API/base. No se demuestra la causa raíz del `spawn UNKNOWN` del Chromium `153.0.8010.12`; no se volvió a lanzarlo ni se desactivaron protecciones. Aprobaciones normales, sin rechazo ni elusión. Nuevos auxiliares `representative-browser.mjs` y `verify-representative-browser.mjs`; arnés existente usa ese launcher.

Ensayo `1792438944140`, PostgreSQL 55469/API 4237/Web 4238, identidad antes de migrar/sembrar y al retomar. Seis segmentos con reportes preservados: inicial FAIL de scroll inmediato; `9224118` A/D/E PASS y checklist administrativo leído antes de cargar; `9402312` decisión aplicada pero representante reanudado en dashboard; `9557453` B/C PASS y espera de 5 s menor al sondeo de 10 s; `9661306` denegaciones/visual correctas y aserción 404 desalineada tras gate; `9761412` F PASS y consolidado completo. Se continuó desde estado persistido, con GET de la decisión y sin duplicar comandos. Backend aplica gate antes de titularidad: 409 DELETION_RESTRICTED después del bloqueo, 404 ajeno antes. No se declaran verdes los procesos anteriores.

Regresión Web demostrada y corregida: refrescar privacidad de la misma versión desmontaba el selector de archivo. Se conserva montado mientras se bloquean envíos; error/nueva versión/pérdida de autoridad siguen retirándolo. Sólo `representatives.tsx` y su prueba cambian producto/pruebas frente al cierre anterior. 29 representantes +11 carga completos PASS; tipos app/test, lint y build PASS (Root 758.88 kB, advertencia >500). Una regresión nueva; 91 casos de archivos intactos reutilizados. No se repitieron las 130 en bloque, A–H ni baja/CANCELLED.

A–F comprobados en Web/API reales con transportes simulados; publicación/cuentas/historia son preparación sintética explícita. Recuperación personal 0→1→1 comandos/efectos, un POST; A preserva B y sólo otro clic envía B. Una decisión, una aceptación FLEET, ninguna aceptación DRIVER, historia LOCAL_TEST igual, admisión false. Reanudaciones de almacenamiento regeneran únicamente fixtures sintéticos cuyos hashes coinciden con adjuntos SQL. Visual en 1280/320, teclado/foco y siete capturas saneadas seleccionadas. [Informe y tabla](docs/FLEET-REPRESENTATIVE-WEB.md), [evidencia y huellas](docs/fleet-representative-integration-evidence.json).

26 huellas backend iguales antes/después de todos los segmentos; fuentes/arnés sin cambiar durante cada ejecución. Navegador/Vite/backend/PostgreSQL propios detenidos; base sintética conservada. Sin backend/App/Landing, .env, Docker, VM, 43000, Spaces/correo reales, QA, commit, push, merge ni despliegue. Documentación local sin commit. A–F no quedan pendientes; continúan backend compatible/migración, textos autorizados, infraestructura privada/custodia y preparación operativa reales; recuperación tras revocación limitada; V2 real/RESOLVED/Android-GPS separados. Historial inferior intacto.

## 2026-10-19 — Expediente privado de representante, implementación local

Se comprobó el checkout principal en main (`763b7f5397320b1872fbbfc32ffd37a91b5411ec`) con cuatro cambios documentales previos. Se preservan sin cambio de rama; implementación en worktree separado `C:/Users/zorgl/.codex/worktrees/fleet-representative-web/mandaria-frontend`, rama `feature/driver-verification`, HEAD `e657e715cadb1d6727fbde55a9202b6deaa2fdb9`. Índice vacío; no fetch, commit ni push. AGENTS.md no localizado en checkout/ascendientes; se leyó README y continuidad. Los demás worktrees no se alteraron.

Se incorporaron vínculos propios DRIVER/PROVIDER_ADMIN, privacidad por versión/hash y consentimientos antes de datos/archivos, formulario SELF/APPOINTMENT/POWER, carga JPEG/PNG y orden de páginas, presentación, revisión SUPER_ADMIN y aceptación FLEET condicionada a autoridad actual. Coordinación no concede facultades. Vincular/revocar exige confirmación y revisión esperada; no modifica membresía ni servicios. Recuperación consulta el comando original; recibo histórico no sustituye el estado actual. El límite backend tras revocación conserva marcador e incertidumbre. Restricción documental muestra seguimiento limitado sin prometer eliminación total. [Informe y matriz](docs/FLEET-REPRESENTATIVE-WEB.md).

Backend sólo lectura: `codex/fleet-representative-verification`, base `0fd7e2d058ba2c73c30f5edc21e229c11eefabdd` más cambios locales; 26 huellas contractuales/runtime coinciden antes/después del ensayo y al cierre. No se confunden sus 64 E2E/38 unitarias/33 B2B históricas con pruebas nuevas. Nuevas pruebas Web: 130 casos únicos de seis archivos completos PASS, tipos app/test, lint focalizado y build PASS; aviso de chunk >500 kB. No se repiten A–H ni recorridos intactos de baja/CANCELLED.

Integración acotada `1792437444597`: identidad de PostgreSQL temporal comprobada, migración y preparación sintética con backend real/Vite; SETUP FAIL al arrancar Chromium (`spawn UNKNOWN`). Un único diagnóstico adicional sin API/base reprodujo el fallo; causa desconocida, sin atribuirla a producto ni al servicio de aprobación. Recorridos y revisión visual BLOCKED, cero POST de privacidad y cero PUT documental, sin capturas ni recuperación acreditada. No hubo más lanzamientos. Recursos propios detenidos y puertos 55469/4237/4238 libres. [Evidencia saneada](docs/fleet-representative-web-evidence.json).

Pendientes concretos: resolver arranque de Chromium y ejecutar los checkpoints preparados bajo nueva autorización; contrato backend con migración compatible; revisión/publicación jurídica de privacidad y preparación privada/operativa antes de recepción real. Recuperación posterior a revocación sigue limitada por contrato. Limpieza real V2/RESOLVED/Android-GPS conservan alcance separado. No backend/App/Landing, .env, Docker, puerto 43000, VM, Spaces/correo reales, QA, commit, push, merge, despliegue ni activación. Documentación nueva local sin commit; historial inferior conservado.

## 2026-10-19 — Propuesta Web del representante legal de flotilla

Sólo documentación: [wireframes y handoff](docs/FLEET-REPRESENTATIVE-WEB-PROPOSAL.md). Checkout encontrado en main, HEAD 763b7f5397320b1872fbbfc32ffd37a91b5411ec, limpio e índice vacío; no se cambió de rama ni integró nada. Tres worktrees previos y artefactos excluidos conservados. AGENTS.md no localizado en checkout/ascendientes; continuidad leída.

Se distinguen procedimiento manual aprobado del apartado H, diseño y código candidato de contrato final/publicación. Durante la tarea cambiaron seis referencias backend; una segunda lectura con corte 18:18:32 UTC sí identifica vínculo propio, privacidad previa, expediente y acreditación antes de FLEET. Se registran ambas lecturas y dos fuentes adicionales (doce referencias). OpenAPI 1.12.0 sigue sin rutas/categorías nuevas y no se localizó informe final. Recuperación tras revocación requiere respuesta contractual mínima: el código candidato exige vínculo antes de leer ciertos comandos aplicados. No se atribuye ejecución ni fallo de producto comprobado. Consulta Git backend no disponible por permisos del sandbox, sin inventar SHA o publicación.

Propuesta de entrada, preparación/privacidad personal previa, documentos ordenados, envío/seguimiento, revisión SUPER_ADMIN, aceptación FLEET posterior y sustitución. Incluye matriz de actores, recuperación/concurrencia, accesibilidad, casos futuros y once preguntas para el contrato final. Se evita aceptar FLEET antes de acreditar facultades, no se heredan imágenes ni autoridad por rol y no se infieren bloqueos de servicios. Sólo enlaces, referencias, coherencia documental y diff; ninguna prueba de producto o integración nueva. Sin componentes/rutas/fixtures, backend, QA, Landing, Android, commit, push, despliegue, publicación o activación. Cuatro documentos locales; historial inferior conservado.

## 2026-10-19 — Revisión de publicación de avisos y bloqueos

Autorizado commit y push sólo en feature/driver-verification. Origin confirmado como https://github.com/zorgoluis/mandaria-frontend.git; fetch acotado con base local/remota 1d4486e1b0c6fbd987ad846213de7bfdb05e8c1d, sin divergencia ni historia previa pendiente. Índice vacío. Se revisan 25 archivos propios, sin cambios ajenos detectados; otros worktrees y artefactos excluidos preservados. [Revisión y alcance](docs/DOCUMENTARY-AVAILABILITY-WEB.md).

16/16 huellas de fuentes/arnés, 9/9 protegidas, 27/27 entradas de correspondencia histórica, 4/4 capturas y 5/5 reportes locales vigentes. Se reutilizan 129 pruebas, tipos/lint/build y visual sintética; sin nuevas suites, A–H o baja. Se seleccionarán rutas explícitas y se revisará el índice antes del commit, con nueva consulta remota antes del push y comprobación de SHA después. Registro previo a esos pasos; no anticipa éxito. Backend compatible por contrato/huellas, sin nueva integración ni aptitud productiva general. Sin cambios backend, merge, QA o despliegue. Las entradas inferiores conservan el cierre anterior sin commit.

## 2026-10-19 — Avisos y bloqueos según disponibilidad documental vigente

Rama feature/driver-verification, HEAD 1d4486e1b0c6fbd987ad846213de7bfdb05e8c1d, inicio limpio e índice vacío. README/continuidad leídos; AGENTS.md no encontrado en checkout/ascendientes. Otros worktrees y archivos excluidos conservados. [Informe](docs/DOCUMENTARY-AVAILABILITY-WEB.md) y [evidencia](docs/documentary-availability-evidence.json).

Mapeo central de requisitos: prueba sólo por LOCAL_TEST; 503 desactivado sin etiqueta de prueba; política ausente bloquea pasos dependientes; PRODUCTION con requisitos permite flujo sujeto a aceptación/permisos; red/401/403/otros no deducen modo. Consultas por actor/ámbito/proveedor/entorno, respuestas tardías canceladas; aceptación anterior no habilita nueva versión. Se preservan aviso/consentimientos, revisión documental, historial, servicios y recuperación. Baja desactivada ya no se describe como exclusiva de ensayo. Rechazo editorial se explica sin limpiar ni publicar borradores automáticamente.

129 casos únicos PASS en seis archivos completos; tipos app/test, lint, build y visual sintética de seis estados a 1280/320 PASS. Dos esperas de pruebas y dos selectores visuales corregidos; incidencias de entorno documentadas, sin fallo de producto inferido. Root 732.80 kB conserva aviso de tamaño. No integración real nueva, A–H o baja repetidos. 17/27 huellas Web A–H iguales; diez diferencias cubiertas por esta validación con fixtures. Nueve fuentes Web protegidas y nueve referencias backend de entrada sin cambios. SHA backend tomado del handoff; Git backend no consultable por sandbox, sin atribuir confirmación nueva.

Pendientes de uso real: backend compatible y combinación del destino, textos/privacidad/autorizaciones finales y preparación operativa. No se acredita activación ni aptitud productiva. Spaces V2 real, RESOLVED y Android/GPS fuera. Documentación y código quedan **sin commit**. Sin cambios backend/.env/QA/VM/políticas, push, merge o despliegue; no se alteró el historial inferior.

## 2026-10-19 — Revisión para publicar alta documental y evidencia A–H

Autorizados commits y push exclusivamente de feature/driver-verification. Repositorio principal Mandaria Web, HEAD inicial fcc81e98e23b569723c78304caa6098e64b01963; origin https://github.com/zorgoluis/mandaria-frontend.git confirmado. Fetch limitado a la rama: local/remoto 0/0, sin divergencia ni commits locales anteriores pendientes. Índice inicialmente vacío. Otros tres worktrees y main/QA preservados; no se encontró AGENTS.md en este checkout ni en sus directorios ascendentes. Continuidad e informes leídos.

37 archivos pendientes propios revisados: adaptación productiva, publicaciones SUPER_ADMIN, consentimientos separados, transición LOCAL_TEST, pruebas, cinco scripts, documentación y siete capturas sintéticas. Se añade el [registro de revisión de publicación](docs/onboarding-production-publication-review.json). El cierre de baja y los cambios propios anteriores ya están contenidos en la base publicada; no se duplican. No se detectaron cambios ajenos entre los candidatos. Se conservan .env, node_modules, dist, perfiles y artefactos/logs locales excluidos, sin incorporarlos ni borrarlos.

27/27 huellas Web del ensayo A–H, 23/23 referencias backend fuente/runtime y seis fuentes protegidas coinciden. Siete capturas y cuatro reportes históricos locales coinciden; las únicas diferencias frente al informe anterior al ensayo son los tres arneses ya acreditados en A–H. Sin diferencias funcionales posteriores ni suites nuevas: se reutilizan A–H PASS, 98 pruebas completas por archivo y tipos/lint/build/visual históricos. JSON, enlaces, importaciones, sintaxis, secretos y diff revisados. Las referencias históricas a test-results son artefactos locales excluidos, no archivos disponibles en un clon.

Primer commit: 88a6ec8, implementación y pruebas, 17 archivos. Segundo grupo: arneses, continuidad y evidencia saneada. Selección explícita; blobs contrastados con contenido revisado, admitiendo exclusivamente normalización CRLF/LF. Este registro es previo al commit documental y push: requiere nueva consulta remota antes de publicar y confirmación del SHA remoto después, sin force, merge o rebase. El resultado final se comunica en la entrega; esta entrada no anticipa una publicación exitosa.

Backend requerido: contrato DOCUMENTARY-ONBOARDING-PRODUCTION-PREPARATION, migración 20261019000100_documentary_production y contenidos identificados en la evidencia integrada. El ensayo usó base 06457dedd9b2f533862a0477b04b36b69e1990f0 más cambios locales; no se ha identificado aquí su commit final compatible ni probado una nueva pareja de SHA. Continúan aprobación jurídica, preparación operativa y validación de destinos reales; sin aptitud productiva, despliegue o activación acreditados. Backend no modificado, sin QA. Limpieza Spaces V2, RESOLVED y Android/GPS fuera. Se conserva íntegro el historial inferior.

## 2026-10-19 — Alta documental: cierre del ensayo integrado A–H

Una sola ejecución solicitada por el mecanismo normal y permitida tras el nuevo encargo: `1792397072142`, 08:04:32–08:04:58 UTC, PASS/exit0. [Informe actualizado](docs/DOCUMENTARY-ONBOARDING-PRODUCTION-WEB.md), [matriz, conteos y huellas](docs/onboarding-production-integration-evidence.json), [diagnóstico previo](docs/onboarding-integration-preflight.json). El intento anterior conserva su FAIL por selector antiguo, sin atribuirlo al producto; el rechazo posterior por límite de diagnóstico no se eludió. No hubo más lanzamientos en esta tarea.

Desde Web: SUPER_ADMIN publicó una política sintética; la respuesta se perdió después del commit real y se recuperó por GET con la misma clave. Un POST, una versión/comando/evento, revisión 1→2 y cero duplicados. Registro independiente y confirmación por correo capturado; aceptación personal con tres casillas separadas; creación, JPEG/PNG, confirmación, presentación y revisión de identidad y bicicleta. Cinco previsualizaciones privadas y dos decisiones explícitas APPROVED. Aceptar solo conservó PENDING/OFFLINE, perfil PENDING, cero expedientes y admisión desactivada. Historia LOCAL_TEST visible e intacta al terminar. Sólo se sembraron la cuenta administrativa y la historia LOCAL_TEST; ninguna de las acciones nuevas del recorrido fue sustituida por escrituras directas.

Misma rama feature/driver-verification y HEAD fcc81e98e23b569723c78304caa6098e64b01963, índice vacío. Se preservó la implementación y todo el trabajo previo. Únicamente cambiaron tres scripts de arnés, documentación y evidencia: reportes incrementales, conteos durables, unidad/JPEG y aislamiento libpq. 24 de 27 archivos Web iguales a la entrada; los 3 distintos son arneses. 23 referencias backend sin cambios; las 27+23 huellas ejecutadas coinciden al cierre. Backend base 06457dedd9b2f533862a0477b04b36b69e1990f0 más cambios locales productivos, no modificado ni recompilado. No se repitieron 98 fixtures/tipos/lint/build ni baja/entrega/CANCELLED. Sintaxis PASS; evidencia JSON, enlaces y diff revisados.

PostgreSQL temporal identificado antes de migrar, Web/backend reales con configuración efímera y transportes simulados; sin Docker/.env/base principal/Spaces/correo reales. Browser, Vite, backend y clúster propios detenidos; ausencia de postmaster.pid y log de apagado comprobados. Ocho capturas integradas; tres saneadas conservadas. La prueba anterior de 320 px/teclado sigue histórica. Pendientes reales: publicar en el futuro backend compatible y migración, aprobación jurídica y preparación de infraestructura/operación; no aptitud productiva ni activación. FLEET y recuperación de aceptación no se acreditan como integración nueva. Limpieza V2/RESOLVED/Android-GPS fuera. Sin QA, commit, push, merge o despliegue; documentación nueva local sin commit. Las entradas inferiores preservan el estado anterior.

## 2026-10-19 — Web: contrato de alta documental productiva, sin activar

En feature/driver-verification, HEAD fcc81e98e23b569723c78304caa6098e64b01963, checkout inicialmente limpio. Backend sólo leído: 06457dedd9b2f533862a0477b04b36b69e1990f0 más alta productiva sin commit; 14 huellas de consulta y 31 fuentes de evidencia backend coinciden. [Informe completo](docs/DOCUMENTARY-ONBOARDING-PRODUCTION-WEB.md), [fuentes](docs/onboarding-production-web-sources.json), [evidencia final](docs/onboarding-production-web-evidence.json).

Política completa del servidor, aceptación personal y FLEET separadas, privacidad y finalidades con casillas propias, renovación ante versión nueva. Nueva /admin/verification-publications sólo SUPER_ADMIN, versiones inmutables, preview exacto, conflictos y recuperación PUBLISH_TERMS/POLICY propia; sin activar policy ni mezclar recibos de baja. Historia LOCAL_TEST preservada, sin promover aceptaciones/archivos/aprobaciones ni editar expedientes de otro entorno. JPEG/PNG, requisitos y revisión del servidor conservados. Ajuste mínimo de wrapping de botones a 320, sin rediseño.

98 casos únicos aprobados en 5 archivos completos por último resultado de cada archivo; tipos, lint, build y 8 capturas 1280/320 con teclado/foco/textos largos. Integración parcial con base temporal identificada: composición real y política ausente comprobadas; siguiente selector falló. El arnés corregido no se reejecutó tras rechazo automático por límite de diagnóstico; usuario delegó mejor opción y se mantuvo pendiente. Se continuó únicamente render sintético independiente. Cuatro clústeres propios detenidos; cero Docker/.env/Spaces/correo reales, modificaciones backend o activación. No se acredita el recorrido integrado incompleto. Incidencias preparatorias y de fixtures conservadas en informe.

No se repiten baja, entrega ni CANCELLED; código de esos recorridos, sesión y HTTP sin cambios. Continúan integración completa de alta, textos/autorización jurídica y preparación operativa, backend compatible, limpieza V2 real y RESOLVED separado; Android/GPS fuera. Sin QA, commit, push o despliegue. Documentación y cambios quedan locales; historial previo conservado.


## Estado actual — cierre local tras publicación manual, 2026-10-18

Completado el cierre documental local solicitado: [informe](docs/DOCUMENT-DELETION-WEB-STAGE-CLOSURE.md) y [correspondencia](docs/deletion-web-stage-closure.json). Web `feature/driver-verification`, HEAD `ef3df330cdd4c25a9d8416e16656287c50631b85`; commit manual único sobre a87081c, 30 archivos dentro del alcance revisado. Checkout inicialmente limpio; 29/29 candidatos y 38/38 comparaciones de evidencia vigentes, sin faltantes en 98 importaciones relativas. No se repiten suites ni recorridos.

Backend leído en `5907bca3555d06b0f981f61cd3c3d179f49a66e4`: 71/71 huellas del índice de publicación y 12/12 referencias de la última revisión Web coinciden con contenido local y blobs Git. Contratos de sesión, GET por clave, CANCELLED, V2, constancias, restricciones y mensajes compatibles en lectura. El delta backend frente a CANCELLED integrado se limita a currentMessage y tiene evidencia posterior de proyección. No es una ejecución integrada nueva de esta pareja de SHA ni valida versiones mezcladas. Su BITACORA/VERIFICATION y dos informes locales posteriores se preservan sin modificar; no se confunden con contenido del commit.

El usuario reportó publicación manual. Origin almacenado Web coincide con ef3df33 y backend con5907bca; **confirmación remota actual pendiente**. No se ejecutaron fetch/ls-remote ni se condicionó el cierre local al servicio de aprobación. Los fallos anteriores por capacidad son incidentes de herramienta, no rechazos de seguridad ni defectos de producto. El informe bloqueado anterior conserva su carácter histórico.

Pendientes: limpieza V2 real en Spaces, lifecycle RESOLVED separado, términos/privacidad y preparación operativa, integración restante V2/restore y coordinación del backend compatible antes de servir Web. Se conserva la brecha histórica de cinco huellas backend sin convertirla en una regresión Web. No se reabren entrega restringida, recibo depurado ni recuperación CANCELLED acreditados. Constancias de alcance acreditado, sin garantía de eliminación total; sin despliegue ni activación. Android/GPS fuera del cierre.

Historial de esta tarea: lecturas y contraste local de commits/huellas/contratos; revisión de dependencias y referencias; creación del informe/JSON y actualización de continuidad. En los ocho documentos publicados se revisan150 enlaces relativos:135 versionados y15 artefactos locales excluidos, todos existentes localmente; dos anclas válidas. Sólo cuatro archivos documentales Web locales **sin commit**, sin cambios de producto, backend, main/QA, otros worktrees, bases, Docker o Spaces.

## Historial — revisión para publicación de V2, 2026-10-18

Publicación autorizada exclusivamente en `feature/driver-verification`, remoto `origin` de Mandaria Web. HEAD inicial `a87081c6b6c91d8feef5598ec33db734ec7592e5`; fetch inicial sin divergencia (0/0). Checkout principal contiene los cambios vigentes y los arneses; otros worktrees y referencias main/QA preservados. Verificación documental/W-01, baja inicial, sesión restringida y los recorridos de entrega/recibo depurado ya estaban publicados.

Revisión de los 29 archivos pendientes de V2, decisiones CANCELLED y presentación de restricciones: código, pruebas, arneses, documentación y evidencia sintética. Sin cambios de producto durante esta revisión. Se añade sólo continuidad y [registro de publicación](docs/deletion-v2-publication-review.json). Exclusiones conservadas localmente: `.env`, dependencias, build y `test-results` con capturas/reportes crudos; ningún archivo ajeno eliminado.

Las 38 comparaciones de huellas de la evidencia final de restricciones coinciden. Las diferencias frente a evidencia histórica anterior están identificadas y cubiertas por las validaciones posteriores; el helper de navegador mantiene la reconciliación de líneas vacías ya publicada. Se reutilizan los resultados históricos de pruebas completas, tipos, lint, build y navegador, sin presentarlos como ejecuciones nuevas. No se repiten CANCELLED, entrega restringida ni recibo depurado. Nuevas comprobaciones: integridad de evidencia, enlaces, dependencias locales, sintaxis de tres arneses, revisión de secretos y `git diff --check`.

Publicación bloqueada por infraestructura de permisos: dos intentos de `git add` con los 13 archivos explícitos de producto/pruebas no llegaron a ejecutarse porque el revisor automático informó falta de capacidad del modelo. No fue una evaluación de inseguridad. Staged continúa vacío y HEAD permanece en el SHA inicial; cero commits nuevos y sin push. La autorización del usuario sigue vigente. Pendientes al restablecerse el servicio: staging/revisión de diff, commits de implementación/pruebas y de arneses/documentación, nuevo fetch, comprobación de avance seguro, push con refspec exclusivo y verificación de SHA remoto.

Web requiere contrato backend V2 y fix CANCELLED compatibles; un SHA backend por sí solo no identifica los cambios locales usados en las pruebas. Reapertura de tareas RESOLVED sigue pendiente backend. Revisión visual sintética no equivale a integración real; constancias parciales no garantizan eliminación total y el drenaje real en Spaces sigue pendiente. Publicar esta rama no despliega la aplicación ni acredita aptitud productiva. Sin merge, rebase, integración QA ni cambios backend/App/Landing.

## Historial — presentación de restricciones, 2026-10-18

Solicitud: corregir mensajes CANCELLED, detalle administrativo y etiqueta DRIVER con el contrato actual, sin tocar permisos, mutaciones ni recuperación. Rama feature/driver-verification y HEAD a87081c6b6c91d8feef5598ec33db734ec7592e5 conservados;25 archivos pendientes anteriores preservados. Lecturas y huellas previas antes de editar. Backend sólo leído; su servicio ya contenía una corrección separada al tomar huellas y el análisis se actualizó durante esta tarea. Ese trabajo no se atribuye a Web.

CANCELLED prioriza BLOCKED; después RESTRICTIONS_UNDER_REVIEW; otros motivos/null/desconocido piden consultar restricciones, sin «revisión completada». OperationalReview separa tarea, active, última decisión/fecha/motivo y próxima revisión. KEEP vencido sigue activo y decidido, fecha ausente no se inventa y datos insuficientes/contradictorios permanecen neutrales. DRIVER=Conductor sólo en este mapa, sin inferir modalidad. Reapertura de tarea RESOLVED permanece pendiente backend; no se compensa en Web.

89/89 pruebas en dos archivos completos (57+32), tipos/lint/build y sintaxis PASS. Comparación de lógica de acciones, formulario completo, validación temporal y mensajes de otros objetos: idénticos. Hashes de recuperación/HTTP/sesión/contratos conservados. Navegador sintético final PASS con14 capturas1280/320, foco y sin overflow; cero mutaciones o GET de recibo, backend no iniciado. Primera revisión visual PASS; final añade captura de tarea y ajuste de fixture, sin duplicar conteos. Chunk Root714.49kB mantiene advertencia existente.

[Handoff](docs/RESTRICTION-REVIEW-WEB.md), [evidencia](docs/restriction-review-web-evidence.json), [fuentes](docs/restriction-review-web-sources.json). Hallazgos Web anteriores corregidos; evidencia real de recuperación permanece histórica. No se repiten entrega/depuración/restauración/Spaces ni cuatro pérdidas. Vite/Chromium propios cerrados; sin backend, datos reales, .env, Docker, QA, commit, push o despliegue. Constancias parciales, drenaje real pendiente; sin aptitud productiva acreditada.

## Historial — recuperación CANCELLED, 2026-10-18

Rama y HEAD conservados: feature/driver-verification, a87081c6b6c91d8feef5598ec33db734ec7592e5. Se preservan los 20 archivos pendientes V2 anteriores. Backend b300c25 más fix local CANCELLED consultado/ejecutado sin modificar; 15 huellas fuente/compilado/contrato verificadas antes y después. Sin staging, commit, push, QA o despliegue.

Lector único de recibos admite APPLIED/CANCELLED validado por backend y mantiene fotografía histórica explícita. Habilitados ACKNOWLEDGE_TASK, REVIEW_RESTRICTION KEEP/RELEASE y bloqueo global, con permisos/asignación/revisión/motivo/evidencia/confirmación existentes. Restauración, adopción cancelada y actuación puntual sin autorización no se abren. Sin cambios en sesión, HTTP ni marcadores. Recibo no disponible conserva incertidumbre y clave; nunca autoriza nuevo POST.

Validación nueva: consolidado final87 casos únicos en tres archivos completos (22+32+33); tipos, lint, build y sintaxis PASS. Preflight real PASS. Primer recorrido completo FAIL en precondición solapada409, diagnosticado y corregido sólo en el arnés; siguiente ejecución PASS con reporte. Cuatro decisiones desde Web con commit comprobado por otra conexión antes de cortar respuesta, recarga y GET original APPLIED/CANCELLED. Cuatro comandos/eventos, sin POST extra; GET repetidos sin efectos y otro administrador404. Recibo histórico5 separado de detalle6 por KEEP real. Cuenta permanece inactiva, plazos/presupuestos intactos y gates independientes conservados.18 capturas en1280/320, teclado/foco y ausencia de overflow.

Revisión visual: defecto CANCELLED-CURRENT-MESSAGE después de bloqueo global, estado BLOCKED/AUTHORIZATION_UNDER_REVIEW con dos gates activos pero mensaje «revisión completada». Backend y traducción Web comparten la prioridad problemática; documentado sin corrección backend. La clase DRIVER tiene etiqueta genérica previa. Estos pendientes impiden declarar toda la presentación aprobada, aunque los cuatro recibos se recuperaron correctamente.

[Handoff y reproducción](docs/CANCELLED-COMMAND-RECEIPT-WEB.md), [evidencia saneada](docs/cancelled-receipt-web-evidence.json), [fuentes](docs/cancelled-receipt-web-sources.json). Servicios/PG propios detenidos, backend sin cambios, Docker43000/Spaces/servicios ajenos no usados. Entrega, recibo depurado, restauración y suites generales V2 no se repiten. Backend completo con fix antes de Web; despliegue mixto no probado. Constancias parciales, drenaje Spaces pendiente, sin eliminación total ni aptitud productiva acreditada.

## Historial — adaptación Web al contrato operativo V2, 2026-10-18

Rama `feature/driver-verification`, base y HEAD conservado `a87081c6b6c91d8feef5598ec33db734ec7592e5`. Árbol inicialmente limpio; implementación vigente localizada en checkout principal, sin tocar otros worktrees. AGENTS.md ausente en Web; continuidad y fuentes backend leídas. Backend read-only b300c25 más cambios locales V2; once huellas registradas y sin cambio al cierre.

Solicitud: revisiones de residuos, incidencias posteriores a H y revisión selectiva de restricciones. Matriz previa y límites en [handoff V2](docs/DOCUMENT-DELETION-V2-WEB.md). Implementados seguimiento propio/privado/constancias con proyección segura, revisión por objeto y acciones reales con confirmación, asignación, motivo y fecha según contrato. H histórico permanece separado; sin reactivación ni restauración implícita. Sondeo opt-in30s con parada en error/permiso/desmontaje; worker sin incremento de revisión refresca resumen desde work-items. Las decisiones CANCELLED quedan bloqueadas por falta de proyección recuperable backend.

Verificación final: 91/91 pruebas en cuatro archivos completos; tipos, lint y build PASS. Navegador sintético en1280/320 con teclado/foco, campos inválidos, conflicto sin reenvío y otra restricción intacta. Evidencia saneada, capturas locales y hashes en [deletion-v2-web-evidence.json](docs/deletion-v2-web-evidence.json). Reportes de desarrollo conservados; fallo inicial de selector del arnés corregido, sin aborto nativo ni resultados sin reporte. Chunk Root712.72kB sigue sobre500kB, advertencia conservada.

Historial de esta tarea: preparación/lecturas y matriz antes de código; proyecciones V2 y formularios; regresiones y arnés sintético; ajuste visual para situar incidencia al inicio; documentación y comprobación final. Corrección mínima del listado: callback explícito impide pasar índice como revisión mínima. No cambios en sesión/HTTP, entrega, marcadores o proyector de recibos. Entrega restringida/recibo depurado permanecen históricos, no se repitieron ni se presentan como nueva integración V2.

Pendiente: contrato recuperable para decisiones sobre canceladas, historia de observaciones/incidencias no expuesta, integración V2 en base nueva aislada. Constancias parciales, drenaje real en Spaces pendiente; no acredita eliminación total ni aptitud productiva. Sin backend, .env, Docker43000, QA, commit, push o despliegue. Cambios anteriores y temporales ajenos conservados.

## 2026-10-13 — Verificación documental local desde main

Creada esta continuidad en el worktree nuevo porque main no tenía BITACORA.md. Se conserva íntegro el historial de README/VERIFICATION y se trae únicamente el análisis documental previo con una actualización que distingue su fotografía histórica del working tree implementado actual. No se copiaron módulos QA.

- Rama feature/driver-verification; base/HEAD main `06d976619322d9811b5325fc73cd16d15e00d829`.
- Backend read-only HEAD `90b72433f8a5476ece5fda4437dc15a0a6a314f2` más implementación sin commit, huellas en [informe](docs/DRIVER-VERIFICATION-WEB.md).
- Registro/correo/login seguro, términos personales/FLEET separados, identidad/licencia, unidades propias/rentadas/prestadas, evidencias privadas, presentación/retiro/corrección y decisión SUPER_ADMIN, notificaciones y recuperación implementadas.
- Marcador mínimo por origen/actor, cuerpo no persistido, ABSENT no significa fracaso, cierre explícito y estado vigente separado del recibo. No replay automático.
- Tipos provider nullable, continuidad de servicio independiente comprometido y traducción de rechazos de nueva asignación. Onboarding sin APIs QA; recuperación operativa histórica no se descarta ni se invoca contra main.
- Validación focalizada y capturas sintéticas documentadas en [VERIFICATION](VERIFICATION.md). Fallos ordinarios de fixtures/expectativas y tipos detectados durante desarrollo corregidos; no se acreditan ejecuciones fallidas ni se duplican conteos.
- Integración real pendiente: el backend reportó su cluster temporal detenido; no se usó base desconocida ni se iniciaron Docker, correo o almacenamiento externos. Sin datos/documentos reales, activación, modificaciones backend/App/Landing, commit, push o despliegue.

## Contexto conservado fuera de esta rama

QA del checkout principal en `e3037397ecb6c6b086fd70c4d78f69f9a9a13cfe`, modificaciones anteriores de README/BITACORA/VERIFICATION y análisis sin alterar. Sus versiones y pruebas no se atribuyen a esta rama main.


## 2026-10-13 — Corrección W-01 de carga documental

En feature/driver-verification HEAD06d9766 se reprodujo la limpieza de B al terminar A antes de cambiar producto: tres casos fallaron por selección vacía y uno por error no identificado. Form ahora limpia por generación de selección y atribuye mensajes al archivo enviado; Evidence remonta estado por actor/expediente e interrupciones no anuncian éxito. Conserva selección editable, un solo envío, JPEG/PNG, contrato y recuperación.

35/35 pruebas focalizadas (8 nuevas +27 previas), tipos, lint y build aprobados; cinco checks de Chromium con respuestas controladas y capturas revisadas escritorio/móvil, teclado. Son mocks; backend y almacenamiento reales no ejecutados. No hubo aborto. Historial, evidencia detallada, comandos, límites y handoff para repetición integrada: [VERIFICATION](VERIFICATION.md#2026-10-13--w-01-selección-posterior-durante-carga-documental). Cambios previos preservados; sin backend, QA, commit/push/despliegue.

## 2026-10-16 — Baja documental Web

Rama vigente feature/driver-verification, base/HEAD 56c7bad0524cbbf05b45fa687a8ec625694a6ca0;
árbol inicialmente limpio con W-01. Backend consultado sólo en lectura en
b300c250df9fcc4aea8bcd76a1d6ed7c93e04e9a más cambios sin commit; 12 huellas guardadas
y verificadas al cierre. Matriz previa, solicitud/confirmación, seguimiento propio,
consulta privada, constancias backend parciales y decisiones administrativas
implementados. No se simulan drenaje, H, facultades, eliminación de backups ni
recuperación ausente del contrato.

Marcadores mínimos por cuenta/API/operación; cuerpo sólo en memoria para replay
administrativo explícito. 404 no descarta incertidumbre; logout no borra intentos.
Limitaciones de `/auth/me`, listado propio, recibos administrativos y catálogos
documentadas en [informe](docs/DOCUMENT-DELETION-WEB.md). Validación completa y
evidencia sintética en [VERIFICATION](VERIFICATION.md); integración real pendiente.
Sin backend/PostgreSQL/Spaces real, QA, commit, push ni despliegue.

## 2026-10-17 — Compatibilidad de sesión y recibos administrativos

Se conservaron los cambios locales de baja en feature/driver-verification (HEAD
Web56c7bad). Adaptación al backend b300c250 más correcciones sin commit confirmadas
por fuentes, OpenAPI, artefactos compilados y respuestas HTTP reales. Identidad
STANDARD/DELETION_RESTRICTED separada, contexto/caché actualizados, navegación mínima
y canal privado no bloqueado por bootstrap. GET de recibo para resolve/retención/
restore con intención mínima persistida; sin replay automático ni almacenamiento
paralelo de recibos. Historial anterior conservado, bloqueo de cancelación intacto.

152 pruebas focalizadas aprobadas en 7 archivos completos, tipos y lint aprobados.
Recorridos A/B en Chromium/Nest/PostgreSQL reales: identidad restringida sin logout
por403; un comando/evento tras commit y pérdida de respuesta; recuperación GET tras
recarga, otro administrador404, revisión histórica2 separada de actual3. Base
sintética nueva con esquema existente, datos preservados; servicios propios detenidos.
13 huellas backend sin cambios. Recibo depurado sólo simulado; servicio comprometido
real y Spaces pendientes. No se repitieron suites backend ni generales, ni se
modificaron migraciones/.env/permisos reales/QA. Sin commit/push/despliegue/activación.
[Informe y reproducción](docs/DOCUMENT-DELETION-COMPATIBILITY-WEB.md),
[evidencia saneada](docs/deletion-compatibility-evidence.json), [validación](VERIFICATION.md).

## 2026-10-17 — Validación pendiente C1/C2: BLOCKED

Solicitud: recibo realmente depurado y entrega LEGACY restringida desde navegador. Smoke inicial y único diagnóstico terminaron exit 1 con reporte. Chromium y navegación acreditados en diagnóstico, login sin completar por timeout. Inspección encontró omisión de VITE_API_URL en configuración efímera del arnés. No es defecto de producto acreditado; se respetó el límite de intentos.

Sin backend/PostgreSQL iniciados, fixtures ni mutaciones: ambos recorridos BLOCKED, efectos/estados finales no comprobados. Vite/Chromium propios cerrados y 4208 libre; Docker 43000 informado por usuario no utilizado. Cambios sólo utilidad, evidencia y documentación; producto y backend intactos. node --check PASS; no suites/build nuevos ni capturas funcionales. Temporales e historia conservados; sin QA, commit/push/despliegue. [Informe](docs/DOCUMENT-DELETION-COMPATIBILITY-WEB.md) y [evidencia](docs/deletion-browser-final-evidence.json).


## 2026-10-17 — Reejecución autorizada: smoke PASS, aislamiento BLOCKED

Corregido VITE_API_URL en el arnés, mediante configuración efímera sin .env. Nueva ejecución completa de node scripts/verify-deletion-browser-smoke.mjs: exit 0, Chromium y login real PASS; captura revisada en test-results/deletion-browser-rerun/smoke-login.png. Reportes anteriores conservados en deletion-browser-final. Sintaxis PASS; formato aplicado después sin cambios funcionales. No pruebas de producto/build por ausencia de cambios de producto.

Inspección Docker autorizada y sólo lectura: backend mandaria-backend-1 publica 127.0.0.1:43000; apunta a postgres:5432/mandaria, con volumen persistente mandaria_postgres_data. MAIL_PROVIDER=resend; DOCUMENT_DELETION_LOCAL_ENABLED no está presente en el entorno del contenedor. No se acreditaron base exclusiva sintética, correo capturado ni almacenamiento simulado. No se consultaron datos ni ejecutaron mutaciones contra esta instancia. El acceso inicial al daemon falló por permisos del sandbox; la inspección elevada posterior sí terminó correctamente.

C1 recibo depurado y C2 entrega LEGACY: **BLOCKED por aislamiento**, no ejecutados funcionalmente; sin conteos nuevos ni estados finales acreditados. No es fallo de producto/backend ni persiste el bloqueo anterior de render. Pendiente ejecutar ambos en instancia exclusiva con datos sintéticos, correo/storage simulados y reloj inyectable del arnés aprobado; no basta con usar el puerto existente. No se alteraron contenedores, backend, .env, QA o datos. Vite/Chromium propios cerrados y puerto4208 libre. Sin commit/push.

Huellas, inspección saneada y resultados: [evidencia de reejecución](docs/deletion-browser-rerun-evidence.json).

## 2026-10-17 — Instancia aislada y recorridos C1/C2

Nueva instancia real, PostgreSQL exclusivo55444/base *_test y42 migraciones existentes; identidad verificada antes de migrar. Web4218/API4217, correo capturado, storage/routing simulados y reloj documental inyectado. Docker43000 y backend intactos.

C1 PASS: decisión administrativa desde UI, pérdida de respuesta después de commit verificado, depuración por mantenimiento real, recarga y GET404. Un POST, marcador/sesión conservados, mensaje de incertidumbre; comandos1→0, PURGED, cuenta inactiva/gate durable. Desktop/móvil y teclado comprobados.

C2 BLOCKED: abrió servicio y confirmó ACCOUNT desde Web (202, proyección200); diagnóstico falló al exigir login. Sin entrega: lectura posterior acredita ACTIVE/CLAIMED,0 eventos de finalización,1 award,0 refunds, H null. No defecto producto/backend acreditado. Abortó un intento anterior por ruta/espera del arnés; único diagnóstico adicional completado y límite respetado, sin repetir navegador. Historia conservada.

Cuatro utilidades nuevas con sintaxis PASS; inspección de lectura completa PASS después de corregir nombre de campo. Sin producto, suites/build nuevos, backend, QA, commit/push/despliegue. Recursos propios cerrados y bases sintéticas conservadas. [Detalle](docs/DOCUMENT-DELETION-COMPATIBILITY-WEB.md) y [evidencia nueva](docs/deletion-isolated-evidence.json).

## 2026-10-17 — C2 entrega restringida retomada: PASS

Arnés corregido para continuar con200 DELETION_RESTRICTED; login adicional sólo ante401. Cuatro pruebas deterministas completas PASS, incluidas403/STANDARD rechazadas. Sin producto Web/backend modificado.

Retomada base exclusiva deletion_final_1792223093288_test tras verificar identidad. Un POST LEGACY de entrega desde UI200: DELIVERED/COMPLETED,1 evento DELIVERY_COMPLETED, ledger idéntico con1 award/0 refunds. Sesión restringida tras recarga, gates/deadline idénticos y H null. Prohibiciones auxiliares403; seguimiento UI verificado. Desktop/móvil/foco/teclado aprobados. UI tras recarga informa que no hay resolución activa, sin constancia histórica explícita de entrega; el estado final está acreditado por respuesta y SQL.

C1 no repetido, ninguna nueva baja/asignación/migración. Fixture de contraseña sintética temporal restaurado. Ejecución integrada completa exit0; sintaxis PASS, sin suites/build de producto.14 hashes backend/7 Web sin cambios. Recursos propios detenidos y temporales conservados; Docker43000 intacto, sin QA/commit/push/despliegue. [Detalle y límites](docs/DOCUMENT-DELETION-COMPATIBILITY-WEB.md) · [Evidencia nueva](docs/deletion-delivery-resume-evidence.json). Los fallos anteriores permanecen históricos, no se borraron ni se sumaron como éxitos.

## 2026-10-17 — Recibo depurado, ejecución exclusiva: PASS

Nuevo clúster/base sintéticos1792223822827, identidad SQL del destino comprobada antes de migrar/sembrar, API4217/Web4218. Smoke y reporte PASS. Decisión IDENTITY_AND_AUTHORITY_VERIFIED realizada desde UI; pérdida de respuesta sólo tras comprobar commit. Un comando/una aplicación de restricciones; mantenimiento real con DELETION_CLOCK depura1→0, sin borrar filas o ajustar fechas por SQL.

Tras recarga: GET con contexto/clave originales devuelve404 COMMAND_RECEIPT_UNAVAILABLE. POST antes/después1/1, marcador y sesión conservados, sin falsa recuperación ni cancelación. Gate/cuenta/estado PURGED durables sin cambios por consulta. Capturas desktop/móvil revisadas, sin overflow; foco/Enter/Tab PASS.

Una ejecución completa del arnés exclusivo exit0; sin aborto. Sintaxis PASS; no producto, suites ajenas ni build.14 hashes backend/7 Web intactos. Recursos propios detenidos, temporales conservados. No entrega, Docker43000, backend, QA, commit/push/despliegue. [Informe](docs/DOCUMENT-DELETION-COMPATIBILITY-WEB.md) · [Evidencia nueva](docs/deletion-receipt-only-evidence.json). Historial conservado, sin sumar cifras anteriores.

## 2026-10-17 — Revisión y preparación de publicación de la feature

Checkout vigente C:/Users/zorgl/Documents/mandaria-frontend, feature/driver-verification, HEAD56c7bad0524cbbf05b45fa687a8ec625694a6ca0. Origin https://github.com/zorgoluis/mandaria-frontend.git; fetch dirigido y comparación inicial0/0. W-01 y verificación documental ya publicados en56c7bad; no se duplican. Revisados diff de producto/pruebas, archivos nuevos, arneses, JSON y continuidad; cambios pendientes propios de baja/seguimiento. Sin hunks ajenos identificados. Worktrees y temporales ajenos conservados; AGENTS.md ausente en este checkout.

Huellas históricas contrastadas: entrega,7/7 fuentes Web y4/4 archivos de arnés; recibo depurado,7/7 fuentes Web y4/4 arneses. Coinciden íntegramente, sin cambios funcionales posteriores relevantes; ninguno de esos recorridos se repitió. El helper de entorno incorporó posteriormente una comprobación adicional de identidad de destino, acreditada en la ejecución del recibo; no cambia la entrega retomada. Evidencia histórica reutilizada expresamente, no contada como nueva.

Verificación nueva para el snapshot a publicar: siete archivos focalizados completos152/152 PASS (api, invitations-api, verification-service, deletion-service, deletion-pages, session-compatibility y flows); cuatro pruebas completas del arnés de sesión PASS; tipos de pruebas PASS; lint pertinente PASS; build incluye tsc -b y Vite PASS. Se repitió esta validación local porque los reportes anteriores de tipos/build/pruebas no aportaban un manifiesto completo de huellas del snapshot actual. No suite general ni backend. Advertencia de chunk Root695.31kB >500kB conservada, no silenciada.

Revisión de inclusión: sin .env, JWT reales, credenciales, claves privadas, URLs firmadas, datos de negocio reales, node_modules, dist, perfiles o trazas/logs crudos. Fixtures de credenciales son literales sintéticos o valores aleatorios sólo en memoria. Evidencia JSON saneada y metadatos de entornos locales; capturas y bases sintéticas siguen locales e ignoradas, no se añaden al commit. Sintaxis de todos los arneses candidatos y parseo JSON PASS. git diff --check PASS; índice explícito por archivos, sin git add general.

Reproducción: verify-deletion-receipt-only crea clúster/base nuevos con dependencias backend locales existentes y nunca entrega servicios. verify-deletion-delivery-resume requiere el clúster sintético documentado y una asignación ACTIVE pendiente; no es un comando para repetir una entrega ya completada. Rutas locales de los arneses reflejan el entorno acreditado. verify-deletion-isolated y scripts anteriores preservan historia de diagnóstico; no se presentan como ejecuciones integrales aprobadas de su contenido actual. No reejecutarlos indiscriminadamente ni usar una base desconocida.

Se preparan dos commits coherentes: producto/pruebas de baja y sesión; arneses/documentación/evidencia. Se verificará de nuevo la referencia remota inmediatamente antes del push normal, con refspec exclusivo de feature/driver-verification. Esta entrada registra revisión previa, no anticipa éxito del push. No merge, rebase, QA, main, cambios/publicación backend, App/Landing o despliegue.

Límites vigentes: constancias parciales; drenaje real en Spaces pendiente, sin eliminación total ni aptitud productiva. Tras entregar, UI informa que no hay resolución activa, sin constancia histórica explícita de entrega. Revisión y manifiesto de huellas: [deletion-publication-review.json](docs/deletion-publication-review.json).

Revisión final del índice: diff --cached --check detectó líneas vacías sobrantes al final de deletion-isolated-browser.mjs. Se retiraron únicamente esas líneas; contenido ejecutable idéntico. Huellas original/publicable reconciliadas en deletion-publication-review.json, sin reescribir evidencia histórica. Sintaxis y cuatro pruebas del helper comprobadas; no repetición de entrega/recibo por ausencia de cambio funcional.

# Bitácora Mandaria Web

## 2026-10-13 — Compatibilidad documental Driver/Vehicle sobre backend main

Estado actual: análisis finalizado, implementación no iniciada. Web QA `e303739`, checkout principal limpio al inicio; backend feature/driver-verification/main `1fa2cb1` con 32 migraciones, QA `9ad39b9` con 46, comparados sólo lectura. Referencias locales sin fetch. [Informe completo](docs/DRIVER-VERIFICATION-MAIN-COMPATIBILITY.md).

Cierre: avance concurrente backend documental a `90b7243` y QA a `674e172`; diff de código/prisma y OpenAPI comparado vacío respecto a las referencias iniciales. Matriz contractual sin cambio; backend limpio al cierre. No se hicieron esos commits desde esta tarea.

Solicitud: contrastar contratos y diseñar registro/revisión de independientes y flotillas sin integrar QA. Cambios: sólo informe, BITACORA, README y VERIFICATION. Recomendación futura: Web main `06d9766` con adaptación explícita de rutas DETAILED/recuperación aún presentes; no compatibilidad integral acreditada. Bloqueos: provider null/alta DRIVER, expediente privado versionado por identidad/unidad, notificación durable, recuperación propia y decisiones de transición/purga. Existentes, servicios comprometidos y cinco intentos preservados.

Verificaciones NUEVAS: Git refs/status/diff/tree, controladores/DTO/proyecciones y OpenAPI main/QA, consumidores/rutas/guards; revisión documental. No pruebas funcionales, HTTP/DB, navegador, suites, tipos/lint/build, instalaciones ni servicios. Evidencia histórica siguiente no acredita onboarding nuevo. Sin cambios backend/app/configuración, merge, commit/push/despliegue ni mensajes a agentes.

## 2026-10-13 — Presentación del cierre de ejecución

Checkout: `C:/Users/zorgl/Documents/mandaria-frontend`, rama `QA`, base `2e595048cf62cce4d8ed47ca6ac69140f2012fc8`; limpio al iniciar. AGENTS.md no existe en este checkout. Se revisaron BITACORA, README y VERIFICATION.

- Causa: ExecutionProgress identificaba el paso actual sólo por phase, aun con custodia terminal. Ahora DELIVERED/RETURNED trasladan el resaltado y aria-current="step" al cierre; AT_DROPOFF conserva su significado de último hito y todos los hitos siguen visibles. RETURNED mantiene el texto diferenciado de devolución. Sin cierre, la fase continúa siendo actual incluso sin asignación/acciones: no se infiere entrega.
- Archivos: src/execution/components.tsx, src/test/execution.test.tsx, scripts/verify-execution-terminal.mjs, BITACORA.md y VERIFICATION.md. Se reutiliza el CSS existente. Revisión estática de consumidores: dispatch/pages.tsx (proveedor), dispatch/admin.tsx (administración), driver-portal/pages.tsx (repartidor/independiente), execution/incidents.tsx (incidencias), directamente o mediante ExecutionPanel. Sin cambios de permisos, operaciones, historial ni contratos.
- `npx vitest run src/test/execution.test.tsx`: archivo completo, 40/40 aprobadas (tres casos nuevos: entregado, devuelto y transición desde destino sin entrega).
- `npx eslint src/execution/components.tsx src/test/execution.test.tsx scripts/verify-execution-terminal.mjs`: aprobado.
- `npm run typecheck:test`: aprobado. `npm run build`: TypeScript y Vite aprobados; advertencia de chunk mayor de 500 kB, existente.
- `node scripts/verify-execution-terminal.mjs`: Chromium con fixtures del componente, 1440 y 390 px. Un único aria-current coherente por estado, sin errores de render ni desbordamiento. Capturas revisadas: test-results/execution-terminal/1440.png y 390.png. Lista semántica conservada; no se añadieron controles ni tabulaciones artificiales.
- Límites: evidencia nueva frontend sintética, separada de las verificaciones históricas siguientes. No acredita integración backend, pantallas completas con sesión, lector de pantalla, móvil físico ni VM. No se consultó ni entregó MDR-000002; no se modificaron servicios reales. Servidor visual temporal detenido. Sin backend, configuración, commit, push o despliegue.

## Estado actual — 2026-10-12

Checkout principal `C:/Users/zorgl/Documents/mandaria-frontend`, **QA** sobre `a5fe19a6c0375207e552f1b04580ba7bbe04b3e7`. Aprobación manual de cuenta Negocio implementada localmente contra el contrato backend publicado `9ad39b9`. Índice sin cambios preparados. Sin commit/push/despliegue.

### Solicitud

Implementar y validar el contrato comercial aprobado, manteniendo los cambios anteriores del logo/diseño/documentación y la continuidad logística V1.17/V1.18.

### Cambios

Nuevo módulo interno customer-business, solicitud e historial propios, decisión/acceso administrativo SUPER_ADMIN, registro/anexión Personal, orientación de token REGISTER antiguo y descenso por Receipt. Recuperación comercial separada de logística, marcadores mínimos, sesiones aisladas, exact replay sólo con cuerpo original, GET/close y refresco de estado actual. Nuevas rutas y CTA `/customer/business`.

### Verificaciones y resultado

155 pruebas frontend distintas en 11 archivos focalizados, TypeScript, lint pertinente y build aprobados; revisión Chromium con API sintética a 1440/390 y registro/perfil a 1440/1000/390, teclado y capturas locales. Resultados y comandos en [VERIFICATION](VERIFICATION.md). No prueba real de backend/DB/VM; 69/69 backend se conserva sólo como antecedente publicado.

### Pendientes y límites

Responsables del entorno deben comprobar backend compatible/migración46 y despliegue; ninguna activación realizada aquí. Aviso de tamaño de chunk Root (~763 kB) conservado. No hay cambio backend solicitado o incompatibilidad bloqueante demostrada por la revisión estática. Protección de marcadores limitada al navegador/origen, autoridad final backend.

### Continuidad preservada

BITACORA no existía en la raíz al comenzar; el historial anterior permanece en README, VERIFICATION, docs/V1.17-WEB y la propuesta comercial, ahora rotulada como histórica. Procedimiento y archivos en [implementación](docs/BUSINESS-APPROVAL-WEB-PROPOSAL.md).
