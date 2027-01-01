  // ---------- 01/01/2027 (v715): inciso por inciso ----------
  // O Mapa da lei contava artigo. No art. 5º da Constituição isso escondia mais de 80 dispositivos num quadradinho só: uma questão respondida e o
  // artigo inteiro parecia visto. Artigo em lista (6 itens ou mais, 5 deles com questão) agora abre numa segunda grade, um quadradinho por inciso
  // ou parágrafo, com o texto e as questões só daquele ponto. O Treino passou a preferir o inciso menos respondido (miCusto, mod_mira.js).
  const IZ_RI = /^([IVXLC]+(?:-[A-Z](?=\s*[-–—]))?)\s*[-–—]/, IZ_RP = /^§\s*(\d+)\s*[º°o]?\s*(-[A-Z])?/, IZ_RU = /^Par[áa]grafo [úu]nico/i;
  const izRomano = n => { let s = ""; [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].forEach(([v, r]) => { while (n >= v){ s += r; n -= v; } }); return s; };
  const izFaixa = (a, b, f) => { const l = []; for (let i = a; i <= b && i - a < 90; i++) l.push(f(i)); return l; };
  const izMemo = new Map();
  // dispositivos do artigo k citados no texto: "Art. 5º, XLVI-A, “e”" → XLVI-A; "Art. 40, § 1º, I" → § 1; "Art. 12, I e § 1º" → I e § 1.
  // Artigo citado sem inciso nem parágrafo → caput. Artigo que o texto não cita → lista vazia.
  function izDisp(txt, k){
    const ck = k + "|" + txt; if (izMemo.has(ck)) return izMemo.get(ck);
    const out = new Set(), t = String(txt || "").replace(/[“"'‘][a-z][”"'’]/g, ""), re = /\barts?\.?\s*(\d[\d.]*)\s*(?:[º°]|o\b)?(-[A-Z]{1,2}\b)?/gi; let m;
    while ((m = re.exec(t))){
      if (m[1].replace(/\./g, "") + (m[2] || "") !== k) continue;
      const s = t.slice(re.lastIndex, re.lastIndex + 90).split(/[:;“”"=()]| — | - |\.\s|\barts?\b/i)[0], i = s.search(/§|par[áa]grafo [úu]nico/i), antes = i < 0 ? s : s.slice(0, i), n0 = out.size;
      for (const x of antes.matchAll(/(?<![\p{L}-])([IVXLC]+(?:-[A-Z])?)(?:\s+a\s+([IVXLC]+))?(?![\p{L}-])/gu)) (x[2] ? izFaixa(romano(x[1]), romano(x[2]), izRomano) : [x[1]]).forEach(r => out.add(r));
      for (const x of s.matchAll(/§§?\s*((?:\d+\s*[º°o]?(?:-[A-Z]\b)?\s*(?:(?:,|e|a)\s*(?=\d))?)+)/g)){ const p = x[1].split(/\s*(?:,|\be\b)\s*/).filter(Boolean); p.forEach(y => { const z = /(\d+)\s*[º°o]?(-[A-Z])?(?:\s*a\s*(\d+)\s*[º°o]?(-[A-Z])?)?/.exec(y); if (z) (z[3] && z[2] && z[4] ? izFaixa(z[2].charCodeAt(1), z[4].charCodeAt(1), c => z[1] + "-" + String.fromCharCode(c)) : z[3] ? izFaixa(+z[1], +z[3], String) : [z[1] + (z[2] || "")]).forEach(r => out.add("§ " + r)); }); }
      if (/par[áa]grafo [úu]nico/i.test(s)) out.add("§ ú"); if (out.size === n0) out.add("caput");
    }
    const r = [...out]; if (izMemo.size > 9000) izMemo.clear(); izMemo.set(ck, r); return r;
  }
  const izDaQ = (q, k) => izDisp(String(q.c || "").slice(0, 260), k);
  // primeiro dispositivo citado no comentário ("5:XI"): é a unidade de cobertura do Treino
  function izPonto(q){ const m = /\barts?\.?\s*(\d[\d.]*)\s*(?:[º°]|o\b)?(-[A-Z]{1,2}\b)?/i.exec(String(q.c || "").slice(0, 160)); if (!m) return ""; const k = m[1].replace(/\./g, "") + (m[2] || ""); return k + ":" + (izDaQ(q, k)[0] || ""); }
  // itens do artigo no texto de hoje, sem os revogados e os vetados; alínea e inciso de parágrafo ficam dentro do item deles
  function izItens(a){
    const l = [{k:"caput", i:0, f:0}]; let par = false;
    a[1].forEach((x, i) => { if (!i) return; const t = x[0], p = IZ_RP.exec(t), u = IZ_RU.test(t), r = IZ_RI.exec(t); let k = ""; if (p){ par = true; k = "§ " + p[1] + (p[2] || ""); } else if (u){ par = true; k = "§ ú"; } else if (r && !par) k = r[1];
      if (!k){ l[l.length - 1].f = i; return; } l.push({k, i, f:i, fora:x[3] === 1 || /^(?:§\s*\d+\S*|[IVXLC]+(?:-[A-Z])?|Par[áa]grafo [úu]nico)\s*[-–—.]*\s*(?:$|\(?(?:revogad|vetad|suprimid))/i.test(t)}); });
    return l.filter(x => !x.fora);
  }
  const izNome = k => k === "§ ú" ? "p. único" : k.startsWith("§") ? k.replace(/(\d+)(.*)$/, (_, n, s) => n + (+n < 10 ? "º" : "") + s) : k;
  // {itens:[{k, qs, es}], qt} ou null quando o artigo não é uma lista
  function izGrade(a, k, qs, es){
    if (!a || a[1].length < 7) return null; const l = izItens(a), D = new Map(l.map(x => [x.k, Object.assign(x, {qs:[], es:[]})]));
    qs.forEach(q => izDaQ(q, k).forEach(d => { const x = D.get(d); if (x) x.qs.push(q); })); es.forEach(e => { let c = null; try { c = artCitado(e); } catch(_){} if (c) izDisp(c.txt, k).forEach(d => { const x = D.get(d); if (x) x.es.push(e); }); });
    const it = l.filter(x => x.k !== "caput" || x.qs.length), n = it.filter(x => x.k !== "caput"); return n.length >= 6 && n.filter(x => x.qs.length).length >= 5 ? {itens:it, com:it.filter(x => x.qs.length)} : null;
  }
  const IZ_RT = {ok:"certo", no:"com erro", meio:"em parte", novo:"falta responder", sem:"só o texto"};
  const izVisto = x => x.qs.some(q => mlCerta(q) !== null);
  function izHtml(g, sel){   // a grade dentro do artigo
    const v = g.com.filter(izVisto).length; return `<div class="ml-in"><h4>Inciso por inciso<span>${v} de ${g.com.length}</span></h4><div class="ml-g ml-gi" role="group" aria-label="Incisos e parágrafos">${g.itens.map(x => { const s = mlEstado(x.qs, x.es); return `<button type="button" class="ml-${s}" data-ml-i="${esc(x.k)}" aria-pressed="${x.k === sel}" aria-label="${esc(izNome(x.k))}, ${IZ_RT[s]}">${esc(izNome(x.k))}</button>`; }).join("")}</div></div>`;
  }
  // texto só do item escolhido: a frase que abre o artigo e o item com as alíneas dele
  function izTexto(a, x){
    const p = (l, hit) => `<p${hit ? ' class="art-hit"' : ""}${avFora(l[3])}>${esc(l[0])}</p>${avHtml(l[2])}`, ls = a[1]; if (x.k === "caput") return p(ls[0], true) + ls.slice(1, x.f + 1).map(l => p(l)).join("");
    return (x.k.startsWith("§") ? "" : p(ls[0])) + ls.slice(x.i, x.f + 1).map((l, i) => p(l, !i)).join("");
  }
  const izOrdem = d => !d ? 9e4 : d === "caput" ? -1 : d === "§ ú" ? 9999 : d.startsWith("§") ? 1000 + parseInt(d.slice(2), 10) + (/-/.test(d) ? .5 : 0) : romano(d.replace(/-.*/, "")) + (/-/.test(d) ? .5 : 0);
  // dez questões do artigo: uma por inciso antes de repetir inciso, começando pelos que nunca tiveram resposta, na ordem da lei
  function izLote(qs, todas, k, n){
    const visto = new Set(todas.filter(q => mlCerta(q) !== null).flatMap(q => izDaQ(q, k))), m = new Map(); shuffle(qs.slice()).forEach(q => { const d = izDaQ(q, k)[0] || ""; m.set(d, (m.get(d) || []).concat(q)); });
    const ds = [...m.keys()].sort((a, b) => visto.has(a) - visto.has(b) || izOrdem(a) - izOrdem(b)), out = []; for (let v = 0; out.length < n && ds.some(d => m.get(d)[v]); v++) ds.forEach(d => { const q = m.get(d)[v]; if (q && out.length < n) out.push(q); }); return out;
  }
  // página do assunto com um artigo só (o art. 5º da Constituição): a grade vem direto, com as questões do assunto
  function izAssunto(o, t){
    const ks = [...(mlQuestoes().get(t.lei) || new Map()).keys()].filter(k => mlTem(t, mlK(k))); if (ks.length !== 1) return null; const k = ks[0], f = bancoDoAssunto(o.a), qs = mlQuestoes().get(t.lei).get(k).filter(q => !f || f(q)), m = new Map();
    qs.forEach(q => izDaQ(q, k).forEach(d => { if (!m.has(d)) m.set(d, {k:d, qs:[], es:[]}); m.get(d).qs.push(q); })); (mlErros().get(t.lei + "|" + k) || []).forEach(e => { let c = null; try { c = artCitado(e); } catch(_){} if (c) izDisp(c.txt, k).forEach(d => { if (m.has(d)) m.get(d).es.push(e); }); });
    const l = [...m.values()].sort((x, y) => izOrdem(x.k) - izOrdem(y.k));
    return l.length >= 5 ? {k, l, v:l.filter(izVisto).length} : null;
  }
  function izMapa(o, t){
    const g = izAssunto(o, t); if (!g) return ""; const id = (mlTrechos().find(y => y.lei === t.lei && mlTem(y, mlK(g.k))) || t).id, volta = `data-ml-volta="${esc(o.k)}"`;
    return `<div class="ml as-ml"><h4>Inciso por inciso<span>${g.v} de ${g.l.length}</span></h4><div class="ml-g ml-gi" role="group" aria-label="Incisos e parágrafos">${g.l.map(x => { const s = mlEstado(x.qs, x.es); return `<button type="button" class="ml-${s}" data-mapalei="${esc(`${id}#${g.k}##${x.k}`)}" ${volta} aria-label="${esc(izNome(x.k))}, ${IZ_RT[s]}">${esc(izNome(x.k))}</button>`; }).join("")}</div><p class="ml-lg" aria-hidden="true">${["ok", "meio", "no", "novo"].map(s => `<span><i class="ml-${s}"></i>${IZ_RT[s]}</span>`).join("")}</p>${g.v < g.l.length ? `<p class="hint">As 10 questões dão preferência aos que faltam.</p>` : ""}</div>`;
  }
  const izTx = (o, t) => { const g = izAssunto(o, t); return g ? g.v ? `${g.v} de ${g.l.length} incisos` : `${g.l.length} incisos` : ""; };
  if (window.__SEED) window.__iz = {izLote, izDisp, izPonto, izGrade, izItens, izAssunto, izNome};   // só no teste
