/* AFR-MIND · Pedro Gómez · https://github.com/CODIGOAFRX/AFR-Mind
   La página: cámara, vistas, panel y herramientas. Aprende worker.js y dibuja gl.js. */
(() => {
'use strict';
const VER = new URL(document.currentScript?.src || location.href, location.href).search;
const N = window.AFRNucleo, { HN } = N;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const QS = new URLSearchParams(location.search), EMBED = QS.has('embed');
const CLAVE = QS.get('preset') || window.AFR_DEFAULT_PRESET, PRESET = (window.AFR_PRESETS || {})[CLAVE] || null;
const raiz = document.documentElement;
if (EMBED) raiz.classList.add('embed');
if (!PRESET) raiz.classList.add('personal');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = (n, d = 0) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(' ')})`;
const chico = () => innerWidth <= 900;
/* Dentro del portfolio y en pantallas estrechas, el marco mide lo que su contenido: con scroll propio, el dedo se
   quedaba atrapado dentro y el cerebro salía cortado por arriba. */
if (EMBED) {
  let marco = null, puesto = 0; try { marco = window.frameElement; } catch { /* otro dominio: se queda como esté */ }
  if (marco) new ResizeObserver(() => {
    const alto = chico() ? Math.ceil($('#app').getBoundingClientRect().height) : 0; if (Math.abs(alto - puesto) < 2) return;
    puesto = alto; raiz.classList.toggle('entero', alto > 0); marco.style.height = alto ? `${alto}px` : ''; if (alto) scrollTo(0, 0);
  }).observe($('#app'));
}
const aviso = window.AFRAviso = m => { const t = $('#aviso'); t.textContent = m; t.classList.add('ver'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('ver'), 2600); };

/* ---------- aspecto ---------- */
const ASP = { fondo: '#08090a', tinta: '#eceff1', texto: '#c9d0d5', tenue: '#8b949b', acento: '#ff4238', tejido: '#7d93b0' };
const FONDO = hex(ASP.fondo), ACENTO = hex(ASP.acento);

/* ---------- estado ---------- */
const B = { V: 0, vocab: [], areas: [], colores: [], notaIdx: [], porNota: [], co: null, fin: null, fotos: [], foto: 0, sigue: true, sel: -1, sobre: -1, filtro: -1, neurona: -1, camino: null, oferta: null, vista: 'cerebro', vistas: {}, notas: [], ignorar: new Set(), turno: 0, idx: new Map() };
const nom = i => B.vocab[i].nombre, colDe = i => B.colores[B.vocab[i].area], punto = i => `<i class="pt" style="background:${css(colDe(i))}"></i>`;
const donde = c => { const f = N.fold(c.trim()); if (!f) return -1; let i = B.vocab.findIndex(v => N.fold(v.nombre) === f); if (i < 0) i = B.vocab.findIndex(v => N.fold(v.nombre).startsWith(f)); if (i < 0) i = B.vocab.findIndex(v => N.fold(v.nombre).includes(f)); return i; };

/* ---------- Worker ---------- */
const tira = $('#worker-src');       // la versión de un solo archivo lleva el Worker dentro
const obrero = new Worker(tira ? URL.createObjectURL(new Blob([tira.textContent], { type: 'text/javascript' })) : 'worker.js' + VER);
function aprender(semilla = 7) {
  const id = ++B.turno; B.fin = null; B.fotos = []; B.foto = 0; B.sigue = true;
  obrero.postMessage({ id, semilla, notas: B.notas.map(n => ({ texto: n.texto, etapa: n.etapa ?? null })), preset: PRESET && { areas: PRESET.areas, conceptos: PRESET.conceptos, etapas: PRESET.etapas }, ignorar: [...B.ignorar], puntos: G && !hayTejido ? (chico() ? 22000 : 64000) : 0 });
}
let hayTejido = false;
obrero.onerror = e => { console.error(e.message); aviso('No se pudo entrenar la red. Recarga la página.'); };
obrero.onmessage = ({ data: d }) => {
  if (d.id !== B.turno) return;
  if (d.tipo === 'tejido') { hayTejido = true; G.tejido(d.pos, d.nor); despierta(); }
  else if (d.tipo === 'vacio') { B.V = 0; B.vocab = []; pintaPanel(); pintaAreas(); ensucia(); }
  else if (d.tipo === 'inicio') empieza(d);
  else if (d.tipo === 'foto') { B.fotos.push(d); if (B.fotos.length === 1) ponFoto(0); }
  else if (d.tipo === 'fin') {
    B.fin = d; B.fotos.push({ ep: d.ep, error: d.error, libre: d.libre, pares: d.pares, pesos: d.pesos }); B.vistas.capas = d.capas; if (G) G.fibras('cap', d.capas.pares, d.capas.pesos, 1);
    destino(); pintaPanel(); if (B.sel >= 0) { ondas(); enfoca(); } despierta();
  }
};
function empieza(d) {
  const antes = new Map(B.vocab.map((v, i) => [v.clave, i])), P0 = act, V0 = B.V, sel = B.sel >= 0 ? B.vocab[B.sel].clave : null;
  Object.assign(B, { vocab: d.vocab, V: d.vocab.length, areas: d.areas, colores: d.areas.map(a => hex(a.color)), notaIdx: d.notaIdx, porNota: d.porNota, co: d.co, idx: new Map(d.vocab.map((v, i) => [v.clave, i])), camino: null, oferta: null, neurona: -1 });
  B.vistas = { ...d.vistas, libre: { p: null, marcas: [] } }; B.sel = sel && B.idx.has(sel) ? B.idx.get(sel) : -1;
  const M = 2 * B.V + HN; act = new Float32Array(M * 4); meta = new Float32Array(M * 4); datos = G ? G.nodos(M, B.V) : new Float32Array(M * 12);
  px = new Float32Array(M * 4);
  for (let i = 0; i < M; i++) { const c = i < B.V ? i : i < B.V + HN ? -1 : i - B.V - HN, o = c >= 0 ? antes.get(B.vocab[c].clave) : undefined; for (let k = 0; k < 3; k++) act[i * 4 + k] = o !== undefined && P0 && V0 ? P0[o * 4 + k] : c >= 0 ? d.vistas.cerebro.p[c * 3 + k] * .25 : 0; }
  pintaAreas(); destino(); pintaPanel(); desdeUrl();
}

/* ---------- vistas ---------- */
const VISTAS = [
  { id: 'cerebro', nombre: 'Cerebro', yaw: 1.28, pitch: .17, w: 1.3, h: .9, giro: 1, haz: .6, tejido: 1, ayuda: 'Cada área, en su lóbulo' },
  { id: 'libre', nombre: 'Aprendido', yaw: .6, pitch: .28, w: 1.2, h: 1.12, giro: 1, haz: 0, tejido: 0, ayuda: 'Como los coloca la red, sin ayuda' },
  { id: 'areas', nombre: 'Áreas', yaw: 0, pitch: .06, w: 1.5, h: 1.2, giro: 0, haz: .25, tejido: 0, ayuda: 'Un racimo por área' },
  { id: 'tiempo', nombre: 'Tiempo', yaw: -.3, pitch: .14, w: 1.72, h: .95, giro: 0, haz: 0, tejido: 0, ayuda: 'Cuándo entró cada uno en mi trabajo' },
  { id: 'capas', nombre: 'Capas', yaw: .5, pitch: .12, w: 1.72, h: 1.3, giro: 0, haz: 0, tejido: 0, ayuda: 'La red por dentro' }
];
const vista = () => VISTAS.find(v => v.id === B.vista);
$('#vistas').innerHTML = VISTAS.map((v, i) => `<label title="${v.ayuda}"><input type="radio" name="vista" value="${v.id}"${i ? '' : ' checked'}><span>${v.nombre}</span></label>`).join('');
$('#vistas').addEventListener('change', e => ponVista(e.target.value));
for (const barra of document.querySelectorAll('[data-barra]')) AFRTransiciones.mirar(barra);
function ponVista(id, quieto) {
  if (!VISTAS.some(v => v.id === id)) return; B.vista = id; const r = $(`#vistas input[value=${id}]`); if (r) r.checked = true;
  const v = vista(); cam.yt = v.yaw; cam.pt = v.pitch; cam.vy = 0; cam.yaw = ((cam.yaw - v.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI + v.yaw; cam.gira = false; cam.libre = performance.now() + 2600;
  cam.zt = 1; cam.px = cam.py = 0; destino(); ondas(); enfoca(); if (!quieto) aUrl(); $('#aprende').classList.toggle('no', id === 'capas');
}

/* ---------- posiciones y brillo de cada neurona ---------- */
let G = null, act = null, meta = null, datos = null, px = null;
const retrato = () => ancho < alto * 1.02;
const gira90 = () => retrato() && (B.vista === 'tiempo' || B.vista === 'areas');
const tam = i => (.0105 + .0052 * Math.sqrt(B.vocab[i].notas.length)) * (B.areas[B.vocab[i].area].lobulo === 'nucleo' ? 1.35 : 1);
function destino() {
  if (!B.V) return; const { V } = B, id = B.vista, cap = id === 'capas' && B.vistas.capas, giro = gira90();
  const p = cap ? cap.p : id === 'libre' ? (B.fotos[B.foto] || {}).libre : (B.vistas[id] || B.vistas.cerebro).p; if (!p) return;
  for (let i = 0; i < V; i++) {
    const a = i * 4, b = i * 3; let x = p[b], y = p[b + 1]; if (giro) [x, y] = [y, -x];
    meta[a] = x; meta[a + 1] = y; meta[a + 2] = p[b + 2]; meta[a + 3] = tam(i) * (cap ? .85 : id === 'areas' ? 1.15 : 1);
    const s = (V + HN + i) * 4, q = (V + HN + i) * 3; for (let k = 0; k < 3; k++) meta[s + k] = cap ? cap.p[q + k] : meta[a + k]; meta[s + 3] = cap ? tam(i) * .85 : 0;
  }
  for (let k = 0; k < HN; k++) { const a = (V + k) * 4; for (let j = 0; j < 3; j++) meta[a + j] = cap ? cap.p[(V + k) * 3 + j] : 0; meta[a + 3] = cap ? .03 : 0; }
  brillo(); despierta();
}
let salto = null, onda0 = -1e9, foco = null;
/* A cuántos saltos queda cada neurona de la elegida: la onda de pulsos sale de ahí. */
function ondas() {
  if (!B.V) return; const { V } = B, M = 2 * V + HN; salto = new Float32Array(M).fill(99);
  if (B.vista === 'capas' && B.fin && B.sel >= 0) {
    const h = B.fin.emb.subarray(B.sel * HN, B.sel * HN + HN); salto[B.sel] = 0; [...h.keys()].sort((a, b) => Math.abs(h[b]) - Math.abs(h[a])).slice(0, 6).forEach(k => { salto[V + k] = 1; }); asocia(B.sel).slice(0, 8).forEach(([j]) => { salto[V + HN + j] = 2; });
  } else if (B.camino) B.camino.forEach((i, k) => { salto[i] = k * .8; });
  else if (B.oferta) B.oferta.forEach(i => { salto[i] = 0; });
  else if (B.sel >= 0) {
    const f = B.fotos[B.foto]; salto[B.sel] = 0; let borde = [B.sel]; const ady = Array.from({ length: V }, () => []);
    if (f) for (let e = 0; e < f.pares.length; e += 2) { ady[f.pares[e]].push(f.pares[e + 1]); ady[f.pares[e + 1]].push(f.pares[e]); }
    for (let d = 1; d < 5 && borde.length; d++) { const sig = []; for (const i of borde) for (const j of ady[i]) if (salto[j] === 99) { salto[j] = d; sig.push(j); } borde = sig; }
  }
  onda0 = performance.now(); brillo(); despierta();
}
function brillo() {                  // visibilidad y foco según lo que se esté mirando
  if (!B.V) return; const { V } = B, M = 2 * V + HN; foco = new Float32Array(M * 2); const cam_ = B.camino && new Set(B.camino), of = B.oferta && new Set(B.oferta), vec = B.sel >= 0 && !cam_ && !of ? new Set(asocia(B.sel).slice(0, 10).map(x => x[0])) : null, capa = B.vista === 'capas', act_ = B.neurona >= 0 && B.fin ? new Set(activan(B.neurona).slice(0, 14)) : null;
  for (let i = 0; i < M; i++) {
    const c = i < V ? i : i - V - HN; let v = 1, f = 0;
    if (i >= V && !capa) v = 0;
    else if (cam_ || of) { const s = c >= 0 && (cam_ || of).has(c); v = s ? 1 : .13; f = s ? .8 : 0; }
    else if (act_) { const s = c < 0 ? i - V === B.neurona : act_.has(c); v = s ? 1 : .1; f = s ? .6 : 0; }
    else if (capa && B.sel >= 0 && salto) { v = salto[i] < 9 ? 1 : .14; f = salto[i] < 9 ? .6 : 0; }
    else if (vec) { v = c === B.sel || vec.has(c) ? 1 : .34; f = c === B.sel ? 1 : vec.has(c) ? .55 : 0; }
    if (B.filtro >= 0 && !cam_ && !of && c >= 0) { const s = B.vocab[c].area === B.filtro; v = s ? 1 : Math.min(v, .09); if (s) f = Math.max(f, .25); }
    foco[i * 2] = v; foco[i * 2 + 1] = f;
  }
}
function ponFoto(k) { B.foto = clamp(k, 0, B.fotos.length - 1); const f = B.fotos[B.foto]; if (!f) return; if (G) G.fibras('sin', f.pares, f.pesos, chico() ? 1 : 3); if (B.vista === 'libre') destino(); textoAprende(); despierta(); }

/* ---------- cámara ---------- */
const FOCAL = 2.75, cam = { yaw: 1.5, pitch: .3, yt: null, pt: null, vy: 0, z: 1.25, zt: 1, T: [0, 0, 0], Tt: [0, 0, 0], px: 0, py: 0, ox: 0, oy: 0, libre: 0 };
let ancho = 0, alto = 0, dpr = 1, escalaDpr = 1, R = new Float32Array(9), dist = 4;
const OX = () => (chico() ? 0 : Math.min(92, ancho * .08)), OY = () => (chico() ? 6 : -14);
const distBase = () => { const v = vista(), g = gira90(), w = g ? v.h : v.w, h = g ? v.w : v.h, m = chico() ? 1 : 1.1; return Math.max(w * FOCAL * m / Math.max(.3, (ancho - OX() * 2) / alto), h * FOCAL * m * (chico() ? alto / Math.max(180, alto - 236) : 1), 2.6); };
function enfoca() {                  // acerca la cámara a lo elegido sin perder el conjunto
  const t = B.camino || (B.sel >= 0 && B.vista !== 'capas' ? [B.sel] : null); cam.Tt = [0, 0, 0]; if (!t || !B.V) { if (cam.zt === 1.08) cam.zt = 1; despierta(); return; }
  for (const i of t) for (let k = 0; k < 3; k++) cam.Tt[k] += meta[i * 4 + k] / t.length * (chico() ? .25 : .34); if (!chico() && !B.camino && cam.zt === 1) cam.zt = 1.08; despierta();
}
function rota() { const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch); R.set([cy, 0, -sy, -sy * sp, cp, -cy * sp, sy * cp, sp, cy * cp]); }
function pantalla(x, y, z, o, k) {
  x -= cam.T[0]; y -= cam.T[1]; z -= cam.T[2]; const X = R[0] * x + R[1] * y + R[2] * z, Y = R[3] * x + R[4] * y + R[5] * z, Z = R[6] * x + R[7] * y + R[8] * z, w = Math.max(.05, dist - Z), e = FOCAL * alto * .5 / w;
  o[k] = ancho * .5 + cam.ox + OX() + X * e; o[k + 1] = alto * .5 + cam.oy + OY() - Y * e; o[k + 2] = w; o[k + 3] = e;
}

