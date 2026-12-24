import { describe, expect, it } from 'vitest';
import { randomToken } from '../worker/auth/crypto.ts';
import {
  handleAuthRoutes,
  isEmailAllowed,
  isValidSessionTokenFormat,
  resolveSessionUser,
} from '../worker/auth/googleAuth.ts';
import type { Env } from '../worker/env.ts';
import { handleApiRoutes } from '../worker/routes/characters.ts';
import { handleCampaignRoutes } from '../worker/routes/campaigns.ts';
import { handleNotebookRoutes } from '../worker/routes/notebooks.ts';
import { CampaignError, validateHandoutExternalUrl } from '../worker/db/campaignRepository.ts';
import {
  MAX_NOTEBOOK_PAGE_BYTES,
  extractPlainTextPreview,
  parseTiptapContent,
  plainTextToTiptapDoc,
  validateTiptapJsonString,
} from '../src/ui/lib/richText.ts';

function createPoisonEnv(overrides: Partial<Env> = {}): { env: Env; getDbCalls: () => number } {
  let calls = 0;
  const poisonDb = {
    prepare() {
      calls += 1;
      throw new Error('D1 MUST NOT be queried without a valid session token!');
    },
    batch() {
      calls += 1;
      throw new Error('D1 MUST NOT be written without a valid session token!');
    },
  } as unknown as D1Database;

  return {
    env: {
      ASSETS: { fetch: () => Promise.resolve(new Response('ok')) } as unknown as Fetcher,
      DB: poisonDb,
      GOOGLE_CLIENT_ID: 'test-client-id',
      GOOGLE_CLIENT_SECRET: 'test-client-secret',
      ...overrides,
    },
    getDbCalls: () => calls,
  };
}

