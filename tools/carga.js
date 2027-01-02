// Mide la carga en un móvil simulado, desde cero: node tools/carga.js [carpeta del juego] [cola de la dirección]. Lleva su propio servidor, que comprime como GitHub Pages los textos.
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const raiz = path.resolve(process.argv[2] || path.join(__dirname, '..')), cola = process.argv[3] || '', TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
// Mbps, ms de ida y vuelta y freno de la CPU. El servidor manda a tope; la red la frena el navegador
const REDES = { 'sin freno': [0, 0, 1], 'CPU 6x y 4G normal (9 Mbps)': [9, 60, 6], 'CPU 6x y 4G lenta (1,6 Mbps)': [1.6, 150, 6] };
const servidor = http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!f.startsWith(raiz) || !fs.existsSync(f)) return r.writeHead(404).end();
  const e = path.extname(f), h = { 'content-type': TIPO[e] || 'application/octet-stream' }; let d = fs.readFileSync(f); if (['.html', '.js'].includes(e)) { d = zlib.gzipSync(d); h['content-encoding'] = 'gzip'; } r.writeHead(200, { ...h, 'content-length': d.length }).end(d);
});
servidor.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [nombre, [mbps, rtt, cpu]] of Object.entries(REDES)) {
    const ts = []; let kb = 0, total = 0;
    for (let i = 0; i < 3; i++) { if (process.env.RED && !nombre.includes(process.env.RED)) break;
      const p = await (await b.newContext(devices['Pixel 5'])).newPage(), c = await p.context().newCDPSession(p), baja = []; await c.send('Network.enable'); c.on('Network.loadingFinished', e => baja.push([Date.now(), e.encodedDataLength]));
      if (mbps) await c.send('Network.emulateNetworkConditions', { offline: false, latency: rtt, downloadThroughput: mbps * 125000, uploadThroughput: 94000 }); await c.send('Emulation.setCPUThrottlingRate', { rate: cpu });
      // jugando: la noche (o el menú) está en marcha y se ha dibujado un fotograma
      await p.addInitScript(() => { const mira = () => { if (typeof estado !== 'undefined' && estado !== 'carga' && (!document.getElementById('carga') || document.getElementById('carga').hidden)) requestAnimationFrame(() => { window.juega = window.juega || performance.now(); window.juegaYa = Date.now(); }); else setTimeout(mira, 15); }; mira(); });
      await p.goto(`http://localhost:${servidor.address().port}/${cola}`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.juega, null, { timeout: 120000, polling: 50 }); const [t, ya] = await p.evaluate(() => [window.juega, window.juegaYa]); ts.push(t);
      kb = baja.filter(x => x[0] <= ya).reduce((a, x) => a + x[1], 0) / 1024; if (!mbps) { await p.waitForLoadState('networkidle'); total = baja.reduce((a, x) => a + x[1], 0) / 1024; } if (!i && process.env.DETALLE) console.log(await p.evaluate(() => JSON.stringify([...performance.getEntriesByType('resource').map(r => [r.name.split('/').pop(), Math.round(r.startTime), Math.round(r.responseEnd)]), ...performance.getEntriesByType('mark').map(m => [m.name, Math.round(m.startTime)])])));
      await p.context().close();
    }
    if (ts.length) console.log(`${nombre}: jugando en ${(ts.sort((a, b) => a - b)[1] / 1000).toFixed(1)} s (${ts.map(t => (t / 1000).toFixed(1)).join(', ')}), ${Math.round(kb)} KB bajados${total ? `, ${Math.round(total)} KB con todo` : ''}`);
  }
  await b.close(); servidor.close();
});
