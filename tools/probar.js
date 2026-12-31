// Prueba rápida en móvil y PC: node tools/probar.js [carpeta de capturas]. Necesita playwright y un servidor en el puerto 8123.
const { chromium } = require('playwright'), assert = require('assert'), dir = process.argv[2];
async function prueba(nombre, opts) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await b.newContext(opts)).newPage(), err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && err.push(m.text())); p.on('requestfailed', r => err.push(r.url()));
  const foto = async n => dir && p.screenshot({ path: `${dir}/${nombre}-${n}.png` });
  await p.goto('http://localhost:8123/'); await p.waitForFunction(() => estado === 'noche', null, { timeout: 60000 }); await p.waitForTimeout(1500); await foto('1-inicio');
  // lanzar con el control real de cada plataforma
  if (opts.hasTouch) await p.locator('#lanzar').tap(); else await p.mouse.click(opts.viewport.width * 0.6, opts.viewport.height * 0.35);
  assert.equal(await p.evaluate(() => lanzados), 1, 'el control no lanza'); await foto('2-vuelo');
  // cada raza hace daño y vuelve a la manada
  const r = await p.evaluate(() => { const out = {}, t = tactil; requestAnimationFrame = () => 0; tactil = true;
    for (const k in RAZAS) { empiezaNoche([k]); for (const h of [...humanos]) fuera(h); tSale = 99; sale('piromano', HUECOS[0]); const h = humanos[0]; Object.assign(h, { x: 4, z: 6, dentro: true }); lanza(); let vuelve = 0; for (let i = 0; i < 600 && !vuelve; i++) { mundoTick(1 / 60); if (lista(manada[0])) vuelve = i / 60; } out[k] = { vida: Math.round(h.vida), vuelve: +vuelve.toFixed(1) }; }
    // el charco derriba del todo y un ladrón que escapa se lleva el zombie hasta el alba
    const uno = (tipo, o) => { empiezaNoche(['hinchado']); for (const h of [...humanos]) fuera(h); tSale = 99; sale(tipo, HUECOS[0]); return Object.assign(humanos[0], { dentro: true }, o); };
    uno('piromano', { x: 12, z: 12, vida: 5 }); charco(12, 12, RAZAS.escupidor); for (let i = 0; i < 200; i++) mundoTick(1 / 60); out.charco = humanos.length;
    const l = uno('ladron', { x: -9, z: -14 }); l.presa = manada[0]; manada[0].st = 'robado'; P.z = 15; for (let i = 0; i < 400; i++) mundoTick(1 / 60); out.escapa = [manada[0].st, humanos.length];
    tactil = t; return out; });
  assert.equal(r.charco, 0, 'humano congelado en el charco'); assert.deepEqual(r.escapa, ['perdido', 0]); delete r.charco; delete r.escapa;
  for (const k in r) { assert(r[k].vida < 46, k + ' no hace daño'); assert(r[k].vuelve > 0, k + ' no vuelve'); }
  // una noche entera: sin jugar se pierde el granero; con un jugador sencillo se llega al alba
  const n = await p.evaluate(() => { const out = {}; const t = tactil;
    for (const juega of [0, 1]) { empiezaNoche(BASICOS); tactil = true; robos = 0; let max = 0, ms = 0, i = 0; for (; i < 6000 && estado === 'noche'; i++) { if (juega) { let b = null, bd = 99; for (const h of humanos) if (vivo(h)) { const d = dist(h, h.tipo === 'piromano' ? GRAN : P) - (h.presa ? 20 : 0); if (d < bd) { bd = d; b = h; } } joy.x = joy.y = 0; if (b) { const dx = b.x - P.x, dz = b.z - P.z, d = Math.hypot(dx, dz), c = Math.cos(CAM.giro), s = Math.sin(CAM.giro); if (d > 4) { joy.x = (dx * c - dz * s) / d; joy.y = (dx * s + dz * c) / d; } if (d < 11 && i % 30 === 0) lanza(); } } mundoTick(1 / 60); max = Math.max(max, humanos.length); } out[juega ? 'jugando' : 'quieto'] = { seg: Math.round(tNoche), granero: Math.round(granero), vencidos, robos, max, perdidos: manada.filter(z => z.st === 'perdido').length }; }
    tactil = t; return out; });
  await p.reload(); await p.waitForFunction(() => estado === 'noche', null, { timeout: 60000 }); await p.evaluate(() => { for (let i = 0; i < 900; i++) { if (i % 60 === 0) lanza(); mundoTick(1 / 60); } }); await p.waitForTimeout(700); await foto('3-accion');
  // cruce arrastrando de verdad y segunda noche con la cría
  await p.evaluate(() => termina(true)); await p.waitForTimeout(3500); await foto('4-corral');
  const pos = await p.evaluate(() => ['hinchado', 'explosivo'].map(k => { const z = manada.find(z => z.raza === k), v = new THREE.Vector3(z.x, 0.8, z.z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }));
  await p.mouse.move(...pos[0]); await p.mouse.down(); await p.mouse.move(...pos[1], { steps: 5 }); await p.waitForTimeout(400); await foto('5-arrastra'); await p.mouse.up();
  await p.waitForFunction(() => manada[0].raza === 'bola', null, { timeout: 20000 }); await p.waitForTimeout(2500); await foto('6-cria');
  if (opts.hasTouch) await p.locator('#sigue').tap(); else await p.locator('#sigue').click();
  assert.deepEqual(await p.evaluate(() => [estado, nNoche, manada[0].raza, manada.length]), ['noche', 2, 'bola', 3]); await p.waitForTimeout(1500); await foto('7-noche2');
  const info = await p.evaluate(() => renderer.info.render); assert.deepEqual(err, []); console.log(nombre, JSON.stringify(r), JSON.stringify(n), 'llamadas', info.calls, 'triángulos', info.triangles); await b.close();
}
Promise.all([prueba('movil', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), prueba('pc', { viewport: { width: 1280, height: 720 } })]).then(() => console.log('Todo bien'), e => { console.error(e); process.exit(1); });
