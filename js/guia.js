// Primera partida: la noche 1 guiada y la mano que enseña cada cosa cuando hace falta. También el menú de quien ya ha jugado.
const guiada = () => nNoche === 1 && novato();
const duraNoche = () => guiada() ? PRIMERA.dura : NOCHE.dura;
let guia = null;   // noche 1 guiada. n: zombies que han llegado; suyos: lanzamientos del jugador; solos: los que hace el pastor para enseñar; bum: segundo de la explosión grande; anda: metros recorridos
function empiezaGuia() { guia = { n: 1, suyos: 0, solos: 0, bum: 0, t: 0, desde: 0, anda: 0, x: P.x, z: P.z, otro: 5.5 }; banda(PRIMERA.vienen[0], true); aviso(tactil ? '¡Para al ladrón!' : '¡Para al ladrón! Haz clic', 99); }
// Ladrones que salen juntos de lo oscuro, hacia donde se ven: arriba en la pantalla o, si no cabe, al lado contrario
function banda(n, cerca) {
  let c = cerca ? { x: 1, z: 7 } : null; if (!c) for (const [a, r] of [[0, 9], [0.7, 9], [-0.7, 9], [3.14, 7.5], [2.5, 7.5], [-2.5, 7.5]]) { const g = CAM.giro + Math.PI + a, q = { x: P.x + Math.sin(g) * r, z: P.z + Math.cos(g) * r }; if (Math.max(Math.abs(q.x), Math.abs(q.z)) < LIM - 1.5 && !OBST.some(b => dist(b, q) < b.r + 1.5)) { c = q; break; } }
  c = c || { x: 4, z: 4 };
  for (let i = 0; i < n; i++) { const h = sale('ladron'), a = i * 2.4, r = Math.sqrt(i) * 0.85; h.x = c.x + Math.sin(a) * r; h.z = c.z + Math.cos(a) * r; h.dentro = true; h.H = { ...h.H, vel: h.H.vel * PRIMERA.lentos }; h.ry = Math.atan2(P.x - h.x, P.z - h.z); h.acosa = cerca ? 0 : 7; coloca(h); polvo(h.x, h.z, 3, { s: 0.2, vel: 2 }); if (i > 1) for (const l of h.u.halos) l.visible = false; }   // tantas luces juntas se vuelven una mancha
}
function llegaZombie(raza) {   // salta a la manada y queda elegido para lanzarlo
  const z = nuevoZombie(raza, P.x + Math.sin(CAM.giro) * 2.5, P.z + Math.cos(CAM.giro) * 2.5); corral.push(z); sitios(); z.vida = vidaMax(z); manada.push(z); elegida = manada.length - 1; pintaBotones(); $('razas').hidden = false;
  onda(z.x, z.z, 2.6, 0xffd890); polvo(z.x, z.z, 14, { vel: 5 }); SND.play('cencerro', 1.3); SND.play('saco'); aviso(`${z.R.nombre}: ${z.R.dice.toLowerCase()}`, 4);
}
function mueveGuiada(dt) {
  const G = guia, toca = PRIMERA.llegan[G.n]; G.t += dt; tNoche += dt; G.anda += Math.hypot(P.x - G.x, P.z - G.z); G.x = P.x; G.z = P.z;
  const falta = toca && MODELOS[RAZAS[toca].modelo] === undefined; if (falta) { G.desde += dt; tNoche = Math.min(tNoche, G.n * PRIMERA.cada); if (sinRed && G.desde > 14) { G.desde = 0; espera('corredor'); } }   // si la red va lenta, la noche espera a ese zombie; si no hay red, lo dice
  if (toca && !falta && tNoche >= G.n * PRIMERA.cada) { llegaZombie(toca); banda(PRIMERA.vienen[G.n++]); G.desde = 0; }
  else if (G.n < PRIMERA.llegan.length && !humanos.some(vivo) && (G.otro -= dt) <= 0) { G.otro = 1.5; banda(1); }   // que no se quede sin nadie a quien lanzar
  G.desde += dt; const ult = manada[G.n - 1], bomba = G.n === PRIMERA.llegan.length;
  if (!G.suyos && !G.solos && tNoche > PRIMERA.solo || bomba && !G.bum && G.desde > PRIMERA.tarda && lista(ult)) { if (bomba) elegida = G.n - 1; G.solos++; lanza(true); }
  if (tNoche >= PRIMERA.dura && !espera('cruces') && (G.bum && G.t - G.bum > 1.8 || G.desde > 14)) termina(true);
}
// El primer Explosivo que cae con todos llegados: la explosión grande
function explosionGrande(z) {
  const E = PRIMERA.explosion; guia.bum = guia.t; enArea(z.x, z.z, E.radio, E.golpe, E.empuje, 'lanzar'); for (const r of [3, 5.5, 8.5]) onda(z.x, z.z, r, 0xffb050);
  polvo(z.x, z.z, 90, { color: 0xff8a3a, vel: 15, sube: 10, s: 0.5, dur: 1.2 }); polvo(z.x, z.z, 40, { color: 0x55504a, vel: 7, sube: 8, s: 0.8, dur: 1.6, g: 2 }); destello.intensity = 14; golpeSeco(3); SND.play('explota', 1.4); SND.play('cae', 1.3); aviso('');
}

