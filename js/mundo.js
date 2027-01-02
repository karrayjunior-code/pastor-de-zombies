// La granja: suelo, granero, silo, corral, cercas con huecos, maíz, árboles y niebla baja.
const LIM = 17.4, CERCA = 18, CORRAL = { x: -10, z: 5, r: 3.6 }, GRAN = { x: 1, z: -10, r: 5.1 };
// q: qué le pasa a la camioneta del Capataz al chocar; sin nada, queda aturdida
const OBST = [{ x: GRAN.x, z: GRAN.z, r: GRAN.r, q: 'granero' }, { x: 8.6, z: -12.6, r: 2.2 }, { x: CORRAL.x, z: CORRAL.z, r: CORRAL.r + 0.6 }, { x: 8.5, z: 8.5, r: 0.9, q: 'frena' }, { x: 10, z: 9.6, r: 0.9, q: 'frena' }];
const HUECOS = [];   // por aquí entran y salen los humanos
for (const s of [-1, 1]) for (const k of [-9, 9]) HUECOS.push({ x: k, z: s * CERCA, nx: 0, nz: s }, { x: s * CERCA, z: k, nx: s, nz: 0 });
const nieblas = [];
function lambert(src, dobles) { const m = new THREE.MeshLambertMaterial({ color: src.color.clone().multiplyScalar(0.62), side: dobles ? THREE.DoubleSide : THREE.FrontSide }); return m; }
function piezas(n) { const r = []; MODELOS[n].scene.updateMatrixWorld(true); MODELOS[n].scene.traverse(o => { if (o.isMesh) { const g = o.geometry.clone().applyMatrix4(o.matrixWorld); if (!g.attributes.normal) g.computeVertexNormals(); r.push([g, lambert(o.material, n === 'maiz')]); } }); return r; }
function instancias(n, mats) { for (const [g, m] of piezas(n)) { const im = new THREE.InstancedMesh(g, m, mats.length); mats.forEach((x, i) => im.setMatrixAt(i, x)); im.frustumCulled = false; scene.add(im); } }
const _o = new THREE.Object3D();
const mat4 = (x, z, ry, s = 1, sy = s, y = 0) => { _o.position.set(x, y, z); _o.rotation.set(0, ry, 0); _o.scale.set(s, sy, s); _o.updateMatrix(); return _o.matrix.clone(); };

