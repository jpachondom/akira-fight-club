# Caption

Un pueblo chico, una central telefónica y un sonido en la radio que nadie sabe explicar 📻
¿Tú habrías puesto ese sonido al aire? 👇

Sígueme en @videoclub64 para más joyas que casi nadie vio 🎞️

Mándaselo al amigo que se queda despierto escuchando podcasts de misterio.

#TheVastOfNight #LaInmensidadDeLaNoche #PeliculasRecomendadas #JoyasDelCine #CienciaFiccion

---
- Antes de publicar: **confirma en la app que *The Vast of Night* está en Prime Video Chile** (un listado de JustWatch Chile mostraba solo Movistar TV). Si no está, cambia el sello del segundo 52–56 y la última frase de la voz. Revisa también si la app la muestra como "The Vast of Night" o "La inmensidad de la noche".
- Audio: el video trae efectos y una base de tensión (estática de radio, la "señal", timbre de la central, grillos, latidos). Si agregas música desde Instagram, déjala baja (10–15 %).
- Variantes para Trial Reels: variante_H2 "¿LO PONDRÍAS AL AIRE?", variante_H3 "TODO EL PUEBLO ESTÁ EN EL PARTIDO", variante_H4 "LE ORDENARON NO HABLAR".
- Voz (principal): voz "David – Deep, Attractive, Mysterious" de ElevenLabs, generada y subida por el usuario (`audio/voz_usuario_david.mp3`). Cortada por frases (`audio/clips_david/`), pausas internas acortadas a 0,4 s, sin acelerar. El reel principal dura 68 s.
- Fondo (principal): base ambiental cálida + grillos; "la señal" solo en los momentos de la historia y casi sin estática de radio.
- Invitación a seguir: después del título (≈66–68,7 s), \"SÍGUEME EN @VIDEOCLUB64 · MÁS JOYAS QUE CASI NADIE VIO\". ⚠️ Falta la línea de voz: grábala con David y guárdala como `audio/clips_david/cta.wav`; `python3 audio/armar_voz.py audio clips_david 1 H1` la inserta sola. ⚠️ Confirmar que la cuenta es @videoclub64.
- ⚠️ Variantes H2/H3/H4: todavía tienen la voz IA anterior ("Juan") y el fondo viejo. Para rehacerlas con la voz David hay que generar en ElevenLabs solo la frase del hook de cada una (están en `reels-cine/voz_elevenlabs.md`).
