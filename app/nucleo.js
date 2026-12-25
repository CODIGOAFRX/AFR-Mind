/* AFR-MIND · núcleo: leer notas, aprender y colocar los conceptos.
   Sin DOM ni dependencias: lo usan el Worker, la página y las pruebas de Node. */
(g => {
'use strict';
const HN = 32;                       // neuronas ocultas
const MAXV = 420;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ---------- azar con semilla: la misma semilla da siempre la misma red ---------- */
function azar(semilla) {
  let s = semilla >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  u.normal = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  return u;
}

/* ---------- texto → conceptos ---------- */
const fold = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
/* Quita acentos letra a letra para que las posiciones del texto original sigan valiendo. */
const foldPos = t => Array.from(t.normalize('NFC')).map(c => { const f = fold(c); return f.length === c.length ? f : c; }).join('');
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* Vocabulario cerrado: sólo cuentan los conceptos declarados y sus alias. Gana siempre el más largo. */
function lector(entradas) {
  const mapa = new Map();
  for (const { nombre, alias } of entradas) for (const a of [nombre, ...alias]) mapa.set(foldPos(a), nombre);
  const re = new RegExp('(?<![\\p{L}\\p{N}])(?:' + [...mapa.keys()].sort((a, b) => b.length - a.length).map(reEsc).join('|') + ')(?![\\p{L}\\p{N}+#])', 'gu');
  return texto => {
    const out = [], t = texto.normalize('NFC');
    for (const m of foldPos(t).matchAll(re)) out.push({ clave: mapa.get(m[0]), ini: m.index, fin: m.index + m[0].length });
    return out;
  };
}
const partir = s => { const [nombre, ...alias] = s.split('|'); return { nombre, alias }; };

/* Vocabulario abierto (cerebro personal): cada palabra con significado es un concepto. */
const STOP = new Set(('a al algo alguna algunas alguno algunos ante antes aqui asi aun bajo bien cada casi como con contra cual cuales cuando de del desde donde dos durante el ella ellas ello ellos en entre era eran eres es esa esas ese eso esos esta estaba estan estar estas este esto estos fue fueron ha haber habia han has hasta hay hace hacen hacer hecho he la las le les lo los mas me mi mia mis mismo mucha muchas mucho muchos muy nada ni ninguna ninguno no nos nosotros nuestra nuestro o os otra otras otro otros para pero poco por porque pues puede pueden que quien quienes se sea sean segun ser si sido siempre sin sino sobre sola solo son soy su sus tal tambien tan tanto te tener tengo tiene tienen toda todas todo todos tras tu tus un una unas uno unos usa usan usar uso vez y ya yo cosa cosas forma parte manera cuanto mientras luego entonces aunque ademas permite permiten igual represente representa representan parece parecen parecido combina combinan revela revelan entiende entienden genera generan conecta conectan sirve sirven nace nacen dan da detectan detecta preocupa abre abren aprende aprenden importan importa apagar varios varias simples nadie intenta ocurre hacia dia gran grandes real reales fuera primer importante nivel ejemplos temas personas interes the and of to in is it for on with this that are be as was or an by from at').split(' '));
function lectorAbierto(ignorar) {
  return texto => {
    const out = [], re = /["“«]([^"”»\n]{2,40})["”»]|([\p{L}\p{N}][\p{L}\p{N}'’-]*)/gu; let m;
    while ((m = re.exec(texto))) {
      const q = !!m[1], bruto = (m[1] || m[2]).trim(), clave = fold(bruto);
      if (!q && (clave.length < 3 || STOP.has(clave) || /^\d+$/.test(clave))) continue;
      if (ignorar.has(clave)) continue;
      out.push({ clave, bruto, ini: m.index, fin: m.index + m[0].length });
    }
    return out;
  };
}

/* ---------- corpus: conceptos, notas y coincidencias ---------- */
function corpus({ notas, preset, ignorar }) {
  const V0 = new Map(), textos = notas.map(n => n.texto);
  let leer;
  if (preset) {
    const entradas = Object.values(preset.conceptos).flat().map(partir);
    leer = lector(entradas);
  } else leer = lectorAbierto(ignorar || new Set());
  const porNota = textos.map(leer);
  if (!preset) {                     // plurales sencillos: «redes» cuenta como «red»
    const hay = new Set(porNota.flat().map(c => c.clave));
    const canon = k => (k.endsWith('es') && hay.has(k.slice(0, -2)) ? k.slice(0, -2) : k.endsWith('s') && hay.has(k.slice(0, -1)) ? k.slice(0, -1) : k);
    for (const cs of porNota) for (const c of cs) c.clave = canon(c.clave);
  }
  porNota.forEach((cs, ni) => { for (const c of cs) { let v = V0.get(c.clave); if (!v) V0.set(c.clave, v = { clave: c.clave, nombre: preset ? c.clave : c.bruto, notas: [] }); if (v.notas[v.notas.length - 1] !== ni) v.notas.push(ni); } });
  const vocab = [...V0.values()].sort((a, b) => b.notas.length - a.notas.length || a.clave.localeCompare(b.clave)).slice(0, MAXV);
  const idx = new Map(vocab.map((v, i) => [v.clave, i])), V = vocab.length;
  const notaIdx = porNota.map(cs => [...new Set(cs.map(c => idx.get(c.clave)).filter(i => i !== undefined))]);
  const co = new Uint16Array(V * V);
  for (const ix of notaIdx) for (const a of ix) for (const b of ix) if (a !== b) co[a * V + b]++;
  let areas;
  if (preset) {
    areas = preset.areas;
    const de = new Map(); areas.forEach((a, k) => preset.conceptos[a.id].forEach(s => de.set(partir(s).nombre, k)));
    for (const v of vocab) v.area = de.get(v.clave);
  } else areas = comunidades(vocab, co);
  for (const v of vocab) {           // primera etapa con nota fechada
    v.etapa = null; for (const n of v.notas) { const e = notas[n].etapa; if (e != null && (v.etapa === null || e < v.etapa)) v.etapa = e; }
  }
  return { vocab, idx, notaIdx, porNota, co, areas, V };
}
const PALETA = ['#5b9dff', '#ffd24a', '#4fd6a0', '#ff9a4d', '#ff6b61', '#b48cff', '#ff7fc4', '#9fb0b8'];
const LOBULOS = ['frontal', 'occipital', 'cerebelo', 'parietal', 'prefrontal', 'parietal-inferior', 'temporal', 'limbico'];
/* Sin áreas declaradas, los grupos salen de las propias notas: propagación de etiquetas. */
function comunidades(vocab, co) {
  const V = vocab.length, et = vocab.map((_, i) => i);
  for (let vuelta = 0; vuelta < 12; vuelta++) for (let i = 0; i < V; i++) {
    const w = new Map(); let mejor = et[i], m = 0;
    for (let j = 0; j < V; j++) if (co[i * V + j]) { const s = (w.get(et[j]) || 0) + co[i * V + j]; w.set(et[j], s); if (s > m) { m = s; mejor = et[j]; } }
    et[i] = mejor;
  }
  const tam = new Map(); et.forEach(e => tam.set(e, (tam.get(e) || 0) + 1));
  const top = [...tam].sort((a, b) => b[1] - a[1]).slice(0, 7).map(x => x[0]);
  const areas = top.map((e, k) => ({ id: 'g' + k, nombre: vocab[et.indexOf(e)].nombre, color: PALETA[k], lobulo: LOBULOS[k] }));
  if (tam.size > 7) areas.push({ id: 'resto', nombre: 'Otras ideas', color: PALETA[7], lobulo: LOBULOS[7] });
  vocab.forEach((v, i) => { const k = top.indexOf(et[i]); v.area = k < 0 ? areas.length - 1 : k; });
  return areas;
}

/* ---------- la red: concepto → 32 neuronas tanh → softmax sobre todos los conceptos ----------
   Cada concepto aprende de una vez la distribución completa de los que aparecen con él, en vez de
   ir pareja a pareja: es el mismo error con una fracción de las operaciones. Optimizador Adam. */
class Red {
  constructor(V, semilla) {
    const r = azar(semilla); this.V = V; this.t = 0;
    this.E = new Float32Array(V * HN); this.W = new Float32Array(V * HN); this.B = new Float32Array(V);
    for (let k = 0; k < V * HN; k++) { this.E[k] = r.normal() * 0.35; this.W[k] = r.normal() * 0.1; }
    this.h = new Float32Array(HN); this.p = new Float32Array(V); this.dh = new Float32Array(HN);
    this.gW = new Float32Array(V * HN); this.gB = new Float32Array(V);
    this.mE = new Float32Array(V * HN); this.vE = new Float32Array(V * HN); this.mW = new Float32Array(V * HN); this.vW = new Float32Array(V * HN); this.mB = new Float32Array(V); this.vB = new Float32Array(V);
    this.azar = r; this.orden = Int32Array.from({ length: V }, (_, i) => i);
  }
  adelante(a, sin = -1) {
    const { V, E, W, B, h, p } = this, ao = a * HN; let mx = -Infinity, z = 0;
    for (let k = 0; k < HN; k++) h[k] = k === sin ? 0 : Math.tanh(E[ao + k]);
    for (let v = 0, o = 0; v < V; v++, o += HN) {
      let s = B[v];
      for (let k = 0; k < HN; k += 4) s += W[o + k] * h[k] + W[o + k + 1] * h[k + 1] + W[o + k + 2] * h[k + 2] + W[o + k + 3] * h[k + 3];
      p[v] = s; if (s > mx) mx = s;
    }
    for (let v = 0; v < V; v++) { const e = Math.exp(p[v] - mx); p[v] = e; z += e; }
    z = 1 / z; for (let v = 0; v < V; v++) p[v] *= z;
    return p;
  }
  epoca(datos, lr, lote) {
    const { V, E, W, B, h, p, dh, gW, gB, orden } = this, { filas, total } = datos;
    for (let i = V - 1; i > 0; i--) { const j = (this.azar() * (i + 1)) | 0, t = orden[i]; orden[i] = orden[j]; orden[j] = t; }
    let error = 0; const media = total / V;
    for (let ini = 0; ini < V; ini += lote) {
      const fin = Math.min(V, ini + lote), esc = 1 / ((fin - ini) * media); this.t++;
      const c1 = 1 - Math.pow(0.9, this.t), c2 = 1 - Math.pow(0.999, this.t);
      for (let q = ini; q < fin; q++) {
        const a = orden[q], { con, n } = filas[a]; if (!n) continue;
        this.adelante(a);
        for (let k = 0; k < con.length; k += 2) error -= con[k + 1] * Math.log(Math.max(p[con[k]], 1e-9));
        for (let v = 0; v < V; v++) p[v] *= n;
        for (let k = 0; k < con.length; k += 2) p[con[k]] -= con[k + 1];
        for (let v = 0, o = 0; v < V; v++, o += HN) { const gr = p[v] * esc; gB[v] += gr; for (let k = 0; k < HN; k++) { dh[k] += W[o + k] * gr; gW[o + k] += gr * h[k]; } }
        const ao = a * HN;           // cada concepto sale una vez por época: su entrada se actualiza aquí
        for (let k = 0; k < HN; k++) {
          const i = ao + k, gr = dh[k] * (1 - h[k] * h[k]); dh[k] = 0;
          this.mE[i] = 0.9 * this.mE[i] + 0.1 * gr; this.vE[i] = 0.99 * this.vE[i] + 0.01 * gr * gr;
          E[i] -= 2 * lr * this.mE[i] / (Math.sqrt(this.vE[i]) + 1e-6);
        }
      }
      const { mW, vW, mB, vB } = this, a1 = lr / c1, i2 = 1 / c2;
      for (let i = 0; i < gW.length; i++) { const x = gW[i]; gW[i] = 0; mW[i] = 0.9 * mW[i] + 0.1 * x; vW[i] = 0.999 * vW[i] + 0.001 * x * x; W[i] -= a1 * mW[i] / (Math.sqrt(vW[i] * i2) + 1e-7); }
      for (let i = 0; i < V; i++) { const x = gB[i]; gB[i] = 0; mB[i] = 0.9 * mB[i] + 0.1 * x; vB[i] = 0.999 * vB[i] + 0.001 * x * x; B[i] -= a1 * mB[i] / (Math.sqrt(vB[i] * i2) + 1e-7); }
    }
    return error / total;
  }
  error(datos, sin = -1) {
    let e = 0; datos.filas.forEach(({ con, n }, a) => { if (!n) return; const p = this.adelante(a, sin); for (let k = 0; k < con.length; k += 2) e -= con[k + 1] * Math.log(Math.max(p[con[k]], 1e-9)); });
    return e / datos.total;
  }
}
/* Filas dispersas: con qué aparece cada concepto y cuántas veces. «suelo» es el mínimo error posible. */
function preparar(co, V) {
  const filas = []; let total = 0, suelo = 0;
  for (let a = 0; a < V; a++) { const con = []; let n = 0; for (let b = 0; b < V; b++) if (co[a * V + b]) { con.push(b, co[a * V + b]); n += co[a * V + b]; } for (let k = 1; k < con.length; k += 2) suelo -= con[k] * Math.log(con[k] / n); filas.push({ con, n }); total += n; }
  return { filas, total: total || 1, suelo: suelo / (total || 1) };
}

/* ---------- geometría de lo aprendido ---------- */
function representar(E, V) {
  const emb = new Float32Array(V * HN), sim = new Float32Array(V * V), nrm = new Float32Array(V);
  for (let i = 0; i < V; i++) { let s = 0; for (let k = 0; k < HN; k++) { const v = Math.tanh(E[i * HN + k]); emb[i * HN + k] = v; s += v * v; } nrm[i] = 1 / (Math.sqrt(s) || 1); }
  for (let i = 0; i < V; i++) for (let j = i + 1; j < V; j++) { let s = 0; const a = i * HN, b = j * HN; for (let k = 0; k < HN; k += 4) s += emb[a + k] * emb[b + k] + emb[a + k + 1] * emb[b + k + 1] + emb[a + k + 2] * emb[b + k + 2] + emb[a + k + 3] * emb[b + k + 3]; sim[i * V + j] = sim[j * V + i] = s * nrm[i] * nrm[j]; }
  return { emb, sim };
}
/* Sinapsis: los vecinos más parecidos de cada concepto. */
function sinapsis(sim, V, vecinos = 5, umbral = 0.34) {
  const vistas = new Set(), pares = [], pesos = [];
  for (let i = 0; i < V; i++) {
    const mejores = [];
    for (let j = 0; j < V; j++) { const s = sim[i * V + j]; if (j === i || s < umbral) continue; let k = mejores.length; while (k > 0 && mejores[k - 1][1] < s) k--; if (k < vecinos) { mejores.splice(k, 0, [j, s]); if (mejores.length > vecinos) mejores.pop(); } }
    for (const [j, s] of mejores) { const c = i < j ? i * V + j : j * V + i; if (vistas.has(c)) continue; vistas.add(c); pares.push(Math.min(i, j), Math.max(i, j)); pesos.push(s); }
  }
  return { pares: Uint16Array.from(pares), pesos: Float32Array.from(pesos) };
}

/* ---------- disposiciones ---------- */
/* Lo que aprendió la red, sin ayuda: los parecidos se atraen y todos se repelen. */
class Libre {
  constructor(V, semilla) { const r = azar(semilla); this.V = V; this.p = Float32Array.from({ length: V * 3 }, () => r.normal() * 0.5); this.v = new Float32Array(V * 3); }
  pasos(sim, n) {
    const { V, p, v } = this;
    for (let it = 0; it < n; it++) {
      for (let i = 0; i < V; i++) {
        const a = i * 3; let fx = -p[a] * 0.006, fy = -p[a + 1] * 0.006, fz = -p[a + 2] * 0.006; const o = i * V;
        for (let j = 0, b = 0; j < V; j++, b += 3) { if (j === i) continue; const dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2], d2 = dx * dx + dy * dy + dz * dz + 0.004, s = sim[o + j]; let f = Math.min(0.02, 0.0016 / d2) / Math.sqrt(d2); if (s > 0.3) f -= 0.05 * (s - 0.3); fx += dx * f; fy += dy * f; fz += dz * f; }
        v[a] = clamp((v[a] + fx) * 0.82, -0.05, 0.05); v[a + 1] = clamp((v[a + 1] + fy) * 0.82, -0.05, 0.05); v[a + 2] = clamp((v[a + 2] + fz) * 0.82, -0.05, 0.05);
      }
      for (let k = 0; k < V * 3; k++) p[k] += v[k];
    }
  }
  /* Copia centrada y a escala 1, para que la cámara no tenga que perseguirla. */
  foto() {
    const { V, p } = this, o = new Float32Array(V * 3), c = [0, 0, 0]; let r = 0;
    for (let k = 0; k < V * 3; k++) c[k % 3] += p[k] / V;
    for (let k = 0; k < V * 3; k++) { o[k] = p[k] - c[k % 3]; r += o[k] * o[k]; }
    r = 0.72 / (Math.sqrt(r / V) || 1); for (let k = 0; k < V * 3; k++) o[k] *= r; return o;
  }
}
/* Anatomía. x: izquierda-derecha, y: arriba, z: hacia la frente. Cada área ocupa el lóbulo que en un
   cerebro real hace algo parecido: el sonido en el temporal, la vista en el occipital. */
const LOBULO = {
  frontal: [0.36, 0.34, 0.5, 0.3], prefrontal: [0.26, 0.02, 0.84, 0.2], parietal: [0.36, 0.52, -0.16, 0.28], 'parietal-inferior': [0.5, 0.2, -0.4, 0.22],
  occipital: [0.3, 0.12, -0.8, 0.22], temporal: [0.6, -0.24, 0.16, 0.2], cerebelo: [0.27, -0.33, -0.65, 0.2], nucleo: [0.17, 0.1, 0.05, 0.34], limbico: [0.2, -0.14, -0.14, 0.24]
};
function dentro(p, a) {              // mantiene el punto dentro del cerebro y fuera de la cisura
  const lado = p[a] < 0 ? -1 : 1; let x = Math.max(0.05, Math.abs(p[a])), y = p[a + 1], z = p[a + 2];
  if (y < -0.16 && z < -0.36) { const d = Math.hypot((x - 0.26) / 0.34, (y + 0.34) / 0.21, (z + 0.66) / 0.31); if (d > 0.9) { const k = 0.9 / d; x = 0.26 + (x - 0.26) * k; y = -0.34 + (y + 0.34) * k; z = -0.66 + (z + 0.66) * k; } }
  else { const suelo = z > -0.25 && x > 0.4 ? 0.52 : 0.4, d = Math.hypot(x / 0.74, (y - 0.08) / (y > 0.08 ? 0.66 : suelo), z / 1.06); if (d > 0.86) { const k = 0.86 / d; x *= k; y = 0.08 + (y - 0.08) * k; z *= k; } }
  p[a] = lado * Math.max(0.05, x); p[a + 1] = y; p[a + 2] = z;
}
function anatomia(c, semilla) {
  const { V, vocab, areas, co } = c, r = azar(semilla), p = new Float32Array(V * 3), ancla = new Float32Array(V * 3), cuenta = areas.map(() => 0);
  for (let i = 0; i < V; i++) { const ar = vocab[i].area, L = LOBULO[areas[ar].lobulo], lado = cuenta[ar]++ % 2 ? 1 : -1; ancla[i * 3] = L[0] * lado; ancla[i * 3 + 1] = L[1]; ancla[i * 3 + 2] = L[2]; for (let k = 0; k < 3; k++) p[i * 3 + k] = ancla[i * 3 + k] + r.normal() * L[3] * 0.6; }
  for (let it = 0; it < 90; it++) {
    const paso = 1 - it / 110;
    for (let i = 0; i < V; i++) {
      const a = i * 3; let fx = (ancla[a] - p[a]) * 0.05, fy = (ancla[a + 1] - p[a + 1]) * 0.05, fz = (ancla[a + 2] - p[a + 2]) * 0.05;
      for (let j = 0, b = 0; j < V; j++, b += 3) { if (i === j) continue; const dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2], d2 = dx * dx + dy * dy + dz * dz + 0.0015; if (d2 < 0.09) { const f = 0.00042 / d2 / Math.sqrt(d2); fx += dx * f; fy += dy * f; fz += dz * f; } const q = co[i * V + j]; if (q && d2 > 0.02) { fx -= dx * 0.0016 * q; fy -= dy * 0.0016 * q; fz -= dz * 0.0016 * q; } }
      p[a] += clamp(fx, -0.05, 0.05) * paso; p[a + 1] += clamp(fy, -0.05, 0.05) * paso; p[a + 2] += clamp(fz, -0.05, 0.05) * paso; dentro(p, a);
    }
  }
  return p;
}
const ORO = Math.PI * (3 - Math.sqrt(5));
/* Áreas: un racimo esférico por área alrededor de los proyectos. */
function racimos(c) {
  const { V, vocab, areas } = c, p = new Float32Array(V * 3), centros = [], n = areas.map((_, k) => vocab.filter(v => v.area === k).length);
  const med = areas.findIndex(a => a.lobulo === 'nucleo'), fuera = areas.map((_, k) => k).filter(k => k !== med);
  fuera.forEach((k, q) => { const an = q / fuera.length * Math.PI * 2 + Math.PI / 2; centros[k] = [Math.cos(an) * 1.12, Math.sin(an) * 0.78, Math.sin(an * 2) * 0.2]; });
  if (med >= 0) centros[med] = [0, 0, 0];
  const visto = areas.map(() => 0);
  for (let i = 0; i < V; i++) { const k = vocab[i].area, q = visto[k]++, m = n[k], R = 0.052 * Math.sqrt(m) + 0.03, y = m < 2 ? 0 : 1 - 2 * (q + 0.5) / m, s = Math.sqrt(1 - y * y), an = q * ORO; p[i * 3] = centros[k][0] + Math.cos(an) * s * R; p[i * 3 + 1] = centros[k][1] + y * R; p[i * 3 + 2] = centros[k][2] + Math.sin(an) * s * R; }
  return { p, marcas: areas.map((a, k) => ({ texto: a.nombre, area: k, p: [centros[k][0], centros[k][1] + 0.052 * Math.sqrt(n[k]) + 0.13, centros[k][2]] })) };
}
/* Tiempo: un disco por etapa, de izquierda a derecha. Los más usados, en el centro. */
function tiempo(c, etapas) {
  const { V, vocab } = c, N = etapas.length, p = new Float32Array(V * 3), visto = etapas.map(() => 0), n = etapas.map((_, e) => vocab.filter(v => (v.etapa ?? N - 1) === e).length), R = n.map(m => 0.082 * Math.sqrt(m) * 0.55 + 0.16), anc = R.reduce((a, b) => a + 2 * b, 0), X = e => (N < 2 ? 0 : (R.slice(0, e).reduce((a, b) => a + 2 * b, 0) + R[e]) / anc * 3.1 - 1.55);
  for (let i = 0; i < V; i++) { const e = vocab[i].etapa ?? N - 1, q = visto[e]++, r = 0.082 * Math.sqrt(q + 0.4), an = q * ORO; p[i * 3] = X(e) + Math.sin(i * 7.3) * 0.04; p[i * 3 + 1] = Math.sin(an) * r; p[i * 3 + 2] = Math.cos(an) * r; }
  return { p, marcas: etapas.map((e, k) => ({ texto: e.anio, sub: e.nombre, p: [X(k), -0.082 * Math.sqrt(visto[k] + 1) - 0.16, 0] })) };
}
/* Capas: la red tal cual es. Entrada → 32 neuronas ocultas → salida, con los pesos más fuertes. */
function capas(c, red, emb) {
  const { V, vocab, areas } = c, orden = [...Array(V).keys()].sort((a, b) => vocab[a].area - vocab[b].area || a - b), col = Math.ceil(Math.sqrt(V * 1.1)), fil = Math.ceil(V / col), p = new Float32Array((2 * V + HN) * 3), paso = 1.7 / Math.max(col, fil);
  orden.forEach((i, q) => { const y = ((fil - 1) / 2 - Math.floor(q / col)) * paso, z = ((q % col) - (col - 1) / 2) * paso; p.set([-1.15, y, z], i * 3); p.set([1.15, y, z], (V + HN + i) * 3); });
  for (let k = 0; k < HN; k++) p.set([0, (1.5 - (k >> 3)) * 0.34, ((k & 7) - 3.5) * 0.2], (V + k) * 3);
  const pares = [], pesos = []; let mx = 0; for (const w of red.W) mx = Math.max(mx, Math.abs(w));
  const top3 = f => { const o = [...Array(HN).keys()].sort((a, b) => Math.abs(f(b)) - Math.abs(f(a))).slice(0, 3); return o; };
  for (let i = 0; i < V; i++) { for (const k of top3(k => emb[i * HN + k])) { pares.push(i, V + k); pesos.push(emb[i * HN + k]); } for (const k of top3(k => red.W[i * HN + k])) { pares.push(V + k, V + HN + i); pesos.push(red.W[i * HN + k] / mx); } }
  return { p, pares: Uint16Array.from(pares), pesos: Float32Array.from(pesos), marcas: [{ texto: 'Entrada', sub: V + ' conceptos', p: [-1.15, 1.08, 0] }, { texto: 'Capa oculta', sub: HN + ' neuronas', p: [0, 0.86, 0] }, { texto: 'Salida', sub: 'qué va con qué', p: [1.15, 1.08, 0] }] };
}