/* ---------- fotograma ---------- */
const lienzo = $('#lienzo'), rot = $('#rotulos'), rc = rot.getContext('2d'), escena = $('#escena');
G = window.AFRLienzo.crear(lienzo);
lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); parado = true; }); lienzo.addEventListener('webglcontextrestored', () => location.reload());
let parado = false, dentroVista = true, corre = false, ultimo = 0, sucio = 0, tFoto = 0, dibTej = 0, arAr = new Float32Array(48), lentos = 0, bien = 0;
const ensucia = () => { sucio = performance.now() + 1600; };
function despierta() { ensucia(); if (!corre && dentroVista && !document.hidden && !parado && !$('#tab-cerebro').hidden) { corre = true; ultimo = -1; requestAnimationFrame(paso); } }
new IntersectionObserver(es => { dentroVista = es[es.length - 1].isIntersecting; despierta(); }).observe(escena);   // si llegan varios avisos juntos, vale el último
document.addEventListener('visibilitychange', despierta);
new ResizeObserver(() => { const r = escena.getBoundingClientRect(); if (!r.width) return; ancho = r.width; alto = r.height; mide(); destino(); despierta(); }).observe(escena);
function mide() { dpr = Math.min(devicePixelRatio || 1, chico() ? 2 : 1.75) * escalaDpr; if (G) G.medir(ancho, alto, dpr); const d = Math.min(devicePixelRatio || 1, 2); rot.width = Math.round(ancho * d); rot.height = Math.round(alto * d); rc.setTransform(d, 0, 0, d, 0, 0); }
/* La hora del fotograma (t) sólo se compara consigo misma: dentro de un marco puede ir segundos por detrás de
   performance.now(), y un tiempo negativo dispara la cámara y deja la escena en negro. */
