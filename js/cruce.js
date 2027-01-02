// Fin de la noche: comida, zombie salvaje, cruces, manada y mejoras, todo en una pantalla.
let arr = null, sobre = null, naciendo = 0, padres = null, criaDe = null, ofertas = [];   // criaDe: { raza, nivel, rara } de lo que está naciendo
const dentro = () => corral.filter(z => !z.p);   // los que no están en un puesto
function reposa(z) { z.cd = 0; z.cria = z.llega = 0; z.u.root.visible = true; z.u.root.scale.setScalar(1); z.u.root.rotation.z = 0; z.u.m.rotation.x = 0; z.u.m.position.set(0, 0, 0); z.ry = CAM.giro; anima(z.u, 'Idle'); if (z.aro) z.aro.visible = false; }
// Sitio fijo de cada zombie en el corral: un círculo, o dos cuando son muchos
function sitios() {
  const cs = dentro(), n = cs.length, fuera = n > 6 ? Math.min(8, n - 1) : n;
  cs.forEach((z, i) => { const f = i < fuera, a = (f ? i / fuera : (i - fuera) / (n - fuera)) * 6.283 + 0.8, r = f ? (n > 6 ? 2.7 : 1.9) : n - fuera > 1 ? 1.15 : 0; z.cx = CORRAL.x + Math.cos(a) * r; z.cz = CORRAL.z + Math.sin(a) * r; });
}
function rellena() { const cs = dentro(); for (const z of cs) if (!z.va && !z.casa && cs.filter(o => o.va).length < plazas()) z.va = true;   if (!cs.some(z => z.va)) cs[0].va = true; }   // casa: lo has dejado tú

// Deshacer: una foto antes de cada cosa que se hace al amanecer
let historia = [], retirados = [];   // retirados: padres de un cruce, guardados por si se deshace
function guarda() { historia.push({ zs: corral.map(z => ({ z, va: z.va, casa: z.casa, p: z.p })), ps: puestos.map(p => ({ hecha: p.hecha, en: p.en, pago: p.pago, dia: p.dia })), comida, granero, mej: { ...mej }, hechas: ofertas.map(o => o.hecha), album: [vistos, nuevos, sinRara, nCruce], ofertas, nOtras, premio }); }
function olvida() { retirados.forEach(quita); retirados = []; historia = []; }
function deshaz() {
  if (estado !== 'cruce' || naciendo > 0 || arr || !historia.length) return; if (escena) muestraNombre(null); const f = historia.pop(); naciendo = 0;
  for (const z of corral) if (!f.zs.some(q => q.z === z)) quita(z);
  corral = f.zs.map(({ z, va, casa, p }) => { Object.assign(z, { va, casa, p }); scene.add(z.u.root); reposa(z); z.st = p ? 'puesto' : 'corral'; return z; }); retirados = retirados.filter(z => !corral.includes(z));
  puestos.forEach((p, i) => Object.assign(p, f.ps[i])); ponPuestos(); comida = f.comida; granero = f.granero; Object.assign(mej, f.mej); ofertas = f.ofertas; nOtras = f.nOtras; ofertas.forEach((o, i) => { o.hecha = f.hechas[i]; });
  [vistos, nuevos, sinRara, nCruce] = f.album; premio = f.premio; salva();
  sitios(); for (const z of dentro()) { z.x = z.cx; z.z = z.cz; } etiquetas(); SND.play('saco'); pintaAlba('Deshecho'); abrePremio();
}
$('deshacer').onclick = deshaz;

