  // ---------- 25/12/2026 (v453): Vale ou não vale? Argumento válido ou inválido, a regra de RLM que mais volta nos erros ----------
  // Três tipos de item: forma com conectivos (conferida na tabela-verdade), forma com todo/algum/nenhum (conferida em todos os conjuntos
  // possíveis, só no teste) e conceito (proposição × argumento). A correção de um inválido mostra o caso que derruba a conclusão.
  // Agenda em est.af, chave "arg.<forma>": [passo, data], nos mesmos intervalos do Arrume a frase. O nome da forma nunca muda.
  const AG_N = 12;
  const AG_CENA = [
    [["Caio é escrevente", "Caio não é escrevente"], ["Caio é servidor público", "Caio não é servidor público"], ["Caio recebe vencimento", "Caio não recebe vencimento"]],
    [["chove", "não chove"], ["a rua fica molhada", "a rua não fica molhada"], ["o trânsito piora", "o trânsito não piora"]],
    [["o prazo vence", "o prazo não vence"], ["o recurso é rejeitado", "o recurso não é rejeitado"], ["o advogado reclama", "o advogado não reclama"]],
    [["Bia estuda", "Bia não estuda"], ["Bia é aprovada", "Bia não é aprovada"], ["Bia muda de cidade", "Bia não muda de cidade"]],
    [["o sistema cai", "o sistema não cai"], ["a audiência é adiada", "a audiência não é adiada"], ["a testemunha volta para casa", "a testemunha não volta para casa"]],
    [["Davi viaja", "Davi não viaja"], ["Eva cuida do gato", "Eva não cuida do gato"], ["Lia fica em casa", "Lia não fica em casa"]],
    [["a impressora trava", "a impressora não trava"], ["o ofício atrasa", "o ofício não atrasa"], ["o chefe telefona", "o chefe não telefona"]],
    [["Rita é médica", "Rita não é médica"], ["Rita trabalha à noite", "Rita não trabalha à noite"], ["Rita dorme de dia", "Rita não dorme de dia"]]
  ];
  // [chave, premissas, conclusão, vale, nome, por quê / gatilho]. Linguagem: p q r; "!p" nega; "p>q" se…então; "p&q"; "p|q"; "p^q" ou…ou; "p=q"; "~p&q" não é verdade que
  const AG_FORMA = [
    ["ponens", ["p>q", "p"], "q", 1, "Afirmou a primeira parte", "SE deu a 1ª parte, a 2ª vem junto."],
    ["tollens", ["p>q", "!q"], "!p", 1, "Negou a segunda parte", "Sem a 2ª parte, não houve a 1ª."],
    ["afcons", ["p>q", "q"], "p", 0, "Afirmou a segunda parte (falácia)", "A 2ª parte pode ter outra causa: não volta para a 1ª."],
    ["negant", ["p>q", "!p"], "!q", 0, "Negou a primeira parte (falácia)", "Negar a 1ª parte não derruba a 2ª: ela pode vir por outro motivo."],
    ["cadeia", ["p>q", "q>r"], "p>r", 1, "Cadeia de condicionais", "Liga o fim de uma no começo da outra: P, Q, R."],
    ["cadinv", ["p>q", "q>r"], "r>p", 0, "Cadeia lida de trás para a frente (falácia)", "A cadeia só anda para a frente; para trás, só negando."],
    ["cadneg", ["p>q", "q>r", "!r"], "!p", 1, "Cadeia negada pelo fim", "Negou o último: cai tudo até o primeiro."],
    ["disj", ["p|q", "!p"], "q", 1, "Ou: negou uma, sobra a outra", "Num “ou” verdadeiro, se uma falha, a outra vale."],
    ["disjinv", ["p|q", "p"], "!q", 0, "Ou: afirmou uma e quis negar a outra (falácia)", "O “ou” simples aceita as duas juntas."],
    ["xor", ["p^q", "p"], "!q", 1, "Ou… ou: afirmou uma, cai a outra", "“OU… OU” não aceita as duas juntas."],
    ["conj", ["p&q"], "p", 1, "E: vale cada parte", "“E” verdadeiro garante as duas partes."],
    ["negconj", ["~p&q", "p"], "!q", 1, "Não as duas: tem uma, falta a outra", "As duas juntas não podem: se há uma, a outra falha."],
    ["negconj2", ["~p&q", "!p"], "q", 0, "Não as duas: falta uma, a outra não é certa (falácia)", "As duas podem falhar ao mesmo tempo."],
    ["contrap", ["p>q"], "!q>!p", 1, "Contrapositiva", "Inverteu E negou: vale."],
    ["recip", ["p>q"], "q>p", 0, "Só inverteu (recíproca)", "Inverter sem negar não vale."],
    ["inversa", ["p>q"], "!p>!q", 0, "Só negou (inversa)", "Negar sem inverter não vale."],
    ["bicond", ["p=q", "!p"], "!q", 1, "Se e somente se: as duas andam juntas", "“SE E SOMENTE SE”: caiu uma, cai a outra."],
    ["dilema", ["p>r", "q>r", "p|q"], "r", 1, "Dois caminhos, mesmo destino", "Qualquer das duas leva ao mesmo fim."]
  ];
  const AG_GRUPO = [["escrevente", "servidor público", "eleitor"], ["paulista", "brasileiro", "músico"], ["juiz", "formado em Direito", "professor"], ["gato", "felino", "bicho manso"], ["atleta", "estudante", "vegetariano"], ["contrato", "documento", "papel antigo"]];
  const AG_NOME = [["Rui", "Nina", "Téo"], ["Rui", "Téo", "Ivo"], ["Rui", "Téo", "Ivo"], ["Mingau", "Tufão", "Faísca"], ["Rui", "Téo", "Ivo"], ["este arquivo", "este impresso", "este texto"]];
  // T todo, A algum, N nenhum, "x a" x é a, "x !a" x não é a
  const AG_CATEG = [
    ["tod", ["Tab", "xa"], "xb", 1, "Todo: quem está dentro do menor está no maior", "TODO A é B + x é A: x é B."],
    ["todfal", ["Tab", "xb"], "xa", 0, "Está no maior, não quer dizer que esteja no menor", "TODO A é B não diz que todo B é A.", "x pode ser B sem ser A."],
    ["todneg", ["Tab", "x!b"], "x!a", 1, "Fora do maior, fora do menor", "Não é B: não pode ser A."],
    ["todneginv", ["Tab", "x!a"], "x!b", 0, "Fora do menor não é fora do maior", "Não ser A não impede de ser B.", "x pode ser B sem ser A."],
    ["todcad", ["Tab", "Tbc"], "Tac", 1, "Todo dentro de todo", "TODO + TODO em cadeia: o menor está no maior de todos."],
    ["todalg", ["Tab", "Abc"], "Aac", 0, "Todo + algum do grupo maior", "O ALGUM pode estar na parte do maior que fica fora do menor.", "O B que é C pode não ser A."],
    ["algtod", ["Aab", "Tbc"], "Aac", 1, "Algum que cai dentro do todo", "O ALGUM que é A e B vai junto para C."],
    ["nen", ["Nab", "xa"], "x!b", 1, "Nenhum: círculos separados", "NENHUM A é B + x é A: x não é B."],
    ["nentod", ["Nab", "Tca"], "Ncb", 1, "Quem está dentro de A fica longe de B", "TODO C é A e NENHUM A é B: nenhum C é B."],
    ["nennen", ["Nab", "Nbc"], "Nac", 0, "Dois nenhum não concluem nada", "Duas negativas não ligam A e C.", "Pode haver A que é C, desde que não seja B."],
    ["todrec", ["Tab"], "Tba", 0, "Todo não se inverte", "TODO A é B não vira TODO B é A.", "Pode haver B que não é A."],
    ["nenrec", ["Nab"], "Nba", 1, "Nenhum se inverte", "NENHUM A é B = NENHUM B é A."],
    ["algrec", ["Aab"], "Aba", 1, "Algum se inverte", "ALGUM A é B = ALGUM B é A."],
    ["algtodinv", ["Aab"], "Tab", 0, "Algum não vira todo", "ALGUM garante um, não todos.", "Basta um A que não seja B."]
  ];
  const AG_CONC = [
    ["c1", "Um argumento pode ser classificado como verdadeiro ou falso.", 0, "Argumento é VÁLIDO ou INVÁLIDO. Quem é verdadeira ou falsa é a PROPOSIÇÃO."],
    ["c2", "Uma proposição pode ser classificada como válida ou inválida.", 0, "Proposição é VERDADEIRA ou FALSA. Válido ou inválido é o ARGUMENTO."],
    ["c3", "Um argumento válido pode ter premissas falsas.", 1, "A validade olha a FORMA: as premissas podem ser falsas."],
    ["c4", "Um argumento válido pode ter conclusão falsa.", 1, "Pode, se alguma premissa for falsa. O que não pode é premissas verdadeiras e conclusão falsa."],
    ["c5", "Se o argumento é válido e as premissas são verdadeiras, a conclusão é necessariamente verdadeira.", 1, "É a definição: VÁLIDO + premissas V = conclusão OBRIGATORIAMENTE V."],
    ["c6", "Se a conclusão é verdadeira, o argumento é válido.", 0, "A conclusão pode ser verdadeira por acaso, sem decorrer das premissas."],
    ["c7", "Todo argumento com alguma premissa falsa é inválido.", 0, "Premissa falsa não tira a validade: o que conta é a FORMA."],
    ["c8", "Um argumento inválido pode ter premissas verdadeiras e conclusão verdadeira.", 1, "Pode: as três são verdadeiras, mas uma não OBRIGA a outra."],
    ["c9", "Basta um caso com premissas verdadeiras e conclusão falsa para que o argumento seja inválido.", 1, "Um só CONTRAEXEMPLO derruba a validade."],
    ["c10", "A validade de um argumento depende do conteúdo das premissas, e não da sua forma.", 0, "É o contrário: depende só da FORMA."],
    ["c11", "Os elementos que formam um argumento são proposições.", 1, "PREMISSAS e CONCLUSÃO são proposições."],
    ["c12", "Em um argumento, a proposição que as outras pretendem sustentar é a conclusão.", 1, "Premissas SUSTENTAM; a conclusão é SUSTENTADA. Pista: LOGO, PORTANTO."],
    ["c13", "Um argumento válido pode ter todas as premissas verdadeiras e a conclusão falsa.", 0, "É a única combinação PROIBIDA no argumento válido."],
    ["c14", "Uma pergunta pode servir de premissa em um argumento lógico.", 0, "Pergunta, ordem e exclamação não são proposições: não têm valor V ou F."],
    ["c15", "“Entregue o ofício até as 17 horas” é uma proposição.", 0, "ORDEM não é verdadeira nem falsa: não é proposição."],
    ["c16", "“x + 2 = 5” é uma proposição.", 0, "SENTENÇA ABERTA: sem saber o x, não há valor lógico."],
    ["c17", "A falácia formal é um argumento inválido que parece válido.", 1, "Parece válido, mas a FORMA não garante a conclusão."],
    ["c18", "“2 + 2 = 5” é uma proposição.", 1, "É proposição FALSA. Ser falsa não a impede de ser proposição."]
  ];
  // --- formas com conectivos ---
  const agLit = (s, v) => s[0] === "!" ? !v[s[1]] : v[s[0]];
  function agVal(f, v){ if (f[0] === "~") return !agVal(f.slice(1), v); const m = /^(!?[pqr])(?:([>&|^=])(!?[pqr]))?$/.exec(f), a = agLit(m[1], v); if (!m[2]) return a; const b = agLit(m[3], v); return {">":!a || b, "&":a && b, "|":a || b, "^":a !== b, "=":a === b}[m[2]]; }
  const agFura = x => { for (let n = 0; n < 8; n++){ const v = {p:!!(n & 1), q:!!(n & 2), r:!!(n & 4)}; if (x[1].every(f => agVal(f, v)) && !agVal(x[2], v)) return v; } return null; };   // o caso que derruba, ou null
  const agL = (s, C) => C["pqr".indexOf(s[s.length - 1])][s[0] === "!" ? 1 : 0];
  function agTx(f, C){ if (f[0] === "~") return "não é verdade que " + agTx(f.slice(1), C); const m = /^(!?[pqr])(?:([>&|^=])(!?[pqr]))?$/.exec(f), a = agL(m[1], C); if (!m[2]) return a; const b = agL(m[3], C); return {">":`se ${a}, então ${b}`, "&":`${a} e ${b}`, "|":`${a} ou ${b}`, "^":`ou ${a}, ou ${b}`, "=":`${a} se, e somente se, ${b}`}[m[2]]; }
  // --- todo, algum, nenhum ---
  const agCt = (f, G, x) => { const g = c => G["abc".indexOf(c)]; if (f[0] === "x") return f[1] === "!" ? `${x} não é ${g(f[2])}` : `${x} é ${g(f[1])}`; return `${{T:"todo", A:"algum", N:"nenhum"}[f[0]]} ${g(f[1])} é ${g(f[2])}`; };
  const agC = s => s.charAt(0).toUpperCase() + s.slice(1) + ".";
  function agItem(k){
    let x = AG_FORMA.find(z => z[0] === k); if (x){ const C = AG_CENA[Math.floor(Math.random() * AG_CENA.length)], v = agFura(x), us = [...new Set(x[1].concat(x[2]).join("").match(/[pqr]/g))].sort();
      return {k, t:"f", pr:x[1].map(f => agC(agTx(f, C))), co:agC(agTx(x[2], C)), v:!!x[3], n:x[4], g:x[5], pq:v ? `Caso que derruba: ${us.map(l => `“${C["pqr".indexOf(l)][0]}” ${v[l] ? "verdadeira" : "falsa"}`).join(", ")}. As premissas valem e a conclusão falha.` : "Não há caso com as premissas verdadeiras e a conclusão falsa."}; }
    x = AG_CATEG.find(z => z[0] === k); if (x){ const i = Math.floor(Math.random() * AG_GRUPO.length), G = AG_GRUPO[i], nm = AG_NOME[i][Math.floor(Math.random() * 3)]; return {k, t:"c", pr:x[1].map(f => agC(agCt(f, G, nm))), co:agC(agCt(x[2], G, nm)), v:!!x[3], n:x[4], g:x[5], pq:x[6] ? "Caso que derruba: " + x[6].replace(/\bx\b/g, nm).replace(/\b([ABC])\b/g, (_, l) => G["ABC".indexOf(l)]).replace(/^./, c => c.toUpperCase()) : "Desenhe os círculos: a conclusão já aparece no desenho."}; }
    x = AG_CONC.find(z => z[0] === k); return x ? {k, t:"o", tx:x[1], v:!!x[2], n:"", g:"", pq:x[3]} : null;
  }
  const agKs = [AG_FORMA, AG_CATEG, AG_CONC].map(l => l.map(x => x[0]));
  const agVence = () => { const T = today(); return Object.entries(est.af || {}).filter(([k, v]) => k.startsWith("arg.") && v[0] < 9 && v[1] <= T && agKs.some(l => l.includes(k.slice(4)))).map(([k]) => k.slice(4)); };
  function agMonta(so){
    const T = today(), ve = new Set(agVence()); if (so) return shuffle([...ve]).slice(0, AG_N).map(agItem);
    const val = k => { const s = (est.af || {})["arg." + k]; return (ve.has(k) ? 100 : !s ? 10 : s[1] > T ? 0 : 5) + Math.random() * 6; }, n = [5, 4, 3];
    const vale = k => { const x = [...AG_FORMA, ...AG_CATEG].find(z => z[0] === k); return x ? x[3] : -1; };
    return shuffle(agKs.flatMap((l, i) => { const o = l.map(k => [k, val(k)]).sort((a, b) => b[1] - a[1]).map(x => x[0]); if (i === 2) return o.slice(0, n[i]); const mx = Math.ceil(n[i] / 2), c = [0, 0], out = []; o.forEach(k => { const v = vale(k); if (out.length < n[i] && (ve.has(k) || c[v] < mx)){ c[v]++; out.push(k); } }); return out; }).map(agItem));   // válidos e inválidos meio a meio
  }
  function argAbre(so){ const f = agMonta(so); folhaAbrir({tipo:"arg", fila:f, total:f.length, pos:0, esc:null, ok:0, no:[], tt:[], t0:Date.now()}); }
  function agResp(v){
    const p = folha, x = p.fila[p.pos]; if (!x || p.esc != null) return; p.esc = v; const c = x.v === v; x.certo = c; p.tt.push((Date.now() - p.t0) / 1000);
    if (!x.volta){ if (c) p.ok++; else { p.no.push(x); p.fila.push(Object.assign(agItem(x.k), {volta:true})); }
      if (estLoaded && !readOnly){ const m = est.af ||= {}, k = "arg." + x.k, s = m[k]; if (!c) m[k] = [0, pmDias(1)]; else if (!s) m[k] = [9, pmDias(30)]; else if (s[1] <= today()){ const n = s[0] + 1; m[k] = n >= CA_D.length ? [9, pmDias(30)] : [n, pmDias(CA_D[n])]; } estSalvar(); } }
    p.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-ag-prox]"); if (b) b.focus({preventScroll:true});
  }
  function agRender(t, b){
    const p = folha; t.textContent = "Vale ou não vale?";
    if (p.pos >= p.fila.length){ const md = p.tt.length ? p.tt.reduce((a, c) => a + c, 0) / p.tt.length : 0;
      b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.total} de primeira</strong><p>${p.total ? `${md.toFixed(0)} s por item.${p.no.length ? " As formas que você errou voltam amanhã." : ""}` : "Nada para hoje."}</p>${p.no.length ? `<h4>Para fixar</h4><ul>${p.no.map(x => `<li><b>${esc(x.n || x.tx)}</b><span>${esc(x.g || x.pq)}</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-ag-mais>Mais ${AG_N}</button><button type="button" class="btn ghost" data-ag-sai>Fechar</button></div></div>`; return; }
    const x = p.fila[p.pos], r = p.esc != null, nm = x.t === "o" ? ["Certo", "Errado"] : ["Válido", "Inválido"], B = v => `<button type="button" class="btn big"${r && (x.v === v || p.esc === v) ? ` style="opacity:1!important;background:color-mix(in srgb,var(--${x.v === v ? "green,#2f9e63" : "bad,#d0473f"}) 34%,transparent)!important"` : ""} data-ag="${v ? 1 : 0}"${r ? " disabled" : ""}>${nm[v ? 0 : 1]}</button>`;
    b.innerHTML = `<div class="pm ag"><div class="pm-cab"><span>${x.volta ? "de novo · " : ""}${x.t === "o" ? "A afirmação está certa?" : "A conclusão é obrigatória?"}</span><span>${p.pos + 1} de ${p.fila.length}</span></div>
      ${x.t === "o" ? `<p class="ag-o">${esc(x.tx)}</p>` : `<ol class="ag-p">${x.pr.map(s => `<li>${esc(s)}</li>`).join("")}</ol><p class="ag-l"><span>Logo:</span> ${esc(x.co)}</p>`}
      <div class="ag-b">${B(true)}${B(false)}</div>
      ${r ? `<div class="pm-pq" role="status"><b>${x.certo ? "Isso." : `É ${nm[x.v ? 0 : 1].toLowerCase()}.`}</b> ${x.n ? `${esc(x.n)}. ` : ""}${esc(x.pq)}${x.g ? `<br><b>Gatilho:</b> ${esc(x.g)}` : ""}</div><button type="button" class="btn big primary" data-ag-prox>${p.pos + 1 < p.fila.length ? "Próximo" : "Ver resultado"}</button>` : p.pos ? "" : `<p class="hint">Não importa se as frases são verdadeiras no mundo. Pergunte só: com as premissas verdadeiras, a conclusão é obrigatória?</p>`}</div>`;
  }
  // atalho na correção de erro de argumento
  const agLink = it => it && /l[óo]gic|matem/i.test(it.disciplina || it.disc || "") && /argumento|fal[áa]cia|silogismo|modus|antecedente|consequente/i.test([it.assunto, it.regra].join(" ")) ? `<button type="button" class="btn sm" data-argum>⊢ Vale ou não vale?</button>` : "";
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "arg") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    if (d.ag != null) agResp(d.ag === "1"); else if (d.agProx != null){ p.pos++; p.esc = null; p.t0 = Date.now(); folhaRender(); } else if (d.agMais != null) argAbre(); else if (d.agSai != null) folhaFechar(); });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-argum]"); if (x){ e.preventDefault(); argAbre(); } });
  if (window.__SEED) window.__ag = {AG_FORMA, AG_CATEG, AG_CONC, agFura, agItem, agLink, fila:() => folha.fila, est:() => est.af};
