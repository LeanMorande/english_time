# Arquitectura de English Time

## Alcance
PWA educativa estática sin build ni módulos. El orden final de `<script>` y los globals públicos forman parte del contrato actual.

## Mapa principal
- `index.html`: shell de la app, dashboard, prácticas, minijuegos y modales.
- `admin.html`: edición de recursos, audios, recompensas y diagnóstico.
- `css/`: estilos de la app divididos por dominio y cargados en un orden de
  cascada cerrado; `css/admin.css` amplía el administrador y carga al final.
- `js/data/*.js`: vocabulario/rutas, niveles numéricos y catálogo de juegos.
- `js/data.js`: punto de compatibilidad con los globals históricos.
- `js/i18n.js`: idiomas, traducción de texto/atributos y nombres protegidos.
- `js/rewards-config.js`: configuración portable generada por Admin.
- `js/game-orchestrator.js`: publicación de resultados, ciclo de minijuegos, progresión tras victoria/derrota y coordinación de retos/boosts de Asteroid.
- `js/rewards.js`: ajustes, almacenamiento, progreso, sesiones y recompensas.
- `js/audio.js`: reproducción, cola/cancelación, composición numérica, TTS y música.
- `js/session-nav.js`: progreso local, reglas de desbloqueo, navegación de vistas y ciclo PWA.
- `js/practice-views.js`: renderizado de tarjetas y guías, flujo de práctica, marcador numérico y estados visuales de progresión del dashboard.
- `js/app.js` (~1880 líneas): composición de servicios, orquestación general y delegados compatibles de la app.
- `js/admin-state.js`: catálogo derivado, estado compartido y exportación de la configuración del panel.
- `js/admin-diagnostics.js`: diagnóstico de audio, caché y Service Worker del panel.
- `js/admin-resources.js`: archivos del proyecto, grabación, procesamiento/validación de audio e imágenes y controles de assets.
- `js/admin-ui.js`: controladores de formularios, navegación, recompensas, Asteroid e inventario/prompts.
- `js/admin.js`: coordinador liviano compatible que compone los módulos de Admin.
- `js/*-game.js`, `js/missing-data.js` y `js/alphabet-games.js`: minijuegos.
- `js/asteroid-game.js`: motor Canvas autónomo y protegido; no reescribir ni
  acceder a él fuera de su adaptador.
- `sw.js`: precarga del app shell, actualizaciones y caché online/offline.
- `audio/` e `img/`: recursos consumidos por rutas relativas guardadas en datos.
- `js/games/`: registro, host y adaptadores de cartuchos, incluido el límite de
  Asteroid frente a su motor legacy.

## Orden de carga
`index.html` carga, en este orden:

1. `js/data/vocabulary.js`
2. `js/data/number-levels.js`
3. `js/data/game-catalog.js`
4. `js/data.js`
5. `js/i18n.js`
6. `js/rewards-config.js`
7. `js/game-orchestrator.js`
8. `js/rewards.js`
9. `js/backpack-ball.js`
10. `js/clock-scanner.js`
11. `js/seasons-elevator.js`
12. `js/missing-data.js`
13. `js/alphabet-games.js`
14. `js/asteroid-game.js`
15. `js/games/cartridge-registry.js`
16. `js/games/asteroid-cartridge.js`
17. `js/games/cartridge-host.js`
18. `js/audio.js`
19. `js/session-nav.js`
20. `js/practice-views.js`
21. `js/app.js`

Los adaptadores custom se cargan después de `cartridge-registry.js` y antes de
`cartridge-host.js`, que valida la cobertura final del catálogo al terminar la
registración.

`admin.html` usa los mismos cuatro archivos de datos y después carga, en este
orden exacto:

1. `rewards-config.js`
2. `rewards.js`
3. `admin-state.js`
4. `admin-diagnostics.js`
5. `admin-resources.js`
6. `admin-ui.js`
7. `admin.js`

`admin.js` solo compone los controladores, comparte el estado mutable y conserva
los IDs, handlers, eventos y globals históricos. No carga `i18n.js` mientras su
interfaz siga siendo monolingüe.

### Orden de las hojas CSS

`index.html` enlaza las hojas de `css/` en este orden exacto. `admin.html`
mantiene la misma secuencia y añade `css/admin.css` después:

1. `css/tokens-base.css`: tokens, reset, tipografía, shell y cabecera base.
2. `css/dashboard.css`: menú, grupos, tarjetas y estados base del dashboard.
3. `css/minigames-core.css`: estructura compartida y juegos de reloj/detective.
4. `css/asteroid-hud.css`: página, HUD, pantalla completa y controles de Asteroid.
5. `css/minigames.css`: variantes restantes de detective, temporadas y mochila.
6. `css/practice.css`: guías, tarjetas y vistas de práctica.
7. `css/overlays-rewards.css`: modos, resultados, recompensas y detalles.
8. `css/motion.css`: animaciones base compartidas.
9. `css/responsive.css`: primer bloque histórico de adaptación responsive.
10. `css/dashboard-numbers.css`: estados del dashboard y marcador numérico.
11. `css/guides-rewards.css`: ayudas, ajustes parentales y mejoras de recompensas.
12. `css/dashboard-games.css`: columnas, progresión, alfabeto, números y Asteroid.
13. `css/navigation-responsive.css`: controles de navegación, idioma y contrato móvil.
14. `css/game-effects.css`: combustible, efectos y ajustes finales de juegos.

