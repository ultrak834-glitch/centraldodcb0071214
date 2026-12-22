  // ---------- 22/12/2026 (50ª rodada): Bancada de lógica. Cole a frase da questão: negação, equivalentes, tabela-verdade e alternativas conferidas ----------
  // Lê a frase em português (se… então, e, ou, ou… ou, se e somente se, nem, todo, algum, nenhum), separa as partes e confere tudo por
  // força bruta: tabela-verdade (até 8 partes) ou, com todo/algum/nenhum e pessoas, todas as formas de os grupos se cruzarem (até 4 grupos).
  // A leitura aparece na tela ("P: …, Q: …"): se a frase foi mal separada, dá para ver. Nada passa pela IA.
  const BL_VB = new Set(("é são era eram foi foram será serão seja sejam fosse sou somos está estão estava estavam esteve estará estou tem têm tinha tinham terá terão tenho teve há houve havia haverá faz fazem fez fará faço vai vão vou irá iria pode podem pôde poderá poderão posso deve devem devo deverá quer querem quero sabe sabem sei diz dizem disse vem vêm veio virá traz trazem trouxe põe dá dão deu dará lê leem leio vê veem vejo viu fica ficam fico ficou "
    + "estuda estudam estudo trabalha trabalham chove venta neva viaja viajam viajo passa passam passo usa usam uso gosta gostam gosto mora moram moro joga jogam jogo canta cantam danço dança dançam corre correm corro come comem como bebe bebem bebo dorme dormem durmo escreve escrevem fala falam falo anda andam ando nada nadam compra compram compro vende vendem paga pagam pago ganha ganham ganho perde perdem perco vence vencem chega chegam chego sai saem saio entra entram entro cumpre cumprem cumpro recebe recebem recebo acorda acordam acordo almoça janta conhece conhecem conheço acerta acertam acerto erra erram erro enfrenta enfrentam enfrento abre abrem fecha fecham começa começam termina terminam acaba acabam cai caem sobe sobem desce descem mente mentem minto pratica praticam ama amam amo odeia vota votam voto assina assinam arquiva julga julgam decide decidem prende prendem age agem dirige dirigem dirijo toca tocam toco pinta pintam cozinha cozinham ajuda ajudam precisa precisam preciso consegue conseguem consigo aprende aprendem ensina ensinam leciona atende atendem investiga investigam prefere preferem prefiro existe existem torna tornam permanece permanecem aumenta aumentam diminui funciona funcionam quebra late voa voam pertence pertencem possui possuem mede pesa custa custam vale valem serve servem cresce crescem morre vive vivem nasce segue seguem leva levam pega pegam pede pedem responde respondem pensa pensam acredita acreditam encontra encontram visita visitam assiste assistem participa participam merece merecem casa casam").split(" "));
  const BL_NV = /^(?:museu|europeu|judeu|ateu|réu|céu|véu|chapéu|troféu|seu|meu|teu|liceu|apogeu|grou|ou|eu|sou|tiu)$/, BL_DET = new Set("o a os as um uma uns umas do da dos das no na nos nas ao à aos às de em por pelo pela com sem para seu sua seus suas meu minha meus minhas nosso nossa este esta esse essa aquele aquela cada todo toda qualquer algum alguma nenhum nenhuma mais muito".split(" "));
  const blW = s => String(s).split(/\s+/).filter(Boolean), blPl = w => w.toLowerCase().replace(/^[“"'(]+|[”"'),.;:!?]+$/g, ""), blAc = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function blVerb(ws){   // posição do verbo principal; -1 = não achei
    let r = -1;
    for (let i = 0; i < ws.length; i++){ const w = blPl(ws[i]), a = i ? blPl(ws[i - 1]) : ""; if (BL_NV.test(w)) continue;
      if (!(BL_VB.has(w) || w.length > 3 && /(?:[a-zç]ou|[a-zç][ei]u|[aei]ram|ava|avam|[aei]r[áa]o|[aei]rá|[aei]rão|[aei]ria|[aei]riam|[aei]ssem?|[aei]rem)$/.test(w) && !/(?:aria|eria)$/.test(w.replace(/^(?:seria|poderia|teria|deveria|faria|haveria)$/, "")) || i && /^(?:não|nunca)$/.test(a))) continue;
      if (BL_DET.has(a) && !/^(?:é|são|foi|foram|está|estão)$/.test(w)) continue; if (a === "que" && i > 1){ if (r < 0) r = i; continue; } return i; }
    // presente regular fora da lista: palavra em -a, -e, -am, -em logo depois de um nome e antes de artigo, preposição, "não" ou do fim
    if (r < 0) for (let i = 1; i < ws.length; i++){ const w = blPl(ws[i]), a = blPl(ws[i - 1]), d = blPl(ws[i + 1] || ""); if (w.length > 3 && /(?:a|e|am|em)$/.test(w) && !BL_DET.has(w) && !BL_DET.has(a) && a !== "não" && (i === 1 ? /^\p{Lu}/u.test(ws[0]) : BL_DET.has(blPl(ws[0]))) && (!d || BL_DET.has(d) || d === "não") && !/(?:ente|ante|ável|ivel|ncia|dade|agem)$/.test(w)) return i; }
    return r;
  }
  const blTem = s => blVerb(blW(s)) >= 0, blMin = s => { const w = blPl(blW(s)[0] || ""); return BL_DET.has(w) || BL_VB.has(w) || /^(?:não|se|ou|quando|eu|ele|ela|nós|existe|há|alguns|algumas|todos|todas|pelo|nem|este|isso|hoje|amanhã)$/.test(w) || blVerb([w]) === 0 ? s.charAt(0).toLowerCase() + s.slice(1) : s; };
  const blLimpa = s => blMin(String(s || "").replace(/[“”"«»]/g, "").replace(/\s+/g, " ").trim().replace(/^(?:\(?[A-Ea-e]\)|[A-E]\s*[-–.)]|\(?(?:I{1,3}|IV|VI{0,3}|IX|X)\s*[-–.)]|[•●▪–-]|\d{1,2}\s*[.)])\s*/, "").replace(/^(?:logo|portanto|assim|conclui-se que|então|consequentemente)\s*,?\s+/i, "").replace(/[\s.;,:!]+$/, "").trim());
  // chave das partes: sem acento, artigo e "não"; duas chaves são a mesma parte quando as palavras têm o mesmo radical, na mesma ordem
  const blKey = s => blW(blAc(s.toLowerCase()).replace(/[^\p{L}\d\s-]/gu, " ")).filter(w => !/^(?:o|a|os|as|um|uma|eu|ele|ela|que)$/.test(w));
  const blEq1 = (a, b) => { if (a === b) return true; let i = 0; while (i < a.length && a[i] === b[i]) i++; return i >= Math.max(3, Math.min(a.length, b.length) - 2) && Math.abs(a.length - b.length) < 4; };
  const blEq = (a, b) => { if (a.length > b.length) [a, b] = [b, a]; const d = b.length - a.length; if (d && d < 3 && a.length > 2 && blEq1(a[0], b[0]) && blEq1(a[a.length - 1], b[b.length - 1])){ let j = 0; for (const w of b) if (j < a.length && blEq1(a[j], w)) j++; if (j === a.length) return true; } if (!a.length || d > 3 || d && a.length < 2 && a[0].length < 5) return false; return a.every((w, i) => blEq1(w, b[i + d])); };
  function blNega(t){   // frase simples negada
    const ws = blW(t), n = ws.findIndex(w => /^(?:não|nunca)$/i.test(w)); if (n >= 0) return ws.filter((_, i) => i !== n).join(" ");
    let v = blVerb(ws); if (v < 0) return "não é verdade que " + t; if (v && /^(?:se|me|lhe|nos)$/i.test(ws[v - 1])) v--; ws.splice(v, 0, "não"); return ws.join(" ");
  }
  const BL_Q = /^(?:(todo|toda|qualquer|todos os|todas as|todos|todas)|(nenhum|nenhuma|não há|não existem?)|(algum|alguma|alguns|algumas|há|existem?|pelo menos um|pelo menos uma|ao menos um|ao menos uma))\s+/i;
  function blQuant(t){
    const m = BL_Q.exec(t); if (!m) return null; const d = m[0].trim().toLowerCase(); let resto = t.slice(m[0].length), k = m[1] ? "T" : m[2] ? "N" : "S", nao = false;
    if (/^(?:não |há|existe)/.test(d)) resto = resto.replace(/^(?:algum|alguma|alguns|algumas|um|uma|nenhum|nenhuma)\s+/i, "").replace(/\s+que\s+/i, " ");
    const ws = blW(resto), iN = ws.findIndex(w => /^não$/i.test(w)); if (iN > 0){ nao = true; ws.splice(iN, 1); } const v = iN > 0 ? iN : blVerb(["x"].concat(ws)) - 1; if (v < 1 || v >= ws.length) return null;
    const A = ws.slice(0, v).join(" "), V = ws[v], B = ws.slice(v + 1).join(" "); if (/\s(?:e|ou|nem)\s/i.test(" " + A + " " + B + " ") || (!B && blVerb([V]) < 0)) return null;
    const pl = /s$/.test(d) && !/menos/.test(d) || /^(?:não )?(?:há|existe)/.test(d) && /s$/.test(blPl(ws[0])), f = /a$|as$/.test(d.replace(/^pelo |^ao /, "")) || /^(?:qualquer|há|não|existe)/.test(d) && /as?$/.test(blPl(ws[0]));
    // T e O são a negação um do outro; S e N também
    if (nao) k = {T:"N", N:"T", S:"O"}[k]; return {k, A, V, B, pl, f};
  }
  function blQTxt(q){
    const {k, A, V, B, pl, f} = q, r = V + (B ? " " + B : ""), s = k === "O" ? " não " : " ";
    if (k === "T") return pl ? `${f ? "todas as" : "todos os"} ${A} ${r}` : `${f ? "toda" : "todo"} ${A} ${r}`;
    if (k === "N") return pl ? `não há ${A} que ${r}` : `${f ? "nenhuma" : "nenhum"} ${A} ${r}`;
    return pl ? `${f ? "algumas" : "alguns"} ${A}${s}${r}` : `${f ? "alguma" : "algum"} ${A}${s}${r}`;
  }
  const BL_COP = /^(?:é|são|era|eram|foi|foram|será|serão|seja|está|estão)$/i, blBk = q => blKey((BL_COP.test(q.V) ? "" : q.V + " ") + q.B);
  function blAtomo(t, C){
    t = blLimpa(t); if (!t || blW(t).length > 26) throw 0; const q = blQuant(t); if (BL_Q.test(t) && !q && !/^(?:não )?(?:há|existem?)\s/i.test(t)) throw 0;
    if (q){ const base = q.k === "O" ? "T" : q.k === "N" ? "S" : q.k, ka = blKey(q.A), kb = blBk(q); let i = C.at.findIndex(x => x.q === base && (blEq(x.ka, ka) && blEq(x.kb, kb) || base === "S" && blEq(x.ka, kb) && blEq(x.kb, ka)));
      if (i < 0){ i = C.at.length; const mk = k => blQTxt(Object.assign({}, q, {k})); C.at.push({q:base, ka, kb, t:mk(base), n:mk(base === "T" ? "O" : "N"), d:q}); } return {op:"at", i, n:q.k !== base}; }
    const ws = blW(t), n = ws.some(w => /^(?:não|nunca)$/i.test(w)); if (ws.filter(w => /^(?:não|nunca)$/i.test(w)).length > 1) throw 0;
    const pos = n ? blNega(t) : t, k = blKey(pos); if (!k.length) throw 0; let i = C.at.findIndex(x => !x.q && blEq(x.k, k)); if (i < 0){ i = C.at.length; C.at.push({k, t:pos, n:n ? t : blNega(t)}); } else if (n && blW(pos).length >= blW(C.at[i].t).length && /^não é verdade/.test(C.at[i].n)) C.at[i].n = t;
    return {op:"at", i, n};
  }
  function blLe(t, C, prof = 0){
    t = blLimpa(t); if (!t || prof > 6) throw 0; let m; const R = x => blLe(x, C, prof + 1), bi = (op, a, b) => ({op, a:R(a), b:R(b)});
    if ((m = /^(?:não é verdade que|é falso que|é mentira que|não é certo que|é falsa a afirmação de que)\s+(.+)$/i.exec(t))) return {op:"nao", a:R(m[1])};
    if ((m = /^(?:é verdade que|é certo que|sabe-se que)\s+(.+)$/i.exec(t))) return R(m[1]);
    if ((m = /^(.+?),?\s+se,?\s+e\s+(?:somente|só|apenas)\s+se,?\s+(.+)$/i.exec(t))) return bi("sse", m[1], m[2]);
    if ((m = /^(?:se|caso)\s+(.+?),?\s+então,?\s+(.+)$/i.exec(t)) || (m = /^(?:se|caso|quando|sempre que|toda vez que)\s+(.+?),\s+(.+)$/i.exec(t))) return bi("se", m[1], m[2]);
    if ((m = /^(.+?),?\s+(?:somente|só|apenas)\s+se\s+(.+)$/i.exec(t)) && blTem(m[1])) return bi("se", m[1], m[2]);
    if ((m = /^(.+?),?\s+(?:se|caso|sempre que)\s+(.+)$/i.exec(t)) && blTem(m[1]) && blTem(m[2])) return bi("se", m[2], m[1]);
    if ((m = /^ou\s+(.+?),?\s+ou\s+(.+)$/i.exec(t))) return blDois("xou", m[1], m[2], C, prof) || bi("xou", m[1], m[2]);
    if ((m = /^(.+?),?\s+ou\s+(.+?),?\s+mas não ambos$/i.exec(t))) return blDois("xou", m[1], m[2], C, prof) || bi("xou", m[1], m[2]);
    for (const [re, op] of [[/,?\s+ou\s+/gi, "ou"], [/,?\s+(?:e|mas|porém)\s+/gi, "e"], [/,?\s+nem\s+/gi, "nem"]]){ let x; re.lastIndex = 0; while ((x = re.exec(t))){ const r = blDois(op, t.slice(0, x.index).replace(op === "nem" ? /^nem\s+/i : /^$/, ""), t.slice(re.lastIndex), C, prof); if (r) return r; } }
    return blAtomo(t, C);
  }
  // "A e B": divide só quando os dois lados viram frases; completa o sujeito ("Ana estuda e trabalha") ou o verbo ("é médica ou advogada")
  function blDois(op, a, b, C, prof){
    a = blLimpa(a); b = blLimpa(b); const wa = blW(a), va = blVerb(wa); if (va < 0 || !b) return null; const wb = blW(b), vb = blVerb(wb), quant = BL_Q.test(a), nem = op === "nem";
    const nb = wb.length && /^(?:não|nunca)$/i.test(wb[0]); let x = b;
    if (/^(?:há|existem?|chove\w*|chover\w*|venta|neva|faz|fará)$/i.test(wb[nb ? 1 : 0]) && vb >= 0) x = b;   // sem sujeito
    else if (vb < 0){ if (quant || !wa[va + 1]) return null; x = wa.slice(0, va + 1).join(" ") + " " + b; }
    else if (vb === (nb ? 1 : 0)){ if (quant) return null; const s = wa.slice(0, va).filter(w => !/^(?:não|nunca)$/i.test(w)); if (s.length) x = s.join(" ") + " " + b; }
    if (nem){ if (!/(?:^|\s)não\s/i.test(" " + a)) a = blNega(a); if (!/(?:^|\s)não\s/i.test(" " + x)) x = blNega(x); }
    return {op:nem ? "e" : op, a:blLe(a, C, prof + 1), b:blLe(x, C, prof + 1)};
  }
  const blV = (f, v) => { switch (f.op){ case "at": return v[f.i] !== f.n; case "nao": return !blV(f.a, v); case "e": return blV(f.a, v) && blV(f.b, v); case "ou": return blV(f.a, v) || blV(f.b, v); case "se": return !blV(f.a, v) || blV(f.b, v); case "xou": return blV(f.a, v) !== blV(f.b, v); default: return blV(f.a, v) === blV(f.b, v); } };
  const blNao = f => f.op === "at" ? {op:"at", i:f.i, n:!f.n} : f.op === "nao" ? f.a : f.op === "e" ? {op:"ou", a:blNao(f.a), b:blNao(f.b)} : f.op === "ou" ? {op:"e", a:blNao(f.a), b:blNao(f.b)} : f.op === "se" ? {op:"e", a:f.a, b:blNao(f.b)} : f.op === "sse" ? {op:"xou", a:f.a, b:f.b} : {op:"sse", a:f.a, b:f.b};
  const blSem = f => f.op === "at" ? f : f.op === "nao" ? blSem(blNao(f.a)) : {op:f.op, a:blSem(f.a), b:blSem(f.b)};   // sem "não é verdade que"
  function blTxt(f, C, d = 0){ const g = x => blTxt(x, C, d + 1), p = d && f.op !== "at" ? s => "(" + s + ")" : s => s;
    return f.op === "at" ? C.at[f.i][f.n ? "n" : "t"] : f.op === "e" ? p(`${g(f.a)} e ${g(f.b)}`) : f.op === "ou" ? p(`${g(f.a)} ou ${g(f.b)}`) : f.op === "xou" ? p(`ou ${g(f.a)}, ou ${g(f.b)}`) : f.op === "se" ? p(`se ${g(f.a)}, então ${g(f.b)}`) : f.op === "sse" ? p(`${g(f.a)} se, e somente se, ${g(f.b)}`) : `não é verdade que ${g(f.a)}`; }
  const BL_S = {e:"∧", ou:"∨", xou:"⊻", se:"→", sse:"↔"}, blL = i => "PQRSTUVW"[i], blSim = (f, d = 0) => f.op === "at" ? (f.n ? "~" : "") + blL(f.i) : f.op === "nao" ? "~(" + blSim(f.a) + ")" : (d ? "(" : "") + blSim(f.a, 1) + " " + BL_S[f.op] + " " + blSim(f.b, 1) + (d ? ")" : "");
  const blLinhas = n => Array.from({length:1 << n}, (_, r) => Array.from({length:n}, (_, i) => !(r >> (n - 1 - i) & 1)));
  const blQts = f => f.op === "at" ? [f.i] : f.op === "nao" ? blQts(f.a) : blQts(f.a).concat(blQts(f.b));
  // frases do enunciado: uma por linha, ou separadas por ponto; "… (F)", "… Falsidade" valem como frase falsa
  function blFrases(s){
    return String(s || "").replace(/\.\s+(?=(?:verdadeir[ao]|verdade|fals[ao]|falsidade)\b)/gi, " ").split(/\n+|(?<=[^\s.][.;])\s+(?=[“"A-ZÀ-Ý•])/).map(x => x.trim()).filter(x => blLimpa(x).length > 3).map(x => { const m = /[\s(,:–-]+(v|f|verdadeir[ao]|verdade|fals[ao]|falsidade)\)?[.;]?$/i.exec(x); return m && (m[1].length > 1 || /\([vf]\)[.;]?$/i.test(x)) ? {t:x.slice(0, m.index), f:/^f/i.test(m[1])} : {t:x, f:false}; });
  }
  // com todo/algum/nenhum em mais de uma frase: todas as formas de até 4 grupos se cruzarem, com cada grupo existindo
  function blGrupos(C, fs){
    const T = [], ind = [], term = k => { let i = T.findIndex(x => blEq(x, k)); if (i < 0){ i = T.length; T.push(k); } return i; };
    if (!C.at.some(a => a.q)) return null;
    for (const a of C.at){ if (a.q) a.r = [term(a.ka), term(a.kb)]; }
    for (const a of C.at) if (!a.q){ const ws = blW(a.t), v = blVerb(ws); if (v < 1) return null; const kb = blKey((BL_COP.test(ws[v]) ? "" : ws[v] + " ") + ws.slice(v + 1).join(" ")); if (!T.some(x => blEq(x, kb))) return null; const kp = blKey(ws.slice(0, v).join(" ")).join(" "); let p = ind.indexOf(kp); if (p < 0){ p = ind.length; ind.push(kp); } a.p = [p, term(kb)]; }
    const n = T.length; if (n > 4 || ind.length > 2) return null;
    const R = 1 << n, val = new Map();
    for (let m = 1; m < 1 << R; m++){ let ok = true; for (let t = 0; t < n && ok; t++){ let ha = false; for (let r = 0; r < R; r++) if (m >> r & 1 && r >> t & 1){ ha = true; break; } ok = ha; } if (!ok) continue;
      const base = C.at.map(a => { if (!a.q) return null; let todos = true, um = false; for (let r = 0; r < R; r++) if (m >> r & 1 && r >> a.r[0] & 1){ if (r >> a.r[1] & 1) um = true; else todos = false; } return a.q === "T" ? todos : um; });
      const poe = v => { val.set(v.map(Number).join(""), v); };
      if (!ind.length) poe(base); else for (let r = 0; r < R; r++) if (m >> r & 1) for (let s = 0; s < (ind.length > 1 ? R : 1); s++){ if (ind.length > 1 && !(m >> s & 1)) continue; poe(C.at.map((a, i) => a.q ? base[i] : !!((a.p[0] ? s : r) >> a.p[1] & 1))); } }
    return [...val.values()];
  }
  // confere: {C, fs, L (linhas possíveis), alts:[{t, f, r}]}; r = eq | neg | sim | nao | pode | fora
  function blConfere(dado, alts){
    const C = {at:[]}, fr = blFrases(dado); if (!fr.length) return null;
    let fs; try { fs = fr.map(x => { const f = blLe(x.t, C); return x.f ? blNao(f) : f; }); } catch(_){ return {erro:true}; }
    const n0 = C.at.length, as = (alts || []).map(t => { const k = C.at.length; try { const f = blLe(t, C); return {t, f, novo:blQts(f).some(i => i >= n0)}; } catch(_){ C.at.length = k; return {t, f:null}; } });
    const G = blGrupos(C, fs); if (C.at.length > (G ? 60 : 8)) return {erro:true, muitas:true};
    const L = G || blLinhas(C.at.length), V = L.filter(v => fs.every(f => blV(f, v))), um = fs.length === 1;
    as.forEach(a => { if (!a.f){ a.r = "fora"; return; } const F = v => fs.every(f => blV(f, v)), g = L.map(v => blV(a.f, v)), f = L.map(F);
      if (um && g.every((x, i) => x === f[i])) a.r = "eq"; else if (um && g.every((x, i) => x !== f[i])) a.r = "neg"; else if (V.length && V.every(v => blV(a.f, v))) a.r = "sim"; else if (V.length && !V.some(v => blV(a.f, v))) a.r = "nao"; else a.r = "pode";
      const iq = um ? g.findIndex((x, i) => x !== f[i]) : L.findIndex((v, i) => f[i] && !g[i]); if (iq >= 0) a.ex = {v:L[iq], g:g[iq], f:f[iq]}; });
    return {C, fs, L, V, n0, um, alts:as, grupos:!!G};
  }
  // questão que a bancada resolve: frase entre aspas + alternativas; só conta quando a única que confere é o gabarito
  function blDaQuestao(q){
    const en = String(q && q.enunciado || ""), al = q && q.alternativas; if (!al || !q.gabarito || Object.keys(al).length < 3) return null; const fr = (en.match(/[“"]([^”"]{12,400})[”"]/g) || []).map(x => x.slice(1, -1)); if (fr.length !== 1) return null;
    const cmd = en.slice(en.lastIndexOf(fr[0]) + fr[0].length) + " " + en.slice(0, en.indexOf(fr[0])), neg = /nega[çc]|contradi/i.test(cmd), eq = /equival/i.test(cmd); if (neg === eq && !neg) return null; if (neg && eq && !/equivale.{0,30}nega/i.test(cmd)) return null;
    let r; try { r = blConfere(fr[0], Object.values(al)); } catch(_){ return null; } if (!r || r.erro) return null; const c = Object.keys(al).filter((l, i) => r.alts[i].r === (neg ? "neg" : "eq")); return c.length === 1 && c[0] === q.gabarito ? {d:fr[0], a:Object.entries(al).map(([l, t]) => l + ") " + t).join("\n")} : null;
  }
  const blLink = q => { try { const x = /l[óo]g|racioc/i.test((q.disc || q.disciplina || "") + "") && blDaQuestao(q); return x ? `<button type="button" class="btn ghost bl-ir" data-bancada="${esc(JSON.stringify(x))}">Conferir na bancada de lógica</button>` : ""; } catch(_){ return ""; } };
  const BL_EX = [["Se… então", "Se o réu foi citado, então o prazo começou", "Se o prazo não começou, então o réu não foi citado\nO réu foi citado e o prazo não começou\nSe o réu não foi citado, então o prazo não começou"],
    ["Negar “todo”", "Todos os processos foram arquivados e o juiz viajou", "Nenhum processo foi arquivado ou o juiz não viajou\nAlgum processo não foi arquivado ou o juiz não viajou"],
    ["Argumento", "Todo escrevente é servidor\nNenhum servidor é estagiário\nCarla é escrevente", "Carla não é estagiária\nAlgum estagiário é escrevente\nTodo servidor é escrevente"]];
  function bancadaAbre(o){ let u = null; try { u = JSON.parse(lsGet("bl-ult") || "null"); } catch(_){} folhaAbrir({tipo:"bancada", d:o && o.d != null ? o.d : u ? u.d : "", a:o && o.a != null ? o.a : u && !(o && o.d != null) ? u.a : ""}); }
  const BL_R = {eq:["ok", "Equivalente"], neg:["ng", "É a negação"], sim:["ok", "Verdadeira sempre"], nao:["no", "Falsa sempre"], pode:["no", ""], fora:["", "Não consegui ler esta frase"]};
  function blResHtml(d, a){
    const al = String(a || "").split(/\n+/).map(x => x.trim()).filter(x => blLimpa(x).length > 3), r = blConfere(d, al); if (!r) return `<p class="hint">Cole a frase do enunciado. Com mais de uma frase, ponha uma por linha.</p>`;
    if (r.erro) return `<p class="notice">${r.muitas ? "São partes demais para uma tabela só (limite de 8)." : "Não consegui separar esta frase com segurança."} Use uma frase por linha, só com “se… então”, “e”, “ou”, “se, e somente se”, “todo”, “algum” ou “nenhum”.</p>`;
    const {C, fs, L, V} = r, cap = s => s.charAt(0).toUpperCase() + s.slice(1), f = fs[0], um = fs.length === 1, com = f.op !== "at", s = um ? blSem(f) : null, T = x => esc(cap(blTxt(x, C))) + ".";
    let h = "";
    if (um){ const nao = blSem(blNao(s)); h += `<div class="bl-c"><h4>Negação</h4><p class="bl-f">${T(nao)}</p>${s.op !== "at" ? `<p class="hint">${esc({se:"Mantém a 1ª E nega a 2ª. Não vira outro “se… então”.", e:"Nega as duas e troca “e” por “ou”.", ou:"Nega as duas e troca “ou” por “e”.", sse:"Vale uma só: “ou… ou”.", xou:"As duas juntas ou nenhuma: “se, e somente se”."}[s.op])}</p>` : C.at[s.i].q ? `<p class="hint">${esc({T:s.n ? "Negar “algum não é” dá “todo é”." : "Negar “todo”: basta um que não seja.", S:s.n ? "Negar “nenhum”: basta um que seja." : "Negar “algum” dá “nenhum”."}[C.at[s.i].q])}</p>` : ""}</div>`;
      const eq = s.op === "se" ? [["Inverte e nega as duas", {op:"se", a:blSem(blNao(s.b)), b:blSem(blNao(s.a))}], ["Nega a 1ª OU mantém a 2ª", {op:"ou", a:blSem(blNao(s.a)), b:s.b}]] : s.op === "ou" ? [["Nega a 1ª, então a 2ª", {op:"se", a:blSem(blNao(s.a)), b:s.b}], ["Troca a ordem", {op:"ou", a:s.b, b:s.a}]] : s.op === "e" ? [["Troca a ordem", {op:"e", a:s.b, b:s.a}]] : s.op === "sse" ? [["Nega as duas", {op:"sse", a:blSem(blNao(s.a)), b:blSem(blNao(s.b))}]] : s.op === "xou" ? [["Nega uma só", {op:"sse", a:s.a, b:blSem(blNao(s.b))}]] : [];
      if (eq.length) h += `<div class="bl-c"><h4>Equivalentes</h4>${eq.map(([n, x]) => `<p class="bl-f">${T(x)}</p><p class="hint">${n}</p>`).join("")}${s.op === "se" ? `<p class="hint"><b>Pegadinha:</b> só inverter ou só negar não equivale.</p>` : ""}</div>`; }
    let conc = [];
    if (!um && V.length){ const tem = new Set(r.grupos ? fs.filter(x => x.op === "at").map(x => x.i + "|" + x.n) : fs.filter(x => x.op === "at").map(x => x.i + "|" + x.n));
      if (r.grupos){ const G = []; C.at.slice(0, r.n0).forEach(q => { if (q.q && BL_COP.test(q.d.V)) [q.d.A, q.d.B].forEach(x => { if (x && !G.some(y => blEq(blKey(y), blKey(x)))) G.push(x); }); }); const P = [...new Map(C.at.slice(0, r.n0).filter(q => !q.q).map(q => { const w = blW(q.t), i = blVerb(w); return [blKey(w.slice(0, i).join(" ")).join(" "), w.slice(0, i).join(" ")]; })).values()];
        if (G.length < 5){ const g = x => /a$/i.test(blW(x)[0]) ? "a" : "o", pl = G.some(x => /s$/.test(blW(x)[0]) && !/[íi]s$/.test(blW(x)[0])), cand = [];
          if (!pl){ P.forEach(p => G.forEach(x => cand.push(`${p} é ${x}`, `${p} não é ${x}`))); G.forEach((x, i) => G.forEach((y, j) => { if (i === j) return; cand.push(`${g(x) === "a" ? "toda" : "todo"} ${x} é ${y}`); if (i < j) cand.push(`nenhum${g(x) === "a" ? "a" : ""} ${x} é ${y}`, `algum${g(x) === "a" ? "a" : ""} ${x} é ${y}`); cand.push(`algum${g(x) === "a" ? "a" : ""} ${x} não é ${y}`); })); }
          const z = cand.length ? blConfere(d, cand) : null; if (z && !z.erro){ const ja = new Set(z.fs.filter(x => x.op === "at").map(x => x.i + "|" + x.n)), T1 = z.alts.filter(x => x.r === "sim" && x.f.op === "at" && !ja.has(x.f.i + "|" + x.f.n)).map(x => x.t), forte = t => /^(?:todo|toda|nenhum)/.test(t); conc = T1.filter(t => !/^algum/.test(t) || !T1.concat(fs.map(x => blTxt(x, C))).some(u => forte(u) && blKey(u).slice(1).filter(w => !/^(?:e|nao)$/.test(w)).sort().join() === blKey(t).slice(1).filter(w => !/^(?:e|nao)$/.test(w)).sort().join())).slice(0, 6); } } }
      else conc = C.at.slice(0, r.n0).map((_, i) => V.every(v => v[i]) ? {op:"at", i, n:false} : V.every(v => !v[i]) ? {op:"at", i, n:true} : null).filter(x => x && !tem.has(x.i + "|" + x.n)).map(x => blTxt(x, C)); }
    if (!V.length) h += `<p class="notice">Estas frases não podem ser verdadeiras juntas. Confira se copiou certo.</p>`;
    else if (!um) h += `<div class="bl-c"><h4>O que dá para concluir</h4>${conc.length ? conc.map(x => `<p class="bl-f">${esc(cap(x))}.</p>`).join("") : `<p class="hint">Nada além do que as frases já dizem. Cole as alternativas para testar cada uma.</p>`}</div>`;
    if (r.alts.length && V.length) h += `<div class="bl-c"><h4>Alternativas</h4>${r.alts.map(x => { const [c, n] = BL_R[x.r], e = x.ex; const nome = x.r === "pode" ? r.um ? "Nem equivalente, nem negação" : "Não dá para garantir" : x.r === "sim" && r.um ? "Decorre da frase, mas não equivale" : x.r === "nao" && r.um ? "Contradiz a frase, mas não é a negação" : n;
      return `<div class="bl-a ${r.um && (x.r === "sim" || x.r === "nao") ? "no" : c}"><b>${nome}</b><span>${esc(x.t)}</span>${e && (x.r === "pode" || r.um && /sim|nao/.test(x.r)) ? `<small>${x.novo && !r.grupos ? "Traz uma parte que não está na frase. " : ""}Exemplo: ${esc(C.at.map((q, i) => blQts(x.f).includes(i) || i < r.n0 && r.um ? blTxt({op:"at", i, n:!e.v[i]}, C) : "").filter(Boolean).slice(0, 4).join("; "))}. Aí ${r.um ? `a frase é ${e.f ? "V" : "F"} e esta é ${e.g ? "V" : "F"}` : "o enunciado vale e esta é falsa"}.</small>` : ""}</div>`; }).join("")}</div>`;
    h += `<details class="bl-t"${com || !um ? "" : " hidden"}><summary>Como li a frase${r.grupos || C.at.length > 4 ? "" : " e tabela-verdade"}</summary><dl>${C.at.map((q, i) => `<div><dt>${blL(i)}</dt><dd>${esc(q.t)}</dd></div>`).join("")}</dl><p class="bl-s">${fs.map(x => esc(blSim(x))).join("<br>")}</p>${r.grupos ? `<p class="hint">Conferido em todas as formas de os grupos se cruzarem, supondo que cada grupo existe.</p>` : C.at.length <= 4 ? `<div class="bl-tab"><table><thead><tr>${C.at.map((_, i) => `<th>${blL(i)}</th>`).join("")}${fs.map(x => `<th>${esc(blSim(x))}</th>`).join("")}</tr></thead><tbody>${L.map(v => `<tr>${v.map(x => `<td>${x ? "V" : "F"}</td>`).join("")}${fs.map(x => { const y = blV(x, v); return `<td class="${y ? "v" : "f"}">${y ? "V" : "F"}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>` : ""}</details>`;
    return h;
  }
  function blRender(t, b){
    const p = folha; t.textContent = "Bancada de lógica";
    b.innerHTML = `<div class="bl"><label for="bl-d">Frase do enunciado <small>uma por linha</small></label><textarea id="bl-d" rows="2" placeholder="Se o réu foi citado, então o prazo começou">${esc(p.d)}</textarea><label for="bl-a">Alternativas <small>opcional, uma por linha</small></label><textarea id="bl-a" rows="2" placeholder="Cole aqui para conferir cada uma">${esc(p.a)}</textarea>
      <div class="bl-ex"><span>Exemplos:</span>${BL_EX.map((x, i) => `<button type="button" class="btn sm ghost" data-bl-ex="${i}">${esc(x[0])}</button>`).join("")}<button type="button" class="btn sm ghost" data-bl-limpa>Limpar</button></div><div id="bl-r" aria-live="polite">${blResHtml(p.d, p.a)}</div></div>`;
    b.querySelectorAll("textarea").forEach(blAlt);
  }
  const blAlt = x => { x.style.height = "auto"; x.style.height = Math.min(260, x.scrollHeight + 2) + "px"; }; let blTm = 0;
  $("sheet-body").addEventListener("input", e => { if (!folha || folha.tipo !== "bancada" || !/^bl-[da]$/.test(e.target.id)) return; blAlt(e.target); folha[e.target.id.slice(3)] = e.target.value; clearTimeout(blTm); blTm = setTimeout(() => { const r = $("bl-r"); if (!r || !folha) return; r.innerHTML = blResHtml(folha.d, folha.a); lsSet("bl-ult", JSON.stringify({d:folha.d.slice(0, 2000), a:folha.a.slice(0, 2000)})); }, 250); });
  $("sheet-body").addEventListener("click", e => { if (!folha || folha.tipo !== "bancada") return; const x = e.target.closest("button"); if (!x) return; if (x.dataset.blEx != null){ [, folha.d, folha.a] = BL_EX[+x.dataset.blEx]; folhaRender(); } else if (x.dataset.blLimpa != null){ folha.d = folha.a = ""; lsSet("bl-ult", ""); folhaRender(); $("bl-d").focus(); } });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-bancada]"); if (x){ e.preventDefault(); let o = null; try { o = JSON.parse(x.dataset.bancada || "null"); } catch(_){} bancadaAbre(o); } });
  if (window.__SEED) window.__bl = {confere:blConfere, daQuestao:blDaQuestao, falha:q => { const f = (q.enunciado.match(/[“"]([^”"]{12,400})[”"]/g) || []).map(x => x.slice(1, -1)); if (f.length !== 1 || !/nega|equival/i.test(q.enunciado)) return null; const r = blConfere(f[0], Object.values(q.alternativas)); return r ? r.erro ? 'erro' : r.alts.map(a => a.r).join() + ' G' + q.gabarito + ' ' + r.fs.map(blSim) + ' ' + r.C.at.map(a => a.t).join(' ; ') : null; }, nega:t => { const C = {at:[]}; return blTxt(blSem(blNao(blLe(t, C))), C); }, html:blResHtml, le:t => { const C = {at:[]}; const f = blLe(t, C); return blSim(f) + " | " + C.at.map(a => a.t).join(" ; "); }, lg:() => siLogica({cfg:{alts:5, banca:"V"}}, {disc:"RLM"}), qt:() => siQuant({cfg:{alts:5, banca:"V"}}, {disc:"RLM"})};
