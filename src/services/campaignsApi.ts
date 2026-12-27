/**
 * Cliente HTTP tipado para el sistema de Campañas y Recursos/Handouts revelables.
 * Todas las rutas exigen sesión Google válida (`credentials: 'same-origin'`).
 */
import type { CharacterSheet } from '@/engine';

export type HandoutType = 'note' | 'image' | 'file';

export interface CampaignSummary {
  id: string;
  name: string;
  description: string;
  role: 'master' | 'player';
  masterName?: string;
  memberCount: number;
  handoutCount?: number;
  revealedHandoutCount?: number;
  inviteCode?: string;
  myCharacterName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignHandout {
  id: string;
  campaignId: string;
  title: string;
  type: HandoutType;
  content: string;
  url: string | null;
  isRevealed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignMemberMaster {
  id: string;
  userId: string;
  playerName: string;
  playerEmail: string;
  characterId: string;
  name: string;
  portraitUrl: string;
  race: string;
  category: string;
  level: number;
  isRevealed: boolean;
  joinedAt: string;
}

export type CampaignMemberPlayer =
  | {
      id: string;
      isOwn: true;
      hidden: false;
      characterId: string;
      name: string;
      portraitUrl: string;
      isRevealed: boolean;
      joinedAt: string;
    }
  | {
      id: string;
      isOwn: false;
      hidden: false;
      name: string;
      portraitUrl: string;
      isRevealed: true;
    }
  | {
      id: string;
      isOwn: false;
      hidden: true;
      isRevealed: false;
    };

export interface CampaignDetailMaster {
  role: 'master';
  campaign: {
    id: string;
    name: string;
    description: string;
    inviteCode: string;
    createdAt: string;
    updatedAt: string;
  };
  members: CampaignMemberMaster[];
  handouts: CampaignHandout[];
}

export interface CampaignDetailPlayer {
  role: 'player';
  campaign: {
    id: string;
    name: string;
    description: string;
    masterName: string;
    createdAt: string;
    updatedAt: string;
  };
  members: CampaignMemberPlayer[];
  handouts: CampaignHandout[];
}

export type CampaignDetail = CampaignDetailMaster | CampaignDetailPlayer;

export interface CampaignInviteInfo {
  id: string;
  name: string;
  description: string;
  masterName: string;
}

export function validateHandoutUrlClient(
  raw: string,
): { valid: true; url: string } | { valid: false; reason: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, url: '' };
  if (trimmed.length > 1000) {
    return { valid: false, reason: 'La URL supera el máximo de 1000 caracteres.' };
  }
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('data:') || lower.startsWith('blob:') || lower.startsWith('javascript:')) {
    return { valid: false, reason: 'No se permiten enlaces data:, blob: ni javascript:.' };
  }
  if (lower.startsWith('http:')) {
    return { valid: false, reason: 'Solo se admiten enlaces seguros https:// (no http://).' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || !parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, reason: 'Introduce una URL externa válida que empiece por https://.' };
    }
    return { valid: true, url: parsed.toString() };
  } catch {
    return { valid: false, reason: 'Introduce una URL externa válida que empiece por https://.' };
  }
}

async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(url, {
    ...init,
    credentials: 'same-origin',
    headers,
  });
  const ct = res.headers.get('content-type') ?? '';
  const data = ct.includes('application/json') ? ((await res.json()) as Record<string, unknown>) : null;
  if (!res.ok) {
    throw new Error(
      typeof data?.error === 'string' ? data.error : `Error de servidor (${res.status}).`,
    );
  }
  return data as T;
}

export async function listCampaigns(): Promise<{
  asMaster: CampaignSummary[];
  asPlayer: CampaignSummary[];
}> {
  return requestJson('/api/campaigns', { method: 'GET' });
}

