/**
 * Base de datos local IndexedDB con Dexie.js para persistencia multi-personaje.
 * Equivalente local y mejorado a la gestión de archivos `.xlsm` independientes.
 */
import Dexie, { type Table } from 'dexie';
import { CharacterSheetSchema, type CharacterSheet } from '@/engine';
import { sanitizeCharacterPortraits } from '@/ui/lib/portraitUrl';

export class AnimaDatabase extends Dexie {
  characters!: Table<CharacterSheet, string>;

  constructor() {
    super('AnimaBeyondFantasyWebDB');
    this.version(1).stores({
      characters: 'id, updatedAt, general.nombre',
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
  await db.characters.delete(id);
}

export async function getCharacterById(id: string): Promise<CharacterSheet | undefined> {
  return db.characters.get(id);
}
