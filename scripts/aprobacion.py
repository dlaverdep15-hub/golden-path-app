#!/usr/bin/env python3
"""Exige, para solicitudes de riesgo alto, la aprobación de alguien distinto del autor.

Uso en PR: aprobacion.py <numero_pr>. Variables: GITHUB_REPOSITORY, GH_TOKEN.
"""

import json
import os
import sys
import urllib.request

import yaml


def aprobada(autor, commit, revisiones):
    """True si la última revisión de alguna otra persona, sobre el commit actual, aprueba."""
    ultima = {}
    for r in revisiones:
        if r["state"] in ("APPROVED", "CHANGES_REQUESTED", "DISMISSED"):
            ultima[r["user"]["login"]] = r
    return any(
        r["state"] == "APPROVED"
        and r["commit_id"] == commit
        and login != autor
        and r["user"]["type"] != "Bot"
        for login, r in ultima.items()
    )


def api(ruta, raw=False):
    req = urllib.request.Request(
        f"https://api.github.com/repos/{os.environ['GITHUB_REPOSITORY']}{ruta}",
        headers={
            "Authorization": f"Bearer {os.environ['GH_TOKEN']}",
            "Accept": "application/vnd.github.raw+json"
            if raw
            else "application/vnd.github+json",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode() if raw else json.load(r)


def main(numero):
    pr = api(f"/pulls/{numero}")
    archivos = api(f"/pulls/{numero}/files?per_page=100")
    altas = []
    for a in archivos:
        if (
            a["filename"].startswith("solicitudes/")
            and a["filename"].endswith(".yaml")
            and a["status"] != "removed"
        ):
            datos = yaml.safe_load(
                api(f"/contents/{a['filename']}?ref={pr['head']['sha']}", raw=True)
            )
            if datos.get("riesgo") == "alto":
                altas.append(datos["nombre"])
    if altas and not aprobada(
        pr["user"]["login"],
        pr["head"]["sha"],
        api(f"/pulls/{numero}/reviews?per_page=100"),
    ):
        sys.exit(
            f"Riesgo alto ({', '.join(altas)}): falta la aprobación de otra persona."
        )
    print("Aprobación suficiente.")


if __name__ == "__main__":
    main(int(sys.argv[1]))
