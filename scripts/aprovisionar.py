#!/usr/bin/env python3
"""Crea en Apigee el producto, el desarrollador, la aplicación y la llave de cada solicitud.

Se puede repetir. Variables: PROJECT_ID, APIGEE_TOKEN, APIGEE_ENV (opcional).
"""

import json
import os
import secrets
import sys
import urllib.error
import urllib.parse
import urllib.request

from comun import solicitudes


def producto(s, entorno="demo"):
    body = {
        "name": f"gp-{s['nombre']}",
        "displayName": f"gp-{s['nombre']}",
        "approvalType": "auto",
        "environments": [entorno],
        "attributes": [
            {"name": "access", "value": "private"},
            {"name": "dueno", "value": s["dueno"]},
            {"name": "riesgo", "value": s["riesgo"]},
        ],
    }
    if s["tipo"] in ("modelo", "agente"):
        body["llmOperationGroup"] = {
            "operationConfigType": "proxy",
            "operationConfigs": [
                {
                    "apiSource": "gemini",
                    "llmOperations": [
                        {"resource": "/", "methods": ["POST"], "model": s["modelo"]}
                    ],
                    "llmTokenQuota": {
                        "limit": str(s["cuota_tokens"]),
                        "interval": str(s["intervalo_minutos"]),
                        "timeUnit": "minute",
                    },
                }
            ],
        }
    if s["tipo"] in ("mcp", "agente"):
        body["operationGroup"] = {
            "operationConfigType": "proxy",
            "operationConfigs": [
                {
                    "apiSource": "mcp-github",
                    "operations": [
                        {"resource": "/", "methods": ["POST", "GET", "DELETE"]}
                    ],
                }
            ],
        }
    return body


def por_consumidor(lista):
    """Un client_id es una sola llave: sus solicitudes comparten aplicación."""
    grupos = {}
    for s in lista:
        grupo = grupos.setdefault(
            s["client_id"], {"dueno": s["dueno"], "app": s["nombre"], "productos": []}
        )
        if grupo["dueno"] != s["dueno"]:
            raise ValueError(f"El client_id de {s['nombre']} ya pertenece a otro dueño")
        if s["tipo"] == "agente":
            if grupo.get("agente"):
                raise ValueError(
                    f"{s['nombre']} y {grupo['agente']} comparten client_id: cada agente necesita el suyo"
                )
            grupo["agente"] = s["nombre"]
        grupo["productos"].append(f"gp-{s['nombre']}")
    return grupos


class Apigee:
    def __init__(self, proyecto, token):
        self.base = f"https://apigee.googleapis.com/v1/organizations/{proyecto}"
        self.token = token

    def call(self, metodo, ruta, body=None):
        req = urllib.request.Request(
            self.base + ruta,
            method=metodo,
            data=None if body is None else json.dumps(body).encode(),
            headers={
                "Authorization": f"Bearer {self.token}",
                "Content-Type": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.status, json.loads(r.read() or b"{}")
        except urllib.error.HTTPError as e:
            if e.code in (404, 409):
                return e.code, {}
            raise RuntimeError(
                f"{metodo} {ruta}: {e.code} {e.read().decode()[:500]}"
            ) from e


def aplicar(api, lista, entorno="demo"):
    q = urllib.parse.quote
    for s in lista:
        body = producto(s, entorno)
        existe = api.call("GET", f"/apiproducts/{body['name']}")[0] == 200
        api.call(
            "PUT" if existe else "POST",
            f"/apiproducts/{body['name']}" if existe else "/apiproducts",
            body,
        )
    for client_id, g in por_consumidor(lista).items():
        dev = q(g["dueno"])
        if api.call("GET", f"/developers/{dev}")[0] == 404:
            usuario = g["dueno"].split("@")[0]
            api.call(
                "POST",
                "/developers",
                {
                    "email": g["dueno"],
                    "firstName": usuario,
                    "lastName": "gp",
                    "userName": usuario,
                },
            )
        apps = f"/developers/{dev}/apps"
        if api.call("GET", f"{apps}/{g['app']}")[0] == 404:
            api.call("POST", apps, {"name": g["app"]})
        llave = f"{apps}/{g['app']}/keys/{client_id}"
        if api.call("GET", llave)[0] == 404:
            api.call(
                "POST",
                f"{apps}/{g['app']}/keys",
                {"consumerKey": client_id, "consumerSecret": secrets.token_urlsafe(32)},
            )
        api.call("POST", llave, {"apiProducts": g["productos"]})
        print(f"Aprovisionado {g['app']}: {', '.join(g['productos'])}")


if __name__ == "__main__":
    api = Apigee(os.environ["PROJECT_ID"], os.environ["APIGEE_TOKEN"])
    lista = [
        s for s in solicitudes() if s["tipo"] != "skill"
    ]  # las skills no crean credenciales
    if not lista:
        sys.exit(0)
    aplicar(api, lista, os.environ.get("APIGEE_ENV", "demo"))
