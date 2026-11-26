# Android vigente: 0.6.4 — código 12, 26/11/2026

Alias de usuario y excepción MFA individual; alcance en AUTH_ACCESS.md. APK: `.tools/releases/0.6.4-code12/SALBOVINA-Movil-0.6.4-release.apk` (también `android/app/build/outputs/apk/release/app-release.apk`). 1.554.450 bytes; 09:15:20 Bogotá. SHA-256: `0D2670412FAA97D61051C561E576C0DA97300D23DE4A6277E91E193789267D74`.

Identificador com.salbovina.movil y certificado de producción anterior conservados, verificados con aapt/apksigner. Actualización compatible desde Release código9/10/11; prueba física pendiente. Los 18 archivos web coinciden con el despliegue Netlify. No desinstalar ni borrar datos. Código11 archivado en .tools/releases/0.6.3-code11.

## Historial

# Android vigente: 0.6.3 — código 11

Corrección visual del Estado de implementación; mismas funcionalidades conectadas. APK: `.tools/releases/0.6.3-code11/SALBOVINA-Movil-0.6.3-release.apk` (también en `android/app/build/outputs/apk/release/app-release.apk`). Generada 18/11/2026 09:26:23 Bogotá, 1.554.414 bytes.

SHA-256: `D7FDB137A54F5E5D7439A9F61F20B2136CB910A50BCA9359625DCCCB2EBAE5C5`. Identificador com.salbovina.movil y certificado de producción sin cambios (ver abajo); apksigner aprobado. Los 18 archivos web coinciden con Netlify. Permite actualización compatible desde Release código9/10; instalación física pendiente. Versión anterior preservada en .tools/releases/0.6.2-code10; no desinstalar ni borrar datos para actualizar.

## Evidencia anterior y procedimiento de instalación

# Android 0.6.2 — Release firmada, 18/11/2026

APK identificada: `.tools/releases/0.6.2-code10/SALBOVINA-Movil-0.6.2-release.apk`; mismo archivo en `android/app/build/outputs/apk/release/app-release.apk` (1.554.290 bytes).
Identificador `com.salbovina.movil`, versionCode **10**, versionName **0.6.2**.
Generada el 18/11/2026 a las 08:57:52, America/Bogota. Fuente de aplicación: 06fb156, develop.

- SHA-256 APK: `1D0E0DBE242084A6D07250B6EB2A0E2ED1D79220A4EE275E669FAE7756FE06AC`.
- Certificado SHA-256: `9bb05a83e04928a768827aebf5cc74cb3ed978d69890589312f10ef711b6f03d`.
- RSA 4096, alias `salbovina-production`; firma APK v2 comprobada con apksigner.
- Release sin depuración, R8 y reducción de recursos activos. Permiso INTERNET; sin ubicación. Tráfico HTTP y backup Android deshabilitados.
- Bundle inspeccionado dentro de la APK: proyecto Supabase existente, clave publicable y acceso `phone-password-login`. Modo connected, sin credenciales privadas.
- Incluye PR #1 (`10e16f0`), PR #2 (`702ee4b`), formato Excel empresarial corregido y correcciones offline; no cambia IndexedDB, usuarios ni datos remotos.
- Los 18 archivos web del APK coinciden byte a byte con dist; los recursos publicados en Netlify coinciden con ese mismo build. Ver WEB_RELEASE.md.
- Firma idéntica a Release 0.6.1/código 9: permite actualización compatible sin desinstalar. Instalación física del código 10 y conservación de datos en el teléfono aún pendientes. APK anterior respaldada en `.tools/releases/0.6.1-code9/app-release.apk`; no intentar instalar una versión con código inferior como rollback sobre datos actuales.

## Instalación y transición desde debug

En un teléfono sin SALBOVINA instalada, copiar esta APK desde un canal privado, comprobar el hash y abrirla. Permitir temporalmente instalar desde esa aplicación de archivos y retirar el permiso después. Android mínimo: 7.0 (API 24), según `android/variables.gradle`. Primera autenticación/descarga requiere internet; administración requiere TOTP.

