// Defensas: cada zona (sacos, granero, corral) admite una catapulta y una cerca, cada una con su zombie. El de dentro no va en la manada.
let puestos = [], tablas = [];   // tablas: todos los tramos de cerca, en un solo InstancedMesh por material
const enPie = p => p.hecha && p.en;
const precioPuesto = t => Math.round(PUESTOS[t].base * PUESTOS.sube ** puestos.filter(p => p.hecha).length);
const diceDe = (p, z) => p.tipo === 'cerca' ? PUESTOS.cerca.razas[z.raza].dice : 'se lanza solo y vuelve';
function creaPuestos() {
  let base = 0;
  for (const Z of ZONAS) for (const tipo of ['catapulta', 'cerca']) {
    const p = { i: puestos.length, zona: Z.nombre, tipo, hecha: false, en: null, cd: 0, a: 0 };
    if (tipo === 'catapulta') {
      Object.assign(p, { x: Z.cat[0], z: Z.cat[1], ry: 0, brazo: new THREE.Group(), g: new THREE.Group(), tiro: 0 });
      for (const [g, m] of piezas('carro')) { const o = new THREE.Mesh(g, m); o.scale.setScalar(2.5); p.g.add(o); }
      for (const [g, m] of piezas('pala')) { const o = new THREE.Mesh(g, m); o.rotation.x = Math.PI / 2; o.scale.setScalar(0.85); p.brazo.add(o); }
      p.brazo.position.set(0, 1.1, 0.2); p.g.add(p.brazo); p.g.position.set(p.x, 0, p.z); scene.add(p.g);
    } else {
      const n = Math.round(6.283 * Z.r / 3.1); Object.assign(p, { x: Z.x, z: Z.z, r: Z.r, base, tr: Array.from({ length: n }, () => ({ v: 1, max: 1, tem: 0 })) }); base += n;
    }
    puestos.push(p);
  }
  tablas = piezas('cerca').map(([g, m]) => { m.color.multiplyScalar(1.5); const im = new THREE.InstancedMesh(g, m, base); im.frustumCulled = false; scene.add(im); return im; });
  ponPuestos();
}
// Un tramo se inclina y se oscurece al dañarse; roto, quedan los restos en el suelo
const _t = new THREE.Object3D(), _tc = new THREE.Color(); _t.rotation.order = 'YXZ';
function pintaTramo(p, k) {
  const n = p.tr.length, t = p.tr[k], a = (k + 0.5) / n * 6.283, q = clamp(t.v / t.max, 0, 1), roto = t.v <= 0, x = p.x + Math.sin(a) * p.r, z = p.z + Math.cos(a) * p.r, s = p.r * 6.283 / n / 0.79;
  _t.position.set(x, 0, z); _t.rotation.set(roto ? -1.35 : -(1 - q) * 0.5 + (t.tem > 0 ? Math.sin(reloj * 60) * 0.12 : 0), a, roto ? 0.15 : (1 - q) * 0.08);
  if (!enPie(p) || Math.hypot(x - 8.6, z + 12.6) < 2.6) _t.scale.setScalar(0.0001); else _t.scale.set(s, roto ? 2 : 3.8, 3.8);   // el silo ya cierra ese hueco
  _t.updateMatrix(); _tc.setScalar(roto ? 0.3 : 0.4 + q * 0.6); for (const im of tablas) { im.setMatrixAt(p.base + k, _t.matrix); im.setColorAt(p.base + k, _tc); im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; }
}
// Deja las defensas como nuevas y a la vista solo lo construido
function ponPuestos() {
  for (const p of puestos) {
    p.cd = rand(0.5, 2); p.cq = p.tiro = 0;
    if (p.tipo === 'catapulta') p.g.visible = p.hecha;
    else { p.vida = PUESTOS.cerca.vida * (p.en && PUESTOS.cerca.razas[p.en.raza].vida || 1) * (1 + MEJORAS.vida.valor * (mej.vida || 0)); p.tr.forEach((t, k) => { t.v = t.max = p.vida; t.tem = 0; pintaTramo(p, k); }); }
    if (p.en) montaZombie(p);
  }
}
function vaciaPuestos() { for (const p of puestos) Object.assign(p, { hecha: false, en: null }); ponPuestos(); }
function construye(i) {
  const p = puestos[i], n = precioPuesto(p.tipo); if (estado !== 'cruce' || p.hecha || comida < n) return false;
  guarda(); comida -= n; Object.assign(p, { hecha: true, pago: n, dia: nNoche }); ponPuestos(); SND.play('saco'); pintaAlba(`Arrastra un zombie a la ${p.tipo}`); return true;
}
// Desmontar devuelve todo lo pagado si es de este amanecer; si no, la mitad
const devuelve = p => p.dia === nNoche ? p.pago : Math.floor(p.pago / 2);
function desmonta(p) { guarda(); const n = devuelve(p); libera(p); comida += n; p.hecha = false; ponPuestos(); trasSacar(`Recuperas ${n} de comida`); }
function saca(p) { guarda(); const n = p.en.R.nombre; libera(p); ponPuestos(); trasSacar(`${n} vuelve al corral`); }
function trasSacar(t) { rellena(); sitios(); etiquetas(); SND.play('cencerro'); pintaAlba(t); }
function libera(p) { const z = p.en; if (!z) return; p.en = z.p = null; reposa(z); z.st = 'corral'; z.x = CORRAL.x; z.z = CORRAL.z; }
function asigna(p, z) {   // el que estaba dentro vuelve al corral
  if (!p.hecha) { pintaAlba(`Primero construye la ${p.tipo}`); return false; }
  if (dentro().length < 2 && !p.en) { pintaAlba('Tiene que quedar al menos uno para la manada'); return false; }
  guarda(); libera(p); p.en = z; z.p = p; z.va = z.casa = false; z.st = 'puesto'; if (z.aro) z.aro.visible = false;
  ponPuestos(); rellena(); sitios(); etiquetas(); SND.play('cencerro'); pintaAlba(`${z.R.nombre}: ${diceDe(p, z)}`); return true;
}
// Coloca al zombie en la pala o en el borde de dentro de la cerca
function montaZombie(p) {
  const z = p.en;
  if (p.tipo === 'catapulta') { p.g.rotation.y = p.ry; const k = p.tiro > 0 ? p.tiro / 0.4 : 0; p.brazo.rotation.x = -0.28 + Math.sin(k * Math.PI) * 1.9; z.x = p.x - Math.sin(p.ry) * 1.15; z.z = p.z - Math.cos(p.ry) * 1.15; z.ry = p.ry; coloca(z, 0.95); }
  else { z.x = p.x + Math.sin(p.a) * (p.r - 0.85); z.z = p.z + Math.cos(p.a) * (p.r - 0.85); coloca(z); }
}
function golpeaCerca(p, k, n) {
  const t = p.tr[k], a = (k + 0.5) / p.tr.length * 6.283, x = p.x + Math.sin(a) * p.r, z = p.z + Math.cos(a) * p.r, B = PUESTOS.cerca.razas[p.en.raza].rompe;
  t.v -= n; t.tem = 0.25; polvo(x, z, 3, { color: 0x7a5a3a, vel: 3, y: 0.7, s: 0.16 }); SND.play('golpe', 0.45);
  if (!avisado[p.zona]) { avisado[p.zona] = 1; aviso(`Atacan la cerca: ${p.zona.toLowerCase()}`, 2); }
  if (t.v > 0) return; t.v = 0; pintaTramo(p, k); polvo(x, z, 18, { color: 0x7a5a3a, vel: 6, sube: 5 }); SND.play('cae', 0.8);
  if (B) { explota(x, z, B.r, B.n, 13, 'puesto'); for (let i = 1; i < B.veces; i++) { const q = a + (i % 2 ? 0.35 : -0.35); gota(x, z, p.x + Math.sin(q) * (p.r + 0.6), p.z + Math.cos(q) * (p.r + 0.6), { n: B.n, r: B.r, emp: 13, fuego: true }, 'puesto', 0.4, 2, i * 0.4 - 0.2); } }
}
// La cerca cierra el paso a los humanos en los dos sentidos. ox, oz: dónde estaba; tx, tz: a dónde va
function frenaCerca(h, ox, oz, tx, tz, dt) {
  h.toca = null;
  for (const p of puestos) {
    if (p.tipo !== 'cerca' || !enPie(p)) continue;
    const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz) || 0.01, fuera = Math.hypot(ox - p.x, oz - p.z) >= p.r; if (fuera ? d >= p.r + 0.45 : d <= p.r - 0.45) continue;
    const n = p.tr.length, a = (Math.atan2(dx, dz) + 6.2832) % 6.2832, k = Math.floor(a / 6.2832 * n) % n; if (p.tr[k].v <= 0) continue;
    const quiere = fuera !== (Math.hypot(tx - p.x, tz - p.z) >= p.r), R = p.r + (fuera ? 0.45 : -0.45), hueco = [1, -1].find(q => p.tr[(k + q + n) % n].v <= 0);
    // si no quiere pasar la rodea; si hay un tramo roto al lado, se cuela por él
    const lado = quiere ? hueco || 0 : Math.sign(Math.sin(Math.atan2(tx - p.x, tz - p.z) - a)) || 1, b = a + lado * 2.6 * dt / R;
    h.x = p.x + Math.sin(b) * R; h.z = p.z + Math.cos(b) * R; if (!quiere) continue; h.toca = p; if (lado || h.tumba > 0) continue;
    if ((h.pc = (h.pc || 0) - dt) <= 0) { h.pc = 0.9; h.anim = 0.5; anima(h.u, 'Slash', 1.5, true); golpeaCerca(p, k, h.H.rompe); }
  }
}
function disparaCatapulta(p, h) {
  const z = p.en, d0 = dist(h, p), t = LANZAR.tBase + d0 * LANZAR.tDist, x1 = clamp(h.x + h.vx * t, -LIM - 2, LIM + 2), z1 = clamp(h.z + h.vz * t, -LIM - 2, LIM + 2), dx = x1 - p.x, dz = z1 - p.z, d = Math.hypot(dx, dz) || 1;
  Object.assign(z, { st: 'vuelo', t: 0, dur: LANZAR.tBase + d * LANZAR.tDist, x0: p.x, z0: p.z, xi: z.x, zi: z.z, x1, z1, d, dx: dx / d, dz: dz / d, ry: Math.atan2(dx, dz) });
  p.ry = z.ry; p.tiro = 0.4; anima(z.u, 'Jump_Idle', 1.5); SND.play('lanza', 0.6); polvo(p.x, p.z, 6, { vel: 3, s: 0.2 });
}
function mueveCatapulta(p, dt) {
  const z = p.en, C = PUESTOS.catapulta; if (p.tiro > 0) p.tiro -= dt;
  if (z.st === 'vuelo' || z.st === 'efecto' || z.st === 'recompone') { p.brazo.rotation.x = -0.28 + Math.sin(clamp(p.tiro / 0.4, 0, 1) * Math.PI) * 1.9; p.g.rotation.y = p.ry; mueveZombie(z, 0, dt); return; }
  if (z.st === 'vuelve') {   // vuelve andando a la pala
    const dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz) || 1; z.u.m.position.set(0, 0, 0); z.u.m.rotation.x = 0; z.x += dx / d * z.R.vel * dt; z.z += dz / d * z.R.vel * dt; choca(z, 0.4); gira(z, dx, dz, dt); anima(z.u, 'Run', 1.15 * (z.R.ritmo || 1)); coloca(z); z.u.root.scale.setScalar(1); sombra(z.x, z.z, 0.55);
    if (d < 1.3) { z.st = 'puesto'; p.cd = C.cada * C.recarga[z.raza]; anima(z.u, 'Idle'); polvo(p.x, p.z, 5); } return;
  }
  if (estado === 'noche') {
    p.cd -= dt; let b = null, bd = C.alcance; for (const h of humanos) if (vivo(h) && h.dentro) { const d = dist(h, p); if (d < bd) { bd = d; b = h; } }
    if (b) { gira(p, b.x - p.x, b.z - p.z, dt, 5); if (p.cd <= 0) { montaZombie(p); disparaCatapulta(p, b); return; } }
  }
  montaZombie(p); sombra(p.x, p.z, 1.3);
}
// El zombie de la cerca corre por dentro hacia quien la ataca y hace lo suyo
function mueveCerca(p, dt) {
  const z = p.en, raza = z.raza, E = PUESTOS.cerca.razas[raza]; p.tr.forEach((t, k) => { if (t.tem > 0) { t.tem -= dt; pintaTramo(p, k); } });
  let b = null, bd = 9; for (const h of humanos) if (vivo(h)) { const d = dist(h, z); if (h.toca === p && d < bd + (b && b.toca !== p ? 9 : 0) || !(b && b.toca === p) && dist(h, p) < p.r + 4 && d < bd) { bd = d; b = h; } }
  const vel = E.corre || 4, patrulla = !!E.corre; let giro = 0; p.pat = p.pat || 1;
  if (b) { giro = Math.atan2(b.x - p.x, b.z - p.z) - p.a; giro = Math.atan2(Math.sin(giro), Math.cos(giro)); } else if (patrulla && estado === 'noche') giro = p.pat;
  const paso = clamp(giro, -vel * dt / p.r * (b ? 1 : 0.4), vel * dt / p.r * (b ? 1 : 0.4)); p.a += paso; const anda = Math.abs(giro) > 0.08;
  montaZombie(p); z.u.m.rotation.x = 0; z.u.m.position.set(0, 0, 0);
  if (raza === 'bola' && anda) { const q = reloj * 14; z.u.m.rotation.x = q; z.u.m.position.set(0, -0.85 * Math.cos(q), -0.85 * Math.sin(q)); z.ry = p.a + Math.sign(giro) * Math.PI / 2; coloca(z, 0.85); }
  else { gira(z, anda ? Math.cos(p.a) * Math.sign(giro) : Math.sin(p.a), anda ? -Math.sin(p.a) * Math.sign(giro) : Math.cos(p.a), dt); if ((z.anim = (z.anim || 0) - dt) <= 0) anima(z.u, anda ? 'Run' : 'Idle', anda ? z.R.ritmo || 1 : 1); }
  sombra(z.x, z.z, 0.55); if (estado !== 'noche') return;
  const cada = (k, t, f) => { if ((p[k] -= dt) <= 0 && f() !== false) p[k] = t; };   // p.cd, p.cq: relojes de esta cerca
  if (E.quema) cada('cq', 0.4, () => {   // la cerca entera quema a quien la toca
    for (const h of humanos) if (vivo(h) && h.toca === p) { dana(h, E.quema * 0.4, h.x - p.x, h.z - p.z, 0, 'puesto', true); polvo(h.x, h.z, 3, { color: 0xc6e04a, vel: 1.2, sube: 2.5, s: 0.14 }); }
    const a = rand(0, 6.283); polvo(p.x + Math.sin(a) * p.r, p.z + Math.cos(a) * p.r, 2, { color: 0xa8c832, vel: 0.3, sube: 1.8, s: 0.12, y: 0.9, g: 2 });
  });
  const G = E.golpe, afuera = l => { const a = b ? Math.atan2(b.x - p.x, b.z - p.z) : p.a; return [p.x + Math.sin(a) * (p.r + l), p.z + Math.cos(a) * (p.r + l)]; };
  if (E.rastro) cada('cd', E.rastro.cada, () => { if (!humanos.some(h => vivo(h) && dist(h, p) < p.r + 5)) return false; charco(p.x + Math.sin(p.a) * (p.r + 0.6), p.z + Math.cos(p.a) * (p.r + 0.6), E.rastro, 'puesto', p); });
  if (E.charco) cada('cd', E.charco.cada, () => { if (!b) return false; anima(z.u, 'Punch', 1.4, true); z.anim = 0.4; charco(...afuera(0.6), E.charco, 'puesto', p); SND.play('charco', 0.5); });
  if (E.gota) cada('cd', E.gota.cada, () => { const o = humanos.filter(h => vivo(h) && dist(h, p) < p.r + E.gota.alcance).sort((h, i) => (i.toca === p) - (h.toca === p) || dist(h, z) - dist(i, z))[0]; if (!o) return false; anima(z.u, 'Punch', 1.4, true); z.anim = 0.35; gota(z.x, z.z, o.x + o.vx * 0.5, o.z + o.vz * 0.5, { ...E.gota, emp: 3 }, 'puesto', 0.5, 3); SND.play('escupe', 0.5); });
  if (G) cada('cd', G.cada, () => {
    let c = 0; for (let j = 0; j < (z.R.grupo || 1); j++) {   // la Jauría muerde en tres sitios
      const q = j ? puntoCerca(p, j, 0) : z;
      if (G.explota) { if (humanos.some(h => vivo(h) && dist(h, q) < 2)) { c++; explota(...afuera(0.3), G.r, G.n, G.emp, 'puesto'); } continue; }
      for (const h of humanos) if (vivo(h) && dist(h, q) < G.r) { dana(h, G.n, h.x - p.x, h.z - p.z, G.emp, 'puesto', !!G.tumba); if (G.tumba) h.tumba = Math.max(h.tumba, G.tumba); c++; if (G.uno) break; }
    }
    if (!c) return false; SND.play(G.uno ? 'muerde' : 'golpe'); if (raza !== 'bola') { anima(z.u, 'Punch', G.uno ? 3 : 1.6, true); z.anim = 0.35; } if (G.r > 2.3) onda(z.x, z.z, G.r);
  });
}
function muevePuestos(dt) { for (const p of puestos) if (enPie(p)) (p.tipo === 'catapulta' ? mueveCatapulta : mueveCerca)(p, dt); }
