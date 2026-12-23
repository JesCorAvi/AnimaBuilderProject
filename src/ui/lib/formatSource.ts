/**
 * Utilidades de presentación para textos de fuente PDF y plurales en español.
 */
export function formatSourceBook(rawFilename?: string | null, page?: number | null): string {
  if (!rawFilename) return '';
  const f = rawFilename;
  let book = 'Manual oficial';
  if (f.includes('core-exxet')) book = 'Core Exxet';
  else if (f.includes('arcana-exxet')) book = 'Arcana Exxet';
  else if (f.includes('Dominus Exxet')) book = 'Dominus Exxet';
  else if (f.includes('prometheus')) book = 'Prometheus Exxet';
  else if (f.includes('Vol_1')) book = 'Complemento Web Vol. 1';
  else if (f.includes('Vol_2')) book = 'Complemento Web Vol. 2';
  else if (f.includes('vol3')) book = 'Complemento Web Vol. 3';
  else if (f.includes('Caminaron')) book = 'Los que Caminaron con Nosotros';
  else if (f.includes('Gaia_Volumen_I')) book = 'Gaia Vol. I';
  else if (f.includes('Gaia_Volumen_II')) book = 'Gaia Vol. II';
  else book = rawFilename.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
  return page ? `${book} · pág. ${page}` : book;
}

export function pluralEs(count: number, singular: string, plural: string): string {
  return count === 1 ? `${count} ${singular}` : `${count} ${plural}`;
}
