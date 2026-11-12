# Entrega controlada — 11/11/2026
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
