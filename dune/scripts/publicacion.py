"""Genera publicacion/publicacion.html de El cisne negro: miniaturas, títulos, descripción con créditos, etiquetas y comentario fijado."""
import os, base64, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *p: os.path.join(ROOT, *p)
b64 = lambda f: base64.b64encode(open(P("publicacion", f), "rb").read()).decode()
TITULOS = [
    ("¿Ganó el Oscar sin bailar? La polémica de El cisne negro", "Recomendado: va con la miniatura A"),
    ("El cisne negro: es su cara, ¿pero es su cuerpo?", "Alternativa: va con la miniatura B"),
    ("El cisne negro: el final que NO viste, explicado", "Alternativa: va con la miniatura C"),
]
DESC = """Natalie Portman ganó el Oscar por El cisne negro. Un mes después, su doble de baile dijo que casi todo el baile de cuerpo entero era de ella. El director lo negó con números. ¿A quién le crees?

En este video te cuento de qué trata El cisne negro (Black Swan, 2010) de Darren Aronofsky, la historia detrás, las pistas que explican el final y 6 datos que seguramente no sabías.

📺 DÓNDE VERLA: Disney+. Verifica en tu país.

⏱️ CAPÍTULOS
0:00 ¿Quién bailó?
0:31 ¿Qué es El cisne negro?
1:38 Dónde verla
1:53 La historia detrás
3:24 El lago de los cisnes en un minuto
4:18 ⚠️ Spoilers: el final
6:04 Las 6 pistas que explican la película
8:16 El baile final, paso a paso
9:00 ¿El ballet es así de verdad?
9:28 ¿Nina se muere?
10:16 6 datos que no sabías
11:34 ¿Quién bailó? Portman y Sarah Lane
12:55 ¿Merecía el Oscar?
13:35 Ahora te toca a ti

💬 ¿Nina se muere al final o no? ¿Y a quién le crees, a Portman o a Sarah Lane? Déjamelo en los comentarios, los leo todos.

📼 Si te gustan estos videos para ver mientras almuerzas, trabajas o haces cualquier cosa, suscríbete a Videoclub 64. Cada semana, una película distinta.

━━━━━━━━━━━━━━━━━━━━
CRÉDITOS

Música (Creative Commons BY 3.0, vía Jamendo; recortada y mezclada)
• Lilith Nyx, "My Crime Story": Unsolved Mystery, Suspect Profiling, Police Interrogation, My Crime Story, Missing Person, Gritty Noir, Evidence Review, Crime Scene Investigation, Cold Case in London. archive.org/details/jamendo-638705
• Felted Classics, "Felted Memories": obras de Satie, Debussy y Beethoven. archive.org/details/jamendo-638850
Licencia: creativecommons.org/licenses/by/3.0
Efectos de sonido y música del cierre: creación propia.

Fotos y videos
• Natalie Portman con el Oscar: Staff Sgt. Carlos Lazo, U.S. Army, dominio público (Wikimedia Commons)
• Puerta: Pexels (147634). Cámaras y equipo de rodaje: Mixkit

Citas con fines de comentario, crítica y educación
• El cisne negro (2010), tráiler, escenas y fotogramas © Fox Searchlight Pictures
• Tráileres e imágenes de Réquiem por un sueño, El luchador, El joven manos de tijera, Reality Bites, La sustancia, Perfect Blue, Whiplash, El pianista y El lago de los cisnes: © sus respectivos dueños
• Entrevistas: Charlie Rose (2009 y 2010), Newsweek, "Meet Sarah Lane" (Dance Channel TV, con imágenes de ABC 20/20), LifeMinute y titular del Daily Mail (27-03-2011)
• Imágenes de películas y retratos vía TMDB. Este video usa TMDB, pero no está avalado ni certificado por TMDB.

Tipografías: Archivo, Inter y Crimson Text (SIL Open Font License).
━━━━━━━━━━━━━━━━━━━━

#ElCisneNegro #NataliePortman #BlackSwan #DarrenAronofsky #Cine #Videoclub64"""
ETIQUETAS = "el cisne negro, cisne negro pelicula, el cisne negro final explicado, el cisne negro analisis, black swan, black swan final explicado, natalie portman, natalie portman oscar, sarah lane, mila kunis, darren aronofsky, el lago de los cisnes, perfect blue, final explicado, analisis de peliculas, videoclub 64"
FIJADO = """¿Nina se muere al final o no? 🩰 ¿Y a quién le crees: a Portman o a Sarah Lane?

Yo los leo todos. Y si ya la viste, cuéntame en qué escena te diste cuenta de que algo no cuadraba 👇"""
PENDIENTE = """<li><b>Derechos:</b> lo de más riesgo es Sarah Lane (Dance Channel / ABC), la alfombra roja (LifeMinute), Newsweek y los retratos. Súbelo primero como <b>No listado</b> y mira si aparece un reclamo de Content ID antes de hacerlo público. Que no aparezca no garantiza que no llegue después.</li>
<li><b>Disney+:</b> revisa ese mismo día que siga en Chile y México. En Argentina no está confirmado.</li>
<li><b>Pantalla final:</b> desde el <b>13:57</b> están los recuadros. En YouTube Studio, Pantalla final, pon ahí dos videos (por ejemplo Whiplash y El pianista).</li>
<li><b>Capítulos:</b> YouTube los detecta solo desde la descripción.</li>
<li><b>Miniatura:</b> si tu canal tiene «Probar y comparar», sube las tres. El video anterior tuvo 1 % de clics, así que ahí está lo que más conviene probar.</li>"""

