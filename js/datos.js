// Pastor de zombies: todos los números de equilibrio.
// La dificultad sube sola con el número de noche (n): en la 1 vienen de uno en uno y solo ladrones
const NOCHE = {
  dura: 90, secuestradorDesde: 3, vuelta: 10,                                // vuelta: segundos en los que se puede volver al corral
  // humanos a la vez. k: parte de la noche. Desde la 6 sube en línea recta, también dentro de cada noche: no hay escalón entre una y otra
  vivos: (n, k = 0) => n < 6 ? [1, 3, 4, 6, 7][n - 1] : Math.floor(8.5 + 1.6 * (n - 6) + k),
  vida: n => 1 + 0.032 * Math.max(0, n - 5),
  pausa: (n, k) => (n < 6 ? 5.1 - 0.58 * n : 1.6 * 0.875 ** (n - 6)) * (n > 1 ? 1 - 0.35 * k : 1),    // segundos entre uno y otro; k: parte de la noche
  cazador: n => n < 4 ? 0 : 0.1, bruto: n => n < 6 ? 0 : 0.05 + (n - 6) * 0.015, maximo: { cazador: 2, bruto: 2 },   // maximo: a la vez
  piromano: n => n < 2 ? 0 : Math.min(0.52, 0.12 + n * 0.073),                  // probabilidad de que salga un pirómano
};
// La noche 1 de la primera partida: cada `cada` segundos se une un zombie y vienen `vienen` ladrones juntos; el último hace una explosión enorme. Solo hay ladrones, así que no se puede perder
// solo: si el jugador no lanza en esos segundos, el pastor lanza una vez para enseñarlo; tarda: lo mismo con el Explosivo, desde que llega
const PRIMERA = { dura: 40, cada: 10, llegan: ['hinchado', 'escupidor', 'corredor', 'explosivo'], vienen: [1, 3, 4, 9], solo: 4.4, tarda: 6, lentos: 0.6, explosion: { radio: 7.5, golpe: 99, empuje: 20 } };
// Desde la noche 3, cada noche puede traer más de un tipo: hace distintas las partidas
const TEMAS = [
  { dice: '', por: {} }, { dice: 'Se ven muchas antorchas', por: { piromano: 1.5, cazador: 0.5 } }, { dice: 'Noche de ladrones', por: { piromano: 0.45 } },
  { dice: 'Se oyen disparos', desde: 4, por: { cazador: 2.5, piromano: 0.8 } }, { dice: 'Pasos pesados', desde: 6, por: { bruto: 2.5, piromano: 0.7 } },
];
const SACOS = { x: -8.5, z: -4.6, n: 6, recoge: 1.4 };             // montón de comida junto al granero
// Partida: comida por saco guardado y plazas de la manada
// Otras mejoras: cambia las 3 del amanecer. El precio sube con cada uso y vuelve al base en el siguiente
const OTRAS = { base: 12, sube: 1.6 };
const PARTIDA = { noches: 10, plazas: 4, plazasMax: 10, comidaSaco: 2 };
// Precio: base * sube^compras. El valor es lo que suma cada compra
const MEJORAS = {
  plaza: { nombre: 'Otra plaza', base: 16, sube: 1.35, dice: () => `Manada de ${plazas()} a ${plazas() + 1}`, hay: () => plazas() < PARTIDA.plazasMax },
  granero: { nombre: 'Reparar granero', base: 14, sube: 1.3, valor: 40, dice: () => `Del ${Math.ceil(granero)} al ${Math.min(100, Math.ceil(granero) + 40)} %`, hay: () => granero < 99 },
  golpe: { nombre: 'Lanzar más fuerte', base: 14, sube: 1.45, valor: 0.15, dice: () => '15 % más de daño', hay: () => true },
  recarga: { nombre: 'Volver antes', base: 14, sube: 1.45, valor: 0.9, dice: () => 'Recarga un 10 % antes', hay: () => mej.recarga < 6 },
  vida: { nombre: 'Manada más dura', base: 10, sube: 1.4, valor: 0.25, dice: () => '25 % más de vida', hay: () => true },
  vara: { nombre: 'Vara más fuerte', base: 10, sube: 1.4, valor: 0.4, dice: () => '40 % más de daño', hay: () => true },
};
// ---------- Entre partidas ----------
// Monedas. Las sueltan los humanos: caen repartidas entre los derribos de la noche, hasta `humanos` (`primera` en la noche 1), y cada jefe suelta un `punado`.
// Al acabar: noche por cada una alcanzada, jefe por cada uno vencido y raza por hueco nuevo del álbum. minimo: lo que se lleva siempre una derrota, para la mejora más barata
const MONEDAS = { primera: 7, humanos: 4, punado: 12, noche: 1, jefe: 3, raza: 4, minimo: 12 };
// Cobertizo. Precio: base * sube^nivel; valor: lo que suma cada nivel; dice: el efecto con esa suma
const COBERTIZO = {
  zombie: { nombre: 'Más manada', base: 60, sube: 1, max: 1, valor: 1, dice: n => `Empiezas con ${n} ${n > 1 ? 'zombies' : 'zombie'} más` },
  salvaje: { nombre: 'Elegir salvaje', base: 12, sube: 1.8, max: 3, valor: 1, dice: n => n > 1 ? `Eliges los ${n} primeros salvajes` : 'Eliges el primer salvaje' },
  granero: { nombre: 'Granero robusto', base: 14, sube: 1.7, max: 4, valor: 0.05, dice: n => `Aguanta un ${Math.round(n * 100)} % más` },
  comida: { nombre: 'Despensa', base: 12, sube: 1.7, max: 3, valor: 4, dice: n => `Empiezas con ${n} de comida` },
  rara: { nombre: 'Sangre rara', base: 25, sube: 1.7, max: 3, valor: 0.02, dice: n => `${Math.round((RARA.prob + n) * 100)} % de cría rara en cada cruce` },
  golpe: { nombre: 'Buen brazo', base: 18, sube: 1.7, max: 4, valor: 0.03, dice: n => `Lanzar hace un ${Math.round(n * 100)} % más de daño` },
  vida: { nombre: 'Piel curtida', base: 15, sube: 1.7, max: 4, valor: 0.05, dice: n => `La manada aguanta un ${Math.round(n * 100)} % más` },
  defensas: { nombre: 'Buena madera', base: 20, sube: 1.6, max: 3, valor: 0.05, dice: n => `Defensas un ${Math.round(n * 100)} % más baratas` },
};
// Premio por completar cada fila de cinco del álbum, en su orden: crías, crías, raras, raras
const FILAS = [{ dice: 'Recargas un 4 % antes', valor: 0.96 }, { dice: '2 de comida más al amanecer', valor: 2 }, { dice: 'La vara pega un 30 % más', valor: 1.3 }, { dice: 'La manada muerde un 20 % más', valor: 1.2 }];
// Retos, en el orden en que salen: 3 a la vez. suma: cuenta entre partidas; v: cuánto se lleva en esta
const RETOS = {
  lanza: { dice: 'Lanza 50 zombies', n: 50, monedas: 10, suma: 'lanzados' },
  cruces: { dice: 'Haz 3 cruces en una partida', n: 3, monedas: 12, v: () => nCruce },
  noche: { dice: 'Llega a la noche 4', n: 4, monedas: 12, v: () => nNoche },
  sacos: { dice: 'Salva los 6 sacos en la noche 3', n: 1, monedas: 12, v: cierre => cierre && nNoche === 3 && sacos.every(s => s.st !== 'perdido') },
  defensas: { dice: 'Construye 2 defensas en una partida', n: 2, monedas: 12, v: () => puestos.filter(p => p.hecha).length },
  capataz: { dice: 'Vence al Capataz', n: 1, monedas: 20, v: () => jefesV.includes('capataz') },
  nivel: { dice: 'Consigue una cría de nivel 2', n: 1, monedas: 15, v: () => corral.some(z => z.nivel > 1) },
  vence: { dice: 'Derriba a 150 humanos', n: 150, monedas: 20, suma: 'vencidos' },
  rara: { dice: 'Consigue una cría rara', n: 1, monedas: 20, v: () => corral.some(z => z.rara) },
  coleccionista: { dice: 'Vence a la Coleccionista', n: 1, monedas: 40, v: () => jefesV.includes('coleccionista') },
};
// Jefes: cada 5 noches, el Capataz y la Coleccionista por turnos. Esa noche vienen menos humanos y acaba al vencerlo
// ignora: segundos sin pegarle antes de que vaya a por el granero; aturdido: por cuánto se multiplica lo que recibe el Capataz; copia: daño de los fantasmas a tu manada respecto a los tuyos
const JEFES = { cada: 5, presenta: 2, vivos: 0.45, pausa: 1.9, ignora: 7, aturdido: 2, copia: 0.5 };
// Zonas a donde van los humanos. r: radio de la cerca, cat: dónde está la catapulta
const ZONAS = [{ nombre: 'Sacos', x: SACOS.x, z: SACOS.z, r: 3.4, cat: [SACOS.x + 1.3, SACOS.z + 0.9] }, { nombre: 'Granero', x: 1, z: -10, r: 7.3, cat: [3.8, -4.4] }, { nombre: 'Corral', x: -10, z: 5, r: 5.8, cat: [-6, 7.4] }];
const PUESTOS = {
  sube: 1.35,
  // reutiliza el lanzamiento de cada raza. cada: segundos desde que vuelve a la pala; fuerza y recarga: equilibrio entre razas
  catapulta: { base: 15, alcance: 13.5, cada: 4.5,
    fuerza: { hinchado: 1.2, corredor: 1.05, escupidor: 1, explosivo: 1, bola: 1.2, toro: 1, coloso: 1, jauria: 1, manantial: 1, traca: 1, cuba: 1, rociador: 1, mecha: 1, geiser: 1 },
    recarga: { hinchado: 0.8, corredor: 0.9, escupidor: 1.1, explosivo: 1.3, bola: 0.75, toro: 1.3, coloso: 1.2, jauria: 1.2, manantial: 1.2, traca: 1.2, cuba: 1.2, rociador: 1.2, mecha: 1.2, geiser: 1.2 } },
  // vida: de cada tramo. Por raza · vida: por cuánto la multiplica; corre: velocidad si patrulla; golpe: lo que hace al que tenga cerca;
  // quema: daño por segundo al tocarla; rompe: explosiones donde se abre; gota: lo que lanza a quien se acerca; charco: ácido a sus pies; rastro: ácido por donde pasa
  cerca: { base: 15, vida: 45, razas: {
    hinchado: { vida: 8, dice: 'la cerca aguanta mucho más' },
    corredor: { corre: 11, golpe: { n: 4.2, cada: 0.25, r: 2.2, emp: 0.5, uno: true }, dice: 'patrulla y muerde' },
    escupidor: { quema: 20, dice: 'la cerca quema al tocarla' },
    explosivo: { rompe: { n: 60, r: 3.4, veces: 1 }, dice: 'revienta donde la rompan' },
    bola: { corre: 11, golpe: { n: 19, cada: 0.8, r: 2.2, emp: 5 }, dice: 'rueda por toda la cerca' },
    toro: { corre: 9, vida: 1.5, golpe: { n: 19, cada: 1.6, r: 2.5, emp: 12 }, dice: 'embiste y aparta a todos' },
    coloso: { vida: 3, golpe: { n: 13, cada: 2.6, r: 3.2, emp: 7, tumba: 1.3 }, dice: 'aguanta y tumba a quien se acerca' },
    jauria: { corre: 11, golpe: { n: 4, cada: 0.25, r: 2.2, emp: 0.5, uno: true }, dice: 'tres patrullas que muerden' },
    manantial: { quema: 8, gota: { n: 10, r: 1.4, cada: 0.8, alcance: 4.5 }, dice: 'riega de ácido a quien se acerca' },
    traca: { vida: 3, rompe: { n: 60, r: 3.6, veces: 3 }, dice: 'estalla tres veces donde la rompan' },
    cuba: { vida: 2, charco: { cada: 3, radio: 2.2, charco: 3.4, dps: 13, frena: 0.42 }, dice: 'encharca y frena a quien la ataca' },
    rociador: { corre: 10, rastro: { cada: 0.28, radio: 1.2, charco: 3.2, dps: 31, frena: 0.55 }, dice: 'rodea la cerca de ácido' },
    mecha: { corre: 11, golpe: { n: 44, cada: 4.2, r: 2.8, emp: 12, explota: true }, dice: 'corre a reventar junto a quien ataca' },
    geiser: { gota: { n: 22, r: 1.8, cada: 2.1, alcance: 4.5, fuego: true }, dice: 'bombardea a quien se acerca' },
  } },
};
// Lo que se pierde si llegan al corral, en comida: rescate de un zombie robado y cada golpe del bruto al pienso
const PIENSO = { rescate: 8, golpe: 2 };
const precio = k => Math.round(MEJORAS[k].base * MEJORAS[k].sube ** mej[k]);
const GRANERO = { vida: 100, quema: 3.3 };                       // quema: vida por segundo y pirómano
const PASTOR = { caido: 3, inmune: 2.5,  vel: 6.2, vara: 14, varaRadio: 2.1, varaCd: 0.55, varaEmpuje: 6 };
const LANZAR = { min: 2.5, max: 12, tBase: 0.42, tDist: 0.026, alto: 2.4, altoDist: 0.13 };

