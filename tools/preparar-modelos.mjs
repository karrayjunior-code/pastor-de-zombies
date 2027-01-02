// Aligera los modelos originales y los deja en models/. Uso: node preparar-modelos.mjs <carpeta-originales> <models> [solo estos, separados por comas]
// Requiere: npm i @gltf-transform/core @gltf-transform/functions meshoptimizer
import { NodeIO, Document } from '@gltf-transform/core';
import { prune, dedup, weld, simplify, resample } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import fs from 'fs';
import { createRequire } from 'module';
const THREE = createRequire(import.meta.url)(process.env.THREE || '../vendor/three.min.js');
const [src, out, solo] = process.argv.slice(2), io = new NodeIO();
// salida: [origen, animaciones que se quedan, nodos que se quitan, proporción de triángulos, error]
// El maíz pierde las normales para poder simplificarlo; se recalculan en el juego
const Z = ['Idle', 'Run', 'Walk', 'Punch', 'Run_Attack', 'Jump_Idle', 'HitReact', 'Death'];
const H = ['Idle', 'Run', 'Walk', 'Slash', 'HitReact', 'Death'];
const LIST = {
  hinchado: ['Zombie_Chubby.gltf', Z, [], 0.7], corredor: ['Zombie_Basic.gltf', Z, [], 0.55], brazo: ['Zombie_Arm.gltf', Z, [], 0.7],
  pastor: ['Shaun.gltf', H, ['SMG'], 0.5], ladron: ['Sam.gltf', H, ['Pistol'], 0.4], piromano: ['Matt.gltf', H, ['Knife', 'WoodenBat_Saw'], 0.4],
  secuestrador: ['Lis.gltf', H, ['Guitar', 'Shoulder'], 0.4], saco: ['Saco.glb', [], [], 1],
  maiz: ['Corn_4.glb', [], [], 0.35, 0.2], arbol: ['CommonTree_Dead_3.glb', [], [], 1], paja: ['Hay.glb', [], [], 1], antorcha: ['WoodenTorch_Fire.glb', [], [], 1],
  cazador: ['Sam.gltf', ['Idle_Gun', 'Run_Gun', 'HitReact', 'Death'], [], 0.4], bruto: ['Matt.gltf', H, ['Knife'], 0.4],
  escudo: ['Shield_Heater.glb', [], [], 1], carro: ['Cart.glb', [], [], 1], pala: ['Shovel.glb', [], [], 1], cerca: ['Fence_Medieval.glb', [], [], 1],
  barril: ['Barrel.glb', [], [], 1], bombona: ['PropaneTank.glb', [], [], 0.6], vela: ['Candle.glb', [], [], 1], caldero: ['Cauldron.glb', [], [], 0.7], tronco: ['WoodLog.glb', [], [], 1], tubo: ['Pipe_End.glb', [], [], 0.5], botella: ['WaterBottle_2.glb', [], [], 0.7], hombreras: ['ShoulderPads.glb', [], [], 1], bandera: ['Flag.glb', [], [], 1],
  camioneta: ['Camioneta.gltf', [], [], 0.7], capataz: ['M_Farmer.glb', H, [], 0.6], coleccionista: ['W_Suit.glb', H, [], 0.45],   // estos dos vienen sin animar: `anima` les pasa las de Matt (bruto.glb). `viste` monta a la segunda con W_Formal y W_Witch
  farol: ['Streetlight_Single.glb', [], [], 1], jaula: ['Light_Cube.glb', [], [], 1],
  granero: ['Barn.obj'], valla: ['Fence.obj'], silo: ['Silo.obj'],
};
function obj(file) {   // OBJ + MTL de Blender a un documento glTF (un primitivo por material)
  const doc = new Document(), buf = doc.createBuffer(), V = [], N = [], groups = {}, kd = {}; let m = '';
  for (const l of fs.readFileSync(file.replace('.obj', '.mtl'), 'utf8').split('\n')) { const p = l.trim().split(/\s+/); if (p[0] === 'newmtl') m = p[1]; if (p[0] === 'Kd') kd[m] = p.slice(1).map(Number); }
  for (const l of fs.readFileSync(file, 'utf8').split('\n')) {
    const p = l.trim().split(/\s+/);
    if (p[0] === 'v') V.push(p.slice(1).map(Number)); else if (p[0] === 'vn') N.push(p.slice(1).map(Number)); else if (p[0] === 'usemtl') m = p[1];
    else if (p[0] === 'f') { const c = p.slice(1).map(s => s.split('/')), g = groups[m] = groups[m] || { p: [], n: [] };
      for (let i = 1; i < c.length - 1; i++) for (const k of [c[0], c[i], c[i + 1]]) { g.p.push(...V[k[0] - 1]); g.n.push(...N[k[2] - 1]); } }
  }
  const mesh = doc.createMesh('m');
  for (const k in groups) mesh.addPrimitive(doc.createPrimitive().setMaterial(doc.createMaterial(k).setBaseColorFactor([...kd[k], 1]))
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(groups[k].p)).setBuffer(buf))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(groups[k].n)).setBuffer(buf)));
  doc.createScene().addChild(doc.createNode('n').setMesh(mesh)); return doc;
}
// Pasa las animaciones de un modelo a otro con los mismos nombres de hueso: cada hueso gira en el mundo lo mismo que en el original
// recta: cuánto se estiran las piernas hacia la pose de reposo, para quien no va agachado
async function anima(doc, file, clips, recta = 0, farol = false) {
  const de = await io.read(file), A = de.getRoot(), B = doc.getRoot(), T = () => new THREE.Vector3(), q = () => new THREE.Quaternion(), M4 = () => new THREE.Matrix4(), padre = n => n.listParents().find(p => p.propertyType === 'Node');
  const local = (n, pose = {}, pos = {}) => M4().compose(pos[n.getName()] || T().fromArray(n.getTranslation()), pose[n.getName()] || q().fromArray(n.getRotation()), T().fromArray(n.getScale()));
  const mundo = (n, pose, pos) => { const m = M4(); for (; n; n = padre(n)) m.premultiply(local(n, pose, pos)); return m; }, giro = m => { const r = q(); m.decompose(T(), r, T()); return r; }, sitio = m => T().setFromMatrixPosition(m);
  // en las mujeres las piernas cuelgan de la raíz y no de la cadera: sin esto, al mover la cadera el torso se va y las piernas se quedan
  const nodo = k => B.listNodes().find(n => n.getName() === k), cad = nodo('Hips');
  for (const k of ['UpperLeg.L', 'UpperLeg.R']) { const n = nodo(k), p = padre(n); if (p === cad) continue; const m = mundo(cad).invert().multiply(mundo(n)), t = T(), r = q(), e = T(); m.decompose(t, r, e); p.removeChild(n); cad.addChild(n); n.setTranslation(t.toArray()).setRotation(r.toArray()).setScale(e.toArray()); }
  // pose de reposo de cada hueso, en el mundo: en la piel viene en el espacio de la malla y se corrige con la raíz
  const arbol = root => { const skin = root.listSkins()[0], ib = skin.getInverseBindMatrices(), hs = {}; skin.listJoints().forEach((n, i) => { hs[n.getName()] = { n, m: M4().fromArray(ib.getElement(i, [])).invert() }; }); const c = mundo(hs.Root.n).multiply(hs.Root.m.clone().invert()); for (const h of Object.values(hs)) { h.m.premultiply(c); h.w = giro(h.m); h.p = sitio(h.m); } return hs; };
  const a = arbol(A), b = arbol(B), esc = b.Hips.p.y / a.Hips.p.y;
  const buf = B.listBuffers()[0], acc = (t, v) => doc.createAccessor().setType(t).setArray(new Float32Array(v)).setBuffer(buf), orden = []; B.listScenes()[0].traverse(n => { if (b[n.getName()] && a[n.getName()]) orden.push(n); });
  for (const clip of A.listAnimations().filter(c => clips.includes(c.getName()))) {
    const ch = {}; let dur = 0; for (const c of clip.listChannels()) { const s = c.getSampler(), t = s.getInput().getArray(); dur = Math.max(dur, t[t.length - 1]); (ch[c.getTargetNode().getName()] = ch[c.getTargetNode().getName()] || {})[c.getTargetPath()] = s; }
    const lee = (s, t, n) => { const I = s.getInput().getArray(), O = s.getOutput(); let i = 0; while (i < I.length - 2 && I[i + 1] < t) i++; const j = Math.min(i + 1, I.length - 1), f = j > i ? Math.min(1, Math.max(0, (t - I[i]) / (I[j] - I[i]))) : 0, x = O.getElement(i, []), y = O.getElement(j, []); return n === 4 ? q().fromArray(x).slerp(q().fromArray(y), f) : T().fromArray(x).lerp(T().fromArray(y), f); };
    const N = Math.max(2, Math.round(dur * 24)), ts = [...Array(N + 1)].map((_, i) => i / N * dur), rot = {}, pos = [], cae = clip.getName() === 'Death', k = cae ? 0 : recta;
    for (const t of ts) {
      const pa = {}, ta = {}, pb = {}, tb = {}; for (const n in ch) { if (ch[n].rotation) pa[n] = lee(ch[n].rotation, t, 4); if (ch[n].translation) ta[n] = lee(ch[n].translation, t, 3); }
      for (const n of orden) {
        const h = n.getName(), p = padre(n), w = giro(mundo(a[h].n, pa, ta)).multiply(a[h].w.clone().invert()).multiply(b[h].w); if (/Leg/.test(h)) w.slerp(b[h].w, k);
        if (farol && !cae && FAROL[h]) w.copy(FAROL[h](b[h].w));
        // la cadera se mueve en el mundo lo mismo que en el original, a su escala: cada raíz tiene sus ejes y su tamaño
        if (h === 'Hips') { tb[h] = sitio(mundo(a[h].n, pa, ta)).sub(a[h].p); tb[h].multiplyScalar(esc); tb[h].y *= 1 - k; tb[h].add(b[h].p).applyMatrix4(mundo(p, pb, tb).invert()); pos.push(...tb[h].toArray()); }
        pb[h] = giro(mundo(p, pb, tb)).invert().multiply(w); (rot[h] = rot[h] || []).push(...pb[h].toArray());
      }
    }
    const an = doc.createAnimation(clip.getName()), ti = acc('SCALAR', ts), pon = (n, ruta, v, tipo) => { const s = doc.createAnimationSampler().setInput(ti).setOutput(acc(tipo, v)); an.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(n).setTargetPath(ruta).setSampler(s)); };
    for (const h in rot) pon(b[h].n, 'rotation', rot[h], 'VEC4'); pon(b.Hips.n, 'translation', pos, 'VEC3');
  }
}
// El brazo izquierdo de la Coleccionista va siempre levantado con el farol. En reposo está en cruz, hacia +x
const gira = (...e) => w => new THREE.Quaternion().setFromEuler(new THREE.Euler(...e, 'YXZ')).multiply(w), FAROL = { 'UpperArm.L': gira(0, -0.75, -0.75), 'LowerArm.L': gira(0, -1.2, 0.25), 'Hand.L': gira(0, -1.2, 0.1) };
// La Coleccionista: chaqueta y cara de Suit, falda de Formal estirada hasta los pies y sombrero de Witch sin la punta. Los tres comparten esqueleto. En la malla z es la altura (0.018 = 1,8 m) y -y, el frente
async function viste(doc) {
  const R = doc.getRoot(), buf = R.listBuffers()[0], de = { Suit: R, Formal: (await io.read(`${src}/W_Formal.glb`)).getRoot(), Witch: (await io.read(`${src}/W_Witch.glb`)).getRoot() }, ABRIGO = [0.022, 0.019, 0.03], BANDA = [0.13, 0.05, 0.28], piel = R.listSkins()[0], hueso = k => piel.listJoints().findIndex(n => n.getName() === k);
  const falda = ([x, y, z], w) => { const t = (0.0113 - z) / 0.0048, a = Math.atan2(y, x), lado = Math.min(1, Math.max(0, 0.5 + x / 0.0016)); w.j = [hueso('Hips'), hueso('UpperLeg.L'), hueso('UpperLeg.R'), 0]; w.w = [1 - 0.3 * t, 0.3 * t * lado, 0.3 * t * (1 - lado), 0]; return [x * (1.06 + 0.5 * t), (y + 0.0006) * (1.12 + 0.55 * t) - 0.0006, 0.0115 - t * 0.0103 + (t > 0.9 ? 0.0005 * Math.sin(a * 7) : 0)]; };
  const ala = ([x, y, z]) => { const dx = x, dy = y + 0.0004, r = Math.hypot(dx, dy); return z > 0.0192 ? [0.0001 + (x - 0.0009) * 0.3, -0.0004 + (y - 0.0003) * 0.3, 0.0195] : r > 0.00125 ? [dx * 1.5, dy * 1.5 - 0.0004, 0.0181 - 0.16 * (r - 0.001) + 0.12 * (z - 0.0175)] : [x, y, 0.0178 + (z - 0.0178) * 1.5]; };
  const PARTES = [['Suit', 'Suit_Body', 'Black', ABRIGO], ['Suit', 'Suit_Body', 'White', BANDA], ['Suit', 'Suit_Body', 'Skin', [0.42, 0.38, 0.4]], ['Suit', 'Suit_Feet', 'Black', [0.02, 0.018, 0.025]], ['Formal', 'Formal_Legs', 'LimeGreen', ABRIGO, falda],
    ['Formal', 'Formal_Body', 'Gold', [0.1, 0.05, 0.025], ([x, y, z]) => [x * 1.22, (y + 0.0008) * 1.25 - 0.0008, z - 0.0002]], ['Witch', 'Witch_Head', 'Skin', [0.42, 0.38, 0.4]], ['Witch', 'Witch_Head', 'Hair_Black', [0.25, 0.25, 0.28]], ['Witch', 'Witch_Head', 'Brown', [0.3, 0.06, 0.6]], ['Witch', 'Witch_Head', 'Gold', BANDA, ala], ['Witch', 'Witch_Head', 'Purple', ABRIGO, ala]];
  const P = [], C = [], J = [], W = [], I = [];
  for (const [f, malla, mat, color, mueve = v => v] of PARTES) {
    const nodo = de[f].listNodes().find(n => n.getMesh() && n.getMesh().getName() === malla), js = nodo.getSkin().listJoints().map(n => hueso(n.getName())), p = nodo.getMesh().listPrimitives().find(p => p.getMaterial().getName() === mat), at = k => p.getAttribute(k), n0 = P.length / 3;
    for (let i = 0; i < at('POSITION').getCount(); i++) { const w = { j: at('JOINTS_0').getElement(i, []).map(k => js[k]), w: at('WEIGHTS_0').getElement(i, []) }; P.push(...mueve(at('POSITION').getElement(i, []), w)); C.push(...color); J.push(...w.j); W.push(...w.w); }
    for (const k of p.getIndices().getArray()) I.push(n0 + k);
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals();   // los cantos vivos ya vienen con los vértices repetidos
  const acc = (t, v) => doc.createAccessor().setType(t).setArray(v).setBuffer(buf), pr = doc.createPrimitive().setMaterial(doc.createMaterial('uno')).setIndices(acc('SCALAR', new Uint16Array(I)));
  for (const [k, t, v] of [['POSITION', 'VEC3', new Float32Array(P)], ['NORMAL', 'VEC3', G.attributes.normal.array], ['COLOR_0', 'VEC3', new Float32Array(C)], ['JOINTS_0', 'VEC4', new Uint8Array(J)], ['WEIGHTS_0', 'VEC4', new Float32Array(W)]]) pr.setAttribute(k, acc(t, v));
  const nodos = R.listNodes().filter(n => n.getMesh()); nodos.slice(1).forEach(n => n.dispose()); nodos[0].setMesh(doc.createMesh('coleccionista').addPrimitive(pr)).setSkin(piel);
}
// Una pieza suelta de un modelo: del farol de calle, solo la cabeza; de la lámpara de cubo, el marco, repetido más estrecho para que haga de barrotes
function recorta(doc, name) {
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    const k = p.getMaterial().getName(), a = p.getAttribute('POSITION'), I = [...p.getIndices().getArray()]; if (name === 'jaula' && k !== 'White') { p.dispose(); continue; }
    if (name === 'farol') { const v = []; for (let i = 0; i < I.length; i += 3) if (I.slice(i, i + 3).every(j => a.getElement(j, [])[2] > 0.0091)) v.push(...I.slice(i, i + 3)); p.getIndices().setArray(new Uint16Array(v)); continue; }
    const n = a.getCount(), N = p.getAttribute('NORMAL'), v = [], w = [], J = [];
    [[1, 1], [0.34, 1], [1, 0.34]].forEach(([x, y], c) => { for (let i = 0; i < n; i++) { const e = a.getElement(i, []); v.push(e[0] * x, e[1] * y, e[2] * 1.25); w.push(...N.getElement(i, [])); } J.push(...I.map(i => i + n * c)); });
    a.setArray(new Float32Array(v)); N.setArray(new Float32Array(w)); p.getIndices().setArray(new Uint16Array(J)); p.setAttribute('TEXCOORD_0', null);
  }
}
// Un color por material pasa a los vértices: así basta un material
function pinta(doc) {
  const R = doc.getRoot(), uno = doc.createMaterial('uno'), buf = R.listBuffers()[0];
  for (const m of R.listMeshes()) for (const p of m.listPrimitives()) { const c = p.getMaterial().getBaseColorFactor(), n = p.getAttribute('POSITION').getCount(), v = new Float32Array(n * 3); for (let i = 0; i < n; i++) v.set(c.slice(0, 3), i * 3); p.setAttribute('COLOR_0', doc.createAccessor().setType('VEC3').setArray(v).setBuffer(buf)).setMaterial(uno); p.setAttribute('TEXCOORD_0', null); }
}
for (const [name, [file, anims, quitar, ratio, error = 0.01]] of Object.entries(LIST)) {
  if (solo && !solo.split(',').includes(name)) continue;
  const doc = file.endsWith('.obj') ? obj(`${src}/${file}`) : await io.read(`${src}/${file}`), root = doc.getRoot();
  if (name === 'capataz') { await anima(doc, `${out}/bruto.glb`, anims); pinta(doc); } if (name === 'coleccionista') { await viste(doc); await anima(doc, `${out}/bruto.glb`, anims, 0.7, true); } if (name === 'farol' || name === 'jaula') recorta(doc, name);
  if (anims) for (const a of root.listAnimations()) if (!anims.includes(a.getName())) a.dispose();
  if (quitar) for (const n of root.listNodes()) if (quitar.includes(n.getName())) n.dispose();
  if (name === 'carro') for (const m of root.listMeshes()) for (const p of m.listPrimitives()) if (/Red|Beige/.test(p.getMaterial().getName())) p.dispose();   // sin el toldo
  await doc.transform(...(name === 'maiz' ? [d => { for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) p.setAttribute('NORMAL', null); }] : []), weld(), ...(ratio && ratio < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio, error })] : []), resample(), dedup(), prune());
  if (/^[MW]_/.test(file)) for (const a of root.listAccessors()) if (a.getType() === 'VEC3' && a.getArray() instanceof Float32Array && root.listMeshes().some(m => m.listPrimitives().some(p => p.getAttribute('COLOR_0') === a))) a.setArray(Uint8Array.from(a.getArray(), v => Math.round(v * 255))).setNormalized(true);
  await io.write(`${out}/${name}.glb`, doc);
  const tris = root.listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
  console.log(name, Math.round(fs.statSync(`${out}/${name}.glb`).size / 1024) + ' KB', tris + ' tris', root.listAnimations().map(a => a.getName()).join(','));
}
