#!/usr/bin/env python3
"""Verifica que el MCP expuesto por la pasarela no ofrezca herramientas de escritura.

Variables: GATEWAY_URL, ACCESS_TOKEN.
"""

import json
import os
import re
import sys
import urllib.request

ESCRITURA = re.compile(
    r"^(create|update|delete|push|merge|fork|add|remove|assign|write)"
)


def rpc(metodo, params, sesion=None, ident=1):
    headers = {
        "Authorization": f"Bearer {os.environ['ACCESS_TOKEN']}",
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
    }
    if sesion:
        headers["Mcp-Session-Id"] = sesion
    req = urllib.request.Request(
        f"{os.environ['GATEWAY_URL']}/mcp/github",
        method="POST",
        headers=headers,
        data=json.dumps(
            {"jsonrpc": "2.0", "id": ident, "method": metodo, "params": params}
        ).encode(),
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        texto = r.read().decode()
        datos = [linea[5:] for linea in texto.splitlines() if linea.startswith("data:")]
        return json.loads(datos[-1] if datos else texto), r.headers.get(
            "Mcp-Session-Id"
        )


if __name__ == "__main__":
    _, sesion = rpc(
        "initialize",
        {
            "protocolVersion": "2025-06-18",
            "capabilities": {},
            "clientInfo": {"name": "prueba", "version": "1"},
        },
    )
    respuesta, _ = rpc("tools/list", {}, sesion, 2)
    nombres = [t["name"] for t in respuesta["result"]["tools"]]
    malas = [n for n in nombres if ESCRITURA.match(n)]
    print(f"{len(nombres)} herramientas: {', '.join(nombres)}")
    sys.exit(f"Herramientas de escritura expuestas: {malas}" if malas else 0)
