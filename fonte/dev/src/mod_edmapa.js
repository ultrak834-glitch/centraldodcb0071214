  // ---------- 01/01/2027 (v711): o Edital na mão mostra os artigos ----------
  // O Mapa da lei já sabia quais artigos tiveram questão respondida, mas morava no menu. Agora a lista do edital diz "12 de 21 artigos" em cada
  // assunto de lei, e a página do assunto traz os quadradinhos. Tocou num, abre o artigo com as questões dele. O Treino do assunto já dá
  // preferência ao artigo menos respondido (bancoEscolhe, mod_mira.js). O Estatuto da Pessoa com Deficiência aparece aqui e no Mapa: é lei seca
  // do edital e agora tem questão pronta, mas continua fora da revisão, da Sessão e da Varredura, como o resto de Atualidades (22/11).
  let edC = null;
  function edArts(){   // "disciplina|assunto" → [trecho, resumo]; guardado até a próxima resposta
    if (!FD || !estLoaded) return new Map(); const v = [alvo(), Object.keys(est.qa || {}).length, items.length, today()].join("|"); if (edC && edC.v === v && edC.fd === FD) return edC.m;
    const er = mlErros(), m = new Map(); mlTrechos(true).forEach(t => { const r = mlResumo(t, er); if (r.arts) m.set(t.d + "|" + t.a, [t, r]); }); edC = {v, fd:FD, m}; return m;
  }
  // o assunto da Sessão às vezes junta dois do edital ("CP, arts. 312 a 327"): sem nome igual, vale a faixa de artigos escrita nele
  let edX = null;
  function edDe(o){
    const m = edArts(), k = o.d + "|" + o.a; if (m.has(k)) return m.get(k); if (!edX || edX.m !== m) edX = {m, x:new Map()}; if (edX.x.has(k)) return edX.x.get(k);
    const f = DISC_LEGAL.test(o.d) && m.size ? refsDe(o.a).find(r => r.lei && fdTem(r.lei)) : null; if (f && !(f.faixas && f.faixas.length)){ const v = [...m.values()].find(([t]) => t.lei === f.lei && !t.fx) || null; edX.x.set(k, v); return v; }
    const t = f && {id:"", d:o.d, a:o.a, lei:f.lei, fx:f.faixas}, r = t && mlResumo(t, mlErros()), v = r && r.arts ? [t, r] : null; edX.x.set(k, v); return v;
  }
  const edN = r => r.vistos ? `${r.vistos} de ${r.arts} artigos` : `${r.arts} artigos`;
  const edArtTx = o => { const x = edDe(o); return !x ? "" : x[1].arts > 1 ? edN(x[1]) : izTx(o, x[0]); };   // um artigo só: conta os incisos (v715)
  function edTopo(){   // total da lei seca do edital, com o caminho para o Mapa
    const l = [...edArts().values()]; if (!l.length) return ""; const v = l.reduce((s, x) => s + x[1].vistos, 0), n = l.reduce((s, x) => s + x[1].arts, 0), N = x => x.toLocaleString("pt-BR");
    return `<button type="button" class="ed-ml" data-mapalei=""><span><b>${v ? `${N(v)} de ${N(n)}` : N(n)}</b> ${v ? "artigos do edital já têm resposta sua" : "artigos do edital têm questão pronta"}</span>${v ? `<i aria-hidden="true"><em style="width:${Math.round(v / n * 100)}%"></em></i>` : ""}</button>`;
  }
  function edFora(){   // Estatuto: fica no fim da lista, direto para o Mapa
    const l = [...edArts().values()].filter(([t]) => DISC_FORA_ESTUDO.has(t.d)); if (!l.length) return ""; const d = l[0][0].d;
    return `<section data-disc="${esc(d)}"><h4>Estatuto da Pessoa com Deficiência<span>fora da revisão</span></h4>${l.map(([t, r]) => `<button type="button" class="ed-a" data-mapalei="${esc(t.id)}"><i class="as-${r.erradas.length ? "fraco" : r.vistos === r.arts ? "firme" : r.vistos ? "meio" : "novo"}"></i><span><b>${esc(t.a.replace(/^.*?\((Lei [^)]+)\)/, "$1"))}</b><small>${edN(r)} · ${r.q} questões prontas</small></span></button>`).join("")}</section>`;
  }
  // Português, Informática, Lógica e Matemática não têm artigo: o que existe de questão pronta do assunto e quanto já foi respondido
  let edP = null;
  function edProntas(o){
    if (!FD || !estLoaded || DISC_LEGAL.test(o.d)) return ""; if (!edP || edP.fd !== FD || edP.c !== alvo()) edP = {fd:FD, c:alvo(), m:new Map()};
    if (!edP.m.has(o.k)){ const f = bancoDoAssunto(o.a), F = new Map(FD.fichas.map(x => [x.id, x])), fd = id => (F.get(id) || {}).d || ""; edP.m.set(o.k, !f ? [] : FD.questoes.filter(q => !q.arq && q.a.length === 5 && f(q) && bancoServe(q, o.d, fd) && noEdital(q, o.d, edP.c, (F.get(q.fi) || {}).t)).map(q => q.id)); }
    const l = edP.m.get(o.k), v = l.filter(id => est.qa && est.qa[id]).length; return l.length ? `<span>${v ? `<b>${v}</b> de ${l.length}` : `<b>${l.length}</b>`} questões prontas${v ? " respondidas" : ""}</span>` : "";
  }
  const ED_MAX = 48;   // acima disso a página do assunto ficaria comprida demais: vai para o Mapa
  function edMapa(o){
    const x = edDe(o); if (!x) return ""; if (x[1].arts < 2) return izMapa(o, x[0]); const [t, r] = x, T = mlTrechos(), casa = k => (T.find(y => y.lei === t.lei && mlTem(y, mlK(k))) || t).id, l = mlQuestoes().get(t.lei) || new Map(), er = mlErros(), ks = [...l.keys()].filter(k => mlTem(t, mlK(k))).sort((a, b) => cmpK(mlK(a), mlK(b)));
    const RT = {ok:"certo", no:"com erro", meio:"em parte", novo:"falta responder"}, st = k => mlEstado(l.get(k), er.get(t.lei + "|" + k)), volta = `data-ml-volta="${esc(o.k)}"`;
    return `<div class="ml as-ml"><h4>Artigo por artigo<span>${r.vistos} de ${r.arts}</span></h4>${ks.length <= ED_MAX ? `<div class="ml-g" role="group" aria-label="Artigos">${ks.map(k => { const s = st(k), a = mlK(k); return `<button type="button" class="ml-${s}" data-mapalei="${esc(casa(k) + "#" + k)}" ${volta} aria-label="Artigo ${k}, ${RT[s]}">${a.n.toLocaleString("pt-BR")}${esc(a.s)}</button>`; }).join("")}</div><p class="ml-lg" aria-hidden="true">${["ok", "meio", "no", "novo"].map(s => `<span><i class="ml-${s}"></i>${RT[s]}</span>`).join("")}</p>` : `<button type="button" class="btn" data-mapalei="${esc(t.id || casa(ks[0]))}" ${volta}>Ver os ${ks.length} artigos no Mapa da lei</button>`}${r.vistos < r.arts ? `<p class="hint">As 10 questões dão preferência aos que faltam.</p>` : ""}</div>`;
  }
  if (window.__SEED) window.__ed = {edArts, edDe, edMapa, edProntas, ED_MAX};   // só no teste
