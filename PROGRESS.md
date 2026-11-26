# Avance — 10 de noviembre de 2026

## Estado funcional
- Se conservan Clean Architecture, diseño SALBOVINA y los módulos anteriores.
- Supabase REAL: salbovina-movil-dev, ref sfhrxqkgifivuohzlppo, SALBOVINA Desarrollo, gratuito, São Paulo (Brasil).
- CLI 3.0.0 autenticada/vinculada. Dos migraciones aplicadas. Registro público cerrado, mínimo 12 caracteres y MFA TOTP administrativo. Exposición automática desactivada y RLS automático activado al crear proyecto.
- .env.local conectado, solo clave publicable. Cuentas ficticias y secretos QA en .tools (ignorado por Git).
- Flota/asignación, inspecciones, novedades, bloqueo/revisión SST, mantenimientos, documentos y capacitaciones guardan/consultan mediante RPC/RLS reales.
- Fotos JPEG en Storage privado: rutas por actor/registro/operación, objetos inmutables, lectura ligada al registro autorizado y referencias verificadas en PostgreSQL. Offline conserva foto local.
- IndexedDB transaccional, UUID estables, idempotencia, CAS, conflictos explícitos y reintentos. Borradores de inspección/mantenimiento recuperables.
- Corregido botón de mantenimiento tapado al adjuntar foto en móvil.
- PWA con PNG 192/512 y apple-touch-icon. Publicada en https://salbovina-movil-dev.netlify.app; sitio existente conservado.
- JDK 21 y SDK 36 instalados en .tools con licencia autorizada. Scripts detectan herramientas locales; directorio temporal Java resuelve fallo Gradle sin cambios de seguridad del SO.
- APK debug: android/app/build/outputs/apk/debug/app-debug.apk, 5.12 MB, firma v2 verificada.
- SHA256 APK: 89ABAC54F3615F5EEBC53565C9BD178F1540CAC6869C013B31B643C6E0269DCD.

## Verificación real
- 19 Vitest aprobadas, incluyendo PostgreSQL embebido y políticas Storage con stubs.
- 4 Playwright demo aprobadas: recorrido completo, borradores offline, XLSX, PWA sin red, roles y escritorio.
- 2 Playwright conectadas aprobadas: administración con contraseña/MFA real; conductor guarda foto/mantenimiento offline, reconecta y segunda sesión consulta exactamente un registro remoto con evidencePath.
- scripts/verify-remote.mjs aprobado contra Supabase real: cuatro roles, MFA, aislamiento entre conductores, flota/roles denegados, idempotencia/CAS, Storage privado/inmutable/anónimo denegado, inspección, bloqueo/cierre SST, novedad, documento, capacitación con foto, registro público denegado.
- TypeScript/Vite/PWA, Capacitor sync y Gradle assembleDebug aprobados. Firma comprobada con apksigner.
- Auditoría producción: 0 vulnerabilidades conocidas. No se forzaron actualizaciones incompatibles de herramientas de desarrollo.
- Bundle comparado contra claves privadas reales: ningún secreto de servidor incluido.

## Pendientes externos y límites
- Netlify gratuito autorizado y publicado; HTTPS 200, CSP y recursos PWA verificados. Instalación Safari física pendiente.
- Android/iPhone físicos, cámara, instalación Safari, cuotas/expulsión de caché no comprobados. APK debug no es firma de producción.
- Correo/recuperación en bandeja real, cuentas definitivas, retención y respaldo/restauración integral pendientes antes de datos reales.
- Docker/WSL no instalados: stack Supabase local no ejecutado. Se probaron servicios remotos reales; PGlite no sustituye Auth/Storage.
- Validar formularios originales, clasificación PESV, privacidad/autorizaciones, canal de titulares y tratamiento internacional en Brasil con SST/jurídica. Sin certificación legal ni GPS.
- Objetos subidos antes de RPC fallido quedan privados sin referencia; limpieza debe preservar reintentos pendientes.
- Navegador no garantiza confidencialidad/persistencia. Sesión offline conductor en pestaña previamente validada, máximo 12 h.

## Continuidad
- Commits 436c646, a0d3918 y 74e19ed conservados. Etiqueta checkpoint-20261104-supabase.
- Comandos: npm run dev; npm test; npm run test:e2e; npm run test:remote; npm run test:e2e:remote; npm run android:debug.
- Siguiente acción empresarial: prueba controlada en teléfonos físicos, correo de recuperación y validación de privacidad antes de datos reales.

