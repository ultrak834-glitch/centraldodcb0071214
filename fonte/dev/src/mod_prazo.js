  // 10/12/2026 (v238): prazos da lei seca sem IA — a Vunesp troca o número do prazo. A questão mostra o dispositivo literal com o
  // prazo em branco; a certa é o prazo do texto, as erradas são prazos comuns da mesma unidade (5, 10, 15, 30 dias; 24, 48 horas…).
  const PZ_EXT = {1:"um", 2:"dois", 3:"três", 4:"quatro", 5:"cinco", 6:"seis", 8:"oito", 10:"dez", 12:"doze", 15:"quinze", 20:"vinte", 24:"vinte e quatro", 30:"trinta", 45:"quarenta e cinco", 48:"quarenta e oito", 60:"sessenta", 72:"setenta e dois", 90:"noventa", 120:"cento e vinte", 180:"cento e oitenta"};
  const PZ_POR = Object.fromEntries(Object.entries(PZ_EXT).map(([n, e]) => [e, +n]));
  const PZ_UN = {dia:[2, 3, 5, 10, 15, 20, 30, 45, 60, 90], hora:[12, 24, 48, 72], mes:[1, 2, 3, 6, 12], ano:[1, 2, 3, 4, 5, 8, 10]};
  const PZ_RE = /\b(?:(\d{1,3})\s*\(([a-zà-ú\s]+)\)|(um|dois|três|cinco|dez|quinze|vinte|trinta|quarenta e oito|sessenta|noventa|cento e vinte|cento e oitenta))\s+(dias?(?: úteis| corridos)?|horas?|meses|mês|anos?)\b/i;
  const pzUn = u => /^hora/i.test(u) ? "hora" : /^m[eê]s/i.test(u) ? "mes" : /^ano/i.test(u) ? "ano" : "dia";
  function pzFmt(n, un, uTxt, dig){
    const u = n === 1 ? uTxt.replace(/^dias/i, "dia").replace(/^horas/i, "hora").replace(/^meses/i, "mês").replace(/^anos/i, "ano") : uTxt.replace(/^dia\b/i, "dias").replace(/^hora\b/i, "horas").replace(/^m[eê]s\b/i, "meses").replace(/^ano\b/i, "anos");
    if (dig) return PZ_EXT[n] ? `${n} (${PZ_EXT[n]}) ${u}` : null;
    return PZ_EXT[n] ? `${PZ_EXT[n]} ${u}` : null;
  }
  async function siPrazo(r, slot){
    const L = LETTERS.slice(0, r.cfg.alts), us = r.usadosPz ||= new Set();
    const D = await siDispositivos(r.cfg.conc, slot.disc, slot.assunto || null, new Set(), 40).catch(() => null);
    if (!D) return null;
    const cands = D.ds.filter(d => PZ_RE.test(d.t) && !us.has(d.t)).sort(() => Math.random() - 0.5);
    for (const d of cands){
      const m = PZ_RE.exec(d.t), dig = !!m[1], n = dig ? +m[1] : PZ_POR[m[3].toLowerCase()], uTxt = m[4], un = pzUn(uTxt);
      if (!n) continue;
      const certa = m[0].slice(m[0].search(/\S/)), pool = PZ_UN[un].filter(x => x !== n).sort(() => Math.random() - 0.5), err = [];
      for (const x of pool){ const s = pzFmt(x, un, uTxt, dig); if (s && s !== certa && !err.includes(s)) err.push(s); if (err.length >= L.length - 1) break; }
      if (err.length < L.length - 1) continue;
      us.add(d.t);
      const lac = d.t.replace(m[0], " ______ ").replace(/\s{2,}/g, " ").replace(/ ______ ([,.;:])/, " ______$1");
      const alts = [{s:certa, ok:true}].concat(err.map(s => ({s, ok:false}))).sort(() => Math.random() - 0.5), gab = L[alts.findIndex(a => a.ok)];
      const prazos = d.t.match(new RegExp(PZ_RE.source, "gi")) || [];
      return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:`${d.rot}: ${d.t}`, banco:null, semIa:true, prazo:true, ger:"prz",
        disc:slot.disc, banca:r.cfg.banca, assunto:String(slot.assunto || ""), pedido:String(slot.assunto || ""), inc:!slot.assunto,
        texto_base:`${d.rot} (${d.sig}): “${lac.trim()}”${prazos.length > 1 ? "\n(Só a lacuna conta; os outros prazos do dispositivo estão como na lei.)" : ""}`,
        enunciado:`De acordo com o ${d.rot} (${d.sig}), a lacuna é corretamente preenchida por:`,
        alternativas:Object.fromEntries(alts.map((a, i) => [L[i], a.s])), gabarito:gab,
        comentarios:Object.fromEntries(alts.map((a, i) => [L[i], a.ok ? `Certa: é o prazo literal do ${d.rot}.` : `Errada: o ${d.rot} diz “${certa}”, não “${a.s}”.`])),
        regra:`${d.rot} (${d.sig}): ${clip(d.t, 200)}`, gatilho:`${d.rot}: ${certa}`, fonte:`${d.sig}, ${d.rot}`, aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
    }
    return null;
  }
  // "Prazos relâmpago": tenta o assunto sorteado e, sem prazo nele, outros assuntos da mesma disciplina; por fim, lei seca literal
  async function prazoTirar(r, slot){
    const outros = (typeof incDe === "function" ? incDe(r.cfg.conc, slot.disc) : []).map(x => x[0]).filter(a => a && a !== slot.assunto).sort(() => Math.random() - 0.5).slice(0, 6);
    for (const a of [slot.assunto].concat(outros).filter(Boolean)){ const q = await siPrazo(r, Object.assign({}, slot, {assunto:a, inc:true})).catch(() => null); if (q) return q; }
    return semIaQuestao(r, slot).catch(() => null);
  }
