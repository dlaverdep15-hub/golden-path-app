## ADDED Requirements

### Requirement: Asistente con herramientas
El asistente MUST responder usando las herramientas del MCP a través de Apigee y MUST mostrar cuáles usó.

#### Scenario: Pregunta sobre repositorios
- **WHEN** la persona pregunta qué repositorios tiene
- **THEN** el asistente consulta el MCP y responde con los que puede ver

### Requirement: Escritura solo con confirmación
El asistente MUST NOT escribir en GitHub sin confirmación y MUST limitarse a repositorios autorizados, fuera de `.github/` y `AGENTS.md`.

#### Scenario: Pide crear un archivo
- **WHEN** la persona pide un cambio
- **THEN** ve la propuesta y el pull request se abre solo al confirmar

### Requirement: Skills ejecutables
El portal MUST listar las skills del repositorio y ejecutar sus validaciones sobre un repositorio autorizado.

#### Scenario: Ejecutar una skill
- **WHEN** la persona ejecuta una skill
- **THEN** recibe cada validación con su resultado y un informe
