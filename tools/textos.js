// Comprueba que ningún texto se sale de su recuadro, se corta, se solapa con otro o pisa un clavo, con los nombres más largos y cifras de 3 números.
// node tools/textos.js [carpeta de capturas] [filtro de pantalla]. Servidor en el puerto 8123.
const { chromium } = require('playwright'), dir = process.argv[2], SOLO = new RegExp(process.argv[3] || '');
const PANT = { m360: [360, 800], m390: [390, 844], h800: [800, 360], h844: [844, 390], h667: [667, 375], pc: [1280, 720] };
function revisa(raiz) {
  const malos = [], ts = [], w = document.createTreeWalker(document.querySelector(raiz), NodeFilter.SHOW_TEXT), dentro = (a, b, m = 1) => a.left >= b.left - m && a.right <= b.right + m && a.top >= b.top - m && a.bottom <= b.bottom + m;
  while (w.nextNode()) {
    const n = w.currentNode, e = n.parentElement, t = n.data.trim(); if (!t || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const g = document.createRange(); g.selectNodeContents(n); const caja = e.closest('button,.tabla,.et b,figure');
    for (const r of g.getClientRects()) {
      const q = { left: r.left, right: r.right, top: r.top + r.height * 0.12, bottom: r.bottom - r.height * 0.12 };   // sin el aire de la letra
      if (!dentro(q, { left: 0, top: 0, right: innerWidth, bottom: innerHeight })) malos.push('fuera de la pantalla: ' + t);
      if (caja && !(e.matches('b') && !caja.matches('b')) && !dentro(q, caja.getBoundingClientRect())) malos.push('se sale: ' + t);
      if (caja && !e.matches('b') && caja.matches('.tabla') && getComputedStyle(caja).backgroundImage.includes('radial')) { const c = caja.getBoundingClientRect(); for (const x of [c.left + 10, c.right - 10]) if (q.left < x + 4 && q.right > x - 4 && q.top < c.top + 14 && q.bottom > c.top + 6) malos.push('pisa un clavo: ' + t); }
      for (const o of ts) if (o.n !== n && q.left < o.q.right - 1 && o.q.left < q.right - 1 && q.top < o.q.bottom - 1 && o.q.top < q.bottom - 1) malos.push(`se solapan: ${t} / ${o.t}`);
      ts.push({ n, q, t });
    }
  }
  return [...new Set(malos)];
}
async function mira(k) {
  const [width, height] = PANT[k], b = await chromium.launch(), p = await (await b.newContext({ viewport: { width, height }, hasTouch: k !== 'pc', isMobile: k !== 'pc' })).newPage(), mal = []; p.on('pageerror', e => mal.push('error: ' + e.message));
  const ve = async (n, raiz = '#cruce') => { for (const m of await p.evaluate(revisa, raiz)) mal.push(`${n}: ${m}`); if (dir) await p.screenshot({ path: `${dir}/t-${k}-${n}.png` }); }, pasos = n => p.evaluate(n => { for (let i = 0; i < n; i++) real(1 / 60); for (let i = 0; i < 90; i++) mueveCamara(1 / 30); real(1e-4); }, n);
  const cuenta = () => p.waitForFunction(() => document.querySelector('.monedas.ya'), null, { timeout: 60000 });
  await p.goto('http://localhost:8123/'); await p.waitForFunction(() => estado === 'noche', null, { timeout: 60000 });
  // corral a tope: 14 zombies, precios y comida de 3 cifras, defensas con y sin construir
  await p.evaluate(() => { window.real = mundoTick; mundoTick = () => {}; vistos = [...BASICOS]; nNoche = 8; mej.plaza = 6; ganada = 175; perdida = 16; comida = 1040; granero = 45; Object.assign(mej, { golpe: 6, vida: 7, vara: 7, recarga: 5 });
    ponManada([...Object.values(CRUCES).map((r, i) => [r, 1 + i % 3, i % 2 > 0]), ...BASICOS]); termina(true); for (const i of [0, 3]) { construye(i); asigna(puestos[i], corral[i]); } construye(4); for (const z of corral) z.llega = 0; });
  await pasos(60); await ve('lleno');
  await p.evaluate(() => { comida = 3; pintaAlba('Rociador raro III: 31 % más fuerte'); }); await pasos(5); await ve('pobre');
  // todos los zombies quedan a la vista, entre los paneles
  await p.evaluate(() => { comida = 1040; nOtras = 9; pintaAlba(); }); await pasos(5); await ve('otras');
  const tapa = () => p.evaluate(() => { const R = ['cartel', 'puestos', 'pie'].map(i => $(i).getBoundingClientRect()); return dentro().filter(z => { const v = new THREE.Vector3(z.x, 0.9, z.z).project(camera), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; return x < 0 || x > innerWidth || y < 0 || y > innerHeight || R.some(r => x > r.left && x < r.right && y > r.top && y < r.bottom); }).map(z => z.R.nombre); }); const t1 = await tapa(); if (t1.length) mal.push('debajo de un panel: ' + t1);
  // nacimientos: silueta, raza nueva, rara con el nombre más largo, nivel 3; y la vuelta de los paneles
  const nace = async (n, rs, sin) => { await p.evaluate(([rs, sin]) => { muestraNombre(null); ponManada(rs); sinRara = sin; suerte = []; nCruce = 0; const a = Math.random; Math.random = () => 0.5; cruza(corral[0], corral[1]); Math.random = a; }, [rs, sin]); await p.waitForFunction(() => !$('pie').checkVisibility({ visibilityProperty: true })); if (n === 'nueva') { await pasos(66); await ve('silueta'); } await pasos(120); await ve(n);
    const s = await p.evaluate(() => { const v = new THREE.Vector3(cria.x, 1, cria.z).project(camera), n = $('nombre').getBoundingClientRect(); return [Math.abs(v.x) < 0.15, (1 - v.y) / 2 * innerHeight > n.bottom && v.y > -0.9, $('pie').checkVisibility({ visibilityProperty: true })]; }); if (!s[0] || !s[1] || s[2]) mal.push(n + ': cría descentrada o paneles a la vista ' + s); };
  await nace('nueva', ['corredor', 'escupidor', 'hinchado', 'hinchado', 'explosivo', 'bola', 'toro', 'cuba', 'corredor', 'corredor'], 0); await nace('rara', ['escupidor', 'escupidor', 'corredor'], 10); await nace('nivel', [['manantial', 2, true], ['manantial', 1], 'corredor'], 0);
  await p.mouse.click(width / 2, height / 2); await p.waitForTimeout(350); await pasos(40); if (await p.evaluate(() => escena || !$('pie').checkVisibility({ visibilityProperty: true, opacityProperty: true }))) mal.push('los paneles no vuelven'); await ve('despues'); const t2 = await tapa(); if (t2.length) mal.push('la cría queda tapada: ' + t2);
  await p.evaluate(() => { vistos = [...HUECOS_ALBUM]; abreAlbum(); }); await ve('album', '#album'); await p.evaluate(() => { cierraAlbum(); vistosIni = HUECOS_ALBUM.slice(0, 12); granero = 0; nNoche = 10; retosHechos = ['defensas']; logros = ['defensas']; jefesV = ['capataz', 'coleccionista']; monedas = 900; termina(false); }); await cuenta(); await ve('final');
  const sale = await p.evaluate(() => { const c = $('cartel').getBoundingClientRect(), q = $('pie').getBoundingClientRect(); return c.bottom > q.top; }); if (sale) mal.push('el resumen pisa los botones');
  // Cobertizo con todo a medias y con todo comprado, pausa con retos y los cuatro salvajes
  await p.evaluate(() => { monedas = 1040; for (const k in COBERTIZO) cobertizo[k] = COBERTIZO[k].max - 1; abreCobertizo(); compraCob('golpe'); }); await ve('cobertizo', '#cobertizo'); await p.evaluate(() => { for (const k in COBERTIZO) cobertizo[k] = COBERTIZO[k].max; pintaCobertizo(); }); await ve('cobertizo-lleno', '#cobertizo'); await p.evaluate(() => { for (const k in COBERTIZO) cobertizo[k] = 0; cierraCobertizo(); partidaNueva(); pausa(); }); await ve('pausa', '#menu'); await p.evaluate(() => { nNoche = 8; pintaMenu(true); }); await ve('seguro', '#menu');
  await p.evaluate(() => { sigue(); nNoche = 1; cobertizo.salvaje = 3; partidaNueva(); termina(true); }); await ve('salvajes', '#premio'); await p.evaluate(() => { porDecir = ['defensas']; premio = null; cierraPremio(); pintaAlba(diceLogro()); }); await pasos(5); await ve('logro');
  // jefes: cartel, barra con el aviso más largo, premio y victoria con 10 zombies
  await p.evaluate(() => { partidaNueva(); nNoche = 10; mej.plaza = 6; ponManada([['manantial', 3, true], ['rociador', 3, true], ...Object.values(CRUCES).slice(0, 8)]); empiezaNoche(); tSale = 1e9; for (let i = 0; i < 300 && !presenta; i++) real(1 / 60); }); await p.evaluate(() => Promise.all($('jefe').firstElementChild.getAnimations().map(a => a.finished)).then(() => 0)); await ve('cartel', '#jefe');
  await p.evaluate(() => { for (let i = 0; i < 200; i++) real(1 / 60); deHumanos = 888; pintaMonedas(); aviso('Copia a tu Manantial raro III. Golpéala antes de que lo lance', 99); }); await p.waitForTimeout(400); await ve('jefe', 'body');
  const pisa = await p.evaluate(() => { const g = document.createRange(); g.selectNodeContents($('aviso')); const o = ['pausa', 'monedas', 'vidaJefe', 'hud', 'razas'].filter(i => $(i).checkVisibility()).map(i => [i, $(i).getBoundingClientRect()]); return o.filter(([, b]) => [...g.getClientRects()].some(r => r.left < b.right && r.right > b.left && r.top + 3 < b.bottom && r.bottom - 3 > b.top)).map(x => x[0]); }); const pares = await p.evaluate(() => { const c = i => $(i).getBoundingClientRect(), x = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; return [['vidaJefe', 'razas'], ['vidaJefe', 'hud'], ['vidaJefe', 'pausa'], ['hud', 'pausa'], ['monedas', 'pausa'], ['monedas', 'hud'], ['monedas', 'vidaJefe'], ['monedas', 'razas']].filter(([a, b]) => x(c(a), c(b))).map(q => q.join(' y ')); }); if (pares.length) mal.push('se tapan: ' + pares); if (pisa.length) mal.push('el aviso pisa: ' + pisa);
  await p.evaluate(() => { nNoche = 15; termina(true); premio = ['manantial', 'mecha', 'rociador'].map(raza => ({ raza, nivel: 2, rara: false })); abrePremio(); }); await ve('premio', '#premio'); await p.evaluate(() => { cierraPremio(); pintaAlba(); }); await ve('pendiente');
  await p.evaluate(() => { nNoche = 10; jefesV = ['capataz', 'coleccionista']; vistosIni = [...BASICOS]; logros = ['lanza']; termina(true); }); await pasos(5); await cuenta(); await ve('victoria');
  if (await p.evaluate(() => { const c = $('cartel').getBoundingClientRect(), q = $('pie').getBoundingClientRect(); return c.bottom > q.top; })) mal.push('la victoria pisa los botones');
  await b.close(); console.log(k, mal.length ? '\n  ' + mal.join('\n  ') : 'bien'); return mal.length;
}
Promise.all(Object.keys(PANT).filter(k => SOLO.test(k)).map(mira)).then(r => process.exit(r.some(x => x) ? 1 : 0), e => { console.error(e); process.exit(1); });
