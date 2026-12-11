  // ---------- Verificação matemática das questões de Matemática e Raciocínio Lógico (21/10/2026) ----------
  // A questão traz um campo "verificacao" que a PÁGINA confere sozinha, sem depender de IA:
  //   calculo     → a expressão é calculada aqui e tem de dar o valor da alternativa correta (e nenhuma outra);
  //   equacao     → a solução informada tem de satisfazer as equações e só a alternativa correta pode satisfazê-las;
  //   sequencia   → a regra tem de gerar os termos dados e o termo pedido;
  //   logica      → tabela-verdade (equivalência, negação, tautologia, valor lógico ou argumento válido);
  //   categorica  → "todo/algum/nenhum A é B" testado em todos os modelos de conjuntos (diagramas de Venn);
  //   associacao  → todas as combinações são testadas: as pistas têm de levar a uma solução única, e só a correta vale nela.
  const VQ = {};
  // números em texto brasileiro: "R$ 1.380,00", "12,5%", "3/4", "0,25", "-2"
  function numerosDe(txt){
    const out = [], s = String(txt || "");
    const re = /(-?\d+)\s*\/\s*(\d+)|-?\d{1,3}(?:\.\d{3})+(?:,\d+)?|-?\d+(?:,\d+)?/g; let m;
    while ((m = re.exec(s))){
      if (m[1] !== undefined){ if (+m[2]) out.push(+m[1] / +m[2]); continue; }
      const v = +m[0].replace(/\./g, "").replace(",", ".");
      if (isFinite(v)) out.push(v);
      if (/^\s*%/.test(s.slice(re.lastIndex))) out.push(v / 100);
    }
    return out;
  }
  const igual = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
  // ---- expressões aritméticas (sem eval): + - * / ^, parênteses, funções e variáveis ----
  const FUN = {
    raiz:Math.sqrt, sqrt:Math.sqrt, abs:Math.abs, min:Math.min, max:Math.max, potencia:Math.pow, pow:Math.pow,
    piso:Math.floor, floor:Math.floor, teto:Math.ceil, ceil:Math.ceil, log:(x, b) => b === undefined ? Math.log10(x) : Math.log(x) / Math.log(b), ln:Math.log,
    arred:(x, n) => { const k = Math.pow(10, n || 0); return Math.round(x * k) / k; }, round:(x, n) => FUN.arred(x, n),
    mdc:(...a) => a.map(x => Math.abs(Math.round(x))).reduce((p, q) => { while (q){ [p, q] = [q, p % q]; } return p; }),
    mmc:(...a) => a.map(x => Math.abs(Math.round(x))).reduce((p, q) => p / FUN.mdc(p, q) * q),
    fat:n => { n = Math.round(n); if (n < 0 || n > 170) return NaN; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; },
    comb:(n, k) => FUN.fat(n) / (FUN.fat(k) * FUN.fat(n - k)), arranjo:(n, k) => FUN.fat(n) / FUN.fat(n - k), perm:n => FUN.fat(n)
  };
  FUN.fatorial = FUN.fat; FUN.C = FUN.comb; FUN.A = FUN.arranjo;
  function expr(src, vars){
    const s = String(src).replace(/,(?=\s*\d)/g, ",").replace(/×|·/g, "*").replace(/÷/g, "/").replace(/π/g, "pi").replace(/²/g, "^2").replace(/³/g, "^3");
    let i = 0;
    const ws = () => { while (/\s/.test(s[i] || "")) i++; };
    const peek = () => { ws(); return s[i]; };
    const err = m => { throw new Error(m + " na posição " + i + " de: " + src); };
    function num(){ ws(); const m = /^\d+(?:\.\d+)?(?:e[-+]?\d+)?/i.exec(s.slice(i)); if (!m) err("número esperado"); i += m[0].length; return +m[0]; }
    function prim(){
      const c = peek();
      if (c === "("){ i++; const v = soma(); if (peek() !== ")") err("falta )"); i++; return v; }
      if (/[\d.]/.test(c || "")) return num();
      const m = /^[A-Za-z_][A-Za-z_0-9]*/.exec(s.slice(i)); if (!m) err("símbolo inesperado");
      i += m[0].length; const nome = m[0];
      if (peek() === "("){
        i++; const args = [];
        if (peek() !== ")"){ args.push(soma()); while (peek() === ","){ i++; args.push(soma()); } }
        if (peek() !== ")") err("falta ) na função"); i++;
        const f = FUN[nome] || FUN[nome.toLowerCase()]; if (!f) err("função desconhecida " + nome);
        return f(...args);
      }
      if (nome === "pi") return Math.PI;
      if (vars && Object.prototype.hasOwnProperty.call(vars, nome)) return +vars[nome];
      err("variável desconhecida " + nome);
    }
    function un(){ const c = peek(); if (c === "-"){ i++; return -un(); } if (c === "+"){ i++; return un(); } return pot(); }
    function pot(){ const b = prim(); if (peek() === "^"){ i++; return Math.pow(b, un()); } return b; }
    function prod(){ let v = un(); for (;;){ const c = peek(); if (c === "*"){ i++; v *= un(); } else if (c === "/"){ i++; v /= un(); } else return v; } }
    function soma(){ let v = prod(); for (;;){ const c = peek(); if (c === "+"){ i++; v += prod(); } else if (c === "-"){ i++; v -= prod(); } else return v; } }
    const v = soma(); ws(); if (i < s.length) err("sobra texto");
    return v;
  }
  VQ.expr = expr;
  // números da expressão que não estão no enunciado (a conta não pode inventar dado)
  const CONST_OK = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 24, 30, 31, 60, 100, 360, 365, 1000, 3600, 0.5, 0.01, 0.1]);
  function dadosInventados(expressao, texto){
    const usados = (String(expressao).match(/\d+(?:\.\d+)?/g) || []).map(Number);
    const tem = numerosDe(texto);
    return usados.filter(n => !CONST_OK.has(n) && !tem.some(t => igual(t, n) || igual(t / 100, n) || igual(t * 100, n) || igual(1 + t / 100, n) || igual(1 - t / 100, n)));
  }
  // ---- lógica proposicional ----
  function formula(src){
    const s = String(src).replace(/<->|↔|⟷|\bsse\b/g, "≡").replace(/->|→|⟶/g, "⇒").replace(/∧|&&|&|\^/g, "∧").replace(/∨|\|\||\||\bv\b/g, "∨").replace(/⊻|⊕|\bxor\b/g, "⊕").replace(/¬|~|!/g, "¬");
    let i = 0; const vars = new Set();
    const ws = () => { while (/\s/.test(s[i] || "")) i++; };
    const peek = () => { ws(); return s[i]; };
    const err = m => { throw new Error(m + " em: " + src); };
    function at(){
      const c = peek();
      if (c === "("){ i++; const f = bic(); if (peek() !== ")") err("falta )"); i++; return f; }
      if (c === "¬"){ i++; const f = at(); return v => !f(v); }
      const m = /^[a-uw-zA-UW-Z]\w*/.exec(s.slice(i)); if (!m) err("proposição esperada");
      i += m[0].length; const n = m[0]; vars.add(n); return v => !!v[n];
    }
    function e(){ let f = at(); while (peek() === "∧"){ i++; const g = at(), a = f; f = v => a(v) && g(v); } return f; }
    function o(){ let f = e(); while (peek() === "∨"){ i++; const g = e(), a = f; f = v => a(v) || g(v); } return f; }
    function x(){ let f = o(); while (peek() === "⊕"){ i++; const g = o(), a = f; f = v => a(v) !== g(v); } return f; }
    function imp(){ const f = x(); if (peek() === "⇒"){ i++; const g = imp(); return v => !f(v) || g(v); } return f; }
    function bic(){ let f = imp(); while (peek() === "≡"){ i++; const g = imp(), a = f; f = v => a(v) === g(v); } return f; }
    const f = bic(); ws(); if (i < s.length) err("sobra texto");
    return {f, vars};
  }
  function valoracoes(vars){
    const vs = [...vars], out = [];
    for (let m = 0; m < 1 << vs.length; m++) out.push(Object.fromEntries(vs.map((v, k) => [v, !!(m >> k & 1)])));
    return out;
  }
  // ---- lógica categórica (todo, algum, nenhum): modelos = quais regiões do diagrama de Venn têm elementos ----
  function categorica(src){
    const t = String(src).trim().replace(/\s+/g, " ").replace(/[.;]$/, "");
    const neg = /^(?:não é verdade que|~|¬)\s*/i.exec(t);
    if (neg){ const g = categorica(t.slice(neg[0].length)); return {sets:g.sets, f:m => !g.f(m)}; }
    let m;
    const n = x => x.trim().toLowerCase().replace(/^(?:o|a|os|as|um|uma)\s+/, "");
    if ((m = /^(?:todo|toda|todos os|todas as|qualquer)\s+(.+?)\s+(?:é|são)\s+(.+)$/i.exec(t))) { const [A, B] = [n(m[1]), n(m[2])]; return {sets:[A, B], f:M => M.regs.every(r => !(r & M.ix[A]) || (r & M.ix[B]))}; }
    if ((m = /^(?:nenhum|nenhuma)\s+(.+?)\s+(?:é|são)\s+(.+)$/i.exec(t))) { const [A, B] = [n(m[1]), n(m[2])]; return {sets:[A, B], f:M => M.regs.every(r => !(r & M.ix[A] && r & M.ix[B]))}; }
    if ((m = /^(?:algum|alguma|alguns|algumas|existe|há)\s+(.+?)\s+(?:que\s+)?(?:não é|não são)\s+(.+)$/i.exec(t))) { const [A, B] = [n(m[1]), n(m[2])]; return {sets:[A, B], f:M => M.regs.some(r => r & M.ix[A] && !(r & M.ix[B]))}; }
    if ((m = /^(?:algum|alguma|alguns|algumas|existe|há)\s+(.+?)\s+(?:que\s+)?(?:é|são)\s+(.+)$/i.exec(t))) { const [A, B] = [n(m[1]), n(m[2])]; return {sets:[A, B], f:M => M.regs.some(r => r & M.ix[A] && r & M.ix[B])}; }
    throw new Error("frase categórica não reconhecida: " + src);
  }
  function modelosCat(sets){
    const S = [...new Set(sets)]; if (S.length > 4) throw new Error("conjuntos demais");
    const ix = Object.fromEntries(S.map((s, k) => [s, 1 << k])), R = 1 << S.length, out = [];
    for (let m = 0; m < 1 << R; m++){ const regs = []; for (let r = 0; r < R; r++) if (m >> r & 1) regs.push(r); out.push({ix, regs}); }
    return out;
  }
  // ---- associação / ordenação por força bruta ----
  function permutacoes(n){ const out = [], a = [...Array(n).keys()]; const go = k => { if (k === n){ out.push(a.slice()); return; } for (let i = k; i < n; i++){ [a[k], a[i]] = [a[i], a[k]]; go(k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; go(0); return out; }
  function resolverAssoc(v){
    const cats = Object.entries(v.categorias || {}).map(([nome, vals]) => [nome, vals.map(String)]);
    if (cats.length < 2) throw new Error("são precisas ao menos duas categorias");
    const n = cats[0][1].length;
    if (n > 6 || cats.some(([, vs]) => vs.length !== n)) throw new Error("as categorias têm de ter o mesmo número de itens (até 6)");
    const onde = {};   // valor → [categoria, índice]
    cats.forEach(([, vs], c) => vs.forEach((x, k) => { const key = x.toLowerCase(); if (onde[key]) throw new Error("valor repetido entre categorias: " + x); onde[key] = [c, k]; }));
    const numCat = cats.map(([nome, vs]) => vs.every(x => /^-?\d+$/.test(x)) ? nome.toLowerCase() : null);
    // compila uma pista: devolve função(sol) → booleano; sol[c][e] = índice do valor da categoria c na entidade e
    function compila(src){
      const s = String(src); let i = 0;
      const ws = () => { while (/\s/.test(s[i] || "")) i++; };
      const peek = () => { ws(); return s[i]; };
      const err = m => { throw new Error(m + " em: " + src); };
      function nome(){ ws(); if (s[i] === '"'){ const j = s.indexOf('"', i + 1); const t = s.slice(i + 1, j); i = j + 1; return t; } const m = /^[A-Za-zÀ-ÿ_][\wÀ-ÿ-]*/.exec(s.slice(i)); if (!m) err("nome esperado"); i += m[0].length; return m[0]; }
      const ent = x => { const o = onde[x.toLowerCase()]; if (!o) err("valor desconhecido: " + x); const [c, k] = o; return sol => c === 0 ? k : sol[c].indexOf(k); };
      function termo(){
        ws();
        if (/^abs\s*\(/i.test(s.slice(i))){ i = s.indexOf("(", i) + 1; const t = arit(); if (peek() !== ")") err("falta )"); i++; if (!t.num) err("abs precisa de número"); return {num:sol => Math.abs(t.num(sol))}; }
        const c = s[i];
        if (/\d/.test(c || "")){ const m = /^\d+/.exec(s.slice(i)); i += m[0].length; return {num:() => +m[0]}; }
        if (c === "("){ i++; const t = arit(); if (peek() !== ")") err("falta )"); i++; return t; }
        const x = nome();
        if (peek() === "("){
          i++; const arg = nome(); if (peek() !== ")") err("falta )"); i++;
          const cn = numCat.indexOf(x.toLowerCase()); if (cn < 0) err("categoria numérica desconhecida: " + x);
          const e = ent(arg); return {num:sol => +cats[cn][1][cn === 0 ? e(sol) : sol[cn][e(sol)]]};
        }
        return {val:x};
      }
      function arit(){
        let t = termo();
        for (;;){ const c = peek(); if (c === "+" || c === "-"){ i++; const u = termo(), a = t; if (!a.num || !u.num) err("conta com valor não numérico"); t = c === "+" ? {num:sol => a.num(sol) + u.num(sol)} : {num:sol => a.num(sol) - u.num(sol)}; } else return t; }
      }
      function cmp(){
        const a = arit(); ws();
        const m = /^(!=|<=|>=|=|<|>|≠)/.exec(s.slice(i)); if (!m) err("comparação esperada"); i += m[0].length;
        const b = arit(), op = m[0];
        if (a.val !== undefined && b.val !== undefined){
          if (op !== "=" && op !== "!=" && op !== "≠") err("só = e != entre nomes");
          const ea = ent(a.val), eb = ent(b.val); return op === "=" ? sol => ea(sol) === eb(sol) : sol => ea(sol) !== eb(sol);
        }
        if (!a.num || !b.num) err("compare nomes com nomes ou números com números");
        const F = {"=":(x, y) => x === y, "!=":(x, y) => x !== y, "≠":(x, y) => x !== y, "<":(x, y) => x < y, ">":(x, y) => x > y, "<=":(x, y) => x <= y, ">=":(x, y) => x >= y}[op];
        return sol => F(a.num(sol), b.num(sol));
      }
      function neg(){
        if (peek() === "!" && s[i + 1] !== "="){ i++; const f = neg(); return sol => !f(sol); }
        if (peek() === "("){ const i0 = i; try { i++; const f = disj(); if (peek() !== ")") throw 0; i++; return f; } catch(_){ i = i0; } }
        return cmp();
      }
      function conj(){ let f = neg(); while (peek() === "&"){ i++; const g = neg(), a = f; f = sol => a(sol) && g(sol); } return f; }
      function disj(){ let f = conj(); while (peek() === "|"){ i++; const g = conj(), a = f; f = sol => a(sol) || g(sol); } return f; }
      const f = disj(); ws(); if (i < s.length) err("sobra texto");
      return f;
    }
    const pistas = (v.pistas || []).map(compila);
    const perms = permutacoes(n), sols = [], sol = cats.map((_, c) => c === 0 ? [...Array(n).keys()] : null);
    let testadas = 0;
    const go = c => {
      if (sols.length > 1) return;
      if (c === cats.length){ testadas++; if (pistas.every(p => p(sol))) sols.push(sol.map(x => x.slice())); return; }
      for (const p of perms){ sol[c] = p; go(c + 1); if (sols.length > 1) return; }
    };
    if (Math.pow(perms.length, cats.length - 1) > 3e6) throw new Error("combinações demais para conferir");
    go(1);
    return {sols, testadas, compila, cats};
  }
  // ---- conferência principal ----
  // q: a questão gerada (alternativas, gabarito, enunciado, texto_base, verificacao). Devolve {ok, motivo, prova}
  function verificarMat(q, modo){
    const v = q && q.verificacao, L = Object.keys((q && q.alternativas) || {}), gab = q && q.gabarito;
    if (!v || !v.tipo) return {ok:false, motivo:'faltou o campo "verificacao" com a conta ou a lógica da questão'};
    const txt = [q.texto_base, q.enunciado].join(" ");
    const pede = String(v.pede || "").toLowerCase();
    const exatamenteUma = (vals, alvo) => { const certas = L.filter(l => vals[l] === alvo); return certas.length === 1 && certas[0] === gab ? "" : certas.length === 0 ? "nenhuma alternativa bate" : certas.length > 1 ? `mais de uma alternativa bate (${certas.join(", ")})` : `a alternativa que bate é a ${certas[0]}, não a ${gab}`; };
    try {
      if (v.tipo === "calculo" || v.tipo === "sequencia" || v.tipo === "equacao"){
        const vals = v.valores || {};
        if (!L.every(l => typeof vals[l] === "number" || isFinite(+vals[l]))) return {ok:false, motivo:'"valores" tem de trazer o número de cada alternativa'};
        for (const l of L){ const ns = numerosDe(q.alternativas[l]); if (!ns.some(n => igual(n, +vals[l]) || igual(n / 100, +vals[l]) || igual(n, +vals[l] * 100))) return {ok:false, motivo:`o valor informado para a alternativa ${l} (${vals[l]}) não aparece no texto dela`}; }
        let r, prova;
        if (v.tipo === "calculo"){
          r = expr(v.expressao);
          const inv = dadosInventados(v.expressao, txt);
          if (inv.length) return {ok:false, motivo:`a conta usa número que não está no enunciado (${inv.join(", ")})`};
          prova = `${v.expressao} = ${+r.toFixed(6)}`;
        } else if (v.tipo === "sequencia"){
          const termos = (v.termos || []).map(Number);
          if (termos.length < 3) return {ok:false, motivo:"a sequência precisa de ao menos 3 termos dados"};
          for (let k = 0; k < termos.length; k++){ const t = expr(v.regra, {n:k + 1}); if (!igual(t, termos[k])) return {ok:false, motivo:`a regra ${v.regra} não gera o ${k + 1}º termo (${termos[k]}), dá ${t}`}; }
          if (!termos.every(t => numerosDe(txt).some(x => igual(x, t)))) return {ok:false, motivo:"os termos da verificação não estão no enunciado"};
          r = expr(v.regra, {n:+v.n_pedido}); prova = `regra ${v.regra} confere com os ${termos.length} termos dados; termo ${v.n_pedido} = ${+r.toFixed(6)}`;
        } else {
          const sol = v.solucao || {}, eqs = v.equacoes || [];
          if (!eqs.length) return {ok:false, motivo:"faltaram as equações"};
          for (const e of eqs){ const [a, b] = String(e).split(/=(?!=)/); if (b === undefined) return {ok:false, motivo:"equação sem sinal de igual: " + e}; if (!igual(expr(a, sol), expr(b, sol))) return {ok:false, motivo:`a solução informada não satisfaz ${e}`}; }
          for (const c of (v.condicoes || [])){ const m = /^(.+?)(<=|>=|<|>|!=)(.+)$/.exec(c); if (m){ const A = expr(m[1], sol), B = expr(m[3], sol); const okc = {"<":A < B, ">":A > B, "<=":A <= B, ">=":A >= B, "!=":!igual(A, B)}[m[2]]; if (!okc) return {ok:false, motivo:"a solução não cumpre a condição " + c}; } }
          // com uma incógnita, nenhuma outra alternativa pode satisfazer as mesmas equações e condições
          const xs = Object.keys(sol);
          if (xs.length === 1 && String(v.pergunta || xs[0]).trim() === xs[0]){
            const out = L.filter(l => l !== gab && eqs.every(e => { const [a, b] = String(e).split(/=(?!=)/); const s2 = {[xs[0]]:+vals[l]}; try { return igual(expr(a, s2), expr(b, s2)); } catch(_){ return false; } }) && (v.condicoes || []).every(c => { const m = /^(.+?)(<=|>=|<|>|!=)(.+)$/.exec(c); if (!m) return true; const s2 = {[xs[0]]:+vals[l]}; const A = expr(m[1], s2), B = expr(m[3], s2); return {"<":A < B, ">":A > B, "<=":A <= B, ">=":A >= B, "!=":!igual(A, B)}[m[2]]; }));
            if (out.length) return {ok:false, motivo:`a alternativa ${out[0]} também satisfaz as equações`};
          }
          r = expr(v.pergunta || xs[0], sol); prova = `${eqs.join("; ")} com ${xs.map(k => k + " = " + sol[k]).join(", ")} confere; resposta ${+r.toFixed(6)}`;
        }
        if (!isFinite(r)) return {ok:false, motivo:"a conta não dá um número"};
        const bate = Object.fromEntries(L.map(l => [l, igual(+vals[l], r)]));
        const e = exatamenteUma(bate, true); if (e) return {ok:false, motivo:`a conta dá ${+r.toFixed(6)}: ${e}`};
        return {ok:true, prova:`Conta refeita pela página: ${prova}, que é a alternativa ${gab} (as outras dão valores diferentes).`};
      }
      if (v.tipo === "logica"){
        const fs = v.formulas || {}; if (!L.every(l => fs[l])) return {ok:false, motivo:'"formulas" tem de trazer a fórmula de cada alternativa'};
        const F = Object.fromEntries(L.map(l => [l, formula(fs[l])]));
        const vars = new Set(); Object.values(F).forEach(x => x.vars.forEach(y => vars.add(y)));
        let base = null, prem = [];
        if (v.enunciado) { base = formula(v.enunciado); base.vars.forEach(y => vars.add(y)); }
        if (Array.isArray(v.premissas)) { prem = v.premissas.map(formula); prem.forEach(p => p.vars.forEach(y => vars.add(y))); }
        if (vars.size > 7) return {ok:false, motivo:"proposições demais"};
        const VS = valoracoes(vars);
        let vale;
        if (pede.startsWith("equival")) { if (!base) return {ok:false, motivo:"falta o enunciado"}; vale = l => VS.every(x => F[l].f(x) === base.f(x)); }
        else if (pede.startsWith("nega")) { if (!base) return {ok:false, motivo:"falta o enunciado"}; vale = l => VS.every(x => F[l].f(x) === !base.f(x)); }
        else if (pede.startsWith("tautolog")) vale = l => VS.every(x => F[l].f(x));
        else if (pede.startsWith("contradi")) vale = l => VS.every(x => !F[l].f(x));
        else if (pede.startsWith("conclus") || pede.startsWith("argument")) { if (!prem.length) return {ok:false, motivo:"faltam as premissas"}; if (!VS.some(x => prem.every(p => p.f(x)))) return {ok:false, motivo:"as premissas são contraditórias"}; vale = l => VS.every(x => !prem.every(p => p.f(x)) || F[l].f(x)); }
        else if (pede.startsWith("verdad") || pede.startsWith("fals")) { const val = v.valoracao || {}; if (![...vars].every(y => typeof val[y] === "boolean")) return {ok:false, motivo:'"valoracao" tem de dar V ou F (true/false) a cada proposição'}; const w = pede.startsWith("verdad"); vale = l => F[l].f(val) === w; }
        else return {ok:false, motivo:'"pede" tem de ser equivalente, negacao, tautologia, contradicao, conclusao, verdadeira ou falsa'};
        const certas = Object.fromEntries(L.map(l => [l, vale(l)]));
        const inc = /incorret|nao|não/.test(String(v.comando || "")), alvo = !inc;
        const e = exatamenteUma(certas, alvo); if (e) return {ok:false, motivo:`na tabela-verdade, ${e}`};
        return {ok:true, prova:`Tabela-verdade conferida pela página (${VS.length} linhas): só a alternativa ${gab} ${inc ? "não " : ""}é ${pede.startsWith("equival") ? "equivalente ao enunciado" : pede.startsWith("nega") ? "a negação do enunciado" : pede.startsWith("conclus") || pede.startsWith("argument") ? "conclusão válida das premissas" : pede.startsWith("tautolog") ? "tautologia" : pede.startsWith("contradi") ? "contradição" : pede.startsWith("verdad") ? "verdadeira" : "falsa"}.`};
      }
      if (v.tipo === "categorica"){
        const fs = v.formulas || {}; if (!L.every(l => fs[l])) return {ok:false, motivo:'"formulas" tem de trazer a frase de cada alternativa'};
        const F = Object.fromEntries(L.map(l => [l, categorica(fs[l])]));
        const base = v.enunciado ? categorica(v.enunciado) : null, prem = (v.premissas || []).map(categorica);
        const sets = [].concat(...Object.values(F).map(x => x.sets), base ? base.sets : [], ...prem.map(p => p.sets));
        const M = modelosCat(sets);
        let vale;
        if (pede.startsWith("nega")) vale = l => M.every(m => F[l].f(m) === !base.f(m));
        else if (pede.startsWith("equival")) vale = l => M.every(m => F[l].f(m) === base.f(m));
        else if (pede.startsWith("conclus") || pede.startsWith("argument")) { if (!M.some(m => prem.every(p => p.f(m)))) return {ok:false, motivo:"as premissas são contraditórias"}; vale = l => M.every(m => !prem.every(p => p.f(m)) || F[l].f(m)); }
        else return {ok:false, motivo:'"pede" tem de ser negacao, equivalente ou conclusao'};
        const inc = /incorret|nao|não/.test(String(v.comando || ""));
        const e = exatamenteUma(Object.fromEntries(L.map(l => [l, vale(l)])), !inc); if (e) return {ok:false, motivo:`nos diagramas de conjuntos, ${e}`};
        return {ok:true, prova:`Conferida pela página em todos os ${M.length} arranjos possíveis dos conjuntos: só a alternativa ${gab} ${inc ? "não " : ""}é ${pede.startsWith("nega") ? "a negação" : pede.startsWith("equival") ? "equivalente" : "conclusão válida"}.`};
      }
      if (v.tipo === "associacao"){
        const fs = v.afirmacoes || {}; if (!L.every(l => fs[l])) return {ok:false, motivo:'"afirmacoes" tem de trazer a afirmação de cada alternativa, na mesma notação das pistas'};
        const R = resolverAssoc(v);
        if (!R.sols.length) return {ok:false, motivo:"as pistas não têm solução"};
        if (R.sols.length > 1) return {ok:false, motivo:"as pistas admitem mais de uma solução"};
        const s0 = R.sols[0], inc = /incorret|falsa|nao|não/.test(String(v.comando || ""));
        const e = exatamenteUma(Object.fromEntries(L.map(l => [l, R.compila(fs[l])(s0)])), !inc); if (e) return {ok:false, motivo:`na solução única, ${e}`};
        const tabela = R.cats[0][1].map((x, k) => [x, ...R.cats.slice(1).map(([, vs], c) => vs[s0[c + 1][k]])].join(" – ")).join("; ");
        return {ok:true, prova:`Resolvido pela página testando todas as combinações: a solução é única (${tabela}) e só a alternativa ${gab} ${inc ? "é falsa" : "é verdadeira"} nela.`};
      }
      return {ok:false, motivo:`tipo de verificação desconhecido: ${v.tipo}`};
    } catch(e){ return {ok:false, motivo:"a verificação não pôde ser lida (" + String(e.message || e).slice(0, 160) + ")"}; }
  }
  VQ.verificar = verificarMat;
  const PROMPT_MAT = `\nVERIFICAÇÃO OBRIGATÓRIA (a página confere sozinha; questão que não passar é descartada):
Inclua no JSON o campo "verificacao", num destes formatos:
- Conta: {"tipo":"calculo","expressao":"expressão aritmética com os dados do enunciado, ex.: 1200*(1+0.05*3)","valores":{"A":1300,"B":1380,...}} — "valores" é o número que aparece em cada alternativa (na mesma unidade). Use só + - * / ^ ( ) e as funções raiz, abs, min, max, mdc, mmc, fat, comb, arranjo, arred(x,n), pi. Ponto como separador decimal na expressão. A expressão tem de usar os números do enunciado.
- Equação ou sistema: {"tipo":"equacao","equacoes":["2*x+3=11"],"solucao":{"x":4},"pergunta":"x","condicoes":["x>0"],"valores":{...}}.
- Sequência: {"tipo":"sequencia","termos":[2,5,8,11],"regra":"3*n-1","n_pedido":6,"valores":{...}}.
- Lógica proposicional: {"tipo":"logica","pede":"equivalente | negacao | tautologia | contradicao | conclusao | verdadeira | falsa","enunciado":"p -> q","premissas":["p -> q","p"],"valoracao":{"p":true,"q":false},"formulas":{"A":"~q -> ~p",...},"comando":"correta ou incorreta"} — use ~ (não), ^ (e), v (ou), xor (ou exclusivo), -> (se... então), <-> (se e somente se); proposições com letras como p, q, r, s.
- Lógica com todo/algum/nenhum: {"tipo":"categorica","pede":"negacao | equivalente | conclusao","enunciado":"todo policial é atento","premissas":[...],"formulas":{"A":"algum policial não é atento",...}} — use só as formas "todo X é Y", "nenhum X é Y", "algum X é Y", "algum X não é Y", com cada conjunto numa palavra.
- Associação ou ordenação: {"tipo":"associacao","categorias":{"pessoa":["Ana","Bia","Caio"],"posto":["cabo","sargento","soldado"],"ordem":["1","2","3"]},"pistas":["Ana != cabo","ordem(Bia) < ordem(Caio)","abs(ordem(Ana) - ordem(Caio)) = 1"],"afirmacoes":{"A":"Ana = sargento",...},"comando":"correta ou incorreta"} — valores sem espaço e sem repetir entre categorias; ordem(X) é o número da categoria numérica de quem tem X; use =, !=, <, >, &, |, !. As pistas têm de levar a uma solução única.
A alternativa correta tem de ser a única que bate com a verificação. Não use número que não esteja no enunciado.`;
  VQ.prompt = PROMPT_MAT;
  // Certo/Errado: a página calcula se a afirmação é verdadeira e compara com o gabarito (C ou E)
  function verificarCE(x){
    const v = x && x.verificacao, gab = String((x && x.gabarito) || "").trim().toUpperCase()[0];
    if (!v || !v.tipo) return {ok:false, motivo:'faltou a "verificacao"'};
    let verdade, prova;
    try {
      if (v.tipo === "calculo"){
        const r = expr(v.expressao), af = +v.afirmado;
        if (!isFinite(af) || !numerosDe(x.afirmacao).some(n => igual(n, af) || igual(n / 100, af))) return {ok:false, motivo:"o valor afirmado não está no texto do item"};
        const inv = dadosInventados(v.expressao, x.afirmacao); if (inv.length) return {ok:false, motivo:`a conta usa número que não está no item (${inv.join(", ")})`};
        verdade = igual(r, af); prova = `${v.expressao} = ${+r.toFixed(6)}; o item afirma ${af}`;
      } else if (v.tipo === "logica"){
        const F = formula(v.formula), vars = new Set(F.vars); let base = null, prem = [];
        if (v.enunciado){ base = formula(v.enunciado); base.vars.forEach(y => vars.add(y)); }
        if (Array.isArray(v.premissas)){ prem = v.premissas.map(formula); prem.forEach(p => p.vars.forEach(y => vars.add(y))); }
        const VS = valoracoes(vars), pede = String(v.pede || "").toLowerCase();
        if (pede.startsWith("equival")) verdade = VS.every(z => F.f(z) === base.f(z));
        else if (pede.startsWith("nega")) verdade = VS.every(z => F.f(z) === !base.f(z));
        else if (pede.startsWith("tautolog")) verdade = VS.every(z => F.f(z));
        else if (pede.startsWith("conclus") || pede.startsWith("argument")) verdade = VS.every(z => !prem.every(p => p.f(z)) || F.f(z));
        else if (pede.startsWith("verdad")) verdade = F.f(v.valoracao || {});
        else return {ok:false, motivo:'"pede" desconhecido'};
        prova = `tabela-verdade com ${VS.length} linhas`;
      } else if (v.tipo === "categorica"){
        const F = categorica(v.formula), base = v.enunciado ? categorica(v.enunciado) : null, prem = (v.premissas || []).map(categorica), pede = String(v.pede || "").toLowerCase();
        const M = modelosCat([].concat(F.sets, base ? base.sets : [], ...prem.map(p => p.sets)));
        if (pede.startsWith("nega")) verdade = M.every(m => F.f(m) === !base.f(m));
        else if (pede.startsWith("equival")) verdade = M.every(m => F.f(m) === base.f(m));
        else verdade = M.every(m => !prem.every(p => p.f(m)) || F.f(m));
        prova = `${M.length} arranjos dos conjuntos`;
      } else if (v.tipo === "associacao"){
        const R = resolverAssoc(v);
        if (R.sols.length !== 1) return {ok:false, motivo:R.sols.length ? "as pistas admitem mais de uma solução" : "as pistas não têm solução"};
        verdade = R.compila(v.afirmacao)(R.sols[0]); prova = "solução única, achada testando todas as combinações";
      } else return {ok:false, motivo:"tipo de verificação desconhecido"};
    } catch(e){ return {ok:false, motivo:"a verificação não pôde ser lida (" + String(e.message || e).slice(0, 120) + ")"}; }
    if ((gab === "C") !== verdade) return {ok:false, motivo:`pela conferência da página o item é ${verdade ? "Certo" : "Errado"}`};
    return {ok:true, prova:`Conferido pela página (${prova}): o item é ${verdade ? "Certo" : "Errado"}.`};
  }
  VQ.verificarCE = verificarCE;
  VQ.promptCE = `\nVERIFICAÇÃO OBRIGATÓRIA DOS ITENS DE MATEMÁTICA E RACIOCÍNIO LÓGICO (a página confere cada um; item que não passar é descartado): cada item traz "verificacao" num destes formatos: {"tipo":"calculo","expressao":"conta com os números do item","afirmado":valor que o item afirma}; {"tipo":"logica","pede":"equivalente | negacao | tautologia | conclusao | verdadeira","enunciado":"p -> q","premissas":[...],"valoracao":{...},"formula":"~q -> ~p"}; {"tipo":"categorica","pede":"negacao | equivalente | conclusao","enunciado":"todo X é Y","premissas":[...],"formula":"algum X não é Y"}; {"tipo":"associacao","categorias":{...},"pistas":[...],"afirmacao":"Ana = cabo"}. Mesma notação da questão de múltipla escolha (~, ^, v, ->, <->; =, !=, <, >, ordem(X)).`;
  function ehMatDisc(d){ return /Matem|Racioc/.test(d || ""); }   // declaração (içada): pode ser usada antes deste módulo ser lido
  VQ.ehMat = ehMatDisc;
  if (window.__SEED && window.__lei) window.__lei.VQ = VQ;   // só no teste (dev/harness)
