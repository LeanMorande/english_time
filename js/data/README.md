# Datos de contenido

Los módulos ejecutables se cargan antes de `js/data.js`:

- `vocabulary.js`: tarjetas, traducciones y rutas de audio/imagen.
- `number-levels.js`: pools numéricos y etapas de práctica.
- `game-catalog.js`: temas, juegos, variantes y guías.

`js/data.js` conserva los globals históricos como aliases compatibles. Mantener
el mismo orden en HTML y `APP_SHELL`; no duplicar datos en otros módulos.
