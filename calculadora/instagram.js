// VERSÃO DO INSTAGRAM DA CALCULADORA (Leonardo, 24/12/2026, "Aprovo"; tarefa 722). Abre só em /calculadora/?o=ig (o link
// do direct de quem comenta BEBIDAS). Quatro telas: companhia, lista já preenchida com "Zerar tudo", perguntas com o
// WhatsApp, resultado. A conta é a do calc.js, com os três pacotes de uma vez; os textos são os aprovados em 24/12.
// O WhatsApp e os números vão ao guarda-pesquisas (POST /ig), que confere tudo e chama o fluxo do Marketing "Instagram:
// conta da calculadora de bebidas". Nada de texto livre sai daqui. A calculadora do Minha Viagem (sem o=ig) não muda.
// ANTES: o direct levava à calculadora comum e ninguém virava contato.
(function (raiz) {
  "use strict";
  var GUARDA_IG = "https://mv-pesquisas.360cruzeiros.workers.dev/ig";
  var WHATS = "https://wa.me/5513996136183";   // sem texto pronto (aprovado em 24/12)
  // Proteção contra robô (Turnstile da Cloudflare, chave pública; Leonardo, 24/12/2026: "Pode usar o Chrome"). Quase sempre
  // invisível; o Worker confere o código e só manda a conta de quem passou. Sem código, a pessoa vê o resultado igual.
  var TURNSTILE = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit", CHAVE = "0x4AAAAAAHAA623SR3Ot5mxE";
  var NOME_PACOTE = { sem_alcool: "Pacote sem álcool", basico: "Pacote alcoólico básico", premium: "Pacote alcoólico premium" };

  function ativo(busca) { return /[?&]o=ig(&|$)/.test(String(busca || "")); }
  function reais(v) { return "R$ " + String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "."); }

  // Os números da tela e do WhatsApp, sempre inteiros, para a diferença bater com o que a pessoa lê.
  function numeros(r) {
    var va = Math.round(r.avulsoViagem), vp = Math.round(r.melhor.total), dif = Math.abs(vp - va);
    return { cia: r.cia, noites: r.noites, adultos: r.adultos, nivel: r.melhor.nivel, va: va, vp: vp,
      fora: Math.round(r.melhor.foraDoPacote || 0), dif: dif, dia: Math.max(1, Math.round(dif / (r.noites * r.adultos))) };
  }
  // A = o pacote ganha; B = fica perto e prefere não se preocupar; C = o avulso ganha ou prefere controlar.
  function casoDe(r, preferencia) {
    var n = numeros(r);
    if (n.vp <= n.va) return "A";
    return r.faixa === "considerar" && preferencia === "sem_preocupar" ? "B" : "C";
  }
  function textoFora(fora) { return fora > 0 ? " (com " + reais(fora) + " de bebidas fora do pacote)" : ""; }
  function limite(n) { return n.cia === "msc" && n.nivel !== "sem_alcool"; }   // a Costa não tem limite: nunca citar
  // Textos 7A, 7B e 7C aprovados.
  function resultado(n, caso) {
    var pac = NOME_PACOTE[n.nivel] + ": " + reais(n.vp) + " na viagem toda" + textoFora(n.fora);
    var avu = "Comprando avulso: " + reais(n.va) + " na viagem toda";
    var antes = "Comprando antes do embarque, o pacote sai mais barato do que no navio.";
    if (caso === "A") return { titulo: "O pacote compensa para você", contas: [pac, avu], textos: [
      n.dif ? "Pelo que você marcou, o pacote sai " + reais(n.dif) + " mais barato." : "Pelo que você marcou, o pacote sai pelo mesmo preço.",
      "E a bordo a gente se empolga: tem festa, piscina, show e jantar, e é comum beber mais do que se planeja. Com o pacote você fica livre, sem fazer conta a cada pedido.", antes] };
    if (caso === "B") return { titulo: "Para você, eu iria de pacote", contas: [pac, avu], textos: [
      "Pelo que você marcou, o avulso sai " + reais(n.dif) + " mais barato. Mas por " + reais(n.dia) + " a mais por dia, por pessoa, você pede sem olhar o preço.",
      "A bordo a gente se empolga: tem festa, piscina, show e jantar, e é comum beber mais do que se planeja. Se isso acontecer, a conta do avulso sobe e a do pacote não.", antes] };
    return { titulo: "Para você, avulso sai mais em conta", contas: [avu, pac], textos: [
      "Pelo que você marcou, você economiza " + reais(n.dif) + " sem o pacote.",
      "Só leve em conta que a bordo é comum beber mais do que se planeja. Se você acha que vai se empolgar, volte e some mais algumas bebidas para ver se muda."] };
  }
  function montarCorpo(n, caso, comprou, telefone, hp, ts) {
    return { telefone: String(telefone), cia: n.cia, noites: n.noites, adultos: n.adultos, nivel: n.nivel, va: n.va, vp: n.vp,
      fora: n.fora, caso: caso, comprou: comprou, hp: String(hp || ""), ts: String(ts || "") };
  }

  // ---- Tela (só no navegador) ----
  function iniciar() {
    var C = raiz.CalcBebidas, MV = raiz.MV, doc = raiz.document;
    // Rede lenta: a calculadora comum não aparece enquanto isso, e o dólar tem no máximo 2 s (depois vale o câmbio base).
    var principal = doc.getElementById("principal"), abriu = false;
    principal.style.visibility = "hidden";
    function abrir() { if (abriu) return; abriu = true; try { telas(C, MV, doc); } finally { principal.style.visibility = ""; } }
    setTimeout(abrir, 2000);
    fetch("../dados/dolar.json", { cache: "no-store" }).then(function (r) { return r.json(); })
      .then(function (d) { if (!abriu && d && d.valor) C.aplicarCambio(d.valor, d.dia); })
      .catch(function () {}).then(abrir);
  }

  function telas(C, MV, doc) {
    var principal = doc.getElementById("principal"), rodape = doc.querySelector(".rodape");
    Array.prototype.slice.call(principal.children).forEach(function (f) { if (!f.classList.contains("topo") && f !== rodape) f.remove(); });
    var rd = doc.getElementById("rodape-dolar");
    if (rd) rd.textContent = "R$ " + C.CAMBIO.valor.toFixed(2).replace(".", ",");
    var caixa = doc.createElement("div");
    caixa.id = "ig";
    principal.insertBefore(caixa, rodape);
    doc.head.appendChild(el("style", { texto:
      "#ig>section:first-child{position:relative;margin-top:-34px;box-shadow:0 8px 24px rgba(16,37,46,.12);border:0}" +
      "#ig .dia-inteiro{margin:16px 0;padding:16px;border-radius:14px;background:var(--ouro);color:#3d2c00;font-size:16px;line-height:1.4}#ig .dia-inteiro b{display:block;font-size:19px;line-height:1.3;margin-bottom:6px}#ig-ts{display:flex;justify-content:center;margin:0 0 12px}#ig .v-grade{grid-template-columns:1fr 1fr;margin-bottom:14px}#ig p{margin:0 0 10px}#ig .dica{margin:0 0 10px}" +
      "#ig .conta{display:flex;justify-content:space-between;align-items:center;gap:12px;border:1.5px solid var(--linha);border-radius:14px;padding:14px 16px;margin:0 0 10px}" +
      "#ig .conta.melhor{border:2px solid var(--verde)}#ig .conta b{font-size:20px;white-space:nowrap}#ig .conta small{display:block;color:var(--suave)}" +
      "#ig .pergunta+.pergunta{margin-top:18px}#ig .ligar{background:none;border:0;color:var(--marca);font:700 14px var(--fonte);cursor:pointer;padding:6px 0;margin-bottom:6px}" }));

    // Começa em 3 noites (Leonardo, 24/12/2026: "deixar como 3 noites o padrão ali quando começar"). ANTES: 4.
    var estado = { cia: "", naoSei: false, noites: 3, adultos: 2, consumo: null, mexeu: false, zerou: false,
      comprou: "", preferencia: null, telefone: "", enviado: false, nova: false };
    var visita = null;
    function registrar(tipo, dado, unico) { try { if (visita) raiz.Registro.anotar(visita, tipo, dado, null, unico); } catch (e) {} }

    function el(tag, attrs, filhos) {
      var e = doc.createElement(tag);
      Object.keys(attrs || {}).forEach(function (k) { if (k === "texto") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); });
      (filhos || []).forEach(function (f) { if (f) e.appendChild(typeof f === "string" ? doc.createTextNode(f) : f); });
      return e;
    }
    function p(texto, classe) { return el("p", classe ? { "class": classe, texto: texto } : { texto: texto }); }
    function botao(texto, classe, acao) { var b = el("button", { type: "button", "class": classe, texto: texto }); b.onclick = acao; return b; }
    function passo(valor, min, max, nome, mudar) {
      var out = el("output", { texto: String(valor) });
      var menos = el("button", { type: "button", "aria-label": "menos " + nome, texto: "−" });
      var mais = el("button", { type: "button", "aria-label": "mais " + nome, texto: "+" });
      menos.onclick = function () { if (valor > min) { valor--; out.textContent = valor; mudar(valor); } };
      mais.onclick = function () { if (valor < max) { valor++; out.textContent = valor; mudar(valor); } };
      return el("span", { "class": "passo" }, [menos, out, mais]);
    }
    function opcoes(lista, valor, mudar) {
      var d = el("div", { "class": "opcoes" });
      lista.forEach(function (o) {
        var b = el("button", { type: "button", "data-v": o[0], "aria-pressed": String(valor === o[0]), texto: o[1] });
        b.onclick = function () {
          d.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          mudar(o[0]);
        };
        d.appendChild(b);
      });
      return d;
    }
    function mostrar(secoes) {
      caixa.innerHTML = "";
      secoes.forEach(function (s) { caixa.appendChild(s); });
      raiz.scrollTo(0, 0);
    }
    function preencher() { estado.consumo = C.diaMinimo(estado.cia, true, "economia", null, estado.noites); }

    // Tela 1: companhia
    function telaCia() {
      mostrar([el("section", {}, [el("h2", { texto: "Seu cruzeiro é MSC ou Costa?" }),
        opcoes([["msc", "MSC"], ["costa", "Costa"], ["nao", "Ainda não sei"]], "", function (v) {
          var cia = v === "costa" ? "costa" : "msc";
          estado.naoSei = v === "nao";
          if (cia !== estado.cia) { estado.cia = cia; estado.mexeu = false; if (estado.zerou) estado.consumo = C.diaZerado(cia); else preencher(); }
          doc.querySelector(".topo h1").textContent = "Calculadora de bebidas " + (cia === "costa" ? "Costa" : "MSC");
          telaLista();
        })])]);
    }

    // Tela 2: lista
    function linha(it) {
      function mexeu() { estado.mexeu = true; erro.textContent = ""; }
      if (it.marcas && it.marcas.length) {
        return el("div", { "class": "item com-marcas" }, [el("span", { "class": "nome-txt", texto: it.nome }), el("ul", { "class": "marcas" }, it.marcas.map(function (m, n) {
          return el("li", { "class": "marca" }, [el("span", { "class": "marca-nome", texto: m.nome }), el("span", { "class": "marca-dir" }, [
            el("b", { "class": "preco-dir", texto: (m.ate ? "até " : "") + reais(C.precoMarca(m)) }),
            passo(estado.consumo[C.chaveMarca(it.id, n)] || 0, 0, 20, m.nome, function (v) { C.mudarMarca(estado.cia, estado.consumo, it.id, n, v); mexeu(); })])]);
        }))]);
      }
      return el("div", { "class": "item" }, [el("span", { "class": "item-nome", texto: it.nome }), el("b", { "class": "preco-dir", texto: reais(C.CIAS[estado.cia].avulso[it.id]) }),
        passo(estado.consumo[it.id] || 0, 0, 20, it.nome, function (v) { estado.consumo[it.id] = v; mexeu(); })]);
    }
    var erro = el("p", { "class": "erro", role: "alert" });
    function telaLista() {
      var lista = el("div", {});
      function montar() {
        lista.innerHTML = "";
        var itens = C.itensDoFoco([estado.cia], null);
        lista.appendChild(el("div", { "class": "grupo", texto: "Sem álcool" }));
        itens.forEach(function (it) { if (!it.alcool) lista.appendChild(linha(it)); });
        [["basico", "Inclusos nos pacotes alcoólico básico e alcoólico premium"], ["premium", "Só no pacote alcoólico premium"]].forEach(function (b) {
          var bloco = el("div", { "class": "bloco " + b[0] }, [el("div", { "class": "grupo", texto: b[1] })]);
          itens.forEach(function (it) { if (it.alcool && C.blocoDoItem(it) === b[0]) bloco.appendChild(linha(it)); });
          lista.appendChild(bloco);
        });
      }
      montar();
      erro.textContent = "";
      var nota = p("", "nota");
      function acertaNota() { nota.textContent = estado.adultos > 1 ? "A conta usa esta lista para cada um dos " + estado.adultos + " adultos." : ""; }
      acertaNota();
      mostrar([el("section", { "class": "viagem" }, [
        botao("← Trocar a companhia", "ligar", telaCia),
        estado.naoSei ? p("Vou fazer a conta com os preços da MSC. Você pode trocar quando quiser.", "aviso-taxa") : null,
        el("div", { "class": "v-grade" }, [
          el("div", { "class": "v-campo" }, [el("span", { "class": "v-rot", texto: "Noites" }), passo(estado.noites, 1, 30, "noites", function (v) {
            estado.noites = v; if (!estado.mexeu && !estado.zerou) { preencher(); montar(); } })]),
          el("div", { "class": "v-campo" }, [el("span", { "class": "v-rot", texto: "Adultos na cabine" }), passo(estado.adultos, 1, 4, "adultos", function (v) { estado.adultos = v; acertaNota(); })])]),
        nota]),
        el("section", {}, [el("h2", { texto: "O que você toma em um dia de viagem?" }),
          p("Já deixamos um exemplo preenchido, perto do ponto em que o pacote começa a compensar. Ajuste com − e + ou zere tudo e coloque só o que você toma.", "dica"),
          el("div", { "class": "zerar" }, [botao("Zerar tudo", "btn-zerar", function () { estado.consumo = C.diaZerado(estado.cia); estado.zerou = true; montar(); })]),
          lista,
          // Em destaque (Leonardo, 24/12/2026: "destaque mais essa parte"). ANTES: a caixinha clara "aviso-cabine", letra 13,5.
          el("p", { "class": "dia-inteiro" }, [el("b", { texto: "Pense no dia inteiro: piscina, almoço, jantar, show e festa." }), " A bordo é comum beber mais do que se planeja."]),
          erro,
          botao("Ver o que compensa", "btn", function () {
            var r = conta();
            if (!(Math.round(r.avulsoViagem) > 0)) { erro.textContent = "Marque as bebidas de um dia a bordo para ver o resultado."; return; }
            // A visita só é registrada de quem fez a conta: um vídeo muito visto não gasta as gravações do dia da Cloudflare.
            if (!visita && raiz.Registro) visita = raiz.Registro.iniciar("calc", "", "instagram");
            registrar("resultado_calc", r.cia + ":" + (r.nivel || "considerar") + "|" + r.noites + "n|" + r.adultos + "a", true);
            if (r.faixa !== "considerar") estado.preferencia = null;
            else if (!estado.preferencia && r.perto) estado.preferencia = "sem_preocupar";
            if (estado.enviado && (r.faixa !== "considerar" || estado.preferencia)) { estado.nova = false; telaResultado(r); return; }
            telaPerguntas(r);
          })])]);
    }
    function conta() {
      return C.calcular({ cia: estado.cia, noites: estado.noites, adultos: estado.adultos, perfis: [{ consumo: estado.consumo, pessoas: estado.adultos }], criancas: [] });
    }

    // Proteção: começa ao abrir a página, num quadro fixo embaixo do cartão (a verificação pode levar 30 s, medido em
    // 24/12; assim ela termina enquanto a pessoa escolhe as bebidas). O código se renova sozinho a cada 5 min. "pede" = a Cloudflare quer que a pessoa toque na caixinha.
    var prova = { id: null, codigo: "", pede: false, falhou: false };
    function carregarProva() {
      if (raiz.turnstile || doc.getElementById("ig-ts-js")) return;
      var s = el("script", { id: "ig-ts-js", src: TURNSTILE });
      s.onerror = function () { s.remove(); prova.falhou = true; };
      doc.head.appendChild(s);
    }
    var caixaTs = el("div", { id: "ig-ts" });
    principal.insertBefore(caixaTs, rodape);
    function fecharProva() { if (prova.id !== null) { try { raiz.turnstile.remove(prova.id); } catch (e) { /* já saiu */ } prova.id = null; } }
    function abrirProva() {
      fecharProva();
      var esta = prova = { id: null, codigo: "", pede: false, falhou: false };
      carregarProva();
      (function tentar(n) {
        if (esta !== prova || esta.falhou) return;
        if (!raiz.turnstile || !raiz.turnstile.render) { if (n < 100) setTimeout(function () { tentar(n + 1); }, 100); else esta.falhou = true; return; }
        try {
          esta.id = raiz.turnstile.render(caixaTs, { sitekey: CHAVE, action: "conta_ig", appearance: "interaction-only", language: "pt-br",
            callback: function (c) { esta.codigo = c; esta.pede = false; },
            "expired-callback": function () { esta.codigo = ""; },
            "before-interactive-callback": function () { esta.pede = true; },
            "error-callback": function () { esta.falhou = true; return true; } });
        } catch (e) { esta.falhou = true; }
      })(0);
    }
    // Espera o código por até 10 s. Volta o código, "" (não deu) ou null (falta a pessoa tocar na caixinha).
    function esperarProva() {
      var esta = prova, ate = Date.now() + 10000;
      return new Promise(function (ok) {
        (function ver() {
          if (esta.codigo) return ok(esta.codigo);
          if (esta.pede) return ok(null);
          if (esta.falhou || Date.now() > ate) return ok("");
          setTimeout(ver, 100);
        })();
      });
    }

    // Tela 3: compra, preferência (só na faixa dos 35%) e WhatsApp
    function telaPerguntas(r) {
      var aviso = el("p", { "class": "erro", role: "alert" });
      var campo = el("input", { type: "tel", id: "ig-whats", autocomplete: "tel-national", inputmode: "tel", placeholder: "(11) 99999-9999" });
      campo.value = estado.telefone;
      campo.oninput = function () { estado.telefone = campo.value; campo.classList.remove("falta"); aviso.textContent = ""; };
      var mel = el("input", { type: "text", name: "site", tabindex: "-1", autocomplete: "off" });
      var ver = botao("Ver o resultado", "btn", function () {
        if (!estado.comprou) { aviso.textContent = "Responda se você já comprou o cruzeiro."; return; }
        if (r.faixa === "considerar" && !estado.preferencia) { aviso.textContent = "Responda como você prefere pedir a bordo."; return; }
        if (estado.enviado) { estado.nova = false; telaResultado(r); return; }
        var w = MV.conferirWhats(campo.value);
        if (!w.num) { aviso.textContent = w.motivo; campo.classList.add("falta"); campo.focus(); return; }
        ver.disabled = true; ver.textContent = "Aguarde...";
        var n = numeros(r), caso = casoDe(r, estado.preferencia);
        esperarProva().then(function (ts) {
          if (ts === null) { ver.disabled = false; ver.textContent = "Ver o resultado"; aviso.textContent = "Marque a caixinha abaixo para confirmar que você é uma pessoa."; return; }
          return (ts ? mandar(montarCorpo(n, caso, estado.comprou, w.num, mel.value, ts)) : Promise.resolve(null)).then(function (nova) {
          estado.enviado = nova !== null; estado.nova = nova === true;
          if (estado.enviado) fecharProva(); else abrirProva();   // o código vale uma vez: se não mandou, pede outro
          if (estado.enviado) registrar("salvou", estado.comprou + "|" + caso);
          telaResultado(r);
          });
        });
      });
      mostrar([el("section", {}, [
        botao("← Voltar para as bebidas", "ligar", telaLista),
        el("h2", { texto: "Sua conta está pronta!" }),
        el("div", { "class": "pergunta" }, [p("Você já comprou o cruzeiro?"), opcoes([["nao", "Ainda não"], ["direto", "Sim, direto na companhia"], ["agencia", "Sim, com uma agência"]], estado.comprou, function (v) { estado.comprou = v; aviso.textContent = ""; })]),
        r.faixa === "considerar" ? el("div", { "class": "pergunta" }, [p("A bordo, você prefere pedir sem se preocupar com a conta ou controlar cada pedido?"),
          opcoes([["sem_preocupar", "Pedir sem me preocupar"], ["controlar", "Controlar cada pedido"]], estado.preferencia, function (v) { estado.preferencia = v; aviso.textContent = ""; })]) : null,
        estado.enviado ? null : el("div", { "class": "pergunta confirmar" }, [
          p("Coloque seu WhatsApp para ver o que compensa e os valores. Eu te mando a conta por lá também."),
          el("label", { "for": "ig-whats" }, ["Seu WhatsApp, com DDD", campo]),
          el("div", { "class": "mel", "aria-hidden": "true" }, [mel])]),
        aviso, ver,
        estado.enviado ? null : p("Uso seu número só para falar com você sobre o seu cruzeiro.", "nota")])]);
      if (!estado.enviado && prova.falhou) abrirProva();
    }
    // true = mandou agora; false = já tinha mandado há pouco; null = não deu (a tela mostra o resultado do mesmo jeito).
    function mandar(corpo) {
      var ctl = raiz.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      return fetch(GUARDA_IG, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(corpo), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { clearTimeout(t); return d ? d.nova === true : null; })
        .catch(function () { clearTimeout(t); return null; });
    }

    // Tela 4: resultado
    function telaResultado(r) {
      var n = numeros(r), t = resultado(n, casoDe(r, estado.preferencia));
      var contas = t.contas.map(function (c, i) {
        var m = /^(.+?): (R\$ [\d.]+) na viagem toda(.*)$/.exec(c);
        return el("div", { "class": "conta" + (i === 0 ? " melhor" : "") }, [el("span", {}, [m[1], el("small", { texto: "na viagem toda" + m[3] })]), el("b", { texto: m[2] })]);
      });
      var abrir = el("a", { "class": "btn", href: WHATS, target: "_blank", rel: "noopener", texto: "Abrir o WhatsApp" });
      mostrar([el("section", {}, [botao("← Voltar para as bebidas", "ligar", telaLista), el("h2", { texto: t.titulo })].concat(contas, t.textos.map(function (x) { return p(x); }), [
        p("O valor do pacote é uma média, o exato depende da saída. O avulso muda com o dólar do dia. Todos da cabine ficam com o mesmo pacote.", "nota"),
        limite(n) ? p("Na MSC, são até 15 bebidas alcoólicas por dia, por pessoa.", "nota") : null,
        estado.nova ? p("Vou te mandar essa conta no WhatsApp também. É só me responder por lá.") : null, abrir]))]);
    }

    telaCia();
    abrirProva();
  }

  var api = { ativo: ativo, reais: reais, numeros: numeros, casoDe: casoDe, resultado: resultado, limite: limite, montarCorpo: montarCorpo, iniciar: iniciar, GUARDA_IG: GUARDA_IG };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.CalcInstagram = api;
})(this);
