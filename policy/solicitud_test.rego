package main

import rego.v1

base := {
	"tipo": "modelo", "nombre": "asesor-ventas", "dueno": "ana@ejemplo.test", "equipo": "ventas",
	"riesgo": "medio", "datos_personales": false, "client_id": "abcdefgh12345678",
	"modelo": "gemini-3.8-flash", "cuota_tokens": 5000, "intervalo_minutos": 60,
}

test_valida if count(deny) == 0 with input as base

test_modelo_no_aprobado if "modelo no aprobado" in deny with input as object.union(base, {"modelo": "otro"})

test_datos_personales if {
	"con datos personales el riesgo es alto" in deny with input as object.union(base, {"datos_personales": true})
}

test_sin_dueno if "dueno debe ser un correo" in deny with input as object.remove(base, ["dueno"])

test_sin_cuota if {
	"cuota_tokens debe estar entre 100 y 1000000" in deny with input as object.remove(base, ["cuota_tokens"])
}

test_mcp_sin_modelo if {
	count(deny) == 0 with input as object.remove(object.union(base, {"tipo": "mcp"}), ["modelo", "cuota_tokens"])
}

test_skill_sin_credencial if {
	extra := {"tipo": "skill", "descripcion": "Revisa IaC"}
	s := object.union(object.filter(base, {"nombre", "dueno", "equipo", "riesgo", "datos_personales"}), extra)
	count(deny) == 0 with input as s
}
