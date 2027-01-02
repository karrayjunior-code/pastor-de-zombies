# Pastor de zombies: documento de diseño

**Cruzas zombies raros y los lanzas contra los humanos que atacan tu granja.** Es un juego de acción en 3D para CrazyGames, en PC y móvil. «Pastor de zombies» es un nombre provisional.

## Reglas que no cambian

- Se entiende y se juega en menos de 10 segundos, sin menús largos.
- El jugador siempre pelea. La granja ayuda, pero no gana la noche sola.
- Los enemigos llegan por cualquier lado. No hay caminos marcados.
- Los zombies son tuyos: llevan collar, número y cencerro. Los malos son los humanos.
- Oscuro y serio, sin sangre ni desmembramientos (PEGI 12).
- Todo pasa en una sola granja. La exploración, la construcción libre, la tercera persona y el cooperativo quedan para el juego de Roblox.

## Una vuelta de juego

Cada vuelta dura unos 3 minutos y termina con algo nuevo en el corral.

1. **Noche (90-120 s).** Llegan humanos a robar y quemar. Te mueves, lanzas y la manada muerde. Los vencidos sueltan comida.
2. **Amanecer.** Cobras la comida y llega un zombie salvaje al corral.
3. **Cruce.** Arrastras un zombie sobre otro. Los dos desaparecen y nace la cría.
4. **Mejora.** Eliges en qué gastar la comida.
5. **Siguiente noche**, más dura. Cada 5 noches hay un jefe.

El amanecer es **una sola pantalla**: comida total en grande, desglose en una línea pequeña, zombie nuevo, corral y 3 mejoras. La cámara encuadra el corral en el hueco que dejan los paneles, para que ningún zombie quede debajo. De ahí a la noche siguiente, menos de 30 segundos.

- **Comida:** ladrón 1, pirómano 2, cazador 3, secuestrador 4, bruto 5 y 2 por cada saco que conservas. Los sacos perdidos no se cobran.
- **Zombie salvaje:** básico, de una de las razas que menos tengas.
- **Corral:** arrastrar uno sobre otro los cruza (ver Cruces). Tocar uno decide si sale esta noche o se queda en casa.
- **Partida:** 10 noches. El granero no se repara solo entre noches. Si arde, derrota con la noche alcanzada y «Otra vez» en un toque.

### Siempre se puede volver atrás

Regla para cualquier pantalla o acción nueva: tiene que haber una forma visible de volver.

- **Amanecer:** «Deshacer» revierte, paso a paso, todo lo hecho: construir, meter o sacar zombies, comprar, cruzar y elegir la manada. Soltar un zombie en cualquier otro sitio cancela el arrastre.
- **Noche:** botón de pausa (Escape en PC) con «Seguir», «Volver al corral», «Cobertizo», «Ajustes» y «Empezar de nuevo», que pide confirmación. Al corral solo se vuelve en los primeros 10 segundos, para que no sirva para repetir una noche que va mal.

Pierdes si queman el granero. Conservas el álbum de razas y parte de la comida para las mejoras permanentes.

### Primer minuto

Quien entra por primera vez juega directamente, sin menú. Enseña una **mano animada**, no los textos.

| Segundo | Qué pasa |
| --- | --- |
| 0 | Un Hinchado y un ladrón a la vista. La mano toca «LANZAR» (en PC, señala al ladrón). Si no se hace nada, el pastor lanza solo a los 4,4 s |
| 10 | Llega el Escupidor y 3 ladrones. Si aún no te has movido, la mano enseña el joystick (en PC, las teclas) |
| 20 | Llega el Corredor y 4 ladrones |
| 30 | Llega el Explosivo y 9 ladrones juntos: la **explosión grande**. Si no se lanza, lo hace el pastor a los 6 s |
| 40 | Amanece. No se puede perder: los ladrones no llegan a los sacos y nadie ataca el granero |
| 43-60 | La mano arrastra el Explosivo sobre el Hinchado y nace la Bola |

