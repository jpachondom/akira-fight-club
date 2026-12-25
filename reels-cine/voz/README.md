# Voz de Videoclub64 sin ElevenLabs
Jota graba el guion actuándolo; `cambiar_voz.py` cambia el timbre y respeta sus pausas, ritmo e intención. Corre en el contenedor, con un modelo abierto (Chatterbox, licencia MIT), y le pone una marca de agua inaudible al audio.

## Grabar
- Pieza en silencio, sin música, celular a un palmo de la boca. Sirve una nota de voz.
- Actuar la frase como debe quedar: el modelo copia la intención, no la inventa. El acento también viene de quien graba.
- Un solo audio con todo el guion. Si te equivocas, haz una pausa y repite la frase; se corta después.

## Instalar (unos minutos, en cada contenedor nuevo)
```
uv venv venv && uv pip install --python venv/bin/python chatterbox-tts "setuptools<81"
HF_HUB_DISABLE_XET=1 venv/bin/python reels-cine/voz/cambiar_voz.py grabacion.m4a voz.wav
```
La red debe permitir `huggingface.co`, `cdn-lfs.huggingface.co` y `us.aws.cdn.hf.co`.

## Voz de destino
`voz_videoclub64.wav`: voz sintética masculina mexicana, hecha con Piper `es_MX-ald-medium` (datos con licencia Unlicense). Para probar otra: `--voz otra.wav` (10 s limpios). Solo voces propias, sintéticas o con permiso de la persona.

## Revisar siempre
Transcribir el resultado con Whisper, compararlo con el guion y pedirle a Jota que lo escuche antes de montar el video.
