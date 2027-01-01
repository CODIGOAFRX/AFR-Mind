# AFR-MIND

**Una red neuronal propia que aprende de tus notas y muestra cómo se conectan tus conocimientos.**

Una red pequeña, programada desde cero en JavaScript, lee notas y aprende qué conceptos van juntos. Después se puede recorrer en 3D, preguntarle por un concepto, buscar el camino entre dos, compararla con una oferta de empleo y abrir sus 32 neuronas internas.

En vivo, entrenada con mi CV: **[pedrogomez.dev/proyecto/afr-mind](https://pedrogomez.dev/proyecto/afr-mind/)**

![AFR-MIND con el CV de Pedro Gómez](docs/afr-mind.png)

## Qué hace

**Cerebro**
- **Cinco vistas** de los mismos conceptos: Cerebro (cada área en su lóbulo), Aprendido (como los coloca la red), Áreas, Tiempo y Capas (la red por dentro).
- **Concepto:** con qué lo asocia la red, en qué notas aparece y el enlace al proyecto. Marca como «deducido» lo que nunca aparece junto en las notas.
- **Camino:** qué une dos conocimientos, paso a paso y con la nota que lo justifica.
- **Oferta:** se pega la descripción de un puesto y separa lo que está en el CV de lo que no. Se compara en el navegador; el texto no se envía.
- **Red:** curva de error, cuánto empeora la red sin cada neurona y qué conceptos la activan.
- **Línea de aprendizaje:** el entrenamiento se guarda por épocas y se puede rebobinar.
- **Recorrido guiado** y enlaces directos a un concepto (`#c=Java&v=tiempo`).
- Teclado: `/` busca, `1` a `5` cambian de vista, flechas giran, `Esc` limpia.
- `?preset=mio` abre un cerebro personal con notas propias, guardado en el navegador, exportación e importación.

**Cómo funciona** (manual con tres plugins interactivos)
1. **Una neurona:** pesos, sesgo y la frontera recta que puede trazar.
2. **Entrena una red:** un perceptrón multicapa con mapas de lo que ve cada neurona mientras aprende.
3. **Disecciona la red:** inspector por neurona, ablación (apagarla y medir cuánto empeora) y un escáner que lo hace con todas.

![Plugin para entrenar una red](docs/plugin-entrena.png)

## Cómo funciona por dentro

Sin librerías: ni de machine learning ni de 3D.

| Pieza | Implementación |
| --- | --- |
| `nucleo.js` | Lectura de notas, red, disposiciones, caminos y ofertas. No toca el DOM: lo usan el Worker, la página y las pruebas. |
| Red | Concepto → 32 neuronas `tanh` → softmax sobre todos los conceptos. Cada concepto aprende de una vez la distribución de los que aparecen con él, con Adam, y se para cuando deja de mejorar. |
| `worker.js` | Entrena fuera del hilo que dibuja y va enviando fotos del aprendizaje. |
| `gl.js` | WebGL2 con sombreadores propios: tejido, dendritas, sinapsis y pulsos se calculan en la GPU, con una llamada de dibujo por capa. Sin WebGL2 dibuja la red en 2D. |
| `app.js` | Cámara, vistas, rótulos, panel y herramientas. Se detiene fuera de pantalla y baja la resolución si el equipo no llega. |
| Plugins | MLP propio con backpropagation, optimizador Adam y máscaras para la ablación. |
| Interpretabilidad | Mapas de activación por neurona, descripción automática de lo que detecta, ablación individual y escáner de impacto. |

## Presets

`app/presets.js` define el cerebro del CV: áreas, conceptos con sus alias, etapas, enlaces y notas. Para añadir un conocimiento nuevo hay que ponerlo en su área y nombrarlo en alguna nota; `npm test` avisa si falta una de las dos cosas.
`?embed` quita la cabecera para incrustarlo en un `iframe` (así aparece en mi portfolio).

## Desarrollo

```bash
npm test          # sintaxis, datos y aprendizaje de la red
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

© 2027 Pedro Gómez
