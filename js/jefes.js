// Jefes: el Capataz (noche 5) y la Coleccionista (noche 10). Son un humano más para todo lo que les pega; aquí va lo que hacen ellos.
let jefe = null, presenta = 0, finJefe = 0, copias = [], chatarra = null;   // presenta: segundos de cartel; finJefe: lo que queda de noche al vencerlo; chatarra: la camioneta abandonada
const jefeDe = n => n % JEFES.cada ? null : n / JEFES.cada % 2 ? 'capataz' : 'coleccionista';
const refuerzo = n => Math.max(0, (n - PARTIDA.noches) / JEFES.cada);   // 0 en la partida normal; en el modo sin fin sube 1 por jefe
const cuerpo = h => h.H && h.H.cuerpo || 0;   // lo que abulta de más
// A quién puede pegar un jefe o una copia fantasma: el pastor y los zombies que lleva
const mios = () => [...(P.caido > 0 || P.inm > 0 ? [] : [P]), ...manada.filter(z => z.st === 'manada')];
const rivales = z => z.mala ? mios() : humanos;
function derriba() { if (inmortal || P.caido > 0 || P.inm > 0) return; P.caido = PASTOR.caido; P.inm = PASTOR.caido + PASTOR.inmune; caidas++; hideJoy(); anima(P.u, 'Death', 1.3, true); temblor = 0.2; polvo(P.x, P.z, 12); SND.play('pierde', 0.5); aviso('Te han derribado. Te levantas enseguida', PASTOR.caido - 0.3); }
function danaMio(o, n) { if (o === P) derriba(); else hiere(o, n); }
const enMios = (x, z, r, n) => { for (const o of mios()) if (Math.hypot(o.x - x, o.z - z) < r + 0.3) danaMio(o, n); };

// Marca en el suelo de dónde va a caer el golpe: se cierra según se acerca el momento
const peligro = new THREE.Group(), pelDisco = disco(geoDisco, 0, 0, 0xff3a20, 0.3), pelAro = disco(geoOnda, 0, 0, 0xff6a40, 0.9); peligro.add(pelDisco, pelAro); peligro.visible = false; scene.add(peligro);
function avisa(x, z, r, k, color = 0xff3a20) { peligro.visible = true; peligro.position.set(x, 0.03, z); pelDisco.scale.setScalar(r * Math.max(0.05, 1 - k)); pelAro.scale.setScalar(r); pelDisco.material.color.setHex(color); pelAro.material.color.setHex(color); pelAro.material.opacity = 0.65 + 0.3 * Math.sin(reloj * 22); }