## Cierre verificable del 10/11/2026
- Respaldo a907354 antes de modificar. Supabase encontrado INACTIVE; reactivado conservando ambas migraciones/tablas y recargado esquema API.
- Matriz remota de cuatro roles/MFA/RLS/Storage/idempotencia/conflictos aprobada nuevamente.
- 19 Vitest y 4 Playwright demo aprobadas. 3 Playwright sobre URL HTTPS aprobadas: PWA responsive/offline, administración MFA y conductor con inspección+novedad+mantenimiento/foto offline (3 operaciones), sincronización y lectura desde otra sesión.
- Build actualizado y APK recompilada, firma verificada. Auth site_url y redirección HTTPS aplicadas remotamente.
- Refinamiento con skills documentado en DESIGN.md. Detector Impeccable sobre advanced.css sin hallazgos después de corregir borde; Taste GATE: ERROR por Chrome no disponible, no se declara aprobado.
- Sin repetir auditoría de dependencias: no cambiaron desde la auditoría previa.
- Consulta administrativa de la inspección offline sincronizada comprobada mediante Playwright con MFA en la URL pública.

## Continuación 11/11/2026
- Confirmado ab8c2fd y sin remoto Git. Inventario remoto agregado consultado; sin borrados ni modificaciones de cuentas reales.
- Identidad offline conductor trasladada de sessionStorage a persistencia local, vinculada a la sesión de la misma cuenta y limitada a 12 h. Sin PIN/biometría; no afirmar cifrado.
- 20 pruebas unitarias aprobadas. Candidato local; no publicado a producción por pendientes de validación de sesiones/revocación/respaldo.
- Bloqueos y procedimiento físico en DELIVERY.md. No ejecutar suite QA remota sobre base con datos reales.

- Cierre local: build web correcto; 4 recorridos Playwright demo aprobados; Android assembleDebug BUILD SUCCESSFUL. APK actual con firma debug válida (apksigner).
- APK SHA256: A3EB28D3E6D2B269E2098A0DC68A83A5DA4AA2F2A51ECC596FB3999DFF676B01. Certificado SHA256: 976924772ed79f3f0b08a4723e2de0d7f95b4a01f770ccd8241045ed6d5bcea9. Guardar esta huella para comparar actualizaciones; no se verificó el certificado instalado en teléfonos.
- PWA HTTPS existente verificada hoy: 1 Playwright aprobado para login responsive, manifest/iconos/service worker y recarga offline. No valida sesión autenticada offline ni instalación física Safari.
- e99ced7 contiene el cambio de persistencia. Netlify conserva el despliegue anterior; candidato nuevo no publicado. GitHub CLI no encontrada y no hay remoto configurado.
- Pendiente de implementación/verificación técnica (no atribuirlo solo a permisos): desbloqueo local seguro, expiración/revalidación/revocación completas, recuperación por correo, respaldo recuperable y limpieza selectiva. La matriz remota completa corresponde al cierre del 10/11; no se repitió contra datos reales.

## GitHub privado — 11/11/2026
- Revisión previa: 7 commits y 185 blobs históricos; patrones de claves/tokens/JWT, archivos sensibles y comparación con credenciales locales conocidas. Sin secretos reales detectados; ejemplos demo y referencias env revisados. No es garantía absoluta de ausencia de secretos.
- .env.local, .tools, credenciales QA, APK y firmas excluidos. .gitignore reforzado para firmas, respaldos y binarios en cualquier carpeta.
- GitHub API confirmó Zetaalejandro/salbovina-movil privado y permiso de escritura; remoto vacío. Se conserva master y el historial completo, sin force push.
- Sin cambios en Supabase, Netlify ni código de la aplicación; sin ejecutar pruebas de aplicación innecesarias.

## Indicador demo en develop — 11/11/2026
- Añadido «ENTORNO DE PRUEBAS» solo cuando VITE_APP_MODE=demo y import.meta.env.PROD=false; oculto en conectado y builds de producción.
- TypeScript y compilación demo de producción correctos; comprobación Edge focalizada aprobada en demo, conectado y producción, sin desbordamiento móvil a 390 px.
- Sin cambios en autenticación, datos, Supabase ni configuración de Netlify. No se ejecutó despliegue manual.

