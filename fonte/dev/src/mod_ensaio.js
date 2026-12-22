  // ===== 22/12/2026 (Central 5, 37ª rodada): Ensaio da prova =====
  // A prova objetiva inteira (questões, blocos e tempo do edital), sem IA: ordem por bloco, ritmo contra o relógio, "Voltar depois",
  // números do bloco atual e, no fim, comparação com o ensaio anterior. Histórico em est.en = [{d, c, ok, n, t, b:[[acertos, questões, seg]]}].
  const ENS_RED = 60, ensN = c => Object.values(EDITAL[c] || {}).reduce((a, b) => a + b, 0);
  const ensMin = c => { const p = CONC[c] || {}; return p.minObj || (p.minutos ? Math.max(60, p.minutos - ENS_RED) : ensN(c) * 3); };
  const ensBlocos = c => { const m = metaDe(c); return m ? m.blocos : null; };
  const ensTempo = m => m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`;
  function ensOrdem(plan, c){
    const bs = ensBlocos(c) || [], bi = d => { const i = bs.findIndex(b => b.discs.includes(d)); return i < 0 ? 99 : i; }, ds = [...new Set(plan.map(s => s.disc))].sort((a, b) => bi(a) - bi(b));
    return ds.flatMap(d => plan.filter(s => s.disc === d));
  }
  const ensIrmas = (c, d) => { const b = (ensBlocos(c) || []).find(b => b.discs.includes(d)); return ((b && b.discs) || Object.keys(EDITAL[c] || {})).map(x => ({d:x})); };   // sem questão pronta da disciplina: outra do mesmo bloco
  const ensLista = c => ((est && est.en) || []).filter(x => x.c === c);
  function ensComeca(){
    const c = alvo(), n = ensN(c); if (!n) return;
    G.conc = c; G.sel = new Set(); setOpt($("g-sqtd"), n); $("g-cum").checked = false; $("g-banco").checked = true; setMode("sim"); setTab("gerador"); G.ens = true; startRun();
  }
  // resultado guardado uma vez, na hora de corrigir
  const fsEns0 = finishSim; finishSim = function(){
    const r = run, era = r && r.finished, o = fsEns0.apply(this, arguments);
    if (r && r.cfg.ens && !era && !r.ensOk){ const v = r.qs.filter(q => !anulada(q)); if (r.qs.filter(q => q.picked).length >= r.cfg.n * 0.5){ r.ensOk = true;
      const bs = ensBlocos(r.cfg.conc) || [{nome:"Prova", discs:Object.keys(EDITAL[r.cfg.conc] || {})}];
      est.en = (est.en || []).concat({d:today(), c:r.cfg.conc, ok:v.filter(q => q.picked === q.gabarito).length, n:v.length, t:r.elapsed, b:bs.map(b => { const l = v.filter(q => b.discs.includes(q.disc)); return [l.filter(q => q.picked === q.gabarito).length, l.length, l.reduce((s, q) => s + (q.time || 0), 0)]; })}).slice(-20);
      estSalvar(); ensPainel(); renderPlay(); } }
    return o; };
  // ---------- durante o simulado ----------
  function ensNav(){
    const r = run, nav = $("g-nav"); let bar = $("ens-bar");
    const on = r && r.cfg.mode === "sim" && r.plan.length >= 30 && !nav.hidden, bs = on && ensBlocos(r.cfg.conc);
    if (!on || !bs || !r.cfg.ens){ if (bar) bar.remove(); nav.classList.remove("ens"); return; }
    if (!bar){ bar = document.createElement("div"); bar.id = "ens-bar"; nav.before(bar); }
    const at = r.idx < r.plan.length ? bs.findIndex(b => b.discs.includes(r.plan[r.idx].disc)) : -1; nav.classList.add("ens");
    nav.querySelectorAll("[data-gjump]").forEach(b => { const i = +b.dataset.gjump, q = r.qs[i]; b.hidden = at >= 0 && !bs[at].discs.includes(r.plan[i].disc); b.classList.toggle("mk", !!(q && q.mk && !r.finished)); if (q && q.mk && !r.finished) b.setAttribute("aria-label", b.getAttribute("aria-label") + ", marcada para voltar"); });
    bar.innerHTML = `<div class="ens-bl">${bs.map((b, i) => { const ix = r.plan.map((s, j) => b.discs.includes(s.disc) ? j : -1).filter(j => j >= 0); if (!ix.length) return ""; const f = ix.filter(j => r.qs[j] && r.qs[j].picked).length, ok = ix.filter(j => r.qs[j] && r.qs[j].picked === r.qs[j].gabarito).length, ir = ix.find(j => r.qs[j] && (r.finished ? r.qs[j].picked !== r.qs[j].gabarito : !r.qs[j].picked)) ?? ix[0];
      return `<button type="button" class="${i === at ? "on" : ""}" data-ensb="${ir}" ${r.qs[ir] ? "" : "disabled"}><b>${esc(b.nome)}</b><span>${r.finished ? ok : f}/${ix.length}</span></button>`; }).join("")}</div><div class="ens-rt" id="ens-rt">${ensRitmo(r)}</div>`;
  }
  function ensRitmo(r){
    if (r.finished) return ""; const f = r.qs.filter(q => q.picked).length, mk = r.qs.map((q, i) => q.mk ? i : -1).filter(i => i >= 0), dif = Math.round((f * budget(r) / r.plan.length - r.elapsed) / 60);
    return `<span class="${dif < -2 ? "at" : ""}">${f < 3 ? "Ritmo aparece depois da 3ª resposta" : dif < -2 ? `${-dif} min atrás do ritmo` : dif > 2 ? `${dif} min de folga` : "No ritmo da prova"}</span>${mk.length ? `<button type="button" class="chip" data-ensb="${mk.find(i => i > r.idx) ?? mk[0]}">⚑ ${mk.length} para voltar</button>` : ""}`;
  }
  const rnEns0 = renderNav; renderNav = function(){ const o = rnEns0.apply(this, arguments); try { ensNav(); } catch(_){} return o; };
  setInterval(() => { const r = run, el = $("ens-rt"); if (el && r && r.cfg.ens && !r.finished && !document.hidden && r.elapsed % 30 === 0) el.innerHTML = ensRitmo(r); }, 1000);
  const rpEns0 = renderPlay0; renderPlay0 = function(){
    const o = rpEns0.apply(this, arguments), r = run; if (!r || r.cfg.mode !== "sim" || G.mode === "red" || (typeof altAtivo === "function" && altAtivo())) return o;
    try {
      const q = r.qs[r.idx], fim = document.querySelector("#g-play>.result");
      const mt = document.querySelector("#g-play>.meta"); if (q && !r.finished && mt){ const b = document.createElement("button"); b.type = "button"; b.className = "chip ens-mk"; b.dataset.ensmk = ""; b.setAttribute("aria-pressed", String(!!q.mk)); b.textContent = q.mk ? "⚑ Marcada" : "⚐ Marcar"; mt.appendChild(b); }
      const mk = r.qs.map((x, i) => x.mk ? i : -1).filter(i => i >= 0), bx = r.confirmEnd && document.querySelector("#g-play [data-gendok]"); if (mk.length && bx) bx.insertAdjacentHTML("beforebegin", `<button class="btn" type="button" data-ensb="${mk[0]}">${mk.length > 1 ? `Voltar às ${mk.length} marcadas` : "Voltar à marcada"}</button>`);
      if (fim && r.cfg.ens && r.finished){ const l = ensLista(r.cfg.conc), a = l[l.length - 1], p = l[l.length - 2], cta = fim.querySelector(".sim-blocos") || fim.querySelector(".sim-ver");
        if (cta && r.ensOk && a) cta.insertAdjacentHTML("afterend", `<div class="ens-fim"><b>${p ? `${a.ok - p.ok > 0 ? "+" : ""}${a.ok - p.ok} em relação ao ensaio de ${br(p.d)}` : "Primeiro ensaio guardado: o próximo já sai comparado"}</b><span class="hint">${(ensBlocos(r.cfg.conc) || []).map((b, i) => a.b[i] && a.b[i][1] ? `${esc(b.nome)}: ${Math.round(a.b[i][2] / 60)} min${p && p.b[i] ? `, ${a.b[i][0] - p.b[i][0] > 0 ? "+" : ""}${a.b[i][0] - p.b[i][0]}` : ""}` : "").filter(Boolean).join(" · ")}</span><button type="button" class="btn" data-ensred>Agora a redação, em ${ENS_RED} min</button></div>`); }
    } catch(_){} return o; };
  // ---------- painel na aba Provas ----------
  function ensPainel(){
    const c = alvo(), n = ensN(c), v = $("view-provas"); let el = $("ens-pn"); if (!v || !n){ if (el) el.remove(); return; }
    if (!el){ el = document.createElement("section"); el.id = "ens-pn"; el.className = "panel"; const p = $("pv-novo").closest(".panel"); p.after(el); }
    const l = ensLista(c), bs = ensBlocos(c) || [], m = metaDe(c), meta = m ? metaQ(n, m.pct) : 0;
    el.innerHTML = `<div class="panel-head"><div><h2>Ensaio da prova</h2><p class="hint">${n} questões em ${ensTempo(ensMin(c))}, por bloco, como no edital${(CONC[c] || {}).minutos && !CONC[c].minObj ? `; sobra ${ENS_RED / 60} h para a redação` : ""}. Dá para parar e continuar depois.</p></div></div><button type="button" class="btn primary" data-ensgo>${l.length ? "Fazer outro ensaio" : "Começar o ensaio"}</button>`
      + (l.length ? `<div class="ens-h">${l.slice(-6).reverse().map(x => `<div class="ens-l"><span>${br(x.d)}</span><b>${x.ok}/${x.n}</b><div class="ens-bs">${bs.map((b, i) => { const y = x.b[i]; if (!y || !y[1]) return ""; const q = qBloco(c, b), cod = b.min && y[0] / y[1] < b.min / q ? "elim" : y[0] / y[1] >= b.meta / q - 1e-9 ? "meta" : "abaixo"; return `<span class="${cod}" title="${esc(b.nome)}">${esc(b.nome)} ${y[0]}/${y[1]}</span>`; }).join("")}</div></div>`).join("")}</div>${meta ? `<p class="hint">Meta: ${meta} de ${n}.</p>` : ""}` : "");
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-ensb],[data-ensmk],[data-ensgo],[data-ensred]"); if (!b) return; const d = b.dataset;
    if (d.ensb != null) jump(+d.ensb);
    else if (d.ensmk != null){ const q = run && run.qs[run.idx]; if (q){ q.mk = !q.mk; renderPlay(); } }
    else if (d.ensred != null){ setMode("red"); const t = $("g-form") || $("gen-play"); t.scrollIntoView({block:"start"}); }
    else ensComeca();
  });
  const stEns0 = setTab; setTab = function(t){ const o = stEns0.apply(this, arguments); if (t === "provas") try { ensPainel(); } catch(_){} return o; };
