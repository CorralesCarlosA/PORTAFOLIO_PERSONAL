# Configuración segura del portafolio

## Backend

Configura estas variables en el entorno del servidor (por ejemplo, Render):

- `ENVIRONMENT=production`
- `SECRET_KEY`: secreto aleatorio de al menos 32 bytes. Genéralo con `python -c "import secrets; print(secrets.token_urlsafe(48))"` y guárdalo únicamente en el gestor de secretos del servidor.
- `DATABASE_URL`: URL de conexión de Supabase, normalmente comenzando con `postgresql://` o `postgres://`. El backend convierte automáticamente `postgres://` al formato compatible con SQLAlchemy. No uses SQLite en Render porque el sistema de archivos del servicio es efímero y los proyectos pueden desaparecer después de reinicios o redespliegues.
- `CORS_ORIGINS`: lista separada por comas de los orígenes exactos del frontend, sin rutas. Por ejemplo: `https://corralescarlosa.github.io,https://tu-dominio.com`.
- `ACCESS_TOKEN_EXPIRE_MINUTES=30` (opcional).
- `ADMIN_BOOTSTRAP_KEY`: secreto aleatorio de al menos 32 bytes, temporal y opcional. Se requiere solo para crear el primer usuario desde el portafolio desplegado.

En producción, el backend no inicia si faltan `SECRET_KEY` o `CORS_ORIGINS`, ni acepta `*` como origen. En desarrollo usa los orígenes locales definidos en `.env.example`.

Para Supabase, usa la cadena **Transaction pooler** o **Session pooler** desde la sección **Connect** y conserva el parámetro `sslmode=require` si Supabase lo incluye. No publiques esta URL en Git ni en el frontend.

Los archivos enviados desde el panel (`uploads/`) también requieren almacenamiento persistente. En Render, usa un disco persistente montado en `/opt/render/project/src/backend/uploads` o almacena los archivos en un servicio externo; el sistema de archivos local no conserva las imágenes entre redespliegues.

## Administrador

El acceso está oculto tras el pequeño punto azul al final de la página. El punto no protege por sí mismo el panel: toda modificación sigue requiriendo inicio de sesión.

### Crear el primer usuario en el despliegue

1. Genera un secreto y configúralo en el entorno del backend desplegado, sin guardarlo en Git:

   ```powershell
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```

2. Despliega el backend con `ADMIN_BOOTSTRAP_KEY` configurada. Abre el punto azul, selecciona **Crear primer usuario** e ingresa ese secreto, el nombre de usuario y una contraseña única de al menos 14 caracteres.
3. La clave de configuración queda consumida en la base de datos tras el primer alta. El formulario de configuración se desactiva; elimina también `ADMIN_BOOTSTRAP_KEY` del entorno del backend.

No habilites un registro público sin clave. Los usuarios creados tienen los mismos permisos administrativos para editar el portafolio.

### Crear usuarios adicionales o recuperar acceso

Un administrador autenticado puede abrir la pestaña **Usuarios** del panel y crear otra cuenta. Para alta directa o rotar una contraseña, ejecuta desde `backend/` en el entorno conectado a la base activa:

```powershell
.\env\Scripts\python.exe create_admin.py
```

El script solicita el usuario y la contraseña en la terminal, oculta la contraseña y pide confirmarla. Usa una clave única de al menos 14 caracteres; no se configura una contraseña predeterminada. Opcionalmente, define `ADMIN_USERNAME` para omitir la solicitud del nombre. El alta directa también marca como consumida la configuración inicial.

Al rotar a otro nombre, el script elimina la cuenta heredada `Berbeny`. Ejecuta el script con la misma `DATABASE_URL` y en la misma instancia de base de datos que usa el backend activo; una ruta SQLite distinta modificaría otra base. No guardes credenciales en Git ni en el frontend.

El inicio de sesión limita a cinco intentos fallidos por dirección IP cada 15 minutos. Los tokens administrativos vencen en 30 minutos por defecto.
