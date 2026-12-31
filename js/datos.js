// Pastor de zombies: todos los números de equilibrio.
const NOCHE = { dura: 90, pausaIni: 3.6, pausaFin: 1.7, maxVivos: 12, piromanoDesde: 14, piromanoProb: 0.42, porNoche: 0.12 };
const GRANERO = { vida: 100, quema: 3 };                       // quema: vida por segundo y pirómano
const PASTOR = { vel: 6.2, vara: 14, varaRadio: 2.1, varaCd: 0.55, varaEmpuje: 6 };
const LANZAR = { min: 2.5, max: 12, tBase: 0.42, tDist: 0.026, alto: 2.4, altoDist: 0.13 };

// escala: [ancho, alto]; huesos: proporciones que cambian la silueta; tinte: color sobre la piel apagada
// manada: vel, daño, cada (s), alcance · lanzado: cd (s) y los datos de su efecto
const RAZAS = {
  hinchado: { nombre: 'Hinchado', modelo: 'hinchado', escala: [1.12, 1.0], huesos: { Abdomen: 1.3, Neck: 0.72 }, tinte: 0x9fb4d8, vel: 5.4, dano: 7, cada: 1.1, alcance: 1.6, cd: 3.6, efecto: 'aplasta', radio: 3.2, golpe: 42, empuje: 13 },
  corredor: { nombre: 'Corredor', modelo: 'corredor', escala: [0.86, 1.08], huesos: {}, tinte: 0xb4d6a4, vel: 7.6, dano: 4, cada: 0.6, alcance: 1.4, cd: 2.2, efecto: 'corre', radio: 1.5, golpe: 26, empuje: 8, corre: 1.0, velCorre: 15 },
  escupidor: { nombre: 'Escupidor', modelo: 'hinchado', escala: [0.74, 1.12], huesos: { Neck: 1.45 }, tinte: 0xf4ff70, brillo: 0x232c00, vel: 5.8, dano: 5, cada: 1.3, alcance: 6, cd: 4.2, efecto: 'charco', radio: 2.9, golpe: 12, empuje: 3, charco: 5, dps: 17, frena: 0.45 },
  explosivo: { nombre: 'Explosivo', modelo: 'corredor', escala: [0.92, 0.86], huesos: { Torso: 1.35, Neck: 1.15, UpperArmL: 0.6, UpperArmR: 0.6 }, tinte: 0xff8a4a, brillo: 0x7a2200, vel: 5.8, dano: 2, cada: 0.9, alcance: 1.4, cd: 5, efecto: 'explota', radio: 4.2, golpe: 62, empuje: 15 },
  bola: { nombre: 'Bola', modelo: 'hinchado', escala: [1.3, 0.98], huesos: { Abdomen: 1.45, Neck: 0.6, UpperArmL: 0.55, UpperArmR: 0.55 }, tinte: 0xff9a6a, brillo: 0x5a1800, vel: 5.4, dano: 7, cada: 1, alcance: 1.7, cd: 4.2, efecto: 'rueda', radio: 1.7, golpe: 30, empuje: 9, corre: 2.2, velCorre: 13, rebotes: 5, radioFin: 4.6, golpeFin: 65 },
  toro: { nombre: 'Toro', modelo: 'brazo', escala: [1.15, 1.12], huesos: { Neck: 0.85 }, tinte: 0xd0a08c, vel: 6.6, dano: 9, cada: 0.9, alcance: 1.7, cd: 3.4, efecto: 'embiste', radio: 2.1, golpe: 24, empuje: 4, corre: 0.95, velCorre: 17, radioFin: 3.6, golpeFin: 45 },
};
const BASICOS = ['hinchado', 'corredor', 'escupidor', 'explosivo'];
const CRUCES = { 'explosivo+hinchado': 'bola', 'corredor+hinchado': 'toro' };   // padres en orden alfabético
const cruceDe = (a, b) => CRUCES[[a, b].sort().join('+')];

const HUMANOS = {
  ladron: { modelo: 'ladron', vida: 34, vel: 4.1, velCarga: 3.5, agarra: 0.7, aLaVez: 2, luz: 0xd8e6ff },
  piromano: { modelo: 'piromano', vida: 46, vel: 3.1, luz: 0xff7a24 },
};
