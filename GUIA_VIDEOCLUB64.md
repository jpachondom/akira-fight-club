# Guía Videoclub 64 — videos largos de películas

Canal de YouTube **Videoclub 64** (@videoclub64), de Jota (Santiago de Chile). Público: Chile y México.
Esta guía junta todo lo aprendido con *El pianista* (`pianista/`) y *Whiplash* (`whiplash/`, la plantilla más completa). Úsala para que cada película nueva salga igual de bien desde el primer preview.

---

## 1. Cómo empezar una película nueva

1. **Elegir la película.**
   - Verifica la plataforma en Chile **y** en México. Usa eCartelera y WebSearch; JustWatch está bloqueado.
   - Si no hay una fuente concreta para los dos países, no se recomienda.
2. **Copiar la carpeta.** Copia `whiplash/` a `<pelicula>/` y conserva `scripts/`, `assets/fonts`, `marca.py` y `logo.py`.
3. **Recibir el material de Jota.** Normalmente graba la voz (en bruto, con tomas repetidas) y a veces video a cámara.
   - Si el archivo es pesado, lo sube a Google Drive. Bájalo con enlace público temporal (`drive.usercontent.google.com`).
   - Después recuérdale volver a poner el archivo en "Restringido".
4. **Pedir lo que falte** en una lista corta, de 5 cosas como máximo.
5. **Primero, un preview de 1 minuto** (el primero del video). Solo cuando Jota aprueba el estilo se monta el resto. Así no se gasta de más.
6. **Hacer previews a crf 30** hasta que Jota apruebe. Después va el render final en 1080p y, al final, los entregables.

## 2. Estructura del video (unos 5–6 min)

En este orden, sin índice:

1. **Gancho.** Un dato fuerte y una promesa ("al final te digo por qué").
2. **Qué es.** La película aparece temprano.
3. **Dónde verla.** Tarjeta "PRIME VIDEO · CANAL SONY ONE" o la que corresponda, sin nombrar países, con "*VERIFICA EN TU PAÍS" abajo. Luego viene el logo del canal: cuando Jota dice "joyitas del cine" queda el logo de Videoclub 64 con "SUSCRÍBETE · DALE LIKE".
4. **La historia detrás.**
5. **Spoilers.** Con aviso.
6. **7 datos.** El último paga la promesa del gancho.
7. **Cierre de marca.** Exactamente como en `pianista/scripts/parte4.py`, extraído a `marca.py`: pregunta a la audiencia, comentarios, suscripción y pantalla final de unos 15 s. Es obligatorio y no cambia de una película a otra: la música se frena como un cassette, entra el groove de la marca (`groove.py`) y salen la pregunta, los cassettes, suscribirse, la repisa y los dos recuadros para otros videos, con la misma tipografía (Inter). Solo cambian la pregunta, el comentario y el nombre en la repisa.

## 3. Voz de Jota (lo más delicado)

- **Edición.**
  - Saca las tomas malas y deja la última toma buena.
  - Sin muletillas repetidas ("bueno…", "voy de nuevo").
  - Pausas de 0,4 s como máximo, más los silencios narrativos que se agregan a propósito (`GAPS` en `render.py`).
  - Usa `scripts/editar_voz.py` y revisa con **faster-whisper medium** palabra por palabra.
- **Tropiezos.** Whisper no los ve, así que hay que mirar la envolvente de energía. Ejemplo: en Whiplash había un "Da…" abortado antes de "Damien Chazelle"; se quitó con `CUTV` en `render.py`.
- **Procesamiento.** Prohibido usar limpieza con IA y loudnorm dinámico sobre su voz. Se permite esto, todo procesamiento clásico:
  - quitar eco con **WPE** (`scripts/dereverb.py`, predicción lineal, taps 60, delay 3);
  - EQ fija (−3,5 dB en 350 Hz, +2 dB en 4 kHz);
  - expansor suave;
  - ganancia fija y limitador.
