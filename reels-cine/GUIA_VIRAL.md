# Videoclub64 · Guía de viralidad para Shorts, Reels y TikTok (v3, dic 2026)

> **Para Claude Code. Léela COMPLETA antes de escribir un guion o tocar `escenas.js`.**
> Jerarquía de reglas, de mayor a menor:
> 1. Lo que el usuario (Jota) diga en el chat actual.
> 2. Esta guía (`reels-cine/GUIA_VIRAL.md`).
> 3. `reels-cine/MANUAL.md` (v2: identidad, entregables y motor). Esta guía lo **amplía**, no lo reemplaza: lo que no se menciona aquí se hace como dice el manual.
> 4. `.claude/skills/teaser-cine/SKILL.md` (proceso técnico: motor N64, render, QC).
>
> Las palabras **SIEMPRE**, **NUNCA** y **DEBE** son obligatorias. "Recomendado" deja margen para decidir.
> Al terminar cada video, recorre la **checklist bloqueante (sección 14)**. Si una casilla sale "no", el video no se entrega.

---

## 0. La idea en una frase

**Cada video es un tráiler contado por un amigo:** algo concreto y raro aparece en el primer cuadro. Abre una pregunta que el espectador necesita cerrar y la va respondiendo a medias cada 5–8 s, sin soltarla del todo. Corta en lo más tenso y le entrega una recompensa: *qué película es y dónde verla esta noche*. El objetivo no es "que vea el video": es que **lo mande a alguien** y que **quiera ver la película**.

Lo que mueve a las tres plataformas en 2026, en orden:
1. **Que no deslicen en los primeros 1–3 s** (gancho).
2. **Que lo vean entero, y mejor si lo repiten** (retención y loop).
3. **Que lo manden por DM o lo guarden** (envíos y guardados: "esto es para ti").
4. **Que comenten y sigan** (pregunta final y llamado a seguir a mitad).

---

## 1. Cómo funciona cada plataforma (lo que importa, dic 2026)

> Nivel de certeza: **[Oficial]** = lo dijo la plataforma o un ejecutivo. **[Consenso]** = varias fuentes independientes coinciden. **[Estimado]** = cifras de blogs o herramientas: úsalas como orientación, nunca como regla exacta.

### 1.1 YouTube Shorts
- El Short se prueba primero con un grupo chico. Si ese grupo **desliza rápido** (lo omite) o no lo ve completo, se deja de empujar. **[Consenso]**
- Las dos métricas que deciden son el **% que eligió verlo (vs. deslizó)** y el **porcentaje visto promedio**. **[Consenso]**
- Pueden durar hasta 3 min, pero el largo ideal es *el más corto que cuente la historia completa*. Para nosotros: **40–50 s**. **[Consenso]**
- Objetivos internos de Videoclub64 **[Estimado]**:
  - "Lo vieron (no deslizaron)": ≥ 70 %.
  - Porcentaje visto promedio: ≥ 70 % en un video de 45 s.
  - Si baja de 50 %, el gancho o el giro fallaron.
- El **título** sí cuenta (aparece en búsqueda y en la página del Short): DEBE ser el gancho, no "Película (año)".
- Datos propios: el gancho fuerte dio **1.039** (El resplandor) y **624** (La inmensidad de la noche) vistas. El gancho vago dio **16** (Alien).

### 1.2 Instagram Reels
- Mosseri (ene 2025) nombró las tres señales principales: **tiempo de visualización**, **"me gusta" por alcance** y **envíos por alcance** (compartidos por DM). **[Oficial]**
- Para gente que no te sigue (que es casi todo el alcance de un canal nuevo), pesan más los **envíos** que los "me gusta". **[Consenso]**
- **Originalidad (abr 2026):** Instagram baja el alcance de lo reciclado y de los videos con **marca de agua de otra app** (TikTok, CapCut). Además evalúa la cuenta completa por mes. **[Oficial/Consenso]**
  - NUNCA subas el archivo descargado de TikTok.
  - SIEMPRE sube el `principal.mp4` limpio.
- **Reels de prueba (Trial Reels):** se muestran solo a gente que no te sigue. Úsalos para probar un gancho alternativo (`variante_H2.mp4`) sin quemar el principal.
- El guardado es la señal natural de "lo veo después". En dic 2026 nuestras películas poco conocidas tuvieron **3,4 % de guardados**. El público usa el canal **como lista de recomendaciones**: refuerza eso ("guárdala para el finde").
- Datos propios: los 3 reels que partían con tarjeta de título tuvieron **34–45 % de omisión** y **13–19 s** de promedio en ~70 s. → **NUNCA partir con tarjeta de título.**

