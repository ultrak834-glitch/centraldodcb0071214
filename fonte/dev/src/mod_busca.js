  // ===== 22/12/2026 (Central 5, 22ª rodada): busca única =====
  // Um campo para tudo: assunto do edital (treina 10 na hora), artigo da lei dentro do recorte da prova (abre no artigo), erro, ficha,
  // caderno do QConcursos e NotebookLM. Várias palavras em qualquer ordem, sem acento; "317 cp", "art. 317" e "cf 37" vão direto ao artigo.
  const BU_FORA = new Set("a o e as os de da do das dos em no na nos nas um uma para por com que se art arts artigo lei n".split(" "));
  const buPal = q => normTxt(q).split(/[^\p{L}\p{N}.-]+/u).map(p => p.replace(/^[.-]+|[.-]+$/g, "")).filter(p => p.length > 1 && !BU_FORA.has(p) || /^\d+$/.test(p));
  // 0 = não bate; quanto maior, melhor. Título vale mais que o corpo; começo de palavra vale mais que o meio
  function buNota(ps, tit, corpo){
    let s = 0; const tem = (h, p) => { const i = h.indexOf(p); return i < 0 ? 0 : new RegExp("(?:^|[^\\p{L}\\p{N}])" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "u").test(h) ? 2 : 1; };
    for (const p0 of ps){ const p = p0.length > 5 ? p0.replace(/(?:oes|aos|ais|s)$/, "") : p0, a = tem(tit, p), b = a ? 0 : tem(corpo, p); if (!a && !b) return 0; s += a * 5 + b; }
    return s;
  }
  let buLeis = null, buLeisConc = "", buCarga = null, buFalhou = false;
  // artigos das leis do edital (só as faixas que caem), lidos uma vez, quando a pessoa começa a digitar
  async function buCarrega(conc){
    await fdLoad(); const faixas = new Map();
    for (const [d, l] of Object.entries((CONC[conc] || {}).disc || {})) for (const a of [...new Set(l.concat(incDe(conc, d).map(x => x[0])))]){
      const ex = ancExplicita(conc, d, a); for (const r of Array.isArray(ex) ? faixasDe(ex) : refsDe(a)) if (r.lei && leiFicha(r.lei)){ if (!faixas.has(r.lei)) faixas.set(r.lei, []); faixas.get(r.lei).push([r.faixas, d, a]); } }
    const out = [];
    await Promise.all([...faixas].map(async ([id, fs]) => { let f; try { f = await leiDados(id); } catch(_){ buFalhou = true; return; } if (!f) return;
      const sg = leiSigla(f); let tit = "";
      f.arts.forEach(([rot, ls], i) => { const k = rotKey(rot), meu = tit, ult = ls.length ? ls[ls.length - 1][0] : "";
        tit = ult && ls.length > 1 && ult.length < 90 && !/[.;:]$/.test(ult) && !/^(?:§|Art|Pena|[IVXL]+ |[a-z]\))/.test(ult) ? ult : "";   // no Planalto, o nome do crime vem na última linha do artigo anterior
        if (!k) return; const x = fs.find(([fx]) => !fx || fx.some(([a, b]) => k.n >= a.n && k.n <= b.n)); if (!x) return;
        const tx = (tit ? ls.slice(0, -1) : ls).filter(y => y[3] !== 1).map(y => y[0]).join(" "); if (tx) out.push({id, sg, art:keyArt(k), n:k.n, rot:artRot(rot), tit:meu, tx, d:x[1], nt:normTxt(`${sg} ${meu}`), nc:normTxt(tx)}); }); }));
    return out;
  }
  const buPronto = () => { const c = alvo(); if (buLeis && buLeisConc === c) return true; if (!buCarga || buLeisConc !== c){ buLeisConc = c; buLeis = null; buFalhou = false; buCarga = buCarrega(c).then(l => { if (buLeisConc === c) buLeis = l; }, () => { buFalhou = true; buLeis = []; }); } return false; };
  // "317 cp", "cp 317", "art. 317", "art 5 da cf"
  function buArtigo(q){
    const n = normTxt(q).replace(/\b(?:artigo|arts?)\b\.?/g, " art ").replace(/º|°/g, ""), m = /(?:^|\s)(\d{1,4}(?:\.\d{3})?)(-[a-z])?(?=\s|$)/.exec(n); if (!m) return null;
    const resto = n.replace(m[0], " ").replace(/\b(?:art|do|da|de|n)\b/g, " ").trim(), temArt = /\bart\b/.test(n), sg = /^(cpc|cpp|cp|cf|constituicao(?: federal)?|codigo penal|estatuto|improbidade|regimento(?: interno)?|normas)$/.exec(resto);
    if (!sg && !(temArt && !resto) && !(!resto && +m[1].replace(".", "") > 0 && n.trim() === m[0].trim())) return null;
    const S = {constituicao:"LEI-CF", "constituicao federal":"LEI-CF", cf:"LEI-CF", cp:"LEI-CP", cpc:"LEI-CPC", cpp:"LEI-CPP", "codigo penal":"LEI-CP", estatuto:"LEI-SP10261", improbidade:"LEI-8429", regimento:"LEI-RI", "regimento interno":"LEI-RI", normas:"LEI-NS"};
    return {n:+m[1].replace(".", ""), s:(m[2] || "").toUpperCase(), lei:sg ? S[resto] : ""};
  }
  const buTrecho = (tx, ps) => { const n = normTxt(tx), i = Math.max(0, Math.min(...ps.map(p => n.indexOf(p.length > 5 ? p.replace(/(?:oes|aos|ais|s)$/, "") : p)).filter(i => i >= 0).concat(n.length)) - 40); return (i && i < n.length ? "…" : "") + clip(tx.slice(i < n.length ? i : 0), 120); };
  let buRef = [];   // 69ª rodada: erros achados na busca, para refazer de uma vez
  // 01/01/2027 (v723): questões da Central pela palavra do enunciado, das alternativas ou do comentário, só as do edital de agora.
  // O texto sem acento é montado uma vez, 300 questões por vez, para a digitação não travar no celular.
  let buQs = null, buQc = "", buQi = [];
  function buQMonta(){
    const c = alvo(); if (buQc === c) return !!buQs; if (typeof FD === "undefined" || !FD) return false; buQc = c; buQs = null;
    const F = new Map(FD.fichas.map(x => [x.id, x])), fd = id => (F.get(id) || {}).d || "", ds = Object.keys(EDITAL[c] || {}), n = (CONC[c] || {}).alts || 5, L = FD.questoes.filter(q => vivo(q) && q.a.length === n), out = []; let i = 0;
    const passo = () => { if (buQc !== c) return; for (const f = Math.min(L.length, i + 300); i < f; i++){ const q = L[i], d = ds.find(d => bancoServe(q, d, fd) && noEdital(q, d, c, (F.get(q.fi) || {}).t)); if (d) out.push({q, d, e:normTxt(q.e), c:normTxt(`${q.a.join(" ")} ${q.c}`)}); }
      if (i < L.length) return void setTimeout(passo, 0); buQs = out; const inp = $("cmdk-in"), res = $("cmdk-res"); if (inp && res && inp.value.trim()) buPinta(res, inp.value, true); };
    setTimeout(passo, 0); return false;
  }
  const buQSt = q => { const r = (est.qa || {})[q.id]; return !r ? 0 : r[0] === q.gab ? 2 : 1; };   // 0 sem resposta, 1 errou, 2 acertou
  function buQuest(q, ps){
    const f = normTxt(q.trim()), l = buQs.filter(x => vivo(x.q)).map(x => { const s = buNota(ps, x.e, x.c); return {x, s:s && s + (!f.includes(" ") ? 0 : x.e.includes(f) ? 4 : x.c.includes(f) ? 1 : 0)}; }).filter(y => y.s).sort((a, b) => b.s - a.s); if (!l.length) return null;
    buQi = l.slice().sort((a, b) => buQSt(a.x.q) - buQSt(b.x.q) || b.s - a.s).slice(0, 10).map(y => y.x.q.id); const nv = l.filter(y => !buQSt(y.x.q)).length, n = l.length;
    const tx = o => { const e = o.e.replace(/\s+/g, " "), t = normTxt(e); return ps.some(p => t.includes(p)) ? buTrecho(e, ps) : clip(o.e.split("\n\n").pop(), 120); };
    return ["Questões", (n > 1 ? [{t:n > 10 ? `Treinar 10 das ${n} questões` : `Treinar estas ${n} questões`, sub:nv ? nv === n ? "Nenhuma respondida ainda." : `${nv} sem resposta, que ${nv > 1 ? "vêm" : "vem"} primeiro.` : "Você já respondeu todas: as que errou vêm primeiro.", k:"começar", attr:"data-bu-qs"}] : []).concat(l.slice(0, 12).map(({x}) => ({t:tx(x.q), sub:`${v5Curto(x.d)} · ${["sem resposta", "você errou", "você acertou"][buQSt(x.q)]}`, k:"abrir", attr:`data-bu-q="${esc(x.q.id)}"`})))];
  }
  function buGrupos(q){
    const ps = buPal(q), a = buArtigo(q), g = [], top = (l, n) => l.filter(x => x.s > 0).sort((x, y) => y.s - x.s).slice(0, n), c = alvo(), leis = buPronto() ? buLeis : [];
    if (!ps.length && !a) return g;
    let lei = [];
    if (a) lei = leis.filter(x => x.n === a.n && (!a.s || x.art.endsWith(a.s)) && (!a.lei || x.id.startsWith(a.lei))).map(x => ({x, s:/-/.test(x.art) && !a.s ? 1 : 2}));
    else if (ps.length && q.trim().length > 2) lei = leis.map(x => { const t = buNota(ps, x.nt, x.nc); if (!t) return {x, s:0}; const vz = ps.reduce((n, p) => n + Math.min(3, x.nc.split(p).length - 1), 0) / ps.length;   // artigo curto que repete a palavra vem antes de artigo longo que só a cita
      return {x, t, s:Math.max(.1, (t + vz - Math.log10(x.nc.length + 10)) * (x.id === "LEI-RI" ? .5 : 1))}; });
    const leiT = top(lei, 12);
    // assuntos do edital: pelo nome e pelo artigo achado
    const ass = []; for (const d of Object.keys((CONC[c] || {}).disc || {})) if (d !== "Atualidades") incDe(c, d).forEach(([n, p]) => ass.push({d, a:n, s:a ? 0 : buNota(ps, normTxt(n), normTxt(d + " " + v5Curto(d))) * 10 + p / 100}));
    ass.forEach(x => { if (x.s < 10) x.s = 0; });
    if (!a || leiT.length) leiT.slice(0, a ? 6 : 3).filter(y => a || y.t >= ps.length * 10).forEach(({x}) => { const y = ass.find(z => z.d === x.d && refsDe(z.a).some(r => r.lei === x.id && (!r.faixas || r.faixas.some(([i, j]) => x.n >= i.n && x.n <= j.n)))); if (y && !y.s) y.s = 6; });
    const assT = top(ass, 3); if (assT.length) g.push(["Treinar agora", assT.map(({d, a}) => ({t:v5AssCurto(a), sub:v5Curto(d), k:"10 questões", attr:`data-bu-ass="${esc(a)}" data-d="${esc(d)}"`}))]);
    { const t = assT.map(({d, a}) => d + "|" + a).filter(k => NUC_POR_K.has(k)).slice(0, 2); if (t.length) g.push(["Tudo do assunto", t.map(k => ({t:v5AssCurto(NUC_POR_K.get(k).a), sub:"acerto, erros, regras, onde ler e links", k:"abrir", attr:`data-as-k="${esc(k)}"`}))]); }
    if (leiT.length) g.push(["Lei (no recorte do edital)", leiT.map(({x}) => ({t:`${x.sg}, ${x.rot.replace(/^Art\./, "art.")}${x.tit ? " · " + x.tit : ""}`, sub:a || ps.every(p => x.nt.includes(p)) ? clip(x.tx, 120) : buTrecho(x.tx, ps), k:"abrir", attr:`data-bu-lei="${esc(x.id)}" data-art="${esc(x.art)}"`}))]);
    const err = a && !a.lei ? [] : top(items.filter(i => !errArq(i)).map(i => ({i, s:a ? (new RegExp(`\\bart\\. ?${a.n}\\b`).test(i.regra || "") && normTxt(i.regra + " " + i.disciplina).includes(normTxt(({"LEI-CP":"CP", "LEI-CPC":"CPC", "LEI-CPP":"CPP", "LEI-CF":"CF"})[a.lei] || "#"))) ? 1 : 0 : buNota(ps, normTxt(`${i.disciplina} ${i.assunto}`), normTxt(`${i.regra || ""} ${i.gatilho || ""} ${i.qid || ""}`)) + (i.dominada ? 0 : .5) })).map(x => { if (x.s === .5) x.s = 0; return x; }), 999), refz = err.filter(({i}) => rpDa(i)).map(({i}) => i.id);
    if (!a && ps.length && leitIdx){ const au = top(leitTodas().map(x => ({x, s:buNota(ps, normTxt(x.t), normTxt(x.d + " " + x.g))})).filter(y => y.s >= ps.length * 3), 4); if (au.length) g.push(["Aulas do Estratégia", au.map(({x}) => ({t:x.t, sub:`${x.d} · ${x.g} · ${x.pg} páginas`, k:"ler", attr:`data-lt="${esc(x.k)}|${x.n}"`}))]); }
    if (err.length) g.push(["Seus erros", (refz.length > 1 ? [{t:`Refazer ${refz.length > RP_LOTE ? `${RP_LOTE} destes ${refz.length}` : `estes ${refz.length}`} erros`, sub:"Até acertar uma vez, sem mudar as datas.", k:"começar", attr:"data-bu-refaz"}] : []).concat(err.slice(0, 12).map(({i}) => ({t:i.assunto || i.disciplina, sub:clip(i.gatilho || i.regra || i.enunciado || "", 100), k:i.dominada ? "dominado" : isReincidente(i) ? "reincidente" : "aberto", attr:`data-cmdk-act="erro:${esc(i.id)}"`})))]); buRef = refz;
    if (!a && ps.length && q.trim().length > 2 && buQMonta()){ const x = buQuest(q, ps); if (x) g.push(x); }
    // 22/12 (v376): os bizus também aparecem na busca (título, sigla e assunto pesam mais; regra, gatilho e itens, menos)
    if (!a && ps.length){ let bz = []; try { bz = top(bzTodos().map(b => ({b, s:buNota(ps, normTxt([b.t, b.s, b.a].join(" ")), normTxt([b.r, b.g, (b.it || []).map(x => x.join(" ")).join(" ")].join(" ")))})), 8); } catch(_){}
      if (bz.length) g.push(["Bizus", bz.map(({b}) => ({t:(b.s ? b.s + " · " : "") + b.t, sub:clip(b.r || "", 110), k:"lembrar", attr:`data-cmdk-act="bizu:${esc(b.id)}"`}))]); }
    { let r = []; try { const k = a && a.n + (a.s || ""); r = a ? resTodos().filter(b => (b.la || []).some(z => z.split("|")[1] === k && (!a.lei || z.split("|")[0] === a.lei))).slice(0, 6) : ps.length ? top(resTodos().filter(b => b.la).map(b => ({b, s:buNota(ps, normTxt(b.t + " " + b.a), normTxt(b.r + " " + (b.g || "")))})), 6).map(x => x.b) : []; } catch(_){}
      if (r.length) g.push([a ? "Resumo deste artigo" : "Resumos de artigos", r.map(b => ({t:b.t, sub:clip(b.r, 110), k:"abrir", attr:`data-bu-lei="${esc(b.la[0].split("|")[0])}" data-art="${esc(b.la[0].split("|")[1])}"`}))]); }   // v725: regra de uma linha e gatilho, na lei seca
    // 25/12/2026 (v642): procurou um artigo ("art. 1.001 CPC")? os bizus conferidos nesse artigo aparecem também
    if (a){ let bz = []; try { const k = a.n + (a.s || ""); bz = bzTodos().filter(b => (b.la || (b.l ? [b.l] : [])).some(z => z.split("|")[1] === k && (!a.lei || z.split("|")[0] === a.lei))).slice(0, 6); } catch(_){}
      if (bz.length) g.push(["Bizus deste artigo", bz.map(b => ({t:(b.s ? b.s + " · " : "") + b.t, sub:clip(b.r || "", 110), k:"lembrar", attr:`data-cmdk-act="bizu:${esc(b.id)}"`}))]); }
    if (!a){
      const ds = new Set(Object.keys((CONC[c] || {}).disc || {})), sg = c === "TJ-SP Escrevente" ? /TJ-?SP/i : new RegExp((c || "").split(" ")[0], "i");
      const fi = top(FICHAS.map(f => ({f, s:buNota(ps, normTxt(f[0] + " " + f[1]), normTxt(f[2])) * (/^(TJ|LP|RLM)/.test(f[0]) && c === "TJ-SP Escrevente" ? 1.5 : 1)})), 10);
      if (fi.length) g.push(["Fichas", fi.map(({f}) => ({t:f[1], sub:clip(f[2] || "", 100), k:"ler", attr:`data-cmdk-act="ficha:${esc(f[0])}"`}))]);
      const ex = QC_CADERNOS.map(x => ({t:x.n, sub:`${x.cod} · ${x.q} questões`, k:"QConcursos ↗", url:x.u, s:buNota(ps, normTxt(`${x.n} ${x.cod}`), normTxt(x.c)) * (sg.test(x.c + " " + x.n) ? 2 : 1)})), nl = NLM_CADERNOS.map(x => ({t:x.n, sub:`${x.fontes} fontes`, k:"NotebookLM ↗", url:x.u, s:buNota(ps, normTxt(x.n), normTxt(x.c + " " + x.d)) * (sg.test(x.c + " " + x.n) ? 2 : 1)}));
      const e2 = top(ex.concat(nl), 12); if (e2.length) g.push(["Cadernos", e2]);
    }
    return g;
  }
  const buMais = new Set();
  function buPinta(res, q, denovo){
    if (!denovo) buMais.clear(); const g = buGrupos(q), linha = x => { const m = `<div><b>${esc(x.t)}</b><div class="hint">${esc(x.sub)}</div></div><span class="chip">${esc(x.k)}</span>`; return x.url ? `<a class="cmdk-item" href="${esc(x.url)}" target="_blank" rel="noopener">${m}</a>` : `<button type="button" class="cmdk-item" ${x.attr}>${m}</button>`; };
    const esp = !buLeis && !buFalhou && q.trim().length > 1;
    res.innerHTML = g.map(([n, l]) => { const v = buMais.has(n) ? l.length : 3; return `<section class="bu-g"><h4>${esc(n)}</h4>${l.slice(0, v).map(linha).join("")}${l.length > v ? `<button type="button" class="bu-mais" data-bu-mais="${esc(n)}">Mais ${l.length - v}</button>` : ""}</section>`; }).join("") + (esp ? `<div class="hint bu-esp">Procurando nas leis…</div>` : !g.length ? `<div class="empty">Nada para “${esc(q)}”. Tente uma palavra só, ou o artigo: 317 cp.</div>` : "");
    if (esp && buCarga) buCarga.then(() => { const i = $("cmdk-in"); if (i && res.isConnected && i.value === q) buPinta(res, q, true); });
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-bu-mais],[data-bu-ass],[data-bu-lei],[data-bu-refaz],[data-bu-qs],[data-bu-q],[data-bu-volta]"); if (!b) return;
    if (b.dataset.buMais){ buMais.add(b.dataset.buMais); buPinta($("cmdk-res"), $("cmdk-in").value, true); return; }
    if (b.dataset.buVolta != null){ abrirBuscaGlobal(); const i = $("cmdk-in"); if (i){ i.value = b.dataset.buVolta; i.dispatchEvent(new Event("input", {bubbles:true})); } return; }
    if (b.dataset.buQs != null || b.dataset.buQ){ const q = $("cmdk-in").value.trim(); abrirTeste({ids:b.dataset.buQ ? [b.dataset.buQ] : buQi.slice(), nome:`Questões com “${clip(q, 30)}”`, volta:{busca:q}}); return; }
    folhaFechar();
    if (b.dataset.buRefaz != null){ const l = buRef; setTimeout(() => repasseAbre(l), 0); return; }
    if (b.dataset.buAss) v5TreinaAss({dataset:{d:b.dataset.d, v5ass:b.dataset.buAss}}); else abrirLeiArt(b.dataset.buLei, b.dataset.art);
  });
  if (window.__SEED) window.__buq = {qs:() => buQs, monta:buQMonta};   // só no teste