// ---------- La mano ----------
const enPantalla = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, centro = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const visible = i => !$(i).hidden, prado = s => document.querySelector(s);
// Qué hay que señalar ahora: [x, y] para tocar, [x, y, x2, y2] para arrastrar, o nada
function pasoGuia() {
  if (!novato() || escena || arr || ['carga', 'menu', 'album', 'premio'].some(visible)) return null;
  if (visible('cobertizo')) { const b = !comprasCob.length && prado('#cobM button:enabled'); return b ? centro(b) : null; }
  if (estado === 'noche' && guiada()) {
    const bomba = guia.n === PRIMERA.llegan.length && !guia.bum && lista(manada[elegida]); if (guia.suyos && !(bomba && manada[elegida].raza === 'explosivo')) return tactil && quieto() ? [innerWidth * 0.2, innerHeight * 0.72, innerWidth * 0.42, innerHeight * 0.64] : null;
    if (tactil) return centro($('lanzar')); const h = humanos.filter(vivo).sort((a, b) => dist(a, P) - dist(b, P))[0]; return h ? enPantalla(h.x + h.vx * 0.5, 0.8, h.z + h.vz * 0.5) : null;
  }
  if (estado === 'cruce') {
    if (nNoche === 1) { if (nCruce) return visible('sigue') ? centro($('sigue')) : null; const [a, b] = parejaGuia(); return a && !a.llega && !b.llega ? [...enPantalla(a.x, 0.9, a.z), ...enPantalla(b.x, 0.9, b.z)] : null; }
    if (nNoche === 2) { const p = puestos.find(p => p.hecha && !p.en), f = prado(`.fila[data-i="${p ? p.i : 2}"]`), z = p && dentro().sort((a, b) => a.va - b.va)[0]; if (z) return [...enPantalla(z.x, 0.9, z.z), ...centro(f)]; const b = !puestos.some(p => p.hecha) && f && f.querySelector('[data-t="pon"]:enabled'); return b ? centro(b) : null; }
    if (nNoche === 3) { const b = !ofertas.some(o => o.hecha) && prado('.mejora:enabled'); return b ? centro(b) : null; }
  }
  if (estado === 'fin' && visible('verCob') && !comprasCob.length && monedas >= precioCob(proxima())) return centro($('verCob'));
  return null;
}
const quieto = () => guia.t > 12 && guia.t < 19 && guia.anda < 0.6 && !joy.id;
const parejaGuia = () => ['explosivo', 'hinchado'].map(r => dentro().find(z => z.raza === r));
let guiaT = 0, guiaAntes = '';
function pintaGuia(dt) {
  const p = pasoGuia(), d = $('dedo'); $('teclas').hidden = !(estado === 'noche' && novato() && guiada() && !tactil && guia.suyos && quieto());
  if (d.hidden !== !p) d.hidden = !p; if (!p) { guiaT = 0; return; }
  const tipo = p.length + estado; if (tipo !== guiaAntes) { guiaAntes = tipo; guiaT = 0; }
  const ciclo = p.length > 2 ? 1.7 : 0.95, k = (guiaT += dt) % ciclo / ciclo, suave = v => v * v * (3 - 2 * v), m = p.length > 2 ? suave(clamp((k - 0.18) / 0.5, 0, 1)) : 0, baja = p.length > 2 ? k > 0.12 && k < 0.74 : k > 0.3 && k < 0.6;
  const x = p[0] + ((p[2] ?? p[0]) - p[0]) * m, y = p[1] + ((p[3] ?? p[1]) - p[1]) * m; d.style.transform = `translate(${x}px,${y}px)`; d.style.opacity = p.length > 2 ? clamp(Math.min(k * 9, (1 - k) * 6), 0, 1) : 1; d.className = baja ? 'baja' : '';
}