- **Mezcla final.** Unos −15/−16 LUFS, con ganancia fija medida con ebur128 y `alimiter` en 0.79.
- **Lecciones de Whiplash.**
  - Una pausa narrativa **nunca** puede caer dentro de una palabra. Pon el gap después del final real de la palabra (mira el `end` de Whisper y la energía). Si no, suena "a la cabez… a".
  - Las finales de palabra suaves se las come el expansor; en ese tramo usa la voz sin expansor.
  - Nunca dejes silencio digital total. Si un corte de música coincide con una pausa de la voz, suena a que "se corta el video".
- **Antes de entregar,** transcribe la mezcla final completa con Whisper.
- **Tomas a cámara de Jota.**
  - Solo donde mira a cámara, la mejor de las repetidas, de 5 s como máximo y 5–6 apariciones en total.
  - Se le entregan aparte, cortadas y con el audio arreglado.
  - En Whiplash al final no se usaron porque no le gustó cómo quedó el fondo editado. Pregúntale antes de contar con ellas.

## 4. Imagen

### REGLA N.º 1, INNEGOCIABLE: lo que se dice es lo que se ve

Jota rechazó el preview 1 de *El cisne negro* por romperla: hablaba del Oscar y no salía ningún Oscar; hablaba del Festival de Venecia y salía una foto del director. **No puede volver a pasar.**

- **Oscar** → el Oscar, esa noche, esa persona con la estatuilla. **Festival de Venecia** → Venecia, ese festival, ese año. **Una persona** → esa persona. **Un titular o una declaración** → el titular real o la entrevista real. **Un lugar u objeto** → ese lugar u objeto.
- **Prohibido el relleno:** ninguna foto "parecida", de otra ocasión o de otra persona para tapar un hueco. Tampoco inventar imágenes.
- **Si falta la imagen exacta**, en este orden: buscarla; pedírsela a Jota; y si no aparece, una tarjeta de texto. Nunca otra foto.
- **Siempre con video real:** tráiler, entrevistas, alfombra roja, detrás de cámaras. Un preview hecho solo con fotos no se entrega.
- **Antes de renderizar**, tabla frase por frase "se dice / se ve". Si una fila no calza, no se renderiza.
- **Dónde hay video:** archive.org (entrevistas de Charlie Rose, que a veces incluyen el tráiler completo; LifeMinute para alfombras rojas; canales de danza, música, etc.) y Commons. No usar copias piratas de la película.
- **Tipografía:** nada de letras de revista con serifa fina (Bodoni le pareció "espantosa"). Letra gruesa, moderna y con impacto.

### Reglas generales

- 1920×1080 a 30 fps. Pantalla quieta: sin temblor, sin zoom de golpe y sin destellos. Las fotos llevan zoom lento de 2,5 %.
- Un plano cada 2–4 s, con imágenes **literales** de lo que se dice.
  - **Ritmo (El cisne negro, 27-12-2026):** con ~1 s por plano parejo en todo el minuto, Jota sintió que las imágenes iban "muy rápido". Gancho 1,5–2 s; historia 2–3 s o más, con un plano claro por idea. Fuera los planos de paso de medio segundo. Dinamismo es contraste de ritmo, no cortar siempre rápido.
  - Si un clip es corto, buscar primero una toma más larga; cámara lenta solo hasta ~0,75×.
- **Nunca repetir** una foto o un clip. `chequeo()` en el motor lo verifica.
- **Prioridad del material.** Lo más importante: "que parezca un video de LA película", no una historia contada con imágenes genéricas.
  1. **Clips del tráiler oficial**, de 3 s como máximo y sin su audio. Jota manda una grabación de pantalla; YouTube no se puede bajar.
     - Detecta los cortes del tráiler por diferencia de cuadros.
     - Evita las tarjetas de críticos y los laureles.
     - Revisa que no haya tirones de la grabación (cuadros congelados).
  2. **Fotogramas de TMDB** (image.tmdb.org; la lista de imágenes sale de la página web de themoviedb.org).
  3. **Fotos reales de Commons** de las personas nombradas, cada vez que se nombran: director, actores, personas históricas. Llevan rótulo con el nombre.
     - Commons bloquea a menudo la IP del servidor (429, "robot policy"). Usa un User-Agent identificado y pausas largas.
     - Si no baja, pídele a Jota que las baje desde su navegador y te pase los nombres exactos de los archivos.
  4. **Stock de Mixkit**, solo la licencia Free y como último recurso. Jota lo rechazó: "no parece un video de Whiplash".
