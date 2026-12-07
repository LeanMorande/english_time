# Arquitectura de English Time

## Alcance

PWA educativa estática sin build ni módulos. El orden final de `<script>` y los globals públicos forman parte del contrato actual.

## Mapa principal

- `index.html`: shell de la app, dashboard, prácticas, minijuegos y modales.
- `admin.html`: edición de recursos, audios, recompensas y diagnóstico.
- `css/style.css`: estilos de toda la app; `css/admin.css` amplía el administrador.
- `js/data.js`: tarjetas, catálogo numérico, temas y metadatos de juegos.
- `js/rewards-config.js`: configuración portable generada por Admin.
- `js/rewards.js`: ajustes, almacenamiento, progreso, sesiones y recompensas.
- `js/app.js`: navegación, renderizado, audio, progresión, PWA y orquestación.
- `js/*-game.js`, `js/missing-data.js` y `js/alphabet-games.js`: minijuegos.
- `js/asteroid-game.js`: motor Canvas autónomo, pendiente de envolver, no reescribir.
- `sw.js`: precarga del app shell, actualizaciones y caché online/offline.
- `audio/` e `img/`: recursos consumidos por rutas relativas guardadas en datos.
- `js/data/`: destino reservado para datos puros de futuras migraciones.
- `js/games/`: destino reservado para futuros cartuchos, factories o adaptadores.

## Orden de carga

`index.html` carga, en este orden:

1. `js/data.js`
2. `js/rewards-config.js`
3. `js/rewards.js`
4. `js/backpack-ball.js`
5. `js/clock-scanner.js`
6. `js/seasons-elevator.js`
7. `js/missing-data.js`
8. `js/alphabet-games.js`
9. `js/asteroid-game.js`
10. `js/app.js`

`admin.html` carga solo `data.js`, `rewards-config.js`, `rewards.js` y `admin.js`.
No cambiar dependencias sin conservar el orden o usar un adaptador. Las carpetas
nuevas de esta fase son solo documentales.

## Estado, progreso y navegación

`js/rewards.js` es la fuente compartida para configuración, progreso de práctica,
juegos completados, requisitos de repetición, saldo y ajustes familiares. Usa
`localStorage` y, para respaldo de práctica, `sessionStorage`.

Los minijuegos comparten `EnglishTimeRewards.createGameSession()`: dos errores,
control de audio oído y eventos `english-time:mistakes-changed`. Al terminar,
`award(...)` o `offerRetry(...)` publican `english-time:game-outcome`.

`js/app.js` escucha ese evento, actualiza progreso/desbloqueos y decide si mostrar
resultado, volver al dashboard o abrir práctica. `requestGame(...)` valida la
cadena; `startGame(...)` detiene los juegos existentes, muestra una sola página
y llama `start(mode, variant)`.

`js/data.js` expone temas y juegos mediante `EnglishTimeGameCatalog`, pero el
registro visual, los contenedores y varias reglas especiales aún viven en
`js/app.js`. Añadir un tema todavía no es una operación de solo datos.

## Audio y catálogo

`WORDS` guarda estímulos, traducciones, metadatos y rutas. El catálogo numérico
genera 0–1000; `playNumber(...)` combina WAV hundreds/resto o usa voz de respaldo.
`playWord(...)` y `playLetter(...)` prueban extensiones y voz inglesa.

Los efectos de feedback, música y Asteroid se configuran mediante
`EnglishTimeRewardConfig`. Admin usa el mismo catálogo, pero no debe considerarse
parte del flujo de juego. Las rutas activas actuales deben conservarse hasta una
migración explícita y verificada.

## Minijuegos y Asteroid

Los diez juegos usan cinco globals y la interfaz `start(mode, variant)` /
`stop()`. Cada módulo consulta su DOM por ID y usa los servicios globales.

Asteroid expone `init(container, callbacks, config)`, pausa, vida/tiempo, boosts y fin; sus retos vuelven mediante `app.js`.

Un cartucho futuro recibirá contexto/servicios y devolverá un resultado uniforme;
el host decidirá navegación y recompensas. Primero habrá adaptadores sobre el
contrato actual; no se migrarán todos los juegos ni se reescribirá Asteroid a la vez.

## Caché PWA y offline

`APP_SHELL` precarga páginas, CSS y JS actuales. Audio, imagen y fuente se
gestionan en ejecución con caché/red y fallback. Al agregar JS/CSS ejecutable,
hay que actualizar HTML, `APP_SHELL` y `CACHE_NAME` juntos.

La documentación en `js/data/` o `js/games/` no se carga ni entra en `APP_SHELL`.

## Reglas antes de cada commit

1. Preservar los cambios locales de línea base y evitar cambios ajenos al objetivo.
2. Mantener comportamiento, rutas, IDs, eventos y globals públicos compatibles.
3. Hacer una extracción pequeña por commit; no combinar datos, UI, PWA y juegos.
4. Mantener sincronizados orden de carga, imports/HTML, `APP_SHELL` y versión.
5. No mover activos ni cartuchos mientras haya consumidores de la ruta antigua.
6. Verificar sintaxis JS, rutas locales, carga normal, Admin y comportamiento offline.
7. Probar prácticas, modos disponibles, dos errores, reintento, premio y Asteroid.
8. No reescribir Asteroid; introducir un adaptador solo cuando exista cobertura.
