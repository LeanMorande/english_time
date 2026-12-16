# English Time 🎧

> **Free, offline-first PWA that teaches English to kids** — greetings, days, months, alphabet and numbers in ES/PT/EN, with local text-to-speech, games, parent controls and earned screen-time minutes. Built for my son; no accounts, no server.

**Highlights:** offline PWA · local TTS with browser-voice fallback · parent/Admin controls saved in `localStorage` · Wake Lock on compatible browsers · responsive mobile/tablet/desktop.

---

Coloca los archivos opcionales en las carpetas indicadas. Si falta un audio, la app pronuncia la palabra con la voz del navegador.
El inicio muestra una sola columna entre Greetings, Days, Months, Alphabet y Numbers; usa el selector para cambiar de tema. **Papá / Mamá** abre controles independientes del Admin para habilitar temas y guarda esa selección en `localStorage`. El contador de temas se construye desde el catálogo compartido, así que nuevos temas pueden unirse al flujo sin duplicar reglas. También ofrece una guía rápida en ES/PT para explicar las prácticas, los juegos y cómo pactar o usar como repaso los minutos ganados. En tablet vertical y escritorio se puede desplazar la página. En navegadores compatibles, Wake Lock reduce el riesgo de que la pantalla se apague mientras la app está visible; se libera al ocultar o abandonar la página y se recupera al volver. La página temporal de administración (`admin.html`), accesible con la tecla **A** o con tres toques rápidos en **ENGLISH TIME** desde el inicio, graba las voces finales en WAV y convierte las imágenes elegidas a PNG. Su bloque **Notas de Arquitectura / Mejoras de Prompts & Escalabilidad** resume el contrato para ampliar recursos.

## Distribución del dashboard en móvil/tablet vertical
La cabecera usa un contenedor simétrico de tres columnas: lateral izquierdo, logo central y lateral derecho. Las dos columnas laterales deben conservar el mismo ancho máximo y los dos controles deben compartir altura. A la izquierda se apila primero **Música** y debajo el **selector de idioma**; a la derecha se apila primero **Pai / Mãe** y debajo **minutos**. No se deben cambiar a una fila horizontal en este breakpoint: el arreglo esperado es siempre `2 controles + logo + 2 controles`. Los controles principales deben tener 44 px de alto y casi el mismo ancho dentro de su columna; las excepciones menores por pantalla muy estrecha deben mantener la separación vertical y el equilibrio visual. Cualquier cambio futuro debe editar únicamente el bloque documentado de `@media (max-width: 900px)` en `css/navigation-responsive.css` y conservar las clases existentes `topbar-left-controls` y `topbar-tools`.
Elige allí la carpeta raíz del proyecto y permite el acceso al micrófono para guardar directamente en `audio/` e `img/`. El micrófono se mantiene disponible mientras el panel de grabación está abierto; Admin captura temporalmente WebM o MP4, recorta el silencio, procesa la voz y exporta un WAV compatible antes de guardarlo. Si el navegador no permite acceso directo, descargará los archivos para moverlos manualmente. Sound Match está disponible como tarjeta propia en el dashboard.
En `js/data.js`, los días siguen el orden Sunday (1) a Saturday (7); los meses incluyen su posición y estación para el hemisferio norte. Las guías visuales usan iconos, colores y posiciones para mostrar saludos, semana y estaciones.
La sección de días se presenta en una lista vertical; Greetings y Months usan tarjetas verticales 9:16 con imágenes ampliadas.
En Cloudflare Pages, la URL oficial de producción es `https://englishtimeapp.pages.dev/`. `manifest.webmanifest` permite instalar English Time en la pantalla de inicio; el botón inicial muestra la instalación del navegador o una guía y ofrece pantalla completa. Tras instalar el atajo, la app indica que ya se puede salir del navegador y recomienda abrirla desde el acceso directo de la pantalla de inicio. La práctica se respalda en `sessionStorage` si `localStorage` no está disponible.

