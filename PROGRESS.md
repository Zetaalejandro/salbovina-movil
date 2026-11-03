# Avance — 3 de noviembre de 2026
## Completado en código
- Fase 0: inspección; falla inicial de tipos Vite corregida; Git inicializado, respaldo 436c646.
- Fase 1: entidades/reglas/contratos/casos de uso/adaptadores separados; UI existente conservada; login centrado, navegación inferior, accesibilidad y movimiento reducido.
- Fase 2: IndexedDB, importación no destructiva de demo, inspección validada y cola transaccional.
- Fase 3: Auth Supabase, recuperación, MFA administrativo, migración RLS/RPC/auditoría para base nueva.
- Fase 4: revisión optimista, UUID, recibos idempotentes, reintentos, errores y comparación/adopción explícita de conflictos. Sincronización real pendiente de cuenta externa.
- Fase 5: flota/asignación, seguimiento con clasificación/responsable, bloqueo interno por fallas, mantenimiento con costo/taller/próxima fecha/foto, documentos/alertas, capacitaciones y reportes Excel/CSV/impresión PDF.
- Fase 6: PWA compilada y abre offline en Edge móvil emulado; proyecto Android Capacitor generado/sincronizado; pruebas de dominio/IndexedDB y PostgreSQL embebido.

## Verificación
- 18 pruebas Vitest pasan: 13 de dominio/persistencia/sync + 5 PostgreSQL (migración, RLS, MFA, escritura directa denegada, idempotencia/CAS, asignación y bloqueo/cierre).
- PostgreSQL embebido usa stubs de Auth/Storage: NO equivale a integración Supabase alojada.
- Playwright: 4 pruebas pasan. Recorrido móvil con flota, inspección/mantenimiento/novedad independiente offline, seguimiento, documentos, capacitación con foto y descarga XLSX; PWA abre sin red; gerencia sin edición; escritorio sin desbordamiento.
- Build TypeScript/Vite/PWA pasa; fragmento principal dividido; sin aviso de tamaño de chunks.
- npm audit --omit=dev: 0 vulnerabilidades conocidas. Auditoría completa: 12 avisos en herramientas de desarrollo. No se forzaron versiones mayores incompatibles.

## Pendientes externos y límites
- Crear Supabase, decidir región/condiciones, aplicar migración nueva, crear usuarios ficticios/roles y configurar correo/redirecciones; no se inventaron credenciales.
- Probar sincronización entre dos dispositivos, expiración/revocación de sesiones, políticas con Auth real, restauración y MFA/recuperación reales.
- Validar formularios originales, clasificación PESV, matriz definitiva, privacidad/autorizaciones, retención y tratamiento internacional con SST/jurídica.
- iPhone/Safari y Android físicos, instalación PWA real, cuotas/expulsión de almacenamiento y cámara HEIC no comprobados. Proyecto Android generado; APK pendiente por falta de JDK 21 y SDK 36 (diagnóstico ejecutado).
- Fotos privadas se guardan dentro de registros; bucket reservado sin acceso. Sin firmas digitales ni PDF firmado.
- Reporte de novedad independiente implementado. Licencia identifica titular conductor y vehículo de referencia; permisos de lectura restringen titulares.
- No hay cifrado local propio, recuperación automática de dispositivo perdido ni respaldo externo de demo. No usar datos reales.

## Siguiente tarea
Integrar Supabase cuando exista el proyecto y ejecutar la matriz remota con dos usuarios/dispositivos. Revisar avisos de dependencias de desarrollo antes de producción.

## Continuación
- Punto de restauración de avances: a0d3918.
- Proyecto Android generado; comandos android:doctor, android:prepare, android:debug y android:open. Sin cambios globales de Java/SDK ni aceptación automática de licencias.
- Recuperación de borradores de inspección/mantenimiento con versiones y UUID estable. Conflictos entre pestañas conservan datos; borradores no se sincronizan.
- Sin nuevas dependencias: se conserva la auditoría anterior. Verificación E2E de recarga offline de borradores de inspección y mantenimiento aprobada; las 4 pruebas de navegador pasan.

- npm run android:prepare aprobado: build web + sincronización nativa correctos. Manifest sin HTTP claro y sin backup automático solicitado al sistema; logo corporativo y versión 0.6.0. Comportamiento nativo no probado por falta de toolchain/dispositivo.

- Última verificación: 18 pruebas Vitest y 4 Playwright aprobadas; Excel descargado con estructura OOXML/filas válida; build y cap sync android aprobados. Auditoría no repetida porque no cambiaron dependencias.
