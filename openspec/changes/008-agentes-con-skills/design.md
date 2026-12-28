## Decisiones

- El MCP sigue en solo lectura. La escritura la hace el portal por la API de GitHub y solo tras confirmación.
- Las skills se leen del repositorio en cada ejecución: cambiar un agente es un pull request.
- Las validaciones son código determinista; el modelo redacta el informe siguiendo la skill.
- Los resultados de herramientas viajan también como texto para que Model Armor los revise.
- El asistente nunca propone cambios en `.github/` ni en `AGENTS.md`.

## Riesgos

- Model Armor puede bloquear contenido legítimo de un repositorio; se informa como bloqueo.
- Las validaciones revisan una muestra acotada de archivos y el informe lo dice.
