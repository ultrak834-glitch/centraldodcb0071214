  // ---------- 25/12/2026 (v472): Faixa de opções (Word e Excel) ----------
  // A tarefa pede um resultado; quem estuda abre a guia e toca no recurso, como no programa. Vale de primeira quando a 1ª guia aberta e o recurso estão certos.
  // Recursos de GU (mod_guia.js), na configuração padrão. Agenda em est.af, chave "fai.<w ou e>-<recurso>": o nome do recurso é a chave, então nunca muda.
  const FX_N = 8, FX_AP = {w:"Word", e:"Excel"}, FX_G = {w:["Página Inicial", "Inserir", "Design", "Layout", "Referências", "Correspondências", "Revisão", "Exibir"], e:["Página Inicial", "Inserir", "Layout da Página", "Fórmulas", "Dados", "Revisão", "Exibir"]};
  const FX = Object.entries(FX_AP).flatMap(([a, n]) => GU[n].map(x => ({k:a + "-" + pmSem(x[0]).replace(/[^a-z0-9]+/g, ""), a, n:x[0], g:x[1], s:x[2]})));
  const fxVence = () => { const T = today(); return Object.entries(est.af || {}).filter(([k, v]) => k.startsWith("fai.") && v[0] < 9 && v[1] <= T).map(([k]) => FX.find(x => "fai." + x.k === k)).filter(Boolean); };
  function faixaAbre(a, so){
    const T = today(), ve = fxVence(), m = est.af || {}, L = so ? shuffle(ve.slice()).slice(0, FX_N) : FX.filter(x => !a || x.a === a).map(x => { const s = m["fai." + x.k]; return [x, (ve.includes(x) ? 100 : !s ? 10 : s[1] > T ? 0 : 5) + Math.random() * 8]; }).sort((x, y) => y[1] - x[1]).slice(0, FX_N).map(x => x[0]);
    folhaAbrir({tipo:"faixa", a:a || "", fila:L.map(x => ({x})), total:L.length, pos:0, g:"", g1:"", r:"", ok:0, no:[]});
  }
  function fxResponde(n){
    const p = folha, o = p.fila[p.pos]; if (!o || p.r) return; p.r = n; const c = o.certo = n === o.x.n && p.g1 === o.x.g;
    if (!o.volta){ if (c) p.ok++; else { p.no.push(o.x); p.fila.push({x:o.x, volta:true}); }
      if (estLoaded && !readOnly){ const m = est.af ||= {}, k = "fai." + o.x.k, s = m[k]; if (!c) m[k] = [0, pmDias(1)]; else if (!s) m[k] = [9, pmDias(30)]; else if (s[1] <= today()){ const q = s[0] + 1; m[k] = q >= CA_D.length ? [9, pmDias(30)] : [q, pmDias(CA_D[q])]; } estSalvar(); } }
    p.manter = false; folhaRender(); const b = document.querySelector("#sheet-body [data-fx-px]"); if (b) b.focus({preventScroll:true});
  }
  function fxRender(t, b){
    const p = folha, o = p.fila[p.pos]; t.textContent = "Faixa de opções" + (p.a ? ": " + FX_AP[p.a] : "");
    if (!o){ b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.total} de primeira</strong><p>${p.total ? p.no.length ? "Os que você errou voltam amanhã." : "Guia e recurso certos em todos." : "Nada para hoje."}</p>${p.no.length ? `<h4>Onde fica</h4><ul>${p.no.map(x => `<li><b>${esc(x.g)}, ${esc(x.n)}</b><span>${esc(FX_AP[x.a])}: ${esc(x.s)}</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-faixa="${p.a}">Mais ${FX_N}</button><button type="button" class="btn" data-faixa="w">Só Word</button><button type="button" class="btn" data-faixa="e">Só Excel</button></div></div>`; return; }
    const x = o.x, v = p.r, da = FX.filter(y => y.a === x.a && y.g === p.g), er = v && !o.certo, vizinhos = g => FX.filter(y => y.a === x.a && y.g === g).slice(0, 4).map(y => y.n).join(", ");
    b.innerHTML = `<div class="pm tk fx"><div class="pm-cab"><span>${o.volta ? "de novo · " : ""}${FX_AP[x.a]}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="fx-q">Você precisa ${esc(x.s)}.</p>
      <div class="fx-w"><div class="fx-g" role="tablist" aria-label="Guias do ${FX_AP[x.a]}">${FX_G[x.a].map(g => `<button type="button" role="tab" data-fx-g="${esc(g)}" aria-selected="${p.g === g}" class="${v && g === x.g ? "certa" : ""}">${esc(g)}</button>`).join("")}</div>
      <div class="fx-r">${p.g ? da.map(y => `<button type="button" data-fx-r="${esc(y.n)}" ${v ? "disabled" : ""} class="${v ? y.n === x.n ? "certa" : y.n === v ? "errada" : "" : ""}">${esc(y.n)}</button>`).join("") : `<span>Abra a guia em que o recurso fica.</span>`}</div></div>
      ${v ? `<div class="pm-pq ${er ? "ruim" : ""}" role="status"><b>${er ? `Guia ${esc(x.g)}, ${esc(x.n)}.` : "Isso."}</b> ${er ? v !== x.n ? `${esc(v)} serve para ${esc((FX.find(y => y.a === x.a && y.n === v) || {}).s || "")}.` : `O recurso está certo, mas você abriu ${esc(p.g1)} primeiro. Lá ficam: ${esc(vizinhos(p.g1))}.` : `${esc(x.g)} também guarda: ${esc(FX.filter(y => y.a === x.a && y.g === x.g && y !== x).slice(0, 3).map(y => y.n).join(", "))}.`}</div><button type="button" class="btn big primary" data-fx-px>${p.pos + 1 < p.fila.length ? "Próximo" : "Ver resultado"}</button>` : p.g ? `<p class="hint">Não está aqui? Abra outra guia.</p>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "faixa") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    if (d.fxG){ p.g = d.fxG; if (!p.r) p.g1 = p.g1 || d.fxG; p.manter = true; folhaRender(); const x = document.querySelector(`#sheet-body [data-fx-g="${d.fxG}"]`); if (x) x.focus({preventScroll:true}); }
    else if (d.fxR) fxResponde(d.fxR); else if (d.fxPx != null){ p.pos++; p.g = p.g1 = p.r = ""; folhaRender(); } });
  const fxLink = it => { if (!it || !/inform|tecnolog/i.test(it.disciplina || it.disc || "")) return ""; const s = [it.assunto, it.regra].join(" "); if (!/\bguia\b|faixa de op|grupo (?:fonte|par[áa]grafo)|\baba (?:inserir|layout|revis|exibir|refer|dados)/i.test(s)) return ""; return `<button type="button" class="btn sm" data-faixa="${/excel|planilha/i.test(s) ? "e" : /word|texto/i.test(s) ? "w" : ""}">▭ Faixa de opções</button>`; };
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-faixa]"); if (x){ e.preventDefault(); faixaAbre(x.dataset.faixa); } });
  if (window.__SEED) window.__fx = {FX, FX_G, fxLink, f:() => folha, est:() => est.af};
