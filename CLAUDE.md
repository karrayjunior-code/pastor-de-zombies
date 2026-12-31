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

## Estado
- Fase 1 (prueba) pendiente de empezar.
