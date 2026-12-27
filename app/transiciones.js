'use strict';
window.AFRTransiciones = (() => {
// Lo que las recetas de transitions.dev necesitan de JavaScript. Las duraciones salen de transiciones.css.
// Safari en iPhone sólo aplica :active si hay alguien escuchando el toque.
document.addEventListener('touchstart', () => {}, { passive: true });

// Tabs sliding (16). Cada [data-barra] lleva una pastilla que viaja a la opción activa, también si la pantalla se ha repintado entera.
const ACTIVA = '[aria-selected="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"]), :checked, .seg .on';
const sitios = new Map();
const medidor = new ResizeObserver(entradas => {
  for (const { target } of entradas) {
    if (!target.isConnected) { medidor.unobserve(target); continue; }
    // El primer aviso llega sólo por empezar a mirar: no hay que cortar el viaje.
    if (target.ancho !== undefined && target.ancho !== target.offsetWidth) colocar(target, false);
    target.ancho = target.offsetWidth;
  }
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
  if (activa?.matches('input')) activa = activa.closest('label') ?? activa;
  const oculta = !activa || !activa.offsetWidth;
  if (pastilla.hidden !== oculta) pastilla.hidden = oculta; // escribirlo siempre despertaría al observador
  if (oculta) return;
  const a = activa.getBoundingClientRect(), b = barra.getBoundingClientRect();
  const sitio = [a.left - b.left - barra.clientLeft + barra.scrollLeft, a.top - b.top - barra.clientTop + barra.scrollTop, a.width, a.height].map(n => Math.round(n * 100) / 100);
  const poner = ([x, y, ancho, alto]) => { pastilla.style.transform = `translate(${x}px, ${y}px)`; pastilla.style.width = `${ancho}px`; pastilla.style.height = `${alto}px`; };
  const antes = sitios.get(barra.dataset.barra);
  if (!nueva && animar && String(antes) === String(sitio)) return;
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