def copiable(id_, texto, filas=None):
    t = html.escape(texto)
    if filas:
        return f'<div class="caja"><button onclick="copiar(\'{id_}\',this)">Copiar</button><textarea id="{id_}" rows="{filas}" readonly>{t}</textarea></div>'
    return f'<div class="caja"><button onclick="copiar(\'{id_}\',this)">Copiar</button><div class="linea" id="{id_}">{t}</div></div>'

tit_html = "".join(f'<div class="tit"><span class="n">{i+1}</span><div>{copiable(f"t{i}", t)}<p class="nota">{html.escape(n)} · {len(t)} caracteres</p></div></div>' for i, (t, n) in enumerate(TITULOS))
filas = DESC.count("\n") + 2

page = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>El cisne negro · publicación YouTube</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@900&family=Inter:wght@400;600;800&display=swap');
:root{{--bg:#0b0b0d;--panel:#17171b;--yel:#ffffff;--rojo:#e11e1e;--crema:#f0e8da;--gris:#a8998a}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--crema);font-family:Inter,system-ui,sans-serif;line-height:1.5}}
.wrap{{max-width:980px;margin:0 auto;padding:40px 24px 80px}}
h1{{font-family:Archivo,Inter,sans-serif;font-weight:900;font-size:54px;letter-spacing:.01em;margin:0 0 4px}} h1 span{{color:var(--rojo)}}
.sub{{color:var(--gris);margin:0 0 36px}}
h2{{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--yel);margin:44px 0 14px}}
.minis{{display:grid;grid-template-columns:1fr 1fr;gap:18px}} .minis.uno{{grid-template-columns:1fr;max-width:640px}} .minis figure{{margin:0}}
.minis img{{width:100%;border-radius:10px;display:block;box-shadow:0 8px 30px #0008}}
figcaption{{font-size:14px;color:var(--gris);margin-top:8px}} figcaption b{{color:var(--crema)}}
.tit{{display:flex;gap:14px;align-items:flex-start;margin-bottom:12px}} .tit>div{{flex:1}}
.n{{background:var(--yel);color:#1a1004;font-weight:800;border-radius:50%;width:30px;height:30px;display:grid;place-items:center;flex:none;margin-top:8px}}
.caja{{position:relative;background:var(--panel);border:1px solid #33333a;border-radius:10px}}
.linea{{padding:12px 96px 12px 16px;font-weight:600;font-size:17px}}
textarea{{width:100%;background:transparent;color:var(--crema);border:0;padding:48px 16px 16px 16px;font:15px/1.55 Inter,sans-serif;resize:vertical}}
button{{position:absolute;top:8px;right:8px;background:var(--yel);color:#1a1004;border:0;border-radius:6px;padding:6px 14px;font-weight:800;cursor:pointer;font-family:Inter}}
button.ok{{background:#5fd38a}}
.nota{{font-size:13px;color:var(--gris);margin:6px 2px 0}}
ul.pend{{background:#1d1214;border:1px solid #6b2028;border-radius:10px;padding:16px 20px 16px 36px;margin:0}} ul.pend li{{margin:6px 0}}
.dl{{color:var(--yel)}}
</style></head><body><div class="wrap">
<h1>EL CISNE NEGRO · <span>PUBLICACIÓN</span></h1>
<p class="sub">Videoclub 64 · 14:09 · listo para copiar y pegar en YouTube Studio</p>

<h2>Miniatura (1280×720)</h2>
<div class="minis">
<figure><img src="data:image/jpeg;base64,{b64('miniatura_A.jpg')}" alt="Miniatura A"><figcaption><b>Recomendada (A).</b> La polémica del Oscar. Se responde en 11:34.</figcaption></figure>
<figure><img src="data:image/jpeg;base64,{b64('miniatura_B.jpg')}" alt="Miniatura B"><figcaption><b>Alternativa (B).</b> El reemplazo digital de cara. Se cuenta en 12:43.</figcaption></figure>
<figure><img src="data:image/jpeg;base64,{b64('miniatura_C.jpg')}" alt="Miniatura C"><figcaption><b>Alternativa (C).</b> El final explicado. Se responde en 9:28.</figcaption></figure>
</div>

<h2>Título</h2>
{tit_html}

<h2>Descripción con créditos</h2>
{copiable("desc", DESC, filas)}

<h2>Etiquetas</h2>
{copiable("tags", ETIQUETAS, 3)}

<h2>Comentario fijado</h2>
{copiable("fij", FIJADO, 5)}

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
