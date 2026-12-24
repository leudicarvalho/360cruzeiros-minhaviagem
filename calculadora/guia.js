// ENTRADA DO GUIA EM PDF (/calculadora/?o=guia; Leonardo, 24/12/2026: "Sim, com revisão"). Quem abre já comprou o
// cruzeiro com o Leonardo e chegou pelo guia do pré-embarque. A conta é a mesma; muda só o fim: o botão abre o WhatsApp do
// próprio cliente com o pedido pronto. Não pede o número e não manda nada ao Entur nem ao guarda-pesquisas (nem o registro
// de uso): no link normal a escolha vira a tarefa "CALCULADORA:", que a Fila conclui sem card quando o negócio está ganho.
// O preço da tela é o de cruzeiro novo e pode ser menor que o de quem já reservou (Virtuosa 02/12: Easy 706,50 novo, em
// 22/10, contra 768 na reserva, em 02/11): por isso o aviso, e a mensagem vai sem valor.
// Link: ?o=guia&saida=<id do precos.json>&cia=msc|costa&noites=N&adultos=N (sem saída, a mensagem sai sem navio e data).
// A mensagem começa sempre com INICIO: é por ele que a Fila reconhece (REGRAS-PREPARAR, PEDIDO DE BEBIDAS PELO GUIA).
(function (raiz) {
  "use strict";
  var INICIO = "Oi, Leonardo! Já tenho meu cruzeiro com você e fiz a conta das bebidas.";
  var AVISO = "Os valores dos pacotes são uma referência. Como você já tem a reserva, eu confirmo o valor final antes de incluir.";
  var BOTAO = "Pedir este pacote ao Leonardo";
  var SEM_PACOTE = "Para você, comprar avulso a bordo sai mais em conta. Não precisa me mandar nada.";

  function ativo(busca) { return /[?&]o=guia(&|$)/.test(String(busca || "")); }
  function conta(n, um, varios) { return n + " " + (n === 1 ? um : varios); }

  // d = { pacote: "Easy", cia: "MSC", adultos, criancas, noites, saida: { navio, embarque: "AAAA-MM-DD" } ou null }
  function mensagem(d) {
    var gente = conta(d.adultos, "adulto", "adultos") + (d.criancas ? " e " + conta(d.criancas, "criança", "crianças") : "");
    var s = d.saida, data = s && /^\d{4}-\d{2}-\d{2}/.test(String(s.embarque || "")) ? s.embarque.slice(8, 10) + "/" + s.embarque.slice(5, 7) : "";
    return INICIO + " Quero incluir o " + d.pacote + " (" + d.cia + ") para " + gente + ". " +
      (s && s.navio && data ? s.navio + ", " + data + ", " : "") + conta(d.noites, "noite", "noites") + ".";
  }

  var api = { ativo: ativo, mensagem: mensagem, INICIO: INICIO, AVISO: AVISO, BOTAO: BOTAO, SEM_PACOTE: SEM_PACOTE };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.CalcGuia = api;
})(this);
