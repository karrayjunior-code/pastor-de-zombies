// Comprime models/*.glb y los junta en los paquetes que baja el juego, por orden de uso. Pásalo siempre que cambie un modelo. Uso: node tools/paquetes.mjs
// Requiere (sin guardarlos en el repositorio): npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
// Un paquete es un gzip de: tamaño del índice (4 bytes), índice JSON [[modelo, bytes], ...] y los .glb seguidos
import { createRequire } from 'module'; import { pathToFileURL, fileURLToPath } from 'url'; import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), pide = createRequire(path.join(process.env.MODULOS || raiz, 'x.js')), trae = n => import(pathToFileURL(pide.resolve(n)));
const { NodeIO } = await trae('@gltf-transform/core'), { KHRMeshQuantization, EXTMeshoptCompression } = await trae('@gltf-transform/extensions'), { prune, dedup, weld, reorder } = await trae('@gltf-transform/functions'), { MeshoptEncoder } = await trae('meshoptimizer');
await MeshoptEncoder.ready; const io = new NodeIO().registerExtensions([KHRMeshQuantization, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const PAQUETES = {
  inicio: ['pastor', 'hinchado', 'ladron', 'saco', 'granero', 'silo', 'valla', 'maiz', 'arbol', 'paja'],   // lo justo para empezar la noche 1
  corredor: ['corredor'],                                                                                 // el tercer zombie de la noche 1
  cruces: ['brazo', 'barril', 'bombona', 'vela', 'caldero', 'tronco', 'tubo', 'botella', 'hombreras', 'bandera', 'piromano', 'antorcha', 'carro', 'pala', 'cerca'],   // primer amanecer y noche 2
  resto: ['secuestrador', 'cazador', 'bruto', 'escudo', 'camioneta', 'capataz', 'coleccionista', 'farol', 'jaula'],
};
const DEL_PASTOR = ['ladron', 'piromano', 'secuestrador', 'bruto'];   // mismo esqueleto y mismas animaciones: se mandan una vez y `abre` (modelos.js) se las pone
const redondea = (A, paso) => A.setArray(Float32Array.from(A.getArray(), v => Math.round(v / paso) * paso)), mayor = A => A.getArray().reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9), pot2 = v => 2 ** Math.round(Math.log2(v));
async function aprieta(n) {
  const doc = await io.read(`${raiz}/models/${n}.glb`), R = doc.getRoot(), piel = R.listSkins().length > 0, hechos = new Set(), una = (A, f) => { if (!hechos.has(A)) { hechos.add(A); f(A); } };
  for (const a of R.listAnimations()) { for (const c of a.listChannels()) if (!c.getTargetNode()) c.dispose(); if (a.getName() === 'Walk' && n !== 'coleccionista') { a.listSamplers().forEach(s => s.dispose()); a.dispose(); } }
  // los huesos que no se mueven en ninguna animación se quedan con ese valor fijo y sin pista
  const pistas = new Map(); for (const a of R.listAnimations()) for (const c of a.listChannels()) { const k = c.getTargetNode().getName() + c.getTargetPath(); pistas.set(k, [...pistas.get(k) || [], c]); }
  for (const cs of pistas.values()) {
    const nodo = cs[0].getTargetNode(), ruta = cs[0].getTargetPath(), v0 = cs[0].getSampler().getOutput().getElement(0, []), tol = ruta === 'translation' ? 1e-3 * Math.max(1e-6, ...v0.map(Math.abs)) : 1e-3;
    if (cs.length === R.listAnimations().length && cs.every(c => { const O = c.getSampler().getOutput(); for (let i = 0; i < O.getCount(); i++) if (O.getElement(i, []).some((v, k) => Math.abs(v - v0[k]) > tol)) return false; return true; })) { nodo[{ rotation: 'setRotation', translation: 'setTranslation', scale: 'setScale' }[ruta]](v0); cs.forEach(c => c.dispose()); }
  }
  if (DEL_PASTOR.includes(n)) for (const a of R.listAnimations()) { a.listSamplers().forEach(s => s.dispose()); a.dispose(); }
  for (const a of R.listAnimations()) {
    const usados = new Set(a.listChannels().map(c => c.getSampler())); for (const s of a.listSamplers()) if (!usados.has(s)) s.dispose();
    for (const c of a.listChannels()) una(c.getSampler().getOutput(), O => c.getTargetPath() === 'rotation' ? O.setArray(Int16Array.from(O.getArray(), v => Math.max(-32767, Math.min(32767, Math.round(v * 2047) * 16)))).setNormalized(true) : redondea(O, pot2(mayor(O) / 4096)));
  }
  for (const m of R.listMeshes()) for (const p of m.listPrimitives()) for (const k of p.listSemantics()) una(p.getAttribute(k), A => {
    if (k === 'POSITION') redondea(A, pot2(mayor(A) / 1500));   // un par de milímetros
    else if (k === 'NORMAL' && piel) { A.setArray(Int8Array.from(A.getArray(), v => Math.round(Math.max(-1, Math.min(1, v)) * 31) * 4)).setNormalized(true); doc.createExtension(KHRMeshQuantization).setRequired(true); } else if (k === 'NORMAL') redondea(A, 1 / 32);
    else if (k === 'TEXCOORD_0') redondea(A, 1 / 1024); else if (k === 'TEXCOORD_1') p.setAttribute(k, null);
    else if (k === 'WEIGHTS_0' && A.getArray() instanceof Float32Array) { const o = new Uint8Array(A.getCount() * 4); for (let i = 0; i < A.getCount(); i++) { const e = A.getElement(i, []), t = e.reduce((a, v) => a + v, 0) || 1, q = e.map(v => Math.round(v / t * 255)); q[q.indexOf(Math.max(...q))] += 255 - q.reduce((a, v) => a + v, 0); o.set(q, i * 4); } A.setArray(o).setNormalized(true); }
  });
  await doc.transform(weld(), dedup(), reorder({ encoder: MeshoptEncoder, target: 'size' }), prune());
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE }); doc.setLogger({ debug() {}, info() {}, warn: console.warn, error: console.error }); return Buffer.from(await io.writeBinary(doc));
}
fs.mkdirSync(`${raiz}/paquetes`, { recursive: true }); let total = 0; const falta = new Set(fs.readdirSync(`${raiz}/models`).map(f => f.replace('.glb', '')));
for (const [k, ns] of Object.entries(PAQUETES)) {
  const bs = []; for (const n of ns) { bs.push(await aprieta(n)); falta.delete(n); } const ind = Buffer.from(JSON.stringify(ns.map((n, i) => [n, bs[i].length]))), t = Buffer.alloc(4); t.writeUInt32LE(ind.length);
  const g = zlib.gzipSync(Buffer.concat([t, ind, ...bs]), { level: 9 }); fs.writeFileSync(`${raiz}/paquetes/${k}.bin`, g); total += g.length; console.log(k, Math.round(g.length / 1024) + ' KB', ns.map((n, i) => `${n} ${Math.round(zlib.gzipSync(bs[i]).length / 1024)}`).join(', '));
}
if (falta.size) throw new Error('modelos sin paquete: ' + [...falta]); console.log('total', Math.round(total / 1024) + ' KB');
