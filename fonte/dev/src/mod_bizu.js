  // ---------- 22/12/2026 (71ª rodada): Bizus — mnemônico, regra de uma linha e gatilho ----------
  // Pedido dele (22/12, 13h07, com prints do PATI, do DJ FDP e do MP5.COM): "Gatilho, coisa rápida, regra de uma linha, mnemônico.
  // É isso que eu quero que tenha na central também... que ela seja capaz de gerar esse tipo de bizu."
  // Três partes: (1) bizus prontos (dev/gen_bizus.py → src/bizus.json, injetados em BZ; Direito conferido palavra por palavra no
  // texto de lei/ pelo próprio gerador); (2) o bizu de cada erro, na revisão: o pronto que casa com o assunto ou, sem ele, um bizu
  // montado pela IA a partir da regra do erro e conferido (trecho no texto da lei; números só os que estão na base), guardado no erro
  // (campo `bizu`); (3) treino: 1º contato = estudar o cartão; depois lembrar a sigla em D+1, D+3, D+7 e D+15 (est.bz: {id: [passo, data]}).
  const BZ = /*@BIZUS@*/[];
  const BZ_D = [1, 3, 7, 15], BZ_N = 8;
  const bzSem = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const bzLimpo = s => bzSem(s).replace(/[^a-z0-9§º°]+/g, " ").trim();
  const bzDias = n => { const d = new Date(today() + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
  const bzDisc = () => (CONC[alvo()] || {}).disc || {};
  // bizus da prova da vez + os bizus guardados nos erros que ainda valem
  function bzMeus(){ return items.filter(i => i.bizu && i.bizu.s && !errArq(i)).map(i => Object.assign({}, i.bizu, {id:"e:" + i.id, d:i.bizu.d || i.disciplina, meu:i.id})); }
  const bzAss = () => Object.entries((est && est.bzm) || {}).filter(([, b]) => b && b.s).map(([id, b]) => Object.assign({}, b, {id, meu:"assunto"}));
  // 22/12 (v367): trava de edital: bizu marcado como fora do recorte da prova da vez (b.fora) não entra; ligado a erro, continua valendo (bzDoErro)
  function bzTodos(){ const ds = bzDisc(), av = alvo(), l = BZ.filter(b => (!Object.keys(ds).length || ds[b.d]) && b.fora !== av); return l.concat(bzMeus(), bzAss()); }
  const bzPor = id => bzTodos().find(b => b.id === id) || BZ.find(b => b.id === id);
  const bzVence = () => { const t = today(), ok = new Set(bzTodos().map(b => b.id)); return Object.entries((est && est.bz) || {}).filter(([k, v]) => v && v[1] <= t && ok.has(k)).map(x => x[0]); };
  const bzNovos = () => bzTodos().filter(b => !(est && est.bz && est.bz[b.id]));
  // quantos erros abertos casam com o bizu: os que mais servem aos seus erros entram primeiro
  // assunto vale 1; regra, gatilho e fonte valem 2; liga com 2 ou mais (termo só no assunto, sozinho, ligava bizu errado)
  const bzTxt = new WeakMap();
  function bzCasa(b, it){
    if (!b.m || !b.m.length) return 0;
    // 22/12 (v360): o texto limpo do erro fica guardado por objeto; a lista dos bizus pesa todos contra todos
    let c = bzTxt.get(it); const sig = (it.assunto || "") + "\u0001" + (it.regra || "") + "\u0001" + (it.gatilho || "") + "\u0001" + (it.fonte || "");
    if (!c || c[0] !== sig){ c = [sig, " " + bzLimpo(it.assunto) + " ", " " + bzLimpo([it.regra, it.gatilho, it.fonte].join(" ")) + " "]; bzTxt.set(it, c); }
    const ta = c[1], tr = c[2];
    return b.m.reduce((n, k) => { const w = " " + bzLimpo(k) + " "; return n + (ta.includes(w) ? 1 : 0) + (tr.includes(w) ? 2 : 0); }, 0);
  }
  function bzPeso(b){ let w = 0; items.forEach(i => { if (!i.dominada && !errArq(i) && (i.disciplina === b.d || discNoAlvo(i.concurso, i.disciplina, i.assunto) === b.d)) w += bzCasa(b, i) > 1 ? 1 : 0; }); return w; }
  function bzDoErro(it){
    if (!it) return null;
    if (it.bizu && it.bizu.s) return Object.assign({}, it.bizu, {id:"e:" + it.id, d:it.bizu.d || it.disciplina, meu:it.id});
    let d = it.disciplina; try { d = discNoAlvo(it.concurso, it.disciplina, it.assunto) || d; } catch(_){}
    // 25/12/2026 (v445): o mesmo conteúdo com outro nome de disciplina (o erro trazido do QConcursos vem com o nome de lá)
    if (/^no[çc][õo]es de inform/i.test(d)) d = "Informática"; else if (/^legisla/i.test(d) && /10\.?261|8\.?429/.test(`${it.assunto || ""} ${it.regra || ""} ${it.fonte || ""}`)) d = "Direito Administrativo";
    let m = null, n = 1; const L = BZ.filter(b => b.d === d || b.d === it.disciplina || b.d2 && (b.d2 === d || b.d2 === it.disciplina));
    // 01/01/2027 (v710): fora da lei, o bizu tem de falar da mesma regra; sem um que fale, não aparece nenhum
    const nt = isNotas(it, L, b => [b.t, b.s, b.r, b.g, (b.it || []).map(x => x[1]).join(" "), b.a].join(" "));
    if (nt){ n = 0; L.forEach((b, i) => { const k = bzCasa(b, it), v = nt[i]; if (!(v >= .42 || k > 2 && v >= .05 || k > 1 && v >= .15)) return; const x = v + (k > 1 ? .15 + Math.min(.25, k * .05) : 0); if (x > n){ n = x; m = b; } }); return m; }
    L.forEach(b => { const k = bzCasa(b, it); if (k > n){ n = k; m = b; } });
    return m;
  }

  // ---------- cartão ----------
  function bzCartao(b, o){
    o = o || {};
    const it = (b.it || []).map(([k, v]) => `<li><span class="bz-k">${esc(k)}</span><span>${esc(v)}</span></li>`).join("");
    return `<div class="bz-c" data-disc="${esc(b.d || "")}"><div class="bz-cab"><span>${esc(b.d || "")}${b.meu === "assunto" ? " · montado por você" : b.meu ? " · do seu erro" : ""}</span>${b.f ? `<span>${esc(b.f)}</span>` : ""}</div>
      <b class="bz-t">${esc(b.t || "")}</b><div class="bz-s${String(b.s || "").length > 70 ? " bz-s-l" : ""}">${esc(b.s || "")}</div>${o.so ? "" : `${it ? `<ul class="bz-it">${it}</ul>` : ""}
      ${b.r ? `<div class="bz-r"><b>Regra:</b> ${esc(b.r)}</div>` : ""}${b.g ? `<div class="bz-g"><b>⚡ Gatilho:</b> ${esc(b.g)}</div>` : ""}${b.ob ? `<div class="hint">${esc(b.ob)}</div>` : ""}${o.semAg ? "" : bzAgLinha(b.id)}`}</div>`;
  }
  // 22/12 (v427): quando o bizu volta, no próprio cartão
  function bzAgLinha(id){
    let ag = null; try { ag = ((est && est.bz) || {})[id]; } catch(_){}
    if (!ag) return `<div class="bz-ag">📅 Ainda não estudado: entra no treino como novo.</div>`;
    const c = +ag[0] || 0, et = c >= BZ_D.length ? "firme" : "D+" + BZ_D[c];
    return `<div class="bz-ag">📅 ${ag[1] <= today() ? "Vence hoje" : "Próxima revisão: " + esc(br(ag[1]))} · ${et}</div>`;
  }

  // ---------- 22/12: bizu do dia (painel Hoje, logo abaixo do "Tempo livre agora") ----------
  // Um bizu fixo por dia: o vencido mais antigo; sem vencido, um novo sorteado pelo dia, com peso nos assuntos em que ele mais erra.
  let bzDiaMemo = null;
  // 22/12 (v386): "Outro bizu" pula o atual só nesta abertura da Central (não grava nada)
  const bzDiaPulos = new Set();
  function bzDiaId(){
    const T = today(), pv = bzVence(), v0 = pv.filter(id => !bzDiaPulos.has(id)), v = v0.length || !pv.length ? v0 : (bzDiaPulos.clear(), pv);
    if (v.length){ const ag = est.bz || {}; return v.slice().sort((a, c) => String(ag[a][1]).localeCompare(String(ag[c][1])) || a.localeCompare(c))[0]; }
    if (bzDiaMemo && bzDiaMemo[0] === T && bzPor(bzDiaMemo[1]) && !(est.bz || {})[bzDiaMemo[1]] && !bzDiaPulos.has(bzDiaMemo[1])) return bzDiaMemo[1];
    let nv = bzNovos().filter(b => !bzDiaPulos.has(b.id)); if (!nv.length && bzDiaPulos.size){ bzDiaPulos.clear(); nv = bzNovos(); }
    if (!nv.length){ bzDiaMemo = [T, ""]; return ""; }
    let h = 0; for (const c of T) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const pes = nv.map(b => ({b, w:1 + 2 * bzPeso(b)})), tot = pes.reduce((s, x) => s + x.w, 0); let r = h % tot, id = pes[0].b.id;
    for (const x of pes){ if (r < x.w){ id = x.b.id; break; } r -= x.w; }
    bzDiaMemo = [T, id]; return id;
  }
  function bzDiaHtml(){
    if (!estLoaded) return "";
    let b = null, n = 0; try { b = bzPor(bzDiaId()); n = bzVence().length; } catch(_){}
    if (!b) return "";
    const ag = (est.bz || {})[b.id], st = !ag ? "novo" : ag[1] <= today() ? "para lembrar hoje" : "";
    // 22/12 (v379): progresso dos bizus: quantos já vistos, quantos firmes (passaram do D+15) e a barra
    const tod = bzTodos(), agz = (est.bz || {}), vis = tod.filter(x => agz[x.id]).length, fir = tod.filter(x => agz[x.id] && agz[x.id][0] >= BZ_D.length).length, pc = tod.length ? Math.round(vis / tod.length * 100) : 0;
    const prog = `<div class="bz-prog" title="${vis} de ${tod.length} bizus já estudados; ${fir} firmes"><div class="bz-pt"><span>${vis} de ${tod.length} estudados${fir ? `, ${fir} firme${fir === 1 ? "" : "s"}` : ""}</span><span>@RIT@</span></div><div class="bz-pb" role="progressbar" aria-valuemin="0" aria-valuemax="${tod.length}" aria-valuenow="${vis}" aria-label="Bizus estudados"><i style="width:${pc}%"></i><b style="width:${tod.length ? Math.round(fir / tod.length * 100) : 0}%"></b></div></div>`;
    // 22/12 (v392): ritmo até a prova: quantos novos por dia para todos ficarem firmes (o ciclo 1+3+7+15 leva 26 dias)
    let rit = ""; try { const pa = provaDe(alvo()), T = today(), dd = pa && pa.data > T ? nucDias(T, pa.data) : 0, falta = tod.length - vis;
      if (dd && falta > 0){ const firme = dd > 26, n = Math.ceil(falta / (firme ? dd - 26 : dd)); rit = `${n} ${n > 1 ? "novos" : "novo"} por dia ${firme ? "firmam" : "mostram"} todos até a prova`; } } catch(_){}
    return `<div class="bz-dia" data-disc="${esc(b.d || "")}"><div class="bz-dk"><span>💡 Bizu do dia</span><span>${esc(b.d || "")}${st ? " · " + st : ""}</span></div>
      <b class="bz-t">${esc(b.t || "")}</b>${b.s ? `<div class="bz-s">${esc(b.s)}</div>` : ""}${b.r ? `<p class="bz-dr">${esc(b.r)}</p>` : ""}${b.f ? `<p class="hint bz-df">${esc(b.f)}</p>` : ""}
      <div class="row"><button type="button" class="btn sm primary" data-bz-um="${esc(b.id)}">${ag && st ? "Lembrar" : "Ver inteiro"}</button><button type="button" class="btn sm" data-bizus>${n > 1 ? `Treinar os ${n}` : "Treinar bizus"}</button><span class="bz-ics"><button type="button" class="btn sm ghost" data-bz-q="${esc(b.id)}" aria-label="Questões deste assunto" title="Questões deste assunto">❓</button>${bzPodeSh() ? `<button type="button" class="btn sm ghost" data-bz-sh="${esc(b.id)}" aria-label="Enviar o bizu" title="Enviar o bizu">📤</button>` : `<button type="button" class="btn sm ghost" data-bz-cp="${esc(b.id)}" aria-label="Copiar o bizu" title="Copiar o bizu">📋</button>`}${b.l ? `<button type="button" class="btn sm ghost" data-bz-lei="${esc(b.l)}" aria-label="Ler na lei seca" title="Ler o artigo na lei seca">📖</button>` : ""}<button type="button" class="btn sm ghost" data-bz-outro="${esc(b.id)}" aria-label="Outro bizu" title="Mostra outro bizu aqui; este continua na fila">🔀</button></span></div>${prog.replace("@RIT@", rit)}</div>`;
  }

  // 25/12/2026 (v643): na lei seca, o artigo que tem bizu conferido mostra o bizu ali mesmo (fechado; abre com um toque)
  let bzLeiMapa = null;
  function bzNaLei(lei, lab){
    if (!/^\s*Art(igo)?\.?\s*\d/i.test(lab || "")) return "";
    const kz = BZ.length + "|" + (typeof alvo === "function" ? alvo() : ""); if (!bzLeiMapa || bzLeiMapa.n !== kz){ const m = new Map(); try { bzTodos().forEach(b => (b.la || (b.l ? [b.l] : [])).forEach(k => { const l = m.get(k) || []; l.push(b); m.set(k, l); })); } catch(_){} bzLeiMapa = {n:kz, m}; }
    const k = /(\d{1,4}(?:\.\d{3})?)\s*[º°o]?(?:\s*-\s*([A-Z]))?/.exec(lab); if (!k) return "";
    const l = bzLeiMapa.m.get(lei + "|" + k[1].replace(/\./g, "") + (k[2] ? "-" + k[2] : "")); if (!l) return "";
    const ag = (est && est.bz) || {}, T = today();   // 25/12/2026 (v657): a linha diz se o bizu vence hoje ou ainda é novo
    return l.map(b => `<details class="bz-na-lei"><summary>💡 Bizu: ${esc(b.s ? b.s + " · " + b.t : b.t)}${!ag[b.id] ? " · novo" : ag[b.id][1] <= T ? " · vence hoje" : ""}</summary>${bzCartao(b)}</details>`).join("");
  }
  // 25/12/2026 (v656): no alto da lei seca, quantos bizus a lei tem e o treino só deles
  const bzDaLei = lei => { try { return bzTodos().filter(b => (b.la || (b.l ? [b.l] : [])).some(z => z.split("|")[0] === lei)); } catch(_){ return []; } };   // v659: conta também o bizu cujo outro artigo conferido é desta lei
  function bzDaLeiTopo(lei){
    const l = bzDaLei(lei); if (!l.length) return "";
    const ag = (est && est.bz) || {}, v = l.filter(b => ag[b.id] && ag[b.id][1] <= today()).length, nv = l.filter(b => !ag[b.id]).length, fi = l.filter(b => ag[b.id] && ag[b.id][0] >= BZ_D.length).length;
    return `<div class="row bz-lei-topo"><button type="button" class="btn sm" data-bz-lei-tr="${esc(lei)}">💡 Treinar os bizus desta lei</button><button type="button" class="btn sm ghost" data-bz-lei-ouv="${esc(lei)}">🎧 Ouvir</button>${typeof downloads !== "undefined" && downloads ? `<button type="button" class="btn sm ghost" data-bz-lei-folha="${esc(lei)}">📄 Folha</button>` : ""}<button type="button" class="btn sm ghost" data-bz-lei-cp="${esc(lei)}">📋 Copiar</button><span class="hint">${l.length} bizu${l.length > 1 ? "s" : ""}: ${l.length - nv} já estudado${l.length - nv === 1 ? "" : "s"}${fi ? ` (${fi} firme${fi > 1 ? "s" : ""})` : ""}${v ? ` · ${v} para lembrar hoje` : ""}${nv ? ` · ${nv} novo${nv > 1 ? "s" : ""}` : ""}. Os artigos com bizu têm a linha 💡.</span></div>`;
  }
  function bzTreinaLei(lei){
    const l = bzDaLei(lei), ag = (est && est.bz) || {}, T = today(); if (!l.length) return;
    const pri = b => !ag[b.id] ? 1 : ag[b.id][1] <= T ? 0 : 2, fila = l.slice().sort((x, y) => pri(x) - pri(y)).slice(0, BZ_N).map(b => b.id), vo = folha && folha.tipo === "ficha" ? Object.assign({}, folha, {manter:false}) : null;
    folhaAbrir({tipo:"bizus", modo:"treino", fila, pos:0, vira:false, ok:0, no:[], volta:new Set(), leiVolta:vo});
  }
  // marca 💡 na lista do Caderno (22/12, v360); guarda por erro para não refazer a ligação a cada letra da busca
  const bzTemMemo = new Map();
  function bzTemBizu(it){
    if (!it) return false; const k = it.id + "|" + (it.assunto || "") + "|" + (it.regra || "").length + "|" + (it.bizu ? 1 : 0);
    if (!bzTemMemo.has(k)){ let v = false; try { v = !!bzDoErro(it); } catch(_){} bzTemMemo.set(k, v); }
    return bzTemMemo.get(k);
  }
  // ---------- na revisão do Caderno ----------
  const bzGer = new Map();   // id do erro → "Montando…" | mensagem de falha
  function bzHtmlErro(it, errou){
    if (!it) return "";
    const b = bzDoErro(it);
    if (b){
      const tr = `<div class="row"><button type="button" class="btn sm" data-bz-um="${esc(b.id)}">Treinar este bizu</button>${b.l ? `<button type="button" class="btn sm ghost" data-bz-lei="${esc(b.l)}">📖 Ler na lei</button>` : ""}<button type="button" class="btn sm ghost" data-bz-abre>Todos os bizus</button></div>`;
      return errou ? `<div class="bz-erro"><span class="nuc-lbl">💡 Bizu para fixar</span>${bzCartao(b)}${tr}</div>`
        : `<details class="bz-erro bz-fecha"><summary><span>💡 Bizu: <b>${esc(b.s)}</b></span></summary>${bzCartao(b)}${tr}</details>`;
    }
    if (!it.id || readOnly || (typeof semIa === "function" && semIa()) || !sample || !(it.regra || it.explicacao)) return "";   // sem id (questão do Treino ainda fora do Caderno): só o bizu pronto
    const st = bzGer.get(it.id);
    if (st === 1) return `<div class="bz-erro"><div class="gen-wait"><span class="dot" aria-hidden="true"></span><div class="hint">Montando o bizu deste erro e conferindo na base…</div></div></div>`;
    return `<div class="bz-erro bz-sem"><span class="hint">${st ? esc(st) + " " : ""}Ainda não há bizu para este assunto.</span><button type="button" class="btn sm" data-bz-gerar="${esc(it.id)}">💡 Montar bizu deste erro</button></div>`;
  }
  // números que o bizu cita têm de estar na base (lei ou regra do erro): é onde a IA mais inventa
  const bzNums = s => (bzSem(s).match(/\d+(?:[.,]\d+)?/g) || []).map(x => x.replace(",", "."));
  // monta e confere um bizu com a IA. o = {conc, disc, assunto, ctx (regra/explicação do erro), fonte, enunciado}. Devolve {b} ou {erro}.
  async function bzMonta(o){
    let base = "", lei = false;
    const legal = DISC_LEGAL.test(o.disc || "");
    if (legal || /\b(art\.|lei|cp|cpp|cpc|cf)\b/i.test(o.fonte || "") || !o.ctx){
      const prep = await prepararBase(o.conc, o.disc, o.assunto, {fonte:o.fonte, regra:o.regra, enunciado:clip(o.enunciado, 300)});
      if (prep && prep.modo === "lei" && prep.base && prep.base.texto){ base = prep.base.texto; lei = true; }
      else if (legal || !o.ctx) return {erro:legal ? "Não achei o texto da lei deste assunto na Central, então não monto bizu sem conferir." : "A Central não tem texto-base deste assunto para conferir o bizu. Monte a partir de um erro do Caderno."};
    }
    const ref = bzLimpo(o.ctx + " " + base + " " + (o.enunciado || "")), refN = new Set(bzNums(o.ctx + " " + base + " " + (o.enunciado || "")));
    let motivo = "";
    for (let t = 0; t < 2; t++){
      const p = `Você cria BIZUS de memorização para concurso público (banca ${o.banca || "VUNESP"}, ${o.conc}). ${o.ctx ? `O candidato errou uma questão de ${o.disc}, assunto “${o.assunto || ""}”. Crie UM bizu para ele nunca mais errar esse ponto.` : `Crie UM bizu de ${o.disc} sobre: ${o.assunto}.`}
O bizu tem: um título curto; um mnemônico (sigla, acróstico, número-chave ou frase visual curta e engraçada, fácil de lembrar no meio da prova); os itens que o mnemônico guarda (cada item = a chave do mnemônico e o que ela significa); a regra em UMA linha; o gatilho (a palavra ou a armadilha do enunciado que dispara a regra em menos de 10 segundos).
Regras: use só o que está ${o.ctx ? `na REGRA, na EXPLICAÇÃO${lei ? " e no TEXTO DA LEI" : ""}` : "no TEXTO-BASE"} abaixo; não invente artigo, prazo, número nem exceção. Se a regra não for uma lista, faça uma frase visual com 1 a 3 itens. Se a sigla for de letras, as letras da sigla têm de ser as chaves dos itens, na mesma ordem. A regra tem no máximo 140 caracteres. Português do Brasil.
${o.ctx || ""}${lei ? `\n${o.ctx ? "TEXTO DA LEI" : "TEXTO-BASE"}:\n<<<\n${clip(base, 6000)}\n>>>` : ""}${motivo ? `\nA versão anterior foi recusada porque: ${motivo}. Corrija.` : ""}
Responda só com JSON: {"titulo":"...","sigla":"...","itens":[["chave","o que significa"]],"regra":"...","gatilho":"...","trecho":"${lei ? "frase copiada palavra por palavra do texto que prova a regra" : ""}"}`;
      const r = await sample.json(p, {modelTier:"default", cache:false});
      const j = r && typeof r === "object" ? r : {};
      const its = Array.isArray(j.itens) ? j.itens.filter(x => Array.isArray(x) && x[0] && x[1]).slice(0, 10).map(x => [String(x[0]).slice(0, 12), String(x[1]).slice(0, 160)]) : [];
      const b = {t:String(j.titulo || "").slice(0, 90), s:String(j.sigla || "").slice(0, 70), it:its, r:String(j.regra || "").slice(0, 200), g:String(j.gatilho || "").slice(0, 200)};
      const prob = [];
      if (!b.t || !b.s || !b.r || !its.length) prob.push("faltou título, sigla, itens ou regra");
      if (/^[A-Z0-9.]+$/.test(b.s) && its.every(x => /^[A-ZÁÉÍÓÚ]$/.test(x[0]))){ const sg = b.s.replace(/\./g, "").replace(/([A-Z])(\d)/g, (m, l, n) => l.repeat(+n)); if (sg !== its.map(x => x[0]).join("")) prob.push(`as letras da sigla (${b.s}) não são as chaves dos itens`); }
      const nums = bzNums([b.t, b.s, b.r, b.g, its.map(x => x.join(" ")).join(" ")].join(" ")).filter(x => !refN.has(x));
      if (nums.length) prob.push(`números que não estão na base: ${nums.slice(0, 4).join(", ")}`);
      if (lei){ const tr = bzLimpo(j.trecho || ""); if (tr.length < 15 || !ref.includes(tr)) prob.push("o trecho não está, palavra por palavra, no texto"); }
      if (!prob.length){ if (lei) b.f = o.fonte || o.assunto || ""; b.d = o.disc; b.ia = today(); return {b}; }
      motivo = prob.join("; ");
    }
    return {erro:"Não consegui um bizu que passasse na conferência (" + motivo + ")."};
  }
  async function bzGerar(id){
    const it = items.find(i => i.id === id); if (!it || bzGer.get(id) === 1) return;
    bzGer.set(id, 1); renderReview();
    try {
      const ctx = [it.regra && "REGRA: " + it.regra, it.gatilho && "GATILHO: " + it.gatilho, it.explicacao && "EXPLICAÇÃO: " + clip(it.explicacao, 900), it.fonte && "FONTE: " + it.fonte].filter(Boolean).join("\n");
      const r = await bzMonta({conc:concEsp(it) || it.concurso, banca:bancaEsp(it), disc:it.disciplina, assunto:it.assunto, ctx, fonte:it.fonte, regra:it.regra, enunciado:it.enunciado});
      if (!r.b){ bzGer.set(id, r.erro); renderReview(); return; }
      if (r.b.f) r.b.f = it.fonte || r.b.f;
      await db.collection("erros").doc(it.id).update({bizu:r.b}); it.bizu = r.b;
      bzGer.delete(id); toast("Bizu guardado neste erro: volta na revisão e no treino dos bizus."); renderReview();
    } catch(e){
      bzGer.set(id, e && e.code === "cancelled" ? "" : "Não deu para montar agora."); if (e && /write|perm/i.test(String(e.message || e))) handleWriteError(e); renderReview();
    }
  }
  // bizu de um assunto escolhido na lista (sem erro): guardado em est.bzm {id: bizu}
  async function bzDoAssunto(disc, assunto){
    const p = folha; if (!p || p.tipo !== "bizus" || p.gera) return;
    p.gera = 1; p.geraMsg = ""; folha.manter = true; folhaRender();
    try {
      const r = await bzMonta({conc:alvo(), banca:(CONC[alvo()] || {}).banca, disc, assunto, ctx:"", fonte:""});
      if (folha !== p) return;
      if (!r.b){ p.gera = 0; p.geraMsg = r.erro; folha.manter = true; folhaRender(); return; }
      const id = "m" + Date.now().toString(36); r.b.a = assunto; (est.bzm ||= {})[id] = r.b; estSalvar();
      p.gera = 0; p.geraMsg = ""; p.disc = disc; p.abre = id; folha.manter = true; folhaRender(); toast("Bizu guardado: entra no treino dos bizus.");
    } catch(e){ p.gera = 0; p.geraMsg = "Não deu para montar agora."; if (folha === p){ folha.manter = true; folhaRender(); } }
  }
  // ouvir os bizus (Treino de ouvido, mod_ouvido.js): título → pausa → sigla e o que cada parte quer dizer
  // um bizu como pergunta do Treino de ouvido (também entra na fila padrão de mod_ouvido.js, até 4 vencidos)
  function bzOuvItem(b){ return {bz:b.id, cab:"Bizu · " + b.d, p:b.t, op:"Qual é o bizu?", r:(b.s ? b.s + "." : ""), c:(b.it || []).map(([k, v]) => k + ": " + v).join(". ") + (b.it && b.it.length ? ". " : "") + "Regra: " + b.r + (b.g ? " Gatilho: " + b.g : "") + (b.f ? " Onde está: " + b.f + "." : "")}; }   // 25/12/2026 (v653): o áudio diz também onde está na lei
  function bzOuvir(o){
    // 25/12/2026 (v569): da lista, com disciplina, assunto ou “prazos e números” escolhidos, ouve só esses (vencidos, novos e,
    // para completar 12, os outros do filtro); sem filtro, igual a antes
    o = o || {}; const fil = !!(o.disc || o.ass || o.num || o.lei), okF = b => b && (!o.num || bzNum(b)) && (!o.disc || b.d === o.disc) && (!o.ass || b.a === o.ass) && (!o.lei || (b.la || (b.l ? [b.l] : [])).some(z => z.split("|")[0] === o.lei));   // v662: o.lei = só os bizus de uma lei
    let l;
    if (!fil) l = shuffle(bzVence()).slice(0, 10).concat(bzTodos().filter(b => !(est.bz || {})[b.id]).slice(0, 6).map(b => b.id)).map(bzPor).filter(Boolean).slice(0, 12);
    else { const ag = (est && est.bz) || {}, todos = bzTodos().filter(okF), ven = shuffle(bzVence().map(bzPor).filter(okF)).slice(0, 10), nov = todos.filter(b => !ag[b.id]).slice(0, 6);
      const vis = new Set(); l = ven.concat(nov, shuffle(todos.slice())).filter(b => !vis.has(b.id) && vis.add(b.id)).slice(0, 12); }
    if (!l.length){ toast(fil ? "Nenhum bizu para ouvir com esse filtro." : "Nenhum bizu para ouvir agora."); return; }
    const f = l.map(bzOuvItem);
    ouvPara(); folhaAbrir({tipo:"ouvido", fila:f, pos:0, fase:"p", no:[], anda:true, seq:0, pausa:+lsGet("ouv-pausa") || 7, mudo:!ouvVoz()}); ouvToca();
  }

  // ---------- 22/12: folha de bizus para baixar (HTML que abre no navegador do celular e imprime em A4) ----------
  async function bzFolha(disc, o){
    o = o || {}; const ven = o.so ? new Set(bzVence()) : null;   // 22/12 (v380): só prazos e números (o.num) ou só os que vencem hoje (o.so)
    const l = bzTodos().filter(b => (!disc || b.d === disc) && (!o.ass || b.a === o.ass) && (!o.num || bzNum(b)) && (!ven || ven.has(b.id)) && (!o.lei || (b.la || (b.l ? [b.l] : [])).some(z => z.split("|")[0] === o.lei)));   // 25/12 (v570): o.ass = só um assunto do edital if (!l.length || !downloads){ toast("Nada para baixar."); return; }
    const ds = [...new Set(l.map(b => b.d))];
    const card = b => `<section><div class="c">${esc(b.f || "")}</div><h3>${esc(b.t || "")}</h3>${b.s ? `<p class="s">${esc(b.s)}</p>` : ""}${(b.it || []).length ? `<ul>${b.it.map(([k, v]) => `<li><b>${esc(k)}</b> ${esc(v)}</li>`).join("")}</ul>` : ""}${b.r ? `<p><b>Regra:</b> ${esc(b.r)}</p>` : ""}${b.g ? `<p><b>Gatilho:</b> ${esc(b.g)}</p>` : ""}</section>`;
    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bizus${o.so ? " de hoje" : ""}${disc ? " · " + esc(disc) : ""}${o.leiNome ? " · " + esc(o.leiNome) : ""}</title><style>
body{font:15px/1.4 system-ui,sans-serif;color:#14161c;margin:16px;max-width:1100px}h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:22px 0 8px;border-bottom:2px solid #14161c;padding-bottom:2px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}section{border:1px solid #bbb;border-radius:10px;padding:10px 12px;break-inside:avoid}
h3{font-size:15px;margin:2px 0 6px}.c{font-size:11px;color:#555}.s{font-weight:800;font-size:17px;background:#eee;border-radius:6px;padding:4px 8px;display:inline-block;margin:0 0 6px}
.as{font-size:13px;font-weight:700;color:#333;margin:14px 0 6px;break-after:avoid}ul{margin:0 0 6px;padding-left:18px}li{margin:2px 0}p{margin:4px 0}@media print{body{margin:8mm;font-size:12px}.g{grid-template-columns:1fr 1fr}h2{break-after:avoid}}
</style></head><body><h1>Bizus${disc ? " · " + esc(disc) : ""}${o.leiNome ? " · " + esc(o.leiNome) : ""}</h1><p class="c">Central de Estudos · ${br(today())} · ${l.length} bizus${o.so ? " que vencem hoje" : ""}${o.num ? " de prazos e números" : ""}${o.ass ? " · " + esc(o.ass) : ""}. Leia a sigla, tente lembrar os itens, depois confira.</p>
${ds.map(d => { const ld = l.filter(b => b.d === d), as = [...new Set(ld.map(b => b.a || ""))];   // 25/12/2026 (v649): dentro da disciplina, agrupado por assunto do edital
      return `<h2>${esc(d)}</h2>` + (as.length > 1 ? as.map(a => `<p class="as">${esc(a || "Outros")}</p><div class="g">${ld.filter(b => (b.a || "") === a).map(card).join("")}</div>`).join("") : `<div class="g">${ld.map(card).join("")}</div>`); }).join("")}</body></html>`;
    const nome = "bizus" + (o.lei ? "-" + bzSem(o.lei).replace(/[^a-z0-9]+/g, "-") : "") + (o.so ? "-de-hoje" : "") + (o.num ? "-prazos" : "") + (disc ? "-" + bzSem(disc).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : "") + (o.ass ? "-" + bzSem(o.ass).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40).replace(/-$/, "") : "") + "-" + today() + ".html";
    try { await downloads.save({filename:nome, data:html}); toast("Folha baixada: abra no navegador para imprimir."); } catch(_){ toast("O download não foi concluído."); }
  }

  // 22/12 (v360): do bizu para as questões, no ponto exato (assunto do edital + título e fonte do bizu no "Assunto exato")
  function bzQuestoes(id){
    const b = bzPor(id); if (!b) return;
    if (folha) folhaFechar();
    trainTopic({concurso:alvo(), disciplina:b.d, assunto:b.a});
    const c = $("g-custom"); if (c && !c.disabled) c.value = b.t + (b.f ? " (" + b.f + ")" : "");
  }
  // 22/12 (v367): bizus de um assunto do edital (Raio-X: pontos fracos com o bizu ao lado)
  const bzDoAss = (d, a) => bzTodos().filter(b => b.d === d && b.a === a);
  const bzDoAssunto0 = (d, a) => bzDoAss(d, a)[0] || null;
  function bzTreinaAss(d, a){ const l = bzDoAss(d, a).map(b => b.id); if (!l.length) return; const ag = (est && est.bz) || {};
    folhaAbrir({tipo:"bizus", modo:"treino", fila:l.sort((x, y) => (ag[x] ? 1 : 0) - (ag[y] ? 1 : 0)).slice(0, BZ_N), pos:0, vira:false, ok:0, no:[], volta:new Set()}); }
  // 22/12 (v378): copiar o bizu em texto simples (para colar no WhatsApp, no caderno ou no NotebookLM)
  const bzTexto = b => [b.t, b.s, ...(b.it || []).map(([k, v]) => "• " + k + ": " + v), b.r ? "Regra: " + b.r : "", b.g ? "Gatilho: " + b.g : "", b.f ? "(" + b.f + ")" : ""].filter(Boolean).join("\n");
  // 22/12 (v390): mandar o bizu pelo menu de compartilhar do celular (WhatsApp, Keep...); onde o navegador não deixa, copia
  const bzPodeSh = () => typeof navigator !== "undefined" && typeof navigator.share === "function";
  async function bzCompartilhar(id){ const b = bzPor(id); if (!b) return; try { await navigator.share({title:b.t, text:bzTexto(b)}); } catch(e){ if (!e || e.name !== "AbortError") bzCopiar(id); } }
  // 25/12/2026 (v571): copiar de uma vez os bizus do filtro (disciplina, assunto, prazos), em texto simples, para colar no NotebookLM ou no caderno
  async function bzCopiarTodos(o){ const l = bzTodos().filter(b => (!o.disc || b.d === o.disc) && (!o.ass || b.a === o.ass) && (!o.num || bzNum(b)) && (!o.lei || (b.la || (b.l ? [b.l] : [])).some(z => z.split("|")[0] === o.lei))); if (!l.length){ toast("Nada para copiar com esse filtro."); return; }
    // 25/12/2026 (v650): copiados na ordem dos assuntos (os do mesmo assunto ficam juntos)
    const ord = new Map(); l.forEach(b => { const k = b.d + "|" + (b.a || ""); if (!ord.has(k)) ord.set(k, ord.size); }); const lo = l.slice().sort((x, y) => ord.get(x.d + "|" + (x.a || "")) - ord.get(y.d + "|" + (y.a || "")));
    try { await navigator.clipboard.writeText(lo.map(bzTexto).join("\n\n")); toast(`${l.length} bizu${l.length > 1 ? "s copiados" : " copiado"}.`); } catch(_){ toast("Este aparelho não deixou copiar."); } }
  async function bzCopiar(id){ const b = bzPor(id); if (!b) return; try { await navigator.clipboard.writeText(bzTexto(b)); toast("Bizu copiado."); } catch(_){ toast("Este aparelho não deixou copiar."); } }
  // ---------- treino dos bizus (folha) ----------
  // bizu de prazo ou número: dígito na sigla ou nas chaves ("15 ÚTEIS", "35 · 30 · 21 · 18", "10 · 48H")
  const bzNum = b => /\d/.test(b.s || "") || (b.it || []).some(([k]) => /\d/.test(k));
  function bizusAbre(o){
    o = o || {};
    if (o.um){ folhaAbrir({tipo:"bizus", modo:"treino", fila:[o.um], pos:0, vira:false, ok:0, no:[], volta:new Set()}); return; }
    if (o.lista){ folhaAbrir({tipo:"bizus", modo:"lista", disc:o.disc || ""}); return; }
    // 22/12 (v364): filtros do treino: só prazos e números (o.num) e só uma disciplina (o.disc)
    const ok = b => b && (!o.num || bzNum(b)) && (!o.disc || b.d === o.disc) && (!o.ass || b.a === o.ass);
    const v = shuffle(bzVence().filter(id => ok(bzPor(id)))).slice(0, BZ_N), novos = bzNovos().filter(ok).map(b => ({b, r:Math.pow(Math.random(), 1 / (1 + bzPeso(b)))})).sort((a, c) => c.r - a.r).map(x => x.b.id);
    const fila = v.concat(o.so ? [] : novos.slice(0, Math.max(3, BZ_N - v.length)));
    if (!fila.length){ folhaAbrir({tipo:"bizus", modo:"lista", disc:""}); return; }
    folhaAbrir({tipo:"bizus", modo:"treino", fila, pos:0, vira:false, ok:0, no:[], volta:new Set()});
  }
  function bzMarca(lembrou){
    const p = folha, id = p.fila[p.pos], m = est.bz ||= {}, novo = !m[id], repe = p.volta.has(id);
    if (novo){ m[id] = [0, bzDias(BZ_D[0])]; if (!repe) p.ok++; }
    else if (lembrou){ if (!repe){ p.ok++; if (m[id][1] <= today()){ const c = m[id][0] + 1; m[id] = c >= BZ_D.length ? [c, bzDias(30)] : [c, bzDias(BZ_D[c])]; if (c === BZ_D.length){ p.firmes = (p.firmes || 0) + 1; const bx = bzPor(id); toast("🏁 Bizu firme: " + (bx ? bx.s || bx.t : "") + ". Agora só volta em 30 dias."); } } } }
    else { m[id] = [0, bzDias(1)]; if (!repe){ p.no.push(id); p.volta.add(id); p.fila.push(id); } }
    estSalvar(); p.pos++; p.vira = false; folha.manter = false; folhaRender();
    // 22/12 (v429): o foco vai para o botão principal do próximo cartão (teclado e leitor de tela não se perdem)
    { const k = document.querySelector("#sheet-body [data-bz-vira], #sheet-body [data-bz-ok], #sheet-body .bz-fim .btn.primary"); if (k) try { k.focus({preventScroll:true}); } catch(_){} }
  }
  const bzNorm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  // busca na lista: esconde os que não casam, sem redesenhar (o campo não perde o foco)
  // 25/12/2026 (v568): o texto da busca fica na memória, por bizu, em vez de ir num atributo de cada item da lista
  const bzQmemo = new Map();
  const bzQtxt = x => { let q = bzQmemo.get(x.id); if (q == null || x.meu){ q = bzNorm([x.s, x.t, x.r, x.g, x.m, x.f, x.a, x.d, (x.it || []).map(y => y.join(" ")).join(" ")].filter(Boolean).join(" ")); if (!x.meu) bzQmemo.set(x.id, q); } return q; };
  function bzBusca(q){
    const ps = bzNorm(q).split(/\s+/).filter(Boolean), li = document.querySelectorAll("#sheet-body .bz-li"); let n = 0;
    li.forEach(d => { const x = bzPor(d.dataset.bzId), q = x ? bzQtxt(x) : ""; const ok = ps.every(w => q.includes(w)); d.hidden = !ok; if (ok) n++; });
    document.querySelectorAll("#sheet-body .bz-as-h").forEach(h => { h.hidden = ps.length > 0; });
    const o = $("bz-busca-n"); if (o) o.textContent = ps.length ? (n ? `${n} bizu${n > 1 ? "s" : ""} com “${q.trim()}”` : `Nenhum bizu com “${q.trim()}” neste filtro.`) : "";
  }
  // 25/12/2026 (v568): o corpo de cada bizu da lista só é montado quando ele é aberto (a lista inteira passava de 800 KB de HTML
  // a cada toque num filtro; no celular isso travava). O conteúdo é o mesmo de antes: cartão + Questões, Copiar e Enviar.
  const bzLiCorpo = x => `${bzCartao(x)}<div class="row bz-li-ac"><button type="button" class="btn sm" data-bz-q="${esc(x.id)}">❓ Questões deste bizu</button>${x.l ? `<button type="button" class="btn sm ghost" data-bz-lei="${esc(x.l)}">📖 Ler na lei</button>` : ""}<button type="button" class="btn sm ghost" data-bz-cp="${esc(x.id)}">📋 Copiar</button>${bzPodeSh() ? `<button type="button" class="btn sm ghost" data-bz-sh="${esc(x.id)}">📤 Enviar</button>` : ""}</div>`;
  function bzLiAbre(d){ const c = d && d.open && d.querySelector(".bz-li-c"); if (!c || c.childElementCount) return; const x = bzPor(c.dataset.bzC); if (x) c.innerHTML = bzLiCorpo(x); }
  function bzRender(t, b){
    const p = folha;
    if (p.modo === "lista"){
      t.textContent = "Bizus";
      const l = bzTodos(), ds = [...new Set(l.map(x => x.d))], v = bzVence().length, nv = bzNovos().length, sel = p.disc && ds.includes(p.disc) ? p.disc : "";
      // 25/12/2026 (v567): com uma disciplina escolhida, dá para ficar só num assunto do edital (a lista passou de 470 bizus)
      const asl = sel ? Object.entries(l.filter(x => x.d === sel && x.a).reduce((o, x) => (o[x.a] = (o[x.a] || 0) + 1, o), {})).sort((a, c) => c[1] - a[1] || a[0].localeCompare(c[0])) : [], asel = sel && p.ass && asl.some(([a]) => a === p.ass) ? p.ass : "";
      const ag = (est && est.bz) || {}, sit = x => !ag[x.id] ? "" : ag[x.id][1] <= today() ? "vence hoje" : ag[x.id][0] >= BZ_D.length ? "firme" : "volta " + br(ag[x.id][1]);
      b.innerHTML = `<div class="bz"><p class="hint">Mnemônico, regra de uma linha e gatilho. Os de Direito foram conferidos palavra por palavra no texto da lei guardado na Central. Os “do seu erro” foram montados a partir da regra do erro.</p>
        <div class="row"><button type="button" class="btn primary" data-bz-treino>${v ? `Treinar: ${v} para lembrar` : "Treinar"}${nv ? ` · ${Math.min(nv, Math.max(3, BZ_N - v))} novo${Math.min(nv, Math.max(3, BZ_N - v)) > 1 ? "s" : ""}` : ""}</button><button type="button" class="btn" data-bz-ouvir>🎧 Ouvir ${sel || p.num ? "estes bizus" : "os bizus"}</button>${downloads ? `<button type="button" class="btn" data-bz-folha>📄 Baixar folha${p.num ? " de prazos" : ""}${sel ? " de " + esc(sel.replace(/^Direito Processual /, "Proc. ").replace(/^Direito /, "")) : ""}</button>${v ? `<button type="button" class="btn" data-bz-folha-hoje>📄 Folha dos ${v} de hoje</button>` : ""}` : ""}</div>
        ${bzFormHtml(p, ds)}
        <div class="bz-fil" role="group" aria-label="Disciplina"><button type="button" class="chip${sel || p.num ? "" : " on"}" data-bz-disc="">Todas · ${l.length}</button><button type="button" class="chip${p.num ? " on" : ""}" data-bz-num>🔢 Prazos e números · ${l.filter(bzNum).length}</button>${ds.map(d => `<button type="button" class="chip${sel === d ? " on" : ""}" data-bz-disc="${esc(d)}">${esc(d.replace(/^Direito Processual /, "Proc. ").replace(/^Direito /, ""))} · ${l.filter(x => x.d === d).length}</button>`).join("")}</div>
        ${asl.length > 1 ? `<label class="bz-ass"><span class="hint">Assunto do edital</span><select id="bz-ass"><option value="">Todos os assuntos · ${l.filter(x => x.d === sel).length}</option>${asl.map(([a, n]) => `<option value="${esc(a)}"${asel === a ? " selected" : ""}>${esc(a)} · ${n}</option>`).join("")}</select></label>` : ""}
        <div class="bz-fil bz-fx" role="group" aria-label="Situação">${[["", "Todos"], ["hoje", `⏰ Vencem hoje · ${v}`], ["novo", `🆕 Novos · ${nv}`], ["erro", "🔥 Do seu erro"]].map(([k, r]) => `<button type="button" class="chip${(p.fx || "") === k ? " on" : ""}" data-bz-fx="${k}" aria-pressed="${(p.fx || "") === k}">${r}</button>`).join("")}</div>
        <div class="row bz-ord" role="group" aria-label="Ordem da lista"><span class="hint">Ordem:</span><button type="button" class="chip${p.ord === "rev" ? "" : " on"}" data-bz-ord="" aria-pressed="${p.ord !== "rev"}">🔥 Seus erros primeiro</button><button type="button" class="chip${p.ord === "rev" ? " on" : ""}" data-bz-ord="rev" aria-pressed="${p.ord === "rev"}">📅 Próxima revisão</button><button type="button" class="chip${p.ord === "ass" ? " on" : ""}" data-bz-ord="ass" aria-pressed="${p.ord === "ass"}">📚 Por assunto</button></div>
        <p class="hint">${p.ord === "rev" ? "Primeiro os que vencem (os atrasados no topo); os nunca estudados vão para o fim." : p.ord === "ass" ? "Juntos os do mesmo assunto do edital, na ordem da disciplina." : "Primeiro os bizus ligados a mais erros seus."}</p>
        ${(() => { const f = l.filter(x => (!sel || x.d === sel) && (!asel || x.a === asel) && (!p.num || bzNum(x))), e = f.filter(x => ag[x.id]).length, fi = f.filter(x => ag[x.id] && ag[x.id][0] >= BZ_D.length).length;
          // 25/12/2026 (v572): quanto do filtro já foi estudado
          return f.length ? `<div class="bz-prog"><div class="bz-pb" role="progressbar" aria-label="Bizus estudados neste filtro" aria-valuemin="0" aria-valuemax="${f.length}" aria-valuenow="${e}"><i style="width:${Math.round(e / f.length * 100)}%"></i><b style="width:${Math.round(fi / f.length * 100)}%"></b></div><p class="hint">${sel || p.num ? "Neste filtro" : "No total"}: ${e} de ${f.length} já estudados${fi ? ` · ${fi} firme${fi > 1 ? "s" : ""}` : ""}.</p></div>` : ""; })()}
        ${p.num || sel ? `<div class="row"><button type="button" class="btn sm" data-bz-trf>▶ Treinar só ${p.num ? "prazos e números" : ""}${p.num && sel ? " de " : ""}${sel ? esc(sel.replace(/^Direito Processual /, "Proc. ").replace(/^Direito /, "")) : ""}${asel ? " · este assunto" : ""}</button><button type="button" class="btn sm ghost" data-bz-cp-todos>📋 Copiar estes</button></div>` : ""}
        <label class="bz-busca"><span class="sr">Procurar nos bizus</span><input id="bz-busca" type="search" inputmode="search" autocomplete="off" placeholder="🔎 Procurar: sigla, palavra, artigo (tecla /)" value="${esc(p.q || "")}"></label><p class="hint bz-busca-n" id="bz-busca-n" aria-live="polite"></p>
        <div class="bz-lista">${l.filter(x => (!sel || x.d === sel) && (!asel || x.a === asel) && (!p.num || bzNum(x))).map((x, i) => ({x, i, w:x.meu ? 99 : bzPeso(x)})).filter(({x, w}) => !p.fx || (p.fx === "hoje" ? ag[x.id] && ag[x.id][1] <= today() : p.fx === "novo" ? !ag[x.id] : w > 0)).sort(p.ord === "ass" ? ((ao => (a, c) => (ao.get(a.x.d + "|" + (a.x.a || "")) - ao.get(c.x.d + "|" + (c.x.a || ""))) || a.i - c.i)(l.reduce((m, z) => (m.has(z.d + "|" + (z.a || "")) || m.set(z.d + "|" + (z.a || ""), m.size), m), new Map()))) : p.ord === "rev" ? (a, c) => String((ag[a.x.id] || [0, "9"])[1]).localeCompare(String((ag[c.x.id] || [0, "9"])[1])) || c.w - a.w || a.i - c.i : (a, c) => c.w - a.w || a.i - c.i).map(({x, w}, j, ar) => (p.ord === "ass" && !asel && (!j || ar[j - 1].x.a !== x.a || ar[j - 1].x.d !== x.d) ? `<p class="bz-as-h">${esc(x.a || "Outros")}</p>` : "") + `<details class="bz-li" data-disc="${esc(x.d)}" data-bz-id="${esc(x.id)}"${p.abre === x.id ? " open" : ""}><summary><b>${esc(x.s)}</b><span>${esc(x.t)}</span>${sit(x) || (w && w < 99) ? `<i>${[w && w < 99 ? `${w} ${w > 1 ? "erros seus" : "erro seu"}` : "", sit(x)].filter(Boolean).join(" · ")}</i>` : ""}</summary><div class="bz-li-c" data-bz-c="${esc(x.id)}">${p.abre === x.id ? bzLiCorpo(x) : ""}</div></details>`).join("") || `<p class="hint">Nenhum bizu com esse filtro agora.</p>`}</div></div>`;
      if (p.q) bzBusca(p.q);
      return;
    }
    t.textContent = "Treino dos bizus";
    if (p.pos >= p.fila.length){
      const n = new Set(p.fila).size;
      b.innerHTML = `<div class="bz bz-fim"><strong>${p.ok} de ${n} de primeira</strong>${p.firmes ? `<p class="hint">🏁 ${p.firmes} ${p.firmes > 1 ? "bizus ficaram firmes" : "bizu ficou firme"} nesta rodada.</p>` : ""}${p.no.length ? `<h4>Voltam amanhã</h4><ul>${[...new Set(p.no)].map(id => { const x = bzPor(id); return x ? `<li><b>${esc(x.s)}</b><span>${esc(x.t)}</span><button type="button" class="btn sm ghost" data-bz-q="${esc(x.id)}" aria-label="Questões de ${esc(x.t)}">❓ Questões</button>${x.l ? `<button type="button" class="btn sm ghost" data-bz-lei="${esc(x.l)}" aria-label="Ler na lei: ${esc(x.t)}">📖 Lei</button>` : ""}</li>` : ""; }).join("")}</ul><p class="hint">“Questões” abre um treino do assunto desse bizu; “Lei” abre o artigo na lei seca e volta para cá.</p>` : `<p class="hint">Os novos voltam amanhã para você lembrar sem olhar; depois em 3, 7 e 15 dias.</p>`}
        <div class="row fl-acts">${p.no.length ? `<button type="button" class="btn primary" data-bz-retreina>🔁 De novo só os ${new Set(p.no).size} que errei</button>` : ""}<button type="button" class="btn${p.no.length ? "" : " primary"}" data-bz-treino>Mais uma rodada</button><button type="button" class="btn" data-bz-abre>Ver todos</button>${p.leiVolta ? `<button type="button" class="btn" data-bz-lei-volta>← Voltar à lei</button>` : ""}<button type="button" class="btn" data-bz-sai>Fechar</button></div></div>`;
      if (typeof filaFim === "function") filaFim();
      return;
    }
    const id = p.fila[p.pos], x = bzPor(id); if (!x){ p.pos++; bzRender(t, b); return; }
    const novo = !(est.bz || {})[id], aberto = novo || p.vira;
    b.innerHTML = `<div class="bz"><div class="pm-cab"><span>${novo ? "Novo: leia e guarde" : "Lembra o que cada parte quer dizer?"}</span><span>${p.pos + 1} de ${p.fila.length}</span></div>
      <div class="bz-pb bz-tr-pb" role="progressbar" aria-label="Andamento do treino" aria-valuemin="0" aria-valuemax="${p.fila.length}" aria-valuenow="${p.pos}"><i style="width:${Math.round(p.pos / p.fila.length * 100)}%"></i><b style="width:${Math.round(p.ok / p.fila.length * 100)}%"></b></div>
      ${bzCartao(x, {so:!aberto, semAg:true})}
      <p class="sr" role="status" aria-live="polite">Bizu ${p.pos + 1} de ${p.fila.length}: ${esc(x.t || "")}. ${novo ? "Novo." : aberto ? "Resposta à mostra." : "Tente lembrar antes de mostrar."}</p>
      ${!aberto ? `${p.dica === p.pos ? `<p class="hint bz-dica">💭 ${esc(x.a || x.d || "")}${x.f ? " · " + esc(x.f) : ""}</p>` : `<p class="bz-dica-b"><button type="button" class="lnk" data-bz-dica>💭 Dica: de que assunto é?</button></p>`}<button type="button" class="btn big primary" data-bz-vira>Mostrar</button>` : novo ? `<button type="button" class="btn big primary" data-bz-ok>Guardei: volta amanhã</button>` : `<div class="row bz-nota"><button type="button" class="btn primary" data-bz-ok>Lembrei</button><button type="button" class="btn" data-bz-no>Não lembrei</button></div>`}${aberto && x.l ? `<p class="hint bz-lei-l"><button type="button" class="lnk" data-bz-lei="${esc(x.l)}">📖 Ler o artigo na lei seca</button> (o treino volta de onde parou)</p>` : ""}<p class="hint bz-teclas">Teclado: Espaço mostra · D dica · 1 lembrei · 2 não lembrei</p></div>`;
  }
  function bzFormHtml(p, ds){
    if (readOnly || !sample || (typeof semIa === "function" && semIa())) return "";
    const dd = Object.keys(bzDisc()).filter(d => d !== "Atualidades"), sd = p.fdisc || ds[0] || dd[0] || "";
    return `<details class="bz-novo"${p.gera || p.geraMsg ? " open" : ""}><summary>✨ Montar bizu de um assunto</summary><div class="bz-novo-c">
      <label class="field">Disciplina<select id="bz-f-disc">${dd.map(d => `<option${d === sd ? " selected" : ""}>${esc(d)}</option>`).join("")}</select></label>
      <label class="field">Assunto (com a lei e o artigo, se for Direito)<input id="bz-f-ass" type="text" value="${esc(p.fass || "")}" placeholder="ex.: art. 5º, LXVIII a LXXII da CF"></label>
      ${p.gera ? `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div class="hint">Montando e conferindo no texto…</div></div>` : `<button type="button" class="btn sm primary" data-bz-montar>Montar e conferir</button>`}
      ${p.geraMsg ? `<p class="hint">${esc(p.geraMsg)}</p>` : `<p class="hint">Direito: só sai se o texto da lei estiver na Central, e o bizu é conferido nele.</p>`}</div></details>`;
  }
  $("sheet-body").addEventListener("click", e => {
    if (!folha || folha.tipo !== "bizus") return; const x = e.target.closest("button"); if (!x) return;
    if (x.hasAttribute("data-bz-ouvir")){ bzOuvir(folha.modo === "lista" ? {disc:folha.disc || "", ass:folha.disc && folha.ass || "", num:!!folha.num} : {}); return; }
    if (x.hasAttribute("data-bz-folha")){ bzFolha(folha.disc || "", {num:!!folha.num, ass:folha.disc && folha.ass || ""}); return; }
    if (x.hasAttribute("data-bz-folha-hoje")){ bzFolha("", {so:true}); return; }
    if (x.hasAttribute("data-bz-montar")){ const d = $("bz-f-disc"), a = $("bz-f-ass"); const as = a ? a.value.trim() : ""; if (!d || as.length < 3){ toast("Escreva o assunto."); return; } folha.fdisc = d.value; folha.fass = as; bzDoAssunto(d.value, as); return; }
    if (x.hasAttribute("data-bz-dica")){ folha.dica = folha.pos; folha.manter = true; folhaRender(); const k = document.querySelector("#sheet-body [data-bz-vira]"); if (k) try { k.focus({preventScroll:true}); } catch(_){} return; }   // 25/12/2026 (v660): dica antes de virar
    if (x.hasAttribute("data-bz-vira")){ folha.vira = true; folha.manter = true; folhaRender(); const k = document.querySelector("#sheet-body [data-bz-ok]"); if (k) k.focus({preventScroll:true}); }
    else if (x.hasAttribute("data-bz-ok")) bzMarca(true);
    else if (x.hasAttribute("data-bz-no")) bzMarca(false);
    else if (x.hasAttribute("data-bz-retreina")){ const l = shuffle([...new Set(folha.no)]); folhaAbrir({tipo:"bizus", modo:"treino", fila:l, pos:0, vira:false, ok:0, no:[], volta:new Set()}); }
    else if (x.hasAttribute("data-bz-treino")) bizusAbre();
    else if (x.dataset.bzDisc != null){ if (folha.disc !== x.dataset.bzDisc) folha.ass = ""; folha.disc = x.dataset.bzDisc; if (!x.dataset.bzDisc) folha.num = false; folha.manter = true; folhaRender(); }
    else if (x.dataset.bzOrd != null){ folha.ord = x.dataset.bzOrd; folha.manter = true; folhaRender(); }
    else if (x.dataset.bzFx != null){ folha.fx = x.dataset.bzFx; folha.manter = true; folhaRender(); }
    else if (x.hasAttribute("data-bz-num")){ folha.num = !folha.num; folha.manter = true; folhaRender(); }
    else if (x.hasAttribute("data-bz-cp-todos")) bzCopiarTodos({disc:folha.disc || "", ass:folha.disc && folha.ass || "", num:!!folha.num});
    else if (x.hasAttribute("data-bz-trf")){ const r = {num:!!folha.num, disc:folha.disc || "", ass:folha.disc && folha.ass || ""}; bizusAbre(r); if (!folha || folha.modo === "lista") toast("Nada para treinar com esse filtro agora."); }
    else if (x.hasAttribute("data-bz-sai")) folhaFechar();
  });
  $("sheet-body").addEventListener("toggle", e => { if (folha && folha.tipo === "bizus" && e.target.classList && e.target.classList.contains("bz-li")) bzLiAbre(e.target); }, true);
  $("sheet-body").addEventListener("change", e => { if (!folha || folha.tipo !== "bizus" || folha.modo !== "lista" || e.target.id !== "bz-ass") return; folha.ass = e.target.value; folha.manter = true; folhaRender(); const s = $("bz-ass"); if (s) try { s.focus({preventScroll:true}); } catch(_){} });
  $("sheet-body").addEventListener("input", e => { if (!folha || folha.tipo !== "bizus" || e.target.id !== "bz-busca") return; folha.q = e.target.value; bzBusca(folha.q); });
  // 25/12/2026 (v648): na lista dos bizus, a tecla / vai direto para a busca
  document.addEventListener("keydown", e => {
    if (e.key !== "/" || !folha || folha.tipo !== "bizus" || folha.modo !== "lista" || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest("input,textarea,select"))) return;
    const i = document.querySelector("#sheet-body #bz-busca"); if (i){ e.preventDefault(); try { i.focus(); i.select(); } catch(_){} }
  });
  document.addEventListener("keydown", e => {
    if (!folha || folha.tipo !== "bizus" || folha.modo !== "treino" || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest("input,textarea,select"))) return;
    const q = s => document.querySelector("#sheet-body " + s);
    if ((e.key === " " || e.key === "Enter") && q("[data-bz-vira]")){ e.preventDefault(); q("[data-bz-vira]").click(); }
    else if (e.key === "1" && q("[data-bz-ok]")){ e.preventDefault(); q("[data-bz-ok]").click(); }
    else if (e.key === "2" && q("[data-bz-no]")){ e.preventDefault(); q("[data-bz-no]").click(); }
    else if ((e.key === "d" || e.key === "D") && q("[data-bz-dica]")){ e.preventDefault(); q("[data-bz-dica]").click(); }   // v661
  });
  // botões em qualquer lugar (revisão, Treino, Hoje, busca)
  document.addEventListener("click", e => {
    { const q = e.target.closest && e.target.closest("[data-bz-q]"); if (q){ e.preventDefault(); bzQuestoes(q.dataset.bzQ); return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-sh]"); if (q){ e.preventDefault(); bzCompartilhar(q.dataset.bzSh); return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-cp]"); if (q){ e.preventDefault(); bzCopiar(q.dataset.bzCp); return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-disc-tr]"); if (q){ e.preventDefault(); bizusAbre({disc:q.dataset.bzDiscTr}); if (!folha || folha.modo === "lista") toast("Nada para treinar nessa disciplina agora."); return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-outro]"); if (q){ e.preventDefault(); bzDiaPulos.add(q.dataset.bzOutro); bzDiaMemo = null; const z = $("v5-bzdia"); if (z){ const h = bzDiaHtml(); z.innerHTML = z._h = h; const n = z.querySelector("[data-bz-outro]"); if (n) n.focus({preventScroll:true}); } return; } }
    // 25/12/2026 (v641): 📖 abre a lei seca no artigo conferido; vindo da folha dos bizus, a lei ganha "← Voltar aos bizus"
    { const q = e.target.closest && e.target.closest("[data-bz-lei]"); if (q){ e.preventDefault(); const [li, ar] = q.dataset.bzLei.split("|"), vo = folha && folha.tipo === "bizus" ? Object.assign({}, folha, {abre:folha.modo === "lista" ? ((q.closest("[data-bz-id]") || {}).dataset || {}).bzId || folha.abre : folha.abre, manter:false}) : null; abrirLeiArt(li, ar); if (vo && folha && folha.tipo === "ficha"){ folha.bzVolta = vo; folhaRender(); } return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-volta]"); if (q){ e.preventDefault(); const vo = folha && folha.bzVolta; if (vo){ folhaAbrir(vo); const d = vo.abre && document.querySelector(`#sheet-body [data-bz-id="${CSS.escape(vo.abre)}"]`); if (d) try { d.scrollIntoView({block:"center"}); } catch(_){} } return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-baixa]"); if (q){ e.preventDefault(); bizusAbre({num:true}); return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-lei-cp]"); if (q){ e.preventDefault(); bzCopiarTodos({lei:q.dataset.bzLeiCp}); return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-lei-folha]"); if (q){ e.preventDefault(); const lei = q.dataset.bzLeiFolha; let nm = lei; try { const f = typeof fById === "function" && fById(lei); if (f) nm = typeof leiSigla === "function" ? leiSigla(f) : f.t || lei; } catch(_){} bzFolha("", {lei, leiNome:nm}); return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-lei-ouv]"); if (q){ e.preventDefault(); bzOuvir({lei:q.dataset.bzLeiOuv}); return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-lei-tr]"); if (q){ e.preventDefault(); bzTreinaLei(q.dataset.bzLeiTr); return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-lei-volta]"); if (q){ e.preventDefault(); const vo = folha && folha.leiVolta; if (vo) folhaAbrir(vo); return; } }
    // 25/12/2026 (v646): do "Tudo do assunto", a lista dos bizus já filtrada na disciplina e no assunto
    { const q = e.target.closest && e.target.closest("[data-bz-lista-ass]"); if (q){ e.preventDefault(); const [d, ...a] = q.dataset.bzListaAss.split("|"); folhaAbrir({tipo:"bizus", modo:"lista", disc:d, ass:a.join("|")}); return; } }
    { const q = e.target.closest && e.target.closest("[data-bz-abre-ass]"); if (q){ e.preventDefault(); const [d, ...a] = q.dataset.bzAbreAss.split("|"); bzTreinaAss(d, a.join("|")); return; } }
    const x = e.target.closest && e.target.closest("[data-bz-abre],[data-bz-um],[data-bz-gerar],[data-bizus]"); if (!x) return;
    if (x.closest("#sheet-body") && x.hasAttribute("data-bz-abre")){ e.preventDefault(); folhaAbrir({tipo:"bizus", modo:"lista", disc:""}); return; }
    if (x.closest("#sheet-body")) return;
    e.preventDefault();
    if (x.dataset.bzGerar) bzGerar(x.dataset.bzGerar);
    else if (x.dataset.bzUm) bizusAbre({um:x.dataset.bzUm});
    else if (x.hasAttribute("data-bz-abre")) bizusAbre({lista:true});
    else bizusAbre();
  });
  if (window.__SEED) window.__bz = {todos:() => bzTodos().map(b => b.id), bz:() => bzTodos(), casa:bzCasa, doErro:it => (bzDoErro(it) || {}).id || "", vence:() => bzVence()};
