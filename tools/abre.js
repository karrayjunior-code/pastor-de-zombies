// Abre el juego ya cargado del todo, para las demás pruebas. Entra como quien ya ha jugado (sin guía y con todos los paneles), salvo con nuevo = true. El servidor, en el puerto 8123.
module.exports = async (p, cola = '', nuevo = false) => {
  await p.goto('http://localhost:8123/' + cola); await p.waitForFunction(() => window.enMarcha, null, { timeout: 60000 }); if (!nuevo) await p.evaluate(() => { velocidad = 0; });   // parado mientras llega el resto
  await p.waitForFunction(() => LISTO.resto, null, { timeout: 60000 });
  await p.evaluate(() => { while (cola.length) cola.shift()(); }); if (/test/.test(cola)) await p.waitForSelector('#pr', { state: 'attached' });
  if (!nuevo) await p.evaluate(() => { if (record < 2) record = 10; recordIni = record; lanzados = 0; $('menu').hidden = true; partidaNueva(); velocidad = 1; });
};
