// Pruebas del motor con datos sintéticos: node --test extension/tests
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seudonimizar, revertir, tablaACsv } from '../lib/motor.js';

const HOJA = `INDICACIONES MÉDICAS
Cama: 12 | Sala: 4 | Fecha: 13/12/2026
Apellido y nombre: PRUEBA SINTÉTICA, ANA | HC: 999888 | DNI: 30.111.222
Cobertura: OBRA SOCIAL FICTICIA
Médico: Dr. Ficticio Uno | Matrícula: 123456
Correo de contacto: ana.prueba@example.com | Tel: 11 4444-5555
1. Ceftriaxona 1 g EV c/24 h - Día 3
2. Enoxaparina 40 mg SC c/24 h - Día 3`;

test('reemplaza identificadores por códigos', () => {
  const { texto } = seudonimizar(HOJA);
  for (const real of ['PRUEBA SINTÉTICA, ANA', '999888', '30.111.222', 'Ficticio Uno', '123456', 'ana.prueba@example.com', '4444-5555', 'OBRA SOCIAL FICTICIA']) {
    assert.ok(!texto.includes(real), `quedó expuesto: ${real}\n${texto}`);
  }
  assert.match(texto, /\[NOMBRE_1\]/);
  assert.match(texto, /\[HC_1\]/);
});

test('conserva cama, fechas, medicación y Día N', () => {
  const { texto } = seudonimizar(HOJA);
  for (const dato of ['Cama: 12', 'Sala: 4', 'Fecha: 13/12/2026', 'Ceftriaxona 1 g EV c/24 h - Día 3', 'Enoxaparina 40 mg']) {
    assert.ok(texto.includes(dato), `se perdió: ${dato}\n${texto}`);
  }
});

test('es reversible con la tabla (para auditar)', () => {
  const { texto, tabla } = seudonimizar(HOJA);
  const vuelta = revertir(texto, tabla);
  assert.ok(vuelta.includes('PRUEBA SINTÉTICA, ANA'));
  assert.ok(vuelta.includes('999888'));
});

test('el mismo paciente recibe el mismo código en otro documento', () => {
  const primero = seudonimizar(HOJA);
  const segundo = seudonimizar('Apellido y nombre: PRUEBA SINTÉTICA, ANA | Cama: 12', undefined, primero.tabla);
  assert.match(segundo.texto, /\[NOMBRE_1\]/);
});

test('la tabla se exporta en CSV', () => {
  const csv = tablaACsv(seudonimizar(HOJA).tabla);
  assert.match(csv.split('\n')[0], /codigo.*valor_real/);
});

test('no deja pasar un nombre con espacios múltiples (texto de PDF)', () => {
  const { texto } = seudonimizar('Apellido   y   nombre:   PRUEBA   SINTÉTICA,   ANA   |   HC:   999888');
  assert.ok(!texto.includes('PRUEBA'), texto);
  assert.ok(!texto.includes('999888'), texto);
});
