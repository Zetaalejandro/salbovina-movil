# Respaldo, restauración y limpieza selectiva
Estado: procedimiento preparado; NO existe aún un respaldo completo restaurado y comprobado. Prohibido borrar QA.

## Captura (operador con acceso seguro a PostgreSQL)
Usar herramientas oficiales PostgreSQL de la misma versión principal del servidor. Configurar PGSERVICE/PGPASSFILE mediante gestor seguro fuera de Git; nunca poner contraseñas en argumentos, documentos o chat. Herramientas oficiales PostgreSQL 17.12 disponibles en .tools/postgresql17/pgsql/bin desde el 12/11/2026. Destino local aislado autorizado; falta la contraseña administrativa PostgreSQL, que el usuario no tiene localizada. No restablecerla sin decisión humana. Coordinar una ventana sin escrituras para consistencia entre BD y Storage.

1. Crear backups/<fecha> (ignorado por Git), en volumen cifrado y con acceso restringido.
2. Ejecutar pg_dump --format=custom --file=backups/<fecha>/database.dump usando PGSERVICE del origen; incluir todos los esquemas de la aplicación, auth y storage. Ejecutar pg_dumpall --roles-only --file=backups/<fecha>/roles.sql con el mismo origen. Si faltan permisos, detener; no asumir respaldo completo.
3. Exportar TODOS los objetos del bucket privado fleet-evidence a storage/ dentro del respaldo, paginando por prefijos; generar storage-index.json como array de {bucket,name,file}, donde file es storage/<ruta-local>. Comparar nombres/tamaños con storage.objects; los archivos binarios NO están incluidos en pg_dump.
4. Guardar auth-settings.json con configuración de Auth, MFA, redirecciones y registro público; guardar secretos de proveedores por separado en gestor autorizado, nunca dentro del repositorio.
5. Ejecutar node scripts/backup-integrity.mjs seal backups/<fecha> y luego node scripts/backup-integrity.mjs verify backups/<fecha>. Conservar manifiesto también en un segundo destino seguro; los hashes detectan corrupción, no ataques si se altera también el manifiesto.

## Restauración de ensayo obligatoria
Crear un Supabase aislado con versión compatible, sin correos/webhooks externos. Confirmar que el ID de destino difiera del productivo. NO restaurar sobre el origen. Restaurar roles aplicables según la guía oficial y ejecutar pg_restore --exit-on-error --single-transaction --no-owner --dbname=<servicio-destino-sin-clave> backups/<fecha>/database.dump. Detener ante cualquier error; no ignorar incompatibilidades de roles/esquemas. Reponer objetos privados desde storage-index.json y aplicar configuración Auth de forma separada.
Verificar conteos, IDs y hashes de cada tabla, recibos, auditoría y archivos; autenticación ficticia, MFA, dos conductores aislados por RLS y una operación idempotente. Documentar fecha, destino, manifiesto y resultados. Esta evidencia de restauración, no solo el verificador de hashes, habilita solicitar aprobación para limpiar.

## Inventario selectivo (solo lectura)
- Cruce de los cinco UUID en .tools/test-accounts.json con perfiles y cuentas Auth; el sufijo de correo QA por sí solo NO autoriza borrar.
- Para cada registro candidato: UUID, tipo, autor, relaciones, archivo asociado y evidencia de creación QA. Ante duda conservar. Las cuentas reales admin/conductor quedan explícitamente fuera.
- Revisar vehículos/asignaciones compartidas y filas creadas o modificadas por usuarios reales; no inferir propiedad únicamente por matrícula o nombre.
- Inventariar también operaciones pendientes en cada teléfono. No borrar colas: archivar/exportar y revisar cada operación. Revocar cuentas QA y separar su entorno antes de permitir nuevas sincronizaciones, respetando expiración de tokens.
- Preparar lista cerrada de UUID para aprobación humana. No se incluye ningún DELETE/TRUNCATE ni script automático de limpieza.

Fuentes oficiales: https://supabase.com/docs/guides/platform/backups y https://supabase.com/docs/guides/platform/migrating-within-supabase/dashboard-restore

