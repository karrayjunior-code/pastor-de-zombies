// Polvo, ondas, charcos, sombras, arco de lanzamiento, temblor y pausa de impacto.
const FXN = 220, trozos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.85 }), FXN), pts = [];
trozos.frustumCulled = false; scene.add(trozos);
{ const c = new THREE.Color(1, 1, 1); for (let i = 0; i < FXN; i++) { pts.push({ t: 0, d: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, g: 0 }); trozos.setColorAt(i, c); } }
let ptI = 0, temblor = 0, freno = 0; const _c = new THREE.Color();
function polvo(x, z, n, { color = 0x8d8272, vel = 5, sube = 2.5, s = 0.28, dur = 0.7, g = 6, y = 0.2 } = {}) {
  for (let i = 0; i < n * Q.part; i++) {
    const a = rand(0, 6.283), v = vel * rand(0.4, 1), p = pts[ptI]; Object.assign(p, { t: dur * rand(0.6, 1), d: dur, x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: sube * rand(0.3, 1.2), s: s * rand(0.6, 1.3), g });
    trozos.setColorAt(ptI, _c.setHex(color).multiplyScalar(rand(0.8, 1.15))); ptI = (ptI + 1) % FXN;
  }
  trozos.instanceColor.needsUpdate = true;
}
// Ondas y charcos: discos planos en el suelo
const discos = [];
const geoOnda = new THREE.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2), geoDisco = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
function disco(geo, x, z, color, op) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false })); m.position.set(x, 0.06, z); scene.add(m); return m; }
function onda(x, z, r, color = 0xe8dcc0) { discos.push({ m: disco(geoOnda, x, z, color, 0.8), t: 0, d: 0.38, r, tipo: 'onda' }); }
// de: quien deja un rastro; sus charcos no se suman entre sí
function charco(x, z, R, quien = 'lanzar', de = null) { const m = disco(geoDisco, x, z, quien === 'fantasma' ? 0x7a4aff : 0xa8c832, 0.55); discos.push({ m, t: 0, d: R.charco, r: R.radio, tipo: 'charco', R, quien, de, x, z, burb: 0 }); }
function golpeSeco(fuerza) { temblor = Math.max(temblor, 0.16 * fuerza); freno = Math.max(freno, 0.055 * fuerza); }

// Sombras redondas bajo cada cuerpo
const SOMN = 60, sombras = new THREE.InstancedMesh(geoDisco, new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.38, depthWrite: false }), SOMN); sombras.frustumCulled = false; scene.add(sombras); let somI = 0;
function sombra(x, z, r) { if (somI < SOMN) sombras.setMatrixAt(somI++, mat4(x, z, 0, r, 1, 0.045)); }

