// VERSÃO DO INSTAGRAM DA CALCULADORA (tarefa 722). Abre só em /calculadora/?o=ig (o link do direct de quem comenta
// BEBIDAS). Desde a tarde de 24/12/2026 é a calculadora ORIGINAL inteira (Leonardo: "Refaz com a original"): o index.html
// roda igual e, no lugar do resultado, este arquivo pede se a pessoa já comprou e o WhatsApp; depois o resultado abre.
// ANTES (manhã de 24/12): quatro telas curtas só daqui, sem crianças, sem "bebem parecido", sem básico ou premium.
// O WhatsApp e os números vão ao guarda-pesquisas (POST /ig), que confere tudo e chama o fluxo do Marketing "Instagram:
// conta da calculadora de bebidas". Nada de texto livre sai daqui. A calculadora do Minha Viagem (sem o=ig) não muda.
(function (raiz) {
  "use strict";
  var GUARDA_IG = "https://mv-pesquisas.360cruzeiros.workers.dev/ig";
  // Proteção contra robô (Turnstile da Cloudflare, chave pública; Leonardo, 24/12/2026: "Pode usar o Chrome"). Quase sempre
  // invisível; o Worker confere o código e só manda a conta de quem passou. Sem código, a pessoa vê o resultado igual.
  var TURNSTILE = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit", CHAVE = "0x4AAAAAAHAA623SR3Ot5mxE";
  var NOITES = 3;   // começa em 3 noites (Leonardo, 24/12/2026); a original começa em 4

  var TEL_WORKER = /^55[1-9][1-9](9\d{8}|[2-5]\d{7})$/;   // o mesmo formato que o Worker aceita (contaIg)

  // Nome da pessoa (Leonardo, 24/12/2026: "só pegar o nome, para já cadastrar tudo"): só letras, espaço, hífen e apóstrofo,
  // de 2 a 40. É o único texto que a pessoa digita e que sai daqui; o Worker confere com a mesma regra (nomeIg).
  var NOME = /^(?=.*\p{L}.*\p{L})\p{L}[\p{L}\p{M}' -]{1,39}$/u;
  function limpaNome(t) { return String(t || "").normalize("NFC").replace(/[\u2018\u2019`\u00b4]/g, "'").replace(/\s+/g, " ").trim(); }

  function ativo(busca) { return /[?&]o=ig(&|$)/.test(String(busca || "")); }
  function reais(v) { return "R$ " + String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "."); }

  // Os números da tela e do WhatsApp, sempre inteiros, para a diferença bater com o que a pessoa lê.
  function numeros(r) {
    var va = Math.round(r.avulsoViagem), vp = Math.round(r.melhor.total), dif = Math.abs(vp - va), criancas = r.criancas || 0;
    return { cia: r.cia, noites: r.noites, adultos: r.adultos, criancas: criancas, nivel: r.melhor.nivel, va: va, vp: vp,
      fora: Math.round(r.melhor.foraDoPacote || 0), dif: dif, dia: Math.max(1, Math.round(dif / (r.noites * (r.adultos + criancas)))) };
  }
  // Só pergunta como prefere pedir a bordo quem está na faixa dos 35%; a menos de 15% já vem marcado (regra da original).
  function perguntaPref(r) { var n = numeros(r); return r.faixa === "considerar" && n.vp > n.va; }
  function prefDe(r, escolhida) { return escolhida || (r.perto ? "sem_preocupar" : null); }
  // A = o pacote ganha; B = fica perto e prefere não se preocupar; C = o avulso ganha ou prefere controlar.
  function casoDe(r, preferencia) {
    var n = numeros(r);
    if (n.vp <= n.va) return "A";
    return r.faixa === "considerar" && preferencia === "sem_preocupar" ? "B" : "C";
  }
  // Textos 7A, 7B e 7C aprovados (os valores ficam nos cartões da original).
  function resultado(n, caso) {
    var antes = "Comprando antes do embarque, o pacote sai mais barato do que no navio.";
    if (caso === "A") return { titulo: "O pacote compensa para você", textos: [
      n.dif ? "Pelo que você marcou, o pacote sai " + reais(n.dif) + " mais barato." : "Pelo que você marcou, o pacote sai pelo mesmo preço.",
      "E a bordo a gente se empolga: tem festa, piscina, show e jantar, e é comum beber mais do que se planeja. Com o pacote você fica livre, sem fazer conta a cada pedido.", antes] };
    if (caso === "B") return { titulo: "Para você, eu iria de pacote", textos: [
      "Pelo que você marcou, o avulso sai " + reais(n.dif) + " mais barato. Mas por " + reais(n.dia) + " a mais por dia, por pessoa, você pede sem olhar o preço.",
      "A bordo a gente se empolga: tem festa, piscina, show e jantar, e é comum beber mais do que se planeja. Se isso acontecer, a conta do avulso sobe e a do pacote não.", antes] };
    return { titulo: "Para você, avulso sai mais em conta", textos: [
      "Pelo que você marcou, você economiza " + reais(n.dif) + " sem o pacote.",
      "Só leve em conta que a bordo é comum beber mais do que se planeja. Se você acha que vai se empolgar, volte e some mais algumas bebidas para ver se muda."] };
  }
  function montarCorpo(n, caso, comprou, telefone, hp, ts, nome) {
    return { nome: limpaNome(nome), telefone: String(telefone), cia: n.cia, noites: n.noites, adultos: n.adultos, criancas: n.criancas, nivel: n.nivel, va: n.va, vp: n.vp,
      fora: n.fora, caso: caso, comprou: comprou, hp: String(hp || ""), ts: String(ts || "") };
  }

  // A mensagem que a pessoa manda pelo WhatsApp (31/12/2026, tarefa 864). O começo é reconhecido pela Fila (coordena.SALVAR).
  function mensagem(n) {
    var gente = [n.adultos + (n.adultos === 1 ? " adulto" : " adultos")];
    if (n.criancas) gente.push(n.criancas + (n.criancas === 1 ? " criança" : " crianças"));
    return "Oi, Leonardo! Usei a calculadora de bebidas: " + (n.cia === "costa" ? "Costa" : "MSC") + ", " + n.noites + (n.noites === 1 ? " noite" : " noites") + ", " + gente.join(" e ") + ". Pode me mandar os valores?";
  }

  // ---- Tela (só no navegador) ----
  // t = o que o index.html empresta: { el, estado, caixa (#resultados), final (#final), secFinal, cartao(r, textos) }; a
  // preferência é a mesma da original (t.estado.preferencia). Devolve { mostrar(r), limpar() }, chamados a cada mudança na tela.
  function portao(t) {
    var MV = raiz.MV, doc = raiz.document, el = t.el, estado = t.estado;
    var g = { comprou: "", nome: "", telefone: "", num: "", hp: "", aviso: "", falta: "", aguarda: false, toque: 0, liberado: false, pendente: false };
    var visita = null, ultimo = null, passos = {};
    function registrar(tipo, dado, unico) {
      try {
        if (!visita && raiz.Registro) visita = raiz.Registro.iniciar("calc", "", "instagram");
        if (visita) raiz.Registro.anotar(visita, tipo, dado, null, unico);
      } catch (e) {}
    }
    // ONDE A PESSOA DESISTE (Leonardo, 29/12/2026, tarefa 822: "uma análise de quando a pessoa desiste"): cada passo entra uma vez por
    // visita, nunca com nome nem telefone. ANTES: a visita só nascia com a conta pronta, e o envio recusado não deixava rastro.
    // Manda na hora só na resposta do servidor; o resto vai ao sair (registro.js). Ao abrir não manda: cada envio gasta uma das 1.000
    // gravações por dia do guarda-pesquisas, as mesmas que guardam o contato (revisão, 29/12/2026).
    function passo(nome, manda) {
      if (passos[nome]) return;
      passos[nome] = true;
      registrar("passo", nome);
      if (manda) { try { if (visita) raiz.Registro.mandar(visita); } catch (e) {} }
    }
    passo("abriu");
    // mexeu = primeiro toque num botão ou campo da calculadora, fora do pedido do WhatsApp
    if (doc.addEventListener) doc.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest("button, input, select, label") : null;
      if (a && !a.closest("#ig")) passo("mexeu");
    }, true);
    // viu_pedido = o pedido do nome e WhatsApp apareceu na tela dela (não só foi montado lá embaixo)
    var olho = raiz.IntersectionObserver ? new raiz.IntersectionObserver(function (l) {
      if (l.some(function (x) { return x.isIntersecting; })) { passo("viu_pedido"); olho.disconnect(); }
    }) : null;
    function p(texto, classe) { return el("p", classe ? { "class": classe, texto: texto } : { texto: texto }); }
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
    function pergunta(r, mudar) {
      return el("div", { "class": "pergunta" }, [p("A bordo, você prefere pedir sem se preocupar com a conta ou controlar cada pedido?"),
        opcoes([["sem_preocupar", "Pedir sem me preocupar"], ["controlar", "Controlar cada pedido"]], prefDe(r, estado.preferencia), function (v) { estado.preferencia = v; mudar(); })]);
    }

    // Proteção: começa ao abrir a página, num quadro fixo no pé (a verificação pode levar 30 s, medido em 24/12; assim ela
    // termina enquanto a pessoa escolhe as bebidas). O código se renova sozinho a cada 5 min. "pede" = a Cloudflare quer
    // que a pessoa toque na caixinha.
    var prova = { id: null, codigo: "", pede: false, falhou: false };
    var caixaTs = el("div", { id: "ig-ts" });
    doc.getElementById("principal").insertBefore(caixaTs, doc.querySelector(".rodape"));
    function carregarProva() {
      if (raiz.turnstile || doc.getElementById("ig-ts-js")) return;
      var s = el("script", { id: "ig-ts-js", src: TURNSTILE });
      s.onerror = function () { s.remove(); prova.falhou = true; };
      doc.head.appendChild(s);
    }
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
            callback: function (c) { esta.codigo = c; esta.pede = false; if (g.toque && !g.aguarda && !g.liberado) verResultado(); else mandarPendente(); },
            "expired-callback": function () { esta.codigo = ""; },
            "before-interactive-callback": function () { esta.pede = true; },
            "timeout-callback": function () { esta.pede = false; esta.falhou = true; },
            "error-callback": function () { esta.pede = false; esta.falhou = true; return true; } });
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
    // true = mandou agora; false = já tinha mandado há pouco; null = não deu (a tela mostra o resultado do mesmo jeito).
    function mandar(corpo) {
      var ctl = raiz.AbortController ? new AbortController() : null, tempo = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      return fetch(GUARDA_IG, { method: "POST", headers: { "Content-Type": "text/plain" }, keepalive: true, body: JSON.stringify(corpo), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { if (!r.ok) passo("servidor:" + r.status, true); return r.ok ? r.json() : null; })
        .then(function (d) { clearTimeout(tempo); if (d) passo(d.nova === true ? "servidor:ok" : "servidor:repetido", true); return d ? d.nova === true : null; })
        .catch(function () { clearTimeout(tempo); passo("servidor:sem-rede", true); return null; });
    }
    function faltaPref() { return perguntaPref(ultimo) && !prefDe(ultimo, estado.preferencia); }
    // Manda a conta que está na tela NESTE momento (revisão, 24/12/2026: antes ia a de quando a pessoa clicou, mesmo se ela
    // mudasse as noites ou a companhia depois).
    function enviar() {
      var caso = casoDe(ultimo, prefDe(ultimo, estado.preferencia)), comprou = g.comprou;
      var corpo = montarCorpo(numeros(ultimo), caso, comprou, g.num, g.hp, prova.codigo, g.nome);
      g.pendente = false; prova.codigo = "";
      fecharProva();   // o código vale uma vez
      return mandar(corpo).then(function (nova) {
        if (nova !== null) registrar("salvou", comprou + "|" + caso);
      });
    }
    // A verificação demorou mais que a pessoa: o resultado já abriu, e a conta sai assim que o código chegar (uma vez só).
    function mandarPendente() {
      if (!g.pendente || !prova.codigo || !ultimo || faltaPref()) return;
      enviar();
    }
    function abrirResultado() {
      g.liberado = true; g.aguarda = false;
      passo("resultado");
      if (!ultimo) return;
      mostrar(ultimo);
      t.caixa.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    function avisar(texto, falta) { if (g.toque === 0 || falta) passo("faltou:" + (falta === true ? "whats" : falta || "resposta")); g.aviso = texto; g.falta = falta === true ? "whats" : falta || ""; g.aguarda = false; if (ultimo) mostrar(ultimo); }
    // Abre o WhatsApp com a mensagem escrita, uma vez por número e só no toque da pessoa (o celular bloqueia depois de uma espera).
    function chamarNoWhats() {
      if (!t.abrirWhats || g.chamou === g.num) return;
      g.chamou = g.num; passo("abriu_whats");
      t.abrirWhats(mensagem(numeros(ultimo)));
    }
    // UM BOTÃO SÓ (Leonardo, 31/12/2026, tarefa 864: "Quem faz calculadora [...] tem que fazer eles entrarem em contato comigo"):
    // manda a conta, abre o WhatsApp e o resultado aparece aqui. ANTES: "Ver o resultado", sem abrir o WhatsApp.
    // Também é chamado sozinho quando a pessoa marca a caixinha (sem o toque: aí não abre o WhatsApp).
    function verResultado(toque) {
      if (g.aguarda || !ultimo) return;
      passo("tocou");
      if (!g.comprou) return avisar("Responda se você já comprou o cruzeiro.");
      if (faltaPref()) return avisar("Responda como você prefere pedir a bordo.");
      if (!NOME.test(limpaNome(g.nome))) return avisar("Escreva seu nome, só com letras.", "nome");
      var w = MV.conferirWhats(g.telefone);
      if (!w.num) return avisar(w.motivo, true);
      if (!TEL_WORKER.test(w.num)) return avisar("Confira o número do seu WhatsApp.", true);
      g.num = w.num; g.aviso = ""; g.falta = ""; g.aguarda = true;
      mostrar(ultimo);
      if (prova.codigo) {   // o envio sai ANTES de abrir o WhatsApp, que põe esta página em segundo plano
        passo("prova:ok");
        enviar().then(abrirResultado);
        if (toque) chamarNoWhats();
        return;
      }
      if (toque) chamarNoWhats();
      esperarProva().then(function (ts) {
        if (!ultimo) { g.aguarda = false; return; }   // zerou a lista enquanto esperava: nada sai
        if (faltaPref()) return avisar("Responda como você prefere pedir a bordo.");
        passo("prova:" + (ts ? "ok" : ts === null ? "pediu_toque" : prova.falhou ? "falhou" : "demorou"));
        if (ts) return enviar().then(abrirResultado);
        // Pede o toque uma vez; se a pessoa clicar de novo sem marcar, o resultado abre e a conta sai só se ela marcar depois.
        if (ts === null && !g.toque) { g.toque = 1; avisar("Marque a caixinha abaixo para confirmar que você é uma pessoa."); caixaTs.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
        g.pendente = true;
        if (prova.falhou) abrirProva();
        abrirResultado();
      });
    }

    // No lugar do resultado: já comprou, preferência (só na faixa dos 35%) e WhatsApp. Refeita a cada mudança, a partir de g.
    function telaPerguntas(r) {
      var aviso = el("p", { "class": "erro", role: "alert", texto: g.aviso });
      var campo = el("input", { type: "tel", id: "ig-whats", autocomplete: "tel-national", inputmode: "tel", placeholder: "(11) 99999-9999" });
      var campoNome = el("input", { type: "text", id: "ig-nome", autocomplete: "name", autocapitalize: "words", maxlength: "40" });
      function limpa() { g.aviso = ""; g.falta = ""; aviso.textContent = ""; campo.classList.remove("falta"); campoNome.classList.remove("falta"); }
      campoNome.value = g.nome; campoNome.disabled = g.aguarda;
      if (g.falta === "nome") campoNome.classList.add("falta");
      campoNome.oninput = function () { g.nome = campoNome.value; passo("nome"); limpa(); };
      campo.value = g.telefone; campo.disabled = g.aguarda;
      if (g.falta === "whats") campo.classList.add("falta");
      campo.oninput = function () { g.telefone = campo.value; passo("whats"); limpa(); };
      var mel = el("input", { type: "text", name: "site", tabindex: "-1", autocomplete: "off" });
      mel.value = g.hp; mel.oninput = function () { g.hp = mel.value; };
      var ver = el("button", { type: "button", "class": "btn", texto: g.aguarda ? "Aguarde..." : "Receber minha conta no WhatsApp" });
      ver.disabled = g.aguarda;
      ver.onclick = function () { verResultado(true); };
      t.caixa.innerHTML = "";
      t.secFinal.classList.add("oculto");
      t.caixa.appendChild(el("section", { id: "ig" }, [
        el("h2", { texto: "Sua conta está pronta!" }),
        el("div", { "class": "pergunta" }, [p("Você já comprou o cruzeiro?"), opcoes([["nao", "Ainda não"], ["direto", "Sim, direto na companhia"], ["agencia", "Sim, com uma agência"]], g.comprou, function (v) { g.comprou = v; limpa(); })]),
        perguntaPref(r) ? pergunta(r, limpa) : null,
        el("div", { "class": "pergunta confirmar" }, [
          p("Coloque seu nome e seu WhatsApp e me mande a mensagem que já vai escrita. O resultado abre aqui e eu te respondo com os valores."),
          el("label", { "for": "ig-nome" }, ["Seu nome", campoNome]),
          el("label", { "for": "ig-whats" }, ["Seu WhatsApp, com DDD", campo]),
          el("div", { "class": "mel", "aria-hidden": "true" }, [mel])]),
        aviso, ver, p("Uso seu número só para falar com você sobre o seu cruzeiro.", "nota")]));
      if (olho && !passos.viu_pedido) { olho.disconnect(); olho.observe(ver); }
      if (g.falta) (g.falta === "nome" ? campoNome : campo).focus();
      if (prova.falhou && !g.aguarda) abrirProva();
    }

    // Resultado: os cartões da original com o título e os textos aprovados para o Instagram.
    function telaResultado(r) {
      var pref = prefDe(r, estado.preferencia), falta = perguntaPref(r) && !pref;
      t.caixa.innerHTML = "";
      t.caixa.appendChild(t.cartao(r, falta ? null : resultado(numeros(r), casoDe(r, pref))));
      // Sem "Vou te mandar essa conta" nem "Abrir o WhatsApp" (Leonardo, 24/12/2026: "Eu acho que não precisa ter essa parte").
      t.final.innerHTML = "";
      t.secFinal.classList.toggle("oculto", !perguntaPref(r));
      if (perguntaPref(r)) t.final.appendChild(pergunta(r, function () { telaResultado(r); mandarPendente(); }));
    }

    function mostrar(r) {
      ultimo = r;
      registrar("resultado_calc", r.cia + ":" + (r.nivel || "considerar") + "|" + r.noites + "n|" + r.adultos + "a", true);
      if (g.liberado) telaResultado(r); else telaPerguntas(r);
    }
    // Lista zerada ou pacote por escolher: não há conta. Quem ainda não recebeu a mensagem volta às perguntas (já preenchidas).
    function limpar() { ultimo = null; if (g.pendente) { g.pendente = false; g.liberado = false; } }
    abrirProva();
    return { mostrar: mostrar, limpar: limpar };
  }

  var api = { ativo: ativo, reais: reais, numeros: numeros, casoDe: casoDe, prefDe: prefDe, perguntaPref: perguntaPref, resultado: resultado, montarCorpo: montarCorpo, mensagem: mensagem, limpaNome: limpaNome, portao: portao, GUARDA_IG: GUARDA_IG, NOITES: NOITES };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.CalcInstagram = api;
})(this);
