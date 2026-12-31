// Los 4 puestos fijos de la granja: torre (ataca desde arriba) o muro vivo (frena). El zombie de dentro no va en la manada.
let puestos = []; const tiros = [], TORRE_Y = 1.75; let obstFijos = 0;
const enPie = p => p.tipo === 'muro' && p.en && p.ok;
const precioPuesto = t => Math.round(PUESTOS[t].base * PUESTOS.sube ** puestos.filter(p => p.tipo).length);
const geoRoca = () => geoRoca.g = geoRoca.g || piezas('roca')[0];
function creaPuestos() {
  obstFijos = OBST.length;
  const grupo = (n, color, sitios) => { const g = new THREE.Group(); for (const [geo, m] of piezas(n)) { if (color) m.color.setHex(color); for (const [x, y, z, ry, s, sy] of sitios) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.scale.set(s, sy || s, s); g.add(o); } } return g; };
  puestos = SITIOS.map((s, i) => {
    const p = { ...s, i, tipo: null, en: null, ok: true, cd: 0, g: new THREE.Group() }; p.g.position.set(s.x, 0, s.z); p.g.rotation.y = s.ry;
    p.torre = grupo('torre', 0x2a1b10, [[0, 0, 0, 0, 1.3, 0.95]]);
    p.muro = grupo('caja', 0, [[-1.35, 0, 0, 0.1, 6.8], [1.35, 0, 0, -0.15, 6.8], [-1.25, 1.05, 0, 0.5, 4.6], [1.3, 1.05, 0.05, 0.2, 4.2]]); p.muro.add(grupo('valla', 0, [[0, 0, 0.55, 0, 0.5, 0.62]]));
    p.aro = disco(geoOnda, 0, 0, 0xe8dcc0, 0.22); p.aro.position.set(s.x, 0.06, s.z); p.aro.scale.setScalar(1.6);
    p.g.add(p.torre, p.muro); scene.add(p.g); return p;
  });
  ponPuestos();
}
// Lo que se ve y con lo que se choca depende de lo construido
function ponPuestos() {
  OBST.length = obstFijos;
  for (const p of puestos) {
    p.torre.visible = p.tipo === 'torre'; p.muro.visible = p.tipo === 'muro' && p.ok; p.aro.visible = !p.tipo;
    if (p.torre.visible) OBST.push({ x: p.x, z: p.z, r: 1 });
    if (p.muro.visible) for (const k of [-1.3, 0, 1.3]) OBST.push({ x: p.x + Math.cos(p.ry) * k, z: p.z - Math.sin(p.ry) * k, r: 0.7, muro: true });
  }
}
function vaciaPuestos() { for (const p of puestos) Object.assign(p, { tipo: null, en: null, ok: true }); ponPuestos(); }
function construye(i, t) {
  const p = puestos[i], n = precioPuesto(t); if (estado !== 'cruce' || p.tipo || comida < n) return false;
  guarda(); comida -= n; Object.assign(p, { tipo: t, ok: true, pago: n, dia: nNoche }); ponPuestos(); SND.play('saco'); pintaAlba(`Arrastra un zombie a ${t === 'torre' ? 'la torre' : 'el muro'}`); return true;
}
// Desmontar devuelve todo lo pagado si es de este amanecer; si no, la mitad
const devuelve = p => p.dia === nNoche ? p.pago : Math.floor(p.pago / 2);
function desmonta(p) { guarda(); libera(p); comida += devuelve(p); p.tipo = null; ponPuestos(); trasSacar(`${p.nombre}: sitio libre`); }
function saca(p) { guarda(); const n = p.en.R.nombre; libera(p); trasSacar(`${n} vuelve al corral`); }
function trasSacar(t) { rellena(); sitios(); etiquetas(); SND.play('cencerro'); pintaAlba(t); }
function libera(p) { const z = p.en; if (!z) return; p.en = z.p = null; z.st = 'corral'; z.x = CORRAL.x; z.z = CORRAL.z; }
function asigna(p, z) {   // el que estaba dentro vuelve al corral
  if (!p.tipo) { pintaAlba('Primero construye ahí una torre o un muro'); return false; }
  if (dentro().length < 2 && !p.en) { pintaAlba('Tiene que quedar al menos uno para la manada'); return false; }
  guarda(); libera(p); p.en = z; z.p = p; z.va = z.casa = false; z.st = 'puesto'; if (z.aro) z.aro.visible = false;
  rellena(); sitios(); etiquetas(); SND.play('cencerro'); pintaAlba(`${z.R.nombre}: ${PUESTOS[p.tipo].dice[z.R.puesto]}`); return true;
}
function golpeaMuro(p, n) {
  const z = p.en; z.vida -= n; polvo(p.x, p.z, 4, { color: 0x7a5a3a, vel: 3, y: 0.8 }); SND.play('golpe', 0.6); if (z.vida > 0) return;
  z.vida = 0; p.ok = false; z.st = 'descansa'; z.u.root.visible = false; ponPuestos(); polvo(p.x, p.z, 24, { color: 0x7a5a3a, vel: 7, sube: 5 }); SND.play('cae'); aviso(`Ha caído el muro: ${p.nombre}`, 2);
  if (z.R.puesto === 'carga') explota(p.x, p.z, 4.4, PUESTOS.muro.revienta * PUESTOS.fuerza[z.raza], 15, 'puesto');
}
// Tiro en arco: roca o carga
function tira(p, z, h, T) {
  const t = 0.75, m = new THREE.Mesh(...geoRoca()); m.scale.setScalar(z.R.puesto === 'carga' ? 0.45 : 0.8); if (z.R.puesto === 'carga') m.material = matCarga; scene.add(m);
  tiros.push({ m, x0: p.x, z0: p.z, x1: h.x + h.vx * t, z1: h.z + h.vz * t, t: 0, d: t, T, n: T.n * PUESTOS.fuerza[z.raza], carga: z.R.puesto === 'carga' });
}
const matCarga = new THREE.MeshLambertMaterial({ color: 0xb04a20, emissive: 0x8a2a00 });
function mueveTiros(dt) {
  for (let i = tiros.length - 1; i >= 0; i--) {
    const o = tiros[i], k = Math.min(1, (o.t += dt) / o.d); o.m.position.set(o.x0 + (o.x1 - o.x0) * k, (TORRE_Y + 1.2) * (1 - k) + Math.sin(k * Math.PI) * 1.8, o.z0 + (o.z1 - o.z0) * k); o.m.rotation.set(k * 9, k * 5, 0);
    if (k < 1) continue; scene.remove(o.m); tiros.splice(i, 1);
    if (o.carga) explota(o.x1, o.z1, o.T.r, o.n, 9, 'puesto'); else { enArea(o.x1, o.z1, o.T.r, o.n, 7, 'puesto'); polvo(o.x1, o.z1, 10); onda(o.x1, o.z1, o.T.r); SND.play('cae', 0.4); }
  }
}
function quitaTiros() { for (const o of tiros) scene.remove(o.m); tiros.length = 0; }
function muevePuestos(dt) {
  for (const p of puestos) {
    const z = p.en; if (!z || (p.tipo === 'muro' && !p.ok)) continue;
    const arriba = p.tipo === 'torre' ? TORRE_Y : 0, T = PUESTOS[p.tipo][z.R.puesto], n = T.n * PUESTOS.fuerza[z.raza]; let y = arriba; z.x = p.x; z.z = p.z;
    if (z.anim > 0) z.anim -= dt; else if (!p.salto) anima(z.u, 'Idle');
    if (p.salto) {   // el Corredor baja de un salto, golpea y vuelve arriba
      const s = p.salto, k = Math.min(1, (s.t += dt) / 0.4), q = s.vuelta ? 1 - k : k; if (!s.vuelta && vivo(s.h)) { s.x = s.h.x; s.z = s.h.z; }
      z.x = p.x + (s.x - p.x) * q; z.z = p.z + (s.z - p.z) * q; y = arriba * (1 - q) + Math.sin(k * Math.PI) * 1.6; z.ry = Math.atan2(s.x - p.x, s.z - p.z);
      if (k >= 1) { if (s.vuelta) { p.salto = null; } else { s.vuelta = true; s.t = 0; enArea(s.x, s.z, T.r, n, 7, 'puesto', { x: s.x - p.x, z: s.z - p.z }); onda(s.x, s.z, T.r); polvo(s.x, s.z, 8); SND.play('golpe'); } }
    } else if (estado === 'noche' && (p.cd -= dt) <= 0) {
      let b = null, bd = T.alcance; for (const h of humanos) if (vivo(h) && h.dentro) { const d = dist(h, p); if (d < bd) { bd = d; b = h; } }
      if (!b) p.cd = 0.15;
      else {
        p.cd = T.cada; z.ry = Math.atan2(b.x - p.x, b.z - p.z); anima(z.u, 'Punch', 1.3, true); z.anim = 0.5;
        if (p.tipo === 'torre') { if (z.R.puesto === 'salto') { p.salto = { h: b, t: 0, x: b.x, z: b.z }; anima(z.u, 'Jump_Idle', 1.5); } else if (z.R.puesto === 'acido') { escupitajos.push({ x: p.x, z: p.z, y: TORRE_Y + 1, h: b, n, t: 0, quien: 'puesto' }); SND.play('escupe'); } else tira(p, z, b, T); }
        else if (z.R.puesto === 'acido') { const a = z.ry; charco(p.x + Math.sin(a) * 1.7, p.z + Math.cos(a) * 1.7, { ...T, dps: n }, 'puesto'); SND.play('charco', 0.5); }
        else if (n) { for (const h of humanos) if (vivo(h) && dist(h, p) < T.alcance) dana(h, n, h.x - p.x, h.z - p.z, T.emp, 'puesto'); onda(p.x, p.z, T.alcance); SND.play('golpe', 0.7); }
      }
    }
    coloca(z, y); sombra(z.x, z.z, 0.5);
  }
}
