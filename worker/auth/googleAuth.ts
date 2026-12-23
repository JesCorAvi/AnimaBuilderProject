/**
 * Autenticación exclusiva con Google OAuth 2.0 (PKCE S256 + state en cookie HttpOnly)
 * y sesiones opacas almacenadas como hash SHA-256 en Cloudflare D1.
 *
 * Seguridad:
 * - Ninguna petición sin cookie de sesión válida y bien formada toca D1.
 * - Soporta lista blanca opcional `ALLOWED_EMAILS` (correos separados por comas).
 */
import type { AuthUser, Env } from '../env.ts';
import {
  buildCookieHeader,
  errorResponse,
  isHttpsRequest,
  jsonResponse,
  parseCookies,
  redirectResponse,
  verifyCsrfOrigin,
} from '../http.ts';
import {
  constantTimeEqual,
  createPkcePair,
  generateUuid,
  randomToken,
  sha256Hex,
} from './crypto.ts';

export const SESSION_COOKIE_NAME = 'anima_session';
export const OAUTH_STATE_COOKIE_NAME = 'anima_oauth_state';
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 días
const OAUTH_STATE_TTL_SECONDS = 10 * 60; // 10 minutos

/**
 * `randomToken(32)` codificado en base64url sin padding produce exactamente 43 caracteres.
 */
export const SESSION_TOKEN_REGEX = /^[A-Za-z0-9_-]{43}$/;

interface UserDbRow {
  id: string;
  google_sub: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
}

interface SessionUserRow {
  user_id: string;
  expires_at: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
}

export function isGoogleAuthConfigured(env: Env): boolean {
  return Boolean(env.GOOGLE_CLIENT_ID?.trim() && env.GOOGLE_CLIENT_SECRET?.trim());
}

export function isValidSessionTokenFormat(token: string | undefined | null): token is string {
  return typeof token === 'string' && SESSION_TOKEN_REGEX.test(token);
}

/**
 * Extrae el token de la cookie de sesión y valida su formato estricto sin tocar D1.
 */
export function extractValidSessionToken(request: Request): string | null {
  const cookies = parseCookies(request);
  const token = cookies[SESSION_COOKIE_NAME];
  return isValidSessionTokenFormat(token) ? token : null;
}

/**
 * Comprueba la lista blanca opcional `ALLOWED_EMAILS` (separada por comas).
 * Si no está definida o está vacía, permite cualquier correo verificado por Google.
 */
export function isEmailAllowed(email: string, allowedEmailsEnv: string | undefined): boolean {
  if (!allowedEmailsEnv || !allowedEmailsEnv.trim()) return true;
  const allowList = allowedEmailsEnv
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (allowList.length === 0) return true;
  return allowList.includes(email.trim().toLowerCase());
}

function sanitizeReturnTo(raw: string | null): string {
  if (!raw) return '/';
  const trimmed = raw.trim();
  // Solo permite rutas internas seguras (raíz, enlace compartido `/?s=<id>` o invitación `/?invite=<code>`)
  if (/^\/\?(s|invite)=[A-Za-z0-9_-]{6,32}$/.test(trimmed)) return trimmed;
  return '/';
}

function getCallbackUrl(request: Request): string {
  const url = new URL(request.url);
  return `${url.origin}/auth/google/callback`;
}