- **Tarjetas de texto.**
  - Poco texto, pero las preguntas retóricas clave van escritas en grande (por ejemplo "¿ES UN FINAL FELIZ?").
  - Las palabras clave entran de golpe (SLAMS).
  - Si se menciona otra película (por ejemplo La La Land), su tarjeta lleva una foto de esa película de fondo.
- **Estilo propio para cada película.** No copies el look anterior.
  - El estilo Nintendo 64 es solo para los Shorts. Los videos largos no llevan 3D.
  - *El pianista*: solemne, monocromo cálido en la historia real y color en la película.
  - *Whiplash*: rudo y con energía, Anton y Bebas Neue, negro, ámbar y rojo, cortes al golpe.

## 5. Sonido

- La música va **muy por debajo** de la voz, unos 23–25 dB abajo, con ducking. Si se nota que compite, está fuerte.
- Música **real con licencia CC** (Jamendo vía archive.org). Cambia de pista según la sección (arco narrativo); usar una sola música todo el video le resulta monótono.
- **Cortes de música en seco** en 2–3 remates (por ejemplo "…te la cuenta… mal."), y luego la música sigue. A Jota le encanta. Revisa que el corte no deje silencio total.
- **Textos que entran:** claqueta suave, a unos −21 dB. **Premios:** también claqueta; un "chime" le pareció ridículo. **Presupuesto o plata:** caja registradora suave.
- Clic de cámara suave en las fotos y risers sutiles en los cambios de sección.
- Nada estrepitoso: ni platillos, ni golpes de batería fuertes, ni música que desconcentre.

## 6. Licencias y créditos

- Todo queda en `<pelicula>/creditos.md`.
  - TMDB y el tráiler: como cita para comentario.
  - Commons: autor y licencia leídos en la página del archivo (`index.php?action=raw`).
  - Música CC con su atribución.
  - Lo que manda Jota se marca **REVISAR LICENCIA**.
- Nunca usar IA para falsificar material de archivo real ni a personas reales.
- Herramientas pagadas (Higgsfield, etc.) solo si Jota lo pide.

## 7. Git y archivos

- La voz de Jota y los mp4 **no se suben a git**. Se suben scripts, json y créditos.
- Commit y push solo a la rama de trabajo que indique la sesión.
- Render: `python3 scripts/render.py --chunk i 16` en 4 procesos paralelos (unos 5 min por chunk), luego concat y remux con `render/mix.wav` (`--audio`).
- Si cambia un tramo, vuelve a renderizar solo los chunks afectados.

## 8. Entregables finales

1. Video 1080p de menos de 400 MB.
2. Miniatura. Siempre con el estilo de Whiplash y El pianista: fotograma oscuro a pantalla completa, sombra, letra grande con borde negro (blanco + rojo o amarillo), bajada chica y logo abajo a la derecha. Nada de bloques de color ni fondos claros. El texto es un gancho que parece demasiado bueno para ser cierto, pero que el video cumple.
3. Título.
4. Descripción con créditos (el texto listo está al final de `creditos.md`).
5. Página de publicación con formato (HTML, no .md).
6. Short vertical.

**Control antes de entregar cualquier preview:** ¿cada frase muestra lo que nombra?, ¿hay video real y no solo fotos?, ¿ningún plano repetido?, ¿la transcripción de la mezcla está limpia?

## 8b. Lo que dicen las estadísticas (video de 5:40, primeras 48 h, 27-12-2026)

