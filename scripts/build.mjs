// Copia la app a dist/proyecto/afr-mind para servirla en pedrogomez.dev/proyecto/afr-mind
// y genera standalone/afr-mind.html, una versión de un solo archivo para abrir sin servidor.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const BASE = 'proyecto/afr-mind';
rmSync('dist', { recursive: true, force: true });
mkdirSync(`dist/${BASE}`, { recursive: true });
cpSync('app', `dist/${BASE}`, { recursive: true });

// Versiona CSS y JS con un hash de su contenido para que nadie vea una versión en caché.
const ver = (f) => createHash('sha256').update(readFileSync(`app/${f}`)).digest('hex').slice(0, 10);
const indexPath = `dist/${BASE}/index.html`;
writeFileSync(indexPath, readFileSync(indexPath, 'utf8')
  .replace('href="styles.css"', `href="styles.css?v=${ver('styles.css')}"`)
  .replace('src="presets.js"', `src="presets.js?v=${ver('presets.js')}"`)
  .replace('src="app.js"', `src="app.js?v=${ver('app.js')}"`));

writeFileSync('dist/_headers', `/${BASE}/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/${BASE}/
  Cache-Control: no-cache
/${BASE}/index.html
  Cache-Control: no-cache
`);

const html = readFileSync('app/index.html', 'utf8')
  .replace('<link rel="stylesheet" href="styles.css">', `<style>\n${readFileSync('app/styles.css', 'utf8')}</style>`)
  .replace('<script src="presets.js"></script>', `<script>\n${readFileSync('app/presets.js', 'utf8')}</script>`)
  .replace('<script src="app.js"></script>', `<script>\n${readFileSync('app/app.js', 'utf8')}</script>`);
mkdirSync('standalone', { recursive: true });
writeFileSync('standalone/afr-mind.html', html);
console.log(`dist/${BASE} listo`);