## Candidata conectada 0.6.1-rc1 — develop (11/11/2026)
- Conservada la aplicación avanzada y Supabase. Apertura offline usa autorización local acotada sin renovación SDK ni suscripción inicial que fuerce red; revalida al reconectar/volver al primer plano y cada minuto. Revocación detectada invalida autorización offline; no se concede autoridad remota desde el caché.
- Recuperación protegida frente a validación inicial concurrente; se limpia contraseña previa, comprueban errores y solicita cierre global tras cambio. Cierre normal explícitamente local; acción «Cerrar otros dispositivos» comprueba resultado remoto. No se eliminan IndexedDB, borradores ni operaciones pendientes.
- Merge local evita retroceder revisiones por descargas atrasadas. Prueba adicional conserva cola y registros ante fallos de envío+descarga.
- Verificado: 22 Vitest (incluye RLS/MFA SQL local), 5 Playwright de sesiones con servidor Auth simulado (NO correo ni revocación remota real), 1 prueba Node del verificador de respaldos, TypeScript y build web/Android correctos.
- APK debug 0.6.1-rc1, versionCode 7, com.salbovina.movil: android/app/build/outputs/apk/debug/app-debug.apk. SHA256 14C90A555023545E0BF72C0520967D06C1CB4196A3D9127F5B6B2A9D8985A7E2. apksigner válido y mismo certificado anterior 976924772ed79f3f0b08a4723e2de0d7f95b4a01f770ccd8241045ed6d5bcea9; compatibilidad física pendiente.
- BACKUP_RESTORE.md y scripts/backup-integrity.mjs preparados. Detectan ausencia/corrupción; NO hay dump remoto completo ni restauración comprobada. Faltan acceso administrativo PostgreSQL seguro, herramientas nativas y destino aislado autorizado. No se borró nada.
- Bloqueos: correo real, revocación real entre dispositivos, teléfonos físicos, PIN/biometría/almacenamiento protegido, respaldo restaurado y firma release. Autorización offline sigue siendo caché de 12 h, no cifrado ni revocación instantánea. Tokens remotos emitidos pueden seguir válidos hasta expirar.
- Integración a master solo después de cerrar esos bloqueos, revisar diff y obtener autorización; no se ejecutó merge ni despliegue manual. Publicar código seguro únicamente en develop; no modificar configuración Netlify ni demo/staging.
- Pruebas reproducibles: npm test; npx playwright test --config playwright.session.config.ts; node --test tests/backup.test.mjs; npm run android:debug.

## Verificación previa a restablecer PostgreSQL — 12/11/2026
- Herramientas oficiales PostgreSQL 17.12 preparadas en .tools/postgresql17/pgsql/bin; pg_dump --version verificado. Servidor Supabase 17.11. No se cambió ninguna contraseña ni se ejecutó restauración.
- Código web/Android usa supabase-js vía HTTPS con clave publicable; .env.local solo contiene VITE_APP_MODE, VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY. No DATABASE_URL/DIRECT_URL.
- Consulta Netlify solo lectura: sin variables en contexto production de salbovina-movil-dev; staging solo VITE_APP_MODE. No Edge Functions en Supabase. pg_stat_activity no mostró clientes externos identificables (instantánea, no prueba de ausencia de tareas desconectadas).
- CLI enlazada al pooler de sesión con usuario postgres; su URL local no guarda contraseña. Un restablecimiento requiere actualizar PGPASSFILE y cualquier contraseña almacenada por la CLI u otras herramientas externas. No cambiar claves API ni contraseñas de usuarios Auth.
- Contraseña original no localizada por el usuario: respaldo íntegro/restauración pendientes. Cualquier restablecimiento necesita decisión humana; no se ejecutó. Referencia oficial: https://supabase.com/kb/troubleshooting/how-do-i-reset-my-supabase-database-password-oTs5sB
- APK recompilada nuevamente con éxito y huella/certificado idénticos al cierre anterior. No se repitieron las 22 pruebas. Limpieza QA sigue sin autorización ni ejecución.

