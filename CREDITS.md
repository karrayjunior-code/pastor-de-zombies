# Créditos

Todas las licencias se comprobaron el 31/12/2026 en la página oficial de cada paquete.

## Modelos 3D
Autor de todos: **Quaternius** (https://quaternius.com). Licencia: **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/).

| En el juego (`models/`) | Original | Paquete |
| --- | --- | --- |
| hinchado (también Escupidor, Bola, Coloso, Manantial, Cuba y Géiser) | Zombie_Chubby | [Zombie Apocalypse Kit](https://quaternius.com/packs/zombieapocalypsekit.html) |
| corredor (también Explosivo, Jauría, Traca, Rociador y Mecha) | Zombie_Basic | Zombie Apocalypse Kit |
| brazo (Toro) | Zombie_Arm | Zombie Apocalypse Kit |
| pastor, ladron, piromano, secuestrador | Characters_Shaun, Sam, Matt y Lis (SingleWeapon) | Zombie Apocalypse Kit |
| cazador, bruto | Characters_Sam y Matt (SingleWeapon) | Zombie Apocalypse Kit |
| escudo | Shield_Heater | [Modular Weapons](https://quaternius.com/packs/medievalweapons.html) |
| granero, silo, valla | Barn, Silo, Fence | [Farm Buildings](https://quaternius.com/packs/farmbuildings.html) |
| maiz | Corn_4 | [Ultimate Crops](https://quaternius.com/packs/ultimatecrops.html) |
| arbol | CommonTree_Dead_3 | [Ultimate Nature](https://quaternius.com/packs/ultimatenature.html) |
| paja, saco, carro (sin toldo), cerca, barril (Cuba), caldero (Manantial) | Hay, Bag, Cart, Fence, Barrel, Cauldron | [Medieval Village](https://quaternius.com/packs/medievalvillage.html) |
| antorcha, pala (brazo de la catapulta), tronco (Coloso), bombona (Traca), botella (Rociador) | WoodenTorch_Fire, Shovel, WoodLog, PropaneTank, WaterBottle_2 | [Survival Pack](https://quaternius.com/packs/survival.html) |
| vela (Mecha) | Candle | [Modular Dungeons Pack](https://quaternius.com/packs/modulardungeon.html) |
| hombreras (nivel 2 y 3) | ShoulderPads | [Animated Knight Pack](https://quaternius.com/packs/knightcharacter.html) |
| bandera (nivel 3) | Flag | [Modular Platformer Pack](https://quaternius.com/packs/modularplatformer.html) |
| camioneta (Capataz) | Vehicle_Pickup_Armored | Zombie Apocalypse Kit |
| capataz | Farmer | [Ultimate Modular Men Pack](https://quaternius.com/packs/ultimatemodularcharacters.html) |
| coleccionista (chaqueta y cara de Suit, falda alargada de Formal, sombrero sin punta de Witch) | Suit, Formal y Witch | [Ultimate Modular Women Pack](https://quaternius.com/packs/ultimatemodularwomen.html) |
| farol (Coleccionista, solo la cabeza) | Streetlight_Single | [Modular Streets Pack](https://quaternius.com/packs/modularstreets.html) |
| jaula (Coleccionista, solo el marco) | Light_Cube | [Ultimate House Interior Pack](https://quaternius.com/packs/ultimatehomeinterior.html) |
| tubo (Géiser) | Pipe_End | [Platformer Game Kit](https://quaternius.com/packs/ultimateplatformer.html) |

Los paquetes Zombie Apocalypse Kit y Farm Buildings se bajaron del Google Drive del autor; el resto, de la copia en GLB de https://github.com/trebeljahr/quaternius-showcase. El Capataz y la Coleccionista llevan las animaciones de Characters_Matt, pasadas a su esqueleto. Se aligeraron con `tools/preparar-modelos.mjs`.
`paquetes/` lleva esos mismos modelos comprimidos y `retratos/`, imágenes hechas con ellos.
Los iconos de la moneda, del saco y la mano que guía son SVG propios. La vara, el collar y el cencerro son piezas simples hechas por código.

## Tipografía
- **Cabin Sketch**, Impallari Type: SIL Open Font License 1.1 (`fonts/LICENSE-OFL.txt`).

## Código
- **Three.js** r128, GLTFLoader y SkeletonUtils: licencia MIT (`vendor/LICENSE-three.txt`).
- **meshoptimizer** (descompresor de modelos), Arseny Kapoulkine: licencia MIT (`vendor/LICENSE-meshoptimizer.txt`).
- **fflate** (descompresor para navegadores antiguos), Arjun Barrett: licencia MIT (`vendor/LICENSE-fflate.txt`).
- Joystick, motor de sonido y calidad automática: de Purple Dream Survivor, del mismo dueño.
- Todos los sonidos se generan por código.
