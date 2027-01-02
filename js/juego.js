// Reglas de la noche: pastor, manada, lanzamientos y humanos.
let estado = 'carga', reloj = 0, tNoche = 0, nNoche = 1, granero = GRANERO.vida, tSale = 0, manada = [], humanos = [], elegida = 0, lanzados = 0, vencidos = 0, caidas = 0;
let corral = [], comida = 0, ganada = 0, perdida = 0;           // corral: todos tus zombies; manada: los que salen esta noche
const mej = {}; const plazas = () => Math.min(PARTIDA.plazasMax, PARTIDA.plazas + mej.plaza + nv('zombie'));
let inmortal = false;   // solo lo enciende el panel de pruebas
function danaGranero(n) { if (!inmortal) granero -= n / (1 + nv('granero')); }
const repartido = { lanzar: 0, manada: 0, vara: 0, puesto: 0 };   // daño hecho por cada parte, para el equilibrio
let tema = TEMAS[0], avisado = {}, robos = 0, tSecu = Infinity;
let P = null;                                  // pastor
const mira = { x: 0, z: -5 };                  // punto del suelo al que apunta el ratón
const apunta = { x: 0, z: 0, hay: false };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const gira = (o, dx, dz, dt, v = 12) => { let d = Math.atan2(dx, dz) - o.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); o.ry += d * Math.min(1, v * dt); };
const coloca = (o, y = 0) => { o.u.root.position.set(o.x, y, o.z); o.u.root.rotation.set(0, o.ry, 0); };
const vivo = h => h.vida > 0;

// ---------- Manada ----------
function nuevoZombie(raza, x, z, nivel = 1, rara = false) {
  const u = creaZombie(raza, false, nivel, rara), o = { raza, nivel, rara, R: datosDe(raza, nivel, rara), u, x, z, y: 0, ry: 0, st: 'manada', cd: 0, cdMax: 1, mord: 0, t: 0, va: true, vida: 1 };
  scene.add(u.root); return o;
}
function quita(z) { scene.remove(z.u.root); for (const e of z.u.ex || []) e.mat.dispose(); z.u.mat.dispose(); z.u.m.traverse(o => o.skeleton && o.skeleton.dispose()); if (z.aro) { scene.remove(z.aro); z.aro.material.dispose(); } }
function ponManada(razas) { vaciaPuestos(); corral.forEach(quita); corral = razas.map(r => { const [raza, nivel, rara] = [].concat(r); return nuevoZombie(raza, 0, 0, nivel, rara); }); sitios(); }
const vidaMax = z => z.R.vida * dureza(), dureza = () => (1 + MEJORAS.vida.valor * (mej.vida || 0)) * (1 + nv('vida'));
const fuerza = () => (1 + MEJORAS.golpe.valor * mej.golpe) * (1 + nv('golpe'));
function hiere(z, n) {   // sin vida no se pierde: descansa en el corral hasta el alba
  if (inmortal && !z.mala) return; z.vida -= n; polvo(z.x, z.z, 2, { s: 0.14, vel: 2, y: 1 }); SND.play('golpe', 0.4); if (z.vida > 0) return;
  z.vida = 0; polvo(z.x, z.z, 10); z.st = 'descansa'; z.x = z.cx; z.z = z.cz; anima(z.u, 'Idle', 0.5); aviso(`${z.R.nombre} descansa hasta el alba`, 1.8); sigueLista(); pintaBotones();
}
const lista = z => z && z.st === 'manada' && z.cd <= 0;
function sigueLista() { for (let i = 0; i < manada.length; i++) { const j = (elegida + i) % manada.length; if (lista(manada[j])) { elegida = j; return; } } }

