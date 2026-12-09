# Caption

## Instagram (`render/principal.mp4`)

```
Casi nadie vio esta película… y es una joya 📻

Años 50. Un pueblo chico. Todos en el partido.
Solo dos chicos escuchan un sonido en la radio que nadie sabe explicar.

¿Tú habrías puesto ese sonido al aire? 👇

📍 La inmensidad de la noche (The Vast of Night, 2019) · Prime Video
Mándasela al amigo que se queda despierto escuchando podcasts de misterio.

Sígueme en @videoclub_64 para más joyas que casi nadie vio 🎞️

#TheVastOfNight #LaInmensidadDeLaNoche #PeliculasRecomendadas #JoyasDelCine #CienciaFiccion
```

Comentario fijado: `Comenta 📻 si ya la viste (sin spoilers 🤫)`

---
- Antes de publicar: **confirma en la app que *The Vast of Night* está en Prime Video Chile** (un listado de JustWatch Chile mostraba solo Movistar TV). Si no está, cambia el sello del segundo 52–56 y la última frase de la voz. Revisa también si la app la muestra como "The Vast of Night" o "La inmensidad de la noche".
- Audio: el video ya trae voz, base ambiental y efectos. No le agregues música de Instagram (taparía la voz); si quieres, súbela muy baja (5–10 %).
- Variantes para Trial Reels: variante_H2 "¿LO PONDRÍAS AL AIRE?", variante_H3 "TODO EL PUEBLO ESTÁ EN EL PARTIDO", variante_H4 "LE ORDENARON NO HABLAR".
- Voz (principal): "David – Deep, Attractive, Mysterious" de ElevenLabs, generada y subida por el usuario (`audio/voz_usuario_david_cta.mp3`, una sola toma con la invitación). Cortada por frases con `audio/cortar_voz.py`, pausas internas ≤0,4 s, sin acelerar. Dura 76 s.
- Fondo (principal): base ambiental cálida + grillos; "la señal" solo en los momentos de la historia y casi sin estática de radio.
- Invitación a seguir: después del título (≈69–73,7 s), voz "Más joyas que casi nadie vio… en Videoclub 64" + "SÍGUEME EN @VIDEOCLUB_64" (Instagram, `render/principal.mp4`) o "@VIDEOCLUB64" (YouTube Shorts, `render/principal_youtube.mp4`).
- ⚠️ Variantes H2/H3/H4: todavía tienen la voz IA anterior ("Juan") y el fondo viejo. Para rehacerlas con la voz David hay que generar en ElevenLabs solo la frase del hook de cada una (están en `reels-cine/voz_elevenlabs.md`).

## YouTube Shorts (`render/principal_youtube.mp4`)

Título:
```
Casi nadie vio esta película 📻 #shorts
```

Descripción:
```
Años 50. Un pueblo chico. Todos en el partido.
Solo dos chicos escuchan un sonido en la radio que nadie sabe explicar.

¿Tú habrías puesto ese sonido al aire? 👇

📍 La inmensidad de la noche (The Vast of Night, 2019) · Prime Video
Suscríbete a @videoclub64 para más joyas que casi nadie vio 🎞️

#TheVastOfNight #LaInmensidadDeLaNoche #PeliculasRecomendadas #JoyasDelCine #shorts
```
