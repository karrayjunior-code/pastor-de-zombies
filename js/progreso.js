// Progreso entre partidas: guardado único, monedas, Cobertizo, filas del álbum y retos.
const PARAMS = new URLSearchParams(location.search), PRUEBA = PARAMS.has('test'), NUEVO = PARAMS.has('nuevo');   // ?test: guardado aparte y panel de pruebas. ?nuevo: como un jugador nuevo, en otro guardado que se vacía cada vez
// El SDK de CrazyGames (SDK.data) tiene los mismos getItem, setItem y removeItem: para usarlo basta con cambiar ALMACEN
const ALMACEN = (() => { try { return localStorage; } catch (e) { return null; } })(), CLAVE = NUEVO ? 'pastor.nuevo' : PRUEBA ? 'pastor.prueba' : 'pastor.guardado', VERSION = 3; if (NUEVO) try { ALMACEN.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ }
const leeClave = k => { let t = null; try { t = ALMACEN.getItem(k); return JSON.parse(t); } catch (e) { if (t) try { ALMACEN.setItem(k + '.roto', t); } catch (e2) { /* sin sitio */ } return null; } };   // sin almacenamiento: solo esta visita; si está roto, se aparta una copia
let guardado = leeClave(CLAVE), antiguo = !guardado && !PRUEBA && !NUEVO;
if (!guardado || typeof guardado !== 'object') guardado = antiguo ? { vistos: leeClave('pastor.vistos'), sinRara: leeClave('pastor.sinRara'), record: leeClave('pastor.record') } : {};   // antes de la versión 1 eran tres claves sueltas
const entero = (v, max = 1e9) => clamp(Math.floor(+v) || 0, 0, max), ponCobertizo = o => Object.fromEntries(Object.keys(COBERTIZO).map(k => [k, entero(o && o[k], COBERTIZO[k].max)]));
let monedas = entero([guardado.monedas, guardado.cencerros, guardado.huesos].find(v => v !== undefined)), cobertizo = ponCobertizo(guardado.cobertizo), record = entero(guardado.record), recordIni = record, sinRara = entero(guardado.sinRara, RARA.seguro), capatazVisto = !!guardado.capatazVisto;
let vistos = [...new Set([...BASICOS, ...[].concat(guardado.vistos || [])])].filter(k => HUECOS_ALBUM.includes(k)), nuevos = [], vistosIni = [...vistos];   // nuevos: lo que aún no se ha mirado en el álbum
const ajustes = { sonido: !(guardado.ajustes && guardado.ajustes.sonido === false), calidad: guardado.ajustes && ['baja', 'alta'].includes(guardado.ajustes.calidad) ? guardado.ajustes.calidad : 'auto' }; SND.calla(!ajustes.sonido); ponCalidad(ajustes.calidad);
const sabe = n => record >= n, novato = () => recordIni < 2;   // sabe: ha llegado a esa noche alguna vez, y por eso se ven ya sus paneles. novato: esta partida es la primera
const conocido = record >= 2;   // ya ha jugado: pasó de la noche 1 en otra visita
let retosHechos = [].concat(guardado.retosHechos || []).filter(k => RETOS[k]), retosVan = { ...guardado.retosVan };
function salva() {   // lo que no conoce esta versión se conserva
  guardado = { ...guardado, v: Math.max(VERSION, guardado.v || 0), monedas, cobertizo, record, sinRara, vistos, capatazVisto, retosHechos, retosVan, ajustes }; delete guardado.huesos; delete guardado.cencerros;   // así se llamaban las monedas en las versiones 1 y 2
  try { ALMACEN.setItem(CLAVE, JSON.stringify(guardado)); return true; } catch (e) { return false; }
}
if (antiguo && salva()) for (const k of ['vistos', 'sinRara', 'record']) ALMACEN.removeItem('pastor.' + k);
const visto = k => vistos.includes(k);
function aprende(k) { if (visto(k)) return false; vistos = [...vistos, k]; nuevos = [...nuevos, k]; salva(); return true; }
function apuntaRecord() { if (nNoche > record) { record = nNoche; salva(); } }

// Cobertizo: lo comprado vale desde la partida siguiente
let enCurso = {}; const nv = k => (enCurso[k] || 0) * COBERTIZO[k].valor;
const precioCob = k => cobertizo[k] < COBERTIZO[k].max ? Math.round(COBERTIZO[k].base * COBERTIZO[k].sube ** cobertizo[k]) : Infinity;
const proxima = () => Object.keys(COBERTIZO).sort((a, b) => precioCob(a) - precioCob(b))[0];   // la más barata
// Filas del álbum: cinco crías seguidas. El premio vale en cuanto se completan
const razasFila = i => HUECOS_ALBUM.slice(4 + 5 * i, 9 + 5 * i), filaHecha = i => razasFila(i).every(visto), deFila = (i, nada) => filaHecha(i) ? FILAS[i].valor : nada;