function paso(t) {
  const ahora = performance.now();
  if (!dentroVista || document.hidden || parado || $('#tab-cerebro').hidden || (RM && ahora > sucio)) { corre = false; return; }
  const bruto = ultimo < 0 ? 16 : t - ultimo, dt = clamp(bruto, 0, 50); ultimo = t; requestAnimationFrame(paso); if (!B.V || !ancho) return;
  /* Si el equipo no llega, baja la resolución del lienzo antes que perder fluidez. */
  if (bruto > 24 && bruto < 200) { if (++lentos > 40 && escalaDpr > .6) { escalaDpr *= .82; lentos = 0; mide(); } } else if (++bien > 90) { lentos = Math.max(0, lentos - 20); bien = 0; }
  if (B.sigue && B.foto < B.fotos.length - 1 && ahora - tFoto > (RM ? 0 : 75)) { tFoto = ahora; ponFoto(RM ? B.fotos.length - 1 : B.foto + 1); if (B.fin && B.foto === B.fotos.length - 1) { B.sigue = false; textoAprende(); if (B.sel >= 0) ondas(); } }
  const k = q => (RM ? 1 : 1 - Math.exp(-dt * q)), v = vista();
  if (!arrastre) {
    if (cam.yt !== null) { cam.yaw += (cam.yt - cam.yaw) * k(.0042); cam.pitch += (cam.pt - cam.pitch) * k(.0042); if (ahora > cam.libre && Math.abs(cam.yt - cam.yaw) < .01) cam.yt = null; }
    else if (!RM && ahora > cam.libre && B.sobre < 0) cam.yaw += v.giro ? dt * .000075 : Math.cos(ahora * .00035) * dt * .00005;
    cam.yaw += cam.vy * dt; cam.vy *= Math.exp(-dt * .004);
  }
  cam.z += (cam.zt - cam.z) * k(.007); for (let i = 0; i < 3; i++) cam.T[i] += (cam.Tt[i] - cam.T[i]) * k(.0048); cam.ox += (cam.px - cam.ox) * k(.02); cam.oy += (cam.py - cam.oy) * k(.02);
  dist = distBase() / cam.z; rota();
  const M = 2 * B.V + HN, f1 = M * 4, f2 = M * 8;
  for (let i = 0; i < M; i++) {
    const a = i * 4, q = k(.0032 + .0026 * ((i * .618) % 1)); for (let j = 0; j < 3; j++) act[a + j] += (meta[a + j] - act[a + j]) * q; act[a + 3] += (meta[a + 3] - act[a + 3]) * k(.006);
    const c = i < B.V ? i : i < B.V + HN ? -1 : i - B.V - HN, co = c < 0 ? [.86, .89, .92] : B.colores[B.vocab[c].area]; pantalla(act[a], act[a + 1], act[a + 2], px, a);
    for (let j = 0; j < 4; j++) datos[a + j] = act[a + j]; for (let j = 0; j < 3; j++) datos[f1 + a + j] = co[j];
    datos[f1 + a + 3] += (foco[i * 2] - datos[f1 + a + 3]) * k(.009); datos[f2 + a] = salto ? salto[i] : 99; datos[f2 + a + 1] += ((i === B.sobre ? 1 : foco[i * 2 + 1]) - datos[f2 + a + 1]) * k(.012); datos[f2 + a + 2] = i === B.sel && !B.oferta ? 1 : 0;
  }
  if (G) {
    dibTej += (v.tejido - dibTej) * k(v.tejido ? .0022 : .006); const quien = B.filtro >= 0 ? B.filtro : B.sel >= 0 && !B.camino && !B.oferta ? B.vocab[B.sel].area : -1;
    B.areas.forEach((_, i) => { const o = i * 4; arAr.set(B.colores[i], o); arAr[o + 3] += ((i === quien ? 1 : 0) - arAr[o + 3]) * k(.006); });
    const cap = B.vista === 'capas' && B.vistas.capas, apaga = B.camino || B.oferta || B.neurona >= 0 ? .55 : 1;
    G.pintar({ fondo: FONDO, acento: ACENTO, tinte: hex(ASP.tejido), R, T: cam.T, cam: [FOCAL * alto / ancho, FOCAL, dist], off: [(cam.ox + OX()) / ancho * 2, -(cam.oy + OY()) / alto * 2], t: RM ? 0 : ahora / 1000 % 5000, onda: RM ? 99 : (ahora - onda0) / 1000, dpr, tejido: dibTej * .62, disperso: (1 - dibTej) * .7, areas: arAr, dendritas: !cap,
      fibras: [cap ? { n: 'cap', seg: 12, curva: .25, haz: 0, grosor: .35, alfa: .75, pulsos: RM ? 0 : 1 } : { n: 'sin', seg: 18, curva: 1, haz: v.haz, grosor: .3, alfa: (chico() ? .8 : .5) * apaga, pulsos: RM ? 0 : 1 }, ...(B.camino && !cap ? [{ n: 'cam', seg: 26, curva: .7, haz: 0, grosor: 1.1, alfa: 1.6, pulsos: 1 }] : [])] });
  }
  rotulos();
}