El resto aparece cuando se usa por primera vez, con la mano señalándolo:

- **Amanecer 1:** solo el corral y el cruce.
- **Amanecer 2:** defensas, comida y Álbum. **Amanecer 3:** mejoras.
- **Al perder:** monedas, retos y Cobertizo. Hasta entonces las monedas se guardan sin enseñarse.

Depende de la noche más alta alcanzada (`sabe(n)`), no de un dato nuevo del guardado.

### Menú

Quien ya ha jugado (récord de noche 2 o más) ve: **Jugar, Cobertizo, Álbum, Retos y Ajustes**. Ajustes tiene sonido y calidad (automática, baja o alta), se guarda y también se abre desde la pausa. Con `?nuevo` en la dirección se entra siempre como jugador nuevo, sin tocar el guardado.

## Controles y cámara

La cámara va en diagonal desde arriba y sigue al pastor.

| Acción | PC | Móvil |
| --- | --- | --- |
| Moverse | WASD o flechas | Joystick en cualquier parte |
| Lanzar | Clic hacia el ratón, o espacio | Botón grande, apunta solo al enemigo más cercano |
| Elegir zombie a lanzar | Rueda o 1-4 | Tocar su icono |
| Cruzar | Arrastrar uno sobre otro | Igual |

La manada te sigue y ataca sola a lo que tenga cerca. El pastor también golpea con la vara al pegarse a un enemigo.

### Qué pasa al lanzar

- El zombie vuela en arco, hace su efecto al caer y vuelve andando a la manada.
- Tarda unos segundos en poder lanzarse otra vez. El tiempo depende de la raza.
- Pirómanos y secuestradores se defienden y le quitan vida. Los ladrones nunca lo tocan.
- Si se queda sin vida, descansa hasta el amanecer. Nunca lo pierdes para siempre.

## Zombies

Hay 14 razas: 4 básicas y 10 cruces. Cada una tiene que reconocerse por su silueta, sin leer nada.

### Básicos

| Raza | En la manada | Al lanzarlo |
| --- | --- | --- |
| Hinchado | Lento, aguanta mucho | Aplasta y empuja |
| Corredor | El más rápido, muerde muy seguido y flojo, deja estela de polvo | Derriba al primero y sigue corriendo |
| Escupidor | Ataca de lejos | Deja un charco de ácido |
| Explosivo | Débil | Revienta en área y se recompone |

### Cruces

Entre dos básicos siempre hay cruce. Las crías no se cruzan entre sí.

| Padres | Cría | Se reconoce por | Al lanzarla | En la manada | En la cerca |
| --- | --- | --- | --- | --- | --- |
| Hinchado + Hinchado | Coloso | El más grande, con un tronco al hombro | Onda que tira al suelo a todos | Pisotón en área | Aguanta y tumba |
| Corredor + Corredor | Jauría | Tres corredores pequeños | Se separan y cada uno caza al suyo | Muerden sin parar | Tres patrullas |
| Escupidor + Escupidor | Manantial | Cuello muy largo y caldero en la cabeza | Queda fijo escupiendo en círculo | Escupe a tres a la vez | Riega de ácido |
| Explosivo + Explosivo | Traca | Tres bombonas a la espalda | Tres explosiones avanzando | Tira petardos | Estalla tres veces donde la rompen |
| Hinchado + Corredor | Toro | Hombros enormes | Embiste y arrastra | Pega fuerte | Embiste al grupo |
| Hinchado + Escupidor | Cuba | Metido en un barril | Charco enorme que frena | Golpea y encharca | Encharca y frena |
| Hinchado + Explosivo | Bola | Redondo, sin brazos apenas | Rueda, rebota y revienta | Pega fuerte | Rueda por dentro |
| Corredor + Escupidor | Rociador | Delgado, dos botellas de ácido a la espalda | Corre dejando un rastro de ácido | Chorro a los de delante | Rodea la cerca de ácido |
| Corredor + Explosivo | Mecha | Muy alto y flaco, vela encendida en la cabeza | Persigue al más fuerte y explota | Muerde y prende fuego | Corre a reventar junto a quien ataca |
| Escupidor + Explosivo | Géiser | Una tubería por cabeza | Lluvia de gotas que estallan | Mortero de lejos | Bombardea |