export async function createCampaignApi(input: {
  name: string;
  description: string;
}): Promise<{ id: string; name: string; description: string; inviteCode: string }> {
  const res = await requestJson<{
    campaign: { id: string; name: string; description: string; inviteCode: string };
  }>('/api/campaigns', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.campaign;
}

export async function updateCampaignApi(
  campaignId: string,
  patch: { name?: string; description?: string; regenerateInviteCode?: boolean },
): Promise<{ id: string; name: string; description: string; inviteCode: string; updatedAt: string }> {
  const res = await requestJson<{
    campaign: { id: string; name: string; description: string; inviteCode: string; updatedAt: string };
  }>(`/api/campaigns/${encodeURIComponent(campaignId)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  return res.campaign;
}

export async function deleteCampaignApi(campaignId: string): Promise<void> {
  await requestJson(`/api/campaigns/${encodeURIComponent(campaignId)}`, { method: 'DELETE' });
}

export async function getCampaignDetailApi(campaignId: string): Promise<CampaignDetail> {
  return requestJson(`/api/campaigns/${encodeURIComponent(campaignId)}`, { method: 'GET' });
}

export async function getCampaignInviteInfoApi(inviteCode: string): Promise<CampaignInviteInfo> {
  const res = await requestJson<{ invite: CampaignInviteInfo }>(
    `/api/campaigns/invite/${encodeURIComponent(inviteCode)}`,
    { method: 'GET' },
  );
  return res.invite;
}

export async function joinCampaignByInviteApi(
  inviteCode: string,
  characterId: string,
): Promise<{ campaignId: string; memberId: string; alreadyJoined: boolean }> {
  return requestJson(`/api/campaigns/invite/${encodeURIComponent(inviteCode)}/join`, {
    method: 'POST',
    body: JSON.stringify({ characterId }),
  });
}

export async function setMemberVisibilityApi(
  campaignId: string,
  memberId: string,
  isRevealed: boolean,
): Promise<{ memberId: string; isRevealed: boolean }> {
  return requestJson(
    `/api/campaigns/${encodeURIComponent(campaignId)}/members/${encodeURIComponent(memberId)}/visibility`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isRevealed }),
    },
  );
}

export async function removeCampaignMemberApi(
  campaignId: string,
  memberId: string,
): Promise<void> {
  await requestJson(
    `/api/campaigns/${encodeURIComponent(campaignId)}/members/${encodeURIComponent(memberId)}`,
    { method: 'DELETE' },
  );
}

export async function getCampaignCharacterSheetApi(
  campaignId: string,
  characterId: string,
): Promise<{ sheet: CharacterSheet; campaignName: string; ownerName: string }> {
  return requestJson(
    `/api/campaigns/${encodeURIComponent(campaignId)}/characters/${encodeURIComponent(characterId)}`,
    { method: 'GET' },
  );
}

export async function createHandoutApi(
  campaignId: string,
  input: { title: string; type: HandoutType; content: string; url?: string | null; isRevealed?: boolean },
): Promise<CampaignHandout> {
  const res = await requestJson<{ handout: CampaignHandout }>(
    `/api/campaigns/${encodeURIComponent(campaignId)}/handouts`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );
  return res.handout;
}

export async function updateHandoutApi(
  campaignId: string,
  handoutId: string,
  patch: {
    title?: string;
    type?: HandoutType;
    content?: string;
    url?: string | null;
    isRevealed?: boolean;
  },
): Promise<CampaignHandout> {
  const res = await requestJson<{ handout: CampaignHandout }>(
    `/api/campaigns/${encodeURIComponent(campaignId)}/handouts/${encodeURIComponent(handoutId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(patch),
    },
  );
  return res.handout;
}

export async function deleteHandoutApi(campaignId: string, handoutId: string): Promise<void> {
  await requestJson(
    `/api/campaigns/${encodeURIComponent(campaignId)}/handouts/${encodeURIComponent(handoutId)}`,
    { method: 'DELETE' },
  );
}

export interface CampaignCreatureRecord {
  id: string;
  campaignId: string;
  name: string;
  entry: unknown;
  lore: unknown | null;
  updatedAt: string;
}

export async function listCampaignCreaturesApi(
  campaignId: string,
): Promise<CampaignCreatureRecord[]> {
  const res = await requestJson<{ creatures: CampaignCreatureRecord[] }>(
    `/api/campaigns/${encodeURIComponent(campaignId)}/creatures`,
    { method: 'GET' },
  );
  return res.creatures ?? [];
}

export async function upsertCampaignCreatureApi(
  campaignId: string,
  creatureId: string,
  input: { name: string; entry: unknown; lore?: unknown | null },
): Promise<CampaignCreatureRecord> {
  const res = await requestJson<{ creature: CampaignCreatureRecord }>(
    `/api/campaigns/${encodeURIComponent(campaignId)}/creatures/${encodeURIComponent(creatureId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(input),
    },
  );
  return res.creature;
}

export async function deleteCampaignCreatureApi(
  campaignId: string,
  creatureId: string,
): Promise<void> {
  await requestJson(
    `/api/campaigns/${encodeURIComponent(campaignId)}/creatures/${encodeURIComponent(creatureId)}`,
    { method: 'DELETE' },
  );
}
