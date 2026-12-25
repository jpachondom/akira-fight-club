# Calibre — storyboard y revisión

| Tiempo | Plano | Cámara | Acción | Sonido |
|---|---|---|---|---|
| 0–2,6 | Pub, primer plano | Empuje lento | Vaughn sonríe a la fuerza; el pueblo lo mira | golpe, murmullo, latido |
| 2,6–5,5 | Bosque vacío | Avance bajo | Rifle apoyado en una roca con musgo | viento, cuervo |
| 5,5–7,3 | Camino | Sigue al auto | Viajan entre montañas | motor |
| 7,3–8,9 | Letrero CULCARRAN | Avance | El auto lo pasa | tensión que sube |
| 8,9–10,5 | Copas del bosque | Aérea | **Giro:** disparo a los 9,6 s y pájaros | disparo con eco, aleteo |
| 10,5–13,1 | Calle del pueblo | Retrocede con ellos | Sonrisas tiesas, vecinos quietos | pasos, latido |
| 13,1–15,4 | Pub | Lateral lento | Brindis; placa de la película | violín, vasos |
| 15,4–17,0 | Plano medio | Empuje | Ecografía | papel |
| 17,0–19,6 | **WOW:** Highlands | Sube y se aleja | El auto diminuto | golpe, viento amplio |
| 19,6–23,1 | Pub por fuera, noche | Avance tras ellos | Llegan; llamado a seguir | grillos, pasos |
| 23,1–25,7 | Mesa | Órbita | Los presentan | violín, murmullo |
| 25,7–28,4 | Caras | Travelling | Dejan de sonreír | golpe, reloj |
| 28,4–31,4 | Bosque al amanecer | Retrocede | Caminan con los rifles | viento, pasos |
| 31,4–33,0 | Ciervo | Empuje | Levanta la cabeza | silencio, viento |
| 33,0–34,4 | Vaughn apunta y mira | Pulso de mano | Corte a **negro** 0,6 s, sin disparo | cerrojo, latidos |
| 35,0–36,8 | Marcus | Empuje | Pide silencio | respiración |
| 36,8–40,3 | Pueblo, tarde | Retrocede / sigue | Cambian la cara y entran | pasos, murmullo |
| 40,3–43,2 | Pub | Empuje | Se come las uñas | latidos |
| 43,2–45,4 | Pub, general | Picado | El círculo se cierra; título | golpe |
| 45,4–47,0 | Dos caras | Empuje | Se miran de reojo | reloj, tensión |
| 47,0–49,0 | Encuadre del inicio | Fija, casi igual | Triste → sonrisa; empalma | golpe |

## Volver a armar
```
cd reels-cine
node estilo3d/render.mjs videos/2026-12-28-calibre-teaser/escenas.js /tmp/mudo.mp4 H1
python3 videos/2026-12-28-calibre-teaser/audio/mezcla.py /tmp/mudo.mp4 videos/2026-12-28-calibre-teaser/render/principal.mp4 H1 [voz.wav]
```
Con el audio de ElevenLabs: medir los tiempos, cambiar `VOZ` y los cortes de `SH` en `escenas.js` y los tiempos de `EV` en `audio/mezcla.py`.
Ficha de personajes: `node estilo3d/render.mjs videos/2026-12-28-calibre-teaser/galeria_calibre.js /ruta "vaughn,marcus" --stills=0,1,2,3,4,5,6,7`
