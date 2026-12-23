import { describe, expect, it } from 'vitest';
import { computeCharacter, createBlankCharacter } from '@/engine';
import {
  MAX_PORTRAIT_URL_LENGTH,
  getCharacterInitials,
  sanitizeCharacterPortraits,
  validatePortraitUrl,
} from '@/ui/lib/portraitUrl';
import {
  constantTimeEqual,
  createPkcePair,
  generateShareId,
  randomToken,
  sha256Base64Url,
  sha256Hex,
} from '../worker/auth/crypto';
import {
  CharacterValidationError,
  chunkForD1,
  parseAndValidateCharacterPayload,
  relationalRowsToSheet,
  sheetToRelationalBundle,
} from '../worker/db/characterMapper';

describe('portraitUrl validation and sanitization', () => {
  it('accepts empty string and valid https URLs', () => {
    expect(validatePortraitUrl('')).toEqual({ valid: true, url: '' });
    expect(validatePortraitUrl('   ')).toEqual({ valid: true, url: '' });
    const ok = validatePortraitUrl('https://cdn.example.com/portraits/drago.webp?size=512');
    expect(ok.valid).toBe(true);
    if (ok.valid) {
      expect(ok.url).toBe('https://cdn.example.com/portraits/drago.webp?size=512');
    }
  });

  it('rejects data:, blob:, http:, javascript: and URLs over 500 chars', () => {
    expect(validatePortraitUrl('data:image/png;base64,iVBORw0KGgo=').valid).toBe(false);
    expect(validatePortraitUrl('DATA:image/jpeg;base64,/9j/4AAQ').valid).toBe(false);
    expect(validatePortraitUrl('blob:https://example.com/abc-123').valid).toBe(false);
    expect(validatePortraitUrl('http://example.com/pic.png').valid).toBe(false);
    expect(validatePortraitUrl('javascript:alert(1)').valid).toBe(false);
    expect(validatePortraitUrl('ftp://example.com/pic.png').valid).toBe(false);

    const tooLong = `https://example.com/${'a'.repeat(MAX_PORTRAIT_URL_LENGTH)}`;
    expect(validatePortraitUrl(tooLong).valid).toBe(false);
  });

  it('strips embedded images from CharacterSheet without mutating original object', () => {
    const base = createBlankCharacter();
    const withData = {
      ...base,
      general: {
        ...base.general,
        nombre: 'Drago de Abel',
        retratoDataUrl: 'data:image/png;base64,AAAA',
        imagenAdicionalDataUrl: 'blob:http://localhost/xyz',
      },
    };
    const res = sanitizeCharacterPortraits(withData);
    expect(res.strippedPortrait).toBe(true);
    expect(res.strippedAdditional).toBe(true);
    expect(res.sheet.general.retratoDataUrl).toBe('');
    expect(res.sheet.general.imagenAdicionalDataUrl).toBeUndefined();
    expect(withData.general.retratoDataUrl).toBe('data:image/png;base64,AAAA');
    expect(getCharacterInitials('Drago de Abel')).toBe('DD');
    expect(getCharacterInitials('Kaelen')).toBe('K');
    expect(getCharacterInitials('')).toBe('?');
  });
});

