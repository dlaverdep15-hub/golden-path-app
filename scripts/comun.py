import pathlib

import yaml

RAIZ = pathlib.Path(__file__).resolve().parent.parent


def solicitudes(directorio=None):
    directorio = pathlib.Path(directorio or RAIZ / "solicitudes")
    return [yaml.safe_load(p.read_text()) for p in sorted(directorio.glob("*.yaml"))]
