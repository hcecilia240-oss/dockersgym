{
/* =====================================================
   DATOS DEL GIMNASIO: todo lo que se edita está acá
   ===================================================== */
const WHATSAPP = '5491150450710';

// Un horario por día, de domingo (0) a sábado (6). null = cerrado
const HORARIOS = [null, [8,23], [8,23], [8,23], [8,23], [8,23], [12,17]];

// cantidad: poné el número cuando el gimnasio lo confirme y aparece solo en la web
const MAQUINAS = [
  { nombre:'Polea alta',             dibujo:'poleaAlta', grupos:['Espalda','Brazos'],          trabaja:'Espalda y bíceps',      texto:'Jalones al pecho con pila de pesas.', cantidad:null },
  { nombre:'Polea baja',             dibujo:'poleaBaja', grupos:['Espalda','Brazos'],          trabaja:'Espalda y brazos',      texto:'Remo sentado, con el banco al frente.', cantidad:null },
  { nombre:'Banco plano y barra',    dibujo:'banco',     grupos:['Pecho','Brazos'],            trabaja:'Pecho, hombros y tríceps', texto:'Press con barra y discos de hierro.', cantidad:null },
  { nombre:'Mancuernas',             dibujo:'mancuernas',grupos:['Pecho','Brazos','Piernas'],  trabaja:'Todo el cuerpo',        texto:'De livianas a pesadas, para sumar de a poco.', cantidad:null },
  { nombre:'Prensa de piernas',      dibujo:'prensa',    grupos:['Piernas'],                   trabaja:'Cuádriceps y glúteos',  texto:'Empuje con discos y la espalda apoyada.', cantidad:null },
  { nombre:'Banco para abdominales', dibujo:'abdominal', grupos:['Abdomen'],                   trabaja:'Zona media',            texto:'Inclinado, con apoyo para los pies.', cantidad:null },
  { nombre:'Cinta',                  dibujo:'cinta',     grupos:['Cardio','Piernas'],          trabaja:'Resistencia',           texto:'Para caminar, trotar o correr.', cantidad:null },
  { nombre:'Bicis fijas',            dibujo:'bici',      grupos:['Cardio','Piernas'],          trabaja:'Resistencia y piernas', texto:'Entrada en calor sin impacto.', cantidad:null }
];

/* =====================================================
   AYUDAS
   ===================================================== */
const $ = id => document.getElementById(id);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const limpiar = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* =====================================================
   MENÚ DEL CELULAR
   ===================================================== */
const menu = $('menu'), menuBoton = $('menuBoton');
const abrirMenu = si => { menu.classList.toggle('abierta', si); menuBoton.setAttribute('aria-expanded', si); };
menuBoton.addEventListener('click', () => abrirMenu(!menu.classList.contains('abierta')));
menu.addEventListener('click', e => { if (e.target.closest('a')) abrirMenu(false); });

/* =====================================================
   HORARIOS: abierto o cerrado, con la hora de Buenos Aires
   ===================================================== */
const DIAS = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const DIAS_LARGO = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

function ahora() {
  const d = new Date(new Date().toLocaleString('en-US', { timeZone:'America/Argentina/Buenos_Aires' }));
  return { dia:d.getDay(), hora:d.getHours() + d.getMinutes() / 60 };
}
function pintarHorarios() {
  const { dia, hora } = ahora(), hoy = HORARIOS[dia];
  const abierto = !!hoy && hora >= hoy[0] && hora < hoy[1];
  let texto;
  if (abierto) texto = `Abierto ahora, hasta las ${hoy[1]}`;
  else if (hoy && hora < hoy[0]) texto = `Cerrado ahora. Abre hoy a las ${hoy[0]}`;
  else {
    let i = 1;
    while (i < 7 && !HORARIOS[(dia + i) % 7]) i++;
    const prox = (dia + i) % 7;
    texto = `Cerrado ahora. Abre ${i === 1 ? 'mañana' : 'el ' + DIAS_LARGO[prox]} a las ${HORARIOS[prox][0]}`;
  }
  for (const id of ['estado','estado2']) { $(id).textContent = texto; $(id).classList.toggle('abierto', abierto); }

  const pos = h => (h - 6) / 18 * 100;   // la escala va de 6 a 24 h
  $('semana').innerHTML = [1,2,3,4,5,6,0].map(d => {
    const h = HORARIOS[d];
    const aguja = d === dia && hora >= 6 ? `<s style="left:${pos(hora)}%"></s>` : '';
    const tramo = h ? `<u style="left:${pos(h[0])}%;right:${100 - pos(h[1])}%"></u>` : '';
    return `<div class="dia ${d === dia ? 'hoy' : ''}"><span>${DIAS[d]}</span><i>${tramo}${aguja}</i><span>${h ? `${h[0]} a ${h[1]} h` : 'Cerrado'}</span></div>`;
  }).join('');
}
pintarHorarios();
setInterval(pintarHorarios, 60000);

/* =====================================================
   PORTADA: foto con profundidad y polvo de magnesio
   ===================================================== */
const foto = $('portadaFoto'), portada = $('inicio');
const lienzo = $('tiza'), ctx = lienzo.getContext('2d');
let polvo = [], ancho = 0, alto = 0, portadaVisible = true;

function medir() { ancho = lienzo.width = portada.clientWidth; alto = lienzo.height = portada.clientHeight; }
const medidor = new ResizeObserver(medir); medidor.observe(portada); medir();

function soplar(x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = Math.random() * 3.4;
    polvo.push({ x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - .8, r:.6 + Math.random() * 2.4, vida:1 });
  }
  if (polvo.length > 420) polvo.splice(0, polvo.length - 420);
}
if (!quieto) {
  setTimeout(() => soplar(ancho * .3, alto * .5, 190), 420);
  portada.addEventListener('pointermove', e => { const c = portada.getBoundingClientRect(); soplar(e.clientX - c.left, e.clientY - c.top, 2); });
  portada.addEventListener('pointerdown', e => { const c = portada.getBoundingClientRect(); soplar(e.clientX - c.left, e.clientY - c.top, 70); });
}
const vigiaPortada = new IntersectionObserver(e => { portadaVisible = e[0].isIntersecting; });
vigiaPortada.observe(portada);

