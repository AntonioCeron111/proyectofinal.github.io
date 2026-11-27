/* =========================================================
   Estado y guardado (localStorage)
   ========================================================= */
var CLAVE = 'uvp_pantera_save_v3';
var TITULO = document.title;

/* Economía de XP (valores bajos = la pantera evoluciona más despacio) */
var XP = { entrega: 20, aTiempo: 10, tarea: 8, juego: 3, juegoTopeDia: 30, sesionPorMin: 0.6 };
var MAX_DIA = 3; /* entregas con XP por materia y por día */

var MATERIAS = [
  { id: 'fp',  n: 'Fundamentos de Programación',      ic: '💻',  c: '#6a2fb0' },
  { id: 'pal', n: 'Pensamiento Analítico y Lógico',   ic: '🧩',  c: '#2f74e0' },
  { id: 'mat', n: 'Matemáticas',                      ic: '📐',  c: '#b4600f' },
  { id: 'pc',  n: 'Pensamiento Crítico',              ic: '🔍',  c: '#14806b' },
  { id: 'ac',  n: 'Autonomía y Carácter',             ic: '🌱',  c: '#c23a30' },
  { id: 'red', n: 'Redes',                            ic: '🌐',  c: '#0b7792' },
  { id: 'ia',  n: 'Interfaces Avanzadas',             ic: '🖥️', c: '#a12f8a' }
];
function crear(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

function porDefecto() {
  return { nombre: 'Garra', animo: 70, xp: 0,
           ultimaVez: Date.now(), tareas: [], sesiones: [], entregas: [], enfoque: null, juegoDia: '', juegoXp: 0 };
}
function cargar() {
  try {
    var crudo = localStorage.getItem(CLAVE);
    if (!crudo) return null;
    var o = JSON.parse(crudo), d = porDefecto();
    for (var k in d) if (!(k in o)) o[k] = d[k];
    if (!Array.isArray(o.tareas)) o.tareas = [];
    if (!Array.isArray(o.sesiones)) o.sesiones = [];
    if (!Array.isArray(o.entregas)) o.entregas = [];
    return o;
  } catch (e) { return null; }
}
var estado = cargar() || porDefecto();

function guardar() {
  try { estado.ultimaVez = Date.now(); localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) {}
}
function aplicarTiempoAusente() {
  var min = (Date.now() - (estado.ultimaVez || Date.now())) / 60000;
  if (min <= 0) return;
  estado.animo = limitar(estado.animo - Math.min(30, min * 0.05));
}

/* =========================================================
   Utilidades
   ========================================================= */
function $(id) { return document.getElementById(id); }
function limitar(n) { return Math.max(0, Math.min(100, n)); }
function nombre() { return (estado.nombre || '').trim() || 'Tu pantera'; }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function fechaLocal(ts) { var d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function fmtMin(m) { return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; }
function mezclar(arr) { return arr.slice().sort(function () { return Math.random() - 0.5; }); }
function diasPara(f) {
  var p = f.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]), h = new Date();
  h = new Date(h.getFullYear(), h.getMonth(), h.getDate());
  return Math.round((d - h) / 86400000);
}

var pet = $('pet'), msg = $('msg'), nombreInput = $('nombre'), habitat = $('habitat');
function decir(t) { msg.textContent = t; }

var toastTimer = null;
function mostrarToast(t) {
  var el = $('toast'); el.textContent = t; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3600);
}

/* =========================================================
   Niveles y evolución
   ========================================================= */
var NIVELES = [
  { min: 0,   nombre: 'Cachorro' },
  { min: 150, nombre: 'Juvenil con uniforme' },
  { min: 400, nombre: 'Guerrera con capa' },
  { min: 800, nombre: 'Veterana con aura' },
  { min: 1400, nombre: 'Leyenda UVP' }
];
function nivelActual() {
  var n = NIVELES[0];
  for (var i = 0; i < NIVELES.length; i++) if (estado.xp >= NIVELES[i].min) n = NIVELES[i];
  return n;
}
function numNivel() { return NIVELES.indexOf(nivelActual()) + 1; }

function sumarXp(cant) {
  var antes = numNivel();
  estado.xp += cant;
  var despues = numNivel();
  if (despues > antes) {
    mostrarToast('¡' + nombre() + ' evolucionó a ' + NIVELES[despues - 1].nombre + '!');
    habitat.classList.remove('evolving'); void habitat.offsetWidth; habitat.classList.add('evolving');
    setTimeout(function () { habitat.classList.remove('evolving'); }, 1300);
  }
  guardar();
}

/* =========================================================
   Cuidado de la mascota
   ========================================================= */
nombreInput.value = estado.nombre;
nombreInput.addEventListener('input', function () { estado.nombre = nombreInput.value; guardar(); });

function pasarTiempo() {
  estado.animo = limitar(estado.animo - 0.03);
  guardar(); actualizar();
}

function pintarBarra(c) {
  var v = Math.round(estado[c]);
  $('f-' + c).style.width = v + '%'; $('n-' + c).textContent = v;
}

var ultimoNivelGaleria = -1;
function actualizar() {
  pintarBarra('animo');

  var cara = estado.animo < 25 ? 'sad' : estado.animo > 60 ? 'happy' : 'neutral';

  var lv = numNivel(), clases = 'pet-svg ' + cara + ' lv' + lv;
  for (var i = 2; i <= 5; i++) if (lv >= i) clases += ' ge' + i;
  if (estado.enfoque) clases += ' studying';
  pet.setAttribute('class', clases);

  var nivel = nivelActual(), idx = lv - 1, sig = NIVELES[idx + 1];
  $('nivel-txt').textContent = 'Nivel ' + lv + ' · ' + nivel.nombre;
  $('xp-txt').textContent = Math.round(estado.xp) + ' XP';
  var pct = sig ? ((estado.xp - nivel.min) / (sig.min - nivel.min)) * 100 : 100;
  $('xp-fill').style.width = limitar(pct) + '%';
  $('xp-sub').textContent = sig ? 'Faltan ' + (sig.min - Math.round(estado.xp)) + ' XP para ' + sig.nombre : 'Nivel máximo alcanzado';

  if (lv !== ultimoNivelGaleria) { ultimoNivelGaleria = lv; refrescarGaleria(); }
  if (!msg.textContent) decir(recordatorio() || 'Entrega archivos y estudia con ' + nombre() + ' para ganar XP.');
}

