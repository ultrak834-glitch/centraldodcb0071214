  // ---------- 25/12/2026 (v440): Regras que você mais erra ----------
  // Os erros abertos juntos pela regra (artigo citado, na lei seca; chave de IR_TEMA, no resto), da regra com mais erros para a que tem menos.
  // "Prova dos seus erros": uma questão nova de cada regra, na ordem da fila; o acerto aqui não mexe na revisão, só grava a resposta (est.qa).
  const RG_NOME = {negse:"Negação do “se… então”", ouou:"Ou… ou: um só", trab:"Máquinas, horas e rendimento", ordena:"Ordenação com restrições", intercal:"Vírgula: adverbial intercalado", indet:"Sujeito indeterminado", fimtx:"Finalidade e tese do texto", bom:"Integralmente, com ressalva", adjres:"Adjetivo que resume a cena", indicpres:"Presente do indicativo", que:"“Que”: integrante ou relativo", manch:"Manchete completa: quem, o quê, por quê", descr:"Descrição, narração, exposição", isso:"“Isso” e a vírgula que muda o sentido", convers:"Verbo que vira substantivo", sufixo:"Sufixos -ismo, -ista, -iano", denota:"Só, até, também, cerca de", gracas:"Graças a; persuadir e convencer", tipotx:"Tipos de texto", opin:"Marca de opinião", odem:"“O” demonstrativo (o que, o de)", funcao:"Funções da linguagem", inter:"Intertextualidade e metalinguagem", paral:"Paralelismo", hiper:"Hiperônimo e retomada", anexo:"Anexo, meio, menos, bastante", aposto:"Verbo com termo entre vírgulas", lhe:"“Lhe” com valor de posse", oblq:"Pronome: o, lhe, -no, -lo e o lugar", futsub:"Tiver, vir, puser", pessoa:"Imperativo em outra pessoa", dever:"Dever e acabar de", advcau:"Circunstância: causa, modo, fim", separt:"Funções do “se”", vozat:"Voz passiva para ativa", figpar:"Par de opostos = tudo", tese:"Ideia central e extrapolação", posaut:"Posição do autor", vocab:"Sinônimo no contexto", conect:"Conectivos: causa, concessão, conclusão", figur:"Sentido próprio e figurado", crase:"Crase", regen:"Regência", haver:"Haver impessoal",
    chclick:"Chrome: Ctrl, Shift e clique", chbar:"Chrome: barra de endereço", reabre:"Reabrir guia fechada", favor:"Chrome: Ctrl + D, H, J", busca:"Operadores do Google", cco:"Cc, Cco e Responder a todos", prior:"Outlook: prioridade", nist:"Nuvem: cinco características", paas:"IaaS, PaaS, SaaS", nuvem:"Nuvem pública, privada, híbrida", http:"HTTP e HTTPS", ctrldel:"Ctrl + Delete e Ctrl + Backspace", alinha:"Atalhos de alinhamento", ppt:"PowerPoint: F5", nomearq:"Nome de arquivo no Windows", kernel:"Kernel", w11:"Requisitos do Windows 11", modem:"Modem", eerro:"ÉERRO, ÉERROS, É.NÃO.DISP", lucro:"LUCRO, LUCRODESC, ARRUMAR", lokey:"LibreOffice: teclas de função", drive:"Google Drive: papéis",
    argval:"Argumento válido ou inválido", equiv:"Equivalência da condicional", morgan:"Negação: De Morgan", cadeia:"Cadeia de premissas", vmrua:"Fala verdadeira só se citar a si", vmum:"Só um mente: par contraditório", vmvelho:"Mentem os mais velhos", disc:"Discurso direto, indireto, livre", ironia:"Ironia e humor", parsub:"Dois nomes na alternativa", efeito:"Efeito da crônica no leitor", doisitens:"Duas afirmações na alternativa", geom:"Área do trapézio", limite:"Preço por faixa e limite", avos:"Soma das idades", exprs:"Distributiva e contas iguais", vmger:"Verdades e mentiras", mesa:"Mesa redonda", assoc:"Associação e ordem", contraex:"Sempre, pode e contraexemplo", mmc:"Plantões e MMC", resto:"Fração “do restante”", perc:"Aumento percentual", area:"Área e o fator ao quadrado", trocas:"Contagem de trajetos"};
  function rgLista(){
    const g = new Map(), po = new Map(queue().map((i, n) => [i.id, n])), H = today();
    items.filter(i => !i.dominada && !errArq(i) && !/atualidades/i.test(i.disciplina || "")).forEach(i => {
      let k = "", nome = "", l = [], c = null; const leg = DISC_LEGAL.test(i.disciplina || "");
      if (leg){ try { c = artCitado(i); } catch(_){} l = irmaLista(i); if (c && !(l[0] && l[0].fora)){ k = c.lei + "#" + c.k.n + (c.k.s || ""); const inc = /^LEI-CF/.test(c.lei) && (c.k.n === 5 || c.k.n === 37) && artMarcas(c).inc[0]; if (inc) k += "," + inc; const f = leiFicha(c.lei); nome = `Art. ${c.k.n.toLocaleString("pt-BR")}${c.k.n < 10 ? "º" : ""}${c.k.s || ""}${inc ? ", " + String(inc).toUpperCase() : ""} · ${f ? leiSigla(f) : ""}`; } }
      else { const t = irTemas(i)[0]; l = irmaTema(i); if (t && l.length){ k = "t:" + t; nome = RG_NOME[t] || i.assunto; } }
      if (!k){ k = "e:" + i.id; nome = String(i.assunto || i.disciplina); }
      const o = g.get(k) || g.set(k, {k, nome, d:String(i.disciplina || "").replace(/^Direito /, "").replace("Língua Portuguesa", "Português").replace("Noções de ", ""), er:[], qs:new Map(), v:0, ord:1e9}).get(k); o.er.push(i); l.forEach(x => o.qs.set(x.q.id, x.q)); if (status(i).k === "due") o.v++; o.ord = Math.min(o.ord, po.has(i.id) ? po.get(i.id) : 1e8);
    });
    return [...g.values()].map(o => Object.assign(o, {qs:[...o.qs.values()], ps:o.er.reduce((s, i) => s + 1 + (i.historico || []).filter(h => !h.acertou).length, 0)})).sort((a, b) => b.ps - a.ps || a.ord - b.ord);
  }
  // a questão da regra ainda não respondida; depois a errada; depois a mais antiga
  const rgQ = (o, fora) => o.qs.filter(q => !fora.has(q.id)).map(q => { const r = est.qa[q.id]; return [r ? r[0] === q.gab ? "2" + r[1] : "1" + r[1] : "0", q]; }).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0).map(x => x[1])[0];
  function rgProva(n){
    const G = rgLista().filter(o => o.qs.length), vis = new Set(), out = [], mx = {}, teto = Math.ceil(n * .4);
    // vencidas primeiro, depois as de mais tropeços; no máximo 40% de uma disciplina
    const L = G.slice().sort((a, b) => (b.v > 0) - (a.v > 0) || b.ps - a.ps), ja = q => est.qa[q.id] && est.qa[q.id][0] === q.gab, pega = (lim, nova) => L.forEach(o => { if (out.length >= n || out.some(x => x.o === o) || lim && (mx[o.d] || 0) >= teto) return; const q = rgQ(o, vis); if (!q || nova && ja(q)) return; vis.add(q.id); mx[o.d] = (mx[o.d] || 0) + 1; out.push({o, q}); });
    pega(true, true); pega(false, true); pega(false); return shuffle(out).map(x => x.q.id);
  }
  function rgErroAbre(){ folhaAbrir({tipo:"rgerro", d:""}); fdLoad().then(() => { if (folha && folha.tipo === "rgerro") folhaRender(); }, () => {}); }
  function rgRender(t, b){
    const p = folha; t.textContent = "Regras que você mais erra"; if (!FD || !estLoaded){ b.innerHTML = `<p class="hint">Juntando os erros pela regra…</p>`; return; }
    const T = rgLista(); if (!T.length){ b.innerHTML = `<div class="empty"><strong>Nenhum erro aberto</strong>Quando houver erro no Caderno, ele aparece aqui junto da regra.</div>`; return; }
    const ds = [...new Set(T.map(o => o.d))].map(d => [d, T.filter(o => o.d === d).reduce((s, o) => s + o.er.length, 0)]).sort((a, b) => b[1] - a[1]), L = p.d ? T.filter(o => o.d === p.d) : T, com = L.filter(o => o.qs.length), sem = L.length - com.length, n = Math.min(10, com.length);
    const st = o => { const r = o.qs.map(q => mlCerta(q)); return r.includes(false) ? "no" : r.length && r.every(x => x === true) ? "ok" : r.includes(true) ? "meio" : "novo"; };
    b.innerHTML = `<div class="ml"><p class="hint">Seus erros abertos, juntos pela regra. Toque para fazer outras questões da mesma regra.</p>
      ${ds.length > 1 ? `<div class="chips" role="group" aria-label="Disciplina"><button type="button" class="chip${p.d ? "" : " on"}" data-rg-d="">Tudo</button>${ds.map(([d, m]) => `<button type="button" class="chip${p.d === d ? " on" : ""}" data-rg-d="${esc(d)}">${esc(d)} · ${m}</button>`).join("")}</div>` : ""}
      ${n && !p.d ? `<div class="row"><button type="button" class="btn primary" data-rg-p>Prova dos seus erros: ${n} questões novas</button></div>` : ""}
      <ul class="qp">${com.map(o => `<li><button type="button" class="ed-a qp-l" data-rg-k="${esc(o.k)}"><i class="ml-${st(o)}"></i><span>${esc(o.nome)}<small>errou ${o.ps} vez${o.ps > 1 ? "es" : ""}${o.v ? ` · ${o.v} para hoje` : ""} · ${o.qs.length} quest${o.qs.length > 1 ? "ões" : "ão"}</small></span></button></li>`).join("")}</ul>
      <div class="row"><button type="button" class="btn" data-fh>Baixar a folha dobrável${p.d ? " de " + esc(p.d) : ""}: pista de um lado, regra do outro</button></div>
      ${sem ? `<p class="hint">Mais ${sem} erro${sem > 1 ? "s" : ""} sem questão parecida pronta: ${sem > 1 ? "voltam" : "volta"} na revisão com a questão original.</p>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    const p = folha; if (!p || p.tipo !== "rgerro") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset, volta = {rgerro:p.d || true};
    if (d.rgD != null){ p.d = d.rgD; folhaRender(); return; }
    if (d.rgP != null){ const ids = rgProva(10); if (ids.length) abrirTeste({ids, nome:"Prova dos seus erros", volta}); return; }
    if (d.rgK != null){ const o = rgLista().find(o => o.k === d.rgK); if (o){ const ids = [], vis = new Set(); while (ids.length < 10){ const q = rgQ(o, vis); if (!q) break; vis.add(q.id); ids.push(q.id); } abrirTeste({ids, nome:o.nome, volta}); } }
  });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-rgerro]"); if (x){ e.preventDefault(); rgErroAbre(); } });
  // 25/12/2026 (v442): os atalhos da correção numa linha só, com a mesma cara (antes, cada um numa linha e num estilo)
  function rvLinks(it, q){ const h = cpmLink(it) + gdLink(it) + irmaBtnTema(it) + ctLink(it) + afLink(it) + agLink(it) + moLink(it) + qaLink(it) + plLink(it, q) + tkLink(it) + odLink(it) + kpLink(it) + fxLink(it) + czLink(it) + lcrLink(it) + casLink(it) + defLink(it) + evLink(it) + anLink(it) + hpLink(it) + rzLink(it) + qfLink(it) + dgLink(it) + qrLink(it) + mnLink(it) + rtLink(it) + blLink(q) + asLink(it); return h ? `<div class="rv-lk">${h.replace(/ ghost/g, "")}</div>` : ""; }
  // 25/12/2026 (v442): acertou com certeza e há outros erros vencidos da mesma regra. Cada um pode esperar 3 dias num toque.
  // Só a data muda: etapa, histórico e contagem de acertos ficam como estavam, e tocar de novo desfaz.
  const rgEsp = new Map();   // id -> data que estava antes
  function rgIrmaos(r){
    if (r.acertou !== true || r.chute || r.pratica || readOnly || (r.conf ? r.conf !== "c" : confOn())) return "";
    if (!r.rgIr){ const k = regraKey(r.it), t = today(); r.rgIr = k ? items.filter(i => i.id !== r.it.id && !i.dominada && status(i).k === "due" && regraKey(i) === k && (i.regra || i.gatilho) && !(i.historico || []).some(h => h.data === t)).slice(0, 8).map(i => i.id) : []; }
    const L = r.rgIr.map(id => items.find(i => i.id === id)).filter(Boolean); if (!L.length) return "";
    return `<div class="rgi"><b>${L.length > 1 ? `Mais ${L.length} erros desta regra esperam revisão` : "Mais 1 erro desta regra espera revisão"}</b><span class="hint">Leia a regra. Se já está firme, adie por 3 dias.</span><ul>${L.map(i => { const v = rgEsp.has(i.id); return `<li${v ? ' class="on"' : ""}><span>${esc(clip(i.regra || i.gatilho, 170))}</span><button type="button" class="btn sm" data-rg-esp="${esc(i.id)}" aria-pressed="${v}">${v ? `Volta ${br(i.proxima_revisao).slice(0, 5)} ✓` : "Adiar"}</button></li>`; }).join("")}</ul></div>`;
  }
  $("review").addEventListener("click", async e => {
    const b = e.target.closest("[data-rg-esp]"); if (!b || readOnly) return; const id = b.dataset.rgEsp, i = items.find(x => x.id === id); if (!i) return; b.disabled = true;
    const v = rgEsp.has(id), data = v ? rgEsp.get(id) : limiteProva(i, addDays(today(), 3)); if (v) rgEsp.delete(id); else rgEsp.set(id, i.proxima_revisao || today());
    try { await db.collection("erros").doc(id).update({proxima_revisao:data}); i.proxima_revisao = data; } catch(err){ if (v) rgEsp.set(id, data); else rgEsp.delete(id); handleWriteError(err); }
    if (reviewing && reviewing.revealed){ const d = document.createElement("div"); d.innerHTML = rgIrmaos(reviewing); const a = document.querySelector("#review .rgi"); if (a && d.firstChild) a.replaceWith(d.firstChild); const f = document.querySelector(`#review [data-rg-esp="${CSS.escape(id)}"]`); if (f) f.focus({preventScroll:true}); }
  });
  if (window.__SEED) window.__rg = {rgLista, rgProva, lote:() => batch().map(i => ({id:i.id, d:i.disciplina, k:regraKey(i)}))};   // só no teste
