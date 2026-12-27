// Copia la app a dist/proyecto/afr-mind para servirla en pedrogomez.dev/proyecto/afr-mind
// y genera standalone/afr-mind.html, una versión de un solo archivo para abrir sin servidor.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const BASE = 'proyecto/afr-mind';
rmSync('dist', { recursive: true, force: true });
mkdirSync(`dist/${BASE}`, { recursive: true });
cpSync('app', `dist/${BASE}`, { recursive: true });

// Versiona CSS y JS con un hash de su contenido para que nadie vea una versión en caché.
// Todos comparten la misma versión: app.js la reutiliza para pedir worker.js, nucleo.js y guia.js.
const lee = (f) => readFileSync(`app/${f}`, 'utf8');
const JS = ['presets.js', 'nucleo.js', 'gl.js', 'transiciones.js', 'app.js', 'worker.js', 'guia.js'];
const v = createHash('sha256').update([...JS, 'styles.css', 'transiciones.css'].map(lee).join('')).digest('hex').slice(0, 10);
const indexPath = `dist/${BASE}/index.html`;
writeFileSync(indexPath, readFileSync(indexPath, 'utf8')
  .replace(/href="(styles|transiciones)\.css"/g, `href="$1.css?v=${v}"`)
  .replace(/src="(\w+\.js)"/g, `src="$1?v=${v}"`));

writeFileSync('dist/_headers', `/${BASE}/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/${BASE}/
  Cache-Control: no-cache
/${BASE}/index.html
  Cache-Control: no-cache
/${BASE}/fonts/*
  Cache-Control: public, max-age=31536000, immutable
`);

// Un solo archivo: CSS, fuente y código dentro, y el Worker como texto que app.js convierte en Blob.
const fuente = readFileSync('app/fonts/geist.woff2').toString('base64');
const css = lee('styles.css').replace('fonts/geist.woff2', `data:font/woff2;base64,${fuente}`);
const mete = (f) => `<script>\n${lee(f)}</script>`;
const html = lee('index.html')
  .replace(/<link rel="(?:preload|icon)"[^>]*>\n/g, '')
  .replace('<link rel="stylesheet" href="styles.css">\n<link rel="stylesheet" href="transiciones.css">', () => `<style>\n${css}\n${lee('transiciones.css')}</style>`)
  .replace(/<script src="presets\.js"[\s\S]*<\/script>/, () => `<script type="text/plain" id="worker-src">\n${lee('nucleo.js')}${lee('worker.js')}</script>\n${['presets.js', 'nucleo.js', 'gl.js', 'guia.js', 'transiciones.js', 'app.js'].map(mete).join('\n')}`);
mkdirSync('standalone', { recursive: true });
writeFileSync('standalone/afr-mind.html', html);
console.log(`dist/${BASE} listo (${v})`);
