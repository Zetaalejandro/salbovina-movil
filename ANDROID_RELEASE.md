# Android 0.6.1 — candidata firmada, 17/11/2026

APK: `android/app/build/outputs/apk/release/app-release.apk` (1.519.326 bytes).
Identificador `com.salbovina.movil`, versionCode **9**, versionName **0.6.1**.
Generada el 17/11/2026 a las 11:19:52, America/Bogota.

- SHA-256 APK: `F2B11566F29570DF29B76AA3B54DB5166E9F1D1C1147D6E113ACAC1823DF3F8C`.
- Certificado SHA-256: `9bb05a83e04928a768827aebf5cc74cb3ed978d69890589312f10ef711b6f03d`.
- RSA 4096, alias `salbovina-production`; firma APK v2 comprobada con apksigner.
- Release sin depuración, R8 y reducción de recursos activos. Permiso INTERNET; sin ubicación. Tráfico HTTP y backup Android deshabilitados.
- Bundle inspeccionado dentro de la APK: proyecto Supabase existente, clave publicable y acceso `phone-password-login`. Modo connected, sin credenciales privadas.
- Incluye PR #1 (`10e16f0`) y correcciones offline de develop; no cambia IndexedDB, usuarios ni datos remotos.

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

Con las dos cuentas reales, sin compartir contraseñas: entrar por correo y por celular con la misma contraseña; registrar TOTP administrativo (consulta remota del 17/11: todavía 0 factores verificados) y comprobar recuperación por correo. En Android: descargar, activar modo avión, guardar inspección/novedad/mantenimiento con foto, cerrar/reabrir dentro de 12 h, reconectar y confirmar en administración registros y evidencias sin duplicados. Probar revocación y actualización compatible en dispositivos. Las pruebas locales automatizadas y de compilación no sustituyen esta validación. No se ha instalado esta Release en un teléfono ni certificado su uso empresarial.
