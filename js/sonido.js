// Sonido sintetizado con Web Audio (motor de Purple Dream Survivor, efectos propios de la granja).
const SND = (() => {
  let ctx = null, master, sfxBus, noiseBuf, voices = {}, mudo = false;
  document.addEventListener('touchend', () => { if (ctx && ctx.state !== 'running') ctx.resume(); });   // iOS lo suspende al volver de otra app
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 6; comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = mudo ? 0 : 1.4; master.connect(comp);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.6; sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // viento: ruido grave que sube y baja despacio
    const w = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    w.buffer = noiseBuf; w.loop = true; f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = 1.2; g.gain.value = 0.05; l.frequency.value = 0.11; lg.gain.value = 0.03;
    l.connect(lg); lg.connect(g.gain); w.connect(f); f.connect(g); g.connect(master); w.start(); l.start();
    setInterval(() => { if (Math.random() < 0.55) play('grillo'); }, 900);
  }
  function env(g, t, a, d, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(o) {
    const t = ctx.currentTime + (o.en || 0), osc = ctx.createOscillator(), g = ctx.createGain(), a = o.a || 0.005;
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t); if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + a + o.d);
    env(g, t, a, o.d, o.v); osc.connect(g); g.connect(sfxBus); osc.start(t); osc.stop(t + a + o.d + 0.05);
  }
  function noise(o) {
    const t = ctx.currentTime + (o.en || 0), src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain(), a = o.a || 0.005;
    src.buffer = noiseBuf; src.loop = true; flt.type = o.type || 'bandpass'; flt.frequency.setValueAtTime(o.f || 1000, t); flt.Q.value = o.q || 1;
    if (o.f2) flt.frequency.exponentialRampToValueAtTime(o.f2, t + a + o.d);
    env(g, t, a, o.d, o.v); src.connect(flt); flt.connect(g); g.connect(sfxBus); src.start(t, Math.random()); src.stop(t + a + o.d + 0.05);
  }
  const FX = {
    lanza: v => { noise({ f: 350, f2: 1700, q: 1.6, a: 0.07, d: 0.22, v: 0.4 * v }); tone({ f: 130, f2: 300, type: 'triangle', a: 0.03, d: 0.18, v: 0.14 * v }); },
    cae: v => { noise({ type: 'lowpass', f: 700, f2: 70, d: 0.4, v: 0.7 * v }); tone({ f: 105, f2: 30, d: 0.42, v: 0.75 * v }); },
    explota: v => { noise({ type: 'lowpass', f: 1800, f2: 60, d: 0.9, v: 0.9 * v }); tone({ f: 85, f2: 24, d: 0.8, v: 0.8 * v }); noise({ type: 'highpass', f: 2200, d: 0.1, v: 0.25 * v }); },
    charco: v => { noise({ type: 'lowpass', f: 1500, f2: 250, d: 0.35, v: 0.5 * v }); noise({ type: 'highpass', f: 3500, a: 0.1, d: 0.7, v: 0.09 * v }); tone({ f: 260, f2: 70, d: 0.22, v: 0.3 * v }); },
    golpe: v => { noise({ f: 900, f2: 250, q: 0.8, d: 0.08, v: 0.5 * v }); tone({ f: 190, f2: 70, type: 'triangle', d: 0.1, v: 0.35 * v }); },
    vara: v => { noise({ f: 900, f2: 2600, q: 1.5, a: 0.03, d: 0.08, v: 0.25 * v }); noise({ f: 1500, d: 0.04, v: 0.3 * v, en: 0.07 }); },
    muerde: v => { noise({ f: 1300, f2: 500, q: 2, d: 0.05, v: 0.12 * v }); },
    escupe: v => { tone({ f: 420, f2: 160, d: 0.1, v: 0.08 * v }); },
    cencerro: v => { [1, 1.51, 2.63].forEach((h, i) => tone({ f: 610 * h, type: i ? 'sine' : 'triangle', d: 0.35 / (i + 1), v: 0.13 * v / (i + 1) })); },
    moneda: v => { const f = 1900 * (0.94 + Math.random() * 0.14); [1, 1.5].forEach((h, i) => tone({ f: f * h, type: 'triangle', d: 0.1 + 0.14 * i, v: 0.09 * v, en: i * 0.05 })); },   // una que llega
    tintineo: v => { const f = rand(3200, 4300); [1, 1.34].forEach(h => tone({ f: f * h, d: 0.09, v: 0.035 * v })); },   // rebota en el suelo
    robo: v => { [660, 520, 660, 520].forEach((f, i) => tone({ f, type: 'square', d: 0.09, v: 0.07 * v, en: i * 0.11 })); },
    secuestrador: v => { [196, 185, 131].forEach((f, i) => tone({ f, type: 'sawtooth', a: 0.03, d: 0.35, v: 0.09 * v, en: i * 0.22 })); },
    mira: v => { [880, 880, 1175].forEach((f, i) => tone({ f, type: 'square', d: 0.07, v: 0.05 * v, en: i * 0.16 })); },
    disparo: v => { noise({ type: 'lowpass', f: 4200, f2: 200, d: 0.35, v: 0.8 * v }); tone({ f: 160, f2: 40, d: 0.2, v: 0.5 * v }); },
    escudo: v => { [740, 1130].forEach(f => tone({ f, f2: f * 0.96, type: 'triangle', d: 0.18, v: 0.16 * v })); noise({ f: 2600, d: 0.04, v: 0.25 * v }); },
    saco: v => { noise({ type: 'lowpass', f: 900, f2: 200, d: 0.15, v: 0.4 * v }); tone({ f: 392, f2: 587, type: 'triangle', d: 0.16, v: 0.12 * v }); },
    cruce: v => { noise({ type: 'lowpass', f: 300, f2: 1500, a: 0.4, d: 0.3, v: 0.3 * v }); [0, 0.5, 0.68, 0.86].forEach((en, i) => tone({ f: 330 * (1 + i * 0.25), type: 'triangle', d: 0.5, v: 0.16 * v, en })); },
    rara: v => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { tone({ f, type: 'triangle', d: 0.7, v: 0.15 * v, en: i * 0.07 }); tone({ f: f * 2.01, d: 0.9, v: 0.05 * v, en: i * 0.07 + 0.04 }); }); tone({ f: 65, f2: 131, type: 'triangle', a: 0.3, d: 0.8, v: 0.4 * v }); noise({ type: 'highpass', f: 5000, a: 0.3, d: 0.9, v: 0.07 * v }); },
    alba: v => { [392, 494, 587, 784].forEach((f, i) => tone({ f, type: 'triangle', a: 0.05, d: 0.9, v: 0.13 * v, en: i * 0.16 })); },
    pierde: v => { [220, 185, 147, 110].forEach((f, i) => tone({ f, type: 'triangle', a: 0.05, d: 0.9, v: 0.18 * v, en: i * 0.25 })); },
    jefe: v => { [98, 92, 65].forEach((f, i) => tone({ f, type: 'sawtooth', a: 0.05, d: 0.7, v: 0.16 * v, en: i * 0.4 })); noise({ type: 'lowpass', f: 400, f2: 60, a: 0.2, d: 1.4, v: 0.5 * v }); },
    motor: v => { tone({ f: 48, f2: 110, type: 'sawtooth', a: 0.1, d: 0.9, v: 0.22 * v }); noise({ type: 'lowpass', f: 220, f2: 700, a: 0.1, d: 0.9, v: 0.35 * v }); },
    claxon: v => { [311, 392].forEach(f => { tone({ f, type: 'square', d: 0.16, v: 0.06 * v }); tone({ f, type: 'square', d: 0.3, v: 0.06 * v, en: 0.24 }); }); },
    silbato: v => { [0, 0.22].forEach(en => tone({ f: 2100, f2: 2500, type: 'triangle', a: 0.02, d: 0.16, v: 0.13 * v, en })); },
    fantasma: v => { [330, 311, 466].forEach((f, i) => tone({ f, f2: f * 1.3, type: 'triangle', a: 0.25, d: 0.7, v: 0.1 * v, en: i * 0.12 })); },
    esfuma: v => { noise({ type: 'highpass', f: 1200, f2: 5000, a: 0.05, d: 0.35, v: 0.2 * v }); },
    rompe: v => { [1480, 1110, 830].forEach((f, i) => tone({ f, f2: f * 0.6, type: 'triangle', d: 0.25, v: 0.15 * v, en: i * 0.05 })); noise({ type: 'highpass', f: 3000, d: 0.2, v: 0.25 * v }); },
    grillo: v => { for (let i = 0; i < 4; i++) tone({ f: 4300, d: 0.025, v: 0.012 * v, en: i * 0.05 }); },
  };
  function play(key, k = 1) {   // los repetidos suenan más bajo y nunca más de 4 a la vez
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime, list = (voices[key] = (voices[key] || []).filter(t => t > now));
    if (list.length >= 4) return;
    FX[key](k / (1 + list.length * 0.6)); list.push(now + 0.2);
  }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  // Música de jefe: bombo y bajo en menor, más rápida en la segunda fase. 0 la para
  const BAJO = [55, 55, 82.4, 55, 58.3, 55, 77.8, 73.4]; let ritmo = 0, reloj = null, paso = 0;
  function musica(n) {
    ritmo = n; clearTimeout(reloj); if (!n) return;
    (function sigue() {
      if (ctx && ctx.state === 'running' && !(typeof estado !== 'undefined' && estado === 'pausa')) { const i = paso++ % 16; if (i % 4 === 0) tone({ f: 95, f2: 32, d: 0.22, v: 0.4 }); if (i % 2 === 0) tone({ f: BAJO[i / 2], type: 'sawtooth', a: 0.02, d: 0.2, v: 0.1 }); else noise({ type: 'highpass', f: 6000, d: 0.04, v: 0.05 }); if (i === 8 || i === 14) tone({ f: [220, 207.7][paso % 32 > 16 ? 1 : 0], type: 'triangle', a: 0.1, d: 0.6, v: 0.07 }); }
      reloj = setTimeout(sigue, ritmo > 1 ? 135 : 175);
    })();
  }
  function calla(si) { mudo = si; if (ctx) master.gain.value = si ? 0 : 1.4; }
  return { init, play, musica, calla };
})();
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, SND.init);
