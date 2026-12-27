# Ibercover Challenge

Juego de plataformas 2D por los proyectos de Ibercover Studio.

**Para jugar:** abre `index.html` con doble clic. No hay que instalar nada.

Teclas: izquierda y derecha para moverse, Espacio o arriba para saltar, abajo para agacharse y Mayús o X (mantenida) para correr; W, A, S, D y Z también valen. En ordenador se enseñan en una ventana al empezar la primera vez (`src/view/teclas.js`), en «Cómo se juega» y en la pausa. Windows saca el aviso de teclas especiales al pulsar Mayús cinco veces seguidas, y la página no lo puede evitar: por eso el ataque del superpoder se enseña con la X. Corriendo se salta más lejos: hasta 9 casillas, frente a 4 andando. Solo se agacha el personaje grande. Instalado, se abre a pantalla completa, sin la barra de la hora: lo pide `display` en `manifest.json`. El código no llama a `requestFullscreen`, porque Android enseña entonces un aviso que no se puede quitar. Un cambio en `manifest.json` tarda un día o más en llegar a las aplicaciones ya instaladas. El botón de atrás del móvil retrocede un paso: partida, pausa, menú y salir. Durante la partida: Escape o P (o la rueda de ajustes) para la pausa, R reiniciar y M sonido. Solo en el mundo de prueba: T escenario, C protagonista y H colisiones. También funciona con pantalla táctil y con mando (se activa al pulsar cualquier botón).

## Tecnología
HTML5 Canvas y JavaScript, sin librerías ni compilación. Es lo más rápido para probar y retocar, funciona en ordenador y móvil, y deja control total sobre el salto. Si el juego crece (muchos niveles, editor visual, tiendas), conviene valorar Phaser o Godot: las reglas de `src/core` no dependen del dibujo y se pueden trasladar.

## Cómo está separado
| Carpeta | Qué contiene | Qué no conoce |
|---|---|---|
| `src/core` | Física, colisiones, reglas, ajustes (`tuning.js`), puntos (`score.js`) y reparto de preguntas (`quiz.js`) | Colores, dibujos, sonido |
| `src/levels` | Niveles en texto (`#` suelo, `?` caja de pregunta, `B` ladrillo, `E` enemigo...) | Qué aspecto tiene cada cosa |
| `src/quizzes` | Preguntas de cada proyecto | Todo lo demás |
| `src/worlds` | Une nivel, preguntas, escenario y protagonista | Todo lo demás |
| `src/themes` | Escenarios: paleta, fondos, suelo, objetos, partículas, sonidos | Física |
| `src/bosses` | Enemigos finales: solo dibujo | Reglas, teclas |
| `src/skins` | Protagonistas | Teclas, física, nivel |
| `src/view` | Dibuja el estado con los escenarios y el protagonista activos | Nunca modifica el juego |

El motor avisa de lo que pasa (`jump`, `coin`, `die`...) y la vista decide qué partículas y qué sonido tocan. Al protagonista le llega una "pose" (`run`, `jump`, velocidad, inclinación...) y solo se dibuja.

## Añadir un mundo (un proyecto)
Cambian la historia, el protagonista, las preguntas, los escenarios y el sonido. No se tocan `src/core`, `src/view`, `src/input.js`, `src/main.js`, los menús ni la caja de pregunta: la jugabilidad y la estética son las mismas en todos.

1. **Preguntas**, `src/quizzes/mi-proyecto.js`. Tantas como cajas `?` tenga el nivel, y mejor el doble, para que cambien al repetir. De 2 a 4 respuestas, con un máximo de 50 caracteres en la pregunta y 60 entre todas las respuestas: hay 7 segundos.

       (function (G) {
         G.registerQuiz({ id: 'mi-proyecto', questions: [
           { id: 'sala', tag: 'proyecto', q: '¿Dónde se instaló?', options: ['A', 'B', 'C'], answer: 0 }
         ] });
       })(globalThis.G ??= {});