En la catapulta, cada cría usa su mismo efecto de lanzamiento.

- **Nacimiento (1,7 s y luego el nombre):** los paneles se esconden y la cámara se centra en la cría. El corral tiembla mientras los padres se juntan, sale luz y se ve la silueta. Al aparecer, arriba se lee «¡Raza nueva!», «¡Rara!» o el nivel, el nombre en grande y su efecto en una línea. Un toque (o Escape, espacio o intro) salta al nombre y otro devuelve los paneles, que vuelven solos a los 2,4 s. Luego se puede deshacer.
- **Al arrastrar:** sobre cada pareja posible sale «?» si no conoces el cruce, o la silueta de la cría si ya lo has descubierto. Lo descubierto se recuerda entre partidas en ese navegador.
- **Valor:** una cría vale más que cualquiera de sus padres y algo menos que los dos juntos, pero ocupa una sola plaza. Cruzar compensa cuando la manada está llena.

### Crías raras

- Cada cruce tiene un **8 %** de salir raro. Tras 10 cruces sin ninguna, el siguiente sale raro seguro (la cuenta sigue entre partidas). En la práctica, 1 de cada 8 cruces.
- **50 % más de daño y de vida**, también en la catapulta y en la cerca, y recargan un 15 % antes.
- Se reconocen por la piel oscura con **marcas que laten y brillan**, distintas en cada raza (anillos, rayas, manchas o zigzag, cada una de su color), y por la luz en el suelo.
- Al nacer, la luz cambia al color de sus marcas, sube en columna y suena una melodía propia. Dura lo mismo y se salta igual.
- **La suerte de cada cruce queda echada:** deshacer y repetir, con la misma pareja o con otra, da el mismo resultado. Deshacer también borra del álbum lo que se descubrió con ese cruce y devuelve la cuenta de los 10.

### Niveles

- Dos crías de la misma raza se juntan arrastrando una sobre otra. El resultado sube **un nivel desde la mayor de las dos**, hasta el 3. Así, tres crías iguales dan una de nivel 3.
- Si una es rara, el resultado es raro. Juntar no cuenta como cruce ni puede dar una rara nueva.
- Al arrastrar se ve el retrato y el nivel que saldría.

| Nivel | Daño y vida | Recarga | Tamaño | Detalle |
| --- | --- | --- | --- | --- |
| 1 | normal | normal | normal | |
| 2 | 45 % más | 14 % antes | 10 % más | Hombreras de hierro |
| 3 | 90 % más | 23 % antes | 20 % más | Hombreras y estandarte rojo a la espalda |

El **Coloso de nivel 3** hace además algo propio, porque más daño no le servía: al lanzarlo la tierra tiembla tres veces, cada vez más lejos, y en la manada pisa más ancho y más seguido.

### Álbum

- 24 huecos: 4 básicos, 10 crías y 10 crías raras. Los básicos se tienen desde el principio. Lo que falta sale en silueta con «?».
- Se guarda en el navegador y sigue entre partidas.
- Se abre con «Álbum», en el corral y en la pantalla final, y se cierra con «Volver» o Escape. El botón y el hueco llevan «Nuevo» hasta que se miran.
- Al acabar la partida se ve lo descubierto en ella y cuántos huecos faltan.

## Enemigos

Cada humano quiere algo distinto, así que siempre hay que decidir a cuál parar primero. Se ven llegar por la luz que llevan entre el maíz.

