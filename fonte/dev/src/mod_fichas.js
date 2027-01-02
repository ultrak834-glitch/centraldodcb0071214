  // ---------- fichas, flashcards e questões-espelho dentro do Caderno ----------
  // O conteúdo vem do arquivo fichas.json, publicado junto com a página (mesmo material do Raio-X do Simulado 1).
  // O progresso fica no db, documento estado/fichas: cx{cartão:[caixa, vence]}, qa{questão:[resposta, data]}, lidas{ficha:data}.
  const GN = {MEU:"Meu material (trazido)", PM:"PM SC", LS:"Leis na íntegra", REF:"Fontes oficiais e regras", ESTR:"Estratégia de prova", LP:"Português", RLM:"Raciocínio Lógico", PR:"Paraná", TI:"Tecnologia", FOR:"Forenses", CON:"Contabilidade", EST:"Estatística", LEG:"Legislação", DIR:"Direito", TJ:"Legislação interna TJ-SP", PCD:"Pessoa com Deficiência (EPD)"};
  const GORD = ["PM","TJ","PCD","LS","REF","LP","TI","FOR","CON","EST","LEG","RLM","PR","DIR","ESTR"];   // LS (21/10/2026): leis em texto integral, carregadas sob demanda (lei/*.json)
  const GDISC = {LP:"Língua Portuguesa", TI:"Tecnologia e Crimes Digitais", FOR:"Ciências Forenses", CON:"Contabilidade Geral", EST:"Estatística", LEG:"Legislação Estadual e Institucional", RLM:"Raciocínio Lógico-Matemático", PR:"Realidade do Paraná", TJ:"Legislação Interna do TJSP"};
  // prova e banca de cada grupo de fichas: o material antigo é da PC-PR (FGV); o grupo TJ é do TJ-SP (Vunesp)
  const GCONC = {TJ:["TJ-SP Escrevente", "VUNESP"], PM:["PM SC Soldado", "AOCP"]};   // 20/10/2026: grupo PM (legislação da PM SC, CPM, CTB e Constituição de SC)
  // ordem dos grupos nos filtros: o grupo da prova da vez primeiro
  const gVez = () => { const a = alvo(); return Object.keys(GCONC).find(g => GCONC[g][0] === a) || ""; };
  const GVEZ_EXTRA = {TJ:["PCD", "MEU"]};   // MEU: o que ele trouxe pela Entrada (Estratégia, NotebookLM, Drive) entra junto com a prova da vez
  const gOrd = () => { const g0 = gVez(); if (!g0) return GORD; const fr = [g0].concat(GVEZ_EXTRA[g0] || []); return fr.concat(GORD.filter(g => !fr.includes(g))); };
  // novos primeiro do grupo da prova da vez (ex.: PM SC até 13/12), depois o resto embaralhado
  // 22/11/2026: PCD (Estatuto da Pessoa com Deficiência, edital do TJ-SP) entra junto com o grupo TJ
  const vezPrimeiro = arr => { const g0 = gVez(); if (!g0) return shuffle(arr); const da = x => x.g === g0 || (GVEZ_EXTRA[g0] || []).includes(x.g); return shuffle(arr.filter(da)).concat(shuffle(arr.filter(x => !da(x)))); };
  // 19/11/2026 (revisão completa): [concurso, banca, disciplina] do erro e do treino de uma questão de ficha. O material comum (Português,
  // RLM, Informática, Direito, leis na íntegra, fontes oficiais) conta para a prova da vez quando a disciplina cai nela (mapa do
  // cadastro, mesma regra do Caderno). Antes tudo ia para a PC-PR (arquivada): o erro salvo no teste sumia da revisão e o treino não
  // contava no desempenho. O que não cai na prova da vez (Paraná, Forenses, Penal Militar...) continua no grupo de origem.
  function destinoFicha(g, f){
    const d0 = GDISC[g] || (f && f.d) || "";
    if (GCONC[g]) return [GCONC[g][0], GCONC[g][1], d0 || "Direito Penal"];
    const a = alvo(), d = d0 && EDITAL[a] ? discPara(a, "PC-PR", d0, f ? f.t : "") : null;
    return d ? [a, BANCA[a] || "", d] : ["PC-PR", "FGV", d0 || "Direito Penal"];
  }
  const CX_DIAS = [1, 2, 4, 7, 15];   // intervalo, em dias, depois de acertar em cada caixa
  let FD = null, fdP = null, fdErr = false;
  let est = {cx:{}, qa:{}, lidas:{}, pm:{}, ar:{}, ca:{}, bz:{}, bzm:{}, en:[], rt:{}, ul:{}, af:{}, fav:{}}, estLoaded = false, estSujo = 0, estT = null;
  let memo = lsGet("cad-memo") === "1";
  function fdLoad(){
    return fdP ||= fetch("fichas.json", {cache:"no-cache"}).then(r => { if (!r.ok) throw new Error("http"); return r.json(); })
      .then(d => { FD = d; fdErr = false; if (typeof entMesclar === "function") entMesclar(d); avAplica(); ctxSemBanco = false; setTimeout(() => { try { ctxRefaz(); } catch(_){} try { v5Tempo(); } catch(_){} }, 0); return d; })   // 09/12/2026: + o que ele trouxe pela Entrada (mod_entrada.js)
      .catch(e => { fdP = null; fdErr = true; if (ctxIds.size && !ctxSemBanco){ ctxSemBanco = true; render(); } throw e; });
  }
  // 11/12/2026: sem internet, o aviso oferece tentar de novo aqui mesmo (antes mandava para o Raio-X, que também precisa de internet)
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-fd-retry]"); if (!b) return;
    e.preventDefault(); b.disabled = true; b.textContent = "Tentando…";
    fdErr = false;
    const dep = () => {
      try {
        if (folha && FD){
          if (folha.tipo === "flash" && !folha.deck){ folha.deck = montarDeck(folha.cfg); folhaRender(); }
          else if (folha.tipo === "teste" && !folha.qs) abrirTeste(folha.cfg);
          else folhaRender();
        } else if (folha) folhaRender();
        renderFichas();
      } catch(_){}
      if (!FD && typeof toast === "function") toast("Ainda sem conexão com o arquivo das fichas. Tente de novo quando a internet voltar.");
    };
    fdLoad().then(dep, dep);
  });
  const fById = id => FD && FD.fichas.find(f => f.id === id);
  // lei em texto integral (grupo LS, 21/10/2026): lei/<id>.json, baixado uma vez; falha fica marcada até tentar de novo
  function leiExt(f){
    if (!f.ext || (f.arts && f.arts.length)) return Promise.resolve(f);
    return f._load ||= fetch(f.ext).then(r => { if (!r.ok) throw new Error("http"); return r.json(); })
      .then(j => { f.arts = j.arts || []; f._erro = false; return f; }, () => { f._erro = true; return f; })
      .finally(() => { f._load = null; });
  }
  const cardsDe = id => FD ? FD.cards.filter(c => c.fi === id) : [];
  const qsDe = id => FD ? FD.questoes.filter(q => q.fi === id) : [];
  // 22/10/2026: arquivo da PC-PR (campo arq em fichas.json, dev/arquiva_pcpr.py). Item arquivado não entra em sessão
  // nenhuma nem nas contagens; abre só pelo chip "Arquivo PC-PR" ou por link direto (flashcards e teste da própria ficha).
  const vivo = x => !x.arq;
  // 09/11/2026: o arquivo agora guarda duas provas (arq "PC-PR" e "PM SC"); o chip diz quais.
  const arqTags = () => FD ? [...new Set(FD.fichas.filter(f => f.arq).map(f => f.arq))].sort() : ["PC-PR"];
  // 11/11/2026: três provas no arquivo (GCM Guarulhos, PC-PR, PM SC): "A, B e C"
  const listaE = l => l.length > 1 ? l.slice(0, -1).join(", ") + " e " + l[l.length - 1] : l.join("");
  const arqNome = () => "Arquivo " + listaE(arqTags());
  function estSalvar(){
    if (!db || readOnly) return;
    if (!estLoaded) return;   // 19/11/2026: antes de o banco carregar, est está vazio e o set() apagaria as caixas dos flashcards

    clearTimeout(estT); estSujo++;
    estT = setTimeout(() => { const n = estSujo, doc = JSON.parse(JSON.stringify(Object.assign({at:Date.now()}, est))); db.collection("estado").doc("fichas").set(doc).catch(handleWriteError).then(() => { if (estSujo === n) estSujo = 0; }); try { lsSet("est-espelho", JSON.stringify(doc)); } catch(_){} }, 700);   // 08/12/2026: cópia local (mesmo "at" do banco) para recuperar
  }
  const cxDe = id => est.cx[id] || null;
  const cxVence = id => { const c = cxDe(id); return !!c && c[1] <= today(); };
  const kBold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="k">$1</b>');
  const kPlain = s => String(s).replace(/\*\*(.+?)\*\*/g, "$1");

  // ---------- folha (painel sobreposto) ----------
  let folha = null;   // {tipo:"ficha"|"flash"|"teste", ...}
  // 21/11/2026 (auditoria v118): cada abertura ganha um número; render que chega depois de trocar de folha é descartado
  let folhaSeq = 0;
  const folhaDepois = () => { const s = folhaSeq; return () => { if (s === folhaSeq) folhaRender(); }; };
  function folhaAbrir(f){ if (folha && /^ouv/.test(folha.tipo) && folha !== f) ouvPara(); folhaSeq++; folha = f; $("sheet").hidden = false; document.documentElement.classList.add("travado"); folhaRender(); $("sheet-x").focus(); }
  function folhaFechar(){ fila = false; if (folha && /^ouv/.test(folha.tipo)) ouvPara(); folhaSeq++; folha = null; $("sheet").classList.remove("fb-sh"); $("sheet").hidden = true; document.documentElement.classList.remove("travado"); render(); }
  $("sheet-x").addEventListener("click", folhaFechar);
  $("sheet-body").addEventListener("scroll", () => { const b = $("sheet-body"), p = b.firstElementChild; if (!p || !p.classList.contains("fx-prog")) return; const m = b.scrollHeight - b.clientHeight; p.style.setProperty("--p", m > 0 ? Math.min(100, b.scrollTop / m * 100).toFixed(1) + "%" : "100%"); }, {passive:true});
  $("sheet").addEventListener("click", e => { if (e.target === $("sheet")) folhaFechar(); });
  document.addEventListener("keydown", e => {
    if (!folha) return;
    if (e.key === "Escape") folhaFechar();
    else if (folha.tipo === "flash" && !e.target.closest("input,textarea,select")){
      if (e.key === " " || e.key === "Enter"){ e.preventDefault(); if (!folha.virado){ folha.virado = true; folhaRender(); } }
      else if (folha.virado && (e.key === "1" || e.key === "ArrowLeft")) flashNota(false);
      else if (folha.virado && (e.key === "2" || e.key === "ArrowRight")) flashNota(true);
    }
  });
  function folhaRender(){
    if (!folha) return;
    // 19/11/2026 (revisão completa): a Busca (Ctrl+K) e o Backup montam o próprio conteúdo. Antes, abertos antes de o fichas.json
    // carregar, o painel virava "Carregando… Abrindo o material." para sempre (e a busca dava erro de JS).
    $("sheet").classList.toggle("fb-sh", folha.tipo === "branca" && /^(mapa|falta)$/.test(folha.tela));
    if (folha.tipo === "diaprova"){ dpRender($("sheet-t"), $("sheet-body")); return; }   // 01/01/2027: mod_diaprova.js
    if (folha.tipo === "metodo"){ metRender($("sheet-t"), $("sheet-body")); return; }   // 31/12: mod_metodo.js
    if (folha.tipo === "branca"){ fbRender($("sheet-t"), $("sheet-body")); return; }   // 31/12: mod_tela_branco.js
    if (folha.tipo === "ouvido"){ ouvRender($("sheet-t"), $("sheet-body")); return; }   // 22/12: mod_ouvido.js
    if (folha.tipo === "edital" || folha.tipo === "assunto"){ const b = $("sheet-body"), y = b.scrollTop; (folha.tipo === "edital" ? edRender : asRender)($("sheet-t"), b); b.scrollTop = folha.manter ? y : 0; folha.manter = false; return; }   // 22/12: mod_assunto.js
    if (folha.tipo === "lacuna"){ const b = $("sheet-body"); lacRender($("sheet-t"), b); if (!folha.manter) b.scrollTop = 0; folha.manter = false; return; }   // 22/12: mod_lacuna.js
    if (folha.tipo === "roteiro"){ rtRender($("sheet-t"), $("sheet-body")); return; }   // 22/12: mod_roteiro.js
    if (folha.tipo === "teclado"){ tkRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_teclado.js
    if (folha.tipo === "plan"){ plRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_planilha.js
    if (folha.tipo === "par"){ pgRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_paragrafo.js
    if (folha.tipo === "assoc"){ qaRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_associa.js
    if (folha.tipo === "conta"){ kpRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_contagem.js
    if (folha.tipo === "quem"){ qrRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_quem.js
    if (folha.tipo === "dia"){ dgRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_tela_diagrama.js
    if (folha.tipo === "copia"){ const b = $("sheet-body"); cpmRender($("sheet-t"), b); if (!folha.manter) b.scrollTop = 0; folha.manter = false; return; }   // 31/12: mod_copia.js
    if (folha.tipo === "faz"){ qfRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: Quem faz?
    if (folha.tipo === "ouvelei"){ const b = $("sheet-body"); olRender($("sheet-t"), b); return; }   // 01/01/2027: Ouvir a lei
    if (folha.tipo === "nivel"){ const b = $("sheet-body"); nvRender($("sheet-t"), b); b.scrollTop = 0; return; }   // 01/01/2027: Teste de nível
    if (folha.tipo === "cob"){ const b = $("sheet-body"), y = b.scrollTop; cobRender($("sheet-t"), b); b.scrollTop = folha.manter ? y : 0; folha.manter = false; return; }   // 01/01/2027: trechos cobertos
    if (folha.tipo === "ctx"){ ctxRender($("sheet-t"), $("sheet-body")); if (!folha.manter) $("sheet-body").scrollTop = 0; folha.manter = false; return; }   // 01/01/2027: Palavra no contexto
    if (folha.tipo === "pal"){ palRender($("sheet-t"), $("sheet-body")); return; }   // 01/01/2027: Palavras
    if (folha.tipo === "mudou"){ muRender($("sheet-t"), $("sheet-body")); return; }   // 01/01/2027: O que mudou na lei
    if (folha.tipo === "circ"){ ciRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_tela_circuito.js
    if (folha.tipo === "rev"){ rzRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: Revise o texto
    if (folha.tipo === "notas"){ ntRender($("sheet-t"), $("sheet-body")); return; }   // 31/12: mod_notas.js
    if (folha.tipo === "semana"){ ssRender($("sheet-t"), $("sheet-body")); return; }   // 31/12: mod_semana.js
    if (folha.tipo === "gui"){ gdRender($("sheet-t"), $("sheet-body")); return; }   // 31/12: mod_zguiado.js
    if (folha.tipo === "sup"){ hpRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: Suponha e confira
    if (folha.tipo === "ana"){ anRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: Redação por dentro
    if (folha.tipo === "evi"){ evRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: Ache a prova
    if (folha.tipo === "def"){ defRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: O defeito da alternativa
    if (folha.tipo === "cas"){ casRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: Processo do começo ao fim
    if (folha.tipo === "lcr"){ lcrRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: Leitura com relógio
    if (folha.tipo === "comp"){ czRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_tela_completa.js
    if (folha.tipo === "faixa"){ fxRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_tela_faixa.js
    if (folha.tipo === "papel"){ ppRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_papel.js
    if (folha.tipo === "monta"){ moRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_monta.js
    if (folha.tipo === "arg"){ agRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_argumento.js
    if (folha.tipo === "arrume"){ afRender($("sheet-t"), $("sheet-body")); return; }   // 25/12: mod_arrume.js
    if (folha.tipo === "caca"){ caRender($("sheet-t"), $("sheet-body")); return; }   // 22/12: mod_caca.js
    if (folha.tipo === "bancada"){ blRender($("sheet-t"), $("sheet-body")); return; }   // 22/12: mod_bancada.js
    if (folha.tipo === "repasse"){ const b = $("sheet-body"); rpRender($("sheet-t"), b); if (!folha.manter) b.scrollTop = 0; folha.manter = false; return; }   // 22/12: mod_repasse.js
    if (folha.tipo === "duelo"){ const b = $("sheet-body"); duRender($("sheet-t"), b); if (!folha.manter) b.scrollTop = 0; folha.manter = false; return; }   // 22/12: mod_duelo.js
    if (folha.tipo === "clinica"){ const b = $("sheet-body"); clRender($("sheet-t"), b); if (!folha.manter) b.scrollTop = 0; folha.manter = false; return; }   // 24/12: mod_clinica.js
    if (folha.tipo === "rgerro"){ const b = $("sheet-body"), y = b.scrollTop; rgRender($("sheet-t"), b); b.scrollTop = folha.manter ? y : 0; folha.manter = false; return; }   // 25/12: mod_irma3.js
    if (folha.tipo === "repert"){ const b = $("sheet-body"), y = b.scrollTop; cfrRender($("sheet-t"), b); b.scrollTop = folha.manter ? y : 0; folha.manter = false; return; }   // 25/12: mod_repertorio.js
    if (folha.tipo === "prazos"){ const b = $("sheet-body"), y = b.scrollTop; qpRender($("sheet-t"), b); b.scrollTop = folha.manter ? y : 0; folha.manter = false; return; }   // 25/12: mod_quadro.js
    if (folha.tipo === "mapalei"){ const b = $("sheet-body"), y = b.scrollTop; mlRender($("sheet-t"), b); b.scrollTop = folha.manter ? y : 0; folha.manter = false; return; }   // 25/12: mod_mapalei.js
    if (folha.tipo === "raio"){ const b = $("sheet-body"); raioRender($("sheet-t"), b); if (!folha.manter) b.scrollTop = 0; folha.manter = false; return; }   // 24/12: mod_raio.js
    if (folha.tipo === "tese"){ const b = $("sheet-body"); teseRender($("sheet-t"), b); if (!folha.manter) b.scrollTop = 0; folha.manter = false; return; }   // 24/12: mod_tese.js
    if (folha.tipo === "bizus"){ const b = $("sheet-body"); bzRender($("sheet-t"), b); if (!folha.manter) b.scrollTop = 0; folha.manter = false; return; }   // 22/12: mod_bizu.js
    if (folha.tipo === "contraste"){ const b = $("sheet-body"), y = b.scrollTop; ctRender($("sheet-t"), b); b.scrollTop = folha.manter ? y : 0; folha.manter = false; return; }   // 25/12: mod_contraste.js
    if (folha.tipo === "pares"){ const b = $("sheet-body"); pmRender($("sheet-t"), b); if (!folha.manter) b.scrollTop = 0; folha.manter = false; return; }   // 22/12: mod_pares.js, não depende do fichas.json
    if (!["ficha", "flash", "teste"].includes(folha.tipo)) return;
    const t = $("sheet-t"), b = $("sheet-body");
    if (!FD && !fdErr){ t.textContent = "Carregando…"; b.innerHTML = `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div class="hint">Abrindo o material.</div></div>`; return; }
    if (folha.tipo === "ficha") fichaRender(t, b);
    else if (folha.tipo === "flash") flashRender(t, b);
    else if (folha.tipo === "teste") testeRender(t, b);
    b.scrollTop = folha.manter ? b.scrollTop : 0; folha.manter = false;
    if (folha.tipo === "ficha") leiArtAplicar(b);
    if (folha.tipo === "ficha" && cloze) clozeAplicar(b);
  }
  // ---------- lei seca em lacunas (21/11/2026, auditoria v118) ----------
  // Só na tela: o texto da lei não muda. Esconde prazos e números com unidade, e as palavras-gatilho que a banca troca.
  let cloze = lsGet("cad-cloze") === "1";
  const RE_CLOZE = /(?<![\p{L}\d])(?:\d+(?:[.,]\d+)?\s*(?:º|°|ª)?\s*(?:\([^)]{1,30}\)\s*)?(?:dias?|horas?|meses|m[êe]s|anos?|salários?|vezes|%)|(?:um|uma|dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|quinze|vinte|trinta|sessenta|noventa|cento e vinte)\s+(?:\([^)]{1,10}\)\s*)?(?:dias?|horas?|meses|anos?)|metade|um terço|dois terços|salvo|exceto|ressalvad[oa]s?|vedad[oa]s?|proibid[oa]s?|poder[áã]o?|pode[mr]?|dever[áã]o?|deve[mr]?|somente|apenas|exclusivamente|privativ[oa]s?|obrigatori[oa](?:mente)?|facultativ[oa]s?|facultad[oa]s?|independentemente|sempre|nunca|vedação|nul[oa]s?|anulável|imediatamente|prévi[oa]s?|mínimo|máximo|ao menos|no mínimo|no máximo)(?![\p{L}\d])/giu;
  function clozeAplicar(b){
    const arts = b.querySelector(".arts"); if (!arts) return;
    arts.classList.add("mem");
    const w = document.createTreeWalker(arts, NodeFilter.SHOW_TEXT), nos = [];
    while (w.nextNode()) if (!w.currentNode.parentElement.closest("h4, .nota, b.k, button, .bz-na-lei, .av-lei, [data-fora]")) nos.push(w.currentNode);
    nos.forEach(n => {
      const t = n.nodeValue; RE_CLOZE.lastIndex = 0; if (!RE_CLOZE.test(t)) return;
      RE_CLOZE.lastIndex = 0; const frag = document.createDocumentFragment(); let i = 0, m;
      while ((m = RE_CLOZE.exec(t))){ frag.append(t.slice(i, m.index)); const k = document.createElement("b"); k.className = "k"; k.textContent = m[0]; frag.append(k); i = m.index + m[0].length; }
      frag.append(t.slice(i)); n.replaceWith(frag);
    });
  }

  // ---------- ficha ----------
  function abrirFicha(id, lista, extra){
    folhaAbrir(Object.assign({tipo:"ficha", id, lista: lista && lista.length > 1 ? lista : null}, extra || {}));
    const dep = folhaDepois(); fdLoad().then(dep, dep);
  }
  function fichaRender(t, b){
    const id = folha.id, f = fById(id), idx = fichaById(id);
    t.textContent = fichaRot(id);
    const nav = (folha.bzVolta ? `<div class="row bz-volta"><button type="button" class="btn sm" data-bz-volta>← Voltar aos bizus</button></div>` : folha.muVolta ? `<div class="row bz-volta"><button type="button" class="btn sm" data-mudou="volta">← Voltar ao que mudou</button></div>` : "") + (folha.lista ? `<div class="fnav"><button class="btn sm" type="button" data-fnav="-1" ${folha.lista.indexOf(id) <= 0 ? "disabled" : ""}>← anterior</button><span class="hint">${folha.lista.indexOf(id) + 1} de ${folha.lista.length}${folha.lista.length <= 8 ? " · " + folha.lista.map(x => `<button type="button" class="lnk${x === id ? " cur" : ""}" data-fir="${esc(x)}">${esc(x)}</button>`).join(" ") : ""}</span><button class="btn sm" type="button" data-fnav="1" ${folha.lista.indexOf(id) >= folha.lista.length - 1 ? "disabled" : ""}>próxima →</button></div>` : "");
    if (!f){
      b.innerHTML = nav + (idx ? `<h3 class="ftit">${esc(idx[1])}</h3><p class="ftxt">${esc(idx[2] || "")}</p><p class="notice">Não deu para abrir a ficha completa agora (sem internet ou o arquivo não carregou). Este é o resumo curto.</p>` : `<p class="notice">Ficha ${esc(id)} não encontrada.</p>`)
        + (FD ? "" : `<div class="row"><button type="button" class="btn" data-fd-retry>↻ Tentar de novo</button></div>`);
      return;
    }
    const nc = cardsDe(id).length, nq = qsDe(id).length, lida = est.lidas[id];
    const tags = `${f.arq ? `<span class="chip">${esc("Arquivo " + f.arq)}</span>` : ""}${f.lei ? `<span class="chip">lei seca</span>` : ""}${f.pc ? `<span class="chip today">ponto cego</span>` : ""}${f.lac ? `<span class="chip ${f.lac === "baixa" ? "" : "warn"}">${f.lac === "baixa" ? "extra · baixa prioridade" : "lacuna · prioridade " + (f.lac === "alta" ? "alta" : "média")}</span>` : ""}${lida ? `<span class="chip done">lida em ${br(lida)}</span>` : ""}`;
    let corpo;
    if (f.lei && f.ext && !(f.arts && f.arts.length)){   // lei em texto integral: o arquivo vem quando a ficha abre
      if (!f._erro && !f._load) leiExt(f).then(() => { if (folha && folha.tipo === "ficha" && folha.id === id) folhaRender(); });
      b.innerHTML = nav + `<div class="meta"><span>${esc(f.d)}</span>${tags}</div><h3 class="ftit">${esc(f.t)}</h3>` + (f._erro ? `<p class="notice">Não deu para carregar o texto da lei agora.</p><div class="row"><button class="btn" type="button" data-leiretry="${esc(id)}">Tentar de novo</button></div>` : `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div class="hint">Carregando o texto integral (${esc(String(f.na || ""))} artigos e títulos)…</div></div>`)
        // 04/11/2026: o teste e os cartões da lei não dependem do texto integral; ficam à mão mesmo se o texto não carregar
        + (nc || nq ? `<div class="row facts">${nc ? `<button class="btn primary" type="button" data-fflash="${esc(id)}">Flashcards desta lei (${nc})</button>` : ""}${nq ? `<button class="btn" type="button" data-fteste="${esc(id)}">Teste rápido (${nq} quest${nq > 1 ? "ões" : "ão"})</button>` : ""}</div>` : "");
      return;
    }
    if (f.lei) corpo = (f.arts.length > 12 ? `<div class="lsrch"><input type="search" id="lei-busca" placeholder="Procurar: art. 9, deserção, 30 dias…" autocomplete="off" aria-label="Procurar nesta lei seca"><span class="hint" id="lei-res" aria-live="polite"></span></div>` : "") + `<div class="arts">${f.arts.map(([lab, ls]) => `<section class="art"><h4>${esc(lab)}</h4>${typeof bzNaLei === "function" ? bzNaLei(id, lab) : ""}${ls.map(([tx, n, av, fora]) => `<p${avFora(fora)}>${esc(tx)}${n ? ` <span class="nota">(${esc(n)})</span>` : ""}</p>${avHtml(av)}`).join("")}</section>`).join("")}</div><p class="hint">Texto literal. ${esc(f.fonte || "")}${f.url ? ` · <a class="lnk" href="${esc(f.url)}" target="_blank" rel="noopener">abrir a fonte ↗</a>` : ""}</p>`;
    else corpo = `<ul class="flist${memo ? " mem" : ""}">${(f.l || []).map(l => `<li>${kBold(l)}</li>`).join("")}</ul>${f.inc && !(/VUNESP/i.test(BANCA[alvo()] || "") && /\b(FGV|AOCP)\b/.test(f.inc)) ? `<p class="hint">${esc(f.inc)}</p>` : ""}`;
    // 09/12/2026 (Ficha 2.0): barra de leitura no alto, ações grudadas embaixo (antes só no fim do texto; na lei seca, a 260 mil px).
    // Veio do passo "ler só o erro" da Sessão (folha.ses): o botão principal marca a leitura e volta ao painel do dia.
    const ses = folha.ses;
    const bar = `<div class="fx-bar">${ses ? `<button class="btn primary" type="button" data-fses="${esc(id)}">✓ Li: próximo passo</button>` : nc ? `<button class="btn primary" type="button" data-fflash="${esc(id)}">⚡ Flashcards (${nc})</button>` : ""}${nq ? `<button class="btn" type="button" data-fteste="${esc(id)}">🎯 Teste (${nq} quest${nq > 1 ? "ões" : "ão"})</button>` : ""}${ses ? "" : `<button class="btn ghost" type="button" data-flida="${esc(id)}"${lida ? ' title="Toque para desmarcar"' : ""}>${lida ? "✓ Lida" : "Marcar como lida"}</button>`}</div>`;
    b.innerHTML = `<div class="fx-prog" aria-hidden="true"><i></i></div>` + nav + `<div class="meta"><span>${esc(f.d)}</span>${tags}</div><h3 class="ftit">${esc(f.t)}</h3>${f.lei && typeof bzDaLeiTopo === "function" ? bzDaLeiTopo(id) : ""}
      ${f.lei ? `<label class="check"><input type="checkbox" id="cloze-t" ${cloze ? "checked" : ""}><span><b>Modo lacunas</b> (jogo dos 7 erros): esconde prazos, números e as palavras que a banca troca (pode/deve, salvo, vedado, somente…); toque em cada lacuna para conferir.</span></label>` : `<label class="check"><input type="checkbox" id="memo-t" ${memo ? "checked" : ""}><span><b>Modo memória</b>: esconde os termos-chave; toque em cada lacuna para conferir. Leia, cubra e escreva.</span></label>`}
      ${corpo}
      <div class="row facts">${ses && nc ? `<button class="btn" type="button" data-fflash="${esc(id)}">Flashcards desta ficha (${nc})</button>` : ""}<button class="btn ghost" type="button" data-fcopy="${esc(id)}">Copiar</button></div>${bar}`;
  }
  // busca na lei seca: "art. 9" mostra só esse artigo; qualquer outro texto mostra os trechos que o contêm (sem diferenciar acento)
  const semAcento = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function leiFiltrar(b, q){
    const secs = [...b.querySelectorAll(".arts .art")], res = b.querySelector("#lei-res"), n = semAcento(q.trim());
    const arts = b.querySelector(".arts"), bar = b.querySelector(".lsrch");
    if (!n){ secs.forEach(s => { s.hidden = false; }); if (res) res.textContent = ""; if (arts) arts.style.minHeight = ""; return; }
    // "art. 9" acha o art. 9 de todas as partes; "convenção, art. 9" só o da Convenção (Decreto 6.949)
    const m = n.match(/^(?:([a-z][a-z ]*?),\s*)?art(?:igo)?s?\.?\s*(\d+)\s*(?:-\s*([a-z]))?$/);
    let vis;
    if (m){
      const er = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), alvo = "art. " + m[2] + (m[3] ? "-" + m[3] : ""), re = new RegExp((m[1] ? "^" + er(m[1]) + ", " : "(^|, )") + er(alvo) + "(?![0-9])");
      vis = secs.filter(s => re.test(semAcento((s.querySelector("h4") || {}).textContent || "").replace(/(\d)\.(?=\d{3})/g, "$1")));   // "Art. 1.189" = art. 1189
    } else vis = secs.filter(s => semAcento(s.textContent).includes(n));
    secs.forEach(s => { s.hidden = !vis.includes(s); });
    if (res) res.textContent = vis.length ? `${vis.length} trecho${vis.length > 1 ? "s" : ""}` : "nada encontrado";
    // os resultados começam logo abaixo da barra de busca (presa no topo); a altura mínima evita que o fim da rolagem deixe o título aparecendo pela metade
    if (arts && bar){
      arts.style.minHeight = Math.max(0, b.clientHeight - bar.offsetHeight - 14) + "px";
      b.scrollTop = arts.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - bar.offsetHeight - 14;
    }
  }
  $("sheet-body").addEventListener("input", e => { if (e.target.id === "lei-busca"){ if (folha) folha.artAlvo = null; leiFiltrar($("sheet-body"), e.target.value); } });
  $("sheet-body").addEventListener("click", e => { const b = e.target.closest("[data-leiretry]"); if (!b) return; const f = fById(b.dataset.leiretry); if (f){ f._erro = false; folhaRender(); } });
  // abre a lei seca já no artigo (botão "Abrir o art. X na lei seca" das questões geradas)
  // o artigo fica na folha (folha.artAlvo) e é reaplicado a cada redesenho até a pessoa mexer na busca
  function abrirLeiArt(id, art){ abrirFicha(id); if (folha && folha.id === id){ folha.artAlvo = art; folhaRender(); } }
  function leiArtAplicar(b){
    if (!folha || !folha.artAlvo || !b.querySelector(".arts")) return;
    const art = folha.artAlvo;
    const inp = b.querySelector("#lei-busca");
    // fontes oficiais e base de regras: o alvo é o começo do trecho ("txt:…"), procurado no texto
    if (art.startsWith("txt:")){
      const q = art.slice(4).trim();
      if (!q) return;
      if (inp){ inp.value = q; leiFiltrar(b, q); return; }
      const n = semAcento(q), s = [...b.querySelectorAll(".arts .art")].find(x => semAcento(x.textContent).includes(n));
      if (s) s.scrollIntoView({block:"start"});
      return;
    }
    const pm = /^(.+), art\. (.+)$/.exec(art), er = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");   // "Convenção, art. 9": artigo de uma parte da lei
    if (inp){ inp.value = pm ? art : "art. " + art; leiFiltrar(b, inp.value); return; }
    const re = pm ? new RegExp("^" + er(pm[1]) + ", art\\. " + er(pm[2]) + "(?![0-9])", "i") : new RegExp("(^|, )art\\. " + er(art) + "(?![0-9])", "i");
    const s = [...b.querySelectorAll(".arts .art")].find(x => re.test(((x.querySelector("h4") || {}).textContent || "").replace(/º/g, "")));
    if (s) s.scrollIntoView({block:"start"});
  }
  function fichaTexto(f){ return f.lei ? `${f.id} — ${f.t}\n\n` + f.arts.map(([lab, ls]) => ls.map(([tx, n, av]) => tx + (n ? ` (${n})` : "") + (av ? `\n[${av.replace("|", ": ")}]` : "")).join("\n")).join("\n\n") : `${f.id} — ${f.t}\n` + (f.l || []).map(l => "• " + kPlain(l)).join("\n"); }

  // ---------- flashcards: sessão montada sozinha, com caixas (Leitner) ----------
  function montarDeck(o){
    if (!FD) return [];
    const all = o.ficha ? FD.cards : FD.cards.filter(vivo), t = today();
    let pool;
    if (o.ficha) pool = all.filter(c => c.fi === o.ficha);
    else if (o.modo === "rev") pool = all.filter(c => cxDe(c.id) && cxDe(c.id)[0] === 0);
    else if (o.modo === "venc") pool = all.filter(c => cxVence(c.id));   // Fila rápida (mod_fila.js)
    else if (o.modo === "est"){ const fs = fichasEstudadas(); pool = all.filter(c => fs.has(c.fi)); }   // 04/11/2026: o que ele já estudou no plano
    else if (o.modo === "par") pool = all.filter(c => c.t === "par" && c.lx !== "baixa");
    else if (o.modo === "lac") pool = all.filter(c => c.lx && c.lx !== "baixa" || (o.grupos || []).includes(c.g));
    else if (o.grupos && o.grupos.length) pool = all.filter(c => o.grupos.includes(c.g) && c.lx !== "baixa");
    else pool = all.filter(c => c.lx !== "baixa");
    let erradas = pool.filter(c => cxDe(c.id) && cxDe(c.id)[0] === 0);
    // sessão do plano: os cartões errados de qualquer disciplina abrem a sessão (até 8), para a pilha não ficar parada
    if (!o.ficha && o.modo !== "par" && o.modo !== "rev" && o.modo !== "venc"){ const fora = shuffle(all.filter(c => cxDe(c.id) && cxDe(c.id)[0] === 0 && !pool.includes(c))).slice(0, Math.max(0, 8 - erradas.length)); erradas = erradas.concat(fora); }
    const vencidas = pool.filter(c => cxDe(c.id) && cxDe(c.id)[0] > 0 && cxDe(c.id)[1] <= t);
    const novas = pool.filter(c => !cxDe(c.id));
    const resto = o.ficha ? pool.filter(c => cxDe(c.id) && cxDe(c.id)[0] > 0 && cxDe(c.id)[1] > t) : [];
    const lim = o.ficha ? 40 : (o.n || 20);
    return shuffle(erradas).concat(shuffle(vencidas), o.ficha ? novas : flNovas(novas), resto).slice(0, lim);
  }
  function abrirFlash(o){
    // o = item do plano {x, d, ii} ou {ficha} ou {modo, grupos}
    const cfg = o && o.x ? {grupos:o.x.fc, modo:o.x.fm, plano:kOf(o), rot:o.x.n || "Flashcards"} : (o || {});
    folhaAbrir({tipo:"flash", cfg, deck:null, pos:0, virado:false, ok:0, no:0, repetidos:new Set()});
    const sq = folhaSeq, dep = folhaDepois();
    fdLoad().then(() => { if (sq === folhaSeq && folha && folha.tipo === "flash"){ folha.deck = montarDeck(cfg); folhaRender(); } }, dep);
  }
  // v727: o nome da ficha, e não o código dela ("MEU-RP-202" não dizia nada)
  const flNome = c => { const f = c.fi && fById(c.fi); return f && f.t ? " · " + esc(clip(f.t.replace(/ \((?:o que cai|lei seca)\)/, ""), 60)) : ""; };
  // v727: metade dos cartões novos sai das fichas em que ele tem erro aberto no Caderno (as que têm mais erros primeiro)
  const FL_LEI = {"LEI-CF":["CF-2", "CF-3"], "LEI-CP":["PEN-2"], "LEI-CPP":["PP-2", "PP-3"], "LEI-850":["TJ-2"], "LEI-963":["TJ-1"], "LEI-1111":["TJ-4"], "LEI-RI":["TJ-6"], "LEI-NS2":["TJ-3"], "LEI-NS3A":["TJ-5"], "LEI-NS3B":["TJ-7"], "LEI-NS11":["TJ-8"], "LEI-8429":["ADM-3"]};   // a lei seca não tem cartão: valem os da ficha do mesmo assunto
  function flErros(){ const n = new Map(); try { items.forEach(i => { if (i.dominada || i.exemplo || errArq(i)) return; const r = fichaFor(i), id = r && r.f && r.f[0]; (FL_LEI[id] || [id]).forEach(k => k && n.set(k, (n.get(k) || 0) + 1)); }); } catch(_){} return n; }
  function flNovas(arr){
    const n = flErros();
    const todas = vezPrimeiro(arr); if (!n.size) return todas; const por = new Map(); todas.forEach(c => { if (n.has(c.fi)) (por.get(c.fi) || por.set(c.fi, []).get(c.fi)).push(c); });
    const fs = [...por.keys()].sort((a, b) => n.get(b) - n.get(a)), er = []; for (let k = 0, mais = true; mais; k++){ mais = false; fs.forEach(f => { const c = por.get(f)[k]; if (c){ er.push(c); mais = true; } }); }
    const out = [], ja = new Set(); let i = 0, j = 0; const poe = c => { if (c && !ja.has(c)){ ja.add(c); out.push(c); } };
    while (out.length < todas.length){ while (i < er.length && ja.has(er[i])) i++; poe(er[i]); while (j < todas.length && ja.has(todas[j])) j++; poe(todas[j]); if (i >= er.length && j >= todas.length) break; } return out;
  }
  if (window.__SEED) window.__fl = {abre:o => abrirFlash(o), deck:o => montarDeck(o), comErro:() => { const n = flErros(); return [...n.keys()].filter(k => cardsDe(k).length); }};   // só no teste
  function flashRender(t, b){
    const f = folha; t.textContent = "Flashcards";
    if (!FD){ b.innerHTML = `<p class="notice">Não deu para abrir os flashcards agora (sem internet ou o arquivo não carregou).</p><div class="row"><button type="button" class="btn" data-fd-retry>↻ Tentar de novo</button></div>`; return; }
    if (!f.deck) return;
    if (!f.deck.length){
      b.innerHTML = `<div class="empty"><strong>Nada para agora</strong>${f.cfg.modo === "rev" ? "A pilha “Para revisar” está vazia." : "Nenhum cartão vencido ou novo neste recorte."}</div><div class="row" style="justify-content:center"><button class="btn primary" type="button" data-fl="todos">Sessão geral (20 cartões)</button>${f.cfg.plano ? `<button class="btn" type="button" data-fl="feito">Concluir no plano</button>` : ""}</div>`;
      return;
    }
    if (f.pos >= f.deck.length){
      const tot = f.ok + f.no;
      // 09/12/2026 (Flashcards 2.0): fim com placar claro e o próximo passo (volta à Sessão de hoje)
      b.innerHTML = `<div class="fl2 fl-fim"><div class="fl-res"><div class="fl-res-n"><b class="okc">✓ ${f.ok}</b><span>de primeira</span></div><div class="fl-res-n"><b class="noc">✗ ${f.no}</b><span>${f.no === 1 ? "volta" : "voltam"} amanhã</span></div></div>
        <p class="hint" style="margin:0;text-align:center">${tot} ${tot === 1 ? "cartão" : "cartões"} nesta rodada. ${f.no ? `O que você errou entrou na pilha “Para revisar”.` : "Nenhum erro: os cartões voltam em intervalos cada vez maiores."}</p>
        <div class="fl-acts"><button class="btn primary big" type="button" data-fl="sessao">${f.cfg.plano ? "Concluir e voltar à Sessão" : "Voltar à Sessão de hoje"}</button><div class="row" style="justify-content:center"><button class="btn" type="button" data-fl="mais">Mais 20 cartões</button><button class="btn ghost" type="button" data-fl="fechar">Fechar</button></div></div></div>`;
      return;
    }
    // 09/12/2026 (Flashcards 2.0): cartão ocupa a tela, botões na zona do polegar (embaixo), placar da rodada e quando cada resposta faz o cartão voltar
    const c = f.deck[f.pos], cx = cxDe(c.id), rep = f.repetidos.has(c.id);
    const nbOk = rep ? 1 : Math.min(CX_DIAS.length, (cx ? cx[0] : 0) + 1), dOk = CX_DIAS[nbOk - 1], quando = d => d === 1 ? "amanhã" : `em ${d} dias`;
    b.innerHTML = `<div class="fl2"><div class="fprog"><span>${f.pos + 1} de ${f.deck.length}</span><div class="track"><div class="fill" style="width:${f.pos / f.deck.length * 100}%"></div></div><span class="fl-placar"><b class="okc">✓ ${f.ok}</b><b class="noc">✗ ${f.no}</b></span></div>
      <button class="fc${f.virado ? " virado" : ""}" type="button" data-fl="virar" aria-live="polite">
        <span class="fc-meta">${esc(c.g === "MEU" ? "Meu material" : GN[c.g] || c.g)}${flNome(c)} · ${cx ? (cx[0] === 0 ? "para revisar" : "caixa " + cx[0]) : "novo"}</span>
        <span class="fc-face">${esc(c.f)}</span>
        ${f.virado ? `<span class="fc-back">${esc(c.v)}</span>` : `<span class="fc-tap">${c.t === "par" && / (?:×|x) /.test(c.f) ? "Qual é a diferença? " : ""}Responda de cabeça antes de virar</span>`}
      </button>
      <div class="fl-acts">${f.virado ? `<div class="ce-btns"><button class="ce-b wrong" type="button" data-fl="no">Errei<small>${rep ? "volta amanhã" : "revê no fim e amanhã"}</small></button><button class="ce-b right" type="button" data-fl="ok">Acertei<small>volta ${quando(dOk)}</small></button></div>`
        : `<button class="btn primary big fl-ver" type="button" data-fl="mostrar">Mostrar resposta</button>`}
        <div class="fl-sub">${c.fi ? `<button class="lnk" type="button" data-fir="${esc(c.fi)}">abrir a ficha deste assunto</button>` : ""}<span class="kbd-fl">${f.virado ? "1 errei · 2 acertei" : "Espaço mostra a resposta"}</span></div></div></div>`;
  }
  function flashNota(ok){
    const f = folha, c = f.deck[f.pos]; if (!c) return;
    const cx = cxDe(c.id), t = today(), rep = f.repetidos.has(c.id);
    if (ok){
      const nb = rep ? 1 : Math.min(CX_DIAS.length, (cx ? cx[0] : 0) + 1);
      est.cx[c.id] = [nb, addDays(t, CX_DIAS[nb - 1])];
      if (!rep) f.ok++;
    } else {
      est.cx[c.id] = [0, addDays(t, 1)];
      if (!rep){ f.no++; f.repetidos.add(c.id); f.deck.push(c); }      // volta ao fim da sessão uma vez
    }
    estSalvar();
    f.pos++; f.virado = false; folhaRender();
    if (f.pos >= f.deck.length && f.cfg.plano){ const o = achar(f.cfg.plano); if (o && !feitos(o.d)[o.ii]) setFeito(o.d, o.ii, true); }
  }

  // ---------- teste rápido: questões-espelho da ficha ----------
  function abrirTeste(o){
    folhaAbrir({tipo:"teste", cfg:o, qs:null, pos:0});
    const sq = folhaSeq, dep = folhaDepois();
    fdLoad().then(() => {
      if (sq !== folhaSeq || !folha || folha.tipo !== "teste") return;
      let qs = o.ids ? o.ids.map(id => FD.questoes.find(q => q.id === id)).filter(Boolean) : o.ficha ? qsDe(o.ficha) : o.erradas ? FD.questoes.filter(q => vivo(q) && est.qa[q.id] && est.qa[q.id][0] !== q.gab) : vezPrimeiro(FD.questoes.filter(q => vivo(q) && q.lx !== "baixa" && !est.qa[q.id] && (!o.grupo || q.g === o.grupo))).slice(0, 10);
      folha.qs = qs.map(q => ({q, resp:null, saved:false})); folhaRender();
    }, dep);
  }
  function testeRender(t, b){
    const f = folha; t.textContent = f.cfg.nome || (f.cfg.ficha ? `Teste · ${f.cfg.ficha}` : "Questões-espelho");
    if (!FD){ b.innerHTML = `<p class="notice">Não deu para abrir as questões agora (sem internet ou o arquivo não carregou).</p><div class="row"><button type="button" class="btn" data-fd-retry>↻ Tentar de novo</button></div>`; return; }
    if (!f.qs) return;
    if (!f.qs.length){ b.innerHTML = `<div class="empty"><strong>Nada neste recorte</strong>Você já respondeu todas as questões daqui.</div>`; return; }
    if (f.pos >= f.qs.length){
      const ok = f.qs.filter(x => x.resp === x.q.gab).length, miss = f.qs.filter(x => tqVai(x) && !x.saved).length, nch = f.qs.filter(x => x.resp === x.q.gab && x.conf === "x").length;
      b.innerHTML = `<div class="result"><div><div class="score">${ok}/${f.qs.length}</div><div class="hint">acertos</div></div>${miss ? `<p class="hint" style="margin:0">${miss} erro${miss > 1 ? "s" : ""}${nch ? ` (${nch} acerto${nch > 1 ? "s" : ""} no chute)` : ""} fora do caderno.</p>` : ""}<div class="row">${miss ? `<button class="btn primary" type="button" data-tq="salvartodos">Mandar ${miss > 1 ? "os " + miss + " erros" : "o erro"} para o caderno</button>` : ""}<button class="btn ${miss ? "" : "primary"}" type="button" data-tq="fechar">Fechar</button>${f.cfg.ficha ? `<button class="btn ghost" type="button" data-fir="${esc(f.cfg.ficha)}">Voltar à ficha</button>` : f.cfg.volta && f.cfg.volta.busca ? `<button class="btn ghost" type="button" data-bu-volta="${esc(f.cfg.volta.busca)}">Voltar à busca</button>` : f.cfg.volta && f.cfg.volta.rgerro ? `<button class="btn ghost" type="button" data-rgerro>Voltar às regras</button>` : f.cfg.volta && f.cfg.volta.mudou ? `<button class="btn ghost" type="button" data-mudou="${esc(f.cfg.volta.mudou)}">Voltar ao que mudou</button>` : f.cfg.volta && f.cfg.volta.prazos ? `<button class="btn ghost" type="button" data-prazos>Voltar aos prazos</button>` : f.cfg.volta ? `<button class="btn ghost" type="button" data-mapalei="${esc(`${f.cfg.volta.id}#${f.cfg.volta.art || ""}#${f.cfg.volta.modo || ""}#${f.cfg.volta.inc || ""}`)}"${f.cfg.volta.asK ? ` data-ml-volta="${esc(f.cfg.volta.asK)}"` : ""}>${f.cfg.volta.modo ? "Voltar às regras" : "Voltar ao mapa"}</button>` : ""}</div></div>`;
      return;
    }
    const it = f.qs[f.pos], q = it.q, r = it.resp, pre = !r && it.pre;
    // 10/12/2026 (v220): certeza também no Teste da ficha (questões-espelho e o material trazido pela Entrada). Mesma regra do Treino:
    // a certeza vem antes do gabarito; acerto no chute e erro com certeza vão para o Caderno (o erro com certeza ganha 1 revisão a mais).
    const tcm = r && it.conf ? it.conf === "x" && r === q.gab ? "<b>Acertou no chute:</b> a regra ainda não está firme. Mande para o Caderno." : plMsg(it, r === q.gab) : "";
    b.innerHTML = `<div class="meta"><span class="chip">${esc(GN[q.g] || q.g)}</span>${q.fi ? `<button type="button" class="lnk" data-fir="${esc(q.fi)}">ficha ${esc(q.fi)}</button>` : ""}<span class="chip ex">${f.pos + 1} de ${f.qs.length}</span></div>
      <div class="stem">${esc(q.e)}</div>
      <div class="alts">${q.a.map((tx, i) => { const l = LETTERS[i]; const cls = r ? (l === q.gab ? "right" : l === r ? "wrong" : "") : l === pre ? "sel" : ""; return `<button class="alt ${cls}" type="button" data-tq="resp" data-l="${l}" ${r ? "disabled" : ""}><span class="let">${l}</span>${r && (q.p || {})[l] && (l === r || l === q.gab || it.todas) ? `<span class="abody"><span>${esc(tx)}</span><span class="acom">${esc(q.p[l])}</span></span>` : `<span>${esc(tx)}</span>`}</button>`; }).join("")}</div>
      ${pre ? plHtml("data-tq", pre, tqQ(q), destinoFicha(q.g, fById(q.fi))[2], "tq-conf") : ""}
      ${r ? `<div class="verdict ${r === q.gab ? "ok" : "no"}">${r === q.gab ? "Acertou" : "Errou"}</div>${tcm ? `<div class="g-cmsg${(it.conf === "p" ? r === q.gab || it.pal && it.pal.ok : r === q.gab && it.conf !== "x") ? "" : " no"}">${tcm}</div>` : ""}${!it.todas && Object.keys(q.p || {}).some(l => l !== r && l !== q.gab) ? `<div><button class="btn ghost sm" type="button" data-tq="todas">Por que as outras caem</button></div>` : ""}<div class="rule">${esc(q.c)}</div>${dvBar(it, dvDoTeste(it))}
        <div class="row"><button class="btn primary" type="button" data-tq="prox">${f.pos + 1 < f.qs.length ? "Próxima" : "Ver resultado"}</button>${it.saved ? `<span class="chip done">No caderno · revisão amanhã</span>` : tqVai(it) ? `<button class="btn" type="button" data-tq="salvar">Mandar para o caderno</button>` : ""}</div>` : ""}`;
  }
  const tqQ = q => ({enunciado:q.e, alternativas:Object.fromEntries(q.a.map((x, i) => [LETTERS[i], x])), gabarito:q.gab, regra:q.c, comentarios:q.p || {}});
  // v729: leis fora do edital da prova da vez. Nada apagado: abrem pela busca e pelo grupo no fim da lista
  const LEI_ED = {"TJ-SP Escrevente":/^LEI-(CF|CP|CPP|CPC|9099|12153|8429|SP10261|13146)$/}, leiFora = f => f.g === "LS" && !!LEI_ED[alvo()] && !LEI_ED[alvo()].test(f.id);
  const tqVai = x => !!x.resp && (x.resp !== x.q.gab || x.conf === "x");   // vai ao Caderno: erro ou acerto no chute
  function tqResponder(it, l, conf){
    it.resp = l; it.pre = null; it.conf = conf || null; est.qa[it.q.id] = [l, today()]; estSalvar(); folha.manter = true; folhaRender();
    if (db && !readOnly){ const dst = destinoFicha(it.q.g, fById(it.q.fi)), d = {criado_em:today(), concurso:dst[0], banca:dst[1], disciplina:dst[2], assunto:(fById(it.q.fi) || {}).t || it.q.g, marcada:l, gabarito:it.q.gab, acertou:l === it.q.gab, origem:"ficha"};
      if (plReg(conf)) d.certeza = plReg(conf); if (it.pal && typeof it.pal.ok === "boolean") d.palavra = {t:it.pal.t, ok:it.pal.ok};
      db.collection("treinos").add(d).catch(() => {}); }
  }
  async function testeSalvar(it){
    if (!db || readOnly || it.saved) return;
    const q = it.q, t = today(), alternativas = {}; q.a.forEach((tx, i) => alternativas[LETTERS[i]] = tx);
    const f = fById(q.fi), dst = destinoFicha(q.g, f);
    try {
      await db.collection("erros").add({criado_em:t, concurso:dst[0], banca:dst[1], disciplina:dst[2], assunto:f ? f.t : (GN[q.g] || q.g),
        enunciado:q.e, alternativas, marcada:it.resp, gabarito:q.gab, causa:it.resp === q.gab ? "chute" : "conteudo", certeza:it.conf === "c" && it.resp !== q.gab, regra:q.c, explicacao:"", fonte:`Questão-espelho ${String(q.id).toUpperCase()}${q.fi ? " · ficha " + q.fi : ""}`, qid:"", ficha:q.fi || "", origem:"ficha", etapa:0, dominada:false, proxima_revisao:addDays(t, 1), historico:[]});
      it.saved = true;
    } catch(e){ handleWriteError(e); }
  }
  $("sheet-body").addEventListener("click", async e => {
    const k = e.target.closest("b.k");
    if (k && k.closest(".flist.mem, .arts.mem")){ k.classList.toggle("vista"); return; }
    const b = e.target.closest("button"); if (!b || !folha) return;
    const ds = b.dataset;
    if (ds.fir){ const lista = folha.lista && folha.lista.includes(ds.fir) ? folha.lista : null; folha = {tipo:"ficha", id:ds.fir, lista}; folhaRender(); }
    else if (ds.fnav){ const i = folha.lista.indexOf(folha.id) + (+ds.fnav); if (folha.lista[i]){ folha.id = folha.lista[i]; folhaRender(); } }
    else if (ds.fflash){ abrirFlash({ficha:ds.fflash}); }
    else if (ds.fteste){ abrirTeste({ficha:ds.fteste}); }
    else if (ds.flida){ if (est.lidas[ds.flida]) delete est.lidas[ds.flida]; else est.lidas[ds.flida] = today(); estSalvar(); folha.manter = true; folhaRender(); }
    else if (ds.fses){ if (!est.lidas[ds.fses]){ est.lidas[ds.fses] = today(); estSalvar(); } const k = folha.ses; folhaFechar(); if (k) nucPsSet(today(), k, 2, true); setTab("hoje"); renderHoje(); const n = document.querySelector("#h-nuc .nuc-hero"); if (n) n.scrollIntoView({block:"start"}); toast("Leitura marcada. Siga o próximo passo."); }
    else if (ds.fcopy){ const f = fById(ds.fcopy); if (f) navigator.clipboard.writeText(fichaTexto(f)).then(() => toast("Ficha copiada."), () => toast("Não foi possível copiar neste app.")); }
    else if (ds.fl === "virar" || ds.fl === "mostrar"){ if (!folha.virado){ folha.virado = true; folhaRender(); } }
    else if (ds.fl === "ok" || ds.fl === "no"){ flashNota(ds.fl === "ok"); }
    else if (ds.fl === "mais" || ds.fl === "todos"){ const cfg = ds.fl === "todos" ? {} : Object.assign({}, folha.cfg, {plano:null}); folha = {tipo:"flash", cfg, deck:montarDeck(cfg), pos:0, virado:false, ok:0, no:0, repetidos:new Set()}; folhaRender(); }
    else if (ds.fl === "feito"){ const o = achar(folha.cfg.plano); if (o) setFeito(o.d, o.ii, true); folhaFechar(); }
    else if (ds.fl === "fechar"){ folhaFechar(); }
    else if (ds.fl === "sessao"){ if (folha.cfg && folha.cfg.plano){ const o = achar(folha.cfg.plano); if (o && !feitos(o.d)[o.ii]) setFeito(o.d, o.ii, true); } folhaFechar(); setTab("hoje"); const n = document.querySelector("#h-nuc .nuc-hero, #h-nuc"); if (n) n.scrollIntoView({block:"start"}); }
    else if (ds.tq === "resp"){
      const it = folha.qs[folha.pos]; if (it.resp) return;
      if (typeof confOn === "function" && confOn()){ it.pre = it.pre === ds.l ? null : ds.l; folha.manter = true; folhaRender(); const c = document.querySelector("#sheet-body .tq-conf button"); if (c && window.innerWidth <= 640) c.focus({preventScroll:false}); return; }
      tqResponder(it, ds.l);
    }
    else if (ds.tq === "conf"){ const it = folha.qs[folha.pos]; if (it.resp || !it.pre) return; if (ds.w) it.pal = plVe(ds.w, tqQ(it.q)); tqResponder(it, it.pre, ds.c); }
    else if (ds.tq === "todas"){ folha.qs[folha.pos].todas = true; folha.manter = true; folhaRender(); }
    else if (ds.tq === "prox"){ folha.pos++; folhaRender(); }
    else if (ds.tq === "salvar"){ b.disabled = true; await testeSalvar(folha.qs[folha.pos]); toast("Salvo no caderno. Primeira revisão amanhã."); folha.manter = true; folhaRender(); }
    else if (ds.tq === "salvartodos"){ b.disabled = true; for (const it of folha.qs) if (tqVai(it)) await testeSalvar(it); toast("Erros salvos no caderno."); folhaRender(); }
    else if (ds.tq === "fechar"){ folhaFechar(); }
  });
  $("sheet-body").addEventListener("change", e => { if (e.target.id === "cloze-t"){ cloze = e.target.checked; lsSet("cad-cloze", cloze ? "1" : "0"); folha.manter = true; folhaRender(); return; } if (e.target.id === "memo-t"){ memo = e.target.checked; lsSet("cad-memo", memo ? "1" : "0"); folha.manter = true; folhaRender(); } });
  // links de ficha em qualquer lugar da página (plano, revisão, lista de erros)
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ficha]"); if (!b) return;
    e.preventDefault();
    const irmaos = b.parentElement ? [...b.parentElement.querySelectorAll("[data-ficha]")].map(x => x.dataset.ficha) : [];
    abrirFicha(b.dataset.ficha, irmaos);
  });

  // ---------- aba Fichas ----------
  let fFiltro = "todas", fBusca = "";
  // 09/12/2026 (Fichas 2.0): em "Todas" sem busca, as fichas vêm por grupo, em gavetas; abre sozinha só a da prova da vez.
  // O que ele abrir ou fechar fica guardado (fx-fg). Busca, filtro ou grupo escolhido mostram a lista corrida, como antes.
  let fgAbertos = null; try { const v = JSON.parse(lsGet("fx-fg") || "null"); if (Array.isArray(v)) fgAbertos = new Set(v); } catch(_){}
  function renderFichas(){
    if ($("view-fichas").hidden) return;
    renderAtual();
    const box = $("f-grid");
    if (!FD){
      box.innerHTML = fdErr ? `<p class="notice">Não deu para carregar as fichas agora (sem internet ou o arquivo não carregou).</p><div class="row"><button type="button" class="btn" data-fd-retry>↻ Tentar de novo</button></div>` : `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div class="hint">Carregando as fichas…</div></div>`;
      if (!fdErr) fdLoad().then(renderFichas, renderFichas);
      return;
    }
    const t = today(), cards = FD.cards.filter(c => vivo(c) && c.lx !== "baixa");
    const nErr = cards.filter(c => cxDe(c.id) && cxDe(c.id)[0] === 0).length, nVenc = cards.filter(c => cxDe(c.id) && cxDe(c.id)[0] > 0 && cxDe(c.id)[1] <= t).length, nNov = cards.filter(c => !cxDe(c.id)).length;
    const qErr = FD.questoes.filter(q => vivo(q) && est.qa[q.id] && est.qa[q.id][0] !== q.gab).length, qNov = FD.questoes.filter(q => vivo(q) && q.lx !== "baixa" && !est.qa[q.id]).length;
    const ativas = FD.fichas.filter(vivo), nArq = FD.fichas.length - ativas.length;
    if (fFiltro === "arq" && !nArq) fFiltro = "todas";
    const xa = typeof gatAssuntoAgora === "function" ? gatAssuntoAgora() : null, fxa = xa && xa.fx && xa.fx[0] ? FD.fichas.find(f => f.id === xa.fx[0] && vivo(f)) : null;
    const nRev = nErr + nVenc;
    $("f-sessoes").innerHTML = `<button class="sess sess-dia" type="button" data-sess="dia"><b>▶ Flashcards do dia</b><span>${nRev ? `<em>${nRev} para revisar</em> · ` : ""}${nNov} novos${gVez() ? ` (${esc(GN[gVez()])} primeiro)` : ""}</span></button>
      ${fxa ? `<button class="sess sess-agora" type="button" data-ficha="${esc(fxa.id)}"><b>📖 Ficha do assunto de agora</b><span>${esc(fxa.id)} · ${esc(clip(fxa.t, 70))}</span></button>` : ""}
      <button class="sess" type="button" data-edital><b>☑ Edital na mão</b><span>todos os assuntos: o que falta, o fraco e o firme</span></button>
      <button class="sess" type="button" data-sess="qs" ${qNov ? "" : "disabled"}><b>🎯 10 questões-espelho</b><span>${qNov.toLocaleString("pt-BR")} ainda sem resposta</span></button>
      <button class="sess" type="button" data-sess="par"><b>⇄ Pares confundíveis</b><span>os conceitos que a banca troca</span></button>
      <button class="sess" type="button" data-sess="rev" ${nErr ? "" : "disabled"}><b>🔁 Pilha “Para revisar”</b><span>${nErr} ${nErr === 1 ? "cartão errado" : "cartões errados"}</span></button>
      <button class="sess" type="button" data-sess="qerr" ${qErr ? "" : "disabled"}><b>✗ Questões que errei</b><span>${qErr} para refazer</span></button>`;
    const grupos = gOrd().filter(g => ativas.some(f => f.g === g));
    const nCh = {todas: ativas.length, pc: ativas.filter(f => f.pc).length, lac: ativas.filter(f => f.lac).length, lei: ativas.filter(f => f.lei).length, naolidas: ativas.filter(f => !est.lidas[f.id]).length, arq: nArq};
    grupos.forEach(g => { nCh[g] = ativas.filter(f => f.g === g && !leiFora(f)).length; });
    $("f-chips").innerHTML = [["todas","Todas"],["pc","Pontos cegos"],["lac","Lacunas"],["lei","Lei seca"],["naolidas","Não lidas"]].concat(grupos.map(g => [g, GN[g]]), nArq ? [["arq", arqNome()]] : []).filter(([k]) => k === "todas" || k === fFiltro || nCh[k]).map(([k,l]) => `<button type="button" class="chipb${k === "arq" ? " arq" : ""}" data-ff="${k}" aria-pressed="${fFiltro === k}">${esc(l)}<small class="chn">${nCh[k]}</small></button>`).join("");
    const q = normTxt(fBusca);
    const lista = (fFiltro === "arq" ? FD.fichas.filter(f => !vivo(f)) : ativas).filter(f => (fFiltro === "todas" || fFiltro === "arq" ? true : fFiltro === "pc" ? f.pc : fFiltro === "lac" ? !!f.lac : fFiltro === "lei" ? f.lei : fFiltro === "naolidas" ? !est.lidas[f.id] : f.g === fFiltro && !leiFora(f))
      && (!q || normTxt(f.id + " " + f.t + " " + (f.l || []).join(" ")).includes(q)));
    const lidas = ativas.filter(f => est.lidas[f.id]).length;
    $("f-count").textContent = fFiltro === "arq" ? `${lista.length} de ${nArq} fichas guardadas (${esc(listaE(arqTags()))}) · não entram nos flashcards do dia nem nas questões-espelho` : `${lista.length} de ${ativas.length} fichas · ${lidas} lidas`;
    const cardH = (f, comG) => {
      const cs = cardsDe(f.id), venc = cs.filter(c => cxDe(c.id) && cxDe(c.id)[1] <= t).length;
      return `<button class="fcard${est.lidas[f.id] ? " lida" : ""}" type="button" data-ficha="${esc(f.id)}"><span class="fid">${esc(f.id)}${comG ? ` · ${esc(GN[f.g] || f.g)}` : ""}${f.lei ? " · lei seca" : ""}${f.arq ? " · arquivo" : ""}</span><b>${esc(f.t)}</b><span class="fmeta">${[est.lidas[f.id] ? "✓ lida" : "", cs.length ? `${cs.length} cartões${venc ? ` (${venc} para revisar)` : ""}` : "", qsDe(f.id).length ? `${qsDe(f.id).length} questões` : "", f.lac === "baixa" ? "extra" : f.lac ? "lacuna" : f.pc ? "ponto cego" : ""].filter(Boolean).join(" · ")}</span></button>`;
    };
    box.classList.toggle("fg-on", fFiltro === "todas" && !q && lista.length > 0);
    if (fFiltro === "todas" && !q && lista.length){
      const go = gOrd(), ord = go.concat([...new Set(lista.map(f => f.g))].filter(g => !go.includes(g)), lista.some(leiFora) ? ["_LF"] : []), g0 = gVez(), vez = g0 ? [g0].concat(GVEZ_EXTRA[g0] || []) : [];
      box.innerHTML = ord.filter(g => g === "_LF" || lista.some(f => f.g === g && !leiFora(f))).map(g => {
        const fs = lista.filter(f => g === "_LF" ? leiFora(f) : f.g === g && !leiFora(f)), nl = fs.filter(f => est.lidas[f.id]).length;
        const pr = fs.reduce((s2, f) => s2 + cardsDe(f.id).filter(c => cxDe(c.id) && cxDe(c.id)[1] <= t).length, 0);
        const ab = fgAbertos ? fgAbertos.has(g) : vez.includes(g);
        return `<details class="fg" data-fg="${esc(g)}"${ab ? " open" : ""}><summary><span class="fg-t"><b>${g === "_LF" ? "Leis fora do edital" : esc(GN[g] || g)}</b>${vez.includes(g) ? `<span class="chip today">prova da vez</span>` : ""}</span><span class="fg-n">${fs.length} ${fs.length === 1 ? "ficha" : "fichas"} · ${nl} ${nl === 1 ? "lida" : "lidas"}${pr ? ` · <em>${pr} para revisar</em>` : ""}</span><span class="fg-bar" aria-hidden="true"><i style="width:${Math.round(100 * nl / fs.length)}%"></i></span></summary><div class="fgrid">${fs.map(f => cardH(f, false)).join("")}</div></details>`;
      }).join("");
      return;
    }
    box.innerHTML = lista.length ? lista.map(f => cardH(f, true)).join("") : `<div class="empty">Nenhuma ficha com esse filtro.</div>`;
  }
  $("view-fichas").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const ds = b.dataset;
    if (ds.ff){ fFiltro = ds.ff; renderFichas(); }
    else if (ds.sess === "dia") abrirFlash({});
    else if (ds.sess === "rev") abrirFlash({modo:"rev", n:40});
    else if (ds.sess === "par") abrirFlash({modo:"par"});
    else if (ds.sess === "qs") abrirTeste({});
    else if (ds.sess === "qerr") abrirTeste({erradas:true});
  });
  $("f-busca").addEventListener("input", e => { fBusca = e.target.value; renderFichas(); });
  // só o toque dele conta (o "toggle" também dispara quando a lista é redesenhada com a gaveta aberta)
  $("f-grid").addEventListener("click", e => {
    const sm = e.target.closest("details.fg > summary"); if (!sm) return;
    const d = sm.parentElement, vaiAbrir = !d.open;
    if (!fgAbertos) fgAbertos = new Set([...$("f-grid").querySelectorAll("details.fg")].filter(x => x !== d && x.open).map(x => x.dataset.fg));
    if (vaiAbrir) fgAbertos.add(d.dataset.fg); else fgAbertos.delete(d.dataset.fg);
    lsSet("fx-fg", JSON.stringify([...fgAbertos]));
  });
