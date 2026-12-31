// Amanecer: arrastrar un zombie sobre otro para cruzarlos.
let arr = null, sobre = null, naciendo = 0, padres = null, criaRaza = null;
function termina(ganada) {
  estado = 'cruce'; hideJoy(); aviso(''); criaRaza = null; naciendo = 0; arr = sobre = null;
  for (const h of [...humanos]) { suelta(h); fuera(h); } for (const e of escupitajos) scene.remove(e.m); escupitajos.length = 0; for (const c of discos) c.t = c.d;
  arco.visible = marca.visible = elegido.visible = false; $('lanzar').hidden = $('razas').hidden = $('hud').hidden = true; $('cruce').hidden = false;
  SND.play(ganada ? 'alba' : 'pierde');
  $('titulo').textContent = ganada ? 'Amanece' : 'Han quemado el granero';
  $('cuenta').textContent = `${vencidos} humanos fuera, ${sacos.filter(s => s.st !== 'perdido').length} de ${SACOS.n} sacos a salvo`; $('otro').hidden = true;
  if (!ganada) { $('pista').textContent = 'Vigila a los de la antorcha'; boton('Repetir la noche', () => empiezaNoche(manada.map(z => z.raza))); }
  else if (hayCruce()) { $('pista').textContent = 'Arrastra un zombie sobre otro para cruzarlos'; boton(`Noche ${nNoche + 1} sin cruzar`, () => { nNoche++; empiezaNoche(manada.map(z => z.raza)); }); }
  else {
    $('pista').textContent = 'Sigue con la manada o vuelve a los 4 básicos'; boton(`Noche ${nNoche + 1}`, () => { nNoche++; empiezaNoche(manada.map(z => z.raza)); });
    $('otro').hidden = false; $('otro').onclick = () => { ponManada(BASICOS); termina(true); };
  }
  P.x = CORRAL.x + 2.2; P.z = CORRAL.z - 5.6; P.ry = -0.4; anima(P.u, 'Idle'); coloca(P); farol.position.set(CORRAL.x, 3, CORRAL.z + 1);
  ponLuz(ganada ? 1 : 0.25); CAM.modo = 'corral'; colocaCorral(); etiquetas();
}
const hayCruce = () => manada.some(a => manada.some(b => a !== b && cruceDe(a.raza, b.raza)));
function boton(t, f) { $('sigue').textContent = t; $('sigue').onclick = f; }
function colocaCorral() {
  const n = manada.length; manada.forEach((z, i) => { z.st = 'corral'; z.cd = 0; z.u.root.visible = true; z.u.root.scale.setScalar(1); z.u.m.rotation.x = 0; z.u.m.position.set(0, 0, 0);
    const a = i / n * 6.283 + 0.8; z.x = z.cx = CORRAL.x + Math.cos(a) * 1.9; z.z = z.cz = CORRAL.z + Math.sin(a) * 1.7; z.ry = CAM.giro; anima(z.u, 'Idle'); });
}
function mueveCruce(dt) {
  if (naciendo > 0) {   // los padres se juntan entre polvo y aparece la cría
    const antes = naciendo; naciendo -= dt; const [a, b] = padres;
    if (antes > 0.7) { const k = clamp((1.5 - naciendo) / 0.8, 0, 1); for (const z of padres) { z.x += (CORRAL.x - z.x) * dt * 7; z.z += (CORRAL.z - z.z) * dt * 7; z.u.root.scale.setScalar(1 - k * 0.6); } polvo(CORRAL.x, CORRAL.z, 2, { vel: 4, sube: 4 }); temblor = 0.05; }
    if (antes > 0.7 && naciendo <= 0.7) { scene.remove(a.u.root, b.u.root); manada = manada.filter(z => z !== a && z !== b); const c = nuevoZombie(criaRaza, CORRAL.x, CORRAL.z); c.cria = 1; manada.unshift(c); colocaCorral(); c.x = c.cx = CORRAL.x; c.z = c.cz = CORRAL.z; manada.slice(1).forEach((z, i) => { z.cx = CORRAL.x + (i ? 2.1 : -2.1); z.cz = CORRAL.z - 1.6; });
      explotaCria(); $('titulo').textContent = `Ha nacido ${c.R.nombre}`; $('pista').textContent = criaRaza === 'bola' ? 'Rueda, rebota y revienta' : 'Embiste y se los lleva por delante'; boton('Lanzarlo esta noche', () => { nNoche++; empiezaNoche(manada.map(z => z.raza)); }); $('sigue').hidden = false; etiquetas(); }
  }
  sobre = null;
  for (const z of manada) if (arr && z !== arr && dist(z, arr) < 1.5 && (!sobre || dist(z, arr) < dist(sobre, arr))) sobre = z;
  const c = sobre && cruceDe(arr.raza, sobre.raza);
  for (const z of manada) {
    if (z === arr) { coloca(z, 0.9); z.u.root.rotation.z = Math.sin(reloj * 9) * 0.12; sombra(z.x, z.z, 0.4); }
    else { if (!(naciendo > 0.7 && padres.includes(z))) { z.x += (z.cx - z.x) * Math.min(1, dt * 9); z.z += (z.cz - z.z) * Math.min(1, dt * 9); if (z.cria && z.cria > 0) { z.cria -= dt * 1.8; z.u.root.scale.setScalar(Math.max(0.05, 1 + Math.sin((1 - z.cria) * 9) * 0.35 * Math.max(0, z.cria))); } } coloca(z); sombra(z.x, z.z, 0.6); }
    if (z.et) { const v = new THREE.Vector3(z.x, z === arr ? 3 : 2.15, z.z).project(camera); z.et.style.transform = `translate(-50%,-100%) translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight}px)`;
      z.et.className = 'et' + (arr && z !== arr && cruceDe(arr.raza, z.raza) ? ' vale' : arr && z !== arr ? ' novale' : ''); z.et.textContent = z === arr && sobre ? '' : z === sobre ? (c ? '= ' + RAZAS[c].nombre : 'No cruzan') : z.R.nombre; }
  }
  elegido.visible = !!c; if (c) { elegido.position.set(sobre.x, 0.07, sobre.z); elegido.scale.setScalar(1.1); }
}
function explotaCria() { onda(CORRAL.x, CORRAL.z, 3.4, 0xffd890); polvo(CORRAL.x, CORRAL.z, 26, { vel: 6, sube: 5, color: 0xd8c8a0 }); destello.position.set(CORRAL.x, 2, CORRAL.z); destello.intensity = 4; temblor = 0.12; SND.play('cencerro', 1.4); }
function etiquetas() { $('etiquetas').innerHTML = ''; for (const z of manada) { z.et = document.createElement('div'); $('etiquetas').append(z.et); } }
function cruza(a, b) { criaRaza = cruceDe(a.raza, b.raza); padres = [a, b]; naciendo = 1.5; $('sigue').hidden = true; $('etiquetas').innerHTML = ''; for (const z of manada) z.et = null; SND.play('cruce'); }
// Arrastre: el dedo o el ratón proyectado al suelo del corral
canvas.addEventListener('pointerdown', e => { if (estado !== 'cruce' || naciendo > 0 || arr) return; const p = alSuelo(e, 0.8); let bd = 1.5; for (const z of manada) { const d = dist(z, p); if (d < bd) { bd = d; arr = z; } } if (arr) { arr.pid = e.pointerId; anima(arr.u, 'Jump_Idle'); SND.play('cencerro'); } });
addEventListener('pointermove', e => { if (arr && e.pointerId === arr.pid) { const p = alSuelo(e, 0.9); arr.x = clamp(p.x, CORRAL.x - 3.4, CORRAL.x + 3.4); arr.z = clamp(p.z, CORRAL.z - 3.4, CORRAL.z + 3.4); } });
function sueltaArr(e) { if (!arr || e.pointerId !== arr.pid) return; const a = arr, b = sobre; a.u.root.rotation.z = 0; anima(a.u, 'Idle'); arr = null; if (e.type === 'pointerup' && estado === 'cruce' && b && cruceDe(a.raza, b.raza)) cruza(a, b); }
addEventListener('pointerup', sueltaArr); addEventListener('pointercancel', sueltaArr);