// Arco de puntos y marca donde va a caer
const ARCN = 18, arco = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.9, fog: false }), ARCN); arco.frustumCulled = false; scene.add(arco);
const marca = new THREE.Group(), marcaAro = disco(geoOnda, 0, 0, 0xffd890, 0.85), marcaSombra = disco(geoDisco, 0, 0, 0x000000, 0.42); marca.add(marcaSombra, marcaAro); scene.add(marca);
const elegido = disco(geoOnda, 0, 0, 0xffc060, 0.8);
const alturaArco = (k, d) => 1.7 * (1 - k) + Math.sin(k * Math.PI) * (LANZAR.alto + d * LANZAR.altoDist);
function pintaArco(x0, z0, x1, z1, radio, listo) {
  const d = Math.hypot(x1 - x0, z1 - z0); arco.visible = marca.visible = true;
  for (let i = 0; i < ARCN; i++) { const k = (i + (reloj * 2.2) % 1) / ARCN; arco.setMatrixAt(i, mat4(x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, 0, 0.6 + k * 0.7, 0.6 + k * 0.7, alturaArco(k, d))); }
  arco.instanceMatrix.needsUpdate = true; arco.material.opacity = listo ? 0.9 : 0.25; marcaAro.material.opacity = listo ? 0.85 : 0.25;
  marca.position.set(x1, 0.02, z1); marcaAro.scale.setScalar(radio); marcaSombra.scale.setScalar(0.75);
}
// Monedas de los humanos: saltan, rebotan y se van solas con el pastor. Una sola malla para todas; sin monedas en el aire no cuesta nada
const MONN = 40, monedero = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xe89a18, emissive: 0x6e3c00 }), MONN), volando = []; monedero.count = 0; monedero.frustumCulled = false; scene.add(monedero);
const pintaMonedas = () => { $('monN').textContent = deHumanos - volando.length; };   // el contador sube al llegar cada una
function saltaMonedas(x, z, n) {
  for (let i = 0; i < n && volando.length < MONN; i++) { const a = rand(0, 6.283), v = n > 2 ? rand(2, 6) : rand(1, 2.5); volando.push({ x, z, y: 0.9, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rand(5, 8), t: 0, va: 0.85 + i * 0.04, toca: 0 }); }   // las que no caben cuentan ya
  pintaMonedas();
}
function quitaMonedas() { volando.length = monedero.count = 0; pintaMonedas(); }
function mueveMonedas(dt) {
  monedero.count = volando.length; if (!volando.length) return;
  for (let i = volando.length - 1; i >= 0; i--) {
    const m = volando[i]; m.t += dt;
    if (m.t < m.va) { m.vy -= 20 * dt; m.x += m.vx * dt; m.z += m.vz * dt; m.y += m.vy * dt; if (m.y < 0.28 && m.vy < 0) { m.y = 0.28; m.vy *= -0.5; m.vx *= 0.6; m.vz *= 0.6; if (!m.toca++) SND.play('tintineo'); } continue; }
    const dx = P.x - m.x, dz = P.z - m.z, d = Math.hypot(dx, dz), q = (5 + (m.t - m.va) * 32) * dt;
    if (d < q + 0.4) { volando.splice(i, 1); pintaMonedas(); SND.play('moneda'); } else { m.x += dx / d * q; m.z += dz / d * q; m.y += (1 - m.y) * Math.min(1, 6 * dt); }
  }
  monedero.count = volando.length; volando.forEach((m, i) => monedero.setMatrixAt(i, mat4(m.x, m.z, m.t * 9, 1, 1, m.y))); monedero.instanceMatrix.needsUpdate = true;
}
function mueveEfectos(dt) {
  for (let i = 0; i < FXN; i++) { const p = pts[i]; if (p.t <= 0 && p.fuera) continue; p.fuera = p.t <= 0; if (p.t > 0) { p.t -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y = Math.max(0.08, p.y + p.vy * dt); p.vx *= 1 - 2.5 * dt; p.vz *= 1 - 2.5 * dt; } const s = p.t > 0 ? p.s * Math.min(1, p.t / p.d * 2) : 0; trozos.setMatrixAt(i, mat4(p.x, p.z, p.t * 5, s, s, p.y)); }
  trozos.instanceMatrix.needsUpdate = true;
  for (let i = discos.length - 1; i >= 0; i--) {
    const o = discos[i], k = (o.t += dt) / o.d;
    if (k >= 1) { scene.remove(o.m); o.m.material.dispose(); discos.splice(i, 1); continue; }
    if (o.tipo === 'onda') { o.m.scale.setScalar(o.r * (0.2 + 0.8 * Math.sqrt(k))); o.m.material.opacity = 0.8 * (1 - k); }
    else {
      o.m.scale.setScalar(o.r * Math.min(1, o.t * 6) * (1 + Math.sin(o.t * 5) * 0.02)); o.m.material.opacity = 0.55 * Math.min(1, (1 - k) * 4);
      if ((o.burb -= dt) <= 0) { o.burb = 0.12; const a = rand(0, 6.28), r = o.r * Math.sqrt(Math.random()); polvo(o.x + Math.cos(a) * r, o.z + Math.sin(a) * r, 1, { color: o.quien === 'fantasma' ? 0x9a8aff : 0xc6e04a, vel: 0.2, sube: 1.6, s: 0.12, g: 2 }); }
    }
  }
  temblor = Math.max(0, temblor - dt * 0.7); destello.intensity = Math.max(0, destello.intensity - dt * 14);
}
