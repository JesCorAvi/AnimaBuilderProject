/**
 * Copia localmente la plantilla oficial `./referencia/Ficha Anima v8.7.0.xlsm` a
 * `public/templates/Ficha_Anima_v8.7.0.xlsm` para que el botón «Exportar .xlsm»
 * funcione en 1 clic en desarrollo local.
 *
 * `public/templates/*.xlsm` está excluido en `.gitignore` (DEC-004).
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'referencia', 'Ficha Anima v8.7.0.xlsm');
const DEST_DIR = path.join(ROOT, 'public', 'templates');
const DEST = path.join(DEST_DIR, 'Ficha_Anima_v8.7.0.xlsm');

if (!fs.existsSync(SRC)) {
  console.log('No se encontró ./referencia/Ficha Anima v8.7.0.xlsm; se usará el fallback de subida manual en la UI.');
  process.exit(0);
}

fs.mkdirSync(DEST_DIR, { recursive: true });
fs.copyFileSync(SRC, DEST);
const size = fs.statSync(DEST).size;
console.log(`Plantilla copiada a ${path.relative(ROOT, DEST)} (${size} bytes).`);