Las hojas son cortes contiguos del monolito anterior, no una reordenación de
selectores. Concatenarlas en esta lista reconstruye exactamente su cascada
original; no insertar ni mover hojas, ni mover media queries entre ellas, sin
verificar visualmente móvil, escritorio, Admin y offline.

## Estado, progreso y navegación

`js/rewards.js` es la fuente compartida para configuración, progreso de práctica,
juegos completados, requisitos de repetición, saldo y ajustes familiares. Usa
`localStorage` y, para respaldo de práctica, `sessionStorage`.

`js/session-nav.js` conserva el tema activo y el progreso serializado de los
niveles numéricos, calcula los desbloqueos de juegos/temas y las transiciones
entre dashboard, práctica y juegos. El ciclo de instalación, actualización del
Service Worker y Wake Lock también vive allí.
`js/practice-views.js` conserva el estado visual de práctica, las tarjetas y
guías de temas, el detalle, los niveles/marcador de `Numbers` y la representación
de bloqueos/desbloqueos del dashboard. `js/app.js` mantiene delegados con las
firmas históricas y conecta este controlador con audio, progreso y navegación.

Los minijuegos comparten `EnglishTimeRewards.createGameSession()`: dos errores,
control de audio oído y eventos `english-time:mistakes-changed`. Al terminar,
`award(...)` o `offerRetry(...)` publican `english-time:game-outcome`.

`js/game-orchestrator.js` publica y escucha ese evento, actualiza
progreso/desbloqueos y decide si mostrar resultado, volver al dashboard o abrir
práctica. `js/app.js` conserva `requestGame(...)`, `startGame(...)` y las demás
firmas como delegaciones compatibles; el inicio/limpieza del cartucho continúa en
`EnglishTimeGameHost`.

Los módulos de `js/data/` exponen datos puros; `js/data.js` conserva `WORDS`,
catálogos, temas y juegos históricos para consumidores existentes. El registro
visual y varias reglas especiales todavía viven en `js/app.js`.

## Internacionalización

`js/i18n.js` concentra los diccionarios, el idioma persistido, la interpolación
y la traducción de `data-i18n`/`data-i18n-aria-label`. `EnglishTimeApp.translate`
sigue siendo el alias compatible que usan minijuegos y cartuchos.

Los títulos exactos de temas se obtienen de `EnglishTimeGameCatalog.topics` y,
junto con `Asteroid`, se validan antes de consultar cualquier diccionario.
Así, un tema futuro queda protegido automáticamente en ES, PT y otros idiomas.
Para agregar francés u otro idioma, basta registrar un diccionario y su
definición de idioma en `js/i18n.js` y añadir su control visual cuando corresponda;
las traducciones se crean de forma explícita y los nombres protegidos permanecen
en inglés aunque exista una clave accidental para ellos.

## Audio y catálogo

`WORDS` guarda estímulos, traducciones y rutas. El catálogo numérico genera
0–1000. `js/audio.js` posee el estado de reproducción, prueba WAV/fragmentos,
compone números, conserva la voz de respaldo y controla la música del dashboard.
`EnglishTimeApp` mantiene `playNumber(...)`, `playWord(...)`, `playLetter(...)`,
`playSpeech(...)` y `stopPlayback()` como aliases compatibles delegados.

Los efectos de feedback, música y Asteroid se configuran mediante
`EnglishTimeRewardConfig`. Admin usa el mismo catálogo, pero no debe considerarse
parte del flujo de juego. Las rutas activas actuales deben conservarse hasta una
migración explícita y verificada.

## Minijuegos y Asteroid

Los diez juegos del catálogo están registrados con módulo, contenedor, modos,
variante, dataset y capacidades. Sus adaptadores conservan
`start(mode, variant)` / `stop()` y `cartridge-host.js` centraliza inicio,
`stopAll`, abortado y normalización de resultados. El host valida al cargar que
ningún juego de `EnglishTimeGameCatalog` quede sin cartucho.

Asteroid es un undécimo registro especial. `asteroid-cartridge.js` es la única
frontera autorizada hacia `window.AsteroidGame`: inicializa, conserva o destruye
el motor y habilita efectos compartidos sin modificar `asteroid-game.js`.
`game-orchestrator.js` coordina desde el adaptador los retos, pausa, vida/tiempo,
boosts y fin.

Los boosts de Asteroid conservan el filtrado por tópicos activos y limitan la
dificultad del minijuego al máximo superado en el catálogo: `easy` solo permite
`easy`, `normal` permite `easy`/`normal` y `hard` permite los tres niveles. Si no
hay historial utilizable, el fallback seguro es `easy`; esta regla vive fuera
del motor protegido.