## Respaldo y ensayo real — 12/11/2026
- Conexión PostgreSQL verificada usando PGPASSFILE con ACL exclusiva del usuario y limitado al pooler de este proyecto. No se restablecieron contraseñas ni se modificó la base operativa.
- pg_dump integral y roles sin contraseñas de servicio completados sin error; el dump incluye datos Auth (usuarios/MFA/sesiones), auditoría, recibos, esquemas, políticas y metadatos Storage. Descargados 10 objetos (104923 bytes), inventario estable antes/después.
- Respaldo privado ignorado: backups/2026-11-12-integral. Sellado y verificado: 20 archivos. SHA256 del manifest.json: 179A415FBED887AF2B820C7D63A7E808586FBAA7C8FC1A03C79A9BD7B742D5B9.
- Restauración de ensayo en PostgreSQL local 17.12, 127.0.0.1:55437, salbovina_restore: 45 tablas con conteos/hashes iguales al origen; políticas, flags RLS y definiciones/privilegios de funciones coincidentes. 10 archivos copiados al destino local con SHA256 idénticos. Servidor local detenido al terminar; datos conservados en .tools/restore-sandbox.
- Pruebas SOLO locales sobre copia real: dos conductores QA ven 2 y 1 inspecciones, sin cruce; admin AAL1 ve 0 registros y AAL2 ve 31. No se repitieron las 22 pruebas ni la compilación APK.
- Limitaciones explícitas: restauración inicial íntegra falló por supabase_vault ausente en Windows. Ensayo excluye 10 entradas de esa extensión (vault.secrets origen vacío); roles mantienen atributos, pero grantor de membresías adaptado localmente. Dump original intacto. No hay réplica HTTP de Auth/Storage ni exportación completa de configuración privada SMTP/Management. No afirmar réplica completa de plataforma ni habilitar limpieza aún.
- QA: 5 cuentas ficticias identificadas por UUID del inventario previo; 2 cuentas reales protegidas; 25 registros candidatos y 6 creados por cuentas reales preservados. 2 candidatos tienen dependencia/asignación/actor real y requieren revisión individual. Inventario con UUID solo en qa-review.json privado; cero DELETE/TRUNCATE ejecutados.
- Pendientes para cierre: réplica Supabase compatible con Vault/servicios, configuración privada, segunda copia protegida fuera del disco actual, aprobación expresa por UUID para limpieza; pruebas físicas/correo/revocación remota y firma release siguen pendientes.

## Cierre adicional 12/11/2026
- Segunda copia local DPAPI CurrentUser creada y descifrada para verificar los 20 archivos: backups/2026-11-12-secondary/salbovina-backup.dpapi, SHA256 86E6C0119FF367DE037F85BB20BF4FEBFE67788FED961C41A82AA04E8CAADEF3. No independiente del disco/perfil Windows; destino externo pendiente por decisión del usuario.
- QA-REVIEW.md privado en esa carpeta contiene los 5 UUID de cuentas y 25 pares tipo/UUID exactos. Vehículo 2d81bdde-b5dc-4553-a5af-2d98f49c0ab1 referenciado por conductor, inspección y dos mantenimientos protegidos; 442bcc55-d010-467a-b509-005c9e22fc75 por conductor protegido. CONSERVAR ambos; tampoco se autorizó borrar los otros candidatos.
- Prueba real remota solo con cuentas QA conocidas: 3 logins; aislamiento de inspecciones; foto propia accesible y denegada a otro conductor/anónimo; revocación de sesión adicional confirmada por rechazo de refresh, sesión actual preservada. Cero registros empresariales modificados. Evidencia privada .tools/qa-auth-storage-verification.json.
- WSL/Docker/Podman no disponibles. Intento oficial de WSL falló sin instalar; instrucción posterior indica no continuar instalaciones. Réplica HTTP local sigue pendiente; no repetir restauración SQL.
- APK inspeccionada sin reconstruir: com.salbovina.movil, 0.6.1-rc1, versionCode 7, archivo del 11/11/2026 11:27 hora local; SHA256 y certificado idénticos al cierre previo. Es debug, no release empresarial.
- No cambios de aplicación ni producción. Pendientes: prueba de correo real y teléfonos; clave release/custodia; copia externa; aprobación exacta para cualquier limpieza o despliegue. No se repitieron las 22 pruebas.

