# Guía gráfica 3D — Videoclub64 (motor v3, 25-12-2026)

Para todos los teasers con figuras 3D. **Meta:** que cada personaje parezca sacado del juego de Nintendo 64 o PlayStation 1 basado en su película, y que el personaje se reconozca en un segundo. Pedido de Jota: "son todos cuadrados, parecen de Roblox o de Minecraft". Nunca más cabezas de cubo.

## 1. Reglas
1. **Silueta y proporción primero.** Pintado de negro se tiene que reconocer. Antes de tocar la cara se fijan las medidas: Carl es bajo, ancho y de cabeza cuadrada; Russell, un huevo con mochila; Fletcher, espalda ancha y calvo. Un cuerpo estándar con la ropa del personaje **no sirve** ("un viejo largo, como hecho en Japón").
2. **Tres rasgos fuertes por personaje:** pelo o cabeza + ropa + objeto o gesto. Ejemplo: calvo, polera negra ajustada y puño cerrado.
3. **Se entiende la referencia, pero no es una copia.** Diseño propio: sin caras de actores, sin logos y sin pósters reales.
4. **Nada de `persona()` sin rasgos** para un protagonista: se escribe su ficha en `estilo3d/rasgos.js`.
5. **Cajas solo para cosas que son cajas.** Lo demás se hace con `loft()`.
6. **Superficies pintadas,** no de un color plano: `escenarios.js` o una textura de 32–64 px con luz arriba y suciedad abajo.
7. **Personajes vivos:** `vida()` en cada cuadro. Nadie se queda como estatua.
8. **Revisar la ficha antes de animar** (sección 5).

## 2. Un solo estándar: la caricatura de *Up*
Aprobado por Jota (25-12-2026): los personajes del teaser de *Up* son **el estándar para todas las películas, también las que tienen actores**. Lo realista se rechazó dos veces: "los veo como Wii de nuevo", "no los veo tan exagerados".
Referencias: Super Mario 64, Smash Bros. 64, Ocarina of Time, WWF War Zone, Tomb Raider y Tony Hawk 2.

- Cabeza grande y cuadrada, nariz de bola, ojos ovalados, cejas gruesas, manos y pies grandes, piernas cortas. Alto total: 2,5 a 4 cabezas.
- Se caricaturiza al **personaje** (cuerpo, pelo, ropa, objeto), nunca la cara del actor.
- El motor ya lo hace solo. Cada personaje parte de un **molde** y su ficha exagera la diferencia:

| `tipo` | Silueta | Para |
|---|---|---|
| `hombre` | cuadrado y paticorto (Carl joven) | protagonista común |
| `mujer` | cabeza grande, cintura fina (Ellie) | protagonista común |
| `flaco` | palo largo, cara en punta, manos y pies enormes | nervioso, joven, perdedor |
| `fuerte` | ropero: espalda enorme, cabeza chica, mandíbula | matón, seguro de sí |
| `ancho` | barril de piernas mínimas | jefe, millonario, comerciante |
| `viejo` / `viejita` | cabezón, encogido, narigón (Carl) | mayores |
| `nino` | cabeza gigante, cuerpo corto (Russell) | niños |

```js
RASGOS.juan = { tipo: "flaco", ropa: "liso", cara: { mandibula: .9 }, cuerpo: { hombros: .9 } };
```
- Sin `tipo`, se elige solo (mujer, niño, panza ≥ .7 → `ancho`, hombros ≥ 1.16 → `fuerte`, edad ≥ .8 → viejo). **En protagonistas se escribe siempre.**
- Los números son relativos al molde y se amplifican: 1 = igual al molde, 1.15 = bastante más, .85 = bastante menos.
- **En una misma escena, moldes distintos.** Dos `hombre` juntos se confunden: uno flaco y otro ancho se leen al instante.
- `cara.toon: true` = números literales, sin molde (Up, Klaus, Chihiro: aprobados, no se tocan). `cara.toon: false` = realista antiguo: **no usar**.
- Máscaras, cascos y sombreros hechos a mano: la cabeza ahora es más ancha. Medirlos contra `p.userData.ficha.cara` (`ancho`, `mandibula`) y revisarlos de tres cuartos.