### 1.3 TikTok
- Prueba en tandas (primero unos cientos de personas). Si la **tasa de finalización** y las **revisualizaciones** son buenas, pasa a la siguiente tanda. **[Consenso]**
- Finalización: ~70 % se cita como umbral para que crezca. **[Estimado]**
- Revisualización: un video que hace loop limpio gana. **[Consenso]**
- **TikTok es un buscador.** Indexa el texto en pantalla (OCR), la voz (transcripción automática), la descripción y los hashtags. **[Consenso]** Por eso:
  - La voz DEBE decir en voz alta al menos una palabra buscable de la premisa: *"astronauta"*, *"hotel"*, *"secta"*, *"fantasma"*, *"isla"*.
  - La descripción DEBE tener: película + "película recomendada" + plataforma.
- Algunos guías dicen que TikTok lee mejor el texto creado en la app. **Recomendado:** además del texto quemado en el video, agrega en la app 1 texto corto e invisible al final o una "nota" con la palabra clave principal. Es opcional, no lo hagas si el usuario no lo quiere.
- Subir de forma nativa (desde la app o el escritorio de TikTok), con el archivo limpio.

### 1.4 Etiquetas de IA (las tres plataformas)
- La regla obligatoria aplica a contenido **realista** que pueda confundirse con algo real. Nuestro 3D N64 claramente no lo es.
- La **voz sintética (ElevenLabs)** sí entra en la zona gris.
  - **Regla:** si la plataforma pregunta al subir ("¿contenido alterado o sintético?" en YouTube; "contenido generado por IA" en TikTok e Instagram), contesta **sí cuando la voz es sintética**.
  - Las tres dicen que la etiqueta no reduce el alcance. Ocultarla sí puede costar el video.
  - Recuérdaselo al usuario en las notas de publicación.

### 1.5 Tabla rápida: qué optimizar en cada red

| | YouTube Shorts | Instagram Reels | TikTok |
|---|---|---|---|
| Métrica rey | % que no deslizó + % visto | Tiempo visto + **envíos** | Finalización + revisualización |
| Dónde gana el texto | **Título** | Primera línea del caption | Texto en pantalla + voz + descripción (búsqueda) |
| Prueba de ganchos | Cambiar en el siguiente video | **Reels de prueba** | Repost con otro gancho a los 7 días si murió |
| Cuidado con | Gancho vago | Marcas de agua de otra app | Descripción sin palabras clave |
| Llamado extra | Comentario fijado | "Guárdala / mándasela a…" | Pregunta polémica suave para comentarios |

---

## 2. Qué le interesa a la gente del contenido de cine (y qué hacemos con eso)

Lo que más funciona en FilmTok, Reels y Shorts de cine en 2026, y cómo lo usa Videoclub64:

| Lo que funciona | Por qué engancha | Uso en Videoclub64 |
|---|---|---|
| **"La película que nadie vio"** / joyitas poco conocidas | Sensación de descubrimiento y de ser el primero; se manda a amigos | **Nuestro núcleo.** Línea editorial: joyas poco conocidas, nada de ganadoras del Oscar a Mejor Película ni grandes taquillazos (salvo que el usuario la pida). |
| **Premisa imposible contada en 1 frase** ("Te pagan por estar solo en un hotel vacío") | Brecha de curiosidad inmediata: ¿y qué pasa? | Gancho de situación. |
| **Objeto o detalle raro** ("¿Quién tira estos libros?") | El cerebro necesita resolver la anomalía | Gancho de objeto (variable que se probó en Interestelar). |
| **Regla o prohibición** ("No entres a la habitación 237") | Quieres saber qué pasa si se rompe | Gancho de orden. |
| **"Dónde verla esta noche"** | Utilidad: resuelve el "¿qué veo hoy?" | Placa de recompensa + caption (siempre con la plataforma en Chile). |
| **"¿Tú qué harías?"** | Comentarios fáciles; identificación con el personaje | **Solo como pregunta de cierre.** El usuario descartó el formato DILEMA como estructura. |
| **Recaps completos con final** | Mucha retención, pero... | ❌ **NO.** El usuario lo rechazó: explicar el final mata las ganas de verla. |
| **Curiosidades del rodaje / del autor** | Funciona en otros canales | ❌ **NO** como ángulo principal: "no tiene que ver con la película". Como mucho, 1 dato de 3 s si suma a la premisa. |
| **Listas "Top 5"** | Muy comunes en canales hispanos | No es nuestro formato. Solo si el usuario lo pide; cada película de la lista necesitaría su propio gancho visual. |