/* ---------- rótulos: por prioridad y sin pisarse ---------- */
const LETRA = 'Geist, Arial, sans-serif', medidas = new Map(); let previos = new Set();
const mideTxt = (t, f) => { const c = f + t; let m = medidas.get(c); if (m === undefined) { rc.font = f; m = rc.measureText(t).width; medidas.set(c, m); } return m; };
document.fonts?.ready.then(() => { medidas.clear(); despierta(); });
function rotulos() {
  rc.clearRect(0, 0, ancho, alto); const { V } = B, cajas = [], capa = B.vista === 'capas', tmp = [0, 0, 0, 0];
  if (!G) sinGL();
  rc.lineJoin = 'round'; rc.strokeStyle = ASP.fondo; rc.textBaseline = 'alphabetic';
  const libre = b => !cajas.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  for (const m of (B.vistas[B.vista] || {}).marcas || []) {
    let [x, y, z] = m.p; if (gira90()) [x, y] = B.vista === 'tiempo' ? [y - .1, -x + .12] : [y, -x]; pantalla(x, y, z, tmp, 0); const g = chico() ? 13 : 15, f = `600 ${g}px ${LETRA}`, f2 = `400 12px ${LETRA}`, w = Math.max(mideTxt(m.texto, f), m.sub ? mideTxt(m.sub, f2) : 0), X = clamp(tmp[0], w / 2 + 8, ancho - w / 2 - 8);
    rc.textAlign = 'center'; rc.lineWidth = 5; rc.globalAlpha = m.area !== undefined && B.filtro >= 0 && B.filtro !== m.area ? .3 : 1; rc.font = f; rc.strokeText(m.texto, X, tmp[1]); rc.fillStyle = m.area !== undefined ? css(B.colores[m.area]) : ASP.tinta; rc.fillText(m.texto, X, tmp[1]);
    if (m.sub) { rc.font = f2; rc.strokeText(m.sub, X, tmp[1] + 17); rc.fillStyle = ASP.tenue; rc.fillText(m.sub, X, tmp[1] + 17); } cajas.push([X - w / 2 - 6, tmp[1] - 16, X + w / 2 + 6, tmp[1] + (m.sub ? 22 : 6)]);
  }
  rc.globalAlpha = 1; rc.textAlign = 'left';
  const L = [], camSet = B.camino && new Set(B.camino), ofSet = B.oferta && new Set(B.oferta), M = capa ? 2 * V + HN : V, fuerte = camSet || ofSet;
  for (let i = 0; i < M; i++) {
    if (i >= V && i < V + HN) continue; const c = i < V ? i : i - V - HN, vv = foco[i * 2]; if (vv < .3 && i !== B.sobre) continue; if (capa && !(salto && salto[i] < 9) && B.sobre !== i && B.filtro < 0) continue;
    const w = px[i * 4 + 2]; L.push({ i, c, p: (c === B.sel ? 1e4 : 0) + (i === B.sobre ? 2e4 : 0) + (fuerte && fuerte.has(c) ? 5e3 : 0) + foco[i * 2 + 1] * 26 + Math.sqrt(B.vocab[c].notas.length) * 2.4 + (previos.has(i) ? 2 : 0) - (w - dist) * 7 });
  }
  L.sort((a, b) => b.p - a.p); let quedan = Math.round((chico() ? (B.sel < 0 ? 13 : 9) : B.sel < 0 ? 40 : 20) * Math.pow(cam.z, 1.4)) + (fuerte ? 30 : 0); const ahora = new Set();
  for (const { i, c } of L) {
    if (quedan <= 0) break; const a = i * 4, r = act[a + 3] * px[a + 3], gordo = c === B.sel || i === B.sobre || (camSet && camSet.has(c)), cerca = clamp(1.05 - (px[a + 2] - dist) * .5, .35, 1), g = Math.round(gordo ? 14 : 12), f = `${gordo ? 600 : 450} ${g}px ${LETRA}`, t = nom(c), w = mideTxt(t, f);
    let x = px[a] + r + 6; const y = px[a + 1] + 4; if (x + w > ancho - 6) x = px[a] - r - 6 - w; const b = [x - 3, y - g, x + w + 3, y + 5];
    if (x < 4 || y < 14 || y > alto - 6 || (!gordo && !libre(b)) || (!gordo && zonas.some(z => b[0] < z[2] && b[2] > z[0] && b[1] < z[3] && b[3] > z[1]))) continue;
    cajas.push(b); ahora.add(i); quedan--; rc.font = f; rc.lineWidth = 4; rc.globalAlpha = gordo ? 1 : cerca * (foco[i * 2] < .9 ? .55 : 1); rc.strokeText(t, x, y); rc.fillStyle = gordo ? ASP.tinta : ASP.texto; rc.fillText(t, x, y);
  }
  rc.globalAlpha = 1; previos = ahora;
}
let zonas = [];                      // controles que flotan sobre la escena: ahí no se escribe
const mideZonas = () => { const r = escena.getBoundingClientRect(); zonas = $$('.izq>*,.der>*:not([hidden]),.recorrido:not([hidden]),.abajo>*', escena).map(e => { const b = e.getBoundingClientRect(); return [b.left - r.left - 6, b.top - r.top - 6, b.right - r.left + 6, b.bottom - r.top + 6]; }); };
new ResizeObserver(mideZonas).observe(escena);
function sinGL() {                   // sin WebGL2: la misma red con trazos sencillos
  const f = B.fotos[B.foto]; if (f) for (let e = 0; e < f.pesos.length; e++) { const a = f.pares[2 * e] * 4, b = f.pares[2 * e + 1] * 4; rc.globalAlpha = .22 * Math.min(foco[a / 2], foco[b / 2]); rc.strokeStyle = css(colDe(a / 4)); rc.lineWidth = 1; rc.beginPath(); rc.moveTo(px[a], px[a + 1]); rc.lineTo(px[b], px[b + 1]); rc.stroke(); }
  for (let i = 0; i < B.V; i++) { rc.globalAlpha = foco[i * 2]; rc.fillStyle = css(colDe(i)); rc.beginPath(); rc.arc(px[i * 4], px[i * 4 + 1], Math.max(1.5, act[i * 4 + 3] * px[i * 4 + 3]), 0, 7); rc.fill(); } rc.globalAlpha = 1;
}

