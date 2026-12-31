# Pastor de zombies: guía del proyecto

Juego de acción 3D para CrazyGames: cruzas zombies raros y los lanzas contra los humanos que atacan tu granja.
Diseño completo y fases en `docs/DISENO.md`. Léelo antes de empezar una fase.

## Forma de trabajar
- Habla en **español**, breve y directo. Resúmenes cortos.
- Haz solo la fase que se pida. Si algo del diseño no encaja, propón antes de cambiarlo.
- Antes de subir, comprueba que arranca sin errores en móvil (390×844) y PC (1280×720).
- Haz commit y push a `main` y termina con el enlace: https://karrayjunior-code.github.io/pastor-de-zombies/
- El dueño prueba sobre todo desde el móvil.
- Mantén este archivo corto: qué hace cada archivo y el estado actual. El detalle va en `docs/DISENO.md`.

## Técnica
- Three.js con scripts clásicos en `js/`, sin build. Todas las librerías dentro del repo (`vendor/`), nada de CDN. Única excepción futura: el SDK de CrazyGames.
- Scripts con `?v=N`: sube N al cambiar un `.js`, para que el móvil no use versiones viejas.
- Código reutilizable en https://github.com/karrayjunior-code/purple-dream-survivor (`render.js` calidad automática, `sonido.js`, `ui.js` joystick, `enemigos.js` InstancedMesh, `crazy.js`, `lang.js`, `progreso.js`). Copia solo lo que haga falta en cada fase.
- Los números de equilibrio van juntos en `js/datos.js`.
- Objetivos: menos de 10 MB, 60 fps en PC y 30 o más en un móvil normal.

## Estilo
- Terror rural low-poly: azules y grises apagados; la luz cálida es del jugador.
- Sin sangre ni desmembramientos (PEGI 12).
- Interfaz de madera, chapa y tiza. **Nada de emojis** ni aspecto de plantilla hecha por IA.
- Modelos descargados y animados con licencia CC0, no esculpidos por código. Apunta autor, enlace y licencia en `CREDITS.md`.
- Nada de personajes ni marcas ajenas.

## Archivos
- `js/datos.js`: números de equilibrio, mejoras, razas, cruces y humanos.
- `js/render.js`: luces, cámara y calidad automática. `js/sonido.js`: sonidos por código. `js/modelos.js`: carga, copias animadas, collar y retratos.
- `js/mundo.js`: granja y choques. `js/efectos.js`: polvo, ondas, charcos, arco, temblor.
- `js/juego.js`: noche, lanzamientos, manada y humanos. `js/cruce.js`: amanecer, corral, cruce, mejoras y final. `js/ui.js`: controles y marcadores. `js/main.js`: cámara y bucle.
- `tools/probar.js`: prueba automática en móvil y PC. `tools/simular.js`: en qué noche se pierde; pásalo al tocar el equilibrio. Las dos necesitan `python3 -m http.server 8123`. `tools/preparar-modelos.mjs`: aligera modelos.

## Estado
- Fase 1 hecha y aprobada. Fase 2, primera mitad, hecha: amanecer con comida, corral, 6 mejoras y partida de 10 noches. Pendiente de que el dueño la pruebe.
- Falta de la fase 2: torre, muro, cazador y bruto. Hazlo solo cuando lo pida.
- `corral` son todos los zombies y `manada` los que salen esa noche (`z.va`). El granero se conserva entre noches y los sacos se reponen.
- Enemigos: ladrón (sacos), pirómano (granero, desde la noche 2) y secuestrador (zombies, desde la noche 3, máximo 1).
- Dificultad simulada: un jugador normal pierde entre la noche 5 y la 7.
