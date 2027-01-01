  // ---------- Teoria dirigida (19/11/2026) ----------
  // Pedido dele: "quero que a central seja capaz de identificar quando eu estiver errando muito um mesmo assunto/matéria, mesmo fazendo
  // muitas questões ou revisões, que ela me indique uma aula específica da teoria sobre esses pontos pra eu assistir e melhorar".
  // PONTO CRÍTICO = assunto do edital do TJ-SP em que ele continua errando depois de praticar:
  //   Caderno: 2+ erros do assunto errados de novo na revisão, ou 3+ em aberto com 1 errado de novo, ou 5+ em aberto;
  //   Sessão de hoje: as 2 últimas vezes somam 12+ questões abaixo de 65%, ou a 3ª vez (ou mais) ainda abaixo de 60%;
  //   Treino (60 dias): 15+ questões abaixo de 60%.
  // MATÉRIA EM ALERTA = disciplina com 40+ questões e acerto abaixo de 60% (perf) sem nenhum ponto crítico: a aula indicada é a do
  // assunto de mais peso dela ainda não superado.
  // A AULA vem do mapa assunto → aula da Central (AULAS.map: Pós-edital = teoria, Passo Estratégico/Bizu = resumo) e as PÁGINAS, de
  // teoria_idx.json (dev/gen_teoria_idx.py): os termos de cada trecho de 2 páginas dos PDFs do Estratégia que estão no PC, cruzados
  // com o nome do assunto e com o assunto, a regra e o gatilho dos erros dele. Erro de texto livre (QConcursos) acha o assunto pela aula
  // em que o texto dele mais aparece. Só leitura: o único registro é "li a teoria" (estado/nucleo, campo teo {assunto: data}).
  const TI_TJ = "TJ-SP Escrevente", TI_MIN = 8, TI_DIAS = 7;
  let TI = null, tiP = null, tiFalhou = false, tiCache = null;
  const tiMemo = new Map(), tiRecMemo = new Map(), tiDiscMemo = new Map();
  // 22/12/2026: erro → assunto é a conta mais cara da abertura e não muda enquanto o índice for o mesmo: fica guardada no aparelho
  let tiMemoT = 0;
  const tiMemoK = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  const tiMemoV = () => TI.j.h + "|" + (TI.j.ts || "") + "|" + NUC_POR_K.size;
  function tiMemoLe(){ try { const g = JSON.parse(lsGet("ti-memo") || "null"); if (g && g.v === tiMemoV()) for (const k in g.m){ const v = g.m[k]; if (!v || v.startsWith("aula:") || NUC_POR_K.has(v)) tiMemo.set(k, v); } } catch(_){} }
  function tiMemoGrava(){ if (tiMemoT) return; tiMemoT = setTimeout(() => { tiMemoT = 0; try { if (TI) lsSet("ti-memo", JSON.stringify({v:tiMemoV(), m:Object.fromEntries([...tiMemo].slice(-600))})); } catch(_){} }, 3000); }
  // usa o índice mais novo entre o publicado (teoria_idx.json) e o do banco (campo ts): nunca troca um mais novo por um mais velho
  function tiUsar(j){
    if (!j || !j.tr || (TI && (+TI.j.ts || 0) >= (+j.ts || 0) && TI.j.h === j.h)) return;
    if (TI && (+TI.j.ts || 0) > (+j.ts || 0)) return;
    TI = tiPreparar(j); tiCache = null; tiFalhou = false; tiMemo.clear(); tiMemoLe(); tiRecMemo.clear(); tiDiscMemo.clear();
    try { renderHojeLogo(); if (reviewing && reviewing.revealed) renderReview(); } catch(e){ try { console.warn("Teoria dirigida", e); } catch(_){} }
  }
  function tiCarregar(){
    if (tiP) return tiP;
    tiP = fetch("teoria_idx.json", {cache:"no-cache"}).then(r => { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(tiUsar)
      .catch(e => { tiFalhou = true; try { console.warn("Teoria dirigida: teoria_idx.json não carregou; nova tentativa em 30 s", e); } catch(_){} setTimeout(() => { tiP = null; }, 30000); });
    return tiP;
  }
  // 19/11/2026 (pedido dele: "tudo o que entrar deve seguir essa lógica automaticamente"): a tarefa diária "Central: Teoria dirigida"
  // (dev/atualizar_teoria.py) refaz o índice quando entra PDF novo do TJ-SP no PC e grava no banco: coleção "teoria", partes p0..pN
  // {v, i, s} e meta {v, n, ts} por último. A página troca para essa versão sozinha (boot.js escuta teoria/meta), sem republicar.
  let tiBancoV = "";
  async function tiDoBanco(meta){
    if (!meta || !meta.v || !(meta.n > 0) || !db || tiBancoV === meta.v || (TI && TI.j.h === meta.v)) return;
    if (TI && (+TI.j.ts || 0) > (+meta.ts || 0)) return;
    tiBancoV = meta.v;
    try {
      const snap = await db.collection("teoria").get(), ps = [];
      snap.docs.forEach(d => { const x = JSON.parse(JSON.stringify(d.data() || null)); if (/^p\d+$/.test(d.id) && x && x.v === meta.v && typeof x.s === "string") ps[x.i] = x.s; });
      if (ps.filter(s => typeof s === "string").length !== meta.n){ tiBancoV = ""; return; }   // gravação pela metade: fica a versão que já está
      tiUsar(JSON.parse(ps.join("")));
    } catch(e){ tiBancoV = ""; try { console.warn("Teoria dirigida: índice do banco não carregou", e); } catch(_){} }
  }
  // teoria (Pós-edital do Estratégia ou outro material numa pasta "TJ-SP ..."), resumo (Passo Estratégico, Bizu, resumos) ou mapa mental
  const tiTipo = cid => { const c = (TI.j.cursos || {})[cid]; if (c && c.f === "mapa") return "mapa"; if ((c && c.f === "resumo") || /^[EB]-/.test(cid)) return "resumo"; return "teoria"; };
  function tiPreparar(j){
    const post = new Map();   // termo → [trecho, peso 1..9, trecho, peso…]
    j.tr.forEach((t, ti) => t[5].forEach(x => { const id = Math.floor(x / 10); let l = post.get(id); if (!l) post.set(id, l = []); l.push(ti, x % 10); }));
    const rev = new Map();    // "curso|aula" → ["Disciplina|Assunto"] (inverso do AULAS.map do TJ-SP)
    for (const [k, v] of Object.entries(AULAS.map || {})){
      const p = k.split("||"); if (p[0] !== TI_TJ) continue;
      (v || []).forEach(([c, n]) => { const a = c + "|" + n; if (!rev.has(a)) rev.set(a, []); rev.get(a).push(p[1] + "|" + p[2]); });
    }
    return {j, stop:new Set(j.stop || []), vid:new Map(j.voc.map((w, i) => [w, i])), post, rev, aula:new Map(j.aulas.map((a, i) => [a[0] + "|" + a[1], i]))};
  }
  // mesma regra do gen_teoria_idx.py: sem acento, palavras de 4+ letras cortadas em 6, números de 2 a 4 dígitos como "#123"
  function tiToks(s){
    const t = String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), out = [];
    for (const w of t.match(/[a-z]{4,}|\d{2,4}/g) || []){ if (!TI.stop.has(w)) out.push(/^\d/.test(w) ? "#" + w : w.slice(0, 6)); }
    return out;
  }
  // aulas da disciplina; soEst: só as do Estratégia ligadas ao mapa assunto → aula (é por elas que um erro acha o assunto)
  const tiAulasDisc = (d, soEst) => { const mk = d + (soEst ? "|e" : ""); if (!tiDiscMemo.has(mk)){ const cs = new Set((TI.j.disc[d] || []).filter(c => !soEst || /^[PEB]-/.test(c))); tiDiscMemo.set(mk, new Set(TI.j.aulas.map((a, i) => cs.has(a[0]) ? i : -1).filter(i => i >= 0))); } return tiDiscMemo.get(mk); };
  // trechos das aulas permitidas, do mais ao menos parecido com a consulta ([[texto, peso]…]); teoria vale mais que questões comentadas
  function tiBuscar(pesos, aulasOk){
    const q = new Map(); pesos.forEach(([t, p]) => tiToks(t).forEach(w => q.set(w, (q.get(w) || 0) + p)));
    const sc = new Map();
    q.forEach((qq, w) => {
      const id = TI.vid.get(w); if (id == null) return; const l = TI.post.get(id); if (!l) return; const f = TI.j.idf[id] * (1 + Math.log(qq));
      for (let i = 0; i < l.length; i += 2){ const ti = l[i]; if (aulasOk && !aulasOk.has(TI.j.tr[ti][0])) continue; sc.set(ti, (sc.get(ti) || 0) + l[i + 1] / 9 * f); }
    });
    const out = [];
    // tipo do trecho: 0 teoria, 1 questões comentadas (vale 80%), 2 capa ou sumário (vale 30%: só se nada mais aparecer)
    sc.forEach((s, ti) => { const t = TI.j.tr[ti]; out.push({ti, ai:t[0], p0:t[1], p1:t[2], q:t[3], rot:t[4], s:s * [1, 0.8, 0.3][t[3]] * (tiTipo(TI.j.aulas[t[0]][0]) === "teoria" ? 1.1 : 1)}); });
    return out.sort((a, b) => b.s - a.s);
  }
  // a aula que mais trata da consulta: soma dos 3 melhores trechos dela (uma página solta parecida não ganha de uma aula inteira sobre o tema)
  function tiMelhorAula(res, tipo){
    const top = new Map();
    for (const x of res){ if (tipo && tiTipo(TI.j.aulas[x.ai][0]) !== tipo) continue; const l = top.get(x.ai) || []; if (l.length < 3){ l.push(x.s); top.set(x.ai, l); } }
    let best = null, bs = -1; top.forEach((l, ai) => { const s = l.reduce((a, b) => a + b, 0); if (s > bs){ bs = s; best = ai; } });
    return best;
  }
  // erro (ou treino) → assunto do edital: exato pelo nome; senão, a aula em que o texto dele mais aparece e o assunto dessa aula
  function tiAssuntoDe(it, d){
    const mk = tiMemoK(d + "|" + (it.assunto || "") + "|" + (it.regra || "").slice(0, 80) + "|" + (it.gatilho || "").slice(0, 40));
    if (tiMemo.has(mk)) return tiMemo.get(mk);
    let k = "";
    if (NUC_POR_K.has(d + "|" + (it.assunto || ""))) k = d + "|" + it.assunto;
    else {
      const res = tiBuscar([[it.assunto, 2], [it.regra, 1], [it.gatilho, 1]], tiAulasDisc(d, true)), ai = res.length && res[0].s >= TI_MIN ? tiMelhorAula(res) : null;
      if (ai != null){
        const a = TI.j.aulas[ai], cands = (TI.rev.get(a[0] + "|" + a[1]) || []).filter(x => x.startsWith(d + "|") && NUC_POR_K.has(x));
        if (cands.length === 1) k = cands[0];
        else if (cands.length > 1){
          const q = new Set(tiToks((it.assunto || "") + " " + (it.regra || "") + " " + (it.gatilho || "")));
          k = cands.map(c => [c, tiToks(c.split("|")[1]).filter(w => q.has(w)).length, NUC_POR_K.get(c).v]).sort((x, y) => y[1] - x[1] || y[2] - x[2])[0][0];
        } else k = "aula:" + d + "|" + a[0] + "|" + a[1];     // aula sem assunto no mapa: o ponto é a própria aula
      }
    }
    tiMemo.set(mk, k); tiMemoGrava(); return k;
  }
  function tiPontos(){
    if (!TI) return [];
    const T = today(), ed = EDITAL[alvo()] || {};
    let hist = 0; items.forEach(i => { hist += (i.historico || []).length + (i.dominada ? 1000 : 0); });
    const sig = [T, items.length, hist, treinos.length, JSON.stringify(nuc.tp || {}).length, provasV, JSON.stringify(plano).length].join("|");
    if (tiCache && tiCache.sig === sig) return tiCache.ps;
    const P = new Map(), lim30 = addDays(T, -30), lim60 = addDays(T, -60);
    const pt = (k, d) => { let o = P.get(k); if (!o){ const s = NUC_POR_K.get(k), au = k.startsWith("aula:") ? k.split("|") : null;
      o = {k, disc:s ? s.disc : d, a:s ? s.a : (au ? (TI.j.aulas[TI.aula.get(au[1] + "|" + au[2])] || [])[2] || "" : ""), v:s ? s.v : 0.3, err:[], abertos:0, reinc:0, revErr:0, nuc:[], trN:0, trOk:0, motivos:[]}; P.set(k, o); } return o; };
    items.forEach(it => {
      if (it.exemplo || it.dominada || !naVez(it)) return;
      const d = grupoFila(it); if (!ed[d]) return;
      const k = tiAssuntoDe(it, d); if (!k) return;
      const h = it.historico || [], ult = h[h.length - 1], falhas = h.filter(x => !x.acertou && (x.data || "") >= lim60).length;
      const o = pt(k, d); o.err.push(it); o.abertos++; o.revErr += falhas;
      if ((ult && !ult.acertou) || h.some(x => !x.acertou && (x.data || "") >= lim30)) o.reinc++;      // errou de novo e ainda não se recuperou
    });
    for (const [k, r] of Object.entries(nuc.tp || {})){ if (!NUC_POR_K.has(k)) continue; const h = (r.h || []).filter(x => x[1] > 0); if (h.length) pt(k).nuc = h; }
    treinos.forEach(t => {
      if (t.via_nucleo || trCE(t) || (t.criado_em || "") < lim60) return;
      const d = discNoAlvo(t.concurso, t.disciplina, t.assunto); if (!ed[d]) return;
      const k = tiAssuntoDe({assunto:t.assunto}, d); if (!k) return;
      const o = pt(k, d), n = +t.feitas > 0 ? +t.feitas : 1; o.trN += n; o.trOk += +t.feitas > 0 ? (+t.acertos || 0) : (t.acertou ? 1 : 0);
    });
    // 19/11/2026: acertos lançados nos blocos do calendário (item com assunto do edital) também contam, como o Treino
    PLANX.forEach(dy => { if (dy.d < lim60 || dy.d > T) return; const rs = (plano[dy.d] || {}).res || {};
      for (const ii in rs){ const x = dy.items[+ii], r = rs[ii]; if (!x || !x.tr || !(+r.n > 0) || x.tr.c !== alvo()) continue; const k = x.tr.d + "|" + x.tr.a; if (!NUC_POR_K.has(k)) continue; const o = pt(k); o.trN += +r.n; o.trOk += +r.ok || 0; } });
    const ps = [];
    P.forEach(o => {
      const h = o.nuc, u2 = h.slice(-2), n2 = u2.reduce((s, x) => s + x[1], 0), ok2 = u2.reduce((s, x) => s + x[2], 0), ult = h[h.length - 1];
      if (o.reinc >= 2 || (o.reinc >= 1 && o.abertos >= 3) || o.abertos >= 5) o.motivos.push("cad");
      if ((h.length >= 2 && n2 >= 12 && ok2 / n2 < 0.65) || (h.length >= 3 && ult[2] / ult[1] < 0.6)) o.motivos.push("nuc");
      if (o.trN >= 15 && o.trOk / o.trN < 0.6) o.motivos.push("tr");
      if (!o.motivos.length) return;
      o.sev = o.revErr * 2 + o.reinc * 2 + o.abertos + (o.motivos.includes("nuc") ? 4 : 0) + (o.motivos.includes("tr") ? 2 : 0);
      ps.push(o);
    });
    ps.sort((x, y) => y.sev - x.sev || y.v - x.v);
    // matéria em alerta sem ponto crítico identificado: a aula do assunto de mais peso dela ainda não superado.
    // Só questões do TJ-SP dos últimos 60 dias (Sessão, Treino e blocos do plano); nada de prova arquivada.
    const M = {}, soma = (d, n, ok) => { if (!ed[d] || !(n > 0)) return; const m = M[d] ||= {d, n:0, ok:0}; m.n += n; m.ok += ok; };
    for (const [k, r] of Object.entries(nuc.tp || {})){ const s = NUC_POR_K.get(k); if (s) (r.h || []).forEach(x => { if (x[0] >= lim60) soma(s.disc, +x[1], +x[2] || 0); }); }
    treinos.forEach(t => { if (!t.via_nucleo && !trCE(t) && t.concurso === alvo() && (t.criado_em || "") >= lim60){ const n = +t.feitas > 0 ? +t.feitas : 1; soma(t.disciplina, n, +t.feitas > 0 ? (+t.acertos || 0) : (t.acertou ? 1 : 0)); } });
    blocosLancados().forEach(b => { if (b.c !== alvo() || b.dia < lim60) return; const ds = b.disc ? [b.disc] : discsDoCodigo(b.d, b.c); ds.forEach(d => soma(d, b.n / ds.length, b.ok / ds.length)); });
    Object.values(M).forEach(r => {
      r.est = r.ok / r.n;
      if (r.n < 40 || r.est >= 0.6 || ps.some(p => p.disc === r.d)) return;
      const s = NUC_S.filter(x => x.disc === r.d && x.fo !== false && !nucSuperado(nucRec(x.k))).sort((a, b) => b.v - a.v)[0];
      if (s) ps.push({k:s.k, disc:r.d, a:s.a, v:s.v, err:[], abertos:0, reinc:0, revErr:0, nuc:((nucRec(s.k) || {}).h || []).filter(x => x[1] > 0), trN:0, trOk:0, motivos:["mat"], mat:r, sev:0});
    });
    tiCache = {sig, ps};
    return ps;
  }
  // teoria (Pós-edital ou outro material), resumo (Passo Estratégico, Bizu ou resumo) e mapa mental, com as páginas que mais tratam do ponto.
  // Candidatas: as aulas do assunto no mapa assunto → aula + tudo da disciplina que não está nesse mapa (mapas mentais, materiais de outros
  // cursinhos e aulas que chegaram depois): o que entra no PC numa pasta "TJ-SP ..." passa a concorrer sozinho, pelo texto.
  function tiRecomendar(o, pesoNome = 3){      // pesoNome 1 na revisão de um erro: o texto do erro manda nas páginas
    const mk = o.k + "|" + pesoNome + "|" + o.err.map(e => e.id).join(",");
    if (tiRecMemo.has(mk)) return tiRecMemo.get(mk);
    const au = o.k.startsWith("aula:") ? [o.k.split("|").slice(1).join("|")] : (AULAS.map[TI_TJ + "||" + o.disc + "||" + o.a] || []).map(([c, n]) => c + "|" + n);
    const mapeadas = au.map(x => TI.aula.get(x)).filter(x => x != null), ok = new Set(mapeadas);
    // aula do Estratégia fora do mapa só concorre se chegou depois dele (não está em "b" do aulas.json); a Nivelamento, por exemplo, não
    const nova = a => { const c = AULAS.cursos[a[0]]; return !/^[PEB]-/.test(a[0]) || !c || !(c.b || []).includes(a[1]); };
    tiAulasDisc(o.disc).forEach(ai => { const a = TI.j.aulas[ai]; if (!mapeadas.length || (!TI.rev.has(a[0] + "|" + a[1]) && nova(a))) ok.add(ai); });
    const res = tiBuscar([[o.a, pesoNome]].concat(o.err.slice(0, 12).flatMap(e => [[e.assunto, 1], [e.regra, 1], [e.gatilho, 1]])), ok);
    const de = tipo => { const ai = tiMelhorAula(res, tipo); if (ai == null) return null; const r = res.find(x => x.ai === ai); return r.s >= TI_MIN / 2 ? tiJanela(r, res) : null; };
    let main = de("teoria"), sec = de("resumo");
    if (!main){ main = sec; sec = null; }
    // mapa mental: só o ramo cujo título tem a ver com o assunto (o Foco 80 de Português do TJ-SP não tem Crase: antes indicava "Sujeito")
    // palavras inteiras (sem cortar em 6 letras: "eletrônico" não pode bater com "Planilhas Eletrônicas")
    const pal = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").match(/[a-z]{4,}/g) || [];
    const nomeQ = new Set([o.a].concat(o.err.slice(0, 12).map(e => e.assunto || "")).flatMap(pal).filter(w => !TI.stop.has(w)));
    const rm = res.find(x => tiTipo(TI.j.aulas[x.ai][0]) === "mapa" && x.s >= TI_MIN / 2 && pal(x.rot).some(w => nomeQ.has(w)));
    const mapa = rm ? tiJanela(rm, res.filter(x => x.ai === rm.ai && x.rot === rm.rot)) : null;
    const rec = {main, sec, mapa}; tiRecMemo.set(mk, rec); return rec;
  }
  // o melhor trecho de TEORIA da aula (se chegar a 60% da nota do melhor trecho dela) mais o vizinho, se também pontuar
  function tiJanela(r, res){
    const da = res.filter(x => x.ai === r.ai), teo = da.find(x => x.q === 0 && x.s >= r.s * 0.6) || da.find(x => x.q !== 2) || r;
    const viz = da.find(x => x !== teo && x.q !== 2 && (x.p0 === teo.p1 + 1 || x.p1 === teo.p0 - 1) && x.s >= teo.s * 0.6);
    const a = TI.j.aulas[r.ai], c = (TI.j.cursos || {})[a[0]] || AULAS.cursos[a[0]] || {}, ce = AULAS.cursos[a[0]];
    return {cur:a[0], n:a[1], tit:a[2], f:a[3], tot:a[4], p0:Math.min(teo.p0, viz ? viz.p0 : teo.p0), p1:Math.max(teo.p1, viz ? viz.p1 : teo.p1),
      rot:teo.rot, g:c.g || "", nome:c.n || "", tipo:tiTipo(a[0]), pasta:(TI.j.raiz || AULAS.raiz || "") + "\\" + (c.p || ""), url:ce && ce.s ? aulaUrl(ce) : ""};
  }
  const tiPags = r => r.p0 === r.p1 ? `página ${r.p0}` : r.p1 === r.p0 + 1 ? `páginas ${r.p0} e ${r.p1}` : `páginas ${r.p0} a ${r.p1}`;
  const tiCaminho = r => "%USERPROFILE%\\" + r.pasta + "\\" + r.f;
  const tiMin = rec => Math.max(10, Math.min(40, [rec.main, rec.sec].filter(Boolean).reduce((s, r) => s + (r.p1 - r.p0 + 1) * 3, 0) + (rec.mapa ? 3 : 0)));
  function tiAulaHtml(r, rot){
    if (!r) return "";
    const cab = r.tipo === "mapa" ? `${esc(r.g)} · ${esc(r.nome)}, <b class="ti-pg">${tiPags(r)}</b> <span class="hint">de ${r.tot}${r.rot ? ` · ramo “${esc(clip(r.rot, 55))}”` : ""}</span>`
      : `${esc(r.g)} · ${esc(r.nome)}, <b>aula ${r.n}</b> (${esc(r.tit)}), <b class="ti-pg">${tiPags(r)}</b> <span class="hint">de ${r.tot}${r.rot ? ` · o trecho começa em “${esc(clip(r.rot, 55))}”` : ""}</span>`;
    return `<div class="ti-aula"><div><b>${esc(rot)}:</b> ${cab}</div>
      <div class="row">${r.tipo === "mapa" ? "" : leitBt(r.cur, r.n, r.p0)}<button type="button" class="btn sm" data-ti-copia="${esc(tiCaminho(r))}" data-ti-pg="${r.p0}">Copiar o caminho do PDF</button>${r.url ? `<a class="lnk" href="${esc(r.url)}" target="_blank" rel="noopener">videoaula e PDF no site ↗</a>` : ""}</div></div>`;
  }
  function tiProva(o){
    const p = [];
    if (o.abertos) p.push(`${o.abertos} erro${o.abertos > 1 ? "s" : ""} em aberto no Caderno${o.reinc ? `, ${o.reinc} errado${o.reinc > 1 ? "s" : ""} de novo na revisão` : ""}`);
    const h = o.nuc.slice(-3); if (h.length) p.push(`nos blocos da Sessão: ${h.map(x => `${Math.round(x[2] / x[1] * 100)}% em ${br(x[0])}`).join(", ")}`);
    if (o.trN >= 5) p.push(`no Treino: ${o.trOk} de ${o.trN}`);
    if (o.mat) p.push(`${o.disc} inteira: ${Math.round(o.mat.est * 100)}% de acerto em ${Math.round(o.mat.n)} questões`);
    return p.join("; ");
  }
  const tiLida = k => ((nuc.teo || {})[k]) || "";
  // um ponto por dia na Sessão: o mais grave que não foi lido nos últimos 7 dias e que não é bloco da sessão de hoje
  function tiDoDia(T, keys){
    return tiPontos().find(o => !keys.includes(o.k) && (tiLida(o.k) === T || !tiLida(o.k) || nucDias(tiLida(o.k), T) >= TI_DIAS)) || null;
  }
  function teoriaBlocoHtml(T, s){
    if (!TI){ if (!tiP) tiCarregar(); return ""; }
    // um pouco de teoria por dia: se um bloco da sessão já é ponto crítico (a teoria vai dentro dele), o bloco avulso fica para outro dia
    if (s.keys.some(k => !s.done[k] && tiPontos().some(p => p.k === k))) return "";
    const o = tiDoDia(T, s.keys); if (!o) return "";
    // 28/11/2026: sessão de 30 min (dia mínimo, energia baixa) fica em 30 min: o bloco avulso (≈ 20 min a mais) volta no próximo dia
    // de sessão maior (só continua na tela se já foi lido hoje). A teoria dentro do bloco de assunto crítico continua aparecendo.
    if (typeof s.min === "number" && s.min <= 30 && tiLida(o.k) !== T) return "";
    const rec = tiRecomendar(o); if (!rec.main) return "";
    const lida = tiLida(o.k) === T;
    return `<li class="nuc-b nuc-ti${lida ? " ti-ok" : ""}"><div class="nuc-bh"><span class="chip warn">${o.mat ? "Matéria em alerta" : "Ponto crítico"}</span><span class="nuc-t">${esc(o.disc)}</span><span class="hint">≈ ${tiMin(rec)} min a mais</span></div>
      <div class="nuc-a">Teoria dirigida: ${esc(o.a)}</div>
      ${lida ? `<p class="nuc-ok">Teoria lida hoje. Nos próximos blocos e revisões deste assunto, escreva a regra de cabeça antes de responder.</p>` : `
      <p class="hint">Você continua errando aqui mesmo praticando (${esc(tiProva(o))}). Antes de mais questões deste assunto, leia a teoria só nestas páginas.</p>
      ${tiAulaHtml(rec.main, "Teoria")}${tiAulaHtml(rec.sec, "Resumo")}${tiAulaHtml(rec.mapa, "Mapa mental")}
      <ol class="nuc-ps"><li>Leia (ou assista) só o trecho indicado. Anote em 1 linha a regra que você vinha errando.</li>${rec.mapa ? `<li>No mapa, ache o nó do ponto, tape o ramo e reconstrua de cabeça (2 a 3 min). O que faltou vira erro no Caderno, com pegadinha, regra e gatilho.</li>` : ""}<li>Refaça de cabeça os erros deste assunto no Caderno e confira.</li></ol>
      <div class="row"><button type="button" class="btn sm primary" data-ti-lida="${esc(o.k)}">Li a teoria</button>${o.abertos ? `<button type="button" class="btn sm" data-ti-cad="${esc(o.disc)}">Ver os erros de ${esc(o.disc)}</button>` : ""}</div>`}</li>`;
  }
  // dentro de um bloco da Sessão cujo assunto é ponto crítico: a teoria vem antes das questões
  function teoriaNoBlocoHtml(k){
    if (!TI) return "";
    const o = tiPontos().find(p => p.k === k); if (!o) return "";
    const rec = tiRecomendar(o); if (!rec.main) return "";
    return `<div class="ti-in"><b>${o.mat ? "Matéria em alerta" : "Ponto crítico"}:</b> ${esc(tiProva(o))}. Antes das questões, leia a teoria:${tiAulaHtml(rec.main, "Teoria")}${tiAulaHtml(rec.mapa, "Mapa mental")}</div>`;
  }
  // painel com todos os pontos (Sessão de hoje)
  function teoriaPainelHtml(T){
    if (!TI) return "";
    const ps = tiPontos(); if (!ps.length) return "";
    return `<details class="nuc-d"><summary>Pontos críticos: onde você continua errando (${ps.length})</summary>
      <p class="hint">Assunto em que você segue errando depois de praticar: erros do Caderno errados de novo na revisão, acerto baixo repetido na Sessão ou no Treino. Para cada um, a aula de teoria e as páginas que mais tratam do que você erra (cruzamento dos seus erros com o texto das aulas no PC).</p>
      ${ps.map(o => { const rec = tiRecomendar(o), l = tiLida(o.k); return `<div class="ti-pt"><b>${esc(o.disc)} · ${esc(o.a)}</b>${l ? ` <span class="chip done">teoria lida em ${br(l)}</span>` : ""}<p class="hint" style="margin:2px 0 4px">${esc(tiProva(o))}</p>${rec.main ? tiAulaHtml(rec.main, "Teoria") + tiAulaHtml(rec.mapa, "Mapa mental") : `<p class="hint">Sem aula baixada para este ponto.</p>`}</div>`; }).join("")}</details>`;
  }
  // revisão do Caderno: a teoria deste erro (aparece depois de ver a resposta)
  function teoriaDoErroHtml(it, errou){
    if (!TI){ if (!tiP) tiCarregar(); return ""; }
    const d = grupoFila(it); if (!d || !(EDITAL[alvo()] || {})[d]) return "";
    const k = tiAssuntoDe(it, d); if (!k) return "";
    const s = NUC_POR_K.get(k);
    const rec = tiRecomendar({k, disc:d, a:s ? s.a : "", err:[it]}, 1); if (!rec.main) return "";
    const crit = tiPontos().some(p => p.k === k);
    return `<div class="ti-in${errou || crit ? " forte" : ""}"><b>${errou ? "Errou de novo: leia a teoria deste ponto" : crit ? "Ponto crítico: a teoria deste erro" : "Teoria deste erro"}</b>${tiAulaHtml(rec.main, "Teoria")}${tiAulaHtml(rec.mapa, "Mapa mental")}</div>`;
  }
  setTimeout(tiCarregar, 1500);    // em segundo plano, logo ao abrir (Hoje ou Caderno); com o arquivo igual, o navegador revalida sem baixar de novo
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ti-copia],[data-ti-lida],[data-ti-cad]"); if (!b) return;
    if (b.dataset.tiCopia){
      const txt = b.dataset.tiCopia, pg = b.dataset.tiPg, msg = `Caminho copiado. No PC: Windows + R, cole e Enter; o PDF abre. Vá para a página ${pg}.`;
      try { navigator.clipboard.writeText(txt).then(() => toast(msg), () => toast(txt)); } catch(_){ toast(txt); }
      return;
    }
    if (b.dataset.tiLida){
      if (!nucPronto()) return;
      const T = today(); nuc.teo = Object.assign({}, nuc.teo, {[b.dataset.tiLida]: T});
      for (const k in nuc.teo) if (nucDias(nuc.teo[k], T) > 90) delete nuc.teo[k];
      nucGravar(); toast("Anotado. Este ponto volta a ser indicado em 7 dias se você continuar errando.");
      return;
    }
    if (b.dataset.tiCad){
      setTab("caderno");
      const f = $("flt-disc"); if (f && [...f.options].some(o => o.value === b.dataset.tiCad)){ f.value = b.dataset.tiCad; f.dispatchEvent(new Event("change", {bubbles:true})); }
      setTimeout(() => { const l = document.querySelector('#view-caderno section[aria-label="Todos os erros"]'); if (l) l.scrollIntoView({behavior:"smooth", block:"start"}); }, 80);
    }
  });
