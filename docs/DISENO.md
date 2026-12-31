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

El amanecer es **una sola pantalla**: comida ganada, zombie nuevo, corral y 3 mejoras. De ahí a la noche siguiente, menos de 30 segundos.

- **Comida:** ladrón 1, pirómano 2, cazador 3, secuestrador 4, bruto 5 y 2 por cada saco que conservas. Los sacos perdidos no se cobran.
- **Zombie salvaje:** básico, de una de las razas que menos tengas.
- **Corral:** arrastrar uno sobre otro los cruza (los cruces sin hacer salen en gris). Tocar uno decide si sale esta noche o se queda en casa.
- **Partida:** 10 noches. El granero no se repara solo entre noches. Si arde, derrota con la noche alcanzada y «Otra vez» en un toque.

### Siempre se puede volver atrás

Regla para cualquier pantalla o acción nueva: tiene que haber una forma visible de volver.

- **Amanecer:** «Deshacer» revierte, paso a paso, todo lo hecho: construir, meter o sacar zombies, comprar, cruzar y elegir la manada. Soltar un zombie en cualquier otro sitio cancela el arrastre.
- **Noche:** botón de pausa (Escape en PC) con «Seguir», «Volver al corral» y «Empezar de nuevo», que pide confirmación. Al corral solo se vuelve en los primeros 10 segundos, para que no sirva para repetir una noche que va mal.

Pierdes si queman el granero. Conservas el álbum de razas y parte de la comida para las mejoras permanentes.

### Primer minuto

La primera partida empieza directamente de noche, con los 4 básicos y un solo ladrón de camino. Un único aviso enseña a lanzar. El primer cruce llega antes del minuto 2.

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
| Corredor | Rápido, muerde poco | Derriba al primero y sigue corriendo |
| Escupidor | Ataca de lejos | Deja un charco de ácido |
| Explosivo | Débil | Revienta en área y se recompone |

### Cruces

| Padres | Cría | Efecto al lanzarla |
| --- | --- | --- |
| Hinchado + Hinchado | Coloso | Onda que tira al suelo a todos alrededor |
| Corredor + Corredor | Jauría | Se separa en 3 corredores pequeños |
| Escupidor + Escupidor | Manantial | Queda fijo escupiendo en círculo |
| Explosivo + Explosivo | Traca | Tres explosiones seguidas avanzando |
| Hinchado + Corredor | Toro | Embiste en línea recta y arrastra enemigos |
| Hinchado + Escupidor | Cuba | Charco enorme que frena |
| Hinchado + Explosivo | Bola | Rueda, rebota y revienta |
| Corredor + Escupidor | Rociador | Corre dejando un rastro de ácido |
| Corredor + Explosivo | Mecha | Persigue al enemigo más fuerte y explota |
| Escupidor + Explosivo | Géiser | Lluvia de gotas que estallan |

### Crías raras

Cada cruce tiene un 8 % de salir raro: ojos y marcas que brillan, un 50 % más fuerte y hueco propio en el álbum. Dos crías iguales se pueden juntar para subirlas de nivel, hasta el 3.

## Enemigos

Cada humano quiere algo distinto, así que siempre hay que decidir a cuál parar primero. Se ven llegar por la luz que llevan entre el maíz.

| Enemigo | Qué busca | Luz | Desde la noche |
| --- | --- | --- | --- |
| Ladrón | Coge un saco de comida junto al granero y huye | Linterna blanca | 1 |
| Pirómano | Quema el granero | Antorcha naranja | 2 |
| Secuestrador | Coge un zombie de la manada y huye | Farol verde | 3 |
| Cazador | Te dispara a ti | Mira roja | 4 |
| Bruto | Rompe muros y luego el granero, lleva escudo por delante | Farol amarillo | 6 |

- **Ladrón:** nunca toca a la manada. Si lo tumbas, el saco cae y lo recuperas al pasar por encima. Si escapa, ese saco se pierde. Hay 6 sacos por noche.
- **Secuestrador:** el único que roba zombies. Sale como mucho uno por noche, con aviso, y va un 40 % más lento cuando carga. Si lo tumbas, recuperas el zombie. Si escapa, el zombie vuelve gratis al amanecer.
- **Cazador:** se acerca, te marca con una línea roja y dispara. Avisa 1,7 s, y en el último medio segundo la línea ya no se mueve: es el momento de apartarse. Un zombie en medio recibe el tiro por ti. Dos a la vez como mucho.
- **Bruto:** el escudo para casi todo lo que le llega de frente. Entra todo si le das por detrás, si está tumbado o con un golpe en área. Gira despacio, así que se le puede rodear. Dos a la vez como mucho.
- **El pastor derribado** se levanta a los 3 s y tiene 2,5 s de protección. No es derrota.

### Dificultad

