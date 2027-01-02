// Lo propio de cada cría: cómo pelea en la manada, qué hace al lanzarla y las gotas que tiran varias.
const GOTAN = 90, gotas = [], mallaGotas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 6, 5), new THREE.MeshBasicMaterial(), GOTAN); mallaGotas.frustumCulled = false; scene.add(mallaGotas); mallaGotas.setColorAt(0, new THREE.Color(1, 1, 1));   // el color tiene que existir antes del primer dibujo
// g: { n daño, r radio, emp, fuego } · alto: altura del arco · espera: segundos antes de salir
function gota(x0, z0, x, z, g, quien, dur = 0.55, alto = 2.6, espera = 0) { if (gotas.length < GOTAN) gotas.push({ x0, z0, x, z, g, quien, dur, alto, t: -espera }); }
function mueveGotas(dt) {
  for (let i = gotas.length - 1; i >= 0; i--) {
    const o = gotas[i], G = o.g; o.t += dt; if (o.t < o.dur) continue; gotas.splice(i, 1);
    enArea(o.x, o.z, G.r, G.n, G.emp || 3, o.quien); if (!G.fuego) { polvo(o.x, o.z, 5, { color: 0xc6e04a, vel: 3, sube: 2.5, s: 0.15 }); continue; }
    onda(o.x, o.z, G.r, 0xffa050); polvo(o.x, o.z, 9, { color: 0xff9a3a, vel: 5, sube: 4, s: 0.24, dur: 0.6 }); SND.play('explota', o.quien === 'lanzar' ? 0.4 : 0.22);
  }
  gotas.forEach((o, i) => { const k = clamp(o.t / o.dur, 0, 1), s = o.t < 0 ? 0 : o.g.fuego ? 1.35 : 1; mallaGotas.setMatrixAt(i, mat4(o.x0 + (o.x - o.x0) * k, o.z0 + (o.z - o.z0) * k, 0, s, s, 1.5 * (1 - k) + 0.1 + Math.sin(k * Math.PI) * o.alto)); mallaGotas.setColorAt(i, _c.setHex(o.g.fuego ? 0xffa030 : 0xc6e04a)); });
  mallaGotas.count = gotas.length; mallaGotas.instanceMatrix.needsUpdate = true; if (mallaGotas.instanceColor) mallaGotas.instanceColor.needsUpdate = true;
}
const quitaGotas = () => { gotas.length = 0; };
// Los que están a tiro, del más cercano al más lejano
const cercanos = (o, r) => rivales(o).filter(h => vivo(h) && dist(h, o) < r).sort((a, b) => dist(a, o) - dist(b, o));

// Pelea en la manada. h: a quién ataca
function ataca(z, h) {
  const R = z.R, dx = h.x - z.x, dz = h.z - z.z, Q = 'manada', g = { n: R.dano, r: R.area, emp: 3 };
  switch (R.pelea) {
    case 'pisa': enArea(z.x, z.z, R.area, R.dano, 7, Q); onda(z.x, z.z, R.area); polvo(z.x, z.z, 12, { vel: 6 }); SND.play('cae', 0.6); return;
    case 'rafaga': for (const o of cercanos(z, R.alcance).slice(0, 3)) escupitajos.push({ x: z.x, z: z.z, y: 1.9, h: o, n: R.dano, t: 0, quien: Q }); SND.play('escupe'); return;
    case 'petardo': case 'mortero': gota(z.x, z.z, h.x + h.vx * 0.5, h.z + h.vz * 0.5, { ...g, r: R.area, fuego: true }, Q, 0.5, R.pelea === 'mortero' ? 4 : 1.6); SND.play('escupe'); return;
    case 'salpica': dana(h, R.dano, dx, dz, 5, Q); charco(h.x, h.z, { radio: 1.6, charco: 2.2, dps: 7 * R.k, frena: 0.5 }, Q, z); SND.play('charco', 0.4); return;
    case 'chorro': for (const o of cercanos(z, R.area)) { const l = Math.hypot(dx, dz) || 1; if (((o.x - z.x) * dx + (o.z - z.z) * dz) / l / (dist(o, z) || 1) > 0.7) dana(o, R.dano, dx, dz, 1, Q); } for (let i = 1; i < 5; i++) polvo(z.x + dx * i / 4, z.z + dz * i / 4, 2, { color: 0xc6e04a, vel: 1.5, sube: 1, s: 0.16, y: 0.9 }); SND.play('escupe'); return;
    case 'quema': dana(h, R.dano, dx, dz, 1, Q); Object.assign(h, { arde: 2, fuego: R.fuego, deQuien: Q }); SND.play('muerde'); return;
  }
  dana(h, R.dano, dx, dz, 1.5, Q); SND.play('muerde');
}
// Un humano ardiendo pierde vida poco a poco (Mecha)
function arde(h, dt) {
  h.arde -= dt; const n = h.fuego * dt; if (h.vida <= n) dana(h, 99, 0, 1, 1, h.deQuien, true); else { h.vida -= n; repartido[h.deQuien] += n; }
  if (Math.random() < dt * 12) polvo(h.x, h.z, 1, { color: 0xff8a2a, vel: 0.5, sube: 3, s: 0.16, y: 1, g: -1 });
}

