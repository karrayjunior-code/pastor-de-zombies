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
  camioneta: ['Camioneta.gltf', [], [], 0.7], capataz: ['M_Farmer.glb', H, [], 0.6], coleccionista: ['W_Witch.glb', H, [], 0.6],   // estos dos vienen sin animar: `anima` les pasa las de Matt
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
async function anima(doc, file, clips) {
  const de = await io.read(file), A = de.getRoot(), B = doc.getRoot(), M = new THREE.Matrix4(), T = new THREE.Vector3(), E = new THREE.Vector3(), q = () => new THREE.Quaternion();
  const arbol = root => { const skin = root.listSkins()[0], hs = {}, ib = skin.getInverseBindMatrices(); skin.listJoints().forEach((n, i) => { const w = q(); M.fromArray(ib.getElement(i, [])).invert().decompose(T, w, E); hs[n.getName()] = { n, w }; }); return hs; };
  const a = arbol(A), b = arbol(B), padre = n => n.listParents().find(p => p.propertyType === 'Node'), mundo = (n, pose) => { const r = q(); for (let m = n; m; m = padre(m)) r.premultiply(pose[m.getName()] || q().fromArray(m.getRotation())); return r; };
  for (const hs of [a, b]) { const c = mundo(hs.Root.n, {}).multiply(hs.Root.w.clone().invert()); for (const h in hs) hs[h].w.premultiply(c); }   // la pose de reposo viene en el espacio de la malla
  const buf = B.listBuffers()[0], acc = (t, v) => doc.createAccessor().setType(t).setArray(new Float32Array(v)).setBuffer(buf), orden = []; B.listScenes()[0].traverse(n => { if (b[n.getName()] && a[n.getName()]) orden.push(n); });
  for (const clip of A.listAnimations().filter(c => clips.includes(c.getName()))) {
    const ch = {}; let dur = 0; for (const c of clip.listChannels()) { const s = c.getSampler(), t = s.getInput().getArray(); dur = Math.max(dur, t[t.length - 1]); (ch[c.getTargetNode().getName()] = ch[c.getTargetNode().getName()] || {})[c.getTargetPath()] = s; }
    const lee = (s, t, n) => { const I = s.getInput().getArray(), O = s.getOutput(); let i = 0; while (i < I.length - 2 && I[i + 1] < t) i++; const j = Math.min(i + 1, I.length - 1), f = j > i ? Math.min(1, Math.max(0, (t - I[i]) / (I[j] - I[i]))) : 0, x = O.getElement(i, []), y = O.getElement(j, []); return n === 4 ? q().fromArray(x).slerp(q().fromArray(y), f) : x.map((v, e) => v + (y[e] - v) * f); };
    const N = Math.max(2, Math.round(dur * 24)), ts = [...Array(N + 1)].map((_, i) => i / N * dur), rot = {}, cad = [];
    for (const t of ts) {
      const pa = {}, pb = {}; for (const n in ch) if (ch[n].rotation) pa[n] = lee(ch[n].rotation, t, 4);
      for (const n of orden) { const h = n.getName(), w = mundo(a[h].n, pa).multiply(a[h].w.clone().invert()).multiply(b[h].w), l = mundo(padre(n), pb).invert().multiply(w); pb[h] = l; (rot[h] = rot[h] || []).push(...l.toArray()); }
      if (ch.Hips.translation) cad.push(lee(ch.Hips.translation, t, 3));
    }
    const an = doc.createAnimation(clip.getName()), ti = acc('SCALAR', ts), pon = (n, ruta, v, tipo) => { const s = doc.createAnimationSampler().setInput(ti).setOutput(acc(tipo, v)); an.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(n).setTargetPath(ruta).setSampler(s)); };
    for (const h in rot) pon(b[h].n, 'rotation', rot[h], 'VEC4');
    if (cad.length) {   // la cadera sube y baja en la misma proporción. Cada una se mide en el mundo, porque la raíz puede estar escalada
      const mA = new THREE.Matrix4().fromArray(padre(a.Hips.n).getWorldMatrix()), mB = new THREE.Matrix4().fromArray(padre(b.Hips.n).getWorldMatrix()).invert(), h = n => new THREE.Vector3().fromArray(n.getWorldTranslation()), esc = h(b.Hips.n).y / h(a.Hips.n).y;
      pon(b.Hips.n, 'translation', cad.flatMap(v => T.fromArray(v).applyMatrix4(mA).multiplyScalar(esc).applyMatrix4(mB).toArray()), 'VEC3');
    }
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
  if (/^[MW]_/.test(file)) { await anima(doc, `${src}/Matt.gltf`, anims); pinta(doc); }
  if (anims) for (const a of root.listAnimations()) if (!anims.includes(a.getName())) a.dispose();
  if (quitar) for (const n of root.listNodes()) if (quitar.includes(n.getName())) n.dispose();
  if (name === 'carro') for (const m of root.listMeshes()) for (const p of m.listPrimitives()) if (/Red|Beige/.test(p.getMaterial().getName())) p.dispose();   // sin el toldo
  await doc.transform(...(name === 'maiz' ? [d => { for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) p.setAttribute('NORMAL', null); }] : []), weld(), ...(ratio && ratio < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio, error })] : []), resample(), dedup(), prune());
  if (/^[MW]_/.test(file)) for (const a of root.listAccessors()) if (a.getType() === 'VEC3' && a.getArray() instanceof Float32Array && root.listMeshes().some(m => m.listPrimitives().some(p => p.getAttribute('COLOR_0') === a))) a.setArray(Uint8Array.from(a.getArray(), v => Math.round(v * 255))).setNormalized(true);
  await io.write(`${out}/${name}.glb`, doc);
  const tris = root.listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
  console.log(name, Math.round(fs.statSync(`${out}/${name}.glb`).size / 1024) + ' KB', tris + ' tris', root.listAnimations().map(a => a.getName()).join(','));
}
