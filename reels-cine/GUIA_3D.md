# Guía gráfica 3D — Videoclub64 (motor v2, 25-12-2026)

Para todos los teasers con figuras 3D. **Meta:** un punto medio entre el 3D de PlayStation 1 y el pixel art, con nostalgia de videoclub de los 90, y que el personaje se reconozca en un segundo. Pedido de Jota: "son todos cuadrados, parecen de Roblox o de Minecraft". Nunca más cabezas de cubo.

## 1. Reglas
1. **Silueta primero.** Si el personaje pintado de negro no se reconoce, falta pelo, ropa u objeto.
2. **Tres rasgos fuertes por personaje:** pelo o cabeza + ropa + objeto o gesto. Ejemplo: calvo, polera negra ajustada y puño cerrado.
3. **Se entiende la referencia, pero no es una copia.** Diseño propio: sin caras de actores, sin logos y sin pósters reales.
4. **Nada de `persona()` sin rasgos** para un protagonista: se escribe su ficha en `estilo3d/rasgos.js`.
5. **Cajas solo para cosas que son cajas.** Lo demás se hace con `loft()`.
6. **Superficies pintadas,** no de un color plano: `escenarios.js` o una textura de 32–64 px con luz arriba y suciedad abajo.
7. **Personajes vivos:** `vida()` en cada cuadro. Nadie se queda como estatua.
8. **Revisar la ficha antes de animar** (sección 5).

## 2. Acabado: uno solo
Se usa siempre `videoclub`: **juego de fines de los 90 visto en una tele de tubo, con una cinta arrendada**. Debe hablarle a quien nació entre los 90 y los 2000. Qué ha dicho Jota (25-12-2026): caras semirrealistas = "toscas, de Wii"; ojos grandes con brillo y mejillas rosadas = "demasiado kawaii"; todo claro y saturado = "demasiado iluminado y exagerado"; todo negro = "muy oscuro"; no le gusta el vaporwave.

- **Cara:** pixel art de 48×48, adulta y sobria. Ojo bajo y ancho con párpado pesado, cuenca y tabique en sombra, boca de una línea. **Nunca** ojos altos, brillos blancos grandes, rubor marcado ni cabezas agrandadas.
- **Color:** apagado y cálido: madera, crema, petróleo, mostaza, burdeo. Un solo color fuerte por escena (letrero, chaleco, afiche).
- **Luz:** una fuente reconocible (ampolleta, letrero, ventana, tele) y el resto en penumbra legible. Ni fondo negro ni todo parejo.
- **Cinta:** el motor agrega color corrido 1 px, grano leve y líneas suaves. No sumar más efectos encima.
- `brillo` en lo que devuelve `build()`: 1 normal, 1.2 más claro, .8 para terror o suspenso.
- `--look=clasico --personajes=v1` devuelve el aspecto antiguo, solo para volver a sacar un video viejo.

## 3. Ficha de un personaje
Colores y altura van en `KINDS` (`n64.js`); los rasgos, en `RASGOS` (`rasgos.js`) con la misma clave.

- **`cara`** (1 = normal): `mandibula`, `ancho`, `menton`, `nariz` (0,3 niña · 2,7 bruja), `cejon`, `pomulos`, `ojo` (hasta 1,6), `sep` (separación de ojos, 10,6), `ceja` (grosor), `boca`, `oreja`, `edad` (0–1, arrugas), `sombraBarba` (0–1), `pecas`.
- **`cuerpo`**: `hombros`, `pecho`, `cintura`, `cadera`, `panza` (0–1,5), `brazo`, `pierna`.
- **`pelo`**: `{ estilo, … }`. Estilos: `corto`, `lado`, `tupe`, `entradas`, `corona`, `raya`, `tazon`, `flequillo`, `largo`, `melena`, `rizos`, `revuelto`, `selva`, `estirado`, `calvo`. Ajustes: `g` (grosor), `alto`, `ruido`, `mono` (moño), `cola` + `liga`, `trenzas`, `mechones` + `punta` (pelo parado), `borde` (altura del pelo por ángulo: 0 frente, 90 oreja, 180 nuca).
- **`ropa`**: `liso`, `camisa`, `sueter`, `traje`, `uniforme`, `overol`, `mono`.
- **`capas`**: chaquetas abiertas, chalecos y abrigos: `{ color, largo, grosor, cuello, solapa, acolchado }`. `largo` .82 chaleco · .70 chaqueta · .40 abrigo.
- **Extras:** `barba` + `barbaLargo`, `bigote` / `bigoteTam`, `glasses` (`true` o `"redondo"`), `lente`, `grosorLente`, `cap` + `capTipo` (`militar`, `piloto`), `insignia`, `hat` + `cinta`, `chef`, `suit`, `moño`, `aros`, `bufanda`, `panuelo`, `delantal`, `mochila` + `rollo`, `banda`, `dress` + `vuelo` + `faja` + `lazo`, `short`, `calceta`, `bota`, `guante`, `mangaCorta`, `sinManga`, `zapato`.
- **`marca(g, px)`**: dibujo propio en la cara (cicatriz, lunar): `px(color, x, y, ancho, alto)` sobre 48×48, centro en x = 24.

Se puede variar en la escena: `persona("andrew", { mangaCorta: false })`.

## 4. Actuación
- `p.userData`: `armL/R`, `codoL/R`, `manoL/R`, `piernaL/R`, `rodillaL/R`, `head`, `face(expr)`.
- Expresiones: `neutral`, `smile`, `grin`, `closed`, `shock`, `love`, `rabia`, `triste`, `habla`, `grita`.
- `vida(p, t, { expr, hablando, fase })`: respira, parpadea y mueve la boca. Llamarla **después** de fijar la pose y poner la cabeza en 0 en cada cuadro. Usar `fase` distinta por personaje.
- `caminar(p, t)`, `sentar(p)` y `sombra(escena)`. Los codos siempre un poco doblados (−0,18).
- Objetos en la mano: agregarlos a `manoL/R`, para que sigan al codo.

## 5. Revisión obligatoria antes de animar
```
node estilo3d/render.mjs estilo3d/galeria.js /ruta/ficha "andrew,fletcher" --stills=0,1,2,3,4,5,6,7
```
Salen cuerpo, tres cuartos, cara, perfil, espalda y tres expresiones. Pasa si:
- [ ] Alguien que vio la película lo reconoce sin leer el nombre.
- [ ] No hay huecos en hombros, cuello ni gorro, ni pelo atravesando la cara.
- [ ] No se confunde con otro personaje de la misma escena.
- [ ] Se distingue del fondo en su escena más oscura.

## 6. Escenarios (`estilo3d/escenarios.js`)
`baldosas`, `pared`, `estante` (cintas VHS), `neon` (letrero), `tele`, `mostrador`, `afiche`. Ejemplo completo: `estilo3d/demo.js`.
- Tres planos: algo cerca, el personaje y un fondo con luz propia.
- Una luz principal cálida y una de color (`ptCol`) que recorte la silueta. La cara nunca totalmente en negro.
- Las texturas nuevas llevan `colorSpace = THREE.NoColorSpace`; si no, salen oscuras y naranjas.