2. **Escenarios**, `src/themes/mi-proyecto-*.js`. Copia `src/themes/_plantilla.js`, que funciona tal cual y explica cada opción. Uno por escena del proyecto, en su orden.
3. **Protagonista**, `src/skins/mi-proyecto.js`: `G.registerSkin('mi-proyecto', { name, accent, draw(c, pose), drawBig(c, pose) })`. `draw` es el pequeño (unas 64 unidades de alto) y `drawBig`, el grande (unas 105). Origen entre los pies, mirando a la derecha. `G.limbs` da pies y manos animados; `src/skins/brote.js` es un ejemplo corto y `src/skins/camoes.js`, uno con las dos figuras.
4. **Nivel**, `src/levels/mi-proyecto.js`. La leyenda está al principio de `src/levels/nivel-1.js`. Cada sección puede llevar `themeId`, `movers` y `drops`; todas las filas de una sección miden lo mismo y la última es el suelo.
5. **Ficha**, `src/worlds/mi-proyecto.js`, que lo une todo:

       (function (G) {
         G.registerWorld({ id: 'mi-proyecto', name: 'Mi proyecto', short: 'Proyecto', intro: 'Una frase',
           levelId: 'mi-proyecto', quizId: 'mi-proyecto', skinId: 'mi-proyecto', themeId: 'mi-proyecto-1', // themeId: el primer escenario
           quizLook: 'papiro', gems: 'pergaminos' }); // aspecto del cuadro y nombre de lo que se recoge (opcionales); short es el nombre corto para el ranking
       })(globalThis.G ??= {});

6. **Scripts** en `index.html`, cada uno junto a los de su carpeta y en ese orden: temas, protagonistas, niveles, preguntas y mundos. El mundo aparece solo en el menú, con su protagonista dentro del hexágono, y en el ranking.
7. **Comprobar:** `node --test` (el mundo se puede terminar y tiene preguntas suficientes) y mirar cada escenario en ordenador y en móvil vertical, también desde las plataformas altas y en mitad de cada transición.

### Enemigo final y superpoder
Las reglas son comunes y están en `src/core/boss.js`; lo que cambia en cada mundo es el dibujo y el orden de los ataques.

- **Quitarlo:** `boss: false` en `src/config.js`. Desaparecen el enemigo, el superpoder y su tramo de nivel, y vuelve el final de siempre. El resto no cambia.
- **Nivel:** la sección de la pelea lleva `boss: { id: 'olvido' }` (opcionales: `hp`, `calm` y `rage`, la lista de ataques con la vida alta y a partir de la mitad: `spit`, `slam`, `hands` y `rest`). Mide 24 casillas llanas con dos plataformas. Antes van la última caja `?`, que da el superpoder, y un punto de control. `only: 'boss'` marca las secciones que solo existen con enemigo y `only: 'plain'`, las que lo sustituyen si se quita. `par` en una sección suma segundos al tiempo de referencia.
- **Dibujo:** `src/bosses/mi-enemigo.js` con `G.registerBoss`; copia `src/bosses/olvido.js`. Incluye posturas, gotas, ola, manos, cierre de la zona, objeto del poder, lo que lanza el protagonista y la barra de vida.
- **Opcionales del dibujo:** `omen(c, k, t)` pinta el aviso del ataque `hands`, y `draw` recibe `narrow` cuando la pantalla es estrecha, para que el enemigo quepa entero.
- **Protagonista:** `drawPower(c, pose)` en su `skin`; `pose.cast` vale 1 mientras lanza. Sin él se usa el grande con un halo.
- **Dificultad:** los valores de `G.BOSS`, al principio de `src/core/boss.js`. Ahora es media: 8 de vida, cada golpe quita una (verso o salto encima), avisos claros, a media vida un descanso tras cada ataque si no se lleva el poder, 2,3 s de descanso en que tocarlo no hace daño y, al caer, conserva el daño recibido y el poder ganado vuelve a esperar en el punto de control. `tests/fighter.js` lo juega con reflejos de 0,15 a 0,7 s.

