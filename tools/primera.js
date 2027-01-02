// Prueba de la primera visita: noche guiada en tiempo real, primer cruce, paneles que van apareciendo, menú al volver, ajustes, ?nuevo y mensajes de fallo. Servidor en el puerto 8123.
// node tools/primera.js [carpeta de capturas] [filtro: movil|hor|pc|paneles|fallos]
const { chromium } = require('playwright'), assert = require('assert'), abre = require('./abre'), dir = process.argv[2], SOLO = new RegExp(process.argv[3] || ''), URL = 'http://localhost:8123/';
const PANT = { movil: [390, 844], hor: [844, 390], pc: [1280, 720] };
async function pagina(k) { const [width, height] = PANT[k], b = await chromium.launch(), p = await (await b.newContext({ viewport: { width, height }, hasTouch: k !== 'pc', isMobile: k !== 'pc' })).newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.stack)); p.foto = async n => dir && p.screenshot({ path: `${dir}/p-${k}-${n}.png` }); p.toca = l => k === 'pc' ? p.locator(l).click() : p.locator(l).tap(); return p; }
const enJuego = p => p.waitForFunction(() => window.enMarcha, null, { timeout: 60000 }), enSu = p => p.evaluate(() => !$('dedo').hidden);
// Como un jugador nuevo que sigue la mano. Los tiempos son los del juego: el ordenador de las pruebas dibuja despacio
async function jugador(k) {
  const p = await pagina(k); await p.goto(URL); await enJuego(p);
  await p.evaluate(() => { const real = mundoTick; window.T = 0; window.V = {}; const ve = (n, si) => { if (si && V[n] === undefined) V[n] = +T.toFixed(1); }; mundoTick = dt => { real(dt); T += dt; ve('enemigo', humanos.some(h => { const v = enPantalla(h.x, 0.8, h.z); return v[0] > 0 && v[0] < innerWidth && v[1] > 0 && v[1] < innerHeight; })); ve('lanza', guia.suyos); ve('explosion', guia.bum); ve('alba', estado === 'cruce'); ve('cria', corral.some(z => z.raza === 'bola')); }; });
  await p.waitForFunction(() => !$('dedo').hidden); assert.deepEqual(await p.evaluate(() => [estado, $('menu').hidden, $('pausa').checkVisibility(), $('monedas').checkVisibility(), manada.length]), ['noche', true, true, false, 1], 'arranque'); await p.foto('1-mano');
  const lanza = async () => { if (k !== 'pc') return p.locator('#lanzar').tap(); const c = await p.evaluate(() => { const h = humanos.find(vivo); return h ? enPantalla(h.x, 0.8, h.z) : [640, 300]; }); await p.mouse.click(...c); };
  await lanza(); let ult = 1;
  for (;;) { const [e, n, t] = await p.evaluate(() => [estado, manada.length, tNoche]); if (e !== 'noche') break; if (n !== ult) { ult = n; await p.foto('2-llega' + n); } if (t < 29) await lanza(); await p.waitForTimeout(400); }
  await p.waitForFunction(() => pasoGuia()?.length === 4); await p.waitForTimeout(1200); await p.foto('3-alba'); assert.deepEqual(await p.evaluate(() => [$('mejoras').textContent + $('puestos').textContent, $('verAlbum').checkVisibility(), $('otras').checkVisibility(), granero, sacos.every(s => s.st !== 'perdido')]), ['', false, false, 100, true], 'paneles de más o noche perdida');
  const c = await p.evaluate(() => pasoGuia()); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[2], c[3], { steps: 6 }); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForFunction(() => V.cria); await p.foto('4-cria');
  const v = await p.evaluate(() => V); console.log(k, JSON.stringify(v)); assert(v.enemigo < 2 && v.lanza < 5 && v.alba >= 39 && v.alba < 46 && v.cria < 60, 'tiempos'); assert(v.explosion > 30);
  await p.waitForFunction(() => !escena && $('sigue').checkVisibility({ visibilityProperty: true })); await p.waitForTimeout(500); assert(await enSu(p), 'la mano no señala seguir'); await p.toca('#sigue'); assert.equal(await p.evaluate(() => estado + nNoche), 'noche2'); assert.deepEqual(p.err, []); await p.context().browser().close();
}
async function paneles() {
  const p = await pagina('movil'), ev = (f, a) => p.evaluate(f, a); await abre(p, '', true);
  // quien no toca nada tampoco pierde la noche 1
  assert.deepEqual(await ev(() => { const g = granero; for (let i = 0; i < 3600 && estado === 'noche'; i++) mundoTick(1 / 60); return [estado, granero === g, corral.length, guia.bum > 0]; }), ['cruce', true, 5, true]);
  const ve = () => ev(() => [!!$('puestos').textContent, !!$('mejoras').textContent, $('verAlbum').checkVisibility({ visibilityProperty: true }), $('sigue').checkVisibility({ visibilityProperty: true })]), aAlba = () => ev(() => { siguienteNoche(); termina(true); });
  assert.deepEqual(await ve(), [false, false, false, false], 'noche 1'); await ev(() => { const [a, b] = parejaGuia(); cruza(a, b); saltaNacer(); muestraNombre(null); }); await aAlba(); await p.waitForTimeout(2500); assert.deepEqual(await ve(), [true, false, true, true], 'noche 2'); assert(await enSu(p)); await p.foto('5-alba2');
  // la mano lleva a construir y luego a meter a alguien
  await p.toca('.fila[data-i="2"] [data-t="pon"]'); await p.waitForTimeout(400); assert.equal(await ev(() => pasoGuia()?.length), 4); await p.foto('6-mete'); await ev(() => asigna(puestos[2], dentro()[0])); assert.equal(await ev(() => pasoGuia()), null);
  await aAlba(); await p.waitForTimeout(2500); assert.deepEqual(await ve(), [true, true, true, true], 'noche 3'); assert(await enSu(p)); await p.foto('7-alba3');
  // las monedas y el Cobertizo, al perder
  await ev(() => { siguienteNoche(); }); assert.equal(await ev(() => $('monedas').checkVisibility()), false); await ev(() => { granero = 0; termina(false); }); await p.waitForTimeout(3500); assert(await enSu(p), 'la mano no lleva al Cobertizo'); await p.foto('8-derrota'); await p.toca('#verCob'); await p.waitForTimeout(300); assert(await enSu(p)); await p.foto('9-cobertizo'); await p.toca('#cobVolver'); await p.toca('#sigue'); assert.deepEqual(await ev(() => [estado, manada.length, $('monedas').checkVisibility(), duraNoche()]), ['noche', 4, true, 90]);
  // al volver, menú: todo se abre y se cierra, y los ajustes se guardan
  await ev(() => salva()); await p.goto(URL); await enJuego(p); assert.equal(await ev(() => estado), 'inicio'); const b = t => p.toca(`#menuB button:has-text("${t}")`); await p.foto('10-menu');
  await b('Cobertizo'); await p.toca('#cobVolver'); await b('Álbum'); await p.toca('#cierra'); await b('Retos'); await b('Volver'); await b('Ajustes'); await b('Sonido'); await b('Calidad'); await p.foto('11-ajustes'); await b('Volver'); await p.goto(URL); await enJuego(p); assert.deepEqual(await ev(() => [ajustes.sonido, ajustes.calidad, estado]), [false, 'baja', 'inicio']); await b('Jugar'); await p.waitForFunction(() => estado === 'noche'); assert.equal(await ev(() => manada.length), 4);
  // ?nuevo: como el primer día, sin tocar el guardado de verdad
  const real = await ev(() => localStorage.getItem('pastor.guardado')); for (let i = 0; i < 2; i++) { await p.goto(URL + '?nuevo'); await enJuego(p); assert.deepEqual(await ev(() => [estado, guiada(), record]), ['noche', true, 1]); } assert.equal(await ev(() => localStorage.getItem('pastor.guardado')), real);
  assert.deepEqual(p.err, []); await p.context().browser().close(); console.log('paneles bien');
}
async function fallos() {
  const p = await pagina('movil'), ev = (f, a) => p.evaluate(f, a), texto = t => p.waitForFunction(t => !$('carga').hidden && $('cargaT').textContent.includes(t), t, { timeout: 20000 });
  // sin red al empezar: lo dice, y reintentar arranca
  await p.route('**/paquetes/*', r => r.abort()); await p.goto(URL); await texto('No llega la conexión'); await p.foto('12-sinred'); await p.unroute('**/paquetes/*'); await p.toca('#cargaB'); await enJuego(p); assert.equal(await ev(() => estado), 'noche');
  // se corta con la noche ya empezada: se sigue jugando, espera al amanecer y continúa solo al volver
  await p.route('**/paquetes/c*', r => r.abort()); await p.goto(URL); await enJuego(p); await p.waitForTimeout(3500); assert.equal(await ev(() => $('carga').hidden), true, 'molesta mientras se juega'); await ev(() => { velocidad = 20; }); await texto('No llega la conexión'); await p.unroute('**/paquetes/c*'); await p.waitForFunction(() => estado === 'cruce', null, { timeout: 30000 });
  assert.deepEqual(p.err, []);
  // un archivo del juego que no llega, y un navegador sin 3D
  await p.route('**/js/juego.js*', r => r.abort()); await p.goto(URL); await p.waitForFunction(() => document.getElementById('carga').classList.contains('mal')); const f1 = await p.locator('#carga').innerText(); await p.foto('13-archivo'); await p.unroute('**/js/juego.js*'); assert(/conexión/.test(f1) && await p.locator('#cargaB').isVisible(), f1);
  await p.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; }); await p.goto(URL); await p.waitForFunction(() => document.getElementById('carga').classList.contains('mal')); const f2 = await p.locator('#carga').innerText(); await p.foto('14-sin3d'); console.log('fallos bien:', JSON.stringify([f1, f2])); assert(/3D/.test(f2), f2); await p.context().browser().close();
}
Promise.all([...Object.keys(PANT).map(k => [k, () => jugador(k)]), ['paneles', paneles], ['fallos', fallos]].filter(x => SOLO.test(x[0])).map(x => x[1]())).then(() => console.log('primera visita bien'), e => { console.error(e); process.exit(1); });