/* =====================================================
   MÁQUINAS: dibujos animados y filtro
   ===================================================== */
const pila = (x, y) => [0,1,2,3,4].map(i => `<rect class="n" x="${x}" y="${y + i * 9}" width="36" height="7"/>`).join('');
const DIBUJOS = {
  poleaAlta: `<path class="l" d="M22 170H214M50 170V18H168M150 170V132"/>
    <svg x="0" y="22" width="240" height="158" viewBox="0 22 240 158"><g class="sube"><path class="c" d="M78 -40V112"/><rect class="m" x="60" y="100" width="36" height="16"/></g>
    <g class="baja"><path class="c" d="M168 -40V48"/><path class="l" d="M128 60L142 50H194L208 60"/></g></svg>${pila(60,121)}<rect class="m" x="126" y="124" width="50" height="12"/>`,
  poleaBaja: `<path class="l" d="M14 170H226M40 170V24H76V170M110 170V136M202 170V136"/>
    <svg x="0" y="28" width="240" height="152" viewBox="0 28 240 152"><g class="sube"><path class="c" d="M58 -40V112"/><rect class="m" x="42" y="100" width="32" height="16"/></g></svg>
    ${[0,1,2,3,4].map(i => `<rect class="n" x="42" y="${121 + i * 9}" width="32" height="7"/>`).join('')}
    <svg x="80" y="0" width="160" height="180" viewBox="80 0 160 180"><g style="animation:remo 2.4s ease-in-out infinite alternate"><path class="c" d="M0 112H122"/><path class="l" d="M124 98V126"/></g></svg>
    <rect class="m" x="96" y="128" width="122" height="13"/>`,
  banco: `<path class="l" d="M44 170H92M68 170V60M148 170H196M172 170V60M60 60V48M180 60V48"/><rect class="m" x="86" y="118" width="68" height="15"/><path class="l" d="M100 170V136M140 170V136"/>
    <g class="sube"><path class="l" d="M12 52H228"/><rect class="n" x="24" y="16" width="13" height="72" rx="3"/><rect class="m" x="40" y="28" width="9" height="48" rx="2"/><rect class="n" x="203" y="16" width="13" height="72" rx="3"/><rect class="m" x="191" y="28" width="9" height="48" rx="2"/></g>`,
  mancuernas: `<path class="l" d="M20 170H220M34 170V96M206 170V96M26 108H214M26 146H214"/>
    ${[52,104,156].map(x => `<path class="l" d="M${x} 134h32"/><rect class="n" x="${x - 6}" y="122" width="12" height="24" rx="2"/><rect class="n" x="${x + 26}" y="122" width="12" height="24" rx="2"/>`).join('')}
    <g class="sube"><path class="l" d="M84 84h72"/><rect class="m" x="66" y="62" width="22" height="44" rx="3"/><rect class="m" x="152" y="62" width="22" height="44" rx="3"/><path class="l" d="M60 76v16M180 76v16"/></g>`,
  prensa: `<path class="l" d="M16 170H226M206 170V26L92 140M40 170V150"/><path class="m" d="M26 150L70 150L84 138L74 128L62 136L44 92L28 98Z"/>
    <g class="empuja"><path class="l" d="M92 88L130 126"/><circle class="n" cx="130" cy="88" r="25"/><circle class="m" cx="130" cy="88" r="11"/></g>`,
  abdominal: `<path class="l" d="M22 170H218M60 170V138M182 170V66M182 66H206M172 84H198"/><path class="m" d="M36 140L44 152L190 78L183 65Z"/>
    <circle class="n" cx="206" cy="64" r="11"/><circle class="n" cx="172" cy="96" r="11"/>`,
  cinta: `<path class="l" d="M178 150L196 38L164 30"/><path class="l" d="M196 74H150"/><rect class="m" x="150" y="20" width="34" height="18" rx="3" transform="rotate(10 167 29)"/>
    <rect class="n" x="18" y="140" width="190" height="24" rx="12"/><path d="M32 152H194" class="corre" fill="none" stroke="#f2b01e" stroke-width="6"/><path class="l" d="M34 170h.1M192 170h.1"/>`,
  bici: `<path class="l" d="M40 170H92M150 170H206M66 170L104 116L88 62M104 116H164L178 170M164 116L154 40H184"/><path class="m" d="M66 50H110L104 62H74Z"/>
    <circle class="l" cx="160" cy="126" r="30"/><g class="gira"><circle cx="160" cy="126" r="26" fill="none"/><path class="c" d="M134 126H186M160 100V152"/></g>
    <g class="gira"><circle cx="106" cy="126" r="24" fill="none"/><path class="l" d="M106 104V148"/><rect class="m" x="94" y="98" width="24" height="9"/><rect class="m" x="94" y="145" width="24" height="9"/></g>`
};
// la polea baja usa un movimiento propio
document.head.insertAdjacentHTML('beforeend', '<style>@keyframes remo{12%{transform:none}88%,to{transform:translateX(34px)}}</style>');