describe('D1 zero-trust session lock and ALLOWED_EMAILS whitelist', () => {
  it('validates exact 43-char base64url session token format strictly', () => {
    const valid = randomToken(32);
    expect(valid).toHaveLength(43);
    expect(isValidSessionTokenFormat(valid)).toBe(true);
    expect(isValidSessionTokenFormat('')).toBe(false);
    expect(isValidSessionTokenFormat('short')).toBe(false);
    expect(isValidSessionTokenFormat(`${valid}a`)).toBe(false);
    expect(isValidSessionTokenFormat(`${valid.slice(0, -1)}!`)).toBe(false);
    expect(isValidSessionTokenFormat(null)).toBe(false);
  });

  it('never touches env.DB on /auth/me or /auth/logout when cookie is missing or malformed', async () => {
    const { env, getDbCalls } = createPoisonEnv();
    const cases = [
      new Request('https://anima.test/auth/me'),
      new Request('https://anima.test/auth/me', { headers: { Cookie: 'anima_session=invalid_short' } }),
      new Request('https://anima.test/auth/me', { headers: { Cookie: `anima_session=${'a'.repeat(42)}` } }),
      new Request('https://anima.test/auth/me', { headers: { Cookie: `anima_session=${'a'.repeat(44)}` } }),
    ];

    for (const req of cases) {
      expect(await resolveSessionUser(req, env)).toBeNull();
      const res = await handleAuthRoutes(req, env, '/auth/me');
      expect(res.status).toBe(200);
      expect(((await res.json()) as { authenticated: boolean }).authenticated).toBe(false);
    }

    const logoutBad = await handleAuthRoutes(
      new Request('https://anima.test/auth/logout', {
        method: 'POST',
        headers: { Cookie: 'anima_session=bad-token' },
      }),
      env,
      '/auth/logout',
    );
    expect(logoutBad.status).toBe(200);
    expect(getDbCalls()).toBe(0);
  });

  it('returns 401 on EVERY /api/* route including /api/public/characters/:shareId with 0 D1 queries', async () => {
    const { env, getDbCalls } = createPoisonEnv();
    const endpoints: Array<{ method: string; path: string; body?: string }> = [
      { method: 'GET', path: '/api/characters' },
      { method: 'GET', path: '/api/characters?hydrate=1' },
      { method: 'GET', path: '/api/characters/pj_123' },
      { method: 'PUT', path: '/api/characters/pj_123', body: '{}' },
      { method: 'PATCH', path: '/api/characters/pj_123/vitals', body: '{}' },
      { method: 'PATCH', path: '/api/characters/pj_123/share', body: '{"isPublic":true}' },
      { method: 'DELETE', path: '/api/characters/pj_123' },
      { method: 'POST', path: '/api/characters/import-batch', body: '{"characters":[]}' },
      { method: 'GET', path: '/api/public/characters/AbCdEf1234' },
    ];

    for (const ep of endpoints) {
      for (const cookieHeader of ['', 'anima_session=fake-bad-format', `anima_session=${'x'.repeat(20)}`]) {
        const url = `https://anima.test${ep.path}`;
        const req = new Request(url, {
          method: ep.method,
          headers: {
            ...(cookieHeader ? { Cookie: cookieHeader } : {}),
            ...(ep.body ? { 'Content-Type': 'application/json' } : {}),
          },
          body: ep.body,
        });
        const pathname = new URL(url).pathname;
        const res = await handleApiRoutes(req, env, pathname);
        expect(res.status, `${ep.method} ${ep.path} (${cookieHeader || 'anon'})`).toBe(401);
      }
    }

    expect(getDbCalls()).toBe(0);
  });

  it('enforces ALLOWED_EMAILS whitelist strictly without writing to D1', async () => {
    expect(isEmailAllowed('anyone@gmail.com', undefined)).toBe(true);
    expect(isEmailAllowed('anyone@gmail.com', '   ')).toBe(true);
    expect(isEmailAllowed('Player@Gmail.com', 'admin@gmail.com, player@gmail.com ')).toBe(true);
    expect(isEmailAllowed('intruder@gmail.com', 'admin@gmail.com, player@gmail.com')).toBe(false);

    const { env, getDbCalls } = createPoisonEnv({
      ENABLE_DEV_AUTH: 'true',
      ALLOWED_EMAILS: 'allowed@anima.local',
    });

    const denied = await handleAuthRoutes(
      new Request('https://anima.test/auth/dev-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'blocked@anima.local', displayName: 'Intruso' }),
      }),
      env,
      '/auth/dev-login',
    );
    expect(denied.status).toBe(403);
    expect(getDbCalls()).toBe(0);
  });

  it('returns 401 on EVERY /api/campaigns* and handout endpoint with 0 D1 queries without valid session', async () => {
    const { env, getDbCalls } = createPoisonEnv();
    const endpoints: Array<{ method: string; path: string; body?: string }> = [
      { method: 'GET', path: '/api/campaigns' },
      { method: 'POST', path: '/api/campaigns', body: '{"name":"Test"}' },
      { method: 'GET', path: '/api/campaigns/cmp_123' },
      { method: 'PATCH', path: '/api/campaigns/cmp_123', body: '{"name":"Test"}' },
      { method: 'DELETE', path: '/api/campaigns/cmp_123' },
      { method: 'GET', path: '/api/campaigns/invite/AbCdEf123456' },
      { method: 'POST', path: '/api/campaigns/invite/AbCdEf123456/join', body: '{"characterId":"pj_1"}' },
      { method: 'PATCH', path: '/api/campaigns/cmp_123/members/mem_1/visibility', body: '{"isRevealed":false}' },
      { method: 'DELETE', path: '/api/campaigns/cmp_123/members/mem_1' },
      { method: 'GET', path: '/api/campaigns/cmp_123/characters/pj_1' },
      { method: 'POST', path: '/api/campaigns/cmp_123/handouts', body: '{"title":"T","type":"note"}' },
      { method: 'PATCH', path: '/api/campaigns/cmp_123/handouts/hnd_1', body: '{"isRevealed":true}' },
      { method: 'DELETE', path: '/api/campaigns/cmp_123/handouts/hnd_1' },
    ];

    for (const ep of endpoints) {
      for (const cookieHeader of ['', 'anima_session=malformed']) {
        const url = `https://anima.test${ep.path}`;
        const req = new Request(url, {
          method: ep.method,
          headers: {
            ...(cookieHeader ? { Cookie: cookieHeader } : {}),
            ...(ep.body ? { 'Content-Type': 'application/json' } : {}),
          },
          body: ep.body,
        });
        const res = await handleCampaignRoutes(req, env, new URL(url).pathname);
        expect(res.status, `${ep.method} ${ep.path}`).toBe(401);
      }
    }

    expect(getDbCalls()).toBe(0);
  });

  it('validates handout external URLs strictly (https only)', () => {
    expect(validateHandoutExternalUrl('https://cdn.example.com/mapa.webp')).toBe(
      'https://cdn.example.com/mapa.webp',
    );
    expect(validateHandoutExternalUrl('')).toBeNull();
    expect(() => validateHandoutExternalUrl('data:image/png;base64,AAAA')).toThrow(CampaignError);
    expect(() => validateHandoutExternalUrl('blob:https://example.com/123')).toThrow(CampaignError);
    expect(() => validateHandoutExternalUrl('http://example.com/file.pdf')).toThrow(CampaignError);
    expect(() => validateHandoutExternalUrl('javascript:alert(1)')).toThrow(CampaignError);
  });

  it('returns 401 on EVERY notebook endpoint with 0 D1 queries without valid session', async () => {
    const { env, getDbCalls } = createPoisonEnv();
    const endpoints: Array<{ method: string; path: string; body?: string }> = [
      { method: 'GET', path: '/api/characters/pj_1/notebook' },
      { method: 'POST', path: '/api/characters/pj_1/notebook/pages', body: '{"title":"P1"}' },
      { method: 'PATCH', path: '/api/characters/pj_1/notebook/pages/pg_1', body: '{"title":"P1"}' },
      { method: 'DELETE', path: '/api/characters/pj_1/notebook/pages/pg_1' },
      { method: 'POST', path: '/api/characters/pj_1/notebook/reorder', body: '{"pageIds":[]}' },
      { method: 'GET', path: '/api/campaigns/cmp_1/characters/pj_1/notebook' },
      { method: 'GET', path: '/api/campaigns/cmp_1/notebook-share-candidates' },
      { method: 'GET', path: '/api/campaigns/cmp_1/notebooks' },
      { method: 'POST', path: '/api/campaigns/cmp_1/notebooks', body: '{"title":"NB"}' },
      { method: 'GET', path: '/api/campaigns/cmp_1/notebooks/nb_1' },
      { method: 'PATCH', path: '/api/campaigns/cmp_1/notebooks/nb_1', body: '{"title":"NB2"}' },
      { method: 'DELETE', path: '/api/campaigns/cmp_1/notebooks/nb_1' },
      { method: 'POST', path: '/api/campaigns/cmp_1/notebooks/nb_1/pages', body: '{"title":"P1"}' },
      { method: 'GET', path: '/api/campaigns/cmp_1/notebooks/nb_1/pages/pg_1?sinceVersion=1' },
      { method: 'PUT', path: '/api/campaigns/cmp_1/notebooks/nb_1/pages/pg_1', body: '{"expectedVersion":1}' },
      { method: 'DELETE', path: '/api/campaigns/cmp_1/notebooks/nb_1/pages/pg_1' },
      { method: 'POST', path: '/api/campaigns/cmp_1/notebooks/nb_1/pages/pg_1/presence', body: '{"active":true}' },
      { method: 'POST', path: '/api/campaigns/cmp_1/notebooks/nb_1/reorder', body: '{"pageIds":[]}' },
    ];

    for (const ep of endpoints) {
      for (const cookieHeader of ['', 'anima_session=bad-token']) {
        const url = `https://anima.test${ep.path}`;
        const req = new Request(url, {
          method: ep.method,
          headers: {
            ...(cookieHeader ? { Cookie: cookieHeader } : {}),
            ...(ep.body ? { 'Content-Type': 'application/json' } : {}),
          },
          body: ep.body,
        });
        const res = await handleNotebookRoutes(req, env, new URL(url).pathname);
        expect(res.status, `${ep.method} ${ep.path}`).toBe(401);
      }
    }

    expect(getDbCalls()).toBe(0);
  });

  it('validates Tiptap JSON strictly (size cap, no data:image/blob/javascript) and supports legacy plain text', () => {
    const doc = plainTextToTiptapDoc('Primera línea\nSegunda línea');
    expect(doc.type).toBe('doc');
    expect(doc.content).toHaveLength(2);
    expect(validateTiptapJsonString(JSON.stringify(doc)).valid).toBe(true);
    expect(extractPlainTextPreview(JSON.stringify(doc))).toContain('Primera línea');
    expect(parseTiptapContent('Nota antigua plana').content[0].content?.[0].text).toBe('Nota antigua plana');

    expect(validateTiptapJsonString('{"type":"paragraph"}').valid).toBe(false);
    expect(validateTiptapJsonString('no json').valid).toBe(false);
    expect(
      validateTiptapJsonString(JSON.stringify({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'data:image/png;base64,AAA' }] }] })).valid,
    ).toBe(false);
    expect(
      validateTiptapJsonString(JSON.stringify({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'blob:https://evil/123' }] }] })).valid,
    ).toBe(false);

    const huge = JSON.stringify({
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'a'.repeat(MAX_NOTEBOOK_PAGE_BYTES + 100) }] }],
    });
    expect(validateTiptapJsonString(huge).valid).toBe(false);
  });
});
