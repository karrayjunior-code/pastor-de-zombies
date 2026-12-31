// Pastor de zombies: todos los números de equilibrio.
// La dificultad sube sola con el número de noche (n): en la 1 vienen de uno en uno y solo ladrones
const NOCHE = {
  dura: 90, secuestradorDesde: 3, vuelta: 10,                                // vuelta: segundos en los que se puede volver al corral
  vivos: n => [1, 3, 4, 6, 7, 8, 9, 9, 10, 11][n - 1],                          // humanos a la vez
  pausa: (n, k) => Math.max(1.55, 5.1 - 0.56 * n) * (n > 1 ? 1 - 0.35 * k : 1),    // segundos entre uno y otro; k: parte de la noche
  cazador: n => n < 4 ? 0 : 0.1, bruto: n => n < 6 ? 0 : 0.05 + (n - 6) * 0.015, maximo: { cazador: 2, bruto: 2 },   // maximo: a la vez
  piromano: n => n < 2 ? 0 : Math.min(0.52, 0.12 + n * 0.073),                  // probabilidad de que salga un pirómano
};
// Desde la noche 3, cada noche puede traer más de un tipo: hace distintas las partidas
const TEMAS = [
  { dice: '', por: {} }, { dice: 'Se ven muchas antorchas', por: { piromano: 1.5, cazador: 0.5 } }, { dice: 'Noche de ladrones', por: { piromano: 0.45 } },
  { dice: 'Se oyen disparos', desde: 4, por: { cazador: 2.5, piromano: 0.8 } }, { dice: 'Pasos pesados', desde: 6, por: { bruto: 2.5, piromano: 0.7 } },
];
const SACOS = { x: -4.2, z: -5, n: 6, recoge: 1.4 };             // montón de comida junto al granero
// Partida: comida por saco guardado y plazas de la manada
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
// 4 sitios fijos junto a los caminos de entrada. ry: hacia dónde mira el muro
const SITIOS = [{ nombre: 'Sacos', x: -8.5, z: -7, ry: -2.3 }, { nombre: 'Silo', x: 11.5, z: -7, ry: 1.6 }, { nombre: 'Corral', x: -4, z: 8, ry: -0.3 }, { nombre: 'Paja', x: 7.5, z: 2.5, ry: 0.8 }];
// Cada raza tiene un papel (R.puesto) y una fuerza. n: daño, cada: segundos, r: radio del golpe
const PUESTOS = {
  sube: 1.25, fuerza: { hinchado: 1, corredor: 1, escupidor: 1, explosivo: 1, bola: 1.5, toro: 1.5 },
  torre: { base: 11, dice: { roca: 'tira rocas', salto: 'salta sobre el enemigo y vuelve', acido: 'escupe ácido de lejos', carga: 'lanza cargas' },
    roca: { n: 25, cada: 2.8, r: 1.7, alcance: 10 }, salto: { n: 33, cada: 2, r: 1.6, alcance: 8.5 }, acido: { n: 13.5, cada: 1.1, alcance: 11 }, carga: { n: 31, cada: 4, r: 2.6, alcance: 9 } },
  // frena a quien pase a menos de `radio` durante `retiene` segundos (el Hinchado, un 60 % más); vida: por la del zombie
  muro: { base: 9, radio: 3.6, retiene: 6, vida: 2.2, revienta: 100, dice: { roca: 'aguanta más que nadie', salto: 'empuja a quien se acerca', acido: 'deja ácido delante', carga: 'revienta si lo rompen' },
    roca: { n: 0, cada: 9, alcance: 3 }, salto: { n: 16, cada: 1.8, alcance: 2.7, emp: 9 }, acido: { n: 20, cada: 4.5, alcance: 3.4, radio: 2.1, charco: 3.2, frena: 0.5 }, carga: { n: 0, cada: 9, alcance: 3 } },
};
const precio = k => Math.round(MEJORAS[k].base * MEJORAS[k].sube ** mej[k]);
const GRANERO = { vida: 100, quema: 3.3 };                       // quema: vida por segundo y pirómano
const PASTOR = { caido: 3, inmune: 2.5,  vel: 6.2, vara: 14, varaRadio: 2.1, varaCd: 0.55, varaEmpuje: 6 };
const LANZAR = { min: 2.5, max: 12, tBase: 0.42, tDist: 0.026, alto: 2.4, altoDist: 0.13 };

