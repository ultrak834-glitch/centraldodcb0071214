  // 10/12/2026 (v233): Matemática e sequências (RLM) sem IA — números sorteados e conta feita pela Central. A certa é o resultado; as
  // erradas são os atalhos errados que a banca espera (aumento e desconto somados, regra de três invertida, média simples no lugar da
  // ponderada, posição n±1 na sequência), cada um com a conta que dá aquele número.
  const CT_MAT = /porcent|juros|propor|raz[ãa]o|regra de tr|m[ée]dia|situa[çc]|geometr|medida|per[íi]metro|[áa]rea|volume|pit[áa]goras|equa[çc]|sistema|mmc|mdc|n[úu]meros reais|aritm[ée]tica|tabela|gr[áa]fico/i, CT_SEQ = /sequ[êe]nc/i;
  const ctI = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ctP = l => l[Math.floor(Math.random() * l.length)];
  const ctN = v => (Number.isInteger(v) ? v.toLocaleString("pt-BR") : (Math.round(v * 100) / 100).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2}));
  function ctMat(t0){ const t = t0 || ctP(["suc", "suc", "r3i", "r3d", "pond", "pct", "jur", "pit", "ret", "vol", "sis", "rc", "rc", "raz", "div", "mmc", "mdc", "eq1", "eq2", "med", "tab", "tri", "gbar", "glin", "gset", "gqua"]); let g = null; for (let k = 0; k < 20 && !g; k++) g = ctMat1(t); if (g) g.tp = t; return g; }
  function ctMat1(t){
    if (/^g/.test(t)) return grQuest(t);   // v473: mod_grafico.js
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
    // 22/12/2026 (10ª rodada): regra de três composta, razão, divisão proporcional, MMC, MDC, equações, média que muda, tabela e ângulos
    const mdc = (x, y) => y ? mdc(y, x % y) : x;
    if (t === "rc"){ const w = ctP([4, 5, 6, 8, 10]), h = ctP([5, 6, 8]), d = ctP([6, 9, 10, 12, 15, 20]), w2 = ctP([3, 4, 5, 6, 8, 10, 12].filter(x => x !== w)), h2 = ctP([4, 5, 6, 8].filter(x => x !== h)), R = w * h * d / (w2 * h2); if (!Number.isInteger(R) || R < 2) return null;
      return {en:`${w} servidores, trabalhando ${h} horas por dia, concluem um mutirão em ${d} dias. No mesmo ritmo, ${w2} servidores, trabalhando ${h2} horas por dia, concluiriam o mesmo mutirão em`, r:R, un:"", su:" dias", rg:"Mesmo serviço: servidores × horas por dia × dias = constante (as três são inversas entre si).", gt:"“O mesmo trabalho”, com três grandezas: multiplique tudo de cada situação e iguale.",
        conta:`${w} × ${h} × ${d} = ${w * h * d}; ${w2} × ${h2} = ${w2 * h2}; ${w * h * d} ÷ ${w2 * h2} = ${R}`, t:[[d * w2 * h2 / (w * h), "montou tudo como direta"], [d * w / w2, "esqueceu as horas por dia"], [d * h / h2, "esqueceu o número de servidores"]]}; }
    if (t === "raz"){ const [a, b] = ctP([[2, 3], [3, 5], [4, 5], [3, 4], [2, 5], [5, 7]]), k = ctP([6, 8, 9, 12, 15, 20]), T = (a + b) * k;
      return {en:`Em um concurso com ${T} aprovados, a razão entre o número de homens e o de mulheres é ${a}/${b}. O número de mulheres aprovadas é`, r:b * k, un:"", rg:"Razão a/b com total T: cada parte vale T ÷ (a + b); depois multiplique pela parte pedida.", gt:"“Razão entre X e Y é a/b” → X = a partes, Y = b partes, na ordem em que foram citados.",
        conta:`${T} ÷ (${a} + ${b}) = ${k}; mulheres: ${b} × ${k} = ${b * k}`, t:[[a * k, "deu o número de homens"], [(b - a) * k, "deu a diferença entre mulheres e homens"], [T * a / b, "aplicou a razão sobre o total"]]}; }
    if (t === "div"){ const p = ctP([[2, 3, 5], [1, 2, 3], [2, 3, 4], [3, 4, 5]]), k = ctP([50, 100, 120, 150, 200, 300]), sp = p[0] + p[1] + p[2], T = sp * k;
      return {en:`Um prêmio de R$ ${ctN(T)} será dividido entre três servidores em partes diretamente proporcionais a ${p[0]}, ${p[1]} e ${p[2]}. A maior parte será de`, r:p[2] * k, un:"R$ ", rg:"Divisão proporcional: valor ÷ soma dos números = uma parte; multiplique pela parte de cada um.", gt:"“Partes diretamente proporcionais a” = divida pela SOMA dos números.",
        conta:`${ctN(T)} ÷ ${sp} = ${ctN(k)}; ${p[2]} × ${ctN(k)} = ${ctN(p[2] * k)}`, t:[[p[0] * k, "deu a menor parte"], [p[1] * k, "deu a parte do meio"], [T / 3, "dividiu por três, em partes iguais"], [k, "deu o valor de uma parte só"]]}; }
    if (t === "mmc"){ const [a, b] = ctP([[12, 18], [15, 20], [8, 12], [10, 15], [18, 24], [20, 30], [12, 20], [6, 15], [14, 21]]), m = a * b / mdc(a, b);
      return {en:`Dois sistemas de um fórum fazem cópia de segurança automática: um a cada ${a} minutos e o outro a cada ${b} minutos. Às 8 horas, os dois fizeram a cópia juntos. Eles voltarão a fazer a cópia juntos, pela primeira vez, depois de`, r:m, un:"", su:" minutos", rg:"Eventos periódicos que voltam a coincidir → MMC dos intervalos.", gt:"“Juntos novamente”, “pela primeira vez” = MMC. (“Maior tamanho possível, sem sobra” = MDC.)",
        conta:`MMC(${a}, ${b}) = ${m}`, t:[[a * b, "multiplicou os dois, sem simplificar: coincide, mas não é a primeira vez"], [a + b, "somou os intervalos"], [mdc(a, b), "usou o MDC"]]}; }
    if (t === "mdc"){ const m = ctP([6, 8, 9, 12, 15]), [x, y] = ctP([[3, 4], [2, 5], [3, 5], [4, 5], [5, 7], [4, 7]]), a = m * x, b = m * y;
      return {en:`Um cartório tem ${a} processos cíveis e ${b} criminais e quer formar pilhas com a mesma quantidade de processos, sem misturar os tipos e sem sobrar nenhum. O maior número de processos por pilha é`, r:m, un:"", rg:"Dividir quantidades em grupos iguais, os maiores possíveis e sem sobra → MDC.", gt:"“Maior … possível”, “mesma quantidade”, “sem sobrar” = MDC.",
        conta:`MDC(${a}, ${b}) = ${m} (${a} = ${m} × ${x}; ${b} = ${m} × ${y})`, t:[[x + y, "deu o número de pilhas"], [b - a, "subtraiu as quantidades"], [m % 2 ? m / 3 : m / 2, "parou em um divisor comum que não é o maior"], [m * x * y, "usou o MMC"]]}; }
    if (t === "eq1"){ const x = ctI(6, 40), a = ctP([3, 4, 5]), k = ctI(3, 20), m = a * x - k - x; if (m <= 0) return null; const n = {3:"triplo", 4:"quádruplo", 5:"quíntuplo"}[a];
      return {en:`O ${n} de um número, menos ${k}, é igual a esse número mais ${m}. Esse número é`, r:x, un:"", rg:"Equação do 1º grau: junte x de um lado e os números do outro, trocando o sinal ao mudar de lado.", gt:"“O triplo de um número, menos k” = 3x − k; “é igual a” = sinal de igualdade.",
        conta:`${a}x − ${k} = x + ${m} → ${a - 1}x = ${m + k} → x = ${x}`, t:[[(m + k) / (a + 1), "somou x em vez de passar subtraindo"], [(m - k) / (a - 1), `passou o ${k} sem trocar o sinal`], [m + k, "não dividiu pelo coeficiente de x"], [(m + k) / a, "esqueceu o x do segundo membro"]]}; }
    if (t === "eq2"){ const p = ctI(1, 8), q = ctI(p + 1, 12), S = p + q, P = p * q;
      return {en:`A maior raiz da equação x² − ${S}x + ${P} = 0 é`, r:q, un:"", rg:"x² − Sx + P = 0: S é a soma e P é o produto das raízes.", gt:"Procure dois números com soma S e produto P; só use Bhaskara se não achar.",
        conta:`${p} + ${q} = ${S} e ${p} × ${q} = ${P} → raízes ${p} e ${q}`, t:[[p, "deu a menor raiz"], [S, "deu a soma das raízes"], [P, "deu o produto das raízes"], [q - p, "deu a diferença das raízes"]]}; }
    if (t === "med"){ const n = ctP([4, 5, 9]), M = ctI(12, 30), d = ctP([1, 2, 3]), N2 = M + d, x = (n + 1) * N2 - n * M;
      return {en:`A média aritmética do número de audiências em ${n} dias foi ${M}. Incluindo mais um dia, a média passou a ser ${N2}. O número de audiências nesse último dia foi`, r:x, un:"", rg:"Média × quantidade = soma. Compare a soma nova com a antiga.", gt:"Média que muda com um dado novo: calcule as duas somas e subtraia.",
        conta:`${n + 1} × ${N2} = ${(n + 1) * N2}; ${n} × ${M} = ${n * M}; ${(n + 1) * N2} − ${n * M} = ${x}`, t:[[N2, "deu a nova média"], [2 * N2 - M, "tratou como média de dois números"], [M + n * d, `somou ${d} por dia só aos ${n} primeiros dias`]]}; }
    if (t === "tab"){ const D = ["segunda", "terça", "quarta", "quinta", "sexta"], v = D.map(() => ctI(8, 40)), S = v.reduce((a, b) => a + b, 0), o = v.slice().sort((a, b) => a - b), mx = o[4], q = ctP(["media", "acima", "dif"]), tb = `Atendimentos no balcão em uma semana: ${D.map((d, i) => `${d}, ${v[i]}`).join("; ")}. `, md = S / 5;
      if (!Number.isInteger(md) || o[4] === o[3] || o[0] === o[1] || v.includes(md)) return null;
      if (q === "media") return {en:tb + "A média diária de atendimentos foi", r:md, un:"", rg:"Média = soma dos valores ÷ quantidade de valores.", gt:"Tabela ou gráfico com “média diária”: some todos os dias e divida pelo número de dias.", conta:`${v.join(" + ")} = ${S}; ${S} ÷ 5 = ${md}`, t:[[o[2], "deu o valor do meio (mediana)"], [(o[0] + o[4]) / 2, "fez a média só do maior e do menor"], [S / 4, "dividiu por 4 dias"]]};
      if (q === "acima"){ const ac = v.filter(x => x > md).length; return {en:tb + "O número de dias em que os atendimentos ficaram acima da média da semana foi", r:ac, un:"", rg:"Primeiro calcule a média; depois conte os valores maiores do que ela.", gt:"“Acima da média” pede duas etapas: média e contagem.", conta:`média = ${S} ÷ 5 = ${md}; acima dela: ${v.filter(x => x > md).join(", ")}`, t:[[5 - ac, "contou os dias abaixo da média"]]}; }
      return {en:tb + "O dia de maior movimento superou a média da semana em", r:mx - md, un:"", su:" atendimentos", rg:"Diferença para a média = valor − média.", gt:"“Superou a média em” = subtraia a média, não o menor valor.", conta:`média = ${S} ÷ 5 = ${md}; ${mx} − ${md} = ${mx - md}`, t:[[mx - o[0], "subtraiu o menor valor"], [mx - o[3], "subtraiu o segundo maior valor"], [mx - o[2], "subtraiu o valor do meio"]]}; }
    if (t === "tri"){ const a = 5 * ctI(6, 16), b = 5 * ctI(4, 15), c = 180 - a - b; if (c < 15 || c === a || c === b) return null;
      return {en:`Um terreno triangular tem dois ângulos internos de ${a}° e ${b}°. O terceiro ângulo interno mede`, r:c, un:"", su:"°", rg:"A soma dos ângulos internos de um triângulo é 180°.", gt:"Dois ângulos dados → 180° menos a soma deles.",
        conta:`180 − ${a} − ${b} = ${c}`, t:[[a + b, "deu a soma dos dois ângulos"], [360 - a - b, "usou 360°, que é a soma do quadrilátero"], [180 - a, "tirou só um dos ângulos"]]}; }
    const T = ctP([40, 60, 80, 120, 150, 200, 240]), a = ctP([15, 20, 25, 30, 35, 40, 45]), r = T * a / 100;
    return {en:`Dos ${T} processos de um cartório, ${a}% foram arquivados e os demais seguem em andamento. O número de processos em andamento é`, r:T - r, un:"", rg:"x% de T = T × x ÷ 100; o restante é (100 − x)% de T.", gt:"“os demais” = 100% menos a taxa dada.",
      conta:`${T} × ${100 - a}% = ${ctN(T - r)}`, t:[[r, "deu os arquivados, não os em andamento"], [T - a, "subtraiu a taxa como se fosse quantidade"], [T * (100 - a) / 1000, "errou a vírgula"]]};
  }
  const CT_PAL = ["CONCURSO", "ESCREVENTE", "TRIBUNAL", "JUSTIÇA", "PROCESSO"];
  function ctSeq(t0){ const t = t0 || ctP(["pa", "dif", "alt", "mult", "cic", "let", "let"].concat(FG_TIPOS, ["fpla", "fpls"])), g = ctSeq1(t) || ctSeq1(t) || ctSeq1(t); if (g) g.tp = t; return g; }
  function ctSeq1(t){
    if (/^fpl|^fps/.test(t)) return cjEscala(t); if (/^f/.test(t)) return figSeq(t);
    if (t === "cic"){ const w = ctP(CT_PAL), n = ctI(60, 400), L = w.length, k = (n - 1) % L;
      const en = `A sequência ${w}${w}${w}… repete as letras da palavra ${w}, sempre na mesma ordem. A ${n}ª letra dessa sequência é`;
      const letras = [...new Set(w)]; if (letras.length < 5) return null;
      const t2 = [[w[(k + L - 1) % L], `é a ${n - 1}ª letra (contou uma a menos)`], [w[(k + 1) % L], `é a ${n + 1}ª letra (contou uma a mais)`]];
      return {en, r:w[k], letra:true, letras, rg:`Ciclo de ${L} letras: a posição n cai na letra de número (resto de n ÷ ${L}); resto 0 = última letra do ciclo.`, gt:"Sequência que se repete = divida pelo tamanho do ciclo e olhe o resto.",
        conta:`${n} ÷ ${L} deixa resto ${n % L} → ${n % L ? n % L + "ª" : "última"} letra de ${w} = ${w[k]}`, t:t2}; }
    if (t === "let"){ const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", c = ctP([0, 0, 1]), d = ctI(2, 5), i0 = ctI(0, 4), pos = [i0]; for (let i = 0; i < 5; i++) pos.push(pos[i] + d + c * i); if (pos[5] > 24) return null;
      const L = pos.map(p => AZ[p]), u = pos[5], ds = pos.slice(1).map((x, i) => x - pos[i]);
      return {en:`Considerando o alfabeto de 26 letras, a sequência ${L.slice(0, 5).join(", ")}, … segue sempre o mesmo padrão. A próxima letra é`, r:L[5], letra:true, letras:[AZ[u - 1], AZ[u + 1], AZ[u - 2], AZ[u + 2 > 25 ? u - 3 : u + 2]], rg:"Sequência de letras: troque cada letra pela posição no alfabeto (A = 1, B = 2…) e trabalhe com números.", gt:"Letras saltando = conte quantas posições há entre vizinhas.",
        conta:`saltos de ${ds.slice(0, 4).join(", ")}; o próximo é de ${ds[4]}: ${L[4]} + ${ds[4]} = ${L[5]}`, t:[[AZ[u - 1], "andou uma letra a menos"], [AZ[u + 1], "andou uma letra a mais"]]}; }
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
    const fmt = v => g.letra ? v : (g.un || "") + ctN(v) + (g.su ? v === 1 ? g.su.replace(/s$/, "") : g.su : ""), vs = new Set([fmt(g.r)]), err = [];
    for (const [v, por] of g.t){ if (v == null || (!g.letra && (v < 0 || !Number.isInteger(v * 100) || (/^(rc|raz|mdc|eq1|tab|med|g(?:bar|lin|set|qua))$/.test(g.tp || "") && !Number.isInteger(v))))) continue; const s = fmt(v); if (vs.has(s)) continue; vs.add(s); err.push({v, por}); }
    if (g.letra) for (const l of g.letras){ if (err.length >= nAlts - 1) break; if (vs.has(l)) continue; vs.add(l); err.push({v:l, por:g.pl || "não cai nessa posição"}); }
    else for (const d of [1, -1, 2, -2, 5, -5, 10]){ if (err.length >= nAlts - 1) break; const x = g.r + d * (g.r >= 10000 ? 1000 : g.r >= 100 ? 10 : 1); if (x < 0 || vs.has(fmt(x))) continue; vs.add(fmt(x)); err.push({v:x, por:"não sai da conta"}); }
    return err.length >= nAlts - 1 ? {fmt, err:err.slice(0, nAlts - 1)} : null;
  }
  function siConta(r, slot, seq, ger){
    const a = String(slot.assunto || ""), tA = seq ? null : /tabela|gr[áa]fico/i.test(a) ? (/m[ée]dia/i.test(a) ? ["gbar", "glin", "gset", "gqua", "pond", "med", "tab"] : ["gbar", "glin", "gset", "gqua", "tab"]) : /juros|porcent/i.test(a) ? ["suc", "pct", "jur"] : /raz[ãa]o|propor|regra de tr/i.test(a) ? ["r3i", "r3d", "rc", "raz", "div"] : /m[ée]dia/i.test(a) ? ["pond", "med"] : /geometr|medida|per[íi]metro|[áa]rea|volume|pit[áa]goras/i.test(a) ? ["pit", "ret", "vol", "tri"] : /equa[çc]|sistema/i.test(a) ? ["sis", "eq1", "eq2"] : /mmc|mdc|n[úu]meros reais/i.test(a) ? ["mmc", "mdc"] : null;
    const t0 = String(ger || "").split(":")[1] || (tA ? ctP(tA) : null);
    const L = LETTERS.slice(0, r.cfg.alts);
    for (let k = 0; k < 15; k++){
      const cj = seq === "cj", g = cj ? cjQuestao(t0) : seq ? ctSeq(t0) : ctMat(t0); if (!g || (!g.letra && !Number.isInteger(g.r * 100))) continue;
      const M = ctMontar(g, L.length); if (!M) continue;
      const alts = [{v:g.r, ok:true}].concat(M.err).sort(() => Math.random() - 0.5), gab = L[alts.findIndex(a => a.ok)];
      const asDef = cj ? "Diagramas lógicos" : seq ? "Sequências numéricas, de letras e figurais" : "Resolução de situações-problema";
      return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, conta:true, ger:`${cj ? "cj" : seq ? "seq" : "mat"}:${g.tp || ""}`,
        disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && !slot.inc && (cj ? /diagrama|conjunto/i : seq ? CT_SEQ : CT_MAT).test(slot.assunto) ? String(slot.assunto) : asDef, pedido:String(slot.assunto || ""), inc:!slot.assunto,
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
