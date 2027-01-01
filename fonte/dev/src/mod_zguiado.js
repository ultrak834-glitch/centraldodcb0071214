  // ===== 31/12/2026 (v703): Raciocínio Lógico por passos, dentro da revisão =====
  // Nos dados dele, argumento e "a fala só é verdadeira se citar a própria rua" voltavam errados dezenas de vezes: a revisão mostrava outra questão,
  // ele marcava de 25 a 90 s depois e errava de novo. Reler a regra antes (preEstudoHtml) não mudou isso. Aqui ele MONTA a resolução antes de ver as alternativas.
  // Erro travado (2 seguidos, ou 4 no total e o último errado) → questão com passos; acertou → no dia seguinte, outra do mesmo tipo SEM os passos, e só essa conta para o domínio.
  //   cd → se P, então Q + um fato; ci → fala verdadeira só se citar o próprio lugar; oc → "P ou Q" vira "se não P, então Q"; vc → um culpado (vm:a).
  // gp = [{q: pergunta, o: opções, c: índice da certa, e: por quê}]; dados simples, porque a revisão aberta é guardada no aparelho.
  const GD_FAM = {cd:"Se… então + um fato", ci:"Fala que cita o próprio lugar", oc:"“Ou” que vira “se… então”", vc:"Um culpado: conte as verdades", rf:"Uma só afirmação falsa", as:"Quem é o quê", or:"Ordem de chegada", a4:"Pessoa, setor e andar", mc:"Mesa redonda", sq:"Sequências",
    pc:"Porcentagem", js:"Juros simples", rt:"Regra de três", rz:"Razão e partes", md:"Média", eq:"Equação e sistema", mm:"MMC, MDC e plantões", fr:"Fração do que sobrou", ge:"Geometria e medidas", tb:"Tabela"};
  // 01/01/2027 (v722): contas e sequências (mod_contas.js), com os passos de mod_contaspasso.js. Família → tipos sorteados
  const GD_MAT = {sq:["pa", "dif", "alt", "mult", "cic", "let"], pc:["suc", "ori", "qto", "pct"], js:["jur", "jt"], rt:["r3i", "r3d", "rc"], rz:["raz", "div"], md:["med", "falta", "pond"], eq:["eq1", "sis", "ced", "eq2"], mm:["mmc", "mdc", "pla"], fr:["fra", "dem"], ge:["ret", "pit", "tri", "vol", "azu", "qua", "tmp"], tb:["tab"]}, gdLog = k => !GD_MAT[k] || k === "sq";
  // pistas na REGRA do erro: o tipo exato, para o passo a passo ser o da conta que ele errou. Sem pista, nada entra na revisão (só o botão do assunto)
  const GD_PISTA = [["qua", /quadrado d[ao] (medida|lado|raio)|[áa]rea ?(×|x) ?k/i], ["jt", /juros?\b.*\btaxa\b|\btaxa\b.*juros?\b/i], ["jur", /juros?\b|montante/i], ["pla", /plant[ãa]o|trabalho ?\+ ?(descanso|folga)|escala/i], ["mdc", /\bmdc\b|divisor comum/i], ["mmc", /\bmmc\b|m[úu]ltiplo comum/i], ["pond", /m[ée]dia ponderada|\bpesos?\b/i], ["falta", /(nota|valor|parcela) que falta/i], ["med", /m[ée]dia\b/i],
    ["rc", /regra de tr[êe]s composta|horas por dia/i], ["r3i", /inversamente|(grandezas?|propor[çc][ãa]o) invers/i], ["div", /divis[ãa]o (em partes )?propor|partes (diretamente )?propor/i], ["r3d", /regra de tr[êe]s|diretamente propor/i], ["raz", /raz[ãa]o (entre|[a-z]\/[a-z]|[a-z]:[a-z])|cada parte|em partes/i], ["ced", /c[ée]dula|moeda/i], ["sis", /sistema/i], ["eq2", /2[ºo°] grau|bhaskara|ra[íi]z(es)? da equa/i], ["eq1", /equa[çc]/i],
    ["dem", /d[oa]s demais|sobre o resto|dos restantes/i], ["fra", /do que (sobrou|restou)|do restante|fra[çc][ãa]o do resto/i], ["ori", /valor (original|inicial|anterior|de antes)|antes d[oa] (desconto|aumento|reajuste)/i], ["suc", /sucessiv|fatores|multiplique por \(1/i], ["qto", /(aumento|varia[çc][ãa]o|redu[çc][ãa]o) percentual|passou de/i], ["pct", /porcent|percent/i],
    ["pit", /pit[áa]g|hipotenusa|diagonal/i], ["tri", /[âa]ngulos?\b/i], ["vol", /volume|litros|capacidade/i], ["azu", /ladrilh|azulej|placas|pisos?\b/i], ["ret", /per[íi]metro/i], ["tmp", /minutos|segundos/i], ["tab", /tabela|gr[áa]fico/i]],
    GD_PSEQ = [["cic", /ciclo|se repete|resto da divis|resto de/i], ["let", /letra|alfabeto/i], ["alt", /intercalad|alternad|posi[çc][ãa]o [íi]mpar/i], ["dif", /diferen[çc]as? (crescente|entre)|diferen[çc]a da diferen/i], ["mult", /multiplic|×/i], ["pa", /progress[ãa]o|raz[ãa]o constante|n[º°-]?[ée]simo/i]],
    GD_FORA = /equival|contrapos|recíproca|proposi[çc]|argument|verdades e mentiras|diagramas? l[óo]gic|conjuntos|combinat|probabil|contagem|juros compostos|desvio|mediana|\bmoda\b|semelhan|trap[ée]z|losang|circunfer|c[íi]rcul/i, gcDisc = d => /matem|racioc|l[óo]gic/i.test(d);
  function gcTipo(it){   // erro → tipo de conta; "" quando a conta dele não está entre as que a Central sabe montar
    const g = String((it || {}).ger || "").split(":"); if (/^(mat|seq)$/.test(g[0])) return GC_P[g[1]] ? g[1] : ""; if (g[0]) return ""; const d = String(it.disciplina || it.disc || ""), a = String(it.assunto || ""), r = [it.regra, it.gatilho].join(" "); if (!gcDisc(d)) return "";
    if (/sequ[êe]nc/i.test(a)) return /figur/i.test(r) ? "" : (GD_PSEQ.find(([, x]) => x.test(r)) || [""])[0];
    return !/matem/i.test(d) && !CT_MAT.test(a) && !/percentu|matem[áa]tic/i.test(a) || GD_FORA.test(r + " " + a) ? "" : (GD_PISTA.find(([, x]) => x.test(r)) || [(D => D(/\bmdc\b/i) === D(/\bmmc\b/i) ? "" : D(/\bmdc\b/i) ? "mdc" : "mmc")(x => x.test(a))])[0];   // o assunto só decide sozinho quando diz MDC ou MMC
  }
  // assunto do edital → tipo que abre por passos
  const GD_ASS = [[/equival|estruturas l/i, "oc"], [/argumenta/i, "cd"], [/mentir|verdades? e/i, "ci"], [/associa|arbitr|ordena|relacionamento/i, "as"], [/sequ[êe]nc/i, "sq"], [/porcent|juros/i, "pc"], [/regra de tr|raz[ãa]o|propor/i, "rt"], [/m[ée]dia/i, "md"], [/tabela|gr[áa]fico/i, "tb"], [/equa[çc]/i, "eq"], [/geometr|medidas/i, "ge"], [/mmc|mdc/i, "mm"], [/situa[çc]/i, "fr"]];
  const gdDoAss = (d, a) => /racioc|l[óo]gic|matem/i.test(d) ? (GD_ASS.find(([x]) => x.test(a)) || ["", ""])[1] : "";
  const gcFam = t => t ? Object.keys(GD_MAT).find(k => GD_MAT[k].includes(t)) || "" : "";
  let gdNeg = false;   // comando "NÃO pode ser concluída / incorreto": nos dados dele, 1 acerto em 8
  const gdSorteia = f => { gdNeg = Math.random() < 0.35; try { return f(); } finally { gdNeg = false; } };
  const gdPs = (gp, fim, rot) => ({m:"s", l:gp.map(s => ({t:`${s.q} ${s.o[s.c]}${/[.]$/.test(s.o[s.c]) ? "" : "."}`, r:s.e})).concat(fim ? [{t:rot || "Nas alternativas:", r:fim}] : [])});
  const gdCmd = neg => ({q:"O que o enunciado pede?", o:["A alternativa que é certeza", "A alternativa que NÃO é certeza"], c:neg ? 1 : 0, e:neg ? "Quatro alternativas são verdadeiras. A resposta é a que falha: achar uma verdadeira e marcar é a armadilha." : "Só uma alternativa é obrigatória. As outras podem falhar."});
  // ---------- se P, então Q, e um fato ----------
  const GD_CENA = [[["a petição foi protocolada", "a petição não foi protocolada"], ["o prazo foi cumprido", "o prazo não foi cumprido"]], [["o mandado foi cumprido", "o mandado não foi cumprido"], ["o oficial certificou o ato", "o oficial não certificou o ato"]], [["o processo foi digitalizado", "o processo não foi digitalizado"], ["o arquivo está no sistema", "o arquivo não está no sistema"]], [["a audiência foi marcada", "a audiência não foi marcada"], ["as partes foram intimadas", "as partes não foram intimadas"]], [["Marcos foi aprovado", "Marcos não foi aprovado"], ["Marcos foi convocado", "Marcos não foi convocado"]]];
  function cdQuestao(nA){
    const neg = gdNeg && nA > 2, A = vdUm(GD_CENA.concat(AG_CENA)), [P, nP] = A[0], [Q, nQ] = A[1], fato = vdUm(["p", "np", "np", "np", "nq", "nq", "q", "q"]);
    const F = {p:[P, (p, q) => p], np:[nP, (p, q) => !p], q:[Q, (p, q) => q], nq:[nQ, (p, q) => !q]}, M = [[1, 1], [1, 0], [0, 1], [0, 0]].map(m => m.map(Boolean)).filter(([p, q]) => (!p || q) && F[fato][1](p, q));
    const C = [["p", P, p => p], ["np", nP, p => !p], ["q", Q, (p, q) => q], ["nq", nQ, (p, q) => !q], ["", `${P} e ${Q}`, (p, q) => p && q], ["", `${P} e ${nQ}`, (p, q) => p && !q], ["", `${nP} e ${nQ}`, (p, q) => !p && !q], ["", `${nP} ou ${Q}`, (p, q) => !p || q], ["", `se ${nQ}, então ${nP}`, (p, q) => q || !p],
      ["", `se ${Q}, então ${P}`, (p, q) => !q || p], ["", `se ${nP}, então ${nQ}`, (p, q) => p || !q], ["", `${P} ou ${Q}`, (p, q) => p || q], ["", `não é verdade que ${P} e ${nQ}`, (p, q) => !(p && !q)], ["", `${nP} ou ${nQ}`, (p, q) => !p || !q]].filter(c => c[0] !== fato).map(([k, a, f]) => ({k, a, f, sure:M.every(m => f(...m)), nunca:M.every(m => !f(...m))}));
    const sim = C.filter(c => c.sure), nao = C.filter(c => !c.sure), trava = fato === "np" || fato === "q";   // trava: do fato não sai nada sobre a outra parte
    // as duas conclusões que mais o derrubam entram sempre que são falsas: a outra parte afirmada e negada
    const isca = nao.filter(c => trava ? (fato === "np" ? /^n?q$/ : /^n?p$/).test(c.k) : c.k || c.nunca);
    let alts;
    if (!neg){ const certa = !trava && Math.random() < .6 ? sim.find(c => c.k === (fato === "p" ? "q" : "np")) : vdUm(sim), i2 = vdSort(isca).slice(0, 2); alts = [certa, ...i2, ...vdSort(nao.filter(c => !i2.includes(c)))].slice(0, nA); }
    else { if (sim.length < nA - 1) return null; alts = [vdUm(isca), ...vdSort(sim).slice(0, nA - 1)]; }
    if (alts.length < nA || new Set(alts).size < nA) return null;
    const cai = c => { const m = M.find(m => !c.f(...m)); return `${m[0] ? P : nP} e ${m[1] ? Q : nQ}`; };
    const com = c => { const txt = c.sure ? "é verdadeira em todos os casos em que as premissas valem" : c.nunca ? "contradiz as premissas: é falsa em todos os casos" : `pode falhar. Caso possível: ${cai(c)}. As premissas valem e ela é falsa`; return neg ? `${c.sure ? "Dá para concluir, então não é a resposta" : "É a resposta"}: ${txt}.` : `${c.sure ? "Certa" : "Errada"}: ${txt}.`; };
    const outra = /p/.test(fato) ? [Q, nQ] : [P, nP], ix = trava ? 2 : fato === "p" ? 0 : 1;
    const gp = [gdCmd(neg), {q:`O fato dado é “${F[fato][0]}”. Que peça da regra ele é?`, o:["A parte do SE aconteceu", "A parte do SE não aconteceu", "A parte do ENTÃO aconteceu", "A parte do ENTÃO não aconteceu"], c:["p", "np", "q", "nq"].indexOf(fato), e:`Regra: SE ${P}, ENTÃO ${Q}. Localize o fato nela antes de concluir.`},
      {q:"Com isso, o que é certeza sobre a outra parte?", o:[vdCap(outra[0]), vdCap(outra[1]), "Nada: pode ser ou não ser"], c:ix, e:{p:"A parte do SE aconteceu, então a do ENTÃO vem junto.", nq:"Se a parte do SE tivesse acontecido, a do ENTÃO teria vindo. Não veio: a do SE não aconteceu.", np:`A regra só promete algo quando a parte do SE acontece. Sem ela, “${Q}” pode vir por outro motivo.`, q:`“${Q}” pode ter vindo por outro motivo. O resultado não volta para a causa.`}[fato]}];
    const eq = `“se ${nQ}, então ${nP}” ou “${nP} ou ${Q}”`;
    const ver = `As que repetem a regra são verdadeiras e não servem: ${eq}.`, fim = neg ? (trava ? `procure a que afirma ou nega a parte de que nada se sabe. ${ver}` : `procure a que contraria “${outra[ix]}”. ${ver}`) : trava ? `risque as que afirmam ou negam a parte de que nada se sabe. Sobra a que só repete o que já é dado, como ${eq}.` : `procure a que cabe em “${outra[ix]}”. Também serve a regra dita de outro jeito: ${eq}.`;
    return {tb:`Considere verdadeiras as afirmações:\n– Se ${P}, então ${Q}.\n– ${vdCap(F[fato][0])}.`, en:neg ? "Com base apenas nessas afirmações, a conclusão que NÃO pode ser obtida de forma válida é:" : "Com base apenas nessas afirmações, é necessariamente verdadeiro que", ce:a => `é necessariamente verdadeiro que ${a}`, ger:"cd", gp, fim, ps:gdPs(gp, fim),
      alts:alts.map(c => ({a:c.a, ok:c.sure !== neg, c:com(c)})), rg:"Se P, então Q: P verdadeiro obriga Q; Q falso obriga não P. Com não P ou com Q, nada se conclui sobre a outra parte.", gt:"Ache o fato na regra. SE aconteceu ou ENTÃO falhou: conclui. SE falhou ou ENTÃO aconteceu: nada."};
  }
  // ---------- a fala é verdadeira só se citar o próprio lugar ----------
  const CI_CTX = [{l:["Acácia", "Boreal", "Central", "Dourada", "Estrela"], ab:"moram em três ruas diferentes", r:"cita a rua em que ela mesma mora", rs:"nas ruas", pl:"moram", on:x => `mora na rua ${x}`, nn:x => `não mora na rua ${x}`, eu:x => `Não moro na rua ${x}`, ch:x => `Há uma farmácia na rua ${x}`, quem:"mora"},
    {l:["Protocolo", "Arquivo", "Cartório", "Contadoria"], ab:"trabalham em três setores diferentes", r:"cita o setor em que ela mesma trabalha", rs:"nos setores", pl:"trabalham", on:x => `trabalha no setor ${x}`, nn:x => `não trabalha no setor ${x}`, eu:x => `Não trabalho no setor ${x}`, ch:x => `Há uma impressora no setor ${x}`, quem:"trabalha"},
    {l:["Santos", "Campinas", "Lorena", "Bauru", "Taubaté"], ab:"nasceram em três cidades diferentes", r:"cita a cidade em que ela mesma nasceu", rs:"em", pl:"nasceram", on:x => `nasceu em ${x}`, nn:x => `não nasceu em ${x}`, eu:x => `Não nasci em ${x}`, ch:x => `Há um museu em ${x}`, quem:"nasceu"}];
  const CI_PM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];   // CI_PM[k][pessoa] = lugar
  function ciQuestao(nA){
    const neg = gdNeg && nA > 2;
    for (let t = 0; t < 300; t++){
      const P = vdSort(VD_P).slice(0, 3), cx = vdUm(CI_CTX), G = vdSort(cx.l).slice(0, 3), [a, b, c] = vdSort([0, 1, 2]), [x, y] = vdSort([0, 1, 2]), f = [];
      const acusa = i => { const o = vdUm([0, 1, 2].filter(j => j !== i)), l = vdUm([0, 1, 2]); return {k:"o", o, l, t:`${P[o]} ${cx.on(G[l])}`, cita:[l], v:s => s[o] === l}; };
      f[a] = {k:"t", t:`${cx.eu(G[x])} ou ${cx.eu(G[y]).toLowerCase().replace(G[y].toLowerCase(), G[y])}`, cita:[x, y], v:() => true}; f[b] = acusa(b);
      { const l = vdUm([0, 1, 2]); f[c] = Math.random() < .5 ? acusa(c) : {k:"f", l, t:cx.ch(G[l]), cita:[l], v:null}; }   // v null: fala sobre outra coisa, serve para qualquer arranjo
      const bate = (s, i) => !f[i].v || f[i].v(s) === f[i].cita.includes(s[i]), sol = CI_PM.filter(s => [0, 1, 2].every(i => bate(s, i))); if (sol.length !== 1) continue;
      const S = sol[0], quem = l => S.indexOf(l), acs = [b, c].filter(i => f[i].k === "o"), sabe = new Set(acs.map(i => quem(f[i].l))), gp = [gdCmd(neg)];
      if (acs.length === 2 && f[acs[0]].l === f[acs[1]].l) continue;   // duas falas do mesmo lugar não acrescentam nada
      gp.push({q:"Que pessoa faz uma fala verdadeira em qualquer caso?", o:P.slice(), c:a, e:`Ninguém ${cx.quem === "nasceu" ? "nasce" : cx.quem} em dois lugares: uma das duas partes sempre vale. Fala verdadeira = citou o próprio lugar. Logo, ${P[a]} ${cx.on(G[x])} ou ${cx.on(G[y])}.`});
      acs.forEach(i => { const z = quem(f[i].l); gp.push({q:`${P[i]} disse “${f[i].t}”. Quem ${cx.on(G[f[i].l])}?`, o:P.slice(), c:z, e:`Se fosse ${P[i]}, a fala teria de ser verdadeira, e ${P[f[i].o]} estaria no mesmo lugar: impossível. Então a fala é falsa e também não é ${P[f[i].o]}. Sobra ${P[z]}.`}); });
      const fa = [a, b, c].find(i => !sabe.has(i)); if (sabe.size < 2) gp.push({q:`Então, onde ${cx.quem} ${P[fa]}?`, o:G.slice(), c:S[fa], e:fa === a ? `${P[a]} citou ${G[x]} e ${G[y]}; ${sabe.has(quem(x)) ? G[x] : G[y]} já tem dono.` : "É o lugar que sobra."});
      const fim = `complete por eliminação: ${vdJunta(P.map((p, i) => `${p}, ${G[S[i]]}`))}.`, res = s => vdJunta(s.map(l => G[l]));
      const por = s => { const i = [0, 1, 2].find(i => !bate(s, i)); return f[i].v(s) ? `a fala de ${P[i]} seria verdadeira sem citar o próprio lugar` : `a fala de ${P[i]} seria falsa, mas cita o próprio lugar`; };
      let alts;
      if (!neg){ if (nA > 6) return null; alts = [S, ...vdSort(CI_PM.filter(s => s !== S)).slice(0, nA - 1)].map(s => ({a:res(s), ok:s === S, c:s === S ? "Certa: é o único arranjo em que as três falas seguem a regra." : `Errada: ${por(s)}.`})); }
      else { const V = [], N = []; P.forEach((p, i) => G.forEach((g, l) => { V.push({a:S[i] === l ? `${p} ${cx.on(g)}` : `${p} ${cx.nn(g)}`}); N.push({a:S[i] === l ? `${p} ${cx.nn(g)}` : `${p} ${cx.on(g)}`}); }));
        alts = [Object.assign(vdUm(N), {ok:true}), ...vdSort(V).slice(0, nA - 1)].map(z => ({a:z.a, ok:!!z.ok, c:z.ok ? `É a resposta: é falsa. O arranjo é ${vdJunta(P.map((p, i) => `${p}, ${G[S[i]]}`))}.` : "É verdadeira, então não é a resposta."})); if (new Set(alts.map(z => z.a)).size < nA) continue; }
      return {tb:`${vdJunta(P)} ${cx.ab}. A fala de cada pessoa é verdadeira se ${cx.r}; se não cita, é falsa. Elas disseram:\n${P.map((p, i) => `– ${p}: “${f[i].t}.”`).join("\n")}`, en:neg ? "Com base nessas informações, é INCORRETO afirmar que" : `${vdJunta(P)} ${cx.pl}, respectivamente, ${cx.rs}`, ce:z => `${vdJunta(P)} ${cx.pl}, respectivamente, ${cx.rs} ${z}`, ger:"ci", gp, fim, ps:gdPs(gp, fim), alts,
        rg:"Fala verdadeira só se citar o próprio lugar: quem diz que OUTRO está no lugar X nunca está em X, nem o outro. X é da terceira pessoa.", gt:"“Não moro em X ou não moro em Y” é sempre verdadeira → a pessoa mora em X ou em Y."};
    }
    return null;
  }
  // ---------- "P ou Q" vira "se… então" ----------
  function ocQuestao(nA){
    const [[P, nP], [Q, nQ]] = vdSort(AR_AT).slice(0, 2), vira = Math.random() < .5, [X, nX, Y, nY] = vira ? [Q, nQ, P, nP] : [P, nP, Q, nQ], se = (a, b) => `se ${a}, então ${b}`;
    const er = [[se(P, Q), "manteve o primeiro termo sem negar"], [se(Q, P), "não negou a parte que foi para o “se”"], [se(Q, nP), "negou a parte errada: o “se” é que recebe a negação"], [se(P, nQ), "negou a parte errada: o “se” é que recebe a negação"], [se(nP, nQ), "negou as duas partes: só a do “se” muda"], [`${nP} e ${nQ}`, "é a negação da frase, não a equivalente"], [`${P} e ${Q}`, "trocou “ou” por “e”: exige as duas"]];
    const alts = [{a:se(nX, Y), ok:true, c:`Certa: se uma parte do “ou” falha, a outra tem de acontecer.`}, ...vdSort(er).slice(0, nA - 1).map(([a, c]) => ({a, ok:false, c:`Errada: ${c}.`}))]; if (alts.length < nA) return null;
    const gp = [{q:`Quando “${P} ou ${Q}” é falsa?`, o:["Quando as duas partes falham", "Quando só uma parte falha", "Quando as duas acontecem"], c:0, e:"O “ou” só precisa de uma parte. Ele só cai quando as duas falham."}, {q:`Suponha que ${nX}. Para a frase continuar verdadeira, o que tem de acontecer?`, o:[vdCap(Y), vdCap(nY), "Nada: pode ser ou não ser"], c:0, e:"Uma parte falhou, então a outra é obrigatória."}, {q:"Então, o que vem depois do “se”?", o:[vdCap(X), vdCap(nX)], c:1, e:`Se ${nX}, então ${Y}. Nega a parte que vai para o “se” e mantém a outra.`}];
    const fim = `descarte as que começam com “se” e uma parte SEM negar. Vale também com as partes trocadas: “${se(vira ? nP : nQ, vira ? Q : P)}”.`;
    return {tb:`Considere a afirmação: “${vdCap(P)} ou ${Q}”.`, en:"Uma afirmação logicamente equivalente a ela é:", ce:a => `essa afirmação equivale a “${a}”`, ger:"oc", gp, fim, ps:gdPs(gp, fim), alts, rg:"P ou Q equivale a “se não P, então Q” (e a “se não Q, então P”): nega a parte do “se”, mantém a outra.", gt:"“Ou” virou “se… então” → a parte do “se” vem NEGADA e a outra fica igual."};
  }
  function vcQuestao(nA){
    const g = vmCulpado(nA); if (!g) return null; const n = g.alts.length;
    g.gp = [{q:"O que o enunciado diz sobre as falas?", o:["Só uma é verdadeira", "Só uma é falsa"], c:/apenas uma das falas é falsa/.test(g.tb) ? 1 : 0, e:`Então procure a hipótese com ${/apenas uma das falas é falsa/.test(g.tb) ? n - 1 + " verdadeiras" : "1 verdadeira"}.`}].concat(g.ps.l.map(s => { const m = /(\d+) verdadeira/.exec(s.r); return {q:`${s.t.replace(/:$/, "")}, quantas falas são verdadeiras?`, o:Array.from({length:n + 1}, (_, i) => String(i)), c:+m[1], e:s.r}; }));
    g.fim = "marque o nome da hipótese em que a conta bateu com o enunciado."; return g;
  }
  Object.assign(VD_G, {cd:n => { for (let t = 0; t < 40; t++){ const q = cdQuestao(n); if (q) return q; } return null; }, ci:n => ciQuestao(n), oc:n => ocQuestao(n), vc:n => vcQuestao(n)});
  Object.assign(VD_DEF, {cd:"Lógica de argumentação", ci:"Verdades e mentiras", oc:"Equivalência lógica", vc:"Verdades e mentiras"});
  // ---------- 31/12/2026 (v704): associação e ordenação. Os passos saem da resolução por pistas (vpPistas): cada um fecha uma casa do quadro ----------
  // Pista que não fecha nada pergunta o que ela risca; se não risca um nome só, junta-se à seguinte. s.v = passo de ps.l cujo quadro aparece na correção do passo.
  function gdDePs(ps){
    if (!ps || ps.m !== "q" || !ps.ini) return null; const gp = []; let ant = ps.ini, pend = [];
    ps.l.forEach((s, i) => { pend.push(`“${s.t}”`); const j = s.k.findIndex((k, j) => k === 2 && ant[j].length > 1);
      if (j >= 0){ const o = ant[j].slice(), mais = ps.cab.map((h, x) => x !== j && s.k[x] === 2 ? `${h}: ${s.c[x][0]}` : "").filter(Boolean);
        gp.push({q:`${gp.length ? "Agora junte" : "Comece por"} ${vdJunta(pend)}. O que fecha em “${ps.cab[j]}”?`, o, c:o.indexOf(s.c[j][0]), e:`${mais.length ? `Fecha também ${vdJunta(mais)}. ` : ""}${s.q > 1 ? `Ainda cabem ${s.q} arranjos.` : "Só sobra um arranjo."}`, v:i}); pend = []; }
      else { const x = ant.findIndex((c, x) => c.length - s.c[x].length === 1 && c.length > 2), fora = x >= 0 && ant[x].find(n => !s.c[x].includes(n));   // não fecha, mas risca um nome só: é o passo
        if (x >= 0){ gp.push({q:`${gp.length ? "Agora junte" : "Comece por"} ${vdJunta(pend)}. O que sai de “${ps.cab[x]}”?`, o:ant[x].slice(), c:ant[x].indexOf(fora), e:`Ainda não fecha nenhuma casa, mas risca. Cabem ${s.q} arranjos.`, v:i}); pend = []; } }
      ant = s.c; });
    return gp.length ? gp : null;
  }
  // ---------- que erro usa qual tipo ----------
  function gdFam(it){
    if (!it) return ""; const mt = gcFam(gcTipo(it)) || (k => GD_MAT[k] && !GD_FORA.test(it.regra || "") ? k : "")(/matem/i.test(it.disciplina || "") && !it.ger ? gdDoAss("Matemática", String(it.assunto || "")) : ""); if (mt) return mt; if (!/racioc|l[óo]gic/i.test(it.disciplina || it.disc || "")) return ""; const g = String(it.ger || "").split(":")[0]; if (/^(cd|ci|oc|rf|as|or|a4|mc)$/.test(g)) return g;
    const a = String(it.assunto || ""), r = [it.regra, it.gatilho].join(" ");
    if (/verdades?\b.*mentira/i.test(a)) return /cita[çc]|refer[êe]ncia/i.test(a) || /s[óo] se citar|s[óo] é verdadeira se citar/i.test(r) ? "ci" : it.ger === "vm:a" || /culpado/i.test(r) ? "vc" : /(s[óo]|apenas) (1|uma) (etiqueta |afirma[çc][ãa]o )?(é )?fals/i.test(r) ? "rf" : "";
    if (/argumenta/i.test(a) && /antecedente|consequente|v[áa]lid|premissa|p→q/i.test(r)) return /silogismo|todo a é b|“?algum”? é|conjuntos/i.test(r) && !/antecedente|consequente|p→q/i.test(r) ? "" : "cd";
    if (/associa|ordena[çc]/i.test(a) && !/condiciona|contagem/i.test(a)) return /\bmente|contradiz/i.test(r) ? "vc" : /circular|mesa/i.test(a + " " + r) ? "mc" : /andar|posi[çc]|rela[çc][õo]es de ordem/i.test(r) ? "a4" : /ordena[çc]/i.test(a) && !/associa/i.test(a) ? "or" : /estado|parentesco/i.test(r) ? "" : "as";
    return /equival/i.test(a) && /disjun|\bou\b/i.test(a) ? "oc" : "";
  }
  function gdQuestao(fam, it){ const r = {cfg:{alts:5, banca:it.banca || "VUNESP", conc:it.concurso || alvo()}}, slot = {disc:it.disciplina || "Raciocínio Lógico", assunto:it.assunto || "", inc:false}; let q = null; const M = GD_MAT[fam], mt = M && (M.includes(gcTipo(it)) ? gcTipo(it) : ""); for (let t = 0; t < 12 && !(q && q.gp); t++){ q = M ? siConta(r, slot, fam === "sq", `mat:${mt || vdUm(M)}`) : fam === "as" ? siAssoc(r, slot) : siVerdade(r, slot, fam); if (q && !q.gp && !M){ q.gp = gdDePs(q.ps); q.fim = "leia a resposta no quadro pronto."; } } if (q && !q.gp) return null; if (q){ q.local = true; q.check = Object.assign({}, q.check, {gabarito:q.gabarito}); } return q; }
  // "passos" quando o erro está travado; "so" no dia seguinte ao acerto com passos
  function gdModo(it, pratica){
    if (!gdFam(it) || it.dominada || GD_MAT[gdFam(it)] && !gcTipo(it)) return ""; const h = it.historico || [], n = errosSeguidos(it), u = h[h.length - 1];
    return pratica || n >= (/^(as|or|a4|mc)$/.test(gdFam(it)) || GD_MAT[gdFam(it)] ? 1 : 2) || n && (h.some(x => x.guiado) || h.filter(x => !x.acertou).length >= 4) ? "passos" : u && u.guiado && u.acertou ? "so" : "";
  }
  function gdEntra(r){
    if (r.revealed || r.mq || r.gd === "") return; const m = gdModo(r.it, r.pratica); if (!m){ r.gd = ""; return; }
    const q = gdQuestao(gdFam(r.it), r.it); if (!q){ r.gd = ""; return; } r.gd = m; r.mode = "espelho"; r.mq = q; r.gr = [];
  }
  // gr = respostas dadas até aqui (uma por passo). Devolve o painel; as alternativas só entram quando ele termina
  const gdFalta = (q, gr) => !!(q && q.gp && gr.length < q.gp.length);
  function gdHtml(q, gr){
    if (!q || !q.gp) return ""; const n = q.gp.length, i = gr.length, s = q.gp[i];
    const L = q.gp.slice(0, i).map((x, j) => { const ok = gr[j] === x.c; return `<li class="${ok ? "ok" : "no"}"><p>${esc(x.q)}</p><p><b>${ok ? "✓" : "✕"} ${esc(x.o[x.c])}</b>${ok ? "" : ` <s>${esc(x.o[gr[j]])}</s>`}</p><p class="gd-e">${esc(x.e)}</p>${x.v != null && j === i - 1 ? vpQuadro(q.ps, q.ps.l[x.v]) : ""}</li>`; }).join("");
    return `<div class="gd" role="group" aria-label="Resolver por passos"><div class="pm-cab"><span>${s ? "Monte antes de ver as alternativas" : q.conta ? "Falta a última conta" : "Resolução montada"}</span><span>${s ? `passo ${i + 1} de ${n}` : `${gr.filter((g, j) => g === q.gp[j].c).length} de ${n}`}</span></div>${L ? `<ol>${L}</ol>` : ""}${s ? `<p class="gd-q" tabindex="-1">${esc(s.q)}</p><div class="pm-op">${s.o.map((o, j) => `<button type="button" data-gd-o="${j}">${esc(o)}</button>`).join("")}</div>` : `<div class="pm-pq"><b>${q.conta ? "Para fechar:" : "Nas alternativas:"}</b> ${esc(q.fim)}</div>`}</div>`;
  }
  const gdFoco = raiz => { const p = document.querySelector(raiz + " .gd-q") || document.querySelector(raiz + " .gd .pm-pq"); if (!p) return; p.focus({preventScroll:true}); p.scrollIntoView({block:"center", behavior:"auto"}); };
  $("review").addEventListener("click", e => { const b = e.target.closest("[data-gd-o]"), r = reviewing; if (!b || !r || r.revealed || !gdFalta(r.mq, r.gr || [])) return; r.gr = r.gr.concat(+b.dataset.gdO); renderReview(); gdFoco("#review"); });
  // ---------- treino curto: 2 com passos, 3 sem ----------
  const gdMais = () => { const c = {}; items.filter(i => !i.dominada && !errArq(i)).forEach(i => { const f = gdFam(i); if (f) c[f] = (c[f] || 0) + 1 + (i.historico || []).filter(h => !h.acertou).length; }); return (Object.entries(c).sort((a, b) => b[1] - a[1])[0] || ["cd"])[0]; };
  function guiadoAbre(fam){ const f = GD_FAM[fam] ? fam : gdMais(), novo = () => gdQuestao(f, {}); folhaAbrir({tipo:"gui", fam:f, fila:[1, 1, 0, 0, 0].map(g => ({q:novo(), g})), total:5, pos:0, gr:[], p:null, ok:0}); }
  function gdRender(t, b){
    const p = folha, o = p.fila[p.pos]; t.textContent = "Por passos";
    const chips = `<details class="gd-tp"${o ? "" : " open"}><summary>Tipo: ${esc(GD_FAM[p.fam])}</summary>${[["Lógica", true], ["Matemática", false]].map(([g, l]) => `<h4>${g}</h4><div class="chips" role="group" aria-label="${g}">${Object.entries(GD_FAM).filter(([k]) => gdLog(k) === l).map(([k, n]) => `<button type="button" class="chip${k === p.fam ? " on" : ""}" aria-pressed="${k === p.fam}" data-guiado="${k}">${esc(n)}</button>`).join("")}</div>`).join("")}</details>`;
    if (!o){ const S = p.fila.filter(x => !x.g), c = S.filter(x => x.p === x.q.gabarito).length; b.innerHTML = `<div class="pm pm-fim"><strong>${c} de ${S.length} sem os passos</strong><p>${c === S.length ? "Este tipo saiu sozinho. Troque de tipo ou siga para a revisão." : "Faça mais uma rodada: os passos voltam nas duas primeiras."}</p><div class="row"><button type="button" class="btn primary" data-guiado="${p.fam}">Mais 5</button></div>${chips}</div>`; return; }
    const q = o.q, falta = o.g && gdFalta(q, p.gr), rev = p.p != null;
    b.innerHTML = `<div class="pm">${p.pos || p.gr.length || rev ? "" : chips}<div class="pm-cab"><span>${o.g ? "com passos" : "sem passos"}</span><span>${p.pos + 1} de ${p.fila.length}</span></div>${q.texto_base ? `<div class="textbase">${esc(q.texto_base).replace(/\n/g, "<br>")}</div>` : ""}<div class="stem">${esc(q.enunciado)}</div>${o.g ? gdHtml(q, p.gr) : ""}
      ${falta ? "" : `<div class="alts">${Object.keys(q.alternativas).map(l => `<button type="button" class="alt ${rev ? l === q.gabarito ? "right" : l === p.p ? "wrong" : "" : ""}" data-gd-a="${l}" ${rev ? "disabled" : ""}><span class="let">${l}</span><span class="abody"><span>${esc(q.alternativas[l])}</span>${rev && (l === q.gabarito || l === p.p) ? `<span class="acom">${esc(q.comentarios[l])}</span>` : ""}</span></button>`).join("")}</div>`}
      ${rev ? `<div class="verdict ${p.p === q.gabarito ? "ok" : "no"}" role="status">${p.p === q.gabarito ? "Acertou" : "Errou"}</div><div class="rule">${esc(q.regra)}</div>${o.g ? "" : vpHtml(q.ps, p.p !== q.gabarito)}<button type="button" class="btn big primary" data-gd-px>${p.pos + 1 < p.fila.length ? "Próxima" : "Ver resultado"}</button>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "gui") return; const z = e.target.closest("button"), o = p.fila[p.pos]; if (!z || !o) return; const d = z.dataset;
    if (d.gdO != null && o.g && gdFalta(o.q, p.gr)){ p.gr = p.gr.concat(+d.gdO); p.manter = true; folhaRender(); gdFoco("#sheet-body"); }
    else if (d.gdA && p.p == null){ p.p = o.p = d.gdA; if (o.p === o.q.gabarito) p.ok++; p.manter = true; folhaRender(); const v = document.querySelector("#sheet-body .verdict"); if (v) v.scrollIntoView({block:"center"}); }
    else if (d.gdPx != null){ p.pos++; p.gr = []; p.p = null; p.manter = false; folhaRender(); } });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-guiado]"); if (x){ e.preventDefault(); guiadoAbre(x.dataset.guiado); } });
  const gdLink = it => { const f = gdFam(it); return f ? `<button type="button" class="btn sm" data-guiado="${f}">Fazer 5 destas por passos</button>` : ""; };
  if (window.__SEED) window.__gd = {gdDoAss, GC_P, GD_MAT, gcTipo, gcFam, ctMat, ctSeq, ctMontar, gdDePs, VD_G, gdSorteia, gdFam, gdModo, gdQuestao, GD_FAM, r:() => reviewing, f:() => folha, items:() => items};   // só no teste
