/**
 * Base de datos local IndexedDB con Dexie.js para persistencia multi-personaje,
 * páginas locales de cuaderno, snapshots de subida de nivel y bestiario propio (homebrew).
 */
import Dexie, { type Table } from 'dexie';
import {
  BestiaryEntrySchema,
  BestiaryLoreEntrySchema,
  CharacterSheetSchema,
  type BestiaryEntry,
  type BestiaryLoreEntry,
  type CharacterSheet,
} from '@/engine';
import { sanitizeCharacterPortraits } from '@/ui/lib/portraitUrl';

export interface LocalNotebookPage {
  id: string;
  characterId: string;
  title: string;
  contentJson: string;
  sortOrder: number;
  updatedAt: string;
}

export interface CharacterSnapshot {
  id: string;
  characterId: string;
  level: number;
  label: string;
  createdAt: string;
  sheet: CharacterSheet;
}

export interface HomebrewCreatureRecord {
  id: string;
  campaignId: string | null;
  entry: BestiaryEntry;
  lore: BestiaryLoreEntry | null;
  updatedAt: string;
}

export interface WikiPinRecord {
  slug: string;
  sortOrder: number;
  pinnedAt: string;
}

export interface WikiFavoriteRecord {
  slug: string;
  savedAt: string;
}

export interface WikiHistoryRecord {
  id: string;
  kind: 'article' | 'query';
  value: string;
  label: string;
  visitedAt: string;
}

export class AnimaDatabase extends Dexie {
  characters!: Table<CharacterSheet, string>;
  characterNotebookPages!: Table<LocalNotebookPage, string>;
  characterSnapshots!: Table<CharacterSnapshot, string>;
  homebrewCreatures!: Table<HomebrewCreatureRecord, string>;
  wikiPins!: Table<WikiPinRecord, string>;
  wikiFavorites!: Table<WikiFavoriteRecord, string>;
  wikiHistory!: Table<WikiHistoryRecord, string>;

  constructor() {
    super('AnimaBeyondFantasyWebDB');
    this.version(1).stores({
      characters: 'id, updatedAt, general.nombre',
    });
    this.version(2).stores({
      characters: 'id, updatedAt, general.nombre',
      characterNotebookPages: 'id, characterId, [characterId+sortOrder]',
    });
    this.version(3).stores({
      characters: 'id, updatedAt, general.nombre',
      characterNotebookPages: 'id, characterId, [characterId+sortOrder]',
      characterSnapshots: 'id, characterId, [characterId+createdAt]',
      homebrewCreatures: 'id, campaignId, updatedAt',
    });
    this.version(4).stores({
      characters: 'id, updatedAt, general.nombre',
      characterNotebookPages: 'id, characterId, [characterId+sortOrder]',
      characterSnapshots: 'id, characterId, [characterId+createdAt]',
      homebrewCreatures: 'id, campaignId, updatedAt',
      wikiPins: 'slug, sortOrder, pinnedAt',
      wikiFavorites: 'slug, savedAt',
      wikiHistory: 'id, kind, visitedAt',
    });
  }
}

export const db = new AnimaDatabase();

export async function listCharacters(): Promise<CharacterSheet[]> {
  const rows = await db.characters.orderBy('updatedAt').reverse().toArray();
  return rows.map((r) => {
    const parsed = CharacterSheetSchema.safeParse(r);
    const sheet = parsed.success ? parsed.data : r;
    return sanitizeCharacterPortraits(sheet).sheet;
  });
}

export async function saveCharacter(sheet: CharacterSheet): Promise<void> {
  const clean = sanitizeCharacterPortraits(sheet).sheet;
  const stamped: CharacterSheet = {
    ...clean,
    updatedAt: new Date().toISOString(),
  };
  await db.characters.put(stamped);
}

export async function deleteCharacterById(id: string): Promise<void> {
  await db.characterNotebookPages.where('characterId').equals(id).delete().catch(() => undefined);
  await db.characterSnapshots.where('characterId').equals(id).delete().catch(() => undefined);
  await db.characters.delete(id);
}

export async function getCharacterById(id: string): Promise<CharacterSheet | undefined> {
  return db.characters.get(id);
}

export async function listLocalNotebookPages(characterId: string): Promise<LocalNotebookPage[]> {
  const rows = await db.characterNotebookPages.where('characterId').equals(characterId).toArray();
  return rows.sort((a, b) => a.sortOrder - b.sortOrder || a.updatedAt.localeCompare(b.updatedAt));
}

export async function saveLocalNotebookPage(page: LocalNotebookPage): Promise<void> {
  await db.characterNotebookPages.put(page);
}

export async function deleteLocalNotebookPage(pageId: string): Promise<void> {
  await db.characterNotebookPages.delete(pageId);
}