| Enemigo | Qué busca | Luz | Desde la noche |
| --- | --- | --- | --- |
| Ladrón | Coge un saco de comida junto al granero y huye | Linterna blanca | 1 |
| Pirómano | Quema el granero | Antorcha naranja | 2 |
| Secuestrador | Coge un zombie que se quedó en casa o, si no hay, de la manada, y huye | Farol verde | 3 |
| Cazador | Te dispara a ti | Mira roja | 4 |
| Bruto | Rompe cercas y va al granero o al pienso del corral, lleva escudo por delante | Farol amarillo | 6 |

- **Ladrón:** nunca toca a la manada. Si lo tumbas, el saco cae y lo recuperas al pasar por encima. Si escapa, ese saco se pierde. Hay 6 sacos por noche.
- **Secuestrador:** el único que roba zombies. Sale como mucho uno por noche, con aviso, y va un 40 % más lento cuando carga. Si lo tumbas, recuperas el zombie. Si escapa, el zombie vuelve al amanecer y se pagan 8 de comida de rescate.
- **Cazador:** se acerca, te marca con una línea roja y dispara. Avisa 1,7 s, y en el último medio segundo la línea ya no se mueve: es el momento de apartarse. Un zombie en medio recibe el tiro por ti. Dos a la vez como mucho.
- **Bruto:** el escudo para casi todo lo que le llega de frente. Entra todo si le das por detrás, si está tumbado o con un golpe en área. Gira despacio, así que se le puede rodear. Dos a la vez como mucho.
- **El pastor derribado** se levanta a los 3 s y tiene 2,5 s de protección. No es derrota.

### Dificultad

- La noche 1 es para aprender a lanzar (la de la primera visita, en Primer minuto): solo ladrones, de uno en uno, con unos segundos de descanso entre ellos.
- Cada noche sube un poco el número de enemigos a la vez (1, 3, 4, 6, 7...), el ritmo y la proporción de pirómanos.
- De la 6 a la 10 sube en línea recta, sin escalones: de 8 a 15 a la vez (también crece un poco dentro de cada noche), un 12 % menos de espera entre uno y otro y un 3 % más de vida por noche.
- Todos los enemigos, menos el bruto, caen con 1 o 2 lanzamientos bien dados.
- Desde la noche 3, algunas noches traen más de un tipo (antorchas, ladrones, disparos o pasos pesados) y lo avisan al empezar. Así no hay dos partidas iguales.

### Jefes

Cada 5 noches. Entran con una presentación de 2 s (cartel con su nombre, cámara encima; un toque la salta), tienen barra de vida arriba y música propia, que se acelera en su segunda fase. Esa noche vienen menos de la mitad de humanos, no hay secuestrador y **acaba al vencer al jefe**, no por tiempo.

- **Noche 5, el Capataz:** llega en camioneta y embiste. Antes parpadean los faros y una línea en el suelo enseña por dónde va a pasar; en el último medio segundo ya no gira. La línea es roja, y amarilla si va a chocar. Contra una cerca (la de la granja, la del corral o una construida), el silo o un árbol queda **aturdido 3 s y recibe el doble**. Si da en el granero, le hace daño. Si algo le tapa el paso, da un rodeo. **La primera vez que lo ves** avisa un 50 % más de tiempo y descansa casi el doble entre embestidas, y los demás humanos tardan un 50 % más en llegar (eran ellos, los pirómanos, quienes quemaban el granero a los novatos). A media vida baja y pelea a pie: pega en un círculo que avisa y llama a ladrones, dos cada vez.
- **Noche 10, la Coleccionista:** mujer alta y siniestra, con abrigo largo oscuro, sombrero de ala ancha sin punta, un farol morado en la mano y jaulas pequeñas con luces dentro colgando del cinturón. No roba zombies. Saca una **copia fantasma** de uno de los de tu manada y te la lanza, con el mismo efecto, nivel y rareza que el tuyo. Un círculo morado avisa 1,7 s de dónde cae. Si la golpeas antes (lanzamiento, vara o catapulta; los mordiscos de la manada no cuentan), pierde la copia, queda aturdida y reaparece en otro sitio. A media vida saca copias más seguidas.
- **Si no lo golpeas en 7 s, va a por el granero.** Los mordiscos de la manada no cuentan como hacerle caso.
- **Premio del Capataz:** una cría a elegir entre 3. «Ver el corral» la aparta sin perderla y «Deshacer» devuelve la elección.

