"""Archivos de video (assets/video) y cómo se recorta cada uno para llenar la pantalla sin logos, subtítulos ni bordes negros."""
E_ = "unsharp=5:5:.6"
def cr(w, h, x, y, W=1920, H=1080): return f"crop={w}:{h}:{x}:{y},scale={W}:{H}:flags=lanczos,{E_}"
SC = "crop=1834:804:43:138,scale=1920:842:flags=lanczos,unsharp=5:5:.4"; LL = "crop=1240:698:20:10,scale=1920:1080:flags=lanczos,unsharp=5:5:.6"
SB = cr(806, 354, 24, 63, H=842)                             # película dentro de los documentales de 854x480
LB = cr(919, 403, 178, 159, H=842)                           # película dentro de los documentales de la Dune de 1984
VD = {"a1": "a1.mkv", "a2": "a2.mkv", "b1": "b1.mkv", "b2": "b2.mkv", "b3": "b3.mkv", "fu": "futuro.webm", "ar": "arrakis.webm", "ca": "casas.webm", "ct": "carta.webm", "cu": "cuadro.webm", "de": "desierto.webm",
      "bt": "bts1.webm", "ba": "baron.webm", "ve": "vest.mp4", "so": "sonido.webm", "gu": "gus.mp4", "in": "infra.mp4", "v2": "vil2.mp4", "vi": "vill.webm",
      "ly": "l_lynch.webm", "lt": "l_tr.mp4", "ld": "l_dis.webm", "lf": "l_fx.webm", "lm": "l_maq.webm", "lv": "l_ves.webm", "mt": "l_mtv.mp4",
      "j2": "j2.m4v", "j1": "j1.mp4", "jp": "j_plaza.mkv", "h1": "herb1.mp4", "h2": "herb2.mp4", "da": "dali.mp4", "we": "welles.mp4", "ka": "kane.mp4", "pf": "perf.mp4", "fl": "floyd.webm", "gi": "giger.mp4", "mo": "moeb.mp4",
      "al": "alien.mp4", "je": "jedi.mov", "el": "elefante.mp4", "lo": "lost.mp4", "mu": "mulh.mp4", "lb": "lyn35.mp4", "r6": "rice60.mpeg", "r5": "rice53.mpeg", "sala": "mk25478.mp4", "pub": "mkpub.mp4",
      "pc": "st_compu.mp4", "ti": "st_tipeo.mp4", "pe": "st_petroleo.mp4", "me": "st_mecanico.mp4"}
NC = {k: v.rsplit(".", 1)[0] for k, v in VD.items()}         # nombre de los .cortes.json
VF = {k: SC for k in ("a1", "a2", "fu", "ar", "ca", "ct", "so", "ba")}
VF.update({"b3": "crop=1796:1010:62:35,scale=1920:1080:flags=lanczos,unsharp=5:5:.4", "b1": "crop=3700:2081:70:40,scale=1920:1080:flags=lanczos", "b2": "crop=3700:2081:70:40,scale=1920:1080:flags=lanczos",
  "ly": "crop=1248:547:16:91,scale=1920:842:flags=lanczos,unsharp=5:5:.6", "j2": "crop=1500:844:210:0,scale=1920:1080:flags=lanczos,unsharp=5:5:.5", "bt": "scale=1920:1080", "cu": "crop=1836:804:42:138,scale=1920:842:flags=lanczos", "de": "scale=1920:1080",
  "sala": "scale=1920:1080:flags=lanczos", "pub": "scale=1920:1080:flags=lanczos,unsharp=5:5:.4", "ve": SB, "gu": cr(820, 461, 17, 9), "in": cr(820, 461, 17, 9), "v2": cr(820, 461, 17, 9), "vi": "scale=1920:1080",
  "lt": cr(1876, 822, 22, 129, H=842), "ld": cr(952, 535, 164, 90), "lf": cr(952, 535, 164, 90), "lm": cr(952, 535, 164, 90), "lv": cr(952, 535, 164, 90), "mt": cr(1330, 748, 330, 90),
  "j1": "scale=1920:1080:flags=lanczos,"+E_, "jp": cr(620, 349, 8, 60), "h1": cr(928, 522, 176, 70), "h2": cr(636, 358, 2, 50), "da": cr(440, 247, 22, 20), "we": cr(1040, 585, 195, 0), "ka": cr(712, 400, 4, 50), "pf": cr(940, 529, 170, 90),
  "fl": "scale=1920:1080:flags=lanczos,"+E_, "gi": cr(606, 341, 18, 60), "mo": cr(570, 321, 142, 20), "al": cr(616, 346, 10, 50), "je": cr(1264, 555, 8, 80, H=842), "el": cr(664, 373, 36, 60), "lo": cr(676, 380, 18, 79), "mu": cr(700, 394, 10, 67),
  "lb": cr(524, 295, 22, 83), "r6": cr(684, 342, 18, 60), "r5": cr(684, 342, 18, 60), "pc": cr(472, 266, 82, 26), "ti": cr(464, 261, 88, 30), "pe": cr(620, 349, 10, 60), "me": cr(600, 337, 20, 70)})
F_ = "assets/foto/"
FO = {"castillo": F_+"jodorowskys-du_IMG_20200912_161315.jpg", "foss": F_+"jodorowskys-du_IMG_20200912_161547.jpg", "trajes": F_+"jodorowskys-du_IMG_20200912_212645.jpg",
      "arte1": F_+"dune-2021-conc_71zahR5+jjL.jpg", "arte2": F_+"dune-2021-conc_817qhSgKIGL.jpg", "arte3": F_+"dune-2021-conc_81RHaASC9+L.jpg", "arte4": F_+"dune-2021-conc_D41VUBtXoAUYiiT.jpg", "arte5": F_+"dune-2021-conc_Dune-concept-art.jpg", "arte6": F_+"dune-2021-conc_Dune-movie-concept-art-ships-2.jpg",
      "galaxy": F_+"galaxy_1969.jpg", "omni_tapa": F_+"omni_01.jpg", "omni_herbert": F_+"omni_40.jpg", "omni_a": F_+"omni_42.jpg", "omni_b": F_+"omni_43.jpg", "omni_c": F_+"omni_44.jpg", "omni_d": F_+"omni_45.jpg", "chilton_1": F_+"chilton_vw1.jpg", "chilton_2": F_+"chilton_vw5.jpg", "chilton_3": F_+"chilton_vw6.jpg"}
