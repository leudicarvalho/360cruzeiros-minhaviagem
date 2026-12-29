// REGISTRO DE USO DO SITE (Leonardo, 18/12/2026: "Sim, KV por visita"; para medir a campanha Minha Viagem de 16/12).
// Cada visita (página ou calculadora) vira UM registro no guarda-pesquisas da Cloudflare (POST /evento), mandado em
// silêncio (sendBeacon) quando a pessoa sai ou troca de aba: não atrasa a tela e não muda nada que ela vê.
// O registro tem: v (sorteio da visita), pg (site | calc), id (código do cliente do link ou do aparelho; vazio = por fora),
// dev (sorteio deste aparelho, para contar pessoas sem código), ori (página: curto | link | aparelho | direto; calculadora: pagina | mensagem) e ev, a lista do
// que ela fez: [segundos desde que abriu, tipo, dado]. Tipos: pesquisou, salvou, resultado_calc, usou_pacote (abrir a
// página ou a calculadora é o próprio registro). NUNCA o telefone: o w= e qualquer sequência de 10+ dígitos saem aqui
// e o Worker recusa o que ainda tiver. ANTES: só o Salvar (webhook 53) e o "Usar este pacote" (webhook 54) ficavam
// registrados. A conversa de análise da campanha lê pelo GET /eventos (senha LEITURA) e manda o resumo do dia.
(function (raiz) {
  "use strict";
  var DESTINO = "https://mv-pesquisas.360cruzeiros.workers.dev/evento";
  var TIPOS = ["pesquisou", "salvou", "resultado_calc", "usou_pacote", "tocou_queda", "quero", "perguntou", "passo", "abriu_wa"];
  // passo (calculadora do Instagram: até onde a pessoa foi) e abriu_wa (abriu o WhatsApp pelo site): 29/12/2026, tarefa 822.
  var ORIGENS = ["curto", "link", "aparelho", "direto", "pagina", "mensagem", "instagram"];   // pagina/mensagem: calculadora aberta pelo site ou por um link; instagram: /calculadora/?o=ig (24/12/2026)
  var MAX_EV = 40;
  var LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  function sortear(n) {
    var s = "", b = null;
    try { b = new Uint8Array(n); (raiz.crypto || globalThis.crypto).getRandomValues(b); } catch (e) { b = null; }
    for (var i = 0; i < n; i++) s += LETRAS[(b ? b[i] : Math.floor(Math.random() * 256)) % 62];
    return s;
  }
  // tira o telefone: o parâmetro w= e qualquer sequência de 10 ou mais dígitos
  function semTelefone(t) {
    return String(t == null ? "" : t).replace(/(^|[?&])w=[^&|]*/g, "$1").replace(/\d{10,}/g, "").replace(/&&+/g, "&").replace(/&(?=\||$)/g, "").slice(0, 300);
  }
  function criar(pagina, codigo, origem, dev, agora) {
    return {
      v: sortear(10), pg: pagina === "calc" ? "calc" : "site",
      id: /^[A-Za-z0-9_-]{1,40}$/.test(String(codigo || "")) ? String(codigo) : "",
      dev: /^[A-Za-z0-9]{10}$/.test(String(dev || "")) ? dev : sortear(10),
      ori: ORIGENS.indexOf(origem) >= 0 ? origem : "direto",
      ev: [], t0: agora == null ? Date.now() : agora, pend: true,
    };
  }
  // anotar: soma um evento. unico = troca o do mesmo tipo (resultado da calculadora: vale o último que apareceu).
  function anotar(vis, tipo, dado, agora, unico) {
    if (!vis || TIPOS.indexOf(tipo) < 0) return;
    var s = Math.max(0, Math.round(((agora == null ? Date.now() : agora) - vis.t0) / 1000));
    var item = [s, tipo, semTelefone(dado)];
    if (unico) {
      for (var i = 0; i < vis.ev.length; i++) if (vis.ev[i][1] === tipo) { item[0] = vis.ev[i][0]; vis.ev[i] = item; vis.pend = true; return; }
    }
    if (vis.ev.length >= MAX_EV) return;
    vis.ev.push(item); vis.pend = true;
  }
  function corpo(vis) {
    return JSON.stringify({ v: vis.v, pg: vis.pg, id: vis.id, dev: vis.dev, ori: vis.ori, ev: vis.ev });
  }
  // Manda só se mudou algo desde o último envio (o Worker grava por cima, na mesma chave da visita).
  function mandar(vis) {
    if (!vis || !vis.pend) return false;
    vis.pend = false;
    try {
      var nav = raiz.navigator;
      if (nav && nav.sendBeacon) return nav.sendBeacon(DESTINO, new Blob([corpo(vis)], { type: "text/plain" }));
    } catch (e) {}
    return false;
  }
  // No navegador: cria a visita (dev guardado no aparelho em mv_dev) e manda ao sair ou trocar de aba.
  function iniciar(pagina, codigo, origem) {
    var dev = null;
    try { dev = localStorage.getItem("mv_dev"); } catch (e) {}
    var vis = criar(pagina, codigo, origem, dev);
    try { if (dev !== vis.dev) localStorage.setItem("mv_dev", vis.dev); } catch (e) {}
    try {
      raiz.document.addEventListener("visibilitychange", function () { if (raiz.document.visibilityState === "hidden") mandar(vis); });
      raiz.addEventListener("pagehide", function () { mandar(vis); });
    } catch (e) {}
    return vis;
  }

  var api = { criar: criar, anotar: anotar, corpo: corpo, mandar: mandar, iniciar: iniciar, semTelefone: semTelefone,
    TIPOS: TIPOS, ORIGENS: ORIGENS, MAX_EV: MAX_EV, DESTINO: DESTINO };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.Registro = api;
})(this);