/* ---------- tejido: nube de puntos con la forma de un cerebro ----------
   Devuelve por punto [x, y, z, relieve] y [nx, ny, nz, área]. El relieve dibuja surcos y circunvoluciones. */
function ruido(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z);
  const h = (a, b, c) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const m = (a, b, t) => a + (b - a) * t;
  return m(m(m(h(X, Y, Z), h(X + 1, Y, Z), u), m(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v), m(m(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), m(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w);
}
function tejido(n, areas, semilla) {
  const r = azar(semilla), pos = new Float32Array(n * 4), nor = new Float32Array(n * 4), anclas = areas.map((a, k) => [k, LOBULO[a.lobulo]]).filter(([k]) => !['nucleo', 'limbico'].includes(areas[k].lobulo));
  const elip = (c, e, d) => { const p = [c[0] + e[0] * d[0], c[1] + e[1] * d[1], c[2] + e[2] * d[2]], q = [d[0] / e[0], d[1] / e[1], d[2] / e[2]], l = Math.hypot(...q); return [p, q.map(v => v / l)]; };
  let k = 0, intentos = 0;
  while (k < n && intentos++ < n * 30) {
    const y0 = r() * 2 - 1, an = r() * Math.PI * 2, s = Math.sqrt(1 - y0 * y0), d = [Math.abs(Math.cos(an) * s), y0, Math.sin(an) * s], q = r(); let p, m, g;
    if (q < 0.76) {                  // corteza
      [p, m] = elip([0.03, 0.06, 0], [0.7, d[1] > 0 ? 0.68 : 0.4, 1.08], d);
      const fr = clamp((p[2] - 0.2) / 0.9, 0, 1), at = clamp((-p[2] - 0.5) / 0.6, 0, 1); p[0] *= 1 - 0.22 * fr * fr - 0.16 * at; p[1] -= 0.1 * fr * fr + 0.05 * at;
      if (p[1] < -0.17 && p[2] < -0.36) continue;
    } else if (q < 0.87) {           // lóbulo temporal
      [p, m] = elip([0.46, -0.2, 0.14], [0.21, 0.19, 0.56], [Math.cos(an) * s, d[1], d[2]]); p[1] -= (p[2] - 0.16) * 0.12;
    } else if (q < 0.97) {           // cerebelo
      [p, m] = elip([0.24, -0.34, -0.66], [0.36, 0.22, 0.32], [Math.cos(an) * s, d[1], d[2]]);
    } else { const t = r(); p = [Math.cos(an) * 0.085, -0.34 - t * 0.55, -0.28 - t * 0.16 + Math.sin(an) * 0.085]; m = [Math.cos(an), 0, Math.sin(an)]; }
    if (q >= 0.87) g = q < 0.97 ? 0.5 + 0.5 * Math.sin(p[1] * 95 + Math.sin(p[0] * 9) * 1.2) : 0.35;
    else {                           // surcos: valles de un ruido retorcido
const w = ruido(p[0] * 2.3 + 5, p[1] * 2.3, p[2] * 2.3) * 3.4, c = ruido(p[0] * 3.4 + w, p[1] * 3.4 - w, p[2] * 3.4 + w + 9) * 5.2; g = clamp(1.25 * Math.pow(Math.abs(Math.sin(c * Math.PI)), 0.75) - 0.12, 0, 1);
    }
    if (r() > 0.02 + 0.98 * g * g * g) continue;
    const lado = r() < 0.5 ? -1 : 1, rel = (g - 1) * 0.045; let ar = 0, mej = 9;
    for (const [i, L] of anclas) { const D = Math.hypot(p[0] - L[0], p[1] - L[1], p[2] - L[2]) - L[3] * 0.7; if (D < mej) { mej = D; ar = i; } }
    pos.set([(p[0] + m[0] * rel) * lado, p[1] + m[1] * rel, p[2] + m[2] * rel, g], k * 4); nor.set([m[0] * lado, m[1], m[2], ar], k * 4); k++;
  }
  return { pos, nor };
}

/* ---------- preguntas a la red ---------- */
function camino(sim, co, V, a, b, peaje) {   // cada salto se apoya en una nota o, si no la hay, en un parecido claro
  const d = new Float64Array(V).fill(Infinity), de = new Int32Array(V).fill(-1), ok = new Uint8Array(V), grado = new Float32Array(V); d[a] = 0;
  for (let i = 0; i < V; i++) for (let j = 0; j < V; j++) if (co[i * V + j]) grado[i]++;
  for (let q = 0; q < V; q++) {
    let u = -1; for (let i = 0; i < V; i++) if (!ok[i] && (u < 0 || d[i] < d[u])) u = i;
    if (u < 0 || d[u] === Infinity || u === b) break; ok[u] = 1;
    for (let v = 0; v < V; v++) {
      if (ok[v] || v === u) continue; const s = sim[u * V + v], c = co[u * V + v]; if (!c && s < 0.55) continue;
      const n = d[u] + (c ? 1.25 - 0.45 * Math.max(0, s) : 1.9 - 0.5 * s) + (v === b ? 0 : grado[v] * 0.004 + (peaje ? peaje[v] : 0)); if (n < d[v]) { d[v] = n; de[v] = u; }
    }
  }
  const r = [b]; while (r[0] !== a) { if (de[r[0]] < 0) return []; r.unshift(de[r[0]]); } return r;
}
/* Lee una oferta y separa lo que está en el CV de lo que no. No puntúa: enseña. */
function encajar(texto, preset, idx) {
  // Un proyecto cuenta sólo con mayúscula: «cuadro de mando» no es Cuadro ni «biblioteca de componentes» es la Biblioteca.
  const leeCv = lector(Object.values(preset.conceptos).flat().map(partir)), proyectos = new Set((preset.conceptos.proyectos || []).map(s => partir(s).nombre)), nfc = texto.normalize('NFC');
  const cv = () => leeCv(texto).filter(({ clave, ini }) => !proyectos.has(clave) || /\p{Lu}/u.test(nfc[ini])), fuera = Object.entries(preset.ajenos || {}).map(([k, cerca]) => ({ ...partir(k), cerca })), aj = lector(fuera.length ? fuera : [{ nombre: '\u0000', alias: [] }]);
  const cuenta = (l, f) => { const m = new Map(); for (const { clave } of l) if (f(clave)) m.set(clave, (m.get(clave) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(x => x[0]); };
  return { estan: cuenta(cv(), k => idx.has(k)), faltan: cuenta(aj(texto), () => true).map(nombre => ({ nombre, cerca: fuera.find(f => f.nombre === nombre).cerca })) };
}

g.AFRNucleo = { HN, azar, fold, foldPos, lector, corpus, Red, preparar, representar, sinapsis, Libre, anatomia, tejido, dentro, racimos, tiempo, capas, camino, encajar, LOBULO };
})(typeof self !== 'undefined' ? self : globalThis);