// Punto de lanzamiento: el ratón, o el humano más cercano adelantándose a su carrera
function calculaMira() {
  let tx, tz; apunta.hay = true;
  if (tactil) {
    let best = null, bd = LANZAR.max + 1; for (const h of humanos) if (vivo(h)) { const d = dist(h, P); if (d < bd) { bd = d; best = h; } }
    if (best) { const t = LANZAR.tBase + bd * LANZAR.tDist; tx = best.x + best.vx * t; tz = best.z + best.vz * t; }
    else { apunta.hay = false; tx = P.x + Math.sin(P.ry) * 7; tz = P.z + Math.cos(P.ry) * 7; }
  } else { tx = mira.x; tz = mira.z; }
  let dx = tx - P.x, dz = tz - P.z; const d = Math.hypot(dx, dz) || 1, k = clamp(d, LANZAR.min, LANZAR.max) / d;
  apunta.x = clamp(P.x + dx * k, -LIM - 2, LIM + 2); apunta.z = clamp(P.z + dz * k, -LIM - 2, LIM + 2);
}
function lanza(solo) {   // solo: lo hace el pastor para enseñarlo
  if (estado !== 'noche' || P.caido > 0 || presenta > 0) return;
  if (!lista(manada[elegida])) sigueLista();
  const z = manada[elegida]; if (!lista(z)) return;
  calculaMira();
  const dx = apunta.x - P.x, dz = apunta.z - P.z, d = Math.hypot(dx, dz) || 1;
  Object.assign(z, { st: 'vuelo', t: 0, dur: LANZAR.tBase + d * LANZAR.tDist, x0: P.x, z0: P.z, xi: z.x, zi: z.z, x1: apunta.x, z1: apunta.z, d, dx: dx / d, dz: dz / d, ry: Math.atan2(dx, dz) });
  P.ry = z.ry; P.vara = 0.3; anima(P.u, 'Slash', 1.8, true); P.anim = 0.35; anima(z.u, 'Jump_Idle', 1.5);
  SND.play('lanza'); polvo(P.x, P.z, 5, { vel: 2.5, s: 0.18 }); if (!lanzados++ || guiada() && guia.suyos + guia.solos < 2) aviso(''); contado.lanzados++; if (guiada() && solo !== true) guia.suyos++;
  sigueLista(); pintaBotones();
}
// quien: de dónde sale el daño; area: pasa por encima del escudo del bruto
function dana(h, n, dx, dz, emp, quien = 'lanzar', area = false) {
  if (quien === 'fantasma') return danaMio(h, n * JEFES.copia);
  if (!vivo(h)) return; const l = Math.hypot(dx, dz) || 1; if (quien === 'manada') n *= deFila(3, 1);
  if (h.H.jefe) { n = golpeJefe(h, n, quien); emp *= 0.12; }
  if (h.tipo === 'bruto') { if (!area && h.tumba <= 0 && (dx * Math.sin(h.ry) + dz * Math.cos(h.ry)) / l < -0.2) { n *= h.H.para; emp *= 0.1; SND.play('escudo'); polvo(h.x + Math.sin(h.ry), h.z + Math.cos(h.ry), 2, { color: 0xffd890, vel: 3, s: 0.12, y: 1.1 }); if (!avisado.escudo) { avisado.escudo = 1; aviso('El escudo lo para. Dale por detrás o con un golpe en área', 3); } } else emp *= 0.6; }
  repartido[quien] += Math.min(n, h.vida); h.vida -= n; h.flash = 0.1;
  h.kx += dx / l * emp; h.kz += dz / l * emp; if (emp > 6) h.tumba = Math.max(h.tumba, h.tipo === 'bruto' ? 1.6 : 0.55); if (emp > 2) apagaMira(h);
  if (h.vida <= 0) { vencidos++; contado.vencidos++; ganada += h.H.comida; suelta(h); sueltaMonedas(h); anima(h.u, 'Death', 1.2, true); h.fin = 1.3; h.kx *= 1.3; h.kz *= 1.3; polvo(h.x, h.z, 6, { s: 0.2 }); if (h.H.jefe) venceJefe(h); }
  else if (emp > 2) { anima(h.u, 'HitReact', 1.4, true); h.anim = 0.35; }
}
// dir: por dónde llega el golpe si es pequeño; los grandes no los para el escudo
function enArea(x, z, r, n, emp, quien = 'lanzar', dir, tumba = 0) { if (quien === 'fantasma') return enMios(x, z, r, n * JEFES.copia); if (quien === 'lanzar') n *= fuerza(); let c = 0; for (const h of humanos) if (vivo(h)) { const d = Math.hypot(h.x - x, h.z - z); if (d < r + 0.4 + cuerpo(h)) { const a = r >= 2.5, v = dir && !a; dana(h, n * (1 - 0.35 * d / r), v ? dir.x : h.x - x, v ? dir.z : h.z - z, emp, quien, a); if (tumba) h.tumba = Math.max(h.tumba, tumba); c++; } } return c; }
// De quién es el golpe y cuánto pega: del pastor o de una catapulta
const dueno = z => z.p ? 'puesto' : z.mala ? 'fantasma' : 'lanzar', pega = z => z.p ? fz(z) : z.mala ? 1 : fuerza(), fz = z => z.p ? PUESTOS.catapulta.fuerza[z.raza] : 1;
function explota(x, z, r, n, emp, quien = 'lanzar') { enArea(x, z, r, n, emp, quien); onda(x, z, r, 0xffa050); polvo(x, z, 34, { color: 0xff8a3a, vel: 10, sube: 6, s: 0.36, dur: 0.8 }); polvo(x, z, 14, { color: 0x55504a, vel: 5, sube: 5, s: 0.5, dur: 1.1, g: 2 }); destello.position.set(x, 1.6, z); destello.intensity = 5; if (quien === 'lanzar') golpeSeco(1.5); SND.play('explota', quien === 'lanzar' ? 1 : 0.45); }

