  // ---------- 01/01/2027 (v710): a mesma regra, de verdade ----------
  // A chave (IR_TEMA) diz a família da regra, e dentro da família havia regras diferentes: o erro de “verbo com preposição + SE” voltava com questão de “são onze
  // horas”, e a correção ainda mostrava a regra antiga. Agora as questões prontas da matéria são ordenadas pelo quanto falam do mesmo que a regra do erro: cada palavra
  // pesa pela raridade (“apassivador” pesa mais que “verbo”). Só é “mesma regra” quando bate; senão, a tela diz “mesmo assunto”.
  const IS_FORA = new Set("para como mais pela pelo pelos pelas entre sobre quando onde esse essa isso este esta isto aquele aquela seus suas dele dela muito muita todo toda todos todas apenas mesmo mesma assim tambem ainda questao alternativa alternativas correta correto errada errado regra frase frases texto sentido palavra palavras nunca sempre outra outras outro outros antes depois quem pode deve podem devem fica ficam dois duas tres aqui primeiro primeira segundo segunda ambas ambos exemplo caso vale usar dizer leva pede troca troque marque letra letras termo termos coisa pessoa pessoas pergunte nessa nesse desse dessa nesta neste desta deste seja sejam porque portanto logo exige exigem achar ache vira qual quais cada umas elas eles".split(" "));
  const IS_CURTA = new Set("cc cco mmc mdc url pdf dns vpn usb lhe lhes vtd vti http https cpu ram ssd".split(" "));
  const isPal = t => normTxt(t).split(/[^a-z0-9]+/).filter(w => IS_CURTA.has(w) || (w.length >= 4 && !IS_FORA.has(w))).map(w => IS_CURTA.has(w) ? w : w.slice(0, 6));
  const isAsp = t => { const o = []; String(t || "").replace(/[“"'‘]([^”"'’“‘]{1,18})[”"'’]/g, (m, x) => { const w = normTxt(x).trim().replace(/^[ .,;:]+|[ .,;:]+$/g, ""); if (w && w.length <= 14) o.push('"' + w); return m; }); return o; };   // o que vem entre aspas vale mesmo curto: “se”, “uns”, “lhe”
  // assunto do erro -> grupo de questões do banco (um assunto do QConcursos pode ter dois)
  const IS_ASS = {
    LP:[["cra", /crase/i], ["pon", /pontua|v[íi]rgula/i], ["reg", /reg[êe]ncia/i], ["con", /concord/i], ["col", /coloca[çc][ãa]o|obl[íi]quo/i], ["fig", /figurad|figuras? de/i], ["sin", /sin[ôo]nim|ant[ôo]nim/i], ["sig", /significa[çc]|vocabul|sem[âa]ntica/i], ["coe", /coes[ãa]o|conectiv|conjun|rela[çc][õo]es entre/i], ["cls", /classes? de|adv[ée]rbi|preposi|pronome/i], ["vb", /verbo|imperativo|tempos/i], ["sx", /sintax|sujeito|palavra se/i], ["int", /interpreta/i], ["pv", /ponto de vista|opini[ãa]o/i]],
    RLM:[["dia", /venn|diagrama/i], ["est", /nega[çc]|equival|condicional|proposi|conectiv|estruturas l/i], ["arg", /argument|dedu/i], ["rel", /associa|relacionamento|verdades|ordena|mesa|arbitr/i], ["mn", /\bmmc\b|\bmdc\b|n[úu]meros|num[ée]ric/i], ["seq", /sequ[êe]n/i], ["mp", /rendimento|propor|regra de tr/i], ["mj", /percent|juros/i], ["mm", /m[ée]dia/i], ["mg", /geometr|medida|[áa]rea/i], ["me", /equa[çc]/i], ["mt", /tabela|gr[áa]fico/i], ["ms", /fra[çc]|hor[áa]rio|situa[çc][õo]es-problema|aritm[ée]tica/i]],
    TI:[["net", /navega|chrome|internet|correio|e-?mail|http|busca/i], ["win", /windows|pastas|arquivos/i], ["word", /word|writer/i], ["w2", /word/i], ["xl", /excel|planilha|calc/i], ["x2", /excel|planilha|calc/i], ["od", /nuvem|onedrive|drive/i], ["teams", /teams/i]]};
  const isGrupo = it => { const d = String((it || {}).disciplina || ""); return DISC_LEGAL.test(d) ? "" : /Portugu/i.test(d) ? "LP" : /Inform/i.test(d) ? "TI" : /Racioc|Matem|L[óo]gic/i.test(d) ? "RLM" : ""; };
  const isCauda = q => q.tx ? String(q.e).split("\n").filter(x => x.trim()).pop() || "" : q.e;   // questão de texto: conta o comando, não o texto
  let isMem = null;   // palavra -> questões em que ela aparece, com o peso do lugar
  function isBase(g){
    if (!isMem || isMem.fd !== FD) isMem = {fd:FD}; if (isMem[g]) return isMem[g];
    const gs = g === "LP" ? ["LP", "PT"] : [g], qs = FD.questoes.filter(q => gs.includes(q.g)), post = new Map();
    qs.forEach((q, i) => { const t = new Map(), poe = (l, p) => l.forEach(w => { if (!(t.get(w) >= p)) t.set(w, p); }); poe(isPal(isCauda(q)), .5); poe(isPal(q.a["ABCDE".indexOf(q.gab)]), .7); poe(isPal(q.c), 1); poe(isAsp(q.c), 1);
      t.forEach((p, w) => (post.get(w) || post.set(w, []).get(w)).push([i, p])); });
    return isMem[g] = {qs, post, n:qs.length};
  }
  // o que a regra do erro diz, com o peso de cada palavra. Sem regra escrita, vale o comando e a alternativa certa
  function isPerfil(it, b){
    const A = new Map(), poe = (l, p) => l.forEach(w => { if (!(A.get(w) >= p)) A.set(w, p); }), tem = !!(it.regra || it.gatilho); let na = 0;
    if (tem){ poe(isPal(it.regra), 1); poe(isAsp(it.regra), 1); poe(isPal(it.gatilho), .8); poe(isAsp(it.gatilho), .8); } else { poe(isPal(String(it.enunciado || "").split("\n").filter(x => x.trim()).pop()), .6); poe(isPal((it.alternativas || {})[it.gabarito]), .8); }
    const R = new Set(A.keys()); poe(isPal(it.assunto), .5);
    A.forEach((p, w) => { const l = b.post.get(w); if (!l) A.delete(w); else { A.set(w, p * Math.log((b.n + 1) / (l.length + .5))); na += A.get(w); } });
    return {A, R, na:na || 1, tem};
  }
  const IS_REGRA = .3, IS_LARGO = .25, IS_TEMA = .07;   // de 0 a 1: quanto da regra do erro aparece na questão
  // todas as questões da matéria que falam do mesmo, da mais parecida para a menos. `mesma`: é a mesma regra; sem isso, só o assunto é o mesmo
  function isLista(it){
    const g = isGrupo(it); if (!g || typeof FD === "undefined" || !FD) return []; const b = isBase(g), P = isPerfil(it, b), s = new Map(), c = new Map();
    P.A.forEach((d, w) => b.post.get(w).forEach(([i, p]) => { s.set(i, (s.get(i) || 0) + d * p); if (P.R.has(w)) c.set(i, (c.get(i) || 0) + 1); }));
    const T = irPorTema(it), og = String(it.enunciado || "").slice(0, 80), as = new Set(IS_ASS[g].filter(x => x[1].test(it.assunto || "")).map(x => x[0]));
    b.qs.forEach((q, i) => { if (T.has(q.id) && !s.has(i)) s.set(i, 0); });
    const frase = g === "LP" && !as.has("int") && !as.has("pv") && [...as].some(k => /^(cra|pon|reg|con|col|fig|sin|cls|vb|sx)$/.test(k));   // gramática: entre duas parecidas, a que não pede a leitura de um texto inteiro
    const fina = [...T.values()].some(t => !t.l);   // há questões da regra exata: as do assunto inteiro só contam como “mesma regra” quando batem muito
    const out = []; s.forEach((v, i) => { const q = b.qs[i]; if (q.arq || (og && String(q.e).slice(0, 80) === og)) return; const f = v / P.na, t = T.get(q.id), a = as.has(q.as), l = t && t.l, n = l === "tx" ? .3 + f : f + (t ? l ? .05 : .2 : 0) + (a ? .05 : 0);
      if (n >= .2) out.push({q, f, n:n * (frase && q.tx ? 85 : 100), tema:t ? t.k : "", a, mesma:P.tem && (l === "tx" || (t ? f >= (l ? fina ? .4 : IS_LARGO : IS_TEMA) : f >= IS_REGRA && (c.get(i) || 0) >= 3)), g:true}); });
    const zv = /^(zv-.+-)([12])$/.exec(it.qid || ""), par = zv && b.qs.find(q => q.id === zv[1] + (3 - zv[2]) && !q.arq);   // errou uma palavra: a irmã é a mesma palavra em outra frase (v720)
    if (par) return [{q:par, f:1, n:100, tema:"", a:true, mesma:true, g:true}, ...out.filter(o => o.q !== par).sort((x, y) => y.n - x.n).slice(0, 8).map(o => Object.assign(o, {n:Math.min(o.n, 40)}))];
    out.sort((x, y) => y.n - x.n); const m = out.length ? out[0].n * .45 : 0; return out.filter(o => o.n >= m).slice(0, 40);
  }
  // quanto um texto solto (a regra de uma questão gerada na hora) fala do mesmo que a regra do erro
  function isNota(it, tx){ const g = isGrupo(it); if (!g || !FD) return 0; const P = isPerfil(it, isBase(g)), B = new Set([...isPal(tx), ...isAsp(tx)]); let v = 0; P.A.forEach((d, w) => { if (B.has(w)) v += d; }); return P.tem ? v / P.na : 0; }
  // espelho sem IA: 1) questão pronta da mesma regra, ainda não usada; 2) questão montada na hora, da mesma regra; 3) a pronta já usada há mais tempo; 4) a mais próxima do assunto
  function espPerto(it){
    const iq = espIrma(it); if (iq && !iq.ja) return iq; const t = espAssTipo(it); let m = null, v = -1;
    if (t && t !== "tx") for (let k = 0; k < 8 && v < IS_REGRA; k++){ const q = espPorAssunto(it); if (!q) break; const n = isNota(it, `${q.regra || ""} ${q.gatilho || ""}`); if (n > v){ v = n; m = q; } }
    if (m && v >= IS_REGRA) return Object.assign(m, {par:"regra"}); if (iq) return iq;
    const l = isGrupo(it) ? isLista(it).filter(o => o.tema || o.a) : []; if (l.length && l[0].n >= 25) return irMonta(it, irVez(it, l), "assunto");
    return m || (t === "tx" ? espPorAssunto(it) : null);
  }
  // o banco de questões chega logo depois da abertura. Sem ele, a primeira questão da revisão saía do gerador, só do mesmo assunto: agora a tela espera por ele (no máximo 2,5 s)
  function rvEspera(r, it){
    if (FD || fdErr || r.fdOk || (mirrors[it.id] && mirrors[it.id].q) || !(DISC_LEGAL.test(it.disciplina || "") || isGrupo(it))) return false;
    if (!r.fdW){ r.fdW = 1; const vai = () => { r.fdOk = 1; if (reviewing === r && !r.mq) renderReview(); }; Promise.race([fdLoad(), new Promise(z => setTimeout(z, 2500))]).then(vai, vai); } return true;
  }
  setTimeout(() => { if (!FD && !fdErr) fdLoad().catch(() => {}); }, 900);
  const PAR_TX = {regra:"mesma regra, outra questão", artigo:"mesmo artigo, outra questão", assunto:"mesmo assunto, outra questão"};
  // correção do espelho: primeiro a regra da questão que ele acabou de responder; depois a do erro, que é a que precisa ficar
  const rvIgual = (a, b) => { const A = new Set(isPal(a)), B = new Set(isPal(b)); let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return !A.size || !B.size || n >= .8 * Math.min(A.size, B.size) && Math.max(A.size, B.size) <= 1.6 * Math.min(A.size, B.size); };
  // na lei, a regra do erro que copia o artigo não se repete: o texto do artigo já vem logo abaixo
  const rvDuas = (it, mq) => { const q = String(mq.regra || ""), e = String(it.regra || ""); return !!q && !!e && mq !== it && !rvIgual(q, e) && !(/^\s*arts?\. ?\d/i.test(e) && mq.par !== "assunto" && artCitado(it)); };
  const rvPrim = (it, mq) => { const q = String(mq.regra || ""), e = String(it.regra || ""); return rvDuas(it, mq) ? q : q && e && q.length < e.length && !mq.irma ? e : q || e; };
  function rvRegras(it, mq){
    const gat = g => g ? `<div class="gat-pill"><b>⚡ Gatilho (&lt;10s):</b> ${esc(g)}</div>` : "";
    if (!rvDuas(it, mq)) return `<div class="rule">${esc(rvPrim(it, mq))}</div>${gat(it.gatilho || mq.gatilho)}`;
    return `<div class="rule"><small class="rv-rt">Nesta questão</small>${esc(mq.regra)}</div>${mq.gatilho && mq.gatilho !== it.gatilho ? gat(mq.gatilho) : ""}<div class="rule rv-r2"><small class="rv-rt">${mq.par === "assunto" ? "A regra do seu erro, do mesmo assunto" : "A regra do seu erro"}</small>${esc(it.regra)}</div>${gat(it.gatilho)}`;
  }
  // bizu e ficha escolhidos pela regra do erro, e não pelo nome do assunto (um erro de silogismo recebia o bizu de conjuntos, e um de e-mail, a ficha do processo eletrônico)
  const isBzT = new WeakMap();
  function isNotas(it, l, tx){
    const g = isGrupo(it); if (!g || typeof FD === "undefined" || !FD) return null; const P = isPerfil(it, isBase(g)); if (!P.tem) return null;
    return l.map(b => { let B = isBzT.get(b), v = 0; if (!B){ const t = tx(b); isBzT.set(b, B = new Set([...isPal(t), ...isAsp(t)])); } P.A.forEach((d, w) => { if (B.has(w)) v += d; }); return v / P.na; });
  }
  function isFicha(it){ const c = {}; let m = ""; isLista(it).slice(0, 6).forEach(o => { const f = o.q.fi; if (f && fichaById(f) && (o.mesma || o.a)){ c[f] = (c[f] || 0) + o.n; if (!m || c[f] > c[m]) m = f; } }); return m; }
  if (window.__SEED) window.__is = {lista:isLista, nota:isNota, perto:espPerto, regras:rvRegras}; if (window.__SEED) window.__ff = i => { const r = fichaFor(i); return r ? [r.f[0], r.f[1].slice(0, 60)] : null; };   // só no teste