function forbiddenAccessResponse(clearCookie: string, message: string, wantsJson: boolean): Response {
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  headers.append('Set-Cookie', clearCookie);

  if (wantsJson) {
    headers.set('Content-Type', 'application/json; charset=utf-8');
    return new Response(JSON.stringify({ error: message, code: 'EMAIL_NOT_ALLOWED' }), {
      status: 403,
      headers,
    });
  }

  headers.set('Content-Type', 'text/html; charset=utf-8');
  const escaped = message.replace(/[<>&"']/g, (ch) => {
    switch (ch) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '"': return '&quot;';
      default: return '&#39;';
    }
  });
  return new Response(
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Acceso denegado — Anima</title></head><body style="font-family:Georgia,serif;background:#e5d4b7;color:#211b16;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;"><main style="max-width:440px;background:#f4e8d2;border:1px solid #8d7554;padding:24px;border-radius:2px;"><h1 style="margin:0 0 12px;color:#8d2c10;font-size:22px;">Acceso no autorizado</h1><p style="line-height:1.5;font-size:15px;">${escaped}</p><a href="/" style="display:inline-block;margin-top:12px;padding:8px 14px;background:#933214;color:#faf3e3;text-decoration:none;border-radius:2px;font-family:sans-serif;font-size:13px;">Volver al inicio</a></main></body></html>`,
    { status: 403, headers },
  );
}

export async function createSession(
  db: D1Database,
  userId: string,
): Promise<{ token: string; expiresAt: string }> {
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000).toISOString();
  const nowIso = now.toISOString();

  await db.batch([
    db.prepare(`DELETE FROM sessions WHERE expires_at <= ?`).bind(nowIso),
    db
      .prepare(`INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)`)
      .bind(tokenHash, userId, expiresAt, nowIso),
  ]);

  return { token, expiresAt };
}

/**
 * Resuelve la sesión del usuario.
 * Garantiza 0 consultas a D1 si falta la cookie o el token no cumple el formato exacto de 43 chars base64url.
 */
export async function resolveSessionUser(
  request: Request,
  env: Env,
): Promise<{ user: AuthUser; tokenHash: string } | null> {
  const token = extractValidSessionToken(request);
  if (!token) return null;

  const tokenHash = await sha256Hex(token);
  const nowIso = new Date().toISOString();

  const row = await env.DB
    .prepare(
      `SELECT s.user_id, s.expires_at, u.email, u.display_name, u.avatar_url
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`,
    )
    .bind(tokenHash)
    .first<SessionUserRow>();

  if (!row) return null;

  if (row.expires_at <= nowIso) {
    await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?`).bind(tokenHash).run();
    return null;
  }

  return {
    tokenHash,
    user: {
      id: row.user_id,
      email: row.email,
      displayName: row.display_name,
      avatarUrl: row.avatar_url,
    },
  };
}

