# Cartuchos de minijuegos reservados

Esta carpeta queda preparada para factories, adaptadores y cartuchos migrados.

Los módulos actuales permanecen en `js/`. No cambiar sus globals, rutas, DOM o
contrato `start(mode, variant)` / `stop()` en esta fase. Ningún archivo de esta
carpeta se carga aún desde HTML ni `APP_SHELL`.

Cada migración futura debe preservar la navegación, usar los servicios compartidos
y devolver un resultado uniforme al host. Asteroid se integrará mediante adaptador;
su motor no se reescribe.
