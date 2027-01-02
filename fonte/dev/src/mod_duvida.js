  // ---------- 31/12/2026 (v705): Dica em degraus, antes do gabarito, e Tirar dúvida, depois dele ----------
  // Dica: 1) o jeito de pensar do assunto; 2) a regra com as palavras que decidem cobertas; 3) corta duas erradas. Com dica, o acerto nunca conta como certeza;
  // com o corte, conta como chute e vai para o Caderno.
  // Tirar dúvida: o Claude responde com a questão, a regra e o artigo no pedido, e sempre termina com uma pergunta. Bastani e colegas (2025): o tutor que só
  // entrega a resposta derruba a nota na prova; o que faz pensar, não. Por isso ele só abre depois do gabarito.
  const DV_JEITO = {
    int:"Ache no texto a frase que prova a alternativa. Sem frase que prove, ela vai além do texto.", pv:"Ache a palavra que julga: um adjetivo, um advérbio ou um verbo de opinião. O ponto de vista está nela.",
    sig:"Volte à frase, troque a palavra pela alternativa e leia inteira. O sentido tem de continuar igual.", fig:"Dá para ver ou tocar isso ao pé da letra? Se não dá, o sentido é figurado.", sin:"Troque a palavra na frase e leia de novo: sinônimo mantém o sentido, antônimo vira do avesso.",
    vb:"Quando a ação acontece? E ela é certa, duvidosa ou um pedido? O tempo e o modo saem dessas duas respostas.", sx:"Troque o “que” por “isso” e depois por “o qual”. O que couber mostra a função.", coe:"Antes de olhar o conectivo, diga a relação entre as duas partes: causa, oposição, condição ou conclusão?",
    cls:"Veja a que palavra ela se liga: a um substantivo, a um verbo ou a outra oração. A classe sai daí.", con:"Ache o sujeito primeiro, mesmo que venha depois do verbo. Troque por “eles” ou “ele” e leia.", reg:"Pergunte ao verbo: quem faz isso, faz isso a quê, de quê, com quê? A preposição sai da pergunta.",
    cra:"Troque a palavra feminina por uma masculina. Apareceu “ao”? Então há crase.", col:"Olhe antes do verbo: há “não”, “que”, “quando” ou um advérbio? Eles puxam o pronome para a frente.", pon:"Marque o sujeito, o verbo e o complemento. Entre eles não entra uma vírgula sozinha.",
    est:"Passe a frase para letras: P, Q e o conectivo. Só depois negue ou troque.", arg:"Comece pela frase simples, a que não tem “se” nem “ou”. Dela, siga em corrente.", dia:"Desenhe os círculos. Só vale o que acontece em todos os desenhos possíveis.",
    seq:"Escreva a diferença entre os vizinhos. Se não der padrão, olhe de dois em dois.", rel:"Monte a tabela e marque primeiro a pista que não deixa dúvida.", mn:"Ponha tudo na mesma forma: só frações ou só decimais.", mp:"As duas grandezas crescem juntas ou uma sobe e a outra desce? Decida isso antes da conta.",
    mj:"Vire a porcentagem em fator: aumentar 20% é multiplicar por 1,2.", mm:"Comece pela soma: soma é a média vezes a quantidade.", me:"Dê um nome ao que a pergunta quer. Depois escreva cada frase como uma conta.", mt:"Leia o título, a unidade e o total antes de fazer conta.", mg:"Faça o desenho e escreva as medidas nele, todas na mesma unidade.",
    ms:"Comece pelo que a pergunta quer e volte: de que número você precisa para chegar lá?",
    net:"Imagine a janela aberta: o que cada campo ou botão faz com a mensagem ou com a página?", win:"Imagine a tela. O comando age sobre o arquivo, sobre a janela ou sobre o sistema?", word:"Decida o alcance: a letra, o parágrafo ou a página inteira? O comando sai daí.", w2:"Decida o alcance: a tabela, a seção ou o documento inteiro? O comando sai daí.",
    xl:"Faça a conta célula por célula, de dentro do parêntese para fora.", x2:"Isso muda o valor da célula ou só a aparência dela?", teams:"Isso é de uma equipe, de um canal, de um chat ou de uma reunião? O lugar do arquivo depende disso.", od:"Pense em quem pode ver e em quem pode alterar.",
    lei:"Cubra as alternativas e diga de cabeça: quem faz, quando faz e em que prazo? Depois procure a sua resposta."};
  const DV_RE = [["cra", /\bcrase/i], ["con", /concord[âa]ncia/i], ["reg", /reg[êe]ncia/i], ["col", /coloca[çc][ãa]o pron/i], ["pon", /pontua|v[íi]rgula/i], ["pv", /ponto de vista/i], ["fig", /figurado/i], ["sin", /sin[ôo]nim/i], ["sig", /significa/i], ["coe", /coes[ãa]o|conectiv|rela[çc][õo]es entre/i], ["vb", /verbo/i], ["sx", /termos da ora/i], ["cls", /classes? de palavra/i], ["int", /interpreta/i],
    ["est", /estruturas l|nega[çc]|equival|proposi/i], ["arg", /argument/i], ["dia", /diagrama/i], ["seq", /sequ[êe]nc/i], ["rel", /arbitr|associa|ordena/i], ["mj", /porcent|juros/i], ["mm", /m[ée]dia/i], ["mg", /geometr|medida/i], ["me", /equa[çc]/i], ["mt", /tabela|gr[áa]fico/i], ["mp", /propor|regra de tr/i], ["mn", /n[úu]meros|mmc/i], ["ms", /situa[çc][õo]es-problema/i],
    ["teams", /teams/i], ["od", /onedrive|nuvem/i], ["w2", /word: tab/i], ["word", /word/i], ["x2", /excel: gr/i], ["xl", /excel/i], ["win", /windows/i], ["net", /correio|internet|e-?mail/i]];
  const dvAs = (disc, as) => DISC_LEGAL.test(disc || "") ? "lei" : (Object.keys(BANCO_AS).find(k => BANCO_AS[k] === as) || (DV_RE.find(x => x[1].test(as || "")) || [])[0] || "");
  const dvPassos = q => !!(q.ps && q.ps.l && q.ps.l.length > 1);   // a lógica já tem o 1º passo como ajuda
  function dvDicas(q){   // montadas uma vez por questão: [["t", texto] | ["r", regra] | ["x"]]
    if (q.dvD) return q.dvD; const b = q.banco && FD ? FD.questoes.find(x => x.id === q.banco) : null, j = DV_JEITO[b && b.as && DV_JEITO[b.as] ? b.as : dvAs(q.disc, q.assunto)], out = j ? [["t", j]] : [];
    let r = ""; try { r = b ? ulRegra(b) : ""; } catch(_){} if (r) out.push(["r", r]);
    if (Object.keys(q.alternativas).length >= 4 && q.gabarito) out.push(["x"]); return q.dvD = out;
  }
  function dvDicaHtml(q){
    if (dvPassos(q)) return ""; const D = dvDicas(q), n = q.dvN || 0; if (!D.length) return "";
    const px = D[n], rot = !px ? "" : px[0] === "x" ? "Cortar duas erradas" : n ? "Mais uma dica" : "Travei: uma dica";
    return `<div class="dv-di">${D.slice(0, n).map(d => d[0] === "x" ? "" : `<p>${d[0] === "r" ? `<small>A regra, com o que decide coberto</small>${ulTapa(d[1])}` : esc(d[1])}</p>`).join("")}${rot ? `<button type="button" class="btn ghost sm" data-dv-dica>${rot}</button>` : ""}</div>`;
  }
  function dvDica(q){ const D = dvDicas(q), d = D[q.dvN || 0]; if (!d) return; q.dvN = (q.dvN || 0) + 1; q.dica = true; if (d[0] === "x"){ q.dvCorte = shuffle(Object.keys(q.alternativas).filter(l => l !== q.gabarito)).slice(0, 2); if (q.dvCorte.includes(q.pre)) q.pre = null; } }
  const dvConf = (q, c) => q.dvCorte ? "x" : q.dica && c !== "x" ? "d" : c;

  // ---------- barra depois do gabarito: tirar dúvida, anotar, guardar ----------
  const dvM = new Map(); let dvSeq = 0;
  // host guarda a conversa (a própria questão ou a revisão aberta); q = {e, alts, gab, marc, regra, com, disc, assunto, conc, fonte, id, erro}
  function dvBar(host, q){ if (!host || !q.gab || readOnly && !sample) return ""; const id = host.dvId ||= "dv" + ++dvSeq; dvM.set(id, {h:host, q}); if (dvM.size > 40) dvM.delete(dvM.keys().next().value); return `<section class="dv" id="${id}" aria-label="Dúvida e anotação">${dvMiolo(id)}</section>`; }
  const dvDoTreino = q => ({e:(q.texto_base ? q.texto_base + "\n\n" : "") + q.enunciado, alts:q.alternativas, gab:q.gabarito, marc:q.picked, regra:q.regra, com:q.comentarios || {}, disc:q.disc, assunto:q.assunto, conc:run && run.cfg.conc, fonte:q.banco ? "" : q.fonte, id:q.banco || "", erro:q.erroId || ""});
  const dvDaRev = (r, it, m) => ({e:(m.texto_base ? m.texto_base + "\n\n" : "") + m.enunciado, alts:m.alternativas, gab:m.gabarito, marc:r.picked, regra:m.regra || it.regra, com:m.comentarios || Object.fromEntries(String(it.explicacao || "").split("\n").map(x => /^([A-E])\) (.+)$/.exec(x)).filter(Boolean).map(x => [x[1], x[2]])), disc:it.disciplina, assunto:it.assunto, conc:it.concurso, fonte:it.fonte, id:m.banco || "", erro:it.id || ""});
  const dvDoTeste = it => { const q = it.q, f = FD && FD.fichas.find(x => x.id === q.fi) || {}; return {e:q.e, alts:Object.fromEntries(q.a.map((a, i) => [LETTERS[i], a])), gab:q.gab, marc:it.resp, regra:q.c, com:q.p || {}, disc:f.d || "", assunto:BANCO_AS[q.as] || f.t || "", conc:alvo(), fonte:"", id:q.id, erro:""}; };
  const dvPerg = q => [q.marc && q.marc !== q.gab ? `Por que a ${q.marc} não serve?` : "", "Explique de um jeito simples", /Racioc|Matem|L[óo]gic/i.test(q.disc) ? "Resolva passo a passo" : DISC_LEGAL.test(q.disc || "") ? "Um caso no fórum" : "Mais um exemplo", "Como reconheço isso na prova?"].filter(Boolean);
  function dvMiolo(id){
    const o = dvM.get(id); if (!o) return ""; const h = o.h, q = o.q, s = h.dv ||= {ab:"", l:[], tx:""}, nota = ntDa(q), fav = q.id && ntFav(q.id);
    const bt = (k, t, on) => `<button type="button" class="btn ghost sm" data-dv="${k}" aria-expanded="${s.ab === k}"${on ? ' data-on="1"' : ""}>${t}</button>`;
    let x = `<div class="row dv-b">${bt("d", "Tirar dúvida")}${bt("n", nota ? "Sua anotação" : "Anotar", !!nota)}${q.id && !/^mq-/.test(q.id) ? `<button type="button" class="btn ghost sm" data-dv="f" aria-pressed="${!!fav}"${fav ? ' data-on="1"' : ""}>${fav ? "★ Guardada" : "☆ Guardar"}</button>` : ""}</div>`;
    if (nota && s.ab !== "n") x += `<p class="dv-nt"><small>Você anotou</small>${esc(nota.v)}</p>`;
    if (s.ab === "n") x += ntForm(q, nota);
    if (s.ab === "d") x += dvPainel(o, s);
    return x;
  }
  function dvPainel(o, s){
    const q = o.q, sem = semIa() || !sample, ocup = s.l.some(z => z.st === "vai");
    const l = s.l.map((z, i) => `<div class="dv-r"><p class="dv-p">${esc(z.p)}</p>${z.st === "vai" ? `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div class="hint">Lendo a questão e a regra…</div></div>` : z.st === "erro" ? `<p class="hint">${esc(z.r)}</p>` : `<div class="dv-tx">${socFmt(z.r)}</div>${z.ag ? `<div class="dv-ag"><label for="${o.h.dvId}-a${i}"><b>Agora você</b>${esc(z.ag)}</label>${z.rr ? `<p class="dv-mr">${esc(z.mr || "")}</p><p class="dv-rr">${esc(z.rr)}</p>` : `<textarea id="${o.h.dvId}-a${i}" rows="1" data-dv-ag="${i}" maxlength="300" placeholder="Responda de cabeça">${esc(z.mr || "")}</textarea><button type="button" class="btn sm" data-dv="c" data-i="${i}"${z.cv ? " disabled" : ""}>${z.cv ? "Conferindo…" : "Conferir"}</button>`}</div>` : ""}`}</div>`).join("");
    if (sem){ const c = Object.keys(q.alts).filter(k => k !== q.gab && q.com[k]);
      return `<div class="dv-c">${c.length ? `<ul class="dv-of">${c.map(k => `<li><b>${k}</b>${esc(q.com[k])}</li>`).join("")}</ul>` : ""}<p class="hint">Sem o Claude agora. A pergunta sai pronta, com a questão, a regra e o artigo: cole no Gemini.</p><div class="row"><button type="button" class="btn sm" data-dv="g">Copiar a pergunta</button></div></div>`; }
    return `<div class="dv-c">${l}<div class="chips dv-ps">${dvPerg(q).filter(p => !s.l.some(z => z.p === p && z.st !== "erro")).map(p => `<button type="button" class="chip" data-dv="p" data-p="${esc(p)}"${ocup ? " disabled" : ""}>${esc(p)}</button>`).join("")}</div>
      <div class="dv-f"><textarea rows="1" maxlength="400" data-dv-tx aria-label="Sua dúvida" placeholder="Ou escreva a sua dúvida">${esc(s.tx)}</textarea><button type="button" class="btn sm" data-dv="q"${ocup ? " disabled" : ""}>Perguntar</button></div></div>`;
  }
  // o artigo citado na regra, inteiro quando curto; quando longo, o caput e as partes com as palavras da questão
  async function dvLei(q){
    try { await fdLoad(); const c = artCitado({regra:q.regra, assunto:q.assunto, disciplina:q.disc, concurso:q.conc, fonte:q.fonte}); if (!c) return ""; const f = await leiDados(c.lei); if (!f) return "";
      const a = f.arts.find(([rot]) => { const k = rotKey(rot); return k && !k.p && k.n === c.k.n && (k.s || "") === (c.k.s || ""); }); if (!a) return ""; const L = a[1].map((x, i) => ({t:x[0] + (x[2] ? ` [aviso conferido: ${x[2].replace("|", ": ")}]` : ""), i})), pal = new Set(toks(`${q.regra} ${q.e}`.slice(0, 900)));
      let n = 0; const ok = L.slice().sort((x, y) => (y.i === 0) - (x.i === 0) || toks(y.t).filter(w => pal.has(w)).length - toks(x.t).filter(w => pal.has(w)).length).filter(x => (n += x.t.length) < 2600).map(x => x.i);
      return `${leiSigla(f)}, ${artRot(a[0])}:\n${L.filter(x => ok.includes(x.i)).map(x => x.t).join("\n")}`; } catch(_){ return ""; }
  }
  const dvBase = async q => { const lei = await dvLei(q), com = Object.keys(q.com).filter(k => q.com[k]).map(k => `${k}) ${q.com[k]}`).join("\n");
    return `QUESTÃO (${q.disc}${q.assunto ? ", " + q.assunto : ""}):\n${String(q.e).slice(0, 5000)}\n${Object.keys(q.alts).map(k => `${k}) ${q.alts[k]}`).join("\n")}\nGABARITO OFICIAL: ${q.gab}${q.marc && q.marc !== q.gab ? `. A pessoa marcou ${q.marc}` : ""}.\nREGRA CONFERIDA: ${q.regra || "não informada"}${com ? `\nCOMENTÁRIOS CONFERIDOS:\n${com}` : ""}${lei ? `\nTEXTO DA LEI (fonte oficial guardada na Central):\n${lei}` : ""}`; };
  const DV_REGRAS = `Responda em português do Brasil, em até 90 palavras, com frases curtas e palavras simples, sem saudação e sem elogio.
O gabarito acima está certo: explique por quê, não o conteste.
Use só o que está na questão, na regra, nos comentários e no texto da lei acima. Não cite artigo, súmula, julgado, prazo ou menu que não esteja aí. Se a resposta depender de algo que não está aí, escreva exatamente “Sem dados atualizados com precisão.” e diga onde conferir.
Destaque com **negrito** só a palavra que decide.
Termine com uma última linha que começa com “Agora você:” e traz UMA pergunta curta, sobre a mesma regra em outra situação, para a pessoa responder de cabeça. Não dê a resposta dela.`;
  const dvPede = async (q, p) => `Você é professor particular de quem vai fazer a prova de Escrevente do TJ-SP (banca VUNESP). A pessoa já respondeu a questão abaixo e quer entender um ponto.\n\n${await dvBase(q)}\n\nPERGUNTA DA PESSOA: ${p}\n\n${DV_REGRAS}`;
  const dvPinta = id => { const e = $(id); if (e) e.innerHTML = dvMiolo(id); };
  async function dvVai(id, p){
    const o = dvM.get(id); if (!o || !p) return; const s = o.h.dv, z = {p, st:"vai", r:"", ag:""}; s.l = s.l.filter(x => x.st !== "erro"); s.l.push(z); s.tx = ""; dvPinta(id);
    try { const r = await sample(await dvPede(o.q, p), {modelTier:"default", cache:false}), t = String(r && r.text || "").trim(), m = /\n?\s*\**Agora você:?\**:?\s*([\s\S]+)$/i.exec(t); z.r = (m ? t.slice(0, m.index) : t).trim(); z.ag = m ? m[1].replace(/\*\*/g, "").trim().replace(/^[a-zà-ú]/, c => c.toUpperCase()) : ""; z.st = z.r ? "ok" : "erro"; if (!z.r) z.r = "A resposta veio vazia. Pergunte de novo."; }
    catch(e){ z.st = "erro"; z.r = GERR[e && e.code] || GERR.upstream_error; }
    dvPinta(id);
  }
  async function dvConfere(id, i){
    const o = dvM.get(id), z = o && o.h.dv.l[i]; if (!z || z.cv) return; if (!(z.mr || "").trim()){ toast("Responda primeiro, nem que seja uma palavra."); return; } z.cv = true; dvPinta(id);
    try { const r = await sample(`${await dvBase(o.q)}\n\nEXPLICAÇÃO DADA: ${z.r}\nPERGUNTA FEITA À PESSOA: ${z.ag}\nRESPOSTA DELA: ${z.mr}\n\nEm até 35 palavras, em português simples: comece com “Certo.”, “Quase.” ou “Ainda não.” e diga o que decide. Use só a regra e o texto acima.`, {modelTier:"quick", cache:false}); z.rr = String(r && r.text || "").replace(/\*\*/g, "").trim(); }
    catch(e){ toast(GERR[e && e.code] || GERR.upstream_error); } z.cv = false; dvPinta(id);
  }
  document.addEventListener("click", async e => {
    const b = e.target.closest && e.target.closest("[data-dv]"); if (!b) return; const box = b.closest(".dv"), id = box && box.id, o = id && dvM.get(id); if (!o) return; const s = o.h.dv, k = b.dataset.dv; e.stopPropagation();
    if (k === "d" || k === "n"){ s.ab = s.ab === k ? "" : k; dvPinta(id); const f = s.ab === "n" && $(id).querySelector("textarea"); if (f && !toque()) f.focus({preventScroll:true}); else if (!f){ const v = $(id).querySelector(`[data-dv="${k}"]`); if (v) v.focus({preventScroll:true}); } }
    else if (k === "f"){ await ntGuarda(o.q); dvPinta(id); }
    else if (k === "p") dvVai(id, b.dataset.p);
    else if (k === "q"){ const p = (s.tx || "").trim(); if (p.length < 3){ toast("Escreva a dúvida em uma frase."); $(id).querySelector("[data-dv-tx]").focus(); return; } dvVai(id, p); }
    else if (k === "c") dvConfere(id, +b.dataset.i);
    else if (k === "g"){ const t = await dvPede(o.q, (s.tx || "").trim() || dvPerg(o.q)[0]); try { await navigator.clipboard.writeText(t); toast("Pergunta copiada. Cole no Gemini."); } catch(_){ toast("Este aparelho não deixou copiar."); } }
    else if (k === "ns" || k === "na") { await ntDoForm(id, k); }
  });
  document.addEventListener("input", e => { const t = e.target, box = t.closest && t.closest(".dv"), o = box && dvM.get(box.id); if (!o) return; if (t.hasAttribute("data-dv-tx")) o.h.dv.tx = t.value; else if (t.dataset.dvAg != null) o.h.dv.l[+t.dataset.dvAg].mr = t.value; });
  document.addEventListener("keydown", e => { const t = e.target; if (e.key !== "Enter" || e.shiftKey || !t.closest || !t.closest(".dv") || !/^(dv-tx|dv-ag)$/.test(t.hasAttribute("data-dv-tx") ? "dv-tx" : t.dataset.dvAg != null ? "dv-ag" : "")) return; e.preventDefault(); const id = t.closest(".dv").id, o = dvM.get(id); if (!o) return; if (t.hasAttribute("data-dv-tx")){ const p = t.value.trim(); if (p.length > 2 && !o.h.dv.l.some(z => z.st === "vai")) dvVai(id, p); } else dvConfere(id, +t.dataset.dvAg); });
  if (window.__SEED) window.__dv = {DV_JEITO, dvAs, dvDicas, dvPede, dvDoTreino, M:dvM, run:() => run, teste:ids => abrirTeste({ids, nome:"Teste"}),   // só no teste
    play:async (id, disc, assunto) => { await fdLoad(); const all = FD.questoes, r = {cfg:{conc:"TJ-SP Escrevente", disc, mode:"assunto", sel:[], alts:5, banca:"VUNESP", loc:true, fx:[]}, qs:[], plan:[{disc, assunto:assunto || ""}, {disc, assunto:""}, {disc, assunto:""}], idx:0, t0:Date.now()}; FD.questoes = all.filter(q => q.id === id); const q = bancoTirar(r, {disc, assunto:assunto || ""}, "repete"); FD.questoes = all; if (!q) return "sem questão"; r.qs[0] = q; run = r; renderPlay(); return q.enunciado.slice(0, 60); }};