**Qué hace que la gente se quede pegada (psicología aplicada):**
1. **Brecha de curiosidad:** el gancho plantea una pregunta concreta que el video promete responder ("¿quién?", "¿por qué?", "¿qué hay dentro?").
2. **Lazos abiertos en cadena:** antes de cerrar una pregunta, abre otra ("…pero lo peor no era eso"). Nunca hay un momento en que el espectador "ya sepa todo".
3. **Lo concreto le gana a lo abstracto:** "1 hora = 7 años en la Tierra" engancha más que "el tiempo pasa distinto". Números, objetos, lugares, nombres de cosas.
4. **Lo que está en juego:** quién pierde qué ("tiene que dejar a sus hijos… quizás para siempre").
5. **Ruptura de patrón cada 5–8 s:** algo cambia (plano, zoom, sonido, texto, revelación) para "volver a enganchar".
6. **Recompensa:** al final el espectador gana algo, una recomendación con nombre y dónde verla. Por eso guarda y manda.
7. **Identidad:** "esto es para gente que descubre joyitas" → seguir el canal es parte de esa identidad.

---

## 3. Anatomía segundo a segundo (estructura obligatoria, 40–50 s)

> Duración objetivo: **42–48 s**. Hasta **50 s** máximo. Si el guion no cabe, se corta historia, NUNCA el gancho, el giro ni la recompensa.

| Tiempo | Bloque | Qué DEBE pasar | Audio |
|---|---|---|---|
| **0,0 s (cuadro 1)** | Primer cuadro | Ya hay **movimiento** (algo cae, gira, se abre, la cámara empuja). El objeto o personaje principal es **grande y está iluminado**. El texto del gancho **ya está en pantalla** (no aparece con animación lenta). Es la portada. | Golpe sonoro (`impact`) en 0,0–0,2 s; la voz arranca ≤ 0,3 s. |
| **0–3 s** | GANCHO | Una sola idea. Texto en pantalla ≤ 6 palabras, MAYÚSCULAS. La voz dice el gancho completo (≤ 12 palabras). Sin nombre de película, sin canal, sin saludo. | Voz + golpe; nada de música suave que "arranca". |
| **3–8 s** | Respuesta a medias | Responde una parte de la pregunta y **abre otra**. Primer cambio de plano ≤ 3 s. | `whoosh` en el cambio. |
| **8–12 s** | GIRO | Dato que sorprende o escala: "Pero no era un fantasma…", "Y lo peor no era eso…". Punch-in en la palabra fuerte. Aquí está la **segunda gran caída** de público: el giro DEBE ser lo mejor de la premisa. | **Sting** fuerte (`riser` → `impact`). |
| **12–17 s** | Placa chica + historia | Placa pequeña: PELÍCULA (AÑO) · PLATAFORMA (solo `sello`, 2–3 s). Contexto de lo que está en juego. | Cama musical bajita. |
| **17–20 s** | MOMENTO WOW | La imagen más espectacular del video (escala, revelación, susto). DEBE estar antes de la mitad. | Sube la música en la pausa. |
| **20–23 s** | LLAMADO A SEGUIR | "Esto es Videoclub64: joyitas del cine. Sígueme." (máx. 3 s; se pega a la historia, no la corta). Visual: el plano sigue en movimiento con la acción de la película, NO un cartel aparte. | Voz clara, sin música alta. |
| **23–40 s** | Historia en escalada | 2–3 momentos de tensión del primer acto. Cada uno termina en una frase corta tipo golpe. Re-gancho a los ~30 s ("Y ahí se da cuenta de algo…"). | SFX en cada golpe. |
| ~~40–43 s~~ | ~~[OPINIÓN JOTA]~~ | **Eliminado (dic 2026):** Jota no quiere ponerla y cree que al público no le interesa. No se deja espacio: el cierre va justo después de la historia. | — |
| **43–46 s** | CIERRE | Pregunta que se responde fácil en comentarios ("¿Tú te habrías ido?") **o** "Guárdala para el finde". Corta en suspenso: NUNCA un resumen. | Música baja hasta silencio corto. |
| **46–47 s** | Placa final + LOOP | "Videoclub64" (≤ 1 s) sobre el **mismo encuadre del cuadro 1**, para que al repetirse empalme sin corte. | El último sonido empalma con el golpe del inicio. |

