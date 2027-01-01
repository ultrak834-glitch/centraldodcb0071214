  // ---------- 01/01/2027 (v725): só volta a mesma regra; sem uma, volta a própria questão ----------
  // Pedido dele (01/01, 17h23): "às vezes na questão aparece a regra errada, que não tem nada a ver, ou um bizu aleatório que não condiz com o que está aparecendo ali".
  // Causa: o espelho guardado (ou escrito pela IA, ou sorteado do assunto) podia ser de outra regra, e a correção falava do erro antigo, não da questão na tela.
  // mrMesma diz se uma questão cobra a regra do erro. Se não cobra, ela não volta. Na lei: mesma lei e mesmo artigo (e, no artigo comprido, o mesmo
  // inciso, o mesmo parágrafo ou as mesmas palavras); fora da lei: as palavras da regra, pesadas pela raridade (isNota, mod_irma4.js).
  const mrFonte = q => q.base && q.base.disp ? String(q.base.disp) : /^Questão pronta/.test(q.fonte || "") ? "" : String(q.fonte || "");
  const mrTx = q => `${q.regra || ""} ${(q.alternativas || {})[q.gabarito] || ""} ${isCauda({tx:"", e:q.enunciado || ""})}`;
  function mrDet(it, q){
    const o = {c1:null, c2:null, n:0, na:0, g:false, f:0}; if (!it || !q || typeof FD === "undefined" || !FD) return null;
    if (isGrupo(it)){ o.f = isNota(it, mrTx(q)); return o; }
    if (!DISC_LEGAL.test(it.disciplina || "")) return o;
    try { o.c1 = artCitado(it); } catch(_){} try { o.c2 = artCitado({disciplina:it.disciplina, concurso:it.concurso, fonte:mrFonte(q), regra:q.regra, explicacao:(q.comentarios || {})[q.gabarito] || ""}); } catch(_){}
    const A = irPal(`${it.regra || ""} ${it.gatilho || ""} ${(it.alternativas || {})[it.gabarito] || ""}`), B = irPal(`${q.enunciado || ""} ${(q.alternativas || {})[q.gabarito] || ""} ${q.regra || ""}`); A.forEach(w => { if (B.has(w)) o.n++; }); o.na = A.size;
    if (o.c1 && o.c2){ o.art = o.c1.lei === o.c2.lei && o.c1.k.n === o.c2.k.n && (o.c1.k.s || "") === (o.c2.k.s || ""); const m = artMarcas(o.c1), k = artMarcas(o.c2); o.m = [m, k];
      o.g = o.art && (m.par.length || m.un ? m.par.some(p => k.par.includes(p)) || m.un && k.un : m.inc.length ? !k.par.length && m.inc.some(i => k.inc.includes(i)) : !k.par.length && !k.un && !k.inc.length); }
    return o;
  }
  // as chaves de IR_TEMA (mod_irma2.js) servem de veto: “Ctrl + Enter” e “Ctrl + clique” têm palavras iguais e são regras diferentes
  const mrTema = (it, q) => { const a = irTemas(it), b = irTemas({regra:q.regra, assunto:""}); return !a.length || !b.length || a.some(k => b.includes(k)); };
  function mrMesma(it, q){
    if (!it || !q) return false; if (q.par === "original") return true; const o = mrDet(it, q); if (!o) return false;
    if (isGrupo(it)) return o.f >= (!mrTema(it, q) ? .7 : !irTemas(it).length && irTemas({regra:q.regra, assunto:""}).length ? .5 : .4);
    const r = o.na ? o.n / o.na : 0, solto = o.art && o.m && o.m.some(m => !m.par.length && !m.un && !m.inc.length);
    return !!(o.g && (r >= .3 || o.n >= 5) || o.art && (r >= .5 && o.n >= 5 || solto && r >= .35 && o.n >= 4) || r >= .6 && o.n >= 6);
  }
  // a 1ª chave está escrita na regra ou no gatilho (e não só no assunto), e não é das chaves de um assunto inteiro
  const MR_LARGA = /^(crase|conect|figur)$/;
  const mrTemaNaRegra = it => { const k = irTemas({regra:it.regra, gatilho:it.gatilho, assunto:""})[0]; return !!k && k === irTemas(it)[0] && !MR_LARGA.test(k); };
  // questão pronta do banco: fora da lei, a chave de IR_TEMA foi posta à mão; vale quando é a PRIMEIRA chave do erro (a mais específica). Chave larga ou segunda chave, só com bastante em comum
  function mrBanco(it, o){
    if (!isGrupo(it)){ if (/^j/.test(o.tema || "")) return true; const q = {regra:o.q.c, fonte:"", enunciado:o.q.e, alternativas:Object.fromEntries(o.q.a.map((t, i) => [LETTERS[i], t])), gabarito:o.q.gab}, d = mrDet(it, q); return mrMesma(it, q) || !!(d && !d.c1 && d.n >= 9 && d.n / d.na >= .3); }
    const t = irTemas(it), firme = !!o.tema && o.tema === t[0] && mrTemaNaRegra(it);   // chave achada só no assunto (“Crase”) diz o assunto, não a regra
    return !!o.mesma && (firme || o.f >= (!t.length || o.tema && !MR_LARGA.test(o.tema) ? .3 : .4));
  }
  // a própria questão, com as alternativas em outra ordem (para ele não marcar pela letra). Sem como embaralhar, ela volta como está
  const mrOrigPode = it => { const L = hasAlts(it) ? LETTERS.filter(l => it.alternativas[l]) : []; return !!it.enunciado && L.length > 3 && L.includes(it.gabarito) && !it.est && !faltaParte(it) && !semContexto(it) && !L.some(l => /\balternativas?\b|\b[A-E] e [A-E]\b|anteriores/.test(it.alternativas[l])); };
  function espOrig(it){
    if (!mrOrigPode(it)) return null; const L = LETTERS.filter(l => it.alternativas[l]), m = shuffle(L.slice()); if (m.every((l, i) => l === L[i])) m.push(m.shift());
    const de = Object.fromEntries(L.map((l, i) => [l, m[i]])), para = l => L[m.indexOf(l)] || l, tr = s => String(s || "").replace(/\b(alternativas?|letras?|gabarito:?|op[çc][ãa]o) ([A-E])\b/gi, (t, a, l) => a + " " + para(l)).replace(/^([A-E])\)/gm, (t, l) => para(l) + ")");
    return {par:"original", local:true, base:null, prova:"", textoProva:"", checks:null, doutrina:false, ctxLei:"", texto_base:"", enunciado:it.enunciado, alternativas:Object.fromEntries(L.map(l => [l, it.alternativas[de[l]]])), gabarito:para(it.gabarito), comentarios:{}, mo:de,
      check:{gabarito:para(it.gabarito)}, regra:tr(it.regra), gatilho:tr(it.gatilho), explicacao:tr(it.explicacao), fonte:it.fonte || "", aviso:""};
  }
  // sem o banco de questões carregado não dá para saber se uma questão é da mesma regra: nada é escolhido (a da tela espera em rvEspera, no máximo 4 s)
  const mrSemBanco = it => !FD && !fdErr && (DISC_LEGAL.test(it.disciplina || "") || !!isGrupo(it)) && !(reviewing && reviewing.id === it.id && reviewing.fdOk);
  // a questão que a revisão mostra, na hora: a guardada, a do banco ou a montada na página, sempre da mesma regra; senão, a própria
  const mrNova = r => !!r.pratica && !r.rc;   // “Mais uma desta regra, agora”: aqui a própria questão não serve
  function mrTraz(r, it){
    if (r.mode !== "espelho" || r.mq || !espLoaded || rvEspera(r, it)) return; const g = mirrors[it.id]; if (g && g.gen && mrNova(r)) return;   // a IA ainda escrevendo: só espera quem pediu mais uma
    if (g && g.q){ r.mq = g.q; return; }
    const st = pickStored(it); if (st && conferida(st)){ r.mq = st; if (!st.check) checkMirror(st, it, true); return; }
    if (it.ger && !/^(pt|lei|prz|at)\b/.test(it.ger)) return;   // conta, tabela-verdade e Excel: ensureMirror monta outra do mesmo tipo
    r.mq = espPerto(it) || (mrNova(r) ? null : espOrig(it)); if (!r.mq && !mrNova(r)) r.mode = "original";
  }
  const mrTem = it => !!(it.ger && espLocal(it, true) && !/^(pt|lei|prz|at)\b/.test(it.ger)) || !!(espLoaded && pickStored(it)) || !!espIrma(it, true) || !!(sample && !semIa());
  // ---------- o assunto do erro é o da questão ----------
  // No simulado, o assunto pedido vai para o erro; quando a questão saiu de outro ponto (pediu “Proibições (Usura)” e veio “transferência”), a segunda parte do nome
  // (“Lei X · Ponto”) não tem nada a ver. Sem nenhuma palavra dela na questão, fica só a primeira parte, com o artigo citado
  function assFiel(q){
    const a = String(q.inc ? q.assunto : q.pedido || q.assunto || ""), d = q.disc || "", p = a.split(/\s+·\s+/); if (p.length < 2 || !(DISC_LEGAL.test(d) || /inform[áa]tica/i.test(d))) return a;
    const raiz = t => toks(t).filter(w => w.length > 3).map(w => w.slice(0, 5)), T = new Set(raiz([q.texto_base, q.enunciado, Object.values(q.alternativas || {}).join(" "), q.regra].join(" "))), ok = t => { const w = raiz(t); return !w.length || w.some(x => T.has(x)); };
    if (ok(p.slice(1).join(" "))) return a; const b = String(q.assunto || ""); if (b && b !== a && ok(b)) return b;
    let c = null; try { c = DISC_LEGAL.test(d) ? artCitado({disciplina:d, concurso:alvo(), fonte:baseFonte(q), regra:q.regra}) : null; } catch(_){} return p[0] + (c ? `, art. ${c.k.n.toLocaleString("pt-BR")}${c.k.s || ""}` : "");
  }
  // ---------- a correção fala da questão que está na tela ----------
  // o “erro” visto pela questão respondida: regra, artigo, bizu, teoria e ficha saem daqui
  function rvTela(it, mq){
    if (!mq || mq === it || mq.par === "original") return it; const q = mq.banco && FD ? FD.questoes.find(x => x.id === mq.banco) : null;
    return {id:"", concurso:it.concurso, banca:it.banca, disciplina:it.disciplina, assunto:it.assunto, regra:mq.regra || it.regra, gatilho:mq.gatilho || "", explicacao:(mq.comentarios || {})[mq.gabarito] || "", fonte:mrFonte(mq), enunciado:mq.enunciado, alternativas:mq.alternativas, gabarito:mq.gabarito, historico:it.historico, ficha:(q && q.fi) || ""};
  }
  // o gatilho do erro só aparece junto de outra questão quando fala do que está nela (cita o caso antigo? fica com a regra antiga, na gaveta)
  const mrNum = s => String(s || "").match(/\d+/g) || [];
  function mrGat(it, mq){
    if (mq.par === "original" || !rvDuas(it, mq)) return mq.gatilho || it.gatilho || ""; if (mq.gatilho) return mq.gatilho;
    const A = [...new Set(isPal(it.gatilho))], B = new Set(isPal([mq.regra, mq.enunciado, Object.values(mq.alternativas || {}).join(" ")].join(" "))); const nq = new Set(mrNum([mq.regra, mq.enunciado, Object.values(mq.alternativas || {}).join(" ")].join(" ")));   // número que não está na questão é do caso antigo
    return A.length > 1 && A.filter(w => B.has(w)).length >= .75 * A.length && mrNum(it.gatilho).every(x => nq.has(x)) ? it.gatilho : "";
  }
  const rvAntiga = (it, mq) => mq.par !== "original" && rvDuas(it, mq) ? `<div class="box rv-ant"><b>A regra como ficou anotada no seu erro</b><span>${esc(it.regra)}</span>${it.gatilho ? `<span class="hint">Gatilho: ${esc(it.gatilho)}</span>` : ""}</div>` : "";
  if (window.__SEED) window.__mr = {assFiel, ficha:fichaFor, todos:() => items.filter(i => !i.exemplo), banco:() => FD.questoes.map(q => { const f = fById(q.fi), al = Object.fromEntries(q.a.map((t, i) => [LETTERS[i], t])); return {id:q.id, d:f ? f.d : "", it:{concurso:alvo(), disciplina:f ? f.d : "", assunto:"", regra:q.c, enunciado:q.e, alternativas:al, gabarito:q.gab, fonte:""}}; }), pal:isPal, traz:mrTraz, det:mrDet, mesma:mrMesma, tema:mrTema, temas:irTemas, perto:espPerto, orig:espOrig, tela:rvTela, gat:mrGat, esp:id => espList(id), item:id => items.find(i => i.id === id), abertos:() => items.filter(i => !i.exemplo && status(i).k !== "off" && !errArq(i))};   // só no teste