const libre = z => z.p ? 'vuelve' : z.mala ? 'fuera' : 'manada';   // qué hace al terminar su efecto
function cae(z) {
  const R = z.R; z.x = z.x1; z.z = z.z1; z.y = 0; z.st = 'efecto'; z.t = 0; z.dados = new Set(); z.cd = z.cdMax = R.cd * MEJORAS.recarga.valor ** mej.recarga * deFila(0, 1); SND.play('cencerro', 0.8);
  preparaCria(z);
  if (R.efecto === 'explota') { if (!z.p && !z.mala && guiada() && guia.n === PRIMERA.llegan.length && !guia.bum) explosionGrande(z); explota(z.x, z.z, R.radio, R.golpe * fz(z), R.empuje, dueno(z)); z.st = 'recompone'; z.u.root.visible = false; return; }
  if (R.efecto === 'traca') { explota(z.x, z.z, R.radio, R.golpe * fz(z), R.empuje, dueno(z)); return; }
  polvo(z.x, z.z, R.efecto === 'aplasta' ? 26 : 12, { vel: R.efecto === 'aplasta' ? 8 : 5 }); onda(z.x, z.z, R.radio);
  const n = enArea(z.x, z.z, R.radio, R.golpe * fz(z), R.empuje, dueno(z), { x: z.dx, z: z.dz }, R.tumba); SND.play(R.efecto === 'charco' ? 'charco' : 'cae', R.efecto === 'aplasta' ? 1.2 : 0.8); if (n) SND.play('golpe');
  if (!z.p) golpeSeco(R.efecto === 'aplasta' ? 1.2 : n ? 0.7 : 0.35);
  if (R.efecto === 'charco') charco(z.x, z.z, z.p ? { ...R, dps: R.dps * fz(z) } : R, dueno(z));
  if (R.corre || z.trio) { anima(z.u, 'Run', R.ritmo > 1 ? 2.6 : 1.9); z.reb = R.rebotes || 0; }
}
// Lo que hace cada raza después de caer: seguir corriendo, rodar o embestir
function efecto(z, dt) {
  const R = z.R; z.t += dt; if (efectoCria(z, dt)) return;
  if (!R.corre) { if (z.t > 0.45) z.st = libre(z); return; }
  z.x += z.dx * R.velCorre * dt; z.z += z.dz * R.velCorre * dt; z.ry = Math.atan2(z.dx, z.dz);
  if (Math.random() < 0.5) polvo(z.x, z.z, 1, { vel: 1.5, s: 0.22, color: R.efecto === 'rueda' ? 0xc07040 : R.estela || 0x8d8272 });
  let borde = false;
  if (Math.abs(z.x) > LIM) { z.x = Math.sign(z.x) * LIM; z.dx *= -1; borde = true; } if (Math.abs(z.z) > LIM) { z.z = Math.sign(z.z) * LIM; z.dz *= -1; borde = true; }
  const ox = z.x, oz = z.z; choca(z, 0.6); if (z.x !== ox || z.z !== oz) { borde = true; const nx = z.x - ox, nz = z.z - oz, l = Math.hypot(nx, nz), p = (z.dx * nx + z.dz * nz) / l; if (p < 0) { z.dx -= 2 * p * nx / l; z.dz -= 2 * p * nz / l; } }
  for (const h of rivales(z)) if (vivo(h) && dist(h, z) < R.radio + cuerpo(h)) {
    if (R.efecto === 'embiste' && !(h.H && h.H.jefe)) { h.x = z.x + z.dx * 1.1 + (h.x - z.x) * 0.3; h.z = z.z + z.dz * 1.1 + (h.z - z.z) * 0.3; h.tumba = 0.4; }   // el Toro los lleva por delante
    if (z.dados.has(h)) continue; z.dados.add(h);
    dana(h, R.golpe * pega(z), z.dx + (h.x - z.x) * 0.6, z.dz + (h.z - z.z) * 0.6, R.empuje, dueno(z)); SND.play('golpe'); if (!z.p) golpeSeco(0.6); if (R.efecto === 'mecha' && h === z.fijo) z.t = 99;
    if (R.efecto === 'rueda' && --z.reb >= 0) {   // la Bola rebota hacia el siguiente
      let b = null, bd = 9; for (const o of rivales(z)) if (vivo(o) && !z.dados.has(o) && dist(o, z) < bd) { bd = dist(o, z); b = o; }
      const a = b ? Math.atan2(b.x - z.x, b.z - z.z) : Math.atan2(z.dx, z.dz) + rand(-1.2, 1.2); z.dx = Math.sin(a); z.dz = Math.cos(a); break;
    }
  }
  if (z.t < R.corre && !(borde && R.efecto !== 'rueda' && R.efecto !== 'mecha') && !(R.efecto === 'rueda' && z.reb < 0)) return;
  if (R.efecto === 'rueda' || R.efecto === 'mecha') { explota(z.x, z.z, R.radioFin, R.golpeFin * fz(z), 15, dueno(z)); z.st = 'recompone'; z.t = 0; z.u.root.visible = false; }
  else { if (R.efecto === 'embiste') { enArea(z.x, z.z, R.radioFin, R.golpeFin * fz(z), 14, dueno(z)); onda(z.x, z.z, R.radioFin); polvo(z.x, z.z, 22, { vel: 8 }); SND.play('cae', 1.2); if (!z.p) golpeSeco(1.2); } z.st = libre(z); }
}
function mueveZombie(z, i, dt) {
  const R = z.R, u = z.u; let y = 0; u.m.rotation.x = 0; u.m.position.y = 0; let esc = 1;
  if (z.cd > 0 && z.st !== 'vuelo' && z.st !== 'efecto') { z.cd -= dt; if (z.cd <= 0) { z.cd = 0; if (!lista(manada[elegida])) sigueLista(); } }
  if (z.st === 'vuelo') {
    z.t += dt; const k = Math.min(1, z.t / z.dur), s = Math.max(0, 1 - z.t / 0.13);   // en el primer instante salta de su sitio a las manos del pastor
    z.x = z.x0 + (z.x1 - z.x0) * k + (z.xi - z.x0) * s; z.z = z.z0 + (z.z1 - z.z0) * k + (z.zi - z.z0) * s; y = alturaArco(k, z.d) * (1 - s);
    u.m.position.y = -0.8; u.m.rotation.x = k * Math.PI * 2; coloca(z, y + 0.8 * (1 - s)); u.m.position.applyAxisAngle(new THREE.Vector3(1, 0, 0), u.m.rotation.x);
    sombra(z.x, z.z, 0.55); if (k >= 1) { u.m.rotation.x = 0; u.m.position.set(0, 0, 0); cae(z); coloca(z); }
    return;
  }
  if (z.st === 'efecto') {
    efecto(z, dt); if (R.efecto === 'traca') y = Math.abs(Math.sin(z.t / 0.36 * Math.PI)) * 1.3; else if (R.replicas && z.dadas < R.replicas) y = Math.abs(Math.sin(z.t * 2 * Math.PI)) * 1.4; esc = z.st === 'efecto' && !R.corre ? 1 + Math.max(0, 0.3 - z.t) * 0.8 : 1;
    if (R.efecto === 'rueda' && z.st === 'efecto') { const a = z.t * 15; u.m.rotation.x = a; u.m.position.set(0, -0.85 * Math.cos(a), -0.85 * Math.sin(a)); y = 0.85; }
    else { u.m.position.set(0, 0, 0); if (R.efecto === 'embiste') u.m.rotation.x = 0.35; }
  } else if (z.st === 'recompone') {
    z.t += dt; u.m.position.set(0, 0, 0); if (z.t > 0.6) { if (!u.root.visible) { u.root.visible = true; anima(u, 'Idle'); polvo(z.x, z.z, 8, { color: 0xff9a5a, vel: 2 }); } esc = Math.min(1, (z.t - 0.6) / 0.35); if (esc >= 1) z.st = libre(z); } else return;
  } else if (z.st === 'descansa' || z.st === 'posa') { coloca(z); sombra(z.x, z.z, 0.55); return; }
  else if (z.st === 'robado') { sombra(z.x, z.z, 0.4); return; }   // lo mueve el ladrón
  else {
    u.m.position.set(0, 0, 0); const xa = z.x, za = z.z;
    // la manada: va con el pastor y muerde a lo que se acerque
    let obj = null, bd = 5.5 + (R.alcance > 3 ? 2 : 0); if (estado === 'noche' && !(guiada() && !guia.suyos && !guia.solos) && dist(z, P) < 9) for (const h of humanos) if (vivo(h) && dist(h, P) < 9) { const d = dist(h, z); if (d < bd) { bd = d; obj = h; } }
    z.mord -= dt; let tx, tz, para; const gordo = obj ? cuerpo(obj) : 0;
    if (obj) { tx = obj.x; tz = obj.z; para = R.alcance * 0.8 + gordo; }
    else { const f = Math.floor(i / 4), n = Math.min(4, manada.length - f * 4), a = P.ry + Math.PI + (i % 4 - (n - 1) / 2) * (0.75 - f * 0.12), q = 2.1 + f * 1.2; tx = P.x + Math.sin(a) * q; tz = P.z + Math.cos(a) * q; para = 0.5; }   // filas de 4
    const dx = tx - z.x, dz = tz - z.z, d = Math.hypot(dx, dz), v = R.vel * (d > 5 ? 1.35 : 1);
    if (obj && d < R.alcance + gordo && z.mord <= 0) { z.mord = R.cada; anima(u, R.ritmo > 1 ? 'Run_Attack' : 'Punch', R.ritmo > 1 ? 2.2 : 1.6, !(R.ritmo > 1)); z.anim = 0.4; if (R.pelea) ataca(z, obj); else if (R.alcance > 3) { escupitajos.push({ x: z.x, z: z.z, y: 1.1, h: obj, n: R.dano, t: 0, quien: 'manada' }); SND.play('escupe'); } else { dana(obj, R.dano, dx, dz, 1.5, 'manada'); SND.play('muerde'); } }
    if (d > para) { const m = Math.min(v * dt, d - para * 0.8); z.x += dx / d * m; z.z += dz / d * m; gira(z, dx, dz, dt); } else if (obj) gira(z, dx, dz, dt);
    for (const o of manada) if (o !== z && o.st === 'manada') { const q = dist(o, z); if (q < 1 && q > 0.001) { z.x += (z.x - o.x) / q * (1 - q) * 4 * dt; z.z += (z.z - o.z) / q * (1 - q) * 4 * dt; } }
    choca(z, 0.4); z.x = clamp(z.x, -LIM, LIM); z.z = clamp(z.z, -LIM, LIM);
    z.paso = (z.paso || 0) + (Math.hypot(z.x - xa, z.z - za) / dt - (z.paso || 0)) * Math.min(1, dt * 12); const anda = z.paso > 1.2;   // corre si se mueve de verdad: los rápidos siempre van pegados a su sitio
    if ((z.anim = (z.anim || 0) - dt) <= 0) anima(u, anda ? 'Run' : 'Idle', anda ? 1.15 * (R.ritmo || 1) : 1);
    if (R.estela && anda && d > 0.01 && Math.random() < dt * 14) polvo(z.x - dx / d * 0.6, z.z - dz / d * 0.6, 1, { color: R.estela, vel: 0.8, sube: 1.2, s: 0.17, dur: 0.6, g: 2, y: 0.1 });
  }
  coloca(z, y); u.root.scale.setScalar(esc); if (z.u.root.visible) sombra(z.x, z.z, 0.55 * R.escala[0] * (R.grupo ? 1.6 : 1)); if (R.humo && Math.random() < dt * 5) polvo(z.x, z.z, 1, { color: R.humo[0], vel: 0.4, sube: 2, s: 0.16, y: R.humo[1], g: 1 });
  if (z.rara && Math.random() < dt * 7) polvo(z.x, z.z, 1, { color: MARCAS[z.raza][0], vel: 1, sube: 1.6, s: 0.1, y: 1, g: -0.5 });
}
const escupitajos = [], geoGota = new THREE.SphereGeometry(0.14, 6, 5), matGota = new THREE.MeshBasicMaterial({ color: 0xc6e04a });
function mueveEscupitajos(dt) {
  for (let i = escupitajos.length - 1; i >= 0; i--) {
    const e = escupitajos[i]; if (!e.m) { e.m = new THREE.Mesh(geoGota, matGota); scene.add(e.m); }
    e.t += dt / 0.35; e.m.position.set(e.x + (e.h.x - e.x) * e.t, e.y + (1.1 - e.y) * e.t + Math.sin(e.t * 3.14) * 0.8, e.z + (e.h.z - e.z) * e.t);
    if (e.t >= 1) { dana(e.h, e.n, e.h.x - e.x, e.h.z - e.z, 1, e.quien); polvo(e.h.x, e.h.z, 3, { color: 0xc6e04a, vel: 2, s: 0.12, y: 0.9 }); scene.remove(e.m); escupitajos.splice(i, 1); }
  }
}