function limpiaNoche() {
  hideJoy(); quitaGotas(); quitaMonedas(); quitaJefe(); criaDe = null; naciendo = 0; apagaNace(); muestraNombre(null); arr = sobre = null;
  for (const h of [...humanos]) { suelta(h); fuera(h); } for (const e of escupitajos) scene.remove(e.m); escupitajos.length = 0; for (const c of discos) c.t = c.d; aviso('');
  arco.visible = marca.visible = elegido.visible = false; $('lanzar').hidden = $('razas').hidden = $('hud').hidden = true; $('cruce').hidden = false; P.caido = 0; for (const z of corral) { reposa(z); z.st = z.p ? 'puesto' : 'corral'; } ponPuestos();
}
function termina(gana) {
  if (jefeDe(nNoche) === 'capataz') capatazVisto = true; miraRetos(gana);
  limpiaNoche(); olvida(); SND.play(gana ? 'alba' : 'pierde');
  if (!gana || nNoche === PARTIDA.noches) return acaba(gana);
  amanece();
}
// El amanecer. Tras ganar la noche 10 se llega aquí al seguir sin fin
let albaT = 0;   // segundos de este amanecer
function amanece() {
  estado = 'cruce'; albaT = 0; const ns = sacos.filter(s => s.st !== 'perdido').length, porSacos = ns * PARTIDA.comidaSaco, album = deFila(1, 0), total = Math.max(0, ganada + porSacos + album - perdida); comida += total;
  $('cuenta').textContent = `+${total}: humanos ${ganada}, sacos ${porSacos}${album ? `, álbum ${album}` : ''}${perdida ? `, corral -${perdida}` : ''}`;
  nOtras = 0; tandas = []; ofertas = sacaOfertas(); const elige = nNoche <= nv('salvaje');
  premio = elige ? BASICOS.map(raza => ({ raza, nivel: 1, rara: false, salvaje: true })) : jefeDe(nNoche) && nNoche !== PARTIDA.noches ? Object.values(CRUCES).sort(() => Math.random() - 0.5).slice(0, 3).map(raza => ({ raza, nivel: nNoche > PARTIDA.noches ? 2 : 1, rara: false })) : null;
  // el salvaje es de una raza básica de las que menos tengas, si no lo eliges tú
  const cuantos = r => corral.filter(z => z.raza === r).length + Math.random() * 1.6, llega = elige ? '' : llegaSalvaje([...BASICOS].sort((a, b) => cuantos(a) - cuantos(b))[0]);
  for (const z of dentro()) { z.x = z.cx; z.z = z.cz; } abreCorral(novato() && { 1: 'Arrastra un zombie sobre otro', 2: 'Construye una defensa y mete un zombie', 3: 'Gasta la comida en una mejora' }[nNoche] || diceLogro() || llega || 'Elige qué salvaje llega'); abrePremio();
}
function llegaSalvaje(raza) { const s = nuevoZombie(raza, 0, 0); s.va = false; s.llega = 1; s.st = 'corral'; corral.push(s); rellena(); sitios(); s.x = s.cx + 8; s.z = s.cz; return `Llega un ${s.R.nombre} salvaje`; }
// Premio por vencer a un jefe: una cría a elegir entre tres. «Ver el corral» lo aparta sin perderlo y «Deshacer» devuelve la elección
let premio = null;
function abrePremio() {
  $('premio').hidden = !premio; if (!premio) return; $('premioT').textContent = premio[0].salvaje ? 'Elige un salvaje' : 'Elige una cría'; $('premioC').className = premio.length > 3 ? 'cuatro' : '';
  $('premioC').innerHTML = premio.map((c, i) => { const R = datosDe(c.raza, c.nivel, c.rara); return `<button class="tabla" data-i="${i}"><img src="${RETRATO[c.raza]}" alt=""><strong>${R.nombre}</strong><small>${R.dice}</small></button>`; }).join('');
}
function eligePremio(i) {
  if (!premio || estado !== 'cruce' || naciendo > 0) return; guarda(); criaDe = premio[i]; if (criaDe.salvaje) { premio = null; $('premio').hidden = true; const t = llegaSalvaje(criaDe.raza); etiquetas(); return pintaAlba(t); } premio = null; $('premio').hidden = true; padres = []; $('etiquetas').innerHTML = ''; for (const z of corral) z.et = null; ponEscena(true); saleCria(); revela();
}
$('premioC').addEventListener('click', e => { const b = e.target.closest('button'); if (b) eligePremio(+b.dataset.i); });
const cierraPremio = () => { $('premio').hidden = true; };
$('verCorral').onclick = cierraPremio;
// Tres mejoras al azar; las que ya están a la vista, solo si no hay otras. El azar de cada tanda queda echado, para que deshacer no lo repita
let nOtras = 0, tandas = [];
function sacaOfertas(antes = []) {
  const azar = tandas[nOtras] = tandas[nOtras] || Object.fromEntries(Object.keys(MEJORAS).map(k => [k, Math.random()]));
  return Object.keys(MEJORAS).filter(k => MEJORAS[k].hay()).map(k => ({ k, orden: k === 'granero' && granero < 60 ? -1 : azar[k] + (antes.includes(k) ? 1 : 0), hecha: false })).sort((a, b) => a.orden - b.orden).slice(0, 3);
}
const precioOtras = () => Math.round(OTRAS.base * OTRAS.sube ** nOtras);
function otras() {
  const n = precioOtras(); if (estado !== 'cruce' || naciendo > 0 || comida < n) return false;
  guarda(); comida -= n; nOtras++; ofertas = sacaOfertas(ofertas.map(o => o.k)); SND.play('saco'); pintaAlba('Tres mejoras nuevas'); return true;
}
$('otras').onclick = () => estado === 'fin' ? sinFin() : otras();
function sinFin() { if (estado !== 'fin' || granero <= 0) return; limpiaNoche(); amanece(); }
function abreCorral(pista) {
  P.x = CORRAL.x + 2.4; P.z = CORRAL.z - 6.6; P.ry = -0.4; anima(P.u, 'Idle'); coloca(P); farol.position.set(CORRAL.x, 3, CORRAL.z + 1);
  ponLuz(1); CAM.modo = 'corral'; etiquetas(); pintaAlba(pista);
}
let graneroAntes = 0;
function siguienteNoche() { if (nNoche > 1 && espera('resto', siguienteNoche)) return; if (premio) return abrePremio(); if (escena) muestraNombre(null); graneroAntes = granero; nNoche++; empiezaNoche(); }
// Volver al corral si se empezó la noche sin querer; solo al principio, para no repetir noches que van mal
const puedeVolver = () => nNoche > 1 && tNoche < NOCHE.vuelta;
function vuelveCorral() { nNoche--; granero = graneroAntes; limpiaNoche(); estado = 'cruce'; for (const z of dentro()) { z.x = z.cx; z.z = z.cz; } abreCorral('Has vuelto al corral'); }
const porLogros = () => logros.reduce((a, k) => a + RETOS[k].monedas, 0);
function acaba(gana) {   // granero quemado o diez noches superadas
  $('acciones').className = ''; $('sigue').hidden = $('verAlbum').hidden = $('cuenta').hidden = false;
  estado = 'fin'; $('cruce').classList.add('fin'); CAM.modo = gana ? 'foto' : 'granero'; CAM.falta = true; ponLuz(gana ? 1 : 0); $('etiquetas').innerHTML = $('mejoras').innerHTML = $('puestos').innerHTML = $('comida').textContent = '';
  for (const z of dentro()) { z.st = 'descansa'; z.x = z.cx; z.z = z.cz; } anima(P.u, 'Idle');
  if (gana) posa();
  $('titulo').textContent = gana ? 'La granja aguanta' : 'Han quemado el granero'; $('cuenta').textContent = gana ? `Has superado las ${PARTIDA.noches} noches` : `Has llegado a la noche ${nNoche}${nNoche > PARTIDA.noches ? '' : ` de ${PARTIDA.noches}`}`; $('pista').textContent = gana ? 'Tu manada' : record > recordIni && recordIni ? `Récord nuevo: noche ${record}` : `Tu récord: noche ${record}`;
  $('deshacer').hidden = $('otras').hidden = true; boton('Otra vez', partidaNueva); pintaBotonAlbum(); if (gana) { $('otras').hidden = $('otras').disabled = false; $('otras').textContent = 'Seguir sin fin'; }
  // monedas que se llevan, retos, lo que falta para la siguiente mejora y lo descubierto
  const hay = vistos.filter(k => !vistosIni.includes(k)), faltan = HUECOS_ALBUM.length - vistos.length, por = { ...cobra(), retos: porLogros() }, total = Object.values(por).reduce((a, n) => a + n, 0), fig = (k, n, g = '') => `<figure><img src="${RETRATO[k]}" alt="">${g}<figcaption>${n}</figcaption></figure>`;
  $('cruce').classList.toggle('gana', gana);
  $('hallado').innerHTML = `<section>${gana ? `<div class="figs">${manada.map(z => fig(clave(z), RAZAS[z.raza].nombre, galon(z))).join('')}</div>` : ''}<p class="monedas">+<strong id="nMonedas">${total}</strong>${MON} monedas</p><p class="por">Ahora tienes ${monedas}</p><p class="por">${Object.entries(por).filter(e => e[1]).map(([k, n]) => `${k} ${n}`).join(', ')}</p>${pintaProxima()}</section>`
    + `<section>${gana ? '' : `<div class="retos">${pintaRetos()}</div>`}${hay.length && !gana ? `<div class="figs">${hay.slice(0, 5).map(k => fig(k, nombreHueco(k))).join('')}</div>` : ''}<p>${hay.length && gana ? `${hay.length} nuevos en el álbum. ` : hay.length > 5 ? `Y ${hay.length - 5} más. ` : ''}${faltan ? `Te ${faltan > 1 ? 'faltan' : 'falta'} ${faltan} de ${HUECOS_ALBUM.length} huecos del álbum` : 'Álbum completo'}</p></section>`;
  $('hallado').hidden = false; $('verCob').hidden = false; pintaBotonCob(); animaFinal(total); logros = [];
}
// La manada se coloca delante del granero para la foto de la victoria
const FOTO = { x: 1.5, z: -1.2 };
function posa() {
  const g = CAM.giro, c = Math.cos(g), s = Math.sin(g), pon = (o, a, b) => { o.x = FOTO.x + a * c + b * s; o.z = FOTO.z - a * s + b * c; o.ry = g; coloca(o); };
  pon(P, 0, 1.2); farol.position.set(P.x, 2.4, P.z); manada.forEach((z, i) => { const f = i < 4 ? 0 : i < 7 ? 1 : 2, n = [4, 3, 3][f], j = i - [0, 4, 7][f], m = Math.min(n, manada.length - [0, 4, 7][f]); z.st = 'posa'; z.u.root.visible = true; pon(z, f ? (j - (m - 1) / 2) * 1.5 : (j < 2 ? j - 2.1 : j - 0.9) * 1.25, f ? 0.3 - f * 1.3 : 1); anima(z.u, 'Idle'); });
}
function boton(t, f) { $('sigue').textContent = t; $('sigue').onclick = f; $('sigue').disabled = false; }
function pintaAlba(pista) {
  if (pista) $('pista').textContent = pista; const si = $('sigue').disabled; boton(premio ? 'Premio' : `Noche ${nNoche + 1}`, siguienteNoche); $('sigue').disabled = si && naciendo > 0; $('deshacer').disabled = !historia.length; const solos = nNoche === 1 && novato(); $('deshacer').hidden = solos && !historia.length; $('sigue').hidden = solos && !nCruce && albaT < 20; $('otras').hidden = !sabe(3); $('acciones').className = sabe(3) ? '' : 'pocas'; $('verAlbum').hidden = $('cuenta').hidden = !sabe(2);
  $('hallado').hidden = $('verCob').hidden = true; $('cruce').classList.remove('fin', 'gana'); CAM.falta = true; pintaBotonAlbum();
  $('titulo').innerHTML = sabe(2) ? `Comida ${comida}${SACO}` : 'Ha amanecido'; $('comida').textContent = !sabe(2) ? '' : `Manada ${dentro().filter(z => z.va).length} de ${plazas()}`;
  $('otras').innerHTML = `Otras mejoras <em>${precioOtras()}${SACO}</em>`; $('otras').disabled = comida < precioOtras();
  $('mejoras').innerHTML = !sabe(3) ? '' : ofertas.map((o, i) => { const M = MEJORAS[o.k]; return `<button class="mejora tabla" data-i="${i}" ${o.hecha || comida < precio(o.k) ? 'disabled' : ''}>${M.nombre}<small>${o.hecha ? 'Comprado' : M.dice().replace(/ %/g, '\u00a0%')}</small><em>${o.hecha ? '' : precio(o.k) + SACO}</em></button>`; }).join('');
  $('puestos').innerHTML = !sabe(2) ? '' : ZONAS.map(Z => `<div class="sitio tabla"><b>${Z.nombre}</b>${puestos.filter(p => p.zona === Z.nombre).map(p => { const t = p.tipo === 'cerca' ? 'Cerca' : 'Catapulta'; return `<div class="fila" data-i="${p.i}">${!p.hecha
    ? `<button data-t="pon" ${comida < precioPuesto(p.tipo) ? 'disabled' : ''}>${t}<em>${precioPuesto(p.tipo)}${SACO}</em></button>`
    : `<div class="hueco${p.en ? '' : ' vacio'}">${p.en ? `<img src="${RETRATO[clave(p.en)]}" alt="${p.en.R.nombre}">${galon(p.en)}` : ''}</div><button data-t="${p.en ? 'saca' : 'desmonta'}"><small>${t}</small>${p.en ? 'Sacar' : 'Quitar'}</button>`}</div>`; }).join('')}</div>`).join('');
}
$('puestos').addEventListener('click', e => {   // construir, sacar al de dentro o desmontar
  const b = e.target.closest('button'); if (!b || naciendo > 0) return; const p = puestos[+b.closest('.fila').dataset.i];
  if (b.dataset.t === 'saca') saca(p); else if (b.dataset.t === 'desmonta') desmonta(p); else construye(p.i);
});
// La defensa que hay bajo el dedo mientras se arrastra; si cae entre dos, la que esté libre
const sitioEn = e => { const d = document.elementFromPoint(e.clientX, e.clientY), s = d && d.closest('.sitio'); if (!s) return null; const f = d.closest('.fila'), ps = [...s.querySelectorAll('.fila')].map(f => puestos[+f.dataset.i]); return f ? puestos[+f.dataset.i] : ps.find(p => p.hecha && !p.en) || ps[0]; };
const marcaFila = s => { for (const d of document.querySelectorAll('.fila')) d.classList.toggle('sobre', !!s && +d.dataset.i === s.i); };
function compra(i) {
  const o = ofertas[i]; if (estado !== 'cruce' || !o || o.hecha || comida < precio(o.k)) return false;
  guarda(); comida -= precio(o.k); o.hecha = true; mej[o.k]++; if (o.k === 'granero') granero = Math.min(GRANERO.vida, granero + MEJORAS.granero.valor); if (o.k === 'plaza') rellena();
  SND.play('saco'); pintaAlba(); return true;
}
$('mejoras').addEventListener('click', e => { const b = e.target.closest('.mejora'); if (b) compra(+b.dataset.i); });
function alterna(z) {   // tocar: sale esta noche o se queda en casa
  if (!sabe(2)) return pintaAlba('Arrastra un zombie sobre otro');
  const n = dentro().filter(o => o.va).length;
  if (z.va && n === 1) return pintaAlba('Tiene que salir al menos uno');
  if (!z.va && n >= plazas()) return pintaAlba('Manada llena. Toca antes a uno para que descanse');
  guarda(); z.va = !z.va; z.casa = !z.va; SND.play('cencerro'); pintaAlba(z.va ? `${z.R.nombre} sale esta noche` : `${z.R.nombre} se queda en casa`);
}
function mueveCruce(dt) {
  if ((albaT += dt) > 20 && albaT - dt <= 20 && !escena) pintaAlba();
  if (naciendo > 0) nace(dt); if (nombreT > 0 && (nombreT -= dt) <= 0) muestraNombre(null);
  sobre = null; const cajas = [];
  for (const z of dentro()) if (arr && arr.mov && z !== arr && dist(z, arr) < 1.3 && (!sobre || dist(z, arr) < dist(sobre, arr))) sobre = z;
  for (const z of dentro()) {
    let y = 0;
    if (z === arr && arr.mov) { y = 0.9; z.u.root.rotation.z = Math.sin(reloj * 9) * 0.12; }
    else if (!(naciendo > 0 && padres.includes(z)) && !(escena && z === cria)) {
      let tx = z.cx, tz = z.cz; if (escena && dist({ x: tx, z: tz }, CORRAL) < 2.4) { const a = Math.atan2(tx - CORRAL.x, tz - CORRAL.z); tx = CORRAL.x + Math.sin(a) * 3.1; tz = CORRAL.z + Math.cos(a) * 3.1; }   // le hacen sitio a la que nace
      z.x += (tx - z.x) * Math.min(1, dt * 9); z.z += (tz - z.z) * Math.min(1, dt * 9);
      if (z.llega > 0) { z.llega = Math.max(0, z.llega - dt * 0.9); z.x = z.cx + z.llega * 8; y = Math.sin(z.llega * Math.PI) * 2; if (!z.llega) { polvo(z.x, z.z, 10); SND.play('cencerro'); } }   // salta la valla
    }
    if (z !== arr) {
      if (z.cria > 0) { z.cria -= dt * 1.8; z.u.root.scale.setScalar(Math.max(0.05, 1 + Math.sin((1 - z.cria) * 9) * 0.35 * Math.max(0, z.cria))); }
    }
    const rz = z.u.root.rotation.z; coloca(z, y); z.u.root.rotation.z = y === 0.9 ? rz : 0; sombra(z.x, z.z, 0.6);
    if (!z.aro) z.aro = disco(geoOnda, 0, 0, 0xffc060, 0.8); z.aro.visible = z.va && !(naciendo > 0 && (padres.includes(z) || z === cria)); z.aro.position.set(z.x, 0.07, z.z); z.aro.scale.setScalar(0.85);
    if (z.et) {
      const v = new THREE.Vector3(z.x, y + 2.15, z.z).project(camera), otro = arr && arr.mov && z !== arr, c = otro && resulta(arr, z), k = c && clave(c);
      const ex = (v.x + 1) / 2 * innerWidth, ey = (1 - v.y) / 2 * innerHeight; z.et.style.transform = `translate(-50%,-100%) translate(${ex}px,${ey}px)`;
      const t = z === arr && sobre ? '' : c ? (c.nivel > 1 ? `<img src="${RETRATO[k]}" alt="">${z === sobre ? `Nivel ${c.nivel}` : ''}` : visto(k) ? `<img src="${SILUETA[k]}" alt="${RAZAS[k].nombre}">${z === sobre ? RAZAS[k].nombre : ''}` : '<b>?</b>') : otro && z === sobre ? porQueNo(arr, z) : RAZAS[z.raza].nombre + (z.nivel > 1 ? ' ' + 'I'.repeat(z.nivel) : '');
      z.et.className = 'et' + (c ? z === sobre ? ' vale cerca' : ' vale' : otro ? ' novale' : (z.rara ? ' rara' : '') + (z.va ? '' : ' casa')); if (z.etT !== t) { z.et.innerHTML = z.etT = t; z.etW = z.et.offsetWidth; z.etH = z.et.offsetHeight; }
      cajas.push({ z, x: ex, y: ey, w: z.etW, h: z.etH, orden: z === sobre ? 0 : c ? 1 : 2, fija: !!c });
    }
  }
  separa(cajas);
}
// Un nombre que taparía a otro no se escribe
function separa(cajas) {
  const puestas = []; cajas.sort((a, b) => a.orden - b.orden);
  for (const a of cajas) { const choca = !a.fija && puestas.some(b => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 3 && a.y - a.h < b.y && b.y - b.h < a.y); a.z.et.style.visibility = choca ? 'hidden' : ''; if (!choca && a.w) puestas.push(a); }
}
// Nacimiento: los padres se juntan entre temblores, sale luz, se ve la silueta y aparece la cría con su nombre
const luzNace = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color: 0xffd890, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); luzNace.visible = false; scene.add(luzNace);
const sueloNace = new THREE.Mesh(geoSuelo, new THREE.MeshBasicMaterial({ map: texHalo(), color: 0xffc870, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sueloNace.position.set(CORRAL.x, 0.08, CORRAL.z); sueloNace.visible = false; scene.add(sueloNace);
const apagaNace = () => { luzNace.visible = sueloNace.visible = false; };
let nombreT = 0, cria = null, escena = false;   // escena: desde que se juntan los padres hasta que se va el nombre; sin paneles y con la cámara en la cría
function ponEscena(si) { escena = si; $('cruce').classList.toggle('nace', si); CAM.falta = true; }
function muestraNombre(R, lema) {   // lema: «¡Raza nueva!», «¡Rara!» o el nivel
  nombreT = R ? 2.4 : 0; $('nombre').hidden = !R; if (!R) return ponEscena(false);
  $('nombre').innerHTML = `${lema ? `<b>${lema}</b>` : ''}<strong style="font-size:min(62px,${Math.min(20, 165 / R.nombre.length).toFixed(1)}vw)">${R.nombre}</strong><small>${R.dice}</small>`;
}
function nace(dt) {
  const antes = naciendo; naciendo -= dt;
  if (naciendo > NACE.silueta) {
    const k = (NACE.dura - naciendo) / (NACE.dura - NACE.silueta); for (const z of padres) { z.x += (CORRAL.x - z.x) * dt * 9; z.z += (CORRAL.z - z.z) * dt * 9; z.u.root.scale.setScalar(1 - k * 0.5); }
    polvo(CORRAL.x, CORRAL.z, 1, { vel: 6, sube: 3, s: 0.2 }); temblor = 0.1 + k * 0.12; ponLuzNace(k * 0.5); return;
  }
  if (antes > NACE.silueta) saleCria();
  if (naciendo <= 0) return revela();
  const k = 1 - naciendo / NACE.silueta; temblor = (criaDe.rara ? 0.24 : 0.16) * (1 - k); ponLuzNace(0.5 + k * 0.5); cria.u.root.scale.setScalar(0.25 + 0.75 * Math.min(1, k * 1.5)); if (Math.random() < 0.6) polvo(CORRAL.x, CORRAL.z, 1, { color: criaDe.rara ? MARCAS[criaDe.raza][0] : 0xffd890, vel: 3, sube: 5, s: 0.14, g: 1 });
  if (criaDe.rara) polvo(CORRAL.x, CORRAL.z, 2, { color: MARCAS[criaDe.raza][0], vel: 5, sube: 9, s: 0.18, g: 2 });
}
function ponLuzNace(k) { luzNace.visible = sueloNace.visible = true; const d = CAM.giro; luzNace.position.set(CORRAL.x - Math.sin(d) * 1.6, 2.1, CORRAL.z - Math.cos(d) * 1.6); const rara = criaDe.rara && naciendo <= NACE.silueta, w = k * 4.4 + rand(0, 0.3), c = rara ? MARCAS[criaDe.raza][0] : 0xffd890;   // la rara cambia de color y sube en columna
  luzNace.scale.set(rara ? w * 1.5 : w, rara ? w * 3 : w, 1); luzNace.material.color.setHex(c); sueloNace.material.color.setHex(c); luzNace.material.opacity = k * 0.8; sueloNace.scale.setScalar(k * (rara ? 24 : 13) + rand(0, 0.6)); sueloNace.material.opacity = k; }
function saleCria() {
  const c = cria = nuevoZombie(criaDe.raza, CORRAL.x, CORRAL.z, criaDe.nivel, criaDe.rara); if (c.rara) SND.play('rara'); c.st = 'corral'; c.va = padres.some(z => z.va); c.ry = CAM.giro;
  for (const z of padres) { scene.remove(z.u.root); if (z.aro) z.aro.visible = false; retirados.push(z); } corral = [...corral.filter(z => !padres.includes(z)), c]; rellena(); enNegro(c.u, true);
}
function revela() {
  naciendo = 0; apagaNace(); sitios(); enNegro(cria.u, false); cria.u.root.scale.setScalar(1); cria.cria = 1; const nuevo = aprende(clave(cria)), n = cria.nivel, mc = cria.rara && MARCAS[cria.raza][0];
  onda(CORRAL.x, CORRAL.z, 3.4, 0xffd890); polvo(CORRAL.x, CORRAL.z, 26, { vel: 6, sube: 5, color: 0xd8c8a0 }); destello.intensity = 4; temblor = 0.12; SND.play('cencerro', 1.4); SND.play('saco');
  if (mc) { for (const r of [2.2, 5, 7]) onda(CORRAL.x, CORRAL.z, r, mc); polvo(CORRAL.x, CORRAL.z, 50, { vel: 9, sube: 8, color: mc, s: 0.22, dur: 1.2, g: 4 }); destello.intensity = 9; temblor = 0.22; }
  $('sigue').disabled = false; etiquetas(); pintaAlba(n > 1 ? `${cria.R.nombre}: ${Math.round((NIVEL.fuerza[n - 1] / NIVEL.fuerza[n - 2] - 1) * 100)} % más fuerte` : mc ? `${cria.R.nombre}: ${Math.round((RARA.fuerza - 1) * 100)} % más fuerte` : `${cria.R.nombre}: ${cria.R.dice.toLowerCase()}`);
  muestraNombre(cria.R, mc && n < 2 ? '¡Rara!' : nuevo ? '¡Raza nueva!' : n > 1 ? `Nivel ${n}` : '');
}
// Tocar en cualquier sitio salta al nombre; otro toque devuelve los paneles
function saltaNacer() { if (!escena || estado !== 'cruce') return false; if (!(naciendo > 0)) { muestraNombre(null); return true; } if (naciendo > NACE.silueta) saleCria(); revela(); return true; }
addEventListener('pointerdown', e => { if (saltaNacer()) { e.stopPropagation(); e.preventDefault(); } }, true);
// Álbum
const nombreHueco = k => datosDe(k.replace('*', ''), 1, k.endsWith('*')).nombre;
function pintaBotonAlbum() { $('verAlbum').disabled = false; $('verAlbum').innerHTML = 'Álbum' + (nuevos.length ? '<b>Nuevo</b>' : ''); }
function abreAlbum() {
  const hueco = k => `<figure class="${visto(k) ? '' : 'falta'}${k.endsWith('*') ? ' rara' : ''}"><img src="${(visto(k) ? RETRATO : SILUETA)[k]}" alt="">${nuevos.includes(k) ? '<b>Nuevo</b>' : ''}<figcaption>${visto(k) ? nombreHueco(k) : '?'}</figcaption></figure>`;
  $('albumN').textContent = `${vistos.length} de ${HUECOS_ALBUM.length}`;
  $('albumH').innerHTML = [['Básicos', BASICOS], ...FILAS.map((F, i) => [i < 2 ? 'Crías' : 'Crías raras', razasFila(i), F, filaHecha(i)])].map(([t, ks, F, si]) => `<section${F ? '' : ' class="bas"'}><h2${si ? ' class="si"' : ''}>${F ? F.dice.replace(/ %/g, '\u00a0%') : t}</h2><div>${ks.map(hueco).join('')}</div></section>`).join('');
  $('album').hidden = false; nuevos = []; pintaBotonAlbum(); SND.play('saco');
}
const cierraAlbum = () => { $('album').hidden = true; };
$('verAlbum').onclick = abreAlbum; $('cierra').onclick = cierraAlbum;
function etiquetas() { $('etiquetas').innerHTML = ''; $('etiquetas').className = dentro().length > 6 ? 'muchas' : ''; for (const z of dentro()) { z.et = document.createElement('div'); z.etT = null; $('etiquetas').append(z.et); } }
// Lo que sale de juntar dos: una cría si son básicos o la misma un nivel por encima si son dos crías iguales
function resulta(a, b) {
  const raza = cruceDe(a.raza, b.raza); if (raza) return { raza, nivel: 1, rara: false }; const n = Math.max(a.nivel, b.nivel);
  return a.raza === b.raza && n < NIVEL.fuerza.length ? { raza: a.raza, nivel: n + 1, rara: a.rara || b.rara } : null;
}
const porQueNo = (a, b) => a.raza === b.raza ? 'Nivel máximo' : 'No se cruzan';
// La suerte de cada cruce de la partida queda echada: deshacer y repetir, con la misma pareja o con otra, da lo mismo
let suerte = [], nCruce = 0;
function tiraRara() { if (suerte[nCruce] === undefined) suerte[nCruce] = Math.random() < RARA.prob + nv('rara'); const r = suerte[nCruce++] || sinRara >= RARA.seguro; sinRara = r ? 0 : sinRara + 1; return r; }
function cruza(a, b) { guarda(); criaDe = resulta(a, b); if (criaDe.nivel === 1) { criaDe.rara = tiraRara(); salva(); } empiezaNacer(a, b); }
function empiezaNacer(a, b) { $('verAlbum').disabled = true; padres = [a, b]; naciendo = NACE.dura; muestraNombre(null); ponEscena(true); $('sigue').disabled = $('deshacer').disabled = true; $('etiquetas').innerHTML = ''; for (const z of corral) z.et = null; SND.play('cruce'); }
// Arrastrar cruza y tocar elige: el dedo o el ratón se proyecta al suelo del corral
canvas.addEventListener('pointerdown', e => { if (estado !== 'cruce' || escena || arr) return; const p = alSuelo(e, 0.8); let bd = 1.5; for (const z of dentro()) { const d = dist(z, p); if (d < bd && !z.llega) { bd = d; arr = z; } } if (arr) Object.assign(arr, { pid: e.pointerId, px: e.clientX, py: e.clientY, mov: false }); });
addEventListener('pointermove', e => {
  if (!arr || e.pointerId !== arr.pid) return;
  if (!arr.mov) { if (Math.hypot(e.clientX - arr.px, e.clientY - arr.py) < 10) return; arr.mov = true; anima(arr.u, 'Jump_Idle'); SND.play('cencerro'); }
  const p = alSuelo(e, 0.9); arr.x = clamp(p.x, CORRAL.x - 3.4, CORRAL.x + 3.4); arr.z = clamp(p.z, CORRAL.z - 3.4, CORRAL.z + 3.4);
  const s = sitioEn(e); marcaFila(s);
  const lejos = !!s || dist(p, arr) > 0.6; $('mano').hidden = !lejos; if (lejos) { $('mano').src = RETRATO[clave(arr)]; $('mano').style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }
});
function sueltaArr(e) {
  if (!arr || e.pointerId !== arr.pid) return; const a = arr, b = sobre; arr = null; $('mano').hidden = true; marcaFila(null); anima(a.u, 'Idle'); if (e.type !== 'pointerup' || estado !== 'cruce') return;
  if (!a.mov) return alterna(a);
  const s = sitioEn(e); if (s) return asigna(s, a);
  if (!b) return;
  if (resulta(a, b)) cruza(a, b); else pintaAlba(a.raza === b.raza ? 'Ya tiene el nivel máximo' : 'Una cría solo se junta con otra igual');
}
// Menú de pausa. Cada pantalla tiene su botón de volver
function pausa() { if (estado !== 'noche') return; estado = 'pausa'; miraRetos(); hideJoy(); $('menu').hidden = false; pintaMenu(); }
function sigue() { if (estado !== 'pausa') return; estado = 'noche'; $('menu').hidden = true; }
const totalDe = por => Object.values(por).reduce((a, n) => a + n, 0);
function pintaMenu(seguro) {
  if (seguro) {
    ponMenu('¿Empezar de nuevo?', `Pierdes esta partida, que va por la noche ${nNoche}.${novato() ? '' : ` Te llevas ${totalDe(reparte(true))} monedas`}`); botonMenu('Volver', () => pintaMenu(), 'grande volver');
    botonMenu('Sí, empezar', () => { const n = totalDe(cobra(true)); sigue(); partidaNueva(); if (n && !novato()) { aviso(`Te llevas ${n} monedas`, 3.5); lluvia(n, () => $('aviso')); } }, 'grande'); return;
  }
  ponMenu('Pausa', '', novato() ? '' : pintaRetos()); botonMenu('Seguir', sigue, 'grande volver'); if (puedeVolver()) botonMenu('Volver al corral', () => { sigue(); vuelveCorral(); }, 'grande');
  if (!novato()) botonMenu('Cobertizo', abreCobertizo); botonMenu('Ajustes', () => pintaAjustes(pintaMenu)); botonMenu('Empezar de nuevo', () => pintaMenu(true), 'grande');
}
$('pausa').onclick = pausa;
addEventListener('keydown', e => {
  if (!e.repeat && ['Escape', 'Space', 'Enter'].includes(e.code) && saltaNacer()) return e.preventDefault();
  if (e.code !== 'Escape' || e.repeat) return;
  if (!$('cobertizo').hidden) cierraCobertizo(); else if (!$('album').hidden) cierraAlbum(); else if (!$('premio').hidden) cierraPremio(); else if (estado === 'noche') pausa(); else if (!$('menu').hidden) { const b = $('menuB').querySelector('.volver'); if (b) b.click(); } else if (arr) sueltaArr({ type: 'cancela', pointerId: arr.pid }); else deshaz();
});
addEventListener('pointerup', sueltaArr); addEventListener('pointercancel', sueltaArr);
