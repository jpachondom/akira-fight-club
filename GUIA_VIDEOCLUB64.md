# Guía Videoclub 64: videos largos

Canal de YouTube **Videoclub 64** (@videoclub64), de Jota (Santiago de Chile). Público: Chile, México, Argentina y Colombia.
Versión 3 (28-12-2026). Junta lo aprendido con *El pianista*, *Whiplash*, *El cisne negro* y *Dune 1 y 2*. **La plantilla vigente es `dune/`** (la más nueva, con el rebobinado VHS y la salida en 2K); el modelo de estructura sigue siendo `cisne_negro/`.
Los Shorts tienen su propia guía: `reels-cine/GUIA_VIRAL.md` y `reels-cine/GUIA_3D.md`. Aquí, la sección 13.

**Las 5 reglas que no se rompen**

1. Lo que se dice es lo que se ve.
2. Mucho video, mucha foto, poco texto. El texto va **sobre** la imagen, casi nunca en su lugar.
3. Ningún plano se repite y ninguno dura milisegundos.
4. La voz de Jota manda: se limpia de tomas malas y ruidos, y nada compite con ella.
5. Primero 1 minuto. El resto se arma cuando Jota aprueba ese minuto.

**Lo que va SIEMPRE, en todos los videos largos**

| Obligatorio | Dónde | Detalle |
|---|---|---|
| Gancho con la música más fuerte del video | 0:00 | Secciones 3 y 10 |
| Logo del canal | Después del gancho | Sección 8 |
| "Esto es Videoclub 64, joyitas del cine" con **like y suscribir** | Presentación | Sección 8 |
| Aviso de spoilers | Antes de contar el final | Sección 3 |
| **"Rebobinemos" con efecto VHS** | Al partir las pistas | Sección 8 |
| **"Para llevar"** | Justo antes del cierre | Sección 3 |
| Cierre de marca idéntico | Al final | Sección 8 |
| **Violencia censurada**, en voz y en texto | Donde aparezca | Sección 9 |
| Entrega en **2K**, 3 miniaturas y página de publicación | Al entregar | Sección 12 |

---

## 1. Proceso, paso a paso

| # | Quién | Qué | Resultado |
|---|---|---|---|
| 1 | Claude | Verifica plataforma en Chile y México, ángulo y material de video disponible | Propuesta de una página |
| 2 | Jota | Aprueba película y ángulo | |
| 3 | Claude | Guion completo, datos con fuente y tabla "se dice / se ve" | `guion.html`, `creditos.md` |
| 4 | Jota | Graba, cambiando lo que quiera al hablar | Audio en Drive |
| 5 | Claude | Transcribe, corta tomas malas y ruidos | `audio/voz.wav` |
| 6 | Claude | Baja y clasifica video, foto y música | `assets/` |
| 7 | Claude | **Preview de 1 minuto** | Jota aprueba el estilo |
| 8 | Claude | Video completo, medición y control (sección 11) | Preview completo |
| 9 | Jota | Una ronda de correcciones en lista | |
| 10 | Claude | Render final, miniaturas, textos y Short | Entrega |

- El guion es un punto de partida: **se monta sobre lo que Jota dijo**, no sobre lo escrito.
- Lo que falte se pide en una lista de 5 cosas como máximo.
- Si el audio llega por Drive con enlace público, recordarle volver a dejarlo en "Restringido".
- Herramientas pagadas (Higgsfield y similares) solo si Jota lo pide.

## 2. Elegir la película

- Plataforma verificada con fuente en Chile **y** México. JustWatch está bloqueado: usar eCartelera, SensaCine y prensa. Si no hay fuente, no se recomienda.
- Tiene que haber **video**: tráilers, entrevistas, detrás de cámaras. Buscar en archive.org *antes* de proponerla.
- Tiene que haber una **pregunta** que la gente quiera ver respondida. Un resumen no es un ángulo.
- Suma si hay un motivo para verla ahora (estreno, aniversario, premio).

## 3. Estructura

El largo se acuerda por película: *El cisne negro* se pidió de 12 a 15 minutos; los anteriores duraron 5 a 6. Jota habla a unas 204 palabras por minuto en montaje.

