import pathlib
import sys

import pytest
import yaml

RAIZ = pathlib.Path(__file__).resolve().parent.parent
sys.path[:0] = [str(RAIZ / "scripts"), str(RAIZ / "agents" / "revisor_iac")]

import aprobacion  # noqa: E402
import metricas  # noqa: E402
import revisar  # noqa: E402

S = {
    "tipo": "modelo",
    "nombre": "asesor",
    "dueno": "ana@ejemplo.test",
    "equipo": "ventas",
    "riesgo": "medio",
    "datos_personales": False,
    "client_id": "a" * 20,
    "modelo": "gemini-3.8-flash",
    "cuota_tokens": 5000,
    "intervalo_minutos": 60,
}


def rev(login, estado="APPROVED", commit="c1", tipo="User"):
    return {
        "user": {"login": login, "type": tipo},
        "state": estado,
        "commit_id": commit,
    }


@pytest.mark.parametrize(
    "revisiones,esperado",
    [
        ([rev("beto")], True),
        ([rev("ana")], False),
        ([rev("beto", commit="viejo")], False),
        ([rev("bot", tipo="Bot")], False),
        ([rev("beto"), rev("beto", "CHANGES_REQUESTED")], False),
        ([], False),
    ],
)
def test_aprobacion_de_riesgo_alto(revisiones, esperado):
    assert aprobacion.aprobada("ana", "c1", revisiones) is esperado


def test_agente_detecta_puerto_abierto():
    hallazgos = revisar.reglas(
        [("fw.tf", '+  source_ranges = ["0.0.0.0/0"]\n+  ports = ["22"]')]
    )
    assert hallazgos == ["`fw.tf`: Origen o destino abierto a todo internet."]


def test_agente_solo_comenta():
    fuente = (RAIZ / "agents" / "revisor_iac" / "revisar.py").read_text()
    assert "/reviews" not in fuente and "/merge" not in fuente


def test_tablero():
    assert "| asesor | ana@ejemplo.test | medio |" in metricas.tablero([S])


def test_cada_skill_esta_en_el_catalogo():
    for carpeta in (RAIZ / "skills").iterdir():
        meta = yaml.safe_load((carpeta / "SKILL.md").read_text().split("---")[1])
        assert meta["name"] == carpeta.name and meta["description"]
        entidad = yaml.safe_load(
            (RAIZ / "catalog" / f"skill-{carpeta.name}.yaml").read_text()
        )
        assert (
            entidad["spec"]["owner"] and entidad["metadata"]["annotations"]["gp/riesgo"]
        )


def test_la_plantilla_publica_skills_ejecutables():
    base = RAIZ / "templates" / "solicitud-skill"
    plantilla = yaml.safe_load((base / "template.yaml").read_text())
    campos = plantilla["spec"]["parameters"][0]["properties"]
    codigo = (RAIZ / "packages/backend/src/ia/skills.ts").read_text()
    for clave in campos["validaciones"]["enum"]:
        assert f"async {clave}(rpc, repo)" in codigo
    skill = next((base / "skeleton" / "skills").rglob("SKILL.md")).read_text()
    assert "titulo:" in skill and "validaciones:" in skill
