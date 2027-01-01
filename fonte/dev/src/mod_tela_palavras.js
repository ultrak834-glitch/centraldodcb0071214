  // ---------- 01/01/2027 (v718): Palavras. Tocar na palavra difícil da lei ou da correção, dizer o que ela quer dizer e, no erro, revê-la amanhã ----------
  // Dados: dev/glossario/*.txt, por dev/glossario.py. O toque pergunta antes de mostrar: a explicação em forma de múltipla escolha rende mais do que a definição pronta
  // (Yanagisawa, Webb e Uchihara, 2020). Marca a palavra só na leitura da lei e DEPOIS do gabarito (regra, explicação, artigo); nunca no enunciado nem na alternativa.
  // Cada palavra só é marcada na lei em que tem aquele sentido (onde.txt). Agenda em est.af, chave "gl.<id>"; o id nunca muda. Etapa 9 = firme: deixa de ser marcada.
  const GL_D = /*@GLOS@*/{}, GL_N = 10, GL_G = GL_D.g || [];
  const GL = (GL_D.t || []).map(([id, g, t, f, d, e, r, p, x, o, n, z]) => ({id, g, t, f, d, e, r, p, x, o, n, z})), glPor = new Map(GL.map(o => [o.id, o]));
  const glEst = id => (est.af || {})["gl." + id], glFirme = id => { const s = glEst(id); return !!s && (s[0] >= 9 || s[0] >= 2 && s[1] > today()); }, glVence = () => { const T = today(); return GL.filter(o => { const s = glEst(o.id); return s && s[0] < 9 && s[1] <= T; }); };
  const glOnde = o => o.onde ||= (o.o || GL_G[o.g][2] || "").split(" ").filter(Boolean).map(x => { const m = /^([^:]+)(?::(\d+)-(\d+))?$/.exec(x); return [m[1], +m[2] || 0, +m[3] || 0]; });
  // contexto do texto: {g:"lp"} para matéria sem lei, {leis:["CPC"], art:294} para o resto
  const glVale = (o, c, solto) => !!o.f && (c.g ? GL_G[o.g][0] === c.g : glOnde(o).some(([l, a, b]) => l === "*" || c.leis.includes(l) && (solto || !a || c.art >= a && c.art <= b)));
  const glMemo = new Map();
  function glRe(c){
    const k = c.g || c.leis.join(); if (glMemo.has(k)) return glMemo.get(k); const L = GL.filter(o => glVale(o, c, true)).sort((a, b) => b.f.length - a.f.length);
    const R = L.length ? {L, re:new RegExp(`(?<![A-Za-zÀ-ÿ])(?:${L.map(o => o.f).join("|")})(?![A-Za-zÀ-ÿ])`, "gi"), m:new Map()} : null; glMemo.set(k, R); return R;
  }
  const glAcha = (R, t) => { const k = t.toLowerCase(); if (!R.m.has(k)) R.m.set(k, R.L.find(o => (o.re ||= new RegExp(`^(?:${o.f})$`, "i")).test(t)) || null); return R.m.get(k); };
  function glNoTexto(t, c){ const R = glRe(c), v = new Set(); if (!R) return v; R.re.lastIndex = 0; let m; while ((m = R.re.exec(t))){ const o = glAcha(R, m[0]); if (o && glVale(o, c)) v.add(o.id); } return v; }
  const GL_MAT = [[/portug/i, "lp"], [/inform/i, "ti"], [/racioc|l[óo]gic|matem/i, "rl"]], GL_LEI = [[/processual civil/i, "CPC 9099 12153"], [/processual penal/i, "CPP 9099"], [/penal/i, "CP"], [/constituc/i, "CF"], [/administrat/i, "SP10261 8429"], [/legisla|normas|interna/i, "850 963 1111 RI NS2 NS3A NS3B NS11"]];
  function glCtxDe(disc, fi, tx){
    const d = String(disc || ""), f = String(fi || ""), art = +((/\bart(?:s|igo)?\.?\s*(\d[\d.]*)/i.exec(tx || "") || [])[1] || "").replace(/\./g, "") || 0;
    if (/^LEI-/.test(f)) return {leis:[f.slice(4)], art}; const g = /^LP/.test(f) ? "lp" : /^TI/.test(f) ? "ti" : /^RLM/.test(f) ? "rl" : (GL_MAT.find(x => x[0].test(d)) || [])[1]; if (g) return {g};
    const l = /^TJ/.test(f) ? GL_LEI[5] : GL_LEI.find(x => x[0].test(d)); return l ? {leis:l[1].split(" "), art} : null;
  }
  // ---------- marcar no texto ----------
  const glLiga = () => lsGet("cad-gl") !== "0", GL_FORA = "button,a,summary,input,textarea,select,h4,.btn,.nota,.gl,.hint,.av-lei,.bz-na-lei,b.k";
  function glMarca(el, c, max){
    el.dataset.glOk = "1"; const R = c && glRe(c); if (!R) return []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nos = [], vis = new Set(), ac = []; while (w.nextNode()) if (!w.currentNode.parentElement.closest(GL_FORA)) nos.push(w.currentNode);
    nos.forEach(n => { R.re.lastIndex = 0; let m; while ((m = R.re.exec(n.nodeValue))){ const o = glAcha(R, m[0]); if (!o || vis.has(o.id) || !glVale(o, c)) continue; vis.add(o.id); if (!glFirme(o.id)) ac.push({n, i:m.index, l:m[0].length, o}); } });
    // poucas por trecho: antes as que já errou, depois as que têm par que se confunde, depois as mais raras no edital
    const pz = o => (glEst(o.id) ? 0 : 2) + (o.p < 0 ? 1 : 0), usa = ac.slice().sort((a, b) => pz(a.o) - pz(b.o) || a.o.n - b.o.n).slice(0, max).sort((a, b) => b.i - a.i);
    usa.forEach(x => { if (x.i + x.l < x.n.nodeValue.length) x.n.splitText(x.i + x.l); const t = x.i ? x.n.splitText(x.i) : x.n, s = document.createElement("span"); s.className = "gl"; s.dataset.gl = x.o.id; s.tabIndex = 0; s.setAttribute("role", "button"); s.setAttribute("aria-haspopup", "dialog"); t.replaceWith(s); s.append(t); });
    return ac.map(x => x.o.id);
  }
  function glArtigo(z){   // gaveta do artigo na correção e painel do Mapa da lei: a lei e o número vêm do botão "Abrir na lei seca"
    const b = z.querySelector("[data-leiver]"); if (!b) return; const [l, k] = b.dataset.leiver.split("|"), ids = glMarca(z, {leis:[l.replace(/^LEI-/, "")], art:+(k.match(/\d+/) || [0])[0]}, 6);
    if (ids.length > 2 && !readOnly) b.insertAdjacentHTML("beforebegin", `<button type="button" class="btn ghost sm" data-pal-ids="${ids.join()}">Palavras (${ids.length})</button>`);
  }
  let glT = 0, glIO = null; const glOlha = () => { clearTimeout(glT); glT = setTimeout(glPassa, 90); };
  function glPassa(){
    if (!estLoaded || !glLiga()) return; const novos = (r, s) => r ? [...r.querySelectorAll(s)].filter(x => !x.dataset.glOk) : [], tx = ":is(.rule,.explain)";
    const poe = (r, f) => { novos(r, tx).forEach(x => glMarca(x, f(x), 3)); novos(r, ".art-c").forEach(glArtigo); };
    try {
      const rv = reviewing && reviewing.it, q = run && run.qs && run.qs[run.idx], p = folha, sb = $("sheet-body");
      if (rv) poe($("review"), x => glCtxDe(rv.disciplina, "", x.textContent)); if (q) poe($("g-play"), x => glCtxDe(q.disc, q.fi, x.textContent));
      document.querySelectorAll("#list details[data-id][open]").forEach(e => { const it = items.find(i => i.id === e.dataset.id); if (it) poe(e, x => glCtxDe(it.disciplina, "", x.textContent)); });
      if (p && p.tipo === "teste" && p.qs && p.qs[p.pos] && p.qs[p.pos].resp){ const y = p.qs[p.pos].q; poe(sb, x => glCtxDe("", y.fi, x.textContent)); } else if (p && p.tipo === "mapalei") novos(sb, ".art-c").forEach(glArtigo);
      else if (p && p.tipo === "ficha" && /^LEI-/.test(p.id || "") && !cloze){ const A = novos(sb, ".arts .art"); if (A.length){ if (glIO) glIO.disconnect(); glIO = new IntersectionObserver(L => L.forEach(e => { if (!e.isIntersecting) return; glIO.unobserve(e.target); const h = e.target.querySelector("h4"), n = +((/art\.?\s*(\d[\d.]*)/i.exec(h ? h.textContent : "") || [])[1] || "").replace(/\./g, "") || 0; if (!e.target.dataset.glOk) glMarca(e.target, {leis:[p.id.slice(4)], art:n}, 5); }), {root:sb, rootMargin:"200px 0px"}); A.forEach(a => glIO.observe(a)); } }
    } catch(e){ console.error("[Central] palavras", e); }
  }
  ["g-play", "review", "list", "sheet-body"].forEach(id => { const e = $(id); if (e) new MutationObserver(glOlha).observe(e, {childList:true, subtree:true}); });
  // ---------- a agenda da palavra ----------
  function glNota(id, n){   // "ok" acertou, "no" errou ou não sabia, "sei" disse que já sabe
    if (!estLoaded || readOnly) return; const m = est.af ||= {}, q = "gl." + id, s = m[q];
    if (n === "sei") m[q] = [9, pmDias(30)]; else if (n === "no") m[q] = [0, pmDias(1)]; else if (!s) m[q] = [2, pmDias(CA_D[2])]; else if (s[1] <= today()){ const k = s[0] + 1; m[q] = k >= CA_D.length ? [9, pmDias(30)] : [k, pmDias(CA_D[k])]; }
    estSalvar(); if (glFirme(id)) document.querySelectorAll(`.gl[data-gl="${id}"]`).forEach(x => { const p = x.parentNode; x.replaceWith(...x.childNodes); p.normalize(); });
  }
  const glRef = o => { if (!o.r) return ""; const [l, a] = o.r.split("#"), f = leiFicha(l); return f ? `${leiSigla(f)}, art. ${a.replace(/^(\d+)/, n => (+n).toLocaleString("pt-BR") + (+n < 10 ? "º" : ""))}` : ""; };
  const glDef = o => `<p class="gl-d">${esc(o.d)}</p>${o.e ? `<p class="gl-e"><span>Exemplo:</span> ${esc(o.e)}.</p>` : ""}${o.p >= 0 && o.x ? `<p class="gl-c"><b>Não confunda com ${esc(GL[o.p].t)}.</b> ${esc(o.x)}</p>` : ""}`;
  const glLeiBtn = o => { const r = glRef(o); return r ? `<details class="gl-l" data-gl-lei="${esc(o.id)}"><summary>${esc(r)}</summary><p class="hint">Abrindo o texto da lei…</p></details>` : ""; };
  // o trecho do artigo em que a palavra aparece; sem ela (a palavra está só no título do crime, por exemplo), o caput
  document.addEventListener("toggle", e => {
    const d = e.target; if (!d.dataset || !d.dataset.glLei || !d.open || d.dataset.ok) return; d.dataset.ok = "1"; const o = glPor.get(d.dataset.glLei), [l, a] = o.r.split("#"), p = d.querySelector("p");
    fdLoad().then(() => leiDados(l)).then(f => { const x = f && f.arts.find(y => { const k = rotKey(y[0]); return k && !k.p && k.n + (k.s || "") === a; }); if (!x) throw 0; const re = o.f ? new RegExp(`(?<![A-Za-zÀ-ÿ])(?:${o.f})(?![A-Za-zÀ-ÿ])`, "i") : null, L = x[1].filter(y => y[3] !== 1), t = (re && L.find(y => re.test(y[0])) || L[0])[0], m = re && re.exec(t); p.className = ""; p.innerHTML = m ? esc(t.slice(0, m.index)) + `<mark>${esc(m[0])}</mark>` + esc(t.slice(m.index + m[0].length)) : esc(t); }).catch(() => { d.dataset.ok = ""; p.textContent = "Sem conexão com o texto da lei agora."; });
  }, true);
  // ---------- a janela da palavra ----------
  let glJan = null;   // {o, el, ops, r}
  function glAbre(id, el){ const o = glPor.get(id); if (!o) return; const s = glEst(id), L = o.z.map(i => GL[i]); glJan = {o, el, ops:!readOnly && (!s || s[1] <= today()) ? shuffle([o, o.p >= 0 ? L[0] : L[Math.floor(Math.random() * Math.min(2, L.length))]]) : null, r:""}; glPinta(); $("gl-jan").focus({preventScroll:true}); }
  function glFecha(volta){ const e = glJan && glJan.el; glJan = null; glPinta(); if (volta && e && e.isConnected) e.focus({preventScroll:true}); }
  function glPinta(){
    let j = $("gl-jan"); if (!glJan){ if (j) j.remove(); return; } if (!j){ j = document.createElement("div"); j.id = "gl-jan"; j.setAttribute("role", "dialog"); j.tabIndex = -1; document.body.append(j); } const {o, ops, r} = glJan; j.setAttribute("aria-label", o.t);
    j.innerHTML = `<div class="gl-h"><b>${esc(o.t)}</b><small>${esc(GL_G[o.g][1])}</small><button type="button" class="gl-x" data-gl-x aria-label="Fechar">✕</button></div>${ops && !r ? `<p class="gl-q">O que quer dizer?</p><div class="gl-o">${ops.map((x, i) => `<button type="button" data-gl-r="${i}">${esc(x.d)}</button>`).join("")}</div><button type="button" class="lnk" data-gl-r="-1">Não sei, mostrar</button>`
      : `<div role="status">${r ? `<p class="gl-v ${r === "ok" ? "ok" : "no"}">${r === "ok" ? "Isso." : r === "no" ? `Essa é a definição de ${esc(glJan.mk.t)}. O certo:` : "Volta amanhã, para conferir."}</p>` : ""}${glDef(o)}</div>${glLeiBtn(o)}<div class="row">${readOnly || glFirme(o.id) && !r ? "" : `<button type="button" class="btn sm" data-gl-sei>Já sei esta palavra</button>`}<button type="button" class="btn ghost sm" data-gl-x>Fechar</button></div>`}`;
    const e = glJan.el; j.style.cssText = ""; if (e && e.isConnected && innerWidth >= 900){ const a = e.getBoundingClientRect(), w = 400, h = j.offsetHeight, cima = a.bottom + h + 14 > innerHeight && a.top - h - 10 > 0; j.style.cssText = `left:${Math.max(12, Math.min(innerWidth - w - 12, a.left - 20))}px;right:auto;bottom:auto;top:${cima ? a.top - h - 10 : Math.max(10, Math.min(a.bottom + 8, innerHeight - h - 12))}px;width:${w}px`; }
  }
  function glResp(i){ const g = glJan; if (!g || g.r || !g.ops) return; const x = g.ops[i]; g.r = !x ? "ver" : x === g.o ? "ok" : "no"; g.mk = x; glNota(g.o.id, g.r === "ok" ? "ok" : "no"); glPinta(); const b = document.querySelector("#gl-jan .row .btn:last-child"); if (b) b.focus({preventScroll:true}); }
  document.addEventListener("click", e => {
    const t = e.target.closest ? e.target : null; if (!t) return; const g = t.closest(".gl[data-gl]"), sl = getSelection(); if (g && !(sl && !sl.isCollapsed)){ e.preventDefault(); e.stopPropagation(); glAbre(g.dataset.gl, g); return; }
    if (!glJan) return; const j = t.closest("#gl-jan"); if (!j){ glFecha(); return; } const b = t.closest("button"); if (!b) return; e.stopPropagation(); const d = b.dataset;
    if (d.glR != null) glResp(+d.glR); else if (d.glX != null) glFecha(true); else if (d.glSei != null){ glNota(glJan.o.id, "sei"); glFecha(); toast("Palavra firme: não será mais marcada."); if (folha && folha.tipo === "pal" && folha.tela === "lista"){ folha.manter = true; folhaRender(); } }
  }, true);
  addEventListener("keydown", e => {
    const g = e.target.closest && e.target.closest(".gl[data-gl]"); if (g && !glJan && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); e.stopImmediatePropagation(); glAbre(g.dataset.gl, g); return; } if (!glJan || e.key === "Tab") return;
    if (e.key === "Escape"){ e.preventDefault(); glFecha(true); } else if (/^[12]$/.test(e.key) && glJan.ops && !glJan.r){ e.preventDefault(); glResp(+e.key - 1); } e.stopImmediatePropagation();
  }, true);
  // ---------- a ferramenta: lista, busca e treino ----------
  let glErrM = null;
  function glDosErros(){   // palavras que aparecem na regra e na explicação dos erros abertos, das mais repetidas para as menos
    const k = today() + "|" + items.length; if (glErrM && glErrM.k === k) return glErrM.l; const c = new Map();
    items.forEach(it => { if (it.dominada || errArq(it) || /atualidades/i.test(it.disciplina || "")) return; const t = [it.regra, it.gatilho, it.explicacao].filter(Boolean).join(" "), x = glCtxDe(it.disciplina, "", t); if (x) glNoTexto(t, x).forEach(id => c.set(id, (c.get(id) || 0) + 1)); });
    glErrM = {k, l:[...c].sort((a, b) => b[1] - a[1]).map(x => x[0])}; return glErrM.l;
  }
  function glEscolhe(m){   // vencidas, depois as dos erros, depois as que mais aparecem no edital
    const ve = shuffle(glVence()), nova = o => !glEst(o.id), er = glDosErros().map(i => glPor.get(i)).filter(nova); if (m === "so") return ve.slice(0, GL_N); if (m === "erros") return er.slice(0, GL_N);
    const g = m && m[0] === "g" ? +m.slice(1) : -1, no = o => g < 0 || o.g === g, v = new Set(ve.filter(no)), resto = GL.filter(o => no(o) && nova(o)).sort((a, b) => b.n * (.7 + Math.random() * .6) - a.n * (.7 + Math.random() * .6)); er.filter(no).slice(0, 6).forEach(o => v.add(o)); resto.forEach(o => v.add(o));
    if (v.size < GL_N) shuffle(GL.filter(no)).forEach(o => v.add(o)); return [...v].slice(0, GL_N);
  }
  // palavra nova: da palavra para a definição; palavra que volta: da definição para a palavra, que é mais difícil
  function glItem(o, volta){ const s = glEst(o.id), inv = volta ? !volta.inv : !!s && s[0] > 0, L = o.z.map(i => GL[i]), er = o.p >= 0 ? [L[0], ...shuffle(L.slice(1))] : shuffle(L); return {o, inv, volta:!!volta, ops:shuffle([o, ...er.slice(0, inv ? 3 : 2)])}; }
  function palTreina(L, volta){ L = L.filter(Boolean); if (!L.length){ toast("Nenhuma palavra para hoje."); return; } folhaAbrir({tipo:"pal", tela:"treino", fila:shuffle(L.slice()).map(o => glItem(o)), total:L.length, pos:0, r:null, ok:0, no:[], volta:volta || null}); }
  function palAbre(so){ fdLoad().catch(() => {}); if (so) palTreina(glEscolhe("so")); else folhaAbrir({tipo:"pal", tela:"lista", b:"", ab:[]}); }
  const palI = o => { const s = glEst(o.id), c = glFirme(o.id) ? "firme" : !s ? "novo" : s[0] ? "meio" : "fraco"; return `<details class="pal-i"><summary><i class="as-${c}" aria-hidden="true"></i><span>${esc(o.t)}</span></summary>${glDef(o)}${glLeiBtn(o)}</details>`; };
  function palLista(){ const p = folha, n = semAcento(p.b.trim()), z = $("pal-l"); if (!z) return;
    if (n){ const L = GL.filter(o => semAcento(o.t).includes(n)).concat(GL.filter(o => !semAcento(o.t).includes(n) && semAcento(o.d + " " + o.x).includes(n))).slice(0, 40); z.innerHTML = L.length ? L.map(palI).join("") : `<p class="hint">Nenhuma palavra com “${esc(p.b.trim())}”.</p>`; return; }
    z.innerHTML = GL_G.map((g, i) => { const L = GL.filter(o => o.g === i), f = L.filter(o => glFirme(o.id)).length; return `<details class="pal-g" data-pal-g="${i}"${p.ab.includes(i) ? " open" : ""}><summary><b>${esc(g[1])}</b><small>${f ? `${f} de ${L.length} firmes` : `${L.length} palavras`}</small></summary><div class="pal-in">${p.ab.includes(i) ? palG(i) : ""}</div></details>`; }).join("");
  }
  const palG = i => `<div class="row"><button type="button" class="btn sm" data-pal-tr="g${i}">Treinar 10 deste grupo</button></div>${GL.filter(o => o.g === i).sort((a, b) => a.t.localeCompare(b.t, "pt-BR")).map(palI).join("")}`;
  function palRender(t, b){
    const p = folha; t.textContent = "Palavras"; if (!estLoaded){ b.innerHTML = `<p class="hint">Abrindo…</p>`; return; }
    if (p.tela === "lista"){ const f = GL.filter(o => glFirme(o.id)).length, v = glVence().length, e = glDosErros().filter(i => !glEst(i)).length;
      b.innerHTML = `<div class="pal"><p class="cam-t"><b>${f ? `${f} de ${GL.length}` : GL.length}</b><span>${f ? "palavras firmes." : "palavras da lei, do Português, da Informática e da Lógica."}</span></p>${readOnly ? "" : `<div class="row"><button type="button" class="btn primary" data-pal-tr="${v ? "so" : ""}">${v ? `Rever ${v > GL_N ? `${GL_N} de ${v}` : v} de hoje` : `Treinar ${GL_N}`}</button>${v ? `<button type="button" class="btn" data-pal-tr="">Treinar ${GL_N}</button>` : ""}${e ? `<button type="button" class="btn" data-pal-tr="erros">${e > GL_N ? GL_N : e} dos seus erros</button>` : ""}</div>`}<label class="field">Procurar<input type="search" id="pal-b" value="${esc(p.b)}" placeholder="preclusão, ênclise, cookie…" autocomplete="off"></label><div id="pal-l"></div><label class="check"><input type="checkbox" id="pal-m" ${glLiga() ? "checked" : ""}><span>Marcar as palavras na leitura da lei e na correção. Um toque nelas mostra o que querem dizer.</span></label></div>`; palLista(); return; }
    const o = p.fila[p.pos], vo = p.volta ? `<button type="button" class="btn" data-pal-volta>${p.volta.tipo === "mapalei" ? "Ler o artigo" : "Voltar"}</button>` : `<button type="button" class="btn ghost" data-palavras>Todas as palavras</button>`;
    if (!o){ b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.total} de primeira</strong><p>${p.no.length ? "As que você errou voltam amanhã." : "Todas certas de primeira. Voltam em 7 dias, para firmar."}</p>${p.no.length ? `<h4>Palavras para amanhã</h4><ul>${p.no.map(x => `<li><b>${esc(x.t)}</b><span>${esc(x.d)}${x.p >= 0 && x.x ? " " + esc(x.x) : ""}</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-pal-tr="">Mais ${GL_N}</button>${vo}</div></div>`; return; }
    const x = o.o, r = p.r, c = r === x;
    b.innerHTML = `<div class="pm tk pal-t"><div class="pm-cab"><span>${o.volta ? "de novo · " : ""}${esc(GL_G[x.g][1])}</span><span>${p.pos + 1} de ${p.fila.length}</span></div>${o.inv ? `<p class="fx-q">${esc(x.d)}</p><p class="hint">Que palavra é esta?</p>` : `<p class="fx-q">O que quer dizer <b>${esc(x.t)}</b>?</p>`}<div class="pal-o${o.inv ? " inv" : ""}">${o.ops.map((y, i) => `<button type="button" data-pal-r="${i}" ${r ? "disabled" : ""} class="${r ? y === x ? "bom" : y === r ? "ruim" : "" : ""}">${esc(o.inv ? y.t : y.d)}</button>`).join("")}</div>${r ? `<div class="pm-pq ${c ? "" : "ruim"}" role="status"><b>${c ? "Isso." : o.inv ? `${esc(x.t)}.` : `Essa é a definição de ${esc(r.t)}.`}</b>${!c && o.inv ? ` ${esc(r.t)}: ${esc(r.d)}` : ""}${x.e ? `<p class="gl-e"><span>Exemplo:</span> ${esc(x.e)}.</p>` : ""}${x.p >= 0 && x.x ? `<p class="gl-c"><b>Não confunda com ${esc(GL[x.p].t)}.</b> ${esc(x.x)}</p>` : ""}${glLeiBtn(x)}</div><button type="button" class="btn big primary" data-pal-px>${p.pos + 1 < p.fila.length ? "Próxima" : "Ver resultado"}</button>` : ""}</div>`;
  }
  function palResp(i){ const p = folha, o = p.fila[p.pos]; if (!o || p.r) return; p.r = o.ops[i]; const c = p.r === o.o; if (!o.volta){ if (c) p.ok++; else { p.no.push(o.o); p.fila.push(glItem(o.o, o)); } glNota(o.o.id, c ? "ok" : "no"); } folhaRender(); const b = document.querySelector("#sheet-body [data-pal-px]"); if (b) b.focus({preventScroll:true}); }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "pal") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    if (d.palR != null) palResp(+d.palR); else if (d.palPx != null){ p.pos++; p.r = null; folhaRender(); $("sheet-body").scrollTop = 0; } else if (d.palTr != null) palTreina(glEscolhe(d.palTr)); else if (d.palVolta != null){ folha = p.volta; folha.manter = true; folhaRender(); } });
  $("sheet-body").addEventListener("input", e => { if (e.target.id === "pal-b" && folha && folha.tipo === "pal"){ folha.b = e.target.value; palLista(); } });
  $("sheet-body").addEventListener("change", e => { if (e.target.id === "pal-m"){ lsSet("cad-gl", e.target.checked ? "1" : "0"); if (!e.target.checked) document.querySelectorAll(".gl[data-gl]").forEach(x => x.replaceWith(...x.childNodes)); } });
  document.addEventListener("toggle", e => { const d = e.target; if (!d.dataset || d.dataset.palG == null || !folha || folha.tipo !== "pal") return; const i = +d.dataset.palG, z = d.querySelector(".pal-in"), A = folha.ab; if (d.open){ if (!A.includes(i)) A.push(i); if (!z.firstChild) z.innerHTML = palG(i); } else if (A.includes(i)) A.splice(A.indexOf(i), 1); }, true);
  document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-palavras],[data-pal-ids]"); if (!t) return; e.preventDefault(); if (t.dataset.palIds){ const vo = folha && !$("sheet").hidden && /^(mapalei|ficha)$/.test(folha.tipo) ? folha : null; palTreina(t.dataset.palIds.split(",").map(i => glPor.get(i)).slice(0, GL_N), vo); } else palAbre(); });
  if (window.__SEED) window.__gl = {GL, GL_G, glRe, glVale, glNoTexto, glCtxDe, glDosErros, glEscolhe, glVence, glFirme, glNota, glPassa, palAbre, palTreina, f:() => folha, jan:() => glJan, est:() => est.af};
