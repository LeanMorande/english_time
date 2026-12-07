# Host y cartuchos de minijuegos

`cartridge-registry.js` registra los diez juegos actuales con módulo/fábrica,
contenedor, modos, variante, dataset y capacidades. Los adaptadores conservan
la API legacy `start(mode, variant)` / `stop()` sin modificar los juegos.

`cartridge-host.js` unifica arranque, detención, abortado y normalización de
resultados. La entrada estándar es `{root, topic, dataset, mode, services}`;
la salida normalizada es `{status, gameId, mode, metrics}` con estados
`won | lost | aborted | error`.

El host publica `english-time:cartridge-result`, pero deja navegación y recompensas
en `app.js` / `EnglishTimeRewards`. Asteroid puede registrar después un adaptador
custom sin reescribir su motor. Mantener registry/host antes de `app.js` y dentro
de `APP_SHELL`.