// ---------- Humanos ----------
const reserva = { ladron: [], piromano: [], secuestrador: [], cazador: [], bruto: [], capataz: [], coleccionista: [] };   // cuerpos ya creados, para no clonar en plena noche
function sale(tipo, hueco) {
  const H = HUMANOS[tipo], g = hueco || HUECOS[Math.floor(Math.random() * HUECOS.length)], u = reserva[tipo].pop() || creaHumano(tipo), l = rand(-1.3, 1.3);
  const h = { tipo, H, u, g, x: g.x + g.nx * 7 + (g.nz ? l : 0), z: g.z + g.nz * 7 + (g.nx ? l : 0), ry: 0, vida: H.vida * NOCHE.vida(nNoche), vx: 0, vz: 0, kx: 0, kz: 0, dentro: false, tumba: 0, flash: 0, anim: 0, fin: 0, presa: null, saco: null, huye: false, t: 0, lado: l, meta: Math.random() < 0.5 ? 'corral' : 'granero' };
  u.root.visible = true; u.root.scale.setScalar(1); for (const l of u.halos) l.visible = true; scene.add(u.root); anima(u, H.anda || 'Run'); humanos.push(h); return h;
}
function suelta(h) {
  const z = h.presa, s = h.saco; h.presa = h.saco = null;
  if (z) { const sale = manada.includes(z) && z.vida > 0; z.st = sale ? 'manada' : 'descansa'; z.x = sale ? h.x : z.cx; z.z = sale ? h.z : z.cz; z.u.m.position.set(0, 0, 0); z.u.m.rotation.x = 0; SND.play('cencerro'); aviso(`${z.R.nombre} recuperado`, 1.4); pintaBotones(); }
  if (s) { s.st = 'suelo'; s.x = h.x; s.z = h.z; choca(s, 0.6); s.x = clamp(s.x, -LIM, LIM); s.z = clamp(s.z, -LIM, LIM); s.m.position.set(s.x, 0, s.z); s.m.rotation.set(0, h.ry, 0); aviso('Pasa por encima del saco para recuperarlo', 2); }
}
// Sale corriendo por el hueco más cercano
function huye(h) { h.huye = true; let q = 99; for (const g of HUECOS) if (dist(g, h) < q) { q = dist(g, h); h.g = g; } }
const apagaMira = h => { h.apunta = 0; if (h.u.laser) h.u.laser.visible = false; };
function fuera(h) { apagaMira(h); scene.remove(h.u.root); reserva[h.tipo].push(h.u); humanos.splice(humanos.indexOf(h), 1); }
function mueveHumano(h, dt) {
  const u = h.u, ox = h.x, oz = h.z; h.flash -= dt; u.mat.emissive.setHex(h.flash > 0 ? 0x8a8a8a : 0);
  h.x += h.kx * dt; h.z += h.kz * dt; const fr = Math.exp(-5 * dt); h.kx *= fr; h.kz *= fr;
  if (h.fin > 0) { h.fin -= dt; coloca(h); u.root.scale.setScalar(clamp(h.fin * 3, 0.01, 1)); if (h.fin <= 0) { polvo(h.x, h.z, 5, { s: 0.2, vel: 2 }); fuera(h); } return; }
  h.tumba -= dt; h.anim -= dt; let fren = 1; if (h.arde > 0) arde(h, dt); const pisados = new Set(); for (const c of discos) if (c.tipo === 'charco' && c.quien !== 'fantasma' && !pisados.has(c.de) && Math.hypot(h.x - c.x, h.z - c.z) < c.r) { if (c.de) pisados.add(c.de); fren = c.R.frena; const q = c.R.dps * (c.quien === 'lanzar' ? fuerza() : 1) * dt; if (h.vida <= q) dana(h, 99, h.x - c.x, h.z - c.z, 3, c.quien, true); else { h.vida -= q; repartido[c.quien] += q; } }
  if (!vivo(h)) return; if (h.H.jefe) return mueveJefe(h, dt);
  let tx, tz, mira = null, v = h.H.vel * (1 + (nNoche - 1) * 0.04); h.vx = h.vz = 0;
  if (h.huye) {   // con lo robado a cuestas
    v = h.H.velCarga; const g = h.g; if (Math.max(Math.abs(h.x - g.x), Math.abs(h.z - g.z)) < 1.6) h.sale = true;
    tx = g.x + g.nx * (h.sale ? 9 : 0); tz = g.z + g.nz * (h.sale ? 9 : 0);
    if (h.sale && Math.max(Math.abs(h.x), Math.abs(h.z)) > CERCA + 5) {
      const z = h.presa, s = h.saco; h.presa = h.saco = null;
      if (z) { z.st = 'perdido'; z.u.root.visible = false; perdida += PIENSO.rescate; aviso(`Se han llevado a ${z.R.nombre}. Volverá al amanecer, pagando rescate`, 3); sigueLista(); pintaBotones(); }
      if (s) { s.st = 'perdido'; s.m.visible = false; aviso('Han robado un saco', 2); }
      if (z || s) SND.play('pierde', 0.6); fuera(h); return; }
  }
  else if (!h.dentro) { tx = h.g.x - h.g.nx * 2 + (h.g.nz ? h.lado : 0); tz = h.g.z - h.g.nz * 2 + (h.g.nx ? h.lado : 0); if (Math.max(Math.abs(h.x), Math.abs(h.z)) < CERCA - 1) h.dentro = true; }
  else if (h.tipo === 'piromano') {
    tx = GRAN.x; tz = GRAN.z;
    if (dist(h, GRAN) < GRAN.r + 1.1) { v = 0; danaGranero(GRANERO.quema * dt); h.t -= dt; if (h.t <= 0) { h.t = 0.22; const k = GRAN.r * 0.82 / dist(h, GRAN); polvo(GRAN.x + (h.x - GRAN.x) * k, GRAN.z + (h.z - GRAN.z) * k, 2, { color: 0xff7a22, vel: 1, sube: 5, s: 0.4, g: -1, dur: 0.9, y: rand(0.5, 2.5) }); } if (h.anim <= 0) { h.anim = 0.6; anima(u, 'Slash', 1.3, true); } gira(h, tx - h.x, tz - h.z, dt); }
  } else if (h.tipo === 'cazador') {   // se acerca, avisa con la mira y dispara al pastor
    const d = dist(h, P), C = h.H; tx = P.x; tz = P.z; h.t -= dt;
    if (h.apunta > 0) {
      v = 0; h.apunta -= dt; const fija = h.apunta < C.fija; if (!fija) h.ang = Math.atan2(P.x - h.x, P.z - h.z); mira = h.ang;
      u.laser.scale.set(fija ? 0.16 : 0.06, 1, 17); u.laser.material.opacity = fija ? 0.95 : 0.35 + 0.2 * Math.sin(reloj * 25); if (h.apunta <= 0) dispara(h);
    } else if (d < C.alcance && veAlPastor(h)) { mira = Math.atan2(P.x - h.x, P.z - h.z); if (d < C.alcance * 0.75) v = 0; if (h.t <= 0 && !(P.caido > 0) && h.tumba <= 0) { v = 0; h.apunta = C.apunta; u.laser.visible = true; anima(u, 'Idle_Gun'); SND.play('mira'); if (!avisado.mira) { avisado.mira = 1; aviso('Un cazador te apunta. Apártate de la línea roja', 3); } } }
  } else if (h.tipo === 'bruto') {   // va al granero o al pienso del corral
    const co = h.meta === 'corral', M = co ? CORRAL : GRAN; tx = M.x; tz = M.z; if (dist(P, h) < 7) mira = Math.atan2(P.x - h.x, P.z - h.z);
    if (dist(h, M) < (co ? 5.1 : GRAN.r + 1.2)) { v = 0; if (h.tumba <= 0) { if (!co) danaGranero(h.H.quema * dt); if ((h.t -= dt) <= 0) { h.t = 1.1; h.anim = 0.6; anima(u, 'Slash', 1.4, true); if (co) { perdida += PIENSO.golpe; if (!avisado.pienso) { avisado.pienso = 1; aviso('Un bruto destroza el pienso del corral', 2.5); } } polvo((h.x + M.x) / 2, (h.z + M.z) / 2, 6, { color: co ? 0xc09a40 : 0x7a3020, y: 1 }); SND.play('golpe', 0.8); } } }
  } else {   // el ladrón va a por un saco; el secuestrador, a por un zombie
    if (h.acosa > 0 && (h.acosa -= dt) > 0 && dist(h, P) > 3.5) { tx = P.x; tz = P.z; } else {   // en la noche guiada los grupos vienen primero a por ti
    const lad = h.tipo === 'ladron', enCasa = !lad && corral.find(z => z.st === 'descansa' && !z.p);
    if (enCasa) {   // primero al corral, a por los que se han quedado en casa
      tx = CORRAL.x; tz = CORRAL.z; if (dist(h, CORRAL) < 5.1 && h.tumba <= 0) { v = 0; h.t += dt; if (h.t > h.H.agarra * 2) roba(h, enCasa); } } else { let b = null, bd = 99; for (const o of lad ? sacos : manada) if (o.st === (lad ? 'monton' : 'manada')) { const d = dist(o, h); if (d < bd) { bd = d; b = o; } }
    if (b) { tx = b.x; tz = b.z; if (bd < 1.15 && h.tumba <= 0) { v = 0; h.t += dt; if (h.t > h.H.agarra) roba(h, b); } else h.t = Math.max(0, h.t - dt); }
    else if (lad) { huye(h); return; } else { tx = P.x; tz = P.z; v *= 0.5; } } }
  }
  const dx = tx - h.x, dz = tz - h.z, d = Math.hypot(dx, dz) || 1;
  if (mira !== null && h.tumba <= 0) gira(h, Math.sin(mira), Math.cos(mira), dt, h.tipo === 'bruto' ? 1.6 : 14);   // el bruto gira despacio: se le puede rodear
  if (h.tipo === 'cazador' && v === 0 && h.anim <= 0) anima(u, 'Idle_Gun');
  if (h.tumba <= 0 && v > 0 && d > 0.1) { h.vx = dx / d * v * fren; h.vz = dz / d * v * fren; h.x += h.vx * dt; h.z += h.vz * dt; if (mira === null) gira(h, dx, dz, dt); if (h.anim <= 0) anima(u, h.H.anda || 'Run', v * fren / 3.6 / (h.H.escala || 1)); }
  for (const o of humanos) if (o !== h && vivo(o)) { const q = dist(o, h); if (q < 0.9 && q > 0.001) { h.x += (h.x - o.x) / q * 2 * dt; h.z += (h.z - o.z) / q * 2 * dt; } }
  if (h.dentro) { choca(h, 0.4); frenaCerca(h, ox, oz, tx, tz, dt); if (!h.huye) { h.x = clamp(h.x, -LIM, LIM); h.z = clamp(h.z, -LIM, LIM); } }
  // pirómano y secuestrador se defienden de la manada; el ladrón nunca la toca
  if (h.H.golpe && !h.presa && h.tumba <= 0 && (h.pega = (h.pega || 0) - dt) <= 0) { const z = manada.find(z => z.st === 'manada' && dist(z, h) < 1.7 * (h.H.escala || 1)); if (z) { h.pega = 1; h.anim = 0.5; gira(h, z.x - h.x, z.z - h.z, 1); anima(u, 'Slash', 1.6, true); hiere(z, h.H.golpe); } }
  coloca(h); sombra(h.x, h.z, 0.5);
  if (h.saco) { h.saco.m.position.set(h.x, 1.6, h.z); h.saco.m.rotation.set(0, h.ry, 0); }
  if (h.presa) { const z = h.presa; z.x = h.x; z.z = h.z; z.u.root.position.set(h.x, 1.75, h.z); z.u.root.rotation.set(0, h.ry + Math.PI / 2, 0); z.u.m.rotation.x = -Math.PI / 2; z.u.m.position.set(0, 0, 0.8); }
}

