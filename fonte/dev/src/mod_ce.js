  // ---------- Certo ou Errado em lote: check-in do dia e bate-pronto ----------
  // Uma chamada gera todas as afirmações; outra, independente, julga cada uma sem ver o gabarito.
  // Afirmação em que as duas divergem fica marcada como "em dúvida" e sai da nota.
  function cePrompt(o){
    const L = [];
    L.push(`Você elabora itens de concurso público para treino rápido, no estilo da banca ${o.banca} (concurso ${o.conc}, cargo ${o.cargo}). Escreva ${o.n} afirmações para julgar como CERTO ou ERRADO, em português do Brasil.`);
    L.push(o.intro);
    L.push(`Regras dos itens:
- Cada afirmação tem de 1 a 3 frases e se basta: nada de "segundo o texto" ou "conforme visto".
- Mais ou menos metade certa e metade errada, em ordem imprevisível.
- A errada erra por UM detalhe que a banca costuma trocar: prazo, competência, pode x deve, regra x exceção, conceito vizinho, ou um termo absoluto ("sempre", "apenas", "em qualquer caso"). Nada de erro grosseiro.
- Nível ${o.dificil ? "difícil: exija o detalhe que separa quem estudou de quem só reconhece o tema" : "de prova"}.
- Em Língua Portuguesa, ponha a frase analisada dentro da própria afirmação. Em cálculo, dê todos os números.
- Não repita a mesma regra em dois itens.`);
    if (o.banca) L.push(`Como a banca ${o.banca} cobra: ${estiloDe(o.banca)}`);
    if (o.extra) L.push(o.extra);
    if (o.bases && o.bases.length){
      L.push(`BASES LEGAIS — texto literal oficial guardado na Central. Todo item de Direito ou Legislação tem de sair de UMA destas bases (as de outras disciplinas, como Português, não usam base):
${o.bases.map(b => `[${b.id}] ${b.tema}\n<<<\n${b.base.texto}\n>>>`).join("\n\n")}
Regras: cada item de Direito ou Legislação traz "base" (o código da base, ex.: "${o.bases[0].id}"), "fonte" (o dispositivo exato, ex.: "art. 302, III, do CPP", com a numeração do texto) e "trecho" (de 1 a 3 frases copiadas palavra por palavra do texto, que decidem o item). O item errado erra contra o texto, de forma conferível. Não cobre o que não está no texto, nem o que as notas da fonte dizem estar suspenso ou declarado inconstitucional. O item cujo trecho não estiver no texto será descartado.`);
    } else L.push(`Precisão: use apenas legislação, súmulas e doutrina reais e vigentes; nunca invente número de artigo, súmula ou prazo. Havendo divergência, cobre só o ponto pacífico.`);
    if (o.discs.some(ehMatDisc)) L.push(VQ.promptCE);
    const semBase = o.discs.filter(d => !ehMatDisc(d) && !(o.bases || []).some(b => b.disc === d));
    if (semBase.length && semBase.length < o.discs.length) L.push(`Nesta rodada não faça itens de ${semBase.join(", ")} (a Central não tem fonte conferida para esses assuntos agora): use só as demais disciplinas.`);
    L.push(`Responda somente com JSON neste formato:
{"itens":[{"disciplina":"${o.discs.length === 1 ? o.discs[0] : "uma destas: " + o.discs.join("; ")}","tema":"assunto do item em poucas palavras","afirmacao":"texto a julgar","gabarito":"C ou E","justificativa":"por que está certa, ou qual é o erro e como seria o certo, em até 2 frases","regra":"a regra a fixar, em uma linha","base":"código da base ou string vazia","fonte":"dispositivo exato","trecho":"frase copiada do texto da base","verificacao":"só nos itens de Matemática e Raciocínio Lógico"}],"aviso":""}`);
    return L.join("\n\n");
  }
  // 21/10/2026: os itens de Direito e Legislação saem do texto literal da lei (mod_lei.js); item que não bate com o texto é descartado
  async function ceBases(o){
    if (o.bases) return o.bases;
    const bases = [], usados = new Set(), vistos = new Set();
    let falta = "";
    for (const a of (o.ancs || [])){
      const chave = a.tema ? a.disc + "|" + a.tema : null;
      if (bases.length >= 4 || (chave && vistos.has(chave))) continue;
      if (chave) vistos.add(chave);
      const p = await prepararBase(o.conc, a.disc, a.tema, a.extra || null, usados).catch(() => ({modo:"livre"}));
      if (p.modo === "lei") bases.push({id:"B" + (bases.length + 1), tema:`${a.disc} · ${p.assunto || a.tema || "assunto da disciplina"}`, disc:a.disc, base:p.base});
      else if (p.modo === "falta") falta = p.motivo;
    }
    if (!bases.length && !o.discs.some(ehMatDisc)) throw {code:"sem_texto", motivo:falta || GERR.sem_texto};
    return o.bases = bases;
  }
  async function ceGerar(o, signal){
    if (o.velhas) o.ancs = o.velhas;
    if (semIa()){   // 09/12/2026 (Modo sem IA): afirmações do texto literal; a errada tem uma palavra-chave trocada
      const itens = await semIaCE(o);
      if (!itens.length) throw {code:"sem_ia_vazio", motivo:"Modo sem IA: o Certo/Errado sai da lei seca literal (Direito e Legislação) das tabelas oficiais de atalhos (Informática) da tabela-verdade (Raciocínio Lógico: negação e equivalência) e do banco fechado de frases da norma-padrão (Português: crase, regência, concordância, colocação e pontuação)."};
      return {itens, aviso:itens.every(x => /^De acordo com a norma-padrão, está correta/.test(x.af)) ? "Modo sem IA: frases de um banco fechado da norma-padrão (crase, regência, concordância, colocação e pontuação); nas erradas, a justificativa traz a forma certa." : o.discs.every(d => /Racioc/i.test(d)) ? "Modo sem IA: cada afirmação é conferida pela tabela-verdade, linha a linha." : o.discs.some(d => /Inform/i.test(d)) && !o.discs.some(d => DISC_LEGAL.test(d)) ? (itens.some(x => /enviou uma mensagem de correio/.test(x.af)) ? "Modo sem IA: atalhos das tabelas oficiais, fórmulas do Excel com a conta refeita e regras de Para/Cc/Cco, tudo montado e conferido pela página." : itens.some(x => /^Numa planilha/.test(x.af)) ? (itens.some(x => !/^Numa planilha/.test(x.af)) ? "Modo sem IA: atalhos das tabelas oficiais (nas erradas, o atalho de outra ação) e fórmulas do Excel com a conta refeita pela Central." : "Modo sem IA: fórmulas do Excel com a conta refeita pela Central; nas erradas, o valor da armadilha (“;” × “:”, MAIOR × MENOR, CONT.SE × SOMASE…).") : "Modo sem IA: cada afirmação vem da tabela oficial de atalhos; nas erradas, o atalho é o de outra ação da mesma tabela.") : (itens.some(x => /^De acordo com a norma-padrão, está correta/.test(x.af)) ? "Modo sem IA: frases do banco fechado da norma-padrão e regras da base da Central; nas erradas, a justificativa traz a forma certa." : o.discs.some(d => DISC_LEGAL.test(d)) ? "Modo sem IA: cada afirmação vem do texto oficial da lei; nas erradas, uma palavra-chave foi trocada (pode/deve, prazo, salvo…)." : o.discs.every(d => /Matem/i.test(d)) ? "Modo sem IA: cada afirmação tem a conta refeita pela Central; nas erradas, o valor da armadilha (taxas somadas, regra de três invertida, média simples…)." : "Modo sem IA: afirmações montadas e conferidas pela própria página.")};
    }
    const bases = await ceBases(o);
    let descartados = 0, motivo = "";
    for (let t = 0; t < 2; t++){
      // 20/11/2026: os itens são escritos no nível padrão, como no Treino; a conferência no texto e os dois julgamentos seguram o gabarito
      const res = await sample.json(cePrompt(o), {modelTier:"quick", cache:false, signal});   // 21/11/2026 (auditoria v118): itens no nível rápido; os dois julgamentos seguem no seletor
      const arr = Array.isArray(res) ? res : (res && res.itens);
      if (!Array.isArray(arr)) throw {code:"invalid_json"};
      descartados = 0;
      const itens = arr.map(x => {
        const g = String((x && x.gabarito) || "").trim().toUpperCase()[0];
        if (!(x && x.afirmacao && (g === "C" || g === "E"))) return null;
        const disc = o.discs.includes(x.disciplina) ? x.disciplina : o.discs[0];
        const it = {disc, tema:String(x.tema || ""), af:String(x.afirmacao), gab:g, just:String(x.justificativa || ""), regra:String(x.regra || ""), fonte:String(x.fonte || ""), resp:null, check:null, saved:false, base:null};
        // 21/10/2026: todo item precisa de conferência: trecho da base (lei, fonte oficial, regra) ou conta/lógica refeita pela página
        const b = bases.find(y => y.id === String(x.base || "").trim().toUpperCase().replace(/[^B0-9]/g, ""));
        if (b){ const c = conferirBase(x, b.base); if (!c.ok){ descartados++; motivo = c.motivo; return null; } it.base = c.base; it.fonte = c.base.disp; it.ctxLei = b.base.texto; }
        else if (ehMatDisc(disc)){ const c = VQ.verificarCE(x); if (!c.ok){ descartados++; motivo = c.motivo; return null; } it.prova = c.prova; }
        else { descartados++; return null; }
        return it;
      }).filter(Boolean).slice(0, o.n);
      if (itens.length) return {itens, aviso:descartados ? `${descartados} ${descartados > 1 ? "itens foram descartados" : "item foi descartado"} na conferência (trecho fora da fonte, conta que não bate ou item sem base). Os que ficaram estão conferidos.` : ""};
    }
    throw {code:"sem_base", motivo:motivo ? `Os itens não passaram na conferência (${motivo}). Toque em Tentar de novo.` : ""};
  }
  async function ceJulgar(r, rev){
    const p = `Julgue cada afirmação abaixo como C (certa) ou E (errada), de forma independente, com base na legislação, na jurisprudência e na doutrina vigentes. Não presuma que há equilíbrio entre certas e erradas. Banca de referência: ${r.o.banca}.${rev === 2 ? " Você é o segundo revisor: se um item for ambíguo, depender de opinião ou de uso coloquial, marque o gabarito oposto ao que parece óbvio só se tiver certeza; se tiver dúvida real, responda D (dúvida)." : ""}${r.o.discs.some(ehMatDisc) ? " Refaça as contas e a lógica você mesmo." : ""}${r.o.ctx ? "\n\nPara fatos recentes, considere verdadeiros apenas estes, pesquisados com fonte:\n" + r.o.ctx : ""}${(r.o.bases || []).length ? "\n\nTextos guardados na Central (julgue os itens que dependem deles por eles):\n" + r.o.bases.map(b => `<<<\n${b.base.texto}\n>>>`).join("\n") : ""}\n\n${r.itens.map((x,i) => `${i + 1}. [${x.disc}] ${x.af}`).join("\n")}\n\nResponda somente com JSON: {"julgamentos":[{"i":1,"gabarito":"C, E ou D","confianca":"alta, média ou baixa","motivo":"uma frase com a base"}]}`;
    const res = await sample.json(p, {modelTier:r.o.tier || "complex", cache:false, signal:r.ctl.signal});   // seletor "Revisão" (Rigorosa por padrão)
    const js =Array.isArray(res) ? res : (res && res.julgamentos) || [];
    const out = {};
    js.forEach(j => { const g = String(j.gabarito || "").trim().toUpperCase()[0]; out[+j.i] = {gab:g, conf:String(j.confianca || ""), motivo:String(j.motivo || "")}; });
    return out;
  }
  // 21/10/2026: os itens só aparecem depois de dois julgamentos independentes concordarem com o gabarito de cada um
  async function ceConferir(r){
    if (r.itens.length && r.itens.every(x => x.semIa)){ r.conf = "ok"; return; }
    r.conf = "indo";
    const j1 = await ceJulgar(r, 1), j2 = await ceJulgar(r, 2);
    const antes = r.itens.length;
    r.itens = r.itens.filter((x, i) => { const a = j1[i + 1], b = j2[i + 1]; if (a && b && a.gab === x.gab && b.gab === x.gab){ x.check = a; x.checks = 2; return true; } return false; });
    const tirados = antes - r.itens.length;
    if (tirados) r.aviso = [r.aviso, `${tirados} ${tirados > 1 ? "itens saíram" : "item saiu"} porque a revisão independente não confirmou o gabarito.`].filter(Boolean).join(" ");
    r.conf = "ok";
    if (!r.itens.length) throw {code:"sem_base", motivo:"Nenhum item passou nas duas revisões independentes. Toque em Tentar de novo."};
  }
  const ceDuv = x => !!x.check && x.check.gab !== x.gab;
  function ceNovo(o, pinta, fim){
    const r = {o, itens:[], idx:0, gen:true, err:null, conf:null, aviso:"", ctl:new AbortController(), pinta, fim, fechado:false};
    // v710: primeiro as questões da própria Central (na hora); o caminho antigo só entra se faltar
    cbGerar(o).catch(() => []).then(l => { if (l.length) return {itens:l, aviso:""}; if (!sample && !semIa()) throw {code:"sampling_disabled"}; r.lento = true; if (!r.fechado) r.pinta(); return ceGerar(o, r.ctl.signal).catch(async e => { const s = e && e.code === "cancelled" || semIa() ? [] : await semIaCE(o).catch(() => []); if (s.length) return {itens:s, aviso:""}; throw e; }); }).then(async g => { r.itens = g.itens; r.aviso = g.aviso; await ceConferir(r); r.gen = false; r.pinta(); })
      .catch(e => { r.gen = false; if (!e || e.code !== "cancelled") r.err = (e && e.code) ? e : {code:"upstream_error"}; r.pinta(); });
    return r;
  }
  function ceHtml(r){
    if (r.gen && !r.lento) return `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div><b>Abrindo as afirmações</b></div></div>`;
    if (r.gen) return `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div><b>Montando ${r.o.n} afirmações</b><div class="hint">${esc(r.o.rotulo)}. Cada item é conferido na fonte (ou na conta) e por dois julgamentos independentes antes de aparecer: leva de 40 s a 2 min.</div></div></div><div class="row"><button class="btn ghost sm" type="button" data-ce="fechar">Cancelar</button></div>`;
    if (r.err) return `<div class="notice">Não saiu: ${esc(errMsg(r.err))}</div><div class="row"><button class="btn primary" type="button" data-ce="denovo">Tentar de novo</button><button class="btn ghost" type="button" data-ce="fechar">Fechar</button></div>`;
    const tot = r.itens.length;
    if (r.idx >= tot){
      const val = r.itens.filter(x => !ceDuv(x)), ok = val.filter(x => x.resp === x.gab).length, duv = tot - val.length, miss = val.filter(x => x.resp !== x.gab && !x.saved && !x.de).length;
      return `<div class="result"><div><div class="score">${ok}/${val.length}</div><div class="hint">acertos${duv ? ` · ${duv} com gabarito em dúvida, fora da nota` : ""}${r.conf === "indo" ? " · ainda conferindo gabaritos" : ""}</div></div>
        <div class="ce-list">${r.itens.map((x,i) => `<button type="button" class="ce-dot ${ceDuv(x) ? "nul" : x.resp === x.gab ? "ok" : "no"}" data-ce="ir" data-i="${i}" aria-label="Item ${i + 1}: ${ceDuv(x) ? "em dúvida" : x.resp === x.gab ? "acertou" : "errou"}">${i + 1}</button>`).join("")}</div>
        ${miss ? `<p class="hint" style="margin:0">${miss} erro${miss > 1 ? "s ainda não foram" : " ainda não foi"} para o caderno. Toque no número para rever e salvar.</p>` : ""}
        <div class="row">${miss ? `<button class="btn primary" type="button" data-ce="salvartodos">Mandar os ${miss} erros para o caderno</button>` : ""}<button class="btn ${miss ? "" : "primary"}" type="button" data-ce="fechar">${r.o.origem === "checkin" ? "Fechar o check-in" : "Novo bate-pronto"}</button></div></div>`;
    }
    const x = r.itens[r.idx], resp = x.resp, ok = resp === x.gab; if (x.bq) return cbHtml(r, x);
    let h = `<div class="meta"><span class="chip">${esc(r.o.conc)} · ${esc(r.o.banca)}</span><span>${esc(x.disc)}</span>${x.tema ? `<span>·</span><span>${esc(x.tema)}</span>` : ""}<span class="chip ex">${r.idx + 1} de ${tot}</span>${baseChip(x)}${x.check ? (ceDuv(x) ? `<span class="chip warn">gabarito em dúvida</span>` : `<span class="chip done">gabarito conferido</span>`) : r.conf === "indo" ? `<span class="chip">conferindo…</span>` : ""}</div>`;
    if (r.aviso && r.idx === 0) h += `<div class="notice">${esc(r.aviso)}</div>`;
    h += `<div class="stem">${esc(x.af)}</div>
      <div class="ce-btns"><button type="button" class="ce-b ${resp ? (x.gab === "C" ? "right" : resp === "C" ? "wrong" : "") : ""}" data-ce="resp" data-v="C" ${resp ? "disabled" : ""}>Certo</button><button type="button" class="ce-b ${resp ? (x.gab === "E" ? "right" : resp === "E" ? "wrong" : "") : ""}" data-ce="resp" data-v="E" ${resp ? "disabled" : ""}>Errado</button></div>`;
    if (resp){
      h += `<div class="verdict ${ok ? "ok" : "no"}">${ok ? "Acertou" : "Errou"}</div>`;
      if (x.just) h += `<div class="explain">${esc(x.just)}</div>`;
      if (x.regra) h += `<div class="rule">${esc(x.regra)}</div>`;
      if (!x.base) h += artDoErro({fonte:x.fonte, regra:x.regra, assunto:x.tema, disciplina:x.disc, concurso:r.o.conc}, !ok);
      h += baseHtml(x) || `<div class="hint">Veio sem base legal indicada: confira antes de fixar.</div>`;
      if (ceDuv(x)) h += `<div class="box"><b>O segundo julgamento marcou ${x.check.gab === "C" ? "Certo" : "Errado"}</b><span class="hint">Confiança ${esc(x.check.conf || "—")}. ${esc(x.check.motivo)} Este item fica fora da nota: confira na lei antes de fixar.</span></div>`;
      h += `<div class="row"><button class="btn primary" type="button" data-ce="prox">${r.idx + 1 < tot ? "Próxima" : "Ver resultado"}</button>${x.saved ? `<span class="chip done">No caderno · revisão amanhã</span>` : `<button class="btn ${ok ? "ghost" : ""}" type="button" data-ce="salvar">${ok ? "Acertei no chute: mandar para o caderno" : "Mandar para o caderno"}</button>`}</div>`;
    }
    return h;
  }
  async function ceSalvar(r, x){
    if (!db || readOnly || x.saved) return;
    const t = today();
    const doc = x.bq ? cbDoc(r, x) : {criado_em:t, concurso:r.o.conc, banca:r.o.banca, disciplina:x.disc, assunto:x.tema || r.o.rotulo,
      enunciado:"Julgue a afirmação (Certo ou Errado):\n\n" + x.af, alternativas:{A:"Certo", B:"Errado"},
      marcada:x.resp === "C" ? "A" : "B", gabarito:x.gab === "C" ? "A" : "B", causa:x.resp === x.gab ? "chute" : "conteudo",
      regra:x.regra || x.just, explicacao:x.just, fonte:baseFonte(x), qid:"", origem:r.o.origem, etapa:0, dominada:false, proxima_revisao:addDays(t, 1), historico:[]};
    if (doc.marcada === doc.gabarito) doc.marcada = null;
    try { await db.collection("erros").add(doc); x.saved = true; } catch(e){ handleWriteError(e); }
  }
  function ceLog(r, x){
    if (!db || readOnly) return;
    db.collection("treinos").add({criado_em:today(), concurso:r.o.conc, banca:r.o.banca, disciplina:x.disc, assunto:x.pedido || x.tema, marcada:x.resp, gabarito:x.gab, acertou:x.resp === x.gab, origem:r.o.origem}).catch(() => {});
  }
  async function ceClick(r, b){
    const a = b.dataset.ce, x = r.itens[r.idx];
    if (a === "resp" && x && !x.resp){ x.resp = b.dataset.v; r.pinta(); ceLog(r, x); if (x.bq && !x.de && x.resp !== x.gab && autoOn()){ await ceSalvar(r, x); if (x.saved && !r.fechado) r.pinta(); } }
    else if (a === "prox"){ r.idx++; r.pinta(); if (r.idx >= r.itens.length && r.fim) r.fim(r); const c = $(r.o.origem === "checkin" ? "h-checkin" : "gen-play"), y = c ? c.getBoundingClientRect().top : 0; if (c && (y < 0 || y > innerHeight * .5)) c.scrollIntoView({block:"start"}); }
    else if (a === "ir"){ r.idx = +b.dataset.i; r.pinta(); }
    else if (a === "salvar" && x){ b.disabled = true; await ceSalvar(r, x); if (x.saved) toast("Salvo no caderno. Primeira revisão amanhã."); r.pinta(); }
    else if (a === "salvartodos"){ b.disabled = true; for (const it of r.itens) if (!ceDuv(it) && it.resp !== it.gab && !it.saved && !it.de) await ceSalvar(r, it); toast("Erros salvos no caderno."); r.pinta(); }
    else if (a === "denovo"){ r.refazer(); }
    else if (a === "fechar"){ if (r.ctl) r.ctl.abort(); r.fechado = true; r.fechar(); }
  }

  // ---------- check-in: 3 perguntas sobre o último dia de estudo ----------
  let ck = null;
  function ultimoEstudo(){
    const t = today(), dias = new Set();
    for (const d in plano){ const p = plano[d]; for (const k in (p.feitos || {})){ const q = (p.em && p.em[k]) || d; if (q < t) dias.add(q); } }
    if (typeof nuc !== "undefined" && nuc && nuc.ses){
      for (const d in nuc.ses){
        if (d < t && Object.keys((nuc.ses[d] && nuc.ses[d].done) || {}).length) dias.add(d);
      }
    }
    items.forEach(i => { if (!i.exemplo && i.criado_em && i.criado_em < t) dias.add(i.criado_em); (i.historico || []).forEach(h => { if (h.data && h.data < t) dias.add(h.data); }); });
    return [...dias].sort().pop() || null;
  }
  function temasDoDia(dia){
    const fichas = [], temas = [], ass = [], discs = new Set();
    PLANX.forEach(day => day.items.forEach((x, ii) => {
      if (feitoEm(day.d, ii) !== dia || !["ficha","bloco","q","extra","folha","base","rev"].includes(x.k)) return;
      discsDoCodigo(x.d, concDoDia(day)).forEach(d => { const e = discNoAlvo(concDoDia(day), d); if (e) discs.add(e); });
      (x.fx || []).forEach(id => { const f = fichaById(id); if (f && f[2] && !fichas.some(y => y[0] === id)) fichas.push(f); });
      if (x.k === "q" && x.n && !day.f) temas.push(`${x.w}: ${x.n}`);
      if (day.f && ["bloco","base","rev"].includes(x.k)) temas.push(`${x.w.replace(/^Conteúdo novo: |^Base: |^Questões primeiro: |^Segunda passagem: /, "")}: ${(x.n || "").replace(/ (Roteiro: |Só no modo Completo\.).*$/, "")}`);   // 14/10: o roteiro do Método 2.0 não é tema
    }));
    const err = items.filter(i => !i.exemplo && naVez(i) && (i.criado_em === dia || (i.historico || []).some(h => h.data === dia && !h.acertou)));
    err.forEach(i => discs.add(i.disciplina));
    if (typeof nuc !== "undefined" && nuc && nuc.ses && nuc.ses[dia] && nuc.ses[dia].done){
      for (const nk of Object.keys(nuc.ses[dia].done)){
        const nx = (typeof NUC_POR_K !== "undefined" && NUC_POR_K.get(nk)) || {disc: nk.split("|")[0], a: nk.split("|")[1] || ""};
        const e = discNoAlvo(nx.c || alvo(), nx.disc, nx.a);
        if (e) discs.add(e);
        ((nx && nx.fx) || []).forEach(id => { const f = fichaById(id); if (f && f[2] && !fichas.some(y => y[0] === id)) fichas.push(f); });
        if (nx.a){ temas.push(`${nx.disc}: ${nx.a}`); ass.push({disc:e || nx.disc, tema:nx.a}); }
      }
    }
    // v710: o que ele respondeu no Treino nesse dia também é assunto estudado
    treinos.forEach(t => { if (t.criado_em !== dia || t.via_nucleo || trCE(t)) return; const e = discNoAlvo(t.concurso, t.disciplina, t.assunto); if (e && t.assunto && !ass.some(a => a.tema === t.assunto)){ discs.add(e); ass.push({disc:e, tema:t.assunto}); } });
    return {fichas: fichas.slice(0, 5), temas: temas.slice(0, 4), ass, err: shuffle(err.slice()).slice(0, 6), discs:[...discs]};
  }
  function ckIniciar(){
    const dia = ultimoEstudo(), T = temasDoDia(dia), a = alvo(), cfg = CONC[a];
    const partes = [];
    if (T.fichas.length) partes.push("Fichas que ele estudou nesse dia:\n" + T.fichas.map(f => `- ${f[0]} (${f[1]}): ${clip(f[2], 520)}`).join("\n"));
    if (T.temas.length) partes.push("Blocos de questões que ele fez:\n" + T.temas.map(x => "- " + x).join("\n"));
    if (T.err.length) partes.push("Erros que ele registrou ou voltou a errar nesse dia (teste a mesma regra por outro ângulo, sem copiar):\n" + T.err.map(i => `- ${i.disciplina} · ${i.assunto}: ${clip(i.regra, 220)}`).join("\n"));
    const discs = T.discs.filter(d => EDITAL[a][d]).length ? T.discs.filter(d => EDITAL[a][d]) : Object.keys(EDITAL[a]).slice(0, 3);
    const o = {origem:"checkin", conc:a, banca:cfg.banca, cargo:cfg.cargo, n:3, dificil:true, tier:"complex", discs, rotulo:`Check-in de ${br(dia)}`,
      intro:`É um check-in de recordação: o candidato estudou os conteúdos abaixo em ${br(dia)} e precisa recuperá-los da memória hoje. Escolha os 3 pontos mais prováveis de cair na prova entre eles, um por item, de assuntos diferentes.`,
      extra:partes.join("\n\n")};
    const pick = t => discs.find(d => String(t || "").includes(d)) || discs.find(d => DISC_LEGAL.test(d)) || discs[0];
    o.ancs = [...T.temas.map(t => ({disc:pick(t), tema:t})), ...T.fichas.map(f => ({disc:pick(f[1]), tema:f[1]})), ...T.err.map(i => ({disc:i.disciplina, tema:i.assunto, extra:{fonte:i.fonte, regra:i.regra}}))];
    // v710: um erro do dia, um assunto do dia, e assim por diante; nada estudado com questão que sirva, a disciplina do dia
    { const E = T.err.map(i => ({it:i})), A = shuffle(T.ass), l = []; while (E.length || A.length){ if (E.length) l.push(E.shift()); if (A.length) l.push(A.shift()); } o.velhas = o.ancs; o.ancs = l.concat(discs.map(d => ({disc:d, tema:""}))); }
    const pinta = () => renderCheckin();
    ck = ceNovo(o, pinta, r => { const val = r.itens.filter(x => !ceDuv(x)); savePlano(today(), p => { p.checkin = {n:val.length, ok:val.filter(x => x.resp === x.gab).length, dia}; }); });
    ck.refazer = ckIniciar; ck.fechar = () => { ck = null; renderCheckin(); };
    renderCheckin();
  }
  function renderCheckin(){
    const el = $("h-checkin"), t = today();
    if (ck){ el.hidden = false; setH(el, `<div class="ag-top"><span class="eyebrow">Check-in · ${esc(ck.o.rotulo.replace("Check-in de ", "o que você estudou em "))}</span></div>` + ceHtml(ck)); return; }
    const feito = plano[t] && plano[t].checkin;
    if (!db || !planoLoaded || readOnly || feito || lsGet("cad-ck-off") === t || PLANX[todayIdx()].d !== t || PLANX[todayIdx()].cls === "exam"){ el.hidden = true; return; }
    const dia = ultimoEstudo();
    if (!dia){ el.hidden = true; return; }
    // 08/12/2026: check-in de estudo velho (mais de 3 dias) só ocupa a tela; quem volta de uma pausa começa pela Sessão
    if ((new Date(t + "T12:00:00") - new Date(dia + "T12:00:00")) / 864e5 > 3.5){ el.hidden = true; return; }
    const T = temasDoDia(dia), n = T.fichas.length + T.temas.length + T.err.length;
    if (!n){ el.hidden = true; return; }
    el.hidden = false;
    setH(el, `<div class="ck-intro"><div><span class="eyebrow">Check-in · 2 minutos</span><p class="ag-note"><b>3 perguntas de Certo ou Errado</b> sobre o que você estudou em ${br(dia)}${T.fichas.length ? ` (${T.fichas.slice(0, 3).map(f => esc(f[0])).join(", ")}${T.fichas.length > 3 ? "…" : ""})` : ""}. Puxar da memória antes de estudar fixa mais do que reler.</p></div><div class="row"><button class="btn primary" type="button" data-ck="ir">Começar</button><button class="btn ghost" type="button" data-ck="nao">Hoje não</button></div></div>`);
  }
  $("h-checkin").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.ck === "ir") ckIniciar();
    else if (b.dataset.ck === "nao"){ lsSet("cad-ck-off", today()); renderCheckin(); }
    else if (b.dataset.ce && ck) ceClick(ck, b);
  });

  // ---------- Treino: bate-pronto e socorro ----------
  let alt = null;   // {tipo:"ce", r} | {tipo:"soc", ...}
  const altAtivo = () => !!alt;
  function altFechar(){ if (alt && alt.r && alt.r.ctl) alt.r.ctl.abort(); if (alt && alt.ctl) alt.ctl.abort(); alt = null; }
  function altRender(){
    const box = $("g-play");
    $("g-nav").hidden = true; $("g-stop").hidden = true;
    if (!alt){ renderPlay(); return; } if (lsGet("v5-tudo") !== "1") document.body.classList.add("v5-play");   // v710: tela própria, como o treino
    if (alt.tipo === "ce"){ $("g-progress").textContent = alt.r.gen || alt.r.err ? "" : alt.r.idx >= alt.r.itens.length ? "Bate-pronto concluído" : `Bate-pronto · ${alt.r.idx + 1} de ${alt.r.itens.length}`; box.innerHTML = ceHtml(alt.r); return; }
    $("g-progress").textContent = "Socorro";
    let h = `<div class="meta"><span class="chip">${esc(alt.conc)} · ${esc(alt.banca)}</span><span>${esc(alt.tema)}</span></div>`;
    if (alt.err){
      h += `<div class="notice">${esc(errMsg(alt.err))}</div>`;
      if (alt.mostrarBase && alt.base) h += `<div class="lbase"><div class="lb-h"><b>Texto da fonte</b></div><blockquote>${alt.base.texto.split("\n").filter(l => l && !l.startsWith("### ")).map(l => `<p>${esc(l.replace(/^## /, ""))}</p>`).join("")}</blockquote></div>`;
    }
    else if (!alt.fim) h += `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div><b>Escrevendo e conferindo a explicação</b><div class="hint">Ela sai em cima da fonte guardada na Central e só aparece depois que uma revisão independente confere cada afirmação contra essa fonte: leva de 30 s a 2 min.</div></div></div>`;
    else if (alt.text) h += `<div class="soc" id="soc-out">${socFmt(alt.text)}</div>`;
    if (alt.fim && alt.text && alt.auditada) h += alt.base ? `<p class="hint" style="margin:0">Conferida: uma revisão independente checou cada afirmação contra o texto literal de ${alt.base.pegos.map(p => esc(artRot(p.u.rot)) + " (" + esc(leiSigla(alt.base.leis[p.u.lei])) + ")").join(", ")}. ${alt.base.pegos.slice(0, 2).map(p => `<button type="button" class="lnk" data-leiver="${esc(p.u.lei + "|" + (p.u.ref ? "txt:" + clip(p.u.all[0] || "", 60).replace(/…$/, "") : keyArt(p.u.key)))}">${p.u.ref ? "Abrir " + esc(p.u.rot) + " na fonte" : "Abrir o " + esc(artNome(p.u.rot))}</button>`).join(" · ")}</p>`
      : `<p class="hint" style="margin:0">${alt.semTexto ? esc(alt.semTexto) + " " : ""}Explicação gerada por IA sem o texto da lei: confira os artigos citados antes de fixar.</p>`;
    h += `<div class="row">${alt.fim ? `<button class="btn primary" type="button" data-soc="treinar">Gerar questões deste assunto</button>` : `<button class="btn" type="button" data-soc="parar">Parar</button>`}<button class="btn ghost" type="button" data-soc="fechar">Fechar</button></div>`;
    box.innerHTML = h;
  }
  // texto do socorro: títulos em linhas com "## " e destaque com **negrito**
  function socFmt(t){
    return esc(t).split(/\n{2,}/).map(p => {
      const m = /^#{1,3}\s+(.*)$/.exec(p.trim());
      const b = s => s.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
      return m ? `<h3>${b(m[1])}</h3>` : `<p>${b(p)}</p>`;
    }).join("");
  }
  function startCE(){
    if (run && run.ctl) run.ctl.abort(); run = null; altFechar(); const mix = G.ceMix && G.conc === alvo() ? certeiroPlano(10) : []; G.ceMix = false;   // v710: o botão do Treino mistura as matérias
    const cfg = CONC[G.conc], n = +$("g-ceqtd").value, esc2 = chosenAssuntos();
    let temas = esc2;
    if (!temas.length){ const sx = sorteador(G.conc, G.disc); temas = []; for (let i = 0; i < n; i++){ const a = sx(); if (a && !temas.includes(a)) temas.push(a); } }
    const useErr = $("g-use-err").checked, errs = useErr ? shuffle(items.filter(i => i.disciplina === G.disc && !i.dominada && i.regra && !errArq(i))).slice(0, 5) : [];
    const o = {origem:"bate-pronto", conc:G.conc, banca:cfg.banca, cargo:cfg.cargo, n, dificil:$("g-nivel").value === "dificil", tier:$("g-tier").value, discs:[G.disc], rotulo:`${G.disc}`,
      intro: temas.length ? `Disciplina: ${G.disc}. Distribua os itens por estes assuntos, que são os que a banca mais cobra${esc2.length ? " ou que o candidato escolheu" : ""} (mais itens para os primeiros da lista):\n${temas.map(t => "- " + t).join("\n")}` : `Disciplina: ${G.disc}. Escolha os assuntos que a banca ${cfg.banca} mais cobra nessa disciplina para este cargo.`,
      extra: errs.length ? "Regras em que o candidato já errou (inclua 2 ou 3 itens que testem estas regras por outro ângulo):\n" + errs.map(i => `- ${i.assunto}: ${clip(i.regra, 200)}`).join("\n") : ""};
    o.ancs = (temas.length ? temas : Array.from({length:Math.min(4, n)}, () => null)).map(t => ({disc:G.disc, tema:t})).concat(errs.slice(0, 2).map(i => ({disc:G.disc, tema:i.assunto, extra:{fonte:i.fonte, regra:i.regra}})));
    o.velhas = o.ancs; o.ancs = errs.slice(0, 3).map(i => ({it:i})).concat(o.ancs.filter(a => !a.extra));
    if (mix.length){ o.ancs = o.velhas = mix.map(x => ({disc:x.disc, tema:x.assunto})); o.discs = [...new Set(mix.map(x => x.disc))]; o.rotulo = "Várias matérias"; }
    if (G.disc === "Atualidades"){ const fx = atualTexto(10); o.ctx = fx; o.extra = [o.extra, fx ? fx + "\nCada item sobre um destes fatos ou sobre o Estatuto da Pessoa com Deficiência; não acrescente dados que não estejam nos resumos." : ATUAL_SEM].filter(Boolean).join("\n\n"); }
    const r = ceNovo(o, () => altRender(), null);
    r.refazer = startCE; r.fechar = () => { alt = null; document.body.classList.remove("v5-play"); renderPlay(); const p = $("g-form").closest(".panel"); if (p) p.scrollIntoView({block:"start"}); };
    alt = {tipo:"ce", r};
    altRender();
    if (matchMedia("(max-width:900px)").matches) $("gen-play").scrollIntoView({behavior:"smooth", block:"start"});
  }
  function startSoc(){
    const tema = $("g-custom").value.trim();
    if (!tema){ toast("Escreva o assunto em que você travou."); $("g-custom").focus(); return; }
    if (semIa()){ toast("Modo sem IA: o Socorro precisa do Claude para escrever a explicação. Agora, abra a ficha do assunto (aba Fichas) e faça as questões dele no Treino."); return; }
    if (!sample){ toast(sampleChecked ? GERR.sampling_disabled : "O Claude ainda está conectando. Tente de novo em alguns segundos."); return; }
    if (run && run.ctl) run.ctl.abort(); run = null; altFechar();
    const cfg = CONC[G.conc], ctl = new AbortController();
    const fr = FICHAS.filter(f => f[2] && !f[3] && toks(tema).some(w => toks(f[1] + " " + f[2]).includes(w))).slice(0, 2);
    const p = `Você é professor de cursinho para concursos e vai destravar um candidato num assunto. Concurso ${G.conc} (cargo ${cfg.cargo}), banca ${cfg.banca}, disciplina ${G.disc}.\nAssunto em que ele travou: ${tema}\n\nEscreva em português do Brasil, direto, sem saudação, nesta ordem e com estes títulos (linhas começando com "## "):\n## Em linguagem simples\nUma analogia concreta do dia a dia, como se explicasse para um adolescente (até 6 linhas).\n## Como a prova fala\nA mesma ideia em linguagem técnica: conceito, regra geral e exceções, com a base legal. Destaque com **negrito** as palavras que a banca costuma trocar (pode x deve, prazos, competências, exceções).\n## Onde a ${cfg.banca} pega\nDe 2 a 4 pegadinhas típicas dessa banca nesse assunto, uma por linha.\n## Alerta mental\nUma frase curta para ele nunca mais errar isso.\n\nPrecisão: use só legislação, súmulas e doutrina reais e vigentes; nunca invente artigo, súmula ou prazo. Se não tiver segurança sobre a norma, diga isso com clareza em vez de preencher.${fr.length ? "\n\nFichas de estudo do candidato sobre o tema (mantenha coerência com elas):\n" + fr.map(f => `- ${f[0]} (${f[1]}): ${clip(f[2], 600)}`).join("\n") : ""}`;
    alt = {tipo:"soc", tema, conc:G.conc, banca:cfg.banca, disc:G.disc, text:"", fim:false, err:null, ctl, base:null};
    altRender();
    if (matchMedia("(max-width:900px)").matches) $("gen-play").scrollIntoView({behavior:"smooth", block:"start"});
    const me = alt;
    // 21/10/2026: a explicação só sai em cima de uma fonte guardada na Central (lei, fonte oficial ou base de regras) e só
    // aparece depois que uma revisão independente confere cada afirmação contra essa fonte. Em Matemática, vá para as questões.
    (async () => {
      if (ehMatDisc(G.disc)) throw {code:"sem_texto", motivo:"Em Matemática e Raciocínio Lógico a explicação não tem como ser conferida pela página. Use Gerar questões: cada questão sai com a conta ou a lógica refeita pela própria página, e o comentário mostra o caminho."};
      let prep = await prepararBase(G.conc, G.disc, tema, null);
      if (prep.modo === "texto"){ const b2 = await montarBase({modo:"lei", refs:[{lei:"REF-NORMA", faixas:null, secoes:["Funções da linguagem, tipos textuais e discurso"]}]}, null); prep = b2 ? {modo:"lei", base:b2} : {modo:"falta"}; }
      if (prep.modo !== "lei") throw {code:"sem_texto", motivo:prep.motivo || "Não há fonte conferida para este assunto na Central. Escolha um assunto da lista."};
      me.base = prep.base;
      const pp = p.replace(/\n\nPrecisão: [^\n]*/, "") + `\n\nTexto literal guardado na Central (a única base aceita: tudo o que você afirmar de técnico tem de estar nele; cite artigos ou regras como aparecem; se o assunto pedir algo que o texto não traz, diga isso):\n<<<\n${prep.base.texto}\n>>>`;
      let problemas = [];
      for (let t = 0; t < 2; t++){
        const res = await sample(pp + (problemas.length ? `\n\nA versão anterior foi recusada pela revisão porque: ${problemas.join("; ")}. Corrija.` : ""), {modelTier:"complex", cache:false, signal:ctl.signal});
        const aud = await sample.json(`Você é revisor. Confira a explicação abaixo contra o TEXTO-BASE. Liste toda afirmação técnica da explicação (regra, prazo, número, artigo, tecla, exceção, exemplo de uso certo ou errado) que NÃO esteja no texto-base, que o contradiga ou que esteja errada. A analogia do dia a dia não precisa estar no texto, mas não pode ensinar nada errado.\n\nTEXTO-BASE:\n<<<\n${prep.base.texto}\n>>>\n\nEXPLICAÇÃO:\n<<<\n${res.text}\n>>>\n\nResponda só com JSON: {"ok":true ou false,"problemas":["..."]}`, {modelTier:"complex", cache:false, signal:ctl.signal});
        problemas = aud && Array.isArray(aud.problemas) ? aud.problemas.map(String).filter(Boolean) : ["a revisão não respondeu"];
        if (aud && aud.ok === true && !problemas.length){ me.text = res.text; me.auditada = true; return; }
      }
      me.mostrarBase = true;
      throw {code:"sem_base", motivo:"A explicação não passou duas vezes na revisão contra a fonte e não foi mostrada. Abaixo está o texto da fonte, literal."};
    })().catch(e => { if (!e || e.code !== "cancelled") me.err = e && (e.code || e.motivo) ? e : {code:"upstream_error"}; })
      .finally(() => { me.fim = true; if (alt === me) altRender(); });
  }
  $("g-play").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || !alt) return;
    if (b.dataset.ce && alt.tipo === "ce"){ e.stopPropagation(); ceClick(alt.r, b); }
    else if (b.dataset.soc === "parar"){ if (alt.ctl) alt.ctl.abort(); }
    else if (b.dataset.soc === "fechar"){ altFechar(); document.body.classList.remove("v5-play"); renderPlay(); }
    else if (b.dataset.soc === "treinar"){ const a = alt; altFechar(); G.conc = a.conc; G.disc = a.disc; G.sel = new Set(); $("g-custom").value = a.tema; setMode("assunto"); renderPicker(); startRun(); }
  });
