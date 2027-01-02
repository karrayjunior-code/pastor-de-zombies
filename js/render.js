// Renderizador, luces, cámara y calidad automática (adaptada de Purple Dream Survivor).
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputEncoding = THREE.sRGBEncoding; renderer.debug.checkShaderErrors = false;   // comprobarlos obliga a esperar a la tarjeta
const scene = new THREE.Scene();
const NOCTURNO = { cielo: new THREE.Color(0x04080f), hemi: new THREE.Color(0x7f9cc4), luna: new THREE.Color(0xa9c4ee) };
const ALBA = { cielo: new THREE.Color(0x2b2c33), hemi: new THREE.Color(0xc3b8b4), luna: new THREE.Color(0xffc890) };
scene.background = NOCTURNO.cielo.clone();
scene.fog = new THREE.Fog(NOCTURNO.cielo.getHex(), 25, 47);
const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 60);
const hemi = new THREE.HemisphereLight(0x7f9cc4, 0x1b241f, 0.75), luna = new THREE.DirectionalLight(0xa9c4ee, 0.55);
luna.position.set(-8, 14, 4); scene.add(hemi, luna);
const farol = new THREE.PointLight(0xffa850, 2.6, 12, 1.5), luzGranero = new THREE.PointLight(0xff9a3c, 0.9, 13, 1.6), destello = new THREE.PointLight(0xff8a30, 0, 16, 1.5);
scene.add(farol, luzGranero, destello);
function ponLuz(k) {   // 0 noche, 1 amanecer
  scene.background.lerpColors(NOCTURNO.cielo, ALBA.cielo, k); scene.fog.color.copy(scene.background);
  hemi.color.lerpColors(NOCTURNO.hemi, ALBA.hemi, k); luna.color.lerpColors(NOCTURNO.luna, ALBA.luna, k); luna.intensity = 0.55 + k * 0.75; hemi.intensity = 0.75 + k * 0.75;
}

// Calidad automática: el móvil empieza bajo y sube mientras vaya fluido; el PC empieza arriba. Al bajar, primero menos partículas y niebla; después la resolución, nunca del 60 %
const IS_MOBILE = matchMedia('(pointer: coarse)').matches;
const FX = [{ part: 1, niebla: 1 }, { part: 0.5, niebla: 0 }], RES_MIN = 0.6;
let fxLv, Q, dynScale, calidad = 'auto';   // calidad: 'auto', 'baja' o 'alta', en los ajustes
const basePR = () => Math.min(devicePixelRatio || 1, 2), perf = { acc: 0, n: 0, good: 0, cayo: false };   // cayo: ya ha tenido que bajar; desde ahí sube con más calma
function ponCalidad(c) { calidad = c; const baja = c === 'baja' || c === 'auto' && IS_MOBILE; Q = FX[fxLv = baja ? 1 : 0]; dynScale = baja ? RES_MIN : 1; perf.cayo = false; perf.acc = perf.n = perf.good = 0; }
ponCalidad('auto');
function resize() {
  renderer.setPixelRatio(basePR() * dynScale); renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 58 : 45; camera.updateProjectionMatrix();
}
function perfTick(raw) {
  if (raw > 0.25 || document.hidden || calidad !== 'auto') return;
  perf.acc += raw; perf.n++;
  if (perf.acc < 1.5) return;
  const avg = perf.acc / perf.n; perf.acc = perf.n = 0;
  if (avg > 1 / 45) {
    perf.good = 0; perf.cayo = true;
    if (fxLv < FX.length - 1) Q = FX[++fxLv];
    else if (dynScale > RES_MIN) { dynScale = Math.max(RES_MIN, dynScale - (avg > 1 / 30 ? 0.15 : 0.08)); resize(); }
  } else if (avg < 1 / 56) {
    perf.good += 1.5; if (perf.good < (perf.cayo ? 12 : 3)) return; perf.good = 0;
    if (dynScale < 1) { dynScale = Math.min(1, dynScale + (perf.cayo ? 0.05 : 0.1)); resize(); } else if (fxLv > 0) Q = FX[--fxLv];
  } else perf.good = 0;
}
addEventListener('resize', resize);
// Si el sistema le quita la tarjeta gráfica y no se la devuelve, que no se quede en negro sin más
let perdida3D = 0; canvas.addEventListener('webglcontextlost', () => { perdida3D = setTimeout(() => window.fallo('El dispositivo ha cerrado los gráficos'), 4000); }); canvas.addEventListener('webglcontextrestored', () => clearTimeout(perdida3D));
