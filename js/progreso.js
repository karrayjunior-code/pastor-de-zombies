// Progreso entre partidas: guardado único, huesos, Cobertizo, filas del álbum y retos.
const PRUEBA = new URLSearchParams(location.search).has('test');   // ?test: guardado aparte y panel de pruebas
// El SDK de CrazyGames (SDK.data) tiene los mismos getItem, setItem y removeItem: para usarlo basta con cambiar ALMACEN
const ALMACEN = (() => { try { return localStorage; } catch (e) { return null; } })(), CLAVE = PRUEBA ? 'pastor.prueba' : 'pastor.guardado', VERSION = 1;
const leeClave = k => { let t = null; try { t = ALMACEN.getItem(k); return JSON.parse(t); } catch (e) { if (t) try { ALMACEN.setItem(k + '.roto', t); } catch (e2) { /* sin sitio */ } return null; } };   // sin almacenamiento: solo esta visita; si está roto, se aparta una copia
let guardado = leeClave(CLAVE), antiguo = !guardado && !PRUEBA;
if (!guardado || typeof guardado !== 'object') guardado = antiguo ? { vistos: leeClave('pastor.vistos'), sinRara: leeClave('pastor.sinRara'), record: leeClave('pastor.record') } : {};   // antes de la versión 1 eran tres claves sueltas
const entero = (v, max = 1e9) => clamp(Math.floor(+v) || 0, 0, max), ponCobertizo = o => Object.fromEntries(Object.keys(COBERTIZO).map(k => [k, entero(o && o[k], COBERTIZO[k].max)]));
let huesos = entero(guardado.huesos), cobertizo = ponCobertizo(guardado.cobertizo), record = entero(guardado.record), recordIni = record, sinRara = entero(guardado.sinRara, RARA.seguro), capatazVisto = !!guardado.capatazVisto;
let vistos = [...new Set([...BASICOS, ...[].concat(guardado.vistos || [])])].filter(k => HUECOS_ALBUM.includes(k)), nuevos = [], vistosIni = [...vistos];   // nuevos: lo que aún no se ha mirado en el álbum
let retosHechos = [].concat(guardado.retosHechos || []).filter(k => RETOS[k]), retosVan = { ...guardado.retosVan };
function salva() {   // lo que no conoce esta versión se conserva
  guardado = { ...guardado, v: Math.max(VERSION, guardado.v || 0), huesos, cobertizo, record, sinRara, vistos, capatazVisto, retosHechos, retosVan };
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

// Huesos de la partida. Si se gana y se sigue sin fin, al perder solo se cobra lo nuevo
let jefesV = [], cobrado = {}, logros = [], porDecir = [];   // logros: retos cumplidos en esta partida; porDecir: los que aún no se han anunciado
function reparte(abandona) {
  const por = { noches: abandona ? HUESOS.noche * (nNoche - 1) : HUESOS.base + HUESOS.noche * nNoche, jefes: HUESOS.jefe * jefesV.length, razas: HUESOS.raza * vistos.filter(k => !vistosIni.includes(k)).length };
  for (const k in por) por[k] = Math.max(0, por[k] - (cobrado[k] || 0)); return por;
}
function cobra(abandona) { const por = reparte(abandona); for (const k in por) { cobrado[k] = (cobrado[k] || 0) + por[k]; huesos += por[k]; } salva(); return por; }

// Retos: los tres primeros sin cumplir. Los de suma cuentan entre partidas; los demás empiezan de cero en cada una
const contado = { lanzados: 0, vencidos: 0 }, activos = () => Object.keys(RETOS).filter(k => !retosHechos.includes(k)).slice(0, 3);
let retosIni = {};
function miraRetos(cierre = false) {   // cierre: la noche acaba de superarse
  for (const k of activos()) { const R = RETOS[k]; retosVan[k] = Math.min(R.n, R.suma ? (retosVan[k] || 0) + contado[R.suma] : Math.max(retosVan[k] || 0, +R.v(cierre))); if (retosVan[k] >= R.n) { retosHechos.push(k); logros.push(k); porDecir.push(k); huesos += R.huesos; } }
  contado.lanzados = contado.vencidos = 0; salva();
}
function diceLogro() { const t = porDecir.length > 1 ? `${porDecir.length} retos cumplidos: ${porDecir.reduce((a, k) => a + RETOS[k].huesos, 0)} huesos` : porDecir.length ? `Reto cumplido: ${RETOS[porDecir[0]].dice}. ${RETOS[porDecir[0]].huesos} huesos` : ''; porDecir = []; return t; }
function empiezaProgreso() {   // al empezar partida
  enCurso = { ...cobertizo }; recordIni = record; vistosIni = [...vistos]; jefesV = []; cobrado = {}; logros = []; porDecir = []; contado.lanzados = contado.vencidos = 0;
  for (const k in retosVan) if (!RETOS[k] || !RETOS[k].suma) delete retosVan[k]; retosIni = { ...retosVan };
}
const pintaRetos = () => [...logros, ...activos()].slice(0, 4).map(k => { const R = RETOS[k], si = logros.includes(k), v = si ? R.n : retosVan[k] || 0; return `<div class="reto${si ? ' hecho' : ''}"><span>${R.dice}</span><em>${si ? `+${R.huesos}` : `${v} de ${R.n}`}</em><i><u data-a="${v / R.n * 100}" style="width:${(retosIni[k] || 0) / R.n * 100}%"></u></i></div>`; }).join('');
// Las barras crecen desde donde estaban al empezar la partida y el número cuenta hacia arriba
function animaFinal(total) {
  setTimeout(() => { for (const u of document.querySelectorAll('.reto u')) u.style.width = u.dataset.a + '%'; }, 60);
  const e = $('nHuesos'); if (!e || !total) return; e.textContent = total; let t0 = 0, n0 = -1; const pasa = t => { t0 = t0 || t; const q = Math.min(1, (t - t0) / 1100), n = Math.round(total * (1 - (1 - q) ** 2)); if (!e.isConnected) return; if (n !== n0) { e.textContent = n0 = n; } if (q < 1) requestAnimationFrame(pasa); else { e.parentElement.classList.add('ya'); SND.play('saco'); } }; requestAnimationFrame(pasa);
}
function pintaProxima() {
  const k = proxima(), n = precioCob(k); if (n === Infinity) return '<p class="prox">Cobertizo completo</p>';
  return `<p class="prox">${huesos >= n ? `Ya puedes comprar <b>${COBERTIZO[k].nombre}</b>` : `Te ${n - huesos > 1 ? 'faltan' : 'falta'} ${n - huesos} ${n - huesos > 1 ? 'huesos' : 'hueso'} para <b>${COBERTIZO[k].nombre}</b>`}</p>`;
}

// Pantalla del Cobertizo
let comprasCob = [];   // para deshacer, mientras siga abierta
function pintaCobertizo() {
  $('cobN').textContent = `${huesos} huesos`; $('cobP').textContent = estado === 'fin' ? 'Vale desde la próxima partida' : 'Vale cuando empieces otra partida'; $('cobDeshacer').disabled = !comprasCob.length;
  $('cobM').innerHTML = Object.entries(COBERTIZO).map(([k, C]) => { const n = cobertizo[k], lleno = n >= C.max; return `<button class="mejora tabla${lleno ? ' llena' : ''}" data-k="${k}" ${huesos < precioCob(k) ? 'disabled' : ''}><strong>${C.nombre}</strong><small>${C.dice((lleno ? n : n + 1) * C.valor).replace(/ %/g, '\u00a0%')}</small><span class="nivel" aria-label="Nivel ${n} de ${C.max}">${Array.from({ length: C.max }, (_, i) => `<i${i < n ? ' class="si"' : ''}></i>`).join('')}</span><em>${lleno ? 'Completa' : precioCob(k) + ' huesos'}</em></button>`; }).join('');
  pintaBotonCob();
}
function pintaBotonCob() { const si = huesos >= precioCob(proxima()); $('verCob').innerHTML = 'Cobertizo' + (si ? '<b>Comprar</b>' : ''); }
function compraCob(k) { const n = precioCob(k); if (huesos < n) return false; comprasCob.push([k, n]); huesos -= n; cobertizo[k]++; salva(); SND.play('saco'); pintaCobertizo(); return true; }
function deshazCob() { const c = comprasCob.pop(); if (!c) return; cobertizo[c[0]]--; huesos += c[1]; salva(); SND.play('saco'); pintaCobertizo(); }
function abreCobertizo() { comprasCob = []; $('cobertizo').hidden = false; pintaCobertizo(); SND.play('saco'); }
function cierraCobertizo() { $('cobertizo').hidden = true; const p = document.querySelector('#hallado .prox'); if (p) p.outerHTML = pintaProxima(); }
$('cobM').addEventListener('click', e => { const b = e.target.closest('button'); if (b) compraCob(b.dataset.k); });
$('cobDeshacer').onclick = deshazCob; $('cobVolver').onclick = cierraCobertizo; $('verCob').onclick = abreCobertizo;