**Acabado único `videoclub`:** polígonos a la vista (`FACETA`), texturas chicas con filtro suave como en N64, colores vivos pero no fosforescentes, piel lisa. Sin líneas de VHS ni pixelado duro encima.

**Lo que ya se probó y no gustó:** cuerpos de cajas idénticos, caras semirrealistas con arrugas ("toscas, de Wii"), ojos con brillo gigante y rubor ("kawaii"), todo claro y saturado ("exagerado"), todo negro ("muy oscuro"), vaporwave.

**Luz:** sol o ampolleta clara que marque las facetas, y sombra legible. `brillo` en lo que devuelve `build()`: 1 normal, 1.2 más claro, .8 para terror.
`--look=clasico --personajes=v1` devuelve el aspecto antiguo, solo para volver a sacar un video viejo.

## 3. Ficha de un personaje
Colores y altura van en `KINDS` (`n64.js`); los rasgos, en `RASGOS` (`rasgos.js`) con la misma clave.

- **`tipo`**: el molde (sección 2).
- **`cara`** (1 = como el molde): `mandibula`, `ancho`, `menton`, `nariz` (0,3 niña · 2,7 bruja), `cejon`, `pomulos`, `ojo` (hasta 1,6), `sep` (separación de ojos, 10,6), `ceja` (grosor), `boca`, `oreja`, `edad` (0–1, arrugas), `sombraBarba` (0–1), `pecas`.
- **`cara`, forma:** `cuadro` (2,1 redonda · 3,6 cuadrada), `techo` (ancho arriba), `bulbo` (nariz de bola: .03 niño · .06 Carl), `gesto` (− serio, + sonrisa), `parpado` (0–1), `ojoY`, `bocaY`, `cejaY`.
- **`cuerpo`, medidas (lo primero que se define):** `tam` (tamaño total), `cabeza`, `torso` y `piernas` (largo), `ancho`, `fondo`, `brazos` (largo), `mano`, `pie`. Ejemplo, Carl: cabeza 1.36, torso .80, piernas .62, ancho 1.36, mano 1.6, pie 1.55.
- **`cuerpo`, volumen:** `hombros`, `pecho`, `cintura`, `cadera`, `panza` (0–1,5), `brazo`, `pierna` (grosor).
- **`pelo`**: `{ estilo, … }`. Estilos: `corto`, `lado`, `tupe`, `entradas`, `corona`, `raya`, `tazon`, `flequillo`, `largo`, `melena`, `rizos`, `revuelto`, `selva`, `estirado`, `calvo`. Ajustes: `g` (grosor), `alto`, `ruido`, `mono` (moño), `cola` + `liga`, `trenzas`, `mechones` + `punta` (pelo parado), `borde` (altura del pelo por ángulo: 0 frente, 90 oreja, 180 nuca).
- **`ropa`**: `liso`, `camisa`, `sueter`, `traje`, `uniforme`, `overol`, `mono`.
- **`capas`**: chaquetas abiertas, chalecos y abrigos: `{ color, largo, grosor, cuello, solapa, acolchado }`. `largo` .82 chaleco · .70 chaqueta · .40 abrigo.
- **Extras:** `barba` + `barbaLargo`, `bigote` / `bigoteTam`, `glasses` (`true` o `"redondo"`), `lente`, `lenteX`, `gafaY`, `grosorLente`, `moñito`, `baston`, `cap` + `capTipo` (`militar`, `piloto`), `insignia`, `hat` + `cinta`, `chef`, `suit`, `moño`, `aros`, `bufanda`, `panuelo`, `delantal`, `mochila` + `rollo`, `banda`, `dress` + `vuelo` + `faja` + `lazo`, `short`, `calceta`, `bota`, `guante`, `mangaCorta`, `sinManga`, `zapato`.
- **`marca(g, px)`**: dibujo propio en la cara (cicatriz, lunar): `px(color, x, y, ancho, alto)` sobre 48×48, centro en x = 24.

