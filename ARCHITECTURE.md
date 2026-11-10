# Arquitectura
La base anterior se preservó en Git (436c646). Refactorización incremental, sin sustituir los módulos visuales de flota y seguimiento.

## Capas
- `src/domain`: entidades, permisos por operación, validación de inspección, bloqueo, contratos de repositorios. Sin React, Supabase ni acceso al navegador.
- `src/application`: FleetService (autorización y reglas), validación DTO Zod, SyncService (proceso independiente del transporte).
- `src/infrastructure`: IndexedDB/idb, repositorio Supabase y descargas.
- `src/presentation`: módulos complementarios, evidencias, sincronización y estilos; componentes originales conservados y trasladados a esta capa.
- `src/infrastructure/supabase-auth.ts`: adaptador de autenticación. App compone e inyecta repositorios y servicios; UI no decide permisos del servidor.

## Persistencia y conflictos
IndexedDB contiene records, outbox y meta. El espacio demo se importa una vez desde localStorage sin borrar originales; nunca se sincroniza. Espacios remotos separados por UUID de cuenta. Se confirma éxito a UI después de completar la transacción.
Cada escritura local conectada crea operationId único con revisión conocida. No se permite editar un registro con envío pendiente. RPC aplica compare-and-swap y conserva recibo para reenvíos idempotentes. Inspecciones/mantenimientos son inmutables en servidor. Conflictos no se fusionan: UI exporta ambas versiones y permite adoptar la remota; para conservar cambios, revisar y registrar una nueva operación. Reintentos exponenciales, cinco intentos; reanudación manual para errores.
La descarga no reemplaza registros con operaciones pendientes. Cada descarga completa elimina de la caché confirmada los registros que ya no son visibles por RLS; conserva los pendientes para que el servidor los acepte o rechace explícitamente.

## Servidor
Migración inicial `supabase/migrations/202611030001_fleet.sql` para base nueva. `fleet_records` usa JSONB tipado por kind con restricciones y validación RPC; índices de placa/asignación/cuenta. Se optó por un contenedor versionado pequeño para preservar DTO existentes; evolución futura a tablas específicas requiere migración versionada.
Todas las tablas privadas tienen RLS. authenticated solo SELECT autorizado; las escrituras se realizan por RPC security definer con search_path vacío, rol derivado de profiles y MFA AAL2. El cliente no puede cambiar perfiles. Auditoría SHA-256 y recibo guardados en la misma transacción. Bloqueo derivado de inspecciones y seguimientos, no editable como bandera.
Fotos reducidas JPEG en IndexedDB para uso offline. El adaptador sube a Storage privado con ruta determinista por operación y envía evidencePath al RPC. Descarga autorizada hidrata la copia local. Objetos inmutables y referencias validadas por trigger; lectura de evidencia embebida anterior conservada. Segunda migración 202611040001_storage.sql aplicada remotamente. Cargas sin registro asociado quedan privadas; limpieza pendiente con plazo conservador.

## Tecnología y operación
Se conserva CSS existente, lucide y navegación simple por estado: añadir Tailwind, Router o Motion no aporta al tamaño actual. Zod, idb, Vitest, Playwright y plugin PWA sí resuelven requisitos concretos.
Service worker precachea solo aplicación y recursos estáticos; no respuestas de Auth ni Supabase. Actualización con prompt, sin recarga forzada de formularios. Proyecto Android Capacitor generado y sincronizado. JDK 21 y SDK 36 instalados en .tools; APK debug compilada y firma verificada. En plataforma nativa se usa el bundle instalado, sin service worker.
Sesión offline disponible solo para conductor, en la pestaña validada, máximo 12 horas. No hay autenticación offline de contraseña ni garantía de cifrado del navegador. Primera autenticación exige internet; revocaciones se comprueban al reconectar.

Borradores: contrato DraftRepository y metadata IndexedDB por cuenta/vehículo. Validación Zod al recuperar, revisión optimista entre pestañas, UUID estable del registro y eliminación solo tras guardado confirmado. Un borrador no entra a la cola de sincronización.