async function upsertGoogleUser(
  db: D1Database,
  profile: { sub: string; email: string; name: string; picture?: string },
): Promise<AuthUser> {
  const nowIso = new Date().toISOString();
  const avatarUrl =
    profile.picture && profile.picture.startsWith('https://') && profile.picture.length <= 500
      ? profile.picture
      : null;
  const displayName = (profile.name || profile.email.split('@')[0] || 'Usuario').slice(0, 120);

  const existing = await db
    .prepare(`SELECT id FROM users WHERE google_sub = ?`)
    .bind(profile.sub)
    .first<{ id: string }>();

  if (existing) {
    await db
      .prepare(
        `UPDATE users
         SET email = ?, display_name = ?, avatar_url = ?, updated_at = ?
         WHERE id = ?`,
      )
      .bind(profile.email, displayName, avatarUrl, nowIso, existing.id)
      .run();
    return { id: existing.id, email: profile.email, displayName, avatarUrl };
  }

  const newId = `usr_${generateUuid()}`;
  await db
    .prepare(
      `INSERT INTO users (id, google_sub, email, display_name, avatar_url, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(newId, profile.sub, profile.email, displayName, avatarUrl, nowIso, nowIso)
    .run();

  return { id: newId, email: profile.email, displayName, avatarUrl };
}

export async function handleAuthRoutes(request: Request, env: Env, pathname: string): Promise<Response> {
  const method = request.method.toUpperCase();
  const secure = isHttpsRequest(request);

  if (pathname === '/auth/me' && method === 'GET') {
    const baseFlags = {
      googleAuthEnabled: isGoogleAuthConfigured(env),
      devAuthEnabled: env.ENABLE_DEV_AUTH === 'true',
    };
    // Cortocircuito estricto: sin cookie o formato inválido -> 0 consultas a D1
    if (!extractValidSessionToken(request)) {
      return jsonResponse({ authenticated: false, user: null, ...baseFlags });
    }
    const resolved = await resolveSessionUser(request, env);
    return jsonResponse({
      authenticated: Boolean(resolved),
      user: resolved?.user ?? null,
      ...baseFlags,
    });
  }

  if (pathname === '/auth/logout' && method === 'POST') {
    if (!verifyCsrfOrigin(request)) {
      return errorResponse(403, 'Origen de petición no autorizado.', 'CSRF_ORIGIN_MISMATCH');
    }
    const token = extractValidSessionToken(request);
    // Solo toca D1 si la cookie tenía un token válido en formato
    if (token) {
      const tokenHash = await sha256Hex(token);
      await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?`).bind(tokenHash).run();
    }
    const headers = new Headers({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    headers.append(
      'Set-Cookie',
      buildCookieHeader(SESSION_COOKIE_NAME, '', { maxAge: 0, secure }),
    );
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
  }

  if (pathname === '/auth/google' && method === 'GET') {
    if (!isGoogleAuthConfigured(env)) {
      return errorResponse(
        503,
        'El inicio de sesión con Google todavía no está configurado en el servidor.',
        'GOOGLE_AUTH_NOT_CONFIGURED',
      );
    }

    const reqUrl = new URL(request.url);
    const returnTo = sanitizeReturnTo(reqUrl.searchParams.get('returnTo'));
    const state = randomToken(16);
    const { verifier, challenge } = await createPkcePair();
    const stateCookiePayload = JSON.stringify({ state, verifier, returnTo });

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID!.trim());
    authUrl.searchParams.set('redirect_uri', getCallbackUrl(request));
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('code_challenge', challenge);
    authUrl.searchParams.set('code_challenge_method', 'S256');
    authUrl.searchParams.set('prompt', 'select_account');

    return redirectResponse(authUrl.toString(), [
      buildCookieHeader(OAUTH_STATE_COOKIE_NAME, stateCookiePayload, {
        maxAge: OAUTH_STATE_TTL_SECONDS,
        secure,
        path: '/auth/google/callback',
      }),
    ]);
  }

  if (pathname === '/auth/google/callback' && method === 'GET') {
    const clearStateCookie = buildCookieHeader(OAUTH_STATE_COOKIE_NAME, '', {
      maxAge: 0,
      secure,
      path: '/auth/google/callback',
    });

    if (!isGoogleAuthConfigured(env)) {
      return redirectResponse('/?auth_error=not_configured', [clearStateCookie]);
    }

    const reqUrl = new URL(request.url);
    const oauthErr = reqUrl.searchParams.get('error');
    if (oauthErr) {
      return redirectResponse('/?auth_error=cancelled', [clearStateCookie]);
    }

    const code = reqUrl.searchParams.get('code');
    const returnedState = reqUrl.searchParams.get('state');
    const cookies = parseCookies(request);
    const rawStateCookie = cookies[OAUTH_STATE_COOKIE_NAME];

    if (!code || !returnedState || !rawStateCookie) {
      return redirectResponse('/?auth_error=invalid_state', [clearStateCookie]);
    }

    let savedState: { state: string; verifier: string; returnTo?: string };
    try {
      savedState = JSON.parse(rawStateCookie) as { state: string; verifier: string; returnTo?: string };
    } catch {
      return redirectResponse('/?auth_error=invalid_state', [clearStateCookie]);
    }

    if (!savedState.state || !savedState.verifier || !constantTimeEqual(savedState.state, returnedState)) {
      return redirectResponse('/?auth_error=invalid_state', [clearStateCookie]);
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: getCallbackUrl(request),
        grant_type: 'authorization_code',
        code_verifier: savedState.verifier,
      }),
    });

    if (!tokenRes.ok) {
      return redirectResponse('/?auth_error=token_exchange', [clearStateCookie]);
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return redirectResponse('/?auth_error=token_exchange', [clearStateCookie]);
    }

    const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userInfoRes.ok) {
      return redirectResponse('/?auth_error=userinfo_failed', [clearStateCookie]);
    }

    const profile = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };

    if (!profile.sub || !profile.email || profile.email_verified !== true) {
      return redirectResponse('/?auth_error=email_unverified', [clearStateCookie]);
    }

    // Doble capa de seguridad: lista blanca opcional ALLOWED_EMAILS (0 escritura en D1 si no está autorizado)
    if (!isEmailAllowed(profile.email, env.ALLOWED_EMAILS)) {
      const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');
      return forbiddenAccessResponse(
        clearStateCookie,
        'Tu cuenta de Google no está autorizada para acceder a este servidor privado.',
        wantsJson,
      );
    }

    const user = await upsertGoogleUser(env.DB, {
      sub: profile.sub,
      email: profile.email,
      name: profile.name ?? profile.email,
      picture: profile.picture,
    });

    const session = await createSession(env.DB, user.id);
    const destination = sanitizeReturnTo(savedState.returnTo ?? null);

    return redirectResponse(destination, [
      clearStateCookie,
      buildCookieHeader(SESSION_COOKIE_NAME, session.token, {
        maxAge: SESSION_TTL_SECONDS,
        secure,
      }),
    ]);
  }

  // Solo para pruebas automatizadas locales con wrangler dev --local (.dev.vars)
  if (pathname === '/auth/dev-login' && method === 'POST') {
    if (env.ENABLE_DEV_AUTH !== 'true') {
      return errorResponse(404, 'No encontrado.');
    }
    if (!verifyCsrfOrigin(request)) {
      return errorResponse(403, 'Origen de petición no autorizado.', 'CSRF_ORIGIN_MISMATCH');
    }

    let body: { email?: string; displayName?: string } = {};
    try {
      const text = await request.text();
      if (text.trim()) body = JSON.parse(text) as { email?: string; displayName?: string };
    } catch {
      return errorResponse(400, 'JSON inválido.');
    }

    const email = (body.email ?? 'dev-tester@anima.local').trim().toLowerCase();
    if (!isEmailAllowed(email, env.ALLOWED_EMAILS)) {
      return errorResponse(
        403,
        'Tu cuenta no está incluida en ALLOWED_EMAILS.',
        'EMAIL_NOT_ALLOWED',
      );
    }

    const displayName = (body.displayName ?? 'Cronista de Prueba').trim().slice(0, 120);
    const sub = `dev-local:${email}`;
    const nowIso = new Date().toISOString();

    let userRow = await env.DB
      .prepare(`SELECT id, google_sub, email, display_name, avatar_url FROM users WHERE google_sub = ?`)
      .bind(sub)
      .first<UserDbRow>();

    if (!userRow) {
      const newId = `usr_dev_${generateUuid()}`;
      await env.DB
        .prepare(
          `INSERT INTO users (id, google_sub, email, display_name, avatar_url, created_at, updated_at)
           VALUES (?, ?, ?, ?, NULL, ?, ?)`,
        )
        .bind(newId, sub, email, displayName, nowIso, nowIso)
        .run();
      userRow = { id: newId, google_sub: sub, email, display_name: displayName, avatar_url: null };
    }

    const session = await createSession(env.DB, userRow.id);
    const headers = new Headers({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    headers.append(
      'Set-Cookie',
      buildCookieHeader(SESSION_COOKIE_NAME, session.token, {
        maxAge: SESSION_TTL_SECONDS,
        secure,
      }),
    );

    return new Response(
      JSON.stringify({
        authenticated: true,
        user: {
          id: userRow.id,
          email: userRow.email,
          displayName: userRow.display_name,
          avatarUrl: userRow.avatar_url,
        },
      }),
      { status: 200, headers },
    );
  }

  return errorResponse(404, 'Ruta de autenticación no encontrada.');
}
