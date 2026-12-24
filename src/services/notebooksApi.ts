/**
 * Cliente HTTP tipado para Cuadernos de Personaje y Cuadernos Compartidos de Campaña.
 * Incluye soporte de polling ligero (`?sinceVersion=`), presencia y conflictos `409`.
 */

export interface CharacterNotebookPage {
  id: string;
  characterId: string;
  title: string;
  contentJson: string;
  sortOrder: number;
  updatedAt: string;
}

export type NotebookVisibility = 'private' | 'selected' | 'public';

export interface NotebookShareCandidate {
  userId: string;
  label: string;
  characterName: string | null;
  isRevealed: boolean;
}

export interface CampaignNotebookSummary {
  id: string;
  campaignId: string;
  ownerUserId: string;
  ownerName: string;
  characterId: string | null;
  characterName: string | null;
  title: string;
  visibility: NotebookVisibility;
  sharedUserIds: string[];
  canManage: boolean;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignNotebookPage {
  id: string;
  notebookId: string;
  title: string;
  contentJson: string;
  sortOrder: number;
  version: number;
  lastEditedByUserId: string | null;
  lastEditedByName: string | null;
  updatedAt: string;
}

export interface EditingPresence {
  userId: string;
  name: string;
}

export class PageLockedError extends Error {
  readonly editingBy: EditingPresence;
  constructor(message: string, editingBy: EditingPresence) {
    super(message);
    this.name = 'PageLockedError';
    this.editingBy = editingBy;
  }
}

async function nbRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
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
  if (res.status === 423 && data?.code === 'PAGE_LOCKED' && data.editingBy) {
    throw new PageLockedError(
      typeof data.error === 'string' ? data.error : 'Esta página está bloqueada por otro usuario.',
      data.editingBy as EditingPresence,
    );
  }
  if (!res.ok) {
    throw new Error(
      typeof data?.error === 'string' ? data.error : `Error de servidor (${res.status}).`,
    );
  }
  return data as T;
}

// === Cuaderno de personaje ===

export async function listCloudCharacterNotebook(characterId: string): Promise<CharacterNotebookPage[]> {
  const res = await nbRequest<{ pages: CharacterNotebookPage[] }>(
    `/api/characters/${encodeURIComponent(characterId)}/notebook`,
  );
  return res.pages;
}

export async function listMasterCharacterNotebook(
  campaignId: string,
  characterId: string,
): Promise<CharacterNotebookPage[]> {
  const res = await nbRequest<{ pages: CharacterNotebookPage[] }>(
    `/api/campaigns/${encodeURIComponent(campaignId)}/characters/${encodeURIComponent(characterId)}/notebook`,
  );
  return res.pages;
}

export async function createCloudCharacterNotebookPage(
  characterId: string,
  input: { title: string; contentJson?: string },
): Promise<CharacterNotebookPage> {
  const res = await nbRequest<{ page: CharacterNotebookPage }>(
    `/api/characters/${encodeURIComponent(characterId)}/notebook/pages`,
    { method: 'POST', body: JSON.stringify(input) },
  );
  return res.page;
}

export async function updateCloudCharacterNotebookPage(
  characterId: string,
  pageId: string,
  patch: { title?: string; contentJson?: string; sortOrder?: number },
): Promise<CharacterNotebookPage> {
  const res = await nbRequest<{ page: CharacterNotebookPage }>(
    `/api/characters/${encodeURIComponent(characterId)}/notebook/pages/${encodeURIComponent(pageId)}`,
    { method: 'PATCH', body: JSON.stringify(patch) },
  );
  return res.page;
}

export async function deleteCloudCharacterNotebookPage(
  characterId: string,
  pageId: string,
): Promise<void> {
  await nbRequest(
    `/api/characters/${encodeURIComponent(characterId)}/notebook/pages/${encodeURIComponent(pageId)}`,
    { method: 'DELETE' },
  );
}

export async function reorderCloudCharacterNotebookPages(
  characterId: string,
  pageIds: string[],
): Promise<void> {
  await nbRequest(`/api/characters/${encodeURIComponent(characterId)}/notebook/reorder`, {
    method: 'POST',
    body: JSON.stringify({ pageIds }),
  });
}

// === Cuadernos compartidos de campaña ===

