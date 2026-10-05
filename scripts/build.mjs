// Copia la app a dist/proyecto/afr-mind para servirla en pedrogomez.dev/proyecto/afr-mind
// y genera standalone/afr-mind.html, una versión de un solo archivo para abrir sin servidor.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const BASE = 'proyecto/afr-mind';
rmSync('dist', { recursive: true, force: true });
mkdirSync(`dist/${BASE}`, { recursive: true });
cpSync('app', `dist/${BASE}`, { recursive: true });

writeFileSync('dist/_headers', `/${BASE}/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`);

const html = readFileSync('app/index.html', 'utf8')
  .replace('<link rel="stylesheet" href="styles.css">', `<style>\n${readFileSync('app/styles.css', 'utf8')}</style>`)
  .replace('<script src="presets.js"></script>', `<script>\n${readFileSync('app/presets.js', 'utf8')}</script>`)
  .replace('<script src="app.js"></script>', `<script>\n${readFileSync('app/app.js', 'utf8')}</script>`);
mkdirSync('standalone', { recursive: true });
writeFileSync('standalone/afr-mind.html', html);
console.log(`dist/${BASE} listo`);