// Monedas de la partida. Si se gana y se sigue sin fin, al perder solo se cobra lo nuevo
let deHumanos = 0, cuotaDe = 0, derribos = 0, dadas = 0;   // deHumanos: las que han soltado en esta partida; cuotaDe: noche a la que pertenecen derribos y dadas, que no vuelven a cero al repetirla
// Se guardan al soltarlas, no al llegar al pastor: cerrar el juego no las pierde
function sueltaMonedas(h) {
  let n = MONEDAS.punado;
  if (!h.H.jefe) { if (cuotaDe !== nNoche) { cuotaDe = nNoche; derribos = dadas = 0; } const max = nNoche === 1 ? MONEDAS.primera : MONEDAS.humanos; n = Math.min(max, Math.ceil(++derribos * max / (jefeDe(nNoche) ? 8 : 9 * nNoche))) - dadas; dadas += n; }   // 9 por noche: los que suelen caer
  if (!n) return; deHumanos += n; monedas += n; salva(); if (!novato()) saltaMonedas(h.x, h.z, n);   // hasta acabar la primera partida no se enseñan
}
let jefesV = [], cobrado = {}, logros = [], porDecir = [];   // logros: retos cumplidos en esta partida; porDecir: los que aún no se han anunciado
function reparte(abandona) {
  const por = { humanos: deHumanos, noches: abandona ? MONEDAS.noche * (nNoche - 1) : Math.max(MONEDAS.noche * nNoche, MONEDAS.minimo - deHumanos), jefes: MONEDAS.jefe * jefesV.length, razas: MONEDAS.raza * vistos.filter(k => !vistosIni.includes(k)).length };
  for (const k in por) por[k] = Math.max(0, por[k] - (cobrado[k] || 0)); return por;
}
function cobra(abandona) { const por = reparte(abandona); for (const k in por) { cobrado[k] = (cobrado[k] || 0) + por[k]; if (k !== 'humanos') monedas += por[k]; } salva(); return por; }

// Retos: los tres primeros sin cumplir. Los de suma cuentan entre partidas; los demás empiezan de cero en cada una
const contado = { lanzados: 0, vencidos: 0 }, activos = () => Object.keys(RETOS).filter(k => !retosHechos.includes(k)).slice(0, 3);
let retosIni = {};
function miraRetos(cierre = false) {   // cierre: la noche acaba de superarse
  for (const k of activos()) { const R = RETOS[k]; retosVan[k] = Math.min(R.n, R.suma ? (retosVan[k] || 0) + contado[R.suma] : Math.max(retosVan[k] || 0, +R.v(cierre))); if (retosVan[k] >= R.n) { retosHechos.push(k); logros.push(k); porDecir.push(k); monedas += R.monedas; } }
  contado.lanzados = contado.vencidos = 0; salva();
}
function diceLogro() { if (novato()) porDecir = []; const n = porDecir.reduce((a, k) => a + RETOS[k].monedas, 0); if (n) lluvia(n, () => $('cruce').hidden ? $('aviso') : $('cartel')); const t = porDecir.length > 1 ? `${porDecir.length} retos cumplidos: ${n} monedas` : porDecir.length ? `Reto cumplido: ${RETOS[porDecir[0]].dice}. ${n} monedas` : ''; porDecir = []; return t; }
function empiezaProgreso() {   // al empezar partida
  enCurso = { ...cobertizo }; recordIni = record; vistosIni = [...vistos]; jefesV = []; cobrado = {}; logros = []; porDecir = []; deHumanos = cuotaDe = 0; contado.lanzados = contado.vencidos = 0;
  for (const k in retosVan) if (!RETOS[k] || !RETOS[k].suma) delete retosVan[k]; retosIni = { ...retosVan };
}
const pintaRetos = () => [...logros, ...activos()].slice(0, 4).map(k => { const R = RETOS[k], si = logros.includes(k), v = si ? R.n : retosVan[k] || 0; return `<div class="reto${si ? ' hecho' : ''}"><span>${R.dice}</span><em>${si ? `+${R.monedas}${MON}` : `${v} de ${R.n}`}</em><i><u data-a="${v / R.n * 100}" style="width:${(retosIni[k] || 0) / R.n * 100}%"></u></i></div>`; }).join('');
// Las barras crecen desde donde estaban al empezar la partida y el número cuenta hacia arriba
function animaFinal(total) {
  setTimeout(() => { for (const u of document.querySelectorAll('.reto u')) u.style.width = u.dataset.a + '%'; }, 60);
  const e = $('nMonedas'); if (e && total) { e.textContent = 0; lluvia(total, () => e.nextElementSibling, k => { e.textContent = k; if (k === total) e.parentElement.classList.add('ya'); }); }
}
// Las monedas ganadas caen una a una sobre `donde` y suena cada una; si ese sitio deja de verse, paran. Ya están guardadas antes de caer
const MON = '<svg class="ico" role="img" aria-label=" monedas"><use href="#moneda"/></svg>', SACO = '<svg class="ico" role="img" aria-label=" comida"><use href="#saco"/></svg>';
function lluvia(n, donde, llega = () => {}) {
  const dura = Math.min(2600, n * 130); let i = 0, t0 = 0;
  const pasa = t => {
    t0 = t0 || t; const r = donde().getBoundingClientRect(); if (!r.width) return;
    for (; i < n && t - t0 >= i / n * dura; i++) { const c = document.createElement('div'), k = i + 1; c.className = 'caen'; c.innerHTML = MON; const ancho = r.width > 80; c.style.left = r.left + r.width / 2 + (ancho ? rand(-60, 60) : rand(6, 20)) + 'px'; c.style.top = (ancho ? r.bottom + 18 : r.top + r.height / 2) + 'px';   // debajo de un texto, para no taparlo; encima de un icono
       c.style.setProperty('--g', rand(-200, 200) + 'deg'); c.onanimationend = () => { c.remove(); SND.play('moneda'); llega(k); }; document.body.append(c); }
    if (i < n) requestAnimationFrame(pasa);
  }; requestAnimationFrame(pasa);
}
function pintaProxima() {
  const k = proxima(), n = precioCob(k); if (n === Infinity) return '<p class="prox">Cobertizo completo</p>';
  return `<p class="prox">${monedas >= n ? `Ya puedes comprar <b>${COBERTIZO[k].nombre}</b>` : `Te ${n - monedas > 1 ? 'faltan' : 'falta'} ${n - monedas} ${n - monedas > 1 ? 'monedas' : 'moneda'} para <b>${COBERTIZO[k].nombre}</b>`}</p>`;
}

