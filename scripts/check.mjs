// Comprobaciones sin dependencias: sintaxis, datos del CV y que la red aprende y responde con sentido.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const lee = f => readFileSync(`app/${f}`, 'utf8');
for (const f of ['app.js', 'gl.js', 'guia.js', 'worker.js']) new vm.Script(lee(f), { filename: f });
globalThis.window = globalThis;
vm.runInThisContext(lee('presets.js')); vm.runInThisContext(lee('nucleo.js'));
const N = globalThis.AFRNucleo;

for (const [clave, P] of Object.entries(globalThis.AFR_PRESETS)) {
  const notas = P.notas.map(([texto, etapa]) => ({ texto, etapa })), c = N.corpus({ notas, preset: P }), { V } = c, i = n => { assert(c.idx.has(n), `${clave}: falta ${n}`); return c.idx.get(n); };
  // Datos: cada concepto declarado sale en alguna nota, y cada nota dice algo.
  const nombres = Object.values(P.conceptos).flat().map(s => s.split('|')[0]);
  assert.equal(new Set(nombres).size, nombres.length, 'hay conceptos repetidos');
  assert.deepEqual(nombres.filter(n => !c.idx.has(n)), [], 'conceptos sin ninguna nota');
  c.notaIdx.forEach((x, k) => assert(x.length, `nota sin conceptos: ${notas[k].texto}`));
  for (const n of [...Object.keys(P.enlaces), ...P.picks, P.focus, ...Object.values(P.ajenos).filter(Boolean)]) i(n);
  for (const [, e] of P.notas) assert(e === null || P.etapas[e], 'etapa desconocida');
  // Lectura: gana el nombre más largo y no se confunden palabras que empiezan igual.
  const claves = t => N.lector([{ nombre: 'Java', alias: [] }, { nombre: 'JavaScript', alias: [] }, { nombre: 'C#', alias: [] }])(t).map(x => x.clave);
  assert.deepEqual(claves('JavaScript, java y C#. Javanés'), ['JavaScript', 'Java', 'C#']);
  // Aprendizaje: llega muy cerca del mínimo posible.
  const datos = N.preparar(c.co, V), red = new N.Red(V, 7); for (let e = 0; e < 70; e++) red.epoca(datos, 0.03 * 0.985 ** e, 16);
  const error = red.error(datos); assert(error - datos.suelo < 0.06, `error ${error} con suelo ${datos.suelo}`);
  const top = n => { const p = red.adelante(i(n)); return [...p.keys()].filter(j => j !== i(n)).sort((a, b) => p[b] - p[a]).slice(0, 5).map(j => c.vocab[j].nombre); };
  assert(top('Java').includes('Spring Boot')); assert(top('Durable Objects').includes('Cloudflare Workers'));
  // Vistas: posiciones finitas y neuronas dentro del cerebro.
  const { emb, sim } = N.representar(red.E, V), cap = N.capas(c, red, emb); for (const p of [N.anatomia(c, 11), N.racimos(c).p, N.tiempo(c, P.etapas).p, cap.p]) assert(p.every(Number.isFinite));
  assert.equal(cap.p.length, (2 * V + N.HN) * 3);
  // Herramientas.
  const cam = N.camino(sim, c.co, V, i('Kyndryl'), i('Claude Code')); assert(cam.length > 2 && cam[0] === i('Kyndryl') && cam.at(-1) === i('Claude Code'));
  const of = N.encajar('Java 17, REST APIs, C++, Kubernetes y JavaScript', P, c.idx); assert.deepEqual(of.estan.sort(), ['APIs REST', 'Java', 'JavaScript']); assert.deepEqual(of.faltan.map(f => f.nombre).sort(), ['C++', 'Kubernetes']);
  assert.deepEqual(N.encajar('Un cuadro de mando y una biblioteca de componentes. Has hecho Cuadro.', P, c.idx).estan, ['Cuadro']);
  assert(top('Tauri').includes('Rust')); assert(top('CaseFlow').includes('Rust')); assert(top('LODO').includes('Three.js'));
  console.log(`OK · ${clave}: ${V} conceptos, ${notas.length} notas, error ${error.toFixed(3)} (mínimo ${datos.suelo.toFixed(3)})`);
}
// Cerebro personal: vocabulario abierto y sin notas.
assert.equal(N.corpus({ notas: [] }).V, 0);
assert(N.corpus({ notas: [{ texto: 'La "red neuronal" aprende pesos' }, { texto: 'Los pesos de una red' }] }).idx.has('red neuronal'));
// El HTML tiene todo lo que piden app.js y guia.js.
const html = lee('index.html'), creados = ['iMap', 'iDesc', 'iOn', 'iOff', 'iD', 'iTog', 'iW', 'worker-src', 'nueva', 'guardaNota', 'exporta', 'importa', 'restaura', 'reaprende', 'deNeurona'];
for (const f of ['app.js', 'guia.js']) for (const [, id] of lee(f).matchAll(/\$\('#([\w-]+)'\)/g)) assert(creados.includes(id) || html.includes(`id="${id}"`), `Falta #${id}, que usa ${f}`);
console.log('OK · HTML y sintaxis');
