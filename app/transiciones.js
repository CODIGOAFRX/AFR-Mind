'use strict';
window.AFRTransiciones = (() => {
// Lo que las recetas de transitions.dev necesitan de JavaScript. Las duraciones salen de transiciones.css.
// Safari en iPhone sólo aplica :active si hay alguien escuchando el toque.
document.addEventListener('touchstart', () => {}, { passive: true });

// Tabs sliding (16). Cada [data-barra] lleva una pastilla que viaja a la opción activa, también si la pantalla se ha repintado entera.
const ACTIVA = '[aria-selected="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"]), :checked, .seg .on';
const sitios = new Map();
// Se miran la barra y todas sus opciones: si los estilos llegan después que el guion, cambia el alto de las opciones
// aunque la barra mida lo mismo de ancho, y la pastilla se quedaba a medias arriba.
const medidor = new ResizeObserver(entradas => {
  for (const barra of new Set(entradas.map(({ target }) => target.closest('[data-barra]')))) if (barra?.isConnected) colocar(barra, false);
});
function colocar(barra, animar = true) {
  let activa = barra.querySelector(ACTIVA), pastilla = barra.querySelector(':scope > .t-tabs-pill');
  const nueva = !pastilla;
  if (nueva && !activa) return; // aún no hay opciones
  if (nueva) {
    pastilla = Object.assign(document.createElement('span'), { className: 't-tabs-pill' });
    pastilla.setAttribute('aria-hidden', 'true');
    barra.prepend(pastilla);
    medidor.observe(barra);
  }
  for (const opcion of barra.children) if (opcion !== pastilla) medidor.observe(opcion); // repetirlo no hace nada
  if (activa?.matches('input')) activa = activa.closest('label') ?? activa;
  const oculta = !activa || !activa.offsetWidth;
  if (pastilla.hidden !== oculta) pastilla.hidden = oculta; // escribirlo siempre despertaría al observador
  if (oculta) return;
  const a = activa.getBoundingClientRect(), b = barra.getBoundingClientRect();
  const sitio = [a.left - b.left - barra.clientLeft + barra.scrollLeft, a.top - b.top - barra.clientTop + barra.scrollTop, a.width, a.height].map(n => Math.round(n * 100) / 100);
  const poner = ([x, y, ancho, alto]) => { pastilla.style.transform = `translate(${x}px, ${y}px)`; pastilla.style.width = `${ancho}px`; pastilla.style.height = `${alto}px`; };
  const antes = sitios.get(barra.dataset.barra);
  // Si ya está o va de camino a su sitio, no se corta el viaje.
  if (!nueva && String(antes) === String(sitio)) return;
  if (nueva || !animar) {
    pastilla.style.transition = 'none';
    poner(nueva && animar && antes ? antes : sitio);
    void pastilla.offsetWidth;
    pastilla.style.transition = '';
  }
  poner(sitio);
  sitios.set(barra.dataset.barra, sitio);
}

// Las pantallas se repintan enteras: esto vuelve a enganchar lo que aparece y anima lo que cambia.
function mirar(raiz = document.body) {
  const repasar = () => {
    if (raiz.matches('[data-barra]')) colocar(raiz);
    for (const barra of raiz.querySelectorAll('[data-barra]')) colocar(barra);
  };
  let pedido = false;
  const pedir = () => { if (!pedido) { pedido = true; queueMicrotask(() => { pedido = false; repasar(); }); } };
  new MutationObserver(pedir).observe(raiz, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-selected', 'aria-pressed', 'aria-current', 'hidden', 'class'] });
  raiz.addEventListener('change', pedir);
  repasar();
}
return { mirar };
})();
