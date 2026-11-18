# Validación de versiones Release

Actualización 18/11/2026: 0.6.2/código 10 publicada y empaquetada desde el mismo build conectado. El Excel corporativo se verificó con descarga online/offline, apertura nativa Excel y PDF. Conserva identificador, firma y almacenamiento de 0.6.1; debe ensayarse la actualización física sin desinstalar. Ver ANDROID_RELEASE.md y WEB_RELEASE.md. La evidencia siguiente de cuentas/dispositivo corresponde a 0.6.1 y no se presenta como prueba física del nuevo binario.

## Evidencia de 0.6.1 (código 9)

Estado al 17/11/2026: candidata conservada, sin recompilar. APK, firma y transición desde debug en [ANDROID_RELEASE.md](ANDROID_RELEASE.md). No instalar sobre debug ni desinstalarla. Usar otro Android 7.0 o superior sin instalación previa mientras no se resuelva la migración de datos.

## Evidencia disponible

| Comprobación | Resultado |
| --- | --- |
| SHA-256 APK | Coincide con F2B11566F29570DF29B76AA3B54DB5166E9F1D1C1147D6E113ACAC1823DF3F8C |
| Candidata local frente a APK | Los 7 archivos JS/CSS coinciden byte a byte; preview HTTP 200 |
| Configuración remota, solo lectura | 1 administración y 1 conductor; ambos con alias celular |
| TOTP administrativo | 1 factor verificado confirmado por Supabase tras intervención del titular |
| Acceso real admin por correo | Titular confirma panel administrativo; servidor confirma acceso reciente y TOTP verificado |
| Acceso real admin por celular | Titular confirma ingreso con celular, misma contraseña y TOTP (versión 0.6.1) |
| Acceso real conductor por correo / celular | Ambos pendientes de intervención del titular |
| Pruebas automatizadas anteriores | 25 Vitest + 4 recorridos funcionales + 12 sesiones aprobados; no repetidos; Auth simulado en sesiones |
| Persistencia y sincronización en Android físico | Pendientes; titular dispone de otro Android sin la instalación debug |
| Respaldo LOCAL de firma | Descifrado en memoria, 2 hashes correctos, PFX abierto y firma/verificación RSA correctas con certificado esperado |
| Respaldo INDEPENDIENTE recuperable | No comprobado: falta destino autorizado y custodia portable de contraseña; DPAPI requiere este perfil Windows |

No se registran en Git nombres, teléfonos, correos reales, QR, códigos TOTP, contraseñas, tokens, evidencias de empleados ni capturas de pantallas sensibles.

## Acceso real y TOTP (titular presente)

1. En este PC, abrir `http://127.0.0.1:4190/` mientras esté activo el preview. Para reabrirlo: `npm run preview -- --host 127.0.0.1 --port 4190 --strictPort`. No usar la URL de staging. El preview valida el código web empaquetado; no equivale a Android.
2. Introducir correo/contraseña de administración exclusivamente en el formulario. En «Verificación en dos pasos», añadir una cuenta en el autenticador del titular y escanear el QR mostrado en el PC. No enviar QR, secreto ni códigos a Codex. Escribir el código de seis dígitos en «Código MFA» y pulsar «Verificar». Mantener fecha/hora automática en el teléfono. Conservar el autenticador y su mecanismo privado de recuperación.
3. Confirmar acceso al panel administrativo. Cerrar/reabrir el navegador sin pulsar cerrar sesión: una sesión válida debe restaurarse, conservando AAL2. Registrar únicamente resultado y hora. Si falla, comunicar el mensaje sin secretos; no reintentar masivamente.
4. Para probar el otro método, cerrar sesión mediante la app, volver a cargar la página y entrar con el celular vinculado (10 dígitos) y la MISMA contraseña. Completar TOTP cuando lo solicite. Debe llegar a la misma cuenta/rol; el celular no envía SMS ni reemplaza MFA.
5. Repetir correo y celular con el titular de la cuenta conductor, comprobando su panel y asignación. No compartir credenciales entre personas. No crear cuentas para la prueba.

Referencia oficial del enrolamiento: [Supabase TOTP](https://supabase.com/docs/guides/auth/auth-mfa/totp). Registrar el factor cambia únicamente la seguridad de la cuenta autorizada; no se alteran RLS ni roles.

## Recorrido Android sin pérdida de datos

1. Antes de comenzar: verificar versión 0.6.1/código 9, cuenta conductor, vehículo asignado y descarga online. Registrar privadamente conteo inicial de pendientes, registros y evidencias. Si falta asignación, detener el recorrido de escritura y resolverla con administración; no inventar un vehículo o una operación.
2. Cerrar/reabrir la app con conexión, sin cerrar sesión: debe conservar acceso. Activar modo avión y desactivar también Wi-Fi; comprobar indicador sin conexión.
3. Realizar una inspección legítima con datos veraces. Para mantenimiento, novedad y fotografía, usar una actividad real autorizada; no fabricar incidentes ni facturas en producción. Anotar privadamente identificadores, contenido y número de operaciones pendientes. El mensaje debe indicar guardado local, sin afirmar envío.
4. Cerrar la app desde recientes y abrirla sin internet, dentro de la autorización offline de 12 horas del conductor. Deben mantenerse panel, registros, fotos y pendientes. No pulsar «Cerrar sesión», no borrar caché/almacenamiento, no reinstalar. Fuera de 12 horas, el bloqueo hasta revalidación online es esperado; administración no dispone de esta autorización offline de conductor.
5. Recuperar internet; esperar confirmación del servidor. Desde administración en OTRO dispositivo, comprobar los mismos identificadores, contenido y fotos. No basta con ver cero pendientes. Registrar errores/conflictos y conservar ambas versiones; no forzar resoluciones para marcar la prueba como aprobada.
6. Cerrar/reabrir y reconectar de nuevo: no deben aparecer duplicados. Conservar evidencia privada de los resultados. Una actualización Release futura requiere misma firma y código mayor; esa prueba no se marca aprobada con esta única versión ni se genera otra APK solo para ensayarla.

## Firma y preparación Git

El respaldo comprobado se encuentra en `backups/signing-2026-11-17/salbovina-backup.dpapi`. Solo se ha ensayado recuperación en este perfil Windows. Una copia del archivo a otro disco sin custodia portable de la contraseña NO cierra la recuperación ante pérdida del perfil. Requiere destino externo autorizado y ensayo sin depender de DPAPI del equipo original.

El commit de aplicación 345304b ya existe en develop. La preparación adicional contiene únicamente esta guía y progreso; no requiere APK nueva. No hacer push ni despliegue automático durante esta validación. Antes de subir, revisar el diff respecto a origin/develop y mantener excluidos `.tools`, `backups`, `.env`, APK y keystores.
