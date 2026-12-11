  // 10/12/2026 (v233): Matemática e sequências (RLM) sem IA — números sorteados e conta feita pela Central. A certa é o resultado; as
  // erradas são os atalhos errados que a banca espera (aumento e desconto somados, regra de três invertida, média simples no lugar da
  // ponderada, posição n±1 na sequência), cada um com a conta que dá aquele número.
  const CT_MAT = /porcent|juros|propor|raz[ãa]o|regra de tr|m[ée]dia|situa[çc]|geometr|medida|per[íi]metro|[áa]rea|volume|pit[áa]goras|equa[çc]|sistema/i, CT_SEQ = /sequ[êe]nc/i;
  const ctI = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ctP = l => l[Math.floor(Math.random() * l.length)];
  const ctN = v => (Number.isInteger(v) ? v.toLocaleString("pt-BR") : (Math.round(v * 100) / 100).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2}));
  function ctMat(t0){ const t = t0 || ctP(["suc", "suc", "r3i", "r3d", "pond", "pct", "jur", "pit", "ret", "vol", "sis"]), g = ctMat1(t); if (g) g.tp = t; return g; }
  function ctMat1(t){
    if (t === "suc"){ const P = ctP([200, 400, 500, 800, 1000, 1200, 1500, 2000]), a = ctP([10, 20, 25, 30, 40, 50]), d = ctP([10, 20, 25, 30, 40]), f = P * (1 + a / 100) * (1 - d / 100);
      return {en:`Um produto custava R$ ${ctN(P)}. O preço foi aumentado em ${a}% e, depois, o novo preço recebeu desconto de ${d}%. O preço final do produto é`, r:f, un:"R$ ", rg:"Aumentos e descontos sucessivos se multiplicam: P × (1 + a) × (1 − d); nunca some as taxas.", gt:"“e, depois” = fatores multiplicados (1,a × 0,d).",
        conta:`${ctN(P)} × ${ctN(1 + a / 100)} × ${ctN(1 - d / 100)} = ${ctN(f)}`, t:[[P * (1 + (a - d) / 100), `somou as taxas (${a}% − ${d}%) sobre o preço original`], [P * (1 + a / 100), "esqueceu o desconto"], [P * (1 - d / 100), "esqueceu o aumento"], [P * (1 + a / 100) - P * d / 100, "tirou o desconto sobre o preço original"]]}; }
    if (t === "r3i"){ const w = ctP([4, 6, 8, 10, 12]), d = ctP([6, 9, 10, 12, 15, 18]), w2 = ctP([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20].filter(x => x !== w && (w * d) % x === 0)), r = w * d / w2;
      if (!w2) return null;
      return {en:`${w} escreventes, trabalhando no mesmo ritmo, digitalizam um lote de processos em ${d} dias. Mantido o ritmo, ${w2} escreventes digitalizariam o mesmo lote em`, r, un:"", su:" dias", rg:"Mais gente → menos tempo: grandezas inversamente proporcionais (w × d = constante).", gt:"“mais pessoas, menos dias” = regra de três inversa: multiplica em linha.",
        conta:`${w} × ${d} = ${w2} × x → x = ${r}`, t:[[d * w2 / w, "montou como direta (mais gente, mais dias)"], [d + (w - w2), "somou a diferença de escreventes"], [d - (w - w2), "subtraiu a diferença de escreventes"]]}; }
    if (t === "r3d"){ const q = ctP([3, 4, 5, 6, 8]), p = q * ctP([12, 15, 18, 25, 30]), q2 = ctP([7, 9, 10, 12, 14, 15].filter(x => x !== q)), r = p / q * q2;
      return {en:`${q} resmas de papel custam R$ ${ctN(p)}. Mantido o preço unitário, ${q2} resmas custam`, r, un:"R$ ", rg:"Mais quantidade → mais custo: grandezas diretamente proporcionais (preço ÷ quantidade = constante).", gt:"“mantido o preço unitário” = regra de três direta: multiplica cruzado.",
        conta:`${ctN(p)} ÷ ${q} × ${q2} = ${ctN(r)}`, t:[[p * q / q2, "montou como inversa"], [p + (q2 - q) * 10, "somou R$ 10 por resma a mais"], [p / q * (q2 - 1), `contou ${q2 - 1} resmas`]]}; }
    if (t === "pond"){ const n = [ctI(4, 10), ctI(4, 10), ctI(4, 10)], p = ctP([[1, 2, 3], [2, 3, 5], [1, 1, 2], [3, 3, 4], [2, 2, 1]]), sp = p[0] + p[1] + p[2], r = (n[0] * p[0] + n[1] * p[1] + n[2] * p[2]) / sp;
      return {en:`Num concurso, as notas de um candidato foram ${n[0]} em Português (peso ${p[0]}), ${n[1]} em Direito (peso ${p[1]}) e ${n[2]} em Informática (peso ${p[2]}). A média ponderada do candidato foi`, r, un:"", rg:"Média ponderada = Σ(nota × peso) ÷ Σ(pesos).", gt:"Apareceu “peso” = multiplica cada nota pelo peso e divide pela soma dos pesos.",
        conta:`(${n[0]}×${p[0]} + ${n[1]}×${p[1]} + ${n[2]}×${p[2]}) ÷ ${sp} = ${ctN(r)}`, t:[[(n[0] + n[1] + n[2]) / 3, "fez a média simples"], [(n[0] * p[0] + n[1] * p[1] + n[2] * p[2]) / 3, "dividiu por 3, não pela soma dos pesos"], [n[0] * p[0] + n[1] * p[1] + n[2] * p[2], "não dividiu"]]}; }
    if (t === "jur"){ const C = ctP([1000, 2000, 2500, 4000, 5000]), i = ctP([1, 2, 3, 5]), n = ctP([3, 4, 6, 10, 12]), J = C * i * n / 100, M = C + J;
      return {en:`Um capital de R$ ${ctN(C)} foi aplicado a juros simples de ${i}% ao mês, durante ${n} meses. O montante ao final da aplicação é`, r:M, un:"R$ ", rg:"Juros simples: J = C × i × t; montante M = C + J.", gt:"“Montante” = capital + juros; “juros” = só o rendimento.",
        conta:`J = ${ctN(C)} × ${i}% × ${n} = ${ctN(J)}; M = ${ctN(C)} + ${ctN(J)} = ${ctN(M)}`, t:[[J, "deu só os juros, sem somar o capital"], [Math.round(C * Math.pow(1 + i / 100, n) * 100) / 100, "usou juros compostos"], [C + C * i * (n + 1) / 100, "contou um mês a mais"]]}; }
    if (t === "pit"){ const [x, y, z] = ctP([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]]);
      return {en:`Um terreno retangular tem lados de ${x} m e ${y} m. A diagonal desse terreno mede`, r:z, un:"", su:" m", rg:"Pitágoras: diagonal² = lado² + lado².", gt:"Diagonal de retângulo (ou hipotenusa) = raiz da soma dos quadrados.",
        conta:`d² = ${x}² + ${y}² = ${x * x + y * y} → d = ${z}`, t:[[x + y, "somou os lados"], [x * x + y * y, "não tirou a raiz"], [y - x + z, "somou a diferença dos lados"]]}; }
    if (t === "ret"){ const a = ctP([8, 10, 12, 15, 20]), b = ctP([5, 6, 7, 9, 11, 14].filter(v => v !== a)), P = 2 * (a + b);
      return {en:`Um terreno retangular tem ${P} m de perímetro, e um dos lados mede ${a} m. A área desse terreno é`, r:a * b, un:"", su:" m²", rg:"Perímetro do retângulo = 2 × (a + b); área = a × b.", gt:"Do perímetro, tire o lado conhecido da METADE (a + b = P ÷ 2).",
        conta:`a + b = ${P} ÷ 2 = ${a + b} → b = ${b}; área = ${a} × ${b} = ${a * b}`, t:[[a * (P - a), "tirou o lado do perímetro inteiro"], [a * (P / 2), "esqueceu de tirar o lado conhecido"], [P, "deu o perímetro"]]}; }
    if (t === "vol"){ const a = ctP([1, 2, 3]), b = ctP([2, 3, 4]), c = ctP([1, 2]), V = a * b * c;
      return {en:`Uma caixa-d’água tem a forma de um bloco retangular de ${a} m × ${b} m × ${c} m. Sua capacidade máxima é de`, r:V * 1000, un:"", su:" litros", rg:"Volume = comprimento × largura × altura; 1 m³ = 1.000 litros.", gt:"m³ para litros: × 1.000.",
        conta:`${a} × ${b} × ${c} = ${V} m³ = ${ctN(V * 1000)} litros`, t:[[V, "não converteu m³ em litros"], [V * 100, "usou 1 m³ = 100 litros"], [V * 10000, "usou 1 m³ = 10.000 litros"]]}; }
    if (t === "sis"){ const m = ctI(20, 60), n = ctI(5, m - 5), S = m + n, D = m - n;
      return {en:`A soma de dois números é ${S}, e a diferença entre o maior e o menor é ${D}. O maior desses números é`, r:m, un:"", rg:"Soma S e diferença D: maior = (S + D) ÷ 2; menor = (S − D) ÷ 2.", gt:"Some as duas equações: 2 × maior = S + D.",
        conta:`(${S} + ${D}) ÷ 2 = ${m}`, t:[[n, "deu o menor"], [S - D, "subtraiu a diferença da soma"], [S / 2, "dividiu a soma por 2"]]}; }
    const T = ctP([40, 60, 80, 120, 150, 200, 240]), a = ctP([15, 20, 25, 30, 35, 40, 45]), r = T * a / 100;
    return {en:`Dos ${T} processos de um cartório, ${a}% foram arquivados e os demais seguem em andamento. O número de processos em andamento é`, r:T - r, un:"", rg:"x% de T = T × x ÷ 100; o restante é (100 − x)% de T.", gt:"“os demais” = 100% menos a taxa dada.",
      conta:`${T} × ${100 - a}% = ${ctN(T - r)}`, t:[[r, "deu os arquivados, não os em andamento"], [T - a, "subtraiu a taxa como se fosse quantidade"], [T * (100 - a) / 1000, "errou a vírgula"]]};
  }
  const CT_PAL = ["CONCURSO", "ESCREVENTE", "TRIBUNAL", "JUSTIÇA", "PROCESSO"];
  function ctSeq(t0){ const t = t0 || ctP(["pa", "dif", "alt", "mult", "cic", "cic"]), g = ctSeq1(t); if (g) g.tp = t; return g; }
  function ctSeq1(t){
    if (t === "cic"){ const w = ctP(CT_PAL), n = ctI(60, 400), L = w.length, k = (n - 1) % L;
      const en = `A sequência ${w}${w}${w}… repete as letras da palavra ${w}, sempre na mesma ordem. A ${n}ª letra dessa sequência é`;
      const letras = [...new Set(w)]; if (letras.length < 5) return null;
      const t2 = [[w[(k + L - 1) % L], `é a ${n - 1}ª letra (contou uma a menos)`], [w[(k + 1) % L], `é a ${n + 1}ª letra (contou uma a mais)`]];
      return {en, r:w[k], letra:true, letras, rg:`Ciclo de ${L} letras: a posição n cai na letra de número (resto de n ÷ ${L}); resto 0 = última letra do ciclo.`, gt:"Sequência que se repete = divida pelo tamanho do ciclo e olhe o resto.",
        conta:`${n} ÷ ${L} deixa resto ${n % L} → ${n % L ? n % L + "ª" : "última"} letra de ${w} = ${w[k]}`, t:t2}; }
    let s, r, rg, gt, nx, tr = [];
    if (t === "pa"){ const a = ctI(2, 30), d = ctI(3, 12), n = ctP([20, 25, 30, 40, 50]); s = [0, 1, 2, 3, 4].map(i => a + i * d); r = a + (n - 1) * d; nx = n;
      rg = "Progressão aritmética: aₙ = a₁ + (n − 1) × r."; gt = "Termo da posição n: some (n − 1) razões ao 1º, não n.";
      tr = [[a + n * d, "somou n razões em vez de n − 1"], [a + (n - 2) * d, "somou n − 2 razões"], [n * d, "esqueceu o 1º termo"]];
      return {en:`Na sequência ${s.join(", ")}, …, que segue sempre o mesmo padrão, o ${n}º termo é`, r, rg, gt, conta:`${a} + (${n} − 1) × ${d} = ${r}`, t:tr}; }
    if (t === "dif"){ const a = ctI(1, 20), d = ctI(1, 4); s = [a]; for (let i = 0; i < 5; i++) s.push(s[i] + d + i); r = s[5] + d + 5; s = s.slice(0, 6);
      rg = "Diferenças crescentes: escreva as diferenças entre termos vizinhos e continue a sequência delas."; gt = "Diferença não é constante = olhe a sequência das diferenças.";
      return {en:`Na sequência ${s.join(", ")}, …, que segue sempre o mesmo padrão, o próximo termo é`, r, rg, gt, conta:`diferenças ${s.slice(1).map((x, i) => x - s[i]).join(", ")} → próxima ${d + 5} → ${s[5]} + ${d + 5} = ${r}`, t:[[s[5] + d + 4, "repetiu a última diferença"], [s[5] + d + 6, "pulou uma diferença"], [s[5] * 2 - s[4], "tratou como diferença constante"]]}; }
    if (t === "alt"){ const a = ctI(1, 9), b = ctI(20, 40), d = ctI(2, 5), e = ctI(2, 6); s = []; for (let i = 0; i < 7; i++) s.push(i % 2 ? b - e * (i - 1) / 2 : a + d * i / 2); r = b - e * 3;
      rg = "Duas sequências intercaladas: separe os termos de posição ímpar e os de posição par."; gt = "Sobe e desce alternado = duas sequências misturadas.";
      return {en:`Na sequência ${s.join(", ")}, …, que segue sempre o mesmo padrão, o próximo termo é`, r, rg, gt, conta:`posições pares: ${[1, 3, 5].map(i => s[i]).join(", ")} (−${e}) → ${r}`, t:[[s[6] + d, "continuou a sequência das posições ímpares"], [b - e * 4, "subtraiu uma vez a mais"], [s[5] + e, "somou em vez de subtrair"]]}; }
    const a = ctI(1, 5), m = ctI(2, 3), c = ctP([1, -1, 2]); s = [a]; for (let i = 0; i < 4; i++) s.push(s[i] * m + c); r = s[4] * m + c;
    rg = "Padrão “× k ± c”: teste a razão entre termos vizinhos e o que sobra."; gt = "Cresce rápido demais para soma = há multiplicação.";
    return {en:`Na sequência ${s.join(", ")}, …, que segue sempre o mesmo padrão, o próximo termo é`, r, rg, gt, conta:`cada termo = anterior × ${m} ${c < 0 ? "− " + -c : "+ " + c} → ${s[4]} × ${m} ${c < 0 ? "− " + -c : "+ " + c} = ${r}`, t:[[s[4] * m, `esqueceu o ${c < 0 ? "−" : "+"}${Math.abs(c)}`], [s[4] + (s[4] - s[3]), "repetiu a última diferença"], [s[4] * m + 2 * c, `aplicou o ${c < 0 ? "−" : "+"}${Math.abs(c)} duas vezes`]]};
  }
  function ctMontar(g, nAlts){
    const fmt = v => g.letra ? v : (g.un || "") + ctN(v) + (g.su || ""), vs = new Set([fmt(g.r)]), err = [];
    for (const [v, por] of g.t){ if (v == null || (!g.letra && (v < 0 || !Number.isInteger(v * 100)))) continue; const s = fmt(v); if (vs.has(s)) continue; vs.add(s); err.push({v, por}); }
    if (g.letra) for (const l of g.letras){ if (err.length >= nAlts - 1) break; if (vs.has(l)) continue; vs.add(l); err.push({v:l, por:"não cai nessa posição"}); }
    else for (const d of [1, -1, 2, -2, 5, -5, 10]){ if (err.length >= nAlts - 1) break; const x = g.r + d * (g.r >= 10000 ? 1000 : g.r >= 100 ? 10 : 1); if (x < 0 || vs.has(fmt(x))) continue; vs.add(fmt(x)); err.push({v:x, por:"não sai da conta"}); }
    return err.length >= nAlts - 1 ? {fmt, err:err.slice(0, nAlts - 1)} : null;
  }
  function siConta(r, slot, seq, ger){
    const a = String(slot.assunto || ""), tA = seq ? null : /juros|porcent/i.test(a) ? ["suc", "pct", "jur"] : /raz[ãa]o|propor|regra de tr/i.test(a) ? ["r3i", "r3d"] : /m[ée]dia/i.test(a) ? ["pond"] : /geometr|medida|per[íi]metro|[áa]rea|volume|pit[áa]goras/i.test(a) ? ["pit", "ret", "vol"] : /equa[çc]|sistema/i.test(a) ? ["sis"] : null;
    const t0 = String(ger || "").split(":")[1] || (tA ? ctP(tA) : null);
    const L = LETTERS.slice(0, r.cfg.alts);
    for (let k = 0; k < 15; k++){
      const g = seq ? ctSeq(t0) : ctMat(t0); if (!g || (!g.letra && !Number.isInteger(g.r * 100))) continue;
      const M = ctMontar(g, L.length); if (!M) continue;
      const alts = [{v:g.r, ok:true}].concat(M.err).sort(() => Math.random() - 0.5), gab = L[alts.findIndex(a => a.ok)];
      const asDef = seq ? "Sequências numéricas, de letras e figurais" : "Resolução de situações-problema";
      return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, conta:true, ger:`${seq ? "seq" : "mat"}:${g.tp || ""}`,
        disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && !slot.inc && (seq ? CT_SEQ : CT_MAT).test(slot.assunto) ? String(slot.assunto) : asDef, pedido:String(slot.assunto || ""), inc:!slot.assunto,
        texto_base:"", enunciado:g.en + ":", alternativas:Object.fromEntries(alts.map((a, i) => [L[i], M.fmt(a.v)])), gabarito:gab,
        comentarios:Object.fromEntries(alts.map((a, i) => [L[i], a.ok ? `Certa: ${g.conta}.` : `Errada: ${M.fmt(a.v)} ${a.por === "não sai da conta" || a.por === "não cai nessa posição" ? a.por : "— " + a.por}.`])),
        regra:g.rg, gatilho:g.gt, fonte:"Conta refeita pela Central", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
    }
    return null;
  }
  // v241: Certo/Errado de Matemática e sequências sem IA (o valor afirmado é o certo ou o de uma armadilha)
  function siContaCE(o, a, seq, n){
    const out = [];
    for (let k = 0; k < (n || 4) * 3 && out.length < (n || 4); k++){
      const g = seq ? ctSeq() : ctMat(); if (!g || (!g.letra && !Number.isInteger(g.r * 100))) continue;
      const M = ctMontar(g, 2); if (!M) continue; const certo = Math.random() < 0.45, e = M.err[0];
      out.push({disc:a.disc, tema:a.tema || (seq ? "Sequências numéricas, de letras e figurais" : "Resolução de situações-problema"), af:`${g.en.replace(/,? (é|foi|custam|em)$/, " $1")} ${M.fmt(certo ? g.r : e.v)}.`, gab:certo ? "C" : "E",
        just:certo ? `Certo: ${g.conta}.` : `Errado: ${g.conta}. ${M.fmt(e.v)} ${e.por === "não sai da conta" || e.por === "não cai nessa posição" ? e.por : "— " + e.por}.`, regra:g.rg, fonte:"Conta refeita pela Central", resp:null, check:{gab:certo ? "C" : "E", semIa:true}, saved:false, base:null, ctxLei:"", semIa:true});
    }
    return out;
  }