Al vencer a la Coleccionista ganas la partida: foto de tu manada delante del granero, «Otra vez» o **«Seguir sin fin»**.

### Modo sin fin

Las noches siguen subiendo con las mismas cuentas. Hay jefe cada 5: Capataz en la 15, Coleccionista en la 20 y así, cada vez con un 90 % más de la vida inicial y avisos y pausas más cortos. Los jefes de este modo dan a elegir crías de nivel 2. La noche más alta se guarda en el navegador y sale al perder.

## Mejoras y progresión

Siempre tiene que faltar poco para algo: un cruce, una mejora o un hueco del álbum.

### Dentro de la partida (comida)

Una plaza más en la manada (de 4 a 10), catapultas, cercas, reparar el granero, más daño al lanzar, recarga más rápida, más vida para la manada y vara más fuerte.

Cada amanecer salen 3 al azar. «Otras mejoras» las cambia por 3 distintas: cuesta 12 de comida, un 60 % más en cada uso, y vuelve a 12 al amanecer siguiente. Deshacer y repetir da las mismas. Reparar sale siempre si el granero baja del 60 %. El precio sube con cada compra.

### Defensas: catapulta y cerca

Hay 3 zonas, que son a donde van los humanos: **sacos, granero y corral**. Cada una admite una catapulta y una cerca a la vez, cada una con su zombie. Al amanecer se paga (15 de comida la primera, y cada construcción encarece la siguiente un 35 %) y se arrastra un zombie hasta su hueco. Ese zombie deja de ir en la manada. «Sacar» lo devuelve al corral y «Quitar» desmonta: devuelve todo lo pagado si es de ese mismo amanecer y la mitad si es de antes.

- **Catapulta:** lanza sola al zombie de dentro al humano más cercano (alcance 13,5) con el mismo efecto que si lo lanzaras tú, y él vuelve andando. Siempre tarda más en repetir que el jugador. No se puede romper.
- **Cerca:** rodea la zona entera, por tramos. Los humanos tienen que romper un tramo para pasar; el pastor y la manada la cruzan. Los tramos se inclinan y oscurecen al dañarse, y se rehacen gratis al amanecer.

| Raza | En la cerca |
| --- | --- |
| Hinchado | Los tramos tienen 8 veces más vida |
| Corredor | Patrulla y muerde |
| Escupidor | Quema a quien la toca |
| Explosivo | Revienta donde la rompen |
| Toro | Corre hacia quien ataca, lo embiste y aparta al grupo |
| Bola | Rueda por toda la cerca y golpea a su paso |

Para que el corral también sea un objetivo, el secuestrador va primero a por los zombies que se quedan en casa (si escapa, el rescate cuesta 8 de comida) y la mitad de los brutos va a destrozar el pienso (2 de comida por golpe). Se descuenta de lo ganado esa noche, nunca de lo ahorrado.

### Entre partidas (monedas)

