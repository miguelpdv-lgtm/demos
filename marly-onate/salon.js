const entrada = document.querySelector('.entrada');
function cerrarEntrada() {
  document.documentElement.classList.remove('primera-visita');
}
entrada.addEventListener('animationend', event => {
  if (event.animationName === 'relevo') cerrarEntrada();
});
document.addEventListener('focusin', cerrarEntrada, { once: true });
window.addEventListener('pageshow', event => {
  if (event.persisted) cerrarEntrada();
});

const video = document.querySelector('#video');
const control = document.querySelector('.video-control');
const etiqueta = control.querySelector('.video-label');
const movimiento = matchMedia('(prefers-reduced-motion: reduce)');
let pausaManual = false;
let visible = false;

function mostrarEstado() {
  const activo = !video.paused && !video.ended;
  control.classList.toggle('en-marcha', activo);
  etiqueta.textContent = activo ? 'Pausar video' : 'Reproducir video';
}
function reproducir() {
  video.play().catch(mostrarEstado);
}
function ajustarReproduccion() {
  if (!visible || document.hidden || movimiento.matches) video.pause();
  else if (!pausaManual && !video.ended) reproducir();
}
control.addEventListener('click', () => {
  if (video.paused) {
    pausaManual = false;
    reproducir();
  } else {
    pausaManual = true;
    video.pause();
  }
});
for (const evento of ['play','pause','ended']) video.addEventListener(evento, mostrarEstado);
video.controls = false;
control.hidden = false;
if ('IntersectionObserver' in window) {
  const observador = new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting && entrada.intersectionRatio >= .45;
    ajustarReproduccion();
  }, { threshold: [0,.45] });
  observador.observe(video);
}
movimiento.addEventListener('change', ajustarReproduccion);
document.addEventListener('visibilitychange', ajustarReproduccion);
