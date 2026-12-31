// Carga de modelos, copias animadas y piezas que se les cuelgan (collar, vara, antorcha).
const MODELOS = {}, MATS = {};
const cargaModelos = names => Promise.all(names.map(n => new THREE.GLTFLoader().loadAsync(`models/${n}.glb`).then(g => { MODELOS[n] = g; })));
// Piel y ropa apagadas: se baja la saturación de la textura y se multiplica por el tinte de la raza
function apaga(m, sat) {
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb / max(diffuse, vec3(0.01)), vec3(0.3, 0.6, 0.1))) * diffuse, diffuseColor.rgb, ${sat.toFixed(2)});`); };
  m.customProgramCacheKey = () => 'apaga' + sat;
}
function creaCuerpo(modelo, tinte, sat, brillo) {
  const root = new THREE.Group(), g = MODELOS[modelo], m = THREE.SkeletonUtils.clone(g.scene); root.add(m);
  const mat = new THREE.MeshLambertMaterial({ color: tinte, emissive: brillo || 0, skinning: true }); apaga(mat, sat);
  let arma = null;   // las armas no llevan huesos y no pueden compartir material con el cuerpo
  m.traverse(o => { if (o.isMesh) { mat.map = o.material.map; o.material = o.isSkinnedMesh ? mat : arma = arma || new THREE.MeshLambertMaterial({ color: 0x8a8a8a, map: o.material.map }); o.frustumCulled = false; } });
  const mix = new THREE.AnimationMixer(m), acc = {};
  for (const c of g.animations) acc[c.name] = mix.clipAction(c);
  return { root, m, mat, mix, acc, act: null, hueso: n => m.getObjectByName(n) };
}
function anima(u, n, vel = 1, una = false) {
  const a = u.acc[n]; if (!a) return; a.timeScale = vel;
  if (u.act === a && !una) return;
  a.reset(); a.setLoop(una ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = una; a.play();
  if (u.act && u.act !== a) a.crossFadeFrom(u.act, 0.12, false);
  u.act = a;
}
// Cuelga un objeto de un hueso dándole posición y giro en el espacio del modelo
function cuelga(u, hueso, obj, y, z = 0) {
  u.mix.update(0.01); u.root.updateMatrixWorld(true);
  const b = u.hueso(hueso), p = b.getWorldPosition(new THREE.Vector3());
  obj.position.set(p.x, p.y + y, p.z + z); u.root.worldToLocal(obj.position); u.root.add(obj); obj.updateMatrixWorld(true); b.attach(obj);
}
function creaZombie(raza) {
  const R = RAZAS[raza], u = creaCuerpo(R.modelo, R.tinte, 0.55, R.brillo);
  anima(u, 'Idle');
  // collar con cencerro
  const col = new THREE.Group(), cuero = MATS.cuero = MATS.cuero || new THREE.MeshLambertMaterial({ color: 0x7a2a1c }), laton = MATS.laton = MATS.laton || new THREE.MeshLambertMaterial({ color: 0xe0b04a, emissive: 0x3a2400 });
  const aro = new THREE.Mesh(new THREE.TorusGeometry(R.modelo === 'corredor' ? 0.2 : 0.33, 0.045, 5, 14), cuero); aro.rotation.x = Math.PI / 2 + 0.25;
  const cen = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.16, 6), laton); cen.position.set(0, -0.14, R.modelo === 'corredor' ? 0.22 : 0.36);
  col.add(aro, cen); cuelga(u, 'Neck', col, 0.02);
  u.huesos = Object.entries(R.huesos).map(([n, k]) => [u.hueso(n), k]);
  u.m.scale.set(R.escala[0], R.escala[1], R.escala[0]);
  return u;
}
// La silueta de cada raza: se aplica después de la animación
function proporciones(u) { for (const [h, k] of u.huesos) h.scale.setScalar(k); }
const geoLaser = new THREE.BoxGeometry(1, 0.05, 1).translate(0, 0, 0.5);
const geoSuelo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
function creaHumano(tipo) {
  const H = HUMANOS[tipo], u = creaCuerpo(H.modelo, H.tinte || 0xc4c8d0, 0.5); if (H.escala) u.m.scale.setScalar(H.escala); anima(u, H.anda || 'Run');
  const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color: H.luz, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); luz.scale.setScalar(tipo === 'piromano' ? 2.6 : 2);
  if (tipo === 'piromano') { const t = MODELOS.antorcha.scene.clone(); t.scale.setScalar(0.34); t.traverse(o => { if (o.isMesh) o.material = new THREE.MeshLambertMaterial({ color: o.material.color, emissive: /Fire|Yellow/.test(o.material.name) ? 0xff6a10 : 0 }); }); cuelga(u, 'Middle1R', t, -0.1); luz.position.y = 2.9; t.add(luz); luz.scale.setScalar(7); }
  else { luz.position.set(0.3, 0.9, 0.5); u.root.add(luz); if (tipo === 'secuestrador') luz.scale.setScalar(2.8); }
  if (tipo === 'bruto') {   // el escudo va fijo delante del cuerpo
    for (const [g, m] of piezas('escudo')) { const e = new THREE.Mesh(g, m); e.scale.set(0.72, 0.68, 0.72); e.position.set(0.05, 1.05, 0.95); u.root.add(e); } luz.position.set(0.7, 2, 0.6); luz.scale.setScalar(3);
  }
  if (tipo === 'cazador') { u.laser = new THREE.Mesh(geoLaser, new THREE.MeshBasicMaterial({ color: 0xff2a20, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); u.laser.position.y = 0.75; u.laser.visible = false; u.root.add(u.laser); }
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
// Retratos para los botones: cada raza dibujada una vez con el propio juego
const RETRATO = {};
function haceRetratos() {
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 20), d = new THREE.DirectionalLight(0xffd9a0, 0.9); d.position.set(2, 3, 4);
  s.background = new THREE.Color(0x26313a); s.add(new THREE.HemisphereLight(0xb8cce8, 0x303030, 0.9), d);
  renderer.setPixelRatio(1); renderer.setSize(144, 144, false);
  for (const k in RAZAS) { const u = creaZombie(k); u.mix.update(0.3); proporciones(u); u.root.rotation.y = 0.35; s.add(u.root); cam.position.set(0, 1.4, 3.5); cam.lookAt(0, 0.95, 0); renderer.render(s, cam); RETRATO[k] = canvas.toDataURL('image/jpeg', 0.85); s.remove(u.root); }
}
