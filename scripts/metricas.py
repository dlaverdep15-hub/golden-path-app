#!/usr/bin/env python3
"""Tablero de adopción en Markdown a partir de las solicitudes fusionadas."""

from collections import Counter

from comun import solicitudes


def tablero(lista):
    lineas = [
        "## Adopción",
        "",
        f"- Recursos: {len(lista)}",
        f"- Equipos activos: {len({s['equipo'] for s in lista})}",
        f"- Con datos personales: {sum(s['datos_personales'] for s in lista)}",
    ]
    for titulo, campo in (("Tipo", "tipo"), ("Riesgo", "riesgo"), ("Equipo", "equipo")):
        lineas += ["", f"| {titulo} | Recursos |", "|---|---|"]
        lineas += [
            f"| {k} | {v} |"
            for k, v in sorted(Counter(s[campo] for s in lista).items())
        ]
    lineas += ["", "| Recurso | Dueño | Riesgo |", "|---|---|---|"]
    lineas += [f"| {s['nombre']} | {s['dueno']} | {s['riesgo']} |" for s in lista]
    return "\n".join(lineas) + "\n"


if __name__ == "__main__":
    print(tablero(solicitudes()), end="")