| Bloque | Tiempo aprox. (video de 14 min) | Qué lleva |
|---|---|---|
| **Gancho** | 0:00–0:25 | La polémica o pregunta más fuerte y una promesa. Voz desde el primer cuadro, sin fundido ni título antes |
| **Logo y título** | 0:25–0:32 | Marca y nombre de la película |
| **Qué es, sin spoilers** | 0:32–1:50 | Personajes con nombre y actor, conflicto, a quién le va a gustar |
| **Dónde verla** | 1:50 | Plataforma, sin limitarla a países, y aviso de que vienen spoilers |
| **Joyitas del cine** | 2:00 | Logo, botones de like y suscribir, corto |
| **La historia detrás** | 2:10–3:50 | Cómo se hizo: dinero, años, obstáculos |
| **Lo que hay que saber** | 3:50–4:50 | El contexto que hace entender el final |
| **Spoilers** | 4:50 | Tarjeta de aviso con tiempo para pausar |
| **El final y las pistas** | 5:00–9:20 | Se cuenta el final, después **"Rebobinemos"** con efecto VHS y 3 a 6 pistas, cada una con prueba en pantalla |
| **Datos** | 9:20–13:20 | De menor a mayor. **El último paga la promesa del gancho** |
| **Para llevar** | justo antes del cierre | **Obligatoria.** Una película recomendada para ver después y por qué conversa con esta (en *El cisne negro*: *El luchador*). 10 a 15 segundos. Revisar que esté en el guion **antes** de que Jota grabe: en Dune faltó |
| **Cierre de marca** | 13:30 al final | Siempre igual (sección 8) |

- **Revisar el guion antes de que Jota grabe:** ¿están "joyitas del cine", el aviso de spoilers, "Rebobinemos" y "Para llevar"? Lo que falte ahí después ya no se puede montar.
- Si hay una película nueva en cines que Jota no ha visto, se dice, y no se muestra ni se cuenta nada de ella. Tampoco en el chat.
- Español neutro: dinero, cuarto, camerino.
- Cada dato con fuente en `creditos.md`. Si algo está en disputa, se cuentan las dos versiones.
- Lo que dicen las estadísticas (video de 5:40, 48 h, un solo caso): 1,0 % de clics y retención media de 46 %. La caída fuerte es en los primeros 15 segundos. Lo que más hay que cuidar es **el gancho y la miniatura**.

## 4. Imagen: lo que se dice es lo que se ve

Jota rechazó un preview por romper esto. No puede volver a pasar.

- **Oscar** → el Oscar, esa noche, esa persona. **Venecia** → ese festival, ese año. **Una persona** → esa persona. **Un titular** → el titular real. **Un objeto** → un objeto real, no dibujado.
- **"Aparece Paul"** → Paul en ese mismo instante, no otro actor. Al decir un nombre, la cara llega con el nombre.
- Prohibido el relleno: ninguna foto "parecida" ni de otra persona.
- Si falta la imagen exacta: buscarla; pedírsela a Jota; si no aparece, texto sobre un plano de la película. Nunca otra foto.
- Antes de renderizar, tabla frase por frase "se dice / se ve".
- Nunca IA para falsificar archivo real ni personas reales. Las ilustraciones propias llevan el rótulo «Ilustración».
- Los videos largos **no llevan 3D**. El estilo Nintendo 64 es solo de los Shorts.

## 5. Más video, más foto, menos texto

Medido con `scripts/medir.py`:

| | El cisne negro | Dune | **Meta** |
|---|---|---|---|
| Video en movimiento | 28 % | 81 % | **45 % o más** |
| Foto o fotograma a pantalla completa | 29 % | 9 % | **hasta 35 %** |
| Tarjeta con foto o gráfica | 21 % | 3 % | **10 % máx.** |
| **Tarjeta solo texto** | 16 % (52 tarjetas) | 0 % | **5 % máx. (unas 12 a 15)** |
| Marca y cierre | 7 % | 6 % | 7 % |

**Cómo se llega**

- **El texto se monta encima del plano.** Donde antes iba una tarjeta negra con una frase, va un clip que siga corriendo y la frase encima.
- **Tarjeta solo texto, únicamente para:** título, aviso de spoilers, inicio de sección y una o dos frases de remate. Incluso ahí, con un plano oscurecido detrás (`bg=` en `X(...)`).
- **Nada de medio cuadro negro.** Una foto vertical no se deja sola a un lado del fondo gris: va grande, con su propia versión desenfocada detrás, o en pareja con otra foto o clip.
- **Números y premios** sobre video: la alfombra roja, el rodaje, la sala.
- **Un dato, dos o tres imágenes.** Si una frase dura más de 4 s, cambia el plano dentro de la frase.
- Correr `medir.py` antes de cada preview. Si la tarjeta solo texto pasa de 5 %, se corrige antes de renderizar.

