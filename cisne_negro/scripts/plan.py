"""Guion visual del preview 1 (hasta el inicio de las pistas). Tiempos en segundos de audio/voz.wav."""
import json, os, subprocess, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000
_x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",R+"/audio/voz.wav","-f","f32le","-ar",str(SR),"-"],capture_output=True).stdout, np.float32)
LV = len(_x)/SR
_e = np.sqrt((_x[:len(_x)//480*480].reshape(-1,480)**2).mean(1)); _e = np.convolve(_e, np.ones(7)/7, "same")
def snap(t):                      # la pausa cae siempre en el silencio más cercano, nunca dentro de una palabra
    a = max(0, int((t-.4)*100)); s = _e[a:int((t+.4)*100)]; q = np.where(s <= s.min()*1.5+1e-6)[0]
    c = q[np.argmin(np.abs(q+a-t*100))]; return (a+c)/100
_G = [(2.60,.30),(6.90,.35),(13.60,.25),(22.65,.15),(27.15,1.3),(42.1,.25),(61.6,.2),(95.1,.5),(110.35,.6),(111.6,.5),(158.9,.2),(183.0,.4),
      (198.6,.8),(214.2,.3),(253.0,.9),(259.0,.8),(290.2,.3),(292.2,.5),(296.3,.6),(326.4,.35),(328.15,.9),(332.0,.35),(346.2,.35),(347.45,1.4),(352.1,.5)]
GAPS = [(snap(t), g) for t, g in _G]; T0 = 0.12
def V(t): return T0 + t + sum(g for c, g in GAPS if t >= c)
FIN = V(LV); DUR = FIN + 2.6
F = lambda t, img, **o: (t, "foto", img, o)
C = lambda t, tipo, **o: (t, tipo, None, o)
PLAN = [
 # gancho: cambios cada 1,5-2,5 s, el baile primero
 F(-1,"000",slam="¿QUIÉN BAILÓ?",sz=250), F(1.45,"x:portman_1",cap="NATALIE PORTMAN"), F(2.68,"121"), F(4.55,"066",slam="CASI TODO",ts=3.9), F(5.95,"019",slam="ERA DE ELLA",ts=6.2,col="rojo"),
 F(7.04,"058"), F(9.16,"051"), F(10.24,"009",slam="SU LUGAR",ts=11.7), F(12.52,"018",slam="¿QUIÉN BAILÓ DE VERDAD?",ts=12.52,sz=170),
 C(13.78,"cuenta139"), F(16.24,"117"), F(19.44,"052",mir=1), F(21.0,"105",slam="TE ENGAÑA",ts=21.0,col="rojo"), F(22.78,"061"), C(25.75,"titulo"),
 # qué es
 F(27.2,"034",cap="NINA SAYERS"), F(29.4,"107"), F(32.1,"042",cap="ERICA, SU MAMÁ",tc=33.4), F(34.74,"092"), F(36.0,"075"), F(37.1,"124"), F(39.0,"030",slam="PERFECTA",ts=40.9),
 F(42.36,"002"), F(44.82,"088",cap="THOMAS, EL DIRECTOR"), F(47.74,"126",cap="BETH"), F(49.92,"004"), F(52.66,"128"), F(53.94,"077",slam="PAPEL DOBLE",ts=54.3),
 C(55.38,"dual",a="038",b="109",tb=58.32,la="INOCENTE Y FRÁGIL",lb="SEDUCTOR Y PELIGROSO"), F(61.8,"001"), F(65.46,"010"), F(66.86,"020"), F(68.24,"043",slam="NO TE SUELTAS",ts=68.24),
 F(69.9,"120",cap="LILY"), F(72.68,"013"), F(74.34,"057"), F(76.98,"063"), F(79.34,"085"), F(81.44,"093"), F(83.44,"064",slam="Y TÚ",ts=83.44),
 F(86.6,"048"), F(91.04,"022",slam="THRILLER",ts=91.3), F(93.0,"132",slam="TERROR",ts=94.2,col="rojo"),
 C(95.2,"donde"), C(100.84,"logo"),
 # la historia detrás
 C(110.42,"seccion",txt="La historia detrás"), F(111.7,"x:aronofsky_0",cap="DARREN ARONOFSKY"), F(114.0,"e:requiem_3",cap="RÉQUIEM POR UN SUEÑO"), F(115.75,"e:wrestler_7",cap="EL LUCHADOR"),
 F(116.84,"e:wrestler_1"), F(119.4,"076",slam="SE DESTRUYE",ts=119.92,col="rojo"), F(121.9,"x:aronofsky_2"), F(123.4,"x:portman_4"), C(125.02,"anios"), F(129.54,"016",slam="TEATRO",ts=131.9), F(132.7,"118",cap="LA ACTRIZ Y SU SUPLENTE"),
 F(134.48,"x:aronofsky_3"), F(136.0,"029",slam="DETRÁS DE TI",ts=136.6), F(138.75,"081",cap="EL LAGO DE LOS CISNES",tc=139.9), C(141.3,"doble"), F(144.76,"127"), C(148.0,"suma"),
 F(150.84,"123",slam="NO RESULTÓ",ts=154.3), C(155.16,"trece"), F(159.32,"055"), F(161.72,"x:portman_5"), C(165.0,"anio"),
 F(169.1,"012"), F(171.52,"129",cap="BALLET DE PENSILVANIA",tc=173.2), F(175.12,"062"), C(177.69,"num",n="42",l="DÍAS DE RODAJE",tn=178.3), F(179.93,"x:aronofsky_1",cap="VENECIA, 2010"),
 C(183.17,"taquilla"), C(188.99,"oscar"), F(196.47,"x:portman_0",slam="GUÁRDATE ESE OSCAR",ts=196.5,sz=150),
 # el ballet
 C(198.7,"seccion",txt="El lago de los cisnes",fondo="e:sl271217_3"), F(201.31,"e:sl371228_1",slam="EN UN MINUTO",ts=202.0,sz=150), C(202.85,"num",n="1877",l="ESTRENO EN MOSCÚ",tn=205.0), F(207.05,"050",slam="MALAS CRÍTICAS",ts=208.4),
 C(209.53,"num",n="1895",l="SAN PETERSBURGO",tn=209.6), F(212.0,"e:sl798767_1"), F(214.3,"007",cap="EL BRUJO",tc=215.3), F(216.5,"e:sl798767_2",slam="AMOR VERDADERO",ts=219.4,sz=150), F(220.55,"e:sl271217_1",cap="EL PRÍNCIPE"),
 F(222.61,"e:sl271217_2",slam="IDÉNTICA",ts=224.2), F(226.37,"e:sl1235836_1",slam="LA TRAMPA",ts=227.4), F(229.75,"112"), C(231.9,"caida"), F(235.15,"027"), F(238.19,"111"), C(239.95,"palabra",txt="TE AVISAN EL FINAL"),
 F(243.83,"072"), C(248.0,"misma"),
 # spoilers
 C(253.05,"spoiler"), F(259.1,"059"), F(261.05,"073"), F(264.21,"115"), F(267.59,"046"), F(270.68,"079"), F(273.48,"101"), F(275.44,"090"), F(278.46,"017"),
 F(281.66,"106"), F(284.2,"069"), F(286.4,"102"), F(287.44,"045"), C(290.34,"palabra",txt="NUNCA PASÓ"), F(292.36,"005"), C(293.9,"quebrada"),
 F(296.46,"060"), F(298.6,"037"), F(300.5,"003"), F(302.68,"113",slam="SE CAE",ts=304.7), F(306.6,"053"), F(308.3,"049"), C(312.5,"vidrio",k="036"), F(314.88,"044"), F(317.1,"033"),
 F(319.3,"067"), F(321.0,"083",plumas=1), F(322.28,"039",slam="ALAS",ts=323.7), F(324.54,"040"), C(326.5,"puerta"), F(328.3,"087",cap="LILY ESTÁ VIVA",tc=329.0), F(332.1,"104"), F(334.0,"098"),
 F(336.46,"094"), F(339.95,"025"), F(341.56,"041"), F(343.7,"065"), F(345.2,"035",slam="PERFECTO",ts=346.5),
 C(347.55,"rebobina"), C(352.15,"pista"),
]
def _tras(t):                     # si una imagen entra justo antes de una pausa, espera a que la pausa termine
    for c, g in GAPS:
        if 0 < c-t < .45: return c+.005
    return t
PLAN = [(_tras(t) if t >= 0 else t, k, s, o) for t, k, s, o in PLAN]
