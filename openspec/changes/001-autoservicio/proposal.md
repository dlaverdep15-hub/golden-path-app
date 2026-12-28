## Why

Los equipos necesitan pedir un modelo, un servidor MCP o un agente sin tickets y con controles desde el inicio.

## What Changes

- Plantillas de Backstage que generan un PR con dueño y riesgo.
- Camino de modelo (Gemini), MCP (GitHub) y agente revisor de IaC.
- Inventario en el catálogo y métricas de adopción.

Fuera de alcance: Entrenamiento de modelos, agentes con permisos de escritura y otros proveedores de modelos.

## Capabilities

### New Capabilities
- `solicitud-modelo`: autoservicio de acceso a Gemini.
- `mcp-github`: consulta de repositorios por MCP.
- `agente-revisor-iac`: agente que valida cambios de infraestructura.
- `catalogo-metricas`: inventario y adopción.
- `portal-autoservicio`: portal Backstage con acceso identificado.

### Modified Capabilities

Ninguna.

## Impact

Repositorio `golden-path-app`.
