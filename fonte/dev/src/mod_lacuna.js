  // ===== 22/12/2026 (Central 5, 40ª rodada): lei em lacunas =====
  // Lei seca só dos artigos que já custaram erro: o texto oficial aparece com as palavras que a banca troca em branco (pode/deve,
  // vedado/permitido, prazo, mínimo/máximo…) e cada branco tem 2 ou 3 opções. A certa é sempre a palavra que está na lei.
  // Artigo decidido sem erro volta em D+3, D+7 e D+15; com erro, em D+1 (est.ar, junto do resto do progresso).
  const LAC_N = 5, LAC_MAX = 6, LAC_D = [1, 3, 7, 15];
  const LAC_G = [["poderá", "deverá"], ["poderão", "deverão"], ["pode", "deve"], ["podem", "devem"], ["vedado", "permitido"], ["vedada", "permitida"], ["vedados", "permitidos"], ["vedadas", "permitidas"],
    ["obrigatório", "facultativo"], ["obrigatória", "facultativa"], ["obrigatoriamente", "facultativamente"], ["salvo", "inclusive"], ["exceto", "inclusive"], ["mínimo", "máximo"], ["mínima", "máxima"], ["detenção", "reclusão"],
    ["culposo", "doloso"], ["culposa", "dolosa"], ["interrompe", "suspende"], ["interrompem", "suspendem"], ["antes", "depois"], ["anterior", "posterior"], ["anteriores", "posteriores"], ["prévia", "posterior"], ["prévio", "posterior"],
    ["superior", "inferior"], ["incondicionada", "condicionada"], ["admissível", "inadmissível"], ["lícita", "ilícita"], ["lícitas", "ilícitas"], ["sem prejuízo", "com prejuízo"], ["maioria absoluta", "maioria simples"], ["um terço", "metade", "dois terços"]];
  const LAC_POR = new Map(); LAC_G.forEach(g => g.forEach(w => { if (!LAC_POR.has(w)) LAC_POR.set(w, g); }));
  // "posterior" e "inclusive" sozinhos ficam com o primeiro par da lista; "um terço a dois terços" vira um branco por fração
  const LAC_RE = new RegExp(`(?<![\\p{L}\\d])(?:${[...LAC_POR.keys()].sort((a, b) => b.length - a.length).join("|")})(?![\\p{L}\\d])`, "giu");
  const lacCaixa = (w, mod) => /^\p{Lu}/u.test(mod) ? w.charAt(0).toUpperCase() + w.slice(1) : w;
  function lacBuracos(t){
    const out = [], re = new RegExp(PZ_RE.source, "gi"); let m;
    while ((m = re.exec(t))){
      const dig = !!m[1], n = dig ? +m[1] : PZ_POR[m[3].toLowerCase()], un = pzUn(m[4]); if (!n) continue;
      const err = shuffle(PZ_UN[un].filter(x => x !== n)).map(x => pzFmt(x, un, m[4], dig)).filter(s => s && s !== m[0]).slice(0, 2);
      if (err.length === 2) out.push({i:m.index, c:m[0], ops:shuffle([m[0]].concat(err)), pz:1});
    }
    LAC_RE.lastIndex = 0;
    while ((m = LAC_RE.exec(t))){ const g = LAC_POR.get(m[0].toLowerCase()); if (!g || out.some(o => m.index < o.i + o.c.length && o.i < m.index + m[0].length)) continue; out.push({i:m.index, c:m[0], ops:g.map(w => w === m[0].toLowerCase() ? m[0] : lacCaixa(w, m[0]))}); }
    return out.sort((a, b) => a.i - b.i);
  }
  // linhas = [{t, hit}] → no máximo LAC_MAX brancos, primeiro nos trechos que o erro cobrou
  function lacUnidade(k, sig, rot, linhas, erros){
    const L = linhas.map(x => ({t:x.t, hit:x.hit, b:/^\(…\)$/.test(x.t) ? [] : lacBuracos(x.t)})); let sobra = LAC_MAX;
    [true, false].forEach(h => L.filter(x => !!x.hit === h).forEach(x => { x.b = x.b.slice(0, sobra); sobra -= x.b.length; }));
    const bs = L.flatMap(x => x.b); return bs.length ? {k, sig, rot, L, bs, erros} : null;
  }
  const LAC_META = 12, lacQt = l => l.reduce((n, u) => n + u.bs.length, 0);   // uns 4 minutos
  const lacRot = c => `art. ${c.k.n.toLocaleString("pt-BR")}${c.k.n < 10 ? "º" : ""}${c.k.s || ""}`, lacK = c => `${c.lei}|${c.k.n}${c.k.s || ""}`;
  async function lacDoArtigo(c, regra, erros){
    const f = await leiDados(c.lei).catch(() => null); if (!f) return null;
    const d = document.createElement("div"), tira = tudo => { d.innerHTML = artHtml(f, c, regra, tudo); return [...d.querySelectorAll("p:not(.av-lei):not([data-fora])")].map(p => ({t:p.textContent, hit:p.classList.contains("art-hit")})); };
    return lacUnidade(lacK(c), leiSigla(f), lacRot(c), tira(false), erros) || lacUnidade(lacK(c), leiSigla(f), lacRot(c), tira(true).slice(0, 14), erros);
  }
  // artigos citados nos erros abertos, do que mais derrubou para o que menos; vencidos na frente, agendados para depois só se não houver outro
  function lacArtigos(disc){
    const m = new Map(), T = today(), ar = est.ar || {};
    items.forEach(i => { if (i.dominada || errArq(i) || (disc && i.disciplina !== disc)) return; const c = artCitado(i); if (!c) return; const k = lacK(c), o = m.get(k) || {k, c, n:0, r:[]}; o.n++; o.r.push(`${i.regra || ""} ${i.gatilho || ""}`); m.set(k, o); });
    if (!disc) Object.keys(ar).forEach(k => { if (m.has(k) || ar[k][1] > T) return; const x = /^(.+)\|(\d+)(.*)$/.exec(k); if (x && leiFicha(x[1])) m.set(k, {k, c:{lei:x[1], k:{n:+x[2], s:x[3]}, txt:""}, n:0, r:[]}); });
    const peso = o => ar[o.k] ? ar[o.k][1] <= T ? 100 + o.n : -100 + o.n : o.n;
    return shuffle([...m.values()]).sort((a, b) => peso(b) - peso(a));
  }
  async function lacMonta(o){
    await fdLoad(); if (!FD) return [];
    if (o.art){ const x = /^(.+)\|(\d+)(.*)$/.exec(o.art), u = x && await lacDoArtigo({lei:x[1], k:{n:+x[2], s:x[3]}, txt:o.txt || ""}, o.regra || "", 0); return u ? [u] : []; }
    if (o.assunto){
      const D = await siDispositivos(alvo(), o.disc, o.assunto, new Set(), 30).catch(() => null), por = new Map();
      ((D && D.ds) || []).forEach(d => { const k = rotKey(d.rot); if (!k) return; const id = `${d.lei}|${k.p ? k.p + "|" : ""}${k.n}${k.s || ""}`, u = por.get(id) || {id, d, l:[]}; u.l.push({t:`${d.rot.replace(/^[^,]*?art\.\s*[\d.]+\s*[º°o]?(?:-[A-Z])?,?\s*/i, "")}${/,/.test(d.rot) ? " · " : ""}${d.t}`, hit:true}); por.set(id, u); });
      return shuffle([...por.values()]).map(u => lacUnidade(u.id, u.d.sig, u.d.rot.replace(/,.*$/, ""), u.l.map(x => ({t:x.t, hit:x.hit, n:lacBuracos(x.t).length})).filter(x => x.n).slice(0, 4), 0)).filter(Boolean).sort((a, b) => b.bs.length - a.bs.length).slice(0, LAC_N);
    }
    const out = []; for (const a of lacArtigos(o.disc)){ if (o.venc && !((est.ar || {})[a.k] && est.ar[a.k][1] <= today())) continue; const u = await lacDoArtigo(a.c, a.r.join(" "), a.n); if (u) out.push(u); if (out.length >= 8 || lacQt(out) >= LAC_META) break; }
    if (o.venc) return out;
    // poucos brancos nos artigos errados: completa com artigos dos assuntos de Direito que mais caem
    const ds = o.disc ? [o.disc] : Object.keys((CONC[alvo()] || {}).disc || {}).filter(d => DISC_LEGAL.test(d)), as = shuffle(ds.flatMap(d => incDe(alvo(), d).slice(0, 5).map(x => ({disc:d, assunto:x[0]})))).slice(0, 5);
    for (const a of as){ if (lacQt(out) >= LAC_META) break; const u = (await lacMonta(a)).find(u => !out.some(x => x.k === u.k)); if (u) out.push(u); }
    return out;
  }
  async function lacunaAbre(o){
    folhaAbrir({tipo:"lacuna", o, fila:null, pos:0, b:0, no:[], ok:0, n:0}); const p = folha;
    let f = []; try { f = await lacMonta(o); } catch(e){ console.error("[Central] lacunas", e); }
    if (folha !== p) return; p.fila = f; folhaRender();
  }
  const lacTit = u => `${u.sig}, ${u.rot}`;
  function lacFecha(u){   // artigo terminado: agenda a volta
    if (!estLoaded || /\|.*\|/.test(u.k)) return; const m = est.ar ||= {}, a = m[u.k], err = u.bs.some(b => b.esc !== b.c), T = today();
    if (err) m[u.k] = [0, pmDias(1)]; else if (!a) m[u.k] = [1, pmDias(LAC_D[1])]; else if (a[1] <= T){ const c = a[0] + 1; m[u.k] = [Math.min(c, 3), pmDias(c >= LAC_D.length ? 30 : LAC_D[c])]; } else return;
    estSalvar();
  }
  function lacResp(i){
    const p = folha, u = p.fila[p.pos], b = u.bs[p.b]; if (!b || b.esc != null) return;
    b.esc = b.ops[i]; p.n++; if (b.esc === b.c) p.ok++; else p.no.push({u, b});
    p.b++; if (p.b >= u.bs.length) lacFecha(u);
    folha.manter = true; folhaRender();
    const v = document.querySelector("#sheet-body .lac.cur") || document.querySelector("#sheet-body [data-lac-prox]"); if (v) v.scrollIntoView({block:"nearest"});
    const f = document.querySelector("#sheet-body [data-lac-prox], #sheet-body [data-lac]"); if (f) f.focus({preventScroll:true});
  }
  function lacRender(t, b){
    const p = folha; t.textContent = "Lei em lacunas";
    if (!p.fila){ b.innerHTML = `<p class="hint">Abrindo o texto da lei…</p>`; return; }
    if (!p.fila.length){ b.innerHTML = `<div class="pm pm-fim"><strong>Nada para completar aqui</strong><p>${p.o.assunto || p.o.art ? "Este trecho não tem prazo nem palavra que a banca costume trocar, ou o texto da lei não abriu." : "Quando um erro citar o artigo da lei, ele entra aqui."}</p><div class="row"><button type="button" class="btn" data-lac-sai>Fechar</button></div></div>`; return; }
    if (p.pos >= p.fila.length){
      b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.n} palavras certas</strong><p>${p.fila.map(u => esc(lacTit(u))).join(" · ")}</p>${p.no.length ? `<h4>A lei diz</h4><ul>${p.no.map(x => `<li><b>${esc(x.b.c)}</b><span>${esc(lacTit(x.u))}, não “${esc(x.b.esc)}”</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-lac-mais>Mais artigos</button><button type="button" class="btn" data-lac-sai>Fechar</button></div></div>`; return; }
    const u = p.fila[p.pos], at = u.bs[p.b];
    const linha = x => { let h = "", i = 0; x.b.forEach(g => { h += esc(x.t.slice(i, g.i)); h += g.esc == null ? `<b class="lac${g === at ? " cur" : ""}" aria-label="em branco">${g === at ? "?" : "&nbsp;"}</b>` : g.esc === g.c ? `<b class="lac ok">${esc(g.c)}</b>` : `<b class="lac no"><s>${esc(g.esc)}</s> ${esc(g.c)}</b>`; i = g.i + g.c.length; }); return `<p${x.hit && !p.o.assunto ? ' class="art-hit"' : ""}>${h}${esc(x.t.slice(i))}</p>`; };
    b.innerHTML = `<div class="pm lacs"><div class="pm-cab"><span>${esc(lacTit(u))}${u.erros ? ` · ${u.erros} erro${u.erros > 1 ? "s" : ""} seu${u.erros > 1 ? "s" : ""}` : ""}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><div class="lac-tx">${u.L.map(linha).join("")}</div>
      <div class="lac-pe">${at ? `<div class="pm-op" role="group" aria-label="Qual palavra está na lei?">${at.ops.map((o, i) => `<button type="button" data-lac="${i}">${esc(o)}</button>`).join("")}</div>` : `<button type="button" class="btn big primary" data-lac-prox>${p.pos + 1 < p.fila.length ? "Próximo artigo" : "Ver resultado"}</button>`}</div></div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    if (!folha || folha.tipo !== "lacuna") return; const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.lac != null) lacResp(+x.dataset.lac);
    else if (x.dataset.lacProx != null){ folha.pos++; folha.b = 0; folhaRender(); }
    else if (x.dataset.lacMais != null) lacunaAbre(folha.o.art ? {} : folha.o); else if (x.dataset.lacSai != null) folhaFechar();
  });
  document.addEventListener("keydown", e => { if (!folha || folha.tipo !== "lacuna" || e.ctrlKey || e.metaKey || e.altKey) return; const b = /^[1-3]$/.test(e.key) && document.querySelector(`#sheet-body [data-lac="${e.key - 1}"]`); if (b){ e.preventDefault(); b.click(); } });
  document.addEventListener("click", e => {
    const x = e.target.closest && e.target.closest("[data-lacuna]"); if (!x) return; e.preventDefault();
    const n = x.dataset.lacK && typeof NUC_POR_K !== "undefined" && NUC_POR_K.get(x.dataset.lacK), p = x.dataset.lacVer && artPed.get(x.dataset.lacVer);
    lacunaAbre(n ? {disc:n.disc, assunto:n.a} : p ? {art:lacK(p.c), txt:p.c.txt, regra:p.regra} : x.dataset.lacDisc ? {disc:x.dataset.lacDisc} : {});
  });
  if (window.__SEED) window.__lac = {lacBuracos, lacArtigos, lacMonta, est:() => est};   // só no teste
