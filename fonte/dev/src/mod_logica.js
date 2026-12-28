  // 10/12/2026 (v231): Raciocínio Lógico sem IA — negação e equivalência de proposições compostas (27,9% do RLM da Vunesp no TJ-SP).
  // Tudo sai de tabela-verdade: a proposição do enunciado, a certa e as erradas são fórmulas com 2 proposições simples; a certa é a
  // única alternativa com a tabela pedida (negação ou equivalência), e cada errada vem com a linha da tabela em que falha.
  const LG_AT = [["Ana estuda", "Ana não estuda"], ["o processo foi arquivado", "o processo não foi arquivado"], ["chove", "não chove"],
    ["Bruno é escrevente", "Bruno não é escrevente"], ["o prazo venceu", "o prazo não venceu"], ["a audiência foi adiada", "a audiência não foi adiada"],
    ["Carla viaja", "Carla não viaja"], ["o sistema está fora do ar", "o sistema não está fora do ar"], ["o réu foi citado", "o réu não foi citado"],
    ["Daniel trabalha", "Daniel não trabalha"], ["a sentença foi publicada", "a sentença não foi publicada"], ["Elisa passa no concurso", "Elisa não passa no concurso"]];
  const LG_ASS = /proposi|conectiv|nega[çc]|equival|estruturas l[óo]gicas|tabela-verdade|l[óo]gica proposicional/i;
  const lgV = (f, p, q) => f.op === "at" ? (f.i ? q : p) !== f.n : f.op === "e" ? lgV(f.a, p, q) && lgV(f.b, p, q) : f.op === "ou" ? lgV(f.a, p, q) || lgV(f.b, p, q) : f.op === "se" ? !lgV(f.a, p, q) || lgV(f.b, p, q) : lgV(f.a, p, q) === lgV(f.b, p, q);
  const lgTab = f => [[1, 1], [1, 0], [0, 1], [0, 0]].map(([p, q]) => lgV(f, !!p, !!q) ? 1 : 0).join("");
  function lgTxt(f, A){
    const l = x => A[x.i][x.n ? 1 : 0];
    return f.op === "e" ? `${l(f.a)} e ${l(f.b)}` : f.op === "ou" ? `${l(f.a)} ou ${l(f.b)}` : f.op === "se" ? `se ${l(f.a)}, então ${l(f.b)}` : `${l(f.a)} se, e somente se, ${l(f.b)}`;
  }
  const lgCap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function lgTodas(){
    const L = [], ls = [0, 1].flatMap(i => [0, 1].map(n => ({op:"at", i, n:!!n})));
    for (const a of ls) for (const b of ls){ if (a.i === b.i) continue;
      ["e", "ou", "se", "sse"].forEach(op => { if ((op === "e" || op === "ou" || op === "sse") && a.i === 1) return; L.push({op, a, b}); }); }
    return L;
  }
  const LG_REGRA = {
    neg:{se:["~(A → B) ≡ A e ~B", "Negar “se…então”: MANÉ — MAntém a 1ª E Nega a 2ª (nunca vira outro “se…então”)."],
      e:["~(A e B) ≡ ~A ou ~B ≡ A → ~B", "Negar “e”: nega as duas e troca por “ou” (De Morgan)."],
      ou:["~(A ou B) ≡ ~A e ~B", "Negar “ou”: nega as duas e troca por “e” (De Morgan)."],
      sse:["~(A ↔ B) ≡ ou A, ou B (exclusivo) ≡ A ↔ ~B", "Negar “se e somente se”: uma só nega (A ↔ ~B)."]},
    eq:{se:["A → B ≡ ~B → ~A ≡ ~A ou B", "Equivalente do “se…então”: contrapositiva (inverte e nega) ou NEYMAR — NEga a 1ª OU MAntém a 2ª."],
      e:["A e B ≡ B e A", "“e” só admite trocar a ordem; negar as partes muda o sentido."],
      ou:["A ou B ≡ ~A → B ≡ ~B → A", "“ou” vira “se não A, então B”."],
      sse:["A ↔ B ≡ (A → B) e (B → A) ≡ ~A ↔ ~B", "“se e somente se”: vale nos dois sentidos; negar as duas partes mantém."]}};
  function lgQuestao(nAlts, tipo, op0){
    const A = LG_AT.slice().sort(() => Math.random() - 0.5).slice(0, 2), todas = lgTodas();
    const ops = ["se", "se", "se", "e", "ou", "sse"], op = op0 || ops[Math.floor(Math.random() * ops.length)];
    const cand = todas.filter(f => f.op === op && !f.a.i), pos = cand.filter(f => !f.a.n && !f.b.n), neg1 = cand.filter(f => f.a.n || f.b.n), pl = espDuro && neg1.length ? neg1 : Math.random() < 0.7 ? pos : cand, S = pl[Math.floor(Math.random() * pl.length)];
    tipo = tipo || (op === "e" ? "neg" : Math.random() < 0.6 ? "neg" : "eq");
    const ts = lgTab(S), alvo = tipo === "neg" ? ts.replace(/[01]/g, c => c === "1" ? "0" : "1") : ts, txS = lgTxt(S, A);
    const certas = todas.filter(f => lgTab(f) === alvo && lgTxt(f, A) !== txS);
    if (!certas.length) return null;
    const c = certas[Math.floor(Math.random() * certas.length)];
    const vistas = new Set([alvo]), erradas = [];
    // armadilhas da banca primeiro: a própria proposição (ou equivalente) quando se pede a negação, e a negação quando se pede o equivalente
    const trap = tipo === "neg" ? ts : alvo.replace(/[01]/g, x => x === "1" ? "0" : "1"), sc = f => (lgTab(f) === trap ? 2 : 0) + (f.op === c.op ? 1 : 0);
    const pool = todas.filter(f => lgTab(f) !== alvo).map(f => [f, sc(f) + Math.random() * 1.5]).sort((x, y) => y[1] - x[1]).map(x => x[0]);
    for (const f of pool){ const t = lgTab(f); if (vistas.has(t)) continue; vistas.add(t); erradas.push(f); if (erradas.length >= nAlts - 1) break; }
    if (erradas.length < nAlts - 1) return null;
    const porque = f => { const t = lgTab(f), k = [...t].findIndex((x, i) => x !== alvo[i]); return `se «${A[0][0]}» for ${k < 2 ? "V" : "F"} e «${A[1][0]}» for ${k % 2 ? "F" : "V"}, ${tipo === "neg" ? "a negação" : "a afirmação"} é ${alvo[k] === "1" ? "V" : "F"} e esta alternativa é ${t[k] === "1" ? "V" : "F"}${t === ts && tipo === "neg" ? " (equivale à própria afirmação, não à negação)" : t !== ts && tipo === "eq" && [...t].every((x, i) => x !== ts[i]) ? " (é a negação, não um equivalente)" : ""}.`; };
    const [rg, gt] = LG_REGRA[tipo][op];
    return {S, A, tipo, op, c, erradas, txS, porque, rg, gt};
  }
  // resolução em passos: conectivo e partes, regra, partes trocadas, frase montada (conferida na mesma tabela-verdade)
  const LG_NOME = {se:"se… então", e:"e", ou:"ou", sse:"se, e somente se"};
  function lgPassos(g){
    const {S, A, tipo, op, c} = g, nao = x => ({op:"at", i:x.i, n:!x.n}), l = x => A[x.i][x.n ? 1 : 0], a = S.a, b = S.b;
    const f = tipo === "neg" ? {se:{op:"e", a, b:nao(b)}, e:{op:"ou", a:nao(a), b:nao(b)}, ou:{op:"e", a:nao(a), b:nao(b)}, sse:{op:"sse", a, b:nao(b)}}[op] : {se:{op:"se", a:nao(b), b:nao(a)}, e:{op:"e", a:b, b:a}, ou:{op:"se", a:nao(a), b}, sse:{op:"sse", a:nao(a), b:nao(b)}}[op];
    if (lgTab(f) !== lgTab(c)) return null; const t1 = lgTxt(f, A), t2 = lgTxt(c, A), usa = [f.a, f.b].filter(x => x.n !== (x.i === a.i ? a.n : b.n));
    return {m:"s", l:[{t:`Ache o conectivo: “${LG_NOME[op]}”.`, r:`A = ${l(a)}. B = ${l(b)}.`}, {t:`${tipo === "neg" ? "Pediu a negação" : "Pediu a equivalente"}: ${g.rg.split(" ≡ ").slice(0, 2).join(" vira ")}.`, r:g.gt},
      {t:usa.length ? `Negue só o que a regra manda: ${usa.map(x => `~${x.i === a.i ? "A" : "B"} = ${l(x)}`).join("; ")}.` : "Nenhuma parte é negada.", r:""},
      {t:`Monte: ${t1}.`, r:t1 === t2 ? "É a alternativa certa." : `Na alternativa certa veio em outra forma, com a mesma tabela-verdade: ${t2}.`}]};
  }
  function siLogica(r, slot, ger){
    const gp = String(ger || "").split(":"), L = LETTERS.slice(0, r.cfg.alts), g = lgQuestao(L.length, gp[2] || null, gp[1] || null); if (!g) return null;
    const alts = [{f:g.c, ok:true}].concat(g.erradas.map(f => ({f, ok:false}))).sort(() => Math.random() - 0.5), gab = L[alts.findIndex(a => a.ok)];
    const en = g.tipo === "neg" ? `Considere a afirmação: “${lgCap(g.txS)}.” Uma negação lógica dessa afirmação é:` : `Considere a afirmação: “${lgCap(g.txS)}.” Uma afirmação logicamente equivalente a ela é:`;
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, logica:true, ger:`lg:${g.op}:${g.tipo}`,
      disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && LG_ASS.test(slot.assunto) ? String(slot.assunto) : "Estruturas lógicas: proposições, conectivos, negação e equivalência", pedido:String(slot.assunto || ""), inc:!slot.assunto,
      texto_base:"", enunciado:en, alternativas:Object.fromEntries(alts.map((a, i) => [L[i], lgCap(lgTxt(a.f, g.A)) + "."])), gabarito:gab,
      comentarios:Object.fromEntries(alts.map((a, i) => [L[i], a.ok ? `Certa: ${g.rg} — tem a mesma tabela-verdade ${g.tipo === "neg" ? "da negação" : "da afirmação"} nas 4 linhas.` : `Errada: ${g.porque(a.f)}`])),
      regra:g.rg, gatilho:g.gt, ps:lgPassos(g), fonte:"Tabela-verdade (conferida linha a linha pela Central)", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  function siLogicaCE(o, a){
    const out = [];
    const n = (o.ancs || []).length > 1 ? 4 : Math.min(12, Math.max(4, o.n || 4));
    for (let k = 0; k < n; k++){ const g = lgQuestao(2); if (!g) continue;
      const certo = Math.random() < 0.45, f = certo ? g.c : g.erradas.find(x => lgTxt(x, g.A) !== g.txS), txt = lgCap(lgTxt(f, g.A));
      out.push({disc:a.disc, tema:a.tema || "Estruturas lógicas: negação e equivalência", af:`${g.tipo === "neg" ? "A negação lógica" : "Uma proposição logicamente equivalente"} ${g.tipo === "neg" ? "de" : "a"} “${lgCap(g.txS)}” é “${txt}”.`, gab:certo ? "C" : "E",
        just:certo ? `Certo: ${g.rg}.` : `Errado: ${g.porque(f)} Correta: “${lgCap(lgTxt(g.c, g.A))}” (${g.rg}).`, regra:g.rg, fonte:"Tabela-verdade", resp:null, check:{gab:certo ? "C" : "E", semIa:true}, saved:false, base:null, ctxLei:"", semIa:true});
    }
    return out;
  }
