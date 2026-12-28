  // ---------- 28/12/2026 (v695): Aulas do Estratégia dentro da Central ----------
  // Pedido dele: "quero que a central tenha todo o conteúdo que eu baixei do estratégia". O texto, as tabelas, as figuras e as questões das
  // aulas ficam no banco, na coleção "estrategia", que tem regra própria: só o dono da Central lê e grava (nem quem abre pelo link, nem editor).
  // NADA do conteúdo entra em arquivo, código, repositório, backup nem no envio para o app: material pago. Só este leitor é código.
  //   estrategia/idx            {v, d:[[disciplina, [[curso, nome, grupo, [[nº, título, páginas, questões, questões VUNESP, partes de texto, partes de figura], …]], …]], …]}
  //   estrategia/t~CURSO~N~P    {z} parte P do JSON da aula, gzip em base64: {p:[páginas], q:[questões], im:{figura: parte}}
  //   estrategia/i~CURSO~N~P    {m:{figura: webp em base64}}
  // Bloco de página: "texto" | ["h",nível,t] | ["b",t,recuo] | ["q",[blocos]] (caixa) | ["t",[linhas]] (0 = célula unida) | ["i",id,larg,alt,texto] | ["Q",nº da questão].
  const LEIT_COL = "estrategia", LEIT_EST = {"\ue000":"b", "\ue001":"b m", "\ue002":"r", "\ue003":"i", "\ue005":"sb", "\ue006":"sp"};
  let leitIdx = null, leitAt = null, leitSeq = 0, leitObs = null, leitFoco = null, leitTempo = 0, leitVai = 0;
  const leitCache = new Map(), leitFigs = new Map();
  const leitPos = () => { try { return JSON.parse(lsGet("leit-pos") || "{}") || {}; } catch(_){ return {}; } };
  const leitSeco = t => String(t || "").replace(/[\ue000-\ue010]/g, "");
  const leitFmt = t => esc(t).replace(/([\ue000-\ue003\ue005\ue006]+)|\ue004/g, (m, a) => a ? `<span class="${[...a].map(c => LEIT_EST[c]).join(" ")}">` : "</span>");
  const leitTodas = () => (leitIdx ? leitIdx.d : []).flatMap(([d, cs]) => cs.flatMap(([k, nome, g, as]) => as.map(a => ({d, k, nome, g, n:a[0], t:a[1], pg:a[2], nq:a[3], nv:a[4], pt:a[5], pi:a[6]}))));
  const leitAcha = (k, n) => leitTodas().find(a => a.k === k && a.n === +n) || null;
  const leitGet = async id => { const s = await db.collection(LEIT_COL).doc(id).get(); return s && s.exists ? s.data() : null; };
  // o índice é pequeno e chega depois da abertura; sem ele (app, link de outra pessoa) os botões "Ler na Central" nem aparecem
  async function leitLigar(){
    for (let i = 0; i < 40 && !db; i++) await new Promise(r => setTimeout(r, 500));
    if (!db || leitIdx) return;
    try { const j = await leitGet("idx"); if (j && Array.isArray(j.d)){ leitIdx = dbCopia(j); document.documentElement.classList.add("leit-on"); } } catch(_){}
  }
  async function leitAbrirZ(b64){
    const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }
  function leitAula(a){
    const id = a.k + "~" + a.n; if (leitCache.has(id)) return leitCache.get(id);
    const p = (async () => {
      const ps = await Promise.all(Array.from({length:a.pt}, (_, i) => leitGet(`t~${id}~${i}`)));
      if (ps.some(x => !x)) throw new Error("falta");
      const bs = await Promise.all(ps.map(x => leitAbrirZ(x.z)));
      return JSON.parse(bs.map(b => new TextDecoder().decode(b)).join(""));
    })();
    leitCache.set(id, p); p.catch(() => leitCache.delete(id)); return p;
  }
  function leitFig(a, parte){
    const id = `i~${a.k}~${a.n}~${parte}`; if (leitFigs.has(id)) return leitFigs.get(id);
    const p = leitGet(id).then(x => (x && x.m) || {}); leitFigs.set(id, p); p.catch(() => leitFigs.delete(id));
    if (leitFigs.size > 60) leitFigs.delete(leitFigs.keys().next().value);
    return p;
  }

  // ---------- desenho ----------
  function leitTab(ls){
    const L = ls.map(r => { const o = []; r.forEach(c => { if (c === 0 && o.length) o[o.length - 1].n++; else o.push({t:c || "", n:1}); }); return o; });
    const uma = L.length > 1 && L[0].length === 1 && L[0][0].n > 1;   // 1ª linha é o título da tabela
    return `<div class="lt-tb"><table>${L.map((r, i) => `<tr>${r.map(c => { const h = i === 0 || uma && i === 1 ? "th" : "td"; return `<${h}${c.n > 1 ? ` colspan="${c.n}"` : ""}>${leitFmt(c.t)}</${h}>`; }).join("")}</tr>`).join("")}</table></div>`;
  }
  function leitBloco(b, A){
    if (typeof b === "string") return `<p>${leitFmt(b)}</p>`;
    switch (b[0]){
      case "h": return `<h${b[1] + 2}>${leitFmt(b[2])}</h${b[1] + 2}>`;
      case "b": return `<p class="lt-li${b[2] ? " n2" : ""}">${leitFmt(b[1])}</p>`;
      case "q": if (b[1].every(x => Array.isArray(x) && x[0] === "h")) return b[1].map(x => leitBloco(x, A)).join("");   // moldura só de título
        return `<div class="lt-cx">${b[1].map(x => leitBloco(x, A)).join("")}</div>`;
      case "t": return leitTab(b[1]);
      case "i": return `<img class="lt-im" data-lt-im="${esc(b[1])}" alt="${esc(clip(b[4] || "Figura da aula", 300))}" style="width:${Math.round(b[2] * 1.4)}px;aspect-ratio:${+b[2]}/${+b[3]}">`;
      case "Q": return A ? leitQ(A, b[1]) : "";
    }
    return "";
  }
  const leitVunesp = q => /VUNESP/i.test((q.m || []).join(" "));
  function leitQ(A, i){
    const q = A.j.q[i]; if (!q) return ""; const r = A.resp[i];
    const alts = q.a.map((x, k) => { const l = LETTERS[k], cl = r ? (l === q.g ? " ok" : l === r ? " no" : "") : "";
      return `<button type="button" class="lt-alt${cl}" data-lt-r="${i}|${l}"${r ? " disabled" : ""}><b>${l}</b><span>${x.map(y => typeof y === "string" ? leitFmt(y) : leitBloco(y)).join(" ")}</span></button>`; }).join("");
    const certo = r && r === q.g;
    return `<section class="lt-q" id="lt-q${i}" aria-label="Questão ${i + 1}"><p class="lt-qm"><b>Questão ${i + 1}</b>${leitVunesp(q) ? ` <span class="chip done">VUNESP</span>` : ""} ${esc((q.m || []).join(" · "))}</p>
      ${q.e.map(x => leitBloco(x)).join("")}<div class="lt-alts">${alts}</div>
      ${r ? `<p class="lt-rs ${certo ? "ok" : "no"}" role="status">${!q.g ? "A aula não trouxe o gabarito desta questão." : certo ? "Certa." : `Errada. Gabarito: ${esc(q.g)}.`}</p>${q.c.length ? `<details class="lt-cm"${certo ? "" : " open"}><summary>Comentário do professor</summary>${q.c.map(x => leitBloco(x)).join("")}</details>` : ""}
        ${q.g && !certo ? `<button type="button" class="btn sm" data-lt-cad="${i}"${A.salvo.has(i) ? " disabled" : ""}>${A.salvo.has(i) ? "No Caderno" : "Salvar no Caderno"}</button>` : ""}` : q.a.length ? "" : `<button type="button" class="btn sm" data-lt-r="${i}|-">Ver gabarito e comentário</button>`}</section>`;
  }
  function leitCasca(){
    let e = $("leitor"); if (e) return e;
    e = document.createElement("div"); e.id = "leitor"; e.hidden = true; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "Aulas do Estratégia");
    e.innerHTML = `<div class="lt-top"><button type="button" class="btn sm" id="lt-volta">Voltar</button><div class="lt-tit" id="lt-tit"></div><div class="lt-ac" id="lt-ac"></div></div><div class="lt-corpo" id="lt-corpo" tabindex="-1"></div>`;
    document.body.appendChild(e);
    e.addEventListener("click", leitClique);
    e.addEventListener("submit", ev => { ev.preventDefault(); if (ev.target.id === "lt-fb") leitBuscar(); if (ev.target.id === "lt-fp"){ leitIr(+$("lt-pg").value); } });
    document.addEventListener("keydown", ev => { if (e.hidden) return; if (ev.key === "Escape"){ ev.stopPropagation(); leitVoltar(); return; }
      if (ev.key !== "Tab") return; const f = [...e.querySelectorAll("button,input,select,summary,a[href]")].filter(x => !x.disabled && x.offsetParent); if (!f.length) return;
      if (ev.shiftKey && document.activeElement === f[0]){ ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && document.activeElement === f[f.length - 1]){ ev.preventDefault(); f[0].focus(); } }, true);
    $("lt-corpo").addEventListener("scroll", () => { clearTimeout(leitTempo); leitTempo = setTimeout(leitMarca, 180); }, {passive:true});
    return e;
  }
  function leitAbre(k, n, pg){
    if (!leitIdx){ toast("As aulas ficam só na Central do claude.ai, na sua conta."); return; }
    const e = leitCasca(); if (e.hidden){ leitFoco = document.activeElement; e.hidden = false; document.documentElement.classList.add("travado"); }
    const a = k ? leitAcha(k, n) : null; if (a) leitLer(a, pg); else leitLista();
  }
  function leitFecha(){
    const e = $("leitor"); if (!e || e.hidden) return; leitMarca(); leitSeq++; if (leitObs) leitObs.disconnect(); e.hidden = true; $("lt-corpo").innerHTML = ""; leitAt = null;
    if ($("sheet").hidden) document.documentElement.classList.remove("travado");
    if (leitFoco && leitFoco.isConnected) leitFoco.focus();
  }
  const leitVoltar = () => { if (leitAt){ leitMarca(); leitLista(); } else leitFecha(); };
  let leitUlt = {d:"", q:""};
  function leitLista(){
    leitSeq++; if (leitObs) leitObs.disconnect(); const d0 = leitAt ? leitAt.a.d : leitUlt.d; leitAt = null; const T = leitTodas(), P = leitPos();
    $("lt-tit").innerHTML = `<b>Aulas do Estratégia</b><small>${T.length} aulas, ${T.reduce((s, a) => s + a.pg, 0).toLocaleString("pt-BR")} páginas, ${T.reduce((s, a) => s + a.nq, 0).toLocaleString("pt-BR")} questões comentadas</small>`; $("lt-ac").innerHTML = "";
    const ult = Object.entries(P).sort((x, y) => y[1][1] - x[1][1]).slice(0, 3).map(([id, v]) => { const [k, n] = id.split("~"), a = leitAcha(k, n); return a && {a, p:v[0]}; }).filter(Boolean);
    $("lt-corpo").innerHTML = `<div class="lt-pag"><form id="lt-fb" class="lt-fb"><label for="lt-bq">Buscar dentro das aulas</label><div><input id="lt-bq" type="search" value="${esc(leitUlt.q)}" placeholder="citação por hora certa"><select id="lt-bd" aria-label="Matéria">${leitIdx.d.map(([d]) => `<option${d === d0 ? " selected" : ""}>${esc(d)}</option>`).join("")}</select><button class="btn sm primary" type="submit">Buscar</button></div></form><div id="lt-res" aria-live="polite"></div>
      ${ult.length ? `<h3>Continuar</h3><ul class="lt-l">${ult.map(({a, p}) => `<li>${leitItem(a, p)}</li>`).join("")}</ul>` : ""}
      ${leitIdx.d.map(([d, cs]) => `<details class="lt-d"${d === d0 ? " open" : ""}><summary><b>${esc(d)}</b><span>${(n => `${n} aula${n > 1 ? "s" : ""}`)(cs.reduce((s, c) => s + c[3].length, 0))}</span></summary>${cs.map(([k, nome, g]) => `<h4>${esc(g)}${nome !== d ? " · " + esc(nome) : ""}</h4><ul class="lt-l">${T.filter(a => a.k === k).map(a => `<li>${leitItem(a, (P[a.k + "~" + a.n] || [])[0])}</li>`).join("")}</ul>`).join("")}</details>`).join("")}</div>`;
    $("lt-corpo").scrollTop = 0; $("lt-corpo").focus();
  }
  const leitItem = (a, p) => `<button type="button" data-lt="${esc(a.k)}|${a.n}${p ? "|" + p : ""}"><b>${a.n}. ${esc(a.t)}</b><small>${a.pg} pág.${a.nq ? ` · ${a.nq} questões${a.nv ? ` (${a.nv} VUNESP)` : ""}` : ""}${p ? ` · parou na ${p}` : ""}</small></button>`;
  async function leitLer(a, pg){
    const s = ++leitSeq; if (leitObs) leitObs.disconnect(); leitAt = {a, j:null, resp:{}, salvo:new Set(), modo:"aula", so:false, pg:1};
    $("lt-tit").innerHTML = `<b>${a.n}. ${esc(a.t)}</b><small>${esc(a.g)} · ${esc(a.nome)}</small>`; $("lt-ac").innerHTML = ""; $("lt-corpo").innerHTML = `<div class="lt-pag"><p class="hint" role="status">Abrindo a aula…</p></div>`; $("lt-corpo").focus();
    let j; try { j = await leitAula(a); } catch(_){ if (s === leitSeq) $("lt-corpo").innerHTML = `<div class="lt-pag"><p role="status">Não deu para abrir esta aula agora. Confira a conexão.</p><button type="button" class="btn sm" data-lt="${esc(a.k)}|${a.n}|${pg || 1}">Tentar de novo</button></div>`; return; }
    if (s !== leitSeq) return; leitAt.j = j; leitModo("aula", pg || (leitPos()[a.k + "~" + a.n] || [1])[0]);
  }
  function leitModo(m, pg){
    const A = leitAt, a = A.a, j = A.j; A.modo = m; if (leitObs) leitObs.disconnect();
    const nv = j.q.filter(leitVunesp).length;
    $("lt-ac").innerHTML = `${j.q.length ? `<div class="lt-seg" role="group" aria-label="O que ver"><button type="button" data-lt-m="aula" aria-pressed="${m === "aula"}">Aula</button><button type="button" data-lt-m="q" aria-pressed="${m === "q"}">Questões ${j.q.length}</button></div>` : ""}${m === "aula" ? `<form id="lt-fp" class="lt-fp"><label for="lt-pg">pág.</label><input id="lt-pg" type="number" min="1" max="${j.p.length}" value="1" inputmode="numeric"><span>de ${j.p.length}</span></form>` : nv ? `<label class="lt-so"><input type="checkbox" id="lt-so"${A.so ? " checked" : ""}> só VUNESP (${nv})</label>` : ""}`;
    if ($("lt-so")) $("lt-so").onchange = ev => { A.so = ev.target.checked; leitModo("q"); };
    const c = $("lt-corpo");
    if (m === "q"){ c.innerHTML = `<div class="lt-pag">${j.q.map((q, i) => A.so && !leitVunesp(q) ? "" : leitQ(A, i)).join("")}</div>`; c.scrollTop = 0; }
    else {
      const toc = j.p.flatMap((p, i) => p.flatMap(b => b[0] === "q" && Array.isArray(b) ? b[1] : [b]).filter(b => Array.isArray(b) && b[0] === "h" && b[1] < 3).map(b => [leitSeco(b[2]), i + 1])).filter((x, i, l) => x[0].length > 2 && (!i || l[i - 1][0] !== x[0]));
      c.innerHTML = `<div class="lt-pag">${toc.length > 2 ? `<details class="lt-d"><summary><b>Nesta aula</b><span>${toc.length} tópicos</span></summary><ul class="lt-l toc">${toc.map(([t, p]) => `<li><button type="button" data-lt-p="${p}">${esc(clip(t, 90))}<small>${p}</small></button></li>`).join("")}</ul></details>` : ""}
        ${j.p.map((p, i) => `<section class="lt-p" id="lt-p${i + 1}" aria-label="Página ${i + 1}"><span class="lt-n" aria-hidden="true">${i + 1}</span>${p.map(b => leitBloco(b, A)).join("")}</section>`).join("")}</div>`;
      leitIr(pg || 1);
    }
    leitImgs(c);
  }
  // figura só vem do banco quando chega perto da tela
  function leitImgs(raiz){
    const A = leitAt; if (!A || !A.j) return;
    if (!raiz.id || raiz.id !== "lt-corpo"){ raiz.querySelectorAll("img[data-lt-im]").forEach(i => leitObs && leitObs.observe(i)); return; }
    leitObs = new IntersectionObserver(es => es.forEach(async x => { if (!x.isIntersecting) return; const im = x.target, h = im.dataset.ltIm; if (leitObs) leitObs.unobserve(im); const p = (A.j.im || {})[h]; if (p == null) return;
      try { const m = await leitFig(A.a, p); if (m[h] && /^[A-Za-z0-9+/=]+$/.test(m[h])) im.src = "data:image/webp;base64," + m[h]; else im.classList.add("falta"); } catch(_){ im.classList.add("falta"); } }), {root:raiz, rootMargin:"900px 0px"});
    raiz.querySelectorAll("img[data-lt-im]").forEach(i => leitObs.observe(i));
  }
  function leitIr(p){
    const A = leitAt; if (!A || !A.j || !(p >= 1)) return; p = Math.min(Math.round(p), A.j.p.length); const e = $("lt-p" + p), c = $("lt-corpo"); if (!e) return;
    // página fora da tela tem altura estimada: ao desenhar as de cima a posição muda, então acerta de novo até parar
    const s = ++leitVai; let n = 0, certo = 0; A.indo = true;
    const vai = () => { if (s !== leitVai) return; if (!e.isConnected){ A.indo = false; return; } const x = e.getBoundingClientRect().top - c.getBoundingClientRect().top - 6, fim = x > 0 && c.scrollTop + c.clientHeight >= c.scrollHeight - 2;
      if (Math.abs(x) > 1.5 && !fim){ c.scrollTop += x; certo = 0; } else certo++; if (certo < 3 && ++n < 40) requestAnimationFrame(vai); else { A.indo = false; leitMarca(p); } };
    vai(); if ($("lt-pg")) $("lt-pg").value = p; A.pg = p;
  }
  function leitMarca(fixa){
    const A = leitAt, c = $("lt-corpo"); if (!A || !A.j || A.modo !== "aula" || !c || A.indo) return;
    let p = typeof fixa === "number" ? fixa : 0;
    if (!p){ const y = c.getBoundingClientRect().top + 60; let a = 1, b = A.j.p.length; while (a < b){ const m = (a + b + 1) >> 1; if ($("lt-p" + m).getBoundingClientRect().top <= y) a = m; else b = m - 1; } p = a; }
    A.pg = p; const i = $("lt-pg"); if (i && document.activeElement !== i) i.value = p;
    const P = leitPos(); P[A.a.k + "~" + A.a.n] = [p, Date.now()];
    lsSet("leit-pos", JSON.stringify(Object.fromEntries(Object.entries(P).sort((x, y) => y[1][1] - x[1][1]).slice(0, 250))));
  }
  // busca no texto inteiro das aulas da matéria: baixa cada aula uma vez e procura no aparelho
  const leitTexto = b => typeof b === "string" ? b : b[0] === "h" ? b[2] : b[0] === "b" ? b[1] : b[0] === "q" ? b[1].map(leitTexto).join(" ") : b[0] === "t" ? b[1].flat().filter(Boolean).join(" ") : b[0] === "i" ? b[4] || "" : "";
  async function leitBuscar(){
    const q = $("lt-bq").value.trim(), d = $("lt-bd").value, o = $("lt-res"); leitUlt = {d, q}; if (q.length < 3){ o.innerHTML = `<p class="hint">Escreva pelo menos 3 letras.</p>`; return; }
    const s = ++leitSeq, as = leitTodas().filter(a => a.d === d), alvoB = normTxt(q), ps = alvoB.split(/\s+/).filter(w => w.length > 2), R = []; let feitas = 0, falhas = 0;
    const fila = as.slice(), um = async () => { for (let a; (a = fila.shift());){ if (s !== leitSeq) return; try { const j = await leitAula(a);
        j.p.forEach((p, i) => { const t = leitSeco(p.map(b => b[0] === "Q" && Array.isArray(b) ? (x => x ? x.e.concat(x.a.flat(), x.c).map(leitTexto).join(" ") : "")(j.q[b[1]]) : leitTexto(b)).join(" ")), n = normTxt(t), ex = n.split(alvoB).length - 1; if (!ex && !(ps.length > 1 && ps.every(w => n.includes(w)))) return;
          const tit = normTxt(a.t + " " + p.filter(b => b[0] === "h" && Array.isArray(b)).map(b => b[2]).join(" ")); const c = Math.max(0, n.indexOf(ex ? alvoB : ps[0]) - 60); R.push({a, p:i + 1, s:Math.min(ex, 6) * 2 + (tit.includes(alvoB) ? 8 : 0) + (ex ? 4 : 0) + (a.g === "Pós-edital" ? .5 : 0), t:(c ? "…" : "") + t.slice(c, c + 190) + "…"}); });
      } catch(_){ falhas++; } feitas++; if (s === leitSeq) o.innerHTML = `<p class="hint">Lendo as aulas de ${esc(d)}: ${feitas} de ${as.length}…</p>`; } };
    await Promise.all([um(), um(), um(), um()]); if (s !== leitSeq || !o.isConnected) return;
    R.sort((x, y) => y.s - x.s); const por = new Map(), L = R.filter(r => { const k = r.a.k + r.a.n, n = por.get(k) || 0; por.set(k, n + 1); return n < 3; }).slice(0, 25);
    o.innerHTML = `<h3>${R.length ? `${R.length} página${R.length > 1 ? "s" : ""} com “${esc(q)}”` : `Nada com “${esc(q)}” em ${esc(d)}`}</h3>${falhas ? `<p class="hint">${falhas} aula${falhas > 1 ? "s não abriram" : " não abriu"} agora.</p>` : ""}<ul class="lt-l">${L.map(r => `<li><button type="button" data-lt="${esc(r.a.k)}|${r.a.n}|${r.p}"><b>${esc(r.a.t)}, página ${r.p}</b><small>${esc(r.a.g)} · ${esc(r.a.nome)}</small><span>${esc(r.t)}</span></button></li>`).join("")}</ul>`;
  }
  async function leitCaderno(i){
    const A = leitAt, q = A.j.q[i]; if (!db || readOnly || A.salvo.has(i)) return; A.salvo.add(i);
    const tx = b => leitTexto(b) && b[0] !== "i" || typeof b === "string" ? leitSeco(leitTexto(b)) : `[figura: aula ${A.a.n}, página ${q.pg}]`, alts = {}; q.a.forEach((x, k) => { alts[LETTERS[k]] = x.map(tx).join(" "); });
    const t = today();
    try { await db.collection("erros").add({criado_em:t, concurso:alvo(), disciplina:A.a.d, assunto:A.a.t, banca:leitVunesp(q) ? "VUNESP" : (q.m || []).find(x => !/^\d{4}$/.test(x)) || "", fonte:(q.m || []).join(" · "), enunciado:q.e.map(tx).join("\n"), alternativas:alts, marcada:A.resp[i], gabarito:q.g, causa:"conteudo", certeza:false,
      regra:"", gatilho:"", explicacao:"", qid:"est" + q.id, origem:"estrategia", etapa:0, dominada:false, proxima_revisao:addDays(t, 1), historico:[], explicar:true}); toast("Salvo no Caderno. Primeira revisão amanhã."); }
    catch(e){ A.salvo.delete(i); handleWriteError(e); }
    leitQTroca(i);
  }
  function leitQTroca(i){ const v = $("lt-q" + i); if (!v) return; const x = document.createElement("div"); x.innerHTML = leitQ(leitAt, i); const n = x.firstElementChild; v.replaceWith(n); leitImgs(n); const f = n.querySelector(".lt-rs"); if (f){ f.tabIndex = -1; f.focus({preventScroll:true}); } }
  function leitClique(ev){
    const b = ev.target.closest("button"); if (!b) return; const D = b.dataset;
    if (b.id === "lt-volta") leitVoltar();
    else if (D.lt){ ev.stopPropagation(); const [k, n, p] = D.lt.split("|"); leitAbre(k, n, +p || 0); }
    else if (D.ltM) leitModo(D.ltM, leitAt.pg);
    else if (D.ltP) leitIr(+D.ltP);
    else if (D.ltR){ const [i, l] = D.ltR.split("|"); if (!leitAt.resp[i]){ leitAt.resp[i] = l; leitQTroca(+i); } }
    else if (D.ltCad) leitCaderno(+D.ltCad);
  }
  document.addEventListener("click", ev => { const b = ev.target.closest("[data-lt]"); if (!b || b.closest("#leitor")) return; ev.preventDefault(); const [k, n, p] = b.dataset.lt.split("|"); leitAbre(k, n, +p || 0); });
  function leitBt(k, n, p, rot){ return `<button type="button" class="btn sm lt-bt" data-lt="${esc(k)}|${n}${p ? "|" + p : ""}">${esc(rot || "Ler na Central")}</button>`; }
  leitLigar();
  if (window.__SEED) window.__leit = {leitAbre, leitFecha, leitLigar, at:() => leitAt, idx:() => leitIdx};
