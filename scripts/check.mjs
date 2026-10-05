// Comprobaciones rápidas sin dependencias: sintaxis y presets válidos.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {} };
vm.runInNewContext(readFileSync('app/presets.js', 'utf8'), ctx);
const presets = ctx.window.AFR_PRESETS;
if (!presets || !presets.cv) throw new Error('Falta el preset "cv"');
for (const [key, p] of Object.entries(presets)) {
  if (!Array.isArray(p.notes) || p.notes.length < 5) throw new Error(`Preset ${key}: pocas notas`);
  for (const n of p.notes) if (typeof n !== 'string' || n.trim().length < 3) throw new Error(`Preset ${key}: nota vacía`);
}
new vm.Script(readFileSync('app/app.js', 'utf8'));
const html = readFileSync('app/index.html', 'utf8');
for (const id of ['brain', 'bInput', 'bAssoc', 'ptNet', 'pdNet', 'gnMap']) {
  if (!html.includes(`id="${id}"`)) throw new Error(`Falta #${id} en index.html`);
}
console.log('OK · presets:', Object.keys(presets).join(', '));
