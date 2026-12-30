// LINK CURTO DA CALCULADORA (Leonardo, 30/12/2026: "não vai perder nenhum detalhe dos parâmetros, nem quando a pessoa responder").
// A Fila (partes/calc_codigo.py) grava os parâmetros do link inteiro no guarda-pesquisas (o mesmo do /p/) e manda
// minhaviagem.360cruzeiros.com.br/calculadora/c/?<6 letras e números>. Esta página lê e abre a calculadora com TODOS eles, na mesma
// ordem: sem lista de chaves conhecidas, para um parâmetro novo nunca se perder aqui. Saem só o d0 (dia do link, que o
// guarda-pesquisas acrescenta e a calculadora não usa) e o w (telefone, que nunca vai no link curto).
// O endereço fica DENTRO de /calculadora/ de propósito: a Fila reconhece o link por esse trecho (crm_9a, cotacao_pronta, calados_mv), e
// a calculadora não confunde a chegada por aqui com a de quem veio da página de pesquisa (document.referrer, botão "Voltar").
(function (raiz) {
  "use strict";
  var GUARDA = "https://mv-pesquisas.360cruzeiros.workers.dev/c/";
  function lerCodigo(busca) {
    var m = /^\??([A-Za-z0-9]{6})(?![A-Za-z0-9])/.exec(String(busca || "").trim());   // o que vier colado (&fbclid=, "=", ponto) não atrapalha
    return m ? m[1] : "";
  }
  function urlArquivo(codigo) { return GUARDA + codigo; }
  // "saida=..&cia=msc&n=Ab3dE9&d0=20261230" -> "?saida=..&cia=msc&n=Ab3dE9"; fora do formato = "" (não abre pela metade)
  function montarBusca(conteudo) {
    var t = String(conteudo || "").trim();
    if (!/^[A-Za-z0-9._-]+=[A-Za-z0-9._-]*(&[A-Za-z0-9._-]+=[A-Za-z0-9._-]*)*$/.test(t)) return "";
    t = t.split("&").filter(function (p) { return !/^(d0|w)=/.test(p); }).join("&");
    return t ? "?" + t : "";
  }
  var api = { lerCodigo: lerCodigo, urlArquivo: urlArquivo, montarBusca: montarBusca };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.AbrirCalc = api;
})(typeof window !== "undefined" ? window : globalThis);
