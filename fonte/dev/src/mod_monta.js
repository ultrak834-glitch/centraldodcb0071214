  // ---------- 25/12/2026 (v457): Monte a frase. Negação e equivalência montadas peça por peça, em vez de reconhecidas entre cinco ----------
  // A resposta é conferida pela tabela-verdade (4 linhas) ou, com todo/algum/nenhum, pelos três estados do grupo: qualquer forma equivalente vale.
  // Errou: aparece a linha em que a frase montada falha. Usa agVal, agTx e AG_CENA de mod_argumento.js. Agenda em est.af, chave "mon.<id>"; o id nunca muda.
  const MO_N = 10, MO_CX = {">":"Se… então", "&":"e", "|":"ou", "^":"Ou… ou", "=":"Se e somente se"};
  // [id, frase, "n" negação | "e" equivalente, conectivo pedido ("" livre), resposta-modelo, gatilho]
  const MO_P = [
    ["n1", "p>q", "n", "", "p&!q", "MANÉ: MANtém a 1ª, põe E, NEga a 2ª. O SE some."],
    ["n2", "p&q", "n", "", "!p|!q", "Nega as duas e troca E por OU."],
    ["n3", "p|q", "n", "", "!p&!q", "Nega as duas e troca OU por E."],
    ["n4", "p>!q", "n", "", "p&q", "MANÉ: a 2ª já vinha negada; negar de novo a deixa afirmativa."],
    ["n5", "!p>q", "n", "", "!p&!q", "MANÉ: a 1ª fica COMO ESTÁ, negativa, e a 2ª é negada."],
    ["n6", "!p&q", "n", "", "p|!q", "Cada parte inverte o sinal, e o E vira OU."],
    ["n7", "p|!q", "n", "", "!p&q", "Cada parte inverte o sinal, e o OU vira E."],
    ["n8", "p^q", "n", "", "p=q", "OU… OU pede valores diferentes; negar é dizer que são iguais: SE E SOMENTE SE."],
    ["n9", "p=q", "n", "", "p^q", "SE E SOMENTE SE pede valores iguais; negar é OU… OU."],
    ["n10", "!p&!q", "n", "", "p|q", "Negou duas vezes: as partes ficam afirmativas, e o E vira OU."],
    ["e1", "p>q", "e", ">", "!q>!p", "Contrapositiva: INVERTE a ordem E NEGA as duas."],
    ["e2", "p>q", "e", "|", "!p|q", "NEYMAR: NEga a 1ª, põe OU, MAntém a 2ª."],
    ["e3", "p|q", "e", ">", "!p>q", "Do OU para o SE: nega uma parte e mantém a outra. Se uma falha, sobra a outra."],
    ["e4", "p>!q", "e", ">", "q>!p", "Contrapositiva: inverte e nega; a que era negativa fica afirmativa."],
    ["e5", "!p>q", "e", "|", "p|q", "NEYMAR: negar a 1ª, que era negativa, a deixa afirmativa."],
    ["e6", "!p|q", "e", ">", "p>q", "Do OU para o SE: nega a 1ª, mantém a 2ª."],
    ["e7", "!p>!q", "e", ">", "q>p", "Contrapositiva: inverte e nega; as duas ficam afirmativas."],
    ["e8", "p>!q", "e", "|", "!p|!q", "NEYMAR: nega a 1ª e mantém a 2ª, que já era negativa."]
  ];
  const MO_G = [["escrevente", "chegou cedo", "não chegou cedo"], ["processo", "foi julgado", "não foi julgado"], ["aluno", "gosta de Matemática", "não gosta de Matemática"], ["documento", "tem assinatura", "não tem assinatura"], ["computador da sala", "está ligado", "não está ligado"], ["prazo", "venceu", "não venceu"], ["candidato", "fez a redação", "não fez a redação"], ["livro da estante", "é novo", "não é novo"]];
  // T todo, A algum, N nenhum; 1 predicado afirmado, 0 negado
  const MO_Q = [
    ["q1", "T1", "A0", "PEA + não: Pelo menos um, Existe, Algum… NÃO. Nunca “nenhum”."],
    ["q2", "N1", "A1", "Negar NENHUM é achar UM: ALGUM… é."],
    ["q3", "A1", "N1", "Negar ALGUM é tirar todos: NENHUM."],
    ["q4", "A0", "T1", "Negar “algum NÃO” é dizer que TODOS são."]
  ];
  const MO_QN = {T:"Todo", A:"Algum", N:"Nenhum"}, moSt = c => ({T1:"100", A1:"110", A0:"011", N1:"001", T0:"001", N0:"100"}[c]);   // todos sim · alguns sim · nenhum sim
  const moC = s => s.charAt(0).toUpperCase() + s.slice(1) + ".", moNeg = s => s[0] === "!" ? s.slice(1) : "!" + s;
  const MO_V = [[true, true], [true, false], [false, true], [false, false]].map(([p, q]) => ({p, q})), moTab = f => MO_V.map(v => agVal(f, v));
  function moItem(k){
    const x = MO_P.find(z => z[0] === k);
    if (x){ const C = shuffle(shuffle(AG_CENA)[0].slice()).slice(0, 2); return {k, t:"p", f:x[1], op:x[2], cx:x[3], mod:x[4], g:x[5], C, ps:shuffle(["p", "!p", "q", "!q"]), qs:shuffle(["p", "!p", "q", "!q"]), fr:moC(agTx(x[1], C))}; }
    const y = MO_Q.find(z => z[0] === k), G = shuffle(MO_G)[0]; return {k, t:"q", f:y[1], op:"n", mod:y[2], g:y[3], G, fr:moQt(y[1], G)};
  }
  const moQt = (c, G) => `${MO_QN[c[0]]} ${G[0]} ${G[c[1] === "1" ? 1 : 2]}.`;
  // "" = certa; senão, por que não serve
  function moJulga(o, r){
    if (o.t === "q"){ const a = moSt(o.f), b = moSt(r), i = [0, 1, 2].find(j => a[j] === b[j]); return i == null ? "" : `Imagine que ${[`todo ${o.G[0]} ${o.G[1]}`, `só uma parte ${o.G[1]}`, `nenhum ${o.G[0]} ${o.G[1]}`][i]}: a original e a sua ficam as duas ${a[i] === "1" ? "verdadeiras" : "falsas"}. Negação troca sempre.`; }
    const L = [...new Set(r.match(/[pq]/g))]; if (L.length < 2) return "As duas partes da sua frase falam da mesma coisa. Use uma de cada."; if (o.op === "e" && r === o.f) return "É a mesma frase. A equivalente muda a ordem ou o conectivo."; 
    const a = moTab(o.f), b = moTab(r), i = a.findIndex((v, j) => o.op === "n" ? v === b[j] : v !== b[j]);
    if (i >= 0) return `Teste: ${["p", "q"].map((l, j) => `“${o.C[j][0]}” ${MO_V[i][l] ? "verdadeira" : "falsa"}`).join(" e ")}. A original fica ${a[i] ? "verdadeira" : "falsa"}, e a sua, ${b[i] ? "verdadeira" : "falsa"}${o.op === "n" ? " também" : ""}. ${o.op === "n" ? "Negação troca sempre." : "Equivalente nunca muda."}`;
    return o.cx && !r.includes(o.cx) ? `Vale o mesmo, mas a questão pediu “${MO_CX[o.cx]}”.` : "";
  }
  const moKs = [...MO_P, ...MO_Q].map(x => x[0]), moVence = () => { const T = today(); return Object.entries(est.af || {}).filter(([k, v]) => k.startsWith("mon.") && v[0] < 9 && v[1] <= T && moKs.includes(k.slice(4))).map(([k]) => k.slice(4)); };
  function moLote(so){
    const T = today(), ve = moVence(); if (so) return shuffle(ve).slice(0, MO_N).map(moItem); const m = est.af || {};
    const o = moKs.map(k => { const s = m["mon." + k]; return [k, (ve.includes(k) ? 100 : !s ? 10 : s[1] > T ? 0 : 5) + Math.random() * 8]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]), out = [], n = {n:0, e:0, q:0};
    o.forEach(k => { const g = k[0]; if (out.length < MO_N && (ve.includes(k) || n[g] < {n:4, e:4, q:2}[g])){ n[g]++; out.push(k); } }); return shuffle(out).map(moItem);
  }
  const moVazio = () => ({c:"", a:"", b:"", viu:false, fez:"", pq:""});
  function montaAbre(so){ const f = moLote(so); folhaAbrir(Object.assign({tipo:"monta", fila:f, total:f.length, pos:0, ok:0, no:[]}, moVazio())); }
  const moFeita = p => { const o = p.fila[p.pos]; return o.t === "q" ? p.c && p.a ? p.c + p.a : "" : p.c && p.a && p.b ? p.a + p.c + p.b : ""; };
  function moConfere(){
    const p = folha, o = p.fila[p.pos], r = moFeita(p); if (!o || p.viu || !r) return; p.viu = true; p.fez = r; p.pq = moJulga(o, r); const c = o.certo = !p.pq;
    if (!o.volta){ if (c) p.ok++; else { p.no.push(o); p.fila.push(Object.assign(moItem(o.k), {volta:true})); }
      if (estLoaded && !readOnly){ const m = est.af ||= {}, k = "mon." + o.k, s = m[k]; if (!c) m[k] = [0, pmDias(1)]; else if (!s) m[k] = [9, pmDias(30)]; else if (s[1] <= today()){ const n = s[0] + 1; m[k] = n >= CA_D.length ? [9, pmDias(30)] : [n, pmDias(CA_D[n])]; } estSalvar(); } }
    p.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-mo-prox]"); if (b){ b.focus({preventScroll:true}); b.scrollIntoView({block:"nearest"}); }
  }
  const moMod = o => o.t === "q" ? moQt(o.mod, o.G) : moC(agTx(o.mod, o.C));
  function moRender(t, b){
    const p = folha; t.textContent = "Monte a frase";
    if (p.pos >= p.fila.length){ b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.total} de primeira</strong><p>${p.total ? p.no.length ? "As que você errou voltam amanhã, com outra frase." : "Todas certas de primeira." : "Nada para hoje."}</p>${p.no.length ? `<h4>Para fixar</h4><ul>${p.no.map(o => `<li><b>${esc(o.fr)}</b><span>${o.op === "n" ? "Negação" : "Equivalente"}: ${esc(moMod(o))} ${esc(o.g)}</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-mo-mais>Mais ${MO_N}</button><button type="button" class="btn ghost" data-mo-sai>Fechar</button></div></div>`; return; }
    const o = p.fila[p.pos], v = p.viu, q = o.t === "q", r = moFeita(p);
    const L = (k, nm, l) => `<div class="mo-l mo-${k}"><span>${nm}</span><div role="group" aria-label="${nm}">${l.map(([val, tx]) => `<button type="button" data-mo-${k}="${esc(val)}" aria-pressed="${p[k] === val}" class="${p[k] === val ? "on" : ""}">${esc(tx)}</button>`).join("")}</div></div>`;
    const vv = s => agL(s, o.C), prev = r ? q ? moQt(r, o.G) : moC(agTx(r, o.C)) : "";
    b.innerHTML = `<div class="pm tk mo"><div class="pm-cab"><span>${o.volta ? "de novo · " : ""}${o.op === "n" ? "Monte a negação" : `Monte a equivalente com “${esc(MO_CX[o.cx])}”`}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="tk-a">${esc(o.fr)}</p>
      ${v ? "" : q ? L("c", "Começo", [["T", "Todo"], ["A", "Algum"], ["N", "Nenhum"]]) + L("a", "Final", [["1", o.G[1]], ["0", o.G[2]]]) : L("a", "1ª parte", o.ps.map(s => [s, vv(s)])) + L("c", "Ligação", Object.entries(MO_CX)) + L("b", "2ª parte", o.qs.map(s => [s, vv(s)]))}
      ${v ? `<div class="mo-r ${o.certo ? "bom" : "ruim"}"><span>Você montou</span>${esc(prev)}</div>${o.certo ? "" : `<div class="mo-r bom"><span>Certa</span>${esc(moMod(o))}</div>`}` : `<p class="mo-p" aria-live="polite">${prev ? esc(prev) : "Sua frase aparece aqui."}</p>`}
      ${v ? `<div class="pm-pq" role="status">${o.certo ? "<b>Isso.</b>" : esc(p.pq)}<br><b>Gatilho:</b> ${esc(o.g)}</div><button type="button" class="btn big primary" data-mo-prox>${p.pos + 1 < p.fila.length ? "Próxima" : "Ver resultado"}</button>` : `<button type="button" class="btn big primary" data-mo-ok${r ? "" : " disabled"}>Conferir</button>`}</div>`;
  }
  const moLink = it => it && /l[óo]gic|matem/i.test(it.disciplina || it.disc || "") && /nega[çr]|equival|contrapositiv|de morgan|condicional|quantificador|\btodo\b/i.test([it.assunto, it.regra].join(" ")) ? `<button type="button" class="btn sm" data-monta>¬ Monte a frase</button>` : "";
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "monta") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    for (const [k, a] of [["c", d.moC], ["a", d.moA], ["b", d.moB]]) if (a != null){ p[k] = p[k] === a ? "" : a; p.manter = true; folhaRender(); const x = document.querySelector(`#sheet-body [data-mo-${k}="${CSS.escape(a)}"]`); if (x) x.focus({preventScroll:true}); return; }
    if (d.moOk != null) moConfere(); else if (d.moProx != null){ p.pos++; Object.assign(p, moVazio()); folhaRender(); } else if (d.moMais != null) montaAbre(); else if (d.moSai != null) folhaFechar(); });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-monta]"); if (x){ e.preventDefault(); montaAbre(); } });
  if (window.__SEED) window.__mo = {MO_P, MO_Q, moItem, moJulga, moMod, moLink, fila:() => folha.fila, est:() => est.af};
