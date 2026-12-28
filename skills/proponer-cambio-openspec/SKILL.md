---
name: proponer-cambio-openspec
description: Redacta un cambio OpenSpec antes de escribir código. Úsala al iniciar cualquier funcionalidad.
titulo: Redactor de cambios OpenSpec
validaciones: sdd
---

# Proponer un cambio

1. Crea `openspec/changes/<cambio>/` con `proposal.md`, `specs/`, `design.md` y `tasks.md`.
2. Escribe requisitos con SHALL o MUST y al menos un escenario verificable cada uno.
3. Ejecuta `openspec validate --all --strict`.
4. Confirma la especificación en un commit aparte, antes del código.