/* ---------- ratón, dedo y teclado ---------- */
let arrastre = null, pinza = null, armado = !EMBED; const dedos = new Map();
const local = e => { const r = lienzo.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function cercana(x, y, tol = 16) { let m = -1, d = tol; const M = B.vista === 'capas' ? 2 * B.V + HN : B.V; for (let i = 0; i < M; i++) { if (i >= B.V && i < B.V + HN) continue; const q = Math.hypot(px[i * 4] - x, px[i * 4 + 1] - y) - act[i * 4 + 3] * px[i * 4 + 3] + (foco[i * 2] < .3 ? 9 : 0); if (q < d) { d = q; m = i; } } return m; }
const zoom = q => { cam.zt = clamp(cam.zt * q, .5, 5); despierta(); };
lienzo.addEventListener('pointerdown', e => { if (!B.V) return; armado = true; lienzo.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { const [a, b] = [...dedos.values()]; pinza = Math.hypot(a[0] - b[0], a[1] - b[1]); arrastre = null; return; } arrastre = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), mueve: e.shiftKey || e.button === 1 }; });
lienzo.addEventListener('pointermove', e => {
  if (!B.V) return; if (dedos.has(e.pointerId)) dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinza && dedos.size === 2) { const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom(d / Math.max(1, pinza)); cam.z = cam.zt; pinza = d; return; }
  if (arrastre) {
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y, t = performance.now(); cam.libre = t + 3000;
    if (arrastre.mueve) { cam.px += dx; cam.py += dy; } else { cam.yt = null; cam.yaw -= dx * .0062; cam.pitch = clamp(cam.pitch + dy * .005, -1.35, 1.35); cam.vy = -dx * .0062 / Math.max(8, t - arrastre.t); }
    Object.assign(arrastre, { x: e.clientX, y: e.clientY, t }); lienzo.classList.add('arrastra'); despierta(); return;
  }
  if (e.pointerType === 'mouse') { const i = cercana(...local(e)); if (i !== B.sobre) { B.sobre = i; lienzo.style.cursor = i >= 0 ? 'pointer' : ''; despierta(); } }
});
const suelta = e => { dedos.delete(e.pointerId); if (dedos.size < 2) pinza = null; const a = arrastre; arrastre = null; lienzo.classList.remove('arrastra'); return a; };
lienzo.addEventListener('pointerup', e => { const a = suelta(e); if (!a || !B.V) return; if (performance.now() - a.t > 80) cam.vy = 0; if (Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < (e.pointerType === 'touch' ? 10 : 5) && !a.mueve) { const i = cercana(...local(e), e.pointerType === 'touch' ? 26 : 16); if (i >= 0) elige(i < B.V ? i : i - B.V - HN); else limpia(); } });
lienzo.addEventListener('pointercancel', suelta);
lienzo.addEventListener('pointerleave', () => { B.sobre = -1; if (EMBED) armado = false; });
/* La rueda pulsada mueve la escena: sin esto, Windows activa el autodesplazamiento de la página. */
lienzo.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); }); lienzo.addEventListener('auxclick', e => { if (e.button === 1) e.preventDefault(); });
lienzo.addEventListener('wheel', e => { if (!armado && !e.ctrlKey && !e.metaKey) { const h = $('#avisoZoom'); h.classList.add('ver'); clearTimeout(h._t); h._t = setTimeout(() => h.classList.remove('ver'), 1500); return; } e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 24 : 1), -140, 140) * .0013)); }, { passive: false });
$('#zMas').onclick = () => zoom(1.35); $('#zMenos').onclick = () => zoom(1 / 1.35); $('#zCentro').onclick = () => { limpia(); ponVista(B.vista); };
lienzo.addEventListener('keydown', e => { const g = { ArrowLeft: [.16, 0], ArrowRight: [-.16, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (g) { e.preventDefault(); cam.yt = null; cam.libre = performance.now() + 3000; cam.yaw += g[0]; cam.pitch = clamp(cam.pitch + g[1], -1.35, 1.35); despierta(); } });
document.addEventListener('keydown', e => {
  if ($('#tab-cerebro').hidden || e.ctrlKey || e.metaKey || e.altKey) return; const campo = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'radio' && e.target.type !== 'range';
  if (campo) return; if (e.key === '/') { e.preventDefault(); $('#buscar').focus(); } else if (e.key === '+') zoom(1.25); else if (e.key === '-') zoom(.8); else if (e.key === 'Escape') limpia(); else if (/^[1-5]$/.test(e.key)) ponVista(VISTAS[e.key - 1].id);
});

/* ---------- elegir, asociar ---------- */
let cacheAs = { i: -1, l: [] };
function asocia(i) {                 // la predicción de la red para un concepto, de mayor a menor
  const f = B.fin; if (!f) { if (!B.co) return []; const l = []; for (let j = 0; j < B.V; j++) if (B.co[i * B.V + j]) l.push([j, 0]); return l; }
  if (cacheAs.i === i && cacheAs.f === f) return cacheAs.l; const { V } = B, p = new Float32Array(V); let mx = -1e9, z = 0;
  for (let v = 0; v < V; v++) { let s = f.B[v]; for (let k = 0; k < HN; k++) s += f.W[v * HN + k] * f.emb[i * HN + k]; p[v] = s; if (s > mx) mx = s; } for (let v = 0; v < V; v++) { p[v] = Math.exp(p[v] - mx); z += p[v]; }
  const l = [...p.keys()].filter(j => j !== i).map(j => [j, p[j] / z]).sort((a, b) => b[1] - a[1]); cacheAs = { i, f, l }; return l;
}
function elige(i, op = {}) { if (i < 0 || !B.V) return; B.sel = i; B.camino = null; B.oferta = null; B.neurona = -1; if (B.filtro >= 0 && B.vocab[i].area !== B.filtro) { B.filtro = -1; pintaAreas(); } pestana('concepto'); ondas(); enfoca(); pintaPanel(); if (!op.quieto) { aUrl(); if (chico() && !EMBED && !op.sin) asoma(); } }
function limpia() { if (B.sel < 0 && !B.camino && !B.oferta && B.neurona < 0 && B.filtro < 0) return; B.sel = -1; B.camino = null; B.oferta = null; B.neurona = -1; B.filtro = -1; if (cam.zt === 1.08) cam.zt = 1; pintaAreas(); ondas(); enfoca(); pintaPanel(); aUrl(); }
const asoma = () => { const dy = $('.panel').getBoundingClientRect().top - innerHeight * .6; if (dy > 8) scrollBy({ top: dy, behavior: RM ? 'auto' : 'smooth' }); };
function aUrl() { const q = new URLSearchParams(); if (B.sel >= 0) q.set('c', nom(B.sel)); if (B.vista !== 'cerebro') q.set('v', B.vista); try { history.replaceState(null, '', location.pathname + location.search + (q.size ? '#' + q : '')); } catch { /* dentro de algunos marcos no se puede */ } }
let leida = false;
function desdeUrl() { if (leida) return; leida = true; const q = new URLSearchParams(location.hash.slice(1)); if (q.get('v')) ponVista(q.get('v'), true); const i = q.get('c') ? donde(q.get('c')) : -1; if (i >= 0) elige(i, { quieto: true }); }

/* ---------- áreas ---------- */
function pintaAreas() {
  $('#areas').innerHTML = B.areas.map((a, k) => { const n = B.vocab.filter(v => v.area === k).length; return n ? `<button type="button" aria-pressed="${B.filtro === k}" data-k="${k}"><i class="pt" style="background:${css(B.colores[k])}"></i><span>${esc(a.nombre)}</span><b>${n}</b></button>` : ''; }).join(''); mideZonas();
}
$('#areas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k; B.filtro = B.filtro === k ? -1 : k; B.camino = null; B.oferta = null; if (B.sel >= 0 && B.vocab[B.sel].area !== B.filtro) B.sel = -1; $$('#areas button').forEach(x => x.setAttribute('aria-pressed', +x.dataset.k === B.filtro)); ondas(); enfoca(); pintaPanel(); });

/* ---------- buscadores ---------- */
function combo(inp, lista, alElegir) {
  let ops = [], cur = -1; const cierra = () => { lista.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); cur = -1; };
  const marca = () => { [...lista.children].forEach((li, k) => { li.setAttribute('aria-selected', k === cur); if (k === cur) { inp.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } }); };
  const abre = () => {
    const f = N.fold(inp.value.trim()), pun = v => { const n = N.fold(v.nombre); return n === f ? 3 : n.startsWith(f) ? 2 : n.includes(f) ? 1 : 0; }; ops = B.vocab.map((v, i) => [i, f ? pun(v) : 1, v.notas.length]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, f ? 40 : 200).map(x => x[0]);
    lista.innerHTML = ops.length ? ops.map((i, k) => `<li role="option" id="${lista.id}-${k}" data-i="${i}" aria-selected="false">${punto(i)}<span>${esc(nom(i))}</span></li>`).join('') : `<li class="nada">${PRESET ? 'No está en mi CV' : 'Aún no está en tus notas'}</li>`; cur = ops.length && f ? 0 : -1; lista.hidden = false; inp.setAttribute('aria-expanded', 'true'); marca();
  };
  const va = i => { inp.value = inp.id === 'buscar' ? '' : nom(i); cierra(); alElegir(i); };
  inp.addEventListener('focus', abre); inp.addEventListener('click', abre); inp.addEventListener('input', abre); inp.addEventListener('blur', () => setTimeout(cierra, 120));
  inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (lista.hidden) return abre(); cur = clamp(cur + (e.key === 'ArrowDown' ? 1 : -1), 0, ops.length - 1); marca(); } else if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); va(ops[cur]); if (inp.id === 'buscar') inp.blur(); } else if (e.key === 'Escape') { cierra(); inp.blur(); } });
  lista.addEventListener('pointerdown', e => { const li = e.target.closest('[data-i]'); e.preventDefault(); if (li) { va(+li.dataset.i); inp.blur(); } });
}
combo($('#buscar'), $('#lista-buscar'), i => elige(i));

