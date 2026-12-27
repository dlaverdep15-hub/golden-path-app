## ADDED Requirements

### Requirement: Skills con dueño en el catálogo
Cada skill SHALL vivir en `skills/<nombre>/SKILL.md` con nombre y descripción, y MUST tener una entidad de catálogo con dueño y nivel de riesgo.

#### Scenario: Skill sin catálogo
- **WHEN** una carpeta de `skills/` no tiene entidad de catálogo
- **THEN** las pruebas fallan

### Requirement: Publicación por pull request
La plantilla SHALL abrir un pull request y MUST pasar las mismas políticas y aprobaciones que las demás solicitudes, sin crear credenciales en Apigee.

#### Scenario: Skill de riesgo alto
- **WHEN** la solicitud es de riesgo alto
- **THEN** exige la aprobación de otra persona
