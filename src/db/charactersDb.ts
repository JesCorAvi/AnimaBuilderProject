/**
 * Base de datos local IndexedDB con Dexie.js para persistencia multi-personaje
 * y páginas locales de cuaderno (separadas de CharacterSheet para no incluirse en exportaciones).
 */
import Dexie, { type Table } from 'dexie';
import { CharacterSheetSchema, type CharacterSheet } from '@/engine';
import { sanitizeCharacterPortraits } from '@/ui/lib/portraitUrl';

export interface LocalNotebookPage {
  id: string;
  characterId: string;
  title: string;
  contentJson: string;
  sortOrder: number;
  updatedAt: string;
}

export class AnimaDatabase extends Dexie {
  characters!: Table<CharacterSheet, string>;
  characterNotebookPages!: Table<LocalNotebookPage, string>;

  constructor() {
    super('AnimaBeyondFantasyWebDB');
    this.version(1).stores({
      characters: 'id, updatedAt, general.nombre',
    });
    this.version(2).stores({
      characters: 'id, updatedAt, general.nombre',
      characterNotebookPages: 'id, characterId, [characterId+sortOrder]',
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