**Reglas de ritmo:**
- Cambio de plano o de encuadre cada **2–3 s**. Nada queda fijo más de 3 s: si un plano dura más, la cámara se mueve (empuje lento, paneo, órbita).
- La voz **no tiene silencios de más de 1 s**, salvo **una** pausa dramática a negro (máx. 0,8 s) antes del giro o del cierre.
- Ritmo ≠ frenético. El usuario se quejó de algo "muy rápido, sin ritmo" y también de algo lento. El equilibrio aprobado (Interestelar v2): voz cercana a ~2,6–3 palabras por segundo, planos de 2–4 s con movimiento constante y acciones que pasan *dentro* del plano.

---

## 4. Biblioteca de ganchos

### 4.1 Las 8 fórmulas aprobadas

| # | Mecanismo | Plantilla (texto en pantalla / voz) | Ejemplo |
|---|---|---|---|
| G1 | **Objeto anómalo** (pregunta) | ¿QUIÉN/QUÉ + [objeto] + [acción rara]? | "¿QUIÉN TIRA ESTOS LIBROS?" (Interestelar) |
| G2 | **Orden / prohibición** | NO + [verbo] + [lugar/cosa concreta] | "NO ENTRES A LA 237" (El resplandor) |
| G3 | **Situación de trabajo/oferta imposible** | TE PAGAN POR + [algo raro] | "TE PAGAN POR ESTAR SOLO" (El resplandor) |
| G4 | **Señal / mensaje que no es lo que parece** | NO ERA UN(A) + [cosa normal] | "NO ERA UNA LLAMADA DE AUXILIO" (Alien) |
| G5 | **Invitación con trampa** | TE INVITAN A + [lugar] … y + [peligro] | "TE INVITAN A UN ASESINATO" (Glass Onion) |
| G6 | **Regla del mundo** | EN ESTE [lugar], SI [haces X], [consecuencia] | "SI HACES RUIDO, TE MATAN" |
| G7 | **Dato imposible** | [número concreto] + [consecuencia] | "1 HORA AQUÍ = 7 AÑOS EN LA TIERRA" |
| G8 | **Personaje en peligro inmediato** | [Quién] + [situación límite en presente] | "SE DESPIERTA Y TODOS SE FUERON" |

Para cada video escribe **4 ganchos (H1–H4) con 4 mecanismos distintos** de esta tabla. H1 = el más fuerte (★).
- `principal.mp4` usa H1.
- Las variantes se usan para Reels de prueba en IG o para repostear en TikTok.

### 4.2 Test del gancho: debe pasar las 7 condiciones
1. ¿Se entiende **sin sonido**, solo leyendo el texto en ≤ 1,5 s?
2. ¿Tiene ≤ 6 palabras en pantalla?
3. ¿Hay un **sustantivo concreto** (objeto, lugar, número)? "Esto te va a volar la cabeza" no cuenta: no tiene nada concreto.
4. ¿Genera una **pregunta específica** en la cabeza del espectador?
5. ¿Lo que dice el texto **se ve** en el cuadro 1?
6. ¿Evita nombrar la película, el canal y el género ("película de terror")?
7. ¿Es verdad dentro de la película, sin engañar? Un gancho mentiroso sube la omisión y baja los "me gusta".

### 4.3 Ganchos PROHIBIDOS
- Tarjeta de título / nombre de la película al inicio.
- "Hola", "Hoy les traigo", "Película recomendada", "Si te gustan las películas de…".
- Ganchos vagos: "Esta película es increíble", "No vas a creer esto", "La mejor película que nunca viste".
  - Excepción: "CASI NADIE VIO ESTA PELÍCULA" se puede usar **solo** como texto secundario, combinado con imagen anómala.
- Spoilers o explicación del final ("ESE NO ERA EL FINAL"): rechazado por el usuario.
- Preguntas de sí/no sin tensión ("¿Te gustan los astronautas?").

---

## 5. Escritura del guion (voz)

**Reglas de estilo (todas obligatorias):**
- **Español neutro.** Sin chilenismos (el 87 % del público de YouTube no es de Chile). Tutea ("tú"), nunca "ustedes" ni "vosotros".
- **Presente narrativo:** "Un hombre llega a un hotel", no "llegó".
- Frases de **≤ 12 palabras**. Una idea por frase.
- **Palabras puente** para encadenar lazos abiertos: *pero, hasta que, y ahí, lo raro es que, el problema es que, y lo peor…*
- Al menos **2 datos concretos** (número, objeto, lugar) en todo el guion.
- Una palabra **fuerte** por frase marcada en negrita. Coincide con el punch-in y con el subtítulo en amarillo.
- Sin adjetivos de crítico ("magistral", "obra maestra") ni opiniones personales.
- **Cero spoilers más allá del primer acto** (lo que pasa en los primeros ~25–30 min). En `fuentes.md` lista "Qué se cuenta / Qué NO se cuenta".
- Habla como un amigo que te la recomienda en un carrete, no como un tráiler de cine ("En un mundo donde…" está prohibido).
- Di en voz alta al menos 1 **palabra buscable** de la premisa (para el SEO de TikTok y YouTube).
- Números escritos con palabras en la versión para ElevenLabs.

