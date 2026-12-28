## Why

La imagen publicada no arrancaba en el clúster: `/app` quedaba legible solo para su dueño y el despliegue usa otro usuario.

## What Changes

- La imagen permite leer `/app` a cualquier usuario.
- El pipeline arranca la imagen como en el clúster antes de publicarla.

## Capabilities

### New Capabilities
- `imagen-que-arranca`: no se publica una imagen que no arranque.

## Impact

Dockerfile y workflow `portal`.