## Android offline versionCode 8 — 12/11/2026
- Corregida validación de sesión: el evento offline se atiende aunque exista consulta en curso; errores de transporte Auth restauran autorización local vigente en lugar de enviar al login. Rechazos definitivos 401/403 y vencimiento local mantienen el bloqueo.
- 6 Playwright de sesión aprobados, incluido login desde formulario sin identidad precargada, desconexión del servidor ficticio, cierre del contexto y reapertura con almacenamiento persistido. No equivale a prueba física Android.
- Build conectado VITE_APP_MODE=connected y assembleDebug correctos. APK com.salbovina.movil, 0.6.1-rc2, versionCode 8; fecha local 12/11/2026 12:18:21. SHA256 D6A3A2DD0E651D274E0FA52F2B2BE2EE5AD0FCFD26080177F2E000B758B5EC3B.
- apksigner válido; certificado SHA256 976924772ed79f3f0b08a4723e2de0d7f95b4a01f770ccd8241045ed6d5bcea9 idéntico a v7. Compatible para actualización sobre la APK anterior indicada sin desinstalar; instalación real pendiente. No cambios remotos ni despliegue.

## Candidato web preparado — 13/11/2026
- Aplicación dcdde2f intacta. Build conectado y login real (sin demo) verificados localmente en Edge; claves privadas no detectadas en el bundle. Se conservaron las seis pruebas críticas aprobadas sin repetirlas.
- Netlify consultado solo lectura: deploy vigente 6af37cbe0f1db244b1ee3b34. Procedimiento exacto y rollback en WEB_RELEASE.md. Publicación pendiente de autorización; staging y base sin cambios.

## Publicación autorizada — 13/11/2026
- Publicada candidata conectada dcdde2f en salbovina-movil-dev.netlify.app, deploy 6af7189aa652a177e23d9a48 (ready). persistSession:true conservado.
- HTTPS, pantalla de acceso conectada, recursos PWA y assets de entrada idénticos byte por byte al build verificados. HTML incluye comentario/HUD automático de Netlify; no es diferencia del código de la candidata.
- No se probaron cuentas/sesiones reales: Supabase está sin usuarios. No se recreó QA, no se modificaron políticas/configuración/datos, staging ni respaldos.
- Rollback conservado: 6af37cbe0f1db244b1ee3b34. Publicar ese deploy desde Netlify si fuera necesario; nunca purgar IndexedDB.

## Android Release conectada — 17/11/2026
- Recuperado PR #1, commit remoto 10e16f0, mediante merge a63046b en develop, conservando correcciones offline y trabajo local de firma (checkpoint 9c11811). Master intacta; no despliegues ni cambios de datos/configuración remota.
- Supabase consultado solo lectura: dos perfiles definitivos (administración/conductor), ambos con alias celular; Edge phone-password-login ACTIVE v2. Cero cuentas con dominio QA example.invalid y cero registros asociados a perfiles de ese dominio. Administración todavía tiene 0 factores TOTP verificados: debe completar el enrolamiento exigido por la aplicación antes de operar. No se crearon usuarios ni se probaron contraseñas reales.
- Verificado: 25 Vitest (incluye SQL/RLS/MFA/cola/conflictos y parser celular), 4 Playwright funcionales y 12 Playwright de sesiones. Correo/celular en conductor/administración, contraseña inválida, barrera MFA, recuperación, revocación, reapertura offline y vencimiento usan Auth simulado. Se adaptó el fixture SQL al rol service_role de la nueva migración y se corrigieron JWT/factores ficticios de las pruebas; sin debilitar código ni permisos reales. La primera ejecución concurrente con la compilación tuvo tiempos agotados y fixtures incorrectos; suite corregida aprobada con timeout 60 s.
- Build TypeScript/Vite conectado, Capacitor sync y assembleRelease aprobados. APK 0.6.1, versionCode 9, com.salbovina.movil; R8/shrinkResources activos, sin depuración/GPS/HTTP. Archivo: android/app/build/outputs/apk/release/app-release.apk, 1519326 bytes, 17/11/2026 11:19:52 America/Bogota. SHA256 F2B11566F29570DF29B76AA3B54DB5166E9F1D1C1147D6E113ACAC1823DF3F8C.
- Reutilizada clave RSA4096 autorizada, no regenerada. Firma v2 válida; certificado SHA256 9bb05a83e04928a768827aebf5cc74cb3ed978d69890589312f10ef711b6f03d. APK inspeccionada: URL del proyecto real y función de acceso celular, clave publicable, sin clave privada. No se modificó IndexedDB ni se purgaron cachés/colas.
- Copia cifrada local de firma descifrada y comprobada (2 archivos): backups/signing-2026-11-17/salbovina-backup.dpapi; SHA256 D17F00B8B0BEC744D518B9AA5710BF5C75B8BF470ED21D2261625A0E7AB931E6. ACL y exclusión Git comprobadas. Depende del perfil Windows, no constituye respaldo independiente; falta destino externo y recuperación portable.
- ANDROID_RELEASE.md contiene instalación, compilación, firma, respaldo y transición segura. Release NO puede instalarse sobre debug por certificado distinto; NO desinstalar con pendientes/borradores/fotos sin verificar. Pruebas físicas Android/iPhone, correo y acceso real con cuentas definitivas siguen pendientes; no se declara habilitada para operación empresarial. No habilitados SMS/Twilio ni servicios pagos.
- Reproducir: npm test; npx playwright test; npx playwright test --config playwright.session.config.ts --timeout=60000; powershell -NoProfile -File scripts/build-release.ps1. No ejecutar verify-remote.mjs sobre base operativa (recrearía QA).