**Plantilla de guion (cópiala en `guion.md`):**

```
GANCHO (0–3 s):        [pregunta/orden concreta]
RESPUESTA A MEDIAS:    [quién + situación]… hasta que [anomalía].
GIRO (8–12 s):         Pero [no es X]: es [Y más grande]. Y [escala].
CONTEXTO:              [qué está en juego en 1 frase]
WOW (17–20 s):         [la imagen más grande de la premisa]
LLAMADO (20–23 s):     Esto es Videoclub64: joyitas del cine. Sígueme.
ESCALADA 1:            [momento de tensión] → [frase golpe]
ESCALADA 2:            [momento de tensión] → [frase golpe]
RE-GANCHO (~30 s):     Y ahí [se da cuenta / descubre] de algo…
ESCALADA 3:            [dato imposible / regla del mundo]
CIERRE:                ¿Tú [qué harías / te habrías ido / entrarías]?
LOOP:                  (vuelve al encuadre del cuadro 1)
```

---

## 6. Visual (motor N64 `estilo3d/`)

**Estilo fijo (preferencias del usuario, no negociables):**
- 3D low-poly **estilo Nintendo 64**: texturas chicas y borrosas, niebla, caras pintadas en textura, colores saturados.
- Personajes y lugares que **hagan referencia** a la película (ropa, peinado, colores, objeto icónico) sin copiarla.
- Nada de logos, pósters, clips, fotogramas ni música de la película. Sin caricaturas de actores reales.
- Sin logo de canal salvo la marca de agua "Videoclub64" chica arriba a la izquierda (`watermark`).

**Reglas de atención:**
1. **Cuadro 1 en movimiento** y con el sujeto ocupando ≥ 40 % del alto del encuadre.
2. **Contraste de sujeto:** el protagonista o el objeto está más iluminado que el fondo, con luz de borde (rim light) o un halo de niebla clara detrás. El fondo, oscuro o desenfocado por niebla.
3. **Punch-in** (`zoom: 1.10–1.15`, 4–6 cuadros de entrada) en cada palabra en negrita. Máx. 1 cada 3 s para que no canse.
4. **Personajes con reacción visible:** ojos que se abren, giro de cabeza, retroceso, mano a la boca. Nunca maniquíes quietos mientras la voz habla de ellos.
5. **Escala en el WOW:** cámara que se aleja para mostrar algo enorme, o un objeto que llena el cuadro de golpe.
6. **Negro** solo 1 vez (máx. 0,8 s), como pausa dramática antes del giro o del cierre.
7. **Composición vertical:** los personajes se ordenan en profundidad (uno delante del otro), no a lo ancho.
8. **Paleta:** el amarillo de marca (`ACCENT`) solo en textos clave. Cada película tiene **1 color dominante** propio (rojo Overlook, verde Alien, azul espacio…), para que el feed se vea variado.

**Zonas seguras 1080×1920 (para las 3 apps):**
- Arriba: 250 px libres (barra de estado y "Reels / Siguiendo").
- Abajo: **420 px libres** (usuario, caption, música). TikTok tapa más que IG.
- Derecha: **120 px libres** (botones de me gusta, comentar, compartir).
- Izquierda: 60 px.
- Todo texto importante va dentro de x ∈ [60, 960] y y ∈ [250, 1500].

---

## 7. Texto en pantalla y subtítulos

- **Gancho:** MAYÚSCULAS, ≤ 6 palabras, fuente gruesa (InterDisplay-Black), en el tercio superior-medio (y ≈ 300–700). Visible desde el cuadro 0 y durante 2,5–3 s.
- **Subtítulos (toda la voz):** grandes y al centro (`subStyle: { y: 1130, size: 92, maxWords: 3 }`), 2–3 palabras a la vez, palabra clave en amarillo con `*asteriscos*`. Sincronizados a la voz real (`voz_tiempos.js`), nunca a ojo.
- **Titulares de golpe** (`accent: true`, caja amarilla): solo 2–3 por video (gancho, giro y dato imposible).
- **Placa de película:** chica, solo `sello`: `INTERESTELAR (2014) · HBO MAX`. Aparece después del giro (12–17 s), nunca antes.
- Ningún texto debe superponerse con otro. Cuando hay titular, los subtítulos se esconden o bajan.
- Ortografía con tildes y signos de apertura (¿ ¡). Revísalo en la hoja de contacto.

