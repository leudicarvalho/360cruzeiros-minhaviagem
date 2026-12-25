// Painel "Caíram de preço" no topo do Minha Viagem. Lê dados/quedas.json (feito por gerar_quedas.js) e mostra o preço que está
// no precos.json AGORA. Sem 3 quedas valendo, o painel não aparece. Não grava nada no aparelho do cliente.
(function (raiz) {
  "use strict";
  var CAB = { int: "Interna", ext: "Externa", var: "Varanda", sui: "Suíte" }, MES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rs(n) { return "R$ " + Math.round(n).toLocaleString("pt-BR"); }
  function nome(x) { return x.tema ? x.navio.replace(/ (20\d\d|\d\d\/\d\d)/, "").split(/ - |: /)[0] : x.navio; }
  function sub(x) { var t = x.tema && (x.navio.split(" - ")[1] || (/^Zeca/.test(x.navio) ? "Samba" : "Temático")); return [x.tema ? t : x.festa, x.noites + " noites"].filter(Boolean).join(" · "); }
  function precoAgora(MV, saidas, x) {
    var s0 = saidas.filter(function (s) { return s.id === x.id; })[0]; if (!s0) return null;
    var s = MV.preparar(s0, { a: 2, c: 0, b: "sem", k: "todas", p: "todas", cia: "todas" }), o = (s.ocup || {})["2"], v = o && o.cab[x.cab], b = ((s0.ocup || {})["2"] || { cab: {} }).cab[x.cab];
    if (typeof v !== "number" || typeof b !== "number" || o.inc && o.inc[x.cab]) return null;   // só vendida com bebida: não é "sem bebidas"
    return { por: Math.ceil(v / 2), semCupom: b / 2 };
  }
  function link(x) { return "?t=todos&a=2&c=0&b=sem&k=" + x.cab + "&cia=" + x.cia + "&de=" + x.embarque + "&ate=" + x.embarque; }
  // o que mostrar: {hoje: [3], antes: [...]}; null = sem bloco
  function montar(MV, q, precos) {
    if (!q || !q.posts || !q.posts.length) return null;
    var p = q.posts.slice().sort(function (a, b) { return a.dia < b.dia ? 1 : -1; });
    // vivo = ainda à venda e 10% ou mais abaixo do preço típico, com o preço de agora
    var vivo = function (x) { var v = precoAgora(MV, precos.saidas, x); return !v || !(x.antes > 0) || !(v.semCupom <= x.antes * 0.9) ? null : Object.assign({}, x, { agora: v.por }); };   // o cupom sozinho não é queda
    var novo = p[0].dia === precos.leitura, hoje = novo ? p[0].saidas.map(vivo).filter(Boolean) : [], vi = {}, antes = [];
    if (hoje.length < 3) { novo = false; hoje = []; }
    hoje.forEach(function (x) { vi[x.id] = 1; });
    p.slice(novo ? 1 : 0).forEach(function (d) { d.saidas.forEach(function (x) { if (vi[x.id]) return; vi[x.id] = 1; var y = vivo(x); if (y) antes.push(y); }); });
    // Dia sem 3 quedas novas: mostra as que continuam valendo, porque o direct do Instagram manda olhar o topo da página
    if (!novo) { if (antes.length < 3) return null; hoje = antes.splice(0, 3).sort(function (a, b) { return a.embarque < b.embarque ? -1 : 1; }); }
    return { novo: novo, hoje: hoje, antes: antes.slice(0, 9) };
  }
  // PAINEL DE AEROPORTO (Leonardo, 25/12/2026): cada letra numa plaquinha que vira, relógio com segundos e, a cada minuto, todas
  // embaralham e voltam iguais. É só enfeite: quem usa leitor de tela ouve o aria-label do link. data-c = a letra certa.
  function placa(c, k) { return '<i class="q-l' + (k ? " " + k : "") + '" data-c="' + esc(c) + '">' + (c === " " ? "&nbsp;" : esc(c)) + "</i>"; }
  function placas(t, k) { return String(t).split("").map(function (c) { return /[.:]/.test(c) ? '<i class="q-p">' + c + "</i>" : placa(c, k); }).join(""); }
  // o nome cabe nas 16 plaquinhas: corta por palavra inteira e completa com plaquinhas vazias
  function nome16(x) {
    var t = nome(x).toUpperCase(); if (t.length > 16) { t = t.split(" ").reduce(function (a, p) { return a.fim || (a.t + " " + p).trim().length > 16 ? { t: a.t, fim: 1 } : { t: (a.t + " " + p).trim() }; }, { t: "" }).t || t.slice(0, 16); t = t.replace(/[,:-]$|( E| DE| DO| DA)$/g, ""); }
    while (t.length < 16) t += " "; return t;
  }
  function data(x) { return [x.embarque.slice(8), MES[+x.embarque.slice(5, 7) - 1], x.embarque.slice(2, 4)]; }
  function caiu(x) { return Math.floor(100 - 100 * x.agora / x.antes + 1e-6); }
  function num(x) { var t = Math.round(x.agora).toLocaleString("pt-BR"); while (t.length < 5) t = " " + t; return t; }
  function item(x) {
    var d = data(x), extra = [sub(x), CAB[x.cab]].join(" · "), sit = x.vend >= 50 ? ' <span class="q-v">· <b>' + x.vend + "% vendida</b></span>" : "";
    var fala = [nome(x), d[0] + " de " + d[1] + " de " + x.embarque.slice(0, 4), sub(x), "cabine " + CAB[x.cab], "de " + rs(x.antes) + " por " + rs(x.agora) + " por pessoa", x.vend >= 50 ? x.vend + "% vendida" : ""].filter(Boolean).join(", ");
    return '<a class="q-item" href="#quedas" data-q="' + esc(link(x)) + '" data-queda="' + esc(x.id) + '" data-kcab="' + x.cab + '" aria-label="' + esc(fala) + '"><span class="q-data">' + d.map(function (t) { return "<span>" + placas(t) + "</span>"; }).join("") + '</span><span class="q-nome">' + placas(nome16(x)) + '</span><span class="q-info">' + esc(extra) + sit + '</span><span class="q-de">de <s>' + rs(x.antes) + '</s></span><em class="q-cai">-' + caiu(x) + '%</em><span class="q-preco"><b>R$</b>' + placas(num(x), "q-am") + "</span></a>";
  }
  var NAVIO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 3h4v3h3v4l4 1.5-2.5 6.5h-13L3 11.5 7 10V6h3Zm-1 5v1.3l3-1.1 3 1.1V8Z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M2 20.5q2.5-2 5 0t5 0 5 0 5 0"/></svg>';
  function html(m) {
    return '<div class="q-topo">' + NAVIO + '<div><h2>Caíram de preço</h2><span>Saídas de Santos</span></div><div class="q-relogio" aria-hidden="true">' + placas("00:00:00") + "</div></div>" +
      '<div class="q-cap" aria-hidden="true"><span>Embarque</span><span>Navio</span><span>Por pessoa</span></div><div class="q-grade">' + m.hoje.map(item).join("") + "</div>" +
      (m.antes.length ? '<details class="q-mais"><summary>Veja mais quedas</summary><div class="q-grade">' + m.antes.map(item).join("") + "</div></details>" : "") +
      '<p class="q-nota">2 adultos na cabine, com taxas, sem bebidas. Riscado: preço típico dos últimos 30 dias.</p>';
  }
  // vira UMA plaquinha: a metade de cima com a letra velha cai e mostra a nova
  function virar(el, c) {
    var v = c === " " ? "\u00a0" : c; if (el.textContent === v) return;
    el.setAttribute("data-v", el.textContent); el.textContent = v;
    var b = el.classList.contains("q-a"); el.classList.toggle("q-a", !b); el.classList.toggle("q-b", b);
  }
  var LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  // embaralha tudo que está à vista e volta às letras certas (data-c). Nunca muda preço: a letra certa não sai do lugar.
  function embaralhar(caixa, fim) {
    if (caixa._mexendo) return false; caixa._mexendo = true;
    var l = [].filter.call(caixa.querySelectorAll(".q-item .q-l"), function (e) { return e.offsetParent !== null; }).map(function (e, i) { return { e: e, n: 9 + (i % 33) / 2.5 + Math.random() * 5 | 0 }; });
    var t = setInterval(function () {
      var falta = 0;
      l.forEach(function (x) { if (x.n < 0) return; falta++; virar(x.e, x.n === 0 ? x.e.getAttribute("data-c") : LETRAS[Math.random() * 36 | 0]); x.n--; });
      if (!falta) { clearInterval(t); caixa._mexendo = false; if (fim) fim(); }
    }, 90);
    return true;
  }
  function hora(d) {
    try { return d.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour12: false }); } catch (e) { return d.toTimeString().slice(0, 8); }
  }
  // relógio de Brasília; na virada do minuto o painel embaralha. Parado com a aba escondida; sem movimento para quem pediu menos animação.
  function ligar(caixa) {
    var r = caixa.querySelectorAll(".q-relogio .q-l"), calmo = raiz.matchMedia && raiz.matchMedia("(prefers-reduced-motion: reduce)").matches, min = null;
    function bate() {
      if (!raiz.document.hidden) {
        var h = hora(new Date()), n = h.replace(/\D/g, ""), m = h.slice(0, 5);
        for (var i = 0; i < r.length; i++) virar(r[i], n[i]);
        if (min !== null && m !== min && !calmo) embaralhar(caixa);
        min = m;
      }
      setTimeout(bate, 1005 - Date.now() % 1000);
    }
    bate(); if (!calmo) embaralhar(caixa);
  }
  var api = { montar: montar, html: html, link: link, nome: nome, sub: sub, CAB: CAB, placas: placas, nome16: nome16, data: data, num: num, ligar: ligar, embaralhar: embaralhar, hora: hora };
  if (typeof module !== "undefined") module.exports = api; else raiz.Quedas = api;
})(typeof window !== "undefined" ? window : globalThis);