## Feedback y recompensas
En Admin, los cinco sonidos opcionales de feedback se guardan en `audio/feedback/` como WAV: `correct`, `incorrect`, `win`, `fail` y `unlock`, además de la música `dashboard-music`. Si se selecciona otro formato, Admin lo convierte a WAV antes de guardarlo. Si no se asigna un sonido, se omite sin interrumpir la app.
La música opcional del dashboard se reproduce al 40% y conserva el fundido/pausa limpios al entrar en prácticas, juegos, voces o logros.
Los minutos por defecto, las recompensas por ID y las rutas de feedback se exportan a `js/rewards-config.js`, para que viajen con la carpeta al desplegarla. Si Admin descarga el archivo, muévelo a `js/` junto a los audios en `audio/feedback/` y vuelve a desplegar.
El contador animado de la esquina superior derecha abre el saldo; la entrada para canjear queda detrás del enlace discreto para padres. La explicación aparece en el idioma activo y, para confirmar, escribe `si`/`sim` y pulsa Enter. Una animación de 5 segundos descuenta visualmente todos los minutos antes de reiniciar las misiones. El saldo se guarda en el almacenamiento local de ese navegador; no se sincroniza entre dispositivos.
Cada juego ofrece niveles fáciles de reconocer con el reloj flotante visible: **Fácil** (en orden y con pistas), **Normal** (orden variado y recompensa doble) y, cuando corresponde, **Difícil** (sin pista inicial y atención auditiva). En portugués se muestran como **Fácil**, **Normal** y **Difícil**. El selector muestra los minutos exactos según el juego: la recompensa base se multiplica por 1 en Fácil, por 2 en Normal y por 3 en Difícil. The Clock Scanner también incluye Difícil, y Day Detective y Month Detective permiten ocultar los números de referencia en sus niveles más exigentes; los niveles Normal y Difícil mezclan las rondas en cada partida. Se permiten dos errores por partida; el segundo reproduce el sonido largo de fallo y obliga a completar la práctica correspondiente antes de volver a jugar. Al perder, la app vuelve al dashboard y muestra el motivo del bloqueo. La ruta de progreso libera los minijuegos en orden: ganar uno habilita la práctica necesaria para el siguiente; los juegos ya ganados permanecen disponibles y marcados como completados. Canjear los minutos reinicia las misiones.
Antes de jugar aparece una guía visual breve específica del minijuego. El título del juego permanece en inglés y la ayuda se muestra en ES/PT; las opciones Fácil, Normal y Difícil llevan un reloj flotante `⏱️` con su premio exacto (1×, 2× y 3× sobre la base del juego).
El panel colapsado **Gran Juego: Asteroid** permite grabar o asignar sus cinco efectos de `audio/asteroid/` y las letras A–Z de `audio/letters/`; si falta una letra, se usa la voz inglesa del navegador. Los asteroides muestran una letra y la pronuncian al romperse. El joystick analógico unifica giro y propulsión; al arrastrarlo hacia abajo se usa marcha atrás, y WASD/flechas ofrecen el mismo control (S o Flecha abajo retrocede). Espacio dispara con **Fire!** y el disparo tiene una barra de calor con enfriamiento breve. Asteroid intenta entrar en pantalla completa y elimina bordes decorativos para maximizar el área jugable. También permite elegir qué minijuegos se requieren para desbloquearlo; el tanque cuenta solo esos juegos y los temas requeridos configurados en **Papá / Mamá**. La carga final del tanque se reduce para quitar el candado con menos demora, sin eliminar la animación. Durante la partida, se pueden ganar vidas, tiempo o potenciadores superando minijuegos; al recoger una cápsula se elige al azar un tema habilitado en **Papá / Mamá** y se inicia su nivel más avanzado, devolviendo siempre el control a la nave al terminar. Para reanudar por tiempo o vida, 5 minutos acumulados se cambian por 1 minuto extra o 1 vida tras una animación de 2,5 segundos y el audio correcto. Los ajustes se exportan en `js/rewards-config.js`.
La práctica del Abecedario recorre A–Z con una letra grande, audio de Admin (o voz inglesa de respaldo) y una asociación visual. **Listen & Find** comprueba reconocimiento auditivo; **Letter Blaster** pide disparar sobre la letra escuchada. Ambos juegos siguen el bloqueo por práctica, el límite de dos errores y las recompensas compartidas. Se puede incluir cada uno como requisito de desbloqueo de Asteroid desde Admin.
La práctica base de **Numbers** registra 109 entradas: los números consecutivos del 1 al 100 más nueve slots especiales, 200, 300, 400, 500, 600, 700, 800, 900 y 1000. Conserva el estímulo inglés, ayudas ES/PT y rutas `audio/numbers/{n}.wav`. La ruta completa incluye Nivel 1 (1–20), Nivel 2 (decenas y centenas), **Numbers Minijuego 1** y **Numbers Minijuego 2**; completar Nivel 1 y el primer minijuego en Fácil desbloquea el segundo antes de terminar el Nivel 2, pero al elegir cualquiera de sus modos se redirige a ese Nivel 2 mientras falte. El Marcador numérico se desbloquea al completar el Nivel 2 y admite hasta tres dígitos antes de llevar el valor a `Listen`.
Al ganar un minijuego, el aviso muestra los minutos obtenidos y el saldo disponible; **OK** vuelve directamente al dashboard. Asteroid cuenta las columnas que tienen completados todos los minijuegos requeridos en su ruta; los dos indicadores reflejan el progreso y Admin puede habilitar el acceso directo.
Al entrar, la app abre directamente una práctica habilitada y resalta con una tarjeta amarilla “Toca aquí” el siguiente elemento. Las tarjetas se recorren en orden y el botón **Siguiente** se anima cuando el audio terminó; se puede volver al tablero con la flecha Home si se interrumpe la práctica. El progreso se registra al iniciar cada reproducción (o al completarse si el navegador no informa el inicio), cuenta cada ID una sola vez y **Next** espera a que termine el audio. Al pulsar **Next** en el último elemento, la app vuelve automáticamente al dashboard.
## Backpack or Ball
Antes de empezar, la guía explica 🎒 **School** como “día de escuela” y ⚽ **Weekend** como “Fin de semana”, conservando la mayúscula inicial de ambos nombres. En portugués aparecen como “dia de escola” y “Fim de semana”. Arrastra cada día a una de esas opciones después de que su audio termine; se reproduce automáticamente y puedes repetirlo cuantas veces quieras. Los días aparecen en orden y solo se colorean al clasificarlos correctamente. **Day Detective** y **Month Detective** reproducen automáticamente cada pista y permiten repetirla; la guía superior muestra posiciones sin señalar la respuesta, oculta los números en modos difícil/aleatorio y revela con animación la palabra al acertar. En tablet vertical, Day Detective usa una cuadrícula estricta `3, 3, 1`.