// El granero y el silo tapan el disparo
function veAlPastor(h) { const dx = P.x - h.x, dz = P.z - h.z, l = dx * dx + dz * dz || 1; return !OBST.slice(0, 2).some(b => { const k = clamp(((b.x - h.x) * dx + (b.z - h.z) * dz) / l, 0, 1); return Math.hypot(h.x + dx * k - b.x, h.z + dz * k - b.z) < b.r * 0.9; }); }
function dispara(h) {
  const s = Math.sin(h.ang), c = Math.cos(h.ang), en = o => { const dx = o.x - h.x, dz = o.z - h.z, a = dx * s + dz * c; return a > 0 && a < 17 && Math.abs(dx * c - dz * s) < h.H.ancho ? a : 99; };
  apagaMira(h); h.t = h.H.cada * rand(0.8, 1.3); SND.play('disparo'); destello.position.set(h.x + s, 1.2, h.z + c); destello.intensity = 3; polvo(h.x + s, h.z + c, 5, { color: 0xffc070, vel: 3, s: 0.15, y: 0.9 });
  const a = en(P); let z = null, zd = a; for (const o of manada) if (o.st === 'manada' && en(o) < zd) { zd = en(o); z = o; }
  if (z) hiere(z, h.H.dano);   // un zombie en medio recibe el tiro por ti
  else if (a < 99) derriba();
}
function roba(h, o) {
  robos++; huye(h); SND.play('robo');
  if (h.tipo === 'ladron') { o.st = 'cargado'; h.saco = o; aviso('Se llevan un saco. Derriba al ladrón', 2); }
  else { o.st = 'robado'; h.presa = o; anima(o.u, 'HitReact', 1); aviso(`Se llevan a ${o.R.nombre}. Derriba al secuestrador`, 2.5); sigueLista(); pintaBotones(); }
}

