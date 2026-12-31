// Fin de la noche: comida, zombie salvaje, cruces, manada y mejoras, todo en una pantalla.
let arr = null, sobre = null, naciendo = 0, padres = null, criaRaza = null, ofertas = [];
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
function guarda() { historia.push({ zs: corral.map(z => ({ z, va: z.va, casa: z.casa, p: z.p })), ps: puestos.map(p => ({ hecha: p.hecha, en: p.en, pago: p.pago, dia: p.dia })), comida, granero, mej: { ...mej }, hechas: ofertas.map(o => o.hecha) }); }
function olvida() { retirados.forEach(quita); retirados = []; historia = []; }
function deshaz() {
  if (estado !== 'cruce' || naciendo > 0 || arr || !historia.length) return; const f = historia.pop(); naciendo = 0;
  for (const z of corral) if (!f.zs.some(q => q.z === z)) quita(z);
  corral = f.zs.map(({ z, va, casa, p }) => { Object.assign(z, { va, casa, p }); scene.add(z.u.root); reposa(z); z.st = p ? 'puesto' : 'corral'; return z; }); retirados = retirados.filter(z => !corral.includes(z));
  puestos.forEach((p, i) => Object.assign(p, f.ps[i])); ponPuestos(); comida = f.comida; granero = f.granero; Object.assign(mej, f.mej); ofertas.forEach((o, i) => { o.hecha = f.hechas[i]; });
  sitios(); for (const z of dentro()) { z.x = z.cx; z.z = z.cz; } etiquetas(); SND.play('saco'); pintaAlba('Deshecho');
}
$('deshacer').onclick = deshaz;

