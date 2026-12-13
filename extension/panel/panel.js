import { seudonimizar, tablaACsv } from '../lib/motor.js';
import * as pdfjs from '../lib/pdf.min.mjs';

pdfjs.GlobalWorkerOptions.workerSrc = '../lib/pdf.worker.min.mjs';

const $ = (id) => document.getElementById(id);
// El original y la tabla viven solo en esta memoria; se pierden al cerrar el panel.
let tabla = [];
let urlPdfPendiente = null;

async function textoDePdf(buffer) {
  const doc = await pdfjs.getDocument({ data: buffer }).promise;
  const paginas = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const pagina = await doc.getPage(i);
    const contenido = await pagina.getTextContent();
    // Reconstruye las líneas según la posición vertical de cada fragmento.
    let linea = [], y = null, lineas = [];
    for (const item of contenido.items) {
      const yi = Math.round(item.transform[5]);
      if (y !== null && Math.abs(yi - y) > 2) { lineas.push(linea.join('')); linea = []; }
      linea.push(item.str); y = yi;
    }
    lineas.push(linea.join(''));
    // pdf.js entrega los espacios como fragmentos propios: se unifican.
    paginas.push(lineas.map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n'));
  }
  return paginas.join('\n\n');
}

function procesar() {
  const r = seudonimizar($('original').value, undefined, tabla);
  tabla = r.tabla;
  $('resultado').value = r.texto;
  const partes = Object.entries(r.informe).map(([t, n]) => `${t.toLowerCase()}: ${n}`);
  $('informe').textContent = partes.length ? `Reemplazos: ${partes.join(' · ')}` : 'No se encontraron identificadores. Revisá el texto antes de compartirlo.';
}

function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const sello = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

async function leerPdfPendiente() {
  if (!urlPdfPendiente) return;
  const ok = await chrome.permissions.request({ origins: [new URL(urlPdfPendiente).origin + '/*'] });
  if (!ok) { $('informe').textContent = 'Sin permiso para leer ese sitio.'; return; }
  const resp = await fetch(urlPdfPendiente, { credentials: 'include' });
  $('original').value = await textoDePdf(await resp.arrayBuffer());
  urlPdfPendiente = null;
  $('procesar').textContent = 'Anonimizar';
  procesar();
}

async function tomarPedido() {
  const { pedido } = await chrome.storage.session.get('pedido');
  if (!pedido) return;
  await chrome.storage.session.remove('pedido');
  $('origen').textContent = `(${pedido.origen})`;
  if (pedido.origen === 'pdf') {
    urlPdfPendiente = pedido.url;
    $('original').value = '';
    $('procesar').textContent = 'Leer el PDF y anonimizar';
    $('informe').textContent = 'Tocá el botón para leer el PDF: Chrome te va a pedir permiso para ese sitio.';
    return;
  }
  $('original').value = pedido.texto;
  procesar();
}

$('procesar').addEventListener('click', () => (urlPdfPendiente ? leerPdfPendiente() : procesar()));
$('archivo').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  $('origen').textContent = `(${f.name})`;
  $('original').value = f.name.toLowerCase().endsWith('.pdf') ? await textoDePdf(await f.arrayBuffer()) : await f.text();
  e.target.value = '';
  procesar();
});
$('copiar').addEventListener('click', () => navigator.clipboard.writeText($('resultado').value));
$('bajar').addEventListener('click', () => descargar(`anonimizado-${sello()}.txt`, $('resultado').value, 'text/plain'));
$('bajar-tabla').addEventListener('click', () => descargar(`tabla-correspondencias-${sello()}.csv`, tablaACsv(tabla), 'text/csv'));
$('limpiar').addEventListener('click', () => {
  tabla = []; urlPdfPendiente = null;
  $('original').value = ''; $('resultado').value = ''; $('informe').textContent = ''; $('origen').textContent = '';
});

chrome.runtime.onMessage.addListener((m) => { if (m.tipo === 'pedido') tomarPedido(); });
tomarPedido();