- **Monedas:** las sueltan los humanos al caer: saltan, tintinean y van solas hacia el pastor. Cada noche hay 4 repartidas entre los derribos (7 en la primera), para que el total no dependa de cuántos caigan, y cada jefe suelta un puñado de 12. Se guardan al soltarlas, aunque se cierre el juego, y repetir el principio de una noche no las repite. Un contador pequeño dice las de la partida. Al acabar se suman 1 por noche alcanzada, 3 por jefe vencido y 4 por hueco nuevo del álbum, y una derrota da siempre 12 como mínimo: la mejora más barata. Al ganar se cobra, y si se sigue sin fin solo se cobra lo nuevo. Al abandonar desde la pausa se cobra lo de las noches superadas. En el simulador, por partida, antes y ahora: novato 58 y 58, normal 83 y 86, con medio progreso 85 y 91.
- **Comida y monedas:** la comida es un saco; la moneda, dorada y redonda. Los precios del corral llevan el saco y los del Cobertizo, la moneda.
- **Al perder:** las monedas caen una a una, suena cada una y el número sube con ellos, las barras de los retos avanzan, se lee qué falta para la próxima mejora y «Otra vez» es el botón más grande.
- **El Cobertizo** se abre al acabar y desde la pausa. Lo comprado vale desde la partida siguiente y «Deshacer» lo devuelve mientras siga abierto.

| Mejora | Niveles | Con todos los niveles |
| --- | --- | --- |
| Más manada | 1 | Empiezas con 1 zombie más y su plaza |
| Elegir salvaje | 3 | Eliges los 3 primeros salvajes |
| Granero robusto | 4 | Aguanta un 20 % más |
| Despensa | 3 | Empiezas con 12 de comida |
| Sangre rara | 3 | 14 % de cría rara en cada cruce |
| Buen brazo | 4 | Lanzar hace un 12 % más de daño |
| Piel curtida | 4 | La manada aguanta un 20 % más |
| Buena madera | 3 | Defensas un 15 % más baratas |

- **Filas del álbum:** cada fila de cinco da una mejora al completarla: recargar un 4 % antes, 2 de comida más al amanecer, la vara un 30 % más fuerte y la manada un 20 % más de mordisco.
- **Retos:** 10, con 3 a la vez y en este orden: lanzar 50 zombies, 3 cruces en una partida, llegar a la noche 4, salvar los 6 sacos en la noche 3, 2 defensas en una partida, vencer al Capataz, una cría de nivel 2, derribar a 150 humanos, una cría rara y vencer a la Coleccionista. Dan entre 10 y 40 monedas, que caen al anunciarse. Se ven en la pausa y al acabar.
- **Guardado:** uno solo, con número de versión (`pastor.guardado`). Recoge el álbum y el récord de las versiones anteriores, y los huesos de la versión 1 y los cencerros de la 2, que ahora son monedas. Para CrazyGames basta con cambiar `ALMACEN` por el de su SDK.

## Anuncios

Siempre a elección del jugador y a cambio de algo que apetezca:

- Doble comida al amanecer.
- Repetir un cruce.
- Salvar el granero, una vez por partida.

El anuncio normal sale solo entre partidas, nunca entre noches.

## Estilo

Terror rural en low-poly: granero, maíz alto, niebla baja, cercas de madera y luna.

- **Color:** azules y grises apagados. El suelo es muy oscuro, para que destaquen el farol del pastor y las luces de los enemigos. Lo cálido (faroles, ventanas) es tuyo y marca la zona segura.
- **Zombies:** piel pálida, ropa vieja, collar con número pintado. Los básicos se distinguen por la silueta y los raros por el brillo.
- **Interfaz:** madera, chapa y tiza, como carteles de granja. Sin emojis y sin aspecto de plantilla.
- **Sonido:** cencerros, viento, grillos que se callan antes de un ataque y golpes graves al caer un zombie.

## Técnica

- Three.js, sin build, publicado con GitHub Pages.
- De Purple Dream Survivor se copian el SDK de CrazyGames, el guardado, los idiomas, el joystick, la calidad automática y el dibujo de muchos enemigos a la vez.
- Modelos descargados desde el principio, con animaciones y licencia CC0. Por código van solo colores, collares y mezclas.
- Objetivos: menos de 10 MB, 60 fps en PC y 30 o más en un móvil normal, con hasta 60 humanos en pantalla.

### Carga

