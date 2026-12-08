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
- `js/asteroid-game.js`: motor Canvas autónomo, pendiente de envolver, no reescribir.
- `sw.js`: precarga del app shell, actualizaciones y caché online/offline.
- `audio/` e `img/`: recursos consumidos por rutas relativas guardadas en datos.
- `js/games/`: registro, contrato y host compatibles con los cartuchos legacy.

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
16. `js/games/cartridge-host.js`
17. `js/audio.js`
18. `js/session-nav.js`
19. `js/practice-views.js`
20. `js/app.js`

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

Los diez juegos están registrados con módulo, contenedor, modos, variante,
dataset y capacidades. Los adaptadores conservan `start(mode, variant)` / `stop()`
y el host centraliza `stopAll`, abortado y normalización de resultados.

Asteroid expone `init(container, callbacks, config)`, pausa, vida/tiempo, boosts y
fin; `game-orchestrator.js` coordina sus retos y mantiene sin cambios el motor.

Un cartucho recibe `{root, topic, dataset, mode, services}` y devuelve
`{status, gameId, mode, metrics}`. El host conserva navegación/recompensas;
Asteroid se integrará después mediante adaptador, sin reescribir su motor.

## Caché PWA y offline

`APP_SHELL` precarga páginas, CSS y JS; audio, imagen y fuente usan caché/red.
Al agregar JS/CSS ejecutable, actualizar HTML, `APP_SHELL` y `CACHE_NAME` juntos.
Todas las hojas CSS deben aparecer en HTML y `APP_SHELL` con el mismo orden y
parámetro de versión.

Los JS de `js/data/` y `js/games/` deben coincidir entre HTML y `APP_SHELL`;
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
8. No reescribir Asteroid; introducir un adaptador solo cuando exista cobertura.
