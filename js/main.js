// Cámara, bucle y arranque.
const CAM = { giro: 0.55, modo: 'pastor', x: 0, z: 0, d: 1 };
function mueveCamara(dt) {
  const fijo = { corral: CORRAL, granero: GRAN }[CAM.modo], alto = camera.aspect < 1, D = CAM.modo === 'corral' ? (alto ? 0.86 : 0.74) : 1, k = 1 - Math.exp(-dt * (fijo ? 3 : 7));
  const tx = fijo ? fijo.x : P.x * 0.96 + (tactil ? 0 : (apunta.x - P.x) * 0.12), tz = fijo ? fijo.z : P.z * 0.96 + (tactil ? 0 : (apunta.z - P.z) * 0.12);
  CAM.x += (tx - CAM.x) * k; CAM.z += (tz - CAM.z) * k; CAM.d += (D - CAM.d) * k;
  const r = 13.5 * CAM.d, h = 18 * CAM.d, tb = temblor * temblor * 9; camera.position.set(CAM.x + Math.sin(CAM.giro) * r + rand(-tb, tb), h + rand(-tb, tb), CAM.z + Math.cos(CAM.giro) * r + rand(-tb, tb));
  camera.lookAt(CAM.x, 0.6, CAM.z); camera.updateMatrixWorld();
}
let antes = 0;
function bucle(t) {
  requestAnimationFrame(bucle); const raw = (t - antes) / 1000; antes = t; perfTick(raw); const dt = Math.min(raw, 0.05); if (dt <= 0) return;
  if (estado === 'noche' && !tactil) apuntaRaton();
  freno = Math.max(0, freno - dt); if (estado !== 'pausa') mundoTick(freno > 0 ? dt * 0.08 : dt);   // pausa mínima al impactar: da peso al golpe
  if (estado === 'noche') {
    calculaMira(); const z = manada[elegida], ok = manada.some(lista);
    pintaArco(P.x, P.z, apunta.x, apunta.z, z ? z.R.radio : 2, ok); elegido.visible = !!z && z.st === 'manada'; if (z) { elegido.position.set(z.x, 0.07, z.z); elegido.scale.setScalar(0.85); }
  }
  mueveCamara(dt); pintaHud(dt); renderer.render(scene, camera);
}
Promise.all([cargaModelos(['hinchado', 'corredor', 'brazo', 'pastor', 'ladron', 'piromano', 'secuestrador', 'saco', 'maiz', 'arbol', 'paja', 'antorcha', 'granero', 'valla', 'silo', 'cazador', 'bruto', 'escudo', 'carro', 'pala', 'cerca', 'barril', 'bombona', 'vela', 'caldero', 'tronco', 'tubo', 'botella', 'hombreras', 'bandera']), document.fonts.load('20px Tiza')]).then(() => {
  haceRetratos(); resize(); creaMundo(); creaSacos(); creaPuestos();
  P = { x: 0, z: 0, ry: 0, cd: 0, anim: 0, u: creaPastor() }; scene.add(P.u.root);
  for (const t in reserva) for (let i = 0; i < ({ secuestrador: 1, cazador: 2, bruto: 2 }[t] || 5); i++) reserva[t].push(creaHumano(t));
  partidaNueva(); $('carga').remove(); requestAnimationFrame(t => { antes = t; bucle(t); });
}).catch(e => { console.error(e); $('carga').textContent = 'No se ha podido cargar. Recarga la página.'; });
