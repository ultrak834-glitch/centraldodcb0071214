  // ---------- 28/12/2026 (v697): questões da VUNESP das aulas do Estratégia na Sessão de hoje e no Treino, e cada erro abrindo a aula ----------
  // Pedido dele ("Óbvio", à ligação proposta): as questões reais que vieram nas aulas entram no Treino do assunto, e o erro abre a aula na página.
  // O conteúdo fica só no banco, na coleção "estrategia" (regra owner; ver mod_leitor.js). Nada dele entra em arquivo, repositório ou app:
  //   estrategia/vidx    {v, a:{"Disciplina|Assunto do edital":[doc, [ids]]}}
  //   estrategia/vq~N    {z} gzip em base64 de [{id, k curso, n aula, i nº da questão na aula, pg, m [meta], e [blocos], a [[blocos] por alternativa], g, c [comentário], im {figura: parte}}]
  // O COMENTÁRIO do professor é material pago: aparece na tela, mas nunca vai para `erros` nem `treinos` (o Caderno guarda só a questão e a
  // referência `est` = "CURSO|aula|página|doc|id"). A questão da prova é pública, como as do QConcursos.
  let ebIdx = null; const ebCache = new Map(), EB_TJ = "TJ-SP Escrevente";
  async function ebLigar(){
    for (let i = 0; i < 90 && !leitIdx; i++) await new Promise(r => setTimeout(r, 500));   // sem o índice das aulas (app, link de outra pessoa) nada muda
    if (!leitIdx || ebIdx) return;
    try { const j = await leitGet("vidx"); if (j && j.a){ ebIdx = dbCopia(j.a); renderHojeLogo(); } } catch(_){}
  }
  function ebDoc(id){
    if (!/^vq~\d+$/.test(id)) return Promise.reject(new Error("doc"));
    if (!ebCache.has(id)){ const p = leitGet(id).then(x => { if (!x) throw new Error("falta"); return leitAbrirZ(x.z); }).then(b => JSON.parse(new TextDecoder().decode(b))); ebCache.set(id, p); p.catch(() => ebCache.delete(id)); }
    return ebCache.get(id);
  }
  // o assunto do plano pode juntar partes do edital ("arts. 312 a 327")
  const ebPartes = (d, a) => ebIdx ? partesDe(EB_TJ, d, a).map(p => ebIdx[d + "|" + p]).filter(Boolean) : [];
  const ebFeitas = () => { const s = new Set(Object.keys(est.qa || {}).filter(k => k.startsWith("est"))); items.forEach(i => { if (/^est\d/.test(i.qid || "")) s.add(i.qid); }); Object.keys(est.af || {}).forEach(k => { if (/^av\.est\d/.test(k)) s.add(k.slice(3)); }); return s; };   // v710: a avisada não volta
  function ebConta(d, a){ const f = ebFeitas(), ids = ebPartes(d, a).flatMap(p => p[1]); return {n:ids.length, novas:ids.filter(x => !f.has("est" + x)).length}; }
  const ebTx = b => { const t = leitSeco(leitTexto(b)); return Array.isArray(b) && b[0] === "i" ? "[figura]" : t; };
  const ebAno = q => +((q.m || []).find(x => /^\d{4}$/.test(x)) || 0), ebBase = q => { const t = q.e.map(ebTx).find(x => x.length > 220); return t ? t.slice(0, 120) : ""; };
  // a próxima questão real do assunto que ele ainda não respondeu; prova do TJ-SP e ano recente primeiro; mesmo texto sai em sequência
  async function ebTirar(r, slot){
    const c = r.cfg; if (!ebIdx || !slot || !slot.assunto || c.conc !== EB_TJ || c.mode !== "assunto" || c.alts !== 5 || c.prazos || c.rel || (c.fx || []).length || !/vunesp/i.test(c.banca || "") || slot.disc === "Atualidades") return null;
    const ps = ebPartes(slot.disc, slot.assunto); if (!ps.length) return null;
    const f = ebFeitas(), usadas = new Set(r.qs.map(q => q.banco).filter(Boolean)), livre = x => !f.has("est" + x) && !usadas.has("est" + x), docs = ps.filter(p => p[1].some(livre)); if (!docs.length) return null;
    let pool; try { pool = (await Promise.all(docs.map(async p => (await ebDoc(p[0])).map(q => ({q, doc:p[0]}))))).flat().filter(x => livre(x.q.id)); } catch(_){ return null; }   // sem conexão: segue com as da Central
    if (!pool.length) return null;
    const fim = r.qs[r.qs.length - 1], b0 = fim && fim.est && fim.est.b, mesmo = b0 && r.qs.slice(-3).filter(q => q.est && q.est.b === b0).length < 3 ? pool.filter(x => ebBase(x.q) === b0) : [];
    const nota = x => (/Tribunal de Justiça d[eo] (Estado de )?São Paulo|TJ[ -]?SP/i.test(x.q.m.join(" ")) ? 6 : 0) + Math.max(0, ebAno(x.q) - 2012) + Math.random() * 5;
    const {q, doc} = (mesmo.length ? mesmo : pool.map(x => [nota(x), x]).sort((a, b) => b[0] - a[0]).map(x => x[1]))[0], ass = partesDe(EB_TJ, slot.disc, slot.assunto).find(p => (ebIdx[slot.disc + "|" + p] || [])[0] === doc) || slot.assunto;
    return {base:null, prova:"", textoProva:"", check:null, checks:null, doutrina:false, ctxLei:"", banco:"est" + q.id, disc:slot.disc, banca:c.banca, assunto:ass, pedido:slot.inc ? "" : slot.assunto, inc:!!slot.inc, texto_base:"",
      enunciado:q.e.map(ebTx).filter(Boolean).join("\n"), alternativas:Object.fromEntries(q.a.map((x, i) => [LETTERS[i], x.map(ebTx).join(" ").trim()])), gabarito:q.g, comentarios:Object.fromEntries(q.a.map((_, i) => [LETTERS[i], ""])),
      regra:"", fonte:q.m.join(" · "), aviso:"", est:{k:q.k, n:q.n, pg:q.pg, doc, id:q.id, b:ebBase(q), e:q.e, im:q.im || {}, m:q.m}, picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  const ebRef = q => [q.est.k, q.est.n, q.est.pg, q.est.doc, q.est.id].join("|");
  const ebLe = s => { const p = String(s || "").split("|"); return p.length === 5 && p[0] && +p[1] > 0 ? {k:p[0], n:+p[1], pg:+p[2] || 1, doc:p[3], id:p[4]} : null; };
  const ebStem = q => `<div class="stem eb-st" data-eb-im="${esc(q.est.k + "|" + q.est.n)}" data-eb-p="${esc(JSON.stringify(q.est.im))}">${q.est.e.map(b => leitBloco(b)).join("")}</div>`;
  const ebSelo = q => "VUNESP real" + (ebAno(q.est) ? " · " + ebAno(q.est) : "");
  // depois de responder: o comentário do professor (vem do banco, só para o dono) e a aula na página da questão
  const ebComentario = (e, abre) => !e || !leitIdx ? "" : `<div class="lbase eb-c"><div class="lb-h"><b>Questão da aula do Estratégia</b><span>aula ${e.n}, página ${e.pg}</span></div>${e.m ? `<p class="hint">${esc(e.m.filter(x => x && !/^vunesp$/i.test(x)).join(" · "))}</p>` : ""}<details class="lt-cm" data-eb-c="${esc(e.doc + "|" + e.id)}"${abre ? " open" : ""}><summary>Comentário do professor</summary><p class="hint" role="status">Abrindo…</p></details><div class="row">${leitBt(e.k, e.n, e.pg, "Abrir a aula nesta página")}</div></div>`;
  async function ebPoe(d){
    if (d.dataset.ebOk || !d.open) return; d.dataset.ebOk = "1"; const [doc, id] = d.dataset.ebC.split("|"), sm = d.querySelector("summary");
    try { const q = (await ebDoc(doc)).find(x => x.id === id); if (!q) throw new Error("falta");
      while (sm.nextSibling) sm.nextSibling.remove(); sm.insertAdjacentHTML("afterend", `<div class="eb-ct" data-eb-im="${esc(q.k + "|" + q.n)}" data-eb-p="${esc(JSON.stringify(q.im || {}))}">${q.c.length ? q.c.map(b => leitBloco(b)).join("") : "<p>A aula não comenta esta questão.</p>"}</div>`); ebFigs(d); }
    catch(_){ delete d.dataset.ebOk; const p = d.querySelector("[role=status]"); if (p) p.textContent = "Não deu para abrir o comentário agora. Feche e abra de novo."; }
  }
  function ebFigs(raiz){
    raiz.querySelectorAll("[data-eb-im]").forEach(z => { const im = [...z.querySelectorAll("img[data-lt-im]:not([src])")]; if (!im.length) return; const [k, n] = z.dataset.ebIm.split("|"); let P = {}; try { P = JSON.parse(z.dataset.ebP); } catch(_){}
      im.forEach(async i => { const h = i.dataset.ltIm; if (P[h] == null || i.dataset.eb) return; i.dataset.eb = "1"; try { const m = await leitFig({k, n}, P[h]); if (m[h] && /^[A-Za-z0-9+/=]+$/.test(m[h])) i.src = "data:image/webp;base64," + m[h]; else i.classList.add("falta"); } catch(_){ i.classList.add("falta"); } }); });
  }
  const ebOlha = () => ["g-play", "review", "list"].forEach(id => { const e = $(id); if (!e) return; e.querySelectorAll("details[data-eb-c][open]:not([data-eb-ok])").forEach(ebPoe); ebFigs(e); });
  document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches("details[data-eb-c]")) ebPoe(e.target); }, true);
  ["g-play", "review", "list"].forEach(id => { const e = $(id); if (e) new MutationObserver(ebOlha).observe(e, {childList:true, subtree:true}); });

  // ---------- cada erro → a aula do assunto ----------
  // Erro que veio da aula: a página da própria questão. Os outros (QConcursos, NotebookLM, Treino): a mesma conta da Teoria dirigida, que cruza o texto do erro com o das aulas.
  function ebAula(it){
    const e = ebLe(it.est); if (e) return leitAcha(e.k, e.n) ? {k:e.k, n:e.n, p:e.pg} : null;
    if (!TI){ if (!tiP) tiCarregar(); return null; }
    const d = grupoFila(it); if (!d || d === "Atualidades" || !(EDITAL[alvo()] || {})[d]) return null; const k = tiAssuntoDe(it, d); if (!k) return null; const s = NUC_POR_K.get(k);
    const rec = tiRecomendar({k, disc:d, a:s ? s.a : "", err:[it]}, 1), r = [rec.main, rec.sec].find(x => x && leitAcha(x.cur, x.n)); return r ? {k:r.cur, n:r.n, p:r.p0} : null;
  }
  const ebBtErro = (id, forte) => `<button type="button" class="btn sm lt-bt${forte ? " primary" : ""}" data-eb-err="${esc(id || "")}">Abrir a aula do assunto</button>`;
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-eb-err]"); if (!b) return; ev.preventDefault(); const id = b.dataset.ebErr;
    let it = id === "treino" ? null : items.find(i => i.id === id); if (id === "treino" && run && run.qs[run.idx]){ const q = run.qs[run.idx]; it = {id:"treino-" + (q.banco || q.erroId || run.idx), concurso:run.cfg.conc, disciplina:q.disc, assunto:q.assunto, regra:q.regra || "", gatilho:q.gatilho || "", est:q.est ? ebRef(q) : ""}; }
    const a = it && ebAula(it); if (a) leitAbre(a.k, a.n, a.p); else toast(TI ? "Nenhuma das suas aulas trata deste assunto." : "O índice das aulas ainda está carregando. Tente de novo em alguns segundos.");
  });
  const ebNota = (d, a) => { if (!ebIdx || alvo() !== EB_TJ) return ""; const c = ebConta(d, a); return c.n ? `<p class="hint eb-n">${c.novas ? `${c.novas} quest${c.novas > 1 ? "ões reais" : "ão real"} da VUNESP das suas aulas ${c.novas > 1 ? "esperam" : "espera"} neste assunto: o Treino começa por ${c.novas > 1 ? "elas" : "ela"}.` : `Você já respondeu as ${c.n} questões da VUNESP das suas aulas neste assunto.`}</p>` : ""; };
  setTimeout(ebLigar, 0);   // mod_leitor.js entra depois deste
  if (window.__SEED) window.__eb = {idx:() => ebIdx, conta:ebConta, aula:ebAula, tirar:ebTirar, run:() => run, treina:(d, a) => v5TreinaAss({dataset:{d, v5ass:a}})};
