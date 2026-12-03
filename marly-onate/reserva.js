const reserva = document.querySelector('.reserva');
const tituloReserva = reserva.querySelector('h2');
const contenidoReserva = reserva.querySelector('.reserva-contenido');
const logoConfirmacion = reserva.querySelector('.logo-confirmacion');
const pantallaCarga = reserva.querySelector('.reserva-carga');
const cerrarReserva = reserva.querySelector('.cerrar-reserva');
const atrasReserva = reserva.querySelector('.atras-reserva');
const pasosReserva = reserva.querySelectorAll('[data-paso]');
const progresoReserva = reserva.querySelector('.reserva-progreso');
const barraReserva = reserva.querySelector('progress');
const rastroReserva = reserva.querySelector('.reserva-rastro');
const fechasDemo = reserva.querySelector('#fechas-demo');
const horasDemo = reserva.querySelector('#horas-demo');
const fechaElegida = reserva.querySelector('#fecha-elegida');
const franjas = horasDemo.querySelectorAll('[data-franja]');
const formularioReserva = reserva.querySelector('form');
const { nombre: nombreDemo, celular: celularDemo } = formularioReserva.elements;
const movimientoReserva = matchMedia('(prefers-reduced-motion: reduce)');

const recorridoReserva = [
  ['servicio', 'Elige el servicio'],
  ['profesional', '¿Con quién quieres tu cita?'],
  ['horario', 'Elige día y hora'],
  ['datos', 'Tus datos'],
];
const servicioDemo = 'Corte para rizos';
const profesionalDemo = 'Marly Oñate';
const formatoFecha = new Intl.DateTimeFormat('es-CO', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Bogota',
});
const formatoDia = new Intl.DateTimeFormat('es-CO', { weekday: 'short', timeZone: 'America/Bogota' });
const formatoNumero = new Intl.DateTimeFormat('es-CO', { day: 'numeric', timeZone: 'America/Bogota' });
const formatoMes = new Intl.DateTimeFormat('es-CO', { month: 'short', timeZone: 'America/Bogota' });
const horariosPorDia = [
  ['09:00', '11:30', '15:00'],
  ['10:00', '13:30', '16:00'],
  [],
  ['09:30', '14:00', '16:30'],
  ['10:30', '15:30'],
  ['09:00', '11:00', '14:30'],
  ['11:30', '15:30'],
];

let pasoReserva = 0;
let diaDemo = null;
let horaDemo = '';
let disparadorReserva;
let temporizadorReserva;

function formatoHora(hora) {
  const [horas, minutos] = hora.split(':').map(Number);
  return `${horas % 12 || 12}:${String(minutos).padStart(2, '0')} ${horas < 12 ? 'a. m.' : 'p. m.'}`;
}

function mostrarPasoReserva(paso) {
  pasoReserva = paso;
  const ficha = recorridoReserva[paso];
  const cargando = paso === 'carga';
  const pantalla = ficha?.[0] ?? paso;
  reserva.classList.toggle('cargando', cargando);
  contenidoReserva.hidden = cerrarReserva.hidden = cargando;
  pantallaCarga.hidden = !cargando;
  logoConfirmacion.hidden = paso !== 'confirmacion';
  progresoReserva.hidden = !ficha;
  atrasReserva.hidden = !ficha || paso === 0;
  pasosReserva.forEach(panel => { panel.hidden = panel.dataset.paso !== pantalla; });

  if (cargando) {
    tituloReserva.textContent = 'Preparando la confirmación';
    pantallaCarga.focus();
    return;
  }

  if (ficha) {
    barraReserva.value = paso + 1;
    progresoReserva.querySelector('p').textContent = `Paso ${paso + 1} de ${recorridoReserva.length}`;
  }
  const elecciones = [];
  if (ficha && paso >= 1) elecciones.push(servicioDemo);
  if (ficha && paso >= 2) elecciones.push(profesionalDemo);
  if (ficha && paso === 3) elecciones.push(`${diaDemo.etiqueta} · ${formatoHora(horaDemo)}`);
  rastroReserva.replaceChildren(...elecciones.map(eleccion => {
    const item = document.createElement('li');
    item.textContent = eleccion;
    return item;
  }));
  rastroReserva.hidden = elecciones.length === 0;

  tituloReserva.textContent = ficha?.[1] ?? 'Cita de prueba confirmada';
  tituloReserva.focus({ preventScroll: true });
  reserva.scrollTop = 0;
}