// Lo que hacen al caer las que no corren sin más. Devuelve true si ya se ha ocupado de todo
function efectoCria(z, dt) {
  const R = z.R, Q = dueno(z), k = fz(z);
  if (R.efecto === 'riega') {   // Manantial y Géiser: quietos, sueltan gotas alrededor
    while (z.dadas < R.gotas && z.t > (z.dadas + 0.5) / R.gotas * R.dura) {
      const i = z.dadas++, b = cercanos(z, R.lejos + 1.5), g = { n: R.gota * k, r: R.area, emp: 4, fuego: R.estalla };
      if (b.length && (R.estalla ? i % 3 < 2 : i % 2)) { const h = b[i % b.length]; gota(z.x, z.z, h.x + (h.vx || 0) * 0.55, h.z + (h.vz || 0) * 0.55, g, Q, 0.55, R.estalla ? 5 : 2.6); }
      else { const a = i * 2.4, r = 1.4 + (i % 4) / 3 * (R.lejos - 1.4); gota(z.x, z.z, z.x + Math.sin(a) * r, z.z + Math.cos(a) * r, g, Q, 0.55, R.estalla ? 5 : 2.6); }
      if (i % 2) SND.play('escupe', 0.7);
    }
    z.ry += dt * 9; if (z.t > R.dura) z.st = libre(z); return true;
  }
  if (R.efecto === 'traca') {   // un salto entre explosión y explosión
    z.x += z.dx * R.salto / 0.36 * dt; z.z += z.dz * R.salto / 0.36 * dt; choca(z, 0.6); z.x = clamp(z.x, -LIM, LIM); z.z = clamp(z.z, -LIM, LIM);
    if (z.t > 0.36 * (z.dadas + 1)) { z.dadas++; explota(z.x, z.z, R.radio, R.golpe * k, R.empuje, Q); if (z.dadas === 2) { z.st = 'recompone'; z.t = 0; z.u.root.visible = false; } } return true;
  }
  if (R.replicas) {   // Coloso de nivel 3: salta y vuelve a temblar, cada vez más lejos
    if (z.dadas < R.replicas && z.t > 0.5 * (z.dadas + 1)) { z.dadas++; const r = R.radio * (1 + 0.15 * z.dadas); enArea(z.x, z.z, r, R.golpe * 0.6 * k, R.empuje, Q, null, R.tumba); onda(z.x, z.z, r, 0xffd890); polvo(z.x, z.z, 26, { vel: 10 }); SND.play('cae', z.p ? 0.6 : 1.2); if (!z.p) golpeSeco(0.9); }
    if (z.t > 0.5 * R.replicas + 0.3) z.st = libre(z); return true;
  }
  if (R.efecto === 'jauria') {   // cada una corre a por el suyo
    z.trio.forEach((c, j) => {
      let b = null, bd = 9; for (const h of rivales(z)) if (vivo(h) && !z.dados.has(h) && !z.trio.some(o => o !== c && o.h === h)) { const d = dist(h, c); if (d < bd) { bd = d; b = h; } } c.h = b;
      if (b) { const a = Math.atan2(b.x - c.x, b.z - c.z); let g = a - c.ry; g = Math.atan2(Math.sin(g), Math.cos(g)); c.ry += clamp(g, -9 * dt, 9 * dt); }
      c.x += Math.sin(c.ry) * R.velCorre * dt; c.z += Math.cos(c.ry) * R.velCorre * dt; choca(c, 0.4); c.x = clamp(c.x, -LIM, LIM); c.z = clamp(c.z, -LIM, LIM); sombra(c.x, c.z, 0.35);
      if (Math.random() < 0.4) polvo(c.x, c.z, 1, { vel: 1.5, s: 0.2 });
      for (const h of rivales(z)) if (vivo(h) && !z.dados.has(h) && dist(h, c) < 1.4 + cuerpo(h)) { z.dados.add(h); c.h = null; dana(h, R.golpe * pega(z), Math.sin(c.ry), Math.cos(c.ry), R.empuje, Q); SND.play('muerde'); if (!z.p) golpeSeco(0.3); }
    });
    z.x = z.trio[0].x; z.z = z.trio[0].z; z.ry = z.trio[0].ry; if (z.t > R.dura) { z.st = libre(z); } return true;
  }
  if (R.efecto === 'rocia' && z.t > z.dadas * R.rastro.cada) { z.dadas++; charco(z.x, z.z, { ...R.rastro, dps: R.rastro.dps * k }, Q, z); }
  if (R.efecto === 'mecha') {   // gira hacia el más fuerte de los que ve
    if (!z.fijo || !vivo(z.fijo)) z.fijo = cercanos(z, 13).sort((a, b) => b.vida - a.vida)[0];
    if (z.fijo) { const l = dist(z.fijo, z) || 1, q = Math.min(1, dt * 9); z.dx += ((z.fijo.x - z.x) / l - z.dx) * q; z.dz += ((z.fijo.z - z.z) / l - z.dz) * q; const m = Math.hypot(z.dx, z.dz) || 1; z.dx /= m; z.dz /= m; }
  }
  return false;
}
// Al caer: lo que necesita cada efecto para empezar
function preparaCria(z) { z.dadas = 0; z.fijo = null; if (z.R.efecto === 'jauria') { const a = Math.atan2(z.dx, z.dz); z.trio = [0, -0.7, 0.7].map(g => ({ x: z.x, z: z.z, ry: a + g, h: null })); } }

