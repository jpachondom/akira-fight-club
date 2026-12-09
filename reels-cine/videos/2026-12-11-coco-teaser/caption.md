# Caption

Los dos bloques son para el **mismo** `render/principal.mp4` (en pantalla dice "VIDEOCLUB 64", sin arroba).

## Instagram

```
En su familia la música está prohibida… y él solo quiere tocar guitarra 🎸

Miguel toca a escondidas, hasta que en pleno Día de Muertos toca la guitarra de su ídolo.
Ahora los vivos no lo ven… y si no vuelve antes del amanecer, se queda con los muertos para siempre.

¿A quién pondrías tú en tu altar? 👇

📍 Coco (2017) · Disney+
Mándasela a tu mamá, a tu abuela o al que dice que no llora con películas animadas.

Sígueme en @videoclub_64 para más joyas que casi nadie vio 🎞️

#Coco #Pixar #DisneyPlus #DiaDeMuertos #PeliculasRecomendadas
```

Comentario fijado: `Comenta 🌼 si ya la viste (sin spoilers 🤫)`

## YouTube Shorts

Título:
```
En su familia la música está prohibida 🎸 #shorts
```

Descripción:
```
Miguel toca a escondidas, hasta que en pleno Día de Muertos toca la guitarra de su ídolo.
Ahora los vivos no lo ven… y si no vuelve antes del amanecer, se queda con los muertos para siempre.

¿A quién pondrías tú en tu altar? 👇

📍 Coco (2017) · Disney+
Mándasela a tu mamá, a tu abuela o al que dice que no llora con películas animadas.

Suscríbete a @videoclub64 para más joyas que casi nadie vio 🎞️

#Coco #Pixar #DisneyPlus #DiaDeMuertos #shorts
```

---
- Antes de publicar: confirma en la app que *Coco* sigue en Disney+ Chile (la ficha de Disney+ Chile existe, pero es de marzo de 2025).
- Un solo video: `render/principal.mp4` (hook H1, 76,6 s con voz). Ya no hay variantes H2/H3/H4.
- Invitación a seguir: ≈69,1–73,6 s, después del título y antes de la pregunta final, en el mismo plano de la ciudad.
- Audio: el video trae la voz y efectos originales (rasgueos sintéticos, destellos). El viento de fondo (el ruido tipo radio) quedó ~60 % más bajo y sin siseo agudo (`brisa`). No le agregues música de Instagram; si quieres, muy baja (5–10 %) y que no sea la banda sonora de la película.
- Voz: "David – Deep, Attractive, Mysterious" de ElevenLabs, una sola toma subida por el usuario (`audio/voz_usuario_david.mp3`). Cortada por frases con `audio/armar_voz.py` (pausas internas ≤0,45 s, sin acelerar); los planos y subtítulos siguen la lectura real (`voz_tiempos.js`). Render: `node estilo3d/render.mjs <escenas.js> <salida.mp4> H1 --voice=videos/2026-12-11-coco-teaser/audio/voz_H1.wav`.
