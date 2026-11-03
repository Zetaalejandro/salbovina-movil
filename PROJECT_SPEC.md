# SALBOVINA Móvil V0.6
Prototipo incremental de la base React/TypeScript existente para dos camiones y dos conductores. Android y PWA iPhone, oficina responsive. Datos ficticios hasta aceptación técnica y jurídica.

## Alcance y aceptación
- Conductor: cuenta individual remota; sesión previamente validada para trabajo offline; vehículo asignado, inspección completa, mantenimiento, fotografías e historial.
- Administración: flota, perfiles/asignación, seguimiento de novedades, documentos y formación.
- SST/PESV: consulta de operación, seguimiento, documentos y formación; no modifica asignaciones.
- Gerencia: consulta y reportes; no escribe registros.
- Inspección: 12 elementos, kilometraje no regresivo, observaciones obligatorias con fallas; frenos/dirección/llantas/cinturones no admiten N/A.
- Cualquier falla mantiene bloqueo interno hasta seguimiento autorizado. No constituye certificación técnica de aptitud.
- Mantenimiento: tipo, fecha de registro, kilometraje, costo COP, taller, descripción, próxima fecha y foto opcional.
- Documentos: vencimiento y umbral de aviso; formación: cronograma, participantes internos, contenidos y evidencia de realización.
- Reportes: filtro por vehículo, Excel XLSX, CSV e impresión a PDF. PDF firmado no implementado.
- Offline: IndexedDB por cuenta, cola transaccional, UUID, reintentos acotados, comparación explícita de conflictos; nunca afirmar sincronizado sin recibo remoto.
- Seguridad: RLS, escritura solo por RPC, revisión optimista, idempotencia, auditoría y MFA para personal de oficina.

## Exclusiones y decisiones pendientes
Sin GPS ni monitoreo continuo. Sin usuarios reales en pruebas. No contratación de servicios ni elección de región sin responsable.
Pendiente validar formularios de papel, matriz definitiva de severidad/responsables y política de retención. Las licencias incluyen titular conductor y vehículo de referencia.
La configuración remota necesita proyecto Supabase y pruebas integradas reales. Ver PROGRESS.md para alcance verificado.