// escala: [ancho, alto]; huesos: proporciones que cambian la silueta; tinte: color sobre la piel apagada
// vida: al llegar a 0 descansa en el corral hasta el alba
// marco: aire en el retrato; piezas: accesorios [modelo, hueso, escala, [x, y, z], [giro x, y, z], color encima]; ritmo: velocidad de sus animaciones; estela y humo: polvo que suelta
// nivel3: lo que cambia en ese nivel, además de la fuerza; replicas: temblores de más, a 0,5 s y con el 60 % del golpe
// pelea: cómo ataca en la manada, si no es a mordiscos (lo hace `ataca`)
// manada: vel, daño, cada (s), alcance · lanzado: cd (s) y los datos de su efecto
const RAZAS = {
  hinchado: { nombre: 'Hinchado', dice: 'Aplasta y empuja', vida: 90, modelo: 'hinchado', escala: [1.12, 1.0], huesos: { Abdomen: 1.3, Neck: 0.72 }, tinte: 0x9fb4d8, vel: 5.4, dano: 7, cada: 1.1, alcance: 1.6, cd: 4.2, efecto: 'aplasta', radio: 3.1, golpe: 37, empuje: 13 },
  corredor: { nombre: 'Corredor', dice: 'Derriba y sigue corriendo', vida: 45, modelo: 'corredor', escala: [0.86, 1.08], huesos: {}, tinte: 0xb4d6a4, vel: 9.5, ritmo: 1.75, estela: 0x9a8f7c, dano: 3.4, cada: 0.3, alcance: 1.4, cd: 1.7, efecto: 'corre', radio: 1.7, golpe: 38, empuje: 8, corre: 1.15, velCorre: 18.7 },
  escupidor: { nombre: 'Escupidor', dice: 'Deja un charco de ácido', vida: 50, modelo: 'hinchado', escala: [0.74, 1.12], huesos: { Neck: 1.45 }, tinte: 0xf4ff70, brillo: 0x232c00, vel: 5.8, dano: 5, cada: 1.3, alcance: 6, cd: 3.9, efecto: 'charco', radio: 2.9, golpe: 12, empuje: 3, charco: 5, dps: 19, frena: 0.45 },
  explosivo: { nombre: 'Explosivo', dice: 'Revienta en área', vida: 45, modelo: 'corredor', escala: [0.92, 0.86], huesos: { Torso: 1.35, Neck: 1.15, UpperArmL: 0.6, UpperArmR: 0.6 }, tinte: 0xff8a4a, brillo: 0x7a2200, vel: 5.8, dano: 2, cada: 0.9, alcance: 1.4, cd: 5.7, efecto: 'explota', radio: 3.9, golpe: 50, empuje: 15 },
  bola: { nombre: 'Bola', dice: 'Rueda, rebota y revienta', vida: 110, modelo: 'hinchado', escala: [1.3, 0.98], huesos: { Abdomen: 1.45, Neck: 0.6, UpperArmL: 0.55, UpperArmR: 0.55 }, tinte: 0xff9a6a, brillo: 0x5a1800, vel: 5.6, dano: 11, cada: 1, alcance: 1.7, cd: 3.4, efecto: 'rueda', radio: 1.8, golpe: 38, empuje: 9, corre: 1.7, velCorre: 13, rebotes: 5, radioFin: 4.6, golpeFin: 75 },
  toro: { nombre: 'Toro', dice: 'Embiste y se los lleva por delante', vida: 130, modelo: 'brazo', escala: [1.15, 1.12], huesos: { Neck: 0.85 }, tinte: 0xd0a08c, vel: 6.6, dano: 9, cada: 0.9, alcance: 1.7, cd: 3.4, efecto: 'embiste', radio: 2.1, golpe: 24, empuje: 4, corre: 0.95, velCorre: 17, radioFin: 3.6, golpeFin: 45 },
  coloso: { nombre: 'Coloso', dice: 'Al caer tira a todos al suelo', vida: 190, modelo: 'hinchado', escala: [1.42, 1.42], huesos: { Neck: 0.5, UpperArmL: 1.25, UpperArmR: 1.25, Abdomen: 1.15 }, piezas: [['tronco', 'Torso', 0.4, [0, 0.2, -0.38], [0, 0.79, 0]]], marco: 1.55, tinte: 0x7f96c4, vel: 4.9, ritmo: 0.8, pelea: 'pisa', dano: 13, area: 2.4, cada: 1.8, alcance: 2, cd: 5, efecto: 'aplasta', radio: 4.6, golpe: 55, empuje: 13, tumba: 1.8,
    nivel3: { dice: 'La tierra tiembla tres veces', replicas: 2, radio: 5.4, tumba: 2.4, area: 3.4, cada: 1.2 } },
  jauria: { nombre: 'Jauría', dice: 'Son tres y se separan para cazar', vida: 100, modelo: 'corredor', grupo: 3, escala: [0.66, 0.74], huesos: { Head: 1.25 }, piezas: [], marco: 1.12, tinte: 0x9ccf86, vel: 9.5, ritmo: 1.9, estela: 0x9a8f7c, dano: 2.2, cada: 0.14, alcance: 1.6, cd: 2.8, efecto: 'jauria', radio: 1.6, golpe: 31, empuje: 6, dura: 1.5, velCorre: 16 },
  manantial: { nombre: 'Manantial', dice: 'Se planta y escupe en círculo', vida: 90, modelo: 'hinchado', escala: [0.8, 1.2], huesos: { Neck: 1.7, Abdomen: 1.2, UpperArmL: 0.6, UpperArmR: 0.6 }, piezas: [['caldero', 'Head', 1.75, [0, 0.02, -0.04], [0, 0, 0]]], marco: 1.4, tinte: 0xe4ff5a, brillo: 0x2c3800, humo: [0xc6e04a, 2.6], vel: 5.6, pelea: 'rafaga', dano: 6, cada: 1.2, alcance: 6.5, cd: 4.6, efecto: 'riega', radio: 2, golpe: 14, empuje: 3, dura: 2.6, gotas: 20, lejos: 4.4, area: 1.7, gota: 22 },
  traca: { nombre: 'Traca', dice: 'Tres explosiones que avanzan', vida: 85, modelo: 'corredor', escala: [1.02, 0.92], huesos: { Torso: 1.4, UpperArmL: 0.6, UpperArmR: 0.6 }, piezas: [['bombona', 'Torso', 0.17, [-0.38, 0.35, -0.3], [-0.2, 0, 0.55], 0xa01c10], ['bombona', 'Torso', 0.17, [0.38, 0.35, -0.3], [-0.2, 0, -0.55], 0xa01c10], ['bombona', 'Torso', 0.17, [0, 0.72, -0.38], [-0.2, 0, 0], 0xa01c10]], marco: 1.15, tinte: 0xff6a3a, brillo: 0x7a1800, vel: 6, pelea: 'petardo', dano: 11, area: 1.6, cada: 1.7, alcance: 5, cd: 5.6, efecto: 'traca', radio: 3.4, golpe: 44, empuje: 10, salto: 2.8 },
  cuba: { nombre: 'Cuba', dice: 'Un charco enorme que frena', vida: 150, modelo: 'hinchado', escala: [1.12, 1.06], huesos: { Neck: 1.1, Abdomen: 1.1 }, piezas: [['barril', 'Hips', 5.6, [0, -0.36, 0.04], [0, 0, 0]]], marco: 1.12, tinte: 0xc4e08a, brillo: 0x141c00, vel: 5.2, pelea: 'salpica', dano: 7, cada: 1.5, alcance: 1.8, cd: 4.6, efecto: 'charco', radio: 4.7, golpe: 20, empuje: 6, charco: 5.5, dps: 20, frena: 0.3 },
  rociador: { nombre: 'Rociador', dice: 'Corre y deja un rastro de ácido', vida: 75, modelo: 'corredor', escala: [0.84, 1.16], huesos: { Neck: 1.35 }, piezas: [['botella', 'Torso', 0.6, [-0.3, 0.2, -0.28], [0.1, 0, 0.3], 0xd6ff50], ['botella', 'Torso', 0.6, [0.3, 0.2, -0.28], [0.1, 0, -0.3], 0xd6ff50]], marco: 1.08, tinte: 0xe2f060, brillo: 0x1c2400, vel: 8.4, ritmo: 1.5, estela: 0xa8c832, pelea: 'chorro', dano: 7, area: 3.4, cada: 0.65, alcance: 3, cd: 3.4, efecto: 'rocia', radio: 1.9, golpe: 30, empuje: 5, corre: 1.4, velCorre: 14, rastro: { cada: 0.11, radio: 1.6, charco: 3.6, dps: 19, frena: 0.5 } },
  mecha: { nombre: 'Mecha', dice: 'Persigue al más fuerte y revienta', vida: 75, modelo: 'corredor', escala: [0.74, 1.24], huesos: { UpperArmL: 1.2, UpperArmR: 1.2, Head: 0.85 }, piezas: [['vela', 'Head', 1.5, [0, 0.1, 0], [0, 0, 0]]], marco: 1.32, llama: ['Head', 1.42], tinte: 0xffb070, brillo: 0x5a2400, vel: 9, ritmo: 1.6, estela: 0xff9a40, pelea: 'quema', dano: 3, cada: 0.45, alcance: 1.5, fuego: 7, cd: 4, efecto: 'mecha', radio: 1.6, golpe: 16, empuje: 5, corre: 2.2, velCorre: 16, radioFin: 3.2, golpeFin: 54 },
  geiser: { nombre: 'Géiser', dice: 'Lluvia de gotas que estallan', vida: 80, modelo: 'hinchado', escala: [0.86, 1.06], huesos: { Neck: 0.25, UpperArmL: 0.75, UpperArmR: 0.75 }, piezas: [['tubo', 'Torso', 0.36, [0, 0.52, 0.02], [0.12, 0, 0], 0xff9a4a]], marco: 1.12, tinte: 0xffc040, brillo: 0x4a2c00, humo: [0xff9a3a, 2.3], vel: 5.6, pelea: 'mortero', dano: 13, cada: 1.8, alcance: 7.5, cd: 5, efecto: 'riega', radio: 2, golpe: 12, empuje: 3, dura: 1.8, gotas: 9, lejos: 5.5, area: 1.9, gota: 30, estalla: true },
};
const BASICOS = ['hinchado', 'corredor', 'escupidor', 'explosivo'];
// Padres en orden alfabético. Entre dos básicos siempre hay cruce; las crías no se cruzan
const CRUCES = {
  'hinchado+hinchado': 'coloso', 'corredor+corredor': 'jauria', 'escupidor+escupidor': 'manantial', 'explosivo+explosivo': 'traca', 'corredor+hinchado': 'toro',
  'escupidor+hinchado': 'cuba', 'explosivo+hinchado': 'bola', 'corredor+escupidor': 'rociador', 'corredor+explosivo': 'mecha', 'escupidor+explosivo': 'geiser',
};
const CRUCES_DE = Object.fromEntries(Object.entries(CRUCES).map(([k, v]) => [v, k]));   // los padres de cada cría
const PRISA = 0.4;   // raras y niveles recargan antes: el tiempo se divide entre su fuerza elevada a esto
// Crías raras: probabilidad en cada cruce y cruces sin ninguna tras los que la siguiente sale rara seguro
const RARA = { prob: 0.08, seguro: 10, fuerza: 1.5 };
// Dos crías de la misma raza se juntan y suben un nivel desde el mayor de las dos. fuerza: daño y vida; escala: tamaño
const NIVEL = { fuerza: [1, 1.45, 1.9], escala: [1, 1.1, 1.2] };
// Marcas de las raras: color, dibujo (0 anillos, 1 rayas, 2 manchas, 3 zigzag) y cuántas
const MARCAS = {
  coloso: [0x6ad0ff, 0, 24], jauria: [0x7dff6a, 1, 34], manantial: [0x3affd0, 2, 20], traca: [0xffe04a, 3, 26], toro: [0xff4a3a, 1, 22],
  cuba: [0xc06aff, 0, 34], bola: [0xff8a1a, 2, 26], rociador: [0x5affff, 3, 34], mecha: [0xff5ac0, 0, 44], geiser: [0x7a9aff, 1, 44],
};
const NACE = { dura: 1.7, silueta: 1.05 };   // segundos que faltan al empezar y al verse la silueta
const cruceDe = (a, b) => CRUCES[[a, b].sort().join('+')];
// Datos de una raza con su nivel y rareza ya aplicados. E: lo que hace en la cerca
const _cepas = {};
function datosDe(raza, nivel = 1, rara = false) {
  const id = raza + nivel + rara; if (_cepas[id]) return _cepas[id];
  const k = NIVEL.fuerza[nivel - 1] * (rara ? RARA.fuerza : 1), sube = (o, ...ks) => { o = { ...o }; for (const q of ks) if (o[q]) o[q] *= k; return o; };
  const R = sube({ ...RAZAS[raza], ...RAZAS[raza]['nivel' + nivel] }, 'vida', 'dano', 'golpe', 'golpeFin', 'gota', 'dps', 'fuego'), E = R.E = sube({ vida: 1, ...PUESTOS.cerca.razas[raza] }, 'vida', 'quema');
  if (R.rastro) R.rastro = sube(R.rastro, 'dps'); for (const q of ['golpe', 'rompe', 'gota', 'charco', 'rastro']) if (E[q]) E[q] = sube(E[q], 'n', 'dps');
  R.k = k; R.cd /= k ** PRISA; R.escala = R.escala.map(v => v * NIVEL.escala[nivel - 1]); if (rara) R.nombre += /a$/.test(R.nombre) ? ' rara' : ' raro'; if (nivel > 1) R.nombre += ' ' + 'I'.repeat(nivel);
  return _cepas[id] = R;
}