describe('D1 pragmatic relational mapper symmetry', () => {
  it('round-trips a rich CharacterSheet through SQL rows with 0% field loss and identical computeCharacter', () => {
    const base = createBlankCharacter();
    const rich = {
      ...base,
      general: {
        ...base.general,
        nombre: 'Lyra Valen',
        raza: 'Humano',
        gnosis: 25,
        retratoDataUrl: 'https://images.example.org/lyra.png',
      },
      categorias: [{ nombre: 'Hechicero', nivel: 3 }],
      ventajas: ['Don', 'Afortunado'],
      desventajas: ['Mala suerte'],
      legados: ['Sangre Eterna'],
      combate: {
        ...base.combate,
        armas: [
          {
            id: 'w1',
            nombre: 'Daga',
            manos: 'A una mano' as const,
            calidad: 5,
            tamano: 'Normal' as const,
            conocidaOverride: 'Auto' as const,
            manoTorpe: false,
            bonoEspecialTurno: 0,
            bonoEspecialHA: 0,
            bonoEspecialHD: 0,
            bonoEspecialDano: 0,
          },
        ],
        armaduras: [{ id: 'a1', nombre: 'Cuero', calidad: 0 }],
        yelmo: 'Yelmo abierto',
      },
      misticos: {
        ...base.misticos,
        vias: [{ via: 'Fuego', subvia: '', zeonInvertido: 40 }],
        conjurosVia: ['Crear Fuego'],
        conjurosViaDetalle: [{ via: 'Fuego', nombre: 'Crear Fuego', nivel: 2 }],
        conjurosLibreAcceso: [{ via: 'Libre acceso', nombre: 'Luz', nivelVia: 10 }],
      },
      ki: {
        ...base.ki,
        tecnicas: [
          {
            id: 't1',
            nombre: 'Corte Ígneo',
            nivel: 1,
            descripcion: 'Golpe envuelto en llamas',
            mantenida: false,
            combinable: false,
            efectos: [],
            desventajas: [],
            elementos: ['Fuego'],
            reduccionCM: 0,
            reduccionKi: 0,
            escuela: 'Shoryuzan',
            cmFijo: 40,
            kiFijo: 5,
          },
        ],
      },
      inventario: [
        { id: 'i1', nombre: 'Grimorio', cantidad: 1, peso: 2, calidad: 'Buena', ubicacion: 'Mochila', notas: '' },
      ],
      partida: {
        ...base.partida,
        pvActual: 95,
        cansancioActual: 6,
        zeonActual: 180,
        kiActual: 30,
      },
    };

    const bundle = sheetToRelationalBundle('usr_123', rich, { isPublic: 1, shareId: 'AbCdEf1234' });
    expect(bundle.character.name).toBe('Lyra Valen');
    expect(bundle.character.level).toBe(3);
    expect(bundle.character.category).toBe('Hechicero');
    expect(bundle.character.portrait_url).toBe('https://images.example.org/lyra.png');
    expect(bundle.advantages).toHaveLength(4);
    expect(bundle.equipment.map((e) => e.kind)).toEqual(['arma', 'armadura', 'yelmo', 'objeto']);
    expect(bundle.spells).toHaveLength(2);
    expect(bundle.kiTechniques).toHaveLength(1);
    expect(bundle.kiTechniques[0].school).toBe('Shoryuzan');

    const hydrated = relationalRowsToSheet(bundle.character, bundle.subsystems);
    expect(hydrated).toEqual(rich);
    expect(computeCharacter(hydrated)).toEqual(computeCharacter(rich));
  });

  it('rejects payloads with data:image/ or oversized payloads', () => {
    const base = createBlankCharacter();
    const bad = {
      ...base,
      general: {
        ...base.general,
        retratoDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
    };
    expect(() => parseAndValidateCharacterPayload(JSON.stringify(bad), bad.id)).toThrow(
      CharacterValidationError,
    );

    const oversized = JSON.stringify({
      ...base,
      notas: { ...base.notas, principal: 'x'.repeat(210 * 1024) },
    });
    expect(() => parseAndValidateCharacterPayload(oversized, base.id)).toThrow(/200 KB/);
  });

  it('chunks arrays cleanly under D1 parameter limits', () => {
    const rows = Array.from({ length: 30 }, (_, i) => i);
    const chunks = chunkForD1(rows, 8, 90); // max 11 per chunk
    expect(chunks.map((c) => c.length)).toEqual([11, 11, 8]);
    expect(chunks.every((c) => c.length * 8 <= 90)).toBe(true);
  });
});

describe('Worker Web Crypto helpers', () => {
  it('generates URL-safe share IDs, session tokens, SHA-256 hashes, and valid PKCE S256 pairs', async () => {
    const shareId = generateShareId(10);
    expect(shareId).toMatch(/^[A-Za-z0-9_-]{10}$/);
    const otherShareId = generateShareId(10);
    expect(otherShareId).not.toBe(shareId);

    const token = randomToken(32);
    expect(token.length).toBeGreaterThanOrEqual(40);
    const h1 = await sha256Hex(token);
    const h2 = await sha256Hex(token);
    expect(h1).toBe(h2);
    expect(h1).toMatch(/^[0-9a-f]{64}$/);
    expect(constantTimeEqual(h1, h2)).toBe(true);
    const flippedChar = h1.endsWith('0') ? '1' : '0';
    expect(constantTimeEqual(h1, `${h1.slice(0, -1)}${flippedChar}`)).toBe(false);

    const { verifier, challenge } = await createPkcePair();
    expect(await sha256Base64Url(verifier)).toBe(challenge);
  });
});
