// Renderizador, luces, cámara y calidad automática (adaptada de Purple Dream Survivor).
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputEncoding = THREE.sRGBEncoding;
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

// Calidad automática: si va lento, primero menos partículas y niebla; después baja la resolución, nunca del 60 %
const IS_MOBILE = matchMedia('(pointer: coarse)').matches;
const FX = [{ part: 1, niebla: 1 }, { part: 0.5, niebla: 0 }];
let fxLv = 0, Q = FX[0], dynScale = 1;
const RES_MIN = 0.6, basePR = () => Math.min(devicePixelRatio || 1, 2);
function resize() {
  renderer.setPixelRatio(basePR() * dynScale); renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 58 : 45; camera.updateProjectionMatrix();
}
const perf = { acc: 0, n: 0, good: 0 };
function perfTick(raw) {
  if (raw > 0.25 || document.hidden) return;
  perf.acc += raw; perf.n++;
  if (perf.acc < 1.5) return;
  const avg = perf.acc / perf.n; perf.acc = perf.n = 0;
  if (avg > 1 / 45) {
    perf.good = 0;
    if (fxLv < FX.length - 1) Q = FX[++fxLv];
    else if (dynScale > RES_MIN) { dynScale = Math.max(RES_MIN, dynScale - (avg > 1 / 30 ? 0.15 : 0.08)); resize(); }
  } else if (avg < 1 / 56) {
    perf.good += 1.5;
    if (dynScale < 1 && perf.good >= 6) { dynScale = Math.min(1, dynScale + 0.05); perf.good = 0; resize(); }
    else if (dynScale >= 1 && fxLv > 0 && perf.good >= 12) { Q = FX[--fxLv]; perf.good = 0; }
  } else perf.good = 0;
}
addEventListener('resize', resize);
