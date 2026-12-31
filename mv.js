// Minha Viagem (passo 3 do plano, Leonardo, 21/11/2026): as contas e decisões da página, sem tela.
// Roda no navegador (window.MV) e no node (require) para o teste testes/minhaviagem_site_21_11.test.js.
// Link da página (formato do passo 4, docs/ideias/minha-viagem-4.md, com o período ampliado em 21/11/2026):
//   ?t=<tipo>&p=<período>&de=<AAAAMMDD>&ate=<AAAAMMDD>&a=<adultos>&c=<crianças>&k=<cabine>&b=<pacote>&id=<código>
// p = "todas" ou meses e Carnavais separados por ponto (m2611 = nov/2026, carn27 = Carnaval 2027); os códigos do
// Lead Ads (nd26, jf27, ma27) viram os dois meses. de/ate = a janela de datas do cliente (vale sobre os meses).
// Valor fora da lista = o filtro mais aberto (nunca quebra a página).
(function (raiz) {
  "use strict";

  var LISTAS = {
    t: ["mini", "longo", "todos", "tv", "ts", "tc"],   // tv/ts/tc = travessias: as duas, saindo de Santos, chegando a Santos (29/12/2026)
    a: ["1", "2", "3", "4", "5"],
    c: ["0", "1", "2", "3", "4"],
    k: ["int", "ext", "var", "sui", "yc", "todas"],
    b: ["sem", "soft", "basico", "premium", "entender"],
  };
  var PADRAO = { t: "todos", p: "todas", a: "2", c: "0", k: "todas", b: "sem" };

  // Quando (Leonardo, 21/11/2026: "todos os meses... fora o carnaval, que vai ficar separado também de fevereiro, e um
  // campo para informar a data inicial e final"). Carnaval = sábado a quarta de cinzas: entra a saída que tem algum dia
  // nessa janela (o mês de fevereiro continua com todas as saídas de fevereiro).
  // CARNAVAL = ESTAR A BORDO NA TERÇA (Leonardo, 25/12/2026, tarefa 747: "Muda a página"): "terca" = embarca até ela e volta depois dela.
  // ANTES: bastava encostar na janela, e o Carnaval mostrava o Virtuosa de 30/01/2027, que volta em 06/02.
  // Réveillon (Leonardo, 21/11/2026, 7ª rodada: "pode ter Carnaval e Réveillon também, nos 2 anos"): entra a saída que
  // está no navio na virada, embarca até 31/12 e volta a partir de 01/01. A conta é a mesma do Carnaval (embarque <= ate e
  // volta >= de), por isso no Réveillon "de" é 01/01 e "ate" é 31/12. ANTES: só Carnaval.
  var CARNAVAL = {
    rev27: { nome: "Réveillon 2027", de: "2027-01-01", ate: "2026-12-31", festa: "reveillon" },
    carn27: { nome: "Carnaval 2027", de: "2027-02-06", ate: "2027-02-10", terca: "2027-02-09", festa: "carnaval" },
    rev28: { nome: "Réveillon 2028", de: "2028-01-01", ate: "2027-12-31", festa: "reveillon" },
    carn28: { nome: "Carnaval 2028", de: "2028-02-26", ate: "2028-03-01", terca: "2028-02-29", festa: "carnaval" },
    // NATAL A BORDO (Leonardo, 11/12/2026, formulário do Minha Viagem: "não podemos descartar dezembro ainda... o Réveillon,
    // o Natal"): entra a saída que está no navio na noite de 24 para 25/12 (embarca até 24/12 e volta a partir de 25/12),
    // sem limite de dias de trabalho. Mesma conta do Réveillon, por isso "de" é 25/12 e "ate" é 24/12. ANTES: só o feriadão
    // de Natal (fe261225), que é "sem gastar férias" e em 2026 trazia só a saída de 26/12 (depois do Natal); as de 19, 20 e
    // 21/12, que passam o Natal no mar, ficavam de fora.
    nat26: { nome: "Natal 2026", de: "2026-12-25", ate: "2026-12-24", festa: "natal", temp: "2027" },
    nat27: { nome: "Natal 2027", de: "2027-12-25", ate: "2027-12-24", festa: "natal", temp: "2028" },
  };
  // SEM GASTAR FÉRIAS (Leonardo, 23/11/2026: "cruzeiros em finais de semana e feriados... quando as pessoas não têm férias
  // para tirar... feriados segunda, terça, quinta e sexta. Sábados também. Só não faz diferença alguma quando o feriado é
  // quarta ou domingo"). Feriados nacionais (Carnaval e 1º/01 contam como folga, mas têm os botões próprios). Feriadão =
  // os dias de folga em volta do feriado: seg = sáb a seg; ter = sáb a ter (emenda a segunda); qui = qui a dom (emenda a
  // sexta); sex = sex a dom; sáb = sáb e dom. Entra a saída que pega algum dia do feriadão e faz faltar no máximo 2 dias
  // de trabalho (dia útil do embarque até o da volta, os dois contados). "Fins de semana" (fds) = toda saída da temporada
  // com no máximo 2 dias de trabalho (na prática, as de 3 noites que saem quinta, sexta ou sábado). ANTES: só Réveillon e
  // Carnaval.
  var FERIADOS = {
    "2026-04-03": "Páscoa", "2026-04-21": "Tiradentes", "2026-05-01": "Dia do Trabalho", "2026-06-04": "Corpus Christi",
    "2026-09-07": "Independência", "2026-10-12": "Nossa Senhora Aparecida", "2026-11-02": "Finados",
    "2026-11-15": "Proclamação da República", "2026-11-20": "Consciência Negra", "2026-12-25": "Natal",
    "2027-01-01": "", "2027-02-08": "", "2027-02-09": "", "2027-03-26": "Páscoa", "2027-04-21": "Tiradentes",
    "2027-05-01": "Dia do Trabalho", "2027-05-27": "Corpus Christi", "2027-09-07": "Independência",
    "2027-10-12": "Nossa Senhora Aparecida", "2027-11-02": "Finados", "2027-11-15": "Proclamação da República",
    "2027-11-20": "Consciência Negra", "2027-12-25": "Natal",
    "2028-01-01": "", "2028-02-28": "", "2028-02-29": "", "2028-04-14": "Páscoa", "2028-04-21": "Tiradentes",
    "2028-05-01": "Dia do Trabalho", "2028-06-15": "Corpus Christi",
  };
  var MAX_DIAS_TRABALHO = 2;
  function diaSemana(iso) { return new Date(iso + "T12:00:00Z").getUTCDay(); }
  // Dias de trabalho que a saída faz faltar: seg a sex, sem feriado, do embarque à volta.
  function diasDeTrabalho(s) {
    var n = 0, fim = addDias(s.embarque, s.noites);
    for (var d = s.embarque; d <= fim; d = addDias(d, 1)) { var w = diaSemana(d); if (w > 0 && w < 6 && !(d in FERIADOS)) n++; }
    return n;
  }
  var JANELA_FERIADO = { 1: [-2, 0], 2: [-3, 0], 4: [0, 3], 5: [0, 2], 6: [0, 1] };   // dia da semana: [início, fim]
  var DIA_CURTO = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  // SEM O FERIADÃO DE NATAL 2026 (Leonardo, 18/12/2026: "Vamos retirar"): o botão "Feriadão de Natal" (fe261225, sem
  // gastar férias) só tinha o MSC Divina de 26/12, esgotado, e no resumo da pesquisa saía "Natal 2026", o mesmo nome do
  // botão do Natal a bordo (nat26, que tem saídas). O 25/12 continua feriado na conta dos dias de trabalho; link antigo
  // com fe261225 abre o nat26 (ANTIGOS). ANTES: havia os dois botões de Natal em 2026.
  // E O DE 2027 (Leonardo, 18/12/2026: "Sim, pode tirar, deixa só Natal"): fe271225 também sai; link antigo abre o nat27.
  var SEM_FERIADAO = { "2026-12-25": 1, "2027-12-25": 1 };
  Object.keys(FERIADOS).forEach(function (d) {
    var j = JANELA_FERIADO[diaSemana(d)];
    if (!FERIADOS[d] || !j || SEM_FERIADAO[d]) return;
    var a = +d.slice(0, 4), m = +d.slice(5, 7);
    CARNAVAL["fe" + d.slice(2, 4) + d.slice(5, 7) + d.slice(8, 10)] = { nome: FERIADOS[d] + " " + a,
      curto: FERIADOS[d] === "Natal" ? "Feriadão de Natal" : FERIADOS[d],   // 11/12/2026: não repetir o botão "Natal" (nat26)
      dia: DIA_CURTO[diaSemana(d)] + " " + d.slice(8, 10) + "/" + d.slice(5, 7), de: addDias(d, j[0]), ate: addDias(d, j[1]),
      festa: "feriado", folga: true, temp: String(m >= 7 ? a + 1 : a) };
  });
  [2027, 2028].forEach(function (a) {
    CARNAVAL["fds" + String(a).slice(2)] = { nome: "Fins de semana " + (a - 2001) + "/" + String(a).slice(2), curto: "Fins de semana",
      de: (a - 1) + "-07-01", ate: a + "-06-30", festa: "fds", folga: true, temp: String(a) };
  });
  // ÚLTIMA HORA (Leonardo, 18/12/2026: "montar para mim um plano para vender isso [...] E colocar no site"; "Pode começar"):
  // período "uh" = as saídas marcadas com "uh" no precos.json (gerar_dados.py ultima_hora: embarque em 7 a 45 dias e uma
  // cabine 10%+ abaixo do maior preço dos últimos 21 dias). Não tem temporada nem janela de datas; no link vai como "uh".
  var ULTIMA = "uh";
  // PROMOÇÕES (Leonardo, 21/12/2026: "vamos criar uma pesquisa diferente de promoções"; "Talvez precise entrar nas pesquisas
  // salvas, porque tem clientes que querem só as promoções"): cartão Promoções com Bebidas grátis (dr1), Bebidas premium grátis
  // (dr2), Crédito a bordo (cr1) e Última hora (uh). Os códigos vão no período (p), junto com as datas: assim o link, o Salvar,
  // os campos mv_* do Entur e o aviso de queda levam a promoção sem campo novo. CRUZA com as datas (Bebidas grátis + janeiro =
  // só janeiro com bebida grátis); duas promoções = qualquer uma das duas. No link e no Entur a Última hora vai como "fn1" (a
  // trava do fluxo 1424 só aceita estas letras); "uh" continua abrindo (link já divulgado). 3º e 4º hóspede grátis ficou fora:
  // conferido no Visual Tour em 21/12, o Costa Diadema 07/02/2027 cobra o 3º hóspede (cabine 12.592 com 2, 16.917 com 3).
  // ANTES: Última hora era uma data do Quando (valia sozinha) e Bebidas grátis um botão do cartão Bebidas, que não ficava salvo.
  var PROMOS = { uh: { nome: "Última hora" }, dr1: { nome: "Bebidas básicas grátis", b: "basico" },   // nome com "básicas" (Leonardo 21/12/2026: "acho que troca"; ANTES "Bebidas grátis")
    dr2: { nome: "Bebidas premium grátis", b: "premium" }, cr1: { nome: "Crédito a bordo" }, cu1: { nome: "Com cupom" }, pv1: { nome: "Pré-venda 27/28" } };
  // COM CUPOM (Leonardo, 22/12/2026: "faz a faixa com o botão 'Com cupom'"): cu1 = saídas em que o cupom de agência do dia
  // (hoje NATAL20, ocup[N].cup) baixa o preço de uma cabine da pesquisa. No link e no Entur vai como "cr2" (a trava do fluxo
  // 1424 só aceita dr, cr e fn no início), como a Última hora vai como fn1. Cupom acaba = botão e faixa somem sozinhos.
  // PRÉ-VENDA 27/28 DA COSTA (Leonardo, 30/12/2026, tarefa 862: "Tá seguindo como foi da MSC nos 20% do cupom?"; "Sim, pode fazer"):
  // pv1 = o mesmo padrão do cupom, nas 5 partes. No link e no Entur vai como "cr3". Regras em PREVENDA, mais abaixo.
  var ORDEM_PROMO = ["dr1", "dr2", "cr1", "cu1", "pv1", "uh"];
  var PROMO_LINK = { uh: "fn1", cu1: "cr2", pv1: "cr3" }, PROMO_LIDO = { fn1: "uh", cr2: "cu1", cr3: "pv1" };
  function ePromo(x) { return !!PROMOS[x]; }
  function promosDe(f) { return lerPeriodo(f && f.p).filter(ePromo); }
  function semPromos(ps) { return ps.filter(function (x) { return !ePromo(x); }); }
  var ANTIGOS = { nd26: "m2611.m2612", jf27: "m2701.m2702", ma27: "m2703.m2704",   // códigos do Lead Ads
    fe261225: "nat26", fe271225: "nat27" };   // feriadões de Natal retirados (18/12/2026): só o botão Natal
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function mesDe(iso) { return "m" + iso.slice(2, 4) + iso.slice(5, 7); }
  function nomeMes(m) { return MESES[+m.slice(3, 5) - 1] + " 20" + m.slice(1, 3); }
  function chaveOrdem(x) { return ePromo(x) ? "~" + ORDEM_PROMO.indexOf(x) : CARNAVAL[x] ? CARNAVAL[x].de.slice(2, 4) + CARNAVAL[x].de.slice(5, 7) + "z" : /^t/.test(x) ? x.slice(1) + "00" : x.slice(1); }
  // Temporada inteira como período (Leonardo, 21/11/2026, 6ª rodada: "todas as datas... vai ter que ser todas as datas da
  // temporada escolhida"): t27 = temporada 26/27 (jul/2026 a jun/2027). No link e no Salvar vai como os 12 meses dela
  // (m2607...m2706), que passam na trava de formato do fluxo 1424 do Entur; ao ler, os 12 meses juntos voltam a ser t27.
  // ANTES: "Todas as datas" = as duas temporadas juntas.
  function mesesDaTemporada(t) {
    var a = +t.slice(1), r = [];
    for (var i = 0; i < 12; i++) { var m = 7 + i, y = m > 12 ? a : a - 1; m = m > 12 ? m - 12 : m; r.push("m" + y + (m < 10 ? "0" : "") + m); }
    return r;
  }
  // "m2611.carn27" -> ["m2611", "carn27"] (ordenado, sem repetir, só códigos válidos); vazio = todas as datas
  function lerPeriodo(v) {
    v = String(v || "").trim().toLowerCase();
    if (ANTIGOS[v]) v = ANTIGOS[v];
    var ok = {};
    v.split(".").forEach(function (x) {
      x = PROMO_LIDO[x] || x;
      if (/^m\d\d(0[1-9]|1[0-2])$/.test(x) || /^t\d\d$/.test(x) || CARNAVAL[x] || ePromo(x)) ok[x] = 1;
    });
    Object.keys(ok).forEach(function (x) {
      if (!/^m/.test(x)) return;
      var t = "t" + temporada(x).slice(2), ms = mesesDaTemporada(t);
      if (ms.every(function (m) { return ok[m]; })) { ms.forEach(function (m) { delete ok[m]; }); ok[t] = 1; }
    });
    // temporada marcada = ela inteira: os meses e o Carnaval dela não somam nada
    Object.keys(ok).forEach(function (x) { if (/^t/.test(x)) Object.keys(ok).forEach(function (y) { if (y !== x && temporada(y) === temporada(x) && !(CARNAVAL[y] && CARNAVAL[y].festa === "fds")) delete ok[y]; }); });
    return Object.keys(ok).sort(function (a, b) { return chaveOrdem(a) < chaveOrdem(b) ? -1 : 1; });
  }
  // Período para o link e o Entur: a temporada vira os 12 meses dela.
  function periodoLink(v) {
    var r = [];
    lerPeriodo(v).forEach(function (x) { r = r.concat(/^t/.test(x) ? mesesDaTemporada(x) : [PROMO_LINK[x] || x]); });
    return r.join(".") || "todas";
  }
  function lerData(v) {
    v = String(v || "").replace(/\D/g, "");
    if (!/^20\d{6}$/.test(v)) return "";
    var iso = v.slice(0, 4) + "-" + v.slice(4, 6) + "-" + v.slice(6, 8), d = new Date(iso + "T12:00:00Z");
    return !isNaN(d) && d.toISOString().slice(0, 10) === iso ? iso : "";
  }
  // Yacht Club à parte (Leonardo, 09/12/2026: "Vamos ver os preços do Yacht Club também... eu vou querer vender mais Yacht Club").
  // Só as saídas MSC com Yacht Club têm "yc" no precos.json. ANTES: 4 tipos, com o Yacht Club dentro de Suíte.
  // YACHT CLUB NO FILTRO (Leonardo, 11/12/2026: "sim", e "tem que cuidar para quando for Costa... que não tem Yacht Club"):
  // o k do link ganhou "yc" e "Suíte" traz só a suíte. ANTES (09/12): o filtro tinha 4 tipos e "Suíte" trazia Suíte e Yacht
  // Club juntos. A Costa não tem Yacht Club: a saída que não tem NENHUM dos tipos marcados sai da lista (não vira
  // "sem o preço de hoje"); no painel, a Costa apaga o botão Yacht Club (index.html; temáticos vendem desde 14/12/2026). Trava do Entur:
  // minhaviagem/trava_cabine.json (31 valores). "Qualquer uma" = os 5.
  // YACHT CLUB SÓ COM SUÍTE E VARANDA (Leonardo, 16/12/2026: "quando a pessoa seleciona Yacht Club na pesquisa, pode selecionar
  // só... suíte e varanda... Não vai dar para selecionar interna com vista e o Yacht Club. Porque são categorias totalmente
  // diferentes"; "fiquem sempre no máximo 4 preços para cada saída"): "Qualquer uma" = Interna, Externa, Varanda e Suíte; o
  // Yacht Club entra só marcado, e vira 2 preços (yc e yc2, as 2 categorias mais baratas). Link ou pesquisa salva antiga com
  // Yacht Club junto de Interna ou Externa fica sem o Yacht Club (a pesquisa continua valendo). ANTES (09 a 15/12): "Qualquer
  // uma" = os 5 tipos e o card chegava a 5 preços.
  var CABINES = ["int", "ext", "var", "sui", "yc", "yc2"];
  var FILTRO = ["int", "ext", "var", "sui", "yc"];
  var TODAS = ["int", "ext", "var", "sui"];
  var NOME_CABINE = { int: "Interna", ext: "Externa", var: "Varanda", sui: "Suíte", yc: "Yacht Club", yc2: "Yacht Club" };
  // Nomes dos pacotes na tela, iguais na MSC e na Costa (Leonardo, 17/12/2026: "Easy" e "Básico" não dizem nada para
  // quem não conhece cruzeiro; aprovou "Sem álcool / Com álcool / Álcool premium"; no mesmo dia pediu "alcoólico básico e alcoólico premium"). O nome oficial (Easy, My Drinks...)
  // fica nos dados e nas mensagens para o Leonardo. ANTES: "pacote básico/premium" no topo e o nome oficial no histórico.
  var NOME_PACOTE = { soft: "Sem álcool", basico: "Alcoólico básico", premium: "Alcoólico premium" };
  var ROTULO_OFICIAL = { "Não Alcoólico": "Sem álcool", "My Soft Drinks": "Sem álcool", "Easy": "Alcoólico básico", "My Drinks": "Alcoólico básico",
    "Premium Extra": "Alcoólico premium", "My Drinks Plus": "Alcoólico premium" };
  function rotulo(nome) { return ROTULO_OFICIAL[nome] || nome; }
  function minusc(t) { return t ? t.charAt(0).toLowerCase() + t.slice(1) : t; }
  // "alcoólico básico (Easy)": para as mensagens que chegam ao Leonardo, que precisa do nome oficial.
  function rotuloOficial(nome) { var r = rotulo(nome); return r === nome ? nome : minusc(r) + " (" + nome + ")"; }
  var NOME_NIVEL = { sem: "sem pacote de bebidas", soft: "pacote sem álcool", basico: "pacote alcoólico básico", premium: "pacote alcoólico premium" };

  // Cabine com mais de uma escolha (Leonardo, 21/11/2026: "na pesquisa vai ter a possibilidade de selecionar mais de uma";
  // "só vai aparecer as quatro se eles falarem qualquer uma"): k = "todas" (qualquer uma) ou tipos separados por ponto,
  // na ordem int, ext, var, sui, yc ("int.var"). As 5 marcadas = todas. ANTES: um tipo só (int, ext, var ou todas), sem suíte.
  function lerCabines(v) {
    var ok = {};
    String(v == null ? "" : v).trim().toLowerCase().split(".").forEach(function (x) { if (FILTRO.indexOf(x) >= 0) ok[x] = 1; });
    if (ok.yc && (ok.int || ok.ext)) delete ok.yc;   // Yacht Club não vai com Interna nem Externa (16/12/2026)
    var r = FILTRO.filter(function (c) { return ok[c]; });
    return !r.length || r.join(".") === TODAS.join(".") ? "todas" : r.join(".");
  }
  // Os tipos da pesquisa: "todas" = os 5 (o card tira o Yacht Club da saída que não tem).
  function cabinesDe(k) {
    var x = lerCabines(k);
    if (x === "todas") return TODAS.slice();
    var r = [];
    x.split(".").forEach(function (c) { r.push(c); if (c === "yc") r.push("yc2"); });   // Yacht Club = as 2 categorias
    return r;
  }
  // Só o Yacht Club marcado e a saída nunca teve Yacht Club (Costa, temático, MSC sem Yacht Club) = fora da lista (11/12/2026).
  // Com outra cabine marcada vale o de antes: a que não foi lida vai para "sem o preço de hoje".
  function temTipo(s, k) {
    if (cabinesDe(k).some(function (c) { return c !== "yc" && c !== "yc2"; })) return true;
    var o = s.ocup || {};
    return Object.keys(o).some(function (a) { return o[a] && o[a].cab && ("yc" in o[a].cab); });
  }
  // Só o Yacht Club marcado (o aviso "Yacht Club é exclusivo da MSC" aparece com a companhia Todas).
  function soYachtClub(k) { return lerCabines(k) === "yc"; }
  // Companhia sem Yacht Club (Costa e temáticos): tira o "yc" da pesquisa; nada sobrou = qualquer uma.
  function semYachtClub(k) {
    var x = lerCabines(k);
    return x === "todas" ? x : lerCabines(x.split(".").filter(function (c) { return c !== "yc"; }).join("."));
  }
  // COMPANHIA NO LINK E NO SALVAR (Leonardo, 30/12/2026, tarefa 857: "Aprovo as duas"): código da companhia, com os temáticos depois do ponto.
  var CIA_LINK = { msc: "MSC", costa: "Costa", tematico: "Temático", "temático": "Temático", "msc.tematico": "MSC+Temático", "costa.tematico": "Costa+Temático",
    "todas.tematico": "todas+Temático" };
  function codigoCia(cia) { return Object.keys(CIA_LINK).filter(function (k) { return CIA_LINK[k] === cia; })[0] || "todas"; }
  function lerPesquisa(busca) {
    var q = {};
    String(busca || "").replace(/^\?/, "").split("&").forEach(function (par) {
      if (!par) return;
      var i = par.indexOf("="), k = i < 0 ? par : par.slice(0, i), v = i < 0 ? "" : par.slice(i + 1);
      try { k = decodeURIComponent(k); v = decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) { return; }
      q[k] = v;
    });
    var r = {};
    Object.keys(LISTAS).forEach(function (k) {
      var v = String(q[k] == null ? "" : q[k]).trim().toLowerCase();
      r[k] = LISTAS[k].indexOf(v) >= 0 ? v : PADRAO[k];
    });
    r.k = lerCabines(q.k);
    r.i = lerIdades(q.i, r.c);
    r.p = lerPeriodo(q.p).join(".") || "todas";
    r.b = comPacoteDaPromo(r).b;   // a promoção de bebida do link manda no pacote: básicas = básico, premium = premium (23/12/2026)
    r.de = lerData(q.de);
    r.ate = lerData(q.ate);
    if (r.de && r.ate && r.ate < r.de) { var x = r.de; r.de = r.ate; r.ate = x; }
    // código do contato: só letras, números, _ e -; "{{contact.id}}" que não foi trocado pelo Entur = sem código
    var id = String(q.id || "");
    r.id = /^[A-Za-z0-9_-]{1,40}$/.test(id) ? id : "";
    // WhatsApp do contato no link (w), para o Salvar achar o contato no CRM sem pedir nada (Leonardo, 21/11/2026: "O
    // WhatsApp não pode virar um parâmetro?"; o webhook do Entur só acha o contato por e-mail ou telefone, não pelo
    // código). Aceita "+55 11 90000-0000", "5511900000000" etc.; inválido ou "{{...}}" não trocado = vazio.
    // ANTES: o link não levava dado pessoal e o Salvar pedia o WhatsApp.
    r.w = conferirWhats(String(q.w || "").replace(/^\{\{.*\}\}$/, "")).num;
    // Companhia no link (Leonardo, 18/12/2026, TAREFAS 593: "Se ele pedir temático, daí cotar e liberar o site para mostrar
    // também os temáticos"): cia=tematico abre já em "Temáticos"; cia=msc / cia=costa numa só; outra coisa ou sem cia =
    // "todas" (o botão "MSC e Costa", padrão). ANTES: a companhia não ia no link e a página sempre abria em "Todas", com os
    // temáticos misturados. Desde 30/12/2026 (tarefa 857) entra na pesquisa salva e no linkPesquisa; até então ficava de fora,
    // e quem salvava só Costa podia ser avisado de queda da MSC.
    var cl = String(q.cia || "").trim().toLowerCase();
    r.cia = Object.keys(CIA_LINK).indexOf(cl) >= 0 ? CIA_LINK[cl] : "todas";
    return r;
  }

  function addDias(iso, n) { var d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function volta(s) { return addDias(s.embarque, s.noites); }
  // TRAVESSIAS (Leonardo, 29/12/2026, tarefa 834: "Pode ser saindo de Santos ou chegando a Santos"): só ida entre Santos e outro porto
  // (s.trav = "s" sai de Santos, "c" chega a Santos). Nunca se misturam com as de ida e volta: "Todas" segue só com estas.
  function eTrav(t) { return t === "tv" || t === "ts" || t === "tc"; }
  // As saídas de que a escolha de Noites fala: só as travessias, ou só as de ida e volta (meses, contagens e calendário do painel).
  function grupo(saidas, t) { return (saidas || []).filter(function (s) { return eTrav(t) ? doTipo(s, t) : !s.trav; }); }
  // "de Santos a Barcelona"; "" nas de ida e volta.
  function trecho(s) { return !s || !s.trav ? "" : s.trav === "s" ? "de Santos a " + s.porto : "de " + s.porto + " a Santos"; }
  // Junta o dados/travessias.json ao precos.json. De outro dia, o cupom não vale (pode ter acabado) e o card diz "Preço de dd/mm";
  // mais de 3 dias sem leitura nova = as travessias saem do site. Sem o arquivo = a página de sempre.
  function juntarTravessias(precos, tr) {
    if (!precos || !tr || !tr.saidas || !tr.leitura || (new Date(precos.leitura) - new Date(tr.leitura)) / 864e5 > 3) return precos;
    var igual = tr.leitura === precos.leitura;
    return Object.assign({}, precos, { saidas: precos.saidas.concat(tr.saidas.filter(function (s) { return s.trav && s.viagem; }).map(function (s) {
      if (igual) return s;
      var oc = {};
      Object.keys(s.ocup || {}).forEach(function (a) { oc[a] = Object.assign({}, s.ocup[a]); delete oc[a].cup; });
      return Object.assign({}, s, { ocup: oc });
    })) });
  }
  // Um cartão por travessia: a mesma viagem é vendida com até 5 portos. Fica o porto escolhido (f.portos[viagem] = id) ou o mais em
  // conta; "portos" leva todos os que têm preço, na ordem da viagem. f.cadaPorto = cada porto à parte (aviso de queda).
  function umPorViagem(r, f) {
    var g = {};
    ["lista", "esgotadas", "semPreco"].forEach(function (k) {
      r[k].forEach(function (s) { if (s.viagem) { var x = g[s.viagem] || (g[s.viagem] = { lista: [], esgotadas: [], semPreco: [] }); x[k].push(s); } });
    });
    Object.keys(g).forEach(function (v) {
      var x = g[v], id = (f.portos || {})[v], com = x.lista.slice().sort(function (a, b) { return precoOrdem(a, f) - precoOrdem(b, f) || a.noites - b.noites; });
      x.lugar = com[0] ? { v: precoOrdem(com[0], f), embarque: com[0].embarque } : null;   // trocar o porto não tira o cartão do lugar na lista
      x.fica = com.filter(function (s) { return s.id === id; })[0] || com[0] || x.esgotadas[0] || x.semPreco[0];
      x.portos = com.sort(function (a, b) { return a.noites - b.noites; }).map(function (s) { return { id: s.id, porto: s.porto, noites: s.noites, v: precoOrdem(s, f) }; });
    });
    var um = function (l) {
      return l.filter(function (s) { return !s.viagem || g[s.viagem].fica === s; }).map(function (s) { return s.viagem ? Object.assign({}, s, { portos: g[s.viagem].portos, lugar: g[s.viagem].lugar }) : s; });
    };
    return { lista: um(r.lista), esgotadas: um(r.esgotadas), semPreco: um(r.semPreco) };
  }
  function doTipo(s, t) { if (eTrav(t)) return !!s.trav && (t === "tv" || s.trav === t.charAt(1)); return !s.trav && doDuracao(s, t); }
  function doDuracao(s, t) { return t === "mini" ? s.noites <= 4 : t === "longo" ? s.noites >= 5 : true; }
  // Datas do cliente valem sobre os meses e contam só o EMBARQUE: embarca entre "de" e "ate" (Leonardo, 22/11/2026:
  // "posso colocar qualquer coisa, 2 a 3, 2 a 7, ela não acha essa"; "Sim, pelo embarque"; caso Virtuosa 02/01, 7 noites).
  // ANTES: a viagem inteira dentro (volta até "ate"), e "02/01 a 02/01" não achava nenhuma saída.
  // Sem datas: embarque num dos meses marcados, ou a bordo na terça do Carnaval marcado. Nada marcado = todas.
  function noPeriodo(s, f) {
    if (typeof f === "string") f = { p: f };
    // ÚLTIMA HORA MANDA NO QUANDO (Leonardo, 21/12/2026: "Pode fazer assim, com o Quando encolhido"): com ela marcada as datas
    // não contam (são sempre os próximos 30 dias). ANTES (só 21/12): cruzava com o mês e Mar 27 + Última hora dava zero.
    if (lerPeriodo(f.p).indexOf(ULTIMA) >= 0) return true;
    // Só a 1ª data = só as saídas que embarcam nesse dia (Leonardo, 22/11/2026, "sim": padrão dos calendários de intervalo;
    // ANTES: "a partir de" essa data, e o Virtuosa 02/01 vinha no meio de todas as seguintes).
    if (f.de && !f.ate) return s.embarque === f.de;
    if (f.de || f.ate) return (!f.de || s.embarque >= f.de) && (!f.ate || s.embarque <= f.ate);
    var ps = semPromos(lerPeriodo(f.p));   // promoção não é data: filtrar confere (21/12/2026)
    if (!ps.length) return true;
    function cabe(x) {
      var c = CARNAVAL[x];
      if (c && c.terca) return s.embarque <= c.terca && volta(s) > c.terca;
      if (c && c.folga) return s.embarque <= c.ate && volta(s) >= c.de && diasDeTrabalho(s) <= MAX_DIAS_TRABALHO;
      return c ? (s.embarque <= c.ate && volta(s) >= c.de) : /^t/.test(x) ? temporada(mesDe(s.embarque)) === temporada(x) : mesDe(s.embarque) === x;
    }
    // Fins de semana + mês (Leonardo, 17/12/2026): "deve mostrar somente finais de semana daquele mês ou dos meses
    // selecionados. Se selecionar só final de semana, mostra todos". ANTES: somava (todos os fins de semana + o mês inteiro).
    var fds = ps.filter(eFds), meses = ps.filter(function (x) { return /^[mt]/.test(x); });
    if (fds.length && meses.length) {
      var outros = ps.filter(function (x) { return !eFds(x) && !/^[mt]/.test(x); });
      return (fds.some(cabe) && meses.some(cabe)) || outros.some(cabe);
    }
    return ps.some(cabe);
  }
  function eFds(x) { return !!CARNAVAL[x] && CARNAVAL[x].festa === "fds"; }
  // Janela do período pedido (para achar as saídas mais próximas): [de, ate] ou null.
  function janela(f) {
    if (f.de || f.ate) return [f.de || f.ate, f.ate || f.de];
    var ps = semPromos(lerPeriodo(f.p));
    if (!ps.length) return null;
    var ds = [], as = [];
    if (ps.some(eFds) && ps.some(function (x) { return /^[mt]/.test(x); })) ps = ps.filter(function (x) { return !eFds(x); });   // fds + mês: a janela é a do mês
    ps.forEach(function (x) {
      var c = CARNAVAL[x];
      if (c) { ds.push(c.de < c.ate ? c.de : c.ate); as.push(c.de < c.ate ? c.ate : c.de); return; }
      if (/^t/.test(x)) { var y = 2000 + +x.slice(1); ds.push((y - 1) + "-07-01"); as.push(y + "-06-30"); return; }
      var a = "20" + x.slice(1, 3), m = x.slice(3, 5), fim = new Date(Date.UTC(+a, +m, 0)).toISOString().slice(0, 10);
      ds.push(a + "-" + m + "-01"); as.push(fim);
    });
    if (!ds.length) return null;   // só Última hora: sem janela de datas
    return [ds.sort()[0], as.sort()[as.length - 1]];
  }
  // Meses com saída (para os botões do Quando), em ordem.
  function mesesComSaida(saidas, hoje) {
    var m = {};
    saidas.forEach(function (s) { if (s.embarque > hoje) m[mesDe(s.embarque)] = 1; });
    return Object.keys(m).sort();
  }

  // Pacote por adulto da saída no nível pedido (MSC ou Costa já vêm certos do arquivo). Sem pacote = 0.
  // Idade de cada criança no embarque (Leonardo, 21/11/2026, "Fazer o B"): "5.12" = uma de 5 e outra de 12 anos; "x" = idade
  // não marcada; 0 = menos de 1 ano. Sempre uma por criança (c). ANTES: a página só sabia quantas crianças, não as idades.
  function lerIdades(v, c) {
    var xs = String(v == null ? "" : v).split("."), n = parseInt(c, 10) || 0, r = [];
    for (var k = 0; k < n; k++) { var x = String(xs[k] == null ? "" : xs[k]).trim(); r.push(/^(\d|1[0-7])$/.test(x) ? String(+x) : "x"); }
    return r.join(".");
  }
  // Crianças que pagam pacote de bebidas: 2 anos ou mais; sem idade marcada conta (22/11/2026). Até 1 ano não paga.
  function criancasPagantes(i, c) {
    var xs = lerIdades(i, c);
    return xs ? xs.split(".").filter(function (x) { return x !== "0" && x !== "1"; }).length : 0;
  }
  function nomeIdade(x) { return x === "0" ? "menos de 1 ano" : x === "1" ? "1 ano" : x + " anos"; }
  function juntar(xs) { return xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " e " + xs[xs.length - 1]; }
  // "(5 e 12 anos)", "(5 anos e a outra eu te passo)", "" sem nenhuma idade marcada.
  function textoIdades(i) {
    var xs = i ? String(i).split(".") : [], sabe = xs.filter(function (x) { return x !== "x"; }), falta = xs.length - sabe.length;
    if (!sabe.length) return "";
    var nomes = sabe.every(function (x) { return +x >= 2; }) && sabe.length > 1 ? [juntar(sabe) + " anos"] : [juntar(sabe.map(nomeIdade))];
    if (falta) nomes.push(falta === 1 ? "a outra eu te passo" : "as outras eu te passo");
    return "(" + nomes.join(" e ") + ")";
  }
  // Pessoas na conta do preço (Leonardo, 21/11/2026, "Fazer o B"): com criança, o preço conta cada criança como adulto
  // (é o valor máximo; com a idade pode sair menos). Mais de 4 na cabine = "5" (vai para o WhatsApp).
  // ANTES: o preço era só dos adultos e a criança ficava fora da conta.
  function lotacao(f) {
    if (String(f.a) === "5") return "5";
    var n = (parseInt(f.a, 10) || 0) + (parseInt(f.c, 10) || 0);
    return n > 4 ? "5" : String(n);
  }
  // Oferta do painel tocada: as pessoas são as da pesquisa de quem tocou (Leonardo, 25/12/2026). outras = não são 2 adultos: entram
  // todas as cabines da saída, porque a da oferta pode ter acabado, ou não ser a mais em conta, para elas.
  function pesquisaDaQueda(f, q, jaPesquisou) {
    var n = Object.assign({}, f, q, { ordem: f.ordem, id: f.id, w: f.w, navio: "", g: "" });
    var outras = !!jaPesquisou && (lotacao(f) !== "2" || String(f.c || "0") !== "0");
    if (outras) Object.assign(n, { a: f.a, c: f.c, i: f.i, k: "todas" });
    return { f: n, outras: outras };
  }
  function textoSemCabine(f) { var n = lotacao(f); return "Esta saída não tem mais cabine para " + n + (n === "1" ? " pessoa" : " pessoas") + ". Quer ver outras datas?"; }
  // "2 adultos e 2 crianças (5 e 12 anos)"
  function gente(f) {
    var a = String(f.a), c = String(f.c || "0");
    var t = a === "5" ? "5 ou mais adultos" : a + (a === "1" ? " adulto" : " adultos");
    if (c !== "0") { var id = textoIdades(lerIdades(f.i, c)); t += " e " + c + (c === "1" ? " criança" : " crianças") + (id ? " " + id : ""); }
    return t;
  }
  // Mensagem do botão "Valor exato com as idades" de cada saída: navio, datas, cabine, adultos e idades, para a Fila cotar
  // sem perguntar de novo. ANTES: "quero o preço exato com as idades das crianças", sem saída, cabine nem idade.
  function msgIdades(s, f, cab) {
    return "Oi, Leonardo! Vi na minha página o " + s.navio + ", de " + diaMes(s.embarque) + " a " + diaMes(volta(s)) + ", " + s.noites +
      " noites, " + (s.trav ? "travessia " + trecho(s) + ", " : "") + "cabine " + nomeCab(s, f.a, cab).toLowerCase() + ", para " + gente(f) + ". Quero o valor exato com as idades." +
      (textoIdades(lerIdades(f.i, f.c)) ? "" : (String(f.c) === "1" ? " Já te passo a idade da criança." : " Já te passo a idade de cada criança."));
  }
  // BOTÃO VERDE "Quero esta, chamar no WhatsApp" (Leonardo, 21/12/2026: "Aprovo tudo"; no botão sem o nome dele, na
  // mensagem com "Oi, Leonardo!"): depois do "Pronto, salvo!" da página e da escolha guardada na calculadora. É um extra:
  // a gravação no CRM (webhooks 53 e 54) continua igual. o = {navio, embarque (AAAA-MM-DD), noites, cabine, pessoas,
  // pacote ("com o pacote ..." ou "sem pacote de bebidas"), resumo (só o Salvar: a pesquisa em palavras)}.
  // Calculadora: "Oi, Leonardo! Quero a MSC Divina de 23/01, 3 noites, Interna, 2 adultos, com o pacote alcoólico básico. Pode garantir para mim?"
  // Salvar: "Oi, Leonardo! Salvei minha pesquisa: <resumo>. Quero o <navio> de dd/mm, N noites, <cabine>, <pessoas>. Pode garantir para mim?"
  // ANTES: não existia; depois de salvar só havia "Ver as saídas", e a calculadora voltava sozinha para a pesquisa.
  function msgQuero(o) {
    var partes = [o.navio + " de " + diaMes(o.embarque), o.noites + " noites"];
    if (o.trecho) partes.push("travessia " + o.trecho);   // o porto, que muda o preço (29/12/2026)
    if (o.cabine) partes.push(o.cabine);
    if (o.pessoas) partes.push(o.pessoas);
    if (o.pacote) partes.push(o.pacote);
    // "Quero o" nas duas (achado 4 da revisão, 21/12/2026, Leonardo: "Corrigir os 4"; ANTES: "Quero a" na calculadora)
    return "Oi, Leonardo! " + (o.resumo ? "Salvei minha pesquisa: " + o.resumo + ". " : "") + "Quero o " + partes.join(", ") + ". Pode garantir para mim?";
  }
  // A saída do botão verde do Salvar: a mais em conta da pesquisa (qualquer companhia), a de embarque mais cedo no empate.
  function saidaQuero(lista, f) {
    var ok = (lista || []).filter(function (s) { return typeof precoOrdem(s, f) === "number"; });
    ok.sort(function (x, y) { return precoOrdem(x, f) - precoOrdem(y, f) || (x.embarque < y.embarque ? -1 : x.embarque > y.embarque ? 1 : 0); });
    return ok[0] || null;
  }
  // Nome da cabine com a categoria do Yacht Club ("Yacht Club Interna"; 16/12/2026). Sem categoria (temático): "Yacht Club".
  function nomeCab(s, a, cab) {
    var o = s && (s.ocup || {})[String(a)], n = o && o.ycn && o.ycn[cab];
    return (NOME_CABINE[cab] || cab || "") + (n ? " " + n : "");
  }
  function diaMes(iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7); }

  // Mensagem do botão "Quero esta saída" (Leonardo, 21/11/2026: "tá enviando uma mensagem incompleta... não tá botando
  // pacote de bebidas, não tá colocando o preço total, tem que ter todas as informações possíveis"). ANTES: só navio,
  // datas, noites, cabine e pessoas. AGORA: navio e companhia, datas com o dia da semana, roteiro, cabine, pessoas, preço
  // por pessoa e total do cruzeiro, pacote de bebidas (valor por adulto e total), total com o pacote e o dia do preço.
  // salvaB = pacote do link ("entender" = ainda decidindo).
  function rs(n) { return "R$ " + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  // Perguntas da janela do "Quero esta saída" (Leonardo, 21/11/2026: "aparecer uma lista de perguntas que a pessoa pode
  // fazer... só clicar"; escolheu parcelar, desconto à vista e "tudo incluso", que puxa o seguro).
  // 3 perguntas (Leonardo, 21/11/2026: "se der só três perguntas, pode tirar dois"; saiu "Esse preço ainda está valendo?").
  // TEXTOS DO CUPOM E DO VOYAGERS (21/12/2026): num lugar só, para o Leonardo aprovar.
  var TEXTO_CUPOM = {
    msg: function (cod, economia) { return "Já com o cupom " + cod + " (" + economia + " a menos no total)"; },
    selo: function (cod) { return "Cupom " + cod + " aplicado"; },   // Leonardo, 21/12/2026: sem % (ANTES "Cupom NATAL20: 14% a menos", o 20 do nome confundia)
    dica: "Desconto de agência já aplicado no preço, só na tarifa do cruzeiro (não nas taxas). Vale enquanto o cupom estiver ativo."
  };
  // PRÉ-VENDA 27/28 DA COSTA (30/12/2026, tarefa 862): 30% só na tarifa do cruzeiro, de 16/12/2026 a 28/02/2027 ou 50 cabines por saída, em
  // todas as saídas 27/28 do Diadema, interna, externa e varanda (suíte fora). O desconto JÁ ESTÁ no preço lido (conferido em 30/12 nas
  // 21 saídas): aqui é só a marca, nenhuma conta muda. O preço sem ele não vem na leitura, por isso não há valor economizado. Some
  // sozinha depois do "ate", pelo dia de Brasília. O Visual Tour não diz quando as 50 cabines acabam. Costa prorrogou = mudar o "ate".
  var PREVENDA = { navio: "Costa Diadema", temporada: "2028", de: "2026-12-16", ate: "2027-02-28", cabines: ["int", "ext", "var"] };
  var TEXTO_PREVENDA = {
    msg: "Já com o desconto da pré-venda 27/28",
    selo: "Pré-venda 27/28 aplicada",
    etiqueta: "pré-venda",
    dica: "Desconto da pré-venda já aplicado no preço, só na tarifa do cruzeiro (não nas taxas). Vale até 28/02/2027 ou até acabarem as 50 cabines de cada saída."
  };
  function diaBrasilia() { return new Date(Date.now() - 108e5).toISOString().slice(0, 10); }
  function prevendaVale(hoje) { return (hoje || diaBrasilia()) <= PREVENDA.ate; }
  // A cabine c da saída s, para a pessoas, está na pré-venda? Só com preço, e lido quando ela já valia.
  function naPrevenda(s, a, c, hoje) {
    var o = s && (s.ocup || {})[String(a)];
    return !!o && prevendaVale(hoje) && s.cia === "Costa" && s.navio === PREVENDA.navio && !s.trav && temporada(mesDe(s.embarque)) === PREVENDA.temporada &&
      PREVENDA.cabines.indexOf(c) >= 0 && typeof (o.cab || {})[c] === "number" && !(o.dia && o.dia < PREVENDA.de);
  }
  var VOYAGERS = { botao: "Já viajei com a MSC",
    pergunta: "Já viajei com a MSC. Pode conferir se eu tenho desconto de sócio do MSC Voyagers Club nesta saída?",
    // MARCA DO CARD (Leonardo, 30/12/2026, tarefa 849: "Pode ser assim"): os textos inteiros. x = o que o voyagersNo devolve.
    marca: function (x) { return "Já viajou com a MSC? " + rs(x.menos) + " a menos"; },
    texto: function (x, cabine, pessoas) {
      var l = ["Quem já viajou com a MSC e tem cadastro no clube dela, o MSC Voyagers Club, paga menos nesta saída: " + rs(x.menos) + " a menos no total da cabine " + cabine + " para " + pessoas + ". O preço do site ainda não tem esse desconto. Viajou e nunca se cadastrou? O cadastro é grátis e ainda dá para aproveitar. Me chama que eu confiro o seu cadastro e confirmo o valor final antes da reserva."];
      if (x.cupom) l.push("Este valor já conta com o cupom " + x.cupom + ", que soma com o desconto do clube.");
      if (x.ate) l.push("Este valor é para reservas feitas até " + diaMes(x.ate) + "/" + x.ate.slice(0, 4) + ".");
      if (x.sel) l.push("Nunca viajou com a MSC? Nesta saída também tem desconto para quem faz o cadastro grátis no clube, enquanto houver vagas na promoção. Me chama que eu confiro.");
      return l;
    },
    whats: function (x, cabine) { return "Já viajei com a MSC e vi " + rs(x.menos) + " a menos na cabine " + cabine + " desta saída. Pode conferir o meu desconto do MSC Voyagers Club?"; },
    botaoNunca: "Ainda não viajei com a MSC",
    whatsNunca: "Ainda não viajei com a MSC. Pode conferir o desconto para quem faz o cadastro grátis no clube nesta saída?" };
  // 1ª pergunta trocada em 26/12/2026 (Leonardo: "Pode trocar"): o card já mostra o 12x. ANTES: "Em quantas vezes dá para parcelar?".
  var PERGUNTAS_SAIDA = ["Como funciona o pagamento? Dá para pagar no cartão ou no boleto?",
    "Esse valor já é com tudo incluso? Não tem nenhuma taxa a mais?", "Pode me ajudar a garantir esta cabine?"];
  // 16/12/2026, Leonardo: "retire o desconto a vista" e "quero uma pergunta mais tranquila, pra quem nao tem duvidas"
  // (escolheu "Pode me ajudar a garantir esta cabine?"). ANTES: 3ª pergunta "Tem desconto pagando à vista?".
  // Formato das cotações do Leonardo (Leonardo, 21/11/2026: "deixar no padrão das minhas cotações... com a pergunta
  // destacada no fim em negrito"; modelo da habilidade cotacao-krooze-360cruzeiros). ANTES: uma linha "Navio:", "Datas:"...
  // Sem a linha "12x" na mensagem; a parcela aparece no card desde 26/12/2026.
  function msgSaida(s, f, cab, salvaB, pergunta) {
    var a = String(f.a), na = Number(a), o = (s.ocup || {})[a], v = o && (cab in o.cab) ? o.cab[cab] : undefined;
    var pp = function (n) { return na > 1 ? rs(n) + " total (" + rs(n / na) + "/pessoa)" : rs(n); };
    var b = f.b, pk = pacote(s, b), beb, inc = incluso(s, a, cab);
    if (inc) { beb = "Pacote " + rotuloOficial(inc.nome) + (inc.gratis ? " grátis nesta saída" : " incluso na tarifa"); pk = null; }   // 22/11/2026: bebida já está no preço
    else if (s.bebidas === "a bordo") beb = "Bebidas vendidas a bordo";
    else if (b === "sem" || !b) beb = salvaB === "entender" ? "Ainda não decidi o pacote de bebidas" : "Sem pacote de bebidas";
    else beb = pk ? "Pacote " + rotuloOficial(pk.nome) : "Pacote " + NOME_NIVEL[b].replace(/^pacote /, "") + " (preço a confirmar)";
    var l = ["Oi, Leonardo! Quero esta saída que vi na minha página:", "",
      "🚢 " + s.navio + " | " + s.noites + " noites | " + rotaTexto(s.roteiro, s.trav),
      "📅 Embarque: " + diaMes(s.embarque) + "/" + s.embarque.slice(0, 4) + " | Desembarque: " + diaMes(volta(s)) + "/" + volta(s).slice(0, 4),
      "🥤 *" + beb + "*", "",
      "🛏️ " + nomeCab(s, a, cab) + " (" + gente(f) + ")"];
    if (typeof v !== "number") l.push("💰 " + (v === null ? "Esgotada nesta cabine" : "Preço a confirmar"));
    else if (inc && NIVEL_ORDEM[f.b] > NIVEL_ORDEM[inc.nivel]) l.push("💰 " + pp(v) + " com o pacote " + rotuloOficial(inc.nome) + " (o pacote que escolhi: preço a confirmar)");
    else if (pk && pk.v) {
      l.push("💰 Cruzeiro: " + pp(v), "🥤 Pacote: " + pp(pk.v * na), "💰 Com o pacote: " + pp(v + na * pk.v));
    } else l.push("💰 " + pp(v));
    // Cupom de agência (21/12/2026): o preço acima já é com ele; a linha diz o código e o preço sem ele, para conferir.
    if (typeof v === "number" && o && o.cupDif && o.cupDif[cab]) l.push("🏷️ " + TEXTO_CUPOM.msg(codNaCab(o, cab), rs(o.cupDif[cab])));
    if (typeof v === "number" && naPrevenda(s, a, cab)) l.push("🏷️ " + TEXTO_PREVENDA.msg);   // pré-venda da Costa (30/12/2026)
    l.push("", "✅ Taxas portuárias e de serviço já incluídas");
    if (o && o.dia) l.push("Preço de " + diaMes(o.dia));
    l.push("", "*" + (pergunta || PERGUNTAS_SAIDA[0]) + "*");   // uma pergunta só, a tocada, em negrito (Leonardo, 21/11/2026)
    return l.join("\n");
  }

  var NIVEL_ORDEM = { soft: 1, basico: 2, premium: 3 };
  // Pacote que já vem na tarifa da cabine ({nivel, nome}) ou null (22/11/2026).
  // Yacht Club sempre com o Premium Extra na tarifa (Leonardo, 14/12/2026: "o Yacht Club sempre tem bebidas premium
  // inclusas"; conferido no site da MSC). ANTES: o histórico dizia "sem bebidas" e o site somava o pacote por cima.
  var YC_INCLUSO = { nivel: "premium", nome: "Premium Extra" };
  function incluso(s, a, cab) {
    // Temático: o Yacht Club do fretamento não traz o Premium Extra; bebida comprada da produtora ou a bordo (Leonardo,
    // 14/12/2026, texto colado: "nos fretamentos, a tarifa da cabine (mesmo nas suítes do Yacht Club) costuma não incluir o
    // pacote Premium Extra"). ANTES (14/12, mesmo dia): todo Yacht Club, temático inclusive, saía "Premium Extra incluso".
    if (cab === "yc" || cab === "yc2") return s.bebidas === "a bordo" ? null : YC_INCLUSO;
    var o = (s.ocup || {})[String(a)];
    return o && o.inc && o.inc[cab] ? o.inc[cab] : null;
  }

  // EXPERIENCE DO TEMÁTICO (Leonardo, 16/12/2026: "sim"): com pacote de bebidas escolhido, a Varanda do temático vira a
  // Varanda Experience (ocup[N].exp.var, All Inclusive de bebidas no preço, selo "Bebida inclusa"); sem pacote fica a
  // Varanda comum. A Suíte do temático já vem com bebida (inc.sui) nos dados. Devolve uma cópia; s não muda.
  var EXPERIENCE = { nivel: "premium", nome: "All Inclusive" };
  function comExperience(s, b) {
    if (!s || s.bebidas !== "a bordo" || (b !== "soft" && b !== "basico" && b !== "premium")) return s;
    var ocup = {}, mudou = false;
    Object.keys(s.ocup || {}).forEach(function (a) {
      var o = s.ocup[a];
      if (!o.exp || typeof o.exp.var !== "number") { ocup[a] = o; return; }
      mudou = true;
      ocup[a] = Object.assign({}, o, { cab: Object.assign({}, o.cab, { var: o.exp.var }),
        inc: Object.assign({}, o.inc, { var: EXPERIENCE }), ycn: Object.assign({}, o.ycn, { var: "Experience" }), comExp: true });
    });
    return mudou ? Object.assign({}, s, { ocup: ocup }) : s;
  }

  // BEBIDAS GRÁTIS E TARIFA COM BEBIDA (Leonardo, 19/12/2026): ocup[N].promo = {cab: [valor, nivel]} é a tarifa que já traz o
  // pacote, vendida AO LADO da sem bebida. Com "Sem álcool" ou "Alcoólico básico" (ou o nível dela), vale o menor entre cabine +
  // pacote e essa tarifa. grátis = custa o mesmo que a cabine sem bebida: selo "Bebidas grátis", até sem pacote escolhido.
  // g = "1" (botão "Bebidas grátis"): ficam só as cabines grátis. Devolve uma cópia; s não muda. Quem já passou não passa de
  // novo (comPromo). ANTES: o site só conhecia a cabine que SÓ vende com bebida e somava o pacote por cima das outras.
  var NOME_PROMO = { MSC: { basico: "Easy", premium: "Premium Extra" }, Costa: { basico: "My Drinks", premium: "My Drinks Plus" } };
  // TARIFA COM BEBIDA MAIS BARATA QUE SERVE PARA O PACOTE (25/12/2026, tarefa 747): i = 0 sem cupom, 1 com cupom. Olha ocup[N].tar
  // (por pacote, as mesmas tarifas que a Fila cota) e, sem cupom, também a promo de sempre. Empate = o pacote melhor.
  // O PREÇO DO SITE NUNCA PODE SER DIFERENTE DO DA FILA (Leonardo, 25/12/2026): minhaviagem/conferir_com_fila.py confere todos
  // antes de publicar. ANTES: Easy e Premium com cupom saíam pela cabine + pacote avulso, mais caros que na Fila.
  function melhorTarifa(o, c, quer, i) {
    var m = null, ve = function (v, nivel) {
      if (typeof v !== "number" || NIVEL_ORDEM[nivel] < quer) return;
      if (!m || v < m.v || (v === m.v && NIVEL_ORDEM[nivel] > NIVEL_ORDEM[m.nivel])) m = { v: v, nivel: nivel };
    };
    if (!i && o.promo && o.promo[c]) ve(o.promo[c][0], o.promo[c][1]);
    if (i || quer) ["basico", "premium"].forEach(function (n) { var x = ((o.tar || {})[n] || {})[c]; if (x) ve(x[i], n); });
    return m;
  }
  // SEM ÁLCOOL COM O PREÇO DELE (Leonardo, 25/12/2026, tarefa 747: "Aprovo tudo"): b = "soft" mostra a cabine + o pacote sem álcool,
  // o mesmo que a Fila cota; as tarifas com Easy e Premium Extra saem no aviso (maisBaratosQueSoft), cada uma só se custar menos.
  // Cabine que SÓ vende com bebida segue com o preço dela. ANTES: "Sem álcool" mostrava o preço do Easy quando ele era mais barato.
  function maisBaratosQueSoft(s, a, cab) {   // s = a saída já preparada com b = "soft"
    var o = s && NOME_PROMO[s.cia] && s.bebidas !== "a bordo" && (s.ocup || {})[String(a)], out = [];
    if (!o || cab === "yc" || cab === "yc2" || typeof (o.cab || {})[cab] !== "number" || incluso(s, a, cab)) return out;
    var soft = total(s, a, cab, "soft");
    if (typeof soft !== "number") return out;
    ["basico", "premium"].forEach(function (n) {
      var pk = pacote(s, n), m = { v: pk ? o.cab[cab] + Number(a) * pk.v : Infinity, nivel: n };
      [0, 1].forEach(function (i) {
        var t = i && !(o.cup && o.cup.cab) ? null : melhorTarifa(o, cab, NIVEL_ORDEM[n], i);
        if (t && t.v <= m.v) m = t;
      });
      // Pediu o básico e o premium sai pelo mesmo ou menos: só o premium entra na lista.
      if (m.nivel === n && m.v < soft - Number(a)) out.push({ nivel: n, nome: NOME_PROMO[s.cia][n], v: m.v });
    });
    return out;
  }
  function comPromo(s, b, g) {
    if (!s || s.comPromo || !NOME_PROMO[s.cia] || (b === "soft" && !g)) return s;
    var ocup = {}, mudou = false, quer = NIVEL_ORDEM[b] || 0;
    Object.keys(s.ocup || {}).forEach(function (a) {
      var o = s.ocup[a], cab = Object.assign({}, o.cab), inc = Object.assign({}, o.inc), pk = quer ? pacote(s, b) : null, tem = false;
      Object.keys(o.cab || {}).forEach(function (c) {
        var base = o.cab[c], so = (o.inc || {})[c];
        if (typeof base !== "number" || (so && NIVEL_ORDEM[so.nivel] >= quer)) return;   // só vende com bebida: já é o preço dela
        var x = melhorTarifa(o, c, quer, 0);
        if (!x) return;
        var gratis = !so && x.v <= base + 1;
        if (quer ? !so && pk && Math.round(x.v) > Math.round(base + Number(a) * pk.v) : !gratis) return;
        cab[c] = x.v; tem = true;
        inc[c] = { nivel: x.nivel, nome: NOME_PROMO[s.cia][x.nivel], promo: true, gratis: gratis };
      });
      var n = Object.assign({}, o, { cab: cab, inc: inc });
      // Varanda grátis perto da Interna com o pacote básico: quanto a mais no total da cabine (frase do card).
      var pb = (s.pacotes || {}).basico;
      if (inc.var && inc.var.gratis && typeof o.cab.int === "number" && pb) n.difInt = Math.round(cab.var - (o.cab.int + Number(a) * pb.v));
      if (g) { Object.keys(cab).forEach(function (c) { if (!(inc[c] && inc[c].gratis)) delete cab[c]; }); mudou = true; }
      if (tem) mudou = true;
      ocup[a] = tem || g ? n : o;
    });
    return mudou ? Object.assign({}, s, { ocup: ocup, comPromo: true }) : s;
  }
  // CUPOM DE AGÊNCIA (Leonardo, 21/12/2026, "A + V2" do estudo NATAL20): ocup[N].cup = {cod, cab: {c: valor com cupom}} vem do
  // gerar_dados.py só onde o cupom baixa o preço do dia. Depois da tarifa com bebida (comPromo): cabine comum = preço com o
  // cupom; cabine que só vende com bebida = sem cupom; tarifa com bebida escolhida = volta à cabine comum com cupom + pacote só
  // se sair mais barato (no botão "Bebidas grátis", g, fica a grátis). o.cupDif = {c: quanto o total ficou mais barato}, para o
  // "de R$ X" do card, o selo e a mensagem do WhatsApp; o.cupCod = o código. Devolve uma cópia; s não muda. Cupom fora da leitura
  // do dia = não vem no arquivo e nada muda. ANTES: o site mostrava só o preço sem o cupom.
  function codNaCab(o, c) { return (o.cupCods || {})[c] || o.cupCod; }   // o código do cupom da cabine mostrada (31/12/2026)
  function comCupom(s, b, g) {
    if (!s || s.comCupom) return s;
    var ocup = {}, mudou = false, quer = NIVEL_ORDEM[b] || 0;
    Object.keys(s.ocup || {}).forEach(function (a) {
      var o = s.ocup[a];
      if (!o.cup || !o.cup.cab) { ocup[a] = o; return; }
      var cab = Object.assign({}, o.cab), inc = Object.assign({}, o.inc), dif = {}, cods = {}, tem = false, pk = quer ? pacote(s, b) : null;
      function anota(c, nivel) { var k = codDaCab(o.cup, c, nivel); if (k !== o.cup.cod) cods[c] = k; }
      // Com o cupom valem dois caminhos, o mais barato ganha (25/12/2026): a cabine com cupom + pacote avulso (o cupom não vale no
      // pacote avulso) ou a tarifa que já traz a bebida, que também tem o cupom. ANTES: só o primeiro.
      Object.keys(cab).forEach(function (c) {
        var v = o.cup.cab[c], x = inc[c], so = x && !x.promo, yc = c === "yc" || c === "yc2", extra = quer && pk ? Number(a) * pk.v : 0;
        if (typeof cab[c] !== "number") return;
        // Yacht Club (25/12/2026): o cupom da mesma categoria; a bebida já está na tarifa, o pacote não entra na conta.
        if (yc) {
          if (typeof v === "number" && !g && v < cab[c] - 0.5) { dif[c] = Math.round(cab[c] - v); cab[c] = v; tem = true; anota(c); }
          return;
        }
        var hoje = x ? (NIVEL_ORDEM[x.nivel] >= quer ? cab[c] : Infinity) : quer && !pk ? Infinity : cab[c] + extra;
        var a1 = typeof v === "number" && !so && !g && (!quer || pk) ? v + extra : Infinity;
        var t = melhorTarifa(o, c, quer, 1), gratis = !!t && !so && typeof v === "number" && t.v <= v + 1;
        if (t && !gratis && (g || (!quer && !so))) t = null;
        if (b === "soft" && !g && !so) t = null;   // Sem álcool: o preço dele (25/12/2026)
        var a2 = t ? t.v : Infinity, por = Math.min(a1, a2);
        if (por >= hoje - 0.5) return;
        if (hoje !== Infinity) dif[c] = Math.round(hoje - por);
        tem = true;
        if (a2 <= a1) { cab[c] = t.v; inc[c] = { nivel: t.nivel, nome: NOME_PROMO[s.cia][t.nivel], promo: !so, gratis: gratis }; anota(c, t.nivel); }
        else { cab[c] = v; delete inc[c]; anota(c); }
      });
      if (!tem) { ocup[a] = o; return; }
      mudou = true;
      ocup[a] = Object.assign({}, o, { cab: cab, inc: inc, cupDif: dif, cupCod: o.cup.cod }, Object.keys(cods).length ? { cupCods: cods } : {});
    });
    return mudou ? Object.assign({}, s, { ocup: ocup, comCupom: true }) : s;
  }
  // A saída como a pesquisa mostra: Experience do temático, tarifa com bebida e cupom de agência. Toda tela passa por aqui.
  function preparar(s, f) { var g = f.g || (temBebidaGratis(f) ? "1" : ""); return comCupom(comPromo(comExperience(s, f.b), f.b, g), f.b, g); }
  function temBebidaGratis(f) { var pr = promosDe(f); return pr.indexOf("dr1") >= 0 || pr.indexOf("dr2") >= 0; }
  // Pacote que a promoção de bebida pede: Bebidas básicas grátis = sempre o básico; só premium grátis = premium. ANTES (21/12 a
  // 23/12/2026): as básicas mantinham o premium do painel e o botão dizia "0 saídas" com 63 em 27/28 (Leonardo, 23/12/2026).
  function comPacoteDaPromo(f) {
    var pr = promosDe(f);
    if (pr.indexOf("dr2") >= 0 && pr.indexOf("dr1") < 0 && f.b !== "premium") return Object.assign({}, f, { b: "premium" });
    if (pr.indexOf("dr1") >= 0 && f.b !== "basico") return Object.assign({}, f, { b: "basico" });
    return f;
  }
  // Pacote escolhido na calculadora (revisão de 23/12/2026): a promoção de bebida que pede outro pacote sai do período, como no
  // painel. ANTES: com "Bebidas básicas grátis" na pesquisa, escolher premium salvava básico.
  function trocarPacote(f, b) {
    var ps = lerPeriodo(f.p).filter(function (x) { return !PROMOS[x] || !PROMOS[x].b || PROMOS[x].b === b; });
    return Object.assign({}, f, { b: b, p: ps.join(".") || "todas" });
  }
  // Crédito a bordo numa das cabines da pesquisa, com preço (ocup[N].ob do gerar_dados.py).
  function temCredito(s, f) {
    var o = (s.ocup || {})[lotacao(f)];
    return !!o && !!o.ob && cabinesDe(f.k).some(function (c) { return o.ob[c] && typeof o.cab[c] === "number"; });
  }
  // Cupom de agência numa das cabines da pesquisa (cupDif do comCupom: a saída já passou pelo preparar).
  function temCupom(s, f) {
    var o = (s.ocup || {})[lotacao(f)];
    return !!o && !!o.cupDif && cabinesDe(f.k).some(function (c) { return o.cupDif[c] > 0; });
  }
  // Pré-venda da Costa numa das cabines da pesquisa (30/12/2026).
  function temPrevenda(s, f, hoje) { return cabinesDe(f.k).some(function (c) { return naPrevenda(s, lotacao(f), c, hoje); }); }
  // Faixa do topo (22/12/2026): o código do cupom do dia e em quantas saídas da pesquisa g ele baixa o preço (g = a pesquisa
  // do painel com o período da faixa, ex. "t27.cu1": o mesmo número que a lista mostra ao tocar). Sem cupom = null e a faixa some.
  // VALIDADE DO CUPOM (Leonardo, 29/12/2026: "Sempre colocar essa observação de até quando vai, quando tiver cupom"): o Visual Tour não
  // manda a data; cupom novo ou prorrogado = pôr aqui o último dia, dito pelo Leonardo. Sem data ou já vencida = "" (nunca mostrar data errada).
  var CUPOM_ATE = { NATAL20: "2027-01-04" };
  function validadeCupom(cod, hoje) {
    var d = CUPOM_ATE[String(cod || "").toUpperCase()];
    return d && !(hoje > d) ? "válido até " + d.slice(8) + "/" + d.slice(5, 7) : "";
  }
  // CUPOM VENCIDO SAI DO PREÇO (Leonardo, 31/12/2026: "Pode fazer"): passou o último dia (CUPOM_ATE) e a leitura ainda é de quando ele
  // valia = os preços voltam ao valor sem ele até a leitura nova. Leitura feita DEPOIS da data e ainda com o cupom = foi prorrogado, vale
  // a leitura. Cupom sem data cadastrada não muda. ANTES: só o "válido até" sumia e o preço continuava com o desconto.
  function cupomVencido(cod, leitura, hoje) {
    var d = CUPOM_ATE[String(cod || "").toUpperCase()];
    return !!(d && leitura && leitura <= d && (hoje || diaBrasilia()) > d);
  }
  // DOIS CUPONS NO DIA, O MELHOR POR CABINE (Leonardo, 31/12/2026: "Pode fazer todos."): ocup[N].cup.cod = o principal; cods = {cabine:
  // código} e codT = {pacote: {cabine: código}} só do que é de outro cupom. Um cupom só = nada disso vem e tudo segue como antes.
  function codDaCab(cup, c, nivel) { return (nivel ? ((cup.codT || {})[nivel] || {})[c] : (cup.cods || {})[c]) || cup.cod; }
  function codsDoCup(cup) {
    var out = {}, t = cup.codT || {};
    out[cup.cod] = 1;
    Object.keys(cup.cods || {}).forEach(function (c) { out[cup.cods[c]] = 1; });
    Object.keys(t).forEach(function (n) { Object.keys(t[n]).forEach(function (c) { out[t[n][c]] = 1; }); });
    return Object.keys(out);
  }
  function codsDoDia(saidas) {
    var out = [];
    (saidas || []).forEach(function (s) { Object.keys(s.ocup || {}).forEach(function (a) { var u = s.ocup[a].cup; if (u && u.cod) codsDoCup(u).forEach(function (c) { if (out.indexOf(c) < 0) out.push(c); }); }); });
    return out;
  }
  // Um dos dois cupons venceu: só as cabines e tarifas dele voltam ao preço sem cupom (o preço com o outro cupom, que perdeu, não foi guardado).
  function semVencidas(o, vence, marca) {
    var cup = Object.assign({}, o.cup, { cab: {} }), tar = {};
    Object.keys(o.cup.cab || {}).forEach(function (c) { if (vence(codDaCab(o.cup, c))) marca("|" + c); else cup.cab[c] = o.cup.cab[c]; });
    Object.keys(o.tar || {}).forEach(function (n) {
      tar[n] = {};
      Object.keys(o.tar[n]).forEach(function (c) {
        var x = o.tar[n][c], sai = x[1] != null && vence(codDaCab(o.cup, c, n));
        if (sai) marca("|" + c + "|" + n);
        tar[n][c] = sai ? [x[0], null] : x;
      });
    });
    if (vence(cup.cod)) cup.cod = codsDoCup(o.cup).filter(function (c) { return !vence(c); })[0];
    return Object.assign({}, o, { cup: cup }, o.tar ? { tar: tar } : {});
  }
  function semCupomVencido(precos, hoje) {
    if (!precos || !precos.saidas) return precos;
    var fora = {}, saidas = precos.saidas.map(function (s) {
      var oc = {}, mudou = false, marcas = {}, parte = false;   // marcas: "2" = a lotação toda, "2|int" = só a cabine; parte = sobrou cupom que vale
      Object.keys(s.ocup || {}).forEach(function (a) {
        var o = s.ocup[a];
        if (o && o.cup) {
          var vence = function (c) { return cupomVencido(c, precos.leitura, hoje); }, cs = codsDoCup(o.cup);
          if (cs.every(vence)) { o = Object.assign({}, o); delete o.cup; mudou = true; marcas[a] = 1; }
          else {
            parte = true;
            if (cs.some(vence)) { o = semVencidas(o, vence, function (k) { marcas[a + k] = 1; }); mudou = true; }
          }
        }
        oc[a] = o;
      });
      if (mudou) fora[s.id] = parte ? marcas : 1;
      return mudou ? Object.assign({}, s, { ocup: oc }) : s;
    });
    return Object.keys(fora).length ? Object.assign({}, precos, { saidas: saidas, cupomFora: { dia: precos.leitura, ids: fora } }) : precos;
  }
  // Código do cupom de agência do dia (ex. "NATAL20") ou null: vai no nome do botão Com cupom (Leonardo, 22/12/2026).
  function codCupom(saidas) {
    var cs = codsDoDia(saidas);
    return cs.length === 1 ? cs[0] : null;   // dois cupons no dia: o botão volta ao nome "Com cupom" (31/12/2026)
  }
  function cupomDoDia(saidas, hoje, g) {
    var cs = codsDoDia(saidas);
    if (!cs.length) return null;
    var n = filtrar(saidas, g, hoje).lista.length, r = { cod: cs[0], n: n };
    if (cs.length > 1) r.cods = cs;   // dois cupons no dia (31/12/2026): a faixa diz os dois, cada um com a sua validade
    return n ? r : null;
  }
  // FAIXA SEGUE O TOQUE (revisão de 22/12/2026, itens 1, 2, 3 e 5): a faixa conta a pesquisa que o toque vai abrir: pessoas
  // e pacote do painel (o pacote de antes de uma Bebidas grátis, que o toque devolve), MSC e Costa, qualquer cabine e navio,
  // a temporada inteira com cu1. Temporada = a aberta se tem cupom, senão a outra que tiver. Devolve {cod, n, t} ou null.
  // ANTES: contava com a companhia, a cabine e o navio do painel e só na temporada aberta (faixa sumia em 27/28, com Costa ou
  // Yacht Club) e o toque, com Com cupom já ligado junto de um mês, só pesquisava (faixa 42, lista 13).
  function pesquisaDaFaixa(f, t, q) {   // q = a promoção da faixa (30/12/2026: pv1 da pré-venda; sem q, o cupom)
    // t: qualquer número de noites (28/12/2026). ANTES: ficava o "5+ noites" da pesquisa e a faixa dizia 20 em vez de 39.
    return Object.assign({}, f, { a: lotacao(f), t: "todos", cia: "todas", k: "todas", navio: "", b: f.bAntes != null ? f.bAntes : f.b,
      p: "t" + t.slice(2) + "." + (q || "cu1"), de: "", ate: "", g: "" });
  }
  function faixaCupom(saidas, hoje, f, aberta) {
    var ts = temporadas(saidas, hoje), ordem = (ts.indexOf(aberta) >= 0 ? [aberta] : []).concat(ts.filter(function (t) { return t !== aberta; }));
    for (var i = 0; i < ordem.length; i++) {
      var c = cupomDoDia(saidas, hoje, pesquisaDaFaixa(f, ordem[i]));
      if (c) { c.t = ordem[i]; return c; }
    }
    return null;
  }
  // Faixa da pré-venda (30/12/2026): igual à do cupom, sempre na temporada dela. Devolve {n, t, ate: "válida até 28/02"} ou null.
  function faixaPrevenda(saidas, hoje, f) {
    var n = prevendaVale() ? filtrar(saidas, pesquisaDaFaixa(f, PREVENDA.temporada, "pv1"), hoje).lista.length : 0;
    return n ? { n: n, t: PREVENDA.temporada, ate: "válida até " + PREVENDA.ate.slice(8) + "/" + PREVENDA.ate.slice(5, 7) } : null;
  }
  function cumprePromo(x, s, f) {
    if (x === ULTIMA) return !!s.uh;
    if (x === "cr1") return temCredito(s, f);
    if (x === "cu1") return temCupom(s, f);
    if (x === "pv1") return temPrevenda(s, f);
    return temGratis(s, lotacao(f));   // dr1 e dr2: a saída já passou pelo preparar com o pacote da promoção
  }
  function temGratis(s, a) {
    var o = (s.ocup || {})[String(a)];
    return !!o && Object.keys(o.inc || {}).some(function (c) { return o.inc[c].gratis; });
  }
  // Frase do card (19/12/2026): só quando a Varanda com bebidas grátis custa até R$ 250 por pessoa a mais que a Interna com o pacote.
  // Botão "Bebidas grátis": quantas saídas grátis há em OUTRA temporada, com os mesmos filtros (noites, cabine, companhia,
  // navio) e sem as datas (Leonardo, 19/12/2026, "sim": 26/27 tinha 1 e 27/28 tinha 63, e parecia erro). [{ t, n }] só com n > 0.
  function gratisOutras(saidas, f, hoje, aberta) {
    return temporadas(saidas, hoje).filter(function (t) { return t !== aberta; }).map(function (t) {
      return { t: t, n: filtrar(saidas, Object.assign({}, f, { p: "t" + t.slice(2), de: "", ate: "", b: "basico", g: "1" }), hoje).lista.length };
    }).filter(function (x) { return x.n; });
  }
  function fraseGratis(s, a) {
    var o = (s.ocup || {})[String(a)], d = o && o.difInt;
    if (typeof d !== "number" || d / a > 250) return "";
    return d <= 0 ? "Varanda: mais barata que a interna com pacote" :
      "Varanda: só " + rs(d / a) + " a mais que interna com pacote";
  }

  function pacote(s, b) {
    if (b !== "soft" && b !== "basico" && b !== "premium") return { v: 0, nome: "" };
    // Temático (Leonardo, 21/11/2026: "Bebidas do cruzeiro temático, elas são vendidas somente a bordo"): sem pacote para
    // somar; com pacote escolhido conta só a cabine e a página avisa. ANTES: temáticos não estavam nos dados.
    if (s.bebidas === "a bordo") return { v: 0, nome: "", aBordo: true };
    var p = (s.pacotes || {})[b];
    return p ? { v: p.v, nome: p.nome, lidoEm: p.lidoEm } : null;
  }

  // Linha do roteiro no cartão: "Santos → Búzios → Santos"; sem paradas (temáticos: a API não diz) = "Saída e volta em Santos".
  function rotaTexto(roteiro, trav) {
    if (trav) return "Travessia: " + paradas(roteiro, trav).join(" → ");
    var meio = String(roteiro || "").replace(/^Santos,\s*/, "").replace(/,\s*Santos$/, "").replace(/^ida e volta$/, "").replace(/^Santos$/, "");
    // Nomes longos abreviados para caber todas as cidades nas 2 linhas do card (Leonardo, 22/11/2026: "B. Camboriú pode ser
    // padrão geral"). ANTES: "Balneário Camboriú" e "Buenos Aires" inteiros cortavam a rota em "...".
    meio = meio.replace(/Balneário Camboriú/g, "B. Camboriú").replace(/Buenos Aires/g, "B. Aires");
    return meio ? "Santos → " + meio + " → Santos" : "Saída e volta em Santos";
  }

  // Paradas do card em linha (Leonardo, 22/11/2026: "o percurso do navio podia ser bem mais moderno... fazer uma linha com
  // as paradas"): ["Santos", ..., "Santos"]; sem paradas (temáticos e minis "Santos, Santos") = só as 2 pontas. Nomes longos
  // encurtados para caber 6 paradas no celular. ANTES: só o texto "Santos → A, B → Santos" (rotaTexto, que segue na mensagem).
  function paradas(roteiro, trav) {
    var meio = String(roteiro || "").split(/,\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (trav) return meio.map(function (x) { return x.replace("Las Palmas de Gran Canaria", "Las Palmas").replace("Santa Cruz de Tenerife", "Tenerife").replace("Balneário Camboriú", "B. Camboriú"); });
    if (meio[0] === "Santos") meio.shift();
    if (meio[meio.length - 1] === "Santos") meio.pop();
    meio = meio.filter(function (x) { return x !== "ida e volta" && x !== "Santos"; }).map(function (x) {
      return x.replace("Balneário Camboriú", "B. Camboriú").replace("Buenos Aires", "B. Aires").replace("Praia de Copacabana", "Copacabana");
    });
    return ["Santos"].concat(meio, ["Santos"]);
  }

  // Nomes vizinhos que encostariam na linha de paradas (linha de ~246 px no card do celular de 360, ~6,2 px por letra a 12 px):
  // aí eles alternam em 2 alturas, e quem fica na mesma altura está 2 colunas longe. Ex.: "B. Aires" e "Montevidéu" sim;
  // "Búzios, Salvador, Maceió" não (uma linha só, card mais baixo).
  function paradasAlternam(ps) {
    var col = 246 / ps.length;
    for (var i = 0; i + 1 < ps.length; i++) if ((ps[i].length + ps[i + 1].length) * 3.1 > col - 3) return true;
    return false;
  }

  // Resumo do nome do temático no card (Leonardo, 23/11/2026: "Quando é muito grande, deixe só Léo Santana, por exemplo, a
  // atração principal do navio"; "tem que ver para caber pelo menos as estrelas principais. Ter sempre um resumo. Não pode deixar
  // encoberto nada"). O nome inteiro fica na dica do mouse. Regras, em ordem: depois do travessão fica a atração ("Navio do
  // Gigante 2027 - Léo Santana" = "Léo Santana"); antes dos dois-pontos ficam os artistas; tira "Navio", o ano e "em alto-mar"
  // (todo temático é em alto-mar). ANTES (até 23/11): nome inteiro cortado com reticências ("Navio do Gigante 20...").
  function nomeCurto(n) {
    n = String(n || "").trim();
    var t = /\s[-–—]\s(.+)$/.exec(n); if (t) n = t[1].trim();
    var c = /^([^:]+):/.exec(n); if (c) n = c[1].trim();
    n = n.replace(/^Navio\s+(d[aeo]s?\s+)?/i, "").replace(/\s+\d{4}$/, "").replace(/\s+em\s+alto[\s-]+mar\b/i, "").trim();
    // Lista de artistas que não cabe: cada um pelo último nome ("Zeca, Alcione e Jorge Aragão" = "Zeca, Alcione e Aragão").
    if (n.length > 23 && /,| e /.test(n)) n = n.split(/(,\s*|\s+e\s+)/).map(function (p) { return /^(,\s*|\s+e\s+)$/.test(p) ? p : p.trim().split(/\s+/).pop(); }).join("");
    return n;
  }

  // Total da cabine para os adultos, com o pacote: cabine + adultos x pacote por adulto (regra do termômetro).
  // undefined = sem preço de hoje para essa lotação/cabine; null = esgotada; pacote pedido que não existe = sem total.
  function total(s, a, cab, b) {
    var o = (s.ocup || {})[String(a)];
    if (!o || !(cab in o.cab)) return undefined;
    var v = o.cab[cab];
    if (v === null) return null;
    // Cabine só com bebida inclusa (Leonardo, 22/11/2026: "Com selo bebida inclusa"; ex.: Suíte MSC "Premium Extra Incluso"):
    // o preço já tem o pacote, nunca soma outro por cima. Pacote pedido acima do incluso = sem total (preço a confirmar).
    // ANTES: o site somava o pacote por cima e cobrava a bebida duas vezes.
    var inc = incluso(s, a, cab);
    if (inc) return NIVEL_ORDEM[b] > NIVEL_ORDEM[inc.nivel] ? undefined : Math.round(v);
    var pk = pacote(s, b);
    if (!pk) return undefined;
    return Math.round(v + Number(a) * pk.v);
  }

  // MARCA DO VOYAGERS (Leonardo, 30/12/2026, tarefa 849): quanto quem já viajou com a MSC paga a menos na cabine mostrada, ou null.
  // s = a saída já preparada. ocup[N].voy vem do gerar_dados.py com o preço de hoje de cada cabine e pacote; só vale quando ele é o
  // MESMO preço que o card mostra (cabine sem bebida, ou a tarifa que já traz o pacote): na dúvida, sem marca. hoje (dia do aparelho)
  // depois da data limite = sem marca, até a leitura nova. O preço nunca muda. ANTES: não existia.
  function voyagersNo(s, a, cab, b, hoje) {
    var o = s && (s.ocup || {})[String(a)], y = o && o.voy, x = y && incluso(s, a, cab), yc = cab === "yc" || cab === "yc2";
    if (!y || !cab || typeof total(s, a, cab, b) !== "number") return null;
    var e = (y[x && !yc ? x.nivel : "cab"] || {})[cab], g = s.voy || {};
    if (!e || Math.abs(Math.floor(e[0]) - o.cab[cab]) > 0.5 || !(Math.round(e[1]) >= 1)) return null;
    if (e[2] === "e" && (!g.ate || (hoje && hoje > g.ate))) return null;
    return { menos: Math.round(e[1]), cupom: e[2] === "c" && o.cup ? e[3] || o.cup.cod : "", ate: e[2] === "e" ? g.ate : "", sel: !!g.sel };
  }

  // Preço que ordena a saída: o da cabine escolhida; "todas" = a cabine mais em conta disponível.
  function precoOrdem(s, f) {
    var m = null;
    cabinesDe(f.k).forEach(function (c) { var t = total(s, f.a, c, f.b); if (typeof t === "number" && (m === null || t < m)) m = t; });
    return m;
  }

  // Saída do botão da calculadora no topo (Leonardo, 18/12/2026: "E se aquele botão continuasse, mas quando clicasse nele
  // já salvasse a escolha? Daí já teria a companhia"): a mais em conta da pesquisa, só MSC ou Costa (temático vende bebida a
  // bordo, sem pacote), a mesma que a 1ª mensagem do WhatsApp cita. A calculadora abre com ela (companhia, noites, pacote),
  // como o botão Bebidas de dentro da saída, e segue a regra de 21/11 (calculadora só com uma saída). Sem nenhuma = null.
  function saidaDaCalc(lista, f) {
    var ok = (lista || []).filter(function (s) {
      return (s.cia === "MSC" || s.cia === "Costa") && s.bebidas !== "a bordo" && typeof precoOrdem(s, f) === "number";
    });
    ok.sort(function (x, y) { return precoOrdem(x, f) - precoOrdem(y, f) || (x.embarque < y.embarque ? -1 : x.embarque > y.embarque ? 1 : 0); });
    return ok[0] || null;
  }

  // Botões do topo por companhia (Leonardo, 18/12/2026: "Quando o usuário ainda não escolheu um navio, vamos fazer 2 botões
  // para ver qual compensa na MSC ou na costa"; "se ele já selecionou só MSC ou só Costa, aparecer já só um botão"; "se ele
  // selecionou só temático, não aparecer isso"): a mais em conta de cada companhia (mesma conta do saidaDaCalc), MSC antes.
  // Só temático (cia "Temático") = lista vazia: o aviso some. Temático junto segue a companhia. ANTES: um botão só, na mais
  // em conta da pesquisa inteira, com o navio e a data no texto.
  function saidasDaCalc(lista, f) {
    if (f && partesCia(f.cia).base === "") return [];
    var r = [];
    ["MSC", "Costa"].forEach(function (c) {
      var s = saidaDaCalc((lista || []).filter(function (x) { return x.cia === c; }), f);
      if (s) r.push(s);
    });
    return r;
  }

  // Lista da página. f = { t, p, a, b, k, navio, ordem: "preco" | "data" }, hoje = AAAA-MM-DD.
  // Volta { lista: com preço, esgotadas: cabines escolhidas esgotadas (aparecem depois, por data, com "Esgotada"),
  // semPreco: cabem nos filtros mas sem preço de hoje para esses adultos }.
  // Esgotadas à parte (Leonardo, 21/11/2026, "Mostrar como Esgotada"). ANTES: iam para "sem o preço de hoje".
  // Companhia (Leonardo, 18/12/2026, TAREFAS 593: "ao invés do botão todos, ficar MSC e Costa"; "vamos deixar só para quando
  // pedir mesmo"): "todas" = o botão "MSC e Costa", só as duas, SEM os temáticos; o temático aparece só em "Temáticos".
  // Sem companhia (chamada antiga, sem cia) = todas as saídas. ANTES (21/11/2026): "todas" mostrava MSC, Costa e temáticos
  // juntos, e um temático (Festivalzinho 17/01) saiu em 1º para quem queria só "o mais em conta".
  // Temáticos junto (Leonardo, 18/12/2026: "deixar selecionar o temático junto com MSC ou Costa ou MSC e Costa"): a companhia
  // vira "base+Temático" ("todas+Temático", "MSC+Temático", "Costa+Temático"); "Temático" sozinho = só os temáticos (link
  // cia=tematico). ANTES: os 4 botões eram um só, e marcar Temáticos tirava MSC e Costa.
  function partesCia(cia) {
    cia = String(cia || "todas");
    var tem = /Temático/.test(cia), base = cia.replace(/\+?Temático/, "");
    return { base: base || (tem ? "" : "todas"), tem: tem };
  }
  function juntarCia(base, tem) { return (base || "") + (tem ? (base ? "+" : "") + "Temático" : "") || "todas"; }
  // Toque num botão: MSC e Costa / MSC / Costa trocam entre si e mantêm o Temáticos; Temáticos liga e desliga
  // (desligar quando só ele está marcado volta para "MSC e Costa").
  // Só temáticos (Leonardo, 26/12/2026: "A pessoa não consegue pesquisar só pelo navio temático"): Temáticos tocado em cima do
  // padrão "MSC e Costa" fica sozinho; e tocar na companhia já marcada junto com ele a desmarca. ANTES: o toque dava "MSC e
  // Costa + temáticos", nada desmarcava a companhia, e só o link cia=tematico chegava aos temáticos sozinhos.
  function tocarCia(atual, v) {
    var p = partesCia(atual);
    if (v !== "Temático") return p.tem && p.base === v ? "Temático" : juntarCia(v, p.tem);
    if (!p.tem && p.base === "todas") return "Temático";
    return p.tem && !p.base ? "todas" : juntarCia(p.base, !p.tem);
  }
  function ciaMarcada(atual, v) { var p = partesCia(atual); return v === "Temático" ? p.tem : p.base === v; }
  function nomeCia(cia) {
    var p = partesCia(cia);
    if (!p.base) return "Temático";
    return (p.base === "todas" ? "MSC e Costa" : p.base) + (p.tem ? " + temáticos" : "");
  }
  function doCia(s, cia) {
    if (!cia) return true;
    var p = partesCia(cia);
    if (s.cia === "Temático") return p.tem;
    return p.base === "todas" || s.cia === p.base;
  }
  function filtrar(saidas, f, hoje) {
    f = comPacoteDaPromo(f);
    var pr = promosDe(f), bg = temBebidaGratis(f), outras = pr.some(function (x) { return x !== "dr1" && x !== "dr2" && x !== ULTIMA; });
    var uh = pr.indexOf(ULTIMA) >= 0, resto = pr.filter(function (x) { return x !== ULTIMA; });
    saidas = saidas.map(function (s) {
      var p = preparar(s, f);   // Varanda Experience (16/12/2026) e tarifa com bebida (19/12/2026)
      // Bebidas grátis junto com outra promoção: a saída que entra só pela outra mostra as cabines de sempre (21/12/2026)
      if (bg && outras && !temGratis(p, lotacao(f))) p = comPromo(comExperience(s, f.b), f.b, "");
      return p;
    });
    var base = saidas.filter(function (s) {
      return s.embarque > hoje && doTipo(s, f.t) && noPeriodo(s, f) && (!f.navio || s.navio === f.navio) &&
        doCia(s, f.cia) &&   // companhia: MSC e Costa (padrão), MSC, Costa ou Temáticos (18/12/2026)
        (!f.g || temGratis(s, f.a)) &&   // botão "Bebidas grátis" (19/12/2026)
        (!uh || cumprePromo(ULTIMA, s, f)) &&   // Última hora é o "quando": as outras promoções filtram dentro dela (21/12/2026)
        (!resto.length || resto.some(function (x) { return cumprePromo(x, s, f); })) &&   // Promoções: qualquer uma (21/12/2026)
        temTipo(s, f.k);   // sem nenhum dos tipos marcados (Costa com só Yacht Club) = fora da lista (11/12/2026)
    });
    var lista = [], esgotadas = [], semPreco = [];
    base.forEach(function (s) { (precoOrdem(s, f) !== null ? lista : esgotadaNa(s, f) ? esgotadas : semPreco).push(s); });
    if (eTrav(f.t) && !f.cadaPorto) { var u = umPorViagem({ lista: lista, esgotadas: esgotadas, semPreco: semPreco }, f); lista = u.lista; esgotadas = u.esgotadas; semPreco = u.semPreco; }
    var pv = function (s) { return s.lugar ? s.lugar.v : precoOrdem(s, f); }, em = function (s) { return s.lugar ? s.lugar.embarque : s.embarque; };
    lista.sort(function (x, y) {
      if (f.ordem === "data") return em(x) < em(y) ? -1 : em(x) > em(y) ? 1 : pv(x) - pv(y);
      return pv(x) - pv(y) || (em(x) < em(y) ? -1 : 1);
    });
    esgotadas.sort(function (x, y) { return x.embarque < y.embarque ? -1 : x.embarque > y.embarque ? 1 : 0; });
    return { lista: lista, esgotadas: esgotadas, semPreco: semPreco };
  }

  // Lida hoje para esses adultos e as cabines escolhidas que foram lidas estão todas esgotadas (valor null; a que não foi
  // lida não conta, aparece como "Indisponível").
  function esgotadaNa(s, f) {
    var o = (s.ocup || {})[String(f.a)];
    var cs = o ? cabinesDe(f.k).filter(function (c) { return c in o.cab; }) : [];
    return cs.length > 0 && cs.every(function (c) { return o.cab[c] === null; });
  }

  // Cabine fora da pesquisa que ainda tem preço (para o card esgotado): { c, t } da mais em conta, ou null.
  function outraComPreco(s, f) {
    var m = null, cs = cabinesDe(f.k);
    CABINES.forEach(function (c) {
      if (cs.indexOf(c) >= 0) return;
      var t = total(s, f.a, c, f.b);
      if (typeof t === "number" && (!m || t < m.t)) m = { c: c, t: t };
    });
    return m;
  }

  // Nada no período: as saídas mais próximas dele (mesmos filtros, sem o período), pela distância em dias.
  function maisProximas(saidas, f, hoje, n) {
    var x = janela(f);
    if (!x) return [];
    var g = Object.assign({}, f, { p: "todas", de: "", ate: "" });
    var r = filtrar(saidas, g, hoje).lista;
    function dist(s) {
      if (noPeriodo(s, f)) return 0;
      var d = s.embarque < x[0] ? (new Date(x[0]) - new Date(s.embarque)) : (new Date(s.embarque) - new Date(x[1]));
      return Math.abs(d) / 864e5;
    }
    return r.slice().sort(function (a, b) { return dist(a) - dist(b) || precoOrdem(a, g) - precoOrdem(b, g); }).slice(0, n || 5);
  }

  // A pesquisa que o "Salvar" grava (só valores das listas; navio e ordem não são salvos).
  var CAMPOS = ["t", "p", "de", "ate", "a", "c", "i", "k", "b"];
  function pesquisaDe(f) {
    var r = {};
    Object.keys(LISTAS).forEach(function (k) { r[k] = LISTAS[k].indexOf(String(f[k])) >= 0 ? String(f[k]) : PADRAO[k]; });
    r.k = lerCabines(f.k);
    r.i = lerIdades(f.i, r.c);
    r.p = lerPeriodo(f.p).join(".") || "todas";
    r.b = comPacoteDaPromo(r).b;
    r.de = lerData(f.de); r.ate = lerData(f.ate);
    r.cia = CIA_LINK[codigoCia(f.cia)] || "todas";
    return r;
  }
  // A companhia fica de fora da comparação de propósito: só ela ou o navio mudou = sem caixa de salvar (Leonardo, 25/11/2026).
  function mesmaPesquisa(x, y) {
    var a = pesquisaDe(x), b = pesquisaDe(y);
    return CAMPOS.every(function (k) { return a[k] === b[k]; });
  }

  // IDADES NO SALVAR (Leonardo, 27/12/2026, tarefa 784, "Aprovo os textos"): só números, para nada escrito por fora entrar no texto
  // da tarefa: "9" e dois números por criança, 99 = não disse. "8.12" = "90812". Sem nenhuma idade = "". ANTES: só a quantidade.
  function codigoIdades(i, c) {
    var xs = lerIdades(i, c);
    return /\d/.test(xs) ? "9" + xs.split(".").map(function (x) { return x === "x" ? "99" : ("0" + x).slice(-2); }).join("") : "";
  }
  function faltaIdade(f) { return String(f.c || "0") !== "0" && lerIdades(f.i, f.c).indexOf("x") >= 0; }

  // Corpo do POST ao webhook 53 "preferências salvas (site)" (formato fixado no passo 4). A companhia (cia) vai sempre, até
  // "todas": o Entur ignora valor vazio, e a companhia do Salvar anterior ficaria valendo (30/12/2026, tarefa 857).
  function montarEnvio(f, id, telefone, hp) {
    var p = pesquisaDe(f), ci = codigoIdades(p.i, p.c);
    return Object.assign({ telefone: "+" + telefone, id: id, t: p.t, p: periodoLink(p.p), de: p.de.replace(/-/g, ""), ate: p.ate.replace(/-/g, ""),
      a: p.a, c: p.c, k: p.k, b: p.b, cia: codigoCia(p.cia), hp: hp || "" }, ci ? { i: ci } : {});
  }

  // Endereço da página com a pesquisa (o mesmo que o Entur monta com os campos mv_*). A companhia só vai quando não é "todas":
  // o endereço das pesquisas guardadas antes de 30/12/2026 continua igual.
  function linkPesquisa(f, id) {
    var p = pesquisaDe(f);
    return "?t=" + p.t + "&p=" + periodoLink(p.p) + (p.de ? "&de=" + p.de.replace(/-/g, "") : "") + (p.ate ? "&ate=" + p.ate.replace(/-/g, "") : "") + "&a=" + p.a + "&c=" + p.c + (/\d/.test(p.i) ? "&i=" + p.i : "") + "&k=" + p.k + "&b=" + p.b + (p.cia !== "todas" ? "&cia=" + codigoCia(p.cia) : "") + (id ? "&id=" + id : "");
  }

  function dmA(iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4); }
  // "nov e dez 2026", "dez 2026 e jan 2027", "Carnaval 2027", "de 05/01/2027 a 20/01/2027"
  function nomePeriodo(f) {
    if (f.de && (!f.ate || f.ate === f.de)) return "embarque em " + dmA(f.de);
    if (f.de && f.ate) return "de " + dmA(f.de) + " a " + dmA(f.ate);
    if (f.ate) return "embarque até " + dmA(f.ate);
    var ps = lerPeriodo(f.p);
    if (!ps.length) return "todas as datas";
    if (ps.indexOf(ULTIMA) >= 0) {   // Última hora manda no Quando (21/12/2026)
      var ou = ps.filter(function (x) { return ePromo(x) && x !== ULTIMA; }).map(function (x) { return PROMOS[x].nome; });
      return "Última hora (embarque em até 30 dias)" + (ou.length ? ", só com " + juntarOu(ou).toLowerCase() : "");
    }
    var nomes = [], meses = ps.filter(function (x) { return /^m/.test(x); });
    ps.forEach(function (x) { if (/^t/.test(x)) nomes.push("temporada " + nomeTemporada(temporada(x))); });
    meses.forEach(function (m, i) {
      var prox = meses[i + 1];
      nomes.push(MESES[+m.slice(3, 5) - 1] + (prox && prox.slice(1, 3) === m.slice(1, 3) ? "" : " 20" + m.slice(1, 3)));
    });
    ps.forEach(function (x) { if (CARNAVAL[x]) nomes.push(CARNAVAL[x].nome); });
    var pr = ps.filter(ePromo).map(function (x) { return PROMOS[x].nome; });
    if (!nomes.length) nomes.push("todas as datas");
    var datas = nomes.length === 1 ? nomes[0] : nomes.slice(0, -1).join(", ") + " e " + nomes[nomes.length - 1];
    return pr.length ? (ps.length === pr.length ? "" : datas + ", ") + "só com " + juntarOu(pr).toLowerCase().replace("última", "Última") : datas;
  }
  function juntarOu(xs) { return xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " ou " + xs[xs.length - 1]; }

  // Resumo da pesquisa (mensagem do WhatsApp e "Você pesquisou"): as datas primeiro, a duração só se escolhida
  // (Leonardo, 21/11/2026: "a primeira informação que tem que aparecer são as datas"; "qualquer duração... não tem nada a
  // ver mais"). ANTES: "qualquer duração · todas as datas · ..." (a duração sempre primeiro).
  var NOME_TRAV = { tv: "travessias", ts: "travessia saindo de Santos", tc: "travessia chegando a Santos" };
  function resumo(f) {
    var p = pesquisaDe(f), partes = [];
    partes.push(nomePeriodo(p));
    if (p.t !== "todos") partes.push(p.t === "mini" ? "3 e 4 noites" : p.t === "longo" ? "5 noites ou mais" : NOME_TRAV[p.t]);
    partes.push(gente(p));
    var ks = p.k === "todas" ? [] : p.k.split(".").map(function (c) { return NOME_CABINE[c]; });
    partes.push(!ks.length ? "qualquer cabine" : ks.length === 1 ? ks[0] : ks.slice(0, -1).join(", ") + " ou " + ks[ks.length - 1]);
    partes.push(p.b === "entender" ? "pacote de bebidas a decidir" : NOME_NIVEL[p.b]);
    return partes.join(" · ");
  }

  // Barra do Refazer (Leonardo, 21/11/2026: "mostrar o que tem na pesquisa, principalmente as datas... No celular não dá
  // para ver quase nada"): { datas, resto }. Datas curtas (dd/mm/aa, "dez/26"), e desde 26/12/2026 tudo o que a
  // pesquisa tem, com "qualquer cabine" e "sem bebidas" (a barra é o único lugar que mostra a pesquisa). ANTES: o resumo longo, com "qualquer duração" na frente, cortado com "…" no celular.
  function mesCurto(m) { return MESES[+m.slice(3, 5) - 1] + "/" + m.slice(1, 3); }
  function dCurta(iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(2, 4); }
  function datasCurtas(f) {
    if (f.de && (!f.ate || f.ate === f.de)) return "embarque " + dCurta(f.de);
    if (f.de && f.ate) return dCurta(f.de) + " a " + dCurta(f.ate);
    if (f.ate) return "até " + dCurta(f.ate);
    var ps = lerPeriodo(f.p), nomes = [];
    if (!ps.length) return "Todas as datas";
    if (ps.indexOf(ULTIMA) >= 0) ps = ps.filter(ePromo);   // Última hora: as datas não contam (21/12/2026)
    ps.forEach(function (x) { if (/^t/.test(x)) nomes.push("Temporada " + nomeTemporada(temporada(x))); });
    ps.forEach(function (x) { if (/^m/.test(x)) nomes.push(mesCurto(x)); });
    ps.forEach(function (x) { if (CARNAVAL[x]) nomes.push(CARNAVAL[x].nome); else if (ePromo(x)) nomes.push(PROMOS[x].nome); });
    if (!nomes.length) return "Todas as datas";
    return nomes.length === 1 ? nomes[0] : nomes.slice(0, -1).join(", ") + " e " + nomes[nomes.length - 1];
  }
  // Selo de companhia no topo (Leonardo, 17/12/2026: "Aquela parte do MSC e Costa poderia mudar de acordo com a pesquisa do
  // cliente, se for só uma das duas"): segue as saídas que aparecem; sem saída, a companhia filtrada. ANTES: sempre "MSC e Costa".
  function seloCia(lista, cia) {
    var costa = false, msc = false;
    (lista || []).forEach(function (s) { if (/^Costa/.test(s.navio || "")) costa = true; else msc = true; });
    if (!costa && !msc) { var p = partesCia(cia); if (p.base === "todas") return "MSC e Costa"; costa = p.base === "Costa"; msc = p.base === "MSC" || p.tem; }
    return costa && msc ? "MSC e Costa" : costa ? "Costa" : "MSC";
  }

  function resumoBarra(f) {
    var p = pesquisaDe(f), resto = [];
    if (p.t !== "todos") resto.push(p.t === "mini" ? "3 e 4 noites" : p.t === "longo" ? "5+ noites" : { tv: "travessias", ts: "travessia de Santos", tc: "travessia até Santos" }[p.t]);
    var a = p.a === "5" ? "5+ adultos" : p.a + (p.a === "1" ? " adulto" : " adultos");
    if (p.c !== "0") a += " + " + p.c + (p.c === "1" ? " criança" : " crianças");
    resto.push(a);
    resto.push(p.k === "todas" ? "qualquer cabine" : p.k.split(".").map(function (c) { return NOME_CABINE[c]; }).join("/"));
    if (f.g) resto.unshift("Bebidas grátis");   // botão do cartão Bebidas (19/12/2026)
    else resto.push(p.b === "sem" ? "sem bebidas" : p.b === "entender" ? "bebidas a decidir" : NOME_PACOTE[p.b]);
    if (f.cia && f.cia !== "todas") resto.push(nomeCia(f.cia));
    if (f.navio) resto.push(f.navio);
    return { datas: datasCurtas(p), resto: resto.join(" · ") };
  }

  // WhatsApp do cliente (o mesmo conferidor do site da Black, 01/11): devolve { num: "55...", motivo }.
  var DDDS = " 11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 " +
    "71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99 ";
  function conferirWhats(t) {
    var d = String(t).replace(/\D/g, "").replace(/^0+/, ""), ex = " Ex.: (11) 99999-9999.";
    if (/^55\d{10,11}$/.test(d)) d = d.slice(2);
    if (!d) return { num: "", motivo: "Escreva seu WhatsApp com DDD." };
    if (d.length === 8 || d.length === 9) return { num: "", motivo: "Faltou o DDD antes do número." + ex };
    if (d.length < 10 || d.length > 11) return { num: "", motivo: "O WhatsApp está com números a " + (d.length < 10 ? "menos" : "mais") + ". Confira." + ex };
    var ddd = d.slice(0, 2), resto = d.slice(2);
    if (DDDS.indexOf(" " + ddd + " ") < 0) return { num: "", motivo: "O DDD " + ddd + " não existe. Confira o DDD." + ex };
    if (resto.length === 9 && resto[0] !== "9") return { num: "", motivo: "Celular com 9 dígitos começa com 9. Confira o número." + ex };
    if (resto.length === 8 && /[6-9]/.test(resto[0])) resto = "9" + resto;
    if (/^(\d)\1+$/.test(resto.slice(-8))) return { num: "", motivo: "Esse número parece não ser real. Confira." + ex };
    return { num: "55" + ddd + resto, motivo: "" };
  }

  // Linha do tempo de uma cabine: [[dia, total, daLista], ...]; total = cabine + adultos x pacote do dia
  // (o último pacote lido até aquele dia). 0 na cabine = esgotada (total null).
  // Travessia tem histórico próprio (hist.trav), com os dias dele.
  function histDe(hist, id) { return hist && hist.trav && hist.trav.saidas && hist.trav.saidas[id] ? hist.trav : hist; }
  function linhaDoTempo(hist, id, a, cab, b) {
    var foraDe = hist && hist.cupomFora && hist.cupomFora.ids[id], fora = foraDe ? hist.cupomFora.dia : "";   // cupom vencido: o último dia volta ao preço sem ele, como no card (31/12/2026)
    hist = histDe(hist, id);
    var h = hist && hist.saidas && hist.saidas[id] && hist.saidas[id][String(a)];
    if (!h || !h[cab]) return [];
    // Varanda Experience do temático com pacote escolhido (16/12/2026): a série dela ("vex", marca 2), não a da Varanda comum.
    if (cab === "var" && h.vex && (b === "soft" || b === "basico" || b === "premium")) cab = "vex";
    var pk =(cab !== "yc" && cab !== "yc2" && (b === "soft" || b === "basico" || b === "premium")) ? (h["pk_" + b] || []) : null;   // Yacht Club: bebida já no preço (14/12/2026)
    // Tarifa com bebida do dia (19/12/2026): com pacote, vale a menor entre cabine + pacote e ela, dia a dia.
    var pr = {};
    if (pk && b !== "soft") (h["pr_" + cab] || []).forEach(function (q) { if (q[2] >= NIVEL_ORDEM[b]) pr[q[0]] = q[1]; });
    // Cupom de agência do dia (série cp_<cab>, 21/12/2026): o ponto leva o total com o cupom e, no 5º campo, o total SEM ele.
    // Qual dos dois o histórico mostra: historicoCupom, abaixo (28/12/2026).
    var cp = {};
    (h["cp_" + cab] || []).forEach(function (q) { cp[q[0]] = q[1]; });
    // Tarifas com bebida por pacote (série tar_<cab>, 25/12/2026): só os dias em que mudou; vale a última até o dia. i = 0 sem, 1 com cupom.
    var tar = h["tar_" + cab] || [];
    function tarDia(d, i) {
      var u = null, m;
      tar.forEach(function (q) { if (q[0] <= d) u = q; });
      if (!u) return undefined;
      [b === "premium" ? 0 : u[1 + i], u[3 + i]].forEach(function (x) { if (x && (m === undefined || x < m)) m = x; });
      return m;
    }
    function saiu(k) { return foraDe === 1 || !!foraDe[a] || !!foraDe[a + "|" + cab + (k || "")]; }   // dois cupons e só um venceu: só as cabines dele
    function tarHoje(d) {   // o último dia, sem as tarifas do cupom vencido
      var u = null, m;
      tar.forEach(function (q) { if (q[0] <= d) u = q; });
      if (u) [[b === "premium" ? 0 : u[2], "|basico"], [u[4], "|premium"]].forEach(function (x) { if (x[0] && !saiu(x[1]) && (m === undefined || x[0] < m)) m = x[0]; });
      return m;
    }
    function menorDe(x, y) { return typeof x !== "number" ? y : typeof y !== "number" ? x : Math.min(x, y); }
    var out = [];
    h[cab].forEach(function (p) {
      var dia = hist.dias[p[0]], v = p[1], extra = 0, com = menorDe(pr[p[0]], tarDia(p[0], 0)), vc = dia === fora && saiu() ? undefined : cp[p[0]], tc = dia === fora ? tarHoje(p[0]) : tarDia(p[0], 1);
      if (b === "soft" && p[2] !== 2) com = tc = undefined;   // Sem álcool: cabine + o pacote dele, como no card (25/12/2026)
      // Antes da 1ª leitura das tarifas por pacote não se sabe o Premium incluso: o dia sairia mais caro do que foi e pareceria queda.
      if (b === "premium" && tar.length && tar[0][3] && hist.tarDesde && dia < hist.tarDesde && p[2] !== 2) return;
      // Marca 2 = dia só com bebida inclusa (22/11/2026): o valor já tem o pacote, nunca soma; 4º campo true.
      // Com a tarifa do pacote pedido e o cupom do dia, como no card (revisão de 25/12/2026). ANTES: sempre o valor sem cupom.
      if (p[2] === 2) {
        var si = !v ? null : cab === "vex" ? v : menorDe(b === "premium" ? undefined : v, tarDia(p[0], 0)) || v;
        if (si && typeof tc === "number" && tc < si - 0.5) out.push([dia, Math.round(tc), false, true, Math.round(si)]);
        else out.push([dia, si === null ? null : Math.round(si), false, true]);
        return;
      }
      if (pk) {
        var ult = null;
        pk.forEach(function (q) { if (q[0] <= p[0]) ult = q; });
        if (!ult && typeof com === "number" && v) {
          if (typeof tc === "number" && tc < com - 0.5) out.push([dia, Math.round(tc), p[2] === 1, false, Math.round(com)]);
          else out.push([dia, Math.round(com), p[2] === 1, false]);
          return;
        }
        if (!ult) return;   // sem pacote lido até esse dia: não dá para mostrar o total com pacote
        extra = Number(a) * ult[1];
        var pac = extra;
        if (typeof com === "number" && v && com < v + extra) extra = com - v;
        var cc = menorDe(typeof vc === "number" ? vc + pac : undefined, tc);
        if (typeof cc === "number" && v && cc < v + extra - 0.5) { out.push([dia, Math.round(cc), p[2] === 1, false, Math.round(v + extra)]); return; }
      } else if (typeof vc === "number" && v && vc < v - 0.5) { out.push([dia, Math.round(vc), p[2] === 1, false, Math.round(v)]); return; }
      out.push([dia, v === 0 ? null : Math.round(v + extra), p[2] === 1, false]);
    });
    return out;
  }

  // Temporada (Leonardo, 21/11/2026: "separar por 2027 ou 2028"): a temporada de Santos vai de novembro a abril e leva o
  // nome do ano do verão. nov/dez 2026 e jan a abr 2027 = "2027"; nov/dez 2027 e jan a abr 2028 = "2028".
  function temporada(x) {
    if (ePromo(x)) return "";
    if (CARNAVAL[x]) return CARNAVAL[x].temp || CARNAVAL[x].de.slice(0, 4);
    if (/^t\d\d$/.test(x)) return "20" + x.slice(1);
    var a = 2000 + +x.slice(1, 3), m = +x.slice(3, 5);
    return String(m >= 7 ? a + 1 : a);
  }
  // "2027" -> "26/27" (Leonardo, 21/11/2026: "temporada tem que ser dividida entre 26/27 e 27/28"); ANTES: "2027".
  function nomeTemporada(t) { return String(+t.slice(2) - 1) + "/" + t.slice(2); }
  function temporadas(saidas, hoje) {
    var t = {};
    mesesComSaida(saidas, hoje).forEach(function (m) { t[temporada(m)] = 1; });
    return Object.keys(t).sort();
  }

  // Paginador (Leonardo, 21/11/2026: "3 por página, por conta do celular"): pagina começa em 1; fora do limite = a mais perto.
  function paginar(lista, pagina, por) {
    por = por || 3;
    var total = Math.max(1, Math.ceil(lista.length / por)), p = Math.min(Math.max(1, Math.floor(+pagina) || 1), total);
    return { itens: lista.slice((p - 1) * por, p * por), pagina: p, paginas: total, de: lista.length ? (p - 1) * por + 1 : 0,
      ate: Math.min(p * por, lista.length), total: lista.length };
  }

  // Data digitada à mão: máscara dd/mm/aaaa enquanto digita, e a leitura ("05/01/2027", "5/1/27", "05012027") para AAAA-MM-DD.
  function mascaraData(t) {
    var d = String(t || "").replace(/\D/g, "").slice(0, 8);
    return d.length > 4 ? d.slice(0, 2) + "/" + d.slice(2, 4) + "/" + d.slice(4) : d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
  }
  function lerDataBR(t) {
    var m = String(t || "").trim().match(/^(\d{1,2})\D?(\d{1,2})\D?(\d{2}|\d{4})$/);
    if (!m) { var d = String(t || "").replace(/\D/g, ""); if (d.length !== 8) return ""; m = [0, d.slice(0, 2), d.slice(2, 4), d.slice(4)]; }
    var a = m[3].length === 2 ? "20" + m[3] : m[3];
    return lerData(a + ("0" + m[2]).slice(-2) + ("0" + m[1]).slice(-2));
  }
  function dataBR(iso) { return iso ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) : ""; }

  // Calendário: as semanas do mês (domingo primeiro), com "" nos dias de fora. mes = "AAAA-MM".
  function semanasDoMes(mes) {
    var a = +mes.slice(0, 4), m = +mes.slice(5, 7), ini = new Date(Date.UTC(a, m - 1, 1)).getUTCDay(),
      dias = new Date(Date.UTC(a, m, 0)).getUTCDate(), cel = [], sem = [];
    for (var i = 0; i < ini; i++) cel.push("");
    for (var d = 1; d <= dias; d++) cel.push(mes + "-" + ("0" + d).slice(-2));
    while (cel.length % 7) cel.push("");
    for (var k = 0; k < cel.length; k += 7) sem.push(cel.slice(k, k + 7));
    return sem;
  }
  function somaMes(mes, n) { var d = new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5, 7) - 1 + n, 1)); return d.toISOString().slice(0, 7); }
  // Toque no calendário: 1º toque = dia do embarque; 2º = último dia de embarque (22/11/2026; ANTES "a partir de" e "volta até") (antes do 1º = recomeça daquele dia).
  function tocarDia(de, ate, dia) {
    if (!de || ate) return { de: dia, ate: "" };
    if (dia < de) return { de: dia, ate: "" };
    return { de: de, ate: dia };
  }
  var SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function diaDaSemana(iso) { return SEMANA[new Date(iso + "T12:00:00Z").getUTCDay()]; }
  function nomeMesCurto(iso) { return MESES[+iso.slice(5, 7) - 1]; }

  // Linha arredondada do gráfico (Leonardo, 21/11/2026: "tem como fazer que o gráfico dos preços fique arredondado?"):
  // curva monótona (Fritsch-Carlson), que passa por todos os pontos e nunca sobe além do maior nem desce abaixo do menor
  // entre dois dias (não inventa preço). pts = [[x, y], ...] com x crescente. ANTES: retas entre os pontos.
  function caminhoSuave(pts) {
    var n = pts.length;
    if (!n) return "";
    function f1(v) { return (Math.round(v * 10) / 10).toString(); }
    if (n === 1) return "M" + f1(pts[0][0]) + " " + f1(pts[0][1]);
    var dx = [], m = [], t = [];
    for (var i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = dx[i] ? (pts[i + 1][1] - pts[i][1]) / dx[i] : 0; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (i = 0; i < n - 1; i++) {
      if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
      var a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
      if (s > 9) { var k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
    }
    var d = "M" + f1(pts[0][0]) + " " + f1(pts[0][1]);
    for (i = 0; i < n - 1; i++) {
      var h = dx[i] / 3;
      d += "C" + f1(pts[i][0] + h) + " " + f1(pts[i][1] + t[i] * h) + " " + f1(pts[i + 1][0] - h) + " " + f1(pts[i + 1][1] - t[i + 1] * h) +
        " " + f1(pts[i + 1][0]) + " " + f1(pts[i + 1][1]);
    }
    return d;
  }

  // Pacote de bebidas ao lado do histórico (Leonardo, 21/11/2026: o histórico é só do cruzeiro, sem bebidas; o pacote vai
  // numa linha à parte). Do histórico do pacote (pk_<nível>) tira o valor mais recente por adulto, o dia dessa leitura e
  // desde quando ele não muda (só quando houve mais de uma leitura com o mesmo valor). null = sem leitura.
  function pacoteNoHistorico(hist, id, a, b) {
    hist = histDe(hist, id);
    var h = hist && hist.saidas && hist.saidas[id] && hist.saidas[id][String(a)];
    var l = h && h["pk_" + b];
    if (!l || !l.length) return null;
    var ult = l[l.length - 1], k = l.length - 1;
    while (k > 0 && l[k - 1][1] === ult[1]) k--;
    return { v: ult[1], lidoEm: hist.dias[ult[0]], desde: k < l.length - 1 ? hist.dias[l[k][0]] : "" };
  }

  // CABINE QUE SÓ TEVE PREÇO COM BEBIDA (Leonardo, 28/12/2026: "Sim, corrige os dois"): a marca "só com bebida inclusa" (4º campo)
  // tira o dia da conta para não misturar com o preço sem bebida; sem nenhum dia sem bebida não há o que misturar, e os dias se
  // comparam entre si. Um dia sem bebida que seja = tudo como antes. ANTES: a Suíte e a Varanda Experience do temático nunca
  // tinham quadro nem gráfico ("Ainda temos poucos dias"), mesmo com 24 dias lidos.
  function soComBebida(pts) {
    var tem = false, todos = (pts || []).every(function (p) { if (p[1] === null) return true; tem = tem || p[3]; return p[3]; });
    return tem && todos ? pts.map(function (p) { p = p.slice(); p[3] = false; return p; }) : pts;
  }

  // CUPOM NO HISTÓRICO (Leonardo, 28/12/2026: "Quando tiver com o cupom, o preço de hoje fica sendo sempre o cupom [...] De todas
  // as datas que tem cupom, fica aquele preço. Mas, quando o cupom sair, eu quero que você refaça e as datas anteriores fiquem
  // sem o preço do cupom"). Cabine com cupom HOJE = cada dia com cupom vale o preço com ele (o 5º campo, sem ele, fica para o
  // ponto dourado e a dica). Sem cupom hoje (ou esgotada) = todos os dias pelo preço sem ele, e saiu = true quando algum dia
  // teve: a página escreve "Histórico sem cupom". Menor, maior, posição, nível e barras usam só o p[1] que sai daqui.
  // ANTES (21/12 a 28/12/2026): sempre sem o cupom, e o Preço de hoje (com ele) ficava abaixo do Menor.
  function historicoCupom(pts) {
    pts = pts || [];
    var ul = pts[pts.length - 1], hoje = !!(ul && ul[4]);
    if (hoje) return { pts: pts, saiu: false };
    var saiu = pts.some(function (p) { return !!p[4]; });
    return { pts: saiu ? pts.map(function (p) { return p[4] ? [p[0], p[4], p[2], p[3]] : p; }) : pts, saiu: saiu };
  }

  // Faixa do preço, como no Google Flights (Leonardo, 21/11/2026): de pts da linhaDoTempo tira o preço de hoje (o último
  // dia lido), o menor e o maior (com o dia; empate = o dia mais recente), onde o de hoje fica entre eles (pos 0 a 1) e o
  // nível: baixo (terço de baixo), medio, alto (terço de cima) ou estavel (sempre o mesmo). Esgotada hoje = hoje null.
  // Alerta de menor/maior preço: hoje igual ao menor ou ao maior, com preços diferentes no histórico.
  // Só o selo verde "Menor preço do histórico" (Leonardo, 25/11/2026: aprovou esconder o vermelho; no fim da Black 183 de
  // 287 cabines de 2 adultos mostravam "Maior preço do histórico", lembrando que antes estava mais barato). ANTES: hoje
  // no menor OU no maior preço acendia o selo (verde ou vermelho).
  function temAlerta(fx) {
    return !!(fx && fx.hoje && !fx.hoje.inc && fx.min.v !== fx.max.v && fx.hoje.v === fx.min.v);
  }

  // Dias que o gráfico de barras mostra (Leonardo, 25/11/2026: "podem ser 20 datas"; barras do mesmo tamanho, as datas
  // variam de cartão para cartão). Até max dias: todos. Mais: sempre o 1º dia, hoje, o ÚLTIMO dia do menor e do maior preço;
  // depois os dias em que o preço mudou (os maiores saltos primeiro); sobrando lugar, dias repetidos espalhados (o mais
  // longe dos já escolhidos). Conta no próprio navegador, só sobre os pontos do cartão aberto. ANTES: um dia por barra,
  // todos os dias lidos (31 barras em 25/11).
  function escolherDias(pts, max) {
    max = max || 20;
    var n = (pts || []).length;
    if (n <= max) return pts || [];
    var sel = {}, qt = 0, mn = null, mx = null, lMin = -1, lMax = -1, i;
    function pega(k) { if (k >= 0 && !sel[k]) { sel[k] = true; qt++; } }
    pts.forEach(function (p) { if (p[1] !== null && !p[3]) { if (mn === null || p[1] < mn) mn = p[1]; if (mx === null || p[1] > mx) mx = p[1]; } });
    pts.forEach(function (p, k) { if (!p[3] && p[1] !== null && p[1] === mn) lMin = k; if (!p[3] && p[1] !== null && p[1] === mx) lMax = k; });
    pega(0); pega(n - 1); pega(lMin); pega(lMax);
    var mud = [];
    for (i = 1; i < n; i++) {
      var a = pts[i - 1][1], b = pts[i][1];
      if (a !== b || !!pts[i - 1][3] !== !!pts[i][3]) mud.push([i, a === null || b === null ? 1 : Math.abs(b - a) / Math.max(a, b)]);
    }
    mud.sort(function (x, y) { return y[1] - x[1] || x[0] - y[0]; });
    for (i = 0; i < mud.length && qt < max; i++) pega(mud[i][0]);
    while (qt < max) {
      var melhor = -1, dist = -1;
      for (i = 0; i < n; i++) {
        if (sel[i]) continue;
        var d = n;
        for (var s in sel) d = Math.min(d, Math.abs(i - s));
        if (d > dist) { dist = d; melhor = i; }
      }
      pega(melhor);
    }
    return pts.filter(function (p, k) { return sel[k]; });
  }

  function faixaPreco(pts) {
    // CUPOM (28/12/2026): a regra é a do historicoCupom; aqui hoje.cupom = true diz que o preço de hoje é com cupom e semCupom =
    // true que o cupom saiu. ANTES (21/12): a conta era sempre sem o cupom e só o hoje.cupom levava o preço com ele.
    var hc = historicoCupom(pts), r = faixaDosPontos(hc.pts), ul = hc.pts[hc.pts.length - 1];
    if (r && r.hoje && ul[4]) r.hoje.cupom = true;
    if (r && hc.saiu) r.semCupom = true;
    return r;
  }
  function faixaDosPontos(pts) {
    // Dia só com bebida inclusa (p[3], 22/11/2026, Leonardo: "Não pode confundir tudo?") não entra no menor, no maior nem
    // no "Em alta/Em baixa": é outro tipo de preço. Hoje assim = "Preço de hoje" com o selo "Bebida inclusa" (nivel "inclusa").
    var ok = (pts || []).filter(function (p) { return p[1] !== null && !p[3]; });
    if (ok.length < 2) return null;
    var ul = pts[pts.length - 1];
    if (ul[3] && ul[1] !== null) {
      var mi = ok[0], ma = ok[0];
      ok.forEach(function (p) { if (p[1] <= mi[1]) mi = p; if (p[1] >= ma[1]) ma = p; });
      return { hoje: { v: ul[1], dia: ul[0], inc: true }, min: { v: mi[1], dia: mi[0] }, max: { v: ma[1], dia: ma[0] }, pos: null, nivel: "inclusa" };
    }
    var min = ok[0], max = ok[0];
    ok.forEach(function (p) { if (p[1] <= min[1]) min = p; if (p[1] >= max[1]) max = p; });
    // Menor e maior repetidos: vale sempre o ÚLTIMO dia com esse preço, para os dois (Leonardo, 21/11/2026: "só não pode
    // ficar um padrão diferente para cada lugar... defina se vai ser o primeiro ou o último dia"; o mais recente mostra que
    // esteve nesse preço há pouco). ANTES: menor = 1º dia da última sequência ("desde dd/mm"), maior = último dia.
    var ult = pts[pts.length - 1], hoje = ult[1] === null ? null : { v: ult[1], dia: ult[0] };
    var r = { hoje: hoje, min: { v: min[1], dia: min[0] }, max: { v: max[1], dia: max[0] }, pos: null, nivel: "estavel" };
    if (hoje && max[1] > min[1]) {
      r.pos = (hoje.v - min[1]) / (max[1] - min[1]);
      r.nivel = r.pos <= 1 / 3 ? "baixo" : r.pos >= 2 / 3 ? "alto" : "medio";
      // Preço que caiu fica "Em baixa", mesmo sem ser o menor (Leonardo, 17/12/2026: "Quando um preço estava maior e
      // diminuiu, ele tem que ficar em baixa"). Compara com o último preço diferente do de hoje. ANTES: só a posição
      // entre o menor e o maior (R$ 3.055 → 3.025 com menor 2.847 mostrava "Em alta").
      for (var k = ok.length - 1; k >= 0; k--) if (ok[k][1] !== hoje.v) { if (ok[k][1] > hoje.v) r.nivel = "baixo"; break; }
    } else if (hoje) r.pos = 0.5;
    else {
      r.nivel = "esgotada";
      // Último preço antes de esgotar, para o quadro dizer "último preço R$ X em dd/mm" (Leonardo, 21/11/2026: "Se é
      // esgotada, tem que dizer que tá esgotado"). ANTES: só o selo "Esgotada", sem o último preço.
      var u = ok[ok.length - 1];
      r.ultimo = { v: u[1], dia: u[0] };
    }
    return r;
  }

  // Convite da calculadora de bebidas (passo 4B). salvaB = pacote do link ("entender" = marcou "Quero entender a
  // diferença"); telaB = o pacote que está na tela. Sem pacote e sem "entender" = sem convite (null).
  // Texto único (Leonardo, 21/11/2026: "o cliente vai mudando o pacote"; "Sim, texto único"). ANTES: com pacote na tela
  // era "Escolheu o pacote <nível>? A calculadora mostra em 1 minuto se ele vale a pena para o que você bebe." +
  // botão "Confira se este pacote é o ideal".
  function conviteCalc(salvaB, telaB) {
    var tem = salvaB === "entender" || telaB === "entender" || telaB === "soft" || telaB === "basico" || telaB === "premium";
    if (!tem) return null;
    return { tipo: "entender", titulo: "Em dúvida sobre o pacote de bebidas?",
      texto: "A calculadora mostra em 1 minuto qual vale mais a pena para você.", botao: "Descobrir o pacote de bebidas ideal" };
    // "de bebidas" no botão (Leonardo, 21/11/2026: "Descobrir o pacote ideal fica muito vago. Pacote pode ser do cruzeiro").
    // ANTES: "Descobrir o pacote ideal".
  }
  // Link da calculadora: ?id=<código>&adultos=N e, com a saída, &saida=<id>&cia=msc|costa&noites=N (preço do pacote dela).
  // w = WhatsApp do contato (21/11/2026, Leonardo: o link não pode ficar sem o telefone): a calculadora salva o pacote
  // pelo número do link, sem depender do aparelho. ANTES: ia sem o w.
  // pesq (opcional): a pesquisa da tela (MV.linkPesquisa(f, "")). Com ela a calculadora sabe que veio do site e, no
  // "Usar este pacote", volta para a pesquisa em vez de mandar ao WhatsApp (21/11/2026).
  // cr (opcional): crianças de 2 a 17 anos, as que pagam pacote de bebidas (22/11/2026); vai como "cr" (1 a 4).
  // n (7º, opcional; ERRO 11, Leonardo, 21/12/2026): código do número do link curto (6 letras e números); a calculadora
  // manda o "Usar este pacote" pelo guarda-pesquisas sem pedir o WhatsApp. ANTES: só o w, e quem veio do link curto
  // (sem w) via a janela pedindo o número.
  // ig (8º, opcional; Leonardo, 26/12/2026, tarefa 750, "Sim, os dois"): veio do Instagram, vai como "vi=ig" e a calculadora
  // manda a origem junto com a escolha. NÃO é "o=ig": esse abre a versão do Instagram, que pede nome e WhatsApp antes do
  // resultado. ANTES: quem passava da página para a calculadora perdia a origem.
  function linkCalc(id, adultos, s, w, pesq, cr, n, ig) {
    var q = [];
    if (/^[A-Za-z0-9_-]{1,40}$/.test(String(id || ""))) q.push("id=" + id);
    var a = parseInt(adultos, 10);
    if (a >= 1 && a <= 4) q.push("adultos=" + a);
    if (s && s.id) q.push("saida=" + encodeURIComponent(s.id), "cia=" + (String(s.cia).toLowerCase() === "costa" ? "costa" : "msc"), "noites=" + s.noites);
    if (/^\d{10,15}$/.test(String(w || ""))) q.push("w=" + w);
    var nc = parseInt(cr, 10);
    if (nc >= 1 && nc <= 4) q.push("cr=" + nc);
    if (/^\?t=/.test(String(pesq || ""))) q.push("pesq=" + encodeURIComponent(String(pesq).slice(1)));
    if (/^[A-Za-z0-9]{6}$/.test(String(n || ""))) q.push("n=" + n);
    if (ig === true) q.push("vi=ig");
    return q.length ? "?" + q.join("&") : "";
  }
  // VEIO DO INSTAGRAM, TAMBÉM NA VOLTA (Leonardo, 26/12/2026, tarefa 750, "Sim, os dois"): vale o ?o=ig do endereço ou a visita
  // guardada no aparelho (mv_ig, a hora em que entrou) há até 30 dias. Link pessoal do WhatsApp (id do cliente ou n) não usa o
  // guardado: esse cliente já está no CRM com a origem dele. ANTES: só o endereço, e quem voltava outro dia perdia a origem.
  var DIAS_IG = 30;
  function veioDoInstagram(busca, guardado, agora) {
    var b = String(busca || "");
    if (/[?&]o=ig(&|$)/.test(b)) return true;
    if (/[?&]n=[A-Za-z0-9]{6}(&|$)/.test(b) || /[?&]id=(?!site(?:&|$))[^&]/.test(b)) return false;
    var idade = agora - Number(guardado || NaN);
    return idade >= 0 && idade <= DIAS_IG * 86400000;
  }

  // TODA MENSAGEM DIZ QUE VEIO DO INSTAGRAM (Leonardo, 30/12/2026: "poderia ser lead Instagram orgânico até ele dar um nome"; "Sim,
  // pode fazer"): quem entrou pelo link do Instagram leva "Vim do Instagram." numa linha própria, no fim. A Fila lê essa frase
  // (negocio_site.do_instagram) e põe a origem; por isso o começo da mensagem não muda. Texto que já cita o Instagram ou o vídeo fica
  // como está. ANTES: só o botão ig-whats dizia, e quem tocava em Quero esta saída chegava como "Lead Whatsapp", sem origem.
  function marcaInstagram(texto, ig) {
    return ig === true && !/instagram|no (?:seu )?vídeo/i.test(texto) ? texto + "\n\nVim do Instagram." : texto;
  }

  // Dicas da pesquisa sem resultado (Leonardo, 18/12/2026: "dê dicas do que pode mudar... pode só ter um mini cruzeiro, ou
  // pode ter só um cruzeiro de mais noites, pode ser o tipo da cabine"): solta UMA escolha de cada vez (noites, cabine,
  // navio, companhia, datas) e só mostra a dica que faria aparecer saída. Nenhuma sozinha resolve = as dicas gerais.
  // ANTES: só "Nenhuma saída para esta pesquisa", sem dizer o que mudar.
  function dicasSemResultado(saidas, f, hoje) {
    // Só conta saída com preço, que dá para comprar (Leonardo, 18/12/2026, "sim"; caso dez 2026 + fins de semana, 5+ noites:
    // a dica mandava marcar "3 e 4" e só aparecia o MSC Divina 26/12 ESGOTADO). ANTES: contava também esgotada e sem preço.
    function acha(mudar) {
      return filtrar(saidas, Object.assign({}, f, mudar), hoje).lista.length > 0;
    }
    function soDuracao(t) { return acha({ t: t }); }
    if (f.g && acha({ g: "" })) return ["Com estas escolhas não tem saída com bebidas grátis. Em Bebidas, desmarque “Bebidas grátis” ou escolha outras datas e cabines."];
    var d = [], k = lerCabines(f.k), datas = !!(f.de || f.ate) || lerPeriodo(f.p).length > 0;
    if (f.t === "ts" && soDuracao("tc")) d.push("Nessas datas só tem travessia chegando a Santos. Em Noites, marque “Chegando a Santos” ou “As duas”.");
    if (f.t === "tc" && soDuracao("ts")) d.push("Nessas datas só tem travessia saindo de Santos. Em Noites, marque “Saindo de Santos” ou “As duas”.");
    if (f.t === "mini" && soDuracao("longo")) d.push("Nessas datas só tem cruzeiro de 5 noites ou mais. Em Noites, marque “5+” ou “Todas”.");
    if (f.t === "longo" && soDuracao("mini")) d.push("Nessas datas só tem mini cruzeiro, de 3 e 4 noites. Em Noites, marque “3 e 4” ou “Todas”.");
    if (k !== "todas" && acha({ k: "todas" }))
      d.push((k.split(".").length > 1 ? "As cabines marcadas não estão" : "A cabine " + NOME_CABINE[k] + " não está") +
        " disponível nessas datas. Em Cabine, marque “Qualquer uma”.");
    if (f.navio && acha({ navio: "" })) d.push("O " + f.navio + " não sai nessas datas. Em Companhia e navio, escolha “Todos os navios”.");
    if (f.cia && f.cia !== "todas" && acha({ cia: "todas", navio: "" })) d.push("Nessas datas só tem saída de outra companhia. Em Companhia e navio, marque “MSC e Costa”.");
    // Fins de semana travando (Leonardo, 18/12/2026, "sim"; caso dez 2026 + jan 2027 + fins de semana, 5+ noites: sem o
    // "Fins de semana", janeiro tem 14 saídas de 7 noites). Vem no lugar da dica genérica de datas.
    var ps = lerPeriodo(f.p), semFds = ps.filter(function (x) { return !eFds(x); });
    if (!(f.de || f.ate) && semFds.length < ps.length && acha({ p: semFds.join(".") }))
      d.push("Fins de semana mostra só cruzeiros curtos, que faltam no máximo 2 dias de trabalho." +
        (f.t === "longo" ? " Para 5 noites ou mais, desmarque Fins de semana." : " Desmarque Fins de semana para ver as outras saídas."));
    else if (f.de && !f.ate && acha({ de: "", ate: "", p: "" })) d.push("Você marcou só o dia do embarque, então aparecem apenas as saídas desse dia. Marque também a data da volta para ver um período.");
    else if (datas && acha({ de: "", ate: "", p: "" })) d.push("Nessas datas não tem saída com o que você escolheu. Experimente abrir mais o período ou escolher outro mês.");
    if (d.length) return d;
    if (eTrav(f.t)) return ["As travessias são poucas por ano. Marque “Todas as datas” e veja também a outra temporada.",
      "Em Cabine, marque “Qualquer uma”: nem toda cabine está disponível em todas as saídas."];
    return ["Experimente outras datas: as saídas mudam bastante de um mês para outro.",
      "Em Noites, marque “Todas”: às vezes só tem mini cruzeiro ou só cruzeiro mais longo.",
      "Em Cabine, marque “Qualquer uma”: nem toda cabine está disponível em todas as saídas."];
  }

  // ALERTA DE MUITO VENDIDO NO SALVAR (Leonardo, 18/12/2026: "esse aviso tem que ser para o cliente... para a pessoa já ter a
  // consciência de que esse pode ser o menor preço"; textos aprovados): para cada saída da pesquisa (com preço na cabine do
  // card), o % vendido da cabine (vendT) ou, sem vendT, o da saída (vend). Só ACIMA de 50% (50 exato não entra: segue no
  // aviso de queda). Até 3, das mais vendidas. todas = true quando toda saída com preço passou de 50% (a janela não promete
  // aviso de queda). cabDe(s) = cabine do card; temPreco(s, c) = a cabine tem preço.
  // AS 3 MELHORES PRIMEIRO (21/12/2026): saiu em 22/12/2026 (Leonardo: "Tudo bem mostrar todas"); pesquisaAmpla e
  // cortarMelhores foram apagadas, a lista mostra todas as saidas.

  function alertaVendido(saidas, cabDe, temPreco) {
    var lin = [], comPreco = 0;
    (saidas || []).forEach(function (s) {
      var c = cabDe(s);
      if (!c || !temPreco(s, c)) return;
      comPreco++;
      var v = s.vendT ? s.vendT[c] : s.vend;
      if (typeof v !== "number" || v <= 50) return;
      lin.push({ v: v, s: s, c: s.vendT ? c : "" });
    });
    lin.sort(function (a, b) { return b.v - a.v || (a.s.embarque < b.s.embarque ? -1 : 1); });
    var esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
    var dm = function (iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7); };
    return {
      todas: comPreco > 0 && lin.length === comPreco,
      linhas: lin.slice(0, 3).map(function (x) {
        var quem = x.c ? "A " + NOME_CABINE[x.c] + " do " + esc(x.s.navio) + " de " + dm(x.s.embarque) + " já está " + x.v + "% vendida. É bem pouco provável que o preço dela baixe"
          : "O " + esc(x.s.navio) + " de " + dm(x.s.embarque) + " já está " + x.v + "% vendido. É bem pouco provável que o preço baixe";
        return "⚠️ " + quem + ": <b>este pode ser o menor preço.</b>";
      })
    };
  }

  var api = { eTrav: eTrav, grupo: grupo, trecho: trecho, juntarTravessias: juntarTravessias, histDe: histDe, maisBaratosQueSoft: maisBaratosQueSoft, addDias: addDias, alertaVendido: alertaVendido, dicasSemResultado: dicasSemResultado, diasDeTrabalho: diasDeTrabalho, FERIADOS: FERIADOS, temAlerta: temAlerta, escolherDias: escolherDias, historicoCupom: historicoCupom, soComBebida: soComBebida, caminhoSuave: caminhoSuave, pacoteNoHistorico: pacoteNoHistorico, faixaPreco: faixaPreco, conviteCalc: conviteCalc, linkCalc: linkCalc, veioDoInstagram: veioDoInstagram, saidaDaCalc: saidaDaCalc, saidasDaCalc: saidasDaCalc, criancasPagantes: criancasPagantes, temporada: temporada, temporadas: temporadas, lerCabines: lerCabines, cabinesDe: cabinesDe, temTipo: temTipo, soYachtClub: soYachtClub, semYachtClub: semYachtClub, nomeTemporada: nomeTemporada, mesesDaTemporada: mesesDaTemporada, periodoLink: periodoLink, paginar: paginar, mascaraData: mascaraData, lerDataBR: lerDataBR, dataBR: dataBR,
    semanasDoMes: semanasDoMes, somaMes: somaMes, tocarDia: tocarDia, diaDaSemana: diaDaSemana, nomeMesCurto: nomeMesCurto, MESES: MESES,
    LISTAS: LISTAS, PADRAO: PADRAO, CARNAVAL: CARNAVAL, lerPeriodo: lerPeriodo, lerData: lerData, nomeMes: nomeMes,
    nomePeriodo: nomePeriodo, janela: janela, mesesComSaida: mesesComSaida, CABINES: CABINES, NOME_CABINE: NOME_CABINE, nomeCab: nomeCab, NOME_NIVEL: NOME_NIVEL, NOME_PACOTE: NOME_PACOTE, rotulo: rotulo, minusc: minusc, rotuloOficial: rotuloOficial,
    lerIdades: lerIdades, codigoIdades: codigoIdades, faltaIdade: faltaIdade, textoIdades: textoIdades, lotacao: lotacao, pesquisaDaQueda: pesquisaDaQueda, textoSemCabine: textoSemCabine, gente: gente, msgIdades: msgIdades, msgSaida: msgSaida, msgQuero: msgQuero, saidaQuero: saidaQuero, PERGUNTAS_SAIDA: PERGUNTAS_SAIDA, TEXTO_CUPOM: TEXTO_CUPOM, TEXTO_PREVENDA: TEXTO_PREVENDA, PREVENDA: PREVENDA, prevendaVale: prevendaVale, naPrevenda: naPrevenda, temPrevenda: temPrevenda, faixaPrevenda: faixaPrevenda, VOYAGERS: VOYAGERS, comCupom: comCupom,
    lerPesquisa: lerPesquisa, volta: volta, doTipo: doTipo, noPeriodo: noPeriodo, pacote: pacote, rotaTexto: rotaTexto, paradas: paradas, paradasAlternam: paradasAlternam, nomeCurto: nomeCurto, total: total, precoOrdem: precoOrdem,
    PROMOS: PROMOS, ORDEM_PROMO: ORDEM_PROMO, ePromo: ePromo, promosDe: promosDe, temCredito: temCredito, temCupom: temCupom, codCupom: codCupom, codNaCab: codNaCab, validadeCupom: validadeCupom, semCupomVencido: semCupomVencido, cupomDoDia: cupomDoDia, faixaCupom: faixaCupom, pesquisaDaFaixa: pesquisaDaFaixa, comPacoteDaPromo: comPacoteDaPromo, trocarPacote: trocarPacote, temBebidaGratis: temBebidaGratis,
    incluso: incluso, comExperience: comExperience, comPromo: comPromo, preparar: preparar, voyagersNo: voyagersNo, temGratis: temGratis, gratisOutras: gratisOutras, fraseGratis: fraseGratis,
    filtrar: filtrar, doCia: doCia, partesCia: partesCia, tocarCia: tocarCia, ciaMarcada: ciaMarcada, nomeCia: nomeCia, esgotadaNa: esgotadaNa, outraComPreco: outraComPreco, maisProximas: maisProximas, pesquisaDe: pesquisaDe, mesmaPesquisa: mesmaPesquisa, montarEnvio: montarEnvio,
    marcaInstagram: marcaInstagram, linkPesquisa: linkPesquisa, resumo: resumo, resumoBarra: resumoBarra, seloCia: seloCia, conferirWhats: conferirWhats, linhaDoTempo: linhaDoTempo };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.MV = api;
})(this);
