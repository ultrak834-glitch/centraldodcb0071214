  // 10/12/2026 (v244): e-mail sem IA — Para, Cc, Cco, Responder, Responder a todos (Correio eletrônico = 26,7% de Informática no TJ-SP).
  // Regras do Outlook/Gmail em configuração padrão: Cco não aparece para ninguém além do remetente; "Responder" vai só ao remetente;
  // "Responder a todos" vai ao remetente + Para + Cc (menos quem responde), nunca a quem está em Cco.
  const EM_ASS = /correio|e-?mail|outlook|webmail/i, EM_NOMES = ["Ana", "Bruno", "Carla", "Daniel", "Elisa", "Fábio", "Gabriela", "Hugo"];
  const emLista = l => l.length ? (l.length === 1 ? l[0] : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]) : "ninguém";
  function emQuestao(nAlts){
    const N = EM_NOMES.slice().sort(() => Math.random() - 0.5), S = N[0], P = [N[1], N[2]], C = N[3], D = N[4];
    const ctx = `${S} enviou uma mensagem de correio eletrônico, em configuração padrão, com ${P[0]} e ${P[1]} no campo Para, ${C} no campo Cc e ${D} no campo Cco.`;
    const T = [
      {en:`${P[0]} clicou em “Responder a todos” e enviou a resposta sem alterar os destinatários. A resposta foi enviada a`, r:[S, P[1], C], rg:"Responder a todos = remetente + Para + Cc (menos quem responde); Cco nunca entra.", gt:"Cco é invisível: “Responder a todos” não o alcança.",
        t:[[S, P[1], C, D], "incluiu quem estava em Cco"], extra:[[[S], "isso é “Responder”"], [[P[1], C], "esqueceu o remetente"], [[S, P[0], P[1], C], "incluiu quem respondeu"]]},
      {en:`${C} clicou em “Responder a todos” e enviou a resposta sem alterar os destinatários. A resposta foi enviada a`, r:[S, P[0], P[1]], rg:"Quem está em Cc responde a todos: remetente + Para (+ outros Cc); Cco nunca entra.", gt:"Cc também é visível; Cco não.",
        t:[[S, P[0], P[1], D], "incluiu quem estava em Cco"], extra:[[[S], "isso é “Responder”"], [[P[0], P[1]], "esqueceu o remetente"], [[S, P[0], P[1], C], "incluiu quem respondeu"]]},
      {en:`${D} clicou em “Responder a todos” e enviou a resposta sem alterar os destinatários. A resposta foi enviada a`, r:[S, P[0], P[1], C], rg:"Quem está em Cco vê o remetente, o Para e o Cc; ao responder a todos, a resposta vai a eles (e revela que ele recebeu).", gt:"Cco respondendo a todos = expõe-se a Para e Cc.",
        t:[[S], "só o remetente: isso é “Responder”"], extra:[[[S, P[0], P[1]], "esqueceu o Cc"], [[P[0], P[1], C], "esqueceu o remetente"], [[S, P[0], P[1], C, D], "incluiu quem respondeu"]]},
      {en:`${P[1]} clicou em “Responder” e enviou a resposta sem alterar os destinatários. A resposta foi enviada a`, r:[S], rg:"Responder = só o remetente.", gt:"“Responder” sem “a todos” = só quem enviou.",
        t:[[S, P[0], C], "isso é “Responder a todos”"], extra:[[[S, P[0], C, D], "incluiu Cco"], [[S, P[0]], "incluiu o outro destinatário do Para"], [[P[0], C], "não incluiu o remetente"]]},
      {en:`Ao abrir a mensagem recebida, ${P[1]} vê, nos campos de destinatários, os nomes de`, r:[P[0], P[1], C], rg:"Para e Cc são visíveis a todos; Cco só o remetente vê.", gt:"Cco = cópia oculta.",
        t:[[P[0], P[1], C, D], "incluiu quem estava em Cco"], extra:[[[P[0], P[1]], "esqueceu o Cc"], [[P[1]], "achou que cada um só vê o próprio nome"], [[P[0], C, D], "trocou o próprio nome pelo do Cco"]]},
      {en:`Além do próprio ${D}, sabe(m) que ${D} recebeu a mensagem`, r:[S], rg:"Só o remetente sabe quem está em Cco.", gt:"Cco: só quem enviou sabe.",
        t:[[S, P[0], P[1], C], "todos os destinatários: Cco é oculto"], extra:[[[S, C], "achou que o Cc vê o Cco"], [[P[0], P[1]], "achou que o Para vê o Cco"], [[C], "confundiu Cc com Cco"]]}];
    const k = Math.floor(Math.random() * T.length), m = T[k], fmt = l => emLista(l) + ".";
    const vs = new Set([fmt(m.r)]), err = [];
    for (const [l, por] of [m.t].concat(m.extra)){ const s = fmt(l); if (vs.has(s)) continue; vs.add(s); err.push({s, por}); if (err.length >= nAlts - 1) break; }
    return err.length >= nAlts - 1 ? {ctx, m, k, certa:fmt(m.r), err} : null;
  }
  function siEmail(r, slot){
    const L = LETTERS.slice(0, r.cfg.alts), g = emQuestao(L.length); if (!g) return null;
    const alts = [{s:g.certa, ok:true}].concat(g.err).sort(() => Math.random() - 0.5), gab = L[alts.findIndex(a => a.ok)];
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, email:true, ger:"em",
      disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && EM_ASS.test(slot.assunto) ? String(slot.assunto) : "Correio eletrônico e internet (URL, links, busca e impressão)", pedido:String(slot.assunto || ""), inc:!slot.assunto,
      texto_base:g.ctx, enunciado:g.m.en + ":", alternativas:Object.fromEntries(alts.map((a, i) => [L[i], a.s])), gabarito:gab,
      comentarios:Object.fromEntries(alts.map((a, i) => [L[i], a.ok ? `Certa: ${g.m.rg}` : `Errada: ${a.por}.`])),
      regra:g.m.rg, gatilho:g.m.gt, fonte:"Regras de Para/Cc/Cco e Responder do Outlook e do Gmail (configuração padrão)", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  function siEmailCE(o, a, n){
    const out = [];
    for (let k = 0; k < (n || 3); k++){ const g = emQuestao(2); if (!g) continue; const certo = Math.random() < 0.45, e = g.err[0];
      out.push({disc:a.disc, tema:a.tema && EM_ASS.test(a.tema) ? a.tema : "Correio eletrônico", af:`${g.ctx} ${g.m.en} ${certo ? g.certa : e.s}`, gab:certo ? "C" : "E",
        just:certo ? `Certo: ${g.m.rg}` : `Errado: ${e.por}. Correto: ${g.certa} ${g.m.rg}`, regra:g.m.rg, fonte:"Para/Cc/Cco (configuração padrão)", resp:null, check:{gab:certo ? "C" : "E", semIa:true}, saved:false, base:null, ctxLei:"", semIa:true});
    }
    return out;
  }
