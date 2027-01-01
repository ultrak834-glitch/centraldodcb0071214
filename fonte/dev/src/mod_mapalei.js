  // ---------- 25/12/2026 (v437): Mapa da lei. Os artigos do edital, um quadradinho cada, com o que já foi certo, errado ou falta ver ----------
  // Cada questão pronta aponta um artigo (a citação do comentário). Quadradinho: verde = respondidas e certas; vermelho = questão errada ou erro
  // aberto do Caderno que cita o artigo; claro = tem questão nova; tracejado = só o texto. Tocou, abre o artigo com as questões dele.
  // est.qa guarda a última resposta de cada questão pronta; de agora em diante a do Treino e a do simulado também entram.
  const mlLog0 = logTreino; logTreino = async function(q){
    try { if (q.banco && q.picked && !q.rep && estLoaded && !readOnly){ (est.qa ||= {})[q.banco] = [q.picked, today()]; estSalvar(); } } catch(_){}
    return mlLog0.apply(this, arguments);
  };
  const ML_FI = {"TJ-1":"LEI-963", "TJ-2":"LEI-850", "TJ-3":"LEI-NS2", "TJ-4":"LEI-1111", "TJ-5":"LEI-NS3A", "TJ-6":"LEI-RI", "TJ-7":"LEI-NS3B", "TJ-8":"LEI-NS11"};   // ficha "o que cai" → texto da norma
  const ML_NS = [[/^Normas.*Cap\. II,/, "LEI-NS2"], [/^Normas.*Cap\. III, Seções VIII/, "LEI-NS3B"], [/^Normas.*Cap\. III, Seções I/, "LEI-NS3A"], [/^Normas.*Cap\. XI/, "LEI-NS11"]];
  let mlQ = null;   // lei → artigo → questões
  function mlQuestoes(){
    if (mlQ) return mlQ; const m = new Map();
    FD.questoes.forEach(q => { if (q.arq) return; const t = String(q.c || "").slice(0, 160), da = /^LEI-/.test(q.fi || "") ? q.fi : ML_FI[q.fi] || "", r = refsDe(t).find(x => x.faixas && x.faixas.length && (da ? !x.lei || x.lei === da || ML_FI[q.fi] : x.lei && fdTem(x.lei))); if (!r) return;
      const L = da || r.lei, l = m.get(L) || m.set(L, new Map()).get(L); r.faixas.slice(0, 3).forEach(([a, b]) => { if (cmpK(a, b)) return; const k = a.n + (a.s || ""); if (!l.has(k)) l.set(k, []); if (!l.get(k).includes(q)) l.get(k).push(q); }); });
    return mlQ = m;
  }
  // assuntos de lei do edital, sem repetir trecho (o art. 5º aparece em dois assuntos)
  function mlTrechos(tudo){   // tudo: inclui o Estatuto da Pessoa com Deficiência, que o edital põe em Atualidades (Mapa, Regras de 1 linha e Edital; nunca a revisão)
    const c = alvo(), vis = new Set(), out = []; Object.keys(EDITAL[c] || {}).filter(d => DISC_LEGAL.test(d) || (tudo && DISC_FORA_ESTUDO.has(d))).forEach(d => incDe(c, d).forEach(([a, p]) => {
      const ns = ML_NS.find(([re]) => re.test(a)); (ns ? [{lei:ns[1]}] : refsDe(a).filter(r => r.lei && fdTem(r.lei))).slice(0, 1).forEach(r => { const fx = r.faixas && r.faixas.length ? r.faixas : null, id = r.lei + "|" + (fx ? fx.map(([x, y]) => keyArt(Object.assign({p:""}, x)) + "-" + keyArt(Object.assign({p:""}, y))).join(",") : "*"); if (vis.has(id)) return; vis.add(id); out.push({id, d, a, p, lei:r.lei, fx}); }); }));
    return out;
  }
  const mlTem = (t, k) => !t.fx || t.fx.some(([a, b]) => cmpK(a, k) <= 0 && cmpK(k, b) <= 0);
  const mlK = s => { const m = /^(\d+)(.*)$/.exec(s); return {n:+m[1], s:m[2] || ""}; };
  function mlErros(){   // lei|artigo → erros abertos do Caderno
    const m = new Map(); items.forEach(i => { if (i.exemplo || i.dominada || errArq(i)) return; let c = null; try { c = artCitado(i); } catch(_){} if (!c) return; const k = c.lei + "|" + c.k.n + (c.k.s || ""); m.set(k, (m.get(k) || []).concat(i)); }); return m;
  }
  const mlCerta = q => { const r = est.qa && est.qa[q.id]; return r ? r[0] === q.gab : null; };
  function mlEstado(qs, er){ const v = qs.map(mlCerta); return (er && er.length) || v.includes(false) ? "no" : !qs.length ? "sem" : v.includes(null) ? (v.includes(true) ? "meio" : "novo") : "ok"; }
  function mlResumo(t, er){
    const l = mlQuestoes().get(t.lei) || new Map(), r = {q:0, resp:0, ok:0, no:0, novas:[], erradas:[], arts:0, vistos:0}, vis = new Set();
    l.forEach((qs, k) => { if (!mlTem(t, mlK(k))) return; r.arts++; if (qs.some(q => mlCerta(q) !== null)) r.vistos++; qs.forEach(q => { if (vis.has(q.id)) return; vis.add(q.id); const c = mlCerta(q); r.q++; if (c === null) r.novas.push(q); else { r.resp++; if (c) r.ok++; else r.erradas.push(q); } }); });
    er.forEach((v, k) => { const [lei, a] = k.split("|"); if (lei === t.lei && mlTem(t, mlK(a))) r.no += v.length; }); return r;
  }
  function mapaLeiAbre(id, art, modo, asK, inc){ folhaAbrir({tipo:"mapalei", id:id || "", art:art || "", modo:modo || "", asK:asK || "", inc:inc || "", dados:null}); fdLoad().then(() => { if (folha && folha.tipo === "mapalei"){ folha.manter = true; folhaRender(); } }, () => {}); }
  function mlRender(t, b){
    const p = folha; t.textContent = "Mapa da lei"; if (!FD || !estLoaded){ b.innerHTML = `<p class="hint">Abrindo as leis do edital…</p>`; return; }
    const T = mlTrechos(true), er = mlErros(); if (!T.length){ b.innerHTML = `<p class="hint">A prova da vez não tem lei seca guardada na Central.</p>`; return; }
    if (p.modo === "regras"){ t.textContent = "Regras de 1 linha"; const x = p.id && ulAcha(p.id); return x ? ulRender(x, b) : ulLista(b); }   // mod_umalinha.js
    if (p.id) return mlTrecho(T.find(x => x.id === p.id) || T[0], b, er);
    const by = new Map(); T.forEach(x => { const r = mlResumo(x, er); if (!r.q && !r.no) return; if (!by.has(x.d)) by.set(x.d, []); by.get(x.d).push([x, r]); });
    let tot = 0, vis = 0; by.forEach(l => l.forEach(([, r]) => { tot += r.arts; vis += r.vistos; }));
    b.innerHTML = `<div class="ml"><p class="cam-t"><b>${vis ? `${vis} de ${tot}` : tot}</b><span>${vis ? "artigos com questão pronta já respondidos." : "artigos do edital com questão pronta."}</span></p>${[...by].map(([d, l]) => `<section data-disc="${esc(d)}"><h4>${esc(d)}</h4>${l.map(([x, r]) => `<button type="button" class="ed-a" data-ml-t="${esc(x.id)}"><i class="as-${r.erradas.length || r.no ? "fraco" : r.vistos === r.arts ? "firme" : r.vistos ? "meio" : "novo"}"></i><span><b>${esc(x.a)}</b><small>${r.vistos} de ${r.arts} artigos · ${r.q} questões${r.resp ? ` · ${Math.round(r.ok / r.resp * 100)}% certas` : ""}${r.no ? ` · ${r.no} erro${r.no > 1 ? "s" : ""} no Caderno` : ""}</small></span></button>`).join("")}</section>`).join("")}</div>`;
  }
  // artigos do trecho que existem no texto de hoje (sem os revogados e os vetados)
  const mlVivos = (x, f) => f.arts.map(a => ({a, k:rotKey(a[0])})).filter(o => o.k && !o.k.p && mlTem(x, o.k) && o.a[1].length && o.a[1][0][3] !== 1 && !/^Art\S*\s*[\d.]+\S*\s*[-–.]*\s*\(?(revogad|vetad)/i.test(o.a[1][0][0]) && o.a[1][0][0].replace(/^Art\S*\s*[\d.]+\S*[\s.:–-]*/i, "").length > 3);
  function mlTrecho(x, b, er){
    const p = folha; if (!p.dados || p.dados.id !== x.lei){ b.innerHTML = `<p class="hint">Abrindo o texto da lei…</p>`; leiDados(x.lei).then(f => { if (folha === p){ p.dados = f || {id:x.lei, arts:[]}; p.manter = true; folhaRender(); } }, () => { if (folha === p) b.innerHTML = `<p class="notice">Sem conexão com o texto da lei agora.</p><div class="row"><button type="button" class="btn" data-ml-t="">Voltar</button></div>`; }); return; }
    const l = mlQuestoes().get(x.lei) || new Map(), r = mlResumo(x, er), todos = mlVivos(x, p.dados), so = todos.length > 100 && !p.tudo, arts = so ? todos.filter(o => l.has(o.k.n + (o.k.s || "")) || er.has(x.lei + "|" + o.k.n + (o.k.s || "")) || o.k.n + (o.k.s || "") === p.art) : todos;
    const cod = o => o.k.n + (o.k.s || ""), est1 = o => mlEstado(l.get(cod(o)) || [], er.get(x.lei + "|" + cod(o)));
    const at = p.art && arts.find(o => cod(o) === p.art); let det = "";
    if (at){
      const qA = l.get(p.art) || [], eA = er.get(x.lei + "|" + p.art) || [], g = izGrade(at.a, p.art, qA, eA), sel = g && p.inc ? g.itens.find(y => y.k === p.inc) : null, qs = sel ? sel.qs : qA, es = sel ? sel.es : eA, i = arts.indexOf(at), c = {lei:x.lei, k:{n:at.k.n, s:at.k.s || ""}, txt:""}, no = qs.filter(q => mlCerta(q) === false), nv = qs.filter(q => mlCerta(q) === null);   // v715: artigo em lista abre por inciso
      let tx = ""; try { tx = artHtml(p.dados, c, "", true).replace('data-lac-ver=""', 'data-lac-ver="ml-art"'); artPed.set("ml-art", {c:Object.assign(c, {txt:`art. ${p.art}${sel && sel.k !== "caput" ? ", " + izNome(sel.k).replace("p. único", "parágrafo único") : ""}`}), regra:""}); tx = tx.replace('<div class="row">', `<div class="row"><button type="button" class="btn ghost sm" data-ouvelei="${esc(`${x.id}#${p.art}#${sel && /^[IVXLC]/.test(sel.k) ? sel.k : ""}`)}">Ouvir</button>`); if (sel) tx = izTexto(at.a, sel) + (/<div class="row">[\s\S]*$/.exec(tx) || [""])[0]; else if (g && at.a[1].length > 14) tx = `<details class="ml-itx"><summary>Artigo inteiro</summary>${tx}</details>`; } catch(_){}
      const iS = sel ? g.itens.indexOf(sel) : -1, nT = k => izNome(k);
      det = `<div class="ml-d" id="ml-d"><div class="ml-dh"><strong>Art. ${at.k.n.toLocaleString("pt-BR")}${at.k.n < 10 ? "º" : ""}${esc(at.k.s || "")}${sel ? ", " + esc(nT(sel.k)) : ""}</strong><span>${[qs.length ? `${qs.length} questão${qs.length > 1 ? "ões" : ""}`.replace("questãoões", "questões") : "sem questão pronta", no.length ? `${no.length} errada${no.length > 1 ? "s" : ""}` : "", es.length ? `${es.length} erro${es.length > 1 ? "s" : ""} no Caderno` : ""].filter(Boolean).join(" · ")}</span></div>
        ${qs.length ? `<button type="button" class="btn primary" data-ml-q="${nv.length ? "novas" : no.length ? "erradas" : "todas"}">${nv.length ? `Responder ${nv.length > 10 ? `10 das ${nv.length} novas` : nv.length > 1 ? `as ${nv.length} novas` : "a questão"}` : no.length ? `Refazer ${no.length > 15 ? `15 das ${no.length} erradas` : no.length > 1 ? `as ${no.length} erradas` : "a errada"}` : "Refazer"}</button>` : ""}
        ${g && !sel ? izHtml(g, "") : ""}<div class="art-c">${tx}</div>${es.length ? `<ul class="as-r">${es.slice(0, 4).map(i => `<li><button type="button" data-cmdk-act="erro:${esc(i.id)}"><span>${esc(i.regra || i.assunto)}</span></button></li>`).join("")}</ul>` : ""}
        <div class="row">${sel ? `${iS > 0 ? `<button type="button" class="btn ghost sm" data-ml-i="${esc(g.itens[iS - 1].k)}">← ${esc(nT(g.itens[iS - 1].k))}</button>` : ""}${iS < g.itens.length - 1 ? `<button type="button" class="btn ghost sm" data-ml-i="${esc(g.itens[iS + 1].k)}">${esc(nT(g.itens[iS + 1].k))} →</button>` : ""}<button type="button" class="btn ghost sm" data-ml-i="">Artigo todo</button>` : `${i > 0 ? `<button type="button" class="btn ghost sm" data-ml-a="${cod(arts[i - 1])}">← Art. ${arts[i - 1].k.n}</button>` : ""}${i < arts.length - 1 ? `<button type="button" class="btn ghost sm" data-ml-a="${cod(arts[i + 1])}">Art. ${arts[i + 1].k.n} →</button>` : ""}`}</div>${sel ? izHtml(g, sel.k) : ""}</div>`;
    }
    const RT = {ok:"certo", no:"com erro", meio:"em parte", novo:"falta responder", sem:"só o texto"}, n10 = Math.min(10, r.novas.length), nE = Math.min(15, r.erradas.length);
    b.innerHTML = `<div class="ml">${p.asK ? `<button type="button" class="lnk" data-as-k="${esc(p.asK)}">← Voltar ao assunto</button>` : `<button type="button" class="lnk" data-ml-t="">← Todas as leis</button>`}<h3>${esc(x.a)}</h3>${ulModo(x)}
      <div class="row">${n10 ? `<button type="button" class="btn primary" data-ml-l="novas">${n10} dos artigos que falta ver</button>` : ""}${nE ? `<button type="button" class="btn" data-ml-l="erradas">Refazer ${nE > 1 ? `as ${nE} erradas` : "a errada"}</button>` : ""}<button type="button" class="btn" data-ouvelei="${esc(x.id)}">Ouvir</button></div>
      <div class="ml-g" role="group" aria-label="Artigos">${arts.map(o => { const s = est1(o); return `<button type="button" class="ml-${s}${muTem(x.lei, cod(o)) ? " mu-pt" : ""}" data-ml-a="${cod(o)}" aria-pressed="${cod(o) === p.art}" aria-label="Artigo ${cod(o)}, ${RT[s]}${muTem(x.lei, cod(o)) ? ", mudou desde 2023" : ""}">${o.k.n.toLocaleString("pt-BR")}${esc(o.k.s || "")}</button>`; }).join("")}</div>
      <p class="ml-lg" aria-hidden="true">${["ok", "meio", "no", "novo", "sem"].map(s => `<span><i class="ml-${s}"></i>${RT[s]}</span>`).join("")}${arts.some(o => muTem(x.lei, cod(o))) ? `<span><i class="mu-pt"></i>mudou desde 2023</span>` : ""}</p>${so ? `<button type="button" class="btn ghost sm" data-ml-tudo>Mostrar os ${todos.length} artigos</button>` : ""}${det}</div>`;
    if (at && !p.manterY){ const d = $("ml-d"); if (d) setTimeout(() => d.scrollIntoView({block:"nearest"}), 0); }
  }
  // novas: uma por artigo antes de repetir artigo, na ordem da lei; erradas: as últimas primeiro
  function mlLote(x, qual){
    const l = mlQuestoes().get(x.lei) || new Map(), ks = [...l.keys()].filter(k => mlTem(x, mlK(k))).sort((a, b) => cmpK(mlK(a), mlK(b))), out = [];
    if (qual === "erradas") return [...new Set(ks.flatMap(k => l.get(k)).filter(q => mlCerta(q) === false))].sort((a, b) => est.qa[b.id][1] < est.qa[a.id][1] ? -1 : 1).slice(0, 15);
    const virgem = ks.filter(k => l.get(k).every(q => mlCerta(q) === null)), resto = ks.filter(k => !virgem.includes(k)), f = [...virgem, ...resto].map(k => shuffle(l.get(k).filter(q => mlCerta(q) === null)));
    for (let v = 0; out.length < 10 && f.some(a => a[v]); v++) f.forEach(a => { if (a[v] && out.length < 10 && !out.includes(a[v])) out.push(a[v]); }); return out;
  }
  $("sheet-body").addEventListener("click", e => {
    const p = folha; if (!p || p.tipo !== "mapalei") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    if (d.mlT != null){ p.id = d.mlT; p.art = ""; p.inc = ""; p.tudo = false; p.dados = p.dados || null; folhaRender(); return; }
    const x = mlTrechos(true).find(t => t.id === p.id); if (!x) return;
    if (d.mlI != null){ p.inc = p.inc === d.mlI ? "" : d.mlI; p.manter = true; p.manterY = true; folhaRender(); p.manterY = false; const e = $("ml-d"); if (e) e.scrollIntoView({block:"start"}); return; }
    if (d.mlA != null){ p.art = p.art === d.mlA && z.closest(".ml-g") ? "" : d.mlA; p.inc = ""; p.manter = true; folhaRender(); return; }
    if (d.mlTudo != null){ p.tudo = true; p.manter = true; folhaRender(); return; }
    let qs = null, nome = x.a.split(" — ")[0];
    if (d.mlL) qs = mlLote(x, d.mlL); else if (d.mlQ){ const t = ((mlQuestoes().get(x.lei) || new Map()).get(p.art) || []).filter(q => !p.inc || izDaQ(q, p.art).includes(p.inc)); qs = d.mlQ === "todas" ? t : t.filter(q => mlCerta(q) === (d.mlQ === "novas" ? null : false)); if (d.mlQ === "novas" && qs.length > 10) qs = izLote(qs, t, p.art, 10); else if (d.mlQ === "erradas") qs = qs.slice().sort((a, b) => est.qa[b.id][1] < est.qa[a.id][1] ? -1 : 1).slice(0, 15); nome = `${nome.split(",")[0]}, art. ${p.art}${p.inc ? ", " + izNome(p.inc) : ""}`; }
    if (qs && qs.length) abrirTeste({ids:qs.map(q => q.id), nome, volta:{id:p.id, art:p.art, inc:p.inc || "", asK:p.asK || ""}});
  });
  document.addEventListener("click", e => {
    const x = e.target.closest && e.target.closest("[data-mapalei]"); if (!x) return; e.preventDefault();
    const [id, art, modo, inc] = (x.dataset.mapalei || "").split("#"); mapaLeiAbre(id, art, modo, x.dataset.mlVolta, inc);
  });
  if (window.__SEED) window.__ml = {mlTem, mlK, leiDados, mlTrechos, mlQuestoes, mlResumo, mlErros, mlLote, est:() => est, sem:async () => { const out = []; for (const t of mlTrechos(true)){ const v = mlVivos(t, await leiDados(t.lei)), l = mlQuestoes().get(t.lei) || new Map(); out.push([t.d, t.a, t.lei, v.length, v.map(o => o.k.n + (o.k.s || "")).filter(k => !l.has(k))]); } return out; }};   // só no teste
