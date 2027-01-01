  // ---------- 01/01/2027 (v710): avisar questão com problema ----------
  // O botão (!) fica no topo da questão, antes e depois da resposta (Treino, Simulado, Revisão e Teste da ficha). Avisou: a questão sai do treino, da nota
  // e do Caderno, e não volta. Antes da resposta, entra outra no lugar. Tudo se desfaz, na hora ou em Anotações e questões guardadas.
  // est.af["av.<id>"] = [9, data, motivo, texto, referência]. id: questão do banco; "est<id>" das aulas (sem o texto: é material pago); "err:<id>" do Caderno;
  // "g<resumo>" da montada na hora (a referência traz o gerador e o enunciado). No carregamento, a avisada do banco ganha q.arq = "aviso" e nenhum sorteio a usa.
  // Quem cuida do banco lê essas chaves para corrigir a questão (MANUAL, v710).
  const AV_M = {t:"Falta texto ou figura", n:"Não dá para entender", g:"O gabarito está errado", d:"Tem mais de uma certa", e:"Não cai no meu edital", o:"Outro problema"};
  const AV_IC = `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="7.300"/><path d="M10 6.200v4.600M10 13.700v.01"/></svg>`;   // não é bandeira: bandeira é o Marcar do simulado
  const avDoBanco = id => FD && FD.questoes.find(q => q.id === id), avPausa = ms => new Promise(z => setTimeout(z, ms));
  function avResumo(t){ let h = 5381; for (const c of String(t || "").replace(/\s+/g, " ").trim()) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return "g" + h.toString(36); }
  const avId = q => q.est ? "est" + q.est.id : q.banco || avResumo(q.enunciado + " " + Object.values(q.alternativas || {}).map(String).sort().join(" ")),   // montada na hora: muitas dividem o enunciado, então as alternativas entram no resumo
    avRef = q => q.est || q.banco ? "" : `${q.ger || "ia"} | ${clip(String(q.enunciado || "").replace(/\s+/g, " "), 220)} | gabarito ${q.gabarito}: ${clip(String((q.alternativas || {})[q.gabarito] || ""), 120)}`;
  const avBox = id => id === "teste" ? $("sheet-body") : $(id), avLimpa = () => { irIdx = null; evL = null; ulC = null; ulLoteC = null; miMemo = null; miCob = null; mlQ = null; };
  function avAplica(){   // banco e estado chegam em ordens diferentes: roda nos dois
    if (!FD || !estLoaded) return; const s = new Set(Object.keys(est.af || {}).filter(k => k.startsWith("av.")).map(k => k.slice(3))); let m = false;
    FD.questoes.forEach(q => { const on = s.has(q.id); if (on && !q.arq){ q.arq = "aviso"; m = true; } else if (!on && q.arq === "aviso"){ delete q.arq; m = true; } });
    if (m) avLimpa();
  }
  function avGrava(id, m, tx, ref){ (est.af ||= {})["av." + id] = [9, today(), m, String(tx || "").trim().slice(0, 200)].concat(ref || []); avAplica(); estSalvar(); }
  function avTira(id){ if (est.af) delete est.af["av." + id]; avAplica(); estSalvar(); }

  // a questão aberta em cada tela: {o: onde guarda o painel aberto, resp: já respondida, regra}
  function avDe(id){
    if (readOnly || !estLoaded || !db) return null;
    if (id === "g-play"){ const r = run, q = r && r.qs[r.idx]; if (!q || !q.enunciado || !q.alternativas || G.mode === "red" || (typeof altAtivo === "function" && altAtivo())) return null; return {o:q, resp:r.cfg.mode === "sim" ? !!r.finished : !!q.picked, regra:q.regra}; }
    if (id === "review"){ const r = reviewing; if (!r || !r.it || r.it.exemplo) return null; const esp = r.mode === "espelho" && !(r.mq && r.mq.par === "original"); return esp && !r.mq ? null : {o:r, esp, resp:!!r.revealed, regra:(esp ? r.mq.regra : "") || r.it.regra}; }
    const it = folha && folha.tipo === "teste" && folha.qs && folha.qs[folha.pos]; return it ? {o:it, resp:!!it.resp, regra:it.q.c} : null;
  }
  function avPainel(d){
    const a = d.o.avA, bt = (m, t, c = "btn sm") => `<button type="button" class="${c}" data-av="${m}">${t}</button>`;
    if (a === "g" || a === "d") return `<div class="av-p" role="group" aria-label="Conferir antes de tirar"><b>Antes de tirar, compare com a regra</b><p class="av-r">${esc(d.regra || "Esta questão não traz a regra: confira no artigo ou na aula.")}</p><div class="row">${bt("vai", "Continua errada: tirar", "btn sm primary")}${bt("x", "A questão está certa", "btn ghost sm")}</div></div>`;
    if (a === "o") return `<div class="av-p" role="group" aria-label="Outro problema"><label class="field">O que há de errado?<input type="text" data-av-tx maxlength="200" autocomplete="off"></label><div class="row">${bt("vai", "Avisar", "btn sm primary")}${bt("x", "Cancelar", "btn ghost sm")}</div></div>`;
    return `<div class="av-p" role="group" aria-label="Qual é o problema?"><b>Qual é o problema?</b><div class="av-l">${(d.resp ? "gdteo" : "tneo").split("").map(m => bt(m, AV_M[m])).join("")}</div><p class="hint">A questão sai na hora e não conta na nota.</p></div>`;
  }
  function avPoe(id){
    const box = avBox(id), m = box && box.querySelector(".meta"), d = m && avDe(id); if (!d) return; box.querySelectorAll(".av-p").forEach(x => x.remove());
    let b = m.querySelector(".av-b"); if (!b && !d.o.av){ m.insertAdjacentHTML("beforeend", `<button type="button" class="av-b" data-av="m" aria-label="Avisar problema nesta questão" title="Avisar problema nesta questão">${AV_IC}</button>`); b = m.lastElementChild; }
    if (b) b.setAttribute("aria-expanded", String(!!d.o.avA)); if (d.o.avA && !d.o.av) m.insertAdjacentHTML("afterend", avPainel(d));
    if (id === "g-play" && d.o.av && d.resp && !box.querySelector(".av-on")){ const v = box.querySelector(".verdict"); if (v) v.insertAdjacentHTML("afterend", `<div class="av-on"><span><b>Fora do treino e da nota.</b> ${esc(AV_M[d.o.av] || "")}.</span><button type="button" class="btn ghost sm" data-av="volta">Desfazer</button></div>`); }
  }

  // ---------- o que acontece em cada tela ----------
  async function avTreino(m, tx){
    const r = run, i = r.idx, q = r.qs[i], id = avId(q), d = avDe("g-play"); avGrava(id, m, tx, avRef(q)); q.av = m; q.avA = "";
    if (!d.resp){   // ainda sem resposta: entra outra no lugar
      if (q.rep){ r.plan.splice(i, 1); r.qs.splice(i, 1); renderPlay(); pump(); hlAviso("Avisada: saiu da repescagem.", [["Desfazer", () => avTira(id)]]); return; }
      const ant = q.picked; q.picked = null; q.pre = null; let n = null; try { n = await tirarQ(r, r.plan[i], i, true); } catch(_){} if (run !== r || r.qs[i] !== q) return;
      if (n) r.qs[i] = n; else r.idx = Math.min(i + 1, r.plan.length); renderPlay(); pump();
      hlAviso(n ? "Avisada. Entrou outra no lugar." : "Avisada: ela saiu e não conta na nota.", [["Desfazer", () => { avTira(id); q.av = ""; q.picked = ant; if (run === r && !(n && n.picked) && !r.finished){ r.qs[i] = q; r.idx = i; renderPlay(); } }]]); return;
    }
    // já respondida: sai do registro do dia, do Caderno e da repescagem
    for (let j = r.plan.length - 1; j > i; j--) if (r.plan[j].de === q){ r.plan.splice(j, 1); if (r.qs.length > j) r.qs.splice(j, 1); }
    for (let k = 0; k < 20 && q.autoSal && !q.saved; k++) await avPausa(150);   // o erro ainda estava indo para o Caderno
    q.avT = {t:!!q.treinoId, s:!!q.saved && !!q.erroId}; const t = q.treinoId, e = q.erroId; q.treinoId = null; if (e) Object.assign(q, {erroId:"", saved:false}); q.autoSal = q.wantSave = false; if (run === r) renderPlay();
    try { if (t) await db.collection("treinos").doc(t).delete(); if (e) await db.collection("erros").doc(e).delete(); } catch(x){ handleWriteError(x); }
  }
  function avVolta(){   // Desfazer na própria questão já respondida
    const r = run, q = r && r.qs[r.idx]; if (!q || !q.av) return; avTira(avId(q)); q.av = ""; const a = q.avT || {}; if (a.t) logTreino(q); if (a.s && !q.saved){ q.autoSal = true; renderPlay(); autoCaderno(q); } else renderPlay();
  }
  function avProxRev(){ const q = batch(); reviewing = q.length ? {id:q[0].id, it:q[0], picked:null, revealed:false, startedAt:Date.now()} : null; renderReview(); renderStats(); }
  async function avRevisao(m, tx){
    const r = reviewing, it = r.it; r.avA = "";
    if (r.mode === "espelho" && r.mq && r.mq.par !== "original"){   // só o espelho sai; a revisão do erro continua com outra questão
      const mq = r.mq, id = avId(mq); avGrava(id, m, tx, avRef(mq)); mq.av = m; persistMirror(mq, {av:m});
      if (r.revealed && !r.pratica && r.acertou === false){   // o erro não valeu: a revisão volta a como estava antes da resposta
        const a = {etapa:it.etapa || 0, dominada:!!it.dominada, proxima_revisao:it.proxima_revisao || today(), historico:it.historico || [], reincidente:!!it.reincidente, certeza:!!it.certeza};
        try { await db.collection("erros").doc(it.id).update(a); } catch(x){ handleWriteError(x); } if (reviewing !== r) return;
      }
      delete mirrors[r.id]; Object.assign(r, {mq:null, pre:null, picked:null, revealed:false, acertou:undefined, gd:null, gr:[], gui:false, chute:false, showAll:false, showOrig:false, startedAt:Date.now()}); renderReview();
      hlAviso("Avisada. A revisão segue com outra questão.", [["Desfazer", () => avTira(id)]]); return;
    }
    const id = "err:" + it.id, antes = it.fora_edital || "", v = m === "e" ? "fora do edital, avisada por você" : `avisada: ${AV_M[m].toLowerCase()}${tx ? " (" + tx + ")" : ""}`;
    try { await db.collection("erros").doc(it.id).update({fora_edital:v}); } catch(x){ handleWriteError(x); return; }
    avGrava(id, m, tx); it.fora_edital = v; delete mirrors[it.id]; avProxRev();
    hlAviso("Avisada: saiu da revisão e continua guardada no Caderno.", [["Desfazer", () => avDevolve(id, antes)]]);
  }
  async function avDevolve(id, antes){   // tira o aviso, de qualquer lugar
    if (id.startsWith("err:")){ const k = id.slice(4), it = items.find(x => x.id === k); try { await db.collection("erros").doc(k).update({fora_edital:antes || ""}); } catch(x){ handleWriteError(x); return; } if (it) it.fora_edital = antes || ""; }
    avTira(id); if (id.startsWith("err:")){ if (!reviewing || !reviewing.revealed) avProxRev(); }
  }
  function avTeste(m, tx){
    const f = folha, i = f.pos, it = f.qs[i], id = it.q.id, qa = est.qa[id]; if (it.resp) delete est.qa[id]; avGrava(id, m, tx); it.avA = ""; f.qs.splice(i, 1); folhaRender();
    hlAviso("Avisada: ela saiu e não conta no resultado.", [["Desfazer", () => { if (qa && it.resp) est.qa[id] = qa; avTira(id); if (folha === f){ f.qs.splice(i, 0, it); f.pos = i; folhaRender(); } }]]);
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-av]"); if (!b) return; const id = b.closest("#g-play") ? "g-play" : b.closest("#review") ? "review" : "teste", d = avDe(id), k = b.dataset.av; if (!d) return; e.preventDefault(); e.stopPropagation();
    if (k === "volta"){ avVolta(); return; }
    const painel = a => { d.o.avA = a; avPoe(id); const n = avBox(id).querySelector(a ? ".av-p input,.av-p button" : ".av-b"); if (n) n.focus({preventScroll:true}); };
    if (k === "m"){ painel(d.o.avA ? "" : "m"); return; } if (k === "x"){ painel(""); return; }
    if (/^[gdo]$/.test(k) && d.o.avA === "m"){ painel(k); return; }   // gabarito: a regra antes; outro: uma linha de texto
    const m = k === "vai" ? d.o.avA : k, tx = k === "vai" && m === "o" ? (avBox(id).querySelector("[data-av-tx]") || {}).value || "" : ""; if (!AV_M[m]) return;
    if (m === "o" && tx.trim().length < 3){ toast("Escreva em poucas palavras o que há de errado."); avBox(id).querySelector("[data-av-tx]").focus(); return; }
    (id === "g-play" ? avTreino : id === "review" ? avRevisao : avTeste)(m, tx);
  }, true);
  document.addEventListener("keydown", e => { const t = e.target; if (!t.closest || !t.closest(".av-p")) return; if (e.key === "Enter" && t.hasAttribute("data-av-tx")){ e.preventDefault(); t.closest(".av-p").querySelector('[data-av="vai"]').click(); } else if (e.key === "Escape"){ e.stopPropagation(); t.closest(".av-p").querySelector('[data-av="x"]') ? t.closest(".av-p").querySelector('[data-av="x"]').click() : avBox(t.closest("#g-play") ? "g-play" : t.closest("#review") ? "review" : "teste").querySelector(".av-b").click(); } }, true);
  const rpAv0 = renderPlay0; renderPlay0 = function(){ const o = rpAv0.apply(this, arguments); try { avPoe("g-play"); } catch(_){} return o; };
  const rrAv0 = renderReview0; renderReview0 = function(){ const o = rrAv0.apply(this, arguments); try { avPoe("review"); } catch(_){} return o; };
  const trAv0 = testeRender; testeRender = function(){ const o = trAv0.apply(this, arguments); try { avPoe("teste"); } catch(_){} return o; };

  // ---------- a lista, em Anotações e questões guardadas ----------
  function avLista(){   // [[id, motivo, texto, começo da questão]]
    return Object.entries(est.af || {}).filter(([k]) => k.startsWith("av.")).sort((a, b) => a[1][1] < b[1][1] ? 1 : -1).map(([k, v]) => {
      const id = k.slice(3), q = avDoBanco(id), it = id.startsWith("err:") && items.find(x => x.id === id.slice(4)), t = q ? q.e.split("\n\n").pop() : it ? it.enunciado : v[4] ? String(v[4]).split(" | ")[1] || "" : /^est/.test(id) ? "Questão das aulas do Estratégia" : "Questão que saiu do banco";
      return [id, AV_M[v[2]] || "", v[3] || "", String(t || "").replace(/\s+/g, " ").trim()]; });
  }
  function avListaHtml(){ const L = avLista(); return L.length ? `<section><h4>Questões que você avisou</h4><ul class="nt-l">${L.slice(0, 60).map(x => `<li><b>${esc(x[1])}${x[2] ? ": " + esc(x[2]) : ""}</b><p>${esc(clip(x[3], 170))}</p><button type="button" class="lnk" data-ntl="avisada" data-k="${esc(x[0])}">Trazer de volta</button></li>`).join("")}</ul></section>` : ""; }
  if (window.__SEED) window.__av = {id:avId, avId, avLista, avAplica, avResumo, af:() => est.af, run:() => run, rev:() => reviewing, arq:id => (avDoBanco(id) || {}).arq || "", folha:() => folha};   // só no teste
