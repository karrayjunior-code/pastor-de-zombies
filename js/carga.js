// Carga por partes: primero lo justo para la noche 1 y lo demás mientras se juega. Los paquetes los hace tools/paquetes.mjs
const LISTO = {};   // lo que ya se puede usar
const descansa = ms => new Promise(f => setTimeout(f, ms));
// Mensaje a pantalla completa. boton: [texto, función]
function cartelCarga(t, boton) { $('carga').hidden = false; $('cargaT').textContent = t; $('cargaB').hidden = !boton; if (boton) { $('cargaB').textContent = boton[0]; $('cargaB').onclick = boton[1]; } }
async function descomprime(b) {
  const u = new Uint8Array(b); if (u[0] !== 0x1f || u[1] !== 0x8b) return b;   // algunos servidores ya lo mandan abierto
  if (window.DecompressionStream) return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if (!window.fflate) await new Promise((si, no) => { const s = document.createElement('script'); s.src = 'vendor/fflate-gunzip.js'; s.onload = si; s.onerror = no; document.head.append(s); });   // navegadores de antes de 2023
  return fflate.gunzipSync(u).buffer;
}
// Insiste hasta que llega. Solo lo cuenta si alguien está esperando
let esperando = null, sinRed = false, reintenta = () => {};   // esperando: [paquete, qué hacer cuando llegue]
async function baja(k) {
  for (let i = 0; ; i++) {
    const lento = setTimeout(() => { if (!$('carga').hidden && !sinRed) $('cargaT').textContent = 'La conexión va lenta. Sigue cargando'; }, 9000);
    try { const r = await fetch(`paquetes/${k}.bin?v=${PAQ_V}`); if (!r.ok) throw new Error(r.status); const b = await descomprime(await r.arrayBuffer()); sinRed = false; if (esperando) avisaEspera(); return b; }
    catch (e) { console.warn('paquete', k, e.message); if (i < 1) { await descansa(600); continue; } sinRed = true; if (!$('carga').hidden) avisaEspera(); await Promise.race([descansa(Math.min(15000, 1500 * 2 ** i)), new Promise(f => { reintenta = f; })]); }
    finally { clearTimeout(lento); }
  }
}
function avisaEspera() { if (sinRed) cartelCarga('No llega la conexión. Comprueba la red: no pierdes nada', ['Reintentar', () => { cartelCarga('Probando otra vez'); reintenta(); }]); else cartelCarga(esperando ? 'Preparando la granja' : 'Encendiendo el farol'); }
// true si aún falta ese paquete: sale el cartel, el juego se para y sigue solo cuando llega
function espera(k, luego) { if (LISTO[k]) return false; esperando = [k, luego]; avisaEspera(); return true; }
function yaEsta(k) { LISTO[k] = true; if (esperando && esperando[0] === k) { const f = esperando[1]; esperando = null; $('carga').hidden = true; if (f) f(); } }

const lector = new THREE.GLTFLoader().setMeshoptDecoder(MeshoptDecoder), lee = b => new Promise((si, no) => lector.parse(b, '', si, no));
async function abre(b, calma) {   // calma: cede el paso entre modelo y modelo, para no dar tirones
  const n = new DataView(b).getUint32(0, true), ind = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n;
  const pon = async ([k, l], i) => { const g = MODELOS[k] = await lee(b.slice(p, p += l)), suyas = g.animations.map(a => a.name); if (/^(ladron|piromano|secuestrador|bruto)$/.test(k)) g.animations.push(...MODELOS.pastor.animations.filter(a => !suyas.includes(a.name))); };
  for (const x of ind) { await pon(x); if (calma) await descansa(60); }
}
// Trabajos que se hacen de uno en uno entre fotogramas: cuerpos de reserva, texturas y sombreadores, antes de que hagan falta
const cola = []; let colaT = 0;
function trabaja(dt) { if (cola.length && (colaT -= dt) <= 0) { colaT = estado === 'noche' ? 0.12 : 0.04; cola.shift()(); } }
function calienta(crea, guarda) {   // se dibuja una vez bajo el suelo: así la tarjeta ya lo conoce
  cola.push(() => { const u = crea(), o = u.root; o.position.y = -60; if (!guarda) o.traverse(m => { m.frustumCulled = false; }); scene.add(o); cola.unshift(() => { if (guarda && guarda.includes(u) || !guarda) scene.remove(o); o.position.y = 0; }); if (guarda) guarda.push(u); });
}
const RESERVA = { ladron: 5, piromano: 5, secuestrador: 1, cazador: 2, bruto: 2, capataz: 1, coleccionista: 1 }, llena = t => { for (let i = reserva[t].length; i < RESERVA[t]; i++) calienta(() => creaHumano(t), reserva[t]); };
async function cargaResto() {
  await abre(await baja('corredor'), true); yaEsta('corredor'); llena('ladron');
  await abre(await baja('cruces'), true); creaPuestos(); yaEsta('cruces'); llena('piromano');
  for (const k of ['bola*', ...Object.keys(CRUCES_DE), 'hinchado']) calienta(() => creaZombie(k.replace('*', ''), false, k === 'hinchado' ? 3 : 1, k.endsWith('*')));   // y de paso quedan hechas las piezas
  await abre(await baja('resto'), true); yaEsta('resto'); for (const t of ['secuestrador', 'cazador', 'bruto', 'capataz', 'coleccionista']) llena(t);
  for (const k of HUECOS_ALBUM) for (const R of [RETRATO, SILUETA]) cola.push(() => { new Image().src = R[k]; });
  cola.push(() => { LISTO.todo = true; if (PRUEBA) { const s = document.createElement('script'); s.src = 'js/prueba.js?v=15'; document.body.append(s); } });
}