/* =========================================================
   Pestañas
   ========================================================= */
var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
function abrirTab(id) {
  tabs.forEach(function (t) {
    var on = t.getAttribute('data-tab') === id;
    t.setAttribute('aria-selected', on ? 'true' : 'false');
    t.tabIndex = on ? 0 : -1;
    $('p-' + t.getAttribute('data-tab')).hidden = !on;
  });
}
tabs.forEach(function (t, i) {
  t.addEventListener('click', function () { abrirTab(t.getAttribute('data-tab')); });
  t.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    abrirTab(n.getAttribute('data-tab')); n.focus();
  });
});

/* =========================================================
   INNOVACIÓN 1: Sesiones de enfoque (estudio con tu pantera)
   ========================================================= */
var durSel = 25, relojId = null;
var relojEl = $('reloj'), barEl = $('reloj-bar'), btnEnfoque = $('btn-enfoque');

Array.prototype.forEach.call(document.querySelectorAll('.dur'), function (b) {
  b.addEventListener('click', function () {
    if (estado.enfoque) return;
    durSel = +b.getAttribute('data-min');
    pintarEnfoqueUI();
  });
});

function pitido() {
  try {
    var C = window.AudioContext || window.webkitAudioContext, c = new C();
    var o = c.createOscillator(), g = c.createGain();
    o.connect(g); g.connect(c.destination); o.type = 'sine'; o.frequency.value = 660;
    g.gain.setValueAtTime(0.15, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.8);
    o.start(); o.stop(c.currentTime + 0.8);
  } catch (e) {}
}

function pintarEnfoqueUI() {
  var corriendo = !!estado.enfoque;
  if (corriendo) durSel = estado.enfoque.min;
  Array.prototype.forEach.call(document.querySelectorAll('.dur'), function (b) {
    b.setAttribute('aria-checked', (+b.getAttribute('data-min') === durSel) ? 'true' : 'false');
    b.disabled = corriendo;
  });
  $('materia').disabled = corriendo;
  btnEnfoque.textContent = corriendo ? 'Cancelar sesión' : 'Empezar a estudiar';
  btnEnfoque.className = 'b-main' + (corriendo ? ' stop' : '');
  if (!corriendo) { relojEl.textContent = pad(durSel) + ':00'; barEl.style.width = '0'; document.title = TITULO; }
}

function tickReloj() {
  var e = estado.enfoque;
  if (!e) { detenerReloj(); return; }
  var resta = e.fin - Date.now();
  if (resta <= 0) { completarEnfoque(); return; }
  var s = Math.ceil(resta / 1000), txt = pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  relojEl.textContent = txt;
  barEl.style.width = ((e.min * 60000 - resta) / (e.min * 60000) * 100) + '%';
  document.title = '⏱ ' + txt + ' · Pantera UVP';
}
function arrancarReloj() { detenerReloj(); relojId = setInterval(tickReloj, 1000); tickReloj(); }
function detenerReloj() { if (relojId) { clearInterval(relojId); relojId = null; } }

function iniciarEnfoque() {
  if (estado.enfoque) return;
  estado.enfoque = { fin: Date.now() + durSel * 60000, min: durSel, materia: $('materia').value.trim() || 'General' };
  decir(nombre() + ' se puso los lentes. ¡A estudiar ' + estado.enfoque.materia + '!');
  guardar(); pintarEnfoqueUI(); arrancarReloj(); actualizar();
}
function completarEnfoque() {
  var e = estado.enfoque;
  if (!e) return;
  estado.enfoque = null; detenerReloj();
  estado.sesiones.push({ materia: e.materia, min: e.min, ts: Date.now() });
  if (estado.sesiones.length > 400) estado.sesiones = estado.sesiones.slice(-400);
  var xp = Math.max(1, Math.round(e.min * XP.sesionPorMin));
  estado.animo = limitar(estado.animo + 10);
  decir('¡Sesión completa! ' + e.min + ' min de ' + e.materia + ' = +' + xp + ' XP. ' + nombre() + ' está orgullosa.');
  sumarXp(xp); pitido();
  pintarEnfoqueUI(); pintarEstadisticas(); actualizar();
}
function cancelarEnfoque() {
  if (!estado.enfoque) return;
  estado.enfoque = null; detenerReloj();
  decir('Sesión cancelada. No se sumó XP, pero puedes intentarlo otra vez.');
  guardar(); pintarEnfoqueUI(); actualizar();
}
btnEnfoque.addEventListener('click', function () { estado.enfoque ? cancelarEnfoque() : iniciarEnfoque(); });

