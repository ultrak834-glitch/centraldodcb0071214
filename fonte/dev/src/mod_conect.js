  // 10/12/2026 (v245): Português sem IA — conectivos (classes de palavras: conjunções 12,8% + relações entre ideias 10,3% no TJ-SP).
  // Frases fechadas com o conectivo no lugar certo; a certa é outro conectivo da MESMA relação que cabe no mesmo lugar, as erradas
  // são de outras relações (nunca pares discutíveis: oposição × concessão, causa × explicação, proporção × tempo no mesmo item).
  const CX_ROT = {adv:"oposição", conc:"conclusão", expl:"explicação", ccs:"concessão", caus:"causa", fin:"finalidade", cond:"condição", prop:"proporção", conf:"conformidade", temp:"tempo"};
  const CX_BRIGA = {adv:["ccs"], ccs:["adv"], caus:["expl"], expl:["caus"], prop:["temp", "conf"], temp:["prop"], conf:["prop"]}, CX_FORA = {temp:["desde que"]};
  const CX_POOL = {adv:["mas", "porém", "contudo", "todavia", "entretanto", "no entanto"], conc:["portanto", "logo", "por conseguinte", "por isso"], expl:["pois", "porque"],
    ccs:["embora", "ainda que", "mesmo que", "conquanto"], caus:["visto que", "já que", "uma vez que", "como"], fin:["para que", "a fim de que"], cond:["caso", "desde que", "contanto que"],
    prop:["à medida que", "à proporção que"], conf:["conforme", "segundo", "consoante", "como"], temp:["assim que", "logo que", "tão logo"]};
  // grupos que cabem no mesmo lugar da frase (coordenada com indicativo × subordinada)
  const CX_GRUPO = {adv:"co", conc:"co", expl:"co", ccs:"sub", caus:"sub", fin:"sub", cond:"sub", prop:"sub", conf:"sub", temp:"sub"};
  const CX_FR = [
    ["adv", "O escrevente revisou todos os autos; {X}, encontrou um erro na numeração das folhas.", "contudo"],
    ["adv", "A audiência estava marcada para as 14 horas, {X} só começou às 16 horas.", "mas"],
    ["adv", "O pedido foi bem fundamentado; o juiz, {X}, indeferiu a liminar.", "entretanto"],
    ["conc", "O réu não apresentou defesa no prazo legal; {X}, foi declarado revel.", "portanto"],
    ["conc", "O sistema ficou fora do ar durante toda a manhã; {X}, os prazos foram prorrogados.", "por conseguinte"],
    ["expl", "Chegue cedo ao fórum, {X} a fila costuma ser grande pela manhã.", "pois"],
    ["expl", "Confira o número do processo, {X} um dígito errado impede a juntada.", "porque"],
    ["ccs", "{X} o prazo fosse curto, o escrevente concluiu o relatório.", "embora"],
    ["ccs", "{X} o réu negue a autoria, as provas são suficientes para a condenação.", "ainda que"],
    ["caus", "{X} o sistema estava fora do ar, a audiência foi adiada.", "como"],
    ["caus", "{X} o réu não foi localizado, a citação foi feita por edital.", "visto que"],
    ["caus", "{X} a petição estava incompleta, o juiz determinou a emenda.", "uma vez que"],
    ["fin", "O juiz suspendeu a sessão {X} as partes pudessem negociar um acordo.", "para que"],
    ["fin", "O escrevente conferiu as folhas {X} nenhum documento se perdesse.", "a fim de que"],
    ["cond", "{X} o autor não emende a petição, o processo será extinto.", "caso"],
    ["cond", "O candidato fará a prova {X} apresente documento original com foto.", "desde que"],
    ["prop", "{X} os processos chegavam, os servidores os autuavam.", "à medida que"],
    ["conf", "{X} determina a lei, o prazo para a contestação é de quinze dias.", "conforme"],
    ["conf", "O ofício foi redigido {X} orienta o manual da Corregedoria.", "segundo"],
    ["temp", "{X} a sessão terminou, os advogados deixaram o plenário.", "assim que"],
    ["temp", "{X} recebeu o mandado, o oficial de justiça foi ao endereço indicado.", "logo que"]];
  const CX_ASS = /conjun|conect|coes|rela[çc][õo]es entre|classes de palavras/i;
  const cxCap = (s, ini) => ini ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const cxFrase = (f, x) => f[1].replace("{X}", cxCap(x, f[1].startsWith("{X}")));
  function cxQuestao(nAlts, tipo0){
    const fs = CX_FR.filter(f => !tipo0 || f[0] === tipo0), f = fs[Math.floor(Math.random() * fs.length)], t = f[0], br = CX_BRIGA[t] || [];
    const classes = w => Object.keys(CX_POOL).filter(k => CX_POOL[k].includes(w));
    const modo = Math.random() < 0.55 ? "sub" : "rel";
    if (modo === "sub"){
      const certa = CX_POOL[t].filter(w => w !== f[2] && !(w === "como" && t === "caus" && f[1].indexOf("{X}") > 0))[Math.floor(Math.random() * (CX_POOL[t].length - 1))] || CX_POOL[t].find(w => w !== f[2]);
      const err = Object.keys(CX_POOL).filter(k => k !== t && !br.includes(k) && CX_GRUPO[k] === CX_GRUPO[t]).flatMap(k => CX_POOL[k].map(w => ({w, k})))
        .filter(o => !classes(o.w).includes(t) && !classes(o.w).some(c => br.includes(c)) && o.w !== certa && !(CX_FORA[t] || []).includes(o.w) && !(/, \{X\},/.test(f[1]) && CX_GRUPO[o.k] === "co" && o.k === "expl")).sort(() => Math.random() - 0.5);
      const pick = [], ks = new Set(); for (const o of err){ if (pick.length >= nAlts - 1) break; if (pick.some(x => x.w === o.w)) continue; if (ks.has(o.k) && err.some(x => !ks.has(x.k) && !pick.includes(x))) continue; pick.push(o); ks.add(o.k); }
      if (pick.length < nAlts - 1) return null;
      return {f, t, modo, frase:cxFrase(f, f[2]), certa, err:pick.map(o => ({s:o.w, por:`“${o.w}” indica ${CX_ROT[o.k]}; o original indica ${CX_ROT[t]}`}))};
    }
    const labs = Object.keys(CX_ROT).filter(k => k !== t && !br.includes(k)).sort(() => Math.random() - 0.5).slice(0, nAlts - 1);
    return {f, t, modo, frase:cxFrase(f, f[2]), certa:CX_ROT[t], err:labs.map(k => ({s:CX_ROT[k], por:`${CX_ROT[k]} seria, por exemplo, “${CX_POOL[k][0]}”`}))};
  }
  function siConect(r, slot, ger){
    const L = LETTERS.slice(0, r.cfg.alts); let g = null; for (let k = 0; k < 8 && !g; k++) g = cxQuestao(L.length, String(ger || "").split(":")[1] || null); if (!g) return null;
    const alts = [{s:g.certa, ok:true}].concat(g.err).sort(() => Math.random() - 0.5), gab = L[alts.findIndex(a => a.ok)];
    const en = g.modo === "sub" ? `Na frase “${g.frase}”, o termo “${g.f[2]}” pode ser substituído, sem alteração de sentido, por:` : `Na frase “${g.frase}”, o termo “${g.f[2]}” estabelece entre as orações relação de:`;
    const rg = `“${g.f[2]}” = ${CX_ROT[g.t]} (${CX_POOL[g.t].join(", ")}).`;
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, ptpar:true, ger:`cx:${g.t}`,
      disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && CX_ASS.test(slot.assunto) ? String(slot.assunto) : "Relações entre ideias e recursos de coesão", pedido:String(slot.assunto || ""), inc:!slot.assunto,
      texto_base:"", enunciado:en, alternativas:Object.fromEntries(alts.map((a, i) => [L[i], a.s])), gabarito:gab,
      comentarios:Object.fromEntries(alts.map((a, i) => [L[i], a.ok ? `Certa: ${rg}` : `Errada: ${a.por}.`])),
      regra:rg, gatilho:`Troque pelo conectivo-modelo da relação: ${CX_ROT[g.t]} = “${CX_POOL[g.t][0]}”.`, fonte:"Gramática normativa (conjunções; banco fechado da Central)", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  function siConectCE(o, a, n){
    const out = [];
    for (let k = 0; k < (n || 4); k++){ const g = cxQuestao(2); if (!g) continue; const certo = Math.random() < 0.45, e = g.err[0];
      const af = g.modo === "sub" ? `Na frase “${g.frase}”, o termo “${g.f[2]}” pode ser substituído por “${certo ? g.certa : e.s}”, sem alteração de sentido.` : `Na frase “${g.frase}”, o termo “${g.f[2]}” expressa ideia de ${certo ? g.certa : e.s}.`;
      out.push({disc:a.disc, tema:a.tema && CX_ASS.test(a.tema) ? a.tema : "Relações entre ideias e recursos de coesão", af, gab:certo ? "C" : "E",
        just:certo ? `Certo: “${g.f[2]}” = ${CX_ROT[g.t]}.` : `Errado: ${e.por}.`, regra:`“${g.f[2]}” = ${CX_ROT[g.t]} (${CX_POOL[g.t].join(", ")}).`, fonte:"Gramática normativa", resp:null, check:{gab:certo ? "C" : "E", semIa:true}, saved:false, base:null, ctxLei:"", semIa:true});
    }
    return out;
  }