// escala: [ancho, alto]; huesos: proporciones que cambian la silueta; tinte: color sobre la piel apagada
// vida: al llegar a 0 descansa en el corral hasta el alba
// manada: vel, daño, cada (s), alcance · lanzado: cd (s) y los datos de su efecto
const RAZAS = {
  hinchado: { nombre: 'Hinchado', puesto: 'roca', vida: 90, modelo: 'hinchado', escala: [1.12, 1.0], huesos: { Abdomen: 1.3, Neck: 0.72 }, tinte: 0x9fb4d8, vel: 5.4, dano: 7, cada: 1.1, alcance: 1.6, cd: 4.2, efecto: 'aplasta', radio: 3.1, golpe: 37, empuje: 13 },
  corredor: { nombre: 'Corredor', puesto: 'salto', vida: 45, modelo: 'corredor', escala: [0.86, 1.08], huesos: {}, tinte: 0xb4d6a4, vel: 7.6, dano: 4, cada: 0.6, alcance: 1.4, cd: 1.7, efecto: 'corre', radio: 1.7, golpe: 38, empuje: 8, corre: 1.15, velCorre: 15 },
  escupidor: { nombre: 'Escupidor', puesto: 'acido', vida: 50, modelo: 'hinchado', escala: [0.74, 1.12], huesos: { Neck: 1.45 }, tinte: 0xf4ff70, brillo: 0x232c00, vel: 5.8, dano: 5, cada: 1.3, alcance: 6, cd: 3.9, efecto: 'charco', radio: 2.9, golpe: 12, empuje: 3, charco: 5, dps: 19, frena: 0.45 },
  explosivo: { nombre: 'Explosivo', puesto: 'carga', vida: 45, modelo: 'corredor', escala: [0.92, 0.86], huesos: { Torso: 1.35, Neck: 1.15, UpperArmL: 0.6, UpperArmR: 0.6 }, tinte: 0xff8a4a, brillo: 0x7a2200, vel: 5.8, dano: 2, cada: 0.9, alcance: 1.4, cd: 5.7, efecto: 'explota', radio: 3.9, golpe: 50, empuje: 15 },
  bola: { nombre: 'Bola', puesto: 'carga', vida: 110, modelo: 'hinchado', escala: [1.3, 0.98], huesos: { Abdomen: 1.45, Neck: 0.6, UpperArmL: 0.55, UpperArmR: 0.55 }, tinte: 0xff9a6a, brillo: 0x5a1800, vel: 5.4, dano: 7, cada: 1, alcance: 1.7, cd: 4.2, efecto: 'rueda', radio: 1.7, golpe: 30, empuje: 9, corre: 2.2, velCorre: 13, rebotes: 5, radioFin: 4.6, golpeFin: 65 },
  toro: { nombre: 'Toro', puesto: 'salto', vida: 130, modelo: 'brazo', escala: [1.15, 1.12], huesos: { Neck: 0.85 }, tinte: 0xd0a08c, vel: 6.6, dano: 9, cada: 0.9, alcance: 1.7, cd: 3.4, efecto: 'embiste', radio: 2.1, golpe: 24, empuje: 4, corre: 0.95, velCorre: 17, radioFin: 3.6, golpeFin: 45 },
};
const BASICOS = ['hinchado', 'corredor', 'escupidor', 'explosivo'];
const CRUCES = { 'explosivo+hinchado': 'bola', 'corredor+hinchado': 'toro' };   // padres en orden alfabético
// Cruces del diseño que llegan en la fase 3: se enseñan en gris
const FUTUROS = { 'hinchado+hinchado': 'Coloso', 'corredor+corredor': 'Jauría', 'escupidor+escupidor': 'Manantial', 'explosivo+explosivo': 'Traca', 'escupidor+hinchado': 'Cuba', 'corredor+escupidor': 'Rociador', 'corredor+explosivo': 'Mecha', 'escupidor+explosivo': 'Géiser' };
const futuroDe = (a, b) => FUTUROS[[a, b].sort().join('+')];
const cruceDe = (a, b) => CRUCES[[a, b].sort().join('+')];

const HUMANOS = {
  // vida: por debajo de dos lanzamientos centrados de cualquier raza
  ladron: { modelo: 'ladron', vida: 24, comida: 1, vel: 3.9, velCarga: 3.4, agarra: 0.8, luz: 0xd8e6ff },
  secuestrador: { modelo: 'secuestrador', vida: 44, comida: 4, golpe: 12, vel: 4.2, velCarga: 4.2 * 0.6, agarra: 0.7, luz: 0x4dff6a },
  // apunta: segundos de aviso; fija: el último tramo, en el que la mira ya no se mueve y se puede esquivar
  cazador: { modelo: 'cazador', vida: 36, comida: 3, vel: 3.4, alcance: 11, apunta: 1.7, fija: 0.5, cada: 3.5, ancho: 0.6, dano: 22, escala: 1.08, tinte: 0xd8a890, luz: 0xff2a20, anda: 'Run_Gun' },
  // para: parte del golpe que atraviesa el escudo; quema: vida del granero por segundo
  bruto: { modelo: 'bruto', vida: 85, comida: 5, golpe: 18, muro: 45, vel: 2.5, para: 0.12, quema: 1.7, escala: 1.5, tinte: 0xb8b4ac, luz: 0xffd640 },
  piromano: { modelo: 'piromano', vida: 38, comida: 2, golpe: 10, vel: 3.1, luz: 0xff7a24 },
};