/* ---------- pestañas del panel ---------- */
const PES = ['concepto', 'camino', 'oferta', 'red', 'notas']; let pes = 'concepto';
if (!PRESET) { $('#p-oferta').remove(); $('#c-oferta').remove(); PES.splice(2, 1); }
function pestana(id, foco_) { if (pes !== id) { pes = id; $('#cuerpo').scrollTop = 0; } for (const p of PES) { const b = $('#p-' + p), s = p === id; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; $('#c-' + p).hidden = !s; if (s && foco_) b.focus(); } }
$('.pestanas').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) abrePes(b.id.slice(2)); });
$('.pestanas').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); abrePes(PES[(PES.indexOf(pes) + d + PES.length) % PES.length], true); } });
function abrePes(id, f) {
  pestana(id, f); const antes = B.camino || B.oferta || B.neurona >= 0; if (id !== 'red') B.neurona = -1; if (id !== 'camino') B.camino = null; if (id !== 'oferta') B.oferta = null;
  if (id === 'camino') hazCamino(); else if (id === 'oferta') hazOferta(); else if (antes) { ondas(); enfoca(); } pintaPanel();
}
function pintaPanel() { if (pes === 'concepto') pintaConcepto(); else if (pes === 'red') pintaRed(); else if (pes === 'notas') pintaNotas(); else if (pes === 'camino') pintaEjemplos(); }
const conMarcas = (n, sel) => { const t = B.notas[n].texto.normalize('NFC'); let h = '', u = 0; for (const c of B.porNota[n]) { const i = B.idx.get(c.clave); h += esc(t.slice(u, c.ini)); const s = esc(t.slice(c.ini, c.fin)); h += i === undefined ? s : `<button type="button" class="cita${i === sel ? ' es' : ''}" data-i="${i}">${s}</button>`; u = c.fin; } return h + esc(t.slice(u)); };
$('#cuerpo').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && b.tagName === 'BUTTON') elige(+b.dataset.i, { sin: true }); });
const FLECHA = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5"/></svg>';
function pintaConcepto() {
  const c = $('#c-concepto'), i = B.sel;
  if (i < 0) {
    const a = B.filtro >= 0 ? B.areas[B.filtro] : null, l = a ? B.vocab.map((v, k) => k).filter(k => B.vocab[k].area === B.filtro) : PRESET ? PRESET.picks.map(p => B.idx.get(p)).filter(k => k !== undefined) : B.vocab.slice(0, 8).map((_, k) => k);
    c.innerHTML = `<h2>${a ? esc(a.nombre) : PRESET ? 'Lo que sé y dónde lo he usado' : 'Tu cerebro'}</h2><p class="ayuda">${a ? `${l.length} conocimientos en esta área.` : PRESET ? `Una red neuronal ha leído mis dos CV y ${B.notas.length} notas sobre mi trabajo. Ha aprendido qué va con qué: pulsa un punto o empieza por uno de estos.` : B.V ? 'Pulsa un concepto para ver con qué lo relaciona la red.' : 'Escribe tu primera nota en la pestaña Notas y nacerán las primeras neuronas.'}</p><div class="chips">${l.map(k => `<button type="button" data-i="${k}">${punto(k)}${esc(nom(k))}</button>`).join('')}</div>`; return;
  }
  const v = B.vocab[i], as = asocia(i).slice(0, 8), mx = as[0] ? as[0][1] : 1, url = PRESET && PRESET.enlaces[v.nombre], et = PRESET && v.etapa !== null ? PRESET.etapas[v.etapa] : null;
  c.innerHTML = `<h2 class="nombre">${esc(v.nombre)}</h2><p class="ficha">${punto(i)}${esc(B.areas[v.area].nombre)}${et ? `<span>${et.anio === 'Hoy' ? 'Desde finales de 2026' : 'Desde ' + et.anio}</span>` : ''}</p>
  ${url ? `<a class="btn pleno" href="${url}" target="_blank" rel="noopener">Abrir proyecto ${FLECHA}</a>` : ''}
  <h3>La red lo asocia con</h3>${B.fin ? `<ol class="asocia">${as.map(([j, p]) => `<li><button type="button" data-i="${j}">${punto(j)}<span>${esc(nom(j))}${B.co[i * B.V + j] ? '' : '<em>deducido</em>'}</span><i class="barra-p" style="--p:${(p / mx).toFixed(3)};--c:${css(colDe(j))}"></i><b>${nf(p * 100)} %</b></button></li>`).join('')}</ol>${as.some(([j]) => !B.co[i * B.V + j]) ? '<p class="ayuda">«Deducido»: no aparecen juntos en ninguna nota.</p>' : ''}` : '<p class="ayuda">Aprendiendo…</p>'}
  <h3>Aparece en ${v.notas.length} ${v.notas.length === 1 ? 'nota' : 'notas'}</h3><ul class="notas">${v.notas.slice(0, 6).map(n => `<li>${conMarcas(n, i)}</li>`).join('')}</ul>${v.notas.length > 6 ? '<button type="button" class="enlace" data-notas>Ver todas</button>' : ''}
  <div class="fila"><button type="button" class="btn" data-camino>Buscar un camino desde aquí</button>${EMBED ? '' : '<button type="button" class="btn" data-copia>Copiar enlace</button>'}${PRESET ? '' : '<button type="button" class="btn" data-ignora>Ignorar palabra</button>'}</div>`;
  $('[data-notas]', c)?.addEventListener('click', () => abrePes('notas')); $('[data-camino]', c).onclick = () => { $('#desde').value = v.nombre; $('#hasta').value = ''; abrePes('camino'); $('#hasta').focus(); };
  $('[data-copia]', c)?.addEventListener('click', async () => { aUrl(); try { await navigator.clipboard.writeText(location.href); aviso('Enlace copiado'); } catch { aviso('Copia la dirección de la barra del navegador'); } });
  $('[data-ignora]', c)?.addEventListener('click', () => { B.ignorar.add(v.clave); B.sel = -1; aprender(); guarda(); });
}

