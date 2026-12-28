## Why

Para saber qué agente hizo cada llamada, ninguna identidad puede compartirse entre agentes.

## What Changes

- El aprovisionamiento rechaza dos agentes con el mismo client_id.

## Capabilities

### New Capabilities
- `identidad-de-agente`: una identidad por agente.

### Modified Capabilities

Ninguna.

## Impact

`scripts/aprovisionar.py`, pruebas.