function pintarEstadisticas() {
  var hoy = fechaLocal(Date.now()), desde = Date.now() - 7 * 86400000;
  var mHoy = 0, mSem = 0, porMat = {}, dias = {};
  estado.sesiones.forEach(function (s) {
    dias[fechaLocal(s.ts)] = 1;
    if (fechaLocal(s.ts) === hoy) mHoy += s.min;
    if (s.ts >= desde) { mSem += s.min; porMat[s.materia] = (porMat[s.materia] || 0) + s.min; }
  });
  var racha = 0, d = new Date();
  if (!dias[fechaLocal(d.getTime())]) d.setDate(d.getDate() - 1);
  while (dias[fechaLocal(d.getTime())]) { racha++; d.setDate(d.getDate() - 1); }
  $('s-hoy').textContent = fmtMin(mHoy); $('s-sem').textContent = fmtMin(mSem); $('s-racha').textContent = racha;

  var cont = $('mat-lista'); cont.textContent = '';
  var nombres = Object.keys(porMat).sort(function (a, b) { return porMat[b] - porMat[a]; });
  if (!nombres.length) {
    var v = document.createElement('p'); v.className = 'vacio';
    v.textContent = 'Todavía no hay sesiones. Completa una para ver cuánto estudias por materia.';
    cont.appendChild(v); return;
  }
  var max = porMat[nombres[0]];
  nombres.forEach(function (n) {
    var fila = document.createElement('div'); fila.className = 'matrow';
    var a = document.createElement('span'); a.className = 'name'; a.textContent = n; a.title = n;
    var b = document.createElement('div'); b.className = 'bar';
    var r = document.createElement('div'); r.style.width = (porMat[n] / max * 100) + '%'; b.appendChild(r);
    var t = document.createElement('span'); t.className = 't'; t.textContent = fmtMin(porMat[n]);
    fila.appendChild(a); fila.appendChild(b); fila.appendChild(t); cont.appendChild(fila);
  });
}

/* =========================================================
   INNOVACIÓN 2: Agenda de entregas con recordatorios de la pantera
   ========================================================= */
function venceTs(t) {
  var p = t.fecha.split('-'), h = (t.hora || '23:59').split(':');
  return new Date(+p[0], +p[1] - 1, +p[2], +h[0], +h[1]).getTime();
}
function estaVencida(t) { return Date.now() > venceTs(t); }
function pendientesOrdenadas() {
  return estado.tareas.filter(function (t) { return !t.hecha; })
    .sort(function (a, b) { return venceTs(a) - venceTs(b); });
}
function recordatorio() {
  var p = pendientesOrdenadas();
  if (!p.length) return '';
  var t = p[0], d = diasPara(t.fecha), h = t.hora ? ' a las ' + t.hora : '';
  if (estaVencida(t)) return 'Ojo: «' + t.titulo + '» ya venció. ¿Lo entregamos hoy?';
  if (d === 0) return '¡Hoy se entrega «' + t.titulo + '»' + h + '! Vamos a enfocarnos.';
  if (d === 1) return 'Mañana' + h + ': «' + t.titulo + '». ¿Hacemos una sesión de enfoque?';
  if (d <= 3) return 'En ' + d + ' días' + h + ': «' + t.titulo + '». Todavía hay tiempo si empezamos ya.';
  return '';
}
function etiquetaDias(d) {
  if (d < 0) return 'Venció hace ' + (-d) + (d === -1 ? ' día' : ' días');
  if (d === 0) return '¡Hoy!';
  if (d === 1) return 'Mañana';
  return 'En ' + d + ' días';
}

function pintarAgenda() {
  var ul = $('lista-tareas'); ul.textContent = '';
  var lista = pendientesOrdenadas().concat(estado.tareas.filter(function (t) { return t.hecha; }));
  $('vacio-agenda').hidden = lista.length > 0;
  lista.forEach(function (t) {
    var d = diasPara(t.fecha);
    var li = document.createElement('li');
    li.className = 'tarea' + (t.hecha ? ' hecha' : estaVencida(t) ? ' venc' : d <= 1 ? ' urg' : '');
    var chk = document.createElement('input'); chk.type = 'checkbox'; chk.checked = !!t.hecha;
    chk.setAttribute('aria-label', 'Marcar como hecha: ' + t.titulo);
    chk.addEventListener('change', function () { alternarTarea(t.id); });
    var info = document.createElement('div');
    var tt = document.createElement('div'); tt.className = 'tt'; tt.textContent = t.titulo;
    var tm = document.createElement('div'); tm.className = 'tm';
    var etiq = t.hecha ? 'Hecha' : (d === 0 && estaVencida(t)) ? 'Venció hoy' : etiquetaDias(d);
    tm.textContent = (t.materia ? t.materia + ' · ' : '') + etiq + ' · ' + t.fecha + (t.hora ? ' ' + t.hora : '') + (t.archivo ? ' · 📎 ' + t.archivo : '');
    info.appendChild(tt); info.appendChild(tm);
    var del = document.createElement('button'); del.className = 'del'; del.textContent = '×';
    del.setAttribute('aria-label', 'Eliminar: ' + t.titulo);
    del.addEventListener('click', function () { eliminarTarea(t.id); });
    li.appendChild(chk); li.appendChild(info); li.appendChild(del); ul.appendChild(li);
  });
  refrescarMaterias();
}

function alternarTarea(id) {
  var t = estado.tareas.filter(function (x) { return x.id === id; })[0];
  if (!t) return;
  t.hecha = !t.hecha;
  if (t.hecha && !t.xpDado) {
    t.xpDado = true;
    var pronto = !estaVencida(t);
    decir('¡Entrega cumplida! «' + t.titulo + '» te dio +' + XP.tarea + ' XP' + (pronto ? ' y ' + nombre() + ' está feliz.' : '.'));
    estado.animo = limitar(estado.animo + 10);
    sumarXp(XP.tarea);
  } else { guardar(); }
  pintarAgenda(); actualizar();
}
function eliminarTarea(id) {
  estado.tareas = estado.tareas.filter(function (x) { return x.id !== id; });
  guardar(); pintarAgenda(); decir(recordatorio() || 'Tarea eliminada.');
}

$('form-tarea').addEventListener('submit', function (e) {
  e.preventDefault();
  var titulo = $('t-titulo').value.trim(), materia = $('t-materia').value.trim(), fecha = $('t-fecha').value, hora = $('t-hora').value;
  var err = $('t-err');
  if (!titulo) { err.textContent = 'Escribe qué tienes que entregar.'; $('t-titulo').focus(); return; }
  if (!materia) { err.textContent = 'Elige la materia.'; $('t-materia').focus(); return; }
  if (!fecha) { err.textContent = 'Elige la fecha de entrega.'; $('t-fecha').focus(); return; }
  err.textContent = '';
  estado.tareas.push({ id: 't' + Date.now() + Math.floor(Math.random() * 1000), titulo: titulo, materia: materia, fecha: fecha, hora: hora, hecha: false, xpDado: false });
  $('t-titulo').value = '';
  guardar(); pintarAgenda();
  decir('Anotado: «' + titulo + '». ' + (recordatorio() || 'Te avisaré cuando se acerque la fecha.'));
});