// Pantalla del Cobertizo
let comprasCob = [];   // para deshacer, mientras siga abierta
function pintaCobertizo() {
  $('cobN').innerHTML = monedas + MON; $('cobP').textContent = estado === 'fin' || estado === 'inicio' ? 'Vale desde la próxima partida' : 'Vale cuando empieces otra partida'; $('cobDeshacer').disabled = !comprasCob.length;
  $('cobM').innerHTML = Object.entries(COBERTIZO).map(([k, C]) => { const n = cobertizo[k], lleno = n >= C.max; return `<button class="mejora tabla${lleno ? ' llena' : ''}" data-k="${k}" ${monedas < precioCob(k) ? 'disabled' : ''}><strong>${C.nombre}</strong><small>${C.dice((lleno ? n : n + 1) * C.valor).replace(/ %/g, '\u00a0%')}</small><span class="nivel" aria-label="Nivel ${n} de ${C.max}">${Array.from({ length: C.max }, (_, i) => `<i${i < n ? ' class="si"' : ''}></i>`).join('')}</span><em>${lleno ? 'Completa' : precioCob(k) + MON}</em></button>`; }).join('');
  pintaBotonCob();
}
function pintaBotonCob() { const si = monedas >= precioCob(proxima()); $('verCob').innerHTML = 'Cobertizo' + (si ? '<b>Comprar</b>' : ''); }
function compraCob(k) { const n = precioCob(k); if (monedas < n) return false; comprasCob.push([k, n]); monedas -= n; cobertizo[k]++; salva(); SND.play('saco'); pintaCobertizo(); return true; }
function deshazCob() { const c = comprasCob.pop(); if (!c) return; cobertizo[c[0]]--; monedas += c[1]; salva(); SND.play('saco'); pintaCobertizo(); }
function abreCobertizo() { comprasCob = []; $('cobertizo').hidden = false; pintaCobertizo(); SND.play('saco'); }
function cierraCobertizo() { $('cobertizo').hidden = true; const p = document.querySelector('#hallado .prox'); if (p) p.outerHTML = pintaProxima(); }
$('cobM').addEventListener('click', e => { const b = e.target.closest('button'); if (b) compraCob(b.dataset.k); });
$('cobDeshacer').onclick = deshazCob; $('cobVolver').onclick = cierraCobertizo; $('verCob').onclick = abreCobertizo;
