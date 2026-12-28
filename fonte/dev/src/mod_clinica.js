  // ---------- 24/12/2026 (v432): Clínica do reincidente. Um assunto por vez, até acertar 3 seguidas ----------
  // Lista os assuntos do edital em que o mesmo erro volta. Aberto um, vem questão atrás de questão só dele: os próprios erros dele com as
  // alternativas em outra ordem e questões novas do assunto, alternadas. Errou, aparecem a regra e o que ele já errou ali; a sequência zera.
  // Fecha com 3 certas seguidas (ou 12 questões). Chute não conta. Não mexe em etapa nem data dos erros; as questões novas entram no placar do assunto.
  const CL_META = 3, CL_MAX = 12;
  function clLista(){
    if (!TI) tiCarregar().catch(() => {});
    return [...asTabela().values()].filter(o => o.d !== "Atualidades" && o.err.length && (o.reinc || o.err.length >= 3)).map(o => ({o, p:(o.v || .3) * (o.reinc * 2 + o.err.length)})).sort((a, b) => b.p - a.p || (a.o.k < b.o.k ? -1 : 1)).map(x => x.o);
  }
  // dia da última clínica de cada assunto, tirado do próprio registro do Treino
  const clUltima = o => treinos.reduce((m, t) => t.origem === "clinica" && t.disciplina === o.d && t.assunto === o.a && (t.criado_em || "") > m ? t.criado_em : m, "");
  function clinicaAbre(k){
    if (!k){ folhaAbrir({tipo:"clinica", k:""}); return; }
    const o = asTabela().get(k); if (!o){ toast("Este assunto não está no edital da prova da vez."); return; }
    const seus = shuffle(o.err.filter(rpDa)).sort((a, b) => isReincidente(b) - isReincidente(a));
    folhaAbrir({tipo:"clinica", k, o, seus, i:0, q:null, esc:null, seg:0, max:0, ns:0, nok:0, hist:[], r:{cfg:{mode:"assunto", conc:alvo(), disc:o.d, sel:[o.a], alts:5, banca:"VUNESP", loc:true, fx:[]}, qs:[], plan:[], idx:0}, t0:Date.now()});
    clProxima();
  }
  async function clProxima(){
    const p = folha; if (!p || p.tipo !== "clinica" || !p.k) return; p.esc = null; p.chute = false; p.q = null; folhaRender();
    let q = null; const seu = p.i % 2 === 0 && p.seus.length;   // começa por um erro dele; depois alterna com questão nova
    if (seu){ const it = p.seus.shift(); q = rpQ(it); q.it = it; q.meu = true; }
    else {
      const slot = {disc:p.o.d, assunto:p.o.a, inc:false};
      for (let t = 0; t < 4 && !q; t++){ try { q = await semIaTirar(p.r, slot); } catch(_){ q = null; }
        if (q && (!q.alternativas || !q.alternativas[q.gabarito] || p.r.qs.some(x => x.enunciado === q.enunciado && JSON.stringify(x.alternativas) === JSON.stringify(q.alternativas)))) q = null; }
      if (!q && p.seus.length){ const it = p.seus.shift(); q = rpQ(it); q.it = it; q.meu = true; }
    }
    if (folha !== p) return;
    if (!q){ p.fim = true; p.seca = true; folhaRender(); return; }
    p.i++; p.q = q; p.r.qs.push(q); p.r.idx = p.r.qs.length; folhaRender(); $("sheet-body").scrollTop = 0;
  }
  function clResp(l){
    const p = folha, q = p.q; if (!q || p.esc != null) return; p.esc = l; q.picked = l;
    const certo = l === q.gabarito; p.seg = certo ? p.seg + 1 : 0; p.max = Math.max(p.max, p.seg); p.hist.push(certo ? 1 : 0);
    if (!q.meu){ p.ns++; if (certo) p.nok++; }
    folha.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-cl-prox]"); if (b) b.focus({preventScroll:true});
  }
  function clChute(){ const p = folha; if (!p || p.chute || p.esc !== p.q.gabarito) return; p.chute = true; p.seg = 0; p.hist[p.hist.length - 1] = 2; if (!p.q.meu) p.nok--; folha.manter = true; folhaRender(); }
  async function clSegue(){
    const p = folha; if (p.seg < CL_META && p.hist.length < CL_MAX){ clProxima(); return; }
    p.fim = true; folhaRender(); $("sheet-body").scrollTop = 0;
    if (!p.ns || readOnly || !db) return;
    try { await db.collection("treinos").add({concurso:alvo(), disciplina:p.o.d, assunto:p.o.a, banca:"VUNESP", acertou:p.nok / p.ns >= .8, feitas:p.ns, acertos:p.nok, origem:"clinica", criado_em:today()}); } catch(e){ handleWriteError(e); }
  }
  // o bizu do erro; na questão nova, o que casa com a regra dela
  const clBizu = (q, it, o) => { try { return bzDoErro(it || {disciplina:o.d, assunto:o.a, regra:q.regra || "", concurso:alvo()}); } catch(_){ return null; } };
  const clPontos = p => `<div class="cl-p" role="img" aria-label="${p.seg} de ${CL_META} seguidas">${Array.from({length:CL_META}, (_, i) => `<i class="${i < p.seg ? "on" : ""}"></i>`).join("")}<span>${p.seg >= CL_META ? "3 seguidas" : `${p.seg} de ${CL_META} seguidas`}</span></div>`;
  function clRender(t, b){
    const p = folha; t.textContent = "Clínica do reincidente";
    if (!p.k){
      const L = clLista(), T = today();
      b.innerHTML = L.length ? `<div class="cl"><p class="hint">Assuntos em que o mesmo erro volta, do que mais vale ponto para o que menos vale. Um por vez, até acertar ${CL_META} seguidas.</p>
        <ol class="cl-l">${L.slice(0, p.tudo ? 99 : 8).map((o, i) => { const u = clUltima(o); return `<li><button type="button" data-clinica="${esc(o.k)}" data-disc="${esc(o.d)}"${u === T ? ' class="cl-ok"' : ""}><i>${u === T ? "✓" : i + 1}</i><span><b>${esc(o.a)}</b><small>${esc(v5Curto(o.d))} · ${o.reinc ? `${o.reinc} reincidente${o.reinc > 1 ? "s" : ""} de ` : ""}${o.err.length} erro${o.err.length > 1 ? "s" : ""}${o.n ? ` · ${Math.round(o.p * 100)}% em ${o.n}` : ""}${u ? ` · clínica ${u === T ? "hoje" : "em " + br(u)}` : ""}</small></span></button></li>`; }).join("")}</ol>${L.length > 8 && !p.tudo ? `<button type="button" class="btn ghost sm" data-cl-tudo>Mais ${L.length - 8}</button>` : ""}</div>` : `<div class="empty"><strong>Nenhum assunto reincidente</strong>Quando o mesmo assunto cair errado de novo, ele aparece aqui.</div>`;
      return;
    }
    const o = p.o;
    if (p.fim){
      const alta = p.seg >= CL_META, R = asRegras(o.err).slice(0, 3), px = clLista().find(x => x.k !== p.k && clUltima(x) !== today());
      b.innerHTML = `<div class="pm pm-fim cl"><strong>${alta ? `${CL_META} seguidas em ${p.hist.length}` : p.seca ? "Acabaram as questões prontas" : `${p.hist.filter(x => x === 1).length} de ${p.hist.length}`}</strong><p>${esc(o.a)}. ${alta ? "Firme por hoje. As datas de revisão continuam as mesmas e confirmam nos próximos dias." : "Ainda não firmou: releia as regras abaixo e volte amanhã."} Tempo: ${Math.max(1, Math.round((Date.now() - p.t0) / 60000))} min.</p><div class="cl-h" aria-hidden="true">${p.hist.map(x => `<i class="h${x}"></i>`).join("")}</div>${!alta && R.length ? `<h4>As regras que derrubam você aqui</h4><ul>${R.map(x => `<li><b>${esc(clip(x.i.gatilho || x.i.assunto, 110))}</b><span>${esc(x.i.regra)}</span></li>`).join("")}</ul>` : ""}<div class="row">${px ? `<button type="button" class="btn primary" data-clinica="${esc(px.k)}">Próximo: ${esc(clip(v5AssCurto(px.a), 34))}</button>` : ""}<button type="button" class="btn${px ? "" : " primary"}" data-cl-sai>Fechar</button></div></div>`; return;
    }
    const cab = `<div class="pm-cab"><span>${esc(v5Curto(o.d))} · ${esc(clip(v5AssCurto(o.a), 46))}</span><span>${p.hist.length + (p.esc == null ? 1 : 0)}ª</span></div>${clPontos(p)}`;
    if (!p.q){ b.innerHTML = `<div class="pm du rp cl">${cab}<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div>Escolhendo a questão…</div></div></div>`; return; }
    const q = p.q, r = p.esc != null, ok = p.esc === q.gabarito, L = Object.keys(q.alternativas), it = q.it, rg = q.regra || (it && it.regra) || "", R = r && !ok ? asRegras(o.err.filter(i => !it || i.id !== it.id)).slice(0, 2) : [], bz = r && !ok ? clBizu(q, it, o) : null;
    b.innerHTML = `<div class="pm du rp cl">${cab}<p class="hint">${q.meu ? `Erro seu${it.criado_em ? " de " + br(it.criado_em) : ""}${q.novo ? ", outra questão da mesma regra" : ", alternativas em outra ordem"}` : "Questão nova do assunto"}</p>${q.texto_base ? `<div class="cl-tx">${esc(q.texto_base)}</div>` : ""}<p class="pm-sit">${esc(q.enunciado)}</p>
      <div class="pm-op" role="group" aria-label="Alternativas">${L.map(l => `<button type="button" data-cl="${esc(l)}" class="${r ? l === q.gabarito ? "certa" : l === p.esc ? "errada" : "apaga" : ""}"${r ? " disabled" : ""}><b>${esc(l)}</b><span>${dfAlt(q.alternativas, l, r ? p.esc : "", q.gabarito, r)}${r && l === q.gabarito ? " ✓" : r && l === p.esc ? " ✗" : ""}</span></button>`).join("")}</div>
      ${r ? `${rg ? `<div class="pm-pq" role="status"><b>Regra:</b> ${esc(rg)}${it && it.gatilho ? `<br><b>Gatilho:</b> ${esc(it.gatilho)}` : ""}</div>` : ""}${bz ? `<details class="cl-bz"><summary>💡 Bizu: ${esc(bz.t || o.a)}</summary>${bzCartao(bz, {semAg:true})}</details>` : ""}${it ? artDoErro(it, !ok) : ""}${R.length ? `<div class="cl-r"><b>Você também já errou aqui</b>${R.map(x => `<span>${esc(clip(x.i.gatilho || x.i.regra, 170))}</span>`).join("")}</div>` : ""}<div class="row cl-b"><button type="button" class="btn big primary" data-cl-prox>${p.seg >= CL_META || p.hist.length >= CL_MAX ? "Ver resultado" : "Próxima"}</button>${ok && !p.chute ? `<button type="button" class="btn big" data-cl-chute>Foi chute</button>` : ""}</div>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    if (!folha || folha.tipo !== "clinica") return; const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.cl != null) clResp(x.dataset.cl); else if (x.dataset.clProx != null) clSegue(); else if (x.dataset.clChute != null) clChute(); else if (x.dataset.clSai != null) folhaFechar(); else if (x.dataset.clTudo != null){ folha.tudo = true; folha.manter = true; folhaRender(); }
  });
  document.addEventListener("keydown", e => { if (!folha || folha.tipo !== "clinica" || !folha.q || folha.esc != null || e.ctrlKey || e.metaKey || e.altKey) return; const l = /^[1-5]$/.test(e.key) ? "ABCDE"[e.key - 1] : e.key.toUpperCase(), b = /^[A-E]$/.test(l) && document.querySelector(`#sheet-body [data-cl="${l}"]`); if (b){ e.preventDefault(); b.click(); } });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-clinica]"); if (x){ e.preventDefault(); clinicaAbre(x.dataset.clinica); } });
  // no Caderno, logo abaixo do lote (junto do Duelo)
  function clBotao(){
    const box = $("lote-box"); if (!box) return; let b = $("cl-abre"); let L = []; try { L = nucLoaded ? clLista() : []; } catch(_){}
    if (!L.length){ if (b) b.remove(); return; }
    if (!b){ b = document.createElement("button"); b.id = "cl-abre"; b.type = "button"; b.className = "du-abre"; b.dataset.clinica = ""; }
    const rs = L.reduce((s, o) => s + o.reinc, 0), h = `<b>Clínica do reincidente · ${L.length} assunto${L.length > 1 ? "s" : ""}</b><span>${rs ? `${rs} erros que já voltaram. ` : ""}Um assunto por vez, até acertar ${CL_META} seguidas. Começa por ${esc(clip(v5AssCurto(L[0].a), 40))}.</span>`; if (b._h !== h) b.innerHTML = b._h = h;
    const du = $("du-abre"), antes = du && du.isConnected ? du : batch().length ? $("review") : box; if (antes.nextElementSibling !== b) antes.after(b);
  }
  if (window.__SEED) window.__cl = {banco:(d, a) => { const r = {cfg:{mode:"assunto", conc:alvo(), disc:d, sel:[a], alts:5, banca:"VUNESP", loc:true, fx:[]}, qs:[]}; let n = 0, m = 0; for (;;){ const q = bancoTirar(r, {disc:d, assunto:a, inc:false}, "repete", true); if (!q) return [n, m]; r.qs.push(q); n++; if (q.assunto === a) m++; if (n > 200) return [n, m]; } }, treinos:() => treinos.filter(t => t.origem === "clinica"), gab:() => folha.q && folha.q.gabarito, lista:() => clLista().map(o => o.a), q:() => folha.q && {e:folha.q.enunciado, meu:!!folha.q.meu}};
