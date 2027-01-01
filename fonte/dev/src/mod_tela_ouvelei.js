  // ---------- 01/01/2027 (v718): Ouvir a lei. A voz do aparelho lê os artigos do edital, com o texto acompanhando na tela, e a cada trecho para e pergunta ----------
  // Ouvir e ler junto ajuda um pouco (30 estudos, g = 0,18; mais quando a voz dita o ritmo, 0,41); responder de memória ajuda mais. Por isso, a cada bloco, até 2 lacunas da própria lei
  // (lacBuracos, mod_lacuna.js) em voz alta: prazo e palavra que a banca troca. "Não sabia" ou erro marca o artigo para amanhã em est.ar, a mesma agenda da lei em lacunas.
  // Sem IA e sem arquivo. Trecho declarado inconstitucional ou revogado não é lido; mudança recente é avisada. O ponto em que parou fica neste aparelho (ouv-lei).
  const OL_BL = 6, olRom = s => { let n = 0, a = 0; for (const c of [...s].reverse()){ const v = {I:1, V:5, X:10, L:50, C:100}[c] || 0; n += v < a ? -v : v; a = Math.max(a, v); } return n; };
  const olInc = s => s.replace(/\b([IVXLC]+)\b(?:-([A-Z])\b)?/g, (m, r, l) => olRom(r) + (l ? " " + l : ""));
  // o texto como se fala: "XI -" vira "inciso 11", "15 (quinze) dias" vira "15 dias", sem (NR) e sem nota de redação
  const olFala = t => String(t).replace(/\s*\((?:NR|Reda[çc][ãa]o|Inclu[íi]d|Vide|Vig[êe]ncia|Acrescid|Acrescent)[^)]*\)/gi, "").replace(/(\d)\s*\((?:[a-zà-ú]|\s)+\)/gi, "$1").replace(/^([IVXLC]+(?:-[A-Z])?)\s*[-–—]\s*/, (m, r) => `Inciso ${olInc(r)}: `).replace(/^([a-z])\)\s*/, "Alínea $1: ")
    .replace(/^§\s*(\d+)\s*[º°o]?(-[A-Z])?\s*[-–—.]?\s*/, (m, n, l) => `Parágrafo ${n}${l ? " " + l.slice(1) : ""}: `).replace(/\b(incisos?|inc\.)\s+([IVXLC]+(?:-[A-Z])?(?:(?:,\s*|\s+e\s+|\s+a\s+|\s+ou\s+)[IVXLC]+(?:-[A-Z])?)*)\b/g, (m, a, r) => a + " " + olInc(r)).replace(/\s+([,.;:])/g, "$1");
  const olPartes = t => { const out = []; let s = ""; olFala(t).split(/(?<=[;:.,])\s+/).forEach(x => { if (s && s.length + x.length > 190){ out.push(s); s = x; } else s = s ? s + " " + x : x; }); if (s) out.push(s); return out; };
  function olPerg(t, b, i){
    const de = t.slice(0, b.i), dp = t.slice(b.i + b.c.length); let c = 0, m; const re = /(?<!\b(?:arts?|inc|n|al))[.;:]\s+/gi; while ((m = re.exec(de))) if (de.length - m.index > 24) c = m.index + m[0].length;
    let a = de.slice(c), f = (/^[^.;]*(?:\.(?=\d)[^.;]*)*/.exec(dp) || [""])[0]; if (a.length > 180) a = "… " + a.slice(-170).replace(/^\S*\s/, ""); if (f.length > 130) f = f.slice(0, 125).replace(/\s\S*$/, "") + "…"; return {i, a, f, c:b.c, ops:b.ops, pz:b.pz};
  }
  function olPassos(a){   // linhas do artigo e, no fim de cada bloco, até 2 perguntas sobre ele (3 quando o artigo é um bloco só)
    const L = a[1].filter(x => x[3] !== 1 && x[0].trim()).map(([t, , av, fora]) => ({t, av:av ? String(av).split("|")[1] : "", fora})), P = []; let q = [], n = 0, c = 0, bl = 0;
    const fecha = fim => { const v = new Set(), G = q.sort((x, y) => (y.pz || 0) - (x.pz || 0)).filter(g => !v.has(g.i) && v.add(g.i)).slice(0, fim && !bl ? 3 : 2).sort((x, y) => x.i - y.i); G.forEach(g => P.push({g})); q = []; n = c = 0; bl++; };
    L.forEach((x, i) => { P.push({i}); if (!x.fora) lacBuracos(x.t).slice(0, 3).forEach(b => q.push(olPerg(x.t, b, i))); n++; c += x.t.length; if ((n >= OL_BL || c > 1100) && i < L.length - 1) fecha(false); }); fecha(true); return {L, P};
  }
  // a pergunta em voz alta: a frase com a pausa no lugar da palavra e as opções; depois, a palavra e a frase inteira
  const olDiz = (g, r) => { const a = olFala(g.a).trim(), f = olFala(g.f).trim().replace(/[,:;.…]+$/, ""), c = olFala(g.c), j = /^[,.;:]/.test(f) ? "" : " "; return r ? `${c}. ${a} ${c}${f ? j + f : ""}.` : `Complete. ${a} …${f ? " " + f.replace(/^[,.;:]\s*/, "") : ""}. ${g.ops.map(olFala).join(", ").replace(/, ([^,]*)$/, " ou $1")}?`; };
  const olGuarda = () => { try { return JSON.parse(lsGet("ouv-lei") || "null"); } catch(_){ return null; } }, olCod = o => o.k.n + (o.k.s || ""), olRot = o => `Art. ${o.k.n.toLocaleString("pt-BR")}${o.k.n < 10 ? "º" : ""}${o.k.s || ""}`;
  function ouveLeiAbre(id, art, inc){
    ouvPara(); const T0 = () => mlTrechos(true).find(x => x.id === id); folhaAbrir({tipo:"ouvelei", id:id || "", x:null, arts:[], i:0, S:null, k:0, fase:"", so:lsGet("ouv-lei-so") === "1", anda:true, seq:0, no:[], n:0, qs:0, mudo:!ouvVoz(), volta:null}); const p = folha; if (!id){ fdLoad().then(() => { if (folha === p) folhaRender(); }, () => {}); return; }
    fdLoad().then(() => { const x = T0(); if (!x || folha !== p) throw 0; p.x = x; return leiDados(x.lei); }).then(f => { if (folha !== p) return; p.arts = mlVivos(p.x, f); if (!p.arts.length) throw 0; p.i = Math.max(0, p.arts.findIndex(o => olCod(o) === art)); olArtigo(); if (inc){ const k = p.S.P.findIndex(y => y.i != null && new RegExp(`^${inc}\\s*[-–—]`).test(p.S.L[y.i].t)); if (k > 0) p.k = k; } olLuz(); folhaRender(); olToca(); }).catch(() => { if (folha === p){ p.erro = 1; folhaRender(); } });
    if (p.mudo && "speechSynthesis" in window) try { speechSynthesis.onvoiceschanged = () => { if (folha === p && p.mudo && ouvVoz()){ p.mudo = false; folhaRender(); } }; } catch(_){}
  }
  function olLuz(){ try { if (navigator.wakeLock && !ouvTrava) navigator.wakeLock.request("screen").then(l => { if (folha && folha.tipo === "ouvelei") ouvTrava = l; else l.release(); }).catch(() => {}); } catch(_){} }
  function olArtigo(){ const p = folha, o = p.arts[p.i]; p.S = o ? olPassos(o.a) : null; p.k = 0; p.fase = ""; p.r = ""; }
  async function olToca(){
    const p = folha, s = ++p.seq, vale = () => folha === p && p.seq === s && p.anda, dorme = ms => new Promise(r => setTimeout(r, ms));
    while (vale() && p.i < p.arts.length){
      const y = p.S.P[p.k]; hlAtv = Date.now();
      if (!y || y.g && p.so){ if (y){ p.k++; continue; } const o = p.arts[p.i]; p.n++; lsSet("ouv-lei", JSON.stringify({id:p.x.id, art:olCod(p.arts[Math.min(p.i + 1, p.arts.length - 1)])})); await dorme(700); if (!vale()) return; p.i++; olArtigo(); folhaRender(); $("sheet-body").scrollTop = 0; continue; }
      if (y.i != null){ olPinta(); const l = p.S.L[y.i]; for (const f of olPartes(l.t).concat(l.av ? ["Atenção: " + olFala(l.av)] : [])){ await ouvFala(f, vale); if (!vale()) return; hlAtv = Date.now(); } p.k++; await dorme(180); continue; }
      const g = y.g; if (!p.fase || p.fase === "p"){ p.fase = "p"; olPinta(); await ouvFala(olDiz(g, false), vale); if (!vale()) return; p.fase = "s"; olPinta(); await dorme((+lsGet("ouv-pausa") || 4) * 1000); if (!vale()) return; p.fase = "r"; }
      olPinta(); await ouvFala(olDiz(g, true), vale); if (!vale()) return; await dorme(800); if (!vale()) return; p.qs++; p.k++; p.fase = ""; p.r = "";
    }
    if (vale()){ ouvPara(); folhaRender(); }
  }
  const olPula = f => { const p = folha; try { speechSynthesis.cancel(); } catch(_){} p.seq++; f(p); p.anda = true; if (p.i >= p.arts.length) ouvPara(); folhaRender(); if (p.i < p.arts.length) olToca(); };
  function olPinta(){   // só o que mudou: a linha em leitura e a pergunta
    const p = folha, z = document.querySelector("#sheet-body .ol"); if (!z || !p.S) return; const y = p.S.P[p.k] || {}; z.querySelectorAll(".ol-l").forEach((e, i) => e.classList.toggle("on", i === y.i)); const q = z.querySelector(".ol-q"), g = y.g; q.hidden = !g; z.classList.toggle("perg", !!g);
    if (g){ const r = p.fase === "r" || p.r; q.innerHTML = `<p>${esc(g.a.trimEnd())} <b class="ol-b${r ? " ok" : ""}">${r ? esc(g.c) : "______"}</b>${/^[,.;:]/.test(g.f) ? "" : " "}${esc(g.f.trim())}</p><div class="ol-o">${g.ops.map(o => `<button type="button" data-ol-r="${esc(o)}" ${r ? "disabled" : ""} class="${r ? o === g.c ? "bom" : o === p.r ? "ruim" : "" : ""}">${esc(o)}</button>`).join("")}</div>${r ? (p.r === g.c ? "" : `<button type="button" class="btn sm" data-ol="no"${p.no.includes(olCod(p.arts[p.i])) ? " disabled" : ""}>${p.no.includes(olCod(p.arts[p.i])) ? "Artigo marcado para amanhã" : "Não sabia"}</button>`) : `<p class="hint">${p.fase === "s" ? "Responda em voz alta ou toque." : "Ouça e complete."}</p>`}`; }
    const on = g ? q : z.querySelector(".ol-l.on"); if (on) on.scrollIntoView({block:"center", behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  }
  function olNao(){ const p = folha, o = p.arts[p.i], c = olCod(o); if (p.no.includes(c)) return; p.no.push(c); if (estLoaded && !readOnly){ (est.ar ||= {})[`${p.x.lei}|${c}`] = [0, pmDias(1)]; estSalvar(); } }
  function olRender(t, b){
    const p = folha; t.textContent = "Ouvir a lei";
    if (p.erro){ b.innerHTML = `<p class="notice">Sem conexão com o texto da lei agora.</p><div class="row"><button type="button" class="btn" data-ouvelei="">Ver as leis</button></div>`; return; }
    if (!p.id){ if (!FD || !estLoaded){ b.innerHTML = `<p class="hint">Abrindo as leis do edital…</p>`; return; } const T = mlTrechos(true), er = mlErros(), cor = y => { const r = mlResumo(y, er); return r.erradas.length || r.no ? "fraco" : r.q && r.vistos === r.arts ? "firme" : r.vistos ? "meio" : "novo"; }, g = olGuarda(), x = g && T.find(y => y.id === g.id), by = new Map(); T.forEach(y => { if (!by.has(y.d)) by.set(y.d, []); by.get(y.d).push(y); });
      b.innerHTML = `<div class="ml ol-m"><p class="hint">A voz lê artigo por artigo, com o texto na tela. A cada trecho, ela para e pergunta o prazo ou a palavra que a banca troca.</p>${x ? `<button type="button" class="btn big primary" data-ouvelei="${esc(`${x.id}#${g.art}`)}">Continuar: ${esc(x.a.split(",")[0])}, art. ${esc(g.art)}</button>` : ""}${[...by].map(([d, l]) => `<section data-disc="${esc(d)}"><h4>${esc(d)}</h4>${l.map(y => `<button type="button" class="ed-a" data-ouvelei="${esc(y.id)}"><i class="as-${cor(y)}" aria-hidden="true"></i><span><b>${esc(y.a)}</b></span></button>`).join("")}</section>`).join("")}</div>`; return; }
    if (!p.S && p.i < (p.arts.length || 1)){ b.innerHTML = `<p class="hint">Abrindo o texto da lei…</p>`; return; }
    if (p.i >= p.arts.length){ b.innerHTML = `<div class="pm pm-fim"><strong>${p.n} ${p.n === 1 ? "artigo ouvido" : "artigos ouvidos"}</strong><p>${p.qs ? `${p.qs} ${p.qs === 1 ? "pergunta" : "perguntas"} no caminho. ` : ""}${p.no.length ? `Para rever amanhã: art. ${p.no.join(", ")}.` : "Nenhum artigo marcado para rever."}</p><div class="row"><button type="button" class="btn primary" data-mapalei="${esc(p.x.id)}">Responder questões destes artigos</button><button type="button" class="btn" data-ouvelei="">Outra lei</button></div></div>`; return; }
    const o = p.arts[p.i];
    b.innerHTML = `<div class="ol"><div class="pm-cab"><span>${esc(p.x.a.split(" — ")[0])}</span><span>${p.i + 1} de ${p.arts.length}</span></div><h3>${olRot(o)}</h3><div class="ol-t">${p.S.L.map((l, i) => `<button type="button" class="ol-l" data-ol-l="${i}">${esc(l.t)}${l.av ? `<small>${esc(l.av)}</small>` : ""}</button>`).join("")}</div><div class="ol-q" hidden aria-live="polite"></div>
      <div class="ol-c"><button type="button" class="btn" data-ol="ant" ${p.i ? "" : "disabled"} aria-label="Artigo anterior">←</button><button type="button" class="btn primary" data-ol="anda">${p.anda ? "Pausar" : "Continuar"}</button><button type="button" class="btn" data-ol="prox" aria-label="Próximo artigo">→</button><button type="button" class="btn" data-ol="so">${p.so ? "Só ouvir" : "Com perguntas"}</button>${p.mudo ? "" : `<button type="button" class="btn" data-ol="vel" aria-label="Velocidade da voz">${ouvVelTx(ouvVel())}</button>`}</div>${p.mudo ? `<p class="hint">Este aparelho não tem voz em português aqui: o texto anda sozinho, no ritmo da leitura.</p>` : ""}</div>`; olPinta();
  }
  $("sheet-body").addEventListener("click", e => {
    const p = folha; if (!p || p.tipo !== "ouvelei" || !p.S) return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    if (d.olL != null){ olPula(q => { q.k = q.S.P.findIndex(y => y.i === +d.olL); q.fase = ""; q.r = ""; }); return; }
    if (d.olR != null){ const g = (p.S.P[p.k] || {}).g; if (!g || p.r || p.fase === "r") return; try { speechSynthesis.cancel(); } catch(_){} p.seq++; p.r = d.olR; p.fase = "r"; if (p.r !== g.c) olNao(); p.anda = true; olPinta(); olToca(); return; }
    if (d.ol === "no"){ olNao(); olPinta(); } else if (d.ol === "ant") olPula(q => { q.i--; olArtigo(); }); else if (d.ol === "prox") olPula(q => { q.i++; olArtigo(); });
    else if (d.ol === "anda"){ if (p.anda){ p.anda = false; p.seq++; try { speechSynthesis.cancel(); } catch(_){} } else { p.anda = true; olToca(); } z.textContent = p.anda ? "Pausar" : "Continuar"; }
    else if (d.ol === "so"){ p.so = !p.so; lsSet("ouv-lei-so", p.so ? "1" : "0"); z.textContent = p.so ? "Só ouvir" : "Com perguntas"; if (p.so && (p.S.P[p.k] || {}).g) olPula(q => { q.k++; q.fase = ""; q.r = ""; }); }
    else if (d.ol === "vel"){ const v = OUV_VEL[(OUV_VEL.indexOf(ouvVel()) + 1) % OUV_VEL.length]; lsSet("ouv-vel", String(v)); z.textContent = ouvVelTx(v); toast("Vale a partir da próxima frase."); }
  });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-ouvelei]"); if (x){ e.preventDefault(); const [id, art, inc] = x.dataset.ouvelei.split("#"); ouveLeiAbre(id, art, inc); } });
  if (window.__SEED) window.__ol = {olFala, olPartes, olPassos, olRom, ouveLeiAbre, mlVivos, f:() => folha, est:() => est.ar};
