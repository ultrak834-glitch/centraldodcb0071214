  // ---------- 25/12/2026 (v497): Leitura com relógio (interpretação) ----------
  // Lê o texto uma vez, com o tempo contado; o texto some, e as perguntas vêm depois. No fim: palavras por minuto, acertos e a média das últimas leituras.
  // Usa os textos do banco com 2 ou mais questões de interpretação. Agenda em est.af, chave "lcr.<texto>"; as medidas ficam só neste aparelho ("lcr-h").
  const LCR_N = 1, LCR_Q = 3;
  const lcrBanco = () => { const d = {}; (FD ? FD.questoes : []).forEach(q => { if (q.tx && !q.arq && q.as === "int" && q.a.length === 5) (d[q.tx] ||= []).push(q); }); return Object.fromEntries(Object.entries(d).filter(([, l]) => l.length > 1 && lcrPal(lcrPartes(l[0]).tx) > 50)); };
  const lcrPartes = q => { const p = q.e.split("\n\n"); return {tx:p.slice(1, -1), en:p[p.length - 1]}; }, lcrPal = t => t.join(" ").split(/\s+/).filter(Boolean).length;
  const lcrHist = () => { try { const h = JSON.parse(lsGet("lcr-h") || "[]"); return Array.isArray(h) ? h : []; } catch(_){ return []; } };   // [[dia, palavras por minuto, acertos, perguntas], ...]
  const lcrVence = () => { const T = today(); return Object.entries(est.af || {}).filter(([k, v]) => k.startsWith("lcr.") && v[0] < 9 && v[1] <= T).map(([k]) => k.slice(4)); };
  function leituraAbre(so){
    const vai = () => { const B = lcrBanco(), T = today(), m = est.af || {}, ve = lcrVence().filter(k => B[k]), K = so ? shuffle(ve.slice()) : Object.keys(B).map(k => { const s = m["lcr." + k]; return [k, (ve.includes(k) ? 100 : !s ? 10 : s[1] > T ? 0 : 5) + Math.random() * 8]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]);
      if (!K.length){ toast("O material ainda não carregou. Tente de novo quando a internet voltar."); return; }
      const k = K[0], L = B[k], x = lcrPartes(L[0]); folhaAbrir({tipo:"lcr", k, tx:x.tx, n:lcrPal(x.tx), fila:shuffle(L.slice()).slice(0, LCR_Q), pos:-1, r:null, ok:0, no:[], t0:performance.now(), seg:0}); };
    if (FD) vai(); else fdLoad().then(vai, vai);
  }
  const lcrPpm = p => Math.round(p.n / (p.seg / 60));
  function lcrResp(l){ const p = folha, q = p.fila[p.pos]; if (!q || p.r) return; p.r = l; if (l === q.gab) p.ok++; else p.no.push(q);
    if (p.pos + 1 === p.fila.length){ const h = lcrHist(); p.ant = h.slice(-5); if (p.seg >= 5){ h.push([today(), lcrPpm(p), p.ok, p.fila.length]); lsSet("lcr-h", JSON.stringify(h.slice(-60))); }
      if (estLoaded && !readOnly){ const m = est.af ||= {}, k = "lcr." + p.k, s = m[k], bom = !p.no.length; if (!bom) m[k] = [0, pmDias(1)]; else if (!s) m[k] = [9, pmDias(30)]; else if (s[1] <= today()){ const n = s[0] + 1; m[k] = n >= CA_D.length ? [9, pmDias(30)] : [n, pmDias(CA_D[n])]; } estSalvar(); } }
    p.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-lcr-px]"); if (b) b.focus(); }
  // o conselho olha as duas medidas juntas: pressa só é problema quando derruba o acerto
  const lcrDica = (v, ok, n) => ok === n ? v < 160 ? "Você entendeu tudo e pode acelerar um pouco: leia por grupos de palavras, sem voltar a frase inteira." : "Ritmo e compreensão juntos. Mantenha essa velocidade nos textos maiores." : v > 230 ? "O texto passou rápido demais. Na próxima, pare um segundo no fim de cada parágrafo e diga para si a ideia dele." : "O ritmo está bom, mas escapou informação. Antes de sair do texto, repita em uma frase o que o autor defende.";
  function lcrRender(t, b){
    const p = folha, q = p.fila[p.pos]; t.textContent = "Leitura com relógio"; const tx = p.tx.map(l => l.split("\n").map(x => `<p>${esc(x)}</p>`).join("")).join("");
    if (p.pos < 0){ b.innerHTML = `<div class="pm tk lc"><div class="pm-cab"><span>Leia uma vez, no seu ritmo de prova</span><span>${p.n} palavras</span></div><div class="lc-t">${tx}</div><button type="button" class="btn big primary lc-ok" data-lcr-li>Terminei de ler</button><p class="hint">O texto some, e ${p.fila.length} perguntas aparecem.</p></div>`; return; }
    if (!q){ const v = lcrPpm(p), a = p.ant || [], M = i => Math.round(a.reduce((s, x) => s + (i ? 100 * x[2] / x[3] : x[1]), 0) / a.length);
      b.innerHTML = `<div class="pm pm-fim lc"><strong>${p.ok} de ${p.fila.length}, a ${v} palavras por minuto</strong><p>${Math.floor(p.seg / 60) ? Math.floor(p.seg / 60) + " min " : ""}${Math.round(p.seg % 60)} s para ${p.n} palavras. ${p.no.length ? "Este texto volta amanhã." : ""}</p>${a.length ? `<div class="lc-m"><span><b>${M(0)}</b>palavras por minuto, média ${a.length > 1 ? `das ${a.length} leituras anteriores` : "da leitura anterior"}</span><span><b>${M(1)}%</b>de acerto nelas</span></div>` : ""}<div class="pm-pq">${lcrDica(v, p.ok, p.fila.length)}</div>${p.no.length ? `<h4>O que escapou</h4><ul>${p.no.map(x => `<li><b>${esc(lcrPartes(x).en)}</b><span>${esc(x.a["ABCDE".indexOf(x.gab)])} ${esc(x.c)}</span></li>`).join("")}</ul>` : ""}<details class="lc-d"><summary>▾ Reler o texto</summary>${tx}</details><div class="row"><button type="button" class="btn primary" data-leitura>Outro texto</button></div></div>`; return; }
    const v = p.r;
    b.innerHTML = `<div class="pm tk lc"><div class="pm-cab"><span>Sem o texto, de memória</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="ev-q">${esc(lcrPartes(q).en)}</p><div class="dg-o">${q.a.map((a, i) => { const l = "ABCDE"[i]; return `<button type="button" data-lcr-r="${l}" ${v ? "disabled" : ""} class="${v ? l === q.gab ? "bom" : l === v ? "ruim" : "" : ""}">${l}) ${esc(a)}</button>`; }).join("")}</div>
      ${v ? `<div class="pm-pq ${v === q.gab ? "" : "ruim"}" role="status"><b>${v === q.gab ? "Isso:" : "Não:"}</b> ${esc(q.c)}</div><button type="button" class="btn big primary" data-lcr-px>${p.pos + 1 < p.fila.length ? "Próxima" : "Ver resultado"}</button>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "lcr") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    if (d.lcrLi != null){ p.seg = Math.max(1, (performance.now() - p.t0) / 1000); p.pos = 0; p.manter = false; folhaRender(); const x = document.querySelector("#sheet-body [data-lcr-r]"); if (x) x.focus({preventScroll:true}); }
    else if (d.lcrR) lcrResp(d.lcrR); else if (d.lcrPx != null){ p.pos++; p.r = null; p.manter = false; folhaRender(); } });
  const lcrLink = it => it && /portugu/i.test(it.disciplina || it.disc || "") && /interpreta|infer[êe]ncia|ideia central|compreens/i.test([it.assunto, it.regra].join(" ")) ? `<button type="button" class="btn sm" data-leitura>◴ Leitura com relógio</button>` : "";
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-leitura]"); if (x){ e.preventDefault(); leituraAbre(); } });
  if (window.__SEED) window.__lc = {lcrBanco, lcrDica, lcrPartes, carrega:() => fdLoad(), f:() => folha, est:() => est.af};
