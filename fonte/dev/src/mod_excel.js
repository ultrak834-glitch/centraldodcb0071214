  // 10/12/2026 (v232): Excel sem IA — "valor retornado pela fórmula" (Excel: células, fórmulas e funções = 18,3% de Informática no
  // TJ-SP). A planilha é sorteada e a Central calcula a fórmula; as erradas são as armadilhas da banca (";" no lugar de ":", intervalo
  // a mais ou a menos, MAIOR × MENOR, CONT.SE × SOMASE, precedência), cada uma com a conta que dá aquele número.
  const XL_ASS = /excel|planilha|f[óo]rmula|fun[çc][õo]es|c[ée]lula/i;
  const xlN = v => Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100).replace(".", ",");
  function xlPlan(){
    const v = {}, us = new Set();
    for (const c of ["A", "B"]) for (let i = 1; i <= 4; i++){ let x; do { x = 1 + Math.floor(Math.random() * 15); } while (us.has(x)); us.add(x); v[c + i] = x; }
    return v;
  }
  const xlR = (v, c, i, j) => Array.from({length:j - i + 1}, (_, k) => v[c + (i + k)]);
  const xlSoma = a => a.reduce((s, x) => s + x, 0);
  function xlModelos(v){
    const all = Object.values(v), srt = all.slice().sort((a, b) => b - a), M = [];
    const i = 1 + Math.floor(Math.random() * 2), j = i + 2, c = Math.random() < 0.5 ? "A" : "B", o = c === "A" ? "B" : "A", k = 2 + Math.floor(Math.random() * 2), lim = srt[3 + Math.floor(Math.random() * 2)];
    M.push({f:`=SOMA(${c}${i}:${c}${j})`, r:xlSoma(xlR(v, c, i, j)), rg:"SOMA(X:Y) soma todo o intervalo; “:” = até, “;” = e (só as citadas).", gt:"“:” pega o intervalo inteiro; “;” só as células citadas.",
      t:[[`=SOMA(${c}${i};${c}${j})`, v[c + i] + v[c + j], `leu “;” (só ${c}${i} e ${c}${j}) no lugar de “:”`], [`=SOMA(${c}${i}:${c}${j + 1})`, xlSoma(xlR(v, c, i, j + 1)), `somou até ${c}${j + 1}`], [`=SOMA(${c}${i + 1}:${c}${j})`, xlSoma(xlR(v, c, i + 1, j)), `começou em ${c}${i + 1}`]]});
    M.push({f:`=SOMA(${c}${i}:${c}${j};${o}1)`, r:xlSoma(xlR(v, c, i, j)) + v[o + "1"], rg:"Argumentos separados por “;” se somam: intervalo + célula avulsa.", gt:"“;” acrescenta; “:” estende.",
      t:[[`=SOMA(${c}${i};${c}${j};${o}1)`, v[c + i] + v[c + j] + v[o + "1"], `tratou ${c}${i}:${c}${j} como só as duas pontas`], [`=SOMA(${c}${i}:${c}${j})`, xlSoma(xlR(v, c, i, j)), `esqueceu ${o}1`], [`=SOMA(${c}${i}:${c}${j})*2`, xlSoma(xlR(v, c, i, j)) * 2, "dobrou a soma"]]});
    const md = xlR(v, c, 1, 4), mv = xlSoma(md) / 4;
    M.push({f:`=MÉDIA(${c}1:${c}4)`, r:mv, rg:"MÉDIA = soma do intervalo ÷ nº de células com número.", gt:"MÉDIA divide pela quantidade, não devolve a soma.",
      t:[[`=SOMA(${c}1:${c}4)`, xlSoma(md), "devolveu a soma, sem dividir"], [`=MÉDIA(${c}1;${c}4)`, (v[c + "1"] + v[c + "4"]) / 2, `fez a média só de ${c}1 e ${c}4`], [`=MÉDIA(${c}1:${c}3)`, xlSoma(xlR(v, c, 1, 3)) / 3, "parou em " + c + "3"]]});
    M.push({f:`=MAIOR(A1:B4;${k})`, r:srt[k - 1], rg:`MAIOR(intervalo;k) = k-ésimo maior valor; MENOR(intervalo;k) = k-ésimo menor.`, gt:"MAIOR/MENOR com k: conte a posição na lista ordenada.",
      t:[[`=MENOR(A1:B4;${k})`, srt[srt.length - k], "trocou MAIOR por MENOR"], [`=MÁXIMO(A1:B4)`, srt[0], "devolveu o maior de todos, como MÁXIMO"], [`=MAIOR(A1:B4;${k + 1})`, srt[k], `contou a posição ${k + 1}`]]});
    const cs = all.filter(x => x > lim).length;
    M.push({f:`=CONT.SE(A1:B4;">${lim}")`, r:cs, rg:"CONT.SE conta as células que atendem ao critério; SOMASE soma os valores delas.", gt:"CONT = quantas; SOMA = quanto. “>” não inclui o próprio valor.",
      t:[[`=CONT.SE(A1:B4;">=${lim}")`, all.filter(x => x >= lim).length, `incluiu o próprio ${lim}`], [`=SOMASE(A1:B4;">${lim}")`, xlSoma(all.filter(x => x > lim)), "somou os valores, como SOMASE"], [`=CONT.SE(A1:B4;"<${lim}")`, all.filter(x => x < lim).length, "inverteu o sinal"]]});
    M.push({f:`=SOMASE(A1:B4;">${lim}")`, r:xlSoma(all.filter(x => x > lim)), rg:"SOMASE(intervalo;critério) soma só os valores que atendem ao critério.", gt:"SOMASE devolve soma; CONT.SE devolve quantidade.",
      t:[[`=CONT.SE(A1:B4;">${lim}")`, cs, "contou em vez de somar, como CONT.SE"], [`=SOMASE(A1:B4;">=${lim}")`, xlSoma(all.filter(x => x >= lim)), `incluiu o próprio ${lim}`], [`=SOMA(A1:B4)`, xlSoma(all), "somou tudo, sem critério"]]});
    const a = c + i, b = o + j;
    M.push({f:`=SE(${a}>${b};${a}*2;${b}+${a})`, r:v[a] > v[b] ? v[a] * 2 : v[b] + v[a], rg:"SE(teste;se_verdadeiro;se_falso): confira o teste primeiro, depois calcule só o ramo escolhido.", gt:"SE: decide pelo teste; o outro ramo é a pegadinha.",
      t:[["", v[a] > v[b] ? v[b] + v[a] : v[a] * 2, `é o ramo ${v[a] > v[b] ? "falso" : "verdadeiro"} do SE, mas o teste ${a}>${b} é ${v[a] > v[b] ? "verdadeiro" : "falso"} (${v[a]} ${v[a] > v[b] ? ">" : "≤"} ${v[b]})`], [`=${a}*2+${b}`, v[a] * 2 + v[b], "somou os dois ramos"], [`=SE(${a}<${b};${a}*2;${b}+${a})`, v[a] < v[b] ? v[a] * 2 : v[b] + v[a], "inverteu o teste"]]});
    M.push({f:`=${a}+${b}*2`, r:v[a] + v[b] * 2, rg:"Precedência no Excel: ^ antes de * e /, que vêm antes de + e −; parênteses mudam a ordem.", gt:"Sem parênteses, multiplica antes de somar.",
      t:[[`=(${a}+${b})*2`, (v[a] + v[b]) * 2, "somou antes de multiplicar"], [`=${a}*2+${b}`, v[a] * 2 + v[b], `multiplicou ${a} em vez de ${b}`], [`=${a}+${b}+2`, v[a] + v[b] + 2, "somou 2 em vez de multiplicar"]]});
    M.push({f:`=${a}+${b}^2`, r:v[a] + v[b] ** 2, rg:"Precedência no Excel: ^ (potência) antes de * e /, que vêm antes de + e −.", gt:"“^” é feito primeiro.",
      t:[[`=(${a}+${b})^2`, (v[a] + v[b]) ** 2, "somou antes de elevar"], [`=${a}+${b}*2`, v[a] + v[b] * 2, "leu ^2 como ×2"], [`=${a}^2+${b}`, v[a] ** 2 + v[b], `elevou ${a} em vez de ${b}`]]});
    return M;
  }
  function xlQuestao(nAlts, mi){
    for (let tent = 0; tent < 20; tent++){
      const v = xlPlan(), Ms = xlModelos(v), i0 = mi != null && Ms[mi] ? mi : Math.floor(Math.random() * Ms.length), m = Ms[i0];
      if (!Number.isInteger(m.r * 100)) continue;
      const vs = new Set([xlN(m.r)]), err = [];
      for (const t of m.t){ const s = xlN(t[1]); if (vs.has(s) || !Number.isInteger(t[1] * 100)) continue; vs.add(s); err.push({v:t[1], f:t[0], por:t[2]}); }
      for (const d of [1, -1, 2, -2, 3, 4, -3, 5]){ if (err.length >= nAlts - 1) break; const x = m.r + d; if (x < 0 || vs.has(xlN(x))) continue; vs.add(xlN(x)); err.push({v:x, f:"", por:`não sai desta fórmula (a conta certa dá ${xlN(m.r)})`}); }
      if (err.length < nAlts - 1) continue;
      const plan = ["A", "B"].map(c => [1, 2, 3, 4].map(i => `${c}${i} = ${v[c + i]}`).join(" · ")).join("\n");
      return {v, m, mi:i0, err:err.slice(0, nAlts - 1), plan};
    }
    return null;
  }
  function siExcel(r, slot, ger){
    const gp = String(ger || "").split(":"), t2 = /^t(\d+)$/.exec(gp[1] || ""); if (t2 || !gp[1] && Math.random() < .65){ const q = siExcel2(r, slot, t2 ? +t2[1] : null); if (q) return q; }   // 25/12: mod_excel2.js
    const L = LETTERS.slice(0, r.cfg.alts), g = xlQuestao(L.length, gp[1] ? +gp[1] : null); if (!g) return null;
    const alts = [{v:g.m.r, ok:true}].concat(g.err).sort(() => Math.random() - 0.5), gab = L[alts.findIndex(a => a.ok)];
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, excel:true, ger:`xl:${g.mi}`,
      disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && XL_ASS.test(slot.assunto) ? String(slot.assunto) : "Excel: células, fórmulas e funções", pedido:String(slot.assunto || ""), inc:!slot.assunto,
      texto_base:`Planilha do Microsoft Excel 365, em sua configuração padrão (células com números):\n${g.plan}`,
      enunciado:`Considerando os valores da planilha, a fórmula ${g.m.f}, digitada na célula D1, retorna:`,
      alternativas:Object.fromEntries(alts.map((a, i) => [L[i], xlN(a.v)])), gabarito:gab,
      comentarios:Object.fromEntries(alts.map((a, i) => [L[i], a.ok ? `Certa: ${g.m.f} = ${xlN(g.m.r)}. ${g.m.rg}` : `Errada: ${xlN(a.v)} ${a.f ? `é o que dá ${a.f} (${a.por})` : a.por}.`])),
      regra:g.m.rg, gatilho:g.m.gt, fonte:"Conta refeita pela Central sobre a planilha do enunciado", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  function siExcelCE(o, a, n){
    const out = [];
    for (let k = 0; k < (n || 4); k++){ const g = xlQuestao(2); if (!g) continue; const certo = Math.random() < 0.45, e = g.err[0];
      out.push({disc:a.disc, tema:a.tema && XL_ASS.test(a.tema) ? a.tema : "Excel: células, fórmulas e funções", af:`Numa planilha do Excel em que ${g.plan.replace(/\n/, " · ")}, a fórmula ${g.m.f} retorna ${xlN(certo ? g.m.r : e.v)}.`, gab:certo ? "C" : "E",
        just:certo ? `Certo: ${g.m.rg}` : `Errado: retorna ${xlN(g.m.r)}; ${xlN(e.v)} ${e.f ? `é o que dá ${e.f} (${e.por})` : e.por}. ${g.m.rg}`, regra:g.m.rg, fonte:"Conta refeita pela Central", resp:null, check:{gab:certo ? "C" : "E", semIa:true}, saved:false, base:null, ctxLei:"", semIa:true});
    }
    return out;
  }