### Medidas del nivel
| | Valor |
|---|---|
| Hueco andando | hasta 3 casillas (el máximo desde el borde es 4) |
| Hueco para correr y saltar | 6 casillas, y nunca más de 7 (el máximo es 9), con 13 llanas y un punto de control antes |
| Escalones | hasta 3 casillas |
| Cajas y ladrillos | 3 filas vacías debajo |
| Pasillos | 2 casillas de alto |
| Muelle | sube 7,5 casillas y lleva a un coleccionable que solo se alcanza con él |
| Plataformas que se hunden | huecos de hasta 3 casillas entre una y otra, sobre el vacío; empiezan a bajar al pisarlas y, parado encima, hay unos 0,6 s para salir andando y 0,8 s corriendo; mejor con un punto de control cerca |
| Plataformas móviles | 3 a 5 casillas de recorrido en unos 4 o 5 s; un barco solo se mueve en horizontal |
| Cada escenario | 35 casillas o más (Camões, de 38 a 83) |

Como referencia, Camões tiene 11 escenarios en 570 casillas (unos 2 minutos y medio con la pelea; 546 sin ella), con 10 preguntas por partida (de un banco de 24), 12 puntos de control, 12 enemigos, 89 monedas, 6 pergaminos y 8 plataformas móviles.

### Sonido, preguntas y opciones de los escenarios
Música y locuciones (opcional):

       sound: { base: 'assets/audio/mi-proyecto/', voices: ['voz-1.mp3', 'voz-2.mp3'], zones: {
         'id-del-tema': { music: 'musica-1.mp3' } } }

La música va por escenario: se repite en bucle y se funde al cambiar; si dos comparten archivo, sigue sin cortarse. El cambio arranca cuando el jugador lleva un segundo allí y, una vez empezado, se completa aunque vuelva atrás. Un escenario con `deaf: true` deja sordo al jugador: un pitido de oídos que baja enseguida, los efectos apagados y, al salir, todo vuelve poco a poco (`G.audio.deaf`). Las locuciones (`voices`) no dependen del escenario: suenan enteras y en orden, con 2,5 s de pausa, y cada partida sigue donde se quedó la anterior. La voz baja la música mientras habla y no se interrumpe con las preguntas. Al llegar a la meta o salir al menú, todo se apaga poco a poco. Cortes: música MP3 estéreo 96 kbps a -20 LUFS, voz MP3 mono 64 kbps a -19 LUFS sin silencio en los extremos, menos de 7 MB por mundo.

El motor detecta los precipicios sin apoyos de 5 a 9 casillas, que se cruzan corriendo (`L.pits`). Déjales 13 casillas llanas antes y un punto de control.

Al caer se repite la pantalla que empieza en el último punto de control: sus enemigos vuelven y los eliminados en ella se descuentan de la puntuación. Los eliminados antes de ese punto no vuelven y siguen contando.

Preguntas: la caja suelta el símbolo de Ibercover, que se escapa como la seta de los clásicos. Al alcanzarlo, el tiempo se frena y se abre el cuadro. Si se coge en el aire o sobre una plataforma móvil que no sea colgada, el símbolo acompaña al jugador y la pregunta se abre al pisar suelo firme (o al reaparecer, si se cae antes). Al volver hay 2 s a salvo, con parpadeo, y una cámara lenta breve. Las respuestas asoman mientras se abre el cuadro y ya se puede contestar; los 7 segundos (`answerTime` en `src/config.js`) empiezan un poco después, según lo larga que sea la pregunta. Si un aspecto nuevo tarda en abrirse más de 0,48 s, apúntalo en `OPEN` (`src/main.js`). El símbolo sale al azar hacia un lado u otro (`sprout` en `src/core/world.js`), salvo que por uno se pierda enseguida; siempre baja al suelo y, si hay un precipicio, se pierde. Si fallas, tu respuesta sale en rojo y la correcta en verde; si se acaba el tiempo, solo la correcta. El texto `explain` de las preguntas no aparece en el juego. `quizLook: 'papiro'` en `registerWorld` elige su aspecto; sin él sale el de los dos hexágonos. Para crear otro, copia un bloque `[data-look=...]` de `css/preguntas.css`.

Marcador: el icono de lo que se recoge es el propio dibujo `entities.gem` del mundo. `gems: 'pergaminos'` en `registerWorld` le da nombre en el resultado.