Se puede variar en la escena: `persona("andrew", { mangaCorta: false })`.

## 4. Actuación
- `p.userData`: `armL/R`, `codoL/R`, `manoL/R`, `piernaL/R`, `rodillaL/R`, `head`, `face(expr)`.
- Expresiones: `neutral`, `smile`, `grin`, `closed`, `shock`, `love`, `rabia`, `triste`, `habla`, `grita`.
- `vida(p, t, { expr, hablando, fase })`: respira, parpadea y mueve la boca. Llamarla **después** de fijar la pose y poner la cabeza en 0 en cada cuadro. Usar `fase` distinta por personaje.
- Para sentar a alguien, la altura es asiento − `userData.cadera`: cada personaje mide distinto.
- Encuadrar según `userData.head`, no con alturas fijas.
- `caminar(p, t)`, `sentar(p)` y `sombra(escena)`. Los codos siempre un poco doblados (−0,18).
- Objetos en la mano: agregarlos a `manoL/R`, para que sigan al codo.

## 5. Revisión obligatoria antes de animar
```
node estilo3d/render.mjs estilo3d/galeria.js /ruta/ficha "andrew,carl,fletcher,ellie" --stills=0,1,2,3,4,5,6,7
```
**Siempre junto a `carl` y `ellie`,** que son la vara. Salen cuerpo, tres cuartos, cara, perfil, espalda y tres expresiones. Pasa si:
- [ ] Al lado de Carl y Ellie parece del mismo juego: igual de exagerado, no un maniquí con cara de foto.
- [ ] Alguien que vio la película lo reconoce sin leer el nombre.
- [ ] En silueta negra también se reconoce, y su proporción no es la de un adulto estándar si en la película no lo es.
- [ ] Ninguna superficie grande de color liso, ni textura estirada.
- [ ] No hay huecos en hombros, cuello ni gorro, ni pelo atravesando la cara.
- [ ] No se confunde con otro personaje de la misma escena.
- [ ] Se distingue del fondo en su escena más oscura.

## 6. Escenarios (`estilo3d/escenarios.js`)
`baldosas`, `pared`, `estante` (cintas VHS), `neon` (letrero), `tele`, `mostrador`, `afiche`. Ejemplo completo: `estilo3d/demo.js`.
- Tres planos: algo cerca, el personaje y un fondo con luz propia.
- Una luz principal cálida y una de color (`ptCol`) que recorte la silueta. La cara nunca totalmente en negro.
- Las texturas nuevas llevan `colorSpace = THREE.NoColorSpace`; si no, salen oscuras y naranjas.

### Texturas y piezas (`estilo3d/texturas.js`)
Modelo aprobado: el teaser de *Up* (`videos/2026-12-15-up-teaser/escenas.js`, `makeHouse`, sala y barrio).
- **Nada de color liso en superficies grandes.** Muro, piso, techo, pasto y roca llevan textura pintada.
- **Superficies:** `tablas`, `tejas`, `madera`, `ladrillo`, `piedra`, `hormigon`, `pasto`, `tierra`, `roca`, `papelMural`, `tela`, `alfombra`, `fachada(color, luz)`. Reciben el color: `tablas("#7fb4c4")`.
- **Recortes:** `follaje`, `palmera` con `cruz(...)` (dos planos cruzados, como los árboles de Zelda) y `reja` para cercas.
- **Cielo:** `cielo({arriba, medio, abajo, nube, sombra, cantidad, estrellas})` como `scene.background`.
- **Tamaño parejo:** usar `bloque(...)` y `suelo(...)`, que miden la textura en metros. `box` con textura la estira.
- **Detalle que da época:** marcos blancos en las esquinas, contraventanas, baranda, guardapolvo de madera, cuadros, cortinas y patas en los muebles.
- El color de luz tiñe todo: con lámpara cálida, bajar `ptCol` antes de que la piel se ponga naranja.
