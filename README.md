# Anonimizador clínico local: especificación

> **Estado: especificación publicada; el código todavía no.** Este repositorio contiene el documento de requisitos de un anonimizador de datos clínicos que funciona en la computadora del usuario. Hay una implementación en Python en desarrollo local, que todavía no se subió. Hasta que se publique y se pruebe, las funciones de abajo son requisitos, no funciones verificables.

## El problema

Quien trabaja en salud necesita usar historias clínicas, indicaciones y estudios para docencia, investigación o para consultar herramientas de IA, sin exponer la identidad de los pacientes. Las herramientas habituales obligan a copiar los datos a servicios externos o a borrarlos a mano, con el riesgo de dejar identificadores a la vista.

## La propuesta

Una aplicación **local y auditable** que reciba documentos clínicos y devuelva una copia fiel en la que cada identificador fue reemplazado. Además, debe registrar qué regla se aplicó en cada caso.

**Decisión de diseño: seudonimización reversible y controlada por quien audita.** Cada identificador se reemplaza por un código. La tabla de correspondencias queda solo en la computadora del responsable, que puede volver al dato real para verificar a qué paciente corresponde cada registro. El motivo es práctico: quien entrega insumos o firma un informe tiene que poder demostrar a quién correspondía cada dato. La Resolución 1480/2011 llama a esto datos «codificados o reversiblemente disociados». Para usos que exijan anonimización irreversible, como compartir datos sin consentimiento, se elimina la tabla.

## Requisitos (especificación)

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
- **Diciembre de 2026:** revisión contra las fuentes normativas oficiales. Se adopta la seudonimización reversible y se corrige el marco legal.

La idea continúa en dos líneas. Una es el motor en Python, que procesa los documentos en la computadora sin pasar por IA y sin dejar registro fuera del equipo. La otra es una extensión de Chrome que toma el dato de la página, de una selección o de un PDF, lo anonimiza con reglas y descarga solo el resultado. La extensión está en especificación.

## Autoría

**Marcelo Omar Lancry Kamycki (LANKAMAR)** · [@lankamar](https://github.com/lankamar) · Hospital de Clínicas «José de San Martín» y CITEP, Universidad de Buenos Aires.

## Licencia

MIT. Ver [LICENSE](./LICENSE).

---

*Investigación de Marcelo, basada en evidencia y a la espera de la revisión de sus pares.*
