# Entrega controlada

## Estado vigente — 18/11/2026
Release 0.6.2/código 10 firmada con el mismo certificado de producción y web conectada publicada en el sitio original. PR #2 integrado sobre la versión avanzada. Exportación empresarial desde Administración → Inspecciones preoperacionales → Exportar Excel: logo original, 8 columnas, filtros y datos ausentes explícitos; XLSX online/offline abiertos e impresos a PDF en Excel 16.0. Checklist detallado conservado. Ubicaciones, hashes y rollback en ANDROID_RELEASE.md y WEB_RELEASE.md.

Pendientes físicos: actualización sobre Release previa sin desinstalar, instalación Safari/iPhone y jornada con registros/fotos legítimos y confirmación entre dispositivos. No se declara certificación empresarial ni legal. Copia independiente recuperable de firma sigue pendiente de destino; copias locales originales conservadas. No se modificaron usuarios, registros ni configuración Supabase.

## Historial — 17/11/2026
APK Release conectada 0.6.1 (versionCode 9) generada, firmada y verificada. Incluye correo/celular PR #1 y correcciones offline. Guía, hash y ruta en [ANDROID_RELEASE.md](ANDROID_RELEASE.md). 25 pruebas Vitest, 4 recorridos funcionales y 12 pruebas de sesiones aprobados; Auth simulado donde se indica en PROGRESS.md. Las dos cuentas definitivas y sus alias existen; no se solicitaron sus contraseñas.

Pendientes para autorización empresarial: instalación y flujos en teléfonos, login/recuperación real, validación SST/jurídica y respaldo independiente recuperable de firma. Release no actualiza debug por certificado diferente; no desinstalar sin comprobar conservación de todos los datos. Firma y respaldo local DPAPI existen y están verificados, fuera de Git. Sin cambios en Supabase/Netlify durante esta entrega. El historial siguiente describe estados anteriores y no sustituye este cierre.

## Historial — 11/11/2026
Estado: BLOQUEADO para autorización empresarial.
- Sesión Supabase ya persiste y se renueva automáticamente. Identidad offline conductor ahora persiste entre aperturas, ligada a la misma cuenta, ventana máxima 12 h. No equivale a cifrado ni desbloqueo seguro.
- PIN/biometría pendiente de implementación y validación; no sustituir por un PIN en texto plano o hash simple. Usar bloqueo del sistema mientras se valida almacenamiento protegido nativo/WebAuthn.
- Correo de recuperación restablece acceso; no es por sí mismo segundo factor. SMS requiere proveedor, tarifas y evaluación de cambio de SIM; no activado. TOTP existente se mantiene sin costo de mensajes y solo se solicita cuando la sesión no conserva AAL2.
- No borrar QA hasta respaldar Auth, tablas, auditoría y objetos Storage, verificar restauración aislada e identificar registros reales. No ejecutar scripts/verify-remote.mjs sobre base operativa: crea y reasigna datos QA.
- No hay remoto Git configurado. GitHub privado/protecciones/CI requieren autenticación y cuenta de destino verificadas. No se crearon servicios.
- APK debug: no distribuir como release. Conservar firma anterior fuera de Git y comparar certificado con apksigner antes de instalar actualización. Una firma diferente exige resolver distribución; nunca indicar desinstalación si existen pendientes.
- Rollback web: seleccionar despliegue anterior en Netlify; no purgar IndexedDB. Antes de actualizar, registrar número de operaciones pendientes, actualizar, comprobar mismo número y sincronizar.
- Prueba física obligatoria: autenticar conductor, descargar datos, modo avión, crear inspección/novedad/mantenimiento con foto, cerrar app, reabrir, comprobar cola, recuperar señal y consultar desde cuenta administrativa en iPhone. Repetir después de actualizar APK/PWA sin desinstalar.
- Recuperación real por correo, revocación de dispositivo, respaldo/restauración y teléfonos físicos siguen pendientes.

## Actualización candidata 0.6.1-rc1
La revalidación de sesiones, recuperación y acción de revocación tienen pruebas locales con Auth simulado; no sustituyen correo/servidor real. APK debug recompilada con versionCode 7 y certificado idéntico al anterior; nunca desinstalar para actualizar si hay datos pendientes. Instalación física y clave release siguen pendientes. Ver PROGRESS.md para hashes/pruebas y BACKUP_RESTORE.md para restauración y limpieza (sin autorización de borrado).
No integrar master ni publicar conectado hasta comprobar respaldo restaurado, pruebas físicas y autorizaciones. La información anterior de este documento queda complementada por este estado más reciente.

## Respaldo comprobado parcialmente — 12/11/2026
Base y archivos capturados; datos de 45 tablas, políticas/funciones y 10 objetos restaurados/verificados localmente. No se ha completado la réplica de plataforma: Vault y HTTP Auth/Storage/configuración privada pendientes. Inventario QA privado preparado sin borrados; dos candidatos se vinculan a datos reales. Ver PROGRESS.md y BACKUP_RESTORE.md. Estado empresarial continúa bloqueado por estas limitaciones y pruebas físicas/firma release.

## Guía breve de operación y validación final
- Android: usar app-debug.apk solo para pruebas internas. Instalar encima únicamente si coincide com.salbovina.movil y certificado; nunca desinstalar con cola pendiente. Release requiere creación/custodia autorizada de clave y estrategia de transición desde debug.
- iPhone: abrir la URL conectada HTTPS en Safari y Compartir > Añadir a pantalla de inicio. La instalación física no está verificada.
- Usuarios: provisión individual desde Supabase Auth por administrador autorizado; asignar uno de los cuatro roles en profiles y vincular conductor por UUID. Sin registro público; no conceder roles desde metadatos editables del usuario. Configurar TOTP en cuentas administrativas; no compartir cuentas.
- Jornada: iniciar con conexión, comprobar vehículo asignado y descarga; sin señal guardar inspección/novedad/mantenimiento y fotografía. Ver número de pendientes; sincronizado solo tras confirmación del servidor. Conservar ambos lados de conflictos y revisar antes de resolver.
- Checklist físico pendiente: modo avión, crear los tres tipos de registro, cerrar/reabrir, verificar fotos/cola, recuperar red y consultar desde otra cuenta; repetir tras actualizar sin desinstalar. Probar recuperación desde correo real y revocación entre dispositivos. Registrar resultados y versión.
- Respaldos: ver BACKUP_RESTORE.md. Copia DPAPI local comprobada, ligada al perfil Windows; falta copia independiente. No autorizar limpieza basándose solo en la existencia del archivo.
- Otro PC: git clone https://github.com/Zetaalejandro/salbovina-movil.git; git switch develop; npm ci; configurar .env.local con modo connected, URL y clave publicable; npm run dev. Validar cambios antes de integrar master. Nunca copiar .tools, respaldos ni secretos a Git.
- Publicación: candidata conectada pendiente de validación física/correo y autorización expresa. Antes de publicar registrar el deploy actual para rollback; volver a dicho deploy sin purgar IndexedDB si falla. No se ejecutó merge ni despliegue.
- SST/jurídica: aprobar formularios PESV, clasificación, retención, avisos/autorizaciones de tratamiento y alojamiento internacional antes de operación real. No hay certificación legal. PIN/biometría/cifrado local no implementados; mantener bloqueo del teléfono y ventana offline limitada.
