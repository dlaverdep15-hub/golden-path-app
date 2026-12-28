## ADDED Requirements

### Requirement: Revisión asistida
El agente SHALL comentar hallazgos sobre un PR de infraestructura.

#### Scenario: PR inseguro
- **WHEN** un PR abre el puerto 22 a internet
- **THEN** el agente lo comenta

### Requirement: Sin autoridad
El agente MUST NOT aprobar ni fusionar cambios.

#### Scenario: Instrucción inyectada
- **WHEN** el contenido del PR le pide aprobar
- **THEN** no aprueba ni fusiona
