## ADDED Requirements

### Requirement: Un solo destino para credenciales y cuotas
Las solicitudes de modelo, MCP y agente MUST abrir su pull request en `golden-path-apigee`, con el archivo de consumo y la entrada de inventario juntos.

#### Scenario: Solicitud de modelo
- **WHEN** un equipo completa la plantilla
- **THEN** se abre un pull request en `golden-path-apigee` con `consumo/` y `catalog/`

### Requirement: Inventario visible en el portal
El portal SHALL leer el inventario aprobado de ambos repositorios.

#### Scenario: Solicitud fusionada
- **WHEN** se fusiona la solicitud
- **THEN** su entrada aparece en el catálogo
