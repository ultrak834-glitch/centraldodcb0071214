  // ---------- 01/01/2027 (v721): Trechos cobertos. As palavras da lei que ele seleciona voltam em branco na revisão ----------
  // Grifar sozinho está entre o que menos rende (Dunlosky e colegas, 2013); aqui o grifo vira pergunta: amanhã, 3, 7 e 15 dias. Serve em qualquer artigo mostrado na Central (.art-c e lei seca).
  // est.af["cob.<lei>|<art>"] = [etapa, data, "trecho¦nº da ocorrência na linha¦começo da linha", um por linha]. Etapa 9 = firme. A linha é achada pelo começo do texto: se a lei mudar, o trecho some sem erro.
  const COB_PAL = 10, COB_N = 5, cobSt = k => (est.af || {})["cob." + k], COB_L = /[\p{L}\d-]/u, COB_P = /[\s,.;:()–—-]/;
  const cobLe = k => String((cobSt(k) || [])[2] || "").split("\n").map(x => { const [t, n, p] = x.split("¦"); return {t, n:+n || 0, p:p || ""}; }).filter(x => x.t);
  const cobKs = () => Object.keys(est.af || {}).filter(k => k.startsWith("cob.") && est.af[k] && est.af[k][2]).map(k => k.slice(4));
  const cobVence = () => { const T = today(); return cobKs().filter(k => { const s = cobSt(k); return s[0] < 9 && s[1] <= T; }); };
  function cobGrava(k, L, novo){ const m = est.af ||= {}, q = "cob." + k, s = m[q]; if (!L.length) delete m[q]; else m[q] = [novo || !s ? 0 : s[0], novo || !s ? pmDias(1) : s[1], L.map(o => [o.t, o.n, o.p].join("¦")).join("\n")]; estSalvar(); }
  const cobPos = (tx, t, n) => { let i = -1; do i = tx.indexOf(t, i + 1); while (i >= 0 && n-- > 0); return i; };
  const cobNos = p => { const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) if (!w.currentNode.parentElement.closest(".nota")) L.push(w.currentNode); return L; }, cobTx = p => cobNos(p).map(n => n.nodeValue).join("");
  function cobDe(p){   // linha da tela -> "LEI-CPC|294"; "" quando não é texto de lei em vigor
    if (!p || p.dataset.fora === "1" || p.closest(".av-lei,.art-p,.lacs")) return ""; const c = p.closest(".art-c");
    if (c){ const b = c.querySelector("[data-leiver]"), m = b && /^([^|]+)\|(\d+)(-[A-Z-]+)?$/.exec(b.dataset.leiver); return m ? `${m[1]}|${m[2]}${m[3] || ""}` : ""; }
    const a = p.closest(".arts .art"), h = a && a.querySelector("h4"), k = h && folha && folha.tipo === "ficha" && /^LEI-/.test(folha.id || "") ? rotKey(h.textContent) : null; return k && !k.p ? `${folha.id}|${k.n}${k.s}` : "";
  }
  const cobRot = k => { const [l, a] = k.split("|"), f = leiFicha(l); return `${f ? leiSigla(f) : l}, art. ${a.replace(/^\d+/, n => (+n).toLocaleString("pt-BR") + (+n < 10 ? "º" : ""))}`; };
  // ---------- selecionar ----------
  let cobSel = null, cobT = 0, cobDedo = 0;   // {k, t, n, p, a, el, r, i: posição na lista quando já está coberto}
  function cobLeSel(){
    const s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return null; const r = s.getRangeAt(0), e = r.startContainer, p = (e.nodeType === 1 ? e : e.parentElement).closest("p"), k = cobDe(p); if (!k) return null;
    const tx = cobTx(p), q = document.createRange(), ate = (no, o) => { q.selectNodeContents(p); q.setEnd(no, o); return Math.min(tx.length, q.toString().length); }; let a = ate(e, r.startOffset), b = p.contains(r.endContainer) ? ate(r.endContainer, r.endOffset) : tx.length;
    while (a < b && COB_P.test(tx[a])) a++; while (b > a && COB_P.test(tx[b - 1])) b--; while (a > 0 && a < b && COB_L.test(tx[a - 1])) a--; while (b < tx.length && a < b && COB_L.test(tx[b])) b++; while (b > a && tx[b - 1] === "-") b--;
    const t = tx.slice(a, b); if (t.length < 2 && !/\d/.test(t)) return null; let n = 0, i = tx.indexOf(t); while (i >= 0 && i < a){ n++; i = tx.indexOf(t, i + 1); }
    return {k, t, n, p:tx.slice(0, 40), a, b, el:p, longo:t.split(/\s+/).length > COB_PAL, r:r.getBoundingClientRect()};
  }
  function cobOlha(){ if (!estLoaded || readOnly) return; const x = cobLeSel(); if (x){ cobSel = x; cobBarra(); } else if (cobSel && !cobSel.mk && Date.now() - cobDedo > 700) cobFecha(); }
  document.addEventListener("selectionchange", () => { clearTimeout(cobT); cobT = setTimeout(cobOlha, 260); });
  function cobFecha(){ cobSel = null; const j = $("cob-j"); if (j) j.remove(); }
  function cobBarra(){
    let j = $("cob-j"); if (!j){ j = document.createElement("div"); j.id = "cob-j"; j.setAttribute("role", "group"); j.setAttribute("aria-label", "Trecho selecionado"); document.body.append(j); } const x = cobSel, c = t => t.length > 64 ? t.slice(0, 62).trim() + "…" : t;
    j.innerHTML = x.longo ? `<p>Escolha até ${COB_PAL} palavras: só o que você precisa lembrar.</p><button type="button" class="gl-x" data-cob-x aria-label="Fechar">✕</button>` : `<p>“${esc(c(x.t))}”</p><button type="button" class="btn ${x.mk ? "" : "primary"} sm" ${x.mk ? "data-cob-tira" : "data-cob-ok"}>${x.mk ? "Descobrir" : "Cobrir na revisão"}</button><button type="button" class="gl-x" data-cob-x aria-label="Fechar">✕</button>`;
    j.style.cssText = ""; if (innerWidth >= 900){ const w = j.offsetWidth, h = j.offsetHeight, r = x.r, y = r.bottom + h + 14 > innerHeight ? r.top - h - 10 : r.bottom + 10; j.style.cssText = `left:${Math.max(12, Math.min(innerWidth - w - 12, r.left))}px;right:auto;bottom:auto;top:${Math.max(10, y)}px`; }
  }
  const cobTira = () => { const s = getSelection(); if (s) s.removeAllRanges(); cobFecha(); };
  function cobCobre(){   // um trecho que encosta em outro já coberto toma o lugar dele
    const x = cobSel; if (!x || x.longo || readOnly) return; const novo = !cobLe(x.k).length, tx = cobTx(x.el), L = cobLe(x.k).filter(o => { if (o.p !== x.p) return true; const i = cobPos(tx, o.t, o.n); return i >= 0 && (i + o.t.length <= x.a || i >= x.b); });
    L.push({t:x.t, n:x.n, p:x.p}); cobGrava(x.k, L, true); cobTira(); cobPinta(x.el.closest(".art-c,.art"), x.k); toast(novo ? "Coberto. Amanhã ele volta em branco, e depois em 3, 7 e 15 dias." : "Coberto. Volta em branco amanhã.");
  }
  function cobDescobre(k, i){ const L = cobLe(k); L.splice(i, 1); cobGrava(k, L); document.querySelectorAll(".art-c,.arts .art").forEach(e => { if (e.querySelector("mark.cob") && cobDe(e.querySelector("mark.cob").closest("p")) === k) cobPinta(e, k); }); }
  document.addEventListener("pointerdown", e => { const t = e.target.closest ? e.target.closest("#cob-j") : null; if (t) cobDedo = Date.now(); }, true);   // no celular, tocar na barra desfaz a seleção antes do clique
  document.addEventListener("click", e => {
    const t = e.target.closest ? e.target : null; if (!t) return; const j = t.closest("#cob-j");
    if (j){ const b = t.closest("button"); if (!b || !cobSel) return; e.stopPropagation(); const d = b.dataset; if (d.cobOk != null) cobCobre(); else if (d.cobTira != null){ cobDescobre(cobSel.k, cobSel.i); cobFecha(); toast("Descoberto. Ele sai da revisão."); } else cobTira(); return; }
    const m = t.closest("mark.cob"), s = getSelection(); if (m && !t.closest(".gl") && s && s.isCollapsed && !readOnly){ const [k, i] = m.dataset.cob.split("#"), o = cobLe(k)[+i]; if (o){ e.preventDefault(); e.stopPropagation(); cobSel = {mk:true, k, i:+i, t:o.t, r:m.getBoundingClientRect()}; cobBarra(); } return; }
    if (cobSel && cobSel.mk) cobFecha();
  }, true);
  addEventListener("keydown", e => { if (cobSel && e.key === "Escape"){ e.preventDefault(); e.stopImmediatePropagation(); cobTira(); } }, true);
  // ---------- o grifo no texto ----------
  function cobPinta(el, k){
    if (!el) return; el.querySelectorAll("mark.cob").forEach(m => { const p = m.parentNode; m.replaceWith(...m.childNodes); p.normalize(); }); const C = cobLe(k);
    if (C.length) el.querySelectorAll("p").forEach(p => { if (cobDe(p) !== k) return; const tx = cobTx(p); C.forEach((o, i) => { const a = tx.startsWith(o.p) ? cobPos(tx, o.t, o.n) : -1; if (a < 0) return; let c = 0;
      cobNos(p).forEach(n => { const l = n.nodeValue.length, x = Math.max(a - c, 0), y = Math.min(a + o.t.length - c, l); c += l; if (x >= y) return; if (y < l) n.splitText(y); const t = x ? n.splitText(x) : n, m = document.createElement("mark"); m.className = "cob"; m.dataset.cob = `${k}#${i}`; t.replaceWith(m); m.append(t); }); }); });
    const r = el.closest("#ml-d") && el.querySelector(".row"), v = r && r.querySelector("[data-cobrir-art]"), d = el.querySelector(".cob-dica"); if (v) v.remove(); if (d) d.remove();
    if (r && !readOnly){ if (C.length) r.insertAdjacentHTML("beforeend", `<button type="button" class="btn ghost sm" data-cobrir-art="${esc(k)}">Treinar o que cobri (${C.length})</button>`); else if (!cobKs().length) r.insertAdjacentHTML("beforebegin", `<p class="hint cob-dica">Selecione as palavras que você precisa lembrar: elas voltam em branco na revisão.</p>`); }
  }
  let cobP = 0; const cobPassaJa = () => { clearTimeout(cobP); cobP = setTimeout(cobPassa, 140); };
  function cobPassa(){
    if (!estLoaded) return; try {
      const ks = new Set(cobKs()); document.querySelectorAll(ks.size ? "#g-play .art-c,#review .art-c,#list .art-c,#sheet-body .art-c" : "#ml-d .art-c").forEach(e => { const p = [...e.querySelectorAll("p")].find(x => cobDe(x)); if (!p || p.dataset.cobV) return; p.dataset.cobV = "1"; const k = cobDe(p); if (ks.has(k) || e.closest("#ml-d")) cobPinta(e, k); });
      if (folha && folha.tipo === "ficha" && [...ks].some(k => k.startsWith(folha.id + "|"))) document.querySelectorAll("#sheet-body .arts .art").forEach(a => { if (a.dataset.cobV) return; a.dataset.cobV = "1"; const p = a.querySelector("p"), k = p && [...a.querySelectorAll("p")].map(cobDe).find(Boolean); if (k && ks.has(k)) cobPinta(a, k); });
    } catch(e){ console.error("[Central] trechos cobertos", e); }
  }
  ["g-play", "review", "list", "sheet-body"].forEach(id => { const e = $(id); if (e) new MutationObserver(cobPassaJa).observe(e, {childList:true, subtree:true}); });
  // ---------- a revisão: dizer de memória, mostrar e conferir ----------
  async function cobUnidade(k){
    const x = /^(.+)\|(\d+)(.*)$/.exec(k), C = cobLe(k), f = x && await leiDados(x[1]); if (!f || !C.length) return null; const d = document.createElement("div"); d.innerHTML = artHtml(f, {lei:x[1], k:{n:+x[2], s:x[3]}, txt:""}, "", true);
    const L = [...d.querySelectorAll("p:not(.av-lei):not(.art-p)")].filter(p => p.dataset.fora !== "1").map(p => ({t:cobTx(p), b:[]}));
    C.forEach(o => { const l = L.find(y => y.t.startsWith(o.p)), a = l ? cobPos(l.t, o.t, o.n) : -1; if (a >= 0 && !l.b.some(g => a < g.i + g.c.length && g.i < a + o.t.length)) l.b.push({i:a, c:o.t, viu:false, ok:null}); }); L.forEach(l => l.b.sort((a, b) => a.i - b.i));
    const bs = L.flatMap(l => l.b); return bs.length ? {k, rot:cobRot(k), L, bs} : null;
  }
  async function cobAbre(o = {}){
    await fdLoad().catch(() => {}); if (!estLoaded) return; const ve = cobVence(), ks = cobKs();
    if (o.lista || !ks.length || !(o.k || o.so || ve.length)){ folhaAbrir({tipo:"cob", tela:"lista"}); return; }
    folhaAbrir({tipo:"cob", tela:"treino", o, fila:null, pos:0, b:0, n:0, ok:0, no:[]}); const p = folha, f = [], q = o.k ? [o.k] : o.so || ve.length ? ve.slice(0, COB_N) : ks; for (const k of q){ const u = await cobUnidade(k).catch(() => null); if (u) f.push(u); } if (folha !== p) return; p.fila = f; folhaRender();
  }
  function cobFim(u){ if (!estLoaded || readOnly) return; const s = cobSt(u.k), m = est.af; if (!s) return; if (u.bs.some(b => b.ok === false)) m["cob." + u.k] = [0, pmDias(1), s[2]]; else if (s[1] <= today()){ const n = s[0] + 1; m["cob." + u.k] = [n >= CA_D.length ? 9 : n, pmDias(n >= CA_D.length ? 30 : CA_D[n]), s[2]]; } else return; estSalvar(); }
  function cobVe(){ const u = folha.fila[folha.pos], b = u && u.bs[folha.b]; if (!b || b.viu) return; b.viu = true; folha.manter = true; folhaRender(); const z = document.querySelector("#sheet-body .cob-n"); if (z) z.focus({preventScroll:true}); }
  function cobNota(c){ const p = folha, u = p.fila[p.pos], b = u && u.bs[p.b]; if (!b || !b.viu || b.ok != null) return; b.ok = c; p.n++; if (c) p.ok++; else p.no.push({u, b}); p.b++; if (p.b >= u.bs.length) cobFim(u); p.manter = true; folhaRender(); const v = document.querySelector("#sheet-body .lac.cur"); if (v) v.scrollIntoView({block:"nearest"}); const z = document.querySelector("#sheet-body [data-cob-ve],#sheet-body [data-cob-px]"); if (z) z.focus({preventScroll:true}); }
  function cobRender(t, b){
    const p = folha; t.textContent = "Trechos cobertos"; if (!estLoaded || p.tela === "treino" && !p.fila){ b.innerHTML = `<p class="hint">Abrindo o texto da lei…</p>`; return; }
    if (p.tela === "lista"){ const ks = cobKs(), v = cobVence().length, n = ks.reduce((t, k) => t + cobLe(k).length, 0), T = today();
      b.innerHTML = ks.length ? `<div class="pal"><p class="cam-t"><b>${n}</b><span>${n > 1 ? "trechos cobertos" : "trecho coberto"}, em ${ks.length} artigo${ks.length > 1 ? "s" : ""}.</span></p><div class="row">${v ? `<button type="button" class="btn primary" data-cobrir="so">Rever ${v > COB_N ? `${COB_N} de ${v}` : v} de hoje</button>` : ""}<button type="button" class="btn${v ? "" : " primary"}" data-mapalei="">Cobrir mais, no Mapa da lei</button></div><ul class="cob-l">${ks.sort((a, c) => cobSt(a)[1] < cobSt(c)[1] ? -1 : 1).map(k => { const s = cobSt(k); return `<li><b>${esc(cobRot(k))}</b><small>${s[0] >= 9 ? "firme" : s[1] <= T ? "para hoje" : "volta em " + br(s[1]).slice(0, 5)}</small><div class="chips">${cobLe(k).map((o, i) => `<button type="button" class="chip" data-cob-sai="${esc(k)}#${i}" aria-label="Descobrir ${esc(o.t)}">${esc(o.t)} ✕</button>`).join("")}</div><div class="row"><button type="button" class="btn ghost sm" data-cobrir-art="${esc(k)}">Treinar</button><button type="button" class="btn ghost sm" data-leiver="${esc(k)}">Abrir na lei seca</button></div></li>`; }).join("")}</ul></div>`
        : `<div class="pm pm-fim"><strong>Nada coberto ainda</strong><p>Abra um artigo no Mapa da lei ou na lei seca, selecione as palavras que você precisa lembrar e toque em Cobrir na revisão. Elas voltam em branco amanhã, e depois em 3, 7 e 15 dias.</p><div class="row"><button type="button" class="btn primary" data-mapalei="">Abrir o Mapa da lei</button></div></div>`; return; }
    if (!p.fila.length){ b.innerHTML = `<div class="pm pm-fim"><strong>Nada para rever aqui</strong><p>O texto da lei não abriu ou mudou desde que você cobriu o trecho.</p><div class="row"><button type="button" class="btn" data-cobrir="lista">Ver os trechos</button></div></div>`; return; }
    const u = p.fila[p.pos]; if (!u){ const v = cobVence().length; b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.n} de memória</strong><p>${p.no.length ? "Os artigos com trecho esquecido voltam amanhã." : "Todos lembrados. O intervalo até a próxima volta aumenta."}</p>${p.no.length ? `<h4>A lei diz</h4><ul>${p.no.map(x => `<li><b>${esc(x.b.c)}</b><span>${esc(x.u.rot)}</span></li>`).join("")}</ul>` : ""}<div class="row">${v ? `<button type="button" class="btn primary" data-cobrir="so">Mais ${Math.min(v, COB_N)} de hoje</button>` : ""}<button type="button" class="btn${v ? " ghost" : ""}" data-cobrir="lista">Ver os trechos</button></div></div>`; return; }
    const at = u.bs[p.b], linha = x => { let h = "", i = 0; x.b.forEach(g => { h += esc(x.t.slice(i, g.i)) + (g === at && !g.viu ? `<b class="lac cur" aria-label="coberto">?</b>` : !g.viu ? `<b class="lac" aria-label="coberto">&nbsp;</b>` : `<b class="lac ${g.ok == null ? "cur cob-v" : g.ok ? "ok" : "no"}">${esc(g.c)}</b>`); i = g.i + g.c.length; }); return `<p>${h}${esc(x.t.slice(i))}</p>`; };
    let pulou = false; const tx = u.L.map((x, i) => { if (i && !x.b.length){ const r = pulou ? "" : `<p class="art-p">(…)</p>`; pulou = true; return r; } pulou = false; return linha(x); }).join("");
    b.innerHTML = `<div class="pm lacs cob-t"><div class="pm-cab"><span>${esc(u.rot)}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><div class="lac-tx">${tx}</div><div class="lac-pe">${!at ? `<button type="button" class="btn big primary" data-cob-px>${p.pos + 1 < p.fila.length ? "Próximo artigo" : "Ver resultado"}</button>` : at.viu ? `<div class="pm-op cob-n" role="group" tabindex="-1" aria-label="Você lembrou?"><button type="button" data-cob-n="1">Lembrei</button><button type="button" data-cob-n="0">Não lembrei</button></div>` : `<p class="hint">Diga o que está coberto. Depois confira.</p><button type="button" class="btn big primary" data-cob-ve>Mostrar</button>`}</div></div>`;
  }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "cob") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset; if (d.cobVe != null) cobVe(); else if (d.cobN != null) cobNota(d.cobN === "1"); else if (d.cobSai){ const [k, i] = d.cobSai.split("#"); cobDescobre(k, +i); p.manter = true; folhaRender(); toast("Descoberto. Ele sai da revisão."); } else if (d.cobPx != null){ p.pos++; p.b = 0; p.manter = false; folhaRender(); $("sheet-body").scrollTop = 0; const x = document.querySelector("#sheet-body [data-cob-ve]"); if (x) x.focus({preventScroll:true}); } });
  addEventListener("keydown", e => { const p = folha; if (!p || p.tipo !== "cob" || $("sheet").hidden || e.ctrlKey || e.altKey || e.metaKey) return; if (/^[12]$/.test(e.key)){ const b = document.querySelector(`#sheet-body [data-cob-n="${e.key === "1" ? 1 : 0}"]`); if (b){ e.preventDefault(); b.click(); } } });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-cobrir],[data-cobrir-art]"); if (!x) return; e.preventDefault(); const d = x.dataset; cobAbre(d.cobrirArt ? {k:d.cobrirArt} : d.cobrir === "so" ? {so:true} : d.cobrir === "lista" ? {lista:true} : {}); });
  if (window.__SEED) window.__cob = {cobLe, cobKs, cobVence, cobDe, cobUnidade, cobAbre, cobRot, sel:() => cobSel, f:() => folha, est:() => est};