function elegirDia(dia, enfocar) {
  diaDemo = dia;
  horaDemo = '';
  for (const boton of fechasDemo.querySelectorAll('button')) {
    boton.setAttribute('aria-pressed', String(boton === dia.boton));
  }
  horasDemo.hidden = false;
  fechaElegida.textContent = dia.etiqueta;

  for (const franja of franjas) {
    const horas = dia.horas.filter(hora => (hora < '12:00' ? 'mañana' : 'tarde') === franja.dataset.franja);
    franja.hidden = horas.length === 0;
    franja.querySelector('.reserva-turnos').replaceChildren(...horas.map(hora => {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'opcion-reserva';
      boton.textContent = formatoHora(hora);
      boton.addEventListener('click', () => {
        horaDemo = hora;
        reserva.querySelector('#resumen-demo').textContent =
          `${profesionalDemo} · ${diaDemo.etiqueta} · ${formatoHora(hora)}`;
        mostrarPasoReserva(3);
      });
      return boton;
    }));
  }
  if (enfocar) fechaElegida.focus();
}

function prepararDias() {
  const ahora = Date.now();
  const dias = horariosPorDia.map((horas, indice) => {
    const fecha = new Date(ahora + (indice + 1) * 86400000);
    const etiqueta = formatoFecha.format(fecha);
    const cupos = horas.length ? `${horas.length} cupos` : 'Sin cupos';
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'opcion-reserva reserva-dia';
    boton.setAttribute('aria-label', `${etiqueta}, ${cupos}`);
    boton.setAttribute('aria-pressed', 'false');
    boton.disabled = horas.length === 0;
    for (const [tag, texto] of [
      ['span', formatoDia.format(fecha)],
      ['b', formatoNumero.format(fecha)],
      ['span', formatoMes.format(fecha)],
      ['small', cupos],
    ]) {
      const linea = document.createElement(tag);
      linea.textContent = texto;
      boton.append(linea);
    }
    const dia = { etiqueta, horas, boton };
    boton.addEventListener('click', () => elegirDia(dia, true));
    return dia;
  });
  fechasDemo.replaceChildren(...dias.map(dia => dia.boton));
  const primerDia = dias.find(dia => dia.horas.length > 0);
  reserva.querySelector('#primer-cupo').textContent =
    `Primer cupo de ejemplo · ${primerDia.etiqueta}, ${formatoHora(primerDia.horas[0])}`;
  elegirDia(primerDia, false);
}

function reiniciarReserva() {
  clearTimeout(temporizadorReserva);
  formularioReserva.reset();
  nombreDemo.setCustomValidity('');
  celularDemo.setCustomValidity('');
  prepararDias();
  mostrarPasoReserva(0);
}

document.querySelectorAll('.abrir-reserva').forEach(boton => {
  boton.addEventListener('click', () => {
    disparadorReserva = boton;
    reserva.showModal();
    reiniciarReserva();
  });
});
reserva.querySelector('#servicio-demo').addEventListener('click', () => mostrarPasoReserva(1));
reserva.querySelector('#profesional-demo').addEventListener('click', () => mostrarPasoReserva(2));
reserva.querySelector('#otra-cita').addEventListener('click', reiniciarReserva);
atrasReserva.addEventListener('click', () => mostrarPasoReserva(pasoReserva - 1));
cerrarReserva.addEventListener('click', () => reserva.close());
reserva.addEventListener('close', () => {
  clearTimeout(temporizadorReserva);
  disparadorReserva?.focus();
});
for (const campo of [nombreDemo, celularDemo]) {
  campo.addEventListener('input', () => campo.setCustomValidity(''));
}

formularioReserva.addEventListener('submit', evento => {
  evento.preventDefault();
  if (pasoReserva !== 3 || !diaDemo || !horaDemo) return;
  const nombre = nombreDemo.value.trim();
  const celularValido = /^(?:\+57)?3\d{9}$/.test(celularDemo.value.replace(/[\s().-]/g, ''));
  nombreDemo.setCustomValidity(nombre ? '' : 'Escribe tu nombre y apellido.');
  celularDemo.setCustomValidity(celularValido ? '' : 'Escribe un celular colombiano de 10 dígitos.');
  if (!formularioReserva.reportValidity()) return;

  reserva.querySelector('#cita-demo').textContent = `${nombre}, completaste la simulación de reserva.`;
  reserva.querySelector('#confirmacion-dia').textContent = diaDemo.etiqueta;
  reserva.querySelector('#confirmacion-hora').textContent = formatoHora(horaDemo);
  if (movimientoReserva.matches) {
    mostrarPasoReserva('confirmacion');
    return;
  }
  mostrarPasoReserva('carga');
  temporizadorReserva = setTimeout(() => mostrarPasoReserva('confirmacion'), 1200);
});
