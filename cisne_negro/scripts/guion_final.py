"""De «Primera pista» al final. Lo carga video.py. Tiempos = segundos de audio/voz.wav."""
def N(t, n, a, b=None, ta=None, tb=None, **o):              # tarjeta de sección: número chico arriba, tema grande abajo
    li = [(n, 100, 330, t+.05, RO), (a, 230, 620 if b else 660, ta or t+.4, BL)]
    if b: li.append((b, 230, 850, tb or t+.8, BL))
    return X(t, li, **o)
P3 = [
 # 1. los colores
 N(352.35, "PRIMERA PISTA", "LOS COLORES", ta=353.2), f(354.12, "ro", 131.0, 132.05), f(355.45, "tr", 98.15, 99.15, tx=[("BLANCO", 355.7, 0), ("Y ROSADO", 356.2, 0)]), f(356.95, "tr", 55.03, 55.95),
 f(357.95, "ro", 135.45, 137.3, cap="LILY", ct=358.0), f(359.5, "tr", 72.95, 73.9, tx=[("NEGRO", 359.5, 0), ("Y GRIS", 359.6, 0)]), f(360.35, "ro", 9.3, 11.2), c(361.95, "ropa"), s(364.0, "050"),
 # 2. los espejos
 N(365.6, "SEGUNDA PISTA", "LOS ESPEJOS", ta=366.6), s(367.6, "108"), s(368.85, "133", tx=[("EN LA CASA", 369.0, 0)]), f(369.85, "ro", 113.75, 114.75, tx=[("EN LOS ENSAYOS", 369.95, 0)]), s(370.85, "111", tx=[("EN EL CAMERINO", 370.95, 0)]),
 X(371.8, [("EN LAS VENTANAS", 130, 500, 371.9, BL), ("DEL METRO", 200, 730, 372.4, RO)]), s(373.0, "062", tx=[("EL REFLEJO", 374.0, 0)]), f(375.6, "tr", 100.36, 101.2, tx=[("NO HACE LO MISMO", 375.6, 1)]),
 f(377.0, "x1", 113.5, 118), c(379.5, "borra"), c(385.4, "efectos"), f(389.95, "tr", 60.0, 61.05), s(391.6, "026"), c(394.2, "trozo"),
 # 3. la mamá
 N(397.3, "TERCERA PISTA", "LA MAMÁ", ta=398.3), s(399.2, "042", cap="ERICA", sub="Barbara Hershey", ct=399.4), X(402.45, [("SE LO RECUERDA", 150, 500, 402.5, BL), ("CADA VEZ QUE PUEDE", 130, 710, 403.1, RO)]),
 s(404.25, "032", tx=[("LA CUIDA,", 404.3, 0), ("LA VISTE", 405.1, 0)]), f(405.95, "tr", 92.8, 93.42), f(406.95, "tr", 122.64, 123.14), s(407.8, "037", tx=[("RETRATOS", 410.0, 0), ("DE NINA", 410.7, 1)]), f(411.35, "tr", 52.75, 53.45), f(412.3, "tr", 103.15, 104.35, tx=[("UNA JAULA", 413.3, 1)]),
 # 4. Beth
 N(414.0, "CUARTA PISTA", "BETH", ta=415.05), s(415.8, "077"), s(417.55, "021", cap="WINONA RYDER", sub="Es Beth", ct=418.6), f(419.65, "be", 18.4, 21.9), f(421.9, "es", 51.95, 52.9, cap="WINONA RYDER, 1990", sub="El joven manos de tijera"), s(423.4, "e:rb", cap="1994", sub="Reality Bites", ct=423.5, cx=.35),
 s(425.1, "126"), c(426.95, "ryder"), s(430.0, "e:sust_1", cap="LA SUSTANCIA", sub="2024", ct=430.9), s(432.15, "e:sust_2", tx=[("¿LA DESMENUZAMOS?", 433.0, 0)]),
 X(434.85, [("NINA LE ROBA A BETH", 90, 300, 434.9, G), ("UN LABIAL", 190, 560, 436.42, BL), ("UNOS ARETES", 190, 790, 437.4, BL)]), s(438.25, "059"), s(439.35, "004", tx=[("SU FUTURO", 440.6, 1)]),
 s(441.4, "082", tx=[("LA PERFECCIÓN", 442.4, 0)]), f(443.4, "be", 25.0, 26.8, tx=[("EL TIEMPO", 444.2, 1)]),
 # 5. la música
 N(445.0, "QUINTA PISTA", "LA MÚSICA", ta=447.2), c(448.0, "mansell"), c(449.75, "onda"), f(456.6, "tr", 86.72, 88.1), X(459.0, [("BASADA EN", 100, 420, 459.0, G), ("CHAIKOVSKI", 210, 680, 460.9, BL)], bg="e:sl798767_1"),
 X(462.45, [("NO PUDO COMPETIR", 150, 420, 463.0, BL), ("OSCAR A MEJOR", 90, 640, 464.1, BL), ("BANDA SONORA", 130, 790, 464.7, BL)], rojo=1),
 # 6. los créditos
 N(465.7, "SEXTA PISTA", "LOS CRÉDITOS", ta=467.6), s(468.9, "023", z0=.12, cap="LOS CRÉDITOS REALES", ct=469.0), c(473.2, "creditos"),
 # rebobinemos
 c(481.95, "rebobina2"), s(483.6, "083", tx=[("EL CISNE NEGRO", 484.3, 0)]), N(485.4, "PRIMERO", "LA CÁMARA", ta=485.9), f(486.95, "sl", 283.2, 286.6, tx=[("DE LEJOS", 489.0, 0)]), s(490.1, "028", z0=.1, tx=[("DENTRO DEL ESCENARIO", 491.9, 0)]), X(493.4, [("NO ESTÁS VIENDO", 150, 500, 493.5, BL), ("BAILAR A NINA", 190, 730, 494.1, BL)]), s(494.95, "125", z0=.1, tx=[("CON NINA", 495.6, 1)]), X(496.7, [("SEGUNDO", 100, 330, 496.75, RO), ("LAS PLUMAS", 230, 660, 497.0, BL)], bg="091"), s(498.0, "076"), s(498.85, "005", tx=[("LOS BRAZOS", 499.0, 1)], cx=.9), s(500.0, "089", tx=[("LAS ALAS", 501.4, 0)], z0=.08),
 s(502.0, "119"), s(504.25, "103", tx=[("ELLA", 505.0, 0), ("Y TÚ", 505.5, 1)]), N(506.15, "TERCERO", "DE LEJOS", ta=507.5), c(508.4, "sombra"),
 f(513.25, "ro", 146.0, 147.6, tx=[("EN SU CABEZA", 514.3, 0)]), s(515.35, "068"), X(518.2, [("ALGO INCÓMODO", 190, 600, 518.9, BL)]), s(519.85, "130"), X(521.8, [("Y TÚ TAMBIÉN", 150, 500, 521.9, BL), ("APLAUDÍAS", 230, 740, 522.8, BL)], rojo=1),
 # ¿el ballet es así?
 X(524.4, [("UNA PREGUNTA JUSTA", 80, 300, 524.5, G), ("¿EL BALLET ES ASÍ", 160, 560, 525.85, BL), ("DE VERDAD?", 160, 750, 526.8, RO)]), f(527.75, "sl", 100, 103.2, cap="BAILARINES PROFESIONALES", sub="Sarah Lane en escena", ct=529.5), f(530.1, "sl", 200, 203),
 c(532.0, "opina"), s(537.6, "020"), f(539.8, "sl", 34.5, 37.5, tx=[("NO ES DOCUMENTAL", 540.2, 0)]), s(541.7, "078", tx=[("TERROR", 542.3, 1)]), s(543.75, "066", tx=[("CAMBIA LAS ZAPATILLAS", 543.9, 0)]), X(544.7, [("POR UN TRABAJO", 140, 380, 544.8, BL), ("POR UNA CARRERA", 140, 590, 545.75, BL), ("POR LAS NOTAS", 140, 800, 546.6, BL)]),
 f(547.65, "ro", 170.6, 174.4, tx=[("¿A QUIÉN CONOCES ASÍ?", 548.3, 0)]), X(550.1, [("O ERES TÚ", 250, 640, 550.3, BL)], rojo=1),
 # ¿se muere?
 X(551.55, [("LA PREGUNTA DE SIEMPRE", 80, 330, 551.6, G), ("¿NINA SE MUERE?", 200, 660, 553.0, BL)]), s(554.4, "041"), c(555.75, "blanco"), s(558.2, "105", tx=[("SÍ, SE MUERE", 559.2, 0)]), X(561.6, [("LA HERIDA", 210, 500, 561.8, BL), ("ESTÁ EN SU CABEZA", 140, 740, 563.3, RO)]), f(564.6, "tr", 109.55, 110.35), s(565.95, "128", tx=[("LA NIÑA", 566.8, 0)]), s(567.55, "075", tx=[("EL CUARTO ROSADO", 567.9, 0)]),
 X(569.2, [("MI LECTURA", 100, 330, 569.8, RO), ("DA LO MISMO", 190, 600, 571.6, BL), ("SI SE MUERE O NO", 110, 780, 572.4, BL)]), X(573.9, [("LO TERRIBLE", 180, 500, 573.95, RO), ("ES OTRA COSA", 150, 730, 574.5, BL)]), s(575.45, "104", tx=[("Y ESTÁ FELIZ", 577.2, 0)]), s(578.25, "018", tx=[("PERFECTO", 579.4, 0)]),
 s(580.05, "069", cap="LILY", ct=580.3, z0=.08), X(583.55, [("LILY LA INVITA", 140, 380, 583.7, BL), ("LILY LA DEFIENDE", 140, 590, 585.2, BL), ("LILY LA FELICITA", 140, 800, 588.2, BL)]), X(589.6, [("LA ÚNICA QUE QUERÍA", 110, 330, 589.7, G), ("DESTRUIR A NINA", 170, 570, 590.6, BL), ("ERA NINA", 230, 830, 591.6, BL)], rojo=1), c(592.85, "dos"),
 # los datos
 X(597.65, [("6 DATOS", 330, 600, 598.9, RO), ("QUE NO SABÍAS", 120, 800, 600.2, BL)]), N(601.2, "NÚMERO 1", "LA COSTILLA", ta=602.0), f(603.05, "x3", 50.5, 57), X(605.55, [("PIDIÓ UN MÉDICO", 140, 480, 605.7, BL), ("NO HABÍA", 230, 740, 606.7, RO)]), f(607.55, "x3", 94, 97, tx=[("SIN DINERO", 608.8, 0)]),
 N(610.15, "NÚMERO 2", "POR SKYPE", ta=610.7), c(611.2, "skype"), f(613.6, "x3", 28, 31), f(615.3, "os", 56.65, 57.85, cap="MILA KUNIS", sub="Premios Oscar, 2011"), f(617.0, "x3", 105, 110), c(619.55, "separa"),
 N(625.6, "NÚMERO 3", "LAS CARTAS", "DE LA MAMÁ", ta=626.4, tb=627.0), f(627.8, "be", 70, 74), c(629.0, "hershey"), c(631.15, "carta"), f(634.3, "x3", 200, 206), N(638.1, "NÚMERO 4", "¿ES UNA COPIA?", ta=638.9),
 s(640.2, "e:pb_4", cap="PERFECT BLUE", sub="Satoshi Kon", ct=641.4), s(642.25, "e:pb_7", tx=[("1997", 643.4, 0)]), s(644.7, "e:pb_10", tx=[("UNA CANTANTE", 645.0, 0)]), s(645.95, "e:pb_8"), c(646.8, "mima"),
 f(650.4, "x1", 118.5, 122), f(652.4, "x1", 230, 234, tx=[("NO FUE INFLUENCIA", 653.0, 1)]), X(654.1, [("ANÓTALA", 110, 380, 655.4, G), ("PERFECT BLUE", 210, 650, 655.5, BL)], bg="e:pb_12"),
 N(657.05, "NÚMERO 5", "LUCHA LIBRE", ta=657.6), f(658.75, "wr", 117.3, 118.25), f(660.05, "wr", 112.75, 114.2), f(661.4, "x1", 252, 256, tx=[("UNA SOLA HISTORIA", 662.8, 0)]), c(663.85, "romance"), f(667.7, "wr", 125.0, 125.8, cap="EL LUCHADOR", sub="2008"), s(669.0, "019", tx=[("EL CISNE NEGRO", 669.6, 0)]),
 # dato 6
 X(671.15, [("Y EL ÚLTIMO", 170, 500, 671.3, BL), ("LO PROMETIDO", 170, 720, 672.5, RO)]), N(673.75, "NÚMERO 6", "¿QUIÉN BAILÓ?", ta=674.9), f(675.9, "sl", 88, 92, cap="SARAH LANE", sub="La doble", ct=676.4), f(677.5, "sl", 107, 110.5, cap="AMERICAN BALLET THEATRE", sub="Nueva York", ct=678.2), f(679.6, "sl", 432, 436),
 f(682.95, "nw", 1.0, 3.5), f(685.5, "nw", 168, 171), f(687.45, "ro", 114.95, 116.2, tx=[("EN UN AÑO", 688.4, 0)]), f(689.3, "ro", 133.4, 134.6), X(690.3, [("GANÓ", 170, 380, 690.7, BL), ("SUBIÓ AL ESCENARIO", 130, 590, 691.4, BL), ("AGRADECIÓ", 170, 820, 692.5, BL)]), X(694.3, [("A SARAH LANE", 150, 500, 694.4, BL), ("NO LA NOMBRÓ", 200, 740, 695.3, RO)]),
 f(696.4, "sl", 448, 452, tx=[("UN MES DESPUÉS", 696.45, 0)]), c(698.1, "cinco"), f(704.7, "sl", 484, 488, tx=[("NO HABLAR", 706.4, 0), ("DEL TEMA", 707.0, 1)]),
 c(707.6, "millepied"), s(709.75, "043", cap="EL PRÍNCIPE", sub="Benjamin Millepied", ct=712.6, cx=0), f(713.7, "tr", 70.25, 71.45), f(715.8, "os", 35.6, 37.4, tx=[("SU PAREJA", 717.4, 0)]),
 f(718.3, "x1", 262, 266), c(720.45, "planos"), c(728.45, "vs", a=("ro", 39, 43), b=("sl", 170, 176), na="NATALIE", nb="SARAH", tx=[("¿QUIÉN", 728.5, 0), ("MIENTE?", 728.8, 1)]),
 f(731.0, "sl", 592, 595, tx=[("CUERPO ENTERO", 731.8, 0)]), s(732.7, "121", tx=[("LOS PIES", 733.2, 0)]), f(733.7, "x1", 219, 223), s(735.2, "048", tx=[("LA CARA", 735.75, 0), ("Y LOS BRAZOS", 736.2, 0)]), X(737.0, [("5 % Y 139", 200, 420, 737.1, RO), ("LOS DOS PUEDEN", 130, 660, 737.7, BL), ("SER CIERTOS", 130, 830, 738.4, BL)]),
 c(739.85, "revisa"), c(741.75, "cara"), c(748.25, "lista"), X(755.35, [("¿PORTMAN MERECÍA", 140, 500, 755.5, BL), ("EL OSCAR?", 230, 750, 756.5, RO)]), X(757.55, [("YO CREO", 180, 480, 757.7, BL), ("QUE SÍ", 260, 760, 759.0, BL)]), f(759.9, "tr", 69.35, 70.2), s(761.2, "027", z0=.08, tx=[("LA CARA", 761.9, 0)]), f(764.15, "sl", 568, 572, tx=[("NO COSTABA NADA", 765.3, 0)]),
 f(766.6, "tr", 107.62, 108.6), f(768.25, "ro", 163.4, 165.0, tx=[("SU DOBLE", 769.5, 0)]), f(770.6, "tr", 51.65, 52.6, tx=[("EL LUGAR", 770.9, 0)]), f(771.5, "sl", 664, 667.5, tx=[("LE QUITARON EL SUYO", 772.8, 1)]),
 # cierre
 X(774.0, [("¿CUÁNTO CUESTA", 160, 500, 774.2, BL), ("SER PERFECTO?", 190, 730, 775.0, BL)]), f(776.75, "sl", 742, 746, tx=[("¿QUIÉN PAGA?", 777.4, 1)]),
 c(778.75, "logo"), X(781.65, [("PARA LLEVAR", 220, 520, 782.4, BL), ("OTRA PELÍCULA", 130, 740, 783.5, RO)]), f(784.6, "wr", 18.0, 20.36, cap="EL LUCHADOR", sub="Darren Aronofsky, 2008", ct=785.3), c(787.25, "mismo"), f(789.75, "wr", 98.95, 99.95, tx=[("EL CUERPO", 790.5, 0)]), f(791.3, "wr", 126.0, 127.2, tx=[("POR UN APLAUSO", 791.5, 1)]),
 X(792.8, [("AHORA TE LEO", 190, 600, 793.3, BL)]), X(794.8, [("¿NINA SE MUERE", 170, 500, 794.95, BL), ("O NO?", 230, 760, 795.7, RO)]), c(796.35, "vs", a=("ro", 82, 87), b=("sl", 180, 186), na="NATALIE", nb="SARAH", tx=[("¿A QUIÉN", 796.4, 0), ("LE CREES?", 796.7, 1)]),
 X(799.25, [("DÉJALO EN LOS", 130, 480, 799.35, BL), ("COMENTARIOS", 210, 730, 800.0, RO)]), X(801.5, [("MIENTRAS ALMUERZAS", 120, 380, 803.4, BL), ("MIENTRAS TRABAJAS", 120, 590, 804.4, BL), ("O LO QUE SEA", 120, 800, 805.3, BL)]), c(806.35, "logo", pie="SUSCRÍBETE Y DALE LIKE"), c(809.95, "semana"), c(812.15, "logo", pie="NOS VEMOS EN LA PRÓXIMA"),
]
def _sin_vacio(P_, tope):
    """Ninguna tarjeta parte vacía: si el primer texto tarda poco, entra con la tarjeta; si tarda más, la tarjeta espera."""
    q = []
    for p in P_:
        t, k, d, o = p
        if o.get("li") and not isinstance(t, tuple):
            li = sorted(o["li"], key=lambda x: x[3]); w = V(li[0][3])-V(t)
            if w > .7: t = li[0][3]-.04
            elif w > .1 and tope: o = {**o, "li": [(*li[0][:3], t, *li[0][4:])]+li[1:]}
        q.append((t, k, d, o))
    return q
