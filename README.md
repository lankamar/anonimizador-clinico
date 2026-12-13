# Anonimizador clínico local

**Demo web:** https://lankamar.github.io/anonimizador-clinico/ · todo se procesa en tu navegador; el texto no se envía a ningún servidor.

> **Estado: prototipo (v0.3).** Hay tres piezas que funcionan y tienen pruebas: una extensión de Chrome con seudonimización reversible, un motor de reglas en Python y una app web. Todavía no se validó con documentos reales ni lo revisó un comité de ética. No lo uses con datos de pacientes sin esa revisión.

![App web: una historia clínica sintética anonimizada](docs/img/app-web-anonimizada.webp)

## El problema

Quien trabaja en salud necesita usar historias clínicas, indicaciones y estudios para docencia, investigación o para consultar herramientas de IA, sin exponer la identidad de los pacientes. Las herramientas habituales obligan a copiar los datos a servicios externos o a borrarlos a mano, con el riesgo de dejar identificadores a la vista.

## La propuesta

Una aplicación **local y auditable** que reciba documentos clínicos y devuelva una copia fiel en la que cada identificador fue reemplazado. Además, debe registrar qué regla se aplicó en cada caso.

**Decisión de diseño: seudonimización reversible y controlada por quien audita.** Cada identificador se reemplaza por un código. La tabla de correspondencias queda solo en la computadora del responsable, que puede volver al dato real para verificar a qué paciente corresponde cada registro. El motivo es práctico: quien entrega insumos o firma un informe tiene que poder demostrar a quién correspondía cada dato. La Resolución 1480/2011 llama a esto datos «codificados o reversiblemente disociados». Para usos que exijan anonimización irreversible, como compartir datos sin consentimiento, se elimina la tabla.

## Extensión de Chrome (v0.3)

![Panel de la extensión con una hoja de indicaciones sintética](docs/img/extension-panel.webp)

La extensión toma el dato de donde esté y entrega solo la versión seudonimizada:

- **Clic derecho sobre una selección:** «Anonimizar selección».
- **Clic derecho sobre la página:** «Anonimizar esta página». Toma todo el texto visible.
- **Clic derecho sobre un enlace a un PDF:** «Anonimizar este PDF». Lo lee con la sesión ya abierta en el navegador. Chrome pide permiso para ese sitio una sola vez.
- **Panel lateral:** también se puede pegar texto o cargar un PDF o un TXT.

Cómo trabaja:

- **Reglas fijas, sin IA.** Reemplaza el nombre, la HC, el DNI, el CUIL, el trámite, el número de afiliado, la cobertura, el domicilio, el médico, la matrícula, el correo y el teléfono por códigos como `[NOMBRE_1]`. El mismo dato recibe siempre el mismo código.
- **Qué conserva:** la cama, la sala, las fechas, la medicación, las dosis y el «Día N».
- **Tabla de correspondencias:** se descarga aparte, en CSV, para que quien audita pueda volver al dato real. El original y la tabla viven solo en la memoria del panel; con «Borrar todo» o al cerrarlo, desaparecen.
- **Sin conexión:** no hace ninguna llamada a internet. pdf.js (Mozilla, Apache 2.0) va incluido en la extensión.

**Instalación:** abrí `chrome://extensions`, activá el modo desarrollador, tocá «Cargar descomprimida» y elegí la carpeta `extension/`.

**Pruebas:** `node --test extension/tests/motor.test.mjs` (seis pruebas con una hoja sintética). Una de ellas cubre una falla real que encontramos: en los PDF el texto viene con espacios múltiples, y una primera versión dejaba pasar el nombre.

**Limitaciones:** las reglas dependen de las etiquetas («Apellido y nombre:», «HC:», etc.). Un nombre sin etiqueta, en texto libre, no se detecta: siempre hay que revisar el resultado antes de compartirlo. Todavía no lee capturas de pantalla, porque eso requiere OCR.

## Qué hay en este repositorio

| Pieza | Qué hace | Estado |
|---|---|---|
| `extension/` (Chrome, MV3) | Seudonimización reversible desde la página, una selección o un PDF; descarga el resultado y la tabla. | Funciona; 6 pruebas en CI |
| `anonimizador/` (Python) | Motor de reglas configurable desde `config/rules_config.yaml`. Suprime identificadores directos, agrupa la edad en rangos de 5 años, generaliza fechas al año y localidades a provincia, y marca los datos de salud para revisión manual. Registra cada intervención. | Funciona; 10 pruebas con datos sintéticos en CI |
| `web/` (React) | App creada en Google AI Studio. Carga un TXT, aplica las reglas en el navegador con expresiones regulares (sin IA) y descarga el texto y un informe en Markdown. | Funciona; publicada como demo |
| `config/rules_config.yaml` | 20 reglas, con su base normativa. | En uso |