export async function listCampaignNotebooksApi(campaignId: string): Promise<CampaignNotebookSummary[]> {
  const res = await nbRequest<{ notebooks: CampaignNotebookSummary[] }>(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebooks`,
  );
  return res.notebooks;
}

export async function listNotebookShareCandidatesApi(
  campaignId: string,
): Promise<NotebookShareCandidate[]> {
  const res = await nbRequest<{ candidates: NotebookShareCandidate[] }>(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebook-share-candidates`,
  );
  return res.candidates;
}

export async function createCampaignNotebookApi(
  campaignId: string,
  input: {
    title: string;
    characterId?: string | null;
    visibility?: NotebookVisibility;
    sharedUserIds?: string[];
  },
): Promise<{ notebook: CampaignNotebookSummary; pages: CampaignNotebookPage[] }> {
  return nbRequest(`/api/campaigns/${encodeURIComponent(campaignId)}/notebooks`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function getCampaignNotebookDetailApi(
  campaignId: string,
  notebookId: string,
): Promise<{ notebook: CampaignNotebookSummary; pages: CampaignNotebookPage[] }> {
  return nbRequest(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebooks/${encodeURIComponent(notebookId)}`,
  );
}

export async function updateCampaignNotebookApi(
  campaignId: string,
  notebookId: string,
  patch: {
    title?: string;
    visibility?: NotebookVisibility;
    sharedUserIds?: string[];
  },
): Promise<{
  id: string;
  title: string;
  visibility: NotebookVisibility;
  sharedUserIds: string[];
  updatedAt: string;
}> {
  const res = await nbRequest<{
    notebook: {
      id: string;
      title: string;
      visibility: NotebookVisibility;
      sharedUserIds: string[];
      updatedAt: string;
    };
  }>(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebooks/${encodeURIComponent(notebookId)}`,
    { method: 'PATCH', body: JSON.stringify(patch) },
  );
  return res.notebook;
}

export async function deleteCampaignNotebookApi(campaignId: string, notebookId: string): Promise<void> {
  await nbRequest(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebooks/${encodeURIComponent(notebookId)}`,
    { method: 'DELETE' },
  );
}

export async function createCampaignNotebookPageApi(
  campaignId: string,
  notebookId: string,
  input: { title: string; contentJson?: string },
): Promise<CampaignNotebookPage> {
  const res = await nbRequest<{ page: CampaignNotebookPage }>(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebooks/${encodeURIComponent(notebookId)}/pages`,
    { method: 'POST', body: JSON.stringify(input) },
  );
  return res.page;
}

export async function pollCampaignNotebookPageApi(
  campaignId: string,
  notebookId: string,
  pageId: string,
  sinceVersion: number,
): Promise<
  | { changed: false; version: number; lastEditedByName: string | null; updatedAt: string; editingBy: EditingPresence | null }
  | { changed: true; page: CampaignNotebookPage; editingBy: EditingPresence | null }
> {
  return nbRequest(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebooks/${encodeURIComponent(notebookId)}/pages/${encodeURIComponent(pageId)}?sinceVersion=${sinceVersion}`,
  );
}

export async function saveCampaignNotebookPageApi(
  campaignId: string,
  notebookId: string,
  pageId: string,
  input: { title?: string; contentJson?: string; expectedVersion?: number; forceOverwrite?: boolean },
): Promise<CampaignNotebookPage> {
  const res = await nbRequest<{ page: CampaignNotebookPage }>(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebooks/${encodeURIComponent(notebookId)}/pages/${encodeURIComponent(pageId)}`,
    { method: 'PUT', body: JSON.stringify(input) },
  );
  return res.page;
}

export async function sendNotebookPresenceApi(
  campaignId: string,
  notebookId: string,
  pageId: string,
  active: boolean,
): Promise<{ ok: true; locked: boolean }> {
  return nbRequest(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebooks/${encodeURIComponent(notebookId)}/pages/${encodeURIComponent(pageId)}/presence`,
    { method: 'POST', body: JSON.stringify({ active }) },
  );
}

export async function deleteCampaignNotebookPageApi(
  campaignId: string,
  notebookId: string,
  pageId: string,
): Promise<void> {
  await nbRequest(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebooks/${encodeURIComponent(notebookId)}/pages/${encodeURIComponent(pageId)}`,
    { method: 'DELETE' },
  );
}

export async function reorderCampaignNotebookPagesApi(
  campaignId: string,
  notebookId: string,
  pageIds: string[],
): Promise<void> {
  await nbRequest(
    `/api/campaigns/${encodeURIComponent(campaignId)}/notebooks/${encodeURIComponent(notebookId)}/reorder`,
    { method: 'POST', body: JSON.stringify({ pageIds }) },
  );
}
