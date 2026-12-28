## ADDED Requirements

### Requirement: Acceso identificado al portal
El portal MUST exigir inicio de sesión con GitHub y SHALL admitir solo usuarios registrados en el catálogo.

#### Scenario: Usuario no registrado
- **WHEN** una persona sin entidad en el catálogo intenta ingresar
- **THEN** el portal rechaza la sesión