/* ---------- camino ---------- */
const EJ = [['Sonido en directo', 'Rust'], ['Kyndryl', 'Claude Code'], ['Mezcla', 'Arquitectura hexagonal']];
function pintaEjemplos() { $('#ejCaminos').innerHTML = PRESET ? EJ.map(([a, b]) => `<button type="button" data-a="${a}" data-b="${b}">${a} a ${b}</button>`).join('') : ''; }
$('#ejCaminos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { $('#desde').value = b.dataset.a; $('#hasta').value = b.dataset.b; hazCamino(); } });
combo($('#desde'), $('#lista-desde'), () => hazCamino()); combo($('#hasta'), $('#lista-hasta'), () => hazCamino());
$('#girar').onclick = () => { [$('#desde').value, $('#hasta').value] = [$('#hasta').value, $('#desde').value]; hazCamino(); };
function hazCamino() {
  const a = donde($('#desde').value), b = donde($('#hasta').value), r = $('#resCamino'); r.innerHTML = '';
  if (a < 0 || b < 0 || a === b || !B.fin) { B.camino = null; if (a >= 0) B.sel = a; if (a === b && a >= 0) r.innerHTML = '<p class="ayuda">Elige dos conocimientos distintos.</p>'; ondas(); enfoca(); return; }
  const peaje = Float32Array.from(B.vocab, v => (B.areas[v.area].lobulo === 'limbico' ? .7 : B.areas[v.area].lobulo === 'nucleo' ? -.12 : .05)), c = N.camino(B.fin.sim, B.co, B.V, a, b, peaje);
  if (!c.length) { B.camino = null; r.innerHTML = '<p class="ayuda">La red no encuentra ningún camino entre los dos.</p>'; ondas(); return; }
  if (B.vista === 'capas') ponVista('cerebro', true); B.sel = -1; B.filtro = -1; pintaAreas(); B.camino = c; if (G) G.fibras('cam', Uint16Array.from(c.slice(1).flatMap((j, k) => [c[k], j])), Float32Array.from(c.slice(1), () => 1), 4);
  r.innerHTML = `<ol class="pasos">${c.map((i, k) => { let por = ''; if (k) { const n = B.vocab[i].notas.filter(x => B.vocab[c[k - 1]].notas.includes(x)).sort((x, y) => B.notas[x].texto.length - B.notas[y].texto.length)[0]; por = `<p>${n === undefined ? 'Relación deducida por la red: no aparecen juntos en ninguna nota.' : esc(B.notas[n].texto)}</p>`; } return `<li>${por}<button type="button" data-i="${i}">${punto(i)}${esc(nom(i))}</button></li>`; }).join('')}</ol>`; ondas(); enfoca();
}

/* ---------- oferta ---------- */
const EJ_OFERTA = 'Desarrollador/a backend Java\n\nBuscamos una persona con experiencia en Java 17 o superior y Spring Boot para trabajar en una arquitectura de microservicios.\n\nPedimos: APIs REST, PostgreSQL, Docker, Git, pruebas unitarias con JUnit y Mockito, CI/CD.\nValoramos: arquitectura hexagonal, Kafka, Kubernetes, React, inglés y metodologías ágiles.';
if (PRESET) { let t; $('#oferta').addEventListener('input', () => { clearTimeout(t); t = setTimeout(hazOferta, 250); }); $('#ofEjemplo').onclick = () => { $('#oferta').value = EJ_OFERTA; hazOferta(); }; $('#ofLimpia').onclick = () => { $('#oferta').value = ''; hazOferta(); $('#oferta').focus(); }; }
function hazOferta() {
  const t = $('#oferta').value, r = $('#resOferta'); $('#ofLimpia').hidden = !t; $('#ofEjemplo').hidden = !!t; if (!t.trim() || !B.V) { B.oferta = null; r.innerHTML = ''; ondas(); enfoca(); return; }
  const { estan, faltan } = N.encajar(t, PRESET, B.idx), ids = estan.map(n => B.idx.get(n)), tot = ids.length + faltan.length; B.sel = -1; B.camino = null; B.filtro = -1; B.oferta = ids.length ? ids : null; pintaAreas(); ondas(); enfoca();
  if (!tot) { r.innerHTML = '<p class="ayuda">No reconozco ninguna tecnología en el texto. Prueba a pegar la lista de requisitos.</p>'; return; }
  const prueba = i => { const s = new Set(); for (const n of B.vocab[i].notas) for (const j of B.notaIdx[n]) if (B.areas[B.vocab[j].area].lobulo === 'nucleo') s.add(j); return [...s].slice(0, 3); };
  r.innerHTML = `<p class="cuenta"><b>${ids.length}</b> de ${tot} requisitos que reconozco están en mi CV</p>${ids.length ? `<h3>Está en mi CV</h3><ul class="encaja">${ids.map(i => { const p = prueba(i); return `<li><button type="button" data-i="${i}">${punto(i)}${esc(nom(i))}</button>${p.length ? `<span>${p.map(j => esc(nom(j))).join(', ')}</span>` : ''}</li>`; }).join('')}</ul>` : ''}${faltan.length ? `<h3>No está en mi CV</h3><ul class="encaja">${faltan.map(f => `<li><strong>${esc(f.nombre)}</strong>${f.cerca ? `<span>Lo más cercano: ${esc(f.cerca)}</span>` : ''}</li>`).join('')}</ul>` : ''}<p class="ayuda">Sólo compara nombres de tecnologías y conocimientos. Lo demás, mejor <a href="mailto:info@pedrogomez.dev">hablarlo</a>.</p>`;
}

/* ---------- la red por dentro ---------- */
const activan = k => [...Array(B.V).keys()].sort((a, b) => B.fin.emb[b * HN + k] - B.fin.emb[a * HN + k]);
function pintaRed() {
  const c = $('#c-red'), f = B.fin; if (!f) { c.innerHTML = '<h2>La red por dentro</h2><p class="ayuda">Aprendiendo…</p>'; return; }
  const h = f.hist, mx = h[0], mn = f.suelo * .96, X = i => i / (h.length - 1) * 300, Y = v => 84 - (v - mn) / (mx - mn) * 78, am = Math.max(...f.abl), oc = [];
  for (let i = 0; i < B.V; i++) for (let j = i + 1; j < B.V; j++) if (!B.co[i * B.V + j] && f.sim[i * B.V + j] > .5) oc.push([i, j, f.sim[i * B.V + j]]); oc.sort((a, b) => b[2] - a[2]);
  c.innerHTML = `<h2>La red por dentro</h2><p class="ayuda">Ha aprendido en ${nf(f.ms / 1000, 2)} s y ${f.ep} épocas, en este navegador y sin librerías.</p>
  <figure class="curva"><svg viewBox="0 0 300 90" preserveAspectRatio="none" role="img" aria-label="El error baja de ${nf(mx, 2)} a ${nf(f.error, 2)}"><line x1="0" x2="300" y1="${Y(f.suelo)}" y2="${Y(f.suelo)}"/><polyline points="${h.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}"/></svg><figcaption><span>Error: de ${nf(mx, 2)} a ${nf(f.error, 2)}</span><span>Mínimo posible: ${nf(f.suelo, 2)}</span></figcaption></figure>
  <h3>Neuronas internas</h3><p class="ayuda">Cada concepto es una mezcla de estas 32. La altura es cuánto empeora la red si se apaga esa neurona. Pulsa una para ver qué la activa.</p>
  <div class="ocultas" role="group" aria-label="Neuronas internas">${[...f.abl].map((a, k) => `<button type="button" data-k="${k}" aria-pressed="${B.neurona === k}" aria-label="Neurona ${k + 1}: sin ella el error sube ${nf(a, 2)}"><i style="--p:${Math.max(.04, a / am).toFixed(3)}"></i></button>`).join('')}</div>
  <div id="deNeurona" aria-live="polite">${B.neurona >= 0 ? `<p class="ayuda">Neurona ${B.neurona + 1}. Sin ella, el error sube ${nf(f.abl[B.neurona], 2)}. La activan:</p><div class="chips">${activan(B.neurona).slice(0, 8).map(i => `<button type="button" data-i="${i}">${punto(i)}${esc(nom(i))}</button>`).join('')}</div>` : ''}</div>
  <h3>Relaciones que ha deducido</h3><p class="ayuda">Conceptos que representa casi igual aunque nunca aparecen en la misma nota.</p><ul class="pares">${oc.slice(0, 7).map(([i, j, s]) => `<li><button type="button" data-i="${i}">${esc(nom(i))}</button><button type="button" data-i="${j}">${esc(nom(j))}</button><b>${nf(s * 100)} %</b></li>`).join('') || '<li class="ayuda">Ninguna todavía.</li>'}</ul>
  <div class="fila"><button type="button" class="btn" id="reaprende">Aprender desde cero</button></div>`;
  $('#reaprende').onclick = () => { ponVista('libre'); aprender((Math.random() * 1e9) | 0); };
}
$('#c-red').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = +b.dataset.k; B.neurona = B.neurona === k ? -1 : k; B.sel = -1; ondas(); enfoca(); pintaRed(); $(`#c-red [data-k="${k}"]`).focus(); });

/* ---------- línea de aprendizaje ---------- */
const rango = $('#aprRango');
function textoAprende() { const f = B.fotos[B.foto]; if (!f) return; rango.max = B.fotos.length - 1; rango.value = B.foto; const u = B.fin && B.foto === B.fotos.length - 1; $('#aprTxt').textContent = f.ep === 0 ? 'Antes de aprender' : u ? `Aprendido en ${nf(B.fin.ms / 1000, 2)} s` : `Época ${f.ep}, error ${nf(f.error, 2)}`; rango.setAttribute('aria-valuetext', $('#aprTxt').textContent); rango.style.setProperty('--v', B.fotos.length > 1 ? B.foto / (B.fotos.length - 1) : 0); }
rango.addEventListener('input', () => { B.sigue = false; ponFoto(+rango.value); });
$('#aprPlay').onclick = () => { if (!B.fotos.length) return; if (B.vista !== 'libre') ponVista('libre'); B.foto = 0; B.sigue = true; ponFoto(0); };