## Preparación de validación física — 17/11/2026
- Sin recompilar: SHA-256 de APK idéntico; 7 assets JS/CSS del preview coinciden con la APK. Preview local 127.0.0.1:4190 responde HTTP 200, sin despliegue ni cambios de aplicación.
- Lectura Supabase confirma 2 perfiles con sus 2 alias, administración aún sin TOTP verificado. Solicitado al titular acceso local por correo y enrolamiento privado; no se observan ni capturan contraseñas/QR/códigos. Los cuatro logins reales y recorrido físico siguen pendientes de su participación.
- Ensayo adicional de custodia desde copia cifrada: descifrado exclusivamente en memoria, hashes de 2 archivos correctos, contraseña DPAPI recuperable, PFX/certificado esperados y firma/verificación RSA aprobadas. NO existe respaldo independiente comprobado: solicitado destino externo; depende del perfil Windows actual.
- VALIDACION_FINAL.md detalla resultados, TOTP, cuatro accesos, cierre/reapertura, modo avión y conciliación de registros/fotos por identificador entre dispositivos. No basta cola vacía. No se borraron datos ni se desinstaló nada; pruebas anteriores conservadas sin repetición.
- Cambios documentales preparados en develop, sin push ni modificaciones de master/Netlify/Supabase. APK, firmas, variables locales y respaldos continúan excluidos de Git.
- Actualización durante validación: titular confirma panel administrativo tras acceso por correo. Consulta posterior de solo lectura confirma acceso reciente y 1 factor TOTP verificado; enrolamiento realizado por el propio titular, sin compartir secretos. Disponible otro Android para instalar Release sin desinstalar debug. Solicitadas reapertura y entrada administrativa por celular, más instalación/entrada conductor; resultados todavía pendientes.

## Cierre Excel y preparación 0.6.2 — 18/11/2026
- Integrado PR #2 (702ee4b) mediante merge 891c0e6 sobre develop, conservando Android firmado, MFA y correcciones offline. Resuelto únicamente el conflicto del fixture SQL; no migraciones remotas.
- Formato original recibido en Z:/Inspeccion Vehicular FORMATO.xlsx, inspeccionado sin modificarlo: 8 columnas, 47 filas, cabecera A1:C1/D1:H1, logo SALBOVINA extraído sin alterarlo, anchos y A4 vertical conservados. Reglas/filtros en Application; XLSX y ajustes de impresión en Infrastructure.
- Administración → Inspecciones preoperacionales incorpora Exportar Excel, filtros por vehículo/fechas Bogotá y checklist detallado. Datos antiguos ausentes dicen Sin registrar; fechas tipadas, texto protegido contra fórmulas, observaciones extensas continúan sin recorte. No se eliminan registros ni se inventan respuestas.
- Corregida incompatibilidad de nombres reservados: exportación usa rango ocupado como el original, sin nombres Print_Area/Print_Titles personalizados. Verificados XLSX reales descargados online/offline en Excel 16.0: apertura normal sin reparación, 1 hoja, 8 columnas, 1 logo, 0 nombres, A4 vertical a una página de ancho. PDFs locales inspeccionados visualmente; no confundir ajuste horizontal con comprimir todas las filas en una sola página.
- Aprobados 34 Vitest/SQL y 4 recorridos Edge, incluidos filtros y descarga XLSX offline; TypeScript correcto. Sesiones/WebKit y compilaciones finales en curso. Ninguna prueba remota crea QA.
- Conservada APK 0.6.1/código 9 en .tools/releases/0.6.1-code9, hash original comprobado. Preparado código 10/0.6.2, misma firma de producción; todavía pendiente verificación del nuevo binario y publicación. Rollback web previo: 6af7189aa652a177e23d9a48, sitio original ffb33c8c-4cdf-4b3d-816f-b75c5dab14ab.
- El titular confirmó acceso administrativo real por celular con TOTP y llegada al panel conductor en Android previo. Respondió «listo» al recorrido de reapertura, sin detallar cada resultado: no se declara validada físicamente la versión 0.6.2. Sin vehículo/ficha/asignación en la última consulta, el flujo real de escritura requiere provisión legítima; no se crean datos ficticios.