/* =========================================================
   Entrega de archivos: da XP y mueve el ánimo de la pantera
   ========================================================= */
var uiMat = {};
function construirSelectores() {
  var s1 = $('materia'), s2 = $('t-materia');
  s1.textContent = ''; s2.textContent = '';
  var o = crear('option', '', 'Elige la materia'); o.value = ''; s2.appendChild(o);
  MATERIAS.forEach(function (m) {
    var a = crear('option', '', m.n); a.value = m.n; s1.appendChild(a);
    var b = crear('option', '', m.n); b.value = m.n; s2.appendChild(b);
  });
}

function construirMaterias() {
  var g = $('materias-grid'); g.textContent = '';
  MATERIAS.forEach(function (m) {
    var card = crear('div', 'mcard'); card.style.setProperty('--mc', m.c);
    var h = crear('h3'); h.appendChild(crear('span', 'ic', m.ic)); h.appendChild(crear('span', '', m.n));
    var cnt = crear('p', 'cnt');
    var l1 = crear('label', '', 'Archivo de la tarea'); l1.htmlFor = 'f-' + m.id;
    var inp = crear('input'); inp.type = 'file'; inp.id = 'f-' + m.id;
    var l2 = crear('label', '', 'Vincular con una entrega de la agenda'); l2.htmlFor = 's-' + m.id;
    var sel = crear('select'); sel.id = 's-' + m.id;
    var err = crear('p', 'err'); err.setAttribute('role', 'alert');
    var btn = crear('button', 'b-sub', 'Subir tarea'); btn.type = 'button';
    uiMat[m.id] = { inp: inp, sel: sel, err: err, cnt: cnt };
    btn.addEventListener('click', function () { entregar(m, uiMat[m.id]); });
    [h, cnt, l1, inp, l2, sel, err, btn].forEach(function (x) { card.appendChild(x); });
    g.appendChild(card);
  });
}

function refrescarMaterias() {
  MATERIAS.forEach(function (m) {
    var u = uiMat[m.id]; if (!u) return;
    var mias = estado.entregas.filter(function (e) { return e.materia === m.n; });
    var xp = 0; mias.forEach(function (e) { xp += e.xp; });
    var pend = pendientesOrdenadas().filter(function (t) { return t.materia === m.n; });
    u.cnt.textContent = mias.length + (mias.length === 1 ? ' entrega' : ' entregas') + ' · ' + xp + ' XP · ' + pend.length + (pend.length === 1 ? ' pendiente' : ' pendientes');
    var prev = u.sel.value; u.sel.textContent = '';
    var o0 = crear('option', '', 'Entrega libre (sin vincular)'); o0.value = ''; u.sel.appendChild(o0);
    pend.forEach(function (t) {
      var o = crear('option', '', t.titulo + ' · ' + t.fecha + (t.hora ? ' ' + t.hora : '')); o.value = t.id; u.sel.appendChild(o);
    });
    u.sel.value = prev; if (u.sel.value !== prev) u.sel.value = '';
  });
}

function fmtTam(b) { return b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1) + ' MB'; }
function pintarEntregas() {
  var ul = $('lista-entregas'); ul.textContent = '';
  $('vacio-entregas').hidden = estado.entregas.length > 0;
  estado.entregas.slice(-6).reverse().forEach(function (e) {
    var li = crear('li');
    var nm = crear('span', 'nm', '📎 ' + e.nombre + ' (' + fmtTam(e.size) + ')' + (e.materia ? ' · ' + e.materia : '') + (e.tarea ? ' → ' + e.tarea : ''));
    nm.title = nm.textContent;
    li.appendChild(nm); li.appendChild(crear('span', 'xp', '+' + e.xp + ' XP')); ul.appendChild(li);
  });
}

function entregar(m, u) {
  var f = u.inp.files && u.inp.files[0];
  if (!f) { u.err.textContent = 'Elige un archivo para subir.'; u.inp.focus(); return; }
  var repetido = estado.entregas.some(function (e) { return e.materia === m.n && e.nombre === f.name && e.size === f.size; });
  if (repetido) { u.err.textContent = 'Ese archivo ya se entregó en esta materia. Sube uno distinto.'; return; }
  u.err.textContent = '';
  var hoy = fechaLocal(Date.now());
  var hoyConXp = estado.entregas.filter(function (e) { return e.materia === m.n && e.xp > 0 && fechaLocal(e.ts) === hoy; }).length;
  var tid = u.sel.value, t = null;
  if (tid) t = estado.tareas.filter(function (x) { return x.id === tid; })[0] || null;
  var tarde = t ? estaVencida(t) : false, tope = hoyConXp >= MAX_DIA, xp = 0, d = 0;
  if (!tope) {
    xp = XP.entrega; d = 8;
    if (t) { if (tarde) d = -10; else { xp += XP.aTiempo; d = 12; } }
  } else if (tarde) { d = -10; }
  if (t) { t.hecha = true; t.xpDado = true; t.archivo = f.name; }
  estado.animo = limitar(estado.animo + d);
  estado.entregas.push({ nombre: f.name, size: f.size, ts: Date.now(), materia: m.n, tarea: t ? t.titulo : '', xp: xp });
  if (estado.entregas.length > 200) estado.entregas = estado.entregas.slice(-200);
  var cambio = d === 0 ? '±0' : (d > 0 ? '+' : '−') + Math.abs(d);
  if (tope) decir('«' + f.name + '» quedó registrado, pero ' + nombre() + ' ya recibió el máximo de XP de ' + m.n + ' por hoy. Vuelve mañana.');
  else if (!t) decir('Entregaste «' + f.name + '» de ' + m.n + ': +' + xp + ' XP y el ánimo de ' + nombre() + ' sube ' + cambio + '.');
  else if (!tarde) decir('¡Entrega a tiempo de «' + t.titulo + '»! +' + xp + ' XP y el ánimo de ' + nombre() + ' sube ' + cambio + '.');
  else decir('«' + t.titulo + '» se entregó fuera de horario: +' + xp + ' XP, pero el ánimo de ' + nombre() + ' baja ' + cambio + '.');
  if (xp > 0) mostrarToast('📎 ' + m.n + ': +' + xp + ' XP · Ánimo ' + cambio);
  u.inp.value = '';
  if (xp > 0) sumarXp(xp); else guardar();
  pintarEntregas(); pintarAgenda(); actualizar();
}