El host inicia un cartucho con
`{root, topic, dataset, mode, services, options}` y normaliza su resultado como
`{status, gameId, mode, metrics}`. `options` queda reservado para adaptadores
custom; los juegos estándar no deben depender de él. El host conserva
navegación/recompensas y evita detener dos veces los módulos compartidos.

## Receta para agregar un tema

1. Agregar `WORDS.<id>` en `js/data/vocabulary.js` con elementos que tengan
   `id`, `texto`, `es`, `pt` y sus rutas `audio`/`imagen` o los campos
   específicos que requiera la mecánica.
2. Añadir los audios bajo `audio/<id>/` y las imágenes bajo `img/`; mantener las
   rutas declaradas en los datos y probar Admin, práctica, ausencia de recurso y
   voz de respaldo.
3. Registrar una sola definición del tema en
   `js/data/game-catalog.js` y conectar su columna/botones en `index.html`.
   Usar el mismo `id` en controles familiares, progreso y `data-section`.
4. El `title` del tema permanece siempre en inglés. No añadir su traducción:
   `js/i18n.js` protege automáticamente todos los títulos del catálogo, además
   de `Asteroid`.
5. Si se añadió un archivo JS ejecutable, cargarlo en el mismo orden en HTML y
   `APP_SHELL`; incrementar `CACHE_NAME`. Audio e imagen usan caché/red a
   demanda, así que hay que abrirlos online una vez antes de validar offline.

## Receta para agregar un minijuego

1. Añadir una sola ficha en `EnglishTimeGameCatalog.games` y enlazar su `id` en
   `gameIds` del tema, guía, modo de reto y variante. Conectar botón y página
   en `index.html` mediante el mismo ID, sin duplicar tablas de contenido.
2. Implementar el cartucho en `js/games/<slug>-cartridge.js`. Debe exponer
   `start(...)`/`stop()` o registrar una fábrica con
   `EnglishTimeGameRegistry.register(...)`, limpiar timers, audio y eventos, y
   usar `EnglishTimeRewards.createGameSession()` para las dos vidas.
3. Cargar el nuevo cartucho después de `cartridge-registry.js` y antes de
   `cartridge-host.js`. Añadirlo a `APP_SHELL` con la misma ruta/query y, si
   aplica, integrar su descriptor y botón en `js/app.js`.
4. Prefijar selectores y clases CSS con el slug del juego para aislar estilos.
   Si se crea una hoja, cargarla en el mismo orden en `index.html`,
   `admin.html` solo si Admin también la consume, y `APP_SHELL`.
5. Finalizar con `award(...)`/`offerRetry(...)` para publicar
   `english-time:game-outcome`; no omitir `gameId`, `mode` ni las métricas útiles.
   Probar victoria, derrota por dos errores, reintento, salida/aborto, cambio de
   idioma, audio faltante y recarga offline.
6. Incrementar `CACHE_NAME` y las queries de los JS/CSS tocados. Comprobar
   `node --check`, `git diff --check`, carga normal, Admin y offline antes del
   commit.

## Caché PWA y offline

`APP_SHELL` precarga páginas, CSS y JS; audio, imagen y fuente usan caché/red.
Al agregar JS/CSS ejecutable, actualizar HTML, `APP_SHELL` y `CACHE_NAME` juntos.
Todas las hojas CSS deben aparecer en HTML y `APP_SHELL` con el mismo orden y
parámetro de versión.

Los JS de `js/data/` y `js/games/` deben coincidir entre HTML y `APP_SHELL`;
`asteroid-cartridge.js` carga entre el registry y el host;
`js/game-orchestrator.js` se carga antes de `rewards.js`, y `js/session-nav.js`
después de audio; `js/practice-views.js` carga después de navegación y antes de
`js/app.js`. Los módulos `js/admin-state.js`, `js/admin-diagnostics.js`,
`js/admin-resources.js`, `js/admin-ui.js` y `js/admin.js` deben aparecer en ese
mismo orden en `admin.html` y `APP_SHELL`. Los README siguen fuera del runtime.

## Reglas antes de cada commit
1. Preservar los cambios locales de línea base y evitar cambios ajenos al objetivo.
2. Mantener comportamiento, rutas, IDs, eventos y globals públicos compatibles.
3. Hacer una extracción pequeña por commit; no combinar datos, UI, PWA y juegos.
4. Mantener sincronizados orden de carga, imports/HTML, `APP_SHELL` y versión.
5. No mover activos ni cartuchos mientras haya consumidores de la ruta antigua.
6. Verificar sintaxis JS, rutas locales, carga normal, Admin y comportamiento offline.
7. Probar prácticas, modos disponibles, dos errores, reintento, premio y Asteroid.
8. No reescribir Asteroid; cualquier cambio de frontera debe vivir en su
   adaptador y conservar retos, pausa, efectos y destrucción.