## Publicación y binario verificados — 18/11/2026
- AssembleRelease y build TypeScript/Vite conectados aprobados. APK 0.6.2/código 10, com.salbovina.movil, 1554290 bytes, fecha 18/11/2026 08:57:52 Bogotá. SHA256 1D0E0DBE242084A6D07250B6EB2A0E2ED1D79220A4EE275E669FAE7756FE06AC. Copia identificada: .tools/releases/0.6.2-code10/SALBOVINA-Movil-0.6.2-release.apk; también android/app/build/outputs/apk/release/app-release.apk.
- apksigner verifica v2/RSA4096; certificado 9bb05a83e04928a768827aebf5cc74cb3ed978d69890589312f10ef711b6f03d idéntico al de código 9. Sin depuración; Android mínimo API24, objetivo36, sin GPS. Keystore coincide con su manifiesto previo, no se generó otra clave. Mapping y APK anteriores conservados en .tools/releases.
- 34 Vitest/SQL, 4 recorridos Edge con exportación online/offline y 12 pruebas de sesión verificadas. Una espera de load en reapertura agotó 60 s; se corrigió solo el test a domcontentloaded más comprobación del panel; ambas pruebas afectadas pasaron al repetirse. Sin cambios de autenticación.
- WebKit: prueba PWA conectada aprobada localmente y de nuevo sobre HTTPS publicado (login, manifest/iconos/apple-touch-icon, ancho móvil y reapertura del shell sin red). Supabase bloqueado en ese navegador de prueba; no se autentican usuarios ni se crean QA. WebKit Windows no es instalación física Safari/iOS.
- Publicación autorizada en salbovina-movil-dev.netlify.app, deploy 6afdaf36a452273387801dc0. Misma configuración, sin tocar staging, Auth, base o Storage. Rollback anterior 6af7189aa652a177e23d9a48 conservado. Verificación SHA256: 18 archivos de dist iguales a APK; recursos HTTPS iguales a dist y HTML referencia entrada correcta. Resultado privado .tools/release-062/artifact-verification.json.
- Documentos ANDROID_RELEASE.md, WEB_RELEASE.md, DELIVERY.md y VALIDACION_FINAL.md actualizados. Pendientes: actualización física código9→10 sin desinstalar, iPhone Safari real, recorrido legítimo con asignación y sincronización entre equipos, copia independiente recuperable de firma. No borrar datos para actualizar.

## Corrección visual de estados — 18/11/2026, 0.6.3/código 11
- Solo cambia Estado de implementación del panel: acceso/roles, registros y nube reflejan verificaciones documentadas; el modo offline dice Validación pendiente y distingue pruebas automatizadas de recorrido físico pendiente. Entorno demo conserva indicación local y nube no habilitada. No cambios de funcionalidades, autenticación, Supabase ni datos.
- TypeScript/Vite conectado y assembleRelease aprobados. Comprobación Edge del panel conectado en escritorio/móvil aprobada localmente y en HTTPS publicado, con Auth interceptado y sin consultas/escrituras reales. No se repitieron las suites anteriores por este cambio de texto.
- APK com.salbovina.movil 0.6.3/código 11, 1554414 bytes, 18/11/2026 09:26:23 Bogotá: .tools/releases/0.6.3-code11/SALBOVINA-Movil-0.6.3-release.apk. SHA256 D7FDB137A54F5E5D7439A9F61F20B2136CB910A50BCA9359625DCCCB2EBAE5C5. Firma v2 RSA4096 y certificado de producción anterior verificados, sin nueva llave.
- Netlify original publicado: 6afdb600a2c889664833a425. Recursos HTTPS y los 18 archivos web coinciden por hash con la APK. Rollback 6afdaf36a452273387801dc0 y APK código10 conservados. Staging intacto.
- Evidencia local ignorada en .tools/release-063. Pendientes físicos previos siguen vigentes: actualización sin desinstalar, Safari/iPhone y recorrido offline/sincronización con registros legítimos. Copia independiente de firma todavía pendiente.

