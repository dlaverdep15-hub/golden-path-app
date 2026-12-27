## ADDED Requirements

### Requirement: Probar un modelo por la pasarela
El portal SHALL permitir elegir un modelo Gemini aprobado y enviar un mensaje, y MUST hacerlo a través de Apigee.

#### Scenario: Modelo no aprobado
- **WHEN** la petición nombra un modelo fuera de la lista
- **THEN** el backend la rechaza sin llamar a la pasarela

### Requirement: Herramientas MCP visibles
El portal SHALL listar las herramientas que ofrece el MCP de GitHub a través de la pasarela.

#### Scenario: Lista
- **WHEN** el usuario abre la pestaña MCP
- **THEN** ve el nombre y la descripción de cada herramienta

### Requirement: Agentes con identidad propia
Cada agente SHALL usar credenciales distintas, leer el archivo por MCP y MUST no escribir en ningún repositorio.

#### Scenario: Revisión de un archivo
- **WHEN** el usuario pide revisar un archivo de Terraform
- **THEN** ve los pasos, las reglas fijas incumplidas y el análisis del modelo

### Requirement: Credenciales fuera del navegador
El backend MUST no devolver tokens ni secretos, y SHALL exigir una sesión.

#### Scenario: Error de la pasarela
- **WHEN** la pasarela responde 429
- **THEN** el portal explica que se agotó la cuota, sin mostrar credenciales
