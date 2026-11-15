// Service worker mínimo da AVIKs: torna o app instalável.
// Não guarda páginas em cache — o conteúdo é privado e sempre vem do servidor.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {
  // Sem interceptação: o navegador busca normalmente na rede.
});