Fondos con movimiento: una capa puede llevar `live(c, w, h, t, calm, view)`, que se dibuja encima en cada fotograma. `view.top` y `view.bottom` son los bordes de la pantalla en las medidas de la capa (`top` es negativo si se ve cielo por encima de ella): sirven para lo que cae desde arriba del todo. `view.clear`, de 0 a 1, indica cuánto se ve la capa sin la escena anterior delante; una animación de una sola vez debe esperar a que sea casi 1 para no arrancar tapada. `air: { parallax, drift, paint(c, w, h) }` en el escenario son las nubes: no se hunden ni emergen al cambiar, solo pasan de unas a otras, con deriva propia. `shift` en una capa la desplaza un número fijo de unidades, para que una figura quede a la vista al llegar a su escenario. `entities.mover(c, P, w, h, t)` recibe el tiempo, por si la plataforma se balancea. `floor(c, w, depth, t)` dibuja el suelo que se ve por debajo de la capa desde las plataformas altas, encima del color liso de `fill`; hereda la transparencia del cambio de escenario, así que no debe fijar `globalAlpha` (sí multiplicarlo). `entities.water(c, P, w, depth, t, boats)` llena de agua los huecos del suelo de ese escenario, por delante de las barcas (`boats: [{ x, w }]`, las plataformas móviles a ras de suelo). Gotas que caen: `drops: [{ x: 5, period: 3, phase: .1 }]` en una sección del nivel; el dibujo es `entities.drop`.

Plataformas que se hunden: `~` en el texto del nivel (`~~~` mide 3 casillas) o `sink: true` en un elemento de `movers`. Bajan cada vez más deprisa mientras se pisan, vuelven solas medio segundo después de quedar libres y se paran si tienen suelo o una caja debajo. Su dibujo es `entities.sink(c, P, w, h, t, k)`, con `k` de 0 (en su sitio) a 1 (ha bajado una casilla).

Trampas (`src/core/traps.js`; todas van por el reloj, sin azar, y tienen dibujo por defecto en `src/themes/base.js`):

- **Viento**, en una sección: `wind: { dir: -1, period: 6, blow: 2, phase: 0 }`. Avisa 0,7 s y sopla `blow` segundos; agachado no arrastra. `force` cambia cuánto empuja (1 si no se pone; 0, solo se ve). Dibujo: `entities.wind`. No lo pongas en los precipicios de correr.
- **Cañón**, en una sección: `cannons: [{ x, dir, period, phase, range }]`. La bala va a ras de suelo: se salta o se pisa. Dibujos: `entities.cannon` y `entities.ball`.
- **Plataforma que aparece y desaparece**, en un elemento de `movers`: `blink: { period, on, phase }`. Avisa parpadeando. Dibujo: `entities.blink`.
- **Plataforma en péndulo**, en un elemento de `movers`: `swing: { len, deg }` con `period`. Lleva al jugador. Dibujo: `entities.swing`.
- **Enemigo volador**: `V` en el texto del nivel. Va en onda y se puede pisar. Dibujo: `entities.flyer`.
- **Nido**: `N` en el texto del nivel. Huevo inofensivo que eclosiona al acercarse y pasa a ser un enemigo de tierra. Dibujo: `entities.nest`.
- **Pisotón**, en una sección: `stomps: [{ x, period, phase }]`. Avisa la sombra y solo hace daño al caer. Dibujo: `entities.stomp`.
- **Géiser**, en una sección: `geysers: [{ x, period, on, phase, up }]`. Sube a quien se pone encima hasta `up` casillas. Dibujo: `entities.geyser`.

De las plataformas de este apartado, solo las colgadas (`swing`) cuentan como suelo firme para abrir preguntas.

Piezas que cuentan la historia: `decor: [{ x: 3, kind: 'hito', text: ['Roma', '1770'] }]` en una sección coloca un dibujo fijo en el suelo de esa columna, sin efecto en el juego. Lo pinta `entities.decor(c, P, d, s, t)`, con `s` en segundos desde que el jugador se acercó (0 si aún no), para animarlo una vez. `room` es el espacio que se deja sin adornos alrededor. Ejemplo: `src/themes/goya-vida.js`. El protagonista recibe `pose.theme`, el escenario en que está, por si cambia de aspecto durante el recorrido. `stay: true` en una capa hace que lo que pinta `live` se hunda con ella al salir, en lugar de desvanecerse.

