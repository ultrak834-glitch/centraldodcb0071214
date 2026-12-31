  // 22/12/2026 (Central 5, 6ª rodada): mais Raciocínio Lógico sem IA, com gabarito conferido por força bruta.
  //   vm:a → um culpado e só uma fala verdadeira (ou só uma falsa); vm:b → cada pessoa sempre diz a verdade ou sempre mente;
  //   or   → ordenação de 5 pessoas (120 ordens testadas, sobra uma); sg → silogismo (todas as combinações de grupos testadas);
  //   ar   → argumento com condicionais e um fato (todas as valorações testadas, sobra uma; a solução sai passo a passo).
  // A certa é a única alternativa verdadeira; o comentário de cada errada diz por que ela não se sustenta.
  const VM_ASS = /verdades?\b.*mentira|mentira|verdadeiro.*mentiroso/i, SG_ASS = /argumenta|silogis|infer[êe]ncia/i;
  const vdSort = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), vdUm = l => l[Math.floor(Math.random() * l.length)];
  const vdJunta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1], vdCap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const VD_P = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio", "Gilda", "Hugo", "Iara", "Jorge"];
  const VD_FATO = [["quebrou a impressora", "quem quebrou a impressora"], ["perdeu a chave do arquivo", "quem perdeu a chave do arquivo"], ["apagou a planilha", "quem apagou a planilha"], ["esqueceu a porta aberta", "quem esqueceu a porta aberta"], ["levou o guarda-chuva errado", "quem levou o guarda-chuva errado"]];
  // ---------- verdades e mentiras: um culpado, uma fala verdadeira (ou uma falsa) ----------
  function vmCulpado(n){
    for (let t = 0; t < 400; t++){
      const P = vdSort(VD_P).slice(0, n), fato = vdUm(VD_FATO), umaV = Math.random() < 0.6;
      const falas = P.map((p, i) => { const o = vdUm(P.map((_, j) => j).filter(j => j !== i)), k = Math.random();
        return k < 0.35 ? {t:"Não fui eu", v:c => c !== i} : k < 0.7 ? {t:`Foi ${P[o]}`, v:c => c === o} : {t:`Não foi ${P[o]}`, v:c => c !== o}; });
      const verd = c => falas.map((f, i) => f.v(c) ? i : -1).filter(i => i >= 0), alvo = umaV ? 1 : n - 1, sol = P.map((_, c) => c).filter(c => verd(c).length === alvo);
      if (sol.length !== 1 || new Set(falas.map(f => f.t)).size < Math.min(3, n)) continue;
      const frase = c => { const v = verd(c); return v.length === n ? "todas as falas seriam verdadeiras" : !v.length ? "nenhuma fala seria verdadeira" : v.length === 1 ? `só a fala de ${P[v[0]]} é verdadeira` : `seriam verdadeiras as falas de ${vdJunta(v.map(i => P[i]))} (${v.length})`; };
      const mente = P[P.map((_, i) => i).find(i => !falas[i].v(sol[0]))];
      return {tb:`${vdCap(["duas", "três", "quatro", "cinco"][n - 2])} pessoas foram ouvidas para saber ${fato[1]}. Só uma delas fez isso, e ${umaV ? "apenas uma das falas é verdadeira" : "apenas uma das falas é falsa"}:\n${P.map((p, i) => `– ${p}: “${falas[i].t}.”`).join("\n")}`,
        en:`Nessas condições, quem ${fato[0]} foi`, ce:a => `quem ${fato[0]} foi ${a}`, ger:"vm:a",
        ps:{m:"h", dica:`Suponha um culpado por vez e conte as falas verdadeiras. O enunciado quer ${umaV ? "1 verdadeira" : `${n - 1} verdadeiras e 1 falsa`}.`, l:P.map((p, c) => ({t:`Se foi ${p}:`, r:`${falas.map((f, i) => `${P[i]} ${f.v(c) ? "V" : "F"}`).join(", ")}. ${verd(c).length} verdadeira${verd(c).length === 1 ? "" : "s"}: ${c === sol[0] ? "bate com o enunciado." : "não serve."}`, ok:c === sol[0]}))},
        alts:P.map((p, c) => ({a:p, ok:c === sol[0], c:c === sol[0] ? `Certa: se foi ${p}, ${umaV ? frase(c) : `só a fala de ${mente} é falsa`}, como manda o enunciado.` : `Errada: se fosse ${p}, ${frase(c)}, e o enunciado exige ${umaV ? "exatamente 1" : `exatamente ${n - 1}`}.`})),
        rg:"Verdades e mentiras: suponha um culpado por vez e conte quantas falas ficam verdadeiras; serve o que bate com o enunciado.", gt:"“Apenas uma fala é verdadeira/falsa” → teste cada nome; duas falas que se contradizem têm sempre uma V e uma F."};
    }
    return null;
  }
  // ---------- verdades e mentiras: quem sempre diz a verdade e quem sempre mente ----------
  function vmTipos(nA){
    for (let t = 0; t < 400; t++){
      const P = vdSort(VD_P).slice(0, 3), todos = [0, 1, 2, 3, 4, 5, 6, 7], bit = (m, i) => m >> i & 1;
      const falas = [0, 1, 2].map(i => { const [o, u] = vdSort([0, 1, 2].filter(j => j !== i)), k = Math.random();
        return k < 0.4 ? {t:`${P[o]} mente`, v:m => !bit(m, o)} : k < 0.6 ? {t:`${P[o]} diz a verdade`, v:m => !!bit(m, o)} : k < 0.8 ? {t:`${P[Math.min(o, u)]} e ${P[Math.max(o, u)]} mentem`, v:m => !bit(m, o) && !bit(m, u)} : {t:`${P[Math.min(o, u)]} e ${P[Math.max(o, u)]} são do mesmo tipo`, v:m => bit(m, o) === bit(m, u)}; });
      const quebra = m => [0, 1, 2].filter(i => falas[i].v(m) !== !!bit(m, i)), sol = todos.filter(m => !quebra(m).length);
      if (sol.length !== 1 || sol[0] === 7) continue;
      const nome = m => { const l = [0, 1, 2].filter(i => bit(m, i)).map(i => P[i]); return !l.length ? "nenhuma das três pessoas" : l.length === 3 ? "as três pessoas" : l.length === 1 ? `apenas ${l[0]}` : `apenas ${vdJunta(l)}`; };
      const porque = m => { const i = quebra(m)[0], v = bit(m, i); return `${P[i]} ${v ? "diria a verdade, mas a sua fala" : "mentiria, mas a sua fala"} (“${falas[i].t}”) seria ${v ? "falsa" : "verdadeira"}`; };
      return {tb:`Em um grupo, cada pessoa sempre diz a verdade ou sempre mente. Três delas disseram:\n${P.map((p, i) => `– ${p}: “${falas[i].t}.”`).join("\n")}`,
        en:"É correto concluir que diz a verdade", ce:a => `é correto concluir que quem diz a verdade: ${a}`, ger:"vm:b",
        ps:{m:"h", dica:"Quem diz a verdade só pode ter fala verdadeira; quem mente, só fala falsa. Teste cada combinação.", l:todos.slice().sort((x, y) => (x === sol[0]) - (y === sol[0])).map(m => ({t:`Diz${m === 7 || (m & (m - 1)) ? "em" : ""} a verdade: ${m ? vdJunta([0, 1, 2].filter(i => bit(m, i)).map(i => P[i])) : "ninguém"}.`, r:m === sol[0] ? "Nenhuma fala briga com o tipo de quem falou: é esta." : `${porque(m)}. Contradição.`, ok:m === sol[0]}))},
        alts:[sol[0]].concat(vdSort(todos.filter(m => m !== sol[0])).slice(0, nA - 1)).map(m => ({a:nome(m), ok:m === sol[0], c:m === sol[0] ? `Certa: é a única hipótese em que toda fala de quem diz a verdade é verdadeira e toda fala de quem mente é falsa.` : `Errada: nessa hipótese, ${porque(m)}. Contradição.`})),
        rg:"Quem sempre diz a verdade só faz fala verdadeira; quem sempre mente só faz fala falsa. Suponha V para uma pessoa e siga as falas; deu contradição, ela mente.", gt:"“X mente” dito por Y → X e Y são de tipos opostos: exatamente um dos dois diz a verdade."};
    }
    return null;
  }
  // ---------- ordenação ----------
  const OR_CTX = [{ab:"participaram de uma corrida e não houve empate", ver:"chegou", pos:["em primeiro lugar", "em segundo lugar", "em terceiro lugar", "em quarto lugar", "em quinto lugar"]},
    {ab:"foram atendidos em um cartório, um de cada vez", ver:"atendimento", pos:[]}];
  const orPerms = (() => { const r = []; const f = (l, s) => { if (!s.length) r.push(l); s.forEach((x, i) => f(l.concat(x), s.slice(0, i).concat(s.slice(i + 1)))); }; f([], [0, 1, 2, 3, 4]); return r; })();   // perm[pessoa] = posição
  function orQuestao(nA){
    const n = 5;
    for (let t = 0; t < 60; t++){
      const P = vdSort(VD_P).slice(0, n), cx = vdUm(OR_CTX), s = vdUm(orPerms), cor = cx.ver === "chegou", c = [];
      for (let a = 0; a < n; a++){
        [0, 4].forEach(x => { if (s[a] !== x) c.push({p:0.5, t:cor ? `${P[a]} não chegou ${cx.pos[x]}` : `${P[a]} não teve o ${x ? "último" : "primeiro"} atendimento`, ok:q => q[a] !== x}); });
        for (let b = 0; b < n; b++) if (a !== b){
          if (s[a] < s[b]) c.push({p:1, t:cor ? `${P[a]} chegou antes de ${P[b]}` : `o atendimento de ${P[a]} foi antes do de ${P[b]}`, ok:q => q[a] < q[b]});
          if (s[a] === s[b] + 1) c.push({p:1, t:cor ? `${P[a]} chegou imediatamente depois de ${P[b]}` : `o atendimento de ${P[a]} foi imediatamente depois do de ${P[b]}`, ok:q => q[a] === q[b] + 1});
          if (s[a] === s[b] + 2) c.push({p:0.9, t:cor ? `entre ${P[b]} e ${P[a]} chegou exatamente uma pessoa` : `entre os atendimentos de ${P[b]} e ${P[a]} houve exatamente um`, ok:q => Math.abs(q[a] - q[b]) === 2});
        }
      }
      const vale = l => orPerms.filter(q => l.every(x => x.ok(q))), usa = []; let resta = orPerms;
      for (const x of c.map(x => [Math.random() * x.p, x]).sort((a, b) => b[0] - a[0]).map(x => x[1])){ if (resta.length === 1) break; const r = resta.filter(x.ok); if (r.length < resta.length){ usa.push(x); resta = r; } }
      if (resta.length !== 1) continue;
      for (let i = usa.length - 1; i >= 0; i--) if (vale(usa.filter((_, j) => j !== i)).length === 1) usa.splice(i, 1);
      if (usa.length < 3 || usa.length > 5) continue;
      const k = vdUm([1, 2, 2, 3]), certa = s.indexOf(k), ordem = s.map((x, i) => [x, P[i]]).sort((a, b) => a[0] - b[0]).map((x, i) => `${i + 1}º ${x[1]}`).join(", ");
      const alts = [certa].concat(vdSort([0, 1, 2, 3, 4].filter(i => i !== certa)).slice(0, nA - 1));
      return {tb:`${vdJunta(P)} ${cx.ab}. Sabe-se que:\n${usa.map(x => `– ${vdCap(x.t)}.`).join("\n")}`, en:cor ? `Quem chegou ${cx.pos[k]} foi` : `O ${["primeiro", "segundo", "terceiro", "quarto", "quinto"][k]} atendimento foi o de`, ce:a => cor ? `quem chegou ${cx.pos[k]} foi ${a}` : `o ${["primeiro", "segundo", "terceiro", "quarto", "quinto"][k]} atendimento foi o de ${a}`, ger:"or",
        ps:vpPistas(orPerms, usa, q => q.map((x, i) => [x, P[i]]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ["1º", "2º", "3º", "4º", "5º"], {uni:[5, 5, 5, 5, 5], col:5}),
        alts:alts.map(i => ({a:P[i], ok:i === certa, c:i === certa ? `Certa. Única ordem possível: ${ordem}.` : `Errada: na única ordem possível (${ordem}), ${P[i]} fica em ${s[i] + 1}º.`})),
        rg:"Ordenação: desenhe 5 lugares, encaixe primeiro as pistas de posição colada (“imediatamente”) e depois as de “antes/depois”.", gt:"“Imediatamente depois” cola o par; “antes de” só dá a ordem, sem dizer quantos há no meio."};
    }
    return null;
  }
  // ---------- silogismo ----------
  const SG_T = [["escrevente", "leitor", "músico"], ["atleta", "nadador", "médico"], ["professor", "poeta", "pesquisador"], ["analista", "ciclista", "vegetariano"], ["advogado", "escritor", "enxadrista"], ["vizinho de Ana", "torcedor", "pintor"]];
  // modelo = máscara de 8 bits: quais combinações de pertencer (ou não) aos três grupos têm alguém
  const sgV = (f, m) => { let tem = false; for (let z = 0; z < 8; z++) if (m >> z & 1 && z >> f.x & 1 && ((z >> f.y & 1) === (f.k === "T" || f.k === "O" ? 0 : 1))) { tem = true; break; } return f.k === "T" || f.k === "N" ? !tem : tem; };
  const sgCheio = m => [0, 1, 2].every(g => { for (let z = 0; z < 8; z++) if (m >> z & 1 && z >> g & 1) return true; return false; });   // os três grupos têm alguém
  // resolução: com "algum", segue-se uma pessoa X pelos grupos; sem "algum", os grupos entram um dentro do outro ou se separam
  function sgPassos(prem, T, tx, c){
    const s = prem.find(p => p.k === "S"), o = prem.find(p => p !== s), fim = {t:`Conclusão: ${tx(c).charAt(0).toLowerCase() + tx(c).slice(1)}.`, r:""};
    if (s){ const z = [s.x, s.y].find(i => i === o.x || (o.k === "N" && i === o.y)); if (z == null) return null; const w = z === o.x ? o.y : o.x, a = s.x === z ? s.y : s.x;
      return {m:"s", l:[{t:`${tx(s)}: chame essa pessoa de X.`, r:`X é ${T[a]} e também é ${T[z]}.`}, {t:`${tx(o)}.`, r:`X é ${T[z]}, então X ${o.k === "N" ? "não " : ""}é ${T[w]}.`}, Object.assign(fim, {r:`X é ${T[a]} e ${o.k === "N" ? "não é" : "é"} ${T[w]}. Isso vale para X, não para todos.`})]}; }
    return {m:"s", l:prem.slice().sort((a, b) => (a.k === "N") - (b.k === "N")).map(p => ({t:`${tx(p)}.`, r:p.k === "T" ? `Desenhe o grupo ${T[p.x]} dentro do grupo ${T[p.y]}.` : `Desenhe ${T[p.x]} e ${T[p.y]} separados, sem ponto em comum.`})).concat(Object.assign(fim, {r:c.k === "N" ? "Quem está dentro de um grupo separado fica separado também." : "O grupo de dentro fica todo no maior; o contrário não vale."}))};
  }
  function sgQuestao(nA){
    for (let t = 0; t < 60; t++){
      const T = vdSort(vdUm(SG_T)), tx = f => ({T:`Todo ${T[f.x]} é ${T[f.y]}`, N:`Nenhum ${T[f.x]} é ${T[f.y]}`, S:`Algum ${T[f.x]} é ${T[f.y]}`, O:`Algum ${T[f.x]} não é ${T[f.y]}`})[f.k];
      const vira = (k, x, y) => Math.random() < 0.5 ? {k, x, y} : {k, x:y, y:x}, prem = [vira(vdUm(["T", "T", "S", "N"]), 0, 1), vira(vdUm(["T", "T", "N", "S"]), 1, 2)], sim = f => f.k === "N" || f.k === "S";
      const ms = []; for (let m = 0; m < 256; m++) if (prem.every(p => sgV(p, m))) ms.push(m); const cheios = ms.filter(sgCheio); if (!cheios.length) continue;
      const conc = []; for (const k of ["T", "N", "S", "O"]) for (const [x, y] of [[0, 2], [2, 0], [0, 1], [1, 0], [1, 2], [2, 1]]){ const f = {k, x, y}; if (sim(f) && x > y) continue;
        if (prem.some(p => p.k === k && ((p.x === x && p.y === y) || (sim(p) && p.x === y && p.y === x)))) continue; conc.push(f); }
      // a certa vale sempre, mesmo com grupo vazio, e liga os dois grupos que não apareceram juntos; a errada falha mesmo com os três grupos com gente
      const boas = conc.filter(f => Math.abs(f.x - f.y) === 2 && ms.every(m => sgV(f, m))), ruins = conc.filter(f => cheios.some(m => !sgV(f, m)));
      if (!boas.length || ruins.length < nA - 1) continue;
      const certa = vdUm(boas), er = ruins.map(f => [(Math.abs(f.x - f.y) === 2 ? 0 : 1) + Math.random() * 1.2, f]).sort((a, b) => a[0] - b[0]).slice(0, nA - 1).map(x => x[1]);
      const min = x => x.charAt(0).toLowerCase() + x.slice(1), cm = f => { const nunca = cheios.every(m => !sgV(f, m)), [x, y] = [T[f.x], T[f.y]]; return nunca ? `Errada: contradiz as premissas; ${f.k === "T" ? `há ${x} que não é ${y}` : f.k === "N" ? `há ${x} que é ${y}` : f.k === "S" ? `nenhum ${x} é ${y}` : `todo ${x} é ${y}`}.`
        : `Errada: não decorre das premissas; elas permitem que ${f.k === "T" ? `algum ${x} não seja ${y}` : f.k === "N" ? `algum ${x} seja ${y}` : f.k === "S" ? `nenhum ${x} seja ${y}` : `todo ${x} seja ${y}`}.`; };
      return {tb:`Considere verdadeiras as afirmações:\n${prem.map(p => `– ${tx(p)}.`).join("\n")}`, en:"A partir dessas afirmações, é correto concluir que", ce:a => `é correto concluir que ${a}`, ger:"sg",
        ps:sgPassos(prem, T, tx, certa),
        alts:[{a:min(tx(certa)), ok:true, c:"Certa: vale em todas as situações em que as duas premissas são verdadeiras."}].concat(er.map(f => ({a:min(tx(f)), ok:false, c:cm(f)}))),
        rg:"Silogismo: desenhe os conjuntos. “Todo A é B” põe A dentro de B; “algum” é só interseção; “nenhum” separa os dois.", gt:"“Todo A é B” NÃO dá “todo B é A”; conclusão com “todo” ou “nenhum” não sai de premissa com “algum”."};
    }
    return null;
  }
  // ---------- argumento com condicionais ----------
  const AR_AT = [["Ana estuda", "Ana não estuda"], ["Bruno viaja", "Bruno não viaja"], ["Carla trabalha", "Carla não trabalha"], ["Diego corre", "Diego não corre"], ["Elisa canta", "Elisa não canta"], ["Fábio cozinha", "Fábio não cozinha"], ["o trem atrasa", "o trem não atrasa"], ["a loja abre", "a loja não abre"]];
  function arQuestao(nA){
    for (let t = 0; t < 200; t++){
      const A = vdSort(AR_AT).slice(0, 4), tx = (i, v) => A[i][v ? 0 : 1], val = (m, i, v) => (m >> i & 1) === v, r01 = () => Math.random() < 0.5 ? 1 : 0;
      const pr = [[0, 1], [1, 2], [2, 3]].map(([a, b]) => { const va = r01(), vb = r01(), ou = Math.random() < 0.3; return ou ? {a, b, va, vb, ou, t:`${vdCap(tx(a, va))} ou ${tx(b, vb)}`, v:m => val(m, a, va) || val(m, b, vb)} : {a, b, va, vb, ou, t:`Se ${tx(a, va)}, então ${tx(b, vb)}`, v:m => !val(m, a, va) || val(m, b, vb)}; });
      const fi = Math.random() < 0.5 ? 3 : 0, fv = r01(), ms = [...Array(16).keys()].filter(m => val(m, fi, fv) && pr.every(p => p.v(m)));
      if (ms.length !== 1 || pr.every(p => p.ou)) continue;
      const S = ms[0], sabe = {[fi]:fv}, passos = [];
      for (let g = 0; g < 4; g++) for (const p of pr){   // propagação: cada passo usa uma premissa só
        const ka = p.a in sabe, kb = p.b in sabe; if (ka === kb) continue;
        if (ka && (p.ou ? sabe[p.a] !== p.va : sabe[p.a] === p.va)){ sabe[p.b] = p.vb; passos.push(`${tx(p.b, p.vb)} (${p.ou ? "no “ou”, a outra parte é falsa" : "o antecedente é verdadeiro"})`); }
        else if (kb && sabe[p.b] !== p.vb){ const v = p.ou ? p.va : 1 - p.va; sabe[p.a] = v; passos.push(`${tx(p.a, v)} (${p.ou ? "no “ou”, a outra parte é falsa" : "o consequente é falso: nega-se o antecedente"})`); }
      }
      if (Object.keys(sabe).length !== 4) continue;
      const pares = []; for (const [a, b] of [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]) for (const va of [0, 1]) for (const vb of [0, 1]) pares.push({t:`${tx(a, va)} e ${tx(b, vb)}`, ok:val(S, a, va) && val(S, b, vb), er:[[a, va], [b, vb]].filter(([i, v]) => !val(S, i, v)).map(([i, v]) => tx(i, 1 - v)), fato:a === fi || b === fi});
      const certa = vdUm(pares.filter(p => p.ok && !p.fato)); if (!certa) continue;
      const res = `${vdCap(tx(fi, fv))} (fato) → ${passos.join(" → ")}`;
      return {tb:`Considere verdadeiras as afirmações:\n${pr.map(p => `– ${p.t}.`).join("\n")}\n– ${vdCap(tx(fi, fv))}.`, en:"A partir dessas afirmações, é correto concluir que", ce:a => `é correto concluir que ${a}`, ger:"ar",
        ps:{m:"s", l:[{t:`${vdCap(tx(fi, fv))}.`, r:"É o fato: comece por ele."}].concat(passos.map(x => { const y = /^(.*?) \((.*)\)$/.exec(x); return {t:`Logo, ${y[1]}.`, r:vdCap(y[2]) + "."}; }))},
        alts:[{a:certa.t, ok:true, c:`Certa. ${res}.`}].concat(vdSort(pares.filter(p => !p.ok)).slice(0, nA - 1).map(p => ({a:p.t, ok:false, c:`Errada: das premissas sai que ${p.er.join(" e ")}.`}))),
        rg:"Comece pelo fato isolado. Se p, então q: p verdadeiro obriga q; q falso obriga ~p. No “ou”, uma parte falsa obriga a outra.", gt:"“Se p, então q” com p falso ou com q verdadeiro não conclui nada: procure outra premissa."};
    }
    return null;
  }
  const VD_G = {"vm:a":n => vmCulpado(n), "vm:b":n => vmTipos(n), or:n => orQuestao(n), sg:n => sgQuestao(n), ar:n => arQuestao(n)};
  const VD_DEF = {vm:"Verdades e mentiras", or:"Relações arbitrárias: associação e ordenação de pessoas, lugares e eventos", sg:"Lógica de argumentação", ar:"Lógica de argumentação"};
  const vdTipo = t => t === "vm" ? (x => x < 0.4 ? "vm:a" : x < 0.65 ? "vm:b" : "ci")(Math.random()) : t;
  function siVerdade(r, slot, t){
    const L = LETTERS.slice(0, r.cfg.alts), g = gdSorteia(() => (VD_G[vdTipo(t)] || (() => null))(L.length)); if (!g || g.alts.length !== L.length) return null;
    const alts = vdSort(g.alts), gab = L[alts.findIndex(x => x.ok)], k = g.ger.split(":")[0], a = String(slot.assunto || ""), ass = k === "vm" || k === "ci" ? VM_ASS.test(a) : /^(or|mc|rf|a4)$/.test(k) ? AS_ASS.test(a) || (k === "rf" && VM_ASS.test(a)) : k === "vl" ? LG_ASS.test(a) : SG_ASS.test(a) || QT_ASS.test(a);
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, logica:true, ger:g.ger,
      disc:slot.disc, banca:r.cfg.banca, assunto:ass ? a : VD_DEF[k], pedido:a, inc:!a, texto_base:g.tb, enunciado:g.en, alternativas:Object.fromEntries(alts.map((x, i) => [L[i], x.a + "."])), gabarito:gab,
      comentarios:Object.fromEntries(alts.map((x, i) => [L[i], x.c])), regra:g.rg, gatilho:g.gt, ps:g.ps || null, gp:g.gp || null, fim:g.fim || "", fonte:"Conferida pela Central em todos os casos possíveis", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  // o assunto "relações arbitrárias" cobre associação, ordenação e verdades e mentiras; "argumentação" e "diagramas", silogismo e condicionais
  const siArbit = (r, slot) => { const x = Math.random(); return x < 0.16 ? siAssoc(r, slot) : siVerdade(r, slot, x < 0.36 ? "a4" : x < 0.54 ? "or" : x < 0.68 ? "mc" : x < 0.84 ? "rf" : "vm"); };
  const siArgum = (r, slot) => { const x = Math.random(), a = slot.assunto || ""; if (/diagrama|conjunto/i.test(a) && Math.random() < 0.4) return siConta(r, slot, "cj"); return SG_ASS.test(a) ? siVerdade(r, slot, x < 0.35 ? "cd" : x < 0.7 ? "ar" : "sg") : x < 0.5 ? siQuant(r, slot) : siVerdade(r, slot, "sg"); };
  function siVerdadeCE(o, a, n, tipos){
    const out = [];
    for (let k = 0; k < n; k++){ const g = VD_G[vdTipo(tipos[k % tipos.length])](5); if (!g) continue; const certo = Math.random() < 0.45, alt = vdUm(g.alts.filter(x => x.ok === certo)), c = g.alts.find(x => x.ok), kk = g.ger.split(":")[0];
      out.push({disc:a.disc, tema:a.tema || VD_DEF[kk], af:`${g.tb.replace(/\n– /g, " ").replace(/\n/g, " ")} Então, ${g.ce(alt.a)}.`, gab:certo ? "C" : "E", just:certo ? alt.c.replace(/^Certa/, "Certo") : `${alt.c.replace(/^Errada/, "Errado")} Correto: ${c.a}.`,
        regra:g.rg, fonte:"Conferida pela Central em todos os casos possíveis", resp:null, check:{gab:certo ? "C" : "E", semIa:true}, saved:false, base:null, ctxLei:"", semIa:true}); }
    return out;
  }