P3 = _sin_vacio(P3, 1); P[:] = _sin_vacio(P, 0)
GRS = (120, 118, 116)
def _marco(im, a, x, y, w, h): im[y:y+h, x:x+w] = llena(a, w, h, cy=.25)
def c_ropa(tn, tl, a, b, o):                                # la ropa de Nina se oscurece
    im = np.full((H, W, 3), 8, np.uint8)
    for j, (k, cx, q) in enumerate((("054", .68, 361.95), ("088", .72, 362.3), ("029", .52, 362.65), ("036", .5, 363.1))):
        if tn < V(q): continue
        e_ = ea((tn-V(q))/.3); y = int((1-e_)*H); w = 471; im[y:, j*483:j*483+w] = llena(film(k), w, H, tl/2.5, cy=.4, cx=cx)[:H-y]
    return im
def _camara(im, x, y, z, op):                               # silueta simple de cámara y trípode
    m = np.zeros((H, W), np.uint8); p = lambda *q: tuple(int(v) for v in q)
    cv2.rectangle(m, p(x-90*z, y-60*z), p(x+70*z, y+45*z), 255, -1); cv2.fillPoly(m, [np.int32([(x+70*z, y-20*z), (x+125*z, y-48*z), (x+125*z, y+34*z), (x+70*z, y+8*z)])], 255); cv2.circle(m, p(x-50*z, y-100*z), int(42*z), 255, -1); cv2.circle(m, p(x+35*z, y-95*z), int(34*z), 255, -1)
    for d in (-95, 0, 95): cv2.line(m, p(x, y+45*z), p(x+d*z, y+290*z), 255, int(11*z), cv2.LINE_AA)
    cv2.circle(m, p(x-210*z, y-75*z), int(42*z), 255, -1); cv2.ellipse(m, p(x-210*z, y+130*z), p(70*z, 160*z), 0, 0, 360, 255, -1); k = (m.astype(np.float32)/255*op)[..., None]; im[:] = (im*(1-k)+np.array((206, 202, 196), np.float32)*k).astype(np.uint8)