// ---------- Pastor ----------
function muevePastor(dt) {
  let mx = joy.x, my = joy.y; if (teclas.KeyA || teclas.ArrowLeft) mx--; if (teclas.KeyD || teclas.ArrowRight) mx++; if (teclas.KeyW || teclas.ArrowUp) my--; if (teclas.KeyS || teclas.ArrowDown) my++;
  const l = Math.hypot(mx, my), k = l > 1 ? 1 / l : 1, c = Math.cos(CAM.giro), s = Math.sin(CAM.giro), dx = (mx * c + my * s) * k, dz = (-mx * s + my * c) * k;
  P.anim -= dt; P.cd -= dt; P.inm -= dt;
  if (P.caido > 0) { P.caido -= dt; if (P.caido <= 0) { anima(P.u, 'Idle'); P.anim = 0; onda(P.x, P.z, 2.2, 0xffd890); SND.play('cencerro'); } coloca(P); sombra(P.x, P.z, 0.55); return; }
  if (l > 0.12) { const v = PASTOR.vel * (P.lento || 1) * dt; P.x += dx * v; P.z += dz * v; gira(P, dx, dz, dt); }
  choca(P, 0.45); P.x = clamp(P.x, -LIM, LIM); P.z = clamp(P.z, -LIM, LIM);
  if (P.cd <= 0) { let b = null, bd = PASTOR.varaRadio; for (const h of humanos) if (vivo(h) && dist(h, P) - cuerpo(h) < bd) { bd = dist(h, P) - cuerpo(h); b = h; }
    if (b) { P.cd = PASTOR.varaCd; P.anim = 0.42; P.ry = Math.atan2(b.x - P.x, b.z - P.z); anima(P.u, 'Slash', 1.9, true); SND.play('vara'); for (const h of humanos) if (vivo(h) && dist(h, P) < PASTOR.varaRadio + 0.3 + cuerpo(h)) dana(h, PASTOR.vara * (1 + MEJORAS.vara.valor * mej.vara) * deFila(2, 1), h.x - P.x, h.z - P.z, PASTOR.varaEmpuje, 'vara'); golpeSeco(0.35); } }
  for (const s of sacos) if (s.st === 'suelo' && dist(s, P) < SACOS.recoge) { guardaSaco(s); SND.play('saco'); polvo(P.x, P.z, 5, { s: 0.16, vel: 2 }); aviso('Saco recuperado', 1.2); }
  if (P.anim <= 0) anima(P.u, l > 0.12 ? 'Run' : 'Idle', l > 0.12 ? 1.35 : 1);
  coloca(P); sombra(P.x, P.z, 0.55); farol.position.set(P.x, 2.4, P.z);
}

