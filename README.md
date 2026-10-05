# AFR-MIND

**Una red neuronal propia que aprende de tus notas y muestra cómo se conectan tus conocimientos.**

Escribes lo que sabes y cada palabra importante se convierte en una neurona-concepto. Una red pequeña, programada desde cero en JavaScript, aprende qué conceptos van juntos y los coloca en un espacio 3D. Después puedes preguntarle por un concepto, ver las conexiones que ha deducido sin que las escribieras y abrir sus 12 neuronas internas para entender qué representa cada una.

En vivo, entrenada con mi CV: **[pedrogomez.dev/proyecto/afr-mind](https://pedrogomez.dev/proyecto/afr-mind/)**

![AFR-MIND con el CV de Pedro Gómez cargado](docs/afr-mind.png)

## Qué hace

**Mi cerebro**
- Cada nota es un recuerdo. Los conceptos se extraen del texto (con soporte para conceptos de varias palabras entre comillas).
- La red se entrena en el navegador mientras miras: el grafo 3D se reorganiza a medida que aprende.
- **Pregunta a tu cerebro:** al activar un concepto, la red predice con qué lo asocia y en qué notas aparece.
- **Conexiones ocultas:** pares de conceptos que la red relaciona aunque nunca aparecieron en la misma nota.
- **Neuronas internas:** cada concepto se codifica como una mezcla de 12 neuronas, una por color. Puedes ver qué enciende a cada una y detectar superposición.
- Guardado privado por usuario, exportación e importación en JSON.

**Cómo funciona** (manual con tres plugins interactivos)
1. **Una neurona:** pesos, sesgo y la frontera recta que puede trazar.
2. **Entrena una red:** un perceptrón multicapa con mapas de lo que ve cada neurona mientras aprende.
3. **Disecciona la red:** inspector por neurona, ablación (apagarla y medir cuánto empeora) y un escáner que lo hace con todas.

![Plugin para entrenar una red](docs/plugin-entrena.png)

## Cómo funciona por dentro

Sin librerías de machine learning: todo el cálculo está escrito a mano en `app/app.js`.

| Pieza | Implementación |
| --- | --- |
| Cerebro | Concepto → capa oculta de 12 neuronas `tanh` → softmax sobre todos los conceptos. Se entrena con descenso del gradiente sobre los pares de conceptos que comparten nota (estilo skip-gram). |
| Geometría | Similitud coseno entre las activaciones ocultas; sinapsis = vecinos más cercanos; disposición 3D con un modelo de fuerzas. |
| Plugins | MLP propio con backpropagation, optimizador Adam y máscaras para la ablación. |
| Interpretabilidad | Mapas de activación por neurona, descripción automática de lo que detecta, ablación individual y escáner de impacto. |

## Presets

`app/presets.js` define cerebros precargados. `AFR_DEFAULT_PRESET` (mi CV) es el que se abre sin parámetros, en modo solo lectura: se explora, pero no se añaden ni borran notas. Sin preset, la app funciona como cerebro personal editable con guardado y exportación.
`?embed` muestra solo el cerebro y sus lecturas, pensado para incrustarlo en un `iframe` (así aparece en mi portfolio).

## Desarrollo

```bash
npm test          # comprobaciones de sintaxis y presets
npm run build     # genera dist/proyecto/afr-mind y standalone/afr-mind.html
npm run dev       # sirve dist con Wrangler en local
```

`standalone/afr-mind.html` es una versión de un solo archivo que se abre sin servidor.

## Despliegue

Worker de Cloudflare con archivos estáticos (`wrangler.jsonc`), enganchado a la ruta `pedrogomez.dev/proyecto/afr-mind`.
Cloudflare Workers Builds está conectado a este repositorio: cada push a `main` ejecuta `npm run build` y `npx wrangler deploy`.
GitHub Actions (`.github/workflows/ci.yml`) comprueba y construye en cada push y pull request.

---

Hecho por [Pedro Gómez](https://pedrogomez.dev) · [GitHub](https://github.com/CODIGOAFRX)
