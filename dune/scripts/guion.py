"""Genera dune/guion.html desde el texto. Uso: python3 dune/scripts/guion.py"""
import re, os
S = [
("Gancho", "Directo, sin saludo. Pausa después de «guerra santa».",
"Paul mirando a cámara, ejército Fremen, fuego. Texto: «¿HÉROE O VILLANO?».", """
El héroe de Dune puede ver el futuro. Y lo que ve es una guerra santa... peleada en su nombre.
Y nosotros, sentados en el cine, igual queremos que gane.
¿Y si el héroe de Dune es el villano?
Tres directores se metieron con esta historia. Un chileno, que nunca alcanzó a filmarla. David Lynch, que terminó renegando de la suya. Y Denis Villeneuve, que la soñaba desde niño. Los tres imaginaron un final distinto para el mismo personaje.
Quédate, porque al final los ponemos uno al lado del otro. Y ahí se responde la pregunta.
Hoy, en Videoclub 64: Dune.
"""),
("Todavía no veo la tercera", "Cercano, casi confesión. Cámbialo a tu manera.",
"Afiche y sala de cine. Nada que muestre la trama de la tercera.", """
Antes de partir, una confesión. La tercera está en los cines, y yo todavía no la he visto.
Así que este video no tiene ni un solo spoiler de la tercera, porque no podría dártelo aunque quisiera.
Es lo que yo quería hacer antes de entrar a la sala: repasar las dos primeras, y entender por qué esta historia volvió locos a tantos directores.
Y si tú ya la viste, te pido un favor. No me la cuentes en los comentarios.
"""),
("Qué es Dune", "Sube la energía. Como contándosela a un amigo que no sabe nada.",
"Cada nombre con su actor en pantalla: Paul, Jessica, Leto, el Barón, Chani. Arrakis, la especia, un gusano.", """
Si nunca viste Dune, te la explico en un minuto.
Estamos en el año diez mil ciento noventa y uno. No hay computadores que piensen, están prohibidos. Hay un emperador, y hay familias que gobiernan planetas completos.
Y hay un planeta que le importa a todo el mundo. Arrakis. Le dicen Dune. Es puro desierto, hay gusanos del tamaño de un edificio, y es el único lugar del universo donde existe la especia.
La especia es una droga, pero también es lo que permite viajar entre las estrellas. O sea, es el petróleo de esta historia. El que controla la especia, lo controla todo.
El emperador le entrega Arrakis a la familia Atreides. El duque Leto, su pareja, Jessica, y su hijo, Paul. Suena a premio. Es una trampa. Porque los dueños anteriores, los Harkonnen, no piensan irse.
Y en el desierto viven los Fremen. Es su planeta, y llevan generaciones viendo llegar a gente de afuera a explotarlo. Ellos esperan a alguien. Un elegido que los va a liberar.
Y justo aparece Paul.
"""),
("Dónde verla y canal", "Corto y claro.",
"Tarjeta de HBO Max sobre un plano del desierto. Después, logo del canal.", """
Las dos primeras las encuentras en HBO Max. Más adelante vienen spoilers de esas dos, y te voy a avisar.
Y esto es Videoclub 64. Acá desmenuzamos joyitas del cine todas las semanas. Si te gusta el cine, suscríbete y quédate por acá.
"""),
("El libro que nadie quería", "Tono de historia. Pausa antes de «manuales de autos».",
"Frank Herbert, portada original del libro, un manual Chilton real.", """
Todo parte con un libro de 1965, de Frank Herbert.
Más de veinte editoriales lo rechazaron. ¿Sabes quién lo publicó al final? Chilton. Una editorial conocida por hacer manuales de autos.
Y ese libro que nadie quería se convirtió en uno de los más influyentes de la ciencia ficción. Así que era cosa de tiempo para que alguien lo llevara al cine.
El problema es que casi nadie sobrevivió al intento.
"""),
("Jodorowsky: la Dune que nunca existió", "Entusiasmado, cada nombre es más absurdo que el anterior. Hazlo crecer.",
"Jodorowsky, los dibujos de Moebius, Foss y Giger, el libro gigante. Dalí, Welles, Jagger y Pink Floyd: cada uno cuando se nombra.", """
Mediados de los setenta. Alejandro Jodorowsky, un director chileno, nacido en Tocopilla, decide filmar Dune.
Un detalle. Cuando lo decidió, no había leído el libro. Un amigo le había dicho que era increíble, y con eso le bastó.
Y no quería hacer una película. Quería hacer un profeta. Quería cambiarle la cabeza al público.
Escucha a quiénes quería.
Para el emperador, a Salvador Dalí. El pintor. Y Dalí pidió cien mil dólares... por hora. Jodorowsky dijo que sí, y después achicó el papel para usarlo lo menos posible. La idea era completar el resto con un robot igual a él.
Para el Barón, a Orson Welles, el director de El ciudadano Kane. Según cuenta Jodorowsky, lo convenció con comida. Le prometió que iba a cocinarle el chef de su restaurante favorito, todos los días.
Para el malo joven, Mick Jagger. Para la música, Pink Floyd.
¿Y para Paul? A su propio hijo, Brontis, que tenía doce años.
Los dibujos los hizo Moebius, una leyenda del cómic. Las naves, Chris Foss. Y el mundo de los malos, un suizo casi desconocido en el cine, que se llamaba H. R. Giger.
Juntaron todo en un libro gigante, con unos tres mil dibujos. La película completa, plano por plano. Y se fueron a golpear puertas a Hollywood.
Dijeron que no. Todos.
Era carísima, y Jodorowsky quería que durara diez horas o más. Después de dos años de trabajo, y unos dos millones de dólares gastados, Dune se murió sin filmar una sola escena.
Pero fíjate en lo que pasó después. Giger, Moebius, Foss y el encargado de los efectos, Dan O'Bannon, volvieron a trabajar juntos en otra película. O'Bannon escribió la historia. Giger diseñó al monstruo.
Esa película es Alien.
La mejor Dune que nunca se hizo... terminó pariendo otra cosa.
"""),
("David Lynch: la Dune de la que renegó", "Más seco, con cariño por Lynch. Pausa después de «sin corte final».",
"Lynch en el rodaje, Kyle MacLachlan, Sting, los Estudios Churubusco, la hoja del glosario real.", """
Pasan los años, y el proyecto cae en manos de alguien todavía más raro. David Lynch.
Lynch venía de El hombre elefante. George Lucas le había ofrecido dirigir El regreso del Jedi, y él dijo que no. No quiso Star Wars... y aceptó Dune.
La filmaron en México, en los Estudios Churubusco, y con el desierto de Samalayuca haciendo de Arrakis. Costó unos cuarenta millones de dólares, una fortuna para la época.
De Paul puso a un debutante, Kyle MacLachlan. Y el papel que iba a ser de Mick Jagger se lo quedó otro rockero. Sting.
¿Cuál fue el problema? Que Lynch firmó sin corte final. O sea, la última palabra no era suya. Y el estudio quería una película de dos horas, más o menos. Un libro enorme, metido a la fuerza en poco más de dos horas.
Quedó tan enredada, que en algunos cines entregaban una hoja con un glosario, para que la gente entendiera las palabras. Imagínate. Vas al cine, y te entregan una hoja de ayuda.
Le fue mal. En Estados Unidos recaudó unos treinta millones. Ni siquiera recuperó lo que costó.
Y Lynch nunca se lo perdonó. Dijo que se había vendido. En una versión más larga, que armaron para la televisión, pidió que sacaran su nombre.
¿Y Jodorowsky? Fue a verla casi enfermo, porque ese era su sueño y lo había filmado otro. Y él mismo cuenta que, a medida que avanzaba, se fue poniendo contento. Porque era mala.
Ahora, yo la defiendo un poco. Es rara, es fea, es incómoda, y tiene cosas que no se parecen a nada. Y después de ese golpe, Lynch hizo Terciopelo azul, con el mismo actor, y nunca más soltó el control de sus películas. A lo mejor, sin esta Dune, no tenemos al Lynch que conocemos.
"""),
("Villeneuve: el niño que la esperó", "Más cálido. Acelera hacia el final.",
"Villeneuve en el rodaje, sus storyboards de niño si aparecen, el título «Parte uno», los Oscar de cada película.", """
Y llegamos a Denis Villeneuve.
Villeneuve leyó Dune como a los trece años. Con un amigo se pasaba las tardes del verano dibujando escenas de películas imaginarias, y una era esta. Y en su anillo de graduación hizo grabar una palabra: Muad'Dib. El nombre que toma Paul en el desierto.
Él hizo lo que los otros dos no pudieron. Partir el libro en dos.
Pero era una apuesta tremenda. Cuando se estrenó la primera, en 2021, la segunda no estaba aprobada. Al principio, en la pantalla, dice «Parte uno». Y nadie sabía si iba a haber una parte dos. La confirmaron recién unos días después del estreno en Estados Unidos.
La primera ganó seis premios Oscar. La segunda ganó dos, y recaudó más de setecientos millones de dólares.
La película imposible se pudo hacer. Ahora veamos qué cuenta de verdad.
"""),
("Spoilers: resumen de la 1 y la 2", "Aviso claro y pausa larga. Después, rápido y sin adornos.",
"Tarjeta de aviso sobre un plano oscuro. Después, los hechos en el mismo orden en que se cuentan.", """
Desde aquí, spoilers de la uno, de la dos, y también de la de Lynch. Si no las has visto, pausa y vuelve.
La uno. Los Atreides llegan a Arrakis. Los Harkonnen atacan de noche, ayudados por el emperador, y con un traidor adentro. El duque Leto muere. Paul y Jessica, que está embarazada, escapan al desierto.
Ahí encuentran a los Fremen. Uno de ellos, Jamis, desafía a Paul a un duelo a muerte. Paul nunca había matado a nadie. Lo mata. Y así entra a la tribu.
La dos. Paul aprende a vivir como ellos, se enamora de Chani y monta un gusano gigante. Los Fremen empiezan a creer que es el elegido. Él dice que no. Que no quiere.
Hasta que los Harkonnen destruyen su refugio. Entonces Paul viaja al sur, toma el agua de la vida, un veneno que le abre la mente, y ve el pasado y el futuro.
Vuelve cambiado. Se declara el elegido. Ataca, mata al Barón, mata a Feyd-Rautha en un duelo, y le quita el trono al emperador. Pide casarse con su hija, delante de Chani.
Las otras familias no lo aceptan. Y Paul da la orden. La guerra santa empieza.
Fin. Y uno sale del cine con ganas de aplaudir.
"""),
("Las pistas de que Paul no es el héroe", "Cómplice, bajando la voz. Cada pista parte con energía.",
"Cada pista con su escena exacta: la voz de Chani al inicio, la carpa, Jamis, el agua de la vida, el discurso del sur, la cara de Chani.", """
Rebobinemos. Porque te lo avisaron desde el principio.
Primera pista: la primera voz. La historia no la abre Paul. La abre Chani, contando cómo los Harkonnen explotaron su planeta. Y se hace una pregunta: ¿quiénes serán nuestros nuevos opresores?
Y ahí mismo, la película nos presenta a Paul, durmiendo.
Te respondieron la pregunta en el primer minuto.
Segunda pista: la profecía es falsa. O por lo menos, es plantada. Las Bene Gesserit, esa orden de mujeres a la que pertenece Jessica, llevan siglos sembrando leyendas entre los Fremen. La del elegido es una de esas. O sea, los Fremen no están reconociendo a un salvador. Están reconociendo un cuento que les metieron en la cabeza.
Y Paul lo sabe. Lo dice en la primera película. Lo sabe, y al final lo usa.
Tercera pista: las visiones. En la carpa, después del ataque, Paul ve una guerra santa, peleada en su nombre. Y se desespera. Nadie lo engañó. Él vio adónde llevaba este camino, y lo caminó igual.
Cuarta pista, y esta me encanta. Jamis. Antes de conocerlo, Paul lo ve en sus visiones. Y lo ve como un amigo, alguien que le va a enseñar el desierto. Y lo primero que hace cuando lo conoce... es matarlo.
Entonces, o las visiones se equivocan, o había otro futuro posible. Y Paul lo mató con sus propias manos.
Quinta pista: la sangre. El agua de la vida le muestra un secreto. El Barón Harkonnen es el papá de Jessica. Es su abuelo. Paul viene de la misma familia que destruyó a la suya. ¿Y qué le dice a su mamá? Que entonces van a sobrevivir siendo Harkonnen.
Desde esa escena, míralo de nuevo. Cambia la voz. Cambia la mirada. El niño que tenía miedo ya no está.
Y sexta pista: Chani. En el libro, Chani cree en Paul y se queda a su lado. Villeneuve la cambió a propósito. La suya no cree en la profecía. Y lo hizo para que alguien, adentro de la película, viera lo que nosotros no queremos ver.
Fíjate en la última escena. Todos se arrodillan. Ella no. Y la película no termina con el nuevo emperador. Termina con la cara de ella.
Empezó con la voz de Chani, y termina con los ojos de Chani. Nunca fue la historia del elegido. Era la historia de la gente que tuvo que aguantarlo.
"""),
("Tres datos de rodaje", "Rápido. Número, pausa corta y dato.",
"El equipo sobre el gusano mecánico, las botas en la arena con cereal, Giedi Prime en blanco y negro.", """
Una pausa para tres datos, y te cumplo la promesa.
Número 1. Montar el gusano. Esa secuencia tuvo un equipo propio, solo para el gusano. Construyeron un pedazo, lo pusieron sobre una máquina que se movía, y les tomó cuarenta y cuatro días de rodaje.
Número 2. El planeta de los Harkonnen no es un blanco y negro cualquiera. Los exteriores se filmaron con cámaras infrarrojas, que ven una luz que nosotros no vemos. Por eso la piel parece de cera. El estudio llamó para preguntar si eso se podía arreglar.
Número 3. La arena con especia cruje distinto. ¿Cómo lo lograron? Con cereal. Enterraron cereal de arroz en la arena y lo pisaron. Villeneuve se enteró después del estreno, en plena entrevista. Y le emocionó que usaran un micrófono carísimo... para grabar un desayuno.
"""),
("Tres finales, tres Paul: la promesa", "Baja el ritmo. Este es el corazón del video. Pausa entre un Paul y otro.",
"Tres imágenes, una por versión, en el mismo encuadre: dibujo de Jodorowsky, la lluvia de Lynch, el trono de Villeneuve. Texto: «PROFETA», «DIOS», «HOMBRE».", """
Y ahora sí. ¿Paul es el héroe, o es el villano? Pongamos los tres finales, uno al lado del otro.
En la de Jodorowsky, a Paul lo matan. Pero su conciencia pasa a los demás, y todos se convierten en él. Ese Paul es un profeta. Muere, y salva a todos.
En la de Lynch, Paul gana, y hace llover en Arrakis. Llover, en el desierto. Eso no está en el libro. Ese Paul es un dios. La profecía era cierta, y punto.
Y en la de Villeneuve no hay milagro. No llueve. Hay naves partiendo a una guerra, y una mujer que se va sola.
Ese Paul no es un profeta ni es un dios. Es un hombre con demasiado poder, y con mucha gente dispuesta a morir por él.
¿Y cuál se parece más a lo que quería Frank Herbert? Él lo explicó en 1980. Escribió que Dune nació de una teoría suya. Que los superhéroes son desastrosos para la humanidad.
Es más. Villeneuve cuenta que Herbert quedó decepcionado, porque los lectores vieron a Paul como un héroe. Y que por eso escribió el segundo libro. Para que no quedaran dudas.
Entonces, ¿es el villano? Yo te doy mi lectura. Para mí, no. Y eso es lo que da miedo.
Un villano sabe que es malo. Paul tenía razones. Le mataron al papá, quería proteger a los suyos, y de verdad quería a los Fremen. Hizo todo por una buena razón... y terminó convertido en aquello de lo que se estaba defendiendo.
La película no te advierte de los malos. Te advierte de los que nos caen bien.
"""),
("Con qué voy a entrar a la tercera", "Honesto, con ganas. Es tu opinión: cámbiala entera si quieres.",
"Paul y Chani en el final de la dos. Cierra con la sala de cine.", """
Así que con esto en la cabeza voy a entrar a ver la tercera. Y me llevo tres preguntas.
¿Paul se puede arrepentir? ¿Se puede parar una guerra que se hace en tu nombre? Y sobre todo, ¿qué va a hacer Chani?
No tengo idea. Y qué rico no tener idea.
"""),
("Cierre", "Cálido. Igual que siempre.",
"Cierre de marca, sin cambios.", """
Ahora me gustaría leerte a ti. ¿Paul es un héroe, o es un villano? ¿Y qué versión te habría gustado ver: la de Jodorowsky, la de Lynch, o te quedas con la de Villeneuve? Déjamelo en los comentarios, que yo los leo todos. Pero sin spoilers de la tercera, por favor.
Si te gustan estos videos para ver mientras almuerzas, mientras trabajas o mientras haces cualquier cosa, suscríbete a Videoclub 64 y dale like. Me ayuda un montón.
Cada semana, una película distinta. Nos vemos en la próxima.
"""),
]
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
css = re.search(r'<style>.*?</style>', open(R+'/../cisne_negro/guion.html').read(), re.S)[0].replace('#a8324a','#a8500c').replace('#ec8ba0','#f08a2c')
n = lambda t: len(t.split())
mm = lambda w: '%d:%02d' % divmod(round(w/204*60), 60)
tot = sum(n(s[3]) for s in S)
h = f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guion: Dune</title>{css}</head><body><main>
<h1>Dune: ¿y si el héroe es el villano?</h1><p class="i">Guion para grabar: {tot} palabras, unos {round(tot/204+1)} minutos de video a tu ritmo, contando pausas y cierre. El tiempo de cada parte va junto al título. El texto gris es indicación de tono o de imagen y no se lee. Si te equivocas, repite la frase completa y sigue: después dejo la última toma buena.<br>Nombres: Villeneuve «Vilnév», Jodorowsky «Yodoróvski», Moebius «Mebius», Giger «Guíguer», O'Bannon «Obánon», Chilton «Chílton», MacLachlan «Macláclan», Chani «Cháni», Muad'Dib «Muadíb», Bene Gesserit «Bene Yéserit», Feyd-Rautha «Féid Ráuta».</p>'''
for t, tono, img, x in S:
    h += f'<section><h2>{t} <small>{mm(n(x))}</small></h2><p class="tono">{tono}</p><p class="tono"><b>Imagen:</b> {img}</p>' + ''.join(f'<p>{l}</p>' for l in x.strip().split('\n')) + '</section>\n'
    print(mm(n(x)), t)
open(R+'/guion.html','w').write(h+'</main></body></html>'); print(tot, 'palabras')
