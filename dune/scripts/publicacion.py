"""Genera publicacion/publicacion.html de Dune 1 y 2: miniaturas, títulos, descripción con créditos, etiquetas y comentario fijado."""
import os, base64, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *p: os.path.join(ROOT, *p)
b64 = lambda f: base64.b64encode(open(P("publicacion", f), "rb").read()).decode()
TITULOS = [
    ("Dune: ¿y si el héroe es el villano? Partes 1 y 2 explicadas", "Recomendado: va con la miniatura A"),
    ("La Dune de 10 horas que nadie filmó (y las que sí)", "Alternativa: va con la miniatura B"),
    ("Todos entendimos mal Dune, y su autor lo sabía", "Alternativa: va con la miniatura C"),
]
DESC = """Paul Atreides puede ver el futuro, y lo que ve es una guerra santa peleada en su nombre. Igual queremos que gane. ¿Y si el héroe de Dune es el villano?

En este video repaso Dune partes 1 y 2 de Denis Villeneuve antes de ver la tercera: la historia explicada, las 6 pistas que se te pasaron, y las otras dos versiones, la de Alejandro Jodorowsky que nunca se filmó y la de David Lynch de la que él renegó.

🚫 CERO SPOILERS DE LA TERCERA: todavía no la he visto.
⚠️ Hay spoilers de la 1, la 2 y la de Lynch desde el 7:05.

⏱️ CAPÍTULOS
0:00 ¿El héroe es el villano?
0:38 Una confesión
1:03 Dune en un minuto
2:16 El libro que nadie quería publicar
2:43 La Dune de Jodorowsky
4:32 La Dune de David Lynch
6:16 Denis Villeneuve
7:05 ⚠️ Spoilers: la historia de la 1 y la 2
8:35 Las 6 pistas
10:44 3 datos que no sabías
11:29 Los tres finales
12:10 Lo que quería Frank Herbert
12:28 ¿Paul es el villano?
13:07 Ahora te toca a ti

💬 ¿Paul es héroe o villano? ¿Y qué versión te habría gustado ver: la de Jodorowsky, la de Lynch o te quedas con las de Villeneuve? Déjamelo en los comentarios, los leo todos. Sin spoilers de la tercera, por favor.

🎬 PARA LLEVAR
Jodorowsky's Dune (2013), el documental sobre la Dune que nunca se filmó. Vela después de este video y vas a entender de dónde salió media ciencia ficción.

📼 Si te gustan estos videos para ver mientras almuerzas, trabajas o haces cualquier cosa, suscríbete a Videoclub 64. Cada semana, una película distinta.

━━━━━━━━━━━━━━━━━━━━
CRÉDITOS

Música (Creative Commons BY 3.0, vía Jamendo; recortada y mezclada)
• Ivan Tregub (BER), "Gullinburste", pistas 3 y 5. archive.org/details/jamendo-177120
• Ivan Tregub (BER), "Idavoll is lost", side B, pista X. archive.org/details/jamendo-174613
• Ivan Tregub (BER), "Ljosalfheimr", pista I. archive.org/details/jamendo-175274
Licencia: creativecommons.org/licenses/by/3.0
Efectos de sonido y música del cierre: creación propia.

Citas con fines de comentario, crítica y educación
• Dune (2021) y Dune: Parte Dos (2024): tráileres y videos de rodaje © Warner Bros. / Legendary
• Dune (1984): tráiler, rodaje y entrevistas © Universal Pictures
• Jodorowsky's Dune (2013): tráiler © Sony Pictures Classics
• Entrevistas a David Lynch, Frank Herbert, Alejandro Jodorowsky y Denis Villeneuve, tráileres y obras de Chris Foss, Mœbius y H. R. Giger: © sus respectivos dueños
• Revistas Galaxy (1969) y Omni (1980), y manual Chilton: © sus respectivos dueños

Archivo y stock: Periscope Film y Prelinger Archives (archive.org), Mixkit.
La hoja con el glosario de los cines es una recreación.
Tipografías: Archivo, Inter y Crimson Text (SIL Open Font License).
━━━━━━━━━━━━━━━━━━━━

#Dune #DenisVilleneuve #DavidLynch #Jodorowsky #Cine #Videoclub64"""
ETIQUETAS = "dune, dune explicada, dune parte 1, dune parte 2, dune resumen, dune final explicado, dune analisis, paul atreides villano, denis villeneuve, david lynch dune, dune 1984, jodorowsky dune, frank herbert, timothee chalamet, zendaya, arrakis, final explicado, analisis de peliculas, videoclub 64"
FIJADO = """¿Paul es héroe o villano? 🏜️ ¿Y qué versión te habría gustado ver: la de Jodorowsky, la de Lynch o te quedas con Villeneuve?

🎬 Para llevar: Jodorowsky's Dune (2013), el documental sobre la película que nunca se filmó.

Los leo todos. Pero ojo: todavía no veo la tercera, así que sin spoilers, por favor 🙏"""
PENDIENTE = """<li><b>Derechos:</b> el video usa muchos clips de tráilers. Súbelo primero como <b>No listado</b> y mira si aparece un reclamo de Content ID antes de hacerlo público. Que no aparezca no garantiza que no llegue después.</li>
<li><b>Calidad:</b> espera a que aparezca la opción <b>1440p</b> antes de publicarlo.</li>
<li><b>Pantalla final:</b> desde el <b>13:31</b> están los recuadros. En YouTube Studio, Pantalla final, pon ahí dos videos que ya estén publicados (por ejemplo Whiplash y El pianista). Cuando salga El cisne negro, cambia uno por ese.</li>
<li><b>Capítulos:</b> YouTube los detecta solo desde la descripción.</li>
<li><b>Miniatura:</b> si tu canal tiene «Probar y comparar», sube las tres.</li>"""

