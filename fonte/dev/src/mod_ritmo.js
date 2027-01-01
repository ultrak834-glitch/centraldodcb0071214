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
  // ---------- 01/01/2027 (v723): para onde o tempo do simulado foi: por matéria, e se a questão demorada virou ponto ----------
  // est.af["tr.t"] = [9, data, demoradas, certas entre elas, as outras, certas entre elas], somado a cada simulado com 10 respostas ou mais. Passo 9 nunca vence.
  const rtT = r => r.cfg.ens || r.cfg.mix ? rtTeto(r.cfg.conc) || 180 : budget(r) / r.plan.length, rtCerta = q => q.picked === q.gabarito;
  const rtLista = r => r.qs.map((q, i) => ({q, i})).filter(({q}) => q && q.picked && !q.rep && !q.av && !anulada(q) && q.time > 0);
  function rtSoma(r){ const T = rtT(r), l = rtLista(r), a = l.filter(x => x.q.time > T), b = l.filter(x => x.q.time <= T), c = x => x.filter(({q}) => rtCerta(q)).length; return [a.length, c(a), b.length, c(b)]; }
  const fsRt0 = finishSim; finishSim = function(){
    const r = run; try { if (r && !r.finished && r.cfg.mode === "sim" && !r.rtS && rtLista(r).length >= 10 && estLoaded && !readOnly){ r.rtS = rtSoma(r); const a = (est.af ||= {})["tr.t"] || [9, "", 0, 0, 0, 0]; est.af["tr.t"] = [9, today(), ...r.rtS.map((n, i) => a[i + 2] + n)]; estSalvar(); } } catch(_){}
    return fsRt0.apply(this, arguments);
  };
  function rtSim(r){
    const T = rtT(r), l = rtLista(r); if (l.length < 5 || !T) return "";
    const by = new Map(); l.forEach(({q}) => { const a = by.get(q.disc) || by.set(q.disc, [0, 0, 0]).get(q.disc); a[0]++; a[1] += q.time; if (rtCerta(q)) a[2]++; });
    const L = [...by].map(([d, [n, s, ok]]) => ({d, n, s, ok, m:s / n})).sort((a, b) => b.m - a.m), [dn, dk] = rtSoma(r), bt = x => `<button type="button" class="chip" data-gjump="${x.i}" aria-label="Abrir a questão ${x.i + 1}">${x.i + 1}</button>`, fila = (t, v) => v.length ? `<div class="rtm-q"><span>${t}</span>${v.slice(0, 12).map(bt).join("")}</div>` : "";
    const rap = l.filter(({q}) => q.time < Math.min(30, T / 4) && !rtCerta(q)), dem = l.filter(({q}) => q.time > T && !rtCerta(q)).sort((a, b) => b.q.time - a.q.time);
    return `<details class="eco-det rtm-s"${dn || rap.length ? " open" : ""}><summary><span class="eco-st"><b>Tempo por matéria</b><small class="hint">a prova dá ${rtSeg(T)} por questão</small></span><span class="eco-ab" aria-hidden="true"></span></summary>
      ${dn ? `<p class="rtm-p">${dn > 1 ? `Em ${dn} questões você passou de ${rtSeg(T)} e acertou ${dk || "nenhuma"}.` : `Em 1 questão você passou de ${rtSeg(T)} e ${dk ? "acertou" : "errou"}.`} ${dk / dn < .6 ? "Na prova, passou disso: marque a mais provável, sinalize e volte no fim." : "O tempo a mais virou ponto. Se sobrar folga no fim, continue assim."}</p>` : ""}
      ${fila("Demoradas e erradas", dem)}${rap.length ? fila("Rápidas e erradas", rap) + `<p class="hint">Menos de ${rtSeg(Math.min(30, T / 4))} cada uma. Releia o comando antes de marcar.</p>` : ""}
      <div class="rtm-t">${L.map(x => `<div${x.m > T ? ' class="at"' : ""}><span>${esc(x.d)}<small>${x.n} ${x.n > 1 ? "questões" : "questão"}, ${x.ok} ${x.ok === 1 ? "certa" : "certas"}</small></span><b>${rtSeg(x.m)}<small>por questão</small></b></div>`).join("")}</div></details>`;
  }
  const rpRt1 = renderPlay0; renderPlay0 = function(){
    const o = rpRt1.apply(this, arguments), r = run; try { const fim = r && r.cfg.mode === "sim" && r.finished && !r.pvPede && G.mode !== "red" && !(typeof altAtivo === "function" && altAtivo()) && document.querySelector("#g-play>.result"); if (!fim || fim.querySelector(".rtm-s")) return o;
      const at = fim.querySelector(".sim-disc"), h = rtSim(r); if (at && h) at.insertAdjacentHTML("afterend", h); } catch(_){} return o; };
  // Método, Seus números: o que aconteceu com as questões que passaram do tempo
  function rtNumeros(){
    const a = ((est && est.af) || {})["tr.t"]; if (!a || a[2] < 8 || a[4] < 8) return ""; const p = Math.round(a[3] / a[2] * 100), q = Math.round(a[5] / a[4] * 100);
    return `<p class="met-f"><b>Nos simulados, quando a questão passa do tempo, você acerta ${p}%.</b> Nas outras, ${q}%. ${p < q - 9 ? "Passou do tempo, marque a mais provável e volte no fim." : "O tempo a mais tem virado ponto."}</p>`;
  }
  if (window.__SEED) window.__rts = {rtSim, rtSoma, rtNumeros, rtT, run:() => run, af:() => est.af, pinta:() => renderPlay()};   // só no teste
