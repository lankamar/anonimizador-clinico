"""Pruebas del motor con datos sintéticos (ningún dato real de pacientes)."""
from pathlib import Path

import pytest

from anonimizador.core_anonymization import CoreAnonymizer
from anonimizador.hash_audit import IrreversibleHasher

CONFIG = str(Path(__file__).resolve().parent.parent / "config" / "rules_config.yaml")

REGISTRO = {
    "nombre": "Persona Sintética de Prueba",
    "dni": "00000000",
    "edad": 37,
    "fecha_atencion": "2025-03-14",
    "localidad": "Buenos Aires",
    "diagnostico": "dato sintético",
}


@pytest.fixture
def motor():
    return CoreAnonymizer(CONFIG, salt="sal-de-prueba")


def test_suprime_identificadores_directos(motor):
    anon, _ = motor.anonymize_record(REGISTRO)
    assert anon["nombre"] == "[SUPRIMIDO]"
    assert anon["dni"] == "[SUPRIMIDO]"


def test_agrupa_edad_en_rango(motor):
    anon, _ = motor.anonymize_record(REGISTRO)
    assert anon["edad"] == "35-39"


@pytest.mark.parametrize("fecha", ["14/03/2025", "2025-03-14", "14-03-2025"])
def test_generaliza_fecha_a_anio(motor, fecha):
    anon, _ = motor.anonymize_record({**REGISTRO, "fecha_atencion": fecha})
    assert anon["fecha_atencion"] == "2025"


def test_ubicacion_provincia_y_localidad(motor):
    assert motor.anonymize_record(REGISTRO)[0]["localidad"] == "Buenos Aires"
    assert motor.anonymize_record({**REGISTRO, "localidad": "Quilmes"})[0]["localidad"] == "Buenos Aires"
    desconocida = motor.anonymize_record({**REGISTRO, "localidad": "Pueblo Inventado"})[0]["localidad"]
    assert desconocida == "[LOCALIDAD_GENERALIZADA]"


def test_diagnostico_queda_para_revision_manual(motor):
    anon, _ = motor.anonymize_record(REGISTRO)
    assert anon["diagnostico"] == REGISTRO["diagnostico"]
    assert "diagnostico" in motor.revision_manual


def test_ningun_valor_original_en_la_salida(motor):
    anon, intervenciones = motor.anonymize_record(REGISTRO)
    texto = str(anon) + str(intervenciones)
    for clave in ("nombre", "dni"):
        assert REGISTRO[clave] not in texto


def test_hash_determinista_y_dependiente_del_salt():
    a = IrreversibleHasher(salt="uno")
    assert a.generate_hash("00000000") == a.generate_hash("00000000")
    assert a.generate_hash("00000000") != IrreversibleHasher(salt="dos").generate_hash("00000000")


def test_sin_salt_fijo_en_el_codigo():
    assert IrreversibleHasher().salt != IrreversibleHasher().salt
