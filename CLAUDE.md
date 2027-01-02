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
- Scripts con `?v=N`: sube N al cambiar un `.js`, para que el móvil no use versiones viejas. Si cambia un modelo o una raza, rehaz `paquetes/` (`tools/paquetes.mjs`) y `retratos/` (`tools/retratos.js`) y sube `PAQ_V` en `js/modelos.js`, y el `?v=` del `preload` de `index.html`.
- Código reutilizable en https://github.com/karrayjunior-code/purple-dream-survivor (`render.js` calidad automática, `sonido.js`, `ui.js` joystick, `enemigos.js` InstancedMesh, `crazy.js`, `lang.js`, `progreso.js`). Copia solo lo que haga falta en cada fase.
- Los números de equilibrio van juntos en `js/datos.js`.
- Objetivos: menos de 10 MB, 60 fps en PC y 30 o más en un móvil normal.

## Estilo
- Terror rural low-poly: azules y grises apagados; la luz cálida es del jugador.
- Sin sangre ni desmembramientos (PEGI 12).
- Interfaz de madera, chapa y tiza. **Nada de emojis** ni aspecto de plantilla hecha por IA.
- Modelos descargados y animados con licencia CC0, no esculpidos por código. Apunta autor, enlace y licencia en `CREDITS.md`.
- Nada de personajes ni marcas ajenas.
- **Todo tiene vuelta atrás:** cualquier acción o pantalla nueva lleva una forma visible de volver. Al amanecer, llama a `guarda()` antes de cambiar algo y «Deshacer» funciona solo.

## Archivos
- `js/datos.js`: números de equilibrio, mejoras, razas, cruces y humanos.
- `js/carga.js`: paquetes por partes (`LISTO`, `espera(k, luego)`), mensajes de fallo y trabajos entre fotogramas (`cola`). `js/guia.js`: noche 1 guiada, la mano, menú de inicio y ajustes.
- `js/progreso.js`: guardado, monedas (la moneda entre partidas) y su lluvia, Cobertizo, filas del álbum y retos. `js/prueba.js`: panel de pruebas.
- `js/render.js`: luces, cámara y calidad automática. `js/sonido.js`: sonidos por código. `js/modelos.js`: carga, copias animadas, collar y retratos.
- `js/mundo.js`: granja y choques. `js/efectos.js`: polvo, ondas, charcos, arco, temblor.
- `js/juego.js`: noche, lanzamientos, manada y humanos. `js/cruce.js`: amanecer, corral, cruce, niveles, raras, álbum, mejoras, deshacer, pausa y final. `js/puestos.js`: catapultas y cercas. `js/cruces.js`: lo propio de cada cría (pelea, efecto al lanzarla, gotas). `js/jefes.js`: Capataz, Coleccionista y sus copias fantasma. `js/ui.js`: controles y marcadores. `js/main.js`: cámara y bucle.
- `tools/abre.js` abre el juego cargado para las demás pruebas, como veterano salvo que se pida. `tools/primera.js`: primera visita, paneles, menú, `?nuevo` y fallos; pásalo al tocar la guía o la carga. `tools/carga.js` y `tools/rendimiento.js`: miden la carga y la noche 10 con la CPU 6x más lenta.
- `tools/probar.js`: prueba automática en móvil y PC. `tools/simular.js`: en qué noche se pierde y, con `detalle`, qué mejora o raza destaca, con `defensas`, cuánto protege cada raza en ellas, con `crias`, cuánto vale cada cría frente a sus padres, con `niveles`, cuánto suman niveles y rareza, o con `noches`, si hay un escalón entre noches; pásalo al tocar el equilibrio. `tools/textos.js`: que ningún texto se salga ni se solape, en 6 tamaños; pásalo al tocar la interfaz. `tools/jefes.js`: jefes, premio, victoria, sin fin y récord. `tools/progreso.js`: guardado, Cobertizo, retos y panel de pruebas. `tools/posturas.js`: que ningún personaje se parta por la cintura ni flote, con una hoja de capturas de cada uno; pásalo al tocar modelos o animaciones. Todas menos `carga.js` necesitan `python3 -m http.server 8123`. `tools/preparar-modelos.mjs`: aligera modelos.

## Estado
- Fases 1 a 4 y la primera mitad de la 5 (carga y primer minuto) hechas; pendiente de que el dueño la pruebe y mida la noche 10 en su móvil. Siguiente: el resto de la fase 5, solo cuando lo pida.
- `novato()` es la primera partida y `sabe(n)`, haber llegado a esa noche: de ahí sale qué paneles se ven. `?nuevo` entra como jugador nuevo con guardado aparte, vacío cada vez.
- **Modo de prueba:** `?test` en la dirección carga `js/prueba.js`, con guardado aparte. **Cada novedad futura se añade a ese panel** y a `tools/progreso.js`.
- Todo lo que dura entre partidas va en `salva()` (`pastor.guardado`, con versión). `nv(k)` es lo que suma una mejora del Cobertizo en esta partida y `deFila(i, nada)` lo de una fila del álbum. El granero se daña solo con `danaGranero(n)`.
- Un jefe es un humano más (`H.jefe`) y `jefe` lo señala; `dana` pasa por `golpeJefe`. Una copia fantasma es un zombie con `z.mala`: usa el mismo código y `rivales(z)` dice a quién pega. `presenta > 0` es el cartel: el resto del mundo está quieto.
- Una raza nueva se define en `RAZAS`, `CRUCES`, `MARCAS`, `PUESTOS.catapulta` y `PUESTOS.cerca.razas`; su silueta, con `escala`, `huesos` y `piezas`.
- `huesos` en `RAZAS` y `hueso()` son los del esqueleto; la moneda es `monedas`. Las sueltan los humanos en `sueltaMonedas(h)`, que ya las guarda; `volando` y `monedero` (`efectos.js`) son solo el dibujo, y `deHumanos`, el contador de la partida.
- El Capataz y la Coleccionista usan animaciones de Matt pasadas a su esqueleto por `anima` en `tools/preparar-modelos.mjs`. En los modelos de mujer las piernas cuelgan de la raíz: ahí se pasan a la cadera.
- `z.R` sale de `datosDe(raza, nivel, rara)`, con la fuerza ya aplicada; no leas `RAZAS[z.raza]` para daño o vida. `clave(z)` es su hueco del álbum (`toro` o `toro*`).
- `suerte` guarda la tirada de cada cruce de la partida: deshacer no la repite.
- `escena` es el nacimiento con su nombre: sin paneles. `encuadra()` (en `main.js`) mete el corral en el hueco entre paneles.
- `corral` son todos los zombies, `manada` los que salen esa noche (`z.va`) y `puestos` las 6 defensas: catapulta y cerca de cada zona de `ZONAS` (`p.en` es el zombie de dentro, `z.p` su puesto). El granero se conserva entre noches; sacos y cercas se reponen.
- Enemigos por noche: ladrón 1, pirómano 2, secuestrador 3 (máximo 1), cazador 4 y bruto 6 (máximo 2 a la vez).
- Equilibrio en el simulador: el normal gana el 16 % sin mejoras (objetivo 15-20), el 48 % con la mitad (35-45) y el 68 % con todo (60-70). El Capataz tumba al 19 % de los novatos (25 como mucho). El experto sin mejoras ha bajado al 34 %: no endurecer más.
