// Dibuja el retrato y la silueta de cada raza con el propio juego y los guarda en retratos/. Pásalo al cambiar un modelo o una raza, y sube PAQ_V. Servidor en el puerto 8123.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'retratos');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); });
  await p.goto('http://localhost:8123/?nuevo'); await p.waitForFunction(() => typeof LISTO !== 'undefined' && LISTO.resto, null, { timeout: 60000 });
  const fotos = await p.evaluate(() => {
    requestAnimationFrame = () => 0; const out = {}, s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 20), d = new THREE.DirectionalLight(0xffd9a0, 0.9); d.position.set(2, 3, 4); latido.value = 0.8;
    const noche = new THREE.Color(0x26313a), luz = new THREE.Color(0xd9b06a); s.add(new THREE.HemisphereLight(0xb8cce8, 0x303030, 0.9), d); renderer.setPixelRatio(1); renderer.setSize(144, 144, false);
    for (const k of HUECOS_ALBUM) {
      const raza = k.replace('*', ''), u = creaZombie(raza, false, 1, k !== raza), q = RAZAS[raza].marco || 1, n = k.replace('*', '-rara'); u.mix.update(0.3); proporciones(u); u.root.rotation.y = 0.35; s.add(u.root); cam.position.set(0, 1.4 * q, 3.5 * q); cam.lookAt(0, 0.95 * q, 0);
      s.background = noche; renderer.render(s, cam); out[n] = canvas.toDataURL('image/webp', 0.82); enNegro(u, true); s.background = luz; renderer.render(s, cam); out[n + '-s'] = canvas.toDataURL('image/webp', 0.7); s.remove(u.root);
    } return out;
  });
  fs.mkdirSync(dir, { recursive: true }); let t = 0; for (const n in fotos) { const f = Buffer.from(fotos[n].split(',')[1], 'base64'); t += f.length; fs.writeFileSync(`${dir}/${n}.webp`, f); } console.log(Object.keys(fotos).length, 'imágenes,', Math.round(t / 1024), 'KB'); await b.close();
})();
