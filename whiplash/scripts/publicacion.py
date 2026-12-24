"""Genera publicacion/publicacion.html de Whiplash: miniaturas, títulos, descripción con créditos, etiquetas y textos del short."""
import os, base64, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *p: os.path.join(ROOT, *p)
b64 = lambda f: base64.b64encode(open(P("publicacion", f), "rb").read()).decode()

TITULOS = [
    ("Whiplash: la historia REAL que la película te contó MAL", "Recomendado: promete lo que paga el dato 7"),
    ("Whiplash: ¿genio o abusador? La historia real detrás de la película", "Alternativa: la pregunta del cierre"),
    ("La sangre era real: lo que no sabías de Whiplash", "Alternativa: el gancho de la sangre"),
]

DESC = """En la batería de Whiplash hay sangre de verdad. La filmaron en menos de tres semanas, con un presupuesto que en Hollywood no alcanzaría ni para el catering, y terminó ganando tres Oscar. Pero lo más loco no está en la pantalla: está en una historia de jazz de 1937 que la película te cuenta… mal.

En este video te cuento de qué trata Whiplash (2014) de Damien Chazelle, la historia real detrás, el final con spoilers y 7 datos que seguramente no sabías.

📺 DÓNDE VERLA: Prime Video, con el canal Sony One (en México también con Howdy). Verifica en tu país.

⏱️ CAPÍTULOS
0:00 La sangre era real
0:22 ¿Qué es Whiplash?
1:00 Dónde verla
1:13 La historia detrás
2:00 ⚠️ Spoilers: la escena que lo explica todo
3:02 ¿Es un final feliz?
3:13 7 datos que no sabías
5:07 Tu turno

💬 ¿Fletcher es un genio o es un abusador? Déjamelo en los comentarios, los leo todos.

📼 Si te gustan estos videos para ver mientras almuerzas, trabajas o haces lo que sea, suscríbete a Videoclub 64. Cada semana, una película distinta.

━━━━━━━━━━━━━━━━━━━━
CRÉDITOS

Música (Creative Commons, vía Jamendo)
• Leandro Perpiñán Quartet: "Olvidando (Per a T. C.)", "I Don't Know What To Do", "Closely Unrelated Modes", "Balada a la Esllingtraytonhorn" (CC BY 3.0)
• Andrew Taranto Trio: "Not Again", "Gnome Ale" (CC BY 3.0)
• Régis V. Gronoff: "Never Ending Moons", "Flower" (CC BY-SA 3.0)
• Dal Studio: "Trio-Jam" (CC BY 3.0)
• Nerevarin: "Serene and Cool Jazz" (CC BY 3.0)
Efectos de sonido y música del cierre: creación propia.

Fotos (Wikimedia Commons)
• Damien Chazelle: isabelle VERONESE, CC BY-SA 2.0
• Damien Chazelle en Sundance 2014: PunkToad, CC BY 2.0
• J. K. Simmons: Redxonard, CC BY-SA 3.0
• Jo Jones: vía Wikimedia Commons, CC BY-SA 4.0
• Charlie Parker y Buddy Rich: William P. Gottlieb, dominio público (Biblioteca del Congreso)
Licencias: creativecommons.org/licenses

Fotogramas y clips del tráiler de Whiplash (2014) © Sony Pictures Classics / Bold Films / Blumhouse, y un fotograma de La La Land (2016) © Summit Entertainment, usados como cita con fines de comentario, crítica y educación.

Tipografías: Anton, Bebas Neue, Inter y Crimson Text (SIL Open Font License).
━━━━━━━━━━━━━━━━━━━━

#Whiplash #DamienChazelle #JKSimmons #MilesTeller #CharlieParker #Cine #Videoclub64"""

ETIQUETAS = "whiplash, whiplash pelicula, whiplash analisis, whiplash final explicado, whiplash historia real, damien chazelle, jk simmons, miles teller, terence fletcher, charlie parker, jo jones, caravan whiplash, peliculas de musica, analisis de peliculas, videoclub 64"

SHORT_TIT = "La historia que Whiplash te mintió 🥁 #whiplash #cine #shorts"
SHORT_DESC = """Fletcher cuenta que a Charlie Parker le tiraron un platillo a la cabeza… pero no fue así. El análisis completo de Whiplash está en el canal 📼

#Whiplash #CharlieParker #JKSimmons #MilesTeller #Cine #Videoclub64"""

PENDIENTE = """<li><b>Foto de Jo Jones (REVISAR LICENCIA)</b>: en Commons figura con CC BY-SA 4.0, pero su origen es dudoso (material de Gretsch). Si no te convence, avísame y la cambio por una tarjeta con el nombre (se re-renderiza un tramo).</li>
<li><b>Clips del tráiler</b>: salen de la grabación de pantalla que me mandaste, sin el audio del tráiler, como cita (REVISAR LICENCIA). YouTube podría marcar un reclamo de Content ID; si pasa, normalmente es solo monetización compartida.</li>
<li>Faltan 9 fotos de Commons (Parker ×4, Teller, Chazelle ×2, calle 52, Chazelle con el equipo de La La Land), que quedaron con fotogramas de la película. Si me las mandas, las cambio.</li>
<li>Los capítulos ya van en la descripción: YouTube los detecta porque el primero es 0:00.</li>
<li>Pantalla final: desde el <b>5:25</b> están los recuadros de la marca. En YouTube Studio → Pantalla final, pon ahí 2 videos (por ejemplo El Pianista) y el botón de suscripción.</li>
<li>Short: súbelo con el título y la descripción de abajo, y en YouTube Studio vincúlalo al video largo ("Video relacionado").</li>"""