// ---------- Menú de inicio, retos y ajustes ----------
function botonMenu(t, f, clase = '') { const e = document.createElement('button'); e.className = 'tabla ' + clase; e.innerHTML = t; e.onclick = f; $('menuB').append(e); return e; }
function ponMenu(t, p = '', retos = '') { $('menuT').textContent = t; $('menuP').textContent = p; $('menuR').innerHTML = retos; for (const u of document.querySelectorAll('#menuR u')) u.style.width = u.dataset.a + '%'; $('menuB').innerHTML = ''; $('menu').hidden = false; $('menu').className = estado === 'inicio' ? 'inicio' : ''; }
function abreInicio() {
  estado = 'inicio'; CAM.modo = 'inicio'; CAM.x = FOTO.x; CAM.z = FOTO.z; for (const i of ['hud', 'lanzar', 'razas', 'cruce']) $(i).hidden = true;
  ponManada(['hinchado', 'escupidor']); manada = [...corral]; anima(P.u, 'Idle'); posa(); arco.visible = marca.visible = elegido.visible = false; pintaInicio();
}
function pintaInicio() {
  ponMenu('Pastor de zombies', `Tu récord: noche ${record}`); botonMenu('Jugar', juegaInicio, 'grande jugar');
  botonMenu('Cobertizo' + (monedas >= precioCob(proxima()) ? '<b>Comprar</b>' : ''), abreCobertizo); botonMenu('Álbum', abreAlbum); botonMenu('Retos', () => { ponMenu('Retos', '', pintaRetos() || 'Todos cumplidos'); botonMenu('Volver', pintaInicio, 'grande volver'); }); botonMenu('Ajustes', () => pintaAjustes(pintaInicio));
}
function juegaInicio() { if (espera('corredor', juegaInicio)) return; $('menu').hidden = true; partidaNueva(); }
function pintaAjustes(vuelve) {
  ponMenu('Ajustes'); const cambia = f => () => { f(); salva(); pintaAjustes(vuelve); };
  botonMenu(`Sonido: ${ajustes.sonido ? 'sí' : 'no'}`, cambia(() => { ajustes.sonido = !ajustes.sonido; SND.calla(!ajustes.sonido); SND.play('cencerro'); }), 'grande');
  botonMenu(`Calidad: ${{ auto: 'automática', baja: 'baja', alta: 'alta' }[ajustes.calidad]}`, cambia(() => { ajustes.calidad = { auto: 'baja', baja: 'alta', alta: 'auto' }[ajustes.calidad]; ponCalidad(ajustes.calidad); resize(); }), 'grande'); botonMenu('Volver', vuelve, 'grande volver');
}
