// Aligera los modelos originales y los deja en models/. Uso: node preparar-modelos.mjs <carpeta-originales> <models> [solo estos, separados por comas]
// Requiere: npm i @gltf-transform/core @gltf-transform/functions meshoptimizer
import { NodeIO, Document } from '@gltf-transform/core';
import { prune, dedup, weld, simplify, resample } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import fs from 'fs';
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
for (const [name, [file, anims, quitar, ratio, error = 0.01]] of Object.entries(LIST)) {
  if (solo && !solo.split(',').includes(name)) continue;
  const doc = file.endsWith('.obj') ? obj(`${src}/${file}`) : await io.read(`${src}/${file}`), root = doc.getRoot();
  if (anims) for (const a of root.listAnimations()) if (!anims.includes(a.getName())) a.dispose();
  if (quitar) for (const n of root.listNodes()) if (quitar.includes(n.getName())) n.dispose();
  if (name === 'carro') for (const m of root.listMeshes()) for (const p of m.listPrimitives()) if (/Red|Beige/.test(p.getMaterial().getName())) p.dispose();   // sin el toldo
  await doc.transform(...(name === 'maiz' ? [d => { for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) p.setAttribute('NORMAL', null); }] : []), weld(), ...(ratio && ratio < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio, error })] : []), resample(), dedup(), prune());
  await io.write(`${out}/${name}.glb`, doc);
  const tris = root.listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
  console.log(name, Math.round(fs.statSync(`${out}/${name}.glb`).size / 1024) + ' KB', tris + ' tris', root.listAnimations().map(a => a.getName()).join(','));
}
