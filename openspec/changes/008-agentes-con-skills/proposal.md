## Why

El laboratorio listaba herramientas del MCP sin usarlas y los agentes solo miraban un archivo. No se veían las skills ni lo que hacen.

## What Changes

- Asistente conversacional que usa las herramientas del MCP de GitHub.
- Para escribir, el asistente solo propone; una persona confirma y se abre un pull request.
- Página de Skills: cada skill del repositorio se ejecuta como agente con validaciones y un informe.

## Capabilities

### New Capabilities
- `asistente-y-skills`: asistente con herramientas y agentes guiados por skills.

## Impact

Plugin `ia`, página de laboratorio, página nueva y carpeta `skills/`. Requiere en Apigee las herramientas de pull requests y más ráfaga y cuota.