function creaMundo() {
  // suelo de triángulos sueltos con color por zonas: hierba apagada, tierra pisada y surcos
  const g = new THREE.PlaneGeometry(76, 76, 60, 60).toNonIndexed(); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), hierba = new THREE.Color(0x0c1214), tierra = new THREE.Color(0x17130e), surco = new THREE.Color(0x090b0a);
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, r = Math.max(Math.abs(x), Math.abs(z));
    const pisa = clamp(1.25 - Math.min(Math.hypot(x - 1, z + 1) / 7.5, Math.hypot(x - CORRAL.x, z - CORRAL.z) / 5), 0, 1);
    c.copy(hierba).lerp(tierra, pisa); if (r > CERCA) c.copy(surco); c.multiplyScalar(rand(0.86, 1.12)); for (let j = 0; j < 3; j++) c.toArray(col, (i + j) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })));

  instancias('granero', [mat4(GRAN.x, GRAN.z, 0.0, 1.12)]); instancias('silo', [mat4(8.6, -12.6, 0.6, 0.95)]);
  instancias('paja', [mat4(8.5, 8.5, 0.4, 9), mat4(10, 9.6, 1.4, 8), mat4(12.6, -7.2, 1, 7), mat4(-12.2, 6.8, 2, 6)]);
  luzGranero.position.set(GRAN.x, 3.6, GRAN.z + 6.4);
  // ventanas encendidas: lo cálido es del jugador
  const vm = new THREE.MeshBasicMaterial({ color: 0xffb85a }), halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color: 0xff9a3c, blending: THREE.AdditiveBlending, depthWrite: false }));
  const v = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), vm); v.position.set(GRAN.x, 4.5, GRAN.z + 4.2); scene.add(v); halo.scale.setScalar(3.6); halo.position.set(GRAN.x, 3.5, GRAN.z + 4.9); scene.add(halo);

  const vallas = [];
  for (const s of [-1, 1]) for (const k of [-15, -3, 3, 15]) vallas.push(mat4(k, s * CERCA, 0), mat4(s * CERCA, k, Math.PI / 2));
  const L = CORRAL.r; for (const [x, z, r] of [[0, -L, 0], [0, L, 0], [-L, 0, Math.PI / 2], [L, 0, Math.PI / 2]]) vallas.push(mat4(CORRAL.x + x, CORRAL.z + z, r, 1.22, 0.9));
  instancias('valla', vallas);

  const maiz = [], arbol = [];
  for (let f = 0; f < 3; f++) for (let k = -CERCA - f * 1.5; k <= CERCA + f * 1.5; k += 1.35 + f * 0.25) for (const s of [-1, 1]) for (const lado of [0, 1]) {
    if (Math.abs(Math.abs(k) - 9) < 1.7) continue;   // pasillos de los huecos
    const a = k + rand(-0.3, 0.3), b = s * (CERCA + 1.4 + f * 1.5 + rand(-0.3, 0.3)); maiz.push(mat4(lado ? a : b, lado ? b : a, rand(0, 6), rand(1.2, 1.5), rand(1.15, 1.6)));
  }
  instancias('maiz', maiz);
  for (const [x, z] of [[-15.5, -14.5], [15.6, -4], [14.5, 14.5], [-14.6, 14.8]]) { arbol.push(mat4(x, z, rand(0, 6), 2.1)); OBST.push({ x, z, r: 0.6 }); }
  instancias('arbol', arbol);

  // niebla baja: velos horizontales que se mueven despacio
  const nm = new THREE.MeshBasicMaterial({ map: texHalo(), color: 0x7d95b2, transparent: true, opacity: 0.17, depthWrite: false });
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), nm); m.rotation.x = -Math.PI / 2; m.scale.set(rand(12, 20), rand(8, 14), 1); m.position.set(rand(-20, 20), rand(0.4, 1.1), rand(-20, 20)); m.userData.v = rand(0.3, 0.8); scene.add(m); nieblas.push(m); }
}
function mueveNiebla(dt) { for (const m of nieblas) { m.visible = !!Q.niebla; m.position.x += m.userData.v * dt; if (m.position.x > 26) m.position.x = -26; } }
// Sacos de comida: están en el montón, los lleva un ladrón, han caído al suelo o se han perdido
const sacos = [];
function creaSacos() {
  const [[g, m]] = piezas('saco'); m.color.setHex(0x5a4526);
  for (let i = 0; i < SACOS.n; i++) { const s = { ix: SACOS.x - 1 + [-0.55, 0.55, 0][i % 3], iz: SACOS.z + (i % 3 === 2 ? 0.75 : 0), iy: i > 2 ? 0.36 : 0, m: new THREE.Mesh(g, m) }; s.m.scale.setScalar(6.5); scene.add(s.m); sacos.push(s); guardaSaco(s); }
}
function guardaSaco(s) { s.st = 'monton'; s.x = s.ix; s.z = s.iz; s.m.visible = true; s.m.position.set(s.ix, s.iy, s.iz); s.m.rotation.set(0, s.ix * 3 + s.iy, 0); }
// Saca un cuerpo de los obstáculos; al empujar en círculo los rodea sin buscar caminos
function choca(o, r) { for (const b of OBST) { const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz) || 0.01, m = b.r + r; if (d < m) { const k = (m - d); o.x += dx / d * k - dz / d * k * 0.6; o.z += dz / d * k + dx / d * k * 0.6; } } }