**Cómo probar el motor:**

```bash
pip install -r requirements.txt pytest
export ANONIMIZADOR_SALT="un-valor-propio-y-secreto"
pytest -q
```

**Cómo correr la app web en tu computadora:** `cd web && npm install && npm run dev`.

## Requisitos pendientes (especificación)

Lo que sigue es la especificación completa. Las partes que ya existen están en la tabla anterior. La extensión ya lee PDF y hace seudonimización reversible. Faltan DOCX y DICOM, la limpieza de metadatos, la lectura de capturas (OCR) y la exportación a PDF.

### F1. Ingesta
- Texto estructurado y libre: TXT, CSV, JSON, DOCX y PDF.
- Imágenes y estudios: JPG, PNG y DICOM.

### F2. Seudonimización de texto
- Reemplazo de nombre, DNI, domicilio, teléfono, correo y otros datos de contacto por códigos.
- Generalización opcional: fechas, edad por rangos y ubicación por provincia.
- Identificador clínico reemplazado por un código estable.

### F3. Limpieza de metadatos
- Etiquetas DICOM (por ejemplo, PatientName, InstitutionName, StudyDate).
- Metadatos EXIF de imágenes y propiedades de PDF y DOCX.

### F4. Auditoría
- Registro de cada regla aplicada y del grado de intervención.
- Tabla de correspondencias guardada solo en el equipo local, con acceso restringido.

### F5. Exportación
- Markdown o PDF con la sección «Detalle de la anonimización».

## Marco normativo (Argentina)

| Norma | Qué establece |
|---|---|
| **Ley 25.326**, de Protección de los Datos Personales | Define la «disociación de datos» (art. 2), considera sensibles los datos de salud y permite cederlos sin consentimiento si se preserva la identidad de los titulares con mecanismos de disociación adecuados (art. 11, inc. 3, d y e). |
| **Resolución 1480/2011** del Ministerio de Salud, Guía para investigaciones con seres humanos | Distingue la información no vinculada (disociación irreversible) de la codificada o reversiblemente disociada. Exige disociación irreversible para usar datos asistenciales sin consentimiento previo. |
| **Resolución AAIP 47/2018** | Fija las medidas de seguridad para tratar datos personales. Derogó la Disposición DNPDP 11/2006, que citaba la versión anterior de este documento. |

Esta tabla resume las normas. No reemplaza la revisión de un comité de ética ni el asesoramiento legal.

## Historia del documento

- **Noviembre de 2025:** primera versión del PRD, con estado «v0.1-alpha». Esa versión marcaba como funcionales módulos cuyo código no estaba en el repositorio y citaba una «metodología Sondeck-Laurent (2025)» que no aparece en ninguna fuente verificable. Ambas afirmaciones se retiraron en esta revisión.
- **Diciembre de 2026:** se recupera del Drive el código de noviembre de 2025 (commit «v0.1 recuperada») y se publica sin cambios, para conservar la genealogía. Después se corrige (v0.2):
  - **Fallas que encontraron las pruebas:** con la configuración original, el archivo de reglas no se podía leer. La edad 37 daba «fuera de rango». Las fechas como 2025-03-14 fallaban. «Buenos Aires» se convertía en «Provincia Desconocida». Una localidad desconocida tampoco se generalizaba: quedaba expuesta.
  - **Seguridad:** el *salt* del hash tenía un valor fijo publicado en el código. Ahora se define con la variable `ANONIMIZADOR_SALT`; si falta, se genera uno por sesión. El hash del valor original que guarda la auditoría ahora también usa *salt*.
  - **Fuentes:** se retiran las citas a «Sondeck-Laurent» y a la Disposición 11/2006, y se adopta la seudonimización reversible como próximo paso.

La idea continúa en dos líneas. Una es el motor en Python, que procesa los documentos en la computadora sin pasar por IA y sin dejar registro fuera del equipo. La otra es una extensión de Chrome que toma el dato de la página, de una selección o de un PDF, lo anonimiza con reglas y descarga solo el resultado. La extensión ya funciona (v0.3).

## Autoría

**Marcelo Omar Lancry Kamycki (LANKAMAR)** · [@lankamar](https://github.com/lankamar) · Hospital de Clínicas «José de San Martín» y CITEP, Universidad de Buenos Aires.

## Licencia

MIT. Ver [LICENSE](./LICENSE).

---

*Investigación de Marcelo, basada en evidencia y a la espera de la revisión de sus pares.*