def copiable(id_, texto, filas=None):
    t = html.escape(texto)
    if filas:
        return f'<div class="caja"><button onclick="copiar(\'{id_}\',this)">Copiar</button><textarea id="{id_}" rows="{filas}" readonly>{t}</textarea></div>'
    return f'<div class="caja"><button onclick="copiar(\'{id_}\',this)">Copiar</button><div class="linea" id="{id_}">{t}</div></div>'

tit_html = "".join(f'<div class="tit"><span class="n">{i+1}</span><div>{copiable(f"t{i}", t)}<p class="nota">{html.escape(n)} · {len(t)} caracteres</p></div></div>' for i, (t, n) in enumerate(TITULOS))
filas = DESC.count("\n") + 2

page = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Whiplash · publicación YouTube</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Inter:wght@400;600;800&display=swap');
:root{{--bg:#0b0907;--panel:#1a1410;--yel:#fabe46;--rojo:#e11e1e;--crema:#f0e8da;--gris:#a8998a}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--crema);font-family:Inter,system-ui,sans-serif;line-height:1.5}}
.wrap{{max-width:980px;margin:0 auto;padding:40px 24px 80px}}
h1{{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:54px;letter-spacing:.01em;margin:0 0 4px}} h1 span{{color:var(--rojo)}}
.sub{{color:var(--gris);margin:0 0 36px}}
h2{{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--yel);margin:44px 0 14px}}
.minis{{display:grid;grid-template-columns:1fr 1fr;gap:18px}} .minis.uno{{grid-template-columns:1fr;max-width:640px}} .minis figure{{margin:0}}
.minis img{{width:100%;border-radius:10px;display:block;box-shadow:0 8px 30px #0008}}
figcaption{{font-size:14px;color:var(--gris);margin-top:8px}} figcaption b{{color:var(--crema)}}
.tit{{display:flex;gap:14px;align-items:flex-start;margin-bottom:12px}} .tit>div{{flex:1}}
.n{{background:var(--yel);color:#1a1004;font-weight:800;border-radius:50%;width:30px;height:30px;display:grid;place-items:center;flex:none;margin-top:8px}}
.caja{{position:relative;background:var(--panel);border:1px solid #3a2c1e;border-radius:10px}}
.linea{{padding:12px 96px 12px 16px;font-weight:600;font-size:17px}}
textarea{{width:100%;background:transparent;color:var(--crema);border:0;padding:48px 16px 16px 16px;font:15px/1.55 Inter,sans-serif;resize:vertical}}
button{{position:absolute;top:8px;right:8px;background:var(--yel);color:#1a1004;border:0;border-radius:6px;padding:6px 14px;font-weight:800;cursor:pointer;font-family:Inter}}
button.ok{{background:#5fd38a}}
.nota{{font-size:13px;color:var(--gris);margin:6px 2px 0}}
ul.pend{{background:#2a2010;border:1px solid #6b5520;border-radius:10px;padding:16px 20px 16px 36px;margin:0}} ul.pend li{{margin:6px 0}}
.dl{{color:var(--yel)}}
</style></head><body><div class="wrap">
<h1>WHIPLASH · <span>PUBLICACIÓN</span></h1>
<p class="sub">Videoclub 64 · 5:40 · versión final: lista para copiar y pegar en YouTube Studio</p>

<h2>Miniatura (1280×720)</h2>
<div class="minis">
<figure><img src="data:image/jpeg;base64,{b64('miniatura_B.jpg')}" alt="Miniatura B"><figcaption><b>Recomendada (B).</b> Se lee de lejos y promete el dato. <span class="dl">whiplash/publicacion/miniatura_B.jpg</span></figcaption></figure>
<figure><img src="data:image/jpeg;base64,{b64('miniatura_A.jpg')}" alt="Miniatura A"><figcaption><b>Alternativa (A).</b> La pregunta del cierre. <span class="dl">whiplash/publicacion/miniatura_A.jpg</span></figcaption></figure>
</div>

<h2>Archivos</h2>
<ul class="pend" style="background:var(--panel);border-color:#3a2c1e">
<li><b>Video final</b>: whiplash/final/Whiplash_Videoclub64_1080p.mp4 · 1920×1080 · 30 fps · 5:40 · 371 MB · −16 LUFS</li>
<li><b>Short vertical</b>: whiplash/publicacion/short_whiplash.mp4 · 1080×1920 · 41 s</li>
</ul>

<h2>Título</h2>
{tit_html}

<h2>Descripción con créditos</h2>
{copiable("desc", DESC, filas)}

<h2>Etiquetas</h2>
{copiable("tags", ETIQUETAS, 3)}

<h2>Short: título y descripción</h2>
{copiable("stit", SHORT_TIT)}
<div style="height:10px"></div>
{copiable("sdesc", SHORT_DESC, 5)}

<h2>Antes de publicar</h2>
<ul class="pend">{PENDIENTE}</ul>
</div>
<script>
function copiar(id,b){{const e=document.getElementById(id);const t=e.value!==undefined&&e.tagName==='TEXTAREA'?e.value:e.innerText;
navigator.clipboard.writeText(t).then(()=>{{b.textContent='¡Copiado!';b.classList.add('ok');setTimeout(()=>{{b.textContent='Copiar';b.classList.remove('ok')}},1500)}})}}
document.querySelectorAll("textarea").forEach(t=>{{t.style.height=(t.scrollHeight+4)+"px"}});
</script></body></html>"""
open(P("publicacion", "publicacion.html"), "w").write(page)
print("ok", len(DESC), "caracteres de descripción")
