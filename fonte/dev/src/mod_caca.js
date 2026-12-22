  // ---------- 22/12/2026 (54ª rodada): Caça ao erro. Tocar na palavra errada da frase, ou dizer que a frase está certa ----------
  // Frases de PT_PARES (mod_pt.js): o erro é a diferença entre a forma errada e a certa. Uma em cada três frases vem certa.
  // Agenda em est.ca (estado/fichas): {"tema.posição": [passo, data]}. Errou: D+1, D+3, D+7, D+15. Acertou de primeira: volta em 30 dias.
  const CA_N = 12, CA_D = [1, 3, 7, 15], CA_NOME = {crase:"crase", reg:"regência", conc:"concordância", col:"colocação pronominal", pont:"vírgula", rel:"pronome relativo", pron:"pronome oblíquo"};
  function caDif(ruim, boa){   // índices das palavras que só existem na forma errada; se só falta palavra, as vizinhas da falta
    const a = ruim.split(" "), b = boa.split(" "), n = a.length, m = b.length, D = Array.from({length:n + 1}, () => new Int16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = a[i] === b[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    const x = [], y = [], viz = []; let i = 0, j = 0; while (i < n || j < m){ if (i < n && j < m && a[i] === b[j]){ i++; j++; } else if (j >= m || i < n && D[i + 1][j] >= D[i][j + 1]) x.push(i++); else { y.push(j++); viz.push(Math.max(0, i - 1), Math.min(n - 1, i)); } }
    return {a, b, x:x.length ? x : [...new Set(viz)], y};
  }
  function caMonta(tema, so){
    const T = today(), er = {}; items.forEach(i => { if (i.dominada || !/portug/i.test(i.disciplina || "") || !naVez(i)) return; ptTemas(i.assunto).forEach(k => er[k] = (er[k] || 0) + 1); });
    const L = []; Object.keys(PT_PARES).forEach(k => { if (tema && k !== tema) return; PT_PARES[k].it.forEach((p, i) => { if (p[0].length > 150) return; const id = k + "." + i, s = (est.ca || {})[id]; if (so ? !(s && s[0] < 9 && s[1] <= T) : s && s[1] > T && !tema) return; L.push({id, k, p, s, v:(s && s[0] < 9 && s[1] <= T ? 100 : 0) + (s && s[1] > T ? -50 : 0) + Math.min(er[k] || 0, 6) + Math.random() * 6}); }); });
    const out = [], por = {}; L.sort((x, y) => y.v - x.v).forEach(x => { if (out.length < CA_N && (tema || so || (por[x.k] || 0) < 3)){ por[x.k] = (por[x.k] || 0) + 1; out.push(x); } });
    return shuffle(out).map((x, i) => { const boa = !(x.s && x.s[0] < 9) && i % 3 === 2, d = caDif(x.p[1], x.p[0]); return {id:x.id, k:x.k, p:x.p, boa, w:boa ? d.b : d.a, alvo:boa ? [] : d.x, d}; });
  }
  const caTemas = () => Object.keys(PT_PARES).filter(k => CA_NOME[k]);
  function cacaAbre(tema, so){ const t = tema && PT_PARES[tema] ? tema : "", f = caMonta(t, so); folhaAbrir({tipo:"caca", tema:t, fila:f, total:f.length, pos:0, esc:null, ok:0, no:[], t0:Date.now()}); }
  function caResp(i){   // -1 = "está certa"
    const p = folha, x = p.fila[p.pos]; if (!x || p.esc != null) return; p.esc = i; const c = i < 0 ? x.boa : x.alvo.includes(i); x.certo = c;
    if (!x.volta){ if (c) p.ok++; else { p.no.push(x); p.fila.push(Object.assign({}, x, {volta:true})); }
      if (estLoaded && !readOnly){ const m = est.ca ||= {}, s = m[x.id]; if (!c) m[x.id] = [0, pmDias(1)]; else if (!s) m[x.id] = [9, pmDias(30)]; else if (s[1] <= today()){ const n = s[0] + 1; m[x.id] = n >= CA_D.length ? [9, pmDias(30)] : [n, pmDias(CA_D[n])]; } estSalvar(); } }
    folha.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-ca-prox]"); if (b) b.focus({preventScroll:true});
  }
  function caRender(t, b){
    const p = folha; t.textContent = "Caça ao erro" + (p.tema ? ": " + CA_NOME[p.tema] : "");
    if (p.pos >= p.fila.length){ const por = {}; p.no.forEach(x => por[x.k] = (por[x.k] || 0) + 1);
      b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.total} frases</strong><p>${p.total ? `Tempo: ${Math.max(1, Math.round((Date.now() - p.t0) / 60000))} min.${p.no.length ? " As que você errou voltam amanhã." : ""}` : "Nenhuma frase para hoje."}</p>${p.no.length ? `<h4>Regras para fixar</h4><ul>${p.no.map(x => `<li><b>${esc(x.p[0])}</b><span>${esc(x.p[3] || x.p[2])}</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-ca-mais="${esc(p.tema)}">Mais 12</button>${Object.entries(por).sort((x, y) => y[1] - x[1]).slice(0, 1).map(([k]) => p.tema ? "" : `<button type="button" class="btn" data-ca-mais="${k}">Só ${CA_NOME[k]}</button>`).join("")}<button type="button" class="btn ghost" data-ca-sai>Fechar</button></div></div>`; return; }
    const x = p.fila[p.pos], r = p.esc != null, cl = i => !r ? "" : x.alvo.includes(i) ? "erro" : i === p.esc ? "toque" : "";
    const boa = x.d.b.map((w, i) => x.d.y.includes(i) ? `<b>${esc(w)}</b>` : esc(w)).join(" ");
    b.innerHTML = `<div class="pm ca"><div class="pm-cab"><span>${r ? esc(CA_NOME[x.k]) : x.volta ? "de novo" : "Toque na palavra errada"}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="ca-f">${x.w.map((w, i) => `<button type="button" data-ca="${i}" class="${cl(i)}"${r ? " disabled" : ""}>${esc(w)}</button>`).join(" ")}</p>
      ${r ? `<div class="pm-pq" role="status"><b>${x.certo ? "Isso." : x.boa ? "A frase estava certa." : p.esc < 0 ? "Havia erro." : "O erro era outro."}</b> ${x.boa ? "" : boa + "<br>"}${esc(x.p[2])}${x.p[3] ? `<br><b>Gatilho:</b> ${esc(x.p[3])}` : ""}</div><button type="button" class="btn big primary" data-ca-prox>${p.pos + 1 < p.fila.length ? "Próxima" : "Ver resultado"}</button>` : `<button type="button" class="btn big" data-ca="-1">A frase está certa</button>`}</div>`;
  }
  $("sheet-body").addEventListener("click", e => { if (!folha || folha.tipo !== "caca") return; const x = e.target.closest("button"); if (!x) return; const d = x.dataset;
    if (d.ca != null) caResp(+d.ca); else if (d.caProx != null){ folha.pos++; folha.esc = null; folhaRender(); } else if (d.caMais != null) cacaAbre(d.caMais); else if (d.caSai != null) folhaFechar(); });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-caca]"); if (x){ e.preventDefault(); cacaAbre(x.dataset.caca); } });
  if (window.__SEED) window.__ca = {caDif, get PT_PARES(){ return PT_PARES; }, fila:() => folha.fila.map(x => ({boa:x.boa, alvo:x.alvo, k:x.k, w:x.w.join(" ")})), est:() => est.ca};
