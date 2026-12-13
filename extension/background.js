// Menú de clic derecho y apertura del panel. No hay llamadas a internet.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: 'anon-seleccion', title: 'Anonimizar selección', contexts: ['selection'] });
  chrome.contextMenus.create({ id: 'anon-pagina', title: 'Anonimizar esta página', contexts: ['page'] });
  chrome.contextMenus.create({ id: 'anon-pdf', title: 'Anonimizar este PDF (enlace)', contexts: ['link'] });
});

chrome.action.onClicked.addListener((tab) => chrome.sidePanel.open({ windowId: tab.windowId }));

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  // El texto original solo vive en memoria de la sesión, nunca en disco.
  let pedido;
  if (info.menuItemId === 'anon-seleccion') {
    pedido = { origen: 'selección', texto: info.selectionText || '' };
  } else if (info.menuItemId === 'anon-pagina') {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => document.body.innerText,
    });
    pedido = { origen: 'página', texto: result || '' };
  } else if (info.menuItemId === 'anon-pdf') {
    pedido = { origen: 'pdf', url: info.linkUrl };
  }
  await chrome.storage.session.set({ pedido });
  await chrome.sidePanel.open({ windowId: tab.windowId });
  chrome.runtime.sendMessage({ tipo: 'pedido' }).catch(() => {});
});
