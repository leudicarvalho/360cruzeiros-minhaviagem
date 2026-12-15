// LINK CURTO DA 1ª MENSAGEM (Leonardo, 15/12/2026: "Eu quero que o link curto fique para não parecer que tá estranho,
// que é um golpe"; "Telefone sai"). O fluxo do Entur "Minha Viagem: chamou no WhatsApp" cria, a cada 1ª mensagem, um gist
// SECRETO do GitHub (um por mensagem) com um arquivo p.txt que guarda a pesquisa do contato (campos mv_*, SEM o telefone),
// e manda minhaviagem.360cruzeiros.com.br/p/?<id do gist, 32 letras e números>. Esta página (p/index.html) mostra a
// prévia com a foto, lê o p.txt na hora e abre o site com a pesquisa. ANTES: o link inteiro ?t=..&p=..&id=..&w=<telefone>.
// Um gist por mensagem (revisão independente, 15/12/2026): num gist único, quem lesse o id (público neste arquivo) veria a
// lista de todas as pesquisas; o id de cada gist secreto não se adivinha e não há lista pública.
// Só os parâmetros conhecidos passam; o w (telefone) nunca passa, mesmo que apareça no arquivo.
(function (raiz) {
  "use strict";
  var DONO = "leudicarvalho";
  var CHAVES = ["t", "p", "de", "ate", "a", "c", "k", "b", "i", "id"];

  // "?0123abcd...(32)" -> { gist: "0123abcd..." }; qualquer outra coisa = null
  function lerCurto(busca) {
    var m = /^\??([0-9a-f]{20,40})$/.exec(String(busca || "").trim());
    return m ? { gist: m[1] } : null;
  }
  function urlArquivo(gist) {
    return "https://gist.githubusercontent.com/" + DONO + "/" + gist + "/raw/p.txt";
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
  var api = { lerCurto: lerCurto, urlArquivo: urlArquivo, montarBusca: montarBusca };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.Curto = api;
})(this);
