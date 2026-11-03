> Documento histórico V0.5. Para esta versión seguir README.md y PROGRESS.md.

# SALBOVINA Móvil V0.5 — Instalación guiada

La V0.5 conserva **V0.4** y cambia el login móvil. Ofrece dos modos distintos:

- **Sin configurar Supabase:** demostración local V0.5. Se conserva el almacenamiento local del navegador. No compartir datos personales ni usar como evidencia oficial PESV.
- **Con Supabase:** autenticación por correo y contraseña y datos compartidos en la nube. Requiere configurar la base SQL y dar permisos. El modo nube **no copia automáticamente** los registros locales de demostración (por seguridad). Se empieza con datos nuevos.

## A. Reemplaza el proyecto

1. Guarda una copia de la carpeta que ya tienes en Windows.
2. Descomprime el ZIP de actualización y pega sus **archivos y carpetas interiores** directamente en `D:\\Documents\\SALBOVINA_MOVIL_PROTOTIPO_01\\salbovina-movil-inicio`.
3. En CMD, dentro de la carpeta: `npm install` y después `npm run dev -- --host 0.0.0.0`.
4. Comprueba el inicio de sesión centrado en el iPhone. Sin `\.env.local` la app sigue en modo demo.

## B. Crear una base nueva de pruebas en Supabase

1. Ve a https://supabase.com/dashboard y crea una cuenta o inicia sesión.
2. Crea un proyecto nuevo **solo de pruebas** (elige una región cercana a Colombia, guarda la contraseña de base de datos en un lugar seguro). Espera a que la consola muestre que está listo.
3. En **SQL Editor**, crea una nueva consulta, pega el contenido de `CONFIGURACION_SUPABASE.sql` y ejecútalo **una sola vez**. Debe ser una base nueva, vacía. No vuelvas a ejecutar el script una segunda vez.
4. En **Authentication → Users → Add user**, crea primero una cuenta de prueba para tu administrador. Utiliza un correo que controles y una contraseña fuerte distinta de `123456`. (Si tu consola usa otra etiqueta, busca la opción de agregar usuario manualmente.)
5. En **Table Editor → profiles** comprueba que apareció una fila con ese correo y `role=conductor` (valor por defecto). Desde **SQL Editor**, ejecuta el siguiente comando reemplazando el correo por el que usaste:

   ```sql
   update public.profiles
   set role='administracion', display_name='Administrador SALBOVINA'
   where email='TU_CORREO@EJEMPLO.COM';
   ```

   Este comando se ejecuta solo desde la consola administrativa; nunca dentro de la app. Verifica que actualizó **1 fila**.
6. Agrega otra cuenta con correo distinto para un conductor de prueba. Su rol queda `conductor`. Desactiva el registro público en **Authentication → Providers → Email** si tu equipo solo asignará cuentas manualmente. En esta versión la app no incluye registro público.
7. En la consola de Supabase, abre **Connect** o **Project Settings → API Keys**. Copia **Project URL** y la **publishable key** (`sb_publishable_...`). **Nunca uses la secret key (`sb_secret_...`) ni service_role en la app.**
8. En el proyecto, crea un archivo `.env.local` (en la raíz, junto a `package.json`) con:

   ```env
   VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_TU_CLAVE_PUBLICABLE
   ```

9. Detén Vite (`Ctrl+C`) y ejecuta `npm install` y `npm run dev -- --host 0.0.0.0`.
10. En el computador, inicia sesión con el **correo y contraseña reales de prueba** del administrador. Registra un vehículo y en Conductores registra un conductor; vincula su **cuenta de Supabase** y asígnale el vehículo. Luego inicia sesión con la cuenta del conductor desde el celular y registra una inspección.
11. En el computador, entra como administrador y actualiza la página para ver la inspección del conductor. La V0.5 no implementa actualizaciones instantáneas automáticas; consulta de nuevo tras recargar o volver a entrar.

## Límites y seguridad (leer antes de producción)

- Acceso móvil con `http://IP-LOCAL:5173` sirve para pruebas **solo dentro del mismo Wi-Fi**, con el computador encendido. Si tienes problemas con Supabase Auth en HTTP local, prueba en el computador mediante `http://localhost:5173`; la publicación real debe usar **HTTPS**.
- No utilices datos personales reales hasta verificar el modelo de permisos y la configuración de protección de datos personales con la empresa.
- Las contraseñas se gestionan con Supabase Auth. Los roles **se hacen cumplir en la base de datos con RLS**, no únicamente en la interfaz.
- No guardes `.env.local` en repositorios públicos. Nunca pegues claves secretas o contraseñas en un chat.
- Las inspecciones y mantenimientos en modo nube necesitan conexión. **No hay sincronización offline en la V0.5**. Si falla el envío, verás un error; no debes suponer que la información quedó registrada.
- Fotografías, firmas, exportación de PDF legal y auditoría probatoria robusta son fases posteriores. Las novedades marcadas 'atendidas' no certifican aptitud mecánica.
- Para producción: configurar backups, políticas de protección de datos, cuentas corporativas, pruebas de seguridad y un sitio HTTPS. La prueba local no equivale a cumplimiento PESV oficial.
- Si la red falla durante un guardado, revisa en el panel administrativo si el registro se creó antes de reintentarlo (para evitar duplicados).

## Errores frecuentes

- `Supabase no está configurado`: revisa nombre exacto `.env.local`, contenido y reinicia Vite.
- `permission denied` / `row-level security`: comprueba tu perfil de `administracion` y la asociación de la cuenta con el conductor.
- Usuario inicia sesión pero no ve vehículo: al crear un conductor en administración, vincula la cuenta de Supabase y el vehículo a ese registro.
- Login demo todavía aparece: falta configurar `.env.local` o usaste una clave que no empieza por `sb_publishable_`.
- No copies datos de la versión demo local a cloud automáticamente: sus IDs antiguos y registros de prueba no deben tratarse como datos válidos.
