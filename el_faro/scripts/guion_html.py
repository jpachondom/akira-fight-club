"""Genera el_faro/guion.html. Cada sección: título, tono, imagen, párrafos que se leen."""
import re, os
WPM = 204
S = [
("Gancho", "Bajo y cerca, como contando algo que no deberías. Sin saludo. Pausa larga después de «Thomas».",
 "Faro en la tormenta, los dos fareros de frente, una ventana de noche. Texto: «1801», «LOS DOS SE LLAMABAN THOMAS».",
"""Dos hombres en un faro, en medio del mar. Uno de los dos no sobrevive. Y el otro no se atreve a tirar el cuerpo al agua... porque todos van a creer que fue él.
Así que se queda ahí. Semanas. Solo, con la tormenta afuera... y con su compañero al otro lado de la pared.
Eso se cuenta que pasó de verdad, en Gales, en 1801. Y hay un detalle que parece inventado. Los dos se llamaban Thomas.
Más de doscientos años después, un director leyó esa historia, y ese detalle no lo dejó tranquilo. De ahí salió una de las películas más raras y más hermosas de los últimos años.
¿Son dos hombres, o es uno solo? ¿Y qué había en esa luz? Quédate, porque al final volvemos a 1801. Y ahí está la respuesta.
Hoy, en Videoclub 64: El faro."""),
("Qué es, sin spoilers", "Sube la energía. Como recomendándosela a un amigo.",
 "Cada nombre con su actor en ese instante. Llegada a la isla, el carbón, la mesa de la cena. Texto: «NUEVA INGLATERRA, 1890».",
"""Si no la has visto, tranquilo. Te cuento de qué va, y no te arruino nada.
Nueva Inglaterra, alrededor de 1890. Dos hombres llegan a una isla perdida para cuidar un faro. Cuatro semanas, y se van a su casa. Ese es el trato.
El viejo es Thomas Wake, y lo hace Willem Dafoe. Barba, pipa, una pierna mala, y una historia de marineros para cada ocasión. Él manda.
El joven es Ephraim Winslow, y lo hace Robert Pattinson. Callado, serio, y con cara de estar escondiendo algo. Él obedece.
Winslow limpia, carga carbón, arregla el techo, vacía los orinales. Y el viejo se guarda para él la única parte bonita del trabajo. La luz.
Nadie más puede subir. La cierra con llave. Y todas las noches se encierra ahí arriba... solo con ella.
Entonces, claro. ¿Qué es lo único que quiere el joven? Subir.
Y llega una tormenta. Y el barco que venía a buscarlos no aparece.
Es terror, pero no de sustos. Es más bien ver a dos personas que no se soportan, encerradas, sin comida y con demasiado alcohol. Y aunque no lo creas, también da mucha risa. Si alguna vez viviste con un compañero de cuarto insoportable, esta película es para ti."""),
("Dónde verla y canal", "Corto y claro. La primera frase va sola, con pausa antes y después: si cambia la plataforma, se corta.",
 "MUBI sobre un plano del faro. Después, logo del canal con like y suscribir.",
"""La encuentras en MUBI.
Más adelante vienen spoilers, y te voy a avisar antes.
Y esto es Videoclub 64, joyitas del cine. Si te gusta este tipo de historias, suscríbete y déjame un like, que me ayuda un montón."""),
("La historia real", "Tono de historia de noche. Lento. Pausa después de «saludara».",
 "Faro de Smalls (grabado o foto real), mapa de Gales, mar de noche, ventana. Rótulo: «FARO DE SMALLS, GALES». Lo que no tenga imagen real va como «Ilustración».",
"""Partamos por 1801.
Frente a la costa de Gales hay unas rocas que se llaman Smalls. Y sobre esas rocas había un faro. Un cuarto de madera, parado sobre unos pilares, en medio del mar. Nada más alrededor.
Ahí trabajaban dos hombres. Thomas Howell y Thomas Griffith. Y todo el mundo sabía una cosa de ellos. Se llevaban pésimo. Discutían siempre, y a gritos.
Un día, Griffith no despierta más. Unos dicen que se enfermó. Otros, que tuvo un accidente. No se sabe bien.
Y Howell se queda pensando. Si lo tiro al mar, van a decir que fui yo.
Porque eso era lo lógico, ¿no? Dos hombres que se odian, un faro, nadie más mirando. ¿Tú le habrías creído?
Entonces decide guardar el cuerpo, para que alguien lo revise. Arma un cajón con lo que tiene a mano, y lo amarra por fuera del faro.
Y viene la tormenta. El cajón se rompe. Y dicen que un brazo quedó suelto... y que con el viento se movía. Frente a la ventana. Como si lo saludara.
Pasaban barcos, pero nadie podía acercarse. Unas versiones hablan de semanas, otras de meses. Y cuando por fin llegaron a buscarlo, Howell ya no era el mismo. Sus amigos casi no lo reconocieron.
Ahora, ojo. Esta historia se lleva contando más de doscientos años, y cada uno le agrega algo. El brazo, por ejemplo, tómalo con pinzas. Pero hay una cosa en la que casi todos coinciden, y te pido que la guardes para el final.
En todo ese tiempo, Howell nunca dejó que se apagara la luz.
Y se cuenta que desde entonces cambió la regla. Nunca más dos hombres solos en un faro. Siempre tres. Porque si uno falta... tiene que quedar un testigo."""),
("De ahí a la película", "Más liviano, con curiosidad. Pausa antes de «El nombre».",
 "Robert Eggers (entrevista real), retrato de Poe, tráiler de La bruja. Texto: «THOMAS» y «THOMAS».",
"""¿Y cómo termina esto en una película? Por culpa de un hermano.
Max Eggers estaba escribiendo un guion de fantasmas en un faro. Su idea era atrevida. Edgar Allan Poe había dejado un cuento sin terminar, que se llama justamente El faro. Y Max pensó: bueno, lo termino yo.
Pero no terminaba de salirle. Y ahí entró su hermano, Robert.
Robert empezó a investigar, y encontró la historia de los dos Thomas. ¿Y sabes qué usó de ella? Casi nada. Lo dijo él mismo. Ni el cajón, ni el brazo en la ventana.
Se quedó con una sola cosa. El nombre.
Que los dos se llamaran igual. Porque ahí, dijo, había una película sobre la identidad. Sobre quién es uno, cuando no queda nadie más que te lo recuerde.
Guarda eso también. Dos hombres, un solo nombre."""),
("Un faro de verdad", "Entusiasmado. Cada dato es más loco que el anterior.",
 "El faro de la película, Cape Forchu, Eggers, Pattinson bajo la lluvia, cámara y lentes antiguos. El cuadro 1.19 se muestra al nombrarlo. Texto: «21 METROS», «26 KILÓMETROS».",
"""Con una historia así, cualquiera habría filmado en un estudio calentito, con una manguera y un ventilador. Robert Eggers, no.
Buscaron un faro que les sirviera y no encontraron ninguno. Entonces lo construyeron. Un faro completo, de unos 21 metros de alto, en una punta de roca en Nueva Escocia, Canadá.
Y no era decorado. Tuvo que aguantar tormentas de verdad, así que lo clavaron a la roca con fierros y lo amarraron con cables. ¿Y la lámpara? Funcionaba. Según el equipo, alumbraba a más de 26 kilómetros.
Imagínate ser marinero, pasar por ahí, y ver un faro que no sale en ningún mapa.
El clima era tan malo, que ellos felices. Buena parte de la lluvia y del viento que ves es real.
Pero no siempre alcanzaba. Hay una escena en que Pattinson cruza la playa bajo la lluvia. Una toma. Dos. Cinco. Y él siente que le están tirando una manguera de bomberos en la cara. Y se lo reclama al director. Y Eggers le responde: es que te estoy tirando una manguera de bomberos en la cara.
Pattinson contó que nunca había estado tan cerca de pegarle a un director.
Y con Dafoe casi no se hablaban fuera de las escenas. No porque se llevaran mal. Es que hacía tanto frío, que cada uno corría a secarse. O sea, dos hombres mojados, cansados, en una roca, que apenas se hablan. La película se estaba haciendo sola.
Y después está cómo se ve.
Primero, el blanco y negro. No es un filtro puesto después. La filmaron en película de verdad, en blanco y negro. Con lentes de los años treinta y cuarenta.
Y le agregaron un filtro hecho a medida, para imitar las primeras películas del cine, que no veían el color rojo. ¿Y qué tiene de rojo una cara? Todo. Las venas, las manchas, la piel quemada por el sol. Todo eso se vuelve oscuro. Por eso los dos parecen tallados en madera.
Y segundo, la forma. Mira la imagen. Es casi un cuadrado. Así se veía el cine cuando recién empezó a tener sonido. Y Eggers lo usa para dos cosas. El faro es alto y angosto, y ahí cabe perfecto. Y cuando los pone a los dos en la misma mesa... no hay espacio. No hay por dónde escapar. Ni para ellos, ni para ti."""),
("Aviso de spoilers y el final", "Aviso claro y pausa larga. Después, rápido, sin adornos. «Winslow» y «Howard» bien separados.",
 "Tarjeta de aviso sobre un plano oscuro. Después, los hechos en el orden en que se cuentan. La última imagen, recortada a la cara y las gaviotas, sin desnudo.",
"""Y hasta aquí llegan los que no la han visto. Desde ahora, spoilers. Pausa, anda a verla, y vuelve. Aquí te espero.
Listo. ¿Cómo termina El faro?
El barco no llega. Se acaba la comida, después se acaba el alcohol, y terminan tomando combustible con miel.
Y en una de esas noches, el joven confiesa. No se llama Ephraim Winslow. Winslow era su jefe, cuando trabajaba cortando madera. Lo vio caer al agua entre los troncos, y no hizo nada. Después tomó su nombre, y se fue.
Su verdadero nombre es Thomas. Thomas Howard.
Dos hombres en un faro. Los dos se llaman Thomas.
Después encuentra el cuaderno donde el viejo anotaba todo. Y lee lo que escribió de él. Que es un borracho, que es un flojo, que lo echen, y que no le paguen.
Y ahí se quiebra. Pelean. Lo golpea, le pone una correa, lo hace ladrar como un perro, y lo empieza a enterrar vivo. Le quita la llave. El viejo vuelve con un hacha, y Howard termina con él.
Y sube. Por fin, sube.
La lámpara se abre, sola. Él mete la mano. Y empieza a reírse, y a gritar, y ya no se sabe cuál de las dos. Y cae escaleras abajo.
Última imagen. Howard, tirado en las rocas, todavía vivo. Y las gaviotas, comiéndoselo.
Y se acaba. Y tú quedas así, mirando los créditos. ¿Qué acabo de ver?"""),
("Rebobinemos: las pistas", "Cómplice, bajando la voz. Pausa larga después de «Rebobinemos». Cada pista parte con energía.",
 "Efecto VHS. Cada pista con su escena exacta: la gaviota y la cisterna, el discurso de Wake en la tierra, la cena de la langosta. El grabado de Schneider al nombrarlo.",
"""Rebobinemos.
Porque la película te dijo cómo iba a terminar. Varias veces.
Primera pista: la gaviota.
Al principio, una gaviota tuerta no deja en paz a Winslow. Y el viejo le advierte: no las toques. Trae mala suerte. Ahí dentro van las almas de los marineros que se fueron.
¿Y qué hace él? La agarra, y la revienta contra una piedra. Y justo después cambia el viento. Literal. La veleta gira, y empieza la tormenta.
¿Y quiénes aparecen en la última imagen? Las gaviotas. Vinieron a cobrar.
Segunda pista: el tuerto. Al joven le cuentan que el ayudante anterior perdió la cabeza. Que hablaba de sirenas, y que había algo encantado en la luz. Y más adelante, en una trampa para langostas, encuentra una cabeza. Con un solo ojo.
Una gaviota tuerta. Una cabeza tuerta. O sea... ese de allá afuera, ¿era un pájaro?
Tercera pista, y esta es mi favorita. El viejo te cuenta el final.
Cuando lo están enterrando, con tierra en la boca, Dafoe suelta un discurso que parece puro delirio. Pero escúchalo con calma. Habla de un robo como el de Prometeo. De una luz que quema los ojos. Y de hombres lanzados hacia abajo.
Eso es, exactamente, lo que va a pasar en los siguientes cinco minutos. Roba la luz. Se quema. Y cae. Te lo dijeron en la cara.
Y sí, a Dafoe le estaban tirando tierra en la boca de verdad. Contó que fue dificilísimo. Y dímelo a mí, que me equivoco con un micrófono y sin tierra.
Cuarta pista: Prometeo.
En el mito griego, Prometeo les roba el fuego a los dioses. ¿Y cuál es su castigo? Lo encadenan a una roca, y todos los días un águila le come el hígado.
Un hombre que roba la luz. Una roca. Un ave comiéndole las entrañas. Eggers no lo esconde, lo ha dicho en entrevistas. El joven es Prometeo.
¿Y el viejo? El viejo es Proteo. Un dios del mar, que conoce el futuro, y que cambia de forma. Por eso, en plena pelea, Wake se transforma. Es el jefe ahogado, es una sirena, es un monstruo con tentáculos.
Y Eggers decía algo muy bueno. Que Prometeo y Proteo nunca se habían encontrado en ningún mito. Hasta que los encerró en un faro.
Y quinta pista: el cuadro.
Hay una toma que no se olvida. Dafoe, de pie, y de los ojos le salen dos rayos de luz, directo a la cara de Pattinson.
Esa imagen existe desde 1904. Es de un artista alemán, Sascha Schneider, y se llama Hipnosis. Un hombre, de pie, domina a otro con la luz de sus ojos. Eggers lo admite sin problema. Dice que lo copió.
¿Y dónde lo encontró? ¿En un museo? No. Navegando en Tumblr.
Pero fíjate en lo que te está diciendo. En ese momento, la luz ya no está en la torre. La luz es el viejo."""),
("¿Son dos o es uno?", "Sembrando la duda. Rápido en las pruebas, y freno antes de «Yo creo que no».",
 "Wake y Winslow en espejo, la conversación «¿cuánto llevamos aquí?», el bote y el hacha, la llegada a la isla. Texto: «A FAVOR», «EN CONTRA».",
"""Y con eso llegamos a la gran teoría. Que son la misma persona.
Y mira que hay pruebas.
Los dos se llaman Thomas. Los dos esconden algo de su pasado. Y los dos están obsesionados con la misma luz.
Está la escena del bote. Nosotros vemos al viejo destruirlo con un hacha. Y un minuto después, el viejo dice: fuiste tú. Tú lo rompiste, y me perseguiste con el hacha. ¿A quién le crees?
Y está la conversación más inquietante de la película. El joven ya no sabe cuánto tiempo llevan ahí. Y el viejo le pregunta: ¿cuánto llevamos en esta roca? ¿Cinco semanas? ¿Dos días? Y le dice que a lo mejor él ni siquiera existe. Que a lo mejor es un invento de su imaginación.
O sea, el propio personaje te propone la teoría.
Entonces, ¿es uno solo?
Yo creo que no. Y la prueba está al principio. Llegan dos hombres en el barco. Y los dos fareros que se van, se cruzan con ellos. Son dos.
Pero fíjate en lo que hace Howard toda la película. Primero le quita el nombre a Winslow. Después le quita a Wake la llave, el puesto, y hasta la manera de dar órdenes. Al final es él quien grita, y el viejo quien obedece.
No son el mismo hombre. Es un hombre que no soporta ser él mismo, y que va tomando el lugar de los demás.
Y eso, para mí, da más miedo que cualquier teoría."""),
("Datos de rodaje", "Rápido y divertido. Número, pausa corta y dato.",
 "Las gaviotas con pantalla verde o la escena, la cena de la langosta, Pattinson y Dafoe hablando, Cannes 2019 y los Oscar 2020 con su imagen real.",
"""Una pausa para tres datos, y te cumplo la promesa.
Número 1. Las gaviotas son de verdad. Se llaman Lady, Tramp y Johnny, eran rescatadas, y las encontraron con ayuda de un entrenador de las lechuzas de Harry Potter. Pero vivían en el Reino Unido, y no podían viajar a Canadá. Así que en la isla, Pattinson se peleó con un muñeco. Y a ellas las filmaron después, con una pantalla verde.
Número 2. Nadie habla así por casualidad. Los hermanos Eggers sacaron las palabras de una escritora de la época, Sarah Orne Jewett, que había anotado cómo hablaban los marineros y los campesinos. Y la esposa de Robert encontró una tesis que explicaba esas reglas. Por eso cada uno tiene su propio dialecto. El viejo habla como marinero, y el joven como campesino. Hasta para insultarse por una langosta, hay investigación.
Número 3. La fotografía. A este blanco y negro casi cuadrado, hecho con lentes viejos, lo nominaron al Oscar. Fue su única nominación. Ni Dafoe, ni Pattinson. Y todavía hay gente enojada por eso. Yo, por ejemplo."""),
("¿Qué había en la luz?", "Baja el ritmo. Es el corazón del video. Pausas largas. La lectura final es tuya: cámbiala como quieras.",
 "La lámpara, la cara de Pattinson iluminada, y vuelta al faro de Smalls del principio. La última frase, sobre la luz girando. Texto: «PARA OTROS», «PARA ÉL».",
"""Y ahora sí. ¿Qué había en la luz?
A Eggers se lo preguntaron en una función. ¿Por qué no mostraste lo que él ve? Y contestó: porque si lo vieras, te pasaría lo mismo que a él.
Es un chiste. Pero también es una respuesta.
Unos dicen que ahí está Dios. Otros, que no hay nada, y que eso es lo terrible. Otros, que lo que ve es a sí mismo, con todo lo que hizo. El director no lo va a decir. Así que lo que viene es mi lectura.
Te pedí que guardaras una cosa. En 1801, Thomas Howell se quedó solo con su miedo, y con el cuerpo de su compañero al otro lado de la pared. Nadie lo estaba mirando. Podía rendirse, y dejar todo a oscuras.
Y no. Siguió subiendo, y siguió encendiendo la luz. ¿Para quién? Para los barcos. Para gente que nunca iba a conocer.
Porque para eso sirve un faro. La luz no es para el que está adentro. Es para los que están afuera.
Y en la película pasa justo al revés. Wake la encierra con llave. Howard termina con un hombre por ella. Los dos la quieren para sí mismos. Nadie, en toda la película, piensa en los barcos.
Entonces, ¿qué había en la luz? Yo creo que nada especial. Era una lámpara. Lo peligroso no era la luz.
Era quererla para uno solo.
Dos hombres llamados Thomas se quedaron solos con una luz. Uno la cuidó. Y al otro... se lo comieron las gaviotas."""),
("Para llevar", "Cálido y corto.",
 "Tráiler de La bruja. Rótulo: «LA BRUJA, 2015».",
"""Y para llevar, La bruja. Es la primera película de Eggers. Una familia sola, al borde de un bosque, que empieza a desconfiar de los suyos. Es como la hermana de El faro. Aquí el encierro es una isla. Allá, es la fe.
Y si te gustan las dos, Eggers está de vuelta en los cines con Werwulf, y otra vez con Willem Dafoe. Yo todavía no la he visto, así que sin spoilers, por favor."""),
("Cierre", "Cálido. Igual que siempre.", "Cierre de marca, sin cambios.",
"""Ahora me gustaría leerte a ti. ¿Son dos hombres, o es uno solo? ¿Y qué crees tú que había en la luz? Déjamelo en los comentarios, que yo los leo todos.
Si te gustan estos videos para ver mientras almuerzas, mientras trabajas o mientras haces cualquier cosa, suscríbete a Videoclub 64 y dale like. Me ayuda un montón.
Cada semana, una película distinta. Nos vemos en la próxima."""),
]
css = re.search(r'<style>.*?</style>', open(os.path.join(os.path.dirname(__file__), '../../dune/guion.html')).read(), re.S).group(0)
css = css.replace('#a8500c', '#8a6410').replace('#f08a2c', '#e8b84a')
n = lambda t: len(re.findall(r"\w+", t))
mmss = lambda s: f"{int(s)//60}:{int(s)%60:02d}"
tot = sum(n(x[3]) for x in S); out = []; acum = 0
for t, tono, img, txt in S:
    d = n(txt)/WPM*60
    out.append(f'<section><h2>{t} <small>{mmss(d)} · parte en {mmss(acum)}</small></h2><p class="tono">{tono}</p><p class="tono"><b>Imagen:</b> {img}</p>' + ''.join(f'<p>{p}</p>' for p in txt.split('\n')) + '</section>')
    acum += d
intro = (f'Guion para grabar: {tot} palabras, unos {round(tot/WPM + .8)} minutos de video a tu ritmo, contando pausas, logo y cierre. El texto gris es indicación y no se lee. '
 'Si te equivocas, repite la frase completa y sigue: después dejo la última toma buena. Cambia lo que quieras a tu manera.<br>'
 'Nombres: Eggers «Éguers», Dafoe «Dafóu», Ephraim «Ífrem», Wake «Uéik», Winslow «Uínslou», Howell «Jáuel», Griffith «Grífiz», Smalls «Smols», Schneider «Shnáider», Orne Jewett «Orn Yúet», Werwulf «Uérwulf».')
open(os.path.join(os.path.dirname(__file__), '../guion.html'), 'w').write(f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guion: El faro</title>{css}</head><body><main><h1>El faro: la historia real de los dos Thomas</h1><p class="i">{intro}</p>' + '\n'.join(out) + '</main></body></html>')
print(tot, mmss(tot/WPM*60)); [print(mmss(n(x[3])/WPM*60), x[0]) for x in S]
