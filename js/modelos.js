// Carga de modelos, copias animadas y piezas que se les cuelgan (collar, vara, antorcha).
const MODELOS = {}, MATS = {};
const cargaModelos = names => Promise.all(names.map(n => new THREE.GLTFLoader().loadAsync(`models/${n}.glb`).then(g => { MODELOS[n] = g; })));
// Piel y ropa apagadas: se baja la saturación de la textura y se multiplica por el tinte de la raza
// marca: { c color, d dibujo, n cuántas }. Todos los zombies comparten programa; en los que no son raros el color es negro y no se ve
const latido = { value: 1 };
function apaga(m, sat, marca) {
  m.onBeforeCompile = s => { if (marca) {
    Object.assign(s.uniforms, { marcaC: { value: marca.c }, marcaD: { value: marca.d }, marcaN: { value: marca.n }, latido });
    s.vertexShader = 'varying vec3 vMarca;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMarca = position;');
    s.fragmentShader = 'varying vec3 vMarca; uniform vec3 marcaC; uniform float marcaD, marcaN, latido;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec3 q = vMarca; float o = marcaD < 0.5 ? sin(q.y * marcaN + sin(q.x * 9.0)) : marcaD < 1.5 ? sin(q.x * marcaN + sin(q.y * 8.0) * 1.5) : marcaD < 2.5 ? 1.6 * sin(q.x * marcaN) * sin(q.y * marcaN) * cos(q.z * marcaN * 0.5) : sin(q.y * marcaN + abs(fract(q.x * 5.0) - 0.5) * 9.0);
      totalEmissiveRadiance += marcaC * smoothstep(0.55, 0.8, o) * latido;`);
  }
  s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb / max(diffuse, vec3(0.01)), vec3(0.3, 0.6, 0.1))) * diffuse, diffuseColor.rgb, ${sat.toFixed(2)});`); };
  m.customProgramCacheKey = () => 'apaga' + sat + !!marca;
}
function creaCuerpo(modelo, tinte, sat, brillo, marca) {
  const root = new THREE.Group(), g = MODELOS[modelo], m = THREE.SkeletonUtils.clone(g.scene); root.add(m);
  const mat = new THREE.MeshLambertMaterial({ color: tinte, emissive: brillo || 0, skinning: true }); apaga(mat, sat, marca);
  let arma = null;   // las armas no llevan huesos y no pueden compartir material con el cuerpo
  m.traverse(o => { if (o.isMesh) { mat.map = o.material.map; if (o.geometry.attributes.color) mat.vertexColors = true; o.material = o.isSkinnedMesh ? mat : arma = arma || new THREE.MeshLambertMaterial({ color: 0x8a8a8a, map: o.material.map }); o.frustumCulled = false; } });
  const mix = new THREE.AnimationMixer(m), acc = {};
  for (const c of g.animations) acc[c.name] = mix.clipAction(c);
  return { root, m, mat, mix, acc, act: null, hueso: n => m.getObjectByName(n) };
}
function anima(u, n, vel = 1, una = false) {
  if (u.ex) u.ex.forEach((e, i) => anima(e, n, vel * (0.92 + i * 0.17), una));
  const a = u.acc[n]; if (!a) return; a.timeScale = vel;
  if (u.act === a && !una) return;
  a.reset(); a.setLoop(una ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = una; a.play();
  if (u.act && u.act !== a) a.crossFadeFrom(u.act, 0.12, false);
  u.act = a;
}
// Cuelga un objeto de un hueso dándole posición y giro en el espacio del modelo
function cuelga(u, hueso, obj, y, z = 0, x = 0) {
  u.mix.update(0.01); u.root.updateMatrixWorld(true);
  const b = u.hueso(hueso), p = b.getWorldPosition(new THREE.Vector3());
  obj.position.set(p.x + x, p.y + y, p.z + z); u.root.worldToLocal(obj.position); u.root.add(obj); obj.updateMatrixWorld(true); b.attach(obj);
}
// Un accesorio en una sola malla, con el color en los vértices
const PIEZA = {};
function pieza(n, tinte = 0xffffff) {
  if (PIEZA[n + tinte]) return PIEZA[n + tinte]; const pos = [], nor = [], col = [], t = new THREE.Color(tinte);
  for (const [g, m] of piezas(n)) {   // vértice a vértice: los .glb guardan posición y normal entrelazadas
    const c = m.color.clone().multiplyScalar(1.5).multiply(t), a = g.attributes, N = g.index ? g.index.count : a.position.count;
    for (let i = 0; i < N; i++) { const v = g.index ? g.index.getX(i) : i; for (const [d, q] of [[pos, a.position], [nor, a.normal]]) d.push(q.getX(v), q.getY(v), q.getZ(v)); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
  g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, 0, -(b.min.z + b.max.z) / 2); return PIEZA[n + tinte] = g;
}
// Lo que llevan al subir de nivel: hombreras en el 2 y, además, estandarte en el 3
const GALA = { hinchado: [['hombreras', 'Torso', 0.42, [0, 0.42, 0], [0, 0, 0]], ['bandera', 'Torso', 0.34, [0, 0.1, -0.42], [-0.15, 0, 0]]], corredor: [['hombreras', 'Torso', 0.44, [0, 0.42, 0], [0, 0, 0]], ['bandera', 'Torso', 0.34, [0, 0.1, -0.3], [-0.15, 0, 0]]] }; GALA.brazo = GALA.hinchado;
function creaZombie(raza, solo, nivel = 1, rara = false) {
  const R = datosDe(raza, nivel, rara), [mc, md, mn] = rara ? MARCAS[raza] : [0, 0, 1], u = creaCuerpo(R.modelo, R.tinte, 0.55, rara ? 0 : R.brillo, { c: new THREE.Color(mc), d: md, n: mn });
  if (rara) u.mat.color.multiplyScalar(0.6);   // la piel se apaga para que manden las marcas
  if (R.grupo && !solo) { u.ex = CASA.map(([x, z]) => { const e = creaZombie(raza, true, nivel, rara); e.root.position.set(x, 0, z); u.root.add(e.root); return e; }); const mix = u.mix; u.mix = { update: dt => { mix.update(dt); u.ex.forEach(e => e.mix.update(dt)); } }; }
  anima(u, 'Idle');
  // collar con cencerro
  const col = new THREE.Group(), cuero = MATS.cuero = MATS.cuero || new THREE.MeshLambertMaterial({ color: 0x7a2a1c }), laton = MATS.laton = MATS.laton || new THREE.MeshLambertMaterial({ color: 0xe0b04a, emissive: 0x3a2400 });
  const aro = new THREE.Mesh(new THREE.TorusGeometry(R.modelo === 'corredor' ? 0.2 : 0.33, 0.045, 5, 14), cuero); aro.rotation.x = Math.PI / 2 + 0.25;
  const cen = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.16, 6), laton); cen.position.set(0, -0.14, R.modelo === 'corredor' ? 0.22 : 0.36);
  col.add(aro, cen); cuelga(u, 'Neck', col, 0.02);
  for (const [n, hueso, s, [x, y, z], giro, tinte] of [...R.piezas || [], ...(solo ? [] : GALA[R.modelo].slice(0, nivel - 1))]) { const o = new THREE.Mesh(pieza(n, tinte), MATS.pieza = MATS.pieza || new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); o.scale.setScalar(s); o.rotation.set(...giro); cuelga(u, hueso, o, y, z, x); }
  if (R.llama) { const l = new THREE.Sprite(MATS.llama = MATS.llama || new THREE.SpriteMaterial({ map: texHalo(), color: 0xffa040, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); l.scale.setScalar(1.5); cuelga(u, R.llama[0], l, R.llama[1]); }
  if (rara && !solo) { const l = new THREE.Mesh(geoSuelo, MATS['luz' + raza] = MATS['luz' + raza] || new THREE.MeshBasicMaterial({ map: texHalo(), color: mc, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); l.userData.luz = true; l.position.y = 0.05; l.scale.setScalar(4.2); u.root.add(l); }
  u.huesos = Object.entries(R.huesos).map(([n, k]) => [u.hueso(n), k]);
  u.m.scale.set(R.escala[0], R.escala[1], R.escala[0]);
  return u;
}
// La silueta de cada raza: se aplica después de la animación
function proporciones(u) { if (u.ex) u.ex.forEach(proporciones); for (const [h, k] of u.huesos) h.scale.setScalar(k); }
const geoLaser = new THREE.BoxGeometry(1, 0.05, 1).translate(0, 0, 0.5);
const geoSuelo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
function creaHumano(tipo) {
  const H = HUMANOS[tipo], u = creaCuerpo(H.modelo, H.tinte || 0xc4c8d0, H.jefe ? 0.8 : 0.5, H.brillo); if (H.escala) u.m.scale.setScalar(H.escala); anima(u, H.anda || 'Run');
  const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color: H.luz, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); luz.scale.setScalar(tipo === 'piromano' ? 2.6 : 2);
  if (tipo === 'piromano') { const t = MODELOS.antorcha.scene.clone(); t.scale.setScalar(0.34); t.traverse(o => { if (o.isMesh) o.material = new THREE.MeshLambertMaterial({ color: o.material.color, emissive: /Fire|Yellow/.test(o.material.name) ? 0xff6a10 : 0 }); }); cuelga(u, 'Middle1R', t, -0.1); luz.position.y = 2.9; t.add(luz); luz.scale.setScalar(7); }
  else { luz.position.set(0.3, 0.9, 0.5); u.root.add(luz); if (tipo === 'secuestrador') luz.scale.setScalar(2.8); }
  if (tipo === 'bruto') {   // el escudo va fijo delante del cuerpo
    for (const [g, m] of piezas('escudo')) { const e = new THREE.Mesh(g, m); e.scale.set(0.72, 0.68, 0.72); e.position.set(0.05, 1.05, 0.95); u.root.add(e); } luz.position.set(0.7, 2, 0.6); luz.scale.setScalar(3);
  }
  if (tipo === 'cazador') { u.laser = new THREE.Mesh(geoLaser, new THREE.MeshBasicMaterial({ color: 0xff2a20, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); u.laser.position.y = 0.75; u.laser.visible = false; u.root.add(u.laser); }
  if (H.jefe) { luz.position.set(0.6, 1.5, 0.5); luz.scale.setScalar(2.6); }
  if (tipo === 'coleccionista') {   // el farol cuelga siempre a plomo de la mano; las jaulas, del cinturón
    const hierro = new THREE.MeshLambertMaterial({ color: 0x4a4450, emissive: 0x120a1c }), brasa = new THREE.MeshBasicMaterial({ color: 0xc890ff }), mano = u.hueso('Middle1L'), f = new THREE.Group(), mix = u.mix; anima(u, 'Idle');
    const saca = (n, y) => { const o = MODELOS[n].scene.clone(); o.position.y = y; o.traverse(q => { if (q.isMesh) q.material = /Glass|Light$/.test(q.material.name) ? brasa : hierro; }); return o; }, halo = (s, c = 0xa050ff) => { const l = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color: c, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); l.scale.setScalar(s); return l; };
    f.add(saca('farol', -1.1)); f.scale.setScalar(2.6); luz.position.set(0, -0.1, 0); luz.scale.setScalar(1); f.add(luz); u.root.add(f);
    u.mix = { update: dt => { mix.update(dt); mano.updateWorldMatrix(true, false); f.position.setFromMatrixPosition(mano.matrixWorld); u.root.worldToLocal(f.position); } };
    for (const [x, z, y, c] of [[-0.3, 0.06, 0.24, 0x7dff9a], [0.32, 0.02, 0.2, 0xffb050], [-0.02, 0.3, 0.16, 0x70b8ff], [-0.06, -0.3, 0.2, 0xff70c0]]) { const j = new THREE.Group(), l = halo(1.3, c), b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), new THREE.MeshBasicMaterial({ color: c })); l.position.y = b.position.y = -0.95; j.add(saca('jaula', 0), b, l); j.scale.setScalar(0.3); cuelga(u, 'Hips', j, y, z, x); }
  }
  // su luz también tiñe el suelo, para verlos venir en lo oscuro
  const suelo = new THREE.Mesh(geoSuelo, new THREE.MeshBasicMaterial({ map: texHalo(), color: H.luz, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); suelo.position.y = 0.05; suelo.scale.setScalar(6.5); u.root.add(suelo);
  return u;
}
function creaPastor() {
  const u = creaCuerpo('pastor', 0xffffff, 0.8, 0x1a1008); anima(u, 'Idle');
  const vara = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.9, 6), new THREE.MeshLambertMaterial({ color: 0x9a6a3a }));
  vara.rotation.x = 0.25; cuelga(u, 'Middle1R', vara, 0.25); return u;
}
let _halo; function texHalo() {
  if (_halo) return _halo; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return _halo = new THREE.CanvasTexture(c);
}
// Los huecos del álbum: las 14 razas y las 10 raras, que llevan un asterisco
const HUECOS_ALBUM = [...Object.keys(RAZAS), ...Object.keys(RAZAS).filter(k => MARCAS[k]).map(k => k + '*')], clave = z => z.raza + (z.rara ? '*' : '');
const galon = z => z.nivel > 1 ? `<em class="galon">${'I'.repeat(z.nivel)}</em>` : '';
// Retratos para los botones: cada raza dibujada una vez con el propio juego
const RETRATO = {}, SILUETA = {};   // silueta: la misma raza en negro, para no destripar el cruce
const matSombra = new THREE.MeshBasicMaterial({ color: 0x070a0e, skinning: true, fog: false }), matNegro = new THREE.MeshBasicMaterial({ color: 0x070a0e, fog: false });
function enNegro(u, si) { u.root.traverse(o => { if (o.isSprite || o.userData.luz) o.visible = !si; else if (o.isMesh) { if (si) { o.userData.mat = o.material; o.material = o.isSkinnedMesh ? matSombra : matNegro; } else if (o.userData.mat) { o.material = o.userData.mat; o.userData.mat = null; } } }); }
function haceRetratos() {
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 20), d = new THREE.DirectionalLight(0xffd9a0, 0.9); d.position.set(2, 3, 4);
  const noche = new THREE.Color(0x26313a), luz = new THREE.Color(0xd9b06a); s.add(new THREE.HemisphereLight(0xb8cce8, 0x303030, 0.9), d);
  renderer.setPixelRatio(1); renderer.setSize(144, 144, false);
  for (const k of HUECOS_ALBUM) {
    const raza = k.replace('*', ''), u = creaZombie(raza, false, 1, k !== raza), q = RAZAS[raza].marco || 1; u.mix.update(0.3); proporciones(u); u.root.rotation.y = 0.35; s.add(u.root); cam.position.set(0, 1.4 * q, 3.5 * q); cam.lookAt(0, 0.95 * q, 0);
    s.background = noche; renderer.render(s, cam); RETRATO[k] = canvas.toDataURL('image/jpeg', 0.85);
    enNegro(u, true); s.background = luz; renderer.render(s, cam); SILUETA[k] = canvas.toDataURL('image/jpeg', 0.85); s.remove(u.root);
  }
}