$('baldosas').innerHTML = MAQUINAS.map(m => `
  <article class="baldosa">
    <svg viewBox="0 0 240 180" role="img" aria-label="Dibujo de ${m.nombre}">${DIBUJOS[m.dibujo]}</svg>
    <h3>${m.nombre}${m.cantidad ? ` (${m.cantidad})` : ''}</h3>
    <p class="trabaja">${m.trabaja}</p>
    <p>${m.texto}</p>
  </article>`).join('');

const GRUPOS = ['Todo','Pecho','Espalda','Brazos','Piernas','Abdomen','Cardio'];
$('filtros').innerHTML = GRUPOS.map((g, i) => `<button type="button" aria-pressed="${!i}">${g}</button>`).join('');
$('filtros').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  for (const x of $('filtros').children) x.setAttribute('aria-pressed', x === b);
  [...$('baldosas').children].forEach((t, i) => {
    const todo = b.textContent === 'Todo', va = MAQUINAS[i].grupos.includes(b.textContent);
    t.classList.toggle('si', !todo && va);
    t.classList.toggle('no', !todo && !va);
  });
});

/* =====================================================
   PROBÁ UNA REPETICIÓN: la pila de pesas
   ===================================================== */
const PLACAS = 12, ALTO_PLACA = 22, PISO = 450, RECORRIDO = 150;
const techo = PISO - PLACAS * ALTO_PLACA;
$('polea').innerHTML = `
  <rect x="20" y="${PISO + 6}" width="280" height="20" fill="#0f0e0d"/>
  <rect x="40" y="20" width="16" height="440" fill="#0f0e0d"/><rect x="264" y="20" width="16" height="440" fill="#0f0e0d"/>
  <rect x="40" y="14" width="240" height="20" fill="#0f0e0d"/>
  <path d="M110 34V456M210 34V456" stroke="#8b8478" stroke-width="7"/>
  <g id="subida"><path d="M160 -200V${techo}" stroke="#0f0e0d" stroke-width="5"/>
    <rect x="142" y="${techo - 16}" width="36" height="18" fill="#0f0e0d"/></g>
  ${Array.from({ length:PLACAS }, (_, i) => `<g class="placa"><rect x="80" y="${techo + i * ALTO_PLACA}" width="160" height="${ALTO_PLACA - 3}" rx="2" fill="#1d1b19"/><rect x="80" y="${techo + i * ALTO_PLACA}" width="160" height="3" fill="#57524b"/><text x="100" y="${techo + i * ALTO_PLACA + 15}" fill="#f4f0e7" font-size="13" font-weight="700" text-anchor="middle">${(i + 1) * 10}</text></g>`).join('')}
  <g id="perno"><rect x="222" y="0" width="52" height="7" fill="#c5301d"/><circle cx="278" cy="3.5" r="9" fill="#c5301d"/></g>
  <circle cx="160" cy="24" r="24" fill="#0f0e0d"/><circle cx="160" cy="24" r="8" fill="#f2b01e"/>`;

const placas = [...document.querySelectorAll('.placa')], peso = $('peso'), levantar = $('levantar');
const ALIENTO = ['Hacé 10 y te contamos algo.','Una. Dale que recién empieza.','Dos. Controlá la bajada.','Tres. Respirá.','Cuatro. Sin apuro.','Cinco. Ya vas por la mitad.','Seis. Ahora se pone lindo.','Siete. No aflojes.','Ocho. Quedan dos.','Nueve. ¡La última!','Diez. Eso fue con un dedo: vení a hacerlo en serio.'];
let altura = 0, velocidad = 0, apretado = false, arriba = false, reps = 0;

function ponerPerno() {
  $('pesoTexto').textContent = peso.value + ' kg';
  dibujarPila();
}
function dibujarPila() {
  const n = peso.value / 10, y = -altura * RECORRIDO;
  placas.forEach((p, i) => p.setAttribute('transform', `translate(0 ${i < n ? y : 0})`));
  $('subida').setAttribute('transform', `translate(0 ${y})`);
  $('perno').setAttribute('transform', `translate(0 ${techo + (n - 1) * ALTO_PLACA + 6 + y})`);
}
function sumarRep() {
  reps = reps >= 10 ? 1 : reps + 1;
  $('reps').textContent = reps;
  $('aliento').textContent = ALIENTO[reps];
}
function apretar(si) { apretado = si; levantar.classList.toggle('apretado', si); levantar.textContent = si ? '¡Arriba!' : 'Mantené apretado'; }
levantar.addEventListener('pointerdown', e => { levantar.setPointerCapture(e.pointerId); apretar(true); });
for (const ev of ['pointerup','pointercancel','blur']) levantar.addEventListener(ev, () => apretar(false));
levantar.addEventListener('contextmenu', e => e.preventDefault());
levantar.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); apretar(true); } });
levantar.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); apretar(false); } });
peso.addEventListener('input', ponerPerno);
ponerPerno();

function moverPila(dt) {
  if (!apretado && altura === 0) return;
  if (apretado) { velocidad = 2.3 - peso.value * .0135; }           // más peso, más lento
  else { velocidad = Math.min(velocidad, 0) - 5 * dt; }              // al soltar, cae
  altura += velocidad * dt;
  if (altura >= 1) { altura = 1; if (!arriba) { arriba = true; sumarRep(); } }
  if (altura <= 0) {
    altura = 0; arriba = false;
    if (!quieto && velocidad < -1) { const m = $('probaMaquina'); m.classList.remove('golpe'); void m.offsetWidth; m.classList.add('golpe'); }
    velocidad = 0;
  }
  dibujarPila();
}

