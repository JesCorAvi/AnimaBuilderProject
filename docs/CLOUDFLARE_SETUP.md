# Guía de Despliegue en Cloudflare Workers + D1 + Google OAuth

Pasos exactos para **Windows PowerShell 5.1** (sin `&&` ni `||`, encadenando con `;`).

---

## 1. Iniciar sesión en Cloudflare con Wrangler

```powershell
npx wrangler login
```

Comprueba la cuenta activa:

```powershell
npx wrangler whoami
```

---

## 2. Crear la base de datos remota D1

```powershell
npx wrangler d1 create anima-web-db
```

Wrangler imprimirá un bloque parecido a:

```jsonc
{
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "anima-web-db",
      "database_id": "XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"
    }
  ]
}
```

Copia ese `database_id` real y sustituye el placeholder `"00000000-0000-0000-0000-000000000000"` en [wrangler.jsonc](../wrangler.jsonc).

---

## 3. Aplicar la migración inicial en D1 remoto

```powershell
npx wrangler d1 migrations apply DB --remote
```

Para comprobar las tablas creadas:

```powershell
npx wrangler d1 execute DB --remote --command "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
```

---

## 4. Configurar Google OAuth 2.0 (único proveedor)

1. Ve a **Google Cloud Console** → *APIs & Services* → *OAuth consent screen* y configura la pantalla de consentimiento (External, scopes `openid`, `email`, `profile`).
2. Ve a *Credentials* → *Create Credentials* → *OAuth client ID* → **Web application**.
3. En **Authorized redirect URIs**, añade exactamente:
   - Producción: `https://<tu-dominio-o-workers.dev>/auth/google/callback`
   - Desarrollo local (opcional): `http://127.0.0.1:8787/auth/google/callback`
4. Copia el **Client ID** y el **Client Secret**.
5. Cárgales como secretos en Cloudflare (**nunca** los pongas en `wrangler.jsonc` ni en Git):

```powershell
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
```

6. *(Opcional — doble capa de lista blanca)* Para restringir el acceso únicamente a correos concretos, define `ALLOWED_EMAILS` con la lista separada por comas (cualquier otro correo recibirá `403 Forbidden` sin crear usuario ni sesión en D1):

```powershell
npx wrangler secret put ALLOWED_EMAILS
# Ejemplo de valor: tu@gmail.com,amigo@gmail.com
```

> [!IMPORTANT]
> **Bloqueo total de D1 sin sesión:** todas las rutas de `/api/*` (incluido `/api/public/characters/:shareId`) exigen una sesión válida de Google y devuelven `401 Unauthorized` sin ejecutar consultas a D1 cuando falta la cookie o el token no cumple el formato exacto.
> **NO** definas `ENABLE_DEV_AUTH` en producción. El endpoint `/auth/dev-login` solo existe cuando `ENABLE_DEV_AUTH === "true"` en `.dev.vars` local; en producción devuelve `404`.

---

## 5. Compilar y desplegar

```powershell
npm run build; if ($LASTEXITCODE -eq 0) { npx wrangler deploy }
```

Al terminar, Wrangler mostrará la URL pública (`https://anima-beyond-fantasy-web.<tu-subdominio>.workers.dev`).

---

## 6. Desarrollo local con D1 local

1. Copia `.dev.vars.example` a `.dev.vars` (excluido de Git) y rellena tus credenciales de prueba de Google (o pon `ENABLE_DEV_AUTH=true` solo en local).
2. Aplica migraciones a D1 local:

```powershell
npx wrangler d1 migrations apply DB --local
```

3. Compila y levanta el Worker local con assets estáticos:

```powershell
npm run build; npx wrangler dev --local --port 8787
```

---

## 7. Plantilla Excel (`.xlsm`) para exportación

La exportación `.xlsm` sigue siendo 100 % client-side y no sube ninguna plantilla ni archivo a Cloudflare. Cada usuario puede cargar su copia local de `Ficha Anima v8.7.0.xlsm` la primera vez que exporta (se guarda en IndexedDB de su propio navegador).