- La noche 1 es para aprender a lanzar: solo ladrones, de uno en uno, con unos segundos de descanso entre ellos.
- Cada noche sube un poco el número de enemigos a la vez (1, 3, 4, 6, 7...), el ritmo y la proporción de pirómanos.
- Todos los enemigos, menos el bruto, caen con 1 o 2 lanzamientos bien dados.
- Desde la noche 3, algunas noches traen más de un tipo (antorchas, ladrones, disparos o pasos pesados) y lo avisan al empezar. Así no hay dos partidas iguales.

### Jefes

- **Noche 5, el Capataz:** llega en una camioneta y embiste. Avisa con los faros. Si choca contra un muro o un árbol, queda aturdido.
- **Noche 10, la Coleccionista:** roba tus zombies y los usa contra ti hasta que la golpeas.

Al superar la noche 10 ganas la partida y se abre el modo sin fin.

## Mejoras y progresión

Siempre tiene que faltar poco para algo: un cruce, una mejora o un hueco del álbum.

| Dentro de la partida (comida) | Entre partidas (huesos) |
| --- | --- |
| Una plaza más en la manada (de 4 a 10) | Empezar con más zombies |
| Torre: metes un zombie y ataca desde ahí | Más vida del granero |
| Muro vivo: un zombie hace de barrera | Más probabilidad de cría rara |
| Reparar el granero | Elegir el primer zombie salvaje |
| Más daño al lanzar | |
| Recarga más rápida | |
| Más vida para la manada | |
| Vara más fuerte | |

Cada amanecer salen 3 al azar. Reparar sale siempre si el granero baja del 60 %. El precio sube con cada compra.

### Torre y muro vivo

Hay 4 sitios fijos junto a los caminos de entrada: Sacos, Silo, Corral y Paja. Al amanecer pagas la torre (11 de comida) o el muro (9) y arrastras un zombie hasta su cartel. Ese zombie deja de ir en la manada. «Sacar» lo devuelve al corral y «Quitar» desmonta: devuelve todo lo pagado si es de ese mismo amanecer y la mitad si es de antes. Cada construcción encarece la siguiente un 25 %.

| Raza | En la torre | En el muro |
| --- | --- | --- |
| Hinchado | Tira rocas | Aguanta más que nadie y retiene más tiempo |
| Corredor | Salta sobre el enemigo y vuelve | Empuja a quien se acerca |
| Escupidor | Ácido a distancia | Deja un charco delante |
| Explosivo | Lanza cargas | Revienta si lo rompen |
| Toro | Como el Corredor, más fuerte | Como el Corredor, más fuerte |
| Bola | Como el Explosivo, más fuerte | Como el Explosivo, más fuerte |

El muro retiene a cada humano unos segundos y solo cierra el paso a los humanos. Si lo rompen, se rehace gratis al amanecer. Las torres no se pueden romper.

El **álbum** tiene 24 huecos: 14 razas y 10 versiones raras. Completar filas da mejoras permanentes.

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

## Fases

No se pasa de la fase 1 hasta que lanzar zombies sea divertido por sí solo.

1. **Prueba.** Una granja, una noche de 90 s, los 4 básicos, ladrón y pirómano, y 2 cruces (Bola y Toro).
2. **Vuelta completa.** Hecha: amanecer, comida, corral, mejoras, torre, muro, 10 noches y los enemigos cazador y bruto.
3. **Cruces.** Las 14 razas, crías raras, niveles y álbum.
4. **Jefes y progresión.** Capataz, Coleccionista, huesos y modo sin fin.
5. **Pulido.** Estilo final, sonido, equilibrio y rendimiento en móvil.
6. **CrazyGames.** Anuncios, inglés y español, portadas, vídeo y envío.

### Dificultad medida

`node tools/simular.js 80` juega partidas enteras con un jugador automático. Última medida, con 100 partidas por perfil:

| Jugador | Objetivo | Medido |
| --- | --- | --- |
| Novato | Pierde entre la 3 y la 6 | 83 % entre la 3 y la 6, el resto casi siempre en la 7 |
| Normal | Pierde entre la 5 y la 9 | 77 % entre la 5 y la 9, gana el 16-24 % |
| Experto | Gana el 35-45 % | Gana el 64-71 %: **demasiado fácil, pendiente** |

- Los puestos hacen entre el 22 y el 29 % del daño de la partida, y del 31 al 42 % en las últimas noches de un jugador normal o experto.
- `node tools/simular.js 20 detalle` compara mejoras, razas y puestos. Las mejoras quedan parejas (de 7,7 a 8,2 noches de media). Por razas, el Escupidor es la más fuerte (9,6 noches con una manada solo de ellos) y el Corredor la más floja (7,3): pendiente de afinar.

Es una estimación: el jugador automático no sustituye a una persona.

### Cómo saber si la prueba funciona

- [ ] Al terminar la noche apetece jugar otra.
- [ ] Cada zombie se siente distinto al lanzarlo.
- [ ] Se entiende sin explicarlo a quien no lo conoce.
- [ ] En móvil se puede mover y lanzar a la vez sin líos.

Si falla alguna, se cambia la mecánica antes de añadir contenido. Todos los números de este documento son de partida y se ajustan jugando.
