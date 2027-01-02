  // abas
  const TABS = ["hoje","caderno","gerador","fichas","provas"];
  let abaAtual = null;
  function setTab(t){
    if (!TABS.includes(t)) t = "hoje";
    const de = abaAtual; abaAtual = t;
    document.body.dataset.tela = t;   // 22/12/2026: o CSS pergunta a tela aqui; com body:has() a página inteira era recalculada a cada mudança
    TABS.forEach(k => { $("view-" + k).hidden = k !== t; $("tab-" + k).setAttribute("aria-selected", String(k === t)); });
    $("cad-actions").hidden = t !== "caderno";
    try { localStorage.setItem("cad-tab2", t); } catch(e){}
    if (t === "gerador"){ renderPicker(); renderVespera(); renderAtalhos(); if (!run && G.mode === "assunto") renderPlay(); gFecha(!G.abre && !run && G.mode === "assunto" && lsGet("v5-tudo") !== "1"); G.abre = false; }
    if (t !== "hoje" && $("nuc-ir")) $("nuc-ir").hidden = true;   // 08/12/2026: botão "Agora" só na aba Hoje
    if (t !== "caderno" && $("rev-prox")) $("rev-prox").hidden = true; else if (t === "caderno") revProxAtualiza();   // e o "Próxima" só no Caderno
    if (t === "hoje") renderHoje();
    if (t === "caderno" && cadAg) renderCad();
    if (t === "caderno" && abaSuja.caderno){ abaSuja.caderno = false; renderList(); }   // 31/10/2026: a lista só se desenha com a aba aberta
    if (t === "fichas") renderFichas();
    if (t === "provas") renderProvas();
    if (de && de !== t){ const v = $("view-" + t); v.classList.remove("tela-entra", "de-esq", "de-dir"); void v.offsetWidth; v.classList.add("tela-entra", TABS.indexOf(t) > TABS.indexOf(de) ? "de-dir" : "de-esq");
      clearTimeout(v._te); v._te = setTimeout(() => v.classList.remove("tela-entra", "de-esq", "de-dir"), 700); }   // v249: troca de aba desliza na direção da aba
  }
  TABS.forEach(k => $("tab-" + k).addEventListener("click", () => setTab(k)));
  // v250: no celular, deslizar o dedo para o lado troca de aba, como num app. Fica de fora: campos, folhas abertas,
  // faixas que rolam para o lado (chips, trilhas), texto selecionado e as bordas da tela (gesto de voltar do navegador).
  (function(){
    let t0 = null;
    const rolaLado = el => { for (; el && el !== document.body; el = el.parentElement){ if (el.scrollWidth > el.clientWidth + 2){ const o = getComputedStyle(el).overflowX; if (o === "auto" || o === "scroll") return true; } } return false; };
    document.addEventListener("touchstart", e => {
      t0 = null; if (e.touches.length !== 1) return;
      const p = e.touches[0], el = e.target, w = window.innerWidth;
      if (p.clientX < 24 || p.clientX > w - 24 || !el || !el.closest || !el.closest(".view")) return;
      if (el.closest("input,textarea,select,[contenteditable],.sheet,.tabs") || document.querySelector(".sheet-bg:not([hidden])") || rolaLado(el)) return;
      t0 = {x: p.clientX, y: p.clientY, t: e.timeStamp || performance.now()};
    }, {passive: true});
    document.addEventListener("touchend", e => {
      const s = t0; t0 = null; if (!s || !e.changedTouches.length) return;
      const p = e.changedTouches[0], dx = p.clientX - s.x, dy = p.clientY - s.y;
      if ((e.timeStamp || performance.now()) - s.t > 700 || Math.abs(dx) < 70 || Math.abs(dx) < 2 * Math.abs(dy)) return;
      if (window.getSelection && String(window.getSelection()).trim()) return;
      const j = TABS.indexOf(abaAtual) + (dx < 0 ? 1 : -1);
      if (j >= 0 && j < TABS.length) $("tab-" + TABS[j]).click();   // o mesmo caminho do toque na aba (sobe para o começo do conteúdo)
    }, {passive: true});
    document.addEventListener("touchcancel", () => { t0 = null; }, {passive: true});
  })();
  // assunto da Sessão: 10 questões dele, já na primeira (60ª rodada)
  function treinaBloco(x){ if (lsGet("g-monta") === "1" || (x.c && x.c !== alvo())){ trainTopic({concurso:x.c || alvo(), disciplina:x.disc, assunto:x.a}); return; } v5TreinaAss({dataset:{d:x.disc, v5ass:x.a}}); }
  // 24/12/2026 (v433): do erro direto para a 1ª questão, no assunto do edital a que ele pertence (antes parava no formulário do Treino)
  function treinaErro(it){
    if (!it) return; if (it.concurso && it.concurso !== alvo()){ trainTopic(it); return; }
    const o = [...asTabela().values()].find(x => x.err.some(e => e.id === it.id)); treinaBloco({disc:o ? o.d : it.disciplina, a:o ? o.a : it.assunto});
  }
  function trainTopic(it){
    G.conc = CONC[it.concurso] && noPlano(it.concurso) ? it.concurso : alvo(); G.disc = it.disciplina; G.sel = new Set([it.assunto]); $("g-custom").value = ""; setMode("assunto");
    setTab("gerador");
    // 08/12/2026: no celular, o Treino abria no topo (grade de modos) e o botão de gerar ficava 2 telas abaixo: agora a tela já para nele
    const go = $("g-go"); if (go && go.offsetParent) go.scrollIntoView({block:"center"}); else window.scrollTo({top:0});
  }
  (function(){
    const h = location.hash.slice(1);
    let t = TABS.includes(h) ? h : null;
    if (!t) t = "hoje";       // o dia sempre começa pela aba Hoje
    setTab(t); renderPlay();
    if (/^ficha-[A-Za-z0-9-]+$/.test(h)) setTimeout(() => abrirFicha(h.slice(6)), 60);
    if (h === "redacao") setTimeout(() => redAbrir(null), 60);
  })();

  // ---------- virada do dia com a página aberta (19/11/2026) ----------
  // O celular guarda a aba de ontem: sem isto, a Sessão, o plano do dia e a contagem ficavam no dia em que a página abriu.
  let diaAberto = today();
  function viradaDoDia(){
    const t = today(); if (t === diaAberto) return; diaAberto = t;
    nucEnergia = nucEnergiaDoDia() || "media"; nucEnergiaAuto = !nucEnergiaDoDia(); nucMin = nucMinDia() || nucMinPadrao(t); nucCache = null;   // 28/11/2026: dia mínimo (NUC_DIAS_MIN) abre com 30 min
    adiados.clear(); agFoco = null;
    refreshAjuste(); renderTopo(); render(); renderInscricao();
  }
  setInterval(viradaDoDia, 60000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") viradaDoDia(); });
  window.addEventListener("pageshow", viradaDoDia);

  // ---------- boot ----------
  // 20/11/2026: o banco do app entrega os documentos congelados (somente leitura). Mexer neles falha em silêncio:
  // o "Registrar" de um assunto que volta (Reaprender) não gravava o histórico e o bloco voltava a pedir o registro.
  // Toda leitura do banco passa por uma cópia viva antes de entrar no estado da página.
  const dbCopia = o => o == null ? o : JSON.parse(JSON.stringify(o));
  // 21/11/2026 (auditoria v118): fila de escritas. Gravação (set, update, delete) que falha por conexão fica neste aparelho
  // (localStorage "cad-fila-db", até 300) e é reenviada na ordem quando o banco volta. Recusa de permissão continua sendo erro.
  // O namespace do banco é congelado: o embrulho é um objeto nosso que repassa o resto.
  function dbFila(real){
    const K = "cad-fila-db";
    const ler = () => { try { const a = JSON.parse(lsGet(K) || "[]"); return Array.isArray(a) ? a : []; } catch(e){ return []; } };
    const gravar = a => lsSet(K, JSON.stringify(a.slice(-300)));
    const deRede = e => !/not_granted|not_writer|permission|forbidden|denied|invalid|too_large/i.test(String((e && (e.code || e.message)) || ""));
    const repassa = (obj, extra) => new Proxy({}, {get:(t, k) => k in extra ? extra[k] : (typeof obj[k] === "function" ? obj[k].bind(obj) : obj[k])});
    // 28/11/2026 (auditoria): com algo na fila, a gravação nova entra ATRÁS dela. Antes ia direto ao banco e a antiga, reenviada depois,
    // desfazia a nova (ex.: o set inteiro de estado/nucleo de antes da queda apagava o bloco registrado com a conexão de volta).
    // E a fila é relida do aparelho a cada envio: o que entrasse durante o envio se perdia (a cópia antiga regravava por cima).
    const enfileira = (op, col, id, args) => { const a = ler(); a.push({op, col, id, args:dbCopia(args)}); gravar(a); };
    const docW = (col, id, ref) => repassa(ref, Object.fromEntries(["set", "update", "delete"].map(op => [op, (...args) => {
      if (ler().length){ enfileira(op, col, id, args); descarregar(); return Promise.resolve(); }
      return ref[op](...args).catch(e => {
        if (!deRede(e)) throw e;
        enfileira(op, col, id, args);
        note("Sem conexão com o banco agora: a marcação ficou guardada neste aparelho e vai assim que a conexão voltar.");
      });
    }])));
    const colW = (col, ref) => repassa(ref, {doc:id => docW(col, id, ref.doc(id))});
    let indo = false;
    async function descarregar(){
      if (indo || !ler().length) return; indo = true;
      try {
        for (let a = ler(); a.length; a = ler()){
          const x = a[0];
          try { await real.collection(x.col).doc(x.id)[x.op](...(x.args || [])); }
          catch(e){ if (deRede(e)) break; }   // sem conexão: tenta de novo depois; recusada: descarta
          const b = ler(); b.shift(); gravar(b);   // só este envio tira da fila, sempre do começo; o que chegou no fim fica
        }
        if (!ler().length && /ficou guardada neste aparelho/.test($("status-note").textContent)) note("");
      } finally { indo = false; }
    }
    setInterval(descarregar, 30000);
    return repassa(real, {collection:n => colW(n, real.collection(n)), descarregar});
  }
  render();
  (async () => {
    if (!window.claude || !window.claude.use){
      if (typeof montarAmbienteLocal === "function") montarAmbienteLocal();
    }
    claude.use("downloads").then(d => { downloads = d; $("x-download").hidden = !d; });
    claude.use("sample").then(sm => { sample = typeof iaEnvolver === "function" ? iaEnvolver(sm) : sm; sampleChecked = true; if (typeof iaBarra === "function") iaBarra();   // 09/12/2026: Modo sem IA (mod_semia.js)
      if (sm && sm.limits) sm.limits().then(c => { if (c && c.images){ imgLimits = c.images; $("shot").hidden = false; if (c.images.mediaTypes) $("shot-file").accept = c.images.mediaTypes.join(","); if (G.mode === "red") redFotosHtml(); } }).catch(() => {}); if (run && run.err && run.err.code === "loading"){ run.err = null; pump(); } for (const k in mirrors) if (mirrors[k].err && mirrors[k].err.code === "loading") delete mirrors[k]; renderReview(); });
    db = await claude.use("db");
    if (db) db = dbFila(db);
    if (!db){ espLoaded = true; note("Não foi possível carregar o caderno neste app."); $("review").innerHTML = `<div class="empty">Sem conexão com o caderno.</div>`; return; }
    // 21/11/2026 (auditoria v118): banco que não responde em 6 s vira aviso claro, em vez de tela parada
    let errosChegou = false;
    setTimeout(() => { if (!errosChegou) note("O banco está demorando para responder. Pode seguir estudando: o que você marcar fica guardado neste aparelho e vai para o banco quando ele voltar."); }, 6000);
    db.collection("erros").onSnapshot(snap => {
      if (!errosChegou){ errosChegou = true; if (/demorando para responder/.test($("status-note").textContent)) note(""); }
      db.descarregar();
      items = snap.docs.map(d => Object.assign({id:d.id}, dbCopia(d.data()))).filter(i => !PROVAS_FORA.has(i.concurso)); tvAjusta(items);   // 28/11/2026: TRF3 fora de tudo
      if (reviewing && !reviewing.revealed && !reviewing.pratica){ const fresh = items.find(i => i.id===reviewing.id); if (!fresh || status(fresh).k!=="due") reviewing = null; else reviewing.it = fresh; }
      render(); try { ctxRefaz(); } catch(_){}
      if (!$("view-gerador").hidden) renderPicker();
    }, err => { note("A conexão com o caderno caiu. Recarregue a página."); });
    if (typeof entOuvir === "function") entOuvir();   // 09/12/2026: o que ele trouxe pela Entrada (coleção meu_banco)
    db.collection("treinos").onSnapshot(snap => {
      treinos = snap.docs.map(d => Object.assign({id:d.id}, dbCopia(d.data())));   // id: para o backup (mod_zdefinitivo.js)
      if (!$("view-gerador").hidden) renderPicker();
      render();
    }, () => {});
    db.collection("espelhos").onSnapshot(snap => {
      espDb = {}; snap.docs.forEach(d => { const m = Object.assign({dbId:d.id}, dbCopia(d.data())); (espDb[m.erro_id] ||= []).push(m); });
      const first = !espLoaded; espLoaded = true;
      if (first && reviewing) renderReview();
      renderListSe();
    }, () => { espLoaded = true; if (reviewing) renderReview(); });
    db.collection("simulados").onSnapshot(snap => {
      const d = snap.docs.find(x => x.id === "s2"); sim2 = d ? dbCopia(d.data()) : null;
      refreshAjuste(); renderHojeLogo();
    }, () => {});
    db.collection("plano").onSnapshot(snap => {
      const novo = {};
      snap.docs.forEach(d => { novo[d.id] = sujo[d.id] && plano[d.id] ? plano[d.id] : remapIds(d.id, dbCopia(d.data())); });
      for (const k in sujo) if (sujo[k] && plano[k] && !novo[k]) novo[k] = plano[k];     // escrita local ainda a caminho
      plano = novo; planoLoaded = true;
      render();
    }, () => { note("Não foi possível carregar o plano. Recarregue a página."); });
    db.collection("estado").doc("nucleo").onSnapshot(snap => {   // 11/11/2026: Sessão de hoje (mod_nucleo.js)
      if (nucSujo) return;
      // 08/12/2026: documento sumido ou vazio não pode zerar a Sessão (a próxima gravação apagaria o histórico): mantém o que
      // já está na tela ou volta a cópia deste aparelho (nuc-espelho) e grava de novo
      // Só restaura se o banco não tem o documento ou se o documento vazio é mais velho que a cópia (um "desfazer tudo" de verdade grava "at" novo e vale)
      let d = snap.exists ? dbCopia(snap.data()) : null;
      if (!d || !d.tp || !Object.keys(d.tp).length){
        let e = null; try { e = JSON.parse(lsGet("nuc-espelho") || "null"); } catch(_){}
        if (e && e.tp && Object.keys(e.tp).length && !(d && +d.at >= +e.at)){ nuc = {tp:e.tp, ses:e.ses || {}, ult:e.ult || "", teo:e.teo || {}}; if (Array.isArray(e.avTot)) nuc.avTot = e.avTot; if (typeof e.focoTot === "number") nuc.focoTot = e.focoTot; if (e.plano && typeof e.plano === "object") nuc.plano = e.plano; if (e.hd && typeof e.hd === "object") nuc.hd = e.hd; if (e.hlog && typeof e.hlog === "object") nuc.hlog = e.hlog; if (e.hext && e.hext.t0) nuc.hext = e.hext; if (e.sem && typeof e.sem === "object") nuc.sem = e.sem; if (e.hdbg && typeof e.hdbg === "object") nuc.hdbg = e.hdbg; nucLoaded = true; nucCache = null; toast("Recuperei o histórico da Sessão guardado neste aparelho."); nucGravar(); return; }
      }
      nuc = {tp:Object.assign({}, d && d.tp), ses:Object.assign({}, d && d.ses), ult:(d && d.ult) || "", teo:Object.assign({}, d && d.teo)}; nucLoaded = true; nucCache = null;   // teo: teoria dirigida lida (mod_teoria.js)
      if (d && Array.isArray(d.avTot)) nuc.avTot = d.avTot.slice();
      if (d && d.plano && typeof d.plano === "object") nuc.plano = Object.assign({}, d.plano);   // 16/12/2026: plano de cada dia (dia perdido não pula)
      if (d && d.hd && typeof d.hd === "object") nuc.hd = JSON.parse(JSON.stringify(d.hd));   // 17/12/2026 (v272): horas por fonte
      if (d && d.hlog && typeof d.hlog === "object") nuc.hlog = JSON.parse(JSON.stringify(d.hlog));   // 28/12/2026 (v699): trechos do dia
      if (d && d.sem && typeof d.sem === "object"){ nuc.sem = JSON.parse(JSON.stringify(d.sem)); ssAplica(); }   // 31/12/2026: Minha semana
      if (d && d.hext && d.hext.t0) nuc.hext = Object.assign({}, d.hext);   // link aberto, ainda sem volta (outro aparelho ou página recarregada)
      if (d && d.hdbg && typeof d.hdbg === "object") nuc.hdbg = JSON.parse(JSON.stringify(d.hdbg));   // 30/12/2026 (v700): diário dos sinais de hoje, por aparelho
      if (d && typeof d.focoTot === "number") nuc.focoTot = d.focoTot;   // horas líquidas acumuladas (v212)   // 09/12/2026: total acumulado do QConcursos (v208) sumia na leitura e voltava a ser só a soma dos últimos 30 dias
      try { if (d) lsSet("nuc-espelho", JSON.stringify(Object.assign({at:+d.at || 0}, d))); } catch(_){}
      renderHojeLogo();
    }, () => {});
    db.collection("estado").doc("fichas").onSnapshot(snap => {
      if (estSujo) return;
      let d = snap.exists ? dbCopia(snap.data()) : null;
      // 08/12/2026: como na Sessão: documento vazio ou sumido não zera as caixas dos flashcards; volta a cópia deste aparelho (est-espelho)
      if (!d || !d.cx || !Object.keys(d.cx).length){
        let e = null; try { e = JSON.parse(lsGet("est-espelho") || "null"); } catch(_){}
        if (e && e.cx && Object.keys(e.cx).length && !(d && +d.at >= +e.at)){ est = {cx:e.cx, qa:e.qa || {}, lidas:e.lidas || {}, pm:e.pm || {}, ar:e.ar || {}, ca:e.ca || {}, bz:e.bz || {}, bzm:e.bzm || {}, en:e.en || [], rt:e.rt || {}, ul:e.ul || {}, af:e.af || {}, fav:e.fav || {}}; estLoaded = true; toast("Recuperei o progresso dos flashcards guardado neste aparelho."); estSalvar(); if (!folha) renderFichas(); return; }
      }
      est = {cx:Object.assign({}, d && d.cx), qa:Object.assign({}, d && d.qa), lidas:Object.assign({}, d && d.lidas), pm:Object.assign({}, d && d.pm), ar:Object.assign({}, d && d.ar), ca:Object.assign({}, d && d.ca), bz:Object.assign({}, d && d.bz), bzm:Object.assign({}, d && d.bzm), en:(d && Array.isArray(d.en) ? d.en : []).slice(), rt:Object.assign({}, d && d.rt), ul:Object.assign({}, d && d.ul), af:Object.assign({}, d && d.af), fav:Object.assign({}, d && d.fav)}; estLoaded = true; try { v5Tempo(); } catch(_){}
      try { if (d) lsSet("est-espelho", JSON.stringify(Object.assign({at:+d.at || 0}, est))); } catch(_){}
      avAplica(); if (!folha) renderFichas();
    }, () => {});
    // 28/11/2026: o bloco de 25/11 que gravava faz_prova:false no TRF3 saiu: o cadastro do TRF3 não está mais no provas.json, e o
    // documento dele no banco (sem nome, data e edital) é ignorado por montarProvas
    db.collection("concursos").onSnapshot(snap => { const n = {}; snap.docs.forEach(d => { n[d.id] = dbCopia(d.data()); }); provasDb = n; aplicarProvas(); }, () => {});
    db.collection("atualidades").onSnapshot(snap => { atual = snap.docs.map(d => Object.assign({id:d.id}, dbCopia(d.data()))); if (!$("view-fichas").hidden) renderAtual(); }, () => {});
    db.collection("redacoes").onSnapshot(snap => {
      redDocs = snap.docs.map(d => Object.assign({id:d.id}, dbCopia(d.data()))); redLoaded = true;
      if (G.mode === "red"){ redOpts(); if (["inicio", "resultado", "ver"].includes(R.fase)) redRender(); }
      renderHojeLogo();
    }, () => {});
    db.collection("teoria").doc("meta").onSnapshot(snap => { if (typeof tiDoBanco === "function") tiDoBanco(snap.exists ? dbCopia(snap.data()) : null); }, () => {});   // 19/11/2026: índice da Teoria dirigida atualizado pela tarefa diária
    db.collection("manutencao").doc("briefing").onSnapshot(snap => { briefing = snap.exists ? dbCopia(snap.data()) : null; renderNoite(); }, () => {});
  })();
  movIniciar();   // 11/12/2026: camada de movimento v2 (mod_movimento.js)
