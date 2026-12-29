# golden-path-app

Autoservicio de modelos, MCP y agentes en Backstage. Especificación en `openspec/`.

| Carpeta | Contenido |
|---|---|
| `packages/` | Portal Backstage |
| `templates/` | Solicitudes: modelo, MCP de GitHub y agente revisor |
| `solicitudes/`, `catalog/` | Skills aprobadas e inventario. Modelos, MCP y agentes se piden contra `golden-path-apigee` |
| `policy/` | Reglas Conftest y sus pruebas |
| `scripts/` | Alta en Apigee, aprobación por riesgo, métricas |
| `agents/revisor_iac/` | Agente que comenta PR de Terraform |

## Pruebas

```bash
pip install -r requirements.txt pytest && python -m pytest -q
```

## Límites conocidos

- El portal se desplegó y probó contra Google Cloud y Apigee el 28 de diciembre de 2026. Auth0 no se integró: Apigee emite los permisos.
- Los PR del portal salen a nombre del dueño del token: para riesgo alto debe aprobar otra persona.
- Declaración de IA: código generado con Claude; el autor debe revisarlo.
