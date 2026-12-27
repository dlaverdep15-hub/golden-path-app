package main

import rego.v1

modelos := {"gemini-3.8-flash", "gemini-3.5-flash-lite"}

riesgos := {"bajo", "medio", "alto"}

tipos := {"modelo", "mcp", "agente"}

deny contains msg if {
	not tipos[object.get(input, "tipo", "")]
	msg := "tipo debe ser modelo, mcp o agente"
}

deny contains "nombre: minúsculas, números y guiones (3 a 40)" if {
	not regex.match(`^[a-z][a-z0-9-]{2,39}$`, object.get(input, "nombre", ""))
}

deny contains "dueno debe ser un correo" if {
	not regex.match(`^[^@\s]+@[^@\s]+\.[^@\s]+$`, object.get(input, "dueno", ""))
}

deny contains "equipo es obligatorio" if {
	object.get(input, "equipo", "") == ""
}

deny contains "riesgo debe ser bajo, medio o alto" if {
	not riesgos[object.get(input, "riesgo", "")]
}

deny contains "con datos personales el riesgo es alto" if {
	input.datos_personales == true
	input.riesgo != "alto"
}

deny contains "datos_personales debe ser true o false" if {
	not is_boolean(object.get(input, "datos_personales", null))
}

deny contains "client_id de Auth0 inválido" if {
	not regex.match(`^[A-Za-z0-9]{16,64}$`, object.get(input, "client_id", ""))
}

deny contains "modelo no aprobado" if {
	input.tipo != "mcp"
	not modelos[object.get(input, "modelo", "")]
}

deny contains "cuota_tokens debe estar entre 100 y 1000000" if {
	input.tipo != "mcp"
	not cuota_valida
}

cuota_valida if {
	input.cuota_tokens >= 100
	input.cuota_tokens <= 1000000
	input.intervalo_minutos >= 1
	input.intervalo_minutos <= 1440
}
