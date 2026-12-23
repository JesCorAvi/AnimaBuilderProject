export function jsonResponse(
  data: unknown,
  init: ResponseInit = {},
): Response {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json; charset=utf-8');
  }
  headers.set('Cache-Control', headers.get('Cache-Control') ?? 'no-store');
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(JSON.stringify(data), { ...init, headers });
}

export function errorResponse(status: number, message: string, code?: string): Response {
  return jsonResponse({ error: message, ...(code ? { code } : {}) }, { status });
}

export function parseCookies(request: Request): Record<string, string> {
  const header = request.headers.get('Cookie');
  if (!header) return {};
  const cookies: Record<string, string> = {};
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

export function isHttpsRequest(request: Request): boolean {
  const url = new URL(request.url);
  if (url.protocol === 'https:') return true;
  const proto = request.headers.get('X-Forwarded-Proto');
  return proto === 'https';
}

export function buildCookieHeader(
  name: string,
  value: string,
  options: { maxAge: number; secure: boolean; httpOnly?: boolean; sameSite?: 'Lax' | 'Strict'; path?: string },
): string {
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${options.path ?? '/'}`,
    `Max-Age=${options.maxAge}`,
    `SameSite=${options.sameSite ?? 'Lax'}`,
  ];
  if (options.httpOnly !== false) attrs.push('HttpOnly');
  if (options.secure) attrs.push('Secure');
  return attrs.join('; ');
}

/**
 * Protección CSRF en métodos mutadores: cuando la cabecera `Origin` está presente,
 * exige que su host coincida exactamente con el host de la petición.
 */
export function verifyCsrfOrigin(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const reqUrl = new URL(request.url);
    return originUrl.host === reqUrl.host;
  } catch {
    return false;
  }
}

export function redirectResponse(location: string, cookies: string[] = []): Response {
  const headers = new Headers({
    Location: location,
    'Cache-Control': 'no-store',
  });
  for (const c of cookies) {
    headers.append('Set-Cookie', c);
  }
  return new Response(null, { status: 302, headers });
}