/* =====================================================
   MOTOR: un solo bucle para todos los movimientos
   ===================================================== */
let antes = performance.now();
function cuadro(t) {
  const dt = Math.min((t - antes) / 1000, .05); antes = t;
  moverPila(dt);
  if (!quieto) {
    principal.mover(dt, t);
    muneca.mover(dt, t);
    if (portadaVisible) {
      foto.style.transform = `translateY(${Math.min(scrollY * .14, 60)}px)`;
      ctx.clearRect(0, 0, ancho, alto);
      if (Math.random() < .25) polvo.push({ x:Math.random() * ancho, y:alto, vx:.2, vy:-.5 - Math.random() * .5, r:1.3, vida:1 });
      ctx.fillStyle = '#f4f0e7';
      polvo = polvo.filter(p => (p.vida -= .009) > 0);
      for (const p of polvo) {
        p.x += p.vx; p.y += p.vy; p.vx *= .975; p.vy = p.vy * .975 + .006;
        ctx.globalAlpha = p.vida * .5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
      }
    }
  }
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);

/* =====================================================
   LOS MUÑECOS QUE ENTRENAN
   En la inscripción: cada respuesta suma un disco y al anotarse festeja.
   En Mujeres: ella levanta mancuernas, un brazo por vez.
   ===================================================== */
const DISCOS = [ [130,'#c5301d'], [130,'#f2b01e'], [106,'#0f0e0d'], [84,'#f4f0e7'], [62,'#c5301d'] ];
const PIEL = '#d99a6c', NEGRO = '#0f0e0d', PELO = '#3a2417';