---

## 8. Audio

- **Voz:** limpia, cercana, al frente, sin filtros de radio ni de época. ElevenLabs (voz "David", la del usuario) con las etiquetas de `voz_elevenlabs.md`, o la voz grabada por Jota.
- **Música:** cama original sintética, de **−18 a −22 dB bajo la voz** (ducking). Sube solo en pausas y en el WOW. Nunca música de la película.
- **SFX obligatorios:**

| Momento | SFX (`kit.py`) |
|---|---|
| 0,0 s gancho | `impact` (o el sonido del objeto: `door`, `glass`, `tick`…) |
| Cada cambio de plano grande | `whoosh` |
| Giro 8–12 s | `riser` → `impact` |
| Punch-in | `pop` suave o `tick` |
| Momento WOW | `hum` / `drone` que crece |
| Ambiente | 1 sonido de la escena (`wind`, `sea`, `party`…), bajito |

- **Silencios:** ninguno > 1 s, salvo la pausa dramática a negro.
- **Volumen final:** −14 LUFS integrado, pico real ≤ −1 dBTP:
  `ffmpeg -i in.mp4 -af loudnorm=I=-14:TP=-1:LRA=11 -c:v copy out.mp4`.
- El video DEBE funcionar **en silencio** (texto y subtítulos cuentan todo) y **con los ojos cerrados** (la voz cuenta todo).

---

## 9. El loop (revisualización)

- El último plano DEBE volver al **encuadre exacto del cuadro 1** (misma cámara y luz), un momento antes de la acción del gancho.
- La última frase empalma con la primera:
  - "¿Tú te habrías ido?" → [loop] → "¿Quién está tirando estos libros?".
- No pongas cartel de "FIN", "Gracias por ver", ni fundido largo a negro al final.
- La placa "Videoclub64" del final dura ≤ 1 s y va sobre el encuadre del loop, no sobre negro.

---

## 10. Textos de publicación (formato exacto)

Guárdalos en `caption.md`.

### YouTube Shorts
- **Título** (≤ 60 caracteres): el gancho en forma de pregunta o frase + 1 emoji al final. NUNCA "Película (año)".
  - Ej.: `¿Quién está tirando estos libros? 📚`
- **Descripción:**
  - 2 líneas de premisa (con 1 palabra buscable).
  - `🎬 Película (año) · 📺 Plataforma`.
  - `#shorts` + 2 hashtags (nombre de la película, director o género).
- **Comentario fijado:** pregunta del cierre + `Sígueme en Videoclub64 para más joyitas 🎬`.
- **Portada:** el cuadro 0 (con el texto del gancho).

### Instagram Reels
- **Línea 1** (lo único visible antes de "más"): el gancho, ≤ 60 caracteres.
- 1–2 líneas de contexto sin spoilers.
- `🎬 Película (año) · 📺 Plataforma`.
- `¿[pregunta del cierre]? 👇 Y guárdala para verla este finde.`
- `Mándasela a quien [vería esto contigo / le encanta X].` ← empuja los **envíos**, la señal más fuerte en IG.
- `Sigue a @videoclub_64 para más joyitas`.
- 3–5 hashtags de nicho, en español: `#joyitasdelcine #peliculasrecomendadas #[pelicula] #[genero]` + 1 de la plataforma si aplica (`#netflixchile`).
- **Portada:** el cuadro 0, igual que YouTube. Revisa que en la grilla 3:4 el texto no quede cortado.

### TikTok (@videoclub642)
- **Descripción** (≤ 150 caracteres, keywords al principio):
  - `[Gancho] 🎬 [Película] ([año]) en [plataforma] · película recomendada`
  - `#peliculasrecomendadas #[pelicula] #cine #[genero] #fyp`.
- Texto de portada: el mismo gancho.
- Si la plataforma lo pide: activar la etiqueta "contenido generado por IA" (voz sintética).
- Pregunta del cierre como **primer comentario propio**, para iniciar la conversación.

### Las tres
- Plataforma de streaming marcada como `⚠️ confirmar en la app el día de publicar (Chile)`.
- Una **variable de prueba** declarada ("Variable de este video: gancho G1 de objeto").

---

## 11. Publicación