def c_borra(tn, tl, a, b, o):                               # el equipo aparece en los espejos y se borra
    im = fondo().copy(); g = (tn-V(383.95))/1.1
    for j, x in enumerate((90, 690, 1290)):
        h0, h1 = 90, 760; im[h0:h1, x:x+540] = np.linspace(62, 34, h1-h0)[:, None, None].astype(np.uint8); cv2.rectangle(im, (x, h0), (x+540, h1), (150, 122, 84), 12)
        if tn > V(381.0+j*.35): _camara(im, x+320, 390, 1., ea((tn-V(381.0+j*.35))/.3)*.75*(1-min(max(g*1.6-j*.3, 0), 1)))
    if tn < V(383.3): tc(im, "LOS ESPEJOS" if tn < V(381.0) else "SE VE EL EQUIPO", 130, 960, 379.7 if tn < V(381.0) else 381.05, tn, BL if tn < V(381.0) else RO)
    else: tc(im, "BORRADO POR COMPUTADOR", 86, 960, 383.4, tn)
    return im
def c_efectos(tn, tl, a, b, o):
    im = fondo().copy(); k = min(max((tn-V(386.2))/1.6, 0), 1); k = 1-(1-k)**3; t = str(int(round(220*k))); tc(im, "CERCA DE", 90, 270, 385.4, tn, (190, 186, 180)); poner(im, capa(t, 420, RO), W/2-arc(420).getlength(t)/2, 680) if tn > V(386.2) else 0; tc(im, "PLANOS CON EFECTOS DIGITALES", 76, 860, 387.9, tn); return im
