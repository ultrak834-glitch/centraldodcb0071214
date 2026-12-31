  // 22/12/2026 (Central 5, 32ª rodada): os quatro formatos de Raciocínio Lógico que mais aparecem nos erros guardados e ainda não eram montados aqui.
  //   vl → proposições compostas com o valor lógico dado (16 valorações testadas); mc → mesa circular (24 arranjos);
  //   rf → cinco itens de anos diferentes e uma só afirmação falsa (120 ordens); a4 → pessoa × setor × andar (576 combinações).
  // Em todos, sobra uma única solução e só uma alternativa é verdadeira nela.
  const vdPrendem = (todas, pistas, min, max) => {   // escolhe pistas até sobrar uma solução e tira as que não fazem falta
    let resta = todas, usa = [];
    for (const x of pistas.map(x => [Math.random() * (x.p || 1), x]).sort((a, b) => b[0] - a[0]).map(x => x[1])){ if (resta.length === 1) break; const r = resta.filter(x.ok); if (r.length < resta.length){ usa.push(x); resta = r; } }
    if (resta.length !== 1) return null;
    for (let i = usa.length - 1; i >= 0; i--){ const l = usa.filter((_, j) => j !== i); if (todas.filter(s => l.every(x => x.ok(s))).length === 1) usa = l; }
    return usa.length < min || usa.length > max ? null : usa;
  };
  // ---------- valor lógico dado ----------
  const VL_AT = [["Aline é arquiteta", "Aline não é arquiteta"], ["Bruno é bibliotecário", "Bruno não é bibliotecário"], ["Carla é contadora", "Carla não é contadora"], ["Davi é dentista", "Davi não é dentista"], ["Elisa é economista", "Elisa não é economista"], ["Fábio é farmacêutico", "Fábio não é farmacêutico"], ["Gilda é geógrafa", "Gilda não é geógrafa"], ["Hugo é historiador", "Hugo não é historiador"]];
  const VL_OP = {e:["e", (p, q) => p && q], ou:["ou", (p, q) => p || q], se:["se", (p, q) => !p || q], sse:["sse", (p, q) => p === q]};
  function vlQuestao(nA){
    const todas = Array.from({length:16}, (_, k) => [0, 1, 2, 3].map(i => !!(k >> i & 1)));
    for (let t = 0; t < 80; t++){
      const A = vdSort(VL_AT).slice(0, 4), s = todas[Math.floor(Math.random() * 16)]; if (s.every(Boolean) || !s.some(Boolean)) continue;
      const v = (l, w) => w[l.i] !== l.n, tx = l => A[l.i][l.n ? 1 : 0], F = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j) for (const op in VL_OP) for (const n of [[0, 0], [0, 0], [0, 1], [1, 0]]){
        if (op !== "se" && i > j) continue; const a = {i, n:!!n[0]}, b = {i:j, n:!!n[1]};
        F.push({op, a, b, v:w => VL_OP[op][1](v(a, w), v(b, w)), t:op === "se" ? `se ${tx(a)}, então ${tx(b)}` : op === "sse" ? `${tx(a)} se, e somente se, ${tx(b)}` : `${tx(a)} ${op} ${tx(b)}`}); }
      const pist = F.map(f => { const x = f.v(s); return {f, x, p:f.a.n || f.b.n ? 0.6 : 1, ok:w => f.v(w) === x}; }), usa = vdPrendem(todas, pist, 3, 4); if (!usa || !usa.some(x => !x.x) || new Set(usa.map(x => x.f.op)).size < 2) continue;
      const jaT = new Set(usa.map(x => x.f.t)), cand = vdSort(F.filter(f => f.op !== "sse" && !jaT.has(f.t))), c = cand.find(f => f.v(s)), er = [], vistos = new Set();
      for (const f of cand){ const k = f.t; if (f.v(s) || vistos.has(k)) continue; vistos.add(k); if (er.filter(x => x.op === f.op).length >= 2) continue; er.push(f); if (er.length === nA - 1) break; }
      if (!c || er.length < nA - 1) continue;
      const sol = A.map((a, i) => `${a[0]}: ${s[i] ? "V" : "F"}`).join("; "), conta = f => `${v(f.a, s) ? "V" : "F"} ${ {e:"e", ou:"ou", se:"→"}[f.op]} ${v(f.b, s) ? "V" : "F"} = ${f.v(s) ? "V" : "F"}`;
      return {tb:`Observe as afirmações e o valor lógico de cada uma:\n${usa.map(x => `– ${vdCap(x.f.t)}: ${x.x ? "VERDADEIRA" : "FALSA"}.`).join("\n")}`, en:"A partir dessas informações, é verdadeira a afirmação", ce:a => `é verdadeira a afirmação “${a}”`, ger:"vl",
        ps:vpPistas(todas, usa.map(x => ({t:`${x.f.t}: ${x.x ? "VERDADEIRA" : "FALSA"}`, ok:x.ok})), w => w.map(x => x ? "V" : "F"), A.map(a => vdCap(a[0])), {uni:[2, 2, 2, 2], col:2}),
        alts:[c].concat(er).map(f => ({a:vdCap(f.t), ok:f === c, c:`${f === c ? "Certa" : "Errada"}: ${conta(f)}. Único caso possível: ${sol}.`})),
        rg:"Comece pela que só tem um caso: “e” verdadeira (V e V), “ou” falsa (F e F), “se…então” falsa (V → F). Leve esses valores às outras.", gt:"“Se…então” FALSA entrega tudo: a 1ª é V e a 2ª é F."};
    }
    return null;
  }
  // ---------- mesa circular ----------
  const mcPerms = orPerms.filter(p => p[0] === 0);   // a primeira pessoa fixa a mesa: girar não muda nada
  function mcQuestao(nA){
    for (let t = 0; t < 80; t++){
      const P = vdSort(VD_P).slice(0, 5), s = vdUm(mcPerms), dir = (q, a) => q.indexOf((q[a] + 1) % 5), esq = (q, a) => q.indexOf((q[a] + 4) % 5), viz = (q, a, b) => dir(q, a) === b || esq(q, a) === b, c = [];
      for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if (a !== b){
        if (dir(s, a) === b) c.push({p:0.8, t:`${P[b]} está imediatamente à direita de ${P[a]}`, ok:q => dir(q, a) === b}, {p:0.8, t:`${P[a]} está imediatamente à esquerda de ${P[b]}`, ok:q => dir(q, a) === b});
        if (a < b && !viz(s, a, b)) c.push({p:1, t:`${P[a]} e ${P[b]} não estão lado a lado`, ok:q => !viz(q, a, b)});
        if (a < b && viz(s, a, b)) c.push({p:0.7, t:`${P[a]} está ao lado de ${P[b]}`, ok:q => viz(q, a, b)});
      }
      const usa = vdPrendem(mcPerms, c, 2, 4); if (!usa) continue;
      const k = Math.floor(Math.random() * 5), ladoD = Math.random() < 0.5, certa = ladoD ? dir(s, k) : esq(s, k), jaDito = usa.some(x => x.t.includes(P[k]) && x.t.includes(P[certa]) && /imediatamente/.test(x.t)); if (jaDito) continue;
      let roda = [k]; while (roda.length < 5) roda.push(dir(s, roda[roda.length - 1])); const giro = roda.map(i => P[i]).join(" → ") + ` → ${P[k]}`, en = `Quem está imediatamente à ${ladoD ? "direita" : "esquerda"} de ${P[k]} é`;
      const outros = [0, 1, 2, 3, 4].filter(i => i !== certa && i !== k); if (nA > 5) return null;
      // cinco alternativas com quatro pessoas possíveis: a última é um par de vizinhos falso, no formato da banca
      const nega = nA - 1 > outros.length, L = [certa].concat(vdSort(outros)).slice(0, nega ? 4 : nA);
      const alts = nega ? null : L.map(i => ({a:P[i], ok:i === certa, c:`${i === certa ? "Certa" : "Errada"}. Seguindo sempre para a direita: ${giro}.`}));
      if (alts) return {tb:mcTexto(P, usa), en, ce:a => `quem está imediatamente à ${ladoD ? "direita" : "esquerda"} de ${P[k]} é ${a}`, ger:"mc", ps:mcPs(P, usa), alts, rg:MC_RG, gt:MC_GT};
      const pares = vdSort([0, 1, 2, 3, 4].flatMap(a => [0, 1, 2, 3, 4].filter(b => b !== a).flatMap(b => [{t:`${P[b]} está imediatamente à direita de ${P[a]}`, v:dir(s, a) === b, u:a * 5 + b}, {t:`${P[b]} está imediatamente à esquerda de ${P[a]}`, v:esq(s, a) === b, u:b * 5 + a}, {t:`${P[a]} e ${P[b]} estão lado a lado`, v:viz(s, a, b), u:100 + Math.min(a, b) * 5 + Math.max(a, b)}]))).filter(x => !usa.some(y => y.t === x.t));
      const ok = pares.find(x => x.v && !(x.u < 100 && usa.some(y => /imediatamente/.test(y.t) && y.t.includes(P[x.u % 5]) && y.t.includes(P[Math.floor(x.u / 5)])))), er = [], us = new Set(); for (const x of pares){ if (x.v || us.has(x.u)) continue; us.add(x.u); er.push(x); if (er.length === nA - 1) break; } if (!ok || er.length < nA - 1) continue;
      return {tb:mcTexto(P, usa), en:"Nessas condições, é correto afirmar que", ce:a => `é correto afirmar que ${a}`, ger:"mc", ps:mcPs(P, usa), alts:[ok].concat(er).map(x => ({a:x.t, ok:x === ok, c:`${x === ok ? "Certa" : "Errada"}. Seguindo sempre para a direita: ${giro}.`})), rg:MC_RG, gt:MC_GT};
    }
    return null;
  }
  const mcTexto = (P, usa) => `${vdJunta(P)} estão sentados ao redor de uma mesa circular com cinco lugares, todos voltados para o centro. Sabe-se que:\n${usa.map(x => `– ${x.t}.`).join("\n")}`;
  const mcPs = (P, usa) => vpPistas(mcPerms, usa, q => q.map((x, i) => [x, P[i]]).sort((a, b) => a[0] - b[0]).map(x => x[1]), [0, 1, 2, 3, 4].map(i => i ? `${i}º à direita` : "Fixe aqui"), {uni:[1, 4, 4, 4, 4], col:5, dica:"Girar a mesa não muda nada: fixe uma pessoa e siga sempre para a direita dela."});
  const MC_RG = "Mesa circular: fixe uma pessoa, desenhe os 5 lugares e escolha um sentido só para “direita”; encaixe primeiro os “imediatamente”.", MC_GT = "Com 5 lugares, cada pessoa tem 2 vizinhos e 2 não vizinhos: se A não está ao lado de B nem de C, os vizinhos de A são os outros dois.";
  // ---------- uma só afirmação falsa ----------
  const RF_CTX = [{s:"cinco garrafas de vinho, A, B, C, D e E,", o:"a garrafa", g:"a", v:"produzida"}, {s:"cinco processos, A, B, C, D e E,", o:"o processo", g:"o", v:"distribuído"}, {s:"cinco livros de registro, A, B, C, D e E,", o:"o livro", g:"o", v:"aberto"}];
  function rfQuestao(nA){
    const N = ["A", "B", "C", "D", "E"];
    for (let t = 0; t < 150; t++){
      const cx = vdUm(RF_CTX), pl = cx.v + "s", a0 = vdUm([1960, 1970, 1980]), Y = [0, 1, 2, 3, 4].map(i => a0 + i * 10), s = vdUm(orPerms), f = Math.floor(Math.random() * 5), nv = cx.g === "a" ? "nova" : "novo", at = cx.g === "a" ? "antiga" : "antigo";
      const afirma = (dono, q0, verd) => { const o = vdSort([0, 1, 2, 3, 4].filter(i => i !== dono)), l = [];
        o.forEach(b => { l.push({t:`${N[b]} é de ${Y[verd ? q0[b] : vdUm([0, 1, 2, 3, 4].filter(y => y !== q0[b]))]}`, k:"y", b}); });
        o.forEach(b => o.forEach(c => { if (b === c) return; const d = q0[b] - q0[c]; if (verd ? d > 0 : d < 0) l.push({t:`${N[b]} é mais ${nv} do que ${N[c]}`, k:"m", b, c}); if (verd ? d === 1 : d !== 1) l.push({t:`${N[b]} é 10 anos mais ${nv} do que ${N[c]}`, k:"d", b, c}); }));
        const x = vdUm(l.filter(z => z.k === vdUm(["y", "m", "m", "d"])).concat(l.slice(0, 1))); const y = x.k === "y" ? Y.indexOf(+x.t.slice(-4)) : 0;
        return Object.assign(x, {ok:q => x.k === "y" ? q[x.b] === y : x.k === "m" ? q[x.b] > q[x.c] : q[x.b] - q[x.c] === 1}); };
      const R = N.map((_, i) => afirma(i, s, i !== f)); if (new Set(R.map(x => x.t)).size < 5) continue;
      const sol = orPerms.filter(q => R.filter(x => !x.ok(q)).length === 1); if (sol.length !== 1) continue;
      const q = sol[0], falsa = R.findIndex(x => !x.ok(q)), k = vdUm([1, 2, 2, 3]), certa = q.indexOf(k), ordem = Y.map((y, i) => `${y} ${N[q.indexOf(i)]}`).join(", "), pfx = Math.random() < 0.6;
      const alv = pfx ? certa : falsa, L = [alv].concat(vdSort([0, 1, 2, 3, 4].filter(i => i !== alv)).slice(0, nA - 1));
      // v704: os passos usam o atalho da prova: as afirmações que não cabem juntas contêm a falsa (as outras quatro cabem)
      const bg = vpBriga(orPerms, R), et = l => vdJunta(l.map(i => N[i])), bi = bg && bg.map(x => R.indexOf(x)).sort(), cabe = l => orPerms.some(p => l.every(i => R[i].ok(p))), sub = m => { const o = []; for (let k = 1; k < 32; k++){ const l = [0, 1, 2, 3, 4].filter(i => k >> i & 1); if (l.length === m) o.push(l); } return o; };
      const outros = bi && bi.length < 4 ? vdSort(sub(bi.length).filter(cabe)).slice(0, 3) : [], op = vdSort([bi].concat(outros));
      const gp = outros.length < 2 ? null : [{q:"Quais etiquetas não podem ser todas verdadeiras ao mesmo tempo?", o:op.map(et), c:op.indexOf(bi), e:`${bi.map(i => `“${R[i].t}”`).join(" e ")} não cabem juntas. Como só há uma falsa, ela está aí, e as outras são verdadeiras.`},
        {q:"Tire uma delas por vez e tente montar a ordem com as outras quatro. Qual é a falsa?", o:bi.map(i => N[i]), c:bi.indexOf(falsa), e:`Sem a ${N[falsa]}, as outras quatro cabem: ${ordem}. Tirando qualquer outra, não cabem.`}];
      return {gp, fim:"use a ordem montada para responder o que o enunciado pede.", tb:`Há ${cx.s} ${pl} em ${vdJunta(Y.map(String))}, ${cx.g === "a" ? "uma" : "um"} em cada ano, não necessariamente nessa ordem. Cada etiqueta traz uma afirmação, e apenas uma das cinco é FALSA:\n${R.map((x, i) => `– Etiqueta ${N[i]}: ${x.t}.`).join("\n")}`,
        en:pfx ? `${vdCap(cx.o)} de ${Y[k]} é` : "A afirmação falsa está na etiqueta", ce:a => pfx ? `${cx.o} de ${Y[k]} é ${a}` : `a afirmação falsa está na etiqueta ${a}`, ger:"rf",
        ps:{m:"h", dica:"Suponha que cada etiqueta, uma por vez, seja a falsa. As outras quatro têm de caber juntas.", l:N.map((_, i) => i).sort((x, y) => (x === falsa) - (y === falsa)).map(i => { const b = i === falsa ? null : vpBriga(orPerms, R.filter((_, j) => j !== i)); return {t:`Se a falsa for a da etiqueta ${N[i]}:`, r:i === falsa ? `As outras quatro cabem: ${ordem}.` : `${b ? b.map(x => `“${x.t}”`).join(" e ") : "As outras quatro"} não cabem juntas.`, ok:i === falsa}; })},
        alts:L.map(i => ({a:N[i], ok:i === alv, c:`${i === alv ? "Certa" : "Errada"}. A falsa é a da etiqueta ${N[falsa]}; com as outras quatro verdadeiras, a ordem é ${ordem}.${i === alv ? "" : pfx ? ` ${N[i]} é de ${Y[q[i]]}.` : ` Se a falsa fosse a ${N[i]}, as outras quatro não caberiam em ordem nenhuma.`}`})),
        rg:"Uma só falsa: suponha que cada etiqueta, uma por vez, seja a falsa e tente montar a ordem com as outras quatro; só um caso fecha.", gt:"Duas afirmações que não podem ser verdadeiras juntas: a falsa é uma delas, e as outras três são certamente verdadeiras."};
    }
    return null;
  }
  // ---------- pessoa × setor × andar ----------
  const A4_S = ["Protocolo", "Cartório", "Arquivo", "Atendimento", "Distribuição", "Contadoria"], a4P = orPerms.filter(p => p[4] === 4).map(p => p.slice(0, 4)), a4T = a4P.flatMap(s => a4P.map(a => ({s, a})));
  function a4Questao(nA){
    for (let t = 0; t < 60; t++){
      const P = vdSort(VD_P).slice(0, 4), S = vdSort(A4_S).slice(0, 4), z = vdUm(a4T), and = i => `${i + 1}º andar`, c = [], quem = (q, j) => q.s.indexOf(j);   // s[pessoa] = setor; a[pessoa] = andar
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){
        c.push(z.s[i] === j ? {p:0.5, t:`${P[i]} trabalha no setor ${S[j]}`, ok:q => q.s[i] === j} : {p:0.9, t:`${P[i]} não trabalha no setor ${S[j]}`, ok:q => q.s[i] !== j});
        c.push(z.a[i] === j ? {p:0.5, t:`${P[i]} trabalha no ${and(j)}`, ok:q => q.a[i] === j} : {p:0.7, t:`${P[i]} não trabalha no ${and(j)}`, ok:q => q.a[i] !== j});
        c.push(z.a[quem(z, i)] === j ? {p:0.9, t:`o setor ${S[i]} fica no ${and(j)}`, ok:q => q.a[quem(q, i)] === j} : {p:0.6, t:`o setor ${S[i]} não fica no ${and(j)}`, ok:q => q.a[quem(q, i)] !== j});
        if (i !== j && z.a[i] === z.a[j] + 1) c.push({p:1, t:`${P[i]} trabalha no andar logo acima do de ${P[j]}`, ok:q => q.a[i] === q.a[j] + 1});
        if (z.s[i] !== j && z.a[i] > z.a[quem(z, j)]) c.push({p:0.9, t:`${P[i]} trabalha em um andar acima do setor ${S[j]}`, ok:q => q.a[i] > q.a[quem(q, j)]});
      }
      const usa = vdPrendem(a4T, c, 4, 6); if (!usa) continue;
      const af = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) af.push({t:`${P[i]} trabalha no setor ${S[j]}`, v:z.s[i] === j}, {t:`${P[i]} trabalha no ${and(j)}`, v:z.a[i] === j}, {t:`o setor ${S[i]} fica no ${and(j)}`, v:z.a[quem(z, i)] === j});
      const m = vdSort(af.filter(x => !usa.some(y => y.t === x.t || y.t === x.t.replace("trabalha", "não trabalha").replace("fica", "não fica")))), ok = m.find(x => x.v), er = m.filter(x => !x.v).slice(0, nA - 1); if (!ok || er.length < nA - 1) continue;
      const sol = P.map((p, i) => [z.a[i], `${and(z.a[i])}: ${p}, ${S[z.s[i]]}`]).sort((x, y) => x[0] - y[0]).map(x => x[1]).join("; ");
      return {tb:`${vdJunta(P)} trabalham em um fórum, cada pessoa em um setor diferente: ${vdJunta(S)}. Cada setor fica em um andar distinto, do 1º ao 4º. Sabe-se que:\n${usa.map(x => `– ${vdCap(x.t)}.`).join("\n")}`, en:"É correto afirmar que", ce:a => `é correto afirmar que ${a}`, ger:"a4",
        ps:vpPistas(a4T, usa, q => [3, 2, 1, 0].flatMap(j => { const i = q.a.indexOf(j); return [P[i], S[q.s[i]]]; }), [3, 2, 1, 0].flatMap(j => [`${j + 1}º, pessoa`, `${j + 1}º, setor`]), {uni:Array(8).fill(4), col:2}),
        alts:[ok].concat(er).map(x => ({a:x.t, ok:x === ok, c:`${x === ok ? "Certa" : "Errada"}. Única distribuição possível: ${sol}.`})),
        rg:"Três informações por pessoa: monte uma tabela com uma linha por andar e colunas pessoa e setor; preencha o que é fixo e elimine o resto.", gt:"Pista que liga setor a andar entra primeiro: ela prende a linha, e a pessoa sai por eliminação."};
    }
    return null;
  }
  Object.assign(VD_G, {vl:vlQuestao, mc:mcQuestao, rf:rfQuestao, a4:a4Questao});
  Object.assign(VD_DEF, {vl:"Estruturas lógicas: proposições, conectivos, negação e equivalência", mc:VD_DEF.or, rf:VD_DEF.or, a4:VD_DEF.or});
  // estruturas lógicas: 1 em 4 com o valor lógico dado; pedido só de negação ou de equivalência continua só nelas
  const siEstrut = (r, slot) => (!slot.assunto || /proposi|conectiv|estruturas|valor|tabela/i.test(slot.assunto)) && Math.random() < 0.25 && siVerdade(r, slot, "vl") || siLogica(r, slot);
