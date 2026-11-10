# SALBOVINA Móvil V0.6
Prototipo incremental React + TypeScript + Vite. Ver `PROGRESS.md` para pruebas y límites actuales.

## Ejecutar
```powershell
npm install
npm run dev -- --host 127.0.0.1
```
En este equipo las dependencias ya están instaladas. Abrir la URL indicada por Vite.
Demo: usuarios `admin`, `conductor`, `sst`, `gerencia`; contraseña ficticia común `123456`. No es autenticación segura. Primero registrar vehículo y conductor desde administración; después iniciar como conductor.

## Pruebas
```powershell
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
npm run test:e2e
```
Playwright usa Microsoft Edge instalado y tamaño móvil emulado; necesita acceso a localhost. PWA offline se comprueba en preview, no en el servidor de desarrollo.

## Supabase de desarrollo conectado
Proyecto `salbovina-movil-dev` (`sfhrxqkgifivuohzlppo`), organización SALBOVINA Desarrollo, región São Paulo. `.env.local` ya configura este equipo en modo conectado, solo con clave publicable. Registro público desactivado; contraseña mínima 12 caracteres; oficina requiere MFA TOTP.

Migraciones versionadas en `supabase/migrations/`; CLI 3 usa `npx supabase db push --remote` para el proyecto vinculado. Revisar siempre el destino. No combinar con SQL legado de raíz.

`npm run test:remote` verifica Auth/RLS/MFA/Storage y módulos con datos ficticios. Requiere los archivos privados `.tools/supabase-keys.json` y `.tools/test-accounts.json` ya preparados en este equipo: nunca publicarlos ni incorporarlos a Git. `npm run test:e2e:remote` prueba la interfaz conectada, guardado offline con foto y reconexión. `npm run test:e2e` compila una demo aislada en `dist-demo`, puerto 4174.

Las cuentas QA no son cuentas de trabajadores. Antes del piloto real, crear cuentas individuales mediante un operador autorizado, configurar entrega de correo/recuperación y aprobar privacidad. La recuperación por correo externo aún no fue probada.

## Offline y dispositivos
Primera descarga/autenticación requiere señal. La sesión offline del conductor se conserva en la pestaña validada hasta 12 horas; cerrar sesión exige volver a autenticarse en línea. El navegador puede expulsar datos: sincronizar y verificar antes de cerrar jornada.
PWA iPhone: publicar por HTTPS y usar Safari → Compartir → Añadir a pantalla de inicio. No se promete sincronización en segundo plano con la app cerrada. En Windows, localhost permite probar service worker.
Capacitor: `npm run android:doctor` comprueba el JDK 21 y SDK 36 instalados en `.tools`. `npm run android:debug` compila y sincroniza la web y genera `android/app/build/outputs/apk/debug/app-debug.apk`. Los scripts detectan las herramientas locales sin cambios globales de Windows. Es una APK de prueba, firmada con clave debug; no es distribución de producción. `npm run android:open` requiere Android Studio, que no fue necesario instalar.

Documentación: `AGENTS.md`, `PROJECT_SPEC.md`, `ARCHITECTURE.md`, `SECURITY_LEGAL.md`, `PROGRESS.md`.

Borradores de inspección y mantenimiento: esperar el indicador «Borrador guardado» antes de recargar. Se recuperan al volver al formulario; no equivalen a registros finalizados ni enviados.

## Prueba HTTPS
https://salbovina-movil-dev.netlify.app — publicada y comprobada el 10/11/2026. En iPhone, abrir en Safari y usar Compartir → Añadir a pantalla de inicio. La instalación física sigue pendiente. Las credenciales QA locales están en .tools/test-accounts.json; no publicarlas ni usarlas como cuentas de trabajadores.
