/**
 * Motor de seudonimización por reglas, sin IA.
 *
 * - Cada identificador se reemplaza por un código estable ([NOMBRE_1], [DNI_2]...).
 * - La tabla de correspondencias se devuelve aparte, para que quien audita pueda
 *   volver al dato real. Nunca se guarda en disco por cuenta propia.
 * - Las fechas, la cama, la medicación y las dosis se conservan.
 *
 * Funciona igual en la extensión y en Node (pruebas).
 */

/** Perfil genérico: lo que sigue a estas etiquetas se reemplaza. */
export const PERFIL_GENERICO = {
  nombre: 'Genérico',
  etiquetas: [
    { etiqueta: 'Apellido y nombre', tipo: 'NOMBRE' },
    { etiqueta: 'Apellido y Nombre', tipo: 'NOMBRE' },
    { etiqueta: 'Paciente', tipo: 'NOMBRE' },
    { etiqueta: 'Nombre', tipo: 'NOMBRE' },
    { etiqueta: 'Apellido', tipo: 'NOMBRE' },
    { etiqueta: 'Médico', tipo: 'MEDICO' },
    { etiqueta: 'Medico', tipo: 'MEDICO' },
    { etiqueta: 'Profesional', tipo: 'MEDICO' },
    { etiqueta: 'Matrícula', tipo: 'MATRICULA' },
    { etiqueta: 'Matricula', tipo: 'MATRICULA' },
    { etiqueta: 'M.N.', tipo: 'MATRICULA' },
    { etiqueta: 'DNI', tipo: 'DNI' },
    { etiqueta: 'D.N.I.', tipo: 'DNI' },
    { etiqueta: 'HC', tipo: 'HC' },
    { etiqueta: 'Historia clínica', tipo: 'HC' },
    { etiqueta: 'Historia Clínica', tipo: 'HC' },
    { etiqueta: 'Trámite', tipo: 'TRAMITE' },
    { etiqueta: 'Tramite', tipo: 'TRAMITE' },
    { etiqueta: 'Afiliado', tipo: 'AFILIADO' },
    { etiqueta: 'N° de afiliado', tipo: 'AFILIADO' },
    { etiqueta: 'Domicilio', tipo: 'DOMICILIO' },
    { etiqueta: 'Dirección', tipo: 'DOMICILIO' },
    { etiqueta: 'Cobertura', tipo: 'COBERTURA' },
    { etiqueta: 'Obra social', tipo: 'COBERTURA' },
  ],
  // Patrones sueltos, en cualquier parte del texto.
  patrones: [
    { tipo: 'CORREO', regex: '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}' },
    { tipo: 'CUIL', regex: '\\b\\d{2}-\\d{7,8}-\\d\\b' },
    { tipo: 'DNI', regex: '\\b\\d{1,2}\\.\\d{3}\\.\\d{3}\\b' },
    { tipo: 'TELEFONO', regex: '(?:\\+54\\s?)?(?:\\(?0?11\\)?|\\(?0?\\d{3,4}\\)?)[\\s-]?(?:15[\\s-]?)?\\d{4}[\\s-]?\\d{4}\\b' },
  ],
  // Etiquetas cuyo valor se conserva aunque coincida con otra regla.
  conservar: ['Cama', 'Fecha', 'Día', 'Dia', 'Sala', 'Piso', 'Servicio'],
};

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Escapa la etiqueta y acepta cualquier cantidad de espacios entre sus palabras. */
function etiquetaRegex(texto) {
  return escaparRegex(texto).replace(/ +/g, '\\s+');
}

/**
 * Seudonimiza un texto.
 * @param {string} texto
 * @param {object} perfil
 * @param {Array<{codigo:string,tipo:string,valor:string}>} [tablaPrevia] tabla de un documento
 *        anterior, para que el mismo dato reciba el mismo código en varios documentos.
 * @returns {{texto: string, tabla: Array<{codigo:string,tipo:string,valor:string}>, informe: Record<string,number>}}
 */
export function seudonimizar(texto, perfil = PERFIL_GENERICO, tablaPrevia = []) {
  const valorACodigo = new Map();
  const originales = new Map();
  for (const f of tablaPrevia) {
    const clave = `${f.tipo}|${f.valor.trim().toLowerCase()}`;
    valorACodigo.set(clave, f.codigo);
    originales.set(clave, f.valor);
  }
  const contadores = {};
  for (const codigo of valorACodigo.values()) {
    const m = /^\[([A-Z]+)_(\d+)\]$/.exec(codigo);
    if (m) contadores[m[1]] = Math.max(contadores[m[1]] || 0, Number(m[2]));
  }
  const informe = {};

  const codigoPara = (tipo, valor) => {
    const clave = `${tipo}|${valor.trim().toLowerCase()}`;
    if (!valorACodigo.has(clave)) {
      contadores[tipo] = (contadores[tipo] || 0) + 1;
      valorACodigo.set(clave, `[${tipo}_${contadores[tipo]}]`);
      originales.set(clave, valor.trim());
    }
    informe[tipo] = (informe[tipo] || 0) + 1;
    return valorACodigo.get(clave);
  };

  let salida = texto;

  // 1) Etiquetas: «Etiqueta: valor» hasta el fin de línea, un separador fuerte o la próxima etiqueta.
  const todas = perfil.etiquetas
    .map((e) => e.etiqueta)
    .concat(perfil.conservar || [])
    .sort((a, b) => b.length - a.length)
    .map(etiquetaRegex)
    .join('|');
  const etiquetasOrdenadas = [...perfil.etiquetas].sort((a, b) => b.etiqueta.length - a.etiqueta.length);
  for (const { etiqueta, tipo } of etiquetasOrdenadas) {
    const re = new RegExp(
      `(^|[\\s|;,(])(${etiquetaRegex(etiqueta)})(\\s*[:：]\\s*)(.+?)(?=\\s*(?:\\||;|\\t|\\n|$|(?:${todas})\\s*[:：]))`,
      'gm',
    );
    salida = salida.replace(re, (todo, pre, et, sep, valor) => {
      if (/^\[[A-Z]+_\d+\]$/.test(valor.trim())) return todo; // ya reemplazado
      return `${pre}${et}${sep}${codigoPara(tipo, valor)}`;
    });
  }

  // 2) Patrones sueltos.
  for (const { tipo, regex } of perfil.patrones) {
    salida = salida.replace(new RegExp(regex, 'g'), (valor) => codigoPara(tipo, valor));
  }

  const tabla = [];
  for (const [clave, codigo] of valorACodigo) {
    tabla.push({ codigo, tipo: clave.split('|')[0], valor: originales.get(clave) });
  }
  return { texto: salida, tabla, informe };
}

/** Tabla de correspondencias en CSV, para guardar solo en la computadora de quien audita. */
export function tablaACsv(tabla) {
  const filas = [['codigo', 'tipo', 'valor_real']];
  for (const f of tabla) filas.push([f.codigo, f.tipo, f.valor]);
  return filas.map((fila) => fila.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
}

/** Devuelve el texto original a partir del seudonimizado y la tabla (para auditar). */
export function revertir(texto, tabla) {
  let salida = texto;
  for (const { codigo, valor } of tabla) salida = salida.split(codigo).join(valor);
  return salida;
}