## Arquitectura compartida
`EnglishTimeGameCatalog` en `js/data.js` es la fuente común de temas, juegos, variantes y guías. Cada módulo debe implementar `start(mode, variant)` y `stop()`, y reutilizar `EnglishTimeRewards`, `EnglishTimeApp.playWord/playLetter`, el selector de dificultad y el evento final. Los nombres de juegos y estímulos quedan en inglés; las ayudas y controles familiares usan ES/PT. Este contrato permite añadir Numbers u otros temas sin duplicar audio, progreso, puntuación, minutos o desbloqueos.

## The Clock Scanner
En modo normal, la pista se reproduce al entrar a cada escena; en difícil no se revela la respuesta y se oye la opción elegida antes del feedback. Las flechas muestran claramente la dirección; al perder, la app vuelve al dashboard para pedir la práctica correspondiente. Sound Match reproduce cada saludo y permite repetir el audio; muestra el arco de franja del día sin etiquetas o, para despedidas como “See you later”, la pista visual de acercamiento/alejamiento. Seis aciertos conceden el logro y la recompensa `escanner-del-reloj` (3 minutos iniciales).

## The Seasons Elevator
Escucha cada mes y arrástralo a Winter, Spring, Summer o Autumn. El calendario empieza sin colores y solo pinta los meses respondidos correctamente. Clasificar los 12 meses concede el logro y la recompensa configurada en `ascensor-de-las-estaciones`.

## Audio
Los audios de Greetings, Days y Months se organizan por tema en `audio/greetings/`, `audio/days/` y `audio/months/`, con recortados los silencios de borde en los activos. Sus copias intactas de respaldo siguen en `audio/backup/greetings/`, `audio/backup/days/` y `audio/backup/months/`, y no participan en la lógica de reproducción. Al reemplazar cualquier recurso desde Admin, el archivo activo anterior se conserva una vez en `audio/backup/<categoría>/<nombre>`. Para Numbers, las nuevas grabaciones siguen `audio/numbers/{1..1000}.wav` y se respaldan bajo `audio/backup/numbers/`.
Las voces PCM WAV se guardan en mono a 24 kHz para el catálogo existente y se validan con el mismo formato en cada navegador. La grabación de Admin se recorta por detección de voz, conserva un colchón de aproximadamente 120 ms antes del inicio y 160 ms después del final, mezcla a mono PCM de 16 bits y aplica un paseo de limpieza moderado con pasa-altos, compresión limitada, nivelación por RMS/pico y microfundidos de entrada/salida de 12/16 ms. El objetivo evita arranques y cierres explosivos, elimina colas innecesarias y reduce diferencias de volumen sin borrar consonantes suaves.

audio/greetings/hello.wav
audio/greetings/hi.wav
audio/greetings/good-morning.wav
audio/greetings/good-afternoon.wav
audio/greetings/good-evening.wav
audio/greetings/good-night.wav
audio/greetings/goodbye.wav
audio/greetings/bye.wav
audio/greetings/see-you-later.wav
audio/greetings/thank-you.wav
audio/greetings/please.wav
audio/days/monday.wav
audio/days/tuesday.wav
audio/days/wednesday.wav
audio/days/thursday.wav
audio/days/friday.wav
audio/days/saturday.wav
audio/days/sunday.wav
audio/months/january.wav
audio/months/february.wav
audio/months/march.wav
audio/months/april.wav
audio/months/may.wav
audio/months/june.wav
audio/months/july.wav
audio/months/august.wav
audio/months/september.wav
audio/months/october.wav
audio/months/november.wav
audio/months/december.wav

## Imágenes o GIF
img/hello.png
img/hi.png
img/good-morning.png
img/good-afternoon.png
img/good-evening.png
img/good-night.png
img/goodbye.png
img/bye.png
img/see-you-later.png
img/thank-you.png
img/please.png
img/monday.png
img/tuesday.png
img/wednesday.png
img/thursday.png
img/friday.png
img/saturday.png
img/sunday.png
img/january.png
img/february.png
img/march.png
img/april.png
img/may.png
img/june.png
img/july.png
img/august.png
img/september.png
img/october.png
img/november.png
img/december.png