function darXpJuego() {
  var hoy = fechaLocal(Date.now());
  if (estado.juegoDia !== hoy) { estado.juegoDia = hoy; estado.juegoXp = 0; }
  var g = Math.min(XP.juego, XP.juegoTopeDia - estado.juegoXp);
  if (g <= 0) return 0;
  estado.juegoXp += g; sumarXp(g); return g;
}

/* =========================================================
   Colección de evoluciones (clona el SVG de la pantera)
   ========================================================= */
(function crearRayos() {
  var s = '';
  for (var i = 0; i < 14; i++) s += '<path d="M160 175 L147 28 L173 28 Z" transform="rotate(' + (i * 360 / 14) + ' 160 175)"/>';
  $('rays').innerHTML = s;
})();

var slots = [];
function crearGaleria() {
  var cont = $('galeria');
  NIVELES.forEach(function (n, i) {
    var lv = i + 1, slot = document.createElement('div'); slot.className = 'slot';
    var svg = pet.cloneNode(true); svg.removeAttribute('id');
    var c = 'pet-svg still happy lv' + lv; for (var k = 2; k <= 5; k++) if (lv >= k) c += ' ge' + k;
    svg.setAttribute('class', c);
    var b = document.createElement('b'), s = document.createElement('span');
    slot.appendChild(svg); slot.appendChild(b); slot.appendChild(s); cont.appendChild(slot);
    slots.push({ slot: slot, b: b, s: s, lv: lv });
  });
}
function refrescarGaleria() {
  slots.forEach(function (x) {
    var n = NIVELES[x.lv - 1], abierto = estado.xp >= n.min;
    x.slot.className = 'slot' + (abierto ? '' : ' locked') + (x.lv === numNivel() ? ' actual' : '');
    x.b.textContent = abierto ? 'Nivel ' + x.lv + ' · ' + n.nombre : 'Nivel ' + x.lv + ' · ???';
    x.s.textContent = abierto ? (x.lv === numNivel() ? 'Forma actual' : 'Desbloqueada') : 'Se desbloquea con ' + n.min + ' XP';
  });
}

/* Reiniciar con confirmación en la página (sin ventanas emergentes) */
var resetTimer = null;
$('btn-reset').addEventListener('click', function () {
  var b = this;
  if (b.getAttribute('data-ok') !== '1') {
    b.setAttribute('data-ok', '1'); b.textContent = 'Toca otra vez para borrar todo el progreso';
    resetTimer = setTimeout(function () { b.removeAttribute('data-ok'); b.textContent = 'Reiniciar progreso'; }, 4000);
    return;
  }
  clearTimeout(resetTimer); b.removeAttribute('data-ok'); b.textContent = 'Reiniciar progreso';
  try { localStorage.removeItem(CLAVE); } catch (e) {}
  detenerReloj();
  estado = porDefecto(); nombreInput.value = estado.nombre;
  ultimoNivelGaleria = -1; decir('Empezamos de nuevo con un cachorro.');
  guardar(); pintarEnfoqueUI(); pintarEstadisticas(); pintarAgenda(); pintarEntregas(); actualizar();
});

/* =========================================================
   Minijuegos educativos
   ========================================================= */
var overlay = $('overlay'), cuerpo = $('juego-cuerpo'), titulo = $('juego-titulo'), sub = $('juego-sub');
var puntos = 0, totalPreguntas = 0, ultimoFoco = null;

function abrirJuego(tipo) {
  if (estado.enfoque) { decir('Termina tu sesión de estudio antes de jugar.'); return; }
  ultimoFoco = document.activeElement;
  overlay.classList.add('open'); $('btn-cerrar').focus();
  if (tipo === 'mate') iniciarMate(); else iniciarTrivia();
}
function cerrarJuego() {
  overlay.classList.remove('open'); guardar(); actualizar();
  if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
}
$('j-mate').addEventListener('click', function () { abrirJuego('mate'); });
$('j-trivia').addEventListener('click', function () { abrirJuego('trivia'); });
$('btn-cerrar').addEventListener('click', cerrarJuego);
overlay.addEventListener('click', function (e) { if (e.target === overlay) cerrarJuego(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay.classList.contains('open')) cerrarJuego(); });

