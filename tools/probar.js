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
  const r = await p.evaluate(() => { const out = {}, t = tactil; requestAnimationFrame = () => 0; tactil = true; const noche = rs => { granero = 100; ponManada(rs); empiezaNoche(); };
    for (const k in RAZAS) { noche([k]); for (const h of [...humanos]) fuera(h); tSale = 99; sale('piromano', HUECOS[0]); const h = humanos[0]; Object.assign(h, { x: 4, z: 6, dentro: true }); lanza(); let vuelve = 0; for (let i = 0; i < 600 && !vuelve; i++) { mundoTick(1 / 60); if (lista(manada[0])) vuelve = i / 60; } out[k] = { vida: Math.round(h.vida), vuelve: +vuelve.toFixed(1) }; }
    // el charco derriba del todo y un ladrón que escapa se lleva el zombie hasta el alba
    const uno = (tipo, o) => { noche(['hinchado']); for (const h of [...humanos]) fuera(h); tSale = 99; sale(tipo, HUECOS[0]); return Object.assign(humanos[0], { dentro: true }, o); };
    uno('piromano', { x: 12, z: 12, vida: 5 }); charco(12, 12, RAZAS.escupidor); for (let i = 0; i < 200; i++) mundoTick(1 / 60); out.charco = humanos.length;
    const l = uno('secuestrador', { x: -9, z: -14 }); P.z = 15; roba(l, manada[0]); for (let i = 0; i < 400; i++) mundoTick(1 / 60); out.escapa = [manada[0].st, humanos.length]; termina(true); out.escapa.push(manada[0].st);
    // el ladrón roba un saco y no toca a la manada; al caer, el pastor lo recupera pasando por encima
    const f = uno('ladron', { x: -9, z: -8 }); P.x = 12; P.z = 12; manada[0].x = -8; manada[0].z = -8; manada[0].mord = 99; for (let i = 0; i < 200 && !f.saco; i++) mundoTick(1 / 60);
    const s = f.saco; out.saco = [manada[0].st, s && s.st]; dana(f, 99, 0, 1, 0); out.saco.push(s.st); P.x = s.x; P.z = s.z; mundoTick(1 / 60); out.saco.push(s.st);
    const g = uno('ladron', { x: -9, z: -14 }); P.x = 12; P.z = 12; roba(g, sacos[0]); for (let i = 0; i < 400; i++) mundoTick(1 / 60); out.saco.push(sacos[0].st, humanos.length);
    // cualquier raza derriba a cualquiera con 2 lanzamientos como mucho (sin mordiscos ni vara)
    // sin vida, un zombie descansa y vuelve al amanecer; perder un saco es comida que no se cobra
    uno('ladron', {}); hiere(manada[0], 999); out.vida = [manada[0].st, lista(manada[0])]; sacos[0].st = 'perdido'; ganada = 7; comida = 0; termina(true); out.vida.push(corral[0].st, comida, corral.length);
    // compras: suben de precio y cambian lo que dicen
    comida = 999; ofertas = [{ k: 'plaza' }, { k: 'granero' }, { k: 'golpe' }]; granero = 30; const p0 = precio('plaza'); compra(0); compra(1); compra(2); out.compra = [plazas(), granero, precio('plaza') > p0, compra(0), fuerza() > 1]; for (const k in mej) mej[k] = 0;
    nNoche = 10; termina(true); out.fin = [estado, $('titulo').textContent, $('sigue').textContent]; partidaNueva(); out.fin.push(nNoche, manada.length, comida);
    out.tiros = {}; for (const k in RAZAS) for (const t in HUMANOS) if (t !== 'bruto') { const h = uno(t, { x: 12, z: 6 }); h.H = { ...h.H, vel: 0 }; tactil = true; let n = 0; for (let i = 0; i < 1500 && vivo(h); i++) { const z = manada[0]; z.mord = P.cd = 99; h.t = t === 'cazador' ? 99 : -99; P.x = 6; P.z = 6; if (lista(z)) { lanza(); n++; } mundoTick(1 / 60); } out.tiros[k + '-' + t] = vivo(h) ? 99 : n; }
    // defensas: el de dentro no va en la manada; la catapulta lanza a cualquier raza y vuelve; la cerca frena, se rompe y vuelve al alba
    const pon = (r, i) => { noche(['hinchado', r]); termina(true); comida = 99; construye(i); asigna(puestos[i], corral[1]); empiezaNoche(); tSale = tSecu = 999; P.x = 15; P.z = -15; manada.forEach(z => { z.mord = 999; }); return puestos[i]; };
    const planta = (tipo, o) => { sale(tipo, HUECOS[0]); return Object.assign(humanos[humanos.length - 1], { dentro: true }, o); }, pasa = n => { for (let i = 0; i < n; i++) mundoTick(1 / 60); };
    out.catas = {}; for (const r in RAZAS) { const p = pon(r, 2), h = planta('piromano', { x: p.x + 5, z: p.z + 6 }); h.H = { ...h.H, vel: 0 }; let vuela = 0, vuelve = 0; for (let i = 0; i < 720; i++) { mundoTick(1 / 60); if (p.en.st === 'vuelo') vuela = 1; if (vuela && p.en.st === 'puesto') vuelve = 1; } out.catas[r] = vuelve && !manada.includes(p.en) ? +(vivo(h) ? h.vida : 0).toFixed(0) : 99; }
    const anda = r => { if (r) pon(r, 1); else { noche(['hinchado']); tSale = tSecu = 999; P.x = 15; P.z = -15; manada[0].mord = 999; } const h = planta('ladron', { x: -3, z: 6 }); h.vida = 1e4; let t = 0; while (!h.saco && t < 60) { mundoTick(1 / 60); t += 1 / 60; } return [t, 1e4 - h.vida]; };
    const libre = anda(); out.cercas = Object.keys(RAZAS).map(r => { const [t, d] = anda(r); return t - libre[0] > 2 && (r === 'hinchado' || d > 5); });
    { const p = pon('explosivo', 3), b = planta('bruto', { x: 1, z: -1, meta: 'granero' }), l = planta('ladron', { x: 2, z: -2 }); l.H = { ...l.H, vel: 0 }; const rota = () => p.tr.some(t => t.v <= 0); for (let i = 0; i < 1800 && !rota(); i++) mundoTick(1 / 60); out.rompe = [rota(), l.vida <= 0]; pasa(400); out.rompe.push(dist(b, GRAN) < p.r); termina(true); out.rompe.push(rota(), p.en.st); }
    // el secuestrador se lleva primero a uno que se quedó en casa: si cae, el zombie vuelve al corral; si escapa, se paga rescate
    { noche(['hinchado', 'corredor']); corral[1].va = false; empiezaNoche(); tSale = tSecu = 999; P.x = 15; P.z = -15; manada[0].mord = 999; const h = planta('secuestrador', { x: -3, z: 6 }); for (let i = 0; i < 900 && !h.presa; i++) mundoTick(1 / 60); out.casa = [corral[1].st]; suelta(h); out.casa.push(corral[1].st); roba(h, corral[1]); for (let i = 0; i < 900 && humanos.length; i++) mundoTick(1 / 60); out.casa.push(corral[1].st, perdida); }
    // bruto: el escudo para lo de frente; por detrás, tumbado o en área entra todo
    { const golpe = f => { const h = uno('bruto', { x: 0, z: 0, ry: 0 }), v = h.vida; f(h); return Math.round(v - h.vida); }; out.bruto = [golpe(h => dana(h, 50, 0, -1, 1)), golpe(h => dana(h, 50, 0, 1, 1)), golpe(h => { h.tumba = 1; dana(h, 50, 0, -1, 1); }), golpe(h => dana(h, 50, 0, -1, 1, 'lanzar', true))]; }
    // cazador: avisa, tumba al pastor si no se mueve, y este se levanta; si se aparta, falla
    for (const esquiva of [0, 1]) { const h = uno('cazador', { x: 8, z: 8 }); P.x = 0; P.z = 8; manada[0].x = -8; manada[0].st = 'recompone'; manada[0].t = -99; const c = caidas; let avisa = 0; for (let i = 0; i < 180; i++) { if (h.apunta > 0) avisa += 1 / 60; if (esquiva && h.apunta > 0 && h.apunta < h.H.fija) P.z += 3 / 60; P.cd = 99; mundoTick(1 / 60); if (caidas > c) break; } (out.cazador = out.cazador || []).push(caidas - c, avisa > 1.5); if (!esquiva) { lanza(); out.cazador.push(P.caido > 0); fuera(h); pasa(240); out.cazador.push(P.caido <= 0, estado); } }
    // deshacer: después de cada cosa del amanecer se vuelve exactamente a lo de antes
    { noche(['hinchado', 'explosivo', 'corredor', 'escupidor']); termina(true); comida = 200; granero = 40; mej.plaza = 0; ofertas = ['plaza', 'granero', 'golpe'].map(k => ({ k, hecha: false })); construye(0); asigna(puestos[0], corral[3]); historia = [];
      const como = () => JSON.stringify([comida, granero, mej, corral.map(z => [z.raza, z.va, !!z.casa, z.p ? z.p.i : -1, z.st, z.u.root.parent === scene]), puestos.map(p => [p.hecha, p.en && corral.indexOf(p.en)]), ofertas.map(o => o.hecha)]), a = como(), pasos = [() => compra(0), () => compra(1), () => construye(1), () => asigna(puestos[0], corral[0]), () => saca(puestos[0]), () => desmonta(puestos[0]), () => alterna(corral[0]), () => { cruza(corral[0], corral[1]); pasa(120); }], fotos = [];
      out.deshace = pasos.map(f => { f(); const cambia = como() !== a; deshaz(); return cambia && como() === a; });
      for (const f of pasos.slice(0, 4)) { fotos.push(como()); f(); } while (fotos.length) { deshaz(); out.deshace.push(como() === fotos.pop()); }
      // noche empezada sin querer: se vuelve al corral con todo igual, y pasado el principio ya no
      siguienteNoche(); const n = nNoche; pasa(300); out.deshace.push(puedeVolver()); vuelveCorral(); out.deshace.push(como() === a, estado === 'cruce', nNoche === n - 1, !humanos.length); siguienteNoche(); tNoche = 11; out.deshace.push(!puedeVolver()); }
    partidaNueva(); out.vacios = puestos.every(p => !p.hecha && !p.en);
    tactil = t; return out; });
  console.log(nombre, 'catapultas', JSON.stringify(r.catas), 'cercas', r.cercas.join()); for (const k in r.catas) assert(r.catas[k] < 38, 'la catapulta no hace daño o no vuelve: ' + k); assert(r.cercas.every(x => x), 'la cerca no frena'); assert.deepEqual(r.rompe, [true, true, true, false, 'puesto']); assert.deepEqual(r.casa, ['robado', 'descansa', 'perdido', 8]); assert.deepEqual(r.bruto, [6, 50, 50, 50]); assert.deepEqual(r.cazador, [1, true, true, true, 'noche', 0, true]); assert(r.vacios); assert(r.deshace.length === 18 && r.deshace.every(x => x), 'deshacer ' + r.deshace);
  assert.equal(r.charco, 0, 'humano congelado en el charco'); assert.deepEqual(r.escapa, ['perdido', 0, 'corral']); assert.deepEqual(r.saco, ['manada', 'cargado', 'suelo', 'monton', 'perdido', 0]);
  const malos = Object.entries(r.tiros).filter(e => e[1] > 2); assert.deepEqual(malos, [], 'más de 2 lanzamientos: ' + malos.join(' ')); assert.deepEqual(r.vida, ['descansa', false, 'corral', 17, 2]); assert.deepEqual(r.compra, [5, 70, true, false, true]); assert.deepEqual(r.fin, ['fin', 'La granja aguanta', 'Otra vez', 1, 4, 0]);
  for (const k of ['charco', 'escapa', 'saco', 'tiros', 'vida', 'compra', 'fin', 'catas', 'cercas', 'rompe', 'casa', 'bruto', 'cazador', 'vacios', 'deshace']) delete r[k];
  for (const k in r) { assert(r[k].vida < 38, k + ' no hace daño'); assert(r[k].vuelve > 0, k + ' no vuelve'); }
  // noches enteras, sin jugar (0) y con un jugador automático sencillo (1)
  const n = await p.evaluate(() => { const out = {}; const t = tactil;
    for (const nn of [1, 3]) for (const juega of [0, 1]) { nNoche = nn; let sec = 0; granero = 100; ponManada(BASICOS); empiezaNoche(); tactil = true; robos = 0; let max = 0, ms = 0, i = 0; for (; i < 6000 && estado === 'noche'; i++) { if (juega) { let b = null, bd = 99; for (const h of humanos) if (vivo(h)) { const d = dist(h, h.tipo === 'piromano' ? GRAN : P) - (h.presa ? 20 : 0); if (d < bd) { bd = d; b = h; } } joy.x = joy.y = 0; if (b) { const dx = b.x - P.x, dz = b.z - P.z, d = Math.hypot(dx, dz), c = Math.cos(CAM.giro), s = Math.sin(CAM.giro); if (d > 4) { joy.x = (dx * c - dz * s) / d; joy.y = (dx * s + dz * c) / d; } if (d < 11 && i % 30 === 0) lanza(); } } mundoTick(1 / 60); max = Math.max(max, humanos.length); if (humanos.some(h => h.tipo === 'secuestrador' && !h.visto && (h.visto = 1))) sec++; } out[`n${nn} ${juega ? 'jugando' : 'quieto'}`] = { sec, sacos: sacos.filter(s => s.st !== 'perdido').length, seg: Math.round(tNoche), granero: Math.round(granero), vencidos, robos, max, perdidos: manada.filter(z => z.st === 'perdido').length }; }
    nNoche = 1; tactil = t; return out; });
  for (const k in n) { assert(n[k].sec <= 1 && (+k[1] >= 3 || !n[k].sec), 'secuestradores: ' + k); if (k[1] === '1') assert(n[k].max === 1 && n[k].seg === 90, 'noche 1 difícil'); }
  await p.reload(); await p.waitForFunction(() => estado === 'noche', null, { timeout: 60000 }); await p.evaluate(() => { for (let i = 0; i < 900; i++) { if (i % 60 === 0) lanza(); mundoTick(1 / 60); } }); await p.waitForTimeout(700); await foto('3-accion');
  // cruce arrastrando de verdad y segunda noche con la cría
  await p.evaluate(() => { ganada = 60; termina(true); }); await p.waitForTimeout(3500); await foto('4-corral');
  const pos = await p.evaluate(() => ['hinchado', 'explosivo', 'corredor'].map(k => { const z = corral.find(z => z.raza === k), v = new THREE.Vector3(z.x, 0.8, z.z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }));
  await p.mouse.move(...pos[0]); await p.mouse.down(); await p.mouse.move(...pos[1], { steps: 5 }); await p.waitForTimeout(400); await foto('5-arrastra'); await p.mouse.up();
  await p.waitForFunction(() => corral.some(z => z.raza === 'bola'), null, { timeout: 20000 }); await p.waitForTimeout(2500); await foto('6-cria');
  const toca = l => opts.hasTouch ? p.locator(l).tap() : p.locator(l).click();
  const c0 = await p.evaluate(() => comida); await toca('.mejora:not(:disabled) >> nth=0'); assert(await p.evaluate(() => comida) < c0, 'no compra');
  // tocar un zombie lo deja en casa y otro toque lo devuelve a la manada
  const q = await p.evaluate(() => { const z = corral.find(z => z.va), v = new THREE.Vector3(z.x, 0.8, z.z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }), van = () => p.evaluate(() => corral.filter(z => z.va).length), v0 = await van();
  await p.mouse.click(...q); assert.equal(await van(), v0 - 1); await p.mouse.click(...q); assert.equal(await van(), v0);
  // construir una catapulta y arrastrar un zombie hasta su cartel
  await p.evaluate(() => { comida = 60; pintaAlba(); }); await toca('.fila[data-i="2"] [data-t="pon"]'); await p.waitForTimeout(600);
  const o = await p.evaluate(() => { const z = dentro().find(z => z.raza !== 'bola'), v = new THREE.Vector3(z.x, 0.8, z.z).project(camera), r = document.querySelector('.fila[data-i="2"]').getBoundingClientRect(); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, r.x + r.width / 2, r.y + r.height / 2]; });
  await p.mouse.move(o[0], o[1]); await p.mouse.down(); await p.mouse.move(o[2], o[3], { steps: 6 }); await p.waitForTimeout(200); await foto('6b-puesto'); await p.mouse.up(); assert(await p.evaluate(() => puestos[2].en && puestos[2].en.st === 'puesto' && !dentro().includes(puestos[2].en)), 'no entra en la catapulta');
  // sacarlo, desmontar, deshacer las dos cosas, y pausa con vuelta al corral
  const s1 = () => p.evaluate(() => [puestos[2].hecha, !!puestos[2].en]); await foto('6c-dentro');
  await toca('.fila[data-i="2"] [data-t="saca"]'); assert.deepEqual(await s1(), [true, false]); await toca('.fila[data-i="2"] [data-t="desmonta"]'); assert.deepEqual(await s1(), [false, false]); await toca('#deshacer'); await toca('#deshacer'); assert.deepEqual(await s1(), [true, true]);
  await toca('#sigue'); await toca('#pausa'); await foto('6d-pausa'); const t0 = await p.evaluate(() => tNoche); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => tNoche), t0, 'la pausa no para');
  await toca('#menuB button >> nth=2'); await foto('6e-seguro'); await toca('#menuB button >> nth=0'); await toca('#menuB button >> nth=1'); assert.deepEqual(await p.evaluate(() => [estado, nNoche, !!puestos[2].en]), ['cruce', 1, true]); await p.waitForTimeout(900); await foto('6f-vuelta');
  await toca('#sigue');
  assert.deepEqual(await p.evaluate(() => [estado, nNoche, manada.some(z => z.raza === 'bola'), manada.length]), ['noche', 2, true, 3]); await p.waitForTimeout(1500); await foto('7-noche2');
  await p.evaluate(() => { granero = 0; nNoche = 6; }); await p.waitForFunction(() => estado === 'fin'); await p.waitForTimeout(1800); await foto('8-derrota'); await toca('#sigue'); assert.deepEqual(await p.evaluate(() => [estado, nNoche, granero > 99, manada.length]), ['noche', 1, true, 4]);
  // corral lleno con la manada de 10
  await p.evaluate(() => { mej.plaza = 6; ponManada([...BASICOS, ...BASICOS, 'toro', 'bola', 'corredor', 'toro']); corral.slice(10).forEach(z => { z.va = false; }); nNoche = 8; granero = 45; empiezaNoche(); }); await p.waitForTimeout(1500); await foto('9-manada10'); await p.evaluate(() => { ganada = 25; termina(true); }); await p.waitForTimeout(3000); await foto('10-corral13');
  const info = await p.evaluate(() => renderer.info.render); assert.deepEqual(err, []); console.log(nombre, JSON.stringify(r), '\n' + Object.entries(n).map(e => e[0] + ' ' + JSON.stringify(e[1])).join('\n'), 'llamadas', info.calls, 'triángulos', info.triangles); await b.close();
}
Promise.all([prueba('movil', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), prueba('pc', { viewport: { width: 1280, height: 720 } })]).then(() => console.log('Todo bien'), e => { console.error(e); process.exit(1); });
