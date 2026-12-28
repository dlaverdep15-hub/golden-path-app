## ADDED Requirements

### Requirement: Identidad exclusiva
Cada agente SHALL tener un client_id propio y el aprovisionamiento MUST rechazar uno compartido entre agentes.

#### Scenario: Identidad repetida
- **WHEN** dos solicitudes de agente usan el mismo client_id
- **THEN** el aprovisionamiento falla antes de crear nada
