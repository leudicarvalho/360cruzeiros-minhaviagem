// Painel "Caíram de preço" no topo do Minha Viagem. Lê dados/quedas.json (feito por gerar_quedas.js) e mostra o preço que está
// no precos.json AGORA. Sem 3 quedas valendo, o painel não aparece. Não grava nada no aparelho do cliente.
(function (raiz) {
  "use strict";
  var CAB = { int: "Interna", ext: "Externa", var: "Varanda", sui: "Suíte", yc: "Yacht Club", yc2: "Yacht Club" }, MES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rs(n) { return "R$ " + Math.round(n).toLocaleString("pt-BR"); }
  function nome(x) { return x.tema ? x.navio.replace(/ (20\d\d|\d\d\/\d\d)/, "").split(/ - |: /)[0] : x.navio; }
  function sub(x) { var t = x.tema && (x.navio.split(" - ")[1] || (/^Zeca/.test(x.navio) ? "Samba" : "Temático")); return [x.tema ? t : x.festa, x.noites + " noites"].filter(Boolean).join(" · "); }
  function precoAgora(MV, saidas, x) {
    var s0 = saidas.filter(function (s) { return s.id === x.id; })[0]; if (!s0) return null;
    var s = MV.preparar(s0, { a: 2, c: 0, b: "sem", k: "todas", p: "todas", cia: "todas" }), o = (s.ocup || {})["2"], v = o && o.cab[x.cab];
    if (typeof v !== "number" || o.inc && o.inc[x.cab]) return null;   // só vendida com bebida: não é "sem bebidas"
    return { por: Math.ceil(v / 2), exato: v / 2 };
  }
  function link(x) { return "?t=todos&a=2&c=0&b=sem&k=" + x.cab + "&cia=" + x.cia + "&de=" + x.embarque + "&ate=" + x.embarque; }
  // PAINEL DE QUEM JÁ PESQUISOU (Leonardo, 25/12/2026: "Pode fazer"): o que baixou nas saídas da pesquisa dele desde o dia em que
  // a viu pela primeira vez neste aparelho (dia = a leitura de preços daquele dia). Mesma conta da página (MV.linhaDoTempo e MV.total:
  // pessoas, cabine e pacote dele) e a régua do aviso do WhatsApp: 5% e R$ 100 no total, até 35% (acima = valor estranho), com
  // o preço lido naquele mesmo dia. O CUPOM CONTA COMO QUEDA (Leonardo, 25/12/2026: "O cupom é uma queda real"; "Sim, contar"; ANTES:
  // o preço sem ele também tinha que cair), só onde a leitura de hoje o aplicou naquela saída e cabine. Criança ou 5+ pessoas: sem painel (preço é o máximo).
  // Qualquer cabine = só a mais em conta de hoje, e só se ela ficou abaixo da mais em conta daquele dia (revisão de 25/12: a Interna
  // esgotava, a Varanda caía e o painel dizia "baixou" com o menor preço da saída mais alto). null = nada baixou.
  var BEB = { sem: "sem bebidas", soft: "com o pacote sem álcool", basico: "com o pacote alcoólico básico", premium: "com o pacote alcoólico premium" };
  // aviso = {dia, saidas: {"id~cabine": dia}} do link do aviso de queda (&dq= e &ds=): as saídas da mensagem entram primeiro, sem o
  // corte de cabine mais em conta e com o preço "estava" do dia de cada uma (a última leitura até ele), porque o cliente
  // tem que achar aqui a mesma saída, o mesmo preço e o mesmo dia da mensagem (25/12/2026).
  // YACHT CLUB: de 22 a 25/12/2026 a leitura só trazia o cupom da categoria mais barata. Dia em que a lotação tinha cupom e a
  // categoria de hoje ficou sem ele não serve de "estava": o preço não mudou, só não era lido. Mesma regra do alerta_queda.py
  // (cupom_yc_desde e precos_do_dia). Vale até o 1º dia em que a leitura trouxe as duas categorias na mesma lotação.
  function ycSemLer(hist) {
    var tem = function (h, k, i) { return (h[k] || []).some(function (q) { return q[0] === i; }); }, desde = Infinity;
    Object.keys(hist.saidas || {}).forEach(function (id) { Object.keys(hist.saidas[id]).forEach(function (a) {
      var h = hist.saidas[id][a]; if (h.cp_yc && h.cp_yc2) h.cp_yc.forEach(function (q) { if (q[0] < desde && tem(h, "cp_yc2", q[0])) desde = q[0]; });
    }); });
    return function (id, a, cab, dia) {
      var h = (hist.saidas[id] || {})[a], i = hist.dias.indexOf(dia);
      if (!/^yc/.test(cab) || !h || i >= desde || tem(h, "cp_" + cab, i)) return false;
      return Object.keys(h).some(function (k) {
        if (/^cp_/.test(k)) return tem(h, k, i);
        if (!/^tar_/.test(k)) return false;
        var u = h[k].filter(function (q) { return q[0] <= i; }).pop(); return !!u && (u[2] > 0 || u[4] > 0);
      });
    };
  }
  function pessoal(MV, hist, precos, pesq, dia, hoje, aviso) {
    if (pesq && MV.eTrav(pesq.t)) hist = hist && hist.trav;   // travessia: o histórico dela (29/12/2026)
    if (!dia || !(dia < precos.leitura) || !hist || !hist.dias || !hist.dias.length) return null;
    var f = Object.assign({}, pesq, { b: pesq.b === "entender" ? "sem" : pesq.b, ordem: "preco", navio: pesq.navio || "", g: "", cia: pesq.cia || "todas", cadaPorto: !!aviso }), a = MV.lotacao(f), out = [], yc = false;
    if (f.c !== "0" || a === "5") return null;
    var semLer = ycSemLer(hist), noDia = function (s, c) { return MV.linhaDoTempo(hist, s.id, a, c, f.b).filter(function (p) { return p[0] === dia; })[0]; };
    MV.filtrar(precos.saidas, f, hoje || precos.leitura).lista.forEach(function (s) {
      if (s.bebidas === "a bordo" && f.b !== "sem") return;   // temático não tem o pacote da pesquisa: a nota não pode dizer que tem
      var cabs = MV.cabinesDe(f.k).map(function (c) { return { c: c, v: MV.total(s, a, c, f.b) }; }).filter(function (x) { return typeof x.v === "number"; }).sort(function (x, y) { return x.v - y.v; }), melhor = null;
      (f.k === "todas" ? cabs.slice(0, 1) : cabs).forEach(function (x) {
        var pts = MV.linhaDoTempo(hist, s.id, a, x.c, f.b), ul = pts[pts.length - 1], da = aviso && aviso.saidas[s.id + "~" + x.c], av = !!da, ref = av ? pts.filter(function (p) { return p[0] <= da; }).pop() : noDia(s, x.c);
        if (!ref || !ul || ul[0] !== precos.leitura || !ref[1] || !ul[1] || ref[3] || ul[3] || Math.abs(ul[1] - x.v) > 2 || semLer(s.id, a, x.c, ref[0])) return;
        var d = ref[1] - x.v, p = d / ref[1];
        if (d < 100 || p < 0.05 || p > 0.35) return;
        if (!av && f.k === "todas" && MV.cabinesDe(f.k).some(function (c) { var r = noDia(s, c); return r && r[1] && r[1] <= x.v; })) return;
        if (!melhor || (av && !melhor.av) || (av === melhor.av && d > melhor.d)) melhor = { av: av, em: av && da !== aviso.dia ? da : "", d: d, c: x.c, de: ref[1], por: x.v };
      });
      if (!melhor) return;
      var v = s.vendT ? s.vendT[melhor.c] : s.vend, cia = s.tema ? "tematico" : String(s.cia).toLowerCase(), n = +a;
      out.push({ id: s.id, navio: s.tema || s.navio, tema: !!s.tema, cia: cia, embarque: s.embarque, noites: s.noites, cab: melhor.c, d: melhor.d, av: melhor.av, em: melhor.em ? melhor.em.slice(8) + "/" + melhor.em.slice(5, 7) : "", vend: v >= 50 ? v : null, festa: s.trav ? MV.trecho(s) : null, viagem: s.viagem || s.id, yc: (f.b === "sem" || /^yc/.test(melhor.c)) && !!MV.incluso(s, a, melhor.c),
        antes: Math.round(melhor.de / n), agora: Math.round(melhor.por / n), q: "?t=" + (s.trav ? "t" + s.trav : "todos") + "&a=" + a + "&c=0&b=" + f.b + "&k=" + (melhor.c === "yc2" ? "yc" : melhor.c) + "&cia=" + cia + "&de=" + s.embarque + "&ate=" + s.embarque });
    });
    if (!out.length) return null;
    // travessia: um porto por viagem, o do aviso primeiro (29/12/2026)
    out = out.sort(function (x, y) { return (y.av - x.av) || y.d - x.d; }).filter(function (x, i, l) { return l.map(function (y) { return y.viagem; }).indexOf(x.viagem) === i; }).slice(0, 3).sort(function (x, y) { return x.embarque < y.embarque ? -1 : 1; });
    yc = out.some(function (x) { return x.yc; });
    var dl = aviso ? aviso.dia : dia, dm = dl.slice(8) + "/" + dl.slice(5, 7);
    return { novo: true, hoje: out, antes: [], pessoal: { dia: dm, nota: "12x sem juros. Preço por pessoa, " + (a === "1" ? "1 adulto" : a + " adultos") + " na cabine, com taxas, " + (yc && out.every(function (x) { return x.yc; }) ? "com bebidas" : BEB[f.b] + (yc && f.b === "sem" ? " (as que já incluem, com bebidas)" : "")) + ". Riscado: o preço de " + dm + "" + (out.some(function (x) { return x.em; }) ? ", ou do dia escrito ao lado." : ".") } };
  }
  // Chave de dados/desde.json (gerar_desde.js): o sorteio do aparelho (mv_dev) + pesquisa, embaralhados (cyrb53). Nunca o
  // código do cliente: são 6 números, e a revisão de 25/12 mostrou que dava para descobrir tentando todos.
  function chaveDia(quem, pesquisa) {
    var t = quem + "|" + pesquisa, a = 0xdeadbeef, b = 0x41c6ce57;
    for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  // MAIOR QUEDA PRIMEIRO (Leonardo, 26/12/2026: "Primeiro os que mais caíram de preço"): a % mostrada na etiqueta; empate = embarque mais
  // cedo. As 6 saídas do painel são as mesmas de antes (as 3 do dia e as 3 seguintes), só a ordem muda. ANTES: por data de embarque.
  function maiorQueda(x, y) { return caiu(y) - caiu(x) || (x.embarque < y.embarque ? -1 : x.embarque > y.embarque ? 1 : 0); }
  // o que mostrar: {hoje: [3], antes: [...]}; null = sem bloco
  function montar(MV, q, precos) {
    if (!q || !q.posts || !q.posts.length) return null;
    var p = q.posts.slice().sort(function (a, b) { return a.dia < b.dia ? 1 : -1; });
    // vivo = ainda à venda e 10% ou mais abaixo do preço típico, com o preço de agora
    var vivo = function (x) { var v = precoAgora(MV, precos.saidas, x); return !v || !(x.antes > 0) || !(v.exato <= x.antes * 0.9) ? null : Object.assign({}, x, { agora: v.por }); };   // já com o cupom que vale hoje nesta saída
    var novo = p[0].dia === precos.leitura, hoje = novo ? p[0].saidas.map(vivo).filter(Boolean) : [], vi = {}, antes = [];
    if (hoje.length < 3) { novo = false; hoje = []; }
    hoje.forEach(function (x) { vi[x.id] = 1; });
    p.slice(novo ? 1 : 0).forEach(function (d) { d.saidas.forEach(function (x) { if (vi[x.id]) return; vi[x.id] = 1; var y = vivo(x); if (y) antes.push(y); }); });
    // Dia sem 3 quedas novas: mostra as que continuam valendo, porque o direct do Instagram manda olhar o topo da página
    if (!novo) { if (antes.length < 3) return null; hoje = antes.splice(0, 3); }
    var seis = hoje.concat(antes.slice(0, 3)).sort(maiorQueda);
    return { novo: novo, hoje: seis.slice(0, 3), antes: seis.slice(3).concat(antes.slice(3, 9).sort(maiorQueda)) };
  }
  // AS SAÍDAS DO VÍDEO (Leonardo, 25/12/2026: "não é para mostrar as que mais caíram"): quem comenta num Reels abre a página com &vd=<número
  // do post> e vê as saídas DAQUELE vídeo (dados/videos.json, feito por minhaviagem/quedas/videos.js), na ordem dele, com o preço do vídeo e o
  // de hoje. Subiu = continua. Sem preço hoje, esgotada ou já embarcada = continua, com o pedido de nova cotação. Nenhuma outra entra no lugar.
  // As outras quedas só em "Veja mais quedas", e só em vídeo de QUEDA. null = post sem registro.
  function video(MV, vs, id, q, precos, linkWhats) {
    var v = vs && vs.v && Object.prototype.hasOwnProperty.call(vs.v, id) && vs.v[id]; if (!v || !v.saidas || !v.saidas.length) return null;
    var dia = v.dia.slice(8) + "/" + v.dia.slice(5, 7), ids = {};
    var hoje = v.saidas.map(function (x) {
      ids[x.id] = 1;
      var s0 = precos.saidas.filter(function (s) { return s.id === x.id; })[0], s = s0 && MV.preparar(s0, { a: 2, c: 0, b: "sem", k: "todas", p: "todas", cia: "todas" }), o = s && (s.ocup || {})["2"], p = o && o.cab[x.cab];
      if (p && !/^yc/.test(x.cab) && o.inc && o.inc[x.cab]) p = undefined;   // hoje só vendida com bebida: não é o "sem bebidas" do vídeo, fica Consulte (revisão de 25/12/2026)
      var foi = x.embarque <= precos.leitura, y = Object.assign({}, x, { doVideo: dia, vend: null, agora: !foi && typeof p === "number" ? Math.ceil(p / 2) : null });
      if (y.agora === null) {
        y.sem = foi ? "Já embarcou" : p === null ? "Esgotada" : "Consulte";
        y.wa = linkWhats("Oi, Leonardo! Vi no vídeo de " + dia + " o cruzeiro " + nome(x) + ", de " + x.embarque.split("-").reverse().join("/") + ", " + x.noites + " noites, cabine " + CAB[x.cab] + ". " + (foi ? "Quero ver outra data parecida." : "Quero uma nova cotação."));
      }
      return y;
    });
    var g = v.palavra === "QUEDA" ? montar(MV, q, precos) : null, yc = hoje.every(function (x) { return /^yc/.test(x.cab) && !x.tema; });
    return { novo: true, hoje: hoje, antes: g ? g.hoje.concat(g.antes).filter(function (x) { return !ids[x.id]; }).slice(0, 9).sort(maiorQueda) : [],
      video: { dia: dia, titulo: hoje.length === 1 ? "O cruzeiro do vídeo" : "Os cruzeiros do vídeo", nota: "12x sem juros. Preço por pessoa, com 2 adultos na cabine, com taxas, " + (yc ? "com bebidas" : "sem bebidas") + ". O preço do vídeo era o de " + dia + "; o destacado é o de hoje e pode mudar. Confira as regras da tarifa comigo antes de fechar." + (g ? " Nas outras quedas, riscado é o preço típico dos últimos 30 dias." : "") } };
  }
  // VÍDEO SEM REGISTRO (Leonardo, 25/12/2026: "Pode fazer os três"): o direct promete o que a pessoa viu, então a página diz que ainda não
  // tem, chama no WhatsApp e deixa as quedas gerais embaixo. ANTES: abria as quedas gerais sem avisar, com outros navios.
  function semRegistro(MV, q, precos, linkWhats) {
    return Object.assign({ hoje: [], antes: [] }, montar(MV, q, precos), { aviso: linkWhats("Oi, Leonardo! Comentei no seu vídeo do Instagram e quero saber a data e o preço de hoje do cruzeiro que apareceu nele.") });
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
  // 12x POR PESSOA NO PAINEL (Leonardo, 26/12/2026: "aqui tem que ter um jeito de ser 12x também e por pessoa"): as plaquinhas mostram a
  // parcela (por pessoa / 12, para cima, a mesma conta do parc() do card) e a linha de baixo diz "por pessoa" e o de/por cheio, que é a
  // comparação da queda. ANTES: preço cheio nas plaquinhas e só "de R$ X" embaixo.
  function num(x) { var t = Math.ceil(Math.round(x.agora) / 12).toLocaleString("pt-BR"); while (t.length < 3) t = " " + t; return t; }
  // "Mais detalhes" (Leonardo, 25/12/2026: "a pessoa pode não saber que tem que clicar na linha"): a linha inteira é o link e o botão
  // faz parte dela, então tocar no botão ou em qualquer ponto da linha abre a mesma saída.
  function item(x) {
    if (x.doVideo) return itemVideo(x);
    var d = data(x), extra = [sub(x), CAB[x.cab]].join(" · "), sit = x.vend >= 50 ? ' <span class="q-v">· <b>' + x.vend + "% vendida</b></span>" : "";
    var fala = [nome(x), d[0] + " de " + d[1] + " de " + x.embarque.slice(0, 4), sub(x), "cabine " + CAB[x.cab], "12x de R$ " + num(x).trim() + " por pessoa", "de " + rs(x.antes) + " por " + rs(x.agora), x.vend >= 50 ? x.vend + "% vendida" : "", "mais detalhes"].filter(Boolean).join(", ");
    return '<a class="q-item" href="#quedas" data-q="' + esc(x.q || link(x)) + '" data-queda="' + esc(x.id) + '" data-kcab="' + x.cab + '" aria-label="' + esc(fala) + '"><span class="q-data">' + d.map(function (t) { return "<span>" + placas(t) + "</span>"; }).join("") + '</span><span class="q-nome">' + placas(nome16(x)) + '</span><span class="q-info">' + esc(extra) + sit + '</span><span class="q-de"><b>por pessoa</b> <span>de <s>' + rs(x.antes) + '</s>' + (x.em ? " em " + esc(x.em) : "") + ' por ' + rs(x.agora) + '</span></span><em class="q-cai">-' + caiu(x) + '%</em><span class="q-preco"><b>12x R$</b>' + placas(num(x), "q-am") + '</span><span class="q-bt">Mais detalhes</span></a>';
  }
  // linha de uma saída do vídeo: sem o selo de queda e sem nada riscado, porque o preço pode até ter subido
  function itemVideo(x) {
    var d = data(x), sem = x.agora === null, bt = !sem ? "Mais detalhes" : x.sem === "Já embarcou" ? "Consultar outra data" : "Consultar nova cotação", noVideo = "No vídeo, em " + x.doVideo + ": " + rs(x.por);
    var fala = [nome(x), d[0] + " de " + d[1] + " de " + x.embarque.slice(0, 4), sub(x), "cabine " + CAB[x.cab], noVideo, sem ? x.sem : "hoje 12x de R$ " + num(x).trim() + " por pessoa, " + rs(x.agora), bt.toLowerCase()].filter(Boolean).join(", ");
    return '<a class="q-item q-video" ' + (sem ? 'href="' + esc(x.wa) + '" target="_blank" rel="noopener"' : 'href="#quedas" data-q="' + esc(link(x)) + '" data-queda="' + esc(x.id) + '" data-kcab="' + x.cab + '"') + ' aria-label="' + esc(fala) + '"><span class="q-data">' + d.map(function (t) { return "<span>" + placas(t) + "</span>"; }).join("") + '</span><span class="q-nome">' + placas(nome16(x)) + '</span><span class="q-info">' + esc([sub(x), CAB[x.cab]].join(" · ")) + '</span><span class="q-de">' + (sem ? "" : "<b>por pessoa</b> <span>hoje " + rs(x.agora) + "</span> ") + '<span>' + esc(noVideo) + '</span></span><span class="q-preco">' + (sem ? '<b class="q-sem">' + esc(x.sem) + "</b>" : "<b>12x R$</b>" + placas(num(x), "q-am")) + '</span><span class="q-bt">' + bt + "</span></a>";
  }
  var NAVIO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 3h4v3h3v4l4 1.5-2.5 6.5h-13L3 11.5 7 10V6h3Zm-1 5v1.3l3-1.1 3 1.1V8Z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M2 20.5q2.5-2 5 0t5 0 5 0 5 0"/></svg>';
  // MAIS 3 QUEDAS NA VIRADA (Leonardo, 26/12/2026: "o veja mais quedas some, no lugar, quando tem o efeito da troca, vão ser exibidas
  // mais 3 quedas diferentes"): no painel geral a cada minuto as plaquinhas viram e entram as outras 3 (6 no total); no seguinte
  // voltam as primeiras. Com menos de 3 outras, completa com as primeiras. Só o painel do vídeo segue com "Veja mais quedas":
  // quem vem dele tem que achar parado o que viu. ANTES: a lista ficava fechada atrás do "Veja mais quedas" em todos.
  function paginas(m) {
    if (m.video || m.pessoal || !m.antes.length) return [m.hoje];
    var o = m.antes.slice(0, 3); return [m.hoje, o.concat(m.hoje.slice(0, 3 - o.length)).sort(maiorQueda)];
  }
  // SETAS NA FAIXA AMARELA (Leonardo, 26/12/2026: "colocar um para o cliente mesmo trocar as 3 que estão sendo exibidas. Um para frente
  // e um para trás"): só quando há outra página (painel geral com mais quedas). Tocar troca na hora, com as plaquinhas virando, e a
  // troca sozinha do minuto espera 1 minuto inteiro depois do último toque, para não tirar da tela o que a pessoa escolheu ver.
  var SETA = function (d) { return '<button type="button" class="q-seta" data-seta="' + d + '" aria-label="' + (d < 0 ? "Ver as 3 quedas anteriores" : "Ver as próximas 3 quedas") + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="' + (d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg></button>'; };
  function html(m) {
    var aviso = m.aviso ? '<div class="q-aviso"><p>Ainda não coloquei aqui o cruzeiro deste vídeo. Me chama no WhatsApp que eu te mando a data e o preço de hoje.</p><a class="q-bt" href="' + esc(m.aviso) + '" target="_blank" rel="noopener">Falar no WhatsApp</a></div>' : "";
    if (!m.hoje.length) return aviso;
    var setas = paginas(m).length > 1;
    return aviso + '<div class="q-topo' + (setas ? " q-com-setas" : "") + '">' + NAVIO + '<div><h2>' + (m.video ? m.video.titulo : m.pessoal ? 'Baixou na sua pesquisa' : 'Caíram de preço') + '</h2><span>' + (m.video ? 'Preço de hoje' : m.pessoal ? 'Desde ' + m.pessoal.dia : 'Saídas de Santos') + '</span></div>' + (setas ? '<div class="q-setas">' + SETA(-1) + SETA(1) + '<span class="q-anuncio" aria-live="polite"></span></div>' : "") + '<div class="q-relogio" aria-hidden="true">' + placas("00:00:00") + "</div></div>" +
      '<div class="q-cap" aria-hidden="true"><span>Embarque</span><span>Navio</span><span>Por pessoa</span></div><div class="q-pgs">' + paginas(m).map(function (g, i) { return '<div class="q-grade q-pg' + (i ? " q-fora" : "") + '">' + g.map(item).join("") + "</div>"; }).join("") + "</div>" +
      (m.video && m.antes.length ? '<details class="q-mais"><summary>Veja mais quedas</summary><div class="q-grade">' + m.antes.map(item).join("") + "</div></details>" : "") +
      '<p class="q-nota">' + (m.video ? esc(m.video.nota) : m.pessoal ? esc(m.pessoal.nota) : '12x sem juros. Preço por pessoa, com 2 adultos na cabine, com taxas, sem bebidas. Riscado: preço típico dos últimos 30 dias, na tarifa mais em conta de cada dia. A tarifa pode ter mudado: confira as regras comigo antes de fechar.') + '</p>';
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
    var l = [].filter.call(caixa.querySelectorAll(".q-item .q-l"), function (e) { return e.offsetParent !== null && !e.closest(".q-fora"); }).map(function (e, i) { return { e: e, n: 9 + (i % 33) / 2.5 + Math.random() * 5 | 0 }; });
    var t = setInterval(function () {
      var falta = 0;
      l.forEach(function (x) { if (x.n < 0) return; falta++; virar(x.e, x.n === 0 ? x.e.getAttribute("data-c") : LETRAS[Math.random() * 36 | 0]); x.n--; });
      if (!falta) { clearInterval(t); caixa._mexendo = false; if (fim) fim(); }
    }, 90);
    return true;
  }
  // mostra as outras 3, começando com as letras das que saem; quem está com o mouse ou o teclado no painel não perde a linha
  // passo = 1 (padrão) para frente, -1 para trás; mao = toque nas setas: vale mesmo com o mouse em cima e no meio da virada (aí a
  // página nova já entra com as letras certas, sem copiar as da que sai)
  function trocar(caixa, calmo, passo, mao) {
    var g = caixa.querySelectorAll(".q-pg"); if (g.length < 2 || caixa._mexendo && !mao) return false;
    if (!mao && (raiz.matchMedia && raiz.matchMedia("(hover: hover)").matches && caixa.matches(":hover") || caixa.querySelector(":focus-visible"))) return false;
    var sai = 0; for (var k = 0; k < g.length; k++) if (!g[k].classList.contains("q-fora")) { sai = k; break; }
    var vem = ((sai + (passo || 1)) % g.length + g.length) % g.length, a = g[sai].querySelectorAll(".q-l"), b = g[vem].querySelectorAll(".q-l");
    if (!calmo && !caixa._mexendo) for (var i = 0; i < b.length; i++) if (a[i]) b[i].textContent = a[i].textContent;
    g[sai].classList.add("q-fora"); g[vem].classList.remove("q-fora"); return true;
  }
  // "MAIS DETALHES" MOSTRA TODAS (Leonardo, 27/12/2026: "fica ruim quando eu clico em mais detalhes e fica apenas uma saída"; "Pode fazer"):
  // a lista abre com as saídas do painel em que ele tocou (as 6 do geral, as do vídeo ou as da pesquisa dele), a tocada em primeiro e
  // as outras na ordem do painel (no geral, maior queda primeiro). ANTES: só a tocada. itens = [{id, cab}]; repetida entra uma vez.
  function fila(itens, id) {
    var vi = {}, l = itens.filter(function (x) { return !vi[x.id] && (vi[x.id] = 1); });
    return l.filter(function (x) { return x.id === id; }).concat(l.filter(function (x) { return x.id !== id; }));
  }
  // o mesmo que MV.filtrar, só com as saídas da fila e na ordem dela. Esgotada para as pessoas dele sai da lista. Cada saída com a
  // cabine do SEU card (kDe): "qualquer cabine" não conta o Yacht Club, e a que só tinha ele sumia com aviso falso (revisão de 27/12/2026)
  function lista(MV, saidas, itens, f, hoje, kDe) {
    var o = { lista: [], esgotadas: [], semPreco: [] };
    itens.forEach(function (x) {
      var s0 = saidas.filter(function (s) { return s.id === x.id; }); if (!s0.length) return;
      var r = MV.filtrar(s0, Object.assign({}, f, { k: kDe(s0[0]) }), hoje);
      o.lista = o.lista.concat(r.lista); o.semPreco = o.semPreco.concat(r.semPreco);
    });
    return o;
  }
  // cabines do card: a que caiu. outras = ele pesquisou para outras pessoas: todas, e na queda de Yacht Club as 3 em que ele aparece
  function cabinesDoCard(cab, outras) { var yc = /^yc/.test(cab); return outras ? (yc ? "var.sui.yc" : "todas") : yc ? "yc" : cab; }
  // saída tocada sem cabine para as pessoas dele, com as outras quedas logo abaixo (Leonardo, 27/12/2026: "Usar o texto novo"). ANTES: "Quer
  // ver outras datas?", que segue quando não sobra nenhuma queda (volta a pesquisa dele) e no painel do vídeo.
  function semCabine(MV, f, tipo, sobrou) {
    var t = MV.textoSemCabine(f); return sobrou && tipo === "geral" ? t.replace("Quer ver outras datas?", sobrou === 1 ? "Veja abaixo a outra que caiu de preço." : "Veja abaixo as outras que caíram de preço.") : t;
  }
  function titulo(tipo, n) {
    if (tipo === "video") return n === 1 ? "O cruzeiro do vídeo" : "Os cruzeiros do vídeo";
    return "<em>" + n + "</em> " + (n === 1 ? "saída" : "saídas") + (tipo === "pessoal" ? (n === 1 ? " que baixou" : " que baixaram") + " na sua pesquisa" : (n === 1 ? " que caiu" : " que caíram") + " de preço");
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
        if (min !== null && m !== min) { if (!(Date.now() - (caixa._mao || 0) < 60000)) trocar(caixa, calmo); if (!calmo) embaralhar(caixa); }
        min = m;
      }
      setTimeout(bate, 1005 - Date.now() % 1000);
    }
    bate(); if (!calmo) embaralhar(caixa);
    [].forEach.call(caixa.querySelectorAll(".q-seta"), function (b) {
      b.onclick = function (ev) {
        ev.preventDefault(); caixa._mao = Date.now(); var mexia = caixa._mexendo;
        if (!trocar(caixa, calmo, +b.getAttribute("data-seta"), true)) return;
        if (!calmo && !mexia) embaralhar(caixa);
        // leitor de tela: só no toque (a troca do minuto não fala), com o número da página para a frase mudar a cada toque (revisão de 26/12/2026)
        var g = caixa.querySelectorAll(".q-pg"), av = caixa.querySelector(".q-anuncio"), k = 0; for (var i = 0; i < g.length; i++) if (!g[i].classList.contains("q-fora")) k = i;
        if (av) av.textContent = "Mostrando outras 3 quedas, " + (k + 1) + " de " + g.length + ".";
      };
    });
  }
  var api = { fila: fila, lista: lista, cabinesDoCard: cabinesDoCard, semCabine: semCabine, titulo: titulo, chaveDia: chaveDia, montar: montar, video: video, semRegistro: semRegistro, pessoal: pessoal, html: html, link: link, nome: nome, sub: sub, CAB: CAB, placas: placas, nome16: nome16, data: data, num: num, ligar: ligar, embaralhar: embaralhar, trocar: trocar, paginas: paginas, hora: hora };
  if (typeof module !== "undefined") module.exports = api; else raiz.Quedas = api;
})(typeof window !== "undefined" ? window : globalThis);
