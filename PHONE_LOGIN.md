# Acceso con correo o celular (sin SMS)

Estado: implementación preparada; **no publicar hasta validación de integración y dispositivo**.

- Todos los roles (conductor, administracion, sst, gerencia) pueden ingresar con correo y contraseña o con un teléfono colombiano y la misma contraseña.
- El teléfono es un alias privado del **mismo** usuario de Supabase Auth con correo. **No** se habilita Phone Provider ni se envían SMS/WhatsApp.
- La función Edge `phone-password-login` valida contraseña mediante Supabase Auth y devuelve tokens de sesión solo después de una autenticación correcta.
- MFA TOTP de administración/SST/gerencia permanece obligatorio según CloudGate. El inicio de sesión offline continúa independiente.
- No existe recuperación mediante teléfono: se usa el correo vinculado, con el proceso normal de recuperación.
- Para dar de alta un teléfono debe existir primero el usuario Auth con correo, contraseña y su fila de `public.profiles`; un administrador autorizado verifica presencialmente el teléfono del empleado antes de vincularlo.
- **Nunca permitir que un usuario público cree o edite alias ajenos.** Las tablas `public.phone_login_aliases` y `public.phone_login_attempts` tienen RLS y privilegios solo de service_role. La cuenta con acceso administrativo seguro puede vincular el alias usando una operación SQL privada y auditada; nunca una clave `service_role` en el frontend.

Ejemplo de asociación **únicamente para operador autorizado en SQL Editor**, después de comprobar UUID y titularidad:

```sql
insert into public.phone_login_aliases(user_id, phone_e164)
values ('UUID-REAL-AUTH-USER', '+573001234567')
on conflict (user_id) do update set phone_e164=excluded.phone_e164;
```

No reutilizar números sin comprobar que han cambiado de titular; los operadores pueden gestionar baja y reasignación mediante SQL privado verificado. Los números reciclados con contraseña comprometida tienen riesgo: para todos los roles proteger contraseña y, si se requiere, MFA.

Pruebas obligatorias antes de merge: crear una cuenta temporal autorizada, registrar alias, iniciar sesión con correo y teléfono, confirmar que ambos corresponden al mismo UUID, verificar MFA por rol, rechazo de contraseña incorrecta, rate limit, recuperación por correo, iOS PWA, Android, offline sin borrar operaciones y volver a limpiar QA. Confirmar que `npm run build` y `npm test` pasan.

Supabase project: `sfhrxqkgifivuohzlppo`; Edge function: `phone-password-login`; `verify_jwt=false` solo porque el login inicia sin sesión, con autenticación y throttling dentro de la función. Cualquier modificación de esa función exige revisión de seguridad.
