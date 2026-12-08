# Host y cartuchos de minijuegos

`cartridge-registry.js` registra los diez juegos actuales con módulo/fábrica,
contenedor, modos, variante, dataset y capacidades. Los adaptadores conservan
la API legacy `start(mode, variant)` / `stop()` sin modificar los juegos.

`cartridge-host.js` unifica arranque, detención, abortado y normalización de
resultados. La entrada estándar es
`{root, topic, dataset, mode, services, options}`;
la salida normalizada es `{status, gameId, mode, metrics}` con estados
`won | lost | aborted | error`.

El host publica `english-time:cartridge-result`, pero deja navegación y recompensas
en `app.js` / `EnglishTimeRewards`. Asteroid se registra con
`asteroid-cartridge.js`, que es la única frontera hacia
`window.AsteroidGame`; el motor permanece intacto. Los adaptadores custom se
cargan en este orden: registry, adaptadores, host. El host valida al final que
cada juego del catálogo tenga un registro. Mantener los tres dentro de
`APP_SHELL`.