Manejo: `src/core/tuning.js` contiene las velocidades y saltos del Super Mario Bros. original, con aceleración y frenada más rápidas, y es igual en todos los mundos. En la pausa, el dueño puede cambiar de escenario y de protagonista y ver las colisiones, en todos los mundos; nadie más ve esas opciones, tampoco los administradores. La lista sale de los niveles; `sandbox: { themes: [...] }` en un mundo le añade escenarios que ningún nivel usa.

Entre dos escenarios el fondo cambia poco a poco durante unas 31 casillas: el cielo pasa de uno a otro, las capas nuevas emergen por delante y, detrás de ellas, se hunden las viejas. El fondo sigue al jugador a su propio ritmo (`src/view/backdrop.js`): tiene una velocidad máxima y no reacciona a idas y vueltas cortas.

Si un tema lleva `morphFrom: 'otro-tema'` (mismos dibujos, otros colores), crece en el sitio al entrar en él, en unos 4,5 s, una sola vez por partida; después la zona anterior también se ve crecida. Sus capas se funden, salvo las que llevan `grow(c, w, h, g, t, rnd)`: esa función pinta la capa entera mientras crece (`g` entre 0 y 1). Con `g = 0` debe coincidir con la capa del tema anterior y con `g = 1`, con la suya. Los adornos reciben el mismo avance como quinto parámetro: `paint(c, P, rnd, t, g)`.

Niebla entre el fondo y el plano de juego: si la paleta de un tema lleva `mist: { color: 'r,g,b', alpha }`, se pinta un degradado de ese color, con bancos que se deslizan, por delante de todas las capas y por detrás del suelo, los objetos y los personajes. Es más densa a ras de suelo y casi nula arriba, y se funde con la de la escena siguiente. Sin `mist`, la escena queda como estaba. Valores que funcionan: `alpha` de .40 a .46; el color, el del aire de la escena (claro de día, un tono medio de la misma gama de noche, nunca blanco sobre negro). En Ajustes («Degradado del fondo»), el dueño elige su intensidad para todo el mundo, de 0 a 200, también durante la partida (`juego.ajustes` en el servidor; sin conexión vale el último valor conocido). Nadie más ve la opción.

Una capa puede construirse sola al llegar: `enter: { time, draw(c, w, h, k, t, cv, view) }` pinta la capa mientras `k` va de 0 a 1, una vez por partida, cuando ya se ve despejada; con `k = 1` debe coincidir con `paint`. En `live`, `view.made` es ese avance y `view.hero`, la posición del protagonista dentro de la capa. Si el escenario que sigue a la pelea final lleva `morphFrom` del de la pelea, crece al vencer al enemigo y no al avanzar.
Mientras la ventana de puntos está delante al empezar (`view.wait`), lo que ocurre una sola vez no arranca: `enter` se queda en 0, `view.clear` vale 0 y los adornos `decor` no despiertan. Lo que se mueve siempre sigue. Un tema no tiene que hacer nada, salvo basar sus animaciones de una vez en `view.clear`.

Las piezas de dibujo que sirven a varios mundos están en `src/themes/comun.js` (`G.trazo`). Lo propio de un mundo va en su archivo (`camoes-comun.js`, `goya-comun.js`), así que retocar uno no cambia el otro.

Rendimiento: nada de esto cambia lo que se ve, solo evita trabajo repetido. Al tocar un tema conviene saberlo.

- En el menú, `view.prepare()` prepara el mundo elegido poco a poco: mira a qué altura empieza cada capa (para no guardar ni dibujar la parte vacía de arriba) y deja pintadas las dos primeras escenas. En la partida, la escena siguiente se pinta por trozos (`warm`).
- Los suelos de `K.floor`, `K.cobbles` y `K.scatter` llevan `still` y se guardan dibujados. Un `floor` propio que cambie con el tiempo no debe llevarlo.
- `tiles.mark` se calca una vez (`src/view/calco.js`) y después solo se rellena: no puede depender del tiempo. Con letras o degradados se dibuja como siempre.
- `K.inside(c, x0, x1)` dice si algo cae en pantalla: úsalo en dibujos animados grandes que se repiten a los lados de la capa.
- `paint` no debe depender del tiempo ni guardar nada que cambie el dibujo la segunda vez: se llama más de una vez.