## Alias y excepción MFA individual — 26/11/2026, 0.6.4/código 12
- Verificado en auth.users/profiles el UUID 4b0d4fa0-a75a-4f7a-88d3-f689eeb895f1 de la cuenta solicitada, rol administracion. Alias salbovina normalizado en username_login_aliases con RLS, sin acceso anon/authenticated; Edge phone-password-login v3 valida contraseña Auth y conserva límites 6/15min por identificador y 40/IP. Correo/celular preservados.
- Migración remota/local 20261126141155: excepción exclusivamente para ese UUID con rol administracion. private.staff conserva MFA AAL2 para los demás; requires_mfa() sin parámetros informa solo sobre auth.uid(). Sin eliminación de factores ni cambio de contraseñas/configuración global. Consulta bajo rol authenticated verifica AAL1 del destinatario permitido, otro admin sin acceso con AAL1 y acceso con AAL2; conductores mantienen aislamiento. Antes/después: 6 usuarios, 6 perfiles, 6 registros, 2 factores. No escrituras operativas ni datos QA creados.
- Aprobadas 19 Vitest/SQL/Edge y 21 Playwright de acceso/sesión con Auth simulado: alias mayúsculas/minúsculas, correo, contraseña inválida, otros admin/SST/gerencia con MFA, conductor/celular, recuperación, revocación y reapertura offline. El servidor de desarrollo produjo esperas agotadas en recargas offline; corregido únicamente el harness para probar build aislado sin HMR, manteniendo las aserciones; suite completa de 21 casos aprobada en 23s.
- Verificación real negativa: alias+contraseña inválida HTTP401; correo inválido HTTP400 invalid_credentials; tabla de alias anónima HTTP401. No se conoce ni captura la contraseña real. Confirmación positiva del titular recibida posteriormente para SALBOVINA; ver cierre de validación abajo.
- TypeScript/Vite conectado, Capacitor y assembleRelease aprobados. APK 0.6.4/código12, com.salbovina.movil, 1554450 bytes, 26/11/2026 09:15:20 Bogotá. SHA256 0D2670412FAA97D61051C561E576C0DA97300D23DE4A6277E91E193789267D74; certificado RSA4096 v2 9bb05a83e04928a768827aebf5cc74cb3ed978d69890589312f10ef711b6f03d conservado. Archivo .tools/releases/0.6.4-code12/SALBOVINA-Movil-0.6.4-release.apk. Instalación física pendiente.
- Netlify original: deploy 6b0841c9d404e07dded17132. HTTPS y recursos verificados por SHA256; los 18 archivos web coinciden con la APK. Rollback anterior 6afdb600a2c889664833a425 y APK código11 conservados. Sin despliegue staging. AUTH_ACCESS.md documenta alcance/reversión; evidencia técnica y copia Edge previa en .tools/auth-alias-20261126, fuera de Git.
- Supabase advisors sin advertencias nuevas: alias RLS sin políticas es intencional; avisos anteriores conservados fuera del alcance. No cambios en inspecciones, vehículos, Excel, mantenimiento, fotografías, navegación, estilos ni almacenamiento offline.
- Confirmación del titular: SALBOVINA funciona en el formulario nuevo tras abrir una ventana privada nueva. El mensaje inicial de correo/celular provenía de una versión anterior; no se cambió el service worker ni se borraron datos. WebKit publicado aprobado (1 caso), además de verificación del formulario HTTPS que normaliza y envía username correctamente con backend interceptado.
- Lectura final confirma rol administracion intacto y sesión real AAL1 reciente del UUID autorizado (26/11/2026 14:31:36 UTC), coherente con acceso sin TOTP. Se conserva el factor existente; no se ejecutaron operaciones sobre auth.mfa_factors.