- **Frecuencia:** 1 video cada 1–2 días por cuenta. Nunca 2 el mismo día. La constancia le gana al volumen.
- **Mismo video, mismo primer cuadro y misma portada** en las 3 redes, subido nativo y sin marcas de agua de otras apps.
- **Horario:** probar 2 franjas en hora de Chile durante 2 semanas, **19:00–21:00** y **12:30–14:00**, y quedarse con la mejor según las 24 h. Anota la hora en `registro.md`.
- **Primera hora:** responder todos los comentarios (con pregunta de vuelta si se puede). En TikTok, también fijar el mejor comentario.
- **Probar ganchos:**
  - IG: publicar `variante_H2.mp4` como Reel de prueba 1–2 días después del principal.
  - TikTok: si el principal murió (< 300 vistas en 48 h), repostear a los 7 días con otro gancho.
- **Una sola variable por video** (gancho, duración, hora, tipo de cierre…) para saber qué funcionó.
- Claude NUNCA publica, programa ni lanza producción automática por su cuenta: solo prepara archivos y textos cuando el usuario lo pide.

---

## 12. Medición y mejora continua

**Cuándo mirar:** 24 h (gancho) y 72 h (alcance). Revisión completa cada 5 videos; ningún cambio de fórmula antes de eso.

**Qué anotar en `registro.md`** (columnas): Fecha · Hora · Red · Película · Mecanismo de gancho (G1–G8) · Duración · Vistas 72 h · % no deslizó / ret. 3 s · % visto promedio · Revisualizaciones · Envíos · Guardados · Comentarios · Seguidores ganados · Variable probada.

**Diagnóstico (árbol de decisión):**

| Síntoma | Causa probable | Arreglo en el próximo video |
|---|---|---|
| Ret. 3 s < 60 % / mucho deslizar | Gancho vago o cuadro 1 quieto/oscuro | Otro mecanismo de la tabla 4.1; objeto más grande y con más luz; texto desde el cuadro 0 |
| Caída fuerte en 8–12 s | Giro débil o tardío | Adelantar el dato más sorprendente; sting más fuerte |
| Caída pareja todo el video | Ritmo plano | Más re-ganchos ("pero…"), punch-ins y cambios cada 2–3 s |
| Buena retención, pocos envíos y guardados | Recompensa débil | Placa "dónde verla" más clara; "Mándasela a…" en el caption |
| Muchas vistas, pocos seguidores | Llamado tardío o el canal no tiene identidad | Llamado a los 20 s; repetir "joyitas del cine"; serie reconocible |
| Muchos comentarios "¿cómo se llama?" | El nombre no se vio | La placa de película dura más (3 s) y va también en el comentario fijado |
| Bien en YouTube, mal en IG | Portada o caption | Revisar línea 1 del caption y el recorte 3:4 de la portada |

Cuando un mecanismo de gancho gane 2 veces seguidas, súbelo a "★ por defecto" en esta guía (sección 4.1) y anótalo en el registro.

---

## 13. Lo que el usuario YA rechazó (no repetir)

- ❌ Logo o marca "JP·CINE" o cualquier logo grande. Solo la marca de agua chica "Videoclub64".
- ❌ Estética 2D de figuras planas. También la PS1 ("debe ser más Nintendo 64").
- ❌ Tarjeta de título o nombre de la película al inicio.
- ❌ Formato DILEMA como estructura del video.
- ❌ Videos sobre el autor o el rodaje que "no tienen que ver con la película".
- ❌ Explicar el final o hacer spoilers ("no me llama a ver la película").
- ❌ Películas mainstream o ganadoras del Oscar a Mejor Película (salvo que él la pida).
- ❌ Ritmo frenético sin respiro, o lento sin movimiento.
- ❌ Historias "mal contadas": si la premisa no se entiende en 1 frase, se reescribe.
- ❌ Producción automática, tareas programadas o herramientas de pago (Higgsfield, etc.) sin que él lo pida.
- ❌ "Sígueme" solo al final (lo escucha ~10 %). Va a los 20–23 s.
- ❌ Espacio [OPINIÓN JOTA] (dic 2026): "no me interesa hacerla y a la gente tampoco". Ni hueco ni sugerencia.

---

## 14. Checklist BLOQUEANTE antes de entregar

Copia esto al final de `storyboard.md` y márcalo. Si hay un "no", se corrige y se vuelve a renderizar.

**Gancho**
- [ ] El cuadro 0 tiene movimiento, sujeto grande e iluminado, y el texto del gancho visible.
- [ ] El gancho pasa las 7 condiciones del test 4.2.
- [ ] Ni la película ni el canal aparecen antes de los 3 s (salvo la marca de agua chica).
- [ ] La voz arranca ≤ 0,3 s y hay golpe sonoro en 0 s.