**Ritmo**

| Parte | Segundos por plano | El cisne negro | Dune |
|---|---|---|---|
| Gancho (0–30 s) | 1,5–2 | 1,6 | 1,5 |
| Presentación (30 s–2 min) | 1,6–2,5 | 2,1 | 1,6 |
| Resto | 2–3, hasta 4 si el plano lo aguanta | 2,6 | 2,0 |

- Dinamismo es contraste, no cortar siempre rápido. A Jota 1 s parejo le resultó "muy rápido".
- Ningún plano bajo 0,6 s. Un clip nunca cruza un corte interno del tráiler: aparecen cuadros sueltos de otro plano.
- **Ningún clip parte ni termina en negro** ni trae pedazos de otro plano: se notan como parpadeos. Se revisa con `fundidos.py` y `micro.py`.
- Ningún clip bajado trae **botones de "Subscribe", logos ni textos ajenos** quemados en la imagen.
- Nada de imágenes de cine antiguo en blanco y negro como relleno.
- Pantalla quieta: sin temblor, sin zoom de golpe, sin destellos. Las fotos llevan zoom lento de 2,5–3 %.
- Cámara lenta solo hasta 0,75×.
- Planos oscuros: se levanta la luz (`niv()`), no el color.

**De dónde sale, en orden**

1. **Tráilers oficiales en alta calidad** y videos oficiales de rodaje, en archive.org. Clips cortos, sin su audio. Detectar los cortes internos y evitar tarjetas de críticos.
2. **Entrevistas** (Charlie Rose, festivales, alfombra roja), en archive.org.
3. **Fotogramas** sacados de esos tráilers. TMDB sirvió antes, pero el 27-12-2026 respondió con un bloqueo a robots: no contar con él; si hace falta, que Jota baje las imágenes.
4. **Fotos reales** de Commons para personas y lugares, con rótulo. Commons limita las descargas (error 429): ir despacio, o pedírselas a Jota.
5. **Pexels y Mixkit** (licencia gratuita) solo para objetos y lugares genéricos. Último recurso: "no parece un video de Whiplash".

En archive.org, si `/download/` queda bloqueado, usar `https://archive.org/cors/<item>/<archivo>`.

No usar copias piratas de la película.

## 6. Tipografía: Archivo, la letra del canal

Aprobada en *El cisne negro*. Es la letra fija de los videos largos: gruesa, ancha y moderna. Es variable, así que **cambia un poco con cada película sin dejar de ser la misma**. Está en `assets/fonts/Archivo.ttf` (licencia OFL).

| Uso | Peso | Ancho | Tamaño (1080p) |
|---|---|---|---|
| Palabras sobre la imagen | 900 | 118 | 170–210 px, línea base en 965 |
| Título de tarjeta | 900 | 118 | 190–330 px |
| Número de sección | 900 | 118 | 100 px, color de acento |
| Rótulo: nombre | 800 | 118 | 50 px |
| Rótulo: detalle | 500 | 100 | 30 px, gris claro |

**Qué puede cambiar por película:** ancho entre 100 y 125, peso entre 800 y 900, espacio entre letras y una textura leve.
**Qué no cambia:** la familia Archivo, las mayúsculas en frases grandes, el blanco como color base y un solo color de acento.
**Prohibido:** serifas finas de revista (Bodoni le pareció "espantosa").

**Cómo entra el texto**

- Palabra por palabra, sincronizada con la voz, subiendo desde una máscara en 0,2 s.
- De 1 a 4 palabras. La clave, en color de acento.
- Escribir solo lo que suma: preguntas, remates, fechas, cifras y nombres. Nunca lo que ya se ve o se oye igual.
- Al menos 1,3 s en pantalla; 2 s si tiene dos líneas.
- Rótulo de personas: abajo a la izquierda, caja oscura y barra de acento. Uno por persona, la primera vez.
- Los años y números dichos completos se escriben completos y se oyen completos ("1984", "10191").
- Ninguna tarjeta parte vacía.

El cierre de marca usa **Inter** y no se toca. Las miniaturas usan **Anton** y Bebas Neue.

## 7. Color: cambia con cada película

Cada película tiene cuatro colores: fondo, texto, acento y apoyo. Salen **de la propia película**. El acento cubre poco: una palabra, una barra, un número.

