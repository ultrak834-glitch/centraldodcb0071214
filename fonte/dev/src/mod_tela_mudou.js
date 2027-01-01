  // ---------- 01/01/2027 (v712): O que mudou na lei. A regra de hoje contra a regra velha, só no recorte do edital ----------
  // Fonte única: dev/mudou.py. Ele confere o trecho literal, grava src/mudou.json (injetado aqui) e o aviso dentro do próprio artigo (mod_artigo, avHtml).
  // t: pos = entrou depois do edital (19/10/2026) e pode cair; stf = decisão do STF; ant = de 2023 até o edital; nao = não vale na prova.
  // h = hoje, x = antes ("" = a regra não existia; null = sem o texto anterior), f = a alternativa errada do treino, o = o que olhar na prova, p = dispositivos ("art|§4").
  // Treino: duas frases embaralhadas. Agenda em est.af, chave "mud.<id>"; o id nunca muda. O Vence do dia entra na Fila rápida.
  const MU = /*@MUDOU@*/[];
  const MU_N = 12, MU_D = [["Direito Constitucional", "Constituição"], ["Direito Processual Penal", "CPP"], ["Direito Processual Civil", "CPC"], ["Direito Penal", "CP"], ["Direito Administrativo", "Administrativo"], ["Legislação Interna do TJSP", "Tribunal"], ["Estatuto da Pessoa com Deficiência", "Estatuto PCD"]];
  const MU_L = {"LEI-CF":"CF", "LEI-CPP":"CPP", "LEI-CPC":"CPC", "LEI-CP":"CP", "LEI-8429":"Lei 8.429", "LEI-SP10261":"Lei 10.261", "LEI-1111":"LC 1.111", "LEI-RI":"Regimento Interno", "LEI-NS3A":"NSCGJ", "LEI-NS3B":"NSCGJ", "LEI-NS11":"NSCGJ", "LEI-13146":"Estatuto da PCD"};
  const MU_T = [["pos", "Entrou depois do edital e pode cair", ""], ["stf", "O STF decidiu", "No papel, o texto da lei continua igual. Na prova, vale a decisão."], ["ant", "Mudou de 2023 até o edital", "Questão antiga e material velho ainda trazem a regra de antes."], ["nao", "Mudou, mas não vale na sua prova", ""]];
  const muArt = x => { const m = /^(\d+)(.*)$/.exec(x.a); return `${MU_L[x.l] || x.l}, art. ${(+m[1]).toLocaleString("pt-BR")}${+m[1] < 10 ? "º" : ""}${m[2]}`; };
  const muTem = (lei, art) => MU.some(x => x.l === lei && x.t !== "nao" && x.p.some(p => p.split("|")[0] === art));   // Mapa da lei: ponto no artigo que mudou
  const muDoAss = (d, a) => { try { const z = edDe({d, a}), t = z && z[0]; return t ? MU.filter(x => x.t !== "nao" && x.l === t.lei && x.p.some(p => mlTem(t, mlK(p.split("|")[0])))) : []; } catch(_){ return []; } };
  const muDia = s => s.split("-").reverse().join("/"), muSabe = x => (est.af || {})["mud." + x.id], muTreina = () => MU.filter(x => x.t !== "nao");
  const muVence = () => { const T = today(); return muTreina().filter(x => { const s = muSabe(x); return s && s[0] < 9 && s[1] <= T; }); };
  // vence hoje, depois o que nunca apareceu (o que entrou depois do edital e as decisões do STF na frente), e por último o que já foi certo
  function muFila(so, d, l){
    const T = today(), ve = muVence().filter(x => !d || x.d === d), W = {pos:5, stf:4, ant:0}; if (so) return shuffle(ve.slice()).slice(0, MU_N);
    return shuffle((l || muTreina().filter(x => !d || x.d === d)).map(x => { const s = muSabe(x); return [x, (ve.includes(x) ? 100 : !s ? 20 + W[x.t] : s[1] > T ? 0 : 10) + Math.random() * 6]; }).sort((a, b) => b[1] - a[1]).slice(0, MU_N).map(x => x[0]));
  }
  function mudouAbre(o){ o = o || {}; folhaAbrir({tipo:"mudou", d:o.d || "", as:o.as || "", ab:o.id || "", fila:null, pos:0, r:"", ok:0, no:[]}); if (o.treino || o.so) muTreino(o.so, o.d); else if (o.id) muMostra(o.id); }
  function muTreino(so, d){ const p = folha; if (!p || p.tipo !== "mudou") return; const L = muFila(so, d, !so && p.as ? muDoAss(...p.as.split("|")) : null); Object.assign(p, {fila:L.map(x => ({x, v:Math.random() < .5})), total:L.length, pos:0, r:"", ok:0, no:[], manter:false}); folhaRender(); }
  const muMostra = id => { const e = document.querySelector(`#sheet-body [data-mu-id="${CSS.escape(id)}"]`); if (e) try { e.scrollIntoView({block:"center"}); } catch(_){} };
  function muResp(k){
    const p = folha, o = p.fila[p.pos]; if (!o || p.r) return; p.r = k; const c = k === "h";
    if (!o.volta){ if (c) p.ok++; else { p.no.push(o.x); p.fila.push({x:o.x, v:!o.v, volta:true}); }
      if (estLoaded && !readOnly){ const m = est.af ||= {}, q = "mud." + o.x.id, s = m[q]; if (!c) m[q] = [0, pmDias(1)]; else if (!s) m[q] = [9, pmDias(30)]; else if (s[1] <= today()){ const n = s[0] + 1; m[q] = n >= CA_D.length ? [9, pmDias(30)] : [n, pmDias(CA_D[n])]; } estSalvar(); } }
    p.manter = false; folhaRender(); const b = document.querySelector("#sheet-body [data-mu-px]"); if (b) b.focus({preventScroll:true});
  }
  const muQs = x => FD ? (x.q || []).filter(id => FD.questoes.some(q => q.id === id && vivo(q))) : [];
  const muAcoes = x => { const n = muQs(x).length; return `<div class="row">${n ? `<button type="button" class="btn sm" data-mu-q="${esc(x.id)}">${n > 1 ? `Responder ${n} questões` : "Responder 1 questão"}</button>` : ""}<button type="button" class="btn sm${n ? " ghost" : ""}" data-mu-lei="${esc(x.id)}">Abrir o artigo</button><a class="lnk" href="${esc(x.u)}" target="_blank" rel="noopener">Fonte oficial ↗</a></div>`; };
  const muAntes = x => x.x === "" ? "Essa regra não existia." : x.x || "";
  const muNorma = x => `${x.n}${x.t === "ant" && !/^(Lei|Emenda)/.test(x.n) ? "" : `, de ${muDia(x.dt)}`}${x.v ? `, em vigor desde ${muDia(x.v)}` : ""}`;
  const muCita = x => x.lit && x.t !== "nao" ? `<blockquote><small>${x.t === "stf" ? "O que está escrito na lei" : "No texto da lei"}</small>“${esc(x.lit)}”</blockquote>` : "";
  function muItem(x){
    const s = muSabe(x), st = !s ? "" : s[0] >= 9 ? `<i class="ok">certo</i>` : `<i class="no">errou</i>`, a = muAntes(x);
    return `<details class="mu-l" data-mu-id="${esc(x.id)}"${folha.ab === x.id ? " open" : ""}><summary><span><b>${esc(x.ti)}</b><small>${esc(muArt(x))} · ${esc(x.n)}</small></span>${st}</summary><div class="mu-c">${x.t === "nao" ? `<p>${esc(x.h)}</p>` : `<dl>${a ? `<dt>Antes</dt><dd class="mu-a">${esc(a)}</dd>` : ""}<dt>Hoje</dt><dd class="mu-h">${esc(x.h)}</dd></dl><p class="mu-o">${esc(x.o)}</p>${muCita(x)}`}<p class="hint">${esc(muNorma(x))}</p>${muAcoes(x)}</div></details>`;
  }
  function muLista(b){
    const p = folha, T = muTreina(), as = p.as ? muDoAss(...p.as.split("|")) : null, L = as || MU.filter(x => !p.d || x.d === p.d), ve = muVence(), n = T.filter(muSabe).length, tr = L.filter(x => x.t !== "nao").length;
    b.innerHTML = `<div class="mu"><p class="mu-i">O edital aceita lei nova sobre assunto que já estava na lista. Por isso, o que entrou depois de 19/10/2026 também pode cair. Só o Estatuto da Pessoa com Deficiência vale como estava naquele dia.</p>
      <div class="row">${tr ? `<button type="button" class="btn primary" data-mu-tr>Treinar ${Math.min(MU_N, tr)}</button>` : ""}${ve.length ? `<button type="button" class="btn" data-mu-so>Rever ${ve.length > 1 ? `as ${ve.length} de hoje` : "a de hoje"}</button>` : ""}<span class="hint">${n ? `${n} de ${T.length} já treinadas` : `${T.length} mudanças, da mais nova para a mais antiga`}</span></div>
      <div class="chips" role="group" aria-label="Matéria">${as ? `<button type="button" class="chip on" aria-pressed="true">${esc(p.as.split("|")[1].split(" — ")[0])}</button>` : ""}${[["", "Todas"], ...MU_D].map(([d, r]) => { const k = d ? MU.filter(x => x.d === d).length : MU.length; return k ? `<button type="button" class="chip${!as && p.d === d ? " on" : ""}" aria-pressed="${!as && p.d === d}" data-mu-d="${esc(d)}">${esc(r)}</button>` : ""; }).join("")}</div>
      ${MU_T.map(([t, r, s]) => { const l = L.filter(x => x.t === t).sort((x, y) => x.dt < y.dt ? 1 : x.dt > y.dt ? -1 : 0); return l.length ? `<section><h4>${r}<span>${l.length}</span></h4>${s ? `<p class="hint">${s}</p>` : ""}${l.map(muItem).join("")}</section>` : ""; }).join("")}</div>`;
  }
  function muRender(t, b){
    const p = folha; t.textContent = "O que mudou na lei"; if (!p.fila){ muLista(b); return; } const o = p.fila[p.pos];
    if (!o){ b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.total} de primeira</strong><p>${p.total ? p.no.length ? "As que você errou voltam amanhã." : "Todas certas de primeira." : "Nada para hoje."}</p>${p.no.length ? `<h4>A regra de hoje</h4><ul>${p.no.map(x => `<li><b>${esc(x.h)}</b><span>${esc(x.o)} ${esc(muArt(x))}.</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-mu-tr>Mais ${MU_N}</button><button type="button" class="btn ghost" data-mu-l>Ver a lista</button></div></div>`; return; }
    const x = o.x, r = p.r, c = r === "h", op = o.v ? ["h", "f"] : ["f", "h"], a = muAntes(x);
    b.innerHTML = `<div class="pm tk mu-t"><div class="pm-cab"><span>${o.volta ? "de novo · " : ""}${esc(muArt(x))}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="fx-q"><b>${esc(x.ti)}.</b> Qual é a regra de hoje?</p>
      <div class="pm-op mu-op">${op.map(k => `<button type="button" data-mu-r="${k}" ${r ? "disabled" : ""} class="${r ? k === "h" ? "certa" : k === r ? "errada" : "apaga" : ""}">${esc(x[k])}</button>`).join("")}</div>
      ${r ? `<div class="pm-pq ${c ? "" : "ruim"}" role="status"><b>${c ? "Isso." : x.x ? "Essa é a regra de antes." : "Essa não é a regra."}</b> ${esc(x.o)}</div><div class="mu-c">${x.x ? `<dl><dt>Antes</dt><dd class="mu-a">${esc(a)}</dd></dl>` : ""}${muCita(x)}<p class="hint">${esc(muNorma(x))}${x.t === "pos" ? ". Entrou depois do edital e pode cair." : ""}</p></div><div class="row mu-px"><button type="button" class="btn primary" data-mu-px>${p.pos + 1 < p.fila.length ? "Próxima" : "Ver resultado"}</button><button type="button" class="btn ghost" data-mu-lei="${esc(x.id)}">Abrir o artigo</button></div>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    const p = folha; if (!p || p.tipo !== "mudou") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    if (d.muR) muResp(d.muR); else if (d.muPx != null){ p.pos++; p.r = ""; p.manter = false; folhaRender(); }
    else if (d.muTr != null) muTreino(false, p.d); else if (d.muSo != null) muTreino(true, ""); else if (d.muL != null){ p.fila = null; p.manter = false; folhaRender(); }
    else if (d.muD != null){ p.d = d.muD; p.as = ""; p.ab = ""; p.manter = true; folhaRender(); const c = document.querySelector("#sheet-body .mu .chip.on"); if (c) c.focus({preventScroll:true}); }
    else if (d.muQ){ const x = MU.find(y => y.id === d.muQ); abrirTeste({ids:muQs(x), nome:x.ti, volta:{mudou:x.id}}); }
    else if (d.muLei){ const x = MU.find(y => y.id === d.muLei), vo = Object.assign({}, p, {ab:x.id, manter:false}); abrirLeiArt(x.l, x.a); if (folha && folha.tipo === "ficha"){ folha.muVolta = vo; folhaRender(); } }
  });
  // o erro do Caderno cita um dispositivo que mudou depois do edital ou que o STF derrubou? Devolve a mudança (mod_artigo mostra no cartão)
  function muDoErro(it, c){
    c = c || artCitado(it); if (!c) return null; const k = c.k.n + (c.k.s || ""), m = artMarcas(c), casa = p => { const [a, d] = p.split("|"); if (a !== k) return false; if (!d) return !m.par.length && !m.inc.length && !m.un;
      const g = /^§(\d+)(-[A-Z])?$/.exec(d); return g ? m.par.includes(+g[1]) && (g[2] ? c.txt.includes(g[1] + g[2]) : !new RegExp(`§\\s*${g[1]}\\s*[º°o]?-[A-Z]`).test(c.txt)) : d === "PU" ? m.un : /^[IVXLC]+(-[A-Z])?$/.test(d) ? m.inc.includes(d) && !m.par.length : m.al === d[0] || new RegExp(`art\\.?\\s*${c.k.n}\\D[^.]{0,20},\\s*["“']?${d[0]}["”']?\\s*(?:[:;,.)]|$)`).test(c.txt); };
    return MU.find(x => (x.t === "pos" || x.t === "stf") && x.l === c.lei && x.p.some(casa)) || null;
  }
  const muAviso = (it, c) => { let x = null; try { x = muDoErro(it, c); } catch(_){} return x ? `<div class="mu-av"><p><b>${x.t === "stf" ? "O STF mudou esta regra." : "Esta regra mudou depois do edital."}</b> ${esc(x.h)}</p><button type="button" class="btn sm" data-mudou="${esc(x.id)}">Antes e hoje</button></div>` : ""; };
  const muLink = it => { let x = null; try { x = FD && muDoErro(it); } catch(_){} return x ? `<button type="button" class="btn sm" data-mudou="${esc(x.id)}">O que mudou na lei</button>` : ""; };
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-mudou]"); if (!x) return; e.preventDefault(); const vo = folha && folha.muVolta, id = x.dataset.mudou; if (id === "volta" && vo){ folhaAbrir(vo); if (!vo.fila && vo.ab) muMostra(vo.ab); return; } mudouAbre(id.startsWith("a:") ? {as:id.slice(2)} : {id:id === "volta" ? "" : id}); });
  if (window.__SEED) window.__mu = {MU, muVence, muFila, muDoErro, muTreino, f:() => folha, est:() => est.af};