function dibujarPersona(ella, mancuernas) {
  const trazo = (p, color, grosor) => `<path data-p="${p}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const miembro = (p, grosor, color) => trazo(p + 'B', NEGRO, grosor + 9) + trazo(p, color, grosor);
  const zapato = ella ? '#f4f0e7' : '#c5301d', pierna = ella ? '#1d1b19' : PIEL, brazo = ella ? 20 : 25;
  const ropa = ella ? `
    <path d="M304 200Q350 184 396 200Q396 236 386 262Q400 284 402 312L350 322L298 312Q300 284 314 262Q304 236 304 200Z" fill="${PIEL}" stroke="${NEGRO}" stroke-width="5"/>
    <path d="M298 300Q350 288 402 300L406 346H357L350 330L343 346H294Z" fill="#1d1b19" stroke="${NEGRO}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M298 306Q350 294 402 306" fill="none" stroke="#f2b01e" stroke-width="6"/>
    <path d="M318 192Q324 216 350 218T382 192L396 200Q398 234 388 256Q350 266 312 256Q302 234 304 200Z" fill="#f2b01e" stroke="${NEGRO}" stroke-width="5" stroke-linejoin="round"/>` : `
    <path d="M306 288H394L408 346H357L350 326L343 346H292Z" fill="#f2b01e" stroke="${NEGRO}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M296 196Q350 178 404 196Q408 250 394 294H306Q292 250 296 196Z" fill="#1d1b19" stroke="${NEGRO}" stroke-width="5"/>
    <path d="M326 188Q350 226 374 188" fill="${PIEL}" stroke="${NEGRO}" stroke-width="5"/>
    <path d="M334 262v-14M366 262v-14M334 255h32" stroke="#f4f0e7" stroke-width="6" stroke-linecap="round"/>`;
  const cara = `<circle cx="313" cy="142" r="9" fill="${PIEL}" stroke="${NEGRO}" stroke-width="4"/><circle cx="387" cy="142" r="9" fill="${PIEL}" stroke="${NEGRO}" stroke-width="4"/>
      <path d="M314 134Q314 98 350 98T386 134V148Q386 184 350 184T314 148Z" fill="${PIEL}" stroke="${NEGRO}" stroke-width="5"/>`;
  const pelo = ella ? `
      <path d="M311 134Q306 92 350 90T389 134Q380 112 352 110Q322 112 311 134Z" fill="${PELO}" stroke="${NEGRO}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M314 122Q350 106 386 122V111Q350 95 314 111Z" fill="#f4f0e7" stroke="${NEGRO}" stroke-width="4"/>
      <circle cx="313" cy="156" r="3.5" fill="#f2b01e"/><circle cx="387" cy="156" r="3.5" fill="#f2b01e"/>
      <path d="M329 137l-7-4M371 137l7-4" stroke="${NEGRO}" stroke-width="3" stroke-linecap="round"/>` : `
      <path d="M314 146Q318 156 330 154H370Q382 156 386 146Q388 188 350 190Q312 188 314 146Z" fill="${PELO}"/>
      <path d="M313 126Q350 114 387 126V112Q350 100 313 112Z" fill="#c5301d" stroke="${NEGRO}" stroke-width="4"/>`;
  const disco = ([h, c], i, lado) => `<rect class="disco ${lado}" x="${lado === 'izq' ? 162 - i * 25 : 516 + i * 25}" y="${-h / 2}" width="22" height="${h}" rx="5" fill="${c}" stroke="${NEGRO}" stroke-width="4"/>`;
  const mancuerna = p => `<g data-p="${p}"><rect x="-40" y="-6" width="80" height="12" fill="#57524b" stroke="${NEGRO}" stroke-width="3"/>${[-52, 30].map(x => `<rect x="${x}" y="-24" width="22" height="48" rx="5" fill="#f2b01e" stroke="${NEGRO}" stroke-width="5"/>`).join('')}</g>`;
  const hierro = mancuernas ? mancuerna('mancI') + mancuerna('mancD') : `<g data-p="fierro">
    <rect x="40" y="-5" width="620" height="10" rx="4" fill="#57524b" stroke="${NEGRO}" stroke-width="3"/>
    <rect x="186" y="-15" width="10" height="30" fill="${NEGRO}"/><rect x="504" y="-15" width="10" height="30" fill="${NEGRO}"/>
    ${DISCOS.map((d, i) => disco(d, i, 'izq') + disco(d, i, 'der')).join('')}</g>`;
  const gota = '<path data-p="gota" d="M0 0q7 11 0 15q-7-4 0-15z" fill="#5aa9d6"/>';
  return `
  <ellipse cx="350" cy="414" rx="150" ry="11" fill="${NEGRO}" opacity=".25"/>
  ${ella ? `<g data-p="cola"><path d="M350 104Q398 82 420 124Q432 162 412 194Q408 166 394 146Q380 122 350 116Z" fill="${PELO}" stroke="${NEGRO}" stroke-width="5" stroke-linejoin="round"/></g>` : ''}
  ${miembro('piernaI', ella ? 27 : 30, pierna)}${miembro('piernaD', ella ? 27 : 30, pierna)}
  <path d="M268 412q2-24 30-24h22v24zM432 412q-2-24-30-24h-22v24z" fill="${zapato}" stroke="${NEGRO}" stroke-width="5" stroke-linejoin="round"/>
  <g data-p="cuerpo">
    ${ella ? `<rect x="336" y="170" width="28" height="36" rx="10" fill="${PIEL}"/>` : ''}${ropa}
    <rect x="${ella ? 337 : 334}" y="164" width="${ella ? 26 : 32}" height="32" rx="12" fill="${PIEL}"/>
    ${cara}${pelo}
    <g data-p="ojos"><circle cx="336" cy="139" r="4.5" fill="${NEGRO}"/><circle cx="364" cy="139" r="4.5" fill="${NEGRO}"/></g>
    <path data-p="cejas" fill="none" stroke="${NEGRO}" stroke-width="${ella ? 3.5 : 5}" stroke-linecap="round"/>
    <path data-p="boca" fill="#f4f0e7" stroke="${NEGRO}" stroke-width="3" stroke-linejoin="round"/>
  </g>
  ${gota}${gota}${gota}
  ${hierro}
  ${miembro('brazoI', brazo, PIEL)}${miembro('brazoD', brazo, PIEL)}
  <circle data-p="manoI" r="${ella ? 14 : 17}" fill="${PIEL}" stroke="${NEGRO}" stroke-width="5"/><circle data-p="manoD" r="${ella ? 14 : 17}" fill="${PIEL}" stroke="${NEGRO}" stroke-width="5"/>`;
}

function crearMuneco(svg, { ella = false, mancuernas = false } = {}) {
  let partes, gotas, carga = 0, fase = 0, visible = false;
  const suave = s => { s = Math.min(1, Math.max(0, s)); return s * s * (3 - 2 * s); };
  const yo = { festejo:false, vestir, cargar, mover };

  function vestir(nueva) {
    ella = nueva;
    svg.innerHTML = dibujarPersona(ella, mancuernas);
    partes = Object.fromEntries([...svg.querySelectorAll('[data-p]')].map(e => [e.dataset.p, e]));
    gotas = [...svg.querySelectorAll('[data-p=gota]')];
    cargar(carga);
    posar(quieto ? 1 : 0, quieto ? 1 : 0, 1000);
  }
  function cargar(n) {
    carga = n;
    for (const lado of ['.izq', '.der']) svg.querySelectorAll(lado).forEach((d, i) => d.classList.toggle('puesto', i < n));
  }
  // fI y fD: 0 = peso en el hombro, 1 = brazo estirado
  function posar(fI, fD, t) {
    const alto = Math.max(fI, fD), pesado = carga >= 4 && !yo.festejo;
    const temblor = pesado && alto > .1 && alto < .95 ? Math.sin(t / 28) * 1.8 : 0;
    const baja = mancuernas ? 5 * (1 - alto) : 16 * (1 - alto);
    const poner = (p, a, v) => partes[p].setAttribute(a, v);
    poner('cuerpo', 'transform', `translate(0 ${baja})`);
    if (partes.cola) poner('cola', 'transform', `translate(0 ${baja}) rotate(${Math.sin(t / 420) * 5 - baja * .3} 360 108)`);
    for (const [lado, s, f] of [['I', -1, fI], ['D', 1, fD]]) {
      // brazo: calcula el codo a partir del hombro y la mano
      const manoY = 196 + baja - f * (134 + baja) + temblor;
      const hx = ella ? 42 : 46, hy = 208 + baja, mx = 92, dx = mx - hx, dy = manoY - hy, d = Math.min(Math.hypot(dx, dy), 154);
      const k = Math.sqrt(78 * 78 - d * d / 4), cx = hx + dx / 2 - dy / d * k, cy = hy + dy / 2 + dx / d * k;
      const x = v => 350 + s * v;
      const brazo = `M${x(hx)} ${hy}L${x(cx)} ${cy}L${x(mx)} ${manoY}`;
      const pierna = `M${x(28)} ${340 + baja}L${x(38 + baja * 1.1)} ${370 + baja * .3}L${x(42)} 396`;
      poner('brazo' + lado, 'd', brazo); poner('brazo' + lado + 'B', 'd', brazo);
      poner('pierna' + lado, 'd', pierna); poner('pierna' + lado + 'B', 'd', pierna);
      poner('mano' + lado, 'cx', x(mx)); poner('mano' + lado, 'cy', manoY);
      if (mancuernas) poner('manc' + lado, 'transform', `translate(${x(mx)} ${manoY})`);
      else if (lado === 'D') poner('fierro', 'transform', `translate(0 ${manoY}) rotate(${temblor * .3} 350 0)`);
    }
    const fuerza = !yo.festejo && carga >= 3;
    poner('cejas', 'd', fuerza ? 'M326 128L342 133M374 128L358 133' : 'M327 131Q335 126 343 130M373 131Q365 126 357 130');
    poner('boca', 'd', fuerza ? 'M338 163H362V173H338Z M346 163V173 M354 163V173' : 'M337 162H363Q360 176 350 176T337 162Z');
    poner('ojos', 'transform', t % 3400 < 130 ? 'translate(0 125) scale(1 .1)' : '');
    gotas.forEach((g, i) => {
      const p = (t / 900 + i / 3) % 1, lado = i % 2 ? 1 : -1;
      g.setAttribute('transform', `translate(${350 + lado * (44 + p * 34)} ${112 + baja - Math.sin(p * 3.14) * 24 + p * 46})`);
      g.style.opacity = pesado && !quieto ? 1 - p : 0;
    });
  }
  function mover(dt, t) {
    if (!visible) return;
    if (yo.festejo) { const f = 1 - Math.abs(Math.sin(t / 260)) * .07; posar(f, f, t); return; }
    fase = (fase + dt / (mancuernas ? 2.8 : 1.7 + carga * .32)) % 1;      // más discos, más lento
    const onda = f => suave((.5 - Math.abs(f % 1 - .5)) * 2.6 - .15);
    if (mancuernas) posar(suave(Math.sin(fase * 6.283) * 1.3), suave(-Math.sin(fase * 6.283) * 1.3), t);
    else { const f = onda(fase); posar(f, f, t); }
  }
  const vigia = new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; });
  vigia.observe(svg);
  vestir(ella);
  return yo;
}
const principal = crearMuneco($('barra'));
const muneca = crearMuneco($('munecaMujeres'), { ella:true, mancuernas:true });

const botonesQuien = [...document.querySelectorAll('.quien button')];
function elegirPersonaje(ella) {
  principal.vestir(ella);
  botonesQuien.forEach(b => b.setAttribute('aria-pressed', (b.dataset.ella === '1') === ella));
}
botonesQuien.forEach(b => b.addEventListener('click', () => elegirPersonaje(b.dataset.ella === '1')));

/* =====================================================
   RUTINAS
   ===================================================== */
const DIA_TIPO = {
  completoA: ['Cuerpo completo A', ['Prensa de piernas','Press en banco plano','Jalón en polea alta','Vuelos laterales con mancuernas','Abdominales en banco']],
  completoB: ['Cuerpo completo B', ['Sentadilla con mancuerna','Remo en polea baja','Press de hombros con mancuernas','Curl de bíceps','Extensión de tríceps en polea']],
  empuje:    ['Pecho, hombros y tríceps', ['Press en banco plano','Press con mancuernas','Press de hombros con mancuernas','Vuelos laterales con mancuernas','Extensión de tríceps en polea']],
  tiron:     ['Espalda y bíceps', ['Jalón en polea alta','Remo en polea baja','Remo con mancuerna','Curl con barra','Curl con mancuernas']],
  piernas:   ['Piernas y abdomen', ['Prensa de piernas','Sentadilla con mancuerna','Peso muerto rumano','Estocadas con mancuernas','Abdominales en banco']],
  gluteosA:  ['Glúteos y parte de atrás de la pierna', ['Empuje de cadera con barra','Peso muerto rumano','Prensa con los pies altos','Patada de glúteo en polea baja','Abducción de cadera en polea baja']],
  gluteosB:  ['Piernas y glúteos', ['Sentadilla con mancuerna','Estocadas con mancuernas','Prensa de piernas','Puente de glúteos','Abdominales en banco']],
  superior:  ['Espalda, hombros y brazos', ['Jalón en polea alta','Remo en polea baja','Press con mancuernas','Press de hombros con mancuernas','Extensión de tríceps en polea']],
  zonaMedia: ['Cardio y zona media', ['Abdominales en banco','Plancha','Remo en polea baja','Estocadas con mancuernas']]
};
const SEMANAS = {
  2: ['completoA','completoB'],
  3: ['empuje','tiron','piernas'],
  '3cero': ['completoA','completoB','completoA'],
  4: ['empuje','piernas','tiron','zonaMedia'],
  5: ['empuje','tiron','piernas','completoB','zonaMedia']
};
// semanas según el foco elegido
const SEMANAS_FOCO = {
  gluteos:  { 2:['gluteosA','completoB'], 3:['gluteosA','superior','gluteosB'], 4:['gluteosA','superior','gluteosB','zonaMedia'], 5:['gluteosA','superior','gluteosB','zonaMedia','piernas'] },
  superior: { 2:['superior','completoA'], 3:['empuje','piernas','tiron'], 4:['empuje','tiron','piernas','superior'], 5:['empuje','tiron','piernas','superior','zonaMedia'] }
};
const FOCO = { parejo:'Todo el cuerpo', gluteos:'Glúteos y piernas', superior:'Espalda y brazos' };
const CUANDO = { 2:['Lunes','Jueves'], 3:['Lunes','Miércoles','Viernes'], 4:['Lunes','Martes','Jueves','Viernes'], 5:['Lunes','Martes','Miércoles','Jueves','Viernes'] };
const CARGA = {
  musculo: { nombre:'Ganar músculo',     cero:'3 × 12', medio:'4 × 10', alto:'4 × 8', descanso:'90 segundos', cardio:8 },
  fuerza:  { nombre:'Tener más fuerza',  cero:'3 × 8',  medio:'4 × 6',  alto:'5 × 5', descanso:'2 a 3 minutos', cardio:5 },
  forma:   { nombre:'Ponerme en forma',  cero:'2 × 15', medio:'3 × 15', alto:'4 × 15', descanso:'45 a 60 segundos', cardio:20 },
  volver:  { nombre:'Volver a entrenar', cero:'2 × 12', medio:'2 × 12', alto:'3 × 12', descanso:'90 segundos', cardio:10 }
};
const NIVEL = { cero:'Arranco de cero', medio:'Ya entrené antes', alto:'Entreno siempre' };

function armarRutina({ objetivo, nivel, dias, foco }) {
  const c = CARGA[objetivo], clave = nivel === 'cero' && dias === '3' ? '3cero' : dias;
  const semana = SEMANAS_FOCO[foco]?.[dias] || SEMANAS[clave];
  return semana.map((tipo, i) => {
    const [titulo, ejercicios] = DIA_TIPO[tipo];
    return { dia:CUANDO[dias][i], titulo, ejercicios:[
      ['Entrada en calor en bici', '5 min'],
      ...ejercicios.map(e => [e, e === 'Plancha' ? '3 × 30 s' : c[nivel]]),
      ['Cierre en cinta', (tipo === 'zonaMedia' ? Math.max(20, c.cardio) : c.cardio) + ' min']
    ]};
  });
}

/* =====================================================
   FORMULARIO
   ===================================================== */
const formulario = $('formulario');
const leer = () => Object.fromEntries(new FormData(formulario));

function pintarPizarra() {
  const d = leer(), p = $('pizarra');
  if (d.rutina === 'profe') {
    p.innerHTML = `<h3>La arma el entrenador</h3>
      <p>El primer día charlan sobre lo que buscás, prueba con vos los ejercicios y te deja la rutina a medida.</p>
      <ul><li>Traé ropa cómoda y zapatillas</li><li>Toalla y botella de agua</li><li>Contale si tenés alguna lesión o molestia</li></ul>`;
  } else if (d.objetivo && d.nivel && d.dias) {
    const c = CARGA[d.objetivo];
    p.innerHTML = `<h3>Tu semana: ${d.dias} días</h3><p>Descanso entre series: ${c.descanso}.</p>` +
      armarRutina(d).map(x => `<div><h4>${x.dia}: ${x.titulo}</h4><ul>${x.ejercicios.map(e => `<li>${e[0]}<b>${e[1]}</b></li>`).join('')}</ul></div>`).join('') +
      `<p class="chica">Es una guía para arrancar. El entrenador la ajusta con vos y te marca los pesos.</p>`;
  } else {
    const falta = [!d.objetivo && 'qué buscás', !d.nivel && 'tu experiencia', !d.dias && 'cuántos días venís'].filter(Boolean);
    p.innerHTML = `<h3>Tu rutina aparece acá</h3><p>Falta elegir ${falta.join(', ').replace(/, ([^,]*)$/, ' y $1')}.</p>`;
  }
}
function actualizar() {
  const d = leer();
  const n = [d.objetivo, d.nivel, d.dias, d.rutina, d.nombre.trim() && d.telefono.trim()].filter(Boolean).length;
  principal.cargar(n);
}
formulario.addEventListener('input', () => {
  actualizar(); $('error').textContent = '';
  if (principal.festejo) { principal.festejo = false; $('escena').append($('barra')); }   // el muñeco vuelve a entrenar
  $('listo').hidden = true;
});
formulario.addEventListener('change', e => { if (e.target.type === 'radio') pintarPizarra(); });

formulario.addEventListener('submit', e => {
  e.preventDefault();
  const d = leer();
  const fallas = [
    [!d.objetivo, 'Elegí qué buscás.', 'obj-musculo'],
    [!d.nivel, 'Elegí cuánta experiencia tenés.', 'niv-cero'],
    [!d.dias, 'Elegí cuántos días querés venir.', 'dia-2'],
    [!d.rutina, 'Elegí quién arma la rutina.', 'rut-web'],
    [d.nombre.trim().length < 2, 'Escribí tu nombre.', 'nombre'],
    [d.telefono.replace(/\D/g, '').length < 8, 'Escribí tu WhatsApp con código de área.', 'telefono']
  ].find(f => f[0]);
  if (fallas) { $('error').textContent = fallas[1]; $(fallas[2]).focus(); return; }

  const lineas = [
    'Hola Docker\'s Gym, me quiero anotar.', '',
    `Nombre: ${d.nombre.trim()}`, `WhatsApp: ${d.telefono.trim()}`,
    `Objetivo: ${CARGA[d.objetivo].nombre}`, `Experiencia: ${NIVEL[d.nivel]}`,
    `Días por semana: ${d.dias}`, `Foco: ${FOCO[d.foco]}`, `Horario: ${d.turno}`,
    `Rutina: ${d.rutina === 'profe' ? 'a criterio del entrenador' : 'la sugerida en la web'}`
  ];
  if (d.nota.trim()) lineas.push(`Para el entrenador: ${d.nota.trim()}`);
  if (d.rutina === 'web') armarRutina(d).forEach(x => lineas.push('', `${x.dia}: ${x.titulo}`, ...x.ejercicios.map(j => `- ${j[0]}: ${j[1]}`)));
  const texto = lineas.join('\n');

  $('listoTitulo').textContent = `Barra cargada, ${d.nombre.trim().split(/\s+/)[0]}`;
  $('mensaje').textContent = texto;
  $('enviar').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  principal.festejo = true; $('listo').prepend($('barra'));                    // festeja con la barra arriba
  $('listo').hidden = false;
  $('listo').focus({ preventScroll:true });
  $('listo').scrollIntoView({ block:'center' });
});
$('copiar').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('mensaje').textContent); $('copiar').textContent = 'Copiado'; }
  catch { getSelection().selectAllChildren($('mensaje')); $('copiar').textContent = 'Texto seleccionado: copialo'; }
  setTimeout(() => { $('copiar').textContent = 'Copiar mensaje'; }, 2500);
});
actualizar();
pintarPizarra();

/* =====================================================
   MUJERES: foco de la rutina
   ===================================================== */
const EJEMPLOS = { gluteos:'gluteosA', parejo:'completoA', superior:'superior' };
let focoElegido = 'gluteos';
function pintarFoco() {
  $('focos').innerHTML = Object.keys(EJEMPLOS).map(f => `<button type="button" data-foco="${f}" aria-pressed="${f === focoElegido}">${FOCO[f]}</button>`).join('');
  const [titulo, ejercicios] = DIA_TIPO[EJEMPLOS[focoElegido]];
  $('diaEjemplo').innerHTML = `<h3>Un día así: ${titulo.toLowerCase()}</h3><ol>${ejercicios.map(e => `<li>${e}</li>`).join('')}</ol>`;
}
$('focos').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  focoElegido = b.dataset.foco; pintarFoco();
  document.querySelector(`[data-foco=${focoElegido}]`).focus();
});
$('armarSemana').addEventListener('click', () => {       // lleva el foco elegido al formulario
  $('foc-' + focoElegido).checked = true;
  elegirPersonaje(true); pintarPizarra();
});
pintarFoco();

/* =====================================================
   INTRO: la persiana
   ===================================================== */
const INTRO = true;               // false = la web abre directo, sin intro
const ESPERA = 4000;              // si nadie la toca, se levanta sola
const persiana = $('persiana'), logoPortada = document.querySelector('.portada-logo');
let relojIntro = 0, dedoY = null, corrida = 0;

function cerrarPersiana() {
  persiana.hidden = false; persiana.className = 'persiana'; persiana.style.transform = '';
  document.documentElement.classList.add('cerrada');
  relojIntro = setTimeout(abrirPersiana, ESPERA);
}
function abrirPersiana() {
  if (persiana.hidden || persiana.classList.contains('arriba')) return;
  clearTimeout(relojIntro);
  try { sessionStorage.setItem('persiana', '1'); } catch {}
  persiana.classList.remove('siguiendo');
  const subir = () => {
    persiana.style.transform = ''; persiana.classList.remove('tiron'); persiana.classList.add('arriba');
    document.documentElement.classList.remove('cerrada');
    logoPortada.src = 'img/logo-animado.svg?' + Date.now();          // el logo se dibuja al abrir
    setTimeout(() => soplar(ancho * .5, alto * .7, 200), 500);
    setTimeout(() => { persiana.hidden = true; }, 1300);
  };
  if (corrida > 20) subir();
  else { persiana.classList.add('tiron'); setTimeout(subir, 420); }  // primero un tirón, después sube
  corrida = 0;
}
// se puede tocar o arrastrar hacia arriba
persiana.addEventListener('pointerdown', e => { dedoY = e.clientY; corrida = 0; clearTimeout(relojIntro); persiana.setPointerCapture(e.pointerId); persiana.classList.add('siguiendo'); });
persiana.addEventListener('pointermove', e => { if (dedoY === null) return; corrida = Math.max(0, dedoY - e.clientY); persiana.style.transform = `translateY(${-corrida}px)`; });
for (const ev of ['pointerup','pointercancel']) persiana.addEventListener(ev, () => { if (dedoY !== null) { dedoY = null; abrirPersiana(); } });
persiana.addEventListener('wheel', abrirPersiana, { passive:true });
$('subirPersiana').addEventListener('click', abrirPersiana);
document.addEventListener('keydown', e => { if (e.key === 'Escape') abrirPersiana(); });
$('bajarPersiana').addEventListener('click', () => { scrollTo({ top:0, behavior:'instant' }); cerrarPersiana(); });

if (!INTRO || quieto) persiana.hidden = true;
if (!persiana.hidden) cerrarPersiana();

/* =====================================================
   MAPA: si el navegador bloquea Google Maps, queda el cartel con el link
   ===================================================== */
let mapaBloqueado = false;
document.addEventListener('securitypolicyviolation', e => {
  if (/frame|child|default/.test(e.effectiveDirective)) { mapaBloqueado = true; document.querySelector('.mapa iframe')?.remove(); }
});
const mapa = document.createElement('iframe');
mapa.title = 'Mapa de Docker\'s Gym en Valette 66, Monte Grande';
mapa.src = 'https://www.google.com/maps?q=Docker%27s%20GYM%2C%20Av.%20Luciano%20Valette%2066%2C%20Monte%20Grande&z=16&output=embed';
mapa.addEventListener('load', () => setTimeout(() => { if (!mapaBloqueado) mapa.classList.add('visible'); }, 400));
$('mapa').append(mapa);
}