/* ---------- notas ---------- */
function pintaNotas() {
  const c = $('#c-notas'), propio = !PRESET, l = B.notas.map((_, k) => k).filter(k => B.sel < 0 || B.notaIdx[k]?.includes(B.sel)).reverse();
  c.innerHTML = `${propio ? `<h2>Tus notas</h2><p class="ayuda">Cada nota es un recuerdo y sus palabras importantes se vuelven conceptos. Para uno de varias palabras usa comillas.</p><label class="oculto" for="nueva">Nueva nota</label><textarea id="nueva" rows="4" placeholder="Escribe algo que sepas o que estés aprendiendo"></textarea><div class="fila"><button type="button" class="btn pleno" id="guardaNota">Guardar nota</button><button type="button" class="btn" id="exporta">Exportar</button><label class="btn" for="importa">Importar</label><input type="file" id="importa" accept=".json,application/json" class="oculto"></div><p class="ayuda">Se guardan sólo en este navegador.${B.ignorar.size ? ` <button type="button" class="enlace" id="restaura">Restaurar ${B.ignorar.size} palabras ignoradas</button>` : ''}</p>` : `<h2>${B.sel >= 0 ? esc(nom(B.sel)) + ' en mis notas' : 'Lo que ha leído la red'}</h2><p class="ayuda">${l.length} notas de mis CV y mis proyectos.</p>`}
  <ul class="notas">${l.map(k => `<li>${conMarcasSeguras(k)}${propio ? `<button type="button" class="quita" data-quita="${k}" aria-label="Borrar nota"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/></svg></button>` : ''}</li>`).join('')}</ul>`;
  if (!propio) return; const ta = $('#nueva'), mete = () => { const t = ta.value.trim(); if (t.length < 3) return aviso('Escribe algo un poco más largo'); B.notas.push({ id: Date.now().toString(36), texto: t, t: Date.now() }); B.sel = -1; guarda(); aprender(); pintaNotas(); $('#nueva').focus(); };
  $('#guardaNota').onclick = mete; ta.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); mete(); } }; $('#exporta').onclick = exporta; $('#importa').onchange = importa; $('#restaura')?.addEventListener('click', () => { B.ignorar.clear(); guarda(); aprender(); });
  $$('[data-quita]', c).forEach(b => { b.onclick = () => { const [n] = B.notas.splice(+b.dataset.quita, 1); B.sel = -1; if (!n.demo) guarda(); aprender(); pintaNotas(); }; });
}
const conMarcasSeguras = k => (B.porNota[k] && B.porNota.length === B.notas.length ? conMarcas(k, B.sel) : esc(B.notas[k].texto));
const propias = () => B.notas.filter(n => !n.demo).map(n => ({ id: n.id, text: n.texto, t: n.t }));
const lee = l => (Array.isArray(l) ? l : []).filter(n => n && typeof n.text === 'string' && n.text.trim()).map(n => ({ id: String(n.id || Math.random().toString(36).slice(2)), texto: n.text.slice(0, 2000), t: +n.t || Date.now() }));
function guarda() { if (PRESET) return; try { localStorage.setItem('afr-mind-cerebro', JSON.stringify({ notes: propias(), ignore: [...B.ignorar], updated: Date.now() })); } catch { aviso('No se pudo guardar. Usa Exportar para no perder tus notas.'); } }
function exporta() { const p = propias(); if (!p.length) return aviso('Todavía no tienes notas propias que exportar'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ format: 'afr-mind-cerebro', version: 1, exported: new Date().toISOString(), notes: p, ignore: [...B.ignorar], concepts: B.vocab.map(v => ({ concept: v.nombre, notes: v.notas.length })) }, null, 1)], { type: 'application/json' })); a.download = 'mi-cerebro-afr-mind.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
async function importa(e) { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const d = JSON.parse(await f.text()), l = lee(Array.isArray(d) ? d : d.notes), hay = new Set(B.notas.map(n => n.texto.trim())), nuevas = l.filter(n => !hay.has(n.texto.trim())); if (!l.length) return aviso('Ese archivo no tiene notas'); (Array.isArray(d.ignore) ? d.ignore : []).forEach(k => B.ignorar.add(String(k))); B.notas = B.notas.filter(n => !n.demo).concat(nuevas); guarda(); aprender(); pintaNotas(); aviso(`${nuevas.length} ${nuevas.length === 1 ? 'nota importada' : 'notas importadas'}`); } catch { aviso('No pude leer ese archivo. Tiene que ser un JSON exportado desde aquí.'); } }

/* ---------- recorrido ---------- */
const cuantos = () => B.vocab.length;
const PASOS = [
  { v: 'cerebro', t: 'Esto es mi CV', x: () => `${cuantos()} conocimientos y proyectos, cada uno en el lóbulo que le toca: el sonido en el temporal, lo visual en el occipital y las pruebas en el cerebelo.` },
  { v: 'tiempo', c: 'AFRX Studios', t: 'Empecé grabando música', x: () => 'De 2019 a 2024 trabajé en audio. Después vinieron DAM, el máster y Kyndryl, y casi todo lo que hoy uso en producción es de 2026.' },
  { v: 'cerebro', c: 'Arquitectura hexagonal', t: 'Java con dominio limpio', x: () => 'PayAF, BookAF y SagaAF comparten arquitectura hexagonal y suman 1.153 pruebas. Las tres se pueden probar en vivo.' },
  { v: 'cerebro', c: 'IA agéntica', t: 'Agentes con criterio', x: () => 'Trabajo con un orquestador que planifica, un subagente que implementa y un tester que aprueba o rechaza cada tarea.' },
  { v: 'areas', p: ['FL Studio', 'Rust'], t: 'Las dos mitades se tocan', x: () => 'De FL Studio a Rust hay un paso: AF Studio, mi propio programa de grabación, con los efectos en WebAssembly.' },
  { v: 'capas', c: 'Java', t: 'Y esta es la red de verdad', x: () => 'Entra un concepto, se enciende una mezcla de 32 neuronas y sale lo que la red espera encontrar a su lado.' },
  { v: 'cerebro', o: 1, t: '¿Buscas a alguien?', x: () => 'Pega tu oferta en el panel y se iluminará lo que ya he usado. También te digo lo que no está en mi CV.' }
];
let rec = -1;
function vaRec(k) {
  rec = k; const r = $('#recorrido'); if (k < 0 || k >= PASOS.length) { rec = -1; r.hidden = true; $('#abrirRecorrido').hidden = false; mideZonas(); return; }
  const p = PASOS[k]; r.hidden = false; $('#abrirRecorrido').hidden = true; $('#recCuenta').textContent = `${k + 1} de ${PASOS.length}`; $('#recTitulo').textContent = p.t; $('#recTexto').textContent = p.x(); $('#recAtras').disabled = !k; $('#recSigue').textContent = k === PASOS.length - 1 ? 'Terminar' : 'Siguiente';
  limpia(); ponVista(p.v, true); if (p.c) elige(donde(p.c), { sin: true }); else if (p.p) { [$('#desde').value, $('#hasta').value] = p.p; abrePes('camino'); } else if (p.o) abrePes('oferta'); else abrePes('concepto'); mideZonas();
}
$('#abrirRecorrido').onclick = () => { vaRec(0); $('#recSigue').focus(); }; $('#recSigue').onclick = () => vaRec(rec + 1); $('#recAtras').onclick = () => vaRec(rec - 1); $('#recCierra').onclick = () => { vaRec(-1); $('#abrirRecorrido').focus(); };
if (!PRESET) $('#abrirRecorrido').remove();

/* ---------- secciones: cerebro y manual ---------- */
let guia = null;
function carga(src) { return new Promise((si, no) => { if (window.AFRGuia) return si(); const s = document.createElement('script'); s.src = src + VER; s.onload = si; s.onerror = no; document.head.append(s); }); }
async function seccion(id) {
  const g = id === 'guia'; $('#tab-cerebro').hidden = g; $('#tab-guia').hidden = !g; $$('.secciones [data-ir]').forEach(b => (b.dataset.ir === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  if (g) { try { history.replaceState(null, '', location.pathname + location.search + '#guia'); } catch { /* marco */ } try { guia ||= carga('guia.js'); await guia; if (!$('#tab-guia').hidden) window.AFRGuia.activar(); } catch { guia = null; aviso('No se pudo cargar el manual. Inténtalo de nuevo.'); } } else { window.AFRGuia?.parar(); aUrl(); despierta(); }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) seccion(b.dataset.ir); });

/* ---------- arranque ---------- */
if (PRESET) B.notas = PRESET.notas.map(([texto, etapa], k) => ({ id: 'p' + k, texto, etapa, demo: true }));
else {
  $('#deQuien').textContent = 'Tu cerebro'; const m = $('#crearMio'); m.textContent = 'Volver al de Pedro'; m.href = location.pathname; let d = null; try { d = JSON.parse(localStorage.getItem('afr-mind-cerebro')); } catch { /* nada guardado */ }
  B.notas = d ? lee(d.notes) : []; (d && Array.isArray(d.ignore) ? d.ignore : []).forEach(k => B.ignorar.add(String(k)));
  if (!B.notas.length) B.notas = ['Una "red neuronal" aprende ajustando pesos con backpropagation', 'Entrenar un modelo es buscar los pesos con menos error', 'La interpretabilidad intenta abrir la "caja negra" de la "red neuronal"', 'El diseño editorial combina tipografía, color y contraste', 'La tipografía y el contraste dan identidad a una web', 'Python y Java son la base del backend y de las APIs', 'Una API conecta datos, backend y producto', 'Un portfolio enseña proyectos, código y diseño'].map((texto, k) => ({ id: 'demo' + k, texto, demo: true }));
  pestana('notas');
}
if (EMBED) { const a = $('#abrirCompleto'); a.hidden = false; a.href = location.pathname; }
else if (location.hash === '#guia') seccion('guia');
{ const r = escena.getBoundingClientRect(); ancho = r.width || 1; alto = r.height || 1; mide(); }
pintaPanel(); aprender(); window.AFR = { B, cam, elige, ponVista, G: () => G };
})();
