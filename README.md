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

## Conexión posterior a Supabase
1. Responsable autorizado crea un proyecto NUEVO, confirma región y condiciones/costos.
2. Aplicar exclusivamente `supabase/migrations/202611030001_fleet.sql`. El SQL de raíz pertenece a V0.5 y no se combina con esta migración.
3. Deshabilitar registro abierto. Crear usuarios de prueba en Auth. El trigger crea perfiles conductor; asignar administración/SST/gerencia mediante SQL del operador, por UUID exacto.
4. Configurar URL del sitio y redirección de recuperación HTTPS, correo, política de contraseña de al menos 12 caracteres y protección de contraseñas filtradas si el plan lo ofrece. Roles de oficina inscriben/verifican TOTP antes de acceder.
5. Copiar `.env.example` a `.env.local`, seleccionar `VITE_APP_MODE=connected` y completar URL y clave **publicable**. Reiniciar Vite. Nunca service_role.
6. Ejecutar pruebas de aislamiento con dos conductores y verificar sincronización/errores/restauración en ese entorno antes de datos reales.

## Offline y dispositivos
Primera descarga/autenticación requiere señal. La sesión offline del conductor se conserva en la pestaña validada hasta 12 horas; cerrar sesión exige volver a autenticarse en línea. El navegador puede expulsar datos: sincronizar y verificar antes de cerrar jornada.
PWA iPhone: publicar por HTTPS y usar Safari → Compartir → Añadir a pantalla de inicio. No se promete sincronización en segundo plano con la app cerrada. En Windows, localhost permite probar service worker.
Capacitor: proyecto `android/` ya generado. `npm run android:prepare` compila y sincroniza los archivos web. `npm run android:doctor` comprueba JDK 21+ y Android SDK 36; `npm run android:debug` genera la APK de prueba cuando el toolchain está disponible. Salida: `android/app/build/outputs/apk/debug/app-debug.apk`. `npm run android:open` abre Android Studio si está instalado. No se generó APK: faltan JDK/SDK. La aceptación de licencias Android debe resolverse antes de instalar el toolchain.

Documentación: `AGENTS.md`, `PROJECT_SPEC.md`, `ARCHITECTURE.md`, `SECURITY_LEGAL.md`, `PROGRESS.md`.

Borradores de inspección y mantenimiento: esperar el indicador «Borrador guardado» antes de recargar. Se recuperan al volver al formulario; no equivalen a registros finalizados ni enviados.