| Película o tono | Fondo | Texto | Acento | Apoyo |
|---|---|---|---|---|
| *El pianista* | negro cálido | crema | ámbar tenue | gris sepia |
| *Whiplash* | negro | blanco | ámbar | rojo |
| *El cisne negro* | `#221F24` | `#FFFFFF` | `#E21828` | `#BEBAB4` |
| *Dune* | `#17110B` | `#F6EBD6` | `#F08A2C` | `#3E8EDE` |
| Terror | `#0E1412` | `#EEF2EC` | `#B7E03A` | `#6E7F78` |
| Romance o nostalgia | `#2A1622` | `#FFF1E8` | `#FF7A8A` | `#E8B66B` |
| Ciencia ficción fría | `#0B1420` | `#EAF4FF` | `#37D0E6` | `#7C93AD` |

- En el código: `BL` (texto), `RO` (acento) y `fondo()` en `scripts/video.py`; `G` es el apoyo.
- El color puede avanzar con la historia: *El pianista* usa monocromo cálido en la historia real y color en la película.
- El texto siempre se lee: blanco o crema sobre imagen, con sombra. Probar el acento sobre un plano claro y uno oscuro.

## 8. Marca

- **Logo**: después del gancho (`scripts/logo.py`).
- **"Joyitas del cine"**: logo y botones de **like y suscribir** que se aprietan con un clic suave. Nunca imágenes de cine antiguo ni en blanco y negro.
- **"Rebobinemos" es fijo en todos los videos** (aprobado por Jota en Dune: "está perfecto, me encantó"). Dura unos 3 segundos y siempre lleva el mismo efecto de VHS: clac del botón, 5 o 6 escenas ya vistas corriendo hacia atrás, franjas de ruido, "◀◀ REW", contador en reversa, motor de cinta con el audio del propio video al revés, y clac final. Solo cambian las escenas y el color de la palabra. Código: `rebobina()` en `dune/scripts/video.py` y `rebobinado()` en `dune/scripts/sonido.py`.
- **Cierre obligatorio e idéntico en todos los videos** (`scripts/marca.py`, `scripts/groove.py`): la música se frena como cassette, entra el groove de la marca, "AHORA TE TOCA A TI", pregunta, cassettes, suscribirse, repisa y pantalla final con dos recuadros para otros videos. Solo cambian la pregunta, el comentario y el nombre en la repisa.

## 9. Voz

- Quitar tomas malas y dejar la última buena. Ojo con las repetidas que la transcripción esconde y con lo que Jota descarta hablando ("no, eso no va").
- Pausas de 0,4 s como máximo, más los silencios narrativos puestos a propósito (`_G` en `plan.py`). Una pausa **nunca** cae dentro de una palabra (`snap()` la lleva al silencio más cercano).
- Quitar respiraciones entre frases, suspiros, tos, saliva y frases que parten y se abandonan (`CORTES` en `plan.py`). No cortar los finales suaves.
- Revisar **cada corte** contra el audio original: un corte mal puesto se comió el "noventa y uno" de "10191".
- **Censura suave de la violencia, porque YouTube la penaliza:** en "mata", "muere", "muerte", "matar" y parecidas, un pitido corto y bajo (900 Hz, unos 25 dB abajo) tapa solo la vocal. En pantalla se escribe con asterisco: `LO M*TA`, `MU*RE`. Lista `CENSURA` en `video.py`.
- Prohibido limpiar con IA, loudnorm dinámico y agregar "aire" o ruido: suena a radio antigua.
- Permitido: EQ fija, ganancia fija, limitador; WPE (`dereverb.py`) si la sala tiene eco.
- Mezcla final a unos −15 LUFS. **Transcribir la mezcla completa antes de entregar.**
- Tomas de Jota a cámara: preguntarle antes de contar con ellas. Solo mirando a cámara, 5 s como máximo.

## 10. Música y sonido

