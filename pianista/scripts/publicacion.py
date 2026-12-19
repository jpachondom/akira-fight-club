"""Genera publicacion/publicacion.html: miniaturas, títulos y descripción lista para copiar en YouTube."""
import os, base64, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *p: os.path.join(ROOT, *p)
b64 = lambda f: base64.b64encode(open(P("publicacion", f), "rb").read()).decode()

TITULOS = [
    ("El Pianista: la historia REAL detrás de la película de Polanski", "Recomendado, va con la miniatura A"),
    ("Lo salvó un oficial alemán: la historia real de El Pianista", "Más directo; mejor con la miniatura B"),
    ("El Pianista (2002): lo que no sabías de la obra maestra de Polanski", "Más de curiosidades"),
]

DESC = """Un pianista tocaba Chopin en la radio de Varsovia cuando cayó la primera bomba de 1939. Seis años después, volvió a tocar la misma pieza. Entre medio perdió a su familia, su ciudad y casi la vida… y lo salvó quien menos esperaba.

En este video te cuento la historia real de Władysław Szpilman, por qué El Pianista (2002) de Roman Polanski es una de las mejores películas sobre la Segunda Guerra Mundial, y 7 datos que probablemente no sabías.

⏱️ CAPÍTULOS
0:00 La pieza que se cortó con la bomba
0:17 Contexto: Varsovia, el gueto y Szpilman
2:16 Sin spoilers: ¿por qué verla?
3:31 ⚠️ Con spoilers: la historia completa
6:30 7 datos que no sabías
8:48 Tu turno

💬 ¿Qué escena te marcó más? Déjamela en los comentarios, los leo todos.

📼 Si te gustan estos videos para ver mientras almuerzas, trabajas o haces lo que sea, suscríbete a Videoclub 64. Cada semana, una película distinta.

━━━━━━━━━━━━━━━━━━━━
CRÉDITOS

Música
Frédéric Chopin: Nocturno en do sostenido menor (B. 49) y Balada n.º 1 en sol menor (Op. 23). Grabaciones de Musopen, dominio público (CC0).
Música electrónica y efectos de sonido: creación propia.

Imágenes con licencia Creative Commons (Wikimedia Commons)
• Adrien Brody en Cannes 2002: Rita Molnár, CC BY-SA 2.5
• Roman Polanski en Cannes 2002: Rita Molnár, CC BY-SA 2.5
• Adrien Brody (actual): Philip Romano, CC BY-SA 4.0
• Ceremonia de medallas Justos entre las Naciones, Senado de Polonia 2012: Michał Józefaciuk, CC BY-SA 3.0 PL
• Muro de los Justos, Yad Vashem: Peter Kardos, CC BY-SA 4.0
• Tumba de Władysław Szpilman, cementerio Powązki: Robert Niedźwiedzki, CC BY-SA 4.0
• Tranvía "Nur für Juden", Varsovia: Bundesarchiv, Bild 101I-131-0596-12 / Ludwig Knobloch / CC BY-SA 3.0 DE
Licencias: creativecommons.org/licenses/by-sa/4.0

Fotografías de archivo de dominio público: Wikimedia Commons (Julien Bryan, Informe Stroop, Bundesarchiv, archivos polacos y otros), mapa sobre Natural Earth.

Video de stock: Mixkit (Mixkit Stock Video Free License).

Fotogramas de El Pianista (2002) © Focus Features / StudioCanal, usados como cita con fines de comentario, crítica y educación.

Tipografías: Crimson Text, Inter e IBM Plex Sans (SIL Open Font License).
━━━━━━━━━━━━━━━━━━━━

#ElPianista #ThePianist #AdrienBrody #RomanPolanski #Cine #HistoriaReal #Videoclub64"""

ETIQUETAS = "el pianista, the pianist, el pianista pelicula, el pianista historia real, wladyslaw szpilman, adrien brody, roman polanski, wilm hosenfeld, gueto de varsovia, peliculas segunda guerra mundial, chopin nocturno, analisis de peliculas, resumen pelicula, videoclub 64"

PENDIENTE = """<li><b>Antes de publicar, revisa la licencia de las fotos que me mandaste tú</b> (no van en la descripción): Szpilman al piano (2), edificio Prudential (2), retrato de Hosenfeld, Hosenfeld con el niño, Polanski y Brody en el rodaje (2), Brody con el Oscar, Polanski niño, Sala de los Nombres de Yad Vashem, portada del libro catalán, Óscar y Palma de Oro (Parte 2), puerta de Auschwitz y póster de <i>La lista de Schindler</i> (Parte 1). Si alguna es de Wikimedia con CC BY-SA, agrega su autor a la lista de créditos.</li>
<li>La descripción ya trae los capítulos: YouTube los detecta solo si el primero es 0:00.</li>
<li>Pantalla final: desde el <b>9:07</b> están los recuadros "MIRA ESTE" y "Y ESTE". En YouTube Studio → Pantalla final, pon ahí 2 videos y el botón de suscripción.</li>"""