**Esta Release NO actualiza directamente la debug anterior.** Aunque conserva el identificador, el certificado debug es `976924772ed79f3f0b08a4723e2de0d7f95b4a01f770ccd8241045ed6d5bcea9`, diferente del de producción. Android rechaza instalarla encima. No desinstalar, borrar almacenamiento ni forzar la instalación.

Antes de migrar cada teléfono debug: revisar con su usuario las operaciones pendientes, conflictos, borradores y fotografías; sincronizar y comprobar desde administración que cada registro/evidencia existe. Conservar lo no sincronizable en un respaldo recuperable y revisar el caso antes de cambiar instalación. **Una cola vacía por sí sola no prueba que se hayan conservado borradores o archivos.** Si el usuario antiguo fue eliminado, conservar el teléfono y resolver/exportar sus datos; no reasignarlos automáticamente a otra cuenta. Solo después de comprobar todo y obtener aprobación individual puede planearse el reemplazo. La candidata puede validarse primero en otro teléfono sin instalación anterior.

Las futuras versiones Release deben mantener identificador, certificado y versionCode creciente; se instalan encima, sin borrar el almacenamiento. Verificar físicamente la cola antes/después. Esta compatibilidad de actualización NO se ha probado en un teléfono.

Referencia: [firma y custodia de claves Android](https://developer.android.com/studio/publish/app-signing).

## Firma y respaldo

Se reutilizó la clave autorizada existente; no se generó otra. Custodia local con ACL del usuario en `.tools/signing/salbovina-production.p12`; contraseña aleatoria protegida por Windows DPAPI en `.tools/signing/password.dpapi`. Ambos excluidos de Git. Nunca enviarlos por chat ni incluirlos en APK, logs o repositorio.

Copia cifrada comprobada: `backups/signing-2026-11-17/salbovina-backup.dpapi`. SHA-256 `D17F00B8B0BEC744D518B9AA5710BF5C75B8BF470ED21D2261625A0E7AB931E6`; descifrado de prueba y hashes de los dos archivos coincidentes. Custodia y APK no se suben a GitHub.

**Límite:** DPAPI depende del mismo perfil Windows; esta copia local no es independiente ni permite recuperar la firma en otro equipo por sí sola. Antes de distribución general, guardar el keystore y su contraseña en un gestor/soporte cifrado independiente autorizado y ensayar recuperación. No borrar el perfil Windows ni la copia original. Perder la clave/contraseña impide firmar actualizaciones compatibles. No se ha autorizado un destino externo.

Para repetir el respaldo local (mismo usuario Windows), elegir un destino nuevo y ejecutar:
`powershell -NoProfile -File scripts/protect-backup.ps1 -Source .tools/signing -Destination backups/signing-FECHA`
El script descifra en memoria y compara el manifiesto; conservar su comprobante.

## Compilaciones posteriores

Desde la raíz, con dependencias instaladas y `.env.local` conectado al proyecto existente (solo URL/clave publicable):
`powershell -NoProfile -File scripts/build-release.ps1`

Utiliza JDK/SDK locales, fuerza modo connected, sincroniza Capacitor y compila assembleRelease. Lee la contraseña DPAPI solo en memoria, la pasa al proceso Gradle y la elimina al terminar; no habilitar trazas de procesos/entorno. Aumentar versionCode antes de una actualización y comprobar siempre firma y SHA-256. Conservar fuera de Git el APK y `android/app/build/outputs/mapping/release/mapping.txt` para diagnosticar esa versión.

## Validación humana pendiente

El titular ya confirmó acceso administrativo por correo y celular con TOTP; consulta del 17/11 confirmó el factor verificado. No se repiten ni solicitan contraseñas. En la nueva versión, verificar físicamente actualización sobre Release 0.6.1, reapertura y cola preservada; descargar datos autorizados, activar modo avión, guardar una inspección/novedad/mantenimiento legítimos con foto, cerrar/reabrir dentro de 12 h, reconectar y confirmar en administración registros y evidencias sin duplicados. Requiere vehículo y ficha de conductor reales correctamente asignados. Probar recuperación por correo y revocación entre dispositivos. No se ha instalado código 10 en un teléfono ni certificado el uso empresarial.