// ---------- La noche ----------
let temaDe = 0;   // al volver al corral, la noche conserva su tema
function partidaNueva() { olvida(); premio = null; empiezaProgreso(); suerte = []; nCruce = 0; temaDe = 0; nNoche = 1; comida = nv('comida'); granero = GRANERO.vida; for (const k in MEJORAS) mej[k] = 0; ponManada(guiada() ? [PRIMERA.llegan[0]] : [...BASICOS, ...BASICOS.slice(0, nv('zombie'))]); empiezaNoche(); }
function empiezaNoche() {
  for (const h of [...humanos]) fuera(h); for (const e of escupitajos) scene.remove(e.m); escupitajos.length = 0;
  for (const c of discos) c.t = c.d; quitaGotas(); quitaMonedas(); quitaJefe(); apuntaRecord();
  P.caido = P.inm = 0;
  const ts = TEMAS.filter(t => nNoche >= (t.desde || 3)); if (jefeDe(nNoche)) tema = TEMAS[0]; else if (temaDe !== nNoche) tema = ts.length && Math.random() < 0.65 ? ts[Math.floor(Math.random() * ts.length)] : TEMAS[0]; temaDe = nNoche;
  P.x = 0; P.z = 0.5; P.ry = 0; tNoche = ganada = perdida = 0; tSale = 3; tSecu = nNoche >= NOCHE.secuestradorDesde && !jefeDe(nNoche) ? rand(20, 45) : Infinity; sacos.forEach(guardaSaco); vencidos = 0; ponLuz(0);
  manada = corral.filter(z => z.va && !z.p); elegida = 0; for (const z of corral) { reposa(z); z.vida = vidaMax(z); z.x = z.cx; z.z = z.cz; z.st = 'descansa'; if (z.p) { z.st = 'puesto'; } } ponPuestos();
  manada.forEach((z, i) => { z.st = 'manada'; z.x = P.x + (i % 4 - 1.5) * 1.2; z.z = P.z + 1.8 + Math.floor(i / 4) * 1.2; }); pintaBotones();
  estado = 'noche'; CAM.modo = 'pastor';
  $('cruce').hidden = true; $('nn').textContent = `Noche ${nNoche}`; $('hud').hidden = false; $('lanzar').hidden = !tactil; $('razas').hidden = guiada(); document.body.classList.toggle('sinmonedas', novato()); document.body.classList.toggle('guiada', guiada());
  if (guiada()) return empiezaGuia();
  aviso(novato() && nNoche === 2 ? 'Noche 2. Vienen a quemar el granero' : `Noche ${nNoche}${nNoche > PARTIDA.noches ? '' : ` de ${PARTIDA.noches}`}${tema.dice ? '. ' + tema.dice : ''}`, 2.6);
  miraRetos(); if (porDecir.length) aviso(diceLogro(), 3.5);
}
function quienSale() {
  let r = Math.random(); for (const t of ['bruto', 'cazador', 'piromano']) if ((r -= NOCHE[t](nNoche) * (tema.por[t] || 1)) < 0) return humanos.filter(h => h.tipo === t).length >= (NOCHE.maximo[t] || 99) ? 'piromano' : t;
  return 'ladron';
}
function mueveNoche(dt) {
  if (guiada()) return mueveGuiada(dt);
  const J = jefeDe(nNoche), k = Math.min(1, tNoche / NOCHE.dura), lleno = humanos.length >= Math.max(1, Math.round(NOCHE.vivos(nNoche, k) * (J ? JEFES.vivos : 1))) + (jefe ? 1 : 0); tNoche += dt; if (!lleno) tSale -= dt;   // la pausa cuenta desde que hay sitio
  if (tSale <= 0) { tSale = NOCHE.pausa(nNoche, k) * (J ? JEFES.pausa * (J === 'capataz' && !capatazVisto ? HUMANOS.capataz.primera.humanos : 1) : 1); sale(quienSale()); }
  if (tNoche >= tSecu) { tSecu = Infinity; sale('secuestrador'); aviso('Llega un secuestrador. Busca el farol verde', 3); SND.play('secuestrador'); }
  if (J && !jefe && !(finJefe > 0) && tNoche > 1.5) saleJefe(J);
  if (!J && tNoche >= NOCHE.dura && espera('cruces')) return;
  if (finJefe > 0) { if ((finJefe -= dt) <= 0) termina(true); return; }
  if (granero <= 0) { granero = 0; termina(false); } else if (!J && tNoche >= NOCHE.dura) termina(true);
}
function mundoTick(dt) {   // un paso de simulación, sin dibujar
  reloj += dt; latido.value = 0.8 + 0.3 * Math.sin(reloj * 3.5); somI = 0;
  if (estado === 'noche' && presenta > 0) {   // mientras sale el cartel solo se mueve el jefe
    mueveHumano(jefe, dt); mueveEfectos(dt); jefe.u.mix.update(dt); for (const z of corral) { z.u.mix.update(dt); proporciones(z.u); } P.u.mix.update(dt); for (const o of [P, ...corral]) sombra(o.x, o.z, 0.55); while (somI < SOMN) sombra(0, 0, 0); sombras.instanceMatrix.needsUpdate = true; if ((presenta -= dt) <= 0) empieza(); return;
  }
  if (estado === 'noche') mueveNoche(dt);
  if (estado === 'noche') muevePastor(dt);
  if (estado === 'cruce') mueveCruce(dt);
  else { manada.forEach((z, i) => z.st !== 'perdido' && mueveZombie(z, i, dt)); for (const z of corral) if (!z.va && !z.p && z.st === 'descansa') { coloca(z); sombra(z.x, z.z, 0.55); } }
  if (estado === 'fin' && granero <= 0) polvo(GRAN.x + rand(-3.5, 3.5), GRAN.z + rand(-3, 4.5), 2, { color: 0xff7a22, vel: 1, sube: 6, s: 0.6, g: -1.5, dur: 1.2, y: rand(1, 5) });
  for (const h of [...humanos]) mueveHumano(h, dt);
  if (estado === 'noche') { mueveCopias(dt); mueveMonedas(dt); } muevePuestos(dt); mueveEscupitajos(dt); mueveGotas(dt); mueveEfectos(dt); mueveNiebla(dt);
  for (; somI < SOMN;) sombra(0, 0, 0);
  sombras.instanceMatrix.needsUpdate = true;
  for (const o of [P, ...corral, ...humanos]) o.u.mix.update(dt); for (const z of [...corral, ...copias]) { if (z.mala) z.u.mix.update(dt); if (z.u.ex) ponGrupo(z); proporciones(z.u); }
}
