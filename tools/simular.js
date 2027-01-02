// Simulador de partidas. Servidor en el puerto 8123.
//   node tools/simular.js [partidas]            en qué noche pierde cada tipo de jugador y quién hace el daño
//   node tools/simular.js [partidas] perfil [filtro]   lo mismo, solo con los jugadores que se digan
//   node tools/simular.js [partidas] detalle [filtro]  qué gana un jugador normal al empezar con cada mejora o raza
//   node tools/simular.js [noches] crias [filtro]      lo mismo con 2 básicos y 2 zombies de cada raza, y con 2 parejas de padres sin cruzar
//   node tools/simular.js [noches] niveles [filtro]    lo mismo con 4 crías normales, raras y de nivel 2 y 3
//   node tools/simular.js [noches] noches              qué se pierde de la noche 4 a la 10 con la misma manada: enseña si hay un escalón
//   node tools/simular.js [noches] defensas [filtro]   qué se pierde por noche (4 a 9), en comida, con cada raza en las defensas y al proteger cada zona
// El jugador automático usa el apuntado del móvil.
const { chromium } = require('playwright'), abre = require('./abre'), N = +process.argv[2] || 40, MODO = process.argv[3], SOLO = new RegExp(process.argv[4] || ''), PAG = 4;
// primera: es su primera partida, con la noche 1 guiada y los paneles que van apareciendo
// decide y lanza: cada cuántos segundos; distrae: parte del tiempo parado; acierta: elige bien a quién parar; cabeza: elige la raza que conviene y gasta la comida con criterio (granero, plazas y daño antes que lo demás)
const PERFILES = {
  novato: { decide: 1.1, lanza: 1.7, distrae: 0.4, acierta: 0.35, cruza: 0.5, esquiva: 0.25, construye: 0.45, cabeza: 0, primera: true },
  normal: { decide: 0.7, lanza: 1.05, distrae: 0.22, acierta: 0.6, cruza: 0.8, esquiva: 0.55, construye: 0.75, cabeza: 0.3 },
  experto: { decide: 0.25, lanza: 0.4, distrae: 0.02, acierta: 0.97, cruza: 1, esquiva: 0.95, construye: 1, cabeza: 0.9, veterano: true },
};
// el normal con la mitad del progreso entre partidas (niveles del Cobertizo y filas del álbum) y con todo
PERFILES.mitad = { ...PERFILES.normal, progreso: 1, veterano: true }; PERFILES.todo = { ...PERFILES.normal, progreso: 2, veterano: true };
function juega([J, n, ini]) {   // se ejecuta en la página, sin dibujar ni animar
  requestAnimationFrame = () => 0; THREE.AnimationMixer.prototype.update = () => {}; tactil = true; Q = { part: 0, niebla: 0 }; pintaBotones = pintaAlba = etiquetas = aviso = proporciones = mueveNiebla = ponGrupo = () => {}; const dt = 1 / 30, out = [], mezcla = a => a.sort(() => Math.random() - 0.5);
  const juegaNoche = () => {
    let tD = 0, tL = 1.5, obj = null, quieto = false, lado = 1;
    while (estado === 'noche') {
      if ((tD -= dt) <= 0) {
        tD = J.decide * rand(0.6, 1.4); quieto = Math.random() < J.distrae; lado = Math.random() < 0.5 ? 1 : -1; const bien = Math.random() < J.acierta; obj = null; let bd = 1e9;
        for (const h of humanos) if (vivo(h)) { const d = dist(h, P) - (bien ? (h.tipo === 'piromano' || h.tipo === 'bruto' ? Math.max(0, 20 - dist(h, GRAN)) : h.huye ? 6 : h.H.jefe ? (h.copia || h.aturde > 0 ? 9 : 4) : h.tipo === 'cazador' ? 4 : 0) : 0); if (d < bd) { bd = d; obj = h; } }
        if (!obj) { const s = sacos.find(s => s.st === 'suelo'); obj = s || { x: 0, z: -2, base: 1 }; }
        for (const h of humanos) if (h.apunta > 0 && h.esq === undefined) h.esq = Math.random() < J.esquiva;
      }
      joy.x = joy.y = 0; const mueve = (dx, dz) => { const d = Math.hypot(dx, dz) || 1, c = Math.cos(CAM.giro), s = Math.sin(CAM.giro); joy.x = (dx * c - dz * s) / d; joy.y = (dx * s + dz * c) / d; };
      const caz = humanos.find(h => h.apunta > 0 && h.apunta < h.H.fija + 0.1 && h.esq);
      // jefes: se aparta de la línea de la camioneta o del círculo
      let huye = null; if (jefe && (jefe.st === 'apunta' || peligro.visible)) { if (jefe.esq === undefined) jefe.esq = Math.random() < J.esquiva; if (jefe.esq) { if (jefe.st === 'apunta') { const s = Math.sin(jefe.ry), c = Math.cos(jefe.ry), ex = P.x - jefe.x, ez = P.z - jefe.z, l = ex * c - ez * s; if (Math.abs(l) < 2.4 && ex * s + ez * c > 0) huye = [c * (l < 0 ? -1 : 1), -s * (l < 0 ? -1 : 1)]; } else if (Math.hypot(P.x - peligro.position.x, P.z - peligro.position.z) < pelAro.scale.x + 0.6) huye = [P.x - peligro.position.x + 0.01, P.z - peligro.position.z]; } } else if (jefe) jefe.esq = undefined;
      if (huye) mueve(...huye); else if (caz) mueve((P.z - caz.z) * lado, -(P.x - caz.x) * lado);
      else if (obj && !quieto) { let dx = obj.x - P.x, dz = obj.z - P.z; const d = Math.hypot(dx, dz); if (d > (obj.tipo ? 4.5 : 0.8)) mueve(dx, dz); }
      for (const h of humanos) if (!(h.apunta > 0)) h.esq = undefined;
      if ((tL -= dt) <= 0 && humanos.some(h => vivo(h) && dist(h, P) < 11.5)) {
        tL = J.lanza * rand(0.7, 1.3); if (Math.random() < J.cabeza) { const cerca = humanos.filter(h => vivo(h) && dist(h, P) < 11.5).sort((a, b) => dist(a, P) - dist(b, P))[0], grupo = humanos.filter(h => vivo(h) && dist(h, cerca) < 3.5).length, v = z => !lista(z) ? -1 : (grupo > 1 || cerca.tipo === 'bruto' ? z.R.radio + (z.R.radioFin || 0) : 6 - z.R.cd) + Math.random(); elegida = manada.indexOf([...manada].sort((a, b) => v(b) - v(a))[0]); } lanza();
      }
      mundoTick(dt); if (tNoche > 400) granero = 0;   // nadie aguanta tanto: que no se quede en bucle
    }
  };
  // noches sueltas con las defensas puestas; el granero no se acaba, para contar todo lo que se pierde
  if (ini.banco) for (let g = 0; g < n; g++) {
    partidaNueva(); mej.plaza = 2; mej.golpe = 1; estado = 'cruce'; nNoche = ini.nn || 4 + g % 6;
    if (ini.con2) { ponManada(['hinchado', 'escupidor', ...ini.con2, ...ini.con2]); corral.push(nuevoZombie('corredor', 0, 0)); corral[corral.length - 1].va = false; }
    else { ponManada([...BASICOS, ...BASICOS]); corral.slice(6).forEach(z => { z.va = false; }); for (const i of ini.banco) { const z = nuevoZombie(ini.con || BASICOS[Math.floor(Math.random() * 4)], 0, 0); corral.push(z); comida = 999; construye(i); asigna(puestos[i], z); } for (const z of dentro()) z.va = dentro().indexOf(z) < 6; }
    granero = 1e4; empiezaNoche(); const a = repartido.puesto; juegaNoche(); out.push({ granero: (1e4 - granero) * 0.35, sacos: 2 * sacos.filter(s => s.st === 'perdido').length, corral: perdida, dano: repartido.puesto - a });
  } else for (let g = 0; g < n; g++) {
    retosHechos = Object.keys(RETOS); capatazVisto = !!J.veterano; vistos = J.progreso > 1 ? [...HUECOS_ALBUM] : [...BASICOS, ...(J.progreso ? [...razasFila(0), ...razasFila(1)] : [])]; Object.keys(COBERTIZO).forEach((k, i) => { const m = COBERTIZO[k].max / 2; cobertizo[k] = [0, i % 2 || m < 1 ? Math.ceil(m) : Math.floor(m), 2 * m][J.progreso || 0]; });
    record = J.primera ? 0 : 10; partidaNueva(); const gr = [], cm = [], so = [], rep = [], temas = [], dj = []; let caidas0 = caidas, gano = false;
    if (ini.mejora) mej[ini.mejora] = 2; if (ini.raza) { ponManada([ini.raza, ini.raza, ini.raza, ini.raza]); empiezaNoche(); }
    while (estado !== 'fin') {
      const antes = { ...repartido }; temas.push(tema.dice || 'normal'); juegaNoche(); if (jefeDe(nNoche) && nNoche <= 10) dj.push([nNoche, tNoche, granero > 0]); if (estado === 'fin' && granero > 0) { gano = true; if (nNoche < 30) sinFin(); }
      gr.push(Math.round(granero)); so.push(comida); cm.push(ganada + 2 * sacos.filter(s => s.st !== 'perdido').length); rep.push(Object.fromEntries(Object.keys(repartido).map(k => [k, repartido[k] - antes[k]]))); if (estado !== 'cruce') break;
      if (ini.raza) { const s = corral.pop(); quita(s); const z = nuevoZombie(ini.raza, 0, 0); z.va = false; corral.push(z); rellena(); }
      if (premio) { eligePremio(Math.floor(Math.random() * premio.length)); muestraNombre(null); } for (const z of corral) z.llega = 0; if (nNoche >= 30) break;
      if (!ini.raza) for (const a of dentro()) { const b = dentro().find(b => b !== a && resulta(a, b)); if (b && Math.random() < J.cruza * (dentro().length > plazas() ? 1 : 0.25)) { cruza(a, b); for (let i = 0; i < 60; i++) mundoTick(dt); break; } }
      if (sabe(3) && granero < 70) ofertas.forEach((o, i) => o.k === 'granero' && compra(i));
      const bien = Math.random() < J.cabeza, vale = q => q === 'pon' ? 2 : { granero: granero < 75 ? 0 : 6, plaza: 1, golpe: 1.5, recarga: 3, vida: 4, vara: 5 }[ofertas[q]?.k] ?? 9;
      for (const q of bien ? [0, 1, 2, 'pon', 'pon'].sort((a, b) => vale(a) - vale(b)) : mezcla([0, 1, 2, 'pon', 'pon'])) { if (typeof q === 'number') { if (sabe(3)) compra(q); } else if (sabe(2)) { const p = mezcla(puestos.filter(p => !p.hecha)).sort((a, b) => bien ? (b.zona === 'Granero') - (a.zona === 'Granero') : 0)[0]; if (p && puestos.every(p => !p.hecha || p.en) && dentro().length > 3 && Math.random() < J.construye) construye(p.i); } }
      for (const p of puestos) if (p.hecha && !p.en && dentro().length > 3) asigna(p, mezcla(dentro()).sort((a, b) => a.va - b.va)[0]);
      for (let q = 0; sabe(3) && q < 6 && Math.random() < J.construye && comida >= precioOtras() + 12; q++) { otras(); for (const i of [0, 1, 2].sort((a, b) => bien ? vale(a) - vale(b) : Math.random() - 0.5)) compra(i); }   // gasta lo que sobra
      siguienteNoche();
    }
    const f = { monedas: Object.values(cobrado).reduce((a, q) => a + q, 0), noche: gano ? 11 : nNoche, fin: nNoche, dj, gr, cm, so, rep, temas, mej: { ...mej }, puestos: puestos.filter(p => p.en).length, caidas: caidas - caidas0 }; out.push(f);
  }
  return out;
}
const media = v => v.reduce((a, x) => a + x, 0) / (v.length || 1);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const pags = await Promise.all(Array.from({ length: PAG }, async () => { const p = await b.newPage({ viewport: { width: 200, height: 200 } }); p.on('pageerror', e => { console.error(e); process.exit(1); }); await abre(p); return p; }));
  const corre = async (J, ini = {}) => (await Promise.all(pags.map(p => p.evaluate(juega, [J, Math.ceil(N / PAG), ini])))).flat();
  if (['defensas', 'crias', 'niveles', 'noches'].includes(MODO)) {
    const [BAS, CRU, TODAS] = await pags[0].evaluate(() => [BASICOS, CRUCES, Object.keys(RAZAS)]);
    const casos = MODO === 'noches' ? [4, 5, 6, 7, 8, 9, 10].map(n => ['noche ' + n, { banco: [], con2: ['toro', 'cuba', 'mecha'], nn: n }]) : MODO === 'niveles' ? [['nada', { banco: [], con2: [] }], ...['coloso', 'jauria', 'manantial', 'mecha'].flatMap(r => [[r], [r, 1, true], [r, 2], [r, 3], [r, 3, true]].map(z => [z.join(' '), { banco: [], con2: [z] }]))] : MODO === 'crias' ? [['nada', { banco: [], con2: [] }], ...BAS.map(r => [r, { banco: [], con2: [r] }]), ...Object.keys(CRU).flatMap(k => [[CRU[k], { banco: [], con2: [CRU[k]] }], [k, { banco: [], con2: k.split('+') }]])] : [['nada', { banco: [] }], ...['Sacos', 'Granero', 'Corral'].map((z, i) => ['zona ' + z, { banco: [2 * i, 2 * i + 1] }]), ...['catapulta', 'cerca'].flatMap((t, i) => TODAS.map(r => [`${t} ${r}`, { banco: [i, 2 + i, 4 + i], con: r }]))]; let nada = 0;
    for (const [nombre, ini] of casos.filter(c => c[0] === 'nada' || MODO === 'noches' || SOLO.test(c[0]))) { const r = await corre(PERFILES.normal, ini), q = k => media(r.map(x => x[k])), t = r.map(x => x.granero + x.sacos + x.corral), m = media(t); nada = nada || m; console.log(nombre.padEnd(21), 'pierde', m.toFixed(1), '±', Math.sqrt(media(t.map(x => (x - m) ** 2)) / t.length).toFixed(1), 'evita', (nada - m).toFixed(1).padStart(5), '| granero', q('granero').toFixed(1), 'sacos', q('sacos').toFixed(1), 'corral', q('corral').toFixed(1), '| daño', Math.round(q('dano'))); }
  } else if (MODO === 'detalle') {
    const casos = [['nada', {}], ...['plaza', 'golpe', 'recarga', 'vida', 'vara'].map(m => ['mejora ' + m, { mejora: m }]), ...['hinchado', 'corredor', 'escupidor', 'explosivo'].map(r => ['solo ' + r, { raza: r }])];
    for (const [nombre, ini] of casos.filter(c => SOLO.test(c[0]))) { const r = await corre(PERFILES.normal, ini), ns = r.map(x => x.noche), m = media(ns), e = Math.sqrt(media(ns.map(x => (x - m) ** 2)) / ns.length); console.log(nombre.padEnd(21), 'noche media', m.toFixed(1), '±', e.toFixed(1)); }
  } else for (const k in PERFILES) if (SOLO.test(k)) {
    const r = await corre(PERFILES[k]), ns = r.map(x => x.noche).sort((a, b) => a - b), med = (f, i) => { const v = r.filter(x => x[f][i] !== undefined); return v.length ? Math.round(media(v.map(x => x[f][i]))) : '-'; };
    const cuenta = {}; for (const n of ns) cuenta[n > 10 ? 'gana' : n] = (cuenta[n > 10 ? 'gana' : n] || 0) + 1; const parte = i => { const s = {}; let t = 0; for (const x of r) if (x.rep[i]) for (const q in x.rep[i]) { s[q] = (s[q] || 0) + x.rep[i][q]; t += x.rep[i][q]; } return t ? Object.keys(s).map(q => Math.round(s[q] / t * 100)).join('/') : '-'; };
    console.log(`${k}: monedas por partida ${media(r.map(x => x.monedas)).toFixed(1)} | gana ${Math.round((cuenta.gana || 0) / r.length * 100)} % | pierde en ${Object.entries(cuenta).map(([n, c]) => `${n}:${c}`).join('  ')} | puestos ${(() => { let a = 0, t = 0; for (const x of r) for (const q of x.rep) for (const k in q) { t += q[k]; if (k === 'puesto') a += q[k]; } return Math.round(a / t * 100); })()} % del daño | mediana ${ns[ns.length >> 1]} | ${[5, 10].map(n => { const v = r.flatMap(x => x.dj.filter(d => d[0] === n)); return `jefe ${n}: llegan ${v.length}, caen ${Math.round(v.filter(d => !d[2]).length / (v.length || 1) * 100)} %, dura ${Math.round(media(v.map(d => d[1])))} s`; }).join(' | ')} | sin fin: llegan a la noche ${(() => { const v = r.filter(x => x.noche > 10).map(x => x.fin).sort((a, b) => a - b); return v.length ? `${v[v.length >> 1]} (máximo ${v[v.length - 1]})` : '-'; })()} | caídas del pastor ${media(r.map(x => x.caidas)).toFixed(1)}, puestos al final ${media(r.map(x => x.puestos)).toFixed(1)}\n  granero al acabar: ${[...Array(10)].map((_, i) => med('gr', i)).join(' ')}\n  comida sin gastar antes de cada amanecer: ${[...Array(10)].map((_, i) => med('so', i)).join(' ')}\n  comida ganada: ${[...Array(10)].map((_, i) => med('cm', i)).join(' ')}\n  daño % lanzar/manada/vara/puestos: ${[...Array(10)].map((_, i) => parte(i)).join('  ')}`);
  }
  await b.close();
})();