/* --- Matemáticas: la dificultad sube con el nivel --- */
function rnd(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function pick(arr) { return arr[rnd(0, arr.length - 1)]; }
var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
var GEN_MATE = [
  /* Nivel 1 · Cachorro */
  [
    function () { var a = rnd(1, 10), b = rnd(1, 10); return { t: a + ' + ' + b, r: a + b }; },
    function () { var a = rnd(2, 15), b = rnd(1, a - 1); return { t: a + ' − ' + b, r: a - b }; },
    function () { var n = rnd(2, 15); return { t: 'El doble de ' + n, r: n * 2 }; },
    function () { var n = rnd(1, 15) * 2; return { t: 'La mitad de ' + n, r: n / 2 }; },
    function () { var a = rnd(1, 9), b = rnd(1, 9), c = rnd(1, 9); return { t: a + ' + ' + b + ' + ' + c, r: a + b + c }; }
  ],
  /* Nivel 2 · Juvenil */
  [
    function () { var a = rnd(2, 12), b = rnd(2, 9); return { t: a + ' × ' + b, r: a * b }; },
    function () { var a = rnd(10, 60), b = rnd(10, 40); return { t: a + ' + ' + b, r: a + b }; },
    function () { var a = rnd(20, 80), b = rnd(5, 19); return { t: a + ' − ' + b, r: a - b }; },
    function () { var a = rnd(2, 20), x = rnd(2, 30); return { t: 'Si x + ' + a + ' = ' + (x + a) + ', entonces x', r: x }; },
    function () { var a = rnd(2, 15), b = rnd(2, 20); return { t: 'Si x − ' + a + ' = ' + b + ', entonces x', r: a + b }; },
    function () { var a = rnd(10, 30), b = rnd(1, 20), c = rnd(1, a); return { t: a + ' + ' + b + ' − ' + c, r: a + b - c }; }
  ],
  /* Nivel 3 · Guerrera */
  [
    function () { var b = rnd(2, 10), r = rnd(2, 12); return { t: (b * r) + ' ÷ ' + b, r: r }; },
    function () { var a = rnd(6, 15), b = rnd(3, 9); return { t: a + ' × ' + b, r: a * b }; },
    function () { var p = pick([10, 20, 25, 50]), base = pick([20, 40, 60, 80, 100, 120, 200]); return { t: 'El ' + p + ' % de ' + base, r: base * p / 100 }; },
    function () { var a = rnd(2, 10); return { t: a + '²', r: a * a }; },
    function () { var a = rnd(1, 10), b = rnd(1, 10), c = rnd(1, 10); return { t: a + ' + ' + b + ' × ' + c, r: a + b * c }; },
    function () { var a = rnd(1, 10), b = rnd(1, 10), c = rnd(1, 10); return { t: a + ' × ' + b + ' − ' + c, r: a * b - c }; }
  ],
  /* Nivel 4 · Veterana */
  [
    function () { var a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); return { t: '(' + a + ' + ' + b + ') × ' + c, r: (a + b) * c }; },
    function () { var x = rnd(2, 12), k = pick([2, 3, 4]), a = rnd(1, 15); return { t: 'Si ' + k + 'x + ' + a + ' = ' + (k * x + a) + ', entonces x', r: x }; },
    function () { var m = rnd(3, 20), d = rnd(1, 5); return { t: 'Promedio de ' + (m - d) + ', ' + m + ' y ' + (m + d), r: m }; },
    function () { var l = rnd(2, 15), w = rnd(2, 15); return { t: 'Perímetro de un rectángulo de ' + l + ' por ' + w, r: 2 * (l + w) }; },
    function () { var l = rnd(2, 15), w = rnd(2, 15); return { t: 'Área de un rectángulo de ' + l + ' por ' + w, r: l * w }; },
    function () { var a = rnd(2, 12), b = rnd(2, 9), c = rnd(1, 15); return { t: a + ' × ' + b + ' − ' + c, r: a * b - c }; }
  ],
  /* Nivel 5 · Leyenda */
  [
    function () { var a = rnd(2, 15); return { t: a + '²', r: a * a }; },
    function () { var n = rnd(2, 15); return { t: '√' + (n * n), r: n }; },
    function () { var a = rnd(2, 6); return { t: a + '³', r: a * a * a }; },
    function () { var n = rnd(3, 9); return { t: '2' + SUP.charAt(n), r: Math.pow(2, n) }; },
    function () { var a = rnd(12, 30), b = rnd(3, 9); return { t: a + ' × ' + b, r: a * b }; },
    function () { var x = rnd(2, 15), k = pick([3, 4, 5, 6]), b = rnd(1, 20); return { t: 'Si ' + k + 'x − ' + b + ' = ' + (k * x - b) + ', entonces x', r: x }; },
    function () { var a = rnd(5, 12), b = rnd(1, 30); return { t: a + '² + ' + b, r: a * a + b }; },
    function () { var p = pick([5, 15, 30, 35, 75]), base = pick([40, 60, 80, 100, 200, 400]); return { t: 'El ' + p + ' % de ' + base, r: base * p / 100 }; }
  ]
];
function generarOperacion() {
  var nv = Math.min(numNivel() - 1, GEN_MATE.length - 1);
  var pool = GEN_MATE[nv].concat(nv > 0 ? GEN_MATE[nv - 1] : []);
  var q = pick(pool)();
  return { texto: q.t, res: q.r };
}
function nuevaPreguntaMate() {
  var q = generarOperacion(), ops = [q.res];
  while (ops.length < 4) {
    var rango = Math.max(5, Math.round(Math.abs(q.res) * 0.2) + 3);
    var f = q.res + rnd(-rango, rango);
    if (f !== q.res && ops.indexOf(f) === -1) ops.push(f);
  }
  titulo.textContent = '🧮 Matemáticas'; sub.textContent = 'Nivel de dificultad: ' + nivelActual().nombre;
  cuerpo.innerHTML = '<p class="pregunta">' + q.texto + ' = ?</p><div class="opciones" id="ops"></div><p class="score">Aciertos: ' + puntos + ' / ' + totalPreguntas + '</p>';
  var cont = $('ops');
  mezclar(ops).forEach(function (v) {
    var b = document.createElement('button'); b.className = 'op'; b.textContent = v;
    b.addEventListener('click', function () { responder(v === q.res, b, cont, function (x) { return +x.textContent === q.res; }, nuevaPreguntaMate, 900); });
    cont.appendChild(b);
  });
}
function iniciarMate() { puntos = 0; totalPreguntas = 0; nuevaPreguntaMate(); }