- **Todo el video sigue la línea de la música de la intro**: mismo autor o mismo disco, el mismo mundo. Dentro de esa línea la pista cambia por sección, porque una sola todo el video le resulta monótona. El cierre lleva siempre la música de la marca.
- **Antes de montar, mandarle a Jota 3 o 4 opciones cortas** (20 a 30 s, con su voz encima) y que él elija. En Dune no se hizo y la música no lo convenció.
- Música con carácter, a tono con la película. **Prohibido** lo genérico y los **tambores repetitivos** que desconcentran.
- Música real con licencia CC (Jamendo vía archive.org). El crédito va en la descripción.
- Paso de una pista a otra con cruce de 1 segundo, y todas al mismo volumen.
- **Gancho: lo más fuerte del video.** Música a unos 15 dB bajo la voz y golpes graves en los remates. **El resto, 21 a 25 dB abajo.** El cierre, unos 12.
- 2 a 5 cortes de música en seco en remates. Nunca silencio digital total.
- Volumen final: −15 a −16 LUFS y pico bajo −1,5 dB.
- Revisar que la música no traiga lluvia, viento ni truenos.
- Textos: clic suave. Fotos: clic de cámara suave. Dinero: caja registradora suave. Cambio de sección: riser sutil.
- Fuera: platillos, golpes fuertes, vidrio quebrándose y efectos gratuitos.

## 11. Control antes de entregar

- [ ] Cada frase muestra lo que nombra.
- [ ] `python3 scripts/medir.py`: video 45 % o más, tarjeta solo texto 5 % o menos.
- [ ] `python3 scripts/video.py --chequeo`: sin clips repetidos ni demasiado lentos.
- [ ] Cuadros de todo el video mirados a ojo (`--ver`): sin la misma foto en dos archivos, sin medio cuadro vacío.
- [ ] Sin cuadros sueltos de otro plano dentro de un clip.
- [ ] Cada rostro con nombre, ampliado: es esa persona y está dentro del cuadro.
- [ ] Mezcla completa transcrita y escuchada entre palabras.
- [ ] `micro.py`, `fundidos.py` y `repetidos.py` sobre el video terminado: sin microfragmentos, negros ni planos repetidos.
- [ ] Ningún clip con botones o textos ajenos quemados.
- [ ] Palabras de violencia censuradas en voz y texto.
- [ ] Están "joyitas del cine" con like y suscribir, "Rebobinemos" con VHS y "Para llevar".
- [ ] La música sigue la línea de la intro y no tiene tambor repetitivo.
- [ ] Cierre de marca intacto.
- [ ] El archivo final se revisa entero: 2560×1440, duración correcta y sin errores.
- [ ] `creditos.md` al día.

## 12. Entregables

1. **Video en 2K** (2560×1440, 30 fps, H.265): YouTube lo comprime mejor que el 1080p. Se monta en 1080p y se exporta con `dune/scripts/exportar_2k.sh`. El chat acepta hasta 400 MiB y el conector de Drive solo 7 MB: si se pasa, recomprimir los tramos más pesados con crf 21,7 y audio a 256k.
2. **Miniatura**, 3 opciones (1280×720). Fotograma oscuro a pantalla completa, sombra al lado del texto, dos líneas grandes en Anton con borde negro (la primera blanca, la segunda roja), bajada chica en ámbar y logo abajo a la derecha. La cara y los ojos quedan despejados. Sin bloques de color ni fondos claros. Una pregunta que parezca demasiado buena para ser real **y que el video responda**. Ejemplos: "¿GANÓ EL OSCAR SIN BAILAR?", "¿Y SI EL HÉROE ES EL VILLANO?".
3. **Título**, 3 opciones, cada una a juego con su miniatura. Máximo 60 caracteres. **El título nunca repite el texto de la miniatura:** la miniatura abre la duda y el título suma algo nuevo (Dune: miniatura "¿Y si el héroe es el villano?", título "Dune 1 y 2 explicadas: 6 pistas que se te pasaron").
4. **Página de publicación** en HTML para copiar y pegar (`scripts/publicacion.py`), con este orden en la descripción:
   1. Gancho en dos líneas y de qué trata el video.
   2. Aviso de spoilers con el minuto exacto.
   3. Capítulos (el primero en 0:00).
   4. Preguntas para comentar.
   5. **Para llevar**.
   6. Suscríbete.
   7. Créditos: música con autor y licencia, citas y archivo.
   8. Hashtags, 5 o 6.

   Aparte: etiquetas, comentario fijado con pregunta y "Para llevar", y lista de lo que falta revisar.

5. **Short** en 3D N64 que lleve al video largo (sección 13).

**Para publicar**

1. Subir como **No listado**. Esperar la opción 1440p y ver si aparece un reclamo de derechos.
2. Revisar ese día que la plataforma siga teniendo la película en Chile y México.
3. Poner dos videos **ya publicados** en los recuadros de la pantalla final.
4. Hacerlo público y fijar el comentario. El Short va después, con el largo como "Video relacionado".
5. Si dos videos están listos, sale primero el que se vence (estreno en cines, aniversario, premio).

