/**
 * Validación y saneamiento estricto de URLs externas para retratos de personaje.
 * Nunca se almacenan imágenes binarias (`data:`, `blob:`) en IndexedDB ni en D1.
 */
import type { CharacterSheet } from '@/engine';

export const MAX_PORTRAIT_URL_LENGTH = 500;

export type PortraitUrlValidation =
  | { valid: true; url: string }
  | { valid: false; reason: string };

export function isForbiddenImageScheme(raw: string | undefined | null): boolean {
  if (!raw) return false;
  const trimmed = raw.trim().toLowerCase();
  return (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('javascript:')
  );
}

export function validatePortraitUrl(raw: string | undefined | null): PortraitUrlValidation {
  if (raw == null) return { valid: true, url: '' };
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, url: '' };

  if (trimmed.length > MAX_PORTRAIT_URL_LENGTH) {
    return {
      valid: false,
      reason: `La URL supera el máximo de ${MAX_PORTRAIT_URL_LENGTH} caracteres.`,
    };
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('data:')) {
    return {
      valid: false,
      reason: 'No se permiten imágenes incrustadas (data:). Usa un enlace externo https://.',
    };
  }
  if (lower.startsWith('blob:')) {
    return {
      valid: false,
      reason: 'No se permiten URLs temporales locales (blob:). Usa un enlace externo https://.',
    };
  }
  if (lower.startsWith('javascript:')) {
    return {
      valid: false,
      reason: 'El protocolo javascript: está prohibido por seguridad.',
    };
  }
  if (lower.startsWith('http:')) {
    return {
      valid: false,
      reason: 'Solo se admiten enlaces seguros https:// (no http://).',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      reason: 'Introduce una URL válida que empiece por https://.',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      reason: 'Solo se admiten enlaces con protocolo https://.',
    };
  }

  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    return {
      valid: false,
      reason: 'La URL externa debe contener un dominio válido.',
    };
  }

  return { valid: true, url: parsed.toString() };
}

export function sanitizePortraitUrl(raw: string | undefined | null): string {
  const res = validatePortraitUrl(raw);
  return res.valid ? res.url : '';
}

export function getCharacterInitials(name: string | undefined | null): string {
  const clean = (name ?? '').trim();
  if (!clean) return '?';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }
  return clean.slice(0, 1).toUpperCase();
}

export interface PortraitSanitizeResult {
  sheet: CharacterSheet;
  strippedPortrait: boolean;
  strippedAdditional: boolean;
}

/**
 * Elimina imágenes binarias o URLs no válidas (`data:`, `blob:`, `http:`, `javascript:`)
 * en la frontera de UI/store/BD sin modificar `src/importers/`.
 */
export function sanitizeCharacterPortraits(sheet: CharacterSheet): PortraitSanitizeResult {
  const portraitCheck = validatePortraitUrl(sheet.general.retratoDataUrl);
  const additionalRaw = sheet.general.imagenAdicionalDataUrl;
  const additionalCheck = additionalRaw !== undefined ? validatePortraitUrl(additionalRaw) : { valid: true as const, url: '' };

  const strippedPortrait = Boolean(sheet.general.retratoDataUrl) && !portraitCheck.valid;
  const strippedAdditional = Boolean(additionalRaw) && !additionalCheck.valid;

  const nextPortrait = portraitCheck.valid ? portraitCheck.url : '';
  const nextAdditional = additionalRaw === undefined ? undefined : additionalCheck.valid && additionalCheck.url ? additionalCheck.url : undefined;

  if (
    nextPortrait === sheet.general.retratoDataUrl &&
    nextAdditional === sheet.general.imagenAdicionalDataUrl
  ) {
    return { sheet, strippedPortrait: false, strippedAdditional: false };
  }

  return {
    sheet: {
      ...sheet,
      general: {
        ...sheet.general,
        retratoDataUrl: nextPortrait,
        imagenAdicionalDataUrl: nextAdditional,
      },
    },
    strippedPortrait,
    strippedAdditional,
  };
}