function responder(ok, boton, cont, esCorrecto, siguiente, espera) {
  totalPreguntas++;
  boton.classList.add(ok ? 'bien' : 'mal');
  Array.prototype.forEach.call(cont.children, function (b) { b.disabled = true; if (esCorrecto(b)) b.classList.add('bien'); });
  if (ok) { puntos++; var g = darXpJuego(); decir(g ? '¡Correcto! +' + g + ' XP para ' + nombre() + '.' : '¡Correcto! Hoy ' + nombre() + ' ya no puede ganar más XP jugando.'); }
  else decir(nombre() + ' aprendió algo nuevo contigo.');
  setTimeout(siguiente, espera);
}

/* --- Trivia --- */
var TRIVIA = [
  { p: '¿Cuál es el planeta más cercano al Sol?', o: ['Venus', 'Mercurio', 'Marte', 'Tierra'], r: 1 },
  { p: '¿Cuántos lados tiene un hexágono?', o: ['5', '6', '7', '8'], r: 1 },
  { p: '¿En qué órgano se produce la insulina?', o: ['Hígado', 'Riñón', 'Páncreas', 'Corazón'], r: 2 },
  { p: '¿Cuál es el río más largo del mundo?', o: ['Nilo', 'Amazonas', 'Misisipi', 'Yangtsé'], r: 1 },
  { p: '¿Quién escribió «Cien años de soledad»?', o: ['Pablo Neruda', 'Gabriel García Márquez', 'Octavio Paz', 'Jorge Luis Borges'], r: 1 },
  { p: '¿Cuánto es 2 elevado a la 5?', o: ['16', '32', '64', '10'], r: 1 },
  { p: '¿Qué gas toman las plantas para hacer fotosíntesis?', o: ['Oxígeno', 'Nitrógeno', 'Dióxido de carbono', 'Hidrógeno'], r: 2 },
  { p: '¿En qué año llegó el ser humano a la Luna?', o: ['1965', '1969', '1972', '1959'], r: 1 },
  { p: '¿Qué significa HTML?', o: ['HyperText Markup Language', 'High Tech Modern Language', 'Home Tool Markup Level', 'HyperTransfer Main Link'], r: 0 },
  { p: '¿Cuál es el símbolo químico del oro?', o: ['Go', 'Or', 'Au', 'Ag'], r: 2 },
  { p: '¿Cuántos huesos tiene el cuerpo de un adulto?', o: ['186', '206', '226', '256'], r: 1 },
  { p: '¿Cuánto es el 15 % de 200?', o: ['20', '25', '30', '35'], r: 2 },
  { p: '¿Qué lenguaje se usa para dar estilo a una página web?', o: ['CSS', 'SQL', 'PHP', 'XML'], r: 0 },
  { p: '¿Cuál es el océano más grande?', o: ['Atlántico', 'Índico', 'Ártico', 'Pacífico'], r: 3 },
  { p: "¿Cuál es la capital de Japón?", o: ["Osaka", "Tokio", "Kioto", "Nagoya"], r: 1 },
  { p: "¿Qué planeta es conocido como el planeta rojo?", o: ["Júpiter", "Marte", "Saturno", "Venus"], r: 1 },
  { p: "¿Quién pintó la Mona Lisa?", o: ["Miguel Ángel", "Leonardo da Vinci", "Rafael", "Vincent van Gogh"], r: 1 },
  { p: "¿Cuál es el animal terrestre más grande?", o: ["Elefante africano", "Jirafa", "Rinoceronte", "Hipopótamo"], r: 0 },
  { p: "¿En qué año comenzó la Revolución Mexicana?", o: ["1810", "1821", "1910", "1917"], r: 2 },
  { p: "¿Quién fue el primer presidente de México?", o: ["Benito Juárez", "Guadalupe Victoria", "Miguel Hidalgo", "Porfirio Díaz"], r: 1 },
  { p: "¿Cuál es la capital de Argentina?", o: ["Montevideo", "Santiago", "Buenos Aires", "Lima"], r: 2 },
  { p: "¿Cuál es el hueso más largo del cuerpo humano?", o: ["Húmero", "Fémur", "Tibia", "Radio"], r: 1 },
  { p: "¿Qué elemento químico tiene el símbolo O?", o: ["Oro", "Osmio", "Oxígeno", "Oganesón"], r: 2 },
  { p: "¿Cuántos jugadores de cada equipo hay en la cancha en un partido de fútbol?", o: ["9", "10", "11", "12"], r: 2 },
  { p: "¿Cuál es el país más grande del mundo por superficie?", o: ["Canadá", "China", "Rusia", "Estados Unidos"], r: 2 },
  { p: "¿Qué metal es líquido a temperatura ambiente?", o: ["Mercurio", "Plomo", "Aluminio", "Cobre"], r: 0 },
  { p: "¿Quién compuso la Novena Sinfonía?", o: ["Mozart", "Beethoven", "Bach", "Chopin"], r: 1 },
  { p: "¿Cuál es el gas más abundante en la atmósfera terrestre?", o: ["Oxígeno", "Dióxido de carbono", "Nitrógeno", "Argón"], r: 2 },
  { p: "¿Cuál es, aproximadamente, la velocidad de la luz en el vacío?", o: ["300 000 km/s", "150 000 km/s", "30 000 km/s", "3 000 km/s"], r: 0 },
  { p: "¿En qué continente se encuentra Egipto?", o: ["Asia", "África", "Europa", "Oceanía"], r: 1 },
  { p: "¿Cuál es el idioma con más hablantes nativos del mundo?", o: ["Inglés", "Español", "Mandarín", "Hindi"], r: 2 },
  { p: "¿Qué es un algoritmo?", o: ["Un virus informático", "Un conjunto ordenado de pasos para resolver un problema", "Un tipo de hardware", "Un lenguaje de marcado"], r: 1 },
  { p: "¿Qué estructura repite instrucciones mientras se cumpla una condición?", o: ["if", "while", "switch", "return"], r: 1 },
  { p: "¿Cuál de estos es un lenguaje de programación?", o: ["HTTP", "Python", "USB", "HDMI"], r: 1 },
  { p: "¿Cuántos bits tiene un byte?", o: ["4", "8", "16", "32"], r: 1 },
  { p: "¿Qué significan las siglas CPU?", o: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Control Process Unit"], r: 0 },
  { p: "¿Cómo se escribe el número 10 en binario?", o: ["1001", "1010", "1100", "1110"], r: 1 },
  { p: "En C, Java o Python, ¿qué operador compara si dos valores son iguales?", o: ["=", "==", "=>", "!="], r: 1 },
  { p: "¿Quién es considerada la primera programadora de la historia?", o: ["Grace Hopper", "Ada Lovelace", "Margaret Hamilton", "Hedy Lamarr"], r: 1 },
  { p: "¿Qué es una variable en programación?", o: ["Un espacio de memoria con nombre que guarda un valor", "Un error del programa", "Un tipo de pantalla", "Un archivo ejecutable"], r: 0 },
  { p: "¿Qué planeta tiene los anillos más visibles?", o: ["Marte", "Saturno", "Mercurio", "Neptuno"], r: 1 },
  { p: "¿Cuál es la montaña más alta del mundo sobre el nivel del mar?", o: ["K2", "Everest", "Kilimanjaro", "Aconcagua"], r: 1 },
  { p: "¿Cuál es el volcán más alto de México?", o: ["Popocatépetl", "Pico de Orizaba", "Iztaccíhuatl", "Nevado de Toluca"], r: 1 },
  { p: "¿En qué año fue la Batalla de Puebla?", o: ["1821", "1862", "1910", "1847"], r: 1 },
  { p: "¿Cuál es la pirámide más grande del mundo por volumen, ubicada en Puebla?", o: ["Pirámide de Keops", "Gran Pirámide de Cholula", "Pirámide del Sol", "Pirámide de Kukulcán"], r: 1 },
  { p: "¿Quién escribió «Don Quijote de la Mancha»?", o: ["Lope de Vega", "Miguel de Cervantes", "Francisco de Quevedo", "Luis de Góngora"], r: 1 },
  { p: "¿Cuál es la capital de Canadá?", o: ["Toronto", "Ottawa", "Montreal", "Vancouver"], r: 1 },
  { p: "¿Cada cuántos años se celebran los Juegos Olímpicos de verano?", o: ["2", "3", "4", "5"], r: 2 },
  { p: "¿Qué parte de la célula eucariota contiene el material genético (ADN)?", o: ["Núcleo", "Ribosoma", "Membrana", "Vacuola"], r: 0 },
  { p: "¿Qué vitamina produce el cuerpo con la luz del sol?", o: ["Vitamina A", "Vitamina C", "Vitamina D", "Vitamina K"], r: 2 },
  { p: "¿Cuál es la raíz cuadrada de 144?", o: ["10", "11", "12", "14"], r: 2 },
  { p: "¿Qué país tiene forma de bota?", o: ["España", "Italia", "Grecia", "Portugal"], r: 1 },
  { p: "¿En qué año cayó el Muro de Berlín?", o: ["1985", "1989", "1991", "1979"], r: 1 },
  { p: "¿Cuál es la unidad de fuerza en el Sistema Internacional?", o: ["Joule", "Newton", "Watt", "Pascal"], r: 1 },
  { p: "¿A qué temperatura hierve el agua al nivel del mar?", o: ["90 °C", "100 °C", "110 °C", "120 °C"], r: 1 },
  { p: "¿Cuál es la fórmula química del agua?", o: ["CO₂", "H₂O", "O₂", "NaCl"], r: 1 },
  { p: "¿Cuál es el símbolo químico de la plata?", o: ["Pl", "Ag", "Au", "Si"], r: 1 }
];
var triviaOrden = [];
function nuevaPreguntaTrivia(idx) {
  titulo.textContent = '🧠 Trivia';
  if (idx >= triviaOrden.length) {
    sub.textContent = '';
    cuerpo.innerHTML = '<p class="resultado">Terminaste la trivia 🎉</p><p class="score">Aciertos: ' + puntos + ' / ' + totalPreguntas + '</p><div class="opciones" style="margin-top:12px"><button class="op" id="otra">Jugar otra vez</button></div>';
    $('otra').addEventListener('click', iniciarTrivia); return;
  }
  var q = TRIVIA[triviaOrden[idx]];
  sub.textContent = 'Pregunta ' + (idx + 1) + ' de ' + triviaOrden.length;
  cuerpo.innerHTML = '<p class="pregunta"></p><div class="opciones" id="ops"></div><p class="score">Aciertos: ' + puntos + ' / ' + totalPreguntas + '</p>';
  cuerpo.querySelector('.pregunta').textContent = q.p;
  var cont = $('ops');
  mezclar(q.o.map(function (t, i) { return { t: t, c: i === q.r }; })).forEach(function (x) {
    var b = document.createElement('button'); b.className = 'op'; b.textContent = x.t; b._c = x.c;
    b.addEventListener('click', function () { responder(x.c, b, cont, function (y) { return y._c; }, function () { nuevaPreguntaTrivia(idx + 1); }, 1000); });
    cont.appendChild(b);
  });
}
function iniciarTrivia() {
  puntos = 0; totalPreguntas = 0;
  triviaOrden = mezclar(TRIVIA.map(function (_, i) { return i; })).slice(0, 10);
  nuevaPreguntaTrivia(0);
}

/* =========================================================
   Arranque
   ========================================================= */
construirSelectores();
construirMaterias();
crearGaleria();
aplicarTiempoAusente();
guardar();
pintarAgenda();
pintarEntregas();
pintarEstadisticas();
pintarEnfoqueUI();
actualizar();
if (estado.enfoque) arrancarReloj();
setInterval(pasarTiempo, 2000);
window.addEventListener('beforeunload', guardar);
