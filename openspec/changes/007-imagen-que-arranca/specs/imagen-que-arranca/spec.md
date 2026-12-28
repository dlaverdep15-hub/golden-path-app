## ADDED Requirements

### Requirement: Arranque comprobado
El pipeline MUST arrancar la imagen con usuario sin privilegios y sistema de solo lectura, y MUST NOT publicarla si no queda lista.

#### Scenario: Imagen rota
- **WHEN** el portal no queda listo
- **THEN** la ejecución falla y no se publica la imagen
