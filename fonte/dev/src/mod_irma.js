  // ---------- 25/12/2026 (v439): Questão irmã. O erro de lei volta com outra questão do MESMO artigo, sem IA ----------
  // Antes, no modo sem IA, o erro de lei seca trazido do QConcursos ou de prova antiga só voltava como a questão original. Agora o artigo citado no erro
  // (artCitado) busca no banco a questão pronta do mesmo artigo. Artigo grande (CF 5º e 37): só serve a do mesmo inciso ou parágrafo, ou a que fala das mesmas coisas.
  const irNada = new Set("artigo lei federal constituicao codigo processo civil penal pode deve prazo caso forma sobre quando ainda mesmo apenas todos toda todo regra".split(" "));
  const irPal = t => new Set(toks(t).filter(w => w.length > 3 && !irNada.has(w)));
  function irmaLista(it){   // questões do mesmo artigo, da mais parecida para a menos
    let c = null; try { c = artCitado(it); } catch(_){} if (typeof mlQuestoes !== "function") return [];
    const x = c ? irmaDoArt(it, c) : []; if (x.length && (x[0].g || x[0].n >= 6)) return x;   // artigo certo

    // sem artigo citado, ou nada parecido nele (a anotação pode citar o artigo errado): procura na lei toda, só com muita coisa em comum
    const A = irPal(`${it.regra || ""} ${it.gatilho || ""}`), vis = new Set(), out = [];
    (c ? [c.lei] : leisDaDisc(it.concurso || alvo(), it.disciplina || "")).forEach(L => (mlQuestoes().get(L) || new Map()).forEach(qs => qs.forEach(q => { if (q.arq || vis.has(q.id)) return; vis.add(q.id); const B = irPal(`${q.e} ${q.a["ABCDE".indexOf(q.gab)] || ""} ${q.c}`); let n = 0; A.forEach(w => { if (B.has(w)) n++; }); if (n >= 6) out.push({q, n, g:false, fora:true}); })));
    const f = out.sort((a, b) => b.n - a.n).slice(0, 5); if (x.length) return f.length && f[0].n > x[0].n + 2 ? f : x; return f.length || !DISC_LEGAL.test(it.disciplina || "") ? f : irmaTema(it).map(o => Object.assign(o, {fora:true}));   // jurisprudência: pela chave da regra
  }
  function irmaDoArt(it, c){
    const l = (mlQuestoes().get(c.lei) || new Map()).get(c.k.n + (c.k.s || "")) || []; if (!l.length) return [];
    const m = artMarcas(c), A = irPal(`${it.regra || ""} ${it.gatilho || ""} ${(it.alternativas || {})[it.gabarito] || ""}`), og = String(it.enunciado || "").slice(0, 80);
    const mesmo = q => { const n = artMarcas({k:c.k, txt:q.c}); if (m.par.length || m.un) return m.par.some(p => n.par.includes(p)) || (m.un && n.un); if (m.inc.length) return !n.par.length && m.inc.some(i => n.inc.includes(i)); return false; };
    return l.filter(q => q.e.slice(0, 80) !== og && !q.arq).map(q => { const B = irPal(`${q.e} ${q.a["ABCDE".indexOf(q.gab)] || ""} ${q.c}`); let n = 0; A.forEach(w => { if (B.has(w)) n++; }); const g = mesmo(q); return {q, n:n + (g ? 6 : 0), g}; })
      .filter(o => o.g || o.n >= (l.length <= 4 ? 3 : 4) + (semIa() ? 0 : 2)).sort((a, b) => b.n - a.n);
  }
  // a primeira que ainda não saiu como espelho deste erro; todas já feitas, volta a mais antiga
  function espIrma(it, so){
    if (!it || typeof FD === "undefined" || !(DISC_LEGAL.test(it.disciplina || "") || irTemas(it).length)) return null; const leg = DISC_LEGAL.test(it.disciplina || ""); if (!FD){ Promise.resolve(fdLoad()).catch(() => {}); return null; }
    const n = Math.max(2, Object.keys(it.alternativas || {}).length || 5), l = (leg ? irmaLista(it) : irmaTema(it)).filter(o => o.q.a.length >= Math.min(n, 5) || n < 3); if (!l.length) return null; if (so) return true;
    const feitas = (it.historico || []).filter(h => h.tipo === "espelho" && h.enunciado).map(h => String(h.enunciado).slice(0, 100)), vez = o => feitas.lastIndexOf(o.q.e.slice(0, 100)); l.sort((a, b) => vez(a) - vez(b) || b.n - a.n); if (!leg && vez(l[0]) >= 0 && semIa() && espAssTipo(it)) return null;   // todas já feitas: o gerador do assunto traz uma nova
    const q = l[0].q, L = LETTERS.slice(0, q.a.length), ord = shuffle(L.map((_, i) => i)), gi = "ABCDE".indexOf(q.gab);
    return {base:null, prova:"", textoProva:"", check:{gabarito:L[ord.indexOf(gi)]}, checks:null, doutrina:false, ctxLei:"", texto_base:"", enunciado:q.e, alternativas:Object.fromEntries(L.map((x, i) => [x, String(q.a[ord[i]])])), gabarito:L[ord.indexOf(gi)],
      comentarios:Object.fromEntries(L.map((x, i) => [x, String((q.p || {})[LETTERS[ord[i]]] || "")])), regra:String(q.c || ""), fonte:l[0].fora || !leg ? "Questão pronta da Central, da mesma regra" : "Questão pronta da Central, do mesmo artigo", aviso:"", banco:q.id, mapa:Object.fromEntries(L.map((x, i) => [x, LETTERS[ord[i]]])), irma:true, local:true};
  }
  // no artigo aberto dentro do erro: todas as questões prontas dele, as mais parecidas primeiro
  function irmaBtn(c, regra){
    const l = typeof mlQuestoes === "function" && FD ? (mlQuestoes().get(c.lei) || new Map()).get(c.k.n + (c.k.s || "")) || [] : []; if (!l.length) return "";
    const A = irPal(regra || ""), nt = q => [...irPal(q.e + " " + q.c)].filter(w => A.has(w)).length, ids = l.map(q => [q, nt(q)]).sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => x[0].id);
    return `<div class="row"><button type="button" class="btn sm" data-ir-ids="${esc(ids.join(","))}" data-ir-n="Art. ${c.k.n.toLocaleString("pt-BR")}${esc(c.k.s || "")}">${ids.length > 1 ? `Fazer ${ids.length} questões deste artigo` : "Fazer a questão deste artigo"}</button></div>`;
  }
  // fora da lei seca não há artigo para abrir: o botão fica na própria correção
  function irmaBtnTema(it){
    const l = irmaTema(it); if (l.length < 2) return "";
    return `<div class="row"><button type="button" class="btn sm" data-ir-ids="${esc(l.slice(0, 10).map(o => o.q.id).join(","))}" data-ir-n="Mesma regra">Fazer ${Math.min(10, l.length)} questões desta regra</button></div>`;
  }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ir-ids]"); if (b){ e.preventDefault(); abrirTeste({ids:b.dataset.irIds.split(","), nome:b.dataset.irN}); } });
  if (window.__SEED) window.__ir = {irmaLista, espIrma, irmaTema, loc:i => espLocal(i, true)};   // só no teste
