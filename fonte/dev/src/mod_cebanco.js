  // ---------- 01/01/2027 (v710): Certo ou Errado na hora, com as questões da Central ----------
  // O check-in e o bate-pronto pediam três respostas ao Claude (de 40 s a 2 min) e, sem ele, o check-in nem aparecia. Agora cada item sai de uma questão pronta: o
  // enunciado e UMA alternativa, para julgar. Quando é para estar errada, entra a alternativa que mais se parece com a certa. O motivo já está escrito no banco (campo p).
  // Sem questão que sirva (Atualidades, outro concurso), vale o caminho de antes. Erro de item vai para o Caderno como a questão inteira, com as cinco alternativas.
  const CB_K = "cad-cb-v", CB_NEG = /INCORRET|EXCETO|ERRAD[AO]|DESACORDO|FALS[AO]|(?:^|[^A-ZÀ-Ú])NÃO(?:[^A-ZÀ-Ú]|$)|incorret|exceto|desacordo|errad[ao]|inadequad|[Dd]esconsider/;
  const cbServe = q => { const u = String(q.e).trim().split("\n").filter(x => x.trim()).pop() || ""; return !q.arq && !q.tx && q.a.length === 5 && q.e.length <= 420 && !CB_NEG.test(u) && !/_{3,}|respectivamente/.test(q.e) && q.a.every(a => a.length <= 200 && !/^(?:apenas |somente )?(?:I|II|III|IV|V)\b[ ,.]/.test(a)); };
  // a errada que mais divide palavras com a certa é a que pega; o sorteio pequeno evita que a mesma volte sempre
  function cbErrada(q){
    const g = "ABCDE".indexOf(q.gab), A = new Set(isPal(q.a[g])), n = i => { const B = isPal(q.a[i]); return B.filter(w => A.has(w)).length / Math.max(1, B.length, A.size); };
    const l = [0, 1, 2, 3, 4].filter(i => i !== g && (q.p || {})["ABCDE"[i]]).map(i => [i, n(i) + Math.random() * .25]).sort((a, b) => b[1] - a[1]); return l.length ? l[0][0] : -1;
  }
  function cbItem(q, disc, tema, certo, de){
    const g = "ABCDE".indexOf(q.gab), i = certo ? g : cbErrada(q); if (g < 0 || i < 0) return null; const L = "ABCDE"[i];
    return {disc, tema, af:`${q.e}\n\nResposta proposta: ${q.a[i]}`, cmd:q.e, prop:String(q.a[i]), lt:L, gab:certo ? "C" : "E", certa:String(q.a[g]), just:certo ? "" : String((q.p || {})[L] || ""), regra:String(q.c || ""), fonte:`Questão pronta da Central (ficha ${q.fi})`, bq:q.id, de:de || null, resp:null, check:null, saved:false, base:null, semIa:true};
  }
  // o.ancs: [{disc, tema}] ou, para testar a regra de um erro, [{it}]. Uma questão por âncora, em rodadas, até fechar o.n
  async function cbGerar(o){
    await fdLoad(); if (!FD || !o.ancs || !o.ancs.length) return [];
    let V = []; try { V = JSON.parse(lsGet(CB_K) || "[]"); } catch(_){} const vis = new Set(V), usa = new Set(), out = [], fora = new Set();
    const lados = shuffle(Array.from({length:o.n}, (_, i) => i < Math.floor(o.n / 2) ? true : i < 2 * Math.floor(o.n / 2) ? false : Math.random() < .5));
    const r = {cfg:{conc:o.conc, mode:"ce", alts:5, banca:o.banca}, qs:[], filtro:null};
    const pega = a => {
      if (a.it){ const l = (DISC_LEGAL.test(a.it.disciplina || "") ? irmaLista(a.it).filter(x => x.g || x.n >= 6) : irmaTema(a.it)).map(x => x.q).filter(q => cbServe(q) && !usa.has(q.id)), q = l.find(q => !vis.has(q.id)) || l[0]; return q ? [q, a.it.disciplina, a.it.assunto] : null; }
      for (const novo of [true, false]){ r.filtro = q => cbServe(q) && !usa.has(q.id) && (!novo || !vis.has(q.id)); const x = bancoTirar(r, {disc:a.disc, assunto:a.tema || ""}, novo ? true : "repete", !!a.tema); if (x){ r.qs.push(x); return [FD.questoes.find(q => q.id === x.banco), a.disc, x.assunto]; } } return null; };
    for (let v = 0; out.length < o.n && v < o.n && fora.size < o.ancs.length; v++) for (const a of o.ancs){
      if (out.length >= o.n) break; if (fora.has(a) || a.it && v) continue; const p = pega(a); if (!p || !p[0]){ fora.add(a); continue; }
      const x = cbItem(p[0], p[1], p[2], lados[out.length], a.it); if (x){ usa.add(p[0].id); out.push(x); }
    }
    if (out.length < Math.min(o.n, 3)) return []; lsSet(CB_K, JSON.stringify(V.concat([...usa]).slice(-500))); return out;
  }
  function cbHtml(r, x){
    const tot = r.itens.length, resp = x.resp, ok = resp === x.gab, bt = (v, t) => `<button type="button" class="ce-b ${resp ? (x.gab === v ? "right" : resp === v ? "wrong" : "") : ""}" data-ce="resp" data-v="${v}" ${resp ? "disabled" : ""}>${t}</button>`;
    let h = `<div class="meta"><span>${esc(x.disc)}</span>${x.tema ? `<span>·</span><span>${esc(x.tema)}</span>` : ""}${r.o.origem === "checkin" ? `<span class="chip ex">${r.idx + 1} de ${tot}</span>` : ""}</div><div class="stem">${esc(x.cmd)}</div>
      <div class="cb-p${resp ? x.gab === "C" ? " right" : " wrong" : ""}"><small>Resposta proposta</small><p>${esc(x.prop)}</p></div><div class="ce-btns">${bt("C", "Certo")}${bt("E", "Errado")}</div>`;
    if (!resp) return h;
    h += `<div class="verdict ${ok ? "ok" : "no"}">${ok ? "Acertou" : "Errou"}</div>`; if (x.gab === "E") h += `<div class="cb-c"><p><b>Por que cai:</b> ${esc(x.just)}</p><p><b>O certo:</b> ${esc(x.certa)}</p></div>`;
    h += `<div class="rule">${esc(x.regra)}</div>` + (x.de ? `<p class="hint cb-de">${ok ? "É a regra de um erro seu do Caderno: desta vez, lembrou." : "É a regra de um erro seu do Caderno. Ele já tem data para voltar."}</p>` : "") + artDoErro({fonte:x.regra, regra:x.regra, assunto:x.tema, disciplina:x.disc, concurso:r.o.conc}, !ok);
    return h + `<div class="row"><button class="btn primary" type="button" data-ce="prox">${r.idx + 1 < tot ? "Próxima" : "Ver resultado"}</button>${x.de ? "" : x.saved ? `<span class="chip done">No Caderno · revisão amanhã</span>` : `<button class="btn ghost" type="button" data-ce="salvar">${ok ? "Foi chute: mandar para o Caderno" : "Mandar para o Caderno"}</button>`}</div>`;
  }
  // a questão inteira, como se ele tivesse errado no Treino: a marcada é a alternativa errada que ele deu como certa
  function cbDoc(r, x){
    const q = FD.questoes.find(y => y.id === x.bq), t = today(), L = "ABCDE".split("");
    return {criado_em:t, concurso:r.o.conc, banca:r.o.banca, disciplina:x.disc, assunto:x.tema, enunciado:q.e, alternativas:Object.fromEntries(L.map((l, i) => [l, String(q.a[i])])), marcada:x.resp === "C" && x.gab === "E" ? x.lt : null, gabarito:q.gab, causa:x.resp === x.gab ? "chute" : "conteudo", certeza:false,
      regra:x.regra, gatilho:"", explicacao:L.filter(l => (q.p || {})[l]).map(l => `${l}) ${q.p[l]}`).join("\n"), fonte:x.fonte, qid:"", origem:r.o.origem, etapa:0, dominada:false, proxima_revisao:addDays(t, 1), historico:[]};
  }
  const trCE = t => /^(checkin|bate-pronto)$/.test(t.origem || "");   // Certo ou Errado tem 50% de chance no chute: não entra na conta do acerto por assunto nem na projeção da nota
  if (window.__SEED) window.__cb = {serve:cbServe, item:cbItem, gerar:cbGerar, ck:() => ck, alt:() => alt};   // só no teste