**Estructura**
- [ ] Duración 40–50 s.
- [ ] Giro con sting entre 8 y 12 s.
- [ ] Momento WOW antes de la mitad.
- [ ] "Esto es Videoclub64: joyitas del cine. Sígueme." entre 20 y 25 s (≤ 3 s).
- [ ] Al menos 2 re-ganchos ("pero…", "y ahí…") después del giro.
- [ ] Cierre con pregunta o "guárdala", en suspenso, sin resumen.
- [ ] El último plano repite el encuadre del cuadro 1 (loop).

**Contenido**
- [ ] Cero spoilers después del primer acto (`fuentes.md` con "qué se cuenta / qué no").
- [ ] Datos verificados con fuente; plataforma en Chile marcada para confirmar.
- [ ] Español neutro, frases ≤ 12 palabras, al menos 2 datos concretos y 1 palabra buscable dicha en voz alta.

**Visual y audio**
- [ ] Ningún plano quieto más de 3 s; cambios cada 2–3 s.
- [ ] Punch-ins en las palabras fuertes (máx. 1 cada 3 s).
- [ ] Todo texto dentro de las zonas seguras (arriba 250, abajo 420, derecha 120).
- [ ] Hoja de contacto revisada: nada oscuro ilegible, nada tapado, personajes mirando al lugar correcto, tildes bien.
- [ ] Subtítulos sincronizados a la voz real.
- [ ] Ningún silencio > 1 s, salvo una pausa dramática.
- [ ] Loudness −14 LUFS / −1 dBTP.
- [ ] Sin material de la película (clips, música, póster, logo).

**Entregables**
- [ ] `principal.mp4` (H1) + `variante_H2/H3/H4.mp4` + `portada.png` (cuadro 0).
- [ ] `guion.md`, `fuentes.md`, `storyboard.md`, `caption.md` (YouTube + IG + TikTok, con el formato de la sección 10).
- [ ] Nota sobre la etiqueta de IA si la voz es sintética.
- [ ] Variable de prueba declarada.
- [ ] Fila nueva en `registro.md`.
- [ ] Commit, push y `principal.mp4` enviado al usuario.

---

## 15. Fuentes y nivel de confianza

Las plataformas publican poco sobre sus algoritmos. Casi todas las cifras de 2026 vienen de blogs y herramientas de analítica y **se contradicen entre sí**. Esta guía toma la dirección en la que todos coinciden y, ante todo, **los datos propios del canal** (sección "Datos que respaldan esto" de `MANUAL.md` y `registro.md`). Cuando los datos propios contradigan esta guía, **ganan los datos propios**: actualiza la guía y anota el cambio abajo.

- Instagram, señales nombradas por Adam Mosseri (ene 2025): watch time, likes per reach, sends per reach. Resumen en Buffer — https://buffer.com/resources/instagram-algorithms/
- Instagram, originalidad y contenido reciclado (abr 2026): https://petapixel.com/2026/04/30/new-instagram-policies-target-reposted-content/ · https://www.mediapost.com/publications/article/414773/instagram-algorithm-update-deprioritizes-unorigina.html
- YouTube Shorts, señales y benchmarks (estimados): https://metricool.com/youtube-shorts-algorithm/ · https://www.fastlane.ai/blog/youtube-shorts-algorithm-2026 · https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention · https://metricool.com/press-release-youtube-study-2026/
- TikTok, finalización, revisualización y búsqueda (estimados): https://www.socialync.io/blog/tiktok-algorithm-2026-what-works-now · https://metricool.com/tiktok-seo/ · https://blog.hootsuite.com/tiktok-seo/
- Ganchos y edición para retener: https://fluxnote.io/blog/short-form-hook-library-500-viral-videos · https://fluxnote.io/guides/faceless-channel-retention-strategies-2026
- Etiquetas de IA: https://blog.youtube/news-and-events/improving-ai-labels-viewers-creators/ · https://blog.hootsuite.com/ai-disclosure-policy-for-tiktok/ · https://www.kapwing.com/resources/when-should-you-label-videos-as-ai/
- Formatos de cine en español en TikTok (listas, "dónde verla", "joyitas"): https://www.tiktok.com/discover/peliculas-recomendadas

### Historial de cambios
- **v3.1 (2026-12-13):** se elimina [OPINIÓN JOTA] de la estructura, el guion y la checklist (pedido de Jota).
- **v3 (2026-12-11):** guía de viralidad de las 3 plataformas, biblioteca de ganchos G1–G8, TikTok (SEO y descripción), etiquetas de IA, loop, loudness, árbol de diagnóstico y checklist bloqueante. Se basa en el Manual v2.
