// LINK CURTO DA 1ª MENSAGEM (Leonardo, 15/12/2026: "Eu quero que o link curto fique para não parecer que tá estranho,
// que é um golpe"; "Telefone sai"). O fluxo do Entur "Minha Viagem: chamou no WhatsApp" cria, a cada 1ª mensagem, um gist
// SECRETO do GitHub (um por mensagem) com um arquivo p.txt que guarda a pesquisa do contato (campos mv_*, SEM o telefone),
// e manda minhaviagem.360cruzeiros.com.br/p/?<id do gist, 32 letras e números>.
// AGORA (Leonardo, 15/12/2026: "Ficou muito grande esse link"): o fluxo grava a pesquisa no guarda-pesquisas da Cloudflare
// (minhaviagem/guarda_pesquisas/worker.js) e o link é /p/?<6 letras e números>. Os links de gist já enviados continuam abrindo. Esta página (p/index.html) mostra a
// prévia com a foto, lê o p.txt na hora e abre o site com a pesquisa. ANTES: o link inteiro ?t=..&p=..&id=..&w=<telefone>.
// Um gist por mensagem (revisão independente, 15/12/2026): num gist único, quem lesse o id (público neste arquivo) veria a
// lista de todas as pesquisas; o id de cada gist secreto não se adivinha e não há lista pública.
// Só os parâmetros conhecidos passam; o w (telefone) nunca passa, mesmo que apareça no arquivo.
(function (raiz) {
  "use strict";
  var DONO = "leudicarvalho";
  var GUARDA = "https://mv-pesquisas.360cruzeiros.workers.dev/c/";
  // "cia" (Leonardo, 18/12/2026, TAREFAS 593): cia=tematico abre a página já em "Temáticos". ANTES: a companhia não passava.
  // "d0" (Leonardo, 25/12/2026): o dia em que o link foi criado (AAAAMMDD), para o painel "Baixou na sua pesquisa".
  // "n" (ERRO 11, Leonardo, 21/12/2026, "Pode aplicar"): código do número que o guarda-pesquisas põe na pesquisa quando
  // recebe o telefone; a página passa à calculadora, que manda o "Usar este pacote" sem pedir o WhatsApp. ANTES: não passava.
  var CHAVES = ["t", "p", "de", "ate", "a", "c", "k", "b", "i", "cia", "id", "n", "d0"];

  // "?k3F9x2" -> { codigo: "k3F9x2" } (guarda-pesquisas); "?0123abcd...(32)" -> { gist: "0123abcd..." }; outra coisa = null
  function lerCurto(busca) {
    var t = String(busca || "").trim(), m = /^\??([A-Za-z0-9]{6})$/.exec(t);
    if (m) return { codigo: m[1] };
    m = /^\??([0-9a-f]{20,40})$/.exec(t);
    return m ? { gist: m[1] } : null;
  }
  function urlArquivo(c) {
    if (typeof c === "string") c = { gist: c };
    if (c.codigo) return GUARDA + c.codigo;
    return "https://gist.githubusercontent.com/" + DONO + "/" + c.gist + "/raw/p.txt";
  }
  // Conteúdo do p.txt ("t=mini&p=m2701&...&id=353146") -> "?t=mini&...&id=353146" (só as chaves conhecidas, na ordem
  // de CHAVES, valores só com letras, números, ponto, _ e -; o que faltar o site completa com o padrão). Sem id = null.
  function montarBusca(conteudo) {
    var v = {};
    String(conteudo || "").trim().replace(/^\?/, "").split("&").forEach(function (par) {
      var i = par.indexOf("=");
      if (i < 1) return;
      var k = par.slice(0, i), val = par.slice(i + 1);
      if (CHAVES.indexOf(k) < 0 || !val || !/^[A-Za-z0-9._-]+$/.test(val)) return;   // vazio ou "{{...}}" não trocado
      v[k] = val;
    });
    if (!v.id) return null;
    return "?" + CHAVES.filter(function (k) { return k in v; }).map(function (k) { return k + "=" + v[k]; }).join("&");
  }
  // DIA DOS LINKS ANTIGOS (Leonardo, 25/12/2026): link de antes de 25/12 não tem o d0; o dia vem de dados/desde.json, pelo código do
  // link (62^6) embaralhado com PBKDF2, que ninguém desfaz. Nunca segura a página: 1,5 s ou qualquer erro = '' (segue sem o dia).
  function chaveCodigo(codigo) {
    var s = raiz.crypto.subtle, t = function (x) { return new TextEncoder().encode(x); };
    return s.importKey("raw", t(codigo), "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return s.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: t("360cruzeiros-desde"), iterations: 60000 }, k, 64);
    }).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); });
  }
  function diaDoCodigo(c, espera) {
    return Promise.race([
      Promise.resolve().then(function () { return Promise.all([fetch("../dados/desde.json").then(function (r) { return r.json(); }), chaveCodigo(c.codigo || c.gist)]); })
        .then(function (r) { var d = r[0][r[1]]; return /^20\d\d-\d\d-\d\d$/.test(d) ? d.replace(/-/g, "") : ""; }).catch(function () { return ""; }),
      new Promise(function (ok) { setTimeout(function () { ok(""); }, espera || 1500); })
    ]);
  }
  function comDia(busca, dia) { return dia && !/[?&]d0=/.test(busca) ? busca + "&d0=" + dia : busca; }
  var api = { lerCurto: lerCurto, urlArquivo: urlArquivo, montarBusca: montarBusca, chaveCodigo: chaveCodigo, diaDoCodigo: diaDoCodigo, comDia: comDia };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.Curto = api;
})(typeof window !== "undefined" ? window : globalThis);