function limpiaNoche() {
  hideJoy(); quitaGotas(); criaRaza = null; naciendo = 0; apagaNace(); muestraNombre(null); arr = sobre = null;
  for (const h of [...humanos]) { suelta(h); fuera(h); } for (const e of escupitajos) scene.remove(e.m); escupitajos.length = 0; for (const c of discos) c.t = c.d; aviso('');
  arco.visible = marca.visible = elegido.visible = false; $('lanzar').hidden = $('razas').hidden = $('hud').hidden = true; $('cruce').hidden = false; P.caido = 0; for (const z of corral) { reposa(z); z.st = z.p ? 'puesto' : 'corral'; } ponPuestos();
}
function termina(gana) {
  limpiaNoche(); olvida(); SND.play(gana ? 'alba' : 'pierde');
  if (!gana || nNoche >= PARTIDA.noches) return acaba(gana);
  estado = 'cruce'; const ns = sacos.filter(s => s.st !== 'perdido').length, porSacos = ns * PARTIDA.comidaSaco, total = Math.max(0, ganada + porSacos - perdida); comida += total;
  $('titulo').textContent = `Noche ${nNoche} superada`; $('cuenta').textContent = `Ganas ${total}: humanos ${ganada}, ${ns} sacos ${porSacos}${perdida ? `, corral -${perdida}` : ''}`;
  // el salvaje es de una raza básica de las que menos tengas
  const cuantos = r => corral.filter(z => z.raza === r).length + Math.random() * 1.6, raza = [...BASICOS].sort((a, b) => cuantos(a) - cuantos(b))[0], s = nuevoZombie(raza, 0, 0);
  s.va = false; s.llega = 1; s.st = 'corral'; corral.push(s); rellena(); sitios(); for (const z of dentro()) { z.x = z.cx; z.z = z.cz; }
  ofertas = Object.keys(MEJORAS).filter(k => MEJORAS[k].hay()).map(k => ({ k, orden: (k === 'granero' && granero < 60) ? -1 : Math.random(), hecha: false })).sort((a, b) => a.orden - b.orden).slice(0, 3);
  abreCorral(`Llega un ${s.R.nombre} salvaje`);
}
function abreCorral(pista) {
  P.x = CORRAL.x + 2.4; P.z = CORRAL.z - 6.6; P.ry = -0.4; anima(P.u, 'Idle'); coloca(P); farol.position.set(CORRAL.x, 3, CORRAL.z + 1);
  ponLuz(1); CAM.modo = 'corral'; boton(`Noche ${nNoche + 1}`, siguienteNoche); $('deshacer').hidden = false; etiquetas(); pintaAlba(pista);
}
let graneroAntes = 0;
function siguienteNoche() { graneroAntes = granero; nNoche++; empiezaNoche(); }
// Volver al corral si se empezó la noche sin querer; solo al principio, para no repetir noches que van mal
const puedeVolver = () => nNoche > 1 && tNoche < NOCHE.vuelta;
function vuelveCorral() { nNoche--; granero = graneroAntes; limpiaNoche(); estado = 'cruce'; for (const z of dentro()) { z.x = z.cx; z.z = z.cz; } abreCorral('Has vuelto al corral'); }
function acaba(gana) {   // granero quemado o diez noches superadas
  estado = 'fin'; CAM.modo = 'granero'; ponLuz(gana ? 1 : 0); $('etiquetas').innerHTML = $('mejoras').innerHTML = $('puestos').innerHTML = $('comida').textContent = '';
  for (const z of dentro()) { z.st = 'descansa'; z.x = z.cx; z.z = z.cz; } anima(P.u, 'Idle');
  $('titulo').textContent = gana ? 'La granja aguanta' : 'Han quemado el granero'; $('cuenta').textContent = gana ? `Has superado las ${PARTIDA.noches} noches` : `Has llegado a la noche ${nNoche} de ${PARTIDA.noches}`; $('pista').textContent = '';
  $('deshacer').hidden = true; boton('Otra vez', partidaNueva);
}
function boton(t, f) { $('sigue').textContent = t; $('sigue').onclick = f; $('sigue').disabled = false; }
function pintaAlba(pista) {
  if (pista) $('pista').textContent = pista; $('deshacer').disabled = !historia.length;
  $('comida').textContent = `Comida ${comida}. Manada ${dentro().filter(z => z.va).length} de ${plazas()}`;
  $('mejoras').innerHTML = ofertas.map((o, i) => { const M = MEJORAS[o.k]; return `<button class="mejora tabla" data-i="${i}" ${o.hecha || comida < precio(o.k) ? 'disabled' : ''}>${M.nombre}<small>${o.hecha ? 'Comprado' : M.dice()}</small><em>${o.hecha ? '' : precio(o.k) + ' de comida'}</em></button>`; }).join('');
  $('puestos').innerHTML = ZONAS.map(Z => `<div class="sitio tabla"><b>${Z.nombre}</b>${puestos.filter(p => p.zona === Z.nombre).map(p => { const t = p.tipo === 'cerca' ? 'Cerca' : 'Catapulta'; return `<div class="fila" data-i="${p.i}">${!p.hecha
    ? `<button data-t="pon" ${comida < precioPuesto(p.tipo) ? 'disabled' : ''}>${t} <em>${precioPuesto(p.tipo)}</em></button>`
    : `<div class="hueco${p.en ? '' : ' vacio'}">${p.en ? `<img src="${RETRATO[p.en.raza]}" alt="${p.en.R.nombre}">` : ''}</div><button data-t="${p.en ? 'saca' : 'desmonta'}"><small>${t}</small>${p.en ? 'Sacar' : 'Quitar'}</button>`}</div>`; }).join('')}</div>`).join('');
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
  const n = dentro().filter(o => o.va).length;
  if (z.va && n === 1) return pintaAlba('Tiene que salir al menos uno');
  if (!z.va && n >= plazas()) return pintaAlba('Manada llena. Toca antes a uno para que descanse');
  guarda(); z.va = !z.va; z.casa = !z.va; SND.play('cencerro'); pintaAlba(z.va ? `${z.R.nombre} sale esta noche` : `${z.R.nombre} se queda en casa`);
}
function mueveCruce(dt) {
  if (naciendo > 0) nace(dt); if (nombreT > 0 && (nombreT -= dt) <= 0) muestraNombre(null);
  sobre = null;
  for (const z of dentro()) if (arr && arr.mov && z !== arr && dist(z, arr) < 1.3 && (!sobre || dist(z, arr) < dist(sobre, arr))) sobre = z;
  for (const z of dentro()) {
    let y = 0;
    if (z === arr && arr.mov) { y = 0.9; z.u.root.rotation.z = Math.sin(reloj * 9) * 0.12; }
    else if (!(naciendo > 0 && (padres.includes(z) || z === cria))) {
      z.x += (z.cx - z.x) * Math.min(1, dt * 9); z.z += (z.cz - z.z) * Math.min(1, dt * 9);
      if (z.llega > 0) { z.llega = Math.max(0, z.llega - dt * 0.9); z.x = z.cx + z.llega * 8; y = Math.sin(z.llega * Math.PI) * 2; if (!z.llega) { polvo(z.x, z.z, 10); SND.play('cencerro'); } }   // salta la valla
      if (z.cria > 0) { z.cria -= dt * 1.8; z.u.root.scale.setScalar(Math.max(0.05, 1 + Math.sin((1 - z.cria) * 9) * 0.35 * Math.max(0, z.cria))); }
    }
    const rz = z.u.root.rotation.z; coloca(z, y); z.u.root.rotation.z = y === 0.9 ? rz : 0; sombra(z.x, z.z, 0.6);
    if (!z.aro) z.aro = disco(geoOnda, 0, 0, 0xffc060, 0.8); z.aro.visible = z.va && !(naciendo > 0 && (padres.includes(z) || z === cria)); z.aro.position.set(z.x, 0.07, z.z); z.aro.scale.setScalar(0.85);
    if (z.et) {
      const v = new THREE.Vector3(z.x, y + 2.15, z.z).project(camera), otro = arr && arr.mov && z !== arr, c = otro && cruceDe(arr.raza, z.raza);
      z.et.style.transform = `translate(-50%,-100%) translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight}px)`;
      const t = z === arr && sobre ? '' : c ? (visto(c) ? `<img src="${SILUETA[c]}" alt="${RAZAS[c].nombre}">${z === sobre ? RAZAS[c].nombre : ''}` : '<b>?</b>') : otro && z === sobre ? 'No se cruzan' : z.R.nombre;
      z.et.className = 'et' + (c ? z === sobre ? ' vale cerca' : ' vale' : otro ? ' novale' : z.va ? '' : ' casa'); if (z.etT !== t) z.et.innerHTML = z.etT = t;
    }
  }
}
// Nacimiento: los padres se juntan entre temblores, sale luz, se ve la silueta y aparece la cría con su nombre
const luzNace = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color: 0xffd890, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); luzNace.visible = false; scene.add(luzNace);
const sueloNace = new THREE.Mesh(geoSuelo, new THREE.MeshBasicMaterial({ map: texHalo(), color: 0xffc870, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sueloNace.position.set(CORRAL.x, 0.08, CORRAL.z); sueloNace.visible = false; scene.add(sueloNace);
const apagaNace = () => { luzNace.visible = sueloNace.visible = false; };
let nombreT = 0, cria = null;
function muestraNombre(R) { nombreT = R ? 1.8 : 0; const e = $('nombre'); e.hidden = !R; $('etiquetas').hidden = !!R; if (R) e.textContent = R.nombre; }
function nace(dt) {
  const antes = naciendo; naciendo -= dt;
  if (naciendo > NACE.silueta) {
    const k = (NACE.dura - naciendo) / (NACE.dura - NACE.silueta); for (const z of padres) { z.x += (CORRAL.x - z.x) * dt * 9; z.z += (CORRAL.z - z.z) * dt * 9; z.u.root.scale.setScalar(1 - k * 0.5); }
    polvo(CORRAL.x, CORRAL.z, 1, { vel: 6, sube: 3, s: 0.2 }); temblor = 0.1 + k * 0.12; ponLuzNace(k * 0.5); return;
  }
  if (antes > NACE.silueta) saleCria();
  if (naciendo <= 0) return revela();
  const k = 1 - naciendo / NACE.silueta; temblor = 0.16 * (1 - k); ponLuzNace(0.5 + k * 0.5); cria.u.root.scale.setScalar(0.25 + 0.75 * Math.min(1, k * 1.5)); if (Math.random() < 0.6) polvo(CORRAL.x, CORRAL.z, 1, { color: 0xffd890, vel: 3, sube: 5, s: 0.14, g: 1 });
}
function ponLuzNace(k) { luzNace.visible = sueloNace.visible = true; const d = CAM.giro; luzNace.position.set(CORRAL.x - Math.sin(d) * 1.6, 2.1, CORRAL.z - Math.cos(d) * 1.6); luzNace.scale.setScalar(k * 4.4 + rand(0, 0.3)); luzNace.material.opacity = k * 0.8; sueloNace.scale.setScalar(k * 13 + rand(0, 0.6)); sueloNace.material.opacity = k; }
function saleCria() {
  const c = cria = nuevoZombie(criaRaza, CORRAL.x, CORRAL.z); c.st = 'corral'; c.va = padres.some(z => z.va); c.ry = CAM.giro;
  for (const z of padres) { scene.remove(z.u.root); if (z.aro) z.aro.visible = false; retirados.push(z); } corral = [...corral.filter(z => !padres.includes(z)), c]; rellena(); enNegro(c.u, true);
}
function revela() {
  naciendo = 0; apagaNace(); sitios(); enNegro(cria.u, false); cria.u.root.scale.setScalar(1); cria.cria = 1; aprende(criaRaza);
  onda(CORRAL.x, CORRAL.z, 3.4, 0xffd890); polvo(CORRAL.x, CORRAL.z, 26, { vel: 6, sube: 5, color: 0xd8c8a0 }); destello.intensity = 4; temblor = 0.12; SND.play('cencerro', 1.4); SND.play('saco');
  $('sigue').disabled = false; etiquetas(); pintaAlba(`${cria.R.nombre}: ${cria.R.dice.toLowerCase()}`); muestraNombre(cria.R);
}
// Tocar en cualquier sitio salta la escena
function saltaNacer() { if (!(naciendo > 0) || estado !== 'cruce') return false; if (naciendo > NACE.silueta) saleCria(); revela(); return true; }
addEventListener('pointerdown', e => { if (saltaNacer()) { e.stopPropagation(); e.preventDefault(); } }, true);
// Cruces ya descubiertos: se recuerdan entre partidas
let vistos = []; try { vistos = JSON.parse(localStorage.getItem('pastor.vistos')) || []; } catch (e) { /* sin almacenamiento: solo esta visita */ }
if (!Array.isArray(vistos)) vistos = [];
const visto = r => vistos.includes(r);
function aprende(r) { if (visto(r)) return; vistos.push(r); try { localStorage.setItem('pastor.vistos', JSON.stringify(vistos)); } catch (e) { /* lo mismo */ } }
function etiquetas() { $('etiquetas').innerHTML = ''; $('etiquetas').className = dentro().length > 6 ? 'muchas' : ''; for (const z of dentro()) { z.et = document.createElement('div'); $('etiquetas').append(z.et); } }
function cruza(a, b) { guarda(); criaRaza = cruceDe(a.raza, b.raza); padres = [a, b]; naciendo = NACE.dura; $('sigue').disabled = $('deshacer').disabled = true; $('etiquetas').innerHTML = ''; for (const z of corral) z.et = null; SND.play('cruce'); }
// Arrastrar cruza y tocar elige: el dedo o el ratón se proyecta al suelo del corral
canvas.addEventListener('pointerdown', e => { if (estado !== 'cruce' || naciendo > 0 || arr) return; const p = alSuelo(e, 0.8); let bd = 1.5; for (const z of dentro()) { const d = dist(z, p); if (d < bd && !z.llega) { bd = d; arr = z; } } if (arr) Object.assign(arr, { pid: e.pointerId, px: e.clientX, py: e.clientY, mov: false }); });
addEventListener('pointermove', e => {
  if (!arr || e.pointerId !== arr.pid) return;
  if (!arr.mov) { if (Math.hypot(e.clientX - arr.px, e.clientY - arr.py) < 10) return; arr.mov = true; anima(arr.u, 'Jump_Idle'); SND.play('cencerro'); }
  const p = alSuelo(e, 0.9); arr.x = clamp(p.x, CORRAL.x - 3.4, CORRAL.x + 3.4); arr.z = clamp(p.z, CORRAL.z - 3.4, CORRAL.z + 3.4);
  const s = sitioEn(e); marcaFila(s);
  const lejos = !!s || dist(p, arr) > 0.6; $('mano').hidden = !lejos; if (lejos) { $('mano').src = RETRATO[arr.raza]; $('mano').style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }
});
function sueltaArr(e) {
  if (!arr || e.pointerId !== arr.pid) return; const a = arr, b = sobre; arr = null; $('mano').hidden = true; marcaFila(null); anima(a.u, 'Idle'); if (e.type !== 'pointerup' || estado !== 'cruce') return;
  if (!a.mov) return alterna(a);
  const s = sitioEn(e); if (s) return asigna(s, a);
  if (!b) return;
  if (cruceDe(a.raza, b.raza)) cruza(a, b); else pintaAlba('Las crías no se cruzan');
}
// Menú de pausa. Cada pantalla tiene su botón de volver
function pausa() { if (estado !== 'noche') return; estado = 'pausa'; hideJoy(); $('menu').hidden = false; pintaMenu(); }
function sigue() { if (estado !== 'pausa') return; estado = 'noche'; $('menu').hidden = true; }
function pintaMenu(seguro) {
  $('menuT').textContent = seguro ? '¿Empezar de nuevo?' : 'Pausa'; $('menuP').textContent = seguro ? `Pierdes esta partida, que va por la noche ${nNoche}` : ''; $('menuB').innerHTML = '';
  const b = (t, f) => { const e = document.createElement('button'); e.className = 'tabla'; e.textContent = t; e.onclick = f; $('menuB').append(e); return e; };
  if (seguro) { b('Volver', () => pintaMenu()); b('Sí, empezar de nuevo', () => { sigue(); partidaNueva(); }); return; }
  b('Seguir', sigue); if (puedeVolver()) b('Volver al corral', () => { sigue(); vuelveCorral(); }); b('Empezar de nuevo', () => pintaMenu(true));
}
$('pausa').onclick = pausa;
addEventListener('keydown', e => {
  if (!e.repeat && ['Escape', 'Space', 'Enter'].includes(e.code) && saltaNacer()) return e.preventDefault();
  if (e.code !== 'Escape' || e.repeat) return;
  if (estado === 'noche') pausa(); else if (estado === 'pausa') $('menuB').firstChild.click(); else if (arr) sueltaArr({ type: 'cancela', pointerId: arr.pid }); else deshaz();
});
addEventListener('pointerup', sueltaArr); addEventListener('pointercancel', sueltaArr);
