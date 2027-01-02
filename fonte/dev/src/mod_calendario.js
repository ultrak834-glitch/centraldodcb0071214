  // ---------- 02/01/2027 (v729), pedido dele: calendário dos dias estudados, com a intensidade de cada dia ----------
  // No lugar do quadriculado de 12 semanas ("tantos dias em tantas semanas, abstrato"). Um mês por vez; cada dia mostra o tempo e a cor sobe com ele.
  // Tempo = nuc.hd (contado, desde 17/12/2026) ou o foco da Sessão. Dia sem tempo contado: 2 minutos por questão e por revisão, com "~" na frente.
  const CAL_NV = [60, 120, 180], CAL_NM = ["Sem estudo", "Até 1 h", "1 a 2 h", "2 a 3 h", "3 h ou mais"], CAL_MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  let calM = "", calDia = "";
  function calTudo(){
    const M = new Map(), o = d => M.get(d) || M.set(d, {min:0, q:0, ok:0, rev:0, rok:0, err:0, tq:0, tok:0, as:[], f:{}, pl:0}).get(d), dd = x => String(x || "").slice(0, 10);
    Object.entries(nuc.tp || {}).forEach(([k, r]) => (r.h || []).forEach(h => { const x = o(h[0]); x.q += +h[1] || 0; x.ok += +h[2] || 0; x.as.push([k, +h[1] || 0, +h[2] || 0]); }));
    Object.entries(nuc.ses || {}).forEach(([d, s]) => { (s.av || []).forEach(a => { const x = o(d); x.q += +a[1] || 0; x.ok += +a[2] || 0; x.as.push([a[0] + "|QConcursos", +a[1] || 0, +a[2] || 0]); }); if (+s.foco) o(d).min = +s.foco; });
    Object.entries(nuc.hd || {}).forEach(([d, h]) => { let s = 0; for (const f in h) if (+h[f] > 0){ s += +h[f]; o(d).f[f] = +h[f]; } if (s) o(d).min = Math.max(s, o(d).min); });
    treinos.forEach(t => { const d = dd(t.criado_em); if (!d) return; const x = o(d); x.tq++; if (t.acertou) x.tok++; });
    items.forEach(i => { const c = dd(i.criado_em); if (c && !i.exemplo) o(c).err++; (i.historico || []).forEach(h => { if (!h.data) return; const x = o(dd(h.data)); x.rev++; if (h.acertou) x.rok++; }); });
    for (const d in plano){ const p = plano[d] || {}; for (const ii in p.feitos || {}) o((p.em || {})[ii] || d).pl++; }
    M.forEach(x => { if (x.tq > x.q){ x.q = x.tq; x.ok = x.tok; }   // o registro da Sessão já inclui as questões do Treino: vale o maior, sem somar duas vezes
      x.est = x.min < 10 && (x.q + x.rev) * 2 > x.min; x.m = x.est ? (x.q + x.rev) * 2 : x.min; x.on = x.m >= 10 || x.q + x.rev > 0 || x.pl > 0; x.nv = !x.on ? 0 : 1 + CAL_NV.filter(v => x.m >= v).length; });
    return M;
  }
  const calH = x => !x.on ? "" : x.m < 1 ? "✓" : (x.est ? "~" : "") + (x.m < 60 ? `0h${String(Math.round(x.m)).padStart(2, "0")}` : nucFmtH(x.m));
  function calDetalhe(d, x){
    const dt = `${wdOf(d)}, ${+d.slice(8)} de ${CAL_MES[+d.slice(5, 7) - 1]}`;
    if (!x || !x.on) return `<div class="cal-d"><b>${dt}</b><p class="hint">Sem estudo registrado.</p></div>`;
    const as = new Map(); x.as.forEach(([k, q, ok]) => { const a = as.get(k) || as.set(k, [0, 0]).get(k); a[0] += q; a[1] += ok; });
    const n = [[calH(x), x.est ? "estimado" : "de estudo"], x.q && [x.q, `${x.q > 1 ? "questões" : "questão"}, ${nucPct(x.ok, x.q)} certas`], x.rev && [x.rev, `${x.rev > 1 ? "erros revistos" : "erro revisto"}, ${nucPct(x.rok, x.rev)} certos`], x.err && [x.err, x.err > 1 ? "erros novos" : "erro novo"]].filter(Boolean);
    const f = Object.entries(x.f).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc((HL_F[k] || HL_F.out)[0])} ${nucFmtH(v)}`).join(" · ");
    return `<div class="cal-d"><b>${dt}</b><dl>${n.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>${as.size ? `<ul>${[...as].map(([k, a]) => { const [di, ...r] = k.split("|"); return `<li><span><small>${esc(v5Curto(di))}</small>${esc(v5AssCurto(r.join("|")))}</span><b>${a[1]} de ${a[0]}</b></li>`; }).join("")}</ul>` : ""}${f ? `<p class="hint">${f}</p>` : ""}${x.est ? `<p class="hint">O tempo deste dia não foi contado. A conta é de 2 minutos por questão e por revisão.</p>` : ""}</div>`;
  }
  function calMiolo(T){
    const M = calTudo(), mi = [...M.keys()].filter(d => /^\d{4}-\d\d-\d\d$/.test(d) && M.get(d).on).sort()[0] || T, ma = T.slice(0, 7), m = calM && calM <= ma && calM >= mi.slice(0, 7) ? calM : ma, [y, mm] = m.split("-").map(Number), nd = new Date(Date.UTC(y, mm, 0)).getUTCDate(), dw = (new Date(Date.UTC(y, mm - 1, 1)).getUTCDay() + 6) % 7;
    const L = Array.from({length:nd}, (_, i) => `${m}-${String(i + 1).padStart(2, "0")}`), on = L.filter(d => M.get(d) && M.get(d).on), so = k => on.reduce((s, d) => s + M.get(d)[k], 0), ate = m === ma ? +T.slice(8) : nd, temEst = on.some(d => M.get(d).est);
    const ult = calDia.slice(0, 7) === m ? calDia : on[on.length - 1] || (m === ma ? T : L[0]), viz = k => { const x = new Date(Date.UTC(y, mm - 1 + k, 1)).toISOString().slice(0, 7); return x; };
    return `<div class="cal-h"><button type="button" class="btn sm ghost" data-cal-m="${viz(-1)}" aria-label="Mês anterior"${m <= mi.slice(0, 7) ? " disabled" : ""}>‹</button><h3>${CAL_MES[mm - 1]} de ${y}</h3><button type="button" class="btn sm ghost" data-cal-m="${viz(1)}" aria-label="Próximo mês"${m >= ma ? " disabled" : ""}>›</button></div>
      <p class="cal-t">${on.length ? `<b>${on.length}</b> de ${ate} ${ate > 1 ? "dias" : "dia"} com estudo · <b>${temEst ? "~" : ""}${nucFmtH(so("m"))}</b>${so("q") ? ` · <b>${so("q")}</b> questões` : ""}${so("rev") ? ` · <b>${so("rev")}</b> revisões` : ""}` : "Nenhum estudo registrado neste mês."}</p>
      <div class="cal-s" aria-hidden="true">${["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map(x => `<span>${x}</span>`).join("")}</div>
      <div class="cal-g">${"<i></i>".repeat(dw)}${L.map(d => { const x = M.get(d) || {nv:0}, fu = d > T; return `<button type="button" class="n${fu ? 0 : x.nv}${d === T ? " hj" : ""}" data-cal-d="${d}" aria-pressed="${d === ult}"${fu ? " disabled" : ""} aria-label="${+d.slice(8)} de ${CAL_MES[mm - 1]}: ${fu ? "ainda não chegou" : x.on ? `${CAL_NM[x.nv]}, ${x.q} questões, ${x.rev} revisões` : "sem estudo"}"><b>${+d.slice(8)}</b><small>${fu || !x.on ? "" : calH(x)}</small></button>`; }).join("")}</div>
      <ul class="cal-l" aria-label="Cores do calendário">${CAL_NM.slice(1).map((t, i) => `<li><i class="n${i + 1}"></i>${t}</li>`).join("")}</ul>
      ${calDetalhe(ult, M.get(ult))}`;
  }
  const calHtml = T => nucLoaded ? `<section class="cal" id="cal-est" aria-label="Calendário de estudo">${calMiolo(T)}</section>` : "";
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-cal-m],[data-cal-d]"); if (!b) return; if (b.dataset.calM){ calM = b.dataset.calM; calDia = ""; } else calDia = b.dataset.calD;
    const c = $("cal-est"); if (!c) return; c.innerHTML = calMiolo(today()); const f = c.querySelector(b.dataset.calM ? `[data-cal-m="${b.dataset.calM}"]` : `[data-cal-d="${calDia}"]`) || c.querySelector("[data-cal-m]:not(:disabled)"); if (f) f.focus({preventScroll:true});
  });
  if (window.__SEED) window.__cal = {calTudo:() => Object.fromEntries(calTudo())};