// rompe: daño de cada golpe a la cerca
const HUMANOS = {
  // vida: por debajo de dos lanzamientos centrados de cualquier raza
  ladron: { modelo: 'ladron', rompe: 7, vida: 24, comida: 1, vel: 3.9, velCarga: 3.4, agarra: 0.8, luz: 0xd8e6ff },
  secuestrador: { modelo: 'secuestrador', rompe: 14, vida: 44, comida: 4, golpe: 12, vel: 4.2, velCarga: 4.2 * 0.6, agarra: 0.7, luz: 0x4dff6a },
  // apunta: segundos de aviso; fija: el último tramo, en el que la mira ya no se mueve y se puede esquivar
  cazador: { modelo: 'cazador', rompe: 7, vida: 36, comida: 3, vel: 3.4, alcance: 11, apunta: 1.7, fija: 0.5, cada: 3.5, ancho: 0.6, dano: 22, escala: 1.08, tinte: 0xd8a890, luz: 0xff2a20, anda: 'Run_Gun' },
  // para: parte del golpe que atraviesa el escudo; quema: vida del granero por segundo
  bruto: { modelo: 'bruto', vida: 85, comida: 5, golpe: 18, rompe: 45, vel: 2.5, para: 0.12, quema: 1.7, escala: 1.5, tinte: 0xb8b4ac, luz: 0xffd640 },
  // primera: la primera vez que lo ves avisa y descansa más entre embestidas, y los demás humanos tardan más en llegar
  // Jefes. refuerza: vida de más por cada jefe del modo sin fin; avisa y fija: segundos de aviso y el último tramo, en el que ya no gira; descansa y cada: pausa entre ataques; granero: daño al granero
  capataz: { jefe: true, modelo: 'capataz', nombre: 'El Capataz', dice: 'Viene a por la granja con su camioneta', truco: 'Haz que choque contra una cerca, el silo o un árbol', vida: 2400, refuerza: 0.9, comida: 50, cuerpo: 1.1, escala: 1.5, tinte: 0xffe8d0, brillo: 0x1a1208, luz: 0xffc060, rompe: 60, vel: 19, largo: 16, avisa: 1.4, fija: 0.45, descansa: 1.3, primera: { avisa: 1.5, pausa: 1.8, humanos: 1.5 }, aturde: 3.2, golpe: 32, granero: 6,
    pie: { vel: 3.9, radio: 2.3, avisa: 0.75, descansa: 0.9, golpe: 24, granero: 3 }, llama: { cada: 9, n: 2, max: 4 } },
  coleccionista: { jefe: true, modelo: 'coleccionista', nombre: 'La Coleccionista', dice: 'Copia a tus zombies y te los lanza', truco: 'Golpéala cuando saque una copia y la perderá', vida: 7200, refuerza: 0.9, comida: 80, cuerpo: 0.2, escala: 1.45, tinte: 0xffffff, brillo: 0x0c0614, luz: 0xb06aff, rompe: 30, avisa: 1.7, fija: 0.45, cada: 1.9, cadaFuria: 1.1, aturde: 1.3, granero: 12 },
  piromano: { modelo: 'piromano', rompe: 11, vida: 38, comida: 2, golpe: 10, vel: 3.1, luz: 0xff7a24 },
};
