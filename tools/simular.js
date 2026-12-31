// Simulador de partidas: node tools/simular.js [partidas por perfil]. Dice en qué noche se pierde. Servidor en el puerto 8123.
// El jugador automático usa el apuntado del móvil. Perfiles: cada cuánto decide, cada cuánto lanza, cuánto se distrae y si elige bien a quién parar.
const { chromium } = require('playwright'), N = +process.argv[2] || 12, PAG = 4;
const PERFILES = { novato: { decide: 1.1, lanza: 1.7, distrae: 0.4, acierta: 0.35, cruza: 0.5 }, normal: { decide: 0.7, lanza: 1.05, distrae: 0.22, acierta: 0.6, cruza: 0.8 }, experto: { decide: 0.3, lanza: 0.5, distrae: 0.03, acierta: 0.95, cruza: 1 } };
function juega([J, n]) {   // se ejecuta en la página, sin dibujar ni animar
  requestAnimationFrame = () => 0; THREE.AnimationMixer.prototype.update = () => {}; tactil = true; Q = { part: 0, niebla: 0 }; const dt = 1 / 30, out = [];
  for (let g = 0; g < n; g++) {
    partidaNueva(); const gr = [], cm = [];
    while (estado !== 'fin') {
      let tD = 0, tL = 1.5, obj = null, quieto = false;
      while (estado === 'noche') {
        if ((tD -= dt) <= 0) {
          tD = J.decide * rand(0.6, 1.4); quieto = Math.random() < J.distrae; const bien = Math.random() < J.acierta; obj = null; let bd = 1e9;
          for (const h of humanos) if (vivo(h)) { const d = dist(h, P) - (bien ? (h.tipo === 'piromano' ? Math.max(0, 20 - dist(h, GRAN)) : h.huye ? 6 : 0) : 0); if (d < bd) { bd = d; obj = h; } }
          if (!obj) { const s = sacos.find(s => s.st === 'suelo'); obj = s || { x: 0, z: -2, base: 1 }; }
        }
        joy.x = joy.y = 0;
        if (obj && !quieto) { const dx = obj.x - P.x, dz = obj.z - P.z, d = Math.hypot(dx, dz), c = Math.cos(CAM.giro), s = Math.sin(CAM.giro); if (d > (obj.tipo ? 4.5 : 0.8)) { joy.x = (dx * c - dz * s) / d; joy.y = (dx * s + dz * c) / d; } }
        if ((tL -= dt) <= 0 && humanos.some(h => vivo(h) && dist(h, P) < 11.5)) { tL = J.lanza * rand(0.7, 1.3); lanza(); }
        mundoTick(dt);
      }
      gr.push(Math.round(granero)); cm.push(ganada + 2 * sacos.filter(s => s.st !== 'perdido').length); if (estado !== 'cruce') break;
      for (let i = 0; i < 40; i++) mundoTick(dt);
      for (const a of corral) { const b = corral.find(b => b !== a && cruceDe(a.raza, b.raza)); if (b && Math.random() < J.cruza) { cruza(a, b); for (let i = 0; i < 60; i++) mundoTick(dt); break; } }
      if (granero < 70) ofertas.forEach((o, i) => o.k === 'granero' && compra(i)); for (const i of [0, 1, 2].sort(() => Math.random() - 0.5)) compra(i);
      siguienteNoche();
    }
    out.push({ noche: granero > 0 ? 11 : nNoche, gr, cm, manada: corral.length, plazas: plazas() });
  }
  return out;
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const pags = await Promise.all(Array.from({ length: PAG }, async () => { const p = await b.newPage({ viewport: { width: 200, height: 200 } }); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto('http://localhost:8123/'); await p.waitForFunction(() => estado === 'noche', null, { timeout: 60000 }); return p; }));
  for (const k in PERFILES) {
    const r = (await Promise.all(pags.map(p => p.evaluate(juega, [PERFILES[k], Math.ceil(N / PAG)])))).flat(), ns = r.map(x => x.noche).sort((a, b) => a - b), med = (f, i) => { const v = r.filter(x => x[f][i] !== undefined); return v.length ? Math.round(v.reduce((a, x) => a + x[f][i], 0) / v.length) : '-'; };
    console.log(`${k}: pierde en ${ns.map(n => n > 10 ? 'gana' : n).join(' ')} | mediana ${ns[ns.length >> 1]}\n  granero al acabar cada noche: ${[...Array(10)].map((_, i) => med('gr', i)).join(' ')}\n  comida ganada: ${[...Array(10)].map((_, i) => med('cm', i)).join(' ')}`);
  }
  await b.close();
})();