export async function reorderLocalNotebookPages(characterId: string, pageIds: string[]): Promise<void> {
  await db.transaction('rw', db.characterNotebookPages, async () => {
    for (let i = 0; i < pageIds.length; i++) {
      await db.characterNotebookPages
        .where('id')
        .equals(pageIds[i])
        .and((p) => p.characterId === characterId)
        .modify({ sortOrder: i });
    }
  });
}

// ---------------------------------------------------------------------------
// Snapshots de evolución / subida de nivel
// ---------------------------------------------------------------------------

export async function listCharacterSnapshots(characterId: string): Promise<CharacterSnapshot[]> {
  const rows = await db.characterSnapshots.where('characterId').equals(characterId).toArray();
  return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveCharacterSnapshot(
  sheet: CharacterSheet,
  level: number,
  label: string,
): Promise<CharacterSnapshot> {
  const clone = JSON.parse(JSON.stringify(sanitizeCharacterPortraits(sheet).sheet)) as CharacterSheet;
  const snap: CharacterSnapshot = {
    id: `snap_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    characterId: sheet.id,
    level,
    label,
    createdAt: new Date().toISOString(),
    sheet: clone,
  };
  await db.characterSnapshots.put(snap);
  return snap;
}

export async function deleteCharacterSnapshot(snapshotId: string): Promise<void> {
  await db.characterSnapshots.delete(snapshotId);
}

// ---------------------------------------------------------------------------
// Bestiario propio (homebrew) local
// ---------------------------------------------------------------------------

export async function listHomebrewCreatures(): Promise<HomebrewCreatureRecord[]> {
  const rows = await db.homebrewCreatures.orderBy('updatedAt').reverse().toArray();
  return rows.flatMap((r) => {
    const parsedEntry = BestiaryEntrySchema.safeParse(r.entry);
    if (!parsedEntry.success) return [];
    const parsedLore = r.lore ? BestiaryLoreEntrySchema.safeParse(r.lore) : null;
    return [
      {
        id: r.id,
        campaignId: r.campaignId ?? null,
        entry: parsedEntry.data,
        lore: parsedLore?.success ? parsedLore.data : null,
        updatedAt: r.updatedAt,
      },
    ];
  });
}

export async function saveHomebrewCreature(record: {
  id?: string;
  campaignId?: string | null;
  entry: BestiaryEntry;
  lore: BestiaryLoreEntry | null;
}): Promise<HomebrewCreatureRecord> {
  const id = record.id || record.entry.id;
  const entry = BestiaryEntrySchema.parse({ ...record.entry, id });
  const lore = record.lore ? BestiaryLoreEntrySchema.parse(record.lore) : null;
  const saved: HomebrewCreatureRecord = {
    id,
    campaignId: record.campaignId ?? null,
    entry,
    lore,
    updatedAt: new Date().toISOString(),
  };
  await db.homebrewCreatures.put(saved);
  return saved;
}

export async function deleteHomebrewCreature(id: string): Promise<void> {
  await db.homebrewCreatures.delete(id);
}

// ---------------------------------------------------------------------------
// Estado persistido local de la Wiki (pines, favoritos e historial)
// ---------------------------------------------------------------------------

export async function listWikiPins(): Promise<WikiPinRecord[]> {
  const rows = await db.wikiPins.orderBy('sortOrder').toArray();
  return rows;
}

export async function replaceWikiPins(slugs: string[]): Promise<void> {
  const now = new Date().toISOString();
  await db.transaction('rw', db.wikiPins, async () => {
    await db.wikiPins.clear();
    if (slugs.length > 0) {
      await db.wikiPins.bulkPut(
        slugs.map((slug, idx) => ({ slug, sortOrder: idx, pinnedAt: now })),
      );
    }
  });
}

export async function listWikiFavorites(): Promise<WikiFavoriteRecord[]> {
  return db.wikiFavorites.orderBy('savedAt').reverse().toArray();
}

export async function setWikiFavorite(slug: string, favorite: boolean): Promise<void> {
  if (favorite) {
    await db.wikiFavorites.put({ slug, savedAt: new Date().toISOString() });
  } else {
    await db.wikiFavorites.delete(slug);
  }
}

export async function listWikiHistory(limit = 20): Promise<WikiHistoryRecord[]> {
  const rows = await db.wikiHistory.orderBy('visitedAt').reverse().toArray();
  return rows.slice(0, limit);
}

export async function addWikiHistoryEntry(
  entry: Omit<WikiHistoryRecord, 'id' | 'visitedAt'>,
  maxEntries = 16,
): Promise<void> {
  const id = `${entry.kind}:${entry.value}`;
  await db.wikiHistory.put({
    ...entry,
    id,
    visitedAt: new Date().toISOString(),
  });
  const all = await db.wikiHistory.orderBy('visitedAt').reverse().toArray();
  if (all.length > maxEntries) {
    const staleIds = all.slice(maxEntries).map((r) => r.id);
    await db.wikiHistory.bulkDelete(staleIds);
  }
}

export async function clearWikiHistory(): Promise<void> {
  await db.wikiHistory.clear();
}