// Los otros dos cuerpos de la Jauría: separados al lanzarla o en la cerca, y pegados al primero el resto del tiempo
const CASA = [[-0.72, -0.6], [0.72, -0.5]];
function ponGrupo(z) {
  const u = z.u, suelto = z.st === 'efecto' && z.trio, cerca = z.p && z.p.tipo === 'cerca' && estado === 'noche', c = Math.cos(z.ry), s = Math.sin(z.ry);
  u.ex.forEach((e, j) => {
    let [x, k] = CASA[j], ry = 0, v = 0.16;
    const lejos = suelto ? z.trio[j + 1] : cerca ? puntoCerca(z.p, j + 1, z.ry) : null; if (lejos) { const dx = lejos.x - z.x, dz = lejos.z - z.z; x = dx * c - dz * s; k = dx * s + dz * c; ry = lejos.ry - z.ry; v = 1; }
    e.root.position.x += (x - e.root.position.x) * v; e.root.position.z += (k - e.root.position.z) * v; e.root.rotation.y = ry; e.m.rotation.x = u.m.rotation.x; e.m.position.copy(u.m.position);
  });
}
// Sitio de cada una de las tres en la cerca, repartidas por el borde
const puntoCerca = (p, j, ry) => { const a = p.a + j * 2.094; return { x: p.x + Math.sin(a) * (p.r - 0.85), z: p.z + Math.cos(a) * (p.r - 0.85), ry: ry + j * 2.094 }; };
