/**
 * Cliente HTTP ligero para la API del Worker de Cloudflare (`/auth/*` y `/api/*`).
 * Degrada limpiamente a `null` / modo invitado local cuando la app corre bajo
 * `vite preview`, desarrollo offline o sin Worker detrás.
 */
import type { CharacterSheet } from '@/engine';

export interface CloudUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface AuthMeResponse {
  authenticated: boolean;
  user: CloudUser | null;
  googleAuthEnabled: boolean;
  devAuthEnabled?: boolean;
}

export interface CloudCharacterMeta {
  id: string;
  name: string;
  race: string;
  category: string;
  level: number;
  gnosis: number;
  portraitUrl: string;
  currentHp: number | null;
  currentFatigue: number | null;
  currentKi: number | null;
  currentZeon: number | null;
  currentCv: number | null;
  isPublic: boolean;
  shareId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CloudVitalsPatch {
  currentHp?: number | null;
  currentFatigue?: number | null;
  currentKi?: number | null;
  currentZeon?: number | null;
  currentCv?: number | null;
  kiPorStatActual?: Record<string, number>;
  modTemporalATA?: number;
  modTemporalFisico?: number;
  notasSesion?: string;
}

export interface PublicSharedCharacter {
  sheet: CharacterSheet;
  shareId: string;
  updatedAt: string;
}

async function readJsonIfPresent<T>(res: Response): Promise<T | null> {
  const ct = res.headers.get('content-type') ?? '';
  if (!ct.toLowerCase().includes('application/json')) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchAuthMe(): Promise<AuthMeResponse | null> {
  try {
    const res = await fetch('/auth/me', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return await readJsonIfPresent<AuthMeResponse>(res);
  } catch {
    return null;
  }
}

export async function logoutCloud(): Promise<void> {
  await fetch('/auth/logout', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });
}

export async function listCloudCharacters(options?: {
  hydrate?: boolean;
}): Promise<{ characters: CloudCharacterMeta[]; sheets?: CharacterSheet[] }> {
  const qs = options?.hydrate ? '?hydrate=1' : '';
  const res = await fetch(`/api/characters${qs}`, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });
  const data = await readJsonIfPresent<{
    characters?: CloudCharacterMeta[];
    sheets?: CharacterSheet[];
    error?: string;
  }>(res);
  if (!res.ok || !data) {
    throw new Error(data?.error ?? 'No se pudo cargar tu biblioteca en la nube.');
  }
  return {
    characters: data.characters ?? [],
    ...(Array.isArray(data.sheets) ? { sheets: data.sheets } : {}),
  };
}

export async function getCloudCharacter(
  id: string,
): Promise<{ character: CharacterSheet; meta: CloudCharacterMeta }> {
  const res = await fetch(`/api/characters/${encodeURIComponent(id)}`, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });
  const data = await readJsonIfPresent<{
    character?: CharacterSheet;
    meta?: CloudCharacterMeta;
    error?: string;
  }>(res);
  if (!res.ok || !data?.character || !data.meta) {
    throw new Error(data?.error ?? 'No se pudo cargar el personaje de la nube.');
  }
  return { character: data.character, meta: data.meta };
}

export async function saveCloudCharacter(sheet: CharacterSheet): Promise<CloudCharacterMeta> {
  const res = await fetch(`/api/characters/${encodeURIComponent(sheet.id)}`, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(sheet),
  });
  const data = await readJsonIfPresent<{ ok?: boolean; meta?: CloudCharacterMeta; error?: string }>(res);
  if (!res.ok || !data?.meta) {
    throw new Error(data?.error ?? 'No se pudo guardar la ficha en la nube.');
  }
  return data.meta;
}

export async function patchCloudVitals(
  id: string,
  vitals: CloudVitalsPatch,
): Promise<{ updatedAt: string }> {
  const res = await fetch(`/api/characters/${encodeURIComponent(id)}/vitals`, {
    method: 'PATCH',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(vitals),
  });
  const data = await readJsonIfPresent<{ ok?: boolean; updatedAt?: string; error?: string }>(res);
  if (!res.ok || !data?.updatedAt) {
    throw new Error(data?.error ?? 'No se pudo sincronizar el estado de partida.');
  }
  return { updatedAt: data.updatedAt };
}

export async function setCloudCharacterSharing(
  id: string,
  isPublic: boolean,
): Promise<{ isPublic: boolean; shareId: string | null }> {
  const res = await fetch(`/api/characters/${encodeURIComponent(id)}/share`, {
    method: 'PATCH',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ isPublic }),
  });
  const data = await readJsonIfPresent<{ isPublic?: boolean; shareId?: string | null; error?: string }>(res);
  if (!res.ok || typeof data?.isPublic !== 'boolean') {
    throw new Error(data?.error ?? 'No se pudo actualizar el estado del enlace compartido.');
  }
  return { isPublic: data.isPublic, shareId: data.shareId ?? null };
}

export async function deleteCloudCharacter(id: string): Promise<void> {
  const res = await fetch(`/api/characters/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });
  const data = await readJsonIfPresent<{ ok?: boolean; error?: string }>(res);
  if (!res.ok) {
    throw new Error(data?.error ?? 'No se pudo eliminar el personaje de la nube.');
  }
}

export async function importBatchCloudCharacters(
  characters: CharacterSheet[],
): Promise<Array<{ id: string; name: string; status: 'ok' | 'error'; error?: string }>> {
  const res = await fetch('/api/characters/import-batch', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ characters }),
  });
  const data = await readJsonIfPresent<{
    results?: Array<{ id: string; name: string; status: 'ok' | 'error'; error?: string }>;
    error?: string;
  }>(res);
  if (!res.ok || !data?.results) {
    throw new Error(data?.error ?? 'No se pudieron importar las fichas locales a la nube.');
  }
  return data.results;
}

export async function getPublicSharedCharacter(
  shareId: string,
): Promise<PublicSharedCharacter | { notFound: true } | { unauthorized: true }> {
  const res = await fetch(`/api/public/characters/${encodeURIComponent(shareId)}`, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });
  if (res.status === 401) {
    return { unauthorized: true };
  }
  if (res.status === 404) {
    return { notFound: true };
  }
  const data = await readJsonIfPresent<PublicSharedCharacter & { error?: string }>(res);
  if (!res.ok || !data?.sheet) {
    throw new Error(data?.error ?? 'No se pudo cargar la ficha compartida.');
  }
  return { sheet: data.sheet, shareId: data.shareId, updatedAt: data.updatedAt };
}
