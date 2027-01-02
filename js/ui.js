// Entrada (teclado, ratón, joystick y botón de lanzar) y marcadores.
let tactil = IS_MOBILE; const teclas = {};
const joy = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
function hideJoy() { joy.id = null; joy.x = joy.y = 0; $('joy').style.display = 'none'; }
const _ray = new THREE.Raycaster(), _pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _v = new THREE.Vector3(), raton = { x: 0, y: 0 };
function alSuelo(e, y = 0) { _ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, camera); _pl.constant = -y; return _ray.ray.intersectPlane(_pl, _v) || _v; }
function modoTactil(t) { if (t === tactil) return; tactil = t; $('lanzar').hidden = !t || estado !== 'noche'; }
canvas.addEventListener('pointerdown', e => {
  modoTactil(e.pointerType === 'touch'); if (estado !== 'noche') return;
  if (!tactil) { raton.clientX = e.clientX; raton.clientY = e.clientY; apuntaRaton(); if (e.button === 0) lanza(); return; }
  if (joy.id !== null) return;
  joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0;
  const j = $('joy'); j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.style.display = 'block'; $('knob').style.transform = '';
});
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { raton.clientX = e.clientX; raton.clientY = e.clientY; }
  if (e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy), max = 50;
  if (d > max) { dx = dx / d * max; dy = dy / d * max; }
  joy.x = dx / max; joy.y = dy / max; $('knob').style.transform = `translate(${dx}px,${dy}px)`;
});
const endJoy = e => { if (e.pointerId === joy.id) hideJoy(); };
addEventListener('pointerup', endJoy); addEventListener('pointercancel', endJoy);
function apuntaRaton() { if (raton.clientX !== undefined) { const p = alSuelo(raton); mira.x = p.x; mira.z = p.z; } }
addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  if (e.repeat) return; teclas[e.code] = true;
  if (e.code === 'Space') { if (e.target !== document.body) e.target.blur(); lanza(); }
  if (/^Digit\d$/.test(e.code)) elige((+e.code[5] + 9) % 10);
});
addEventListener('keyup', e => { teclas[e.code] = false; }); addEventListener('blur', () => { for (const k in teclas) teclas[k] = false; hideJoy(); });
addEventListener('wheel', e => { if (estado === 'noche') { const n = manada.length; elige((elegida + (e.deltaY > 0 ? 1 : n - 1)) % n); } }, { passive: true });
addEventListener('contextmenu', e => e.preventDefault());
$('lanzar').addEventListener('pointerdown', e => { e.preventDefault(); modoTactil(e.pointerType !== 'mouse'); lanza(); });
function elige(i) { if (estado === 'noche' && manada[i] && manada[i].st !== 'perdido' && manada[i].st !== 'descansa') { elegida = i; SND.play('cencerro', 0.5); } }

function pintaBotones() {
  $('razas').innerHTML = manada.map((z, i) => `<button class="raza" data-i="${i}" aria-label="${z.R.nombre}"><img src="${RETRATO[clave(z)]}" alt=""><i></i><u><s></s></u><b>${i + 1}</b><span>${RAZAS[z.raza].nombre}</span>${galon(z)}</button>`).join('');
  manada.forEach((z, i) => { z.bt = $('razas').children[i]; z.cap = z.bt.children[1]; z.pv = z.bt.children[2].firstChild; }); $('razas').className = manada.length > 5 ? 'muchos' : '';
}
$('razas').addEventListener('pointerdown', e => { const b = e.target.closest('.raza'); if (b) { e.preventDefault(); elige(+b.dataset.i); } });
let avisoT = 0; function aviso(t, s = 2) { $('aviso').textContent = t; $('aviso').classList.toggle('ve', !!t); avisoT = t ? s : 0; }
function pintaHud(dt) {
  if (avisoT > 0 && (avisoT -= dt) <= 0) aviso('');
  if (estado !== 'noche') return;
  $('luna').style.width = clamp(tNoche / duraNoche(), 0, 1) * 100 + '%'; if (jefe) $('vidaB').style.width = clamp(jefe.vida / jefe.max, 0, 1) * 100 + '%'; $('gran').style.width = granero + '%'; const ns = sacos.filter(s => s.st === 'monton').length; $('sacos').style.width = ns / SACOS.n * 100 + '%'; $('hudS').classList.toggle('arde', humanos.some(h => h.saco));
  $('hudG').classList.toggle('arde', humanos.some(h => vivo(h) && (h.tipo === 'piromano' && dist(h, GRAN) < GRAN.r + 1.2 || h.H.jefe && ignorado(h))));
  manada.forEach((z, i) => { z.bt.className = 'raza' + (i === elegida ? ' sel' : '') + (lista(z) ? '' : ' no') + (z.st === 'robado' || z.st === 'perdido' || z.st === 'descansa' ? ' ido' : ''); z.pv.style.width = z.vida / vidaMax(z) * 100 + '%'; z.cap.style.transform = `scaleY(${lista(z) ? 0 : z.cd > 0 ? z.cd / z.cdMax : 1})`; });
  $('lanzar').classList.toggle('no', P.caido > 0 || !manada.some(lista));
}
