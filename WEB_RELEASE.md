# Publicación vigente: 0.6.4 — 26/11/2026

https://salbovina-movil-dev.netlify.app/ — deploy `6b0841c9d404e07dded17132`. Alias SALBOVINA y excepción MFA limitada al UUID verificado; ver AUTH_ACCESS.md. Build conectado, configuración Netlify conservada, 18 archivos web iguales a APK código12 y recursos HTTPS verificados por SHA-256.

Titular confirmó acceso real con SALBOVINA. WebKit publicado y formulario de alias verificados; el mensaje antiguo de correo/celular identifica una versión anterior. Abrir una ventana privada nueva para verificar, sin borrar almacenamiento.

Rollback web anterior: `6afdb600a2c889664833a425`. No borrar datos locales ni remotos. La reversión de la excepción MFA se documenta por separado en AUTH_ACCESS.md; no se realiza automáticamente al volver a un deploy web anterior.

## Historial

# Publicación vigente: 0.6.3 — 18/11/2026

https://salbovina-movil-dev.netlify.app/ — deploy `6afdb600a2c889664833a425`. Corrección visual del Estado de implementación; modo conectado y configuración existente conservados. Panel verificado en Edge escritorio/móvil con Auth simulado sin acceder a cuentas reales. Assets HTTPS idénticos a dist y APK código11.

Rollback inmediato conservado: `6afdaf36a452273387801dc0`, https://6afdaf36a452273387801dc0--salbovina-movil-dev.netlify.app . Para revertir, publicar ese deploy desde el mismo sitio sin borrar datos locales ni remotos. Staging no modificado; commit con [skip netlify]. Pruebas físicas pendientes permanecen vigentes.

## Historial de publicación

# Publicación conectada vigente — 18/11/2026

- Versión 0.6.2, fuente de aplicación 06fb156 en develop. Publicación autorizada en el sitio original `salbovina-movil-dev`, ID `ffb33c8c-4cdf-4b3d-816f-b75c5dab14ab`.
- URL: https://salbovina-movil-dev.netlify.app/ . Deploy: `6afdaf36a452273387801dc0`. Publicación manual de dist ya compilado (`--no-build`), nunca demo; variables, dominio, RLS y backend intactos.
- Los recursos públicos HTTPS se compararon por SHA-256 con dist; la entrada HTML referencia el JS esperado. Los 18 archivos de dist coinciden con los empaquetados en la APK Release 0.6.2/código 10. HTML puede contener instrumentación adicional de Netlify.
- Rollback conservado: deploy anterior `6af7189aa652a177e23d9a48`, https://6af7189aa652a177e23d9a48--salbovina-movil-dev.netlify.app . En Deploys del mismo sitio, seleccionar esa versión y Publish deploy únicamente si se decide revertir. No borrar IndexedDB, usuarios, archivos ni registros para revertir la web.
- iPhone: abrir la URL HTTPS en Safari → Compartir → Añadir a pantalla de inicio. Guardar formularios y cerrar todas las ventanas de SALBOVINA antes de activar una actualización; nunca borrar datos del sitio para forzarla. Instalación/actualización en iPhone físico siguen pendientes.
- No se despliega staging manualmente; el commit final usa `[skip netlify]` para que el push de develop no dispare otra publicación de rama. La producción anterior sigue disponible para rollback.

## Historial — 13/11/2026
Candidato de aplicación dcdde2f, develop. Build local dist generado con VITE_APP_MODE=connected; URL real sfhrxqkgifivuohzlppo.supabase.co y clave publicable comprobadas, sin clave secreta ni login demo. TypeScript/build y smoke Edge aprobados. Se reutiliza evidencia de seis pruebas de sesión del mismo código.
Destino exclusivo: salbovina-movil-dev, site ID ffb33c8c-4cdf-4b3d-816f-b75c5dab14ab. Configuración netlify.toml existente, dist, fallback SPA y cabeceras existentes. Staging fuera del alcance.
Pendiente AUTORIZACIÓN EXPRESA antes de ejecutar: .tools/netlify/node_modules/.bin/netlify.cmd deploy --dir=dist --prod --site=ffb33c8c-4cdf-4b3d-816f-b75c5dab14ab --message="SALBOVINA connected dcdde2f"
Antes de enviar, confirmar HEAD/código sin cambios y artefacto de .tools/web-candidate-verification.json. Después verificar HTTPS, login conectado, recursos PWA y versión publicada. No ejecutar migraciones ni scripts QA que escriban registros.
Rollback: desde Deploys del mismo sitio, seleccionar el deploy 6af37cbe0f1db244b1ee3b34 y Publish deploy. Verificar el enlace permanente https://6af37cbe0f1db244b1ee3b34--salbovina-movil-dev.netlify.app . No modificar Auth, variables ni base de datos al revertir.
PWA: guardar formularios antes de cerrar/reabrir para activar actualización; nunca borrar almacenamiento del navegador/IndexedDB ni reinstalar para forzar actualización. Pruebas físicas offline y correo real continúan pendientes; la aprobación de publicación no equivale a certificación empresarial.
NO PUBLICADO.

PUBLICADO con autorización el 13/11/2026: deploy 6af7189aa652a177e23d9a48. Verificaciones de HTTPS/assets/login conectado/PWA aprobadas; autenticación con usuarios no probada por ausencia de cuentas. Rollback anterior conservado.