Cámara (`src/view/camera.js`): acompaña los saltos con una curva muy suave (`lift`): uno corto casi no la mueve y uno grande, un poco. Cambia de altura, despacio, al aterrizar unas tres casillas por encima del suelo, con el muelle o si el jugador va a salirse de la pantalla. El fondo recibe solo un 15 % de su `parallax` en vertical (`LIFT` en `src/view/renderer.js`), así que casi no sube ni baja.

Sin `drawBig`, el protagonista pequeño se amplía al crecer.

Cuadros con movimiento: `src/themes/goya-cuadros.js` reúne las figuras inspiradas en cuadros y estampas de Goya (el pelele, la cometa, las majas del balcón, el coloso...). Cada escenario las coloca en el `live` de una capa con `K.spread`. El marco del cuadro de preguntas se dibuja con `herramientas/marco.js` y se guarda en `assets/goya/`.
Una capa se repite cada 1800 px. Si dibuja un edificio único, `width` (por ejemplo 3000) evita que se vea dos veces en pantallas anchas; hay que rellenar todo ese ancho. Con `solid: true` la capa entra y sale entera por el suelo, sin transparentarse, y con `exit(c, w, h, k, t)` se marcha con su propia animación (`k` de 0 a 1; con `k = 0` debe coincidir con `paint`).

Agua al cambiar de escena: el agua de los huecos no desaparece de golpe, baja con la escena que se va o sube con la que llega. Si el agua es el suelo de la capa de delante, esa capa lleva `tide(c, w, t)`, que pinta el oleaje de su superficie en `y = 0` mientras baja (ejemplo: `camoes-lisboa.js`). Si es `entities.water`, el tema lleva `tide: 'out'` (baja al salir) o `tide: 'in'` (sube al llegar); los huecos donde navega una barca siguen llenos. Sin `tide`, el agua se queda como estaba.

## Marca
- `assets/icono/`: icono de la aplicación (el rayo) para la pestaña, Android (`icono-*` y `icono-relleno-*`, que el sistema recorta) e iPhone. `manifest.json` permite instalar el juego en el móvil cuando esté en su propia web con https. `src/view/splash.js` es la pantalla de inicio: el logo «Ibercover Challenge», con el rayo, se transforma en el de Ibercover Studio.
- `assets/`: logo para fondo oscuro, símbolo, textura de hexágonos y tipografías.
- Colores en `css/style.css`: cian `#00C8C8`, rojo `#FF0000`, solape `#FFC8C8` y el degradado oscuro de la presentación de 2024.
- Meta: el protagonista da siete saltitos al compás de la fanfarria (`G.PARTY` en `src/core/world.js`, melodía `G.fanfare` en `src/view/audio.js`). Después sale el resumen y sigue `G.party`, una melodía de 16 compases que se repite hasta salir o volver a jugar; es común a todos los mundos.
- `D.symbol()` y `D.hex()` en `src/themes/base.js` dibujan el símbolo dentro del juego: lo que suelta la caja, apertura de pantalla y onda al acertar.
- Titulares en Archivo Expanded, parecida a Monument Extended, que necesita licencia. Texto en Open Sauce One, la original. Ambas son libres (licencias en `assets/fuentes`).

## Puntos y ranking
Cuánto vale cada cosa está en `src/core/score.js` (`G.POINTS`). El tiempo siempre cuenta: 5.000 puntos por acabar en el tiempo de referencia del nivel, el doble en la mitad y la mitad en el doble. La referencia es `par` en el nivel o, si falta, sus columnas entre 3,2; cambiarla con marcas ya guardadas las hace menos comparables. Las marcas de la fórmula anterior se convierten al leerlas (`G.upgradeScore`), sin tocar lo guardado.

La ventana de puntos (`src/view/points.js`) sale al empezar desde el menú, con el reloj parado, hasta que se marca «No volver a mostrar». También se abre desde el menú y la rueda. Toma los valores de `G.POINTS`, los dibujos del propio mundo y el aspecto de `quizLook`, así que un mundo nuevo no tiene que hacer nada.

 Camino perfecto (`G.complete`): todas las monedas, objetos, enemigos y aciertos, el enemigo final vencido y ninguna muerte. Suma `POINTS.full` y deja una estrella en el ranking que no se pierde aunque otra partida mejore la marca. El tiempo se detiene mientras se lee una pregunta. En la página de claude.ai el ranking es compartido; abierto en local se guarda en el navegador. Para la web de la empresa hay que añadir un almacén propio en `src/ranking.js`, y validar allí las marcas si hay premios: las puntuaciones se calculan en el navegador y se podrían falsear.