function creaCamioneta() {
  const g = MODELOS.camioneta.scene.clone(), luces = []; g.scale.setScalar(0.92); let mat;
  g.traverse(o => { if (o.isMesh) { const foco = o.material.name === 'Headlights'; o.material = foco ? new THREE.MeshBasicMaterial({ color: 0xfff0c0 }) : mat = mat || new THREE.MeshLambertMaterial({ map: o.material.map, color: 0x9a8f86 }); } });
  for (const x of [-0.75, 0.75]) { const l = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color: 0xffe2a0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); l.position.set(x, 0.95, 2.75); g.add(l); luces.push(l); }
  const haz = new THREE.Mesh(geoSuelo, new THREE.MeshBasicMaterial({ map: texHalo(), color: 0xffe2a0, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); haz.position.set(0, 0.06, 6); haz.scale.set(7, 1, 11); g.add(haz); luces.push(haz);
  return { g, mat, luces, ruedas: ['BackWheels', 'FrontWheel_R', 'FrontWheel_L'].map(n => g.getObjectByName(n)).filter(Boolean) };
}
function saleJefe(tipo) {
  const lejos = HUECOS.filter(g => dist(g, P) > 14 && dist(g, GRAN) > 11), h = jefe = sale(tipo, lejos[Math.floor(Math.random() * lejos.length)]), k = refuerzo(nNoche), J = h.H;
  h.vida = h.max = J.vida * (1 + J.refuerza * k); h.prisa = 1 + 0.12 * k; h.st = 'entra'; h.t = 0; h.ign = 0; h.fase = 1; h.pri = tipo === 'capataz' && !capatazVisto ? J.primera : { avisa: 1, pausa: 1 }; h.u.cam = h.u.cam || (tipo === 'capataz' ? creaCamioneta() : null);
  h.x = h.g.x + h.g.nx * 3; h.z = h.g.z + h.g.nz * 3; h.ry = Math.atan2(-h.g.nx, -h.g.nz); h.u.m.visible = true; h.llama = J.llama && J.llama.cada * 0.4;
  if (tipo === 'capataz') { h.u.m.visible = false; scene.add(h.u.cam.g); h.u.cam.g.rotation.set(0, 0, 0); } else anima(h.u, 'Walk');
  presenta = JEFES.presenta; $('jefeN').textContent = $('vidaN').textContent = J.nombre; $('jefeD').textContent = J.dice; $('jefe').hidden = false; $('hud').classList.add('conjefe'); aviso(''); SND.play('jefe'); SND.musica(1); CAM.modo = 'jefe';
}
function empieza() { presenta = 0; $('jefe').hidden = true; CAM.modo = 'pastor'; $('vidaJefe').hidden = false; aviso(jefe.H.truco, 4); }
function quitaJefe() {
  for (const z of copias) quita(z); copias = []; if (jefe && jefe.u.cam) scene.remove(jefe.u.cam.g); if (chatarra) OBST.splice(OBST.indexOf(chatarra), 1);
  jefe = chatarra = null; presenta = finJefe = 0; peligro.visible = geoLinea.visible = false; $('jefe').hidden = $('vidaJefe').hidden = true; $('hud').classList.remove('conjefe'); SND.musica(0); if (P) P.lento = 1;
}
// Antes de que le reste vida: qué cambia según quién pega y cómo está
function golpeJefe(h, n, quien) {
  if (quien === 'lanzar' || quien === 'vara') h.ign = 0;   // la manada muerde sola: eso no es hacerle caso
  if (h.aturde > 0 && h.tipo === 'capataz') n *= JEFES.aturdido;
  if (h.copia && quien !== 'manada') pierdeCopia(h);
  return h.tipo === 'capataz' && h.fase === 1 ? Math.min(n, Math.max(0, h.vida - h.max * 0.49)) : n;   // la camioneta aguanta hasta la mitad: la segunda fase siempre se ve
}
function venceJefe(h) {
  jefesV.push(h.tipo);  finJefe = 2.2; h.fin = 2.2; quitaAvisos(h); for (const o of humanos) if (o !== h) o.tumba = 9; for (const z of copias) { polvo(z.x, z.z, 12, { color: 0x9a8aff }); quita(z); } copias = [];
  for (const r of [3, 7, 12]) onda(h.x, h.z, r, 0xffd890); golpeSeco(2); SND.musica(0); SND.play('alba'); $('vidaJefe').hidden = true; aviso(`${h.H.nombre} ha caído`, 2.2);
}
const quitaAvisos = h => { peligro.visible = geoLinea.visible = false; h.copia = null; };
const ignorado = h => h.ign > JEFES.ignora;   // si no le pegas, va a por la granja

function mueveJefe(h, dt) {
  h.t += dt; h.aturde = (h.aturde || 0) - dt; if (!(h.aturde > 0)) h.ign += dt; (h.tipo === 'capataz' ? h.fase === 1 ? conduce : aPie : colecciona)(h, dt);
  if (ignorado(h) && !h.dicho) { h.dicho = 1; aviso(`${h.H.nombre} va a por el granero. Golpéalo para que te siga`, 3); } if (!ignorado(h)) h.dicho = 0;
  if (jefe !== h) return; coloca(h, h.alto || 0); sombra(h.x, h.z, h.fase === 1 && h.tipo === 'capataz' ? 1.7 : 0.6);
}
const estadoJefe = (h, st) => { h.st = st; h.t = 0; };

// ---------- El Capataz: embiste con la camioneta y, a media vida, pelea a pie ----------
const geoLinea = new THREE.Mesh(geoLaser, new THREE.MeshBasicMaterial({ color: 0xff3a20, transparent: true, opacity: 0.4, depthWrite: false, fog: false })); geoLinea.position.y = 0.04; geoLinea.visible = false; scene.add(geoLinea);
// Con qué choca la camioneta en un punto si va en esa dirección. q: granero (le hace daño), aturde o frena
function tope(x, z, dx, dz) {
  for (const b of OBST) { const ex = x - b.x, ez = z - b.z; if (Math.hypot(ex, ez) < b.r + 1.3 && ex * dx + ez * dz < 0) return { q: b.q || 'aturde', b }; }
  for (const p of puestos) if (p.tipo === 'cerca' && enPie(p)) {
    const ex = x - p.x, ez = z - p.z, d = Math.hypot(ex, ez), v = (ex * dx + ez * dz) / d, k = Math.floor((Math.atan2(ex, ez) + 6.2832) % 6.2832 / 6.2832 * p.tr.length) % p.tr.length;
    if (p.tr[k].v > 0 && (v < 0 ? d >= p.r && d < p.r + 1.6 : d < p.r && d > p.r - 1.6)) return { q: 'aturde', p, k };
  }
  const bx = Math.abs(x) > LIM - 1 && x * dx > 0, bz = Math.abs(z) > LIM - 1 && z * dz > 0; if (bx || bz) return { q: Math.abs(Math.abs(bx ? z : x) - 9) < 1.7 ? 'frena' : 'aturde' };   // por los huecos no hay cerca
  return null;
}
function trayecto(h) { const dx = Math.sin(h.ry), dz = Math.cos(h.ry); h.tope = null; for (h.largo = 0; h.largo < h.H.largo; h.largo += 0.3) if (h.tope = tope(h.x + dx * h.largo, h.z + dz * h.largo, dx, dz)) break; }
// Si algo le tapa el paso, da un rodeo hasta un claro desde el que se vea a quién va
const CLAROS = [[1, 3], [-4, -1], [6, 1], [13, 3], [12, -3], [-14, -3], [-2, 12], [5, 12], [-15, 11]];
function tapado(x, z, ob) { const l = dist(ob, { x, z }), dx = (ob.x - x) / l, dz = (ob.z - z) / l; for (let s = 0; s < l - 2.5; s += 0.5) { const t = tope(x + dx * s, z + dz * s, dx, dz); if (t) return t.b && t.b === ob || t.q === 'granero' && ob === GRAN || t.p ? false : s < 5; } return false; }
function busca(h, ob) { let b = null, bd = 99; for (const [x, z] of CLAROS) { const d = dist(h, { x, z }); if (d > 2 && d < bd && dist(ob, { x, z }) < h.H.largo + 4 && !tapado(x, z, ob)) { bd = d; b = { x, z }; } } return b; }
function conduce(h, dt) {
  const J = h.H, pausa = J.descansa * h.pri.pausa / h.prisa, c = h.u.cam, avisando = h.st === 'apunta', ob = ignorado(h) ? GRAN : P; let gas = 0;
  if (h.vida <= h.max * 0.5) return saltaDeLaCamioneta(h);
  if (h.st === 'entra') { gas = 7; h.x -= h.g.nx * gas * dt; h.z -= h.g.nz * gas * dt; if (Math.max(Math.abs(h.x), Math.abs(h.z)) < LIM - 3) { h.dentro = true; estadoJefe(h, 'frena'); } }
  else if (avisando) {   // los faros parpadean y una línea enseña por dónde va a pasar; al final ya no gira
    const dura = J.avisa * h.pri.avisa / h.prisa, fija = dura - h.t < J.fija; if (!fija) gira(h, ob.x - h.x, ob.z - h.z, dt, 5); trayecto(h);
    Object.assign(geoLinea, { visible: true }); geoLinea.position.set(h.x, 0.05, h.z); geoLinea.rotation.y = h.ry; geoLinea.scale.set(2.5, 1, h.largo + 2); geoLinea.material.color.setHex(h.tope && h.tope.q === 'aturde' ? 0xffc040 : 0xff3a20); geoLinea.material.opacity = fija ? 0.65 : 0.3 + 0.12 * Math.sin(reloj * 20);
    h.x -= Math.sin(h.ry) * 0.5 * dt; h.z -= Math.cos(h.ry) * 0.5 * dt; if (Math.random() < 0.4) polvo(h.x - Math.sin(h.ry) * 2.4, h.z - Math.cos(h.ry) * 2.4, 2, { vel: 2.5, s: 0.3 });
    if (h.t >= dura) { estadoJefe(h, 'embiste'); h.hecho = 0; h.dados = new Set(); geoLinea.visible = false; SND.play('motor', 1.2); }
  } else if (h.st === 'embiste') {
    const m = Math.min(J.vel * h.prisa * dt, h.largo - h.hecho), dx = Math.sin(h.ry), dz = Math.cos(h.ry); h.hecho += m; h.x += dx * m; h.z += dz * m; gas = J.vel; polvo(h.x - dx * 2.4, h.z - dz * 2.4, 2, { vel: 2, s: 0.4 });
    for (const o of mios()) { const ex = o.x - h.x, ez = o.z - h.z; if (!h.dados.has(o) && Math.abs(ex * dz - ez * dx) < 1.5 && Math.abs(ex * dx + ez * dz) < 2.6) { h.dados.add(o); danaMio(o, J.golpe); golpeSeco(0.6); } }
    if (h.hecho >= h.largo - 0.01) choque(h, dx, dz);
  } else if (h.st === 'aturdida') { if (Math.random() < 0.5) polvo(h.x + Math.sin(h.ry) * 2, h.z + Math.cos(h.ry) * 2, 1, { color: 0x9a9a9a, vel: 0.6, sube: 4, s: 0.4, y: 1.2, g: -1 }); if (h.aturde <= 0) { h.x -= Math.sin(h.ry) * 1.2; h.z -= Math.cos(h.ry) * 1.2; estadoJefe(h, 'frena'); } }
  else if (h.st === 'maniobra') { gas = 8; const c = h.claro, d = dist(h, c); gira(h, c.x - h.x, c.z - h.z, dt, 6); h.x += Math.sin(h.ry) * gas * dt; h.z += Math.cos(h.ry) * gas * dt; choca(h, 1.5); if (d < 1.2 || h.t > 3) estadoJefe(h, 'frena'); }
  else { gira(h, ob.x - h.x, ob.z - h.z, dt, 2.2); if (h.t > pausa * 0.5 && !h.rodeo && tapado(h.x, h.z, ob) && (h.claro = busca(h, ob))) { h.rodeo = 1; estadoJefe(h, 'maniobra'); } else if (h.t > pausa) { h.rodeo = 0; estadoJefe(h, 'apunta'); SND.play('motor'); SND.play('claxon'); } }   // entre una embestida y otra
  c.g.position.set(h.x, 0, h.z); c.g.rotation.set(0, h.ry, h.st === 'aturdida' ? Math.sin(reloj * 30) * 0.02 : 0); for (const r of c.ruedas) r.rotation.x += gas * dt * 2;
  const br = avisando ? 1 + 0.7 * Math.sign(Math.sin(reloj * 26)) : h.st === 'aturdida' ? 0.15 : 1; c.luces.forEach((l, i) => { if (i < 2) l.scale.setScalar(2.4 * br); else l.material.opacity = 0.4 * br; }); c.mat.emissive.setHex(h.flash > 0 ? 0x3a3a3a : h.aturde > 0 ? 0x1c1200 : 0);
}
function choque(h, dx, dz) {
  const t = h.tope; estadoJefe(h, 'frena'); if (!t || t.q === 'frena') return; golpeSeco(1.6); SND.play('explota', 0.7); polvo(h.x + dx * 2, h.z + dz * 2, 26, { vel: 8, sube: 5 }); onda(h.x + dx * 2, h.z + dz * 2, 3);
  if (t.q === 'granero') { danaGranero(h.H.granero); h.x -= dx * 1.5; h.z -= dz * 1.5; h.ign = Math.min(h.ign, JEFES.ignora + 0.1); aviso('La camioneta ha embestido el granero', 2); return; }
  if (t.p) golpeaCerca(t.p, t.k, h.H.rompe); estadoJefe(h, 'aturdida'); h.aturde = h.H.aturde; aviso('Aturdido. Ahora recibe el doble', 2); SND.play('escudo');
}
function saltaDeLaCamioneta(h) {   // la camioneta se queda echando humo y estorba
  h.fase = 2; h.aturde = 0; h.alto = 0; quitaAvisos(h); chatarra = { x: h.x, z: h.z, r: 1.5 }; OBST.push(chatarra); h.u.cam.luces.forEach(l => { if (l.isSprite) l.scale.setScalar(0.01); else l.material.opacity = 0; }); h.u.cam.mat.emissive.setHex(0);
  explota(h.x, h.z, 3, 0, 0, 'puesto'); h.x += Math.cos(h.ry) * 2.6; h.z -= Math.sin(h.ry) * 2.6; h.x = clamp(h.x, -LIM, LIM); h.z = clamp(h.z, -LIM, LIM); h.u.m.visible = true; anima(h.u, 'Run'); estadoJefe(h, 'anda'); SND.musica(2); aviso('El Capataz baja a pelear', 2.5);
}
function aPie(h, dt) {
  const J = h.H, A = J.pie, ig = ignorado(h), ob = ig ? GRAN : P, d = dist(h, ob) - (ig ? GRAN.r : 0); if (chatarra && Math.random() < 0.3) polvo(chatarra.x, chatarra.z, 1, { color: 0x55504a, vel: 0.6, sube: 5, s: 0.5, dur: 1.3, y: 1, g: -1 });
  h.llama -= dt;
  if (h.st === 'llama') { if (h.t > 0.9) estadoJefe(h, 'anda'); return; }
  if (h.st === 'pega') {   // levanta el brazo: el círculo del suelo avisa
    const q = h.t / A.avisa; avisa(h.px, h.pz, A.radio, q); if (q < 1) return; peligro.visible = false; enMios(h.px, h.pz, A.radio, A.golpe); onda(h.px, h.pz, A.radio, 0xff8a50); polvo(h.px, h.pz, 16, { vel: 6 }); SND.play('cae', 0.9); golpeSeco(0.6); if (ig) danaGranero(A.granero); estadoJefe(h, 'recupera'); return;
  }
  if (h.st === 'recupera') { if (h.t > A.descansa / h.prisa) estadoJefe(h, 'anda'); else if (h.t > 0.4) anima(h.u, 'Idle'); return; }
  if (h.llama <= 0) { h.llama = J.llama.cada / h.prisa; estadoJefe(h, 'llama'); anima(h.u, 'Slash', 0.8, true); SND.play('silbato'); aviso('El Capataz llama a sus ladrones', 2); for (let i = 0; i < J.llama.n && humanos.filter(o => o.tipo === 'ladron').length < J.llama.max; i++) sale('ladron'); return; }
  gira(h, ob.x - h.x, ob.z - h.z, dt, 8);
  if (d < 2.2 && !(P.caido > 0 && !ig)) { estadoJefe(h, 'pega'); h.veces = 0; const r = ig ? 1.4 : Math.min(1.6, d); h.px = h.x + Math.sin(h.ry) * r; h.pz = h.z + Math.cos(h.ry) * r; anima(h.u, 'Slash', 0.9, true); return; }
  if (d > 1.6) { const l = dist(h, ob) || 1, v = A.vel * h.prisa; x0 = h.x, z0 = h.z, a = Math.atan2(ob.x - h.x, ob.z - h.z) + ((h.desvio = (h.desvio || 0) - dt) > 0 ? 1.5 * h.lado : 0);
    h.x += Math.sin(a) * v * dt; h.z += Math.cos(a) * v * dt; if (!(h.veces > 3)) choca(h, 0.5);   // encajado del todo: atraviesa la esquina
    h.x = clamp(h.x, -LIM, LIM); h.z = clamp(h.z, -LIM, LIM);
    if (Math.hypot(h.x - x0, h.z - z0) < v * dt * 0.3) { h.veces = (h.veces || 0) + 1; h.desvio = Math.min(4, h.veces * 0.9); h.lado = h.lado > 0 ? -1 : 1; }   // atascado contra algo: lo rodea, cada vez por un lado y más rato
    anima(h.u, 'Run', 1.1); } else anima(h.u, 'Idle');
}

// ---------- La Coleccionista: copias fantasma de tu manada ----------
const matFantasma = new THREE.MeshLambertMaterial({ color: 0x8a90ff, emissive: 0x3a2a9a, transparent: true, opacity: 0.55, depthWrite: false });
function creaCopia(z, x, k) {
  const c = nuevoZombie(z.raza, x, k, z.nivel, z.rara); c.mala = true; c.st = 'flota'; c.R = { ...c.R, estela: 0x9a8aff };
  c.u.root.traverse(o => { if (o.isSprite || o.userData.luz) return; if (o.isSkinnedMesh) Object.assign(o.material, { transparent: true, opacity: 0.55 }).color.setHex(0x8a90ff), o.material.emissive.setHex(0x3a2a9a); else if (o.isMesh) o.material = matFantasma; });
  copias.push(c); return c;
}
function pierdeCopia(h) {
  const c = h.copia; quitaAvisos(h); copias.splice(copias.indexOf(c), 1); polvo(c.x, c.z, 24, { color: 0x9a8aff, vel: 5, sube: 5, y: 2 }); quita(c);
  estadoJefe(h, 'rota'); h.aturde = h.H.aturde; anima(h.u, 'HitReact', 1, true); SND.play('rompe'); golpeSeco(0.7); aviso(`Pierde su copia: ${c.R.nombre}`, 1.6);
}
// Se esfuma y aparece a la distancia que le conviene, sin meterse en un obstáculo
function aparece(h, ob) {
  polvo(h.x, h.z, 18, { color: 0x6a4aa0, vel: 3, sube: 4 }); let b = null, bd = -1;
  for (let i = 0; i < 10; i++) { const a = rand(0, 6.283), r = rand(6, 9) + (ob === GRAN ? 3 : 0), o = { x: clamp(ob.x + Math.sin(a) * r, -LIM + 1, LIM - 1), z: clamp(ob.z + Math.cos(a) * r, -LIM + 1, LIM - 1) }; choca(o, 0.6); const v = new THREE.Vector3(o.x, 1.5, o.z).project(camera), d = Math.min(8, dist(o, P)) + (Math.abs(v.x) < 0.8 && v.y < 0.55 && v.y > -0.8 ? 5 : 0); if (d > bd) { bd = d; b = o; } }
  h.x = b.x; h.z = b.z; polvo(h.x, h.z, 18, { color: 0x6a4aa0, vel: 3, sube: 4 }); SND.play('esfuma');
}
function colecciona(h, dt) {
  const J = h.H, ig = ignorado(h), ob = ig ? GRAN : P, furia = h.vida < h.max * 0.5; h.alto = 0.25 + Math.sin(reloj * 2.4) * 0.12;
  if (furia && h.fase === 1) { h.fase = 2; SND.musica(2); aviso('La Coleccionista se enfurece', 2); }
  if (h.st === 'entra') { h.x -= h.g.nx * 4 * dt; h.z -= h.g.nz * 4 * dt; if (Math.max(Math.abs(h.x), Math.abs(h.z)) < LIM - 2) { h.dentro = true; estadoJefe(h, 'espera'); } return; }
  if (h.st === 'rota') { if (h.aturde <= 0) { aparece(h, ob); estadoJefe(h, 'espera'); } return; }
  gira(h, ob.x - h.x, ob.z - h.z, dt, 8);
  if (h.st === 'espera') {
    if (h.anim <= 0) anima(h.u, 'Idle'); if (h.t < (furia ? J.cadaFuria : J.cada) / h.prisa) return;
    const d = dist(h, ob); if (d < 5 || d > (ig ? 13 : 10.5)) aparece(h, ob);
    const zs = manada.filter(z => z.st !== 'perdido'), z = zs[Math.floor(Math.random() * zs.length)], c = h.copia = creaCopia(z, h.x, h.z); h.alGranero = ig; estadoJefe(h, 'saca'); anima(h.u, 'Slash', 0.5, true); SND.play('fantasma'); aviso(ig ? `Lanza un ${c.R.nombre} contra el granero` : `Copia a tu ${c.R.nombre}. Golpéala antes de que lo lance`, 1.8); return;
  }
  // con la copia fuera: el círculo sigue al pastor y al final se queda quieto
  const c = h.copia, dura = J.avisa / h.prisa, q = h.t / dura; if (!c) return estadoJefe(h, 'espera');
  if (dura - h.t > J.fija || h.px === undefined) { h.px = ig ? GRAN.x + (h.x - GRAN.x) / dist(h, GRAN) * GRAN.r : P.x; h.pz = ig ? GRAN.z + (h.z - GRAN.z) / dist(h, GRAN) * GRAN.r : P.z; }
  avisa(h.px, h.pz, Math.max(1.8, c.R.radio), q, 0xa04aff); c.x = h.x + Math.cos(h.ry) * 1.3; c.z = h.z - Math.sin(h.ry) * 1.3; c.ry = h.ry; coloca(c, 1.2 + Math.sin(reloj * 5) * 0.15); c.u.root.scale.setScalar(Math.min(1, h.t * 3)); if (Math.random() < 0.3) polvo(c.x, c.z, 1, { color: 0x9a8aff, vel: 0.5, sube: 2, s: 0.14, y: 1.5, g: 0 });
  if (q < 1) return;
  const dx = h.px - h.x, dz = h.pz - h.z, d = Math.hypot(dx, dz) || 1; Object.assign(c, { st: 'vuelo', t: 0, dur: LANZAR.tBase + d * LANZAR.tDist, x0: h.x, z0: h.z, xi: c.x, zi: c.z, x1: h.px, z1: h.pz, d, dx: dx / d, dz: dz / d, ry: Math.atan2(dx, dz), granja: h.alGranero }); c.u.root.scale.setScalar(1);
  h.copia = null; h.px = undefined; peligro.visible = false; anima(c.u, 'Jump_Idle', 1.5); anima(h.u, 'Slash', 1.6, true); h.anim = 0.4; SND.play('lanza'); estadoJefe(h, 'espera'); h.ign = Math.min(h.ign, JEFES.ignora + 1);
}
// Las copias ya lanzadas vuelan y hacen su efecto con el mismo código que tus zombies; al acabar se deshacen
function mueveCopias(dt) {
  for (const z of [...copias]) {
    if (z.st === 'flota') continue; const volaba = z.st === 'vuelo'; if (z.st === 'vuelo' || z.st === 'efecto') mueveZombie(z, 0, dt);
    if (volaba && z.st !== 'vuelo' && z.granja) { if (jefe) danaGranero(jefe.H.granero); z.st = 'fuera'; aviso('Ha golpeado el granero', 1.6); }
    if (z.st !== 'vuelo' && z.st !== 'efecto') { polvo(z.x, z.z, 14, { color: 0x9a8aff, vel: 3, sube: 4 }); quita(z); copias.splice(copias.indexOf(z), 1); }
  }
  // sus charcos frenan al pastor y gastan a la manada
  P.lento = 1; for (const c of discos) if (c.tipo === 'charco' && c.quien === 'fantasma') { if (Math.hypot(P.x - c.x, P.z - c.z) < c.r) P.lento = Math.min(P.lento, Math.max(0.5, c.R.frena)); for (const z of manada) if (z.st === 'manada' && Math.hypot(z.x - c.x, z.z - c.z) < c.r) { const q = c.R.dps * JEFES.copia * dt; if (z.vida <= q) hiere(z, 99); else z.vida -= q; } }
}
// Un toque salta la presentación
addEventListener('pointerdown', e => { if (estado === 'noche' && presenta > 0 && presenta < JEFES.presenta - 0.3) { presenta = 0.001; e.stopPropagation(); e.preventDefault(); } }, true);
