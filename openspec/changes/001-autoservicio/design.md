## Context

Los equipos necesitan pedir un modelo, un servidor MCP o un agente sin tickets y con controles desde el inicio.

## Goals / Non-Goals

**Goals:** demostrar el recorrido con el menor número de piezas.

**Non-Goals:** Entrenamiento de modelos, agentes con permisos de escritura y otros proveedores de modelos.

## Decisions

- **Todo como PR.** La auditoría queda en Git.
- **Políticas con Conftest.** Las reglas de región, modelo y dueño son código revisable.
- **Servidor MCP remoto de GitHub en solo lectura** detrás de Apigee, en lugar de operar uno propio.
- **Entrega por niveles:** primero el camino de modelo, después MCP y agente, al final métricas.

## Risks / Trade-offs

- Inyección de instrucciones en el contenido revisado: el agente no tiene permisos de escritura sobre el código.
- Alcance grande: el nivel 1 debe funcionar antes de empezar el 2.

## Formato e identidad

- Cada solicitud es un archivo `solicitudes/<nombre>.yaml` (tipo `modelo`, `mcp` o `agente`) y una entidad en `catalog/`.
- El consumidor se identifica con el `client_id` de su aplicación máquina a máquina en Auth0, que se registra como llave de la aplicación en Apigee. No se guarda ningún secreto del consumidor.
- La aprobación de riesgo alto se comprueba sobre las revisiones del PR antes de aprovisionar.
