  // ===== 22/12/2026 (Central 5, 43ª rodada): Raciocínio Lógico resolvido passo a passo =====
  // O gerador guarda, junto da questão, a resolução montada pela própria página: em cada passo entra a pista que mais prende e o quadro mostra
  // o que ainda cabe em cada casa (calculado sobre todos os arranjos possíveis, então o quadro nunca erra). Verdades e mentiras: uma hipótese por passo.
  // Tudo em dados simples (sem função), porque o treino aberto é guardado no aparelho.
  // todas = arranjos possíveis; pistas = [{t, ok}]; cel(arranjo) = o que fica em cada casa; cab = nome das casas; col = casas por linha do quadro
  function vpPistas(todas, pistas, cel, cab, extra){
    const nC = cab.length, cand = W => { const s = Array.from({length:nC}, () => new Set()); W.forEach(w => cel(w).forEach((v, i) => s[i].add(v))); return s.map(x => [...x].sort()); };
    const ini = cand(todas); let W = todas, C = ini, resta = pistas.map((p, i) => ({p, i})); const passos = [];
    while (resta.length){
      const opc = resta.map(x => { const w = W.filter(x.p.ok), c = cand(w), f = c.filter((v, i) => v.length === 1 && C[i].length > 1).length; return {x, w, c, f}; }).filter(o => o.w.length < W.length);
      if (!opc.length) break;
      const o = opc.sort((a, b) => b.f - a.f || a.w.length - b.w.length)[0];
      passos.push({t:vdCap(o.x.p.t), n:o.x.i + 1, c:o.c, k:o.c.map((v, i) => v.length === 1 && C[i].length > 1 ? 2 : v.length < C[i].length ? 1 : 0), q:o.w.length});
      W = o.w; C = o.c; resta = resta.filter(x => x !== o.x);
    }
    return W.length === 1 ? Object.assign({m:"q", cab, ini, tot:todas.length, l:passos}, extra || {}) : null;
  }
  function vpQuadro(ps, s){
    const nomes = ps.cab.map((h, i) => { const c = s.c[i], k = s.k[i]; return `<div class="vp-c${c.length === 1 ? " f" : ""}${k ? " n" : ""}"><small>${esc(h)}</small><b>${c.length === 1 ? esc(c[0]) : c.length >= ((ps.uni || [])[i] || 99) ? "?" : c.map(esc).join(" / ")}</b></div>`; });
    return `<div class="vp-q" style="--col:${ps.col || Math.min(5, ps.cab.length)}">${nomes.join("")}</div>`;
  }
  function vpLinha(ps, s, i){
    if (ps.m === "h") return `<li class="${s.ok ? "ok" : ""}"><p><b>${esc(s.t)}</b></p><p>${esc(s.r)}</p></li>`;
    if (ps.m === "s") return `<li><p><b>${esc(s.t)}</b></p>${s.r ? `<p>${esc(s.r)}</p>` : ""}</li>`;
    const fe = ps.cab.map((h, j) => s.k[j] === 2 ? `${h}: ${s.c[j][0]}` : "").filter(Boolean);
    return `<li><p><b>${i ? "" : "Comece por esta: "}${esc(s.t)}.</b></p>${vpQuadro(ps, s)}<p class="hint">${fe.length ? `Fecha ${esc(vdJunta(fe))}. ` : "Ainda não fecha nenhuma casa. "}${s.q > 1 ? `Sobram ${s.q} de ${ps.tot} arranjos.` : "Só sobra um arranjo: resolvida."}</p></li>`;
  }
  const vpVe = new Map(); let vpSeq = 0;
  function vpHtml(ps, abre){
    if (!ps || !ps.l || !ps.l.length) return ""; const id = "vp" + ++vpSeq; vpVe.set(id, {ps, n:1}); if (vpVe.size > 30) vpVe.delete(vpVe.keys().next().value);
    return `<details class="vp" id="${id}"${abre ? " open" : ""}><summary>Resolver passo a passo <span>${ps.l.length} ${ps.m === "h" ? "hipóteses" : "passos"}</span></summary><div class="vp-in">${vpDentro(id)}</div></details>`;
  }
  function vpDentro(id){
    const v = vpVe.get(id), {ps, n} = v, resta = ps.l.length - n;
    return `${ps.dica ? `<p class="hint">${esc(ps.dica)}</p>` : ""}<ol>${ps.l.slice(0, n).map((s, i) => vpLinha(ps, s, i)).join("")}</ol>${resta ? `<div class="row"><button type="button" class="btn" data-vp="mais">Próximo passo</button>${resta > 1 ? `<button type="button" class="btn ghost" data-vp="tudo">Mostrar tudo</button>` : ""}</div>` : ps.fim ? `<p><b>${esc(ps.fim)}</b></p>` : ""}`;
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-vp]"); if (!b) return; const d = b.closest(".vp"), v = d && vpVe.get(d.id); if (!v) return;
    v.n = b.dataset.vp === "tudo" ? v.ps.l.length : v.n + 1; const ant = d.querySelectorAll("li").length; d.querySelector(".vp-in").innerHTML = vpDentro(d.id);
    const li = d.querySelectorAll("li")[ant]; if (li) li.scrollIntoView({block:"nearest"}); const nb = d.querySelector("[data-vp]"); if (nb) nb.focus({preventScroll:true});
  });
  // menor conjunto de afirmações que não cabem juntas (para dizer por que a hipótese cai)
  function vpBriga(todas, l){
    for (const t of [2, 3, 4]){ const f = (ini, s) => { if (s.length === t) return todas.some(w => s.every(x => x.ok(w))) ? null : s; for (let i = ini; i < l.length; i++){ const r = f(i + 1, s.concat(l[i])); if (r) return r; } return null; }; const r = f(0, []); if (r) return r; }
    return null;
  }
  if (window.__SEED) window.__vp = {VD_G, lgQuestao, lgPassos, lgTxt, siQuant, asQuestao, vpHtml};   // só no teste
