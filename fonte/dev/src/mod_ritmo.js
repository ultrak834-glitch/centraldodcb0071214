  // ---------- 24/12/2026 (v435): Ritmo da prova. O tempo de cada questão do Treino, somado por disciplina, vira o relógio da prova ----------
  // est.rt = {concurso: {disciplina: [questões, segundos]}}; de 60 em diante a conta cai pela metade, para valer o ritmo de agora.
  // Treino comum: conta com a questão à vista e sem resposta (o simulado já contava). Fora: menos de 3 s, mais de 10 min e repescagem.
  const RT_MIN = 10, RT_MAX = 600, rtSeg = s => s < 60 ? `${Math.round(s)} s` : `${Math.floor(Math.round(s) / 60)} min${Math.round(s) % 60 ? ` ${Math.round(s) % 60} s` : ""}`;
  const rtTeto = c => ensN(c) ? ensMin(c) * 60 / ensN(c) : 0;
  setInterval(() => { const r = run, q = r && r.qs[r.idx]; if (!q || r.cfg.mode === "sim" || r.finished || q.picked || document.hidden || $("view-gerador").hidden || folha || (typeof altAtivo === "function" && altAtivo())) return; q.time = (q.time || 0) + 1; }, 1000);
  const ltRt0 = logTreino; logTreino = async function(q){
    try { const s = q.time || 0, c = run.cfg.conc; if (!q.rep && !q.rtOk && s >= 3 && s <= RT_MAX && (EDITAL[c] || {})[q.disc]){ q.rtOk = true; const o = (est.rt || (est.rt = {}))[c] || (est.rt[c] = {}), a = o[q.disc] || [0, 0]; a[0]++; a[1] += s; o[q.disc] = a[0] >= 60 ? [30, Math.round(a[1] * 30 / a[0])] : a; estSalvar(); rtPainel(); } } catch(_){}
    return ltRt0.apply(this, arguments);
  };
  // projeção: a média de cada disciplina × as questões dela no edital; disciplina com menos de 3 medidas usa a média geral
  function rtConta(c){
    const o = ((est && est.rt) || {})[c] || {}, ed = EDITAL[c] || {}, l = Object.keys(ed).filter(d => ed[d]), n = l.reduce((s, d) => s + (o[d] ? o[d][0] : 0), 0); if (n < RT_MIN) return {n};
    const med = l.reduce((s, d) => s + (o[d] ? o[d][1] : 0), 0) / n, ls = l.map(d => { const a = o[d] && o[d][0] >= 3 ? o[d][1] / o[d][0] : 0; return {d, q:ed[d], m:a || med, est:!a, t:(a || med) * ed[d]}; });
    return {n, med, l:ls, tot:ls.reduce((s, x) => s + x.t, 0), lim:ensMin(c) * 60, teto:rtTeto(c)};
  }
  function rtPainel(){
    const pai = $("ens-pn"); let el = $("rt-pn"); const c = alvo(), k = pai && estLoaded ? rtConta(c) : {}; if (!k.l){ if (el) el.remove(); return; }
    if (!el){ el = document.createElement("section"); el.id = "rt-pn"; el.className = "panel"; } if (pai.nextElementSibling !== el) pai.after(el);
    const h = s => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? " " + String(m % 60).padStart(2, "0") : ""}`; }, sob = k.lim - k.tot; let ac = 0;
    const pior = k.l.filter(x => !x.est && x.m > k.teto).sort((a, b) => (b.m - k.teto) * b.q - (a.m - k.teto) * a.q)[0];
    el.innerHTML = `<div class="panel-head"><div><h2>Ritmo da prova</h2><p class="hint">Medido nas suas últimas questões do Treino (${k.n}).</p></div></div>
      <p class="rtm-f ${sob < 0 ? "at" : ""}"><b>${h(k.tot)}</b> para as ${ensN(c)} questões, no seu ritmo de hoje. ${sob >= 60 ? `Sobram ${h(sob)} para conferir e passar o gabarito.` : sob > -60 ? "É o tempo exato da prova." : `Passa ${h(-sob)} do tempo.`}</p>
      ${pior ? `<p class="rtm-p">Onde cortar: <b>${esc(pior.d)}</b>, ${rtSeg(pior.m)} por questão. Passou de ${rtSeg(Math.ceil(k.teto / 30) * 30)}, marque a mais provável, sinalize e siga.</p>` : ""}
      <details class="eco-det"><summary><span class="eco-st"><b>Relógio da prova</b><small class="hint">em que minuto terminar cada disciplina</small></span><span class="eco-ab" aria-hidden="true"></span></summary><div class="rtm-t">${ensBlocosL(c, k.l).map(x => { ac += x.t; return `<div><span>${esc(x.d)}<small>${x.q} × ${x.est ? "≈ " : ""}${rtSeg(x.m)}</small></span><b>${h(ac)}</b></div>`; }).join("")}</div>${k.l.some(x => x.est) ? `<p class="hint">≈ disciplina com menos de 3 questões medidas: entra a sua média geral.</p>` : ""}</details>`;
  }
  const ensBlocosL = (c, l) => { const bs = ensBlocos(c) || [], bi = d => { const i = bs.findIndex(b => b.discs.includes(d)); return i < 0 ? 99 : i; }; return l.slice().sort((a, b) => bi(a.d) - bi(b.d)); };
  const epRt0 = ensPainel; ensPainel = function(){ const o = epRt0.apply(this, arguments); try { rtPainel(); } catch(_){} return o; };
  // no resultado do treino: a média e as que passaram do teto
  const rpRt0 = renderPlay0; renderPlay0 = function(){
    const o = rpRt0.apply(this, arguments), r = run; try {
      const fim = r && r.cfg.mode !== "sim" && G.mode !== "red" && !(typeof altAtivo === "function" && altAtivo()) && document.querySelector("#g-play>.result"); if (!fim || fim.querySelector(".rtm-r")) return o;
      const l = r.qs.map((q, i) => [q, i + 1]).filter(([q]) => q.picked && !q.rep && q.time >= 3 && q.time <= RT_MAX), t = rtTeto(r.cfg.conc); if (l.length < 3 || !t) return o;
      const m = l.reduce((s, [q]) => s + q.time, 0) / l.length, dem = l.filter(([q]) => q.time > t), p = document.createElement("p"); p.className = "hint rtm-r";
      p.innerHTML = `Ritmo: <b>${rtSeg(m)}</b> por questão; a prova dá ${rtSeg(t)}.${dem.length ? ` Passou do tempo na${dem.length > 1 ? "s" : ""} ${dem.slice(0, 5).map(x => x[1]).join(", ")}.` : ""}`;
      const at = fim.querySelector(".tr-ver, .sim-ver"); at ? at.after(p) : fim.prepend(p);
    } catch(_){} return o; };
