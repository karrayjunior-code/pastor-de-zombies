// Panel de pruebas. Solo se carga con ?test en la dirección y usa su propio guardado. Cada novedad del juego se añade aquí.
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    #pr{position:fixed;left:0;top:44%;z-index:9;padding:9px 7px;writing-mode:vertical-rl;border-left:0;color:var(--tiza);font:16px Tiza,serif;cursor:pointer;background:#3d5a2d;border:2px solid #1a120c;border-radius:0 5px 5px 0;opacity:.85}
    #prP{position:fixed;left:0;top:0;bottom:0;z-index:9;width:min(100vw,380px);overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;background:#1b241a;border-right:3px solid #3d5a2d;padding:8px 10px 30px;font-size:16px}
    #prP h2{margin:12px 0 5px;font-size:17px;font-weight:400;color:#b9d99a}#prP div{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
    #prP button,#prP select,#prP input{min-height:42px;padding:4px 11px;border:2px solid #0d120c;border-radius:4px;background:#3d5a2d;color:var(--tiza);font:17px Tiza,serif;cursor:pointer}#prP input{width:88px;user-select:text;-webkit-user-select:text}#prP button.si{background:var(--ocre);color:#22170d}
    #prP .z{width:100%;background:#26321f;padding:3px 6px;border-radius:4px}#prP .z span{flex:1}#prP .z button{min-height:34px;padding:2px 8px;font-size:15px}#prP .arriba{position:sticky;top:-8px;background:#1b241a;padding:6px 0;z-index:1;justify-content:space-between}</style>`);
  const tab = document.createElement('button'), pan = document.createElement('div'); tab.id = 'pr'; tab.textContent = 'Pruebas'; pan.id = 'prP'; pan.hidden = true; document.body.append(tab, pan);
  for (const t of ['keydown', 'keyup']) pan.addEventListener(t, e => e.stopPropagation());
  let vel = 1, sel = { raza: 'toro', nivel: 1, rara: false }, noche = 1;
  const abre = si => { pan.hidden = !si; tab.hidden = si; velocidad = si ? 0 : vel; hideJoy(); if (si) { noche = nNoche; pinta(); } };
  tab.onclick = () => abre(true);

  // ---------- Saltos: dejan el juego en un estado limpio antes de ir a otro ----------
  const cierra = () => { for (const i of ['album', 'cobertizo', 'premio', 'carga']) $(i).hidden = true; if (estado === 'inicio') $('menu').hidden = true; if (estado === 'pausa') sigue(); arr = null; };
  function aNoche(n) { cierra(); limpiaNoche(); olvida(); premio = null; if (granero <= 0) granero = GRANERO.vida; nNoche = entero(n, 999) || 1; empiezaNoche(); }
  function aCorral() { cierra(); if (estado === 'cruce') { if (naciendo > 0 || escena) { if (naciendo > 0) saltaNacer(); muestraNombre(null); } premio = null; return; } limpiaNoche(); olvida(); if (granero <= 0) granero = GRANERO.vida; amanece(); cierraPremio(); }
  function acabaNoche(gana) { if (estado !== 'noche') aNoche(nNoche); const J = jefeDe(nNoche); if (gana) { if (J) jefesV.push(J); granero = Math.max(granero, 1); } else granero = 0; termina(gana); }
  // La manada y el corral se rehacen; si es de noche, la noche empieza otra vez
  const lista = () => dentro().map(z => ({ raza: z.raza, nivel: z.nivel, rara: z.rara, va: z.va }));
  function ponLista(l) {
    const ds = puestos.map(p => ({ hecha: p.hecha, z: p.en && [p.en.raza, p.en.nivel, p.en.rara] })), va = Math.min(PARTIDA.plazasMax, l.filter(z => z.va).length), noche = estado !== 'cruce'; if (noche) aNoche(nNoche); else aCorral(); olvida();
    ponManada(l.map(z => [z.raza, z.nivel, z.rara])); corral.forEach((z, i) => { z.va = l[i].va && l.slice(0, i).filter(q => q.va).length < PARTIDA.plazasMax; z.casa = !z.va; }); while (plazas() < va) mej.plaza++;
    ds.forEach((d, i) => { if (d.hecha) defensa(i, d.z); }); if (!dentro().some(z => z.va)) dentro()[0].va = true; refresca(noche);
  }
  function defensa(i, z) { const p = puestos[i]; if (p.en) { const v = p.en; p.en = null; corral = corral.filter(q => q !== v); quita(v); } Object.assign(p, { hecha: !!z || z === null, pago: 0, dia: 0 }); if (z) { const n = nuevoZombie(...[z[0], 0, 0, z[1], z[2]]); n.va = false; n.p = p; n.st = 'puesto'; p.en = n; corral.push(n); } }
  function refresca(noche) { if (noche) return empiezaNoche(); ponPuestos(); sitios(); for (const z of dentro()) { reposa(z); z.st = 'corral'; z.x = z.cx; z.z = z.cz; } etiquetas(); pintaAlba('Cambiado en las pruebas'); }
  function conDefensas(f) { const noche = estado !== 'cruce'; if (noche) aNoche(nNoche); else aCorral(); olvida(); f(); refresca(noche); }
  const permanentes = f => { for (const k in COBERTIZO) cobertizo[k] = f(COBERTIZO[k]); enCurso = { ...cobertizo }; salva(); refrescaSiCorral(); };
  const refrescaSiCorral = () => { if (estado === 'cruce' && !escena) pintaAlba(); else if (estado === 'fin') pintaBotonCob(); };
  const caen = n => { if (estado !== 'noche') aNoche(nNoche); deHumanos += n; monedas += n; salva(); saltaMonedas(P.x + 3, P.z - 4, n); };
  const MAX = { plaza: 6, granero: 0, golpe: 6, recarga: 6, vida: 6, vara: 6 };
  function nacer() {   // con la raza elegida; si es básica, el Coloso
    const raza = CRUCES_DE[sel.raza] ? sel.raza : 'coloso', [a, b] = CRUCES_DE[raza].split('+').map(r => { const z = nuevoZombie(r, CORRAL.x, CORRAL.z); z.va = false; z.st = 'corral'; corral.push(z); return z; });
    sitios(); a.x = a.cx; a.z = a.cz; b.x = b.cx; b.z = b.cz; criaDe = { ...sel, raza }; empiezaNacer(a, b);
  }

  // Primera visita: como si no se hubiera jugado nunca, hasta la noche que se pida
  const primera = n => { cierra(); limpiaNoche(); olvida(); record = 0; nNoche = 1; for (const k in cobertizo) cobertizo[k] = 0; partidaNueva(); while (nNoche < n) { termina(true); if (nNoche === n - 1) break; siguienteNoche(); } };
  const llena = () => { cierra(); limpiaNoche(); olvida(); if (granero <= 0) granero = GRANERO.vida; nNoche = 10; mej.plaza = 6; ponManada(Object.values(CRUCES).slice(0, 10).map(r => [r, 2])); empiezaNoche(); };
  let med = null, medT = 0, medN = 0; function mide(t) { if (!med) return; requestAnimationFrame(mide); medN++; if (t - medT > 1000) { med.textContent = `${Math.round(medN * 1000 / (t - medT))} fps, resolución ${Math.round(dynScale * 100)} %, ${renderer.info.render.calls} llamadas`; medT = t; medN = 0; } }
  function medidor() { if (med) { med.remove(); med = null; return; } med = document.createElement('div'); med.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:9;color:#fff;background:#000a;padding:2px 6px;font-size:14px;pointer-events:none'; document.body.append(med); requestAnimationFrame(mide); }

  // ---------- Panel ----------
  const grupos = () => [
    ['Noche', [['-', () => { noche = Math.max(1, noche - 1); }], [`Ir a la ${noche}`, () => aNoche(noche), 1], ['+', () => { noche++; }], ['+5', () => { noche += 5; }], ['Capataz', () => aNoche(5), 1], ['Coleccionista', () => aNoche(10), 1], ['Sin fin (11)', () => aNoche(11), 1]]],
    ['Ahora', [['Saltar al amanecer', aCorral, 1], ['Ganar la noche', () => acabaNoche(true), 1], ['Perder la noche', () => acabaNoche(false), 1], ['Partida nueva', () => { cierra(); limpiaNoche(); partidaNueva(); }, 1]]],
    ['Jugador nuevo', [['Noche 1 guiada', () => primera(1), 1], ['Amanecer 1', () => primera(2), 1], ['Amanecer 2', () => primera(3), 1], ['Amanecer 3', () => primera(4), 1], ['Ya ha jugado', () => { record = Math.max(record, 10); cierra(); limpiaNoche(); partidaNueva(); }, 1]]],
    ['Fluidez', [['Noche 10 llena', llena, 1], ['Medidor', medidor, 0, !!med], ...['auto', 'baja', 'alta'].map(c => [{ auto: 'Calidad automática', baja: 'Baja', alta: 'Alta' }[c], () => { ajustes.calidad = c; ponCalidad(c); resize(); salva(); }, 0, calidad === c])]],
    ['Ayudas', [['No morir', () => { inmortal = !inmortal; }, 0, inmortal], ...[1, 2, 4].map(v => [`x${v}`, () => { vel = v; }, 0, vel === v]), ['Capataz: primera vez', () => { capatazVisto = !capatazVisto; salva(); }, 0, !capatazVisto]]],
    ['Abrir', [['Menú de inicio', () => { cierra(); limpiaNoche(); olvida(); abreInicio(); }, 1], ['Ajustes', () => { cierra(); if (estado !== 'noche') aNoche(nNoche); pausa(); pintaAjustes(pintaMenu); }, 1], ['Aviso sin red', () => cartelCarga('No llega la conexión. Comprueba la red: no pierdes nada', ['Reintentar', () => { $('carga').hidden = true; }]), 1], ['Nacimiento', () => { aCorral(); nacer(); }, 1], ['Álbum', () => { cierra(); pausa(); abreAlbum(); }, 1], ['Cobertizo', () => { cierra(); pausa(); abreCobertizo(); }, 1], ['Elegir cría', () => { aCorral(); premio = Object.values(CRUCES).slice(0, 3).map(raza => ({ raza, nivel: 1, rara: false })); pintaAlba(); abrePremio(); }, 1], ['Derrota', () => acabaNoche(false), 1], ['Victoria', () => { aNoche(PARTIDA.noches); acabaNoche(true); }, 1]]],
  ];
  const mas = () => [
    ['Mejoras de la partida', [['A cero', () => { for (const k in mej) mej[k] = 0; refrescaSiCorral(); }], ['Al máximo', () => { Object.assign(mej, MAX); refrescaSiCorral(); }]]],
    ['Mejoras del Cobertizo', [['A cero', () => permanentes(() => 0)], ['Al máximo', () => permanentes(C => C.max)]]],
    ['Defensas, con el zombie elegido arriba', [...puestos.map((p, i) => [`${p.zona}: ${p.tipo}`, () => conDefensas(() => defensa(i, p.hecha ? undefined : [sel.raza, sel.nivel, sel.rara])), 0, p.hecha]), ['Todas', () => conDefensas(() => puestos.forEach((p, i) => defensa(i, [sel.raza, sel.nivel, sel.rara])))], ['Ninguna', () => conDefensas(() => puestos.forEach((p, i) => defensa(i))) ]]],
    ['Álbum, retos y monedas', [['Álbum vacío', () => { vistos = [...BASICOS]; vistosIni = [...vistos]; nuevos = []; salva(); }], ['Álbum completo', () => { vistos = [...HUECOS_ALBUM]; vistosIni = [...vistos]; salva(); }], ['Retos a cero', () => { retosHechos = []; retosVan = {}; retosIni = {}; logros = []; salva(); }], ['Soltar 1 moneda', () => caen(1), 1], ['Soltar un puñado', () => caen(MONEDAS.punado), 1], ['Ganar 25 monedas', () => { monedas += 25; salva(); aviso('25 monedas', 3.5); lluvia(25, () => $('aviso')); }, 1], ['Cumplir un reto', () => { const k = activos()[0]; if (k) { retosHechos.push(k); logros.push(k); porDecir.push(k); monedas += RETOS[k].monedas; salva(); } }]]],
    ['Guardado de pruebas', [['Borrarlo todo', () => { ALMACEN.removeItem(CLAVE); location.reload(); }]]],
  ];
  let fs = [];
  const boton = ([t, f, sale, si]) => { fs.push([f, sale]); return `<button data-f="${fs.length - 1}" class="${si ? 'si' : ''}">${t}</button>`; }, pon = g => g.map(([t, bs]) => `<h2>${t}</h2><div>${bs.map(boton).join('')}</div>`).join('');
  function pinta() {
    const y = pan.scrollTop, zs = lista(); fs = [];
    pan.innerHTML = `<div class="arriba"><span>Pruebas. Noche ${nNoche}</span>${boton(['Cerrar', () => {}, 1])}</div>${pon(grupos())}
      <h2>Zombie</h2><div><select id="prR" aria-label="Raza">${Object.keys(RAZAS).map(k => `<option value="${k}"${k === sel.raza ? ' selected' : ''}>${RAZAS[k].nombre}</option>`).join('')}</select>${[1, 2, 3].map(n => boton([`Nivel ${n}`, () => { sel.nivel = n; }, 0, sel.nivel === n])).join('')}${boton(['Rara', () => { sel.rara = !sel.rara; }, 0, sel.rara])}${boton(['A la manada', () => ponLista([...zs, { ...sel, va: true }])])}${boton(['Al corral', () => ponLista([...zs, { ...sel, va: false }])])}</div>
      <h2>Manada y corral (${zs.length})</h2><div>${zs.map((z, i) => `<div class="z"><span>${datosDe(z.raza, z.nivel, z.rara).nombre}</span>${boton([z.va ? 'Sale' : 'En casa', () => ponLista(zs.map((q, j) => j === i ? { ...q, va: !q.va } : q)), 0, z.va])}${zs.length > 1 ? boton(['Quitar', () => ponLista(zs.filter((_, j) => j !== i))]) : ''}</div>`).join('')}</div>
      <h2>Comida y monedas</h2><div><label>Comida <input id="prC" type="number" inputmode="numeric" min="0" value="${comida}"></label><label>Monedas <input id="prH" type="number" inputmode="numeric" min="0" value="${monedas}"></label></div>${pon(mas())}`;
    pan.scrollTop = y;
    $('prR').onchange = e => { const k = e.target.value; sel.raza = k; if (!MARCAS[k]) sel.rara = false; pinta(); };
    $('prC').onchange = e => { comida = entero(e.target.value); refrescaSiCorral(); }; $('prH').onchange = e => { monedas = entero(e.target.value); salva(); refrescaSiCorral(); };
  }
  pan.addEventListener('click', e => { const b = e.target.closest('button[data-f]'); if (!b) return; const [f, sale] = fs[+b.dataset.f]; f(); if (!MARCAS[sel.raza]) { sel.rara = false; sel.nivel = 1; } if (sale) abre(false); else pinta(); });
})();
