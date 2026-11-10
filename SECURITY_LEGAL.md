# Seguridad y revisión normativa
Fecha de consulta: 3 de noviembre de 2026. Prototipo sin certificación legal ni auditoría de producción.

## Matriz de acceso
| Operación | Conductor | Administración | SST/PESV | Gerencia |
|---|---|---|---|---|
| Consultar flota | Asignación actual | Sí | Sí | Sí |
| Editar flota/asignación | No | Sí | No | No |
| Registrar inspección/mantenimiento | Asignación propia | No | No | No |
| Seguimiento y cierre de falla | No | Sí | Sí | No |
| Documentos y capacitación | Consulta documental asignada | Sí | Sí | Consulta |
| Reportes | Historial asignado | Sí | Sí | Sí |
| Cambiar roles | No | No desde frontend | No | No |
Roles de oficina requieren MFA AAL2 en servidor. Cuentas creadas por operador autorizado en Supabase; registro público debe deshabilitarse.

## Controles y límites
- RLS en perfiles, registros, recibos y auditoría; RPC con permisos, revisión esperada, idempotencia y validación. Nada de service_role ni secretos en frontend.
- React escapa texto; no HTML de usuarios. Fotos JPEG/PNG/WebP con decodificación, límites, reducción y eliminación de metadata. Validación remota de tamaño/prefijo; pendiente análisis de contenido malicioso en backend para Storage externo.
- Auditoría remota append-only para clientes con actor, fecha, revisión y SHA-256. No equivale a firma digital ni a evidencia inalterable ante un administrador de base de datos.
- IndexedDB y sesión del navegador no ofrecen cifrado propio ni persistencia absoluta. Evitar identificación/teléfono salvo necesidad; ningún dato biométrico, salud o ubicación.
- Aplicar HTTPS, CSP, HSTS, Permissions-Policy y controles de sesión en hosting. No cachear APIs privadas. Actualización de PWA sin interrumpir captura.
- Referencias técnicas: [OWASP ASVS](https://asvs.owasp.org/), [MASVS almacenamiento](https://mas.owasp.org/MASVS/controls/MASVS-STORAGE-1/), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [MFA](https://supabase.com/docs/guides/auth/auth-mfa). Son guías, no certificaciones obtenidas.
- Auditoría npm: 12 avisos transitivos en herramientas de desarrollo (2 bajos, 10 moderados); no aplicar downgrade mayor automático. Resolver/aceptar riesgo antes del pipeline productivo. Consultar resultado actualizado con npm audit.

## Normas y aplicabilidad a confirmar
- [Resolución 20223040040595 de 2022](https://normograma.mintic.gov.co/mintic/compilacion/docs/resolucion_mintransporte_40595_2022.htm): metodología PESV. La tabla para actividad diferente al transporte contempla nivel básico con 2–19 conductores. Con dos conductores parece aplicable ese nivel; SST debe confirmar misionalidad, contratación, flota total y alcance.
- [Compilación oficial Cancillería](https://cancilleria.gov.co/normograma/compilacion/docs/resolucion_mintransporte_40595_2022.htm) señala artículos compilados en Resolución 20223040045295 de 2022. No tratar la norma original como único texto vigente sin revisar compilación y modificaciones.
- [Decreto 1252 de 2021](https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=172386): articula PESV con SG-SST; tener menos de once vehículos no excluye automáticamente a quien contrata/administra conductores.
- [Ley 1581 de 2012](https://www1.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981) y [Decreto 1074 de 2015, capítulo de datos](https://cancilleria.gov.co/sites/default/files/Normograma/docs/decreto_1074_2015_pr025.htm): finalidad, necesidad, autorización cuando corresponda, seguridad y derechos. Ser empleado no autoriza cualquier tratamiento.
- [Ley 527 de 1999](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276): revisar integridad, accesibilidad y atribución de mensajes de datos. El prototipo no implementa firma electrónica acordada ni firma digital certificada.
- [Ley 1273 de 2009](https://normativa.colpensiones.gov.co/colpensiones/docs/ley_1273_2009.htm): protección penal de información/datos; el control de acceso debe acompañarse de procedimientos de incidentes.
Se consultaron fuentes oficiales; esta revisión no agota reformas, jurisprudencia ni obligaciones sectoriales. Responsable PESV y asesoría jurídica deben aprobar aplicabilidad antes de producción.

## Inventario y borrador de aviso de privacidad
Responsable propuesto: Sales Mineralizadas La Especial S.A.S.; confirmar razón social, NIT, domicilio y canal de derechos antes de publicar. Encargado potencial: Supabase y proveedor de hosting, aún no contratados/configurados.
| Datos | Finalidad | Acceso | Conservación |
|---|---|---|---|
| Cuenta, nombre, rol, UUID | Identificar responsable y autorizar | Titular y administración | Vigencia de cuenta + período aprobado |
| Documento/teléfono opcionales | Gestión de conductor, solo si se justifica | Oficina autorizada | Minimizar; aprobar plazo |
| Asignaciones, km, inspecciones, fallas | Operación segura y evidencia PESV | Conductor asignado y oficina | Tabla de retención por aprobar |
| Mantenimiento, costos, taller, factura | Trazabilidad operativa/contable | Oficina y conductor asignado | Coordinar retención contable |
| Fotografías y capacitación | Evidenciar revisión/formación | Roles autorizados | Igual al expediente; evitar terceros |
| Recibos, auditoría, errores técnicos | Integridad, diagnóstico, incidentes | Oficina autorizada | Plazo diferenciado por aprobar |
No reutilizar para monitoreo de productividad, publicidad ni vigilancia. No se recaba GPS. Informar finalidades y política antes de recolectar; conservar prueba de autorización o fundamento aplicable. No hay consentimiento implementado: es bloqueo para datos reales.
Supabase de desarrollo está alojado en São Paulo (Brasil), elegido entre las regiones disponibles; no se midió aún latencia desde los recorridos reales. Solo contiene datos ficticios. Subencargados y flujos internacionales siguen pendientes de revisión: transmisión vs transferencia, contrato de tratamiento, ubicación de respaldos y garantías según [Decreto 1074](https://cancilleria.gov.co/sites/default/files/Normograma/docs/decreto_1074_2015_pr026.htm).

Storage `fleet-evidence` privado: JPEG reducido, objetos inmutables, rutas por actor/tipo/registro/operación, referencias validadas en PostgreSQL. Descarga exige lectura del registro asociado. Cargas fallidas antes del RPC pueden dejar objetos sin referencia, no visibles para clientes; definir limpieza por operador con plazo de seguridad que preserve reintentos pendientes. No otorgar borrado masivo al frontend.

## Derechos, incidentes y respaldo
Designar responsable y canal accesible. Radicar consulta/reclamo, verificar identidad sin pedir información excesiva, localizar registros, evaluar acceso/rectificación/supresión y excepciones de conservación, responder dentro de plazos legales validados, y dejar trazabilidad. No borrar evidencia pendiente de obligación legal automáticamente.
Incidente: contener sesión/cuenta afectada, preservar logs, evaluar datos expuestos, escalar a responsable y asesoría para determinar notificaciones. No registrar contraseñas/tokens en logs.
Backups: definir RPO/RTO, exportación PostgreSQL cifrada y segregada, copia de Storage si se habilita, control de acceso y prueba periódica de restauración en entorno aislado. Restaurar esquema + registros + perfiles vinculados a Auth, verificar recuentos/hashes y RLS con cuentas de prueba antes de reabrir. IndexedDB no sustituye respaldo. Procedimiento aún no ejecutado con Supabase real.

## Preparación Android
El manifest solicita desactivar backup automático y tráfico HTTP claro. Solo se declara INTERNET; no GPS, micrófono ni monitoreo. No se han comprobado las políticas de transferencia del fabricante ni los permisos efectivos en un teléfono físico. La app nativa usa el bundle instalado sin service worker. Los borradores permanecen separados de registros finalizados y no se envían a Supabase.
