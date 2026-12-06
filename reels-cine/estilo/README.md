# Estilo de la cuenta — en uso: A · EXPEDIENTE (provisorio, cambiar con --style B)

Frames de prueba: `prueba_A.png`, `prueba_B.png`, `comparacion.png` (rojo = fuera de zona segura, azul = tercio medio de subtítulos).
Generador: `python3 frame_prueba.py`

| | A · EXPEDIENTE | B · SEÑAL |
|---|---|---|
| Fondo | Papel crema `#EFE6D2` con grano | Noche `#0B0D12` |
| Tinta | Negro `#141414` | Blanco hueso `#F0F0EB` |
| Acento | Amarillo marcador `#FFD400` | Verde ácido `#C6FF3D` |
| Figuras | Siluetas negras rellenas (recorte) | Línea blanca gruesa, sin relleno |
| Titulares | Inter Display Black | Inter Display Black |
| Etiquetas/sellos | JetBrains Mono ExtraBold sobre acento | igual |
| Palabra activa subtítulo | Marcador amarillo detrás | Texto en verde |

Regla de figuras: cabeza circular + cuerpo trapecio; **un rasgo por rol en color de acento** (escritor = lápiz en la oreja, mesero = bandeja, gerente = corbata, niño = escala 0,6).
Fuentes en `fonts/` (licencia OFL).

## Componentes (estilo/kit.py)
`figura()` roles: escritor, gerente, mesero, esposa · `hotel()` · `nieve()` · `suelo()` · `titular()` · `sello()` · `subtitulos()` (palabra a palabra, palabra activa con marcador) · `zoom()` cámara · `sfx()` efectos originales (whoosh, pop, impact, tick, type) · `render()` pipeline a FFmpeg (H.264 CRF 18 veryfast, AAC 48 kHz).
Pipeline: Python + Pillow + FFmpeg (sin Remotion: más liviano para un MacBook 2017).

## v2 — 3D estilo PS1 (estilo3d/ps1.js) — descartado por el usuario

## v3 — 3D estilo N64 (estilo3d/n64.js)  ← ESTILO ACTUAL
Texturas bilineales borrosas, niebla espesa de color, luz Gouraud, caras pintadas en textura (tipo adaptación de película en N64), render 320×568 escalado suave. Ritmo: planos de 4–5 s con cámara lenta, pocos titulares (solo palabras clave), negro con golpe de sonido como pausa, base de tensión (viento, latido, drone).
Escena de ejemplo: videos/2026-12-06-el-resplandor/prueba3d/escenas64.js
- `estilo3d/ps1.js`: material PS1 (vértices con snap, texturas afines, luz por vértice, niebla, dithering, color 15 bits), texturas procedurales, personajes low‑poly de referencia (escritor, esposa, niño, gemela, gerente, mesero), nieve.
- `estilo3d/overlay.js`: titulares grandes arriba (protagonistas) y subtítulos discretos abajo (64 px, sin caja, palabra activa en amarillo, justo sobre la zona de botones). Sin logo.
- `estilo3d/render.mjs`: render headless (Chromium + three.js) a 270×480, escalado 4× sin suavizado → 1080×1920, H.264 + efectos (kit.py).
- Uso: `node estilo3d/render.mjs <escenas.js> <salida.mp4> [hook] [--stills=0,1,2]`