def c_trozo(tn, tl, a, b, o):                               # un trozo de espejo con el reflejo de Nina
    im = np.full((H, W, 3), 14, np.uint8); d = int(26*tl/3); q = np.int32([(880, 70), (1330, 190+d//3), (1240, 560), (1420, 800), (930, 960), (690, 610), (770, 330)])+np.int32([0, -d]); m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [q], 255, cv2.LINE_AA)
    r = np.roll(llena(film("006"), W, H, tl/6, cy=.4), -260, 1); k = (m.astype(np.float32)/255*ea(tl/.3))[..., None]; im = (im*(1-k)+r*k).astype(np.uint8); cv2.polylines(im, [q], True, (226, 232, 238), 5, cv2.LINE_AA); cv2.polylines(im, [q+np.int32([9, 9])], True, (110, 118, 126), 2, cv2.LINE_AA)
    if tn < V(395.5): tc(im, "UN PEDAZO", 82, 480, 394.4, tn, x=70, al="l"); tc(im, "DE ESPEJO", 82, 610, 394.7, tn, RO, x=70, al="l")
    else: tc(im, "SU PROPIO", 82, 480, 395.9, tn, x=70, al="l"); tc(im, "REFLEJO", 82, 610, 396.2, tn, RO, x=70, al="l")
    return im
def c_ryder(tn, tl, a, b, o):
    im = fondo().copy(); im[:, 80:800] = retrato("ryder_1", 720, tl/4, .15); tc(im, "«YA NO ERES", 100, 480, 428.0, tn, x=880, al="l"); tc(im, "LA JOVENCITA»", 100, 630, 428.7, tn, RO, x=880, al="l"); tc(im, "Lo que le dijeron, según contó ella", 40, 730, 429.1, tn, (190, 186, 180), x=884, w=600, wd=100, al="l"); return im
def c_mansell(tn, tl, a, b, o):
    im = fondo().copy(); im[:, 1040:1800] = retrato("mansell", 760, tl/3, .15); tc(im, "CLINT", 140, 500, 448.6, tn, x=110, al="l"); tc(im, "MANSELL", 140, 680, 448.9, tn, RO, x=110, al="l"); tc(im, "Compositor", 56, 780, 449.0, tn, (190, 186, 180), x=116, w=600, wd=100, al="l"); return im
def c_onda(tn, tl, a, b, o):                                # la melodía limpia se deforma
    im = fondo().copy(); x = np.arange(60, W-60, 4); g = min(max((tn-V(451.4))/1.2, 0), 1); g2 = min(max((tn-V(453.4))/2.5, 0), 1); f0 = tl*3; u = x/W*22; y = np.sin(u-f0)*110+np.sin(u*2-f0*1.3)*40
    r = np.random.default_rng(int(tl*12)); y = y*(1+.5*g)+g*(np.sin(u*5.3+f0*2)*70+np.sign(np.sin(u*3.1-f0))*45)+g2*r.normal(0, 48, len(x)); p = np.int32(np.stack([x, 500+y], 1)); col = tuple(int(BL[i]*(1-g)+RO[i]*g) for i in range(3))
    if tn > V(455.3): p[:, 0] = W-p[:, 0]
    cv2.polylines(im, [p], False, col, 9, cv2.LINE_AA)
    if tn < V(451.35): tc(im, "EL LAGO DE LOS CISNES", 110, 900, 450.0, tn)
    elif tn < V(452.3): tc(im, "DEFORMADO", 150, 910, 451.5, tn, RO)
    else:
        for t, q, xx in (("MÁS OSCURO", 452.4, 290), ("RUIDO", 453.7, 700), ("RESPIRACIONES", 454.2, 1150), ("AL REVÉS", 456.0, 1650)): tc(im, t, 54, 900, q, tn, x=xx)
    return im
CRED = (("ERICA", "LA REINA", 473.35, ("tr", 53.2)), ("THOMAS", "EL CABALLERO", 474.7, ("tr", 50.75)), ("BETH", "EL CISNE MORIBUNDO", 475.95, ("be", 17.95+.6)), ("LILY", "EL CISNE NEGRO", 478.0, ("tr", 97.0)), ("NINA", "LA REINA DE LOS CISNES", 479.8, ("tr", 74.2)))
@lru_cache(8)
def CARA(src, ss): return niv(_lee(src, ss, 1, .1, 1920, 842, ("eq=gamma=2:saturation=1.25," if src == "be" else "")+FILM))[0]
def c_creditos(tn, tl, a, b, o):
    im = np.full((H, W, 3), 10, np.uint8); j = max([i for i, q in enumerate(CRED) if tn >= V(q[2])] or [0]); im[:, 1200:] = llena(CARA(*CRED[j][3]), 720, H, tl/9, cy=.4, cx=(.42, .62, .42, .4, .62)[j])
    for i, (n, r, q, _) in enumerate(CRED):
        k = 1 if i == j else 0; tc(im, n, 46, 150+i*195, q, tn, (190, 186, 180) if k else GRS, x=100, w=700, al="l"); tc(im, r, 64, 226+i*195, q+.12, tn, (RO if k else (170, 166, 162)), x=98, al="l")
    return im
def c_rebobina2(tn, tl, a, b, o):
    T_ = TIRA(); u = min(1, tl/(b-a)); y = int((len(T_)-H)*(.62-.6*u)); im = np.full((H, W, 3), 6, np.uint8); im[:, 240:1680] = (T_[y:y+H]*.5).astype(np.uint8); im[::3] = (im[::3]*.75).astype(np.uint8); tc(im, "«", 150, 190, 482.0, tn, RO, x=330); tc(im, "REBOBINEMOS", 180, 610, 482.3, tn); return im
def c_sombra(tn, tl, a, b, o):                              # plano general real: brazos normales, alas en la sombra
    t1 = V(511.3); x = film("011"); k = min(max((tn-t1)/1.6, 0), 1); k = k*k*(3-2*k); z = W/x.shape[1]*(1+.45*k+.02*tl); im = cv2.warpAffine(x, np.float32([[z, 0, (W-x.shape[1]*z)*.5], [0, z, (H-x.shape[0]*z)*(.5-.25*k)]]), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    frase(im, [("BRAZOS", 509.0, 0), ("NORMALES", 509.3, 0)] if tn < t1 else [("LAS ALAS", 511.3, 0), ("EN SU SOMBRA", 511.9, 1)], tn, z=130, y=1010); return im
def c_opina(tn, tl, a, b, o):
    im = fondo().copy(); im[180:900, 957:963] = GRS; tc(im, "UNOS", 60, 300, 532.05, tn, (190, 186, 180), x=480); tc(im, "LA ODIARON", 96, 560, 532.4, tn, RO, x=480); tc(im, "OTROS", 60, 300, 533.3, tn, (190, 186, 180), x=1440); tc(im, "LOCURA", 100, 470, 534.0, tn, x=1440); tc(im, "EXAGERADA", 100, 580, 534.7, tn, x=1440)
    tc(im, "DESGASTE", 100, 750, 535.8, tn, x=1440); tc(im, "BIEN CONTADO", 90, 860, 536.4, tn, x=1440); return im
def c_blanco(tn, tl, a, b, o):
    im = llena(CARA("tr", 127.6), W, H, tl/3); g = min(max((tn-V(556.1))/.7, 0), 1); im = (im*(1-g)+250*g).astype(np.uint8)
    if g >= 1: tc(im, "SOLO QUEDAN", 100, 500, 557.0, tn, (30, 28, 30)); tc(im, "LOS APLAUSOS", 190, 720, 557.4, tn, RO)
    return im
def c_dos(tn, tl, a, b, o):
    im = np.full((H, W, 3), 8, np.uint8)
    for j, (k, q, cx, t) in enumerate((("", 594.4, .5, "BLANCO"), ("114", 595.5, .5, "NEGRO"))):
        if tn >= V(q): e_ = ea((tn-V(q))/.3); y = int((1-e_)*H); im[y:, (0, 966)[j]:(954, 1920)[j]] = llena(CARA("tr", 127.75 if j == 0 else 128.3), 954, H, tl/5, cx=(.5, .5)[j])[:H-y]; tc(im, t, 90, 130, q+.1, tn, (BL, RO)[j], x=(60, 1026)[j], al="l")
    if tn < V(594.4): tc(im, "LA FRASE DEL BALLET", 120, 580, 592.85, tn)
    if tn > V(596.0): im[700:] = (im[700:]*np.linspace(1, .12, H-700)[:, None, None]).astype(np.uint8); frase(im, [("LA MISMA", 596.3, 0), ("PERSONA", 596.7, 1)], tn)
    return im
def c_skype(tn, tl, a, b, o):                               # ilustración de una videollamada, con foto real
    im = np.full((H, W, 3), (18, 24, 34), np.uint8); im[70:900, 260:1660] = llena(img(R+"/assets/extra/kunis.jpg"), 1400, 830, tl/3, cy=.42); cv2.rectangle(im, (260, 70), (1660, 900), (60, 72, 90), 4); cv2.rectangle(im, (1400, 690), (1630, 870), (40, 48, 62), -1); cv2.circle(im, (1515, 755), 30, (150, 160, 175), -1); cv2.ellipse(im, (1515, 850), (58, 52), 0, 180, 360, (150, 160, 175), -1)
    for j, k in enumerate(((60, 72, 90), RO, (60, 72, 90))): cv2.circle(im, (840+j*120, 985), 42, k, -1, cv2.LINE_AA)
    tc(im, "MILA KUNIS", 62, 850, 611.3, tn, x=300, al="l"); tc(im, "Ilustración", 28, 1040, 611.4, tn, (150, 146, 142), x=60, w=500, wd=100, al="l"); return im
def c_separa(tn, tl, a, b, o):
    im = fondo().copy(); k = ea((tn-V(620.0))/.8) if tn > V(620.0) else 0; k -= ea((tn-V(624.0))/.6) if tn > V(624.0) else 0; g = int(330*k)
    for j, (n, t) in enumerate((("portman_1", "NATALIE"), ("kunis", "MILA"))): x = (430-g, 970+g)[j]; im[90:800, x:x+520] = llena(img(f"{R}/assets/extra/{n}.jpg"), 520, 710, tl/6, cy=.12); tc(im, t, 54, 775, 619.6, tn, x=x+20, al="l")
    if tn < V(621.7): tc(im, "SEPARADAS", 130, 970, 620.0, tn, RO)
    elif tn < V(623.0): tc(im, "RIVALIDAD REAL", 130, 970, 621.8, tn)
    else: tc(im, "NO FUNCIONÓ" if tn < V(624.0) else "SIGUIERON AMIGAS", 130, 970, 623.1 if tn < V(624.0) else 624.05, tn, RO if tn < V(624.0) else BL)
    return im
def c_hershey(tn, tl, a, b, o):
    im = fondo().copy(); im[:, 80:840] = retrato("hershey", 760, tl/3, .1); tc(im, "BARBARA", 130, 480, 629.05, tn, x=920, al="l"); tc(im, "HERSHEY", 130, 630, 629.3, tn, RO, x=920, al="l"); tc(im, "Es Erica, la mamá", 52, 730, 630.0, tn, (190, 186, 180), x=924, w=600, wd=100, al="l"); return im
def c_carta(tn, tl, a, b, o):                               # ilustración: una carta para Nina
    im = fondo().copy(); y0 = int(70+90*(1-ea(tl/.4))); im[y0:y0+960, 560:1360] = (240, 234, 222)
    def lin(t, z, y, q, col=(38, 34, 40)):
        if tn >= V(q): L_ = capa(t, z, col, 500, 100); poner(im, (L_[0], L_[1]*0, L_[2], L_[3]), 640, y0+y, ea((tn-V(q))/.3))
    lin("Querida Nina:", 76, 170, 632.1); k = min(max((tn-V(632.3))/1.2, 0), 1)*7
    for j in range(7): w = int((620, 590, 640, 560, 610, 630, 330)[j]*min(max(k-j, 0), 1)); im[y0+260+j*68:y0+266+j*68, 640:640+w] = (150, 144, 140)
    lin("Tu mamá", 76, 850, 633.1, RO); tc(im, "Ilustración", 28, 1040, 631.2, tn, (150, 146, 142), x=60, w=500, wd=100, al="l"); return im
def c_mima(tn, tl, a, b, o):
    im = np.full((H, W, 3), 8, np.uint8)
    for j, (t, q) in enumerate((("MIMA", 648.0), ("NINA", 649.1))):
        if tn >= (a if j == 0 else V(648.9)): im[:, (0, 966)[j]:(954, 1920)[j]] = llena(film("e:pb_3") if j == 0 else CARA("ro", 139.9), 954, H, tl/4, cx=(.45, .62)[j]); tc(im, t, 150, 960, q, tn, (BL, RO)[j], x=(480, 1446)[j])
    return im
@lru_cache(4)
def LUCH(ss): return niv(_lee("wr", ss, 1, .1, 1920, 842, "eq=gamma=1.45,crop=648:284:36:84,scale=1920:842:flags=lanczos,unsharp=5:5:.7"))[0]
def c_romance(tn, tl, a, b, o):
    im = np.full((H, W, 3), 8, np.uint8); k = ea((tn-V(666.35))/.7) if tn > V(666.35) else 0; g = int(110*k); L_, R_ = llena(CARA("tr", 62.4), 954, H, tl/5, cx=.45), llena(LUCH(108.6), 954, H, tl/5, cx=.35); w = 954-g
    im[g:H-g, :w] = L_[g:H-g, :w]; 
    if tn > V(665.4): im[g:H-g, W-w:] = R_[g:H-g, 954-w:]
    if k <= 0: tc(im, "BAILARINA", 100, 960, 664.6, tn, x=480); tc(im, "LUCHADOR", 100, 960, 665.4, tn, RO, x=1440)
    else: tc(im, "DOS PELÍCULAS", 120, 600, 666.8, tn)
    return im
def _malla(im, n, cols, x0, y0, paso, r, col):
    for i in range(n): cv2.rectangle(im, (x0+(i % cols)*paso, y0+(i//cols)*paso), (x0+(i % cols)*paso+r, y0+(i//cols)*paso+r), col(i), -1)
def c_cinco(tn, tl, a, b, o):                               # 100 cuadros: 5 y 95, según Lane
    im = fondo().copy(); q1, q2 = V(700.2), V(702.9); _malla(im, 100, 10, 90, 120, 84, 70, lambda i: RO if i < 5 and tn > q1+i*.06 else (BL if i >= 5 and tn > q2+(i-5)*.008 else (70, 68, 72)))
    tc(im, "SEGÚN LANE", 60, 200, 698.3, tn, (190, 186, 180), x=1040, al="l"); tc(im, "CUERPO ENTERO", 68, 300, 699.0, tn, x=1040, al="l"); tc(im, "5 %", 230, 560, 700.2, tn, RO, x=1030, al="l"); tc(im, "PORTMAN", 64, 640, 701.6, tn, x=1040, al="l"); tc(im, "EL RESTO", 130, 830, 702.9, tn, x=1036, al="l"); tc(im, "SARAH LANE", 64, 910, 703.8, tn, x=1040, al="l"); return im
def c_planos(tn, tl, a, b, o):                              # 139 planos: 111 y 28, según el director
    im = fondo().copy(); n = int(139*min(max((tn-V(721.2))/1.5, 0), 1)); q1, q2 = V(725.2), V(727.4); _malla(im, n, 12, 80, 90, 76, 62, lambda i: RO if i >= 111 and tn > q2+(i-111)*.01 else (BL if i < 111 and tn > q1+i*.006 else (104, 100, 106)))
    tc(im, "PLANOS DE BAILE", 60, 200, 720.45, tn, (190, 186, 180), x=1080, al="l"); tc(im, "139", 220, 400, 722.7, tn, x=1070, al="l"); tc(im, "SEGÚN EL DIRECTOR", 46, 480, 723.95, tn, (190, 186, 180), x=1080, w=700, al="l"); tc(im, "111 PORTMAN", 80, 700, 725.2, tn, x=1078, al="l"); tc(im, "28 SU DOBLE", 80, 850, 727.4, tn, RO, x=1078, al="l"); return im
def c_millepied(tn, tl, a, b, o):
    im = fondo().copy(); im[:, 1040:1800] = retrato("millepied", 760, tl/3, .1); tc(im, "EL COREÓGRAFO", 76, 440, 707.8, tn, x=100, al="l"); tc(im, "BENJAMIN", 120, 600, 708.1, tn, RO, x=98, al="l"); tc(im, "MILLEPIED", 120, 730, 708.3, tn, RO, x=98, al="l"); return im
def c_revisa(tn, tl, a, b, o):
    im = (cv2.GaussianBlur(llena(lane(0, 360, 890), W, H), (0, 0), 40)*.35).astype(np.uint8); im[:, 1080:1800] = llena(lane(0, 360, 890), 720, H, tl/3, cy=.2); tc(im, "LO QUE SÍ", 140, 500, 740.4, tn, x=100, al="l"); tc(im, "SE PUEDE REVISAR", 74, 640, 740.8, tn, RO, x=100, al="l"); return im
def c_cara(tn, tl, a, b, o):                                # esquema: cuerpo de una bailarina + cara de Portman (sin fabricar el resultado)
    im = fondo().copy(); im[60:860, 130:790] = llena(lane(2, 372, 905), 660, 800, tl/7, cy=.2); tc(im, "EL CUERPO", 80, 960, 742.6, tn, x=460); tc(im, "Una bailarina profesional", 40, 1025, 743.2, tn, (190, 186, 180), x=460, w=600, wd=100)
    if tn > V(744.6): e_ = ea((tn-V(744.6))/.35); y = int((1-e_)*H); im[60+y:max(60+y, 860), 1130:1790] = llena(img(R+"/assets/extra/portman_4.jpg"), 660, 800, tl/7, cy=.1)[:max(0, 800-y)] if y < 800 else 0; poner(im, capa("+", 220, RO), 960-arc(220).getlength("+")/2, 540)
    tc(im, "LA CARA", 80, 960, 745.4, tn, x=1460); tc(im, "Natalie Portman, por computador", 40, 1025, 745.8, tn, (190, 186, 180), x=1460, w=600, wd=100); return im
def c_lista(tn, tl, a, b, o):
    im = np.full((H, W, 3), 10, np.uint8); tc(im, "SARAH LANE, EN LOS CRÉDITOS", 64, 240, 748.25, tn, (190, 186, 180)); tc(im, "DOBLE DE RIESGO", 130, 460, 750.1, tn); tc(im, "MODELO DE MANOS", 130, 630, 751.2, tn); tc(im, "DOBLE DE BAILE", 130, 840, 752.6, tn, RO)
    if tn > V(753.2): cv2.line(im, (380, 795), (380+int(1160*ea((tn-V(753.2))/.35)), 795), BL, 14, cv2.LINE_AA)
    return im
def c_mismo(tn, tl, a, b, o):
    im = np.full((H, W, 3), 8, np.uint8); im[:, :954] = llena(LUCH(106.9), 954, H, tl/3, cx=.35); im[:, 966:] = llena(CARA("tr", 116.3), 954, H, tl/3, cx=.55); im[660:] = (im[660:]*np.linspace(1, .12, H-660)[:, None, None]).astype(np.uint8); frase(im, [("CUENTAN", 788.8, 0), ("LO MISMO", 789.1, 1)], tn); return im
def c_semana(tn, tl, a, b, o):
    im = np.full((H, W, 3), 8, np.uint8)
    for j, k in enumerate(("e:prev_whiplash_1", "084", "e:prev_pianist_1")): e_ = ea((tl-j*.14)/.3); y = int((1-e_)*H); im[y:, j*644:j*644+632] = llena(film(k) if j != 1 else CARA("tr", 126.2), 632, H, tl/3)[:H-y]
    im[660:] = (im[660:]*np.linspace(1, .12, H-660)[:, None, None]).astype(np.uint8); tc(im, "CADA SEMANA", 90, 880, 810.0, tn); tc(im, "UNA PELÍCULA DISTINTA", 100, 1000, 810.6, tn, RO); return im
TICS = (362.3, 362.65, 363.1, 381.05, 383.4, 387.9, 394.4, 395.9, 428.0, 428.7, 448.6, 451.5, 452.4, 453.7, 454.2, 456.0, 473.35, 474.7, 475.95, 478.0, 479.8, 482.3, 509.0, 511.3, 532.4, 534.0, 535.8, 557.4, 594.4, 595.5, 596.3, 611.3, 620.0, 621.8, 623.1, 624.05, 629.05, 632.1, 633.1, 648.0, 649.1, 664.6, 665.4, 666.8, 700.2, 702.9, 722.7, 725.2, 727.4, 707.8, 740.4, 742.6, 745.4, 750.1, 751.2, 752.6, 788.8, 810.6)
