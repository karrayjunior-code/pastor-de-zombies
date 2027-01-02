// Cámara, bucle y arranque.
const CAM = { giro: 0.55, modo: 'pastor', x: 0, z: 0, d: 1, ox: 0, oy: 0, enc: null, falta: true };   // enc: encuadre del corral; falta: hay que volver a medirlo
function mueveCamara(dt) {
  if ((CAM.modo === 'corral' || CAM.modo === 'foto') && CAM.falta) encuadra();
  const fijo = { corral: CORRAL, granero: GRAN, foto: FOTO, inicio: FOTO, jefe }[CAM.modo], enc = (CAM.modo === 'corral' || CAM.modo === 'foto') && CAM.enc, D = enc ? enc.d : CAM.modo === 'jefe' ? 0.62 : 1, k = 1 - Math.exp(-dt * (escena ? 6 : fijo ? 3 : 7));
  const tx = fijo ? fijo.x : P.x * 0.96 + (tactil ? 0 : (apunta.x - P.x) * 0.12), tz = fijo ? fijo.z : P.z * 0.96 + (tactil ? 0 : (apunta.z - P.z) * 0.12);
  CAM.x += (tx - CAM.x) * k; CAM.z += (tz - CAM.z) * k; CAM.d += (D - CAM.d) * k; CAM.ox += ((enc ? enc.x : 0) - CAM.ox) * k; CAM.oy += ((enc ? enc.y : 0) - CAM.oy) * k;
  const r = 13.5 * CAM.d, h = 18 * CAM.d, tb = temblor * temblor * 9; camera.position.set(CAM.x + Math.sin(CAM.giro) * r + rand(-tb, tb), h + rand(-tb, tb), CAM.z + Math.cos(CAM.giro) * r + rand(-tb, tb));
  camera.lookAt(CAM.x, 0.6, CAM.z); camera.updateMatrixWorld();
  if (Math.abs(CAM.ox) + Math.abs(CAM.oy) > 0.5) camera.setViewOffset(innerWidth, innerHeight, CAM.ox, CAM.oy, innerWidth, innerHeight); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
}
// Mete el corral, o la cría que nace, en el hueco que dejan los paneles: mide el hueco y busca distancia y desplazamiento
function encuadra() {
  CAM.falta = false; const W = innerWidth, H = innerHeight, bajo = H <= 500, q = id => $(id).getBoundingClientRect(); let x0 = 8, x1 = W - 8, y0 = 8, y1 = H - 8;
  if (escena) y0 = H * (bajo ? 0.42 : 0.3);
  else { const c = q('cartel'), p = q('puestos'); y1 = q('pie').top - 6; if (bajo) x0 = c.right + 6; else y0 = c.bottom + 6; if (CAM.modo === 'foto' || !p.width) { /* sin defensas a la vista */ } else if (W > 700 || bajo) x1 = p.left - 6; else y0 = p.bottom + 6; }
  const cam = new THREE.PerspectiveCamera(camera.fov, W / H, 0.5, 60), v = new THREE.Vector3(), R = escena ? 1.3 : CAM.modo === 'foto' ? 2.6 : 3.1; let d = 0.8, m;
  for (let n = 0; n < 4; n++) {
    m = [1e9, -1e9, 1e9, -1e9]; cam.position.set(Math.sin(CAM.giro) * 13.5 * d, 18 * d, Math.cos(CAM.giro) * 13.5 * d); cam.lookAt(0, 0.6, 0); cam.updateMatrixWorld();
    for (let i = 0; i < 16; i++) { const a = Math.floor(i / 2) * 0.785, X = ((v.set(Math.sin(a) * R, i % 2 ? 2.9 : 0, Math.cos(a) * R).project(cam)).x + 1) / 2 * W, Y = (1 - v.y) / 2 * H; m = [Math.min(m[0], X), Math.max(m[1], X), Math.min(m[2], Y), Math.max(m[3], Y)]; }
    if (n < 3) d = clamp(d * Math.max((m[1] - m[0]) / (x1 - x0), (m[3] - m[2]) / (y1 - y0)), escena ? 0.5 : 0.6, 2);
  }
  CAM.enc = { d, x: (m[0] + m[1] - x0 - x1) / 2, y: (m[2] + m[3] - y0 - y1) / 2 };
}
addEventListener('resize', () => { CAM.falta = true; });
let antes = 0, velocidad = 1;   // velocidad: pasos por fotograma; la cambia el panel de pruebas
function bucle(t) {
  requestAnimationFrame(bucle); const raw = (t - antes) / 1000; antes = t; perfTick(raw); const dt = Math.min(raw, 0.05); if (dt <= 0) return;
  if (estado === 'noche' && !tactil) apuntaRaton();
  trabaja(raw); if (esperando) return void (renderer.render(scene, camera));
  freno = Math.max(0, freno - dt); if (estado !== 'pausa') for (let i = 0; i < velocidad; i++) mundoTick(freno > 0 ? dt * 0.08 : dt);   // pausa mínima al impactar: da peso al golpe
  if (estado === 'noche') {
    calculaMira(); const z = manada[elegida], ok = manada.some(lista);
    if (presenta > 0) arco.visible = marca.visible = false; else pintaArco(P.x, P.z, apunta.x, apunta.z, z ? z.R.radio : 2, ok); elegido.visible = !!z && z.st === 'manada'; if (z) { elegido.position.set(z.x, 0.07, z.z); elegido.scale.setScalar(0.85); }
  }
  mueveCamara(dt); pintaHud(dt); pintaGuia(dt); renderer.render(scene, camera);
}
(async () => {
  if (window.roto) return;   // falta un archivo: ya lo dice el cartel
  avisaEspera(); await abre(await baja('inicio')); resize(); creaMundo(); creaSacos();
  P = { x: 0, z: 0, ry: 0, cd: 0, anim: 0, u: creaPastor() }; scene.add(P.u.root); reserva.ladron.push(creaHumano('ladron'));
  if (conocido) abreInicio(); else partidaNueva();   // la primera vez se entra jugando
  $('carga').hidden = true; window.enMarcha = true; requestAnimationFrame(t => { antes = t; bucle(t); });
  new FontFace('Tiza', 'url(fonts/cabin-sketch.woff2)').load().then(f => { document.fonts.add(f); CAM.falta = true; }, () => {});   // la letra llega después: no hace esperar
  await cargaResto();
})().catch(e => { console.error(e); if (!window.roto) window.fallo('No se ha podido abrir el juego en este navegador'); });