## 13. El Short que lleva al largo

- Orden: guion → texto para ElevenLabs → Jota manda el audio → video con **un solo render**. Nada de escenas ni pruebas antes de tener la voz.
- Texto para ElevenLabs: modelo Eleven v3, voz David, en un solo bloque, con etiquetas de tono en inglés (`[whispers]`, `[pause]`), números en palabras y nombres escritos como se pronuncian.
- Estilo Nintendo 64, con los personajes en la caricatura de *Up*. Reconocibles por silueta y ropa, sin la cara de los actores. Ni cajas tipo Roblox, ni estilo Wii, ni demasiado oscuro ni demasiado tierno.
- Partes: gancho de orden o de objeto (6 palabras máx.), giro a los 8–12 s, imagen grande antes de la mitad, "Esto es Videoclub 64: joyitas del cine. Sígueme", llamado al video largo, dónde verla, y final que empalma con el inicio.
- De 40 a 50 s; hasta 60 si lleva al largo. No cuenta el final.
- Modelos: `reels-cine/videos/2026-12-31-cisne-negro-teaser/` y `2026-12-30-dune-teaser/`.

## 14. Empezar una película nueva (técnico)

1. Copiar `dune/` a `<pelicula>/`. Conservar `scripts/`, `assets/fonts` y `assets/marca`; vaciar el resto.
2. Reescribir lo propio de cada película: `cortes.py`, `plan.py`, `fuentes.py`, `guion.py` y `resto_1.py` a `resto_5.py` (qué se ve en cada frase), y en `video.py` `SEC` (música), `CENSURA`, `RECORTE` y las escenas de `rebobina()`, y la pregunta y la repisa en `marca.py`.
3. Colores y ancho de letra: secciones 6 y 7.

| Paso | Archivo |
|---|---|
| Transcribir | `transcribir.py` (faster-whisper medium) |
| Editar la voz | `cortes.py` → `voz.py` |
| Pausas y cortes finos | `plan.py` |
| Qué se ve en cada segundo | `guion.py`, `resto_1.py` a `resto_5.py`, `video.py` |
| Mirar momentos sueltos | `video.py --ver salida.jpg seg seg…` |
| Elegir planos de un clip | `cuadros.py salida.jpg archivo:seg …` |
| Medir la mezcla de imagen | `medir.py` |
| Sonido | `video.py --audio` (usa `sonido.py`) |
| Render | `video.py --tramo i n`, en 4 procesos; luego unir con `render/mix.wav` |
| Salida en 2K | `exportar_2k.sh salida.mp4 20` |
| Miniaturas y textos | `miniatura.py`, `publicacion.py` |

- Tipos de plano: `f` = clip, `s` = foto, `c` = tarjeta especial, `X` = tarjeta de texto. `tx` = palabras sobre la imagen, `cap` y `sub` = rótulo.
- Si cambia un tramo, se renderizan solo los tramos afectados.

## 15. Licencias, git y archivos

- `creditos.md`: tráiler y fotogramas como cita para comentario; Commons con autor y licencia leídos en la página del archivo; música CC con atribución. Lo dudoso, **REVISAR LICENCIA**.
- **No se suben a git** la voz de Jota, los mp4, las imágenes de la película ni `assets/video/`. Sí scripts, json y créditos.
- El contenedor se borra: lo que no se entrega o no está en git, se pierde. Mandar siempre el video final a Jota.
- Commit y push solo a la rama de trabajo de la sesión.

## 16. Estado

- **El cisne negro**: video largo, miniatura A y Short entregados y aprobados. Falta publicar. `cisne_negro/`.
- **Whiplash**: preview v9 aprobada el 24-12-2026. En esa fecha faltaban el render final y las fotos de Commons pendientes (Parker 1947, Miles Teller 2014, Chazelle). Está en la rama `claude/adoring-darwin-18a8tx`.
- **Dune 1 y 2**: video largo en 2K, 3 miniaturas y textos entregados el 28-12-2026. Se recomendó publicarlo antes que *El cisne negro*, porque la tercera está en cines. Short entregado el 29-12-2026 (`reels-cine/videos/2026-12-30-dune-teaser/`), versión 2, con personajes originales: Ilán, Nur y la Manta de piedra; falta el visto bueno de Jota. `dune/`.