Primero llega lo justo para la noche 1; el resto, mientras se juega. Los modelos van comprimidos en 4 paquetes (`paquetes/`), que hace `tools/paquetes.mjs` desde `models/`: inicio, corredor, cruces y resto. Los retratos son imágenes ya hechas (`retratos/`). La letra entra después de empezar. Cuerpos y sombreadores se preparan de uno en uno entre fotogramas.

`node tools/carga.js` mide la carga desde cero en un móvil simulado:

| Conexión | Antes | Ahora |
| --- | --- | --- |
| CPU 6x más lenta y 4G normal (9 Mbps) | 11,6 s | 2,5 s |
| CPU 6x más lenta y 4G lenta (1,6 Mbps) | 45,9 s | 4,3 s |
| Sin freno | 2,0 s | 0,7 s |
| Descarga para empezar | 8 MB | 0,44 MB (0,8 MB con todo) |

Con 4G lenta no se baja de 3 s: solo descargar ya lleva más de 2.

**Si algo falla**, se dice y hay un botón: sin conexión («Reintentar», y además insiste solo), falta un archivo, el navegador no tiene 3D o el dispositivo cierra los gráficos. Si la red se corta jugando, no molesta hasta que hace falta lo que no ha llegado.

### Calidad automática

El móvil empieza con la resolución al 60 % y pocas partículas, y sube un 10 % cada 3 s mientras vaya fluido. Cuando tiene que bajar una vez, sube con más calma. El PC empieza arriba.

Noche 10 con 10 zombies, 6 defensas y 14 humanos (`node tools/rendimiento.js`, CPU 6x más lenta): unos 42 ms por fotograma, antes unos 50, con unas 215 llamadas de dibujo. Aquí la tarjeta gráfica es simulada, así que falta medirla en un móvil real: panel de pruebas, «Noche 10 llena» y «Medidor».

## Fases

No se pasa de la fase 1 hasta que lanzar zombies sea divertido por sí solo.

1. **Prueba.** Una granja, una noche de 90 s, los 4 básicos, ladrón y pirómano, y 2 cruces (Bola y Toro).
2. **Vuelta completa.** Hecha: amanecer, comida, corral, mejoras, catapultas, cercas, 10 noches y los enemigos cazador y bruto.
3. **Cruces.** Hecha: las 14 razas, nacimiento, crías raras, niveles y álbum.
4. **Jefes y progresión.** Hecha: Capataz, Coleccionista, premio, victoria, modo sin fin y récord; monedas, Cobertizo, filas del álbum, retos, guardado único y modo de prueba.
5. **Pulido.** Primera mitad hecha: carga, primer minuto, menú y calidad automática. Falta: estilo final, sonido, equilibrio y rendimiento en móvil real.
6. **CrazyGames.** Anuncios, inglés y español, portadas, vídeo y envío.

### Modo de prueba

Con `?test` al final de la dirección sale un panel plegable que los jugadores no ven: ir a cualquier noche o jefe, elegir manada y corral, comida, monedas (soltar una o un puñado, y verlas caer), mejoras, defensas, acabar la noche, no morir, velocidad y abrir cualquier pantalla. También la primera visita (noche guiada y amaneceres 1, 2 y 3), el menú, los ajustes, el aviso sin red, la noche 10 llena y un medidor de fotogramas. Usa su propio guardado. Cada novedad del juego se añade ahí.

### Dificultad medida

`node tools/simular.js 80` juega partidas enteras con un jugador automático. Última medida, con 160 partidas por perfil (el novato, con la noche 1 guiada y los paneles que van apareciendo; el normal, repetido con 320: gana el 15 %, y con la versión anterior, el 20 %: dentro del margen):

| Jugador | Objetivo | Medido |
| --- | --- | --- |
| Novato, sin mejoras | Pierde entre la 3 y la 6 | 57 % entre la 3 y la 6; no gana ninguna |
| Normal, sin mejoras | Gana el 15-20 % | Gana el 16 % |
| Normal, con la mitad | Gana el 35-45 % | Gana el 48 % |
| Normal, con todo | Gana el 60-70 % | Gana el 68 % |
| Experto, sin mejoras | Antes, 45-55 % | Gana el 34 % |

