"""Corta las tomas a cámara de Jota (4K, color original, sin grado) con el audio arreglado:
pasa-altos de 90 Hz (saca el retumbe del tráfico/aire bajo 200 Hz) + ganancia fija + limitador.
Sin limpieza con IA ni normalización dinámica. Uso: python3 clips_camara.py"""
import os, subprocess, wave, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, *p)
GAIN_DB = 9.5          # la misma ganancia fija que lleva la voz en el video (-25,5 -> ~ -16 LUFS)
CLIPS = [  # nombre, inicio, fin (aprox., se ajustan al silencio más cercano), frase
    ("cam1_sangre", 0.85, 3.00, "En esta batería hay sangre de verdad."),
    ("cam2_fletcher", 60.15, 65.00, "Fletcher no enseña, te humilla, te grita, te tira sillas."),
    ("cam3_final_feliz", 297.70, 299.00, "¿Es un final feliz?"),
    ("cam4_datos", 323.40, 326.30, "Y ahora algunos datos que seguramente no sabías."),
    ("cam5_parker", 426.45, 429.50, "Número 7. La historia de Charlie Parker no fue así."),
    ("cam6_genio", 464.60, 467.15, "¿Fletcher es un genio o es un abusador?"),
]
w = wave.open(A("audio", "crudo_hp.wav")); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
hop = 480; nf = len(x) // hop
env = np.convolve(20 * np.log10(np.sqrt((x[:nf * hop].reshape(nf, hop) ** 2).mean(1)) + 1e-9), np.ones(5) / 5, "same")
def borde(t, antes, despues):
    a, b = int((t - antes) * 100), int((t + despues) * 100); return (a + int(np.argmin(env[a:b]))) / 100
os.makedirs(A("final", "camara"), exist_ok=True)
for nom, a, b, frase in CLIPS:
    a2, b2 = borde(a, 0.25, 0.1) - 0.10, borde(b, 0.1, 0.3) + 0.12
    if b2 - a2 > 4.95:   # máximo 5 s por toma: se achican los colchones de inicio y fin por igual
        sobra = (b2 - a2 - 4.95) / 2; a2 += sobra; b2 -= sobra
    out = A("final", "camara", nom + ".mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a2:.3f}", "-to", f"{b2:.3f}", "-i", A("fuente", "DJI_0026.MP4"),
                    "-map", "0:0", "-map", "0:1", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p",
                    "-af", f"pan=mono|c0=0.5*c0+0.5*c1,highpass=f=90:poles=2,highpass=f=90:poles=2,volume={GAIN_DB}dB,"
                           "alimiter=limit=0.89:attack=5:release=60:level=false,afade=t=in:d=0.04,"
                           f"afade=t=out:st={b2 - a2 - 0.06:.3f}:d=0.06",
                    "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", out], check=True)
    print(f"{nom}: {a2:.2f}-{b2:.2f} ({b2 - a2:.2f} s) {os.path.getsize(out) // 2**20} MB  {frase}")
