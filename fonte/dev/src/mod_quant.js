  // 10/12/2026 (v246): RLM sem IA — quantificadores (todo/nenhum/algum) e associação lógica (relações arbitrárias 14%).
  // Quantificadores: cada forma é conferida por força bruta em todos os modelos de um universo de 3 elementos (lógica clássica);
  // a certa é a única alternativa equivalente à negação (ou à afirmação), e nenhuma errada é equivalente a outra.
  // Associação: 3 pessoas × 2 atributos sorteados; as pistas são acrescentadas até sobrar uma única solução (36 combinações
  // testadas) e depois enxugadas; a certa é a única afirmação verdadeira nessa solução.
  const QT_PAR = [["advogado", "professor"], ["escrevente", "músico"], ["juiz", "escritor"], ["policial", "atleta"], ["contador", "poeta"], ["médico", "pintor"]];
  const QT_F = {
    T:(x, y) => `Todo ${x} é ${y}`, N:(x, y) => `Nenhum ${x} é ${y}`, S:(x, y) => `Algum ${x} é ${y}`, O:(x, y) => `Algum ${x} não é ${y}`};
  // valor da forma num modelo: A e B são máscaras de bits de um universo de 3 elementos
  const qtV = (k, inv, A, B) => { const X = inv ? B : A, Y = inv ? A : B; return k === "T" ? (X & ~Y & 7) === 0 : k === "N" ? (X & Y) === 0 : k === "S" ? (X & Y) !== 0 : (X & ~Y & 7) !== 0; };
  const qtTab = (k, inv) => { let s = ""; for (let A = 1; A < 8; A++) for (let B = 1; B < 8; B++) s += qtV(k, inv, A, B) ? 1 : 0; return s; };   // como na prova: os dois grupos existem
  const QT_FORMAS = ["T", "N", "S", "O"].flatMap(k => [[k, false], [k, true]]).map(([k, inv]) => ({k, inv, tab:qtTab(k, inv)}));
  const QT_REGRA = {T:["~(Todo A é B) ≡ Algum A não é B", "Negar “todo”: basta UM que não seja (algum… não é)."], N:["~(Nenhum A é B) ≡ Algum A é B", "Negar “nenhum”: basta UM que seja (algum… é)."],
    S:["~(Algum A é B) ≡ Nenhum A é B", "Negar “algum… é”: nenhum."], O:["~(Algum A não é B) ≡ Todo A é B", "Negar “algum… não é”: todo."]};
  function qtQuestao(nAlts){
    const [a, b] = QT_PAR[Math.floor(Math.random() * QT_PAR.length)], k = ["T", "T", "N", "N", "S", "O"][Math.floor(Math.random() * 6)];
    const f0 = QT_FORMAS.find(f => f.k === k && !f.inv), alvo = f0.tab.replace(/[01]/g, c => c === "1" ? "0" : "1");
    const txt = f => QT_F[f.k](f.inv ? b : a, f.inv ? a : b);
    const certas = QT_FORMAS.filter(f => f.tab === alvo); if (!certas.length) return null;
    const c = certas[Math.floor(Math.random() * certas.length)], vistas = new Set([alvo]), err = [];
    const pool = QT_FORMAS.filter(f => f.tab !== alvo && f !== f0).map(f => [f, (f.tab === f0.tab ? 0 : 1) + (f.k === "N" && k === "T" ? -2 : 0) + Math.random()]).sort((x, y) => x[1] - y[1]).map(x => x[0]);
    for (const f of pool){ if (vistas.has(f.tab)) continue; vistas.add(f.tab); err.push(f); if (err.length >= nAlts - 1) break; }
    if (err.length < nAlts - 1) return null;
    return {a, b, k, f0, c, err, txt, rg:QT_REGRA[k][0], gt:QT_REGRA[k][1]};
  }
  function qtPorque(g, f){
    // um modelo em que a alternativa e a negação divergem, contado em palavras
    const n = m => [0, 1, 2].filter(i => m >> i & 1).length, ms = [];
    for (let A = 1; A < 8; A++) for (let B = 1; B < 8; B++){ const neg = !qtV(g.k, false, A, B), v = qtV(f.k, f.inv, A, B); if (neg !== v) ms.push([n(A) + n(B), A, B, neg, v]); }
    ms.sort((x, y) => x[0] - y[0]); if (!ms.length) return "não equivale à negação";
    const [, A, B, neg, v] = ms[0], ab = n(A & B), so = n(A & ~B & 7), sb = n(B & ~A & 7), d = [ab ? `${ab} ${g.a} que é ${g.b}` : `nenhum ${g.a} que seja ${g.b}`, so ? `${so} ${g.a} que não é ${g.b}` : `nenhum ${g.a} fora de ${g.b}`, sb ? `${sb} ${g.b} que não é ${g.a}` : `nenhum ${g.b} fora de ${g.a}`];
    return `cenário com ${d.join(", ")}: a negação é ${neg ? "verdadeira" : "falsa"} e esta alternativa é ${v ? "verdadeira" : "falsa"}${f.k === "N" && g.k === "T" && !f.inv ? " (“nenhum” é o contrário de “todo”, não a negação)" : ""}`;
  }
  function siQuant(r, slot){
    const L = LETTERS.slice(0, r.cfg.alts); let g = null; for (let i = 0; i < 6 && !g; i++) g = qtQuestao(L.length); if (!g) return null;
    const alts = [{f:g.c, ok:true}].concat(g.err.map(f => ({f, ok:false}))).sort(() => Math.random() - 0.5), gab = L[alts.findIndex(x => x.ok)];
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, logica:true, ger:"qt",
      disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && QT_ASS.test(slot.assunto) ? String(slot.assunto) : "Diagramas lógicos", pedido:String(slot.assunto || ""), inc:!slot.assunto,
      texto_base:"", enunciado:`Uma negação lógica da afirmação “${g.txt(g.f0)}.” é:`, alternativas:Object.fromEntries(alts.map((x, i) => [L[i], g.txt(x.f) + "."])), gabarito:gab,
      comentarios:Object.fromEntries(alts.map((x, i) => [L[i], x.ok ? `Certa: ${g.rg}.` : `Errada: ${qtPorque(g, x.f)}${x.f.tab === g.f0.tab ? " (equivale à própria afirmação)" : ""}.`])),
      regra:g.rg, gatilho:g.gt, ps:{m:"s", l:[{t:`Ache o quantificador: “${{T:"todo", N:"nenhum", S:"algum… é", O:"algum… não é"}[g.k]}”.`, r:"Negar é dizer o mínimo que já derruba a frase."}, {t:g.gt, r:""}, {t:`Monte: ${g.txt(g.c)}.`, r:g.c.inv ? "Trocar a ordem dos grupos aqui não muda o sentido." : "É a alternativa certa."}]}, fonte:"Lógica clássica (conferida em todos os modelos)", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  const QT_ASS = /diagrama|quantific|todo|nenhum|algum|silogis|argumenta/i, AS_ASS = /associa|relações arbitr|ordena/i;
  // ---------- associação lógica ----------
  const AS_P = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio"], AS_AT = [
    {n:"profissão", v:["escrevente", "oficial de justiça", "analista", "contabilista", "motorista"], f:(p, v) => `${p} é ${v}`, nf:(p, v) => `${p} não é ${v}`},
    {n:"cidade", v:["Campinas", "Santos", "Sorocaba", "Taubaté", "Bauru"], f:(p, v) => `${p} mora em ${v}`, nf:(p, v) => `${p} não mora em ${v}`},
    {n:"cor do carro", v:["azul", "branco", "prata", "preto", "vermelho"], f:(p, v) => `o carro de ${p} é ${v}`, nf:(p, v) => `o carro de ${p} não é ${v}`}];
  const asPerms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  function asQuestao(nAlts){
    for (let tent = 0; tent < 30; tent++){
      const P = AS_P.slice().sort(() => Math.random() - 0.5).slice(0, 3), ats = AS_AT.slice().sort(() => Math.random() - 0.5).slice(0, 2);
      const V = ats.map(t => t.v.slice().sort(() => Math.random() - 0.5).slice(0, 3));
      const sol = [asPerms[Math.floor(Math.random() * 6)], asPerms[Math.floor(Math.random() * 6)]];   // sol[a][pessoa] = índice do valor
      // pistas candidatas: pessoa-valor (é / não é) e valor-valor cruzado (quem é X mora em Y / não)
      const cands = [];
      for (let a = 0; a < 2; a++) for (let p = 0; p < 3; p++) for (let v = 0; v < 3; v++){
        if (sol[a][p] === v) cands.push({t:ats[a].f(P[p], V[a][v]), ok:s => s[a][p] === v});
        else cands.push({t:ats[a].nf(P[p], V[a][v]), ok:s => s[a][p] !== v}); }
      for (let v0 = 0; v0 < 3; v0++) for (let v1 = 0; v1 < 3; v1++){
        const p0 = sol[0].indexOf(v0), sim = sol[1][p0] === v1, t0 = ats[0].n === "profissão" ? `quem é ${V[0][v0]}` : ats[0].n === "cidade" ? `quem mora em ${V[0][v0]}` : `quem tem carro ${V[0][v0]}`;
        const t1 = ats[1].n === "profissão" ? (sim ? `é ${V[1][v1]}` : `não é ${V[1][v1]}`) : ats[1].n === "cidade" ? (sim ? `mora em ${V[1][v1]}` : `não mora em ${V[1][v1]}`) : (sim ? `tem carro ${V[1][v1]}` : `não tem carro ${V[1][v1]}`);
        cands.push({t:`${t0} ${t1}`, ok:s => (s[1][s[0].indexOf(v0)] === v1) === sim}); }
      const todas = []; for (const x of asPerms) for (const y of asPerms) todas.push([x, y]);
      const vale = ps => todas.filter(s => ps.every(c => c.ok(s)));
      const usa = []; const ord = cands.sort(() => Math.random() - 0.5);
      for (const c of ord){ if (vale(usa).length === 1) break; if (vale(usa.concat([c])).length < vale(usa).length) usa.push(c); }
      if (vale(usa).length !== 1) continue;
      for (let i = usa.length - 1; i >= 0; i--){ const sem = usa.slice(0, i).concat(usa.slice(i + 1)); if (vale(sem).length === 1) usa.splice(i, 1); }
      if (usa.length < 3 || usa.length > 6) continue;
      // afirmações: 1 verdadeira e nAlts-1 falsas (sobre pessoa-valor do 1º ou 2º atributo)
      const verd = [], fal = [];
      for (let a = 0; a < 2; a++) for (let p = 0; p < 3; p++) for (let v = 0; v < 3; v++){ const s = ats[a].f(P[p], V[a][v]); (sol[a][p] === v ? verd : fal).push(s); }
      const ditas = new Set(usa.map(c => c.t));
      const vv = verd.filter(s => !ditas.has(s)); if (!vv.length) continue;
      const certa = vv[Math.floor(Math.random() * vv.length)], err = fal.filter(s => !ditas.has(s)).sort(() => Math.random() - 0.5).slice(0, nAlts - 1);
      if (err.length < nAlts - 1) continue;
      const solTxt = P.map((p, i) => `${p}: ${V[0][sol[0][i]]}, ${V[1][sol[1][i]]}`).join("; ");
      return {P, ats, V, pistas:usa.map(c => c.t), certa, err, solTxt, ps:vpPistas(todas, usa, s => P.flatMap((_, i) => [V[0][s[0][i]], V[1][s[1][i]]]), P.flatMap(p => [`${p}, ${ats[0].n}`, `${p}, ${ats[1].n}`]), {uni:Array(6).fill(3), col:2})};
    }
    return null;
  }
  function siAssoc(r, slot){
    const L = LETTERS.slice(0, r.cfg.alts), g = asQuestao(L.length); if (!g) return null;
    const alts = [{s:g.certa, ok:true}].concat(g.err.map(s => ({s, ok:false}))).sort(() => Math.random() - 0.5), gab = L[alts.findIndex(x => x.ok)], cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, logica:true, ger:"as",
      disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && AS_ASS.test(slot.assunto) ? String(slot.assunto) : "Relações arbitrárias: associação e ordenação de pessoas, lugares e eventos", pedido:String(slot.assunto || ""), inc:!slot.assunto,
      texto_base:`${g.P.slice(0, 2).join(", ")} e ${g.P[2]} têm, cada um, ${g.ats[0].n === "cor do carro" ? "um carro de cor" : "uma " + g.ats[0].n} diferente (${g.V[0].join(", ")}) e ${g.ats[1].n === "cor do carro" ? "um carro de cor" : "uma " + g.ats[1].n} diferente (${g.V[1].join(", ")}). Sabe-se que:\n${g.pistas.map(t => "– " + cap(t) + ".").join("\n")}`,
      enunciado:"Com base nessas informações, é correto afirmar que", alternativas:Object.fromEntries(alts.map((x, i) => [L[i], x.s + "."])), gabarito:gab,
      comentarios:Object.fromEntries(alts.map((x, i) => [L[i], x.ok ? `Certa. Solução única: ${g.solTxt}.` : `Errada: na única solução (${g.solTxt}), isso não ocorre.`])),
      regra:"Associação: monte a tabela pessoa × atributo, marque os “não” das pistas e feche cada linha e coluna com o único valor que sobra.", gatilho:"Pista com “não” elimina; quando sobra 1 numa linha, ele vale para a coluna toda.", ps:g.ps || null, fonte:"Solução única conferida pela Central (todas as 36 combinações)", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  // v247: Certo/Errado de quantificadores e de associação lógica (mesmos motores)
  function siQuantCE(o, a, n){
    const out = [];
    for (let k = 0; k < (n || 4); k++){ const g = qtQuestao(2); if (!g) continue; const certo = Math.random() < 0.45, f = certo ? g.c : g.err[0];
      out.push({disc:a.disc, tema:a.tema && QT_ASS.test(a.tema) ? a.tema : "Diagramas lógicos", af:`Uma negação lógica da afirmação “${g.txt(g.f0)}” é “${g.txt(f)}”.`, gab:certo ? "C" : "E",
        just:certo ? `Certo: ${g.rg}.` : `Errado: ${qtPorque(g, f)}. Correta: “${g.txt(g.c)}” (${g.rg}).`, regra:g.rg, fonte:"Lógica clássica", resp:null, check:{gab:certo ? "C" : "E", semIa:true}, saved:false, base:null, ctxLei:"", semIa:true});
    }
    return out;
  }
  function siAssocCE(o, a, n){
    const out = [];
    for (let k = 0; k < (n || 2); k++){ const g = asQuestao(2); if (!g) continue; const certo = Math.random() < 0.45, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
      const ctx = `${g.P.slice(0, 2).join(", ")} e ${g.P[2]} têm, cada um, ${g.ats[0].n === "cor do carro" ? "um carro de cor" : "uma " + g.ats[0].n} diferente (${g.V[0].join(", ")}) e ${g.ats[1].n === "cor do carro" ? "um carro de cor" : "uma " + g.ats[1].n} diferente (${g.V[1].join(", ")}). Sabe-se que: ${g.pistas.map(t => cap(t)).join("; ")}.`;
      out.push({disc:a.disc, tema:a.tema && AS_ASS.test(a.tema) ? a.tema : "Relações arbitrárias: associação", af:`${ctx} Então, ${certo ? g.certa : g.err[0]}.`, gab:certo ? "C" : "E",
        just:`${certo ? "Certo" : "Errado"}: solução única — ${g.solTxt}.`, regra:"Associação: tabela pessoa × atributo; os “não” eliminam, o que sobra fecha a linha.", fonte:"Solução única conferida pela Central", resp:null, check:{gab:certo ? "C" : "E", semIa:true}, saved:false, base:null, ctxLei:"", semIa:true});
    }
    return out;
  }
