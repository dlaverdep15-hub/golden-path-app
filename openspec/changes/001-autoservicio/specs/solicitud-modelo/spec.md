## ADDED Requirements

### Requirement: Solicitud por plantilla
La solicitud SHALL generar un PR con dueño, modelo, región, riesgo y cuota.

#### Scenario: Modelo no aprobado
- **WHEN** se pide un modelo fuera de la lista
- **THEN** la política rechaza el PR

### Requirement: Aprobación por riesgo
Las solicitudes de riesgo alto MUST requerir aprobación de una persona distinta del solicitante.

#### Scenario: Riesgo alto
- **WHEN** se marca uso de datos personales
- **THEN** no se aprovisiona sin aprobación

### Requirement: Aprovisionamiento
Al fusionar, el sistema SHALL crear el producto, la aplicación y la cuota en Apigee y registrar el consumo en el catálogo.

#### Scenario: Fusión
- **WHEN** se fusiona una solicitud válida
- **THEN** el equipo puede llamar a Gemini por la pasarela
