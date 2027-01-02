// Posturas: que ningún humano, jefe o zombie se parta por la cintura ni flote. Servidor en el puerto 8123.
// node tools/posturas.js [carpeta de capturas]: una hoja por personaje, de frente y de lado: quieto, andando, corriendo, atacando, golpeado y caído
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), dir = process.argv[2];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1250, height: 720 } }), mal = []; p.on('pageerror', e => mal.push(e.message));
  await p.goto('http://localhost:8123/?test'); await p.waitForFunction(() => typeof estado !== 'undefined' && estado === 'noche', null, { timeout: 60000 });
  for (const n of await p.evaluate(() => ['pastor', ...Object.keys(HUMANOS), ...Object.keys(RAZAS)])) {
    const [foto, fallos] = await p.evaluate(([n, fotos]) => {
      const W = 200, H = 260, zom = !!RAZAS[n], D = HUMANOS[n] || {}, caza = n === 'cazador', e = D.escala || 1, fallos = [], V = o => o.getWorldPosition(new THREE.Vector3()), crea = () => n === 'pastor' ? creaPastor() : zom ? creaZombie(n) : creaHumano(n);
      const clips = [[caza ? 'Idle_Gun' : 'Idle', 0.3], [caza ? 'Run_Gun' : 'Walk', 0.3], [caza ? 'Run_Gun' : 'Run', 0.55], [zom ? 'Punch' : caza ? 'HitReact' : 'Slash', 0.45], ['HitReact', 0.4], ['Death', 1]], r = fotos && new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); if (r) { r.setSize(W * 6, H * 2); r.outputEncoding = renderer.outputEncoding; r.setScissorTest(true); }
      const s = new THREE.Scene(), l = new THREE.DirectionalLight(0xffffff, 1); l.position.set(2, 4, 3); s.background = new THREE.Color(0x3a4652); s.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1), l, new THREE.GridHelper(4, 4));
      clips.forEach(([c, q], i) => {
        const u = crea(); s.add(u.root); if (!u.acc[c]) { fallos.push(`${n}: sin ${c}`); return; } anima(u, c, 1, true); u.mix.update(0.2); u.act.time = u.act.getClip().duration * q * 0.999; u.mix.update(0.0001);
        // la cadera no se separa de los muslos más de lo que mide el hueso en reposo, y los pies tocan el suelo
        let sk; u.m.traverse(o => { if (o.isSkinnedMesh) sk = sk || o; }); u.root.updateMatrixWorld(true); const reposo = h => { const j = sk.skeleton.bones.findIndex(o => o.name === h); return new THREE.Vector3().setFromMatrixPosition(sk.skeleton.boneInverses[j].clone().invert().premultiply(sk.matrixWorld)); }, hay = reposo('Hips'), alto = hay.y;
        const d = V(u.hueso('Hips')).distanceTo(V(u.hueso('UpperLegL'))) - hay.distanceTo(reposo('UpperLegL')), pie = Math.min(V(u.hueso('FootL')).y, V(u.hueso('FootR')).y); if (Math.abs(d) > alto * 0.15) fallos.push(`${n} ${c}: la cadera se separa ${(d / alto).toFixed(2)}`); if (!/Run|Death/.test(c) && pie > alto * 0.15) fallos.push(`${n} ${c}: flota ${(pie / alto).toFixed(2)}`);
        if (u.huesos) proporciones(u); u.root.updateMatrixWorld(true);
        if (r) for (const v of [0, 1]) { const cam = new THREE.PerspectiveCamera(32, W / H, 0.1, 50), a = v ? 1.5 : 0.45; cam.position.set(Math.sin(a) * 6.3 * e, 2 * e, Math.cos(a) * 6.3 * e); cam.lookAt(0, 1.1 * e, 0); r.setViewport(i * W, (1 - v) * H, W, H); r.setScissor(i * W, (1 - v) * H, W, H); r.render(s, cam); } s.remove(u.root);
      });
      const foto = r ? r.domElement.toDataURL('image/png').split(',')[1] : ''; if (r) { r.dispose(); r.forceContextLoss(); } return [foto, fallos];
    }, [n, !!dir]);
    mal.push(...fallos); if (dir) fs.writeFileSync(`${dir}/postura-${n}.png`, Buffer.from(foto, 'base64'));
  }
  await b.close(); assert.deepEqual(mal, []); console.log('posturas bien');
})().catch(e => { console.error(e); process.exit(1); });
