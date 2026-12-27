## ADDED Requirements

### Requirement: Solo lectura
El MCP de GitHub MUST operar en modo de solo lectura y limitado a los repositorios de demostración.

#### Scenario: Intento de escritura
- **WHEN** se invoca una herramienta que modifica
- **THEN** la herramienta no está disponible