- 555 vistas, 15.000 impresiones, **1,0 % de clics**, retención media 46 % (2:39), 64 % exploración, 31 % sugeridos. México 15 %, Argentina 8 %.
- La retención cae a cerca de 70 % en los primeros 15 segundos y después queda casi plana (alrededor de 50 %) hasta la pantalla final. El cuerpo del video funciona: hay que cuidar **el gancho y la miniatura**.
- En la práctica: voz desde el primer cuadro, sin fundido ni tarjeta de título al inicio, y un cambio de imagen cada 1,5 a 2,5 s durante los primeros 15 s.
- Son datos de un solo video: usarlos como pista, no como regla.

## 9. Estado de Whiplash (24-12-2026)

- **Preview v9:** aprobada como "espectacular". Falta el render final en 1080p y los entregables.
- **Fotos de Commons pendientes.** Commons bloqueó el servidor; hoy van fotogramas de la película como reemplazo, vía `FALLBACK` en `render.py`. Si Jota las manda, se ponen en `assets/archivo/` y se re-renderizan solo esos chunks:
  - Parker: 1947, Carnegie Hall ×2, con Dizzy;
  - Miles Teller 2014;
  - Chazelle (12186671286);
  - Cooper/Chazelle/Teller;
  - Stone/Hurwitz/Chazelle;
  - calle 52.
- **Jo Jones:** licencia dudosa (**REVISAR LICENCIA**).
- **Dónde verla:** Prime Video, con canal Sony One (CL) y Sony One o Howdy (MX).

### Sonido: aprendido en El cisne negro (27-12-2026)
- **Nunca agregar ruido o "aire" artificial a la mezcla.** Jota lo escuchó como radio antigua.
- **Quitar las respiraciones** entre frases, sin cortar los finales suaves de palabra (revisar con transcripción).
- **Revisar que la música no traiga lluvia, viento ni truenos:** se confunden con respiraciones y ruido.
- **El gancho es lo más fuerte del video:** música claramente audible (unos 15 dB bajo la voz, no 22) y golpes en los remates. El resto sigue en 21-25 dB.
- **Dónde verla:** nombrar la plataforma sin limitarla a países; hay público en Chile, México, Argentina y Colombia.

### Armado del video completo: aprendido en El cisne negro (27-12-2026)
- **Ninguna tarjeta parte vacía.** Si el primer texto tarda, la tarjeta entra después y el plano anterior se alarga (`_sin_vacio` en `cisne_negro/scripts/guion_final.py`).
- **Fotos distintas de verdad:** el control automático no detecta dos archivos de la misma foto o del mismo afiche. Revisarlo a ojo en la hoja de contactos.
- **Ilustraciones nuestras** (carta, videollamada) llevan el rótulo «Ilustración».
- **Objeto real, no dibujado.** Si se nombra una puerta, una cámara o un equipo de rodaje, va una foto o un video real (Pexels, Mixkit, Commons). Jota rechazó la puerta y las cámaras dibujadas.
- **Sin planos relámpago.** Un clip no puede cruzar un corte interno del tráiler: aparecen 2 a 10 cuadros de otro plano. Antes de entregar se buscan los cortes de escena que caigan dentro de cada plano, y se corrigen todos.
- **Rostros:** cada foto con nombre se mira ampliada para confirmar que es esa persona y que no quedó fuera del encuadre.
- **Textos sobre imagen, solo los que suman:** preguntas, remates, fechas y nombres. Fuera los que repiten lo que ya se ve o se oye. Un rótulo dura al menos 1,3 s, y más si tiene dos líneas (apuntar a 2 s).
- **Oír la voz completa buscando ruidos:** suspiros, tos, saliva y frases que parten y se abandonan. Se cortan en `CORTES` (`cisne_negro/scripts/plan.py`).
- **Sin efectos de sonido gratuitos:** el vidrio quebrándose quedó fuera.
- **Al recibir la voz**, buscar tomas repetidas que la transcripción esconde y respetar lo que Jota descarta hablando («no, eso no va»).