def copiable(id_, texto, filas=None):
    t = html.escape(texto)
    if filas:
        return f'<div class="caja"><button onclick="copiar(\'{id_}\',this)">Copiar</button><textarea id="{id_}" rows="{filas}" readonly>{t}</textarea></div>'
    return f'<div class="caja"><button onclick="copiar(\'{id_}\',this)">Copiar</button><div class="linea" id="{id_}">{t}</div></div>'

tit_html = "".join(f'<div class="tit"><span class="n">{i+1}</span><div>{copiable(f"t{i}", t)}<p class="nota">{html.escape(n)} · {len(t)} caracteres</p></div></div>' for i, (t, n) in enumerate(TITULOS))
filas = DESC.count("\n") + 2

page = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>El Pianista · publicación YouTube</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;600;800&display=swap');
:root{{--bg:#0d0f1f;--panel:#161a33;--yel:#f7d22c;--crema:#f0e8da;--gris:#9aa0c0}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--crema);font-family:Inter,system-ui,sans-serif;line-height:1.5}}
.wrap{{max-width:980px;margin:0 auto;padding:40px 24px 80px}}
h1{{font-family:'Crimson Text',serif;font-weight:600;font-size:44px;margin:0 0 4px}} h1 span{{color:var(--yel)}}
.sub{{color:var(--gris);margin:0 0 36px}}
h2{{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--yel);margin:44px 0 14px}}
.minis{{display:grid;grid-template-columns:1fr 1fr;gap:18px}} .minis figure{{margin:0}}
.minis img{{width:100%;border-radius:10px;display:block;box-shadow:0 8px 30px #0008}}
figcaption{{font-size:14px;color:var(--gris);margin-top:8px}} figcaption b{{color:var(--crema)}}
.tit{{display:flex;gap:14px;align-items:flex-start;margin-bottom:12px}} .tit>div{{flex:1}}
.n{{background:var(--yel);color:#141633;font-weight:800;border-radius:50%;width:30px;height:30px;display:grid;place-items:center;flex:none;margin-top:8px}}
.caja{{position:relative;background:var(--panel);border:1px solid #2a3060;border-radius:10px}}
.linea{{padding:12px 96px 12px 16px;font-weight:600;font-size:17px}}
textarea{{width:100%;background:transparent;color:var(--crema);border:0;padding:48px 16px 16px 16px;font:15px/1.55 Inter,sans-serif;resize:vertical}}
button{{position:absolute;top:8px;right:8px;background:var(--yel);color:#141633;border:0;border-radius:6px;padding:6px 14px;font-weight:800;cursor:pointer;font-family:Inter}}
button.ok{{background:#5fd38a}}
.nota{{font-size:13px;color:var(--gris);margin:6px 2px 0}}
ul.pend{{background:#2a2010;border:1px solid #6b5520;border-radius:10px;padding:16px 20px 16px 36px;margin:0}} ul.pend li{{margin:6px 0}}
.dl{{color:var(--yel)}}
</style></head><body><div class="wrap">
<h1>El Pianista · <span>publicación</span></h1>
<p class="sub">Videoclub 64 · 9:22 · todo listo para copiar y pegar en YouTube Studio</p>

<h2>Miniatura (1280×720)</h2>
<div class="minis">
<figure><img src="data:image/jpeg;base64,{b64('miniatura_A.jpg')}" alt="Miniatura A"><figcaption><b>A · Recomendada.</b> La escena del piano: se entiende en miniatura y despierta curiosidad sin hacer spoiler del final. <span class="dl">publicacion/miniatura_A.jpg</span></figcaption></figure>
<figure><img src="data:image/jpeg;base64,{b64('miniatura_B.jpg')}" alt="Miniatura B"><figcaption><b>B · Alternativa.</b> El rostro de Brody, más sobria. <span class="dl">publicacion/miniatura_B.jpg</span></figcaption></figure>
</div>

<h2>Título</h2>
{tit_html}

<h2>Descripción con créditos</h2>
{copiable("desc", DESC, filas)}

<h2>Etiquetas</h2>
{copiable("tags", ETIQUETAS, 3)}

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