## Versión con ranking global
Se activa al poner la dirección del servidor en `src/online/servidor.js`; vacía, el juego funciona sin nick, con ranking local y todos los mundos abiertos.
- **Mundos:** se abren en el orden de `route` (`src/config.js`). Un mundo nuevo se añade ahí. Los administradores los tienen todos abiertos.
- **Mundos en pruebas:** los de `src/adelantos.js` solo los ve el dueño. No entran en el ranking, ni en las reglas del servidor, ni en lo que descargan los demás. Ahí se explica cómo añadir uno y cómo publicarlo. El repositorio es público: quien busque en él puede ver sus archivos. No pueden cambiar nada de los demás mundos (se copian `particles`, `sounds` y `entities` antes de tocarlos): lo vigila `tests/adelantos.test.js`.
- **Nick:** sin correo ni contraseña. Cada dispositivo guarda una llave al azar. Para usar el nick en otro se pide un código en el menú. El dueño nombra administradores, saca del ranking y da códigos a quien pierda el móvil; el primer dueño se pone a mano en la base de datos (`juego.jugadores.rol = 'dueno'`).
- **Código de administrador:** cualquier administrador lo crea en Ajustes; quien lo mete, al elegir nick o en Ajustes, pasa a serlo. Vale para una persona y caduca a los 7 días. En «Jugadores», el dueño ve quién dio cada acceso y puede quitarlo; los códigos sin usar de quien lo pierde dejan de valer.
- **Marcas:** `src/core/replay.js` graba las pulsaciones. El servidor (`supabase/functions/juego`) repite la partida con las mismas reglas y calcula los puntos. No impide que alguien programe un robot que juegue bien. Por eso `src/core` debe dar siempre lo mismo: `G.sin` y `G.cos` en vez de los de `Math`, y nada de reloj ni azar. Partidas de hasta 15 minutos de juego.
- **Base de datos:** `supabase/migrations`. Nada es accesible desde el navegador; solo la función, publicada con `verify_jwt` desactivado porque comprueba ella la llave.
- **Publicar el servidor:** al subir cambios de `supabase/` a `main`, GitHub aplica la base de datos y la función (`.github/workflows/servidor.yml`, con el secreto `SUPABASE_ACCESS_TOKEN`).
- **Antes de publicar:** `node herramientas/publicar.js`. Genera `supabase/functions/juego/reglas/` (las seis últimas versiones de las reglas, para el servidor), `src/online/version.js` y `sw.js`. Si se olvida, los móviles no se actualizan y las marcas se rechazan. La aplicación busca versión nueva al abrirse, al volver a ella, al pasar por el menú y cada dos minutos; descarga solo los archivos cuya huella ha cambiado, con reintentos, y se recarga sola en cuanto está en el menú sin ventanas abiertas.

## Tareas habituales
- **Escenario nuevo:** copia `src/themes/_plantilla.js`, cambia el id y añade su `<script>` en `index.html`. Se ve al ponerlo como `themeId` de una sección del nivel; para probarlo suelto, añádelo a `sandbox.themes` en `src/worlds/prueba.js`.
- **Protagonista nuevo:** registra un `skin` con `draw(c, pose)`, o usa una hoja de sprites:

      G.registerSkin('heroe', G.sheetSkin({ name: 'Héroe', src: 'heroe.png', frameW: 32, frameH: 32, height: 72,
        anims: { idle: { row: 0, frames: 4, fps: 6 }, run: { row: 1, frames: 8, fps: 14 }, jump: { row: 2, frames: 1, fps: 1 } } }));

- **Nivel nuevo:** añade o reordena secciones en el archivo del mundo, en `src/levels`.
- **Sensaciones:** no se tocan; están en `src/core/tuning.js` y son iguales en todos los mundos.

## Pruebas
`node --test` (Node 20 o posterior) comprueba el control, las cajas de pregunta, el tamaño, los puntos y que cada mundo se puede terminar.
