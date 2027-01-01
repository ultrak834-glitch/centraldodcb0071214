  // ===== 22/12/2026 (Central 5, 41ª rodada): Edital na mão e página do assunto =====
  // Uma lista com todos os assuntos do edital e o estado de cada um; tocou, abre a página do assunto: acerto, erros, as próprias regras,
  // onde ler (aula e página), artigos, e os botões de questões, lacunas, ficha, QConcursos e NotebookLM. Antes cada coisa morava numa tela.
  const AS_ST = {novo:"Falta ver", fraco:"Fraco", meio:"Em curso", firme:"Firme"};
  let asCache = null;
  // estado de cada assunto: blocos da Sessão + Treino (60 dias) + erros abertos do Caderno, ligados pelo índice de teoria
  function asTabela(){
    const T = today(), l60 = addDays(T, -60); let hs = 0; items.forEach(i => { hs += (i.historico || []).length + (i.dominada ? 1000 : 0); });
    const sig = [T, alvo(), items.length, hs, treinos.length, JSON.stringify(nuc.tp || {}).length, !!TI].join("|"); if (asCache && asCache.sig === sig) return asCache.m;
    const m = new Map(NUC_S.filter(s => !s.c || s.c === alvo()).map(s => [s.k, {k:s.k, d:s.disc, a:s.a, v:s.v, s, n:0, ok:0, err:[], reinc:0, h:((nucRec(s.k) || {}).h || []), due:(nucRec(s.k) || {}).due || ""}])), disc = new Set([...m.values()].map(o => o.d));
    m.forEach(o => o.h.forEach(x => { if (x[1] > 0 && x[0] >= l60){ o.n += +x[1]; o.ok += +x[2] || 0; } }));
    const acha = (it, d) => { const k = d + "|" + (it.assunto || ""); return m.get(m.has(k) ? k : TI ? tiAssuntoDe(it, d) : ""); };
    items.forEach(i => { if (i.exemplo || i.dominada || errArq(i)) return; const d = grupoFila(i); if (!d || !disc.has(d)) return; const o = acha(i, d); if (o){ o.err.push(i); if (isReincidente(i)) o.reinc++; } });
    treinos.forEach(t => { if (t.via_nucleo || trCE(t) || (t.criado_em || "") < l60) return; const d = discNoAlvo(t.concurso, t.disciplina, t.assunto); if (!disc.has(d)) return; const o = acha({assunto:t.assunto}, d); if (!o) return; const n = +t.feitas > 0 ? +t.feitas : 1; o.n += n; o.ok += +t.feitas > 0 ? +t.acertos || 0 : t.acertou ? 1 : 0; });
    m.forEach(o => { o.p = o.n ? o.ok / o.n : null; o.st = !o.n && !o.err.length && !o.h.length ? "novo" : (o.n >= 5 && o.p < .6) || o.reinc >= 2 || o.err.length >= 5 ? "fraco" : nucSuperado({h:o.h}) || (o.n >= 10 && o.p >= .8 && !o.reinc) ? "firme" : "meio"; });
    asCache = {sig, m}; return m;
  }
  const asPc = o => o.n ? `${Math.round(o.p * 100)}% em ${o.n}` : o.h.length ? "visto" : "";
  const asQ = v => { const x = Math.round(v * 10) / 10; return x < .1 ? "raro" : `${String(x).replace(".", ",")} questão`.replace(/questão/, x >= 2 ? "questões" : "questão"); };
  function asAbre(t){ folhaAbrir(t); if (!TI) tiCarregar().then(() => { if (folha && folha.tipo === t.tipo){ folha.manter = true; folhaRender(); } }); if (!FD) fdLoad().then(() => { if (folha && folha.tipo === t.tipo){ folha.manter = true; folhaRender(); } }, () => {}); }
  const editalAbre = f => asAbre({tipo:"edital", f:f || "", manter:false}), assuntoAbre = (k, volta) => asAbre({tipo:"assunto", k, volta:!!volta});
  // ---------- 44ª rodada: caminho até a meta: quais assuntos, levados ao acerto que a meta pede, somam os pontos que faltam ----------
  // Ganho = questões que o assunto costuma trazer × (acerto-alvo − acerto de hoje). Sem 5 respostas no assunto, vale o acerto da disciplina.
  const camAlvo = o => Math.min(.95, Math.max(.8, Math.ceil((o.meta / o.tot + .02) * 20) / 20));   // meta de 60 em 70 pede assuntos a 90%
  function camDados(){
    const o = v5MapaDados(); if (!o || !o.meta) return null; const pd = new Map(o.c.map(x => [x.d, x.pct])), alvoP = camAlvo(o);
    const l = [...asTabela().values()].map(a => { const d = pd.get(a.d), p = a.n >= 5 ? a.p : a.n ? (a.ok + (d || .5) * 5) / (a.n + 5) : d; return p == null ? null : {a, p, g:a.v * (alvoP - p)}; }).filter(x => x && x.g >= .05).sort((x, y) => y.g - x.g);
    let s = o.c.reduce((t, x) => t + x.v, 0), chega = -1; l.forEach((x, i) => { s += x.g; x.s = s; if (chega < 0 && Math.round(s) >= o.meta) chega = i; });
    return {pc:Math.round(alvoP * 100), de:o.est, meta:o.meta, tot:o.tot, l, chega, max:Math.round(s)};
  }
  function camHtml(){
    const c = camDados(); if (!c) return ""; if (c.de >= c.meta) return `<p class="cam-t"><b>${c.de}</b> hoje, acima da meta de ${c.meta}.</p>`;
    const ate = c.chega < 0 ? c.l.length : c.chega + 1, v = folha.tudo ? ate : Math.min(8, ate);
    return `<p class="cam-t"><b>${c.de} → ${c.chega < 0 ? c.max : c.meta}</b><span>${c.chega < 0 ? `Todos os assuntos a ${c.pc}% dão ${c.max}. Do que mais rende para o que menos rende:` : `${ate} assuntos a ${c.pc}% fecham os ${c.meta - c.de} pontos que faltam. Do que mais rende para o que menos rende:`}</span></p>${folha.tudo ? "" : corteHtml()}
      <ol class="cam">${c.l.slice(0, v).map(x => `<li><button type="button" class="ed-a" data-as-k="${esc(x.a.k)}" data-disc="${esc(x.a.d)}"><i class="as-${x.a.st}"></i><span><b>${esc(x.a.a)}</b><small>${esc(v5Curto(x.a.d))} · ${x.a.n ? `${Math.round(x.a.p * 100)}% em ${x.a.n}` : x.a.st === "novo" ? "falta ver" : "poucas questões"} · chega a ${Math.round(x.s)}</small></span><em>+${x.g.toFixed(1).replace(".", ",")}</em></button></li>`).join("")}</ol>${ate > v ? `<button type="button" class="btn ghost sm" data-as-tudo>Mais ${ate - v}</button>` : ""}`;
  }
  // 59ª rodada: Treino sem questão aberta mostra o que mais rende agora; assunto já treinado hoje sai da lista
  function trRende(){
    let c = null; try { c = nucLoaded && G.conc === alvo() ? camDados() : null; } catch(_){} if (!c) return "";
    const T = today(), l = c.l.filter(x => !(x.a.h || []).some(h => h[0] === T && h[1] > 0)).slice(0, 6); if (l.length < 3) return "";
    return `<div class="tr-r"><strong>O que mais rende agora</strong><p>Pontos a ganhar levando cada assunto a ${c.pc}%. Um toque abre 10 questões.</p><ol class="cam">${l.map(x => `<li><button type="button" class="ed-a" data-as-tr="${esc(x.a.k)}" data-disc="${esc(x.a.d)}"><i class="as-${x.a.st}"></i><span><b>${esc(x.a.a)}</b><small>${esc(v5Curto(x.a.d))} · ${x.a.n ? `${Math.round(x.a.p * 100)}% em ${x.a.n}` : x.a.st === "novo" ? "falta ver" : "poucas questões"}</small></span><em>+${x.g.toFixed(1).replace(".", ",")}</em></button></li>`).join("")}</ol><button type="button" class="btn ghost sm" data-edital="meta">Ver o caminho até a meta</button></div>`;
  }
  function edRender(t, b){
    const p = folha, L = [...asTabela().values()], c = {}; L.forEach(o => { c[o.st] = (c[o.st] || 0) + 1; }); t.textContent = "Edital na mão";
    const by = new Map(); L.filter(o => !p.f || o.st === p.f).forEach(o => { if (!by.has(o.d)) by.set(o.d, []); by.get(o.d).push(o); });
    const ed = EDITAL[alvo()] || {}, ds = [...by].sort((x, y) => (ed[y[0]] || 0) - (ed[x[0]] || 0));
    // 25/12/2026 (v647): quantos bizus cada assunto tem (só informa; o toque continua abrindo o assunto)
    const nbz = new Map(); try { if (typeof bzTodos === "function") bzTodos().forEach(z => { const k = z.d + "|" + z.a; nbz.set(k, (nbz.get(k) || 0) + 1); }); } catch(_){}
    b.innerHTML = `<div class="ed"><div class="ed-bar" aria-hidden="true">${["firme", "meio", "fraco", "novo"].map(s => c[s] ? `<i class="as-${s}" style="flex:${c[s]}"></i>` : "").join("")}</div>
      <div class="ed-f" role="group" aria-label="Filtrar">${[["", "Tudo", L.length]].concat(metaDe(alvo()) ? [["meta", "Caminho até a meta", ""]] : [], ["fraco", "meio", "firme", "novo"].map(s => [s, AS_ST[s], c[s] || 0])).map(([s, n, q]) => `<button type="button" data-ed-f="${s}" aria-pressed="${p.f === s}">${s && s !== "meta" ? `<i class="as-${s}"></i>` : ""}${n}${q === "" ? "" : ` <b>${q}</b>`}</button>`).join("")}</div>
      ${p.f ? "" : edTopo()}${p.f === "meta" ? camHtml() : ""}
      ${c.novo && (!p.f || p.f === "novo") ? `<button type="button" class="btn ed-vr" data-ed-vr><b>Varredura: 1 questão de cada</b><span>${Math.min(12, c.novo)} dos ${c.novo} que falta ver, do que mais cai para o que menos cai</span></button>` : ""}
      ${ds.map(([d, l]) => `<section data-disc="${esc(d)}"><h4>${esc(d)}<span>${ed[d] ? `${ed[d]} questões` : ""}</span></h4>${l.sort((x, y) => y.v - x.v).map(o => `<button type="button" class="ed-a" data-as-k="${esc(o.k)}"><i class="as-${o.st}" title="${AS_ST[o.st]}"></i><span><b>${esc(o.a)}</b><small>${[`cai ${asQ(o.v)}`, asPc(o), o.err.length ? `${o.err.length} erro${o.err.length > 1 ? "s" : ""}` : "", edArtTx(o), (n => n ? `💡 ${n} bizu${n > 1 ? "s" : ""}` : "")(nbz.get(o.d + "|" + o.a) || 0)].filter(Boolean).join(" · ")}</small></span></button>`).join("")}</section>`).join("") || (p.f === "meta" ? "" : `<p class="hint">Nenhum assunto neste filtro.</p>`)}${p.f ? "" : edFora()}</div>`;
  }
  // regras dos erros sem repetição: reincidente primeiro; a mesma regra escrita de dois jeitos aparece uma vez
  function asRegras(l){
    const out = []; l.filter(i => i.regra).map(i => ({i, r:isReincidente(i) ? 1 : 0, w:new Set(toks(i.regra))})).sort((x, y) => y.r - x.r || String(y.i.criado_em).localeCompare(String(x.i.criado_em))).forEach(x => {
      const g = out.find(o => { let n = 0; x.w.forEach(w => { if (o.w.has(w)) n++; }); return n / Math.max(1, Math.min(x.w.size, o.w.size)) >= .7; }); if (g){ g.n++; g.r = g.r || x.r; } else { x.n = 1; out.push(x); } });
    return out;
  }
  function asRender(t, b){
    const p = folha, o = asTabela().get(p.k); t.textContent = o ? v5Curto(o.d) : "Assunto"; if (!o){ b.innerHTML = `<p class="hint">Este assunto não está no edital da prova da vez.</p>`; return; }
    const legal = DISC_LEGAL.test(o.d), venc = o.err.filter(i => !i.dominada && (i.proxima_revisao || "") <= today()).length, R = asRegras(o.err), mais = p.tudo ? R.length : 4;
    const rec = TI ? (() => { try { return tiRecomendar({k:o.k, disc:o.d, a:o.a, err:o.err}); } catch(_){ return null; } })() : null, fx = (o.s.fx || []).filter(id => fichaById(id)), pares = pmLista().filter(f => { const x = pmSem(o.a); return f[1] === o.d && f[3].some(z => z.length > 5 && x.includes(pmSem(z).slice(0, 7))); }).slice(0, 2);
    const h = o.h.filter(x => x[1] > 0).slice(-6), arts = refsDe(o.a).filter(r => r.lei && r.faixas && r.faixas.length && fdTem(r.lei)).slice(0, 2);
    b.innerHTML = `<div class="asp">${p.volta ? `<button type="button" class="lnk" data-as-volta>← Edital</button>` : ""}<h3>${esc(o.a)}</h3>
      <div class="as-n"><span class="as-s"><i class="as-${o.st}"></i>${AS_ST[o.st]}</span><span>cai em média <b>${asQ(o.v)}</b> na prova</span>${o.n ? `<span><b>${Math.round(o.p * 100)}%</b> em ${o.n} quest${o.n > 1 ? "ões" : "ão"}</span>` : ""}${o.err.length ? `<span><b>${o.err.length}</b> erro${o.err.length > 1 ? "s" : ""} aberto${o.err.length > 1 ? "s" : ""}${venc ? `, ${venc} para hoje` : ""}</span>` : ""}${o.due ? `<span>${o.due <= today() ? "refazer <b>hoje</b>" : `volta em <b>${br(o.due)}</b>`}</span>` : ""}${edProntas(o)}</div>
      ${h.length > 1 ? `<div class="as-h" role="img" aria-label="Acerto nas últimas vezes: ${h.map(x => nucPct(x[2], x[1])).join(", ")}">${h.map(x => { const q = Math.round(x[2] / x[1] * 100); return `<span><i style="height:${Math.max(6, q * .4)}px" class="${q >= 80 ? "as-firme" : q >= 60 ? "as-meio" : "as-fraco"}"></i><b>${q}%</b><small>${br(x[0])}</small></span>`; }).join("")}</div>` : ""}
      <button type="button" class="btn big primary" data-as-tr="${esc(o.k)}">10 questões deste assunto</button>
      ${edMapa(o)}
      <div class="as-b">${fbBotao(o.d, o.a)}${(n => n ? `<button type="button" class="btn" data-bz-lista-ass="${esc(o.d + "|" + o.a)}">💡 Bizus do assunto (${n})</button>` : "")(typeof bzDoAss === "function" ? (() => { try { return bzDoAss(o.d, o.a).length; } catch(_){ return 0; } })() : 0)}${/portug/i.test(o.d) && /interpreta|ponto de vista/i.test(o.a) ? `<button type="button" class="btn" data-raio>Raio-X da alternativa</button><button type="button" class="btn" data-provatx>Ache a prova</button><button type="button" class="btn" data-leitura>Leitura com relógio</button><button type="button" class="btn" data-defeito>O defeito da alternativa</button><button type="button" class="btn" data-manchete>Manchete completa</button>` : ""}${/portug/i.test(o.d) && /concord|ortograf|reescri|crase/i.test(o.a) ? `<button type="button" class="btn" data-revise>Revise o texto</button>` : ""}${(k => k && CA_NOME[k] ? `<button type="button" class="btn" data-caca="${k}">Caça ao erro</button>` : "")(/portug/i.test(o.d) && ptTema(o.a))}${/process/i.test(o.d) && /auxiliar|atos process|cita[çc]|intima|escriv|oficial|14[4-9]|15[0-5]|188|203|23[1-9]/i.test(o.a) ? `<button type="button" class="btn" data-fazquem>Quem faz?</button>` : ""}${(l => l.length ? `<button type="button" class="btn" data-mudou="${esc("a:" + o.d + "|" + o.a)}">O que mudou (${l.length})</button>` : "")(legal ? muDoAss(o.d, o.a) : [])}${/racioc|l[óo]gic/i.test(o.d) && /mentir|verdades? e/i.test(o.a) ? `<button type="button" class="btn" data-suponha>Suponha e confira</button>` : ""}${/racioc|l[óo]gic/i.test(o.d) && /diagrama|argument|todo|algum/i.test(o.a) ? `<button type="button" class="btn" data-diagrama>Diagrama do argumento</button>` : ""}${/portug/i.test(o.d) && /crase|reg[êe]ncia|concord|verb|pronom|porqu|ortograf|coes/i.test(o.a) ? `<button type="button" class="btn" data-completa>Complete o texto</button>` : ""}${/portug/i.test(o.d) && AF_NOME[ptTema(o.a)] ? `<button type="button" class="btn" data-arrume="${ptTema(o.a)}">Arrume a frase</button>` : ""}${(x => x ? `<button type="button" class="btn" data-roteiro="${x[0]}">Roteiro: ${esc(x[2])}</button>` : "")(rtDe({disc:o.d, assunto:o.a}))}${/Racioc/i.test(o.d) && /associa|arbitr/i.test(o.a) ? `<button type="button" class="btn" data-associa>Quadro de associação</button>` : ""}${/inform/i.test(o.d) && GU_ASS.test(o.a) ? `<button type="button" class="btn" data-faixa="${/excel/i.test(o.a) ? "e" : "w"}">Faixa de opções</button>` : ""}${/inform/i.test(o.d) && EM_ASS.test(o.a) ? `<button type="button" class="btn" data-quem>Quem recebe?</button>` : ""}${/process(o|ual) civil/i.test(o.d) && /prazo|18[89]|2[0-3]\d/i.test(o.a) ? `<button type="button" class="btn" data-contagem>Conta o prazo</button>` : ""}${/Racioc/i.test(o.d) && (LG_ASS.test(o.a) || /argument|silogis|diagram|quantif|dedu/i.test(o.a)) ? `${LG_ASS.test(o.a) || /quantif|nega|equival/i.test(o.a) ? `<button type="button" class="btn" data-monta>Monte a frase</button>` : ""}<button type="button" class="btn" data-bancada>Bancada de lógica</button>` : ""}${/Racioc/i.test(o.d) && /argument|silogis|proposi|dedu/i.test(o.a) ? `<button type="button" class="btn" data-argum>Vale ou não vale?</button>` : ""}${(a => a ? `<button type="button" class="btn" data-teclado="${a}">Teclado de atalhos</button>` : "")(/inform/i.test(o.d) && Object.keys(TK_ERRO).find(k => k !== "l" && TK_ERRO[k].test(o.a)))}${legal ? `<button type="button" class="btn" data-lacuna data-lac-k="${esc(o.k)}">Lei em lacunas</button>${(x => x ? `<button type="button" class="btn" data-mapalei="${esc(x.id)}" data-ml-volta="${esc(o.k)}">Mapa da lei</button>` : "")(FD && !edDe(o) && mlTrechos().find(t => t.a === o.a))}` : ""}${fx.map(id => `<button type="button" class="btn" data-as-fx="${esc(id)}">Ficha ${esc(id)}</button>`).join("")}${arts.map(r => `<button type="button" class="btn" data-leiver="${esc(r.lei + "|" + keyArt(Object.assign({p:""}, r.faixas[0][0])))}">Ler a lei</button>`).slice(0, 1).join("")}${pares.map(f => `<button type="button" class="btn" data-pares-abre="${f[0]}">⇄ ${esc(f[2])}</button>`).join("")}${typeof nucPonteBtns === "function" ? nucPonteBtns(o.s).replace(/btn sm/g, "btn") : ""}</div>
      ${R.length ? `<h4>O que você já errou aqui</h4><ul class="as-r">${R.slice(0, mais).map(x => `<li><button type="button" data-cmdk-act="erro:${esc(x.i.id)}"><span>${esc(x.i.regra)}</span><small>${[x.r ? "reincidente" : "", x.n > 1 ? `${x.n} erros na mesma regra` : "", x.i.gatilho ? "gatilho: " + clip(x.i.gatilho, 90) : ""].filter(Boolean).map(esc).join(" · ")}</small></button></li>`).join("")}</ul>${R.length > mais ? `<button type="button" class="btn ghost sm" data-as-tudo>Mais ${R.length - mais}</button>` : ""}` : ""}
      ${rec && (rec.main || rec.mapa) ? `<h4>Onde ler, se precisar</h4>${tiAulaHtml(rec.main, "Teoria")}${rec.sec ? tiAulaHtml(rec.sec, "Resumo") : ""}${rec.mapa ? tiAulaHtml(rec.mapa, "Mapa mental") : ""}` : ""}</div>`;
  }
  // ---------- 42ª rodada: Varredura do edital: 1 questão de cada assunto que falta ver, do que mais cai para o que menos cai ----------
  // Tentar antes de estudar mostra o que você já sabe (não precisa de bloco) e o que precisa de aula. O resultado já muda o estado no edital.
  const vrLista = () => { const l = [...asTabela().values()].filter(o => o.st === "novo").sort((a, b) => b.v - a.v); return l; };
  function vrComeca(){ setTab("gerador"); window.scrollTo(0, 0); const b = document.querySelector('#g-atalhos [data-gat="vr"]'); if (b) b.click(); else toast("Não falta ver nenhum assunto do edital."); }
  function vrPlano(n){
    const l = vrLista(), out = []; const fila = l.slice();
    while (out.length < n && fila.length){ const u = out.length ? out[out.length - 1].disc : "", i = Math.max(0, fila.slice(0, 6).findIndex(o => o.d !== u)), o = fila.splice(i, 1)[0]; out.push({disc:o.d, assunto:o.a, inc:false}); }
    return out;
  }
  // questão pronta exatamente deste assunto; sem ela, a vaga vai para o próximo assunto que falta ver
  async function vrTirar(r, slot){
    const tem = new Set(r.plan.map(s => s.disc + "|" + s.assunto)), prox = vrLista().filter(o => !tem.has(o.k)); r.vrFora ||= new Set();
    for (let t = 0; t < 40; t++){
      const k = slot.disc + "|" + slot.assunto; let q = null;
      try { q = r.vrFora.has(k) ? null : await semIaTirar(r, slot); } catch(e){ if (e && e.code === "cancelled") throw e; }
      if (q && asCasa(q, slot)){ q.assunto = slot.assunto; q.disc = slot.disc; return q; }
      r.vrFora.add(k); const o = prox.find(o => !r.vrFora.has(o.k) && !r.plan.some(s => s !== slot && s.disc + "|" + s.assunto === o.k)); if (!o) break; slot.disc = o.d; slot.assunto = o.a;
    }
    if (r.qs.length >= 3){ r.plan.length = r.qs.length; renderPlay(); throw {code:"cancelled"}; }
    return null;
  }
  const asCasa = (q, slot) => String(q.assunto || "") === slot.assunto || (TI && tiAssuntoDe({assunto:q.assunto, regra:q.regra, gatilho:q.gatilho}, slot.disc) === slot.disc + "|" + slot.assunto);
  // na correção do Caderno: leva à página do assunto
  function asLink(it){ try { const d = grupoFila(it); if (!d) return ""; const k0 = d + "|" + (it.assunto || ""), k = NUC_POR_K.has(k0) ? k0 : TI ? tiAssuntoDe(it, d) : ""; return NUC_POR_K.has(k) ? `<button type="button" class="lnk nuc-tudo" data-as-k="${esc(k)}">Tudo de ${esc(v5AssCurto(NUC_POR_K.get(k).a))}</button>` : ""; } catch(_){ return ""; } }
  const fdTem = id => !FD || !!leiFicha(id);
  document.addEventListener("click", e => {
    const x = e.target.closest && e.target.closest("[data-edital],[data-as-k],[data-ed-f],[data-as-volta],[data-as-tr],[data-as-tudo],[data-ed-vr],[data-as-fx]"); if (!x) return; const D = x.dataset;
    if (D.edital != null){ e.preventDefault(); editalAbre(D.edital); }
    else if (D.asK) assuntoAbre(D.asK, !!x.closest(".ed"));
    else if (D.edF != null){ folha.f = D.edF; folha.tudo = false; folhaRender(); }
    else if (D.edVr != null){ folhaFechar(); vrComeca(); }
    else if (D.asFx) abrirFicha(D.asFx);
    else if (D.asVolta != null) editalAbre();
    else if (D.asTudo != null){ folha.tudo = folha.manter = true; folhaRender(); }
    else { const o = NUC_POR_K.get(D.asTr); if (o){ folhaFechar(); v5TreinaAss({dataset:{d:o.disc, v5ass:o.a}}); } }
  });
  if (window.__SEED) window.__as = {asTabela, asRegras, vrLista, vrPlano, camDados, semIaTirar, asCasa};   // só no teste