«Mitad» y «todo» son los niveles del Cobertizo y las filas del álbum. Cada cifra tiene un margen de unos 4 puntos. El experto sin mejoras bajó del 47 al 34 % al dar un 14 % más de vida a la Coleccionista para que el normal entrara en su objetivo: **a vigilar**.

**Jefes.** De los que llegan al Capataz cae el 19 % de los novatos (objetivo: 25 % como mucho), el 3 % de los normales y ningún experto; dura unos 35-45 s. La Coleccionista tumba al 69 % de los normales sin mejoras y al 24 % de los que lo tienen todo, y dura unos 90 s. En el modo sin fin se suele caer en la noche 12 o 13.

**Escalones.** `node tools/simular.js 60 noches` juega cada noche con la misma manada. De la 4 a la 10 se pierde 12, 21, 48, 65, 106, 135 y 198, en comida: de la 6 a la 10 sube poco a poco. El salto mayor es ahora el de la 5 a la 6, cuando llega el bruto: **a vigilar**.

Al amanecer, el experto simulado gasta la comida con criterio: primero granero, plazas, daño y defensas del granero. El normal lo hace a veces y el novato, al azar.

**Crías.** `node tools/simular.js 80 crias` juega noches sueltas (4 a 9) y suma lo que se pierde, en comida. Compara 2 zombies fijos más 2 de cada raza, y más 2 parejas de padres sin cruzar. Pérdida que evita cada opción:

| Cría | La cría | El mejor padre solo | Los dos padres |
| --- | --- | --- | --- |
| Coloso | 280 | 197 | 297 |
| Jauría | 291 | 206 | 272 |
| Manantial | 250 | 155 | 253 |
| Traca | 253 | 151 | 287 |
| Toro | 285 | 206 | 315 |
| Cuba | 265 | 197 | 276 |
| Bola | 274 | 197 | 274 |
| Rociador | 257 | 206 | 266 |
| Mecha | 289 | 206 | 298 |
| Géiser | 263 | 155 | 267 |

La mejor cría supera a la peor en un 16 %.

**Niveles y raras.** `node tools/simular.js 100 niveles`, con la misma cuenta y cuatro crías de muestra:

| Cría | Nivel 1 | Rara | Nivel 2 | Nivel 3 | Rara de nivel 3 |
| --- | --- | --- | --- | --- | --- |
| Coloso | 275 | 290 | 289 | 323 | 333 |
| Jauría | 286 | 349 | 338 | 349 | 358 |
| Manantial | 236 | 257 | 265 | 275 | 287 |
| Mecha | 277 | 325 | 324 | 342 | 351 |

Como mucho se pueden evitar unas 400. El Coloso se midió aparte, con 160 noches y sus tres temblores: con el nivel 3 se pierde un 27 % menos que con el 2.

**Defensas.** `node tools/simular.js 60 defensas` hace lo mismo con las 3 zonas ocupadas por la misma raza. En la cerca, la mejor cría (Manantial) supera a la peor (Traca) en un 22 %, y la Bola queda entre las primeras. En la catapulta, sin medir desde la fase anterior, un 29 %. Las defensas hacen cerca del 30 % del daño de la partida.

Es una estimación: el jugador automático no sustituye a una persona.

### Cómo saber si la prueba funciona

- [ ] Al terminar la noche apetece jugar otra.
- [ ] Cada zombie se siente distinto al lanzarlo.
- [ ] Se entiende sin explicarlo a quien no lo conoce.
- [ ] En móvil se puede mover y lanzar a la vez sin líos.

Si falla alguna, se cambia la mecánica antes de añadir contenido. Todos los números de este documento son de partida y se ajustan jugando.