def copiable(id_, texto, filas=None):
    t = html.escape(texto)
    if filas:
        return f'<div class="caja"><button onclick="copiar(\'{id_}\',this)">Copiar</button><textarea id="{id_}" rows="{filas}" readonly>{t}</textarea></div>'
    return f'<div class="caja"><button onclick="copiar(\'{id_}\',this)">Copiar</button><div class="linea" id="{id_}">{t}</div></div>'

tit_html = "".join(f'<div class="tit"><span class="n">{i+1}</span><div>{copiable(f"t{i}", t)}<p class="nota">{html.escape(n)} · {len(t)} caracteres</p></div></div>' for i, (t, n) in enumerate(TITULOS))
filas = DESC.count("\n") + 2

page = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dune 1 y 2 · publicación YouTube</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@900&family=Inter:wght@400;600;800&display=swap');
:root{{--bg:#0b0b0d;--panel:#17171b;--yel:#ffffff;--rojo:#f08a2c;--crema:#f0e8da;--gris:#a8998a}}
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
<h1>DUNE 1 Y 2 · <span>PUBLICACIÓN</span></h1>
<p class="sub">Videoclub 64 · 13:47 · listo para copiar y pegar en YouTube Studio</p>

<h2>Miniatura (1280×720)</h2>
<div class="minis">
<figure><img src="data:image/jpeg;base64,{b64('miniatura_A.jpg')}" alt="Miniatura A"><figcaption><b>Recomendada (A).</b> La gran pregunta del video. Se responde en 12:28.</figcaption></figure>
<figure><img src="data:image/jpeg;base64,{b64('miniatura_B.jpg')}" alt="Miniatura B"><figcaption><b>Alternativa (B).</b> La película que nunca se filmó. Se cuenta en 2:43.</figcaption></figure>
<figure><img src="data:image/jpeg;base64,{b64('miniatura_C.jpg')}" alt="Miniatura C"><figcaption><b>Alternativa (C).</b> Lo que dijo Frank Herbert. Se cuenta en 12:10.</figcaption></figure>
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
