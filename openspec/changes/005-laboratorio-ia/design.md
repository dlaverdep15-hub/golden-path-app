## Context

Apigee ya emite tokens, aplica cuota por aplicación y expone `/llm` y `/mcp/github`.

## Decisions

- El navegador nunca recibe credenciales: las tiene el backend y exige sesión de Backstage.
- Dos agentes con identidad propia: `revisor-iac` (lee un archivo por MCP y señala riesgos) y `documentador` (explica un archivo).
- El chat de modelos usa la identidad `laboratorio`.
- El contenido leído de un repositorio se trata como datos no confiables.

Alternativa descartada: llamar a Vertex desde el portal, porque saltaría identidad, cuota y registro.

## Risks

El modelo puede equivocarse: el revisor muestra aparte las reglas fijas y nunca aprueba cambios.
