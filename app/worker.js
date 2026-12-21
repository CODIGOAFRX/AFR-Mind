/* AFR-MIND · el aprendizaje corre aquí, fuera del hilo que dibuja.
   Entra {id, notas, preset, ignorar, semilla}. Salen «inicio», varias «foto» y «fin». */
if (typeof importScripts === 'function' && !self.AFRNucleo) importScripts('nucleo.js' + self.location.search);
let turno = 0;
self.onmessage = async ({ data }) => {
  const N = self.AFRNucleo, yo = ++turno, { id, semilla } = data, etapas = data.preset ? data.preset.etapas : [{ anio: 'Hoy', nombre: 'Tus notas' }];
  const c = N.corpus({ notas: data.notas, preset: data.preset, ignorar: new Set(data.ignorar || []) }), { V } = c;
  if (!V) { self.postMessage({ tipo: 'vacio', id }); return; }
  const datos = N.preparar(c.co, V), ar = N.racimos(c), ti = N.tiempo(c, etapas);
  self.postMessage({ tipo: 'inicio', id, vocab: c.vocab, areas: c.areas, notaIdx: c.notaIdx, porNota: c.porNota, co: c.co, suelo: datos.suelo, vistas: { cerebro: { p: N.anatomia(c, 11), marcas: [] }, areas: ar, tiempo: ti } });
  if (data.puntos) { const t = N.tejido(data.puntos, c.areas, 5); self.postMessage({ tipo: 'tejido', id, ...t }, [t.pos.buffer, t.nor.buffer]); }
  const red = new N.Red(V, semilla), libre = new N.Libre(V, semilla + 1), hist = []; let ms = 0, ep = 0, rep;
  const foto = () => { rep = N.representar(red.E, V); libre.pasos(rep.sim, 9); const s = N.sinapsis(rep.sim, V); self.postMessage({ tipo: 'foto', id, ep, error: hist[hist.length - 1] ?? null, libre: libre.foto(), pares: s.pares, pesos: s.pesos }); };
  foto();
  while (ep < 240) {
    const t = performance.now(); hist.push(red.epoca(datos, 0.03 * Math.pow(0.985, ep), 16)); ms += performance.now() - t; ep++;
    if (ep % 3 === 0) { foto(); await new Promise(r => setTimeout(r)); if (yo !== turno) return; }
    const n = hist.length; if (n > 24 && hist[n - 13] - hist[n - 1] < (hist[n - 1] - datos.suelo) * 0.02 + 0.002) break;
  }
  rep = N.representar(red.E, V); libre.pasos(rep.sim, 160);
  const base = red.error(datos), abl = Float32Array.from({ length: N.HN }, (_, k) => red.error(datos, k) - base), s = N.sinapsis(rep.sim, V);
  self.postMessage({ tipo: 'fin', id, ep, ms, hist, error: base, suelo: datos.suelo, E: red.E, W: red.W, B: red.B, emb: rep.emb, sim: rep.sim, abl, libre: libre.foto(), pares: s.pares, pesos: s.pesos, capas: N.capas(c, red, rep.emb) });
};
