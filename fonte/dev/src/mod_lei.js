  // ---------- Base conferida no gerador (21/10/2026) ----------
  // Vale para todas as disciplinas: leis (texto oficial), fontes oficiais de Informática (Ajuda do LibreOffice, Microsoft,
  // Google, CERT.br), Acordo Ortográfico e a base de regras da norma-padrão (REF-NORMA), interpretação conferida no próprio
  // texto-base, Atualidades conferida nos fatos pesquisados e Matemática/Raciocínio Lógico conferidos pela página (mod_verifica.js).
  // Depois da conferência automática, uma ou duas revisões independentes têm de chegar ao mesmo gabarito.
  // Em Direito e Legislação a questão sai de um trecho do TEXTO OFICIAL da lei guardado na Central (fichas de lei seca e
  // arquivos lei/*.json). O modelo cita o dispositivo e copia o trecho; a página confere se o trecho existe palavra por
  // palavra e se o artigo, o parágrafo, o inciso e a alínea citados existem. Se não bater, a questão é descartada e sai outra.
  const ANC = /*@ANCORAS@*/{};
  const LEI_SIGLA = {"LEI-CF":"CF", "LEI-CP":"CP", "LEI-CPP":"CPP", "LEI-CPC":"CPC", "LEI-CPM":"CPM", "LEI-CTB":"CTB", "LEI-ECA":"ECA", "LEI-CESC":"Constituição de SC", "LEI-LGPD":"LGPD", "LEI-PAD":"Portaria 009/2001 (PAD da PMSC)", "LEI-RI":"Regimento Interno do TJSP", "LEI-SP10261":"Lei SP 10.261/1968", "LEI-D12341":"Decreto 12.341/2024", "LEI-D6949":"Decreto 6.949/2009", "LEI-12527":"LAI"};
  const LEI_NOMES = [
    [/\bCF\/?(?:88)?\b|Constitui[çc][ãa]o Federal|Constitui[çc][ãa]o da Rep[úu]blica/i, "LEI-CF"],
    [/Constitui[çc][ãa]o (?:de|do Estado de) (?:SC|Santa Catarina)|\bCE[\/-]?SC\b/i, "LEI-CESC"],
    [/\bCPP\b|C[óo]digo de Processo Penal/i, "LEI-CPP"],
    [/\bCPC\b|C[óo]digo de Processo Civil/i, "LEI-CPC"],
    [/\bCPM\b|C[óo]digo Penal Militar/i, "LEI-CPM"],
    [/\bCP\b|C[óo]digo Penal(?! Militar)/i, "LEI-CP"],
    [/\bCTB\b|C[óo]digo de Tr[âa]nsito/i, "LEI-CTB"],
    [/\bECA\b|Estatuto da Crian[çc]a/i, "LEI-ECA"],
    [/Estatuto d[ao] (?:Pessoa )?Idos[ao]/i, "LEI-10741"],
    [/Estatuto do Desarmamento/i, "LEI-10826"],
    [/Maria da Penha/i, "LEI-11340"],
    [/Abuso de autoridade/i, "LEI-13869"],
    [/\bLGPD\b/i, "LEI-LGPD"],
    [/Lei de Drogas|Lei Antidrogas/i, "LEI-11343"],
    [/Portaria (?:n[º°o.]*\s*)?0?09\/2001|Regulamento do PAD/i, "LEI-PAD"],
    [/Regimento Interno do TJ/i, "LEI-RI"],
    [/Estatuto Geral das Guardas/i, "LEI-13022"],
    [/Estatuto da Pessoa com Defici[êe]ncia/i, "LEI-13146"],
    [/Estatuto dos Funcion[áa]rios P[úu]blicos Civis/i, "LEI-SP10261"],
    [/Estatuto dos Policiais Militares de SC/i, "LEI-6218"],
    // 28/10/2026: leis do TRF3 (texto salvo do Planalto em PDF)
    [/Lei de Acesso [àa] Informa[çc][ãa]o|\bLAI\b/i, "LEI-12527"],
    [/Conven[çc][ãa]o (?:Internacional )?sobre os Direitos das Pessoas com Defici[êe]ncia/i, "LEI-D6949"],
    [/\bConven[çc][ãa]o, arts?\.|\bProtocolo Facultativo\b/i, "LEI-D6949"],      // "Convenção, art. 9" é o rótulo da Central para o Decreto 6.949
    [/Regime Jur[íi]dico dos Servidores P[úu]blicos Civis da Uni[ãa]o/i, "LEI-8112"],
    [/Acordo Ortogr[áa]fico/i, "REF-ACORDO"]
    // 04/11/2026: as leis de PE (Bombeiros PE e PC PE) saíram com as duas provas, a pedido dele
  ];
  const LEI_FALTA = {};   // nome por extenso de lei que a Central ainda não tem (31/10/2026: a Constituição de PE entrou; a mensagem usa o número da lei)
  const LEI_NUM = {"13709":"LEI-LGPD", "8069":"LEI-ECA", "2848":"LEI-CP", "3689":"LEI-CPP", "13105":"LEI-CPC", "1001":"LEI-CPM", "9503":"LEI-CTB", "10261":"LEI-SP10261", "12341":"LEI-D12341", "6949":"LEI-D6949", "6583":"REF-ACORDO"};   // 21/11/2026: Decreto 6.583/2008 = Acordo Ortográfico (REF-ACORDO)
  const RE_NUMLEI = /\b(Lei Complementar|Decreto-Lei|Lei|LC|Decreto|Resolu[çc][ãa]o(?:\s+TJSP)?|Portaria)\s*(Estadual|Municipal|Federal)?\s*(?:n[º°o.]*\s*)?(\d{1,3}(?:\.\d{3})*)(?:\s*\/\s*\d{2,4})?/gi;
  const NUMART = "\\d{1,4}(?:\\.\\d{3})?\\s*[º°o]?(?:-[A-Z]{2}(?![A-Za-zÀ-ú])|\\s*-\\s*[A-Z](?:-[A-Z])?)?";   // 31/10/2026: "74-AA" (Lei PE 6.783)
  const RE_ARTS = new RegExp(`\\barts?\\.?\\s*(${NUMART}(?:\\s*(?:,|\\be\\b|\\ba\\b|\\bao\\b|\\baté\\b)\\s*${NUMART})*)`, "gi");
  const nz = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[º°ª]/g, "o").replace(/[^a-z0-9]+/g, " ").trim();
  const DISC_LEGAL = /^(Direito|Legisla|Conhecimentos Espec)/;
  // chave de artigo: "154-B" → {n:154, s:"-B"}
  function chaveArt(t){
    const m = /(\d{1,4}(?:\.\d{3})?)\s*[º°o]?(?:-([A-Z]{2})(?![A-Za-zÀ-ú])|\s*-\s*([A-Z](?:-[A-Z])?))?/.exec(String(t || ""));
    const s = m && (m[2] || m[3]);
    return m ? {n:+m[1].replace(/\./g, ""), s:s ? "-" + s.toUpperCase() : ""} : null;
  }
  const sufK = s => /^-[A-Z]{2}$/.test(s) ? "2" + s : "1" + s;     // "-Z" vem antes de "-AA" (Lei PE 6.783: 74-Z, 74-AA … 74-AD)
  const cmpK = (a, b) => a.n - b.n || (sufK(a.s) < sufK(b.s) ? -1 : sufK(a.s) > sufK(b.s) ? 1 : 0);
  const naFaixa = (k, de, ate) => cmpK(k, de) >= 0 && cmpK(k, ate) <= 0;   // "art. 359" não inclui o 359-A; a faixa diz o sufixo quando quer ("arts. 121 a 154-B")
  // p = parte da lei: "Convenção, art. 9º" → {n:9, s:"", p:"Convenção"}. Só o Decreto 6.949 tem partes (o decreto, a Convenção e o
  // Protocolo, cada um com o seu art. 1º); nas outras leis p é sempre "" (28/10/2026)
  const rotKey = rot => { const m = /\bart\.\s*([\d.]*\d)\s*[º°o]?(-[A-Z]{2}(?![a-zà-ú])|-[A-Z](?:-[A-Z])?)?/i.exec(rot || ""); if (!m) return null; const pm = /^Art\./i.test(rot) ? null : /^([^,·]+), art\./i.exec(rot); return {n:+m[1].replace(/\./g, ""), s:(m[2] || "").toUpperCase(), p:pm ? pm[1].trim() : ""}; };
  const keyArt = k => k ? (k.p ? k.p + ", art. " : "") + k.n + k.s : "";      // alvo na lei seca: "116" ou "Convenção, art. 9"
  const artRot = rot => String(rot || "").split(/ · | — /)[0];
  const artNome = rot => artRot(rot).replace(/^Art\./, "art.").replace(/^([^,]+), art\. (.+)$/, "art. $2 ($1)");   // "art. 9º (Convenção)"
  // parte citada num texto ("Convenção, art. 9", "art. 6 do Protocolo Facultativo"); sem citação clara, undefined
  const parteDe = txt => { const s = String(txt || ""); const m = /\b(Conven[çc][ãa]o|Protocolo)(?: Facultativo)?,\s*arts?\./i.exec(s) || /\barts?\.\s*\d[^;]{0,40}?\b(?:d[oa]|n[oa])\s+(Conven[çc][ãa]o|Protocolo)\b/i.exec(s); return m ? (/^p/i.test(m[1]) ? "Protocolo" : "Convenção") : undefined; };
  const temPartes = f => f._partes ??= (f.arts || []).some(a => { const k = rotKey(a[0]); return !!(k && k.p); });
  const romano = r => { const v = {I:1, V:5, X:10, L:50, C:100}; let t = 0; for (let i = 0; i < r.length; i++){ const a = v[r[i]], b = v[r[i + 1]] || 0; t += a < b ? -a : a; } return t; };

  // ---------- textos das leis ----------
  function leiFicha(id){ return FD && FD.fichas.find(f => f.id === id && f.lei); }
  async function leiDados(id){
    await fdLoad();
    const f = leiFicha(id);
    if (!f) return null;
    if (f.ext && !(f.arts && f.arts.length)){ f._erro = false; await leiExt(f); if (!f.arts.length) throw new Error("lei"); }
    return f;
  }
  const leiSigla = f => LEI_SIGLA[f.id] || String(f.t || f.id).replace(/\s*\((?:lei seca|texto integral)[^)]*\)\s*$/i, "").split(/ — |: /)[0].trim();
  const leiNomeCurto = f => String(f.t || f.id).replace(/\s*\(lei seca[^)]*\)\s*$/i, "").replace(/,\s*texto integral(, sem o ADCT)?/i, "").replace(/\s*\(texto integral(, sem o ADCT)?\)/i, "").trim();

  // ---------- assunto → leis e artigos ----------
  // Lê "CP, arts. 293 a 305", "Lei 9.099/1995, arts. 60 a 83, 88 e 89", "art. 302, III, do CPP": [{lei, faixas:[[de, ate]] | null}]
  function leisNoTexto(txt){
    const hits = [];
    LEI_NOMES.forEach(([re, id]) => { const g = new RegExp(re.source, "gi"); let m; while ((m = g.exec(txt))) hits.push({id, i:m.index}); });
    RE_NUMLEI.lastIndex = 0; let m;
    while ((m = RE_NUMLEI.exec(txt))){
      const num = m[3].replace(/\./g, ""), tipo = m[1].toLowerCase();
      let id = LEI_NUM[num] || (tipo.startsWith("portaria") && +num === 9 ? "LEI-PAD" : "LEI-" + num);
      hits.push({id, i:m.index, num:m[0].trim(), municipal:/municipal/i.test(m[2] || "")});
    }
    return hits.sort((a, b) => a.i - b.i);
  }
  function refsDe(txt){
    txt = String(txt || "");
    const hits = leisNoTexto(txt);
    const semPar = txt.replace(/\((?![^)]*\b(?:Lei|LC|Decreto)\b)[^)]*\)/g, m => " ".repeat(m.length));   // tira "(porte)", "(crimes)", mantendo posições
    const segs = []; RE_ARTS.lastIndex = 0; let m;
    while ((m = RE_ARTS.exec(semPar))){
      // "art. 9, 1, a" (no singular): o número depois da vírgula é item ou parágrafo (tratados) e "art. 285, 22 incisos" é contagem;
      // lista de artigos com vírgula vem como "arts." (28/10/2026)
      const lista = /^arts/i.test(m[0]) ? m[1] : m[1].split(/\s*,\s*/)[0];
      const faixas = lista.split(/\s*(?:,|\be\b)\s*/).map(p => p.trim()).filter(Boolean).map(p => {
        const ab = p.split(/\s+(?:a|ao|até)\s+/); const de = chaveArt(ab[0]), ate = chaveArt(ab[1] || ab[0]);
        return de && ate ? [de, ate] : null;
      }).filter(Boolean);
      if (faixas.length) segs.push({i:m.index, faixas});
    }
    const out = [];
    const add = (id, faixas, h) => { let r = out.find(x => x.lei === id); if (!r){ r = {lei:id, faixas:[], num:h && h.num, municipal:h && h.municipal}; out.push(r); } if (faixas) r.faixas.push(...faixas); else r.inteira = true; };
    segs.forEach(s => {
      const antes = hits.filter(h => h.i < s.i).pop(), depois = hits.find(h => h.i > s.i);
      const h = antes && (!depois || s.i - antes.i <= depois.i - s.i + 40) ? antes : depois || antes;
      if (h) add(h.id, s.faixas, h); else add(null, s.faixas, null);
    });
    hits.forEach(h => { if (!out.some(x => x.lei === h.id)) add(h.id, null, h); });
    // 21/11/2026: no Acordo Ortográfico a fonte do erro diz a Base ("Base V · Das vogais átonas"): a base da questão fica nela
    const bases = [...new Set((txt.match(/\bBase\s+[IVXL]+\b/g) || []).map(b => b.replace(/\s+/, " ")))];
    return out.map(r => Object.assign({lei:r.lei, faixas:r.inteira && !r.faixas.length ? null : r.faixas, num:r.num, municipal:r.municipal}, r.lei === "REF-ACORDO" && bases.length ? {secoes:bases} : {}));
  }
  function ancExplicita(conc, disc, assunto){ const c = ANC[conc] && ANC[conc][disc]; return c && assunto && Object.prototype.hasOwnProperty.call(c, assunto) ? c[assunto] : undefined; }
  // ["LEI-D6949", "Convenção, art. 1", "Convenção, art. 33"]: a faixa pode dizer a parte da lei
  const faixasDe = arr => arr.map(x => Array.isArray(x) ? {lei:x[0], faixas:x[1] ? [[chaveArt(x[1]), chaveArt(x[2] || x[1])]] : null, inc:x[3] || null, parte:x[1] ? parteDe(x[1]) : undefined} : {lei:x.ref, faixas:null, secoes:x.secoes || null});
  const DISC_PADRAO = d => (ANC._disc || {})[d];
  // "Base X" casa com "Base X · ..." e não com "Base XI"; "4." casa com "4.1 Vírus"; "4.1" com "4.1 Vírus"
  const secaoCasa = (rot, s) => rot === s || rot.startsWith(/[ .]$/.test(s) ? s : s + " ");
  // leis "da disciplina" numa prova (para a busca por palavras): as que os assuntos do edital citam
  function leisDaDisc(conc, disc){
    const cfg = CONC[conc] || {}, ids = new Set();
    ((cfg.disc || {})[disc] || []).forEach(a => {
      const ex = ancExplicita(conc, disc, a);
      (Array.isArray(ex) ? faixasDe(ex) : refsDe(a)).forEach(r => { if (r.lei) ids.add(r.lei); });
    });
    return [...ids];
  }
  // Resolve a âncora de um assunto: {modo:"lei", refs} | {modo:"doutrina"} | {modo:"fatos"} | {modo:"livre"} | {modo:"busca", leis, q} | {modo:"falta", motivo}
  async function ancora(conc, disc, assunto, extra){
    await fdLoad();
    const ex = ancExplicita(conc, disc, assunto);
    // a fonte de um erro ("art. 302, III, CPP") é o mais preciso; depois o mapa do edital, o nome do assunto e a regra
    const fonte = String((extra && extra.fonte) || "").split(/\s+—\s+“/)[0];
    let refs = refsDe(fonte).filter(x => x.faixas && x.faixas.length);
    const comParte = (rs, t) => { const pt = parteDe(t); if (pt) rs.forEach(r => { r.parte = pt; }); return rs; };
    comParte(refs, fonte);
    const D = DISC_PADRAO(disc);
    if (!refs.length){
      if (ex === "doutrina") return {modo:"doutrina"};
      if (ex === "fatos") return {modo:"fatos"};
      if (ex === "texto") return {modo:"texto"};
      if (ex === "calculo" || (ex === undefined && D === "calculo")) return {modo:"calculo"};
      refs = Array.isArray(ex) ? faixasDe(ex) : [];
    }
    if (!refs.length && D && D.texto && new RegExp(D.texto, "i").test(assunto || "")) return {modo:"texto"};
    if (!refs.length) for (const t of [fonte, assunto, extra && extra.regra]){ const r = refsDe(t).filter(x => x.lei || x.faixas); if (r.length){ refs = comParte(r, t); break; } }
    // artigo sem lei ("art. 302, III"): usa a lei da disciplina, se ela for uma só
    if (refs.some(r => !r.lei)){ const ls = leisDaDisc(conc, disc); refs = refs.map(r => r.lei ? r : ls.length === 1 ? Object.assign({}, r, {lei:ls[0]}) : null).filter(Boolean); }
    const faltam = refs.filter(r => !leiFicha(r.lei));
    if (refs.length && faltam.length === refs.length){
      // 31/10/2026: "da Lei 11.817/2000", "do Decreto 50.014/2020", "da Constituição do Estado de Pernambuco"
      const nome = LEI_FALTA[faltam[0].lei] || faltam[0].num || faltam[0].lei, art = /^Decreto/i.test(nome) ? "do " : "da ";
      return {modo:"falta", motivo:`A Central ainda não tem o texto oficial ${art}${nome}. Sem o texto da lei, não dá para gerar questão conferida neste assunto.`};
    }
    refs = refs.filter(r => leiFicha(r.lei));
    if (refs.length) return {modo:"lei", refs};
    const qq = [assunto, extra && extra.regra, extra && extra.enunciado].filter(Boolean).join(" ");
    if (D && D.busca){
      const leis = D.busca.filter(leiFicha);
      if (leis.length && nz(qq).length >= 4) return {modo:"busca", leis, q:qq};
      return {modo:"falta", motivo:"Não achei esse assunto nas fontes da Central. Escolha um assunto da lista ou escreva-o de outro jeito."};
    }
    const legal = DISC_LEGAL.test(disc || "");
    if (!legal) return {modo:"livre"};
    const leis = leisDaDisc(conc, disc).filter(leiFicha);
    const q = [assunto, extra && extra.regra, extra && extra.enunciado].filter(Boolean).join(" ");
    if (leis.length && nz(q).length >= 4) return {modo:"busca", leis, q};
    return {modo:"falta", motivo:"Não achei a lei deste assunto entre as da Central. Escreva o assunto com a lei e o artigo (ex.: “art. 302 do CPP”) ou escolha um assunto da lista."};
  }

  // ---------- trecho da lei para a questão ----------
  const REVOG = /^\s*(?:Art\.?\s*[\d.]+\s*[º°o]?(?:-[A-Z]{1,2})?\s*[.:\-–]*\s*|[IVXLC]+\s*[-–—]\s*|§\s*\d+\s*[º°o]?(?:-[A-Z])?\.?\s*|Par[áa]grafo [úu]nico\.?\s*|[a-z]\)\s*)?(?:[(\[]?\s*(?:revogad|vetad)|[(\[]\s*(?:suprimid|declarad[oa] inconstitucional|sem efeito))/i;   // 31/10/2026: "(Suprimida …)" e "(Declarado inconstitucional …)" do Alepe
  function unidade(f, a){
    const all = a[1].map(x => x[0]).filter(t => t && !t.startsWith("› "));
    const ref = f.tipo === "ref", ps = a[1].filter(x => x[0] && !x[0].startsWith("› ")), fora = ps.map(x => +x[3] || 0);   // fora: o STF derrubou (mod_artigo, avHtml); não vira questão
    const vivos = all.filter((t, j) => !REVOG.test(t) && !fora[j]);
    return {lei:f.id, rot:a[0], key:ref ? null : rotKey(a[0]), ref, all, notas:ps.map(x => x[1] || ""), avisos:ps.map(x => x[2] || ""), fora, vivos:ref ? all : vivos};
  }
  function filtraIncisos(u, faixa){
    const [a, b] = faixa.split("-").map(romano); let dentro = false; const sel = [0];
    u.all.forEach((t, i) => {
      if (i === 0) return;
      const m = /^([IVXLC]+)\s*[-–—]/.exec(t);
      if (m){ const r = romano(m[1]); dentro = r >= a && r <= b; }
      else if (/^(§|Par[áa]grafo)/.test(t)) dentro = false;
      if (dentro) sel.push(i);
    });
    return sel;
  }
  async function unidadesDe(anc){
    const us = [];
    for (const r of anc.refs){
      const f = await leiDados(r.lei); if (!f) continue;
      if (f.tipo === "ref"){   // fonte que não é lei: cada seção é uma unidade
        f.arts.forEach(a => {
          if (r.secoes && r.secoes.length && !r.secoes.some(sx => secaoCasa(a[0], sx))) return;
          const u = unidade(f, a); if (u.all.join(" ").length < 40) return;
          us.push(u);
        });
        continue;
      }
      const cand = [];
      f.arts.forEach(a => {
        const k = rotKey(a[0]); if (!k) return;      // só artigos (títulos e preâmbulo ficam fora)
        if (r.faixas && !r.faixas.some(([de, ate]) => naFaixa(k, de, ate))) return;
        const u = unidade(f, a); if (!u.vivos.length || u.vivos.join(" ").length < 40) return;
        if (r.inc) u.sel = filtraIncisos(u, r.inc);
        cand.push(u);
      });
      // com faixa de artigos vale uma parte só: a citada; sem citação, o corpo da lei; se o corpo não tem o artigo, a primeira
      // parte que tem ("art. 9 do Decreto 6.949" é o art. 9 da Convenção, porque o decreto só tem 3 artigos)
      if (r.faixas){ const ps = [...new Set(cand.map(u => u.key.p))], p = ps.includes(r.parte) ? r.parte : ps.includes("") ? "" : ps[0]; us.push(...cand.filter(u => u.key.p === p)); }
      else us.push(...cand);
    }
    return us;
  }
  // busca por palavras: os artigos das leis da disciplina que mais têm as palavras do assunto
  const PARADA = new Set("para pela pelo pelos pelas como deve pode sobre entre quando qualquer outro outra outros outras será serão este esta isso essa esse nesta neste desta deste seus suas sua seu mais menos cada sem com por dos das nos nas aos uma umas uns ser ter que não".split(" "));
  const buscaMemo = new WeakMap();
  async function unidadesBusca(anc){
    const toks = [...new Set(nz(anc.q).split(" ").filter(w => w.length >= 4 && !PARADA.has(w)))];
    if (!toks.length) return [];
    const todas = [], txts = [];
    // 53ª rodada: o texto normalizado de cada lei é preparado uma vez só
    for (const id of anc.leis){ const f = await leiDados(id).catch(() => null); if (!f) continue; let c = buscaMemo.get(f);
      if (!c){ c = []; f.arts.forEach(a => { if (f.tipo === "ref" || /^Art\./i.test(a[0])){ const u = unidade(f, a); if (u.vivos.length && u.vivos.join(" ").length >= 40) c.push([u, " " + nz(u.vivos.join(" ")) + " "]); } }); buscaMemo.set(f, c); }
      c.forEach(([u, t]) => { todas.push(u); txts.push(t); }); }
    const df = toks.map(w => txts.filter(t => t.includes(" " + w)).length);
    const sc = txts.map(t => toks.reduce((s, w, i) => s + (t.includes(" " + w) ? 1 / Math.log(2 + df[i]) : 0), 0));
    const melhor = sc.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).slice(0, 3).filter(([s]) => s > 0);
    const ok = melhor.length && toks.filter(w => txts[melhor[0][1]].includes(" " + w)).length >= Math.min(2, toks.length);
    return ok ? melhor.map(([, i]) => todas[i]) : [];
  }
  const ALVO_TXT = 2600, MAX_ART = 5200;
  // Monta o trecho: alguns artigos seguidos (ou, num artigo enorme como o 5º da CF, o caput e uma janela de incisos)
  async function montarBase(anc, usados){
    let us = anc.modo === "busca" ? await unidadesBusca(anc) : await unidadesDe(anc);
    if (!us.length) return null;
    usados = usados || new Set();
    const livres = us.map((u, i) => i).filter(i => !usados.has(us[i].lei + "|" + us[i].rot));
    const ini = anc.modo === "busca" ? 0 : (livres.length ? livres[Math.floor(Math.random() * livres.length)] : Math.floor(Math.random() * us.length));
    const pegos = []; let tam = 0;
    for (let i = ini; i < us.length && pegos.length < 4 && tam < ALVO_TXT; i++){
      const u = us[i], idx = u.sel || u.all.map((_, j) => j), vivos = u.ref ? idx : idx.filter(j => !REVOG.test(u.all[j]) && !u.fora[j]);
      let sel = vivos;
      const t = vivos.reduce((s, j) => s + u.all[j].length, 0);
      if (t > MAX_ART){   // artigo grande: caput + janela de dispositivos seguidos
        const resto = vivos.filter(j => j !== 0), st = Math.floor(Math.random() * Math.max(1, resto.length - 3));
        sel = [0]; let c = u.all[0].length;
        for (let k = st; k < resto.length && c < 3200; k++){ sel.push(resto[k]); c += u.all[resto[k]].length; }
      }
      if (pegos.length && tam + sel.reduce((s, j) => s + u.all[j].length, 0) > ALVO_TXT * 1.6) break;
      pegos.push({u, sel}); tam += sel.reduce((s, j) => s + u.all[j].length, 0);
      usados.add(u.lei + "|" + u.rot);
      if (anc.modo === "busca" && pegos.length >= 2) break;
    }
    const leis = {};
    for (const p of pegos) if (!leis[p.u.lei]) leis[p.u.lei] = await leiDados(p.u.lei);
    const blocos = Object.keys(leis).map(id => {
      const f = leis[id], nome = leiNomeCurto(f), sig = leiSigla(f), cab = `### ${nome}${nome.includes(sig) ? "" : ` (${sig})`} — ${String(f.fonte || "").split(/\.\s/)[0]}`;
      const corpo = pegos.filter(p => p.u.lei === id).map(p => {
        const linhas = []; let ant = -1;
        p.sel.forEach(j => { if (ant >= 0 && j > ant + 1) linhas.push("(…)"); const n = p.u.notas[j]; linhas.push(p.u.all[j] + (n && /ADI|STF|Vide|suspens|inconstitucional/i.test(n) ? ` [nota da fonte: ${n}]` : "") + (p.u.avisos[j] ? ` [aviso conferido: ${p.u.avisos[j].replace("|", ": ")}]` : "")); ant = j; });
        return (p.u.ref || (p.u.key && p.u.key.p) ? `## ${p.u.rot}\n` : "") + linhas.join("\n");   // parte da lei: o modelo vê "## Convenção, art. 9º"
      }).join("\n\n");
      return cab + "\n" + corpo;
    });
    return {texto:blocos.join("\n\n"), pegos, leis};
  }

  // ---------- conferência da questão contra o texto ----------
  function dispDe(fonte){
    const s = String(fonte || ""), arts = [], re = /art(?:igo)?s?\.?\s*(\d{1,4}(?:\.\d{3})?)\s*[º°o]?(?:-([A-Z]{2})(?![A-Za-zÀ-ú])|\s*-\s*([A-Z](?:-[A-Z])?))?/gi; let m;
    while ((m = re.exec(s))) arts.push({n:+m[1].replace(/\./g, ""), s:(m[2] || m[3]) ? "-" + (m[2] || m[3]).toUpperCase() : "", i:m.index, f:m.index + m[0].length});
    if (!arts.length) return {arts};
    const depois = s.slice(arts[0].f, arts[1] ? arts[1].i : undefined);
    const mp = /§\s*(\d+)\s*[º°o]?(?:\s*-\s*([A-Z]))?/.exec(depois);
    const par = /par[áa]grafo [úu]nico/i.test(depois) ? "unico" : mp ? mp[1] + (mp[2] ? "-" + mp[2] : "") : null;
    const inc = (/(?:inciso\s+|,\s*)([IVXLC]+)(?:\s*-\s*([A-Z]))?(?=[\s,;.)]|$)/.exec(depois) || [])[1] || null;
    const ali = (/[Aa]l[íi]nea\s+["“']?([a-z])\b|(?:^|[\s,])["“']?([a-z])["”']?\)|,\s*[IVXLC]+\s*,\s*["“']?([a-z])["”']?(?=\s*[,;.]|\s+d[oa]s?\b|\s*$)/.exec(depois) || []).slice(1).find(Boolean) || null;
    return {arts, par, inc, ali};
  }
  function existeDisp(u, d){
    const tem = re => u.all.some(t => re.test(t));
    if (d.par === "unico" && !tem(/^Par[áa]grafo [úu]nico/i)) return "o parágrafo único";
    if (d.par && d.par !== "unico"){ const [n, l] = d.par.split("-"); if (!tem(new RegExp(`^§\\s*${n}\\s*[º°o]?${l ? `\\s*-\\s*${l}` : "(?!\\s*-\\s*[A-Z])"}(?![0-9])`))) return `o § ${n}${l ? "-" + l : ""}`; }
    if (d.inc && !tem(new RegExp(`^${d.inc}\\s*[-–—]`))) return `o inciso ${d.inc}`;
    if (d.ali && !tem(new RegExp(`^${d.ali}\\)`))) return `a alínea ${d.ali}`;
    return "";
  }
  // Cada pedaço do trecho tem de estar, palavra por palavra (sem contar acento e pontuação), num mesmo artigo do texto.
  // Pedaço que junta caput e inciso ("quem: III - é perseguido") é aceito se cada parte estiver no artigo.
  function acharEm(u, pd){
    const partes = u.all.map(nz); let pos = 0; const offs = partes.map(t => { const o = pos; pos += t.length + 1; return o; });
    const txt = partes.join(" "), i = txt.indexOf(pd);
    if (i < 0) return null;
    const fim = i + pd.length;
    return offs.map((o, j) => [o, o + partes[j].length, j]).filter(([a, b]) => a < fim && b > i).map(x => x[2]);
  }
  function acharTrecho(base, trecho){
    const brutos = String(trecho || "").split(/\.{3,}|…|\[\s*\.*\s*\]|\(\s*\.{3}\s*\)/).filter(p => nz(p).length >= 12);
    if (!brutos.length) return null;
    let melhor = null;
    for (const p of base.pegos){
      const u = p.u, itens = []; let total = 0, falhou = false;
      for (const b of brutos){
        let r = acharEm(u, nz(b));
        if (!r){
          const sub = b.split(/[:;]\s+|\s(?=[IVXLC]+\s*[-–—]\s)|\s(?=§\s*\d)/).map(nz).filter(x => x.length >= 12);
          if (sub.length > 1 && sub.every(x => acharEm(u, x))) r = [].concat(...sub.map(x => acharEm(u, x)));
        }
        if (!r){ falhou = true; break; }
        itens.push(...r); total += nz(b).length;
      }
      if (!falhou && (!melhor || total > melhor.len)) melhor = {u, itens:[...new Set(itens)], len:total};
    }
    return melhor;
  }
  const RE_COD = /\b(?:NP|IF)-[A-Z]{2,4}-\d{2}\b/;
  function conferirBase(q, base){
    const ach = acharTrecho(base, q.trecho);
    if (!ach) return {ok:false, motivo:base.pegos.some(p => p.u.ref) ? "o trecho copiado não está, palavra por palavra, no texto da fonte" : "o trecho copiado não está, palavra por palavra, no texto da lei"};
    if (ach.u.ref){
      const u = ach.u, f = base.leis[u.lei];
      const cod = (RE_COD.exec(String(q.fonte || "")) || [])[0], codT = ach.itens.map(j => (RE_COD.exec(u.all[j].slice(0, 14)) || [])[0]).find(Boolean);
      if (cod && codT && cod !== codT) return {ok:false, motivo:`a regra citada em "fonte" (${cod}) não é a do trecho (${codT})`};
      const lista = [...new Set(ach.itens)].sort((a, b) => a - b), linhas = []; let ant = -1;
      lista.forEach(j => { if (ant >= 0 && j > ant + 1) linhas.push("(…)"); linhas.push(u.all[j]); ant = j; });
      const regra = f.id === "REF-NORMA" || f.id === "REF-INFO";
      return {ok:true, base:{tipo:regra ? "regra" : "ref", lei:u.lei, art:"", rot:u.rot, busca:clip(u.all[lista[0]], 60).replace(/…$/, ""), disp:codT ? `${codT} (${u.rot})` : `${leiNomeCurto(f)} — ${u.rot}`, linhas, sig:leiNomeCurto(f), nome:leiNomeCurto(f), fonte:String(f.fonte || "").split(/\.\s/)[0], url:f.url || ""}};
    }
    const u = ach.u, f = base.leis[u.lei], d = dispDe(q.fonte);
    if (d.arts.length && !d.arts.some(k => u.key && k.n === u.key.n && k.s === u.key.s)) return {ok:false, motivo:`o artigo citado em "fonte" (art. ${d.arts[0].n}${d.arts[0].s}) não é o do trecho (${artRot(u.rot)})`};
    const pt = temPartes(f) ? parteDe(q.fonte) : undefined;
    if (u.key && pt && pt !== u.key.p) return {ok:false, motivo:`a parte citada em "fonte" (${pt}) não é a do trecho (${artRot(u.rot)})`};
    const outra = leisNoTexto(String(q.fonte || "")).map(h => h.id).filter(id => leiFicha(id));
    if (outra.length && !outra.includes(u.lei)) return {ok:false, motivo:"a lei citada em \"fonte\" não é a do trecho"};
    const falta = d.arts.length ? existeDisp(u, d) : "";
    if (falta) return {ok:false, motivo:`${falta} citado em "fonte" não existe no ${artRot(u.rot)}`};
    // linhas mostradas: caput, as do trecho e as do dispositivo citado
    const idx = new Set([0, ...ach.itens]);
    if (d.inc) u.all.forEach((t, j) => { if (new RegExp(`^${d.inc}\\s*[-–—]`).test(t)) idx.add(j); });
    if (d.par) u.all.forEach((t, j) => { if (d.par === "unico" ? /^Par[áa]grafo [úu]nico/i.test(t) : new RegExp(`^§\\s*${d.par.split("-")[0]}\\s*[º°o]?(?![0-9])`).test(t)) idx.add(j); });
    const lista = [...idx].sort((a, b) => a - b), linhas = []; let ant = -1;
    lista.forEach(j => { if (ant >= 0 && j > ant + 1) linhas.push("(…)"); linhas.push(u.all[j]); ant = j; });
    const art = artRot(u.rot), sig = leiSigla(f);
    let disp = String(q.fonte || "").trim();
    if (!d.arts.length) disp = `${art.replace(/^Art\./, "art.")} do ${sig}`;
    else if (!leisNoTexto(disp).length) disp = disp.replace(/[.;\s]+$/, "") + ` (${sig})`;
    if (d.arts.length && u.key && u.key.p && !pt) disp = disp.replace(/[.;\s]+$/, "") + ` — ${artRot(u.rot)}`;   // "art. 9 do Decreto 6.949/2009" → diz qual parte
    return {ok:true, base:{tipo:"lei", lei:u.lei, art:keyArt(u.key), rot:art, disp, linhas, sig, nome:leiNomeCurto(f), fonte:String(f.fonte || "").split(/\.\s/)[0], url:f.url || ""}};
  }

  // ---------- partes do prompt ----------
  const tiposDe = base => new Set(Object.values(base.leis).map(f => f.tipo === "ref" ? (f.id === "REF-NORMA" || f.id === "REF-INFO" ? "regra" : "ref") : "lei"));
  function fonteFmtDe(base){
    const tipos = tiposDe(base);
    return [tipos.has("lei") ? `nas leis, o dispositivo exato no formato "art. 302, III, do CPP" (artigo e, se houver, parágrafo, inciso e alínea), com a numeração do texto` : "",
      tipos.has("regra") ? `nas regras da base, o código da regra (ex.: "NP-CR-02" ou "IF-HW-01")` : "",
      tipos.has("ref") ? `nas fontes oficiais, o nome da fonte e a seção (as linhas que começam com "##"), ex.: "Ajuda do LibreOffice — Navegar em planilhas"` : ""].filter(Boolean).join("; ");
  }
  function promptBase(base){
    const tipos = tiposDe(base);
    const fonteFmt = fonteFmtDe(base);
    return `\nBASE DA QUESTÃO — texto literal guardado na Central${tipos.has("lei") ? " (lei oficial)" : ""}${tipos.has("ref") ? " (fonte oficial)" : ""}${tipos.has("regra") ? " (base de regras)" : ""}. Use SOMENTE este texto para montar a questão e decidir o gabarito:
<<<
${base.texto}
>>>
Regras da base (obrigatórias):
1. Cobre um ponto que está escrito neste texto. O gabarito tem de sair dele, sem depender de opinião, doutrina, súmula ou julgado. As linhas "(…)" indicam trechos omitidos: não cobre o que não aparece.
2. As alternativas erradas contrariam o texto de forma conferível (troca de prazo, número, tecla, menu, sujeito, regra/exceção, pode/deve, termo absoluto), nunca por gosto.
3. "fonte": ${fonteFmt}. Não cite o que não esteja acima.
4. "trecho": copie do texto acima, palavra por palavra, de 1 a 3 frases (até 350 caracteres) que provam o gabarito. Não resuma, não troque palavras, não junte pedaços de lugares diferentes.
5. Nos comentários, diga o que o texto realmente diz em cada alternativa.${tipos.has("lei") ? `
6. As notas entre colchetes ("nota da fonte") vêm do site oficial (alteração, ADI, suspensão): respeite-as e não cobre dispositivo suspenso ou declarado inconstitucional.` : ""}${tipos.has("regra") ? `
7. Em Português, as frases das alternativas podem ser criadas por você, mas cada uma tem de estar certa ou errada pela regra citada, sem depender de estilo. Não cobre o que a própria regra diz que "a Central não cobra" nem casos em que as duas formas estão corretas como se só uma estivesse.` : ""}${tipos.has("ref") ? `
8. Teclas, menus, comandos e nomes de funções exatamente como estão no texto. Escreva o enunciado em português do Brasil, mesmo que a fonte use termos de Portugal (ecrã, ficheiro).` : ""}
9. Deixe "aviso" vazio.`;
  }
  const PROMPT_TEXTO = `\nINTERPRETAÇÃO CONFERIDA NO TEXTO: escreva um texto-base ORIGINAL (de 8 a 16 linhas) e faça a questão sobre ele. A resposta correta tem de estar escrita no texto ou decorrer dele com segurança; as erradas extrapolam (vão além do texto), reduzem (ficam aquém) ou contradizem o texto (NP-TT-03). Em "trecho", copie do SEU texto-base, palavra por palavra, de 1 a 2 frases que comprovam a resposta correta. Em "fonte", escreva "texto-base". Deixe "aviso" vazio.`;
  const PROMPT_FATOS = `\nCONFERÊNCIA NOS FATOS: use só o que está nos resumos dos fatos acima. Em "trecho", copie do resumo, palavra por palavra, a frase que comprova o gabarito; em "fonte", a fonte desse fato. Deixe "aviso" vazio.`;
  const PROMPT_DOUTRINA = `\nEste assunto é de DOUTRINA (não há artigo de lei que o defina). Cobre só o conceito consolidado nos manuais, sem divergência relevante. Não cite número de artigo, súmula nem julgado. Em "fonte" escreva "Doutrina majoritária" e em "trecho" deixe string vazia.`;

  // Prepara a base de uma questão (Treino, simulado, espelho, Socorro): devolve {modo, base?, motivo?, assunto?}
  async function prepararBase(conc, disc, assunto, extra, usados){
    try { return await prepararBase0(conc, disc, assunto, extra, usados); }
    catch(e){ if (e && e.code === "cancelled") throw e; return DISC_LEGAL.test(disc || "") || refsDe(assunto).length ? {modo:"falta", motivo:"Não deu para carregar o texto das leis agora. Recarregue a página e tente de novo."} : {modo:"livre"}; }
  }
  async function prepararBase0(conc, disc, assunto, extra, usados){
    let a = assunto;
    const D = DISC_PADRAO(disc);
    if (!a && D !== "calculo" && (DISC_LEGAL.test(disc || "") || D || (ANC[conc] || {})[disc])){ const l = ((CONC[conc] || {}).disc || {})[disc] || []; if (l.length) a = l[Math.floor(Math.random() * l.length)]; }
    const anc = await ancora(conc, disc, a, extra);
    if (anc.modo === "lei" || anc.modo === "busca"){
      const base = await montarBase(anc, usados);
      if (base) return {modo:"lei", base, assunto:a};
      if (anc.modo === "busca") return {modo:"falta", motivo:"Não achei esse assunto no texto das fontes da Central. Escolha um assunto da lista ou escreva com a lei e o artigo (ex.: “art. 302 do CPP”).", assunto:a};
      return {modo:"falta", motivo:"Os artigos deste assunto estão todos revogados ou vetados no texto oficial.", assunto:a};
    }
    if (anc.modo === "texto"){   // interpretação: a regra NP-TT-03 vai junto como base de método
      const f = await leiDados("REF-NORMA").catch(() => null), sec = f && f.arts.find(x => /Funções da linguagem/.test(x[0]));
      const r = sec && sec[1].map(x => x[0]).find(t => t.startsWith("NP-TT-03"));
      return {modo:"texto", regra:r || "", assunto:a};
    }
    return Object.assign({assunto:a}, anc);
  }
  // quantas revisões independentes: 1 quando a página já conferiu de forma objetiva (lei, fonte oficial, conta, lógica);
  // 2 quando o gabarito depende de aplicar uma regra de língua, de interpretar o texto ou de doutrina
  // 22/10/2026 (pedido dele: o gerador gastava limite demais): uma revisão só, em qualquer modo. Com duas, o 2º revisor (instruído a
  // procurar defeito) derrubava a maioria das questões de Português, e cada questão chegava a 9 chamadas antes de dar erro.
  const nRevisoes = () => 1;
  // 20/11/2026 (pedido dele: cada questão gastava limite demais): quando a questão está boa e só a citação falha (o trecho não está
  // palavra por palavra no texto), uma chamada curta, no nível padrão, pede só "fonte" e "trecho", em vez de escrever a questão inteira
  // de novo. A conferência automática e a revisão independente continuam as mesmas.
  async function repararCitacao(q, onde, fmt, motivo, opts){
    const L = Object.keys(q.alternativas || {});
    const p = `Uma questão de concurso foi feita a partir do TEXTO abaixo, mas a citação que prova o gabarito não passou na conferência automática: ${motivo}.
Sua tarefa é só achar a citação certa. Copie do TEXTO, palavra por palavra (sem resumir, sem trocar palavras, sem juntar pedaços de lugares diferentes), de 1 a 3 frases seguidas (até 350 caracteres) que provam que a alternativa ${q.gabarito} é a correta.${fmt ? ` Em "fonte": ${fmt}.` : ""}
Se nenhum trecho do TEXTO provar a alternativa ${q.gabarito}, responda {"fonte":"","trecho":""}.

QUESTÃO:
${q.texto_base && q.texto_base !== onde ? q.texto_base + "\n" : ""}${q.enunciado}
${L.map(l => `${l}) ${q.alternativas[l]}`).join("\n")}
Gabarito: ${q.gabarito}

TEXTO:
<<<
${onde}
>>>

Responda somente com JSON: {"fonte":"...","trecho":"..."}`;
    try {
      const r = await sample.json(p, {modelTier:"quick", cache:false, signal:opts && opts.signal});   // 21/11/2026: só acha a citação (nível rápido)
      return r && nz(r.trecho).length >= 15 ? {fonte:String(r.fonte || ""), trecho:String(r.trecho)} : null;
    } catch(e){ if (e && e.code === "cancelled") throw e; return null; }
  }
  const blocoDe = prep => prep.modo === "lei" ? promptBase(prep.base) : prep.modo === "texto" ? PROMPT_TEXTO + (prep.regra ? `\nRegra: ${prep.regra}` : "") : prep.modo === "calculo" ? VQ.prompt : prep.modo === "doutrina" ? PROMPT_DOUTRINA : prep.modo === "fatos" ? PROMPT_FATOS : "";
  // 1) conferência automática, feita pela página (citação errada: conserto curto antes de descartar a questão)
  async function conferirAuto(q, prep, ctx, opts){
    let base = null, prova = "", textoProva = "";
    if (prep.modo === "lei"){
      let c = conferirBase(q || {}, prep.base);
      if (!c.ok){
        const r = await repararCitacao(q, prep.base.texto, fonteFmtDe(prep.base), c.motivo, opts);
        const q2 = r && Object.assign({}, q, r), c2 = q2 && conferirBase(q2, prep.base);
        if (c2 && c2.ok){ q = q2; c = c2; }
      }
      if (!c.ok) return {motivo:c.motivo};
      base = c.base;
    }
    else if (prep.modo === "calculo"){ const c = VQ.verificar(q); if (!c.ok) return {motivo:c.motivo}; prova = c.prova; }
    else if (prep.modo === "texto" || prep.modo === "fatos"){
      const onde = prep.modo === "texto" ? q.texto_base : (ctx.textoFatos ? ctx.textoFatos() : "");
      const achou = tr => nz(tr).length >= 15 && nz(onde).includes(nz(tr));
      if (!achou(q.trecho)){
        const m = prep.modo === "texto" ? "o trecho que comprova a resposta não está, palavra por palavra, no texto-base" : "o trecho que comprova a resposta não está, palavra por palavra, nos resumos dos fatos";
        const r = nz(onde).length >= 15 ? await repararCitacao(q, String(onde), prep.modo === "fatos" ? "a fonte desse fato, como está nos resumos" : "", m, opts) : null;
        if (r && achou(r.trecho)) q = Object.assign({}, q, prep.modo === "fatos" ? r : {trecho:r.trecho});
        else return {motivo:m};
      }
      textoProva = String(q.trecho).trim();
    }
    return {q, base, prova, textoProva};
  }
  // revisão de lei seca com o artigo no prompt: um nível abaixo do seletor (Rigorosa → padrão), pedido da auditoria v118 (21/11/2026)
  const tierRev = (prep, tier) => prep && prep.modo === "lei" && (tier || "complex") === "complex" ? "default" : tier;
  // Gera com conferência: até 2 tentativas; a que não passa na conferência automática ou numa revisão é descartada
  async function gerarConferida(fazPrompt, prep, opts, valida, ctx){
    ctx = ctx || {};
    let motivo = "";
    for (let t = 0; t < 2; t++){      // 22/10/2026: 2 tentativas (eram 3)
      const bloco = blocoDe(prep) + (motivo ? `\nATENÇÃO: a tentativa anterior foi descartada porque ${motivo}. Corrija isso nesta questão.` : "");
      let q = await sample.json(fazPrompt(bloco), opts);
      const v = valida(q);
      if (v && v.erro) throw v.erro;
      const a = await conferirAuto(q, prep, ctx, opts);
      if (a.motivo){ motivo = a.motivo; continue; }
      q = a.q;
      // 2) revisões independentes (outra resolução, do zero, sem ver o gabarito)
      const n = nRevisoes(prep, a.base), checks = [];
      const qq = Object.assign({}, q, {ctxLei:prep.modo === "lei" ? prep.base.texto : "", ctx:ctx.textoFatos ? ctx.textoFatos() : (q.ctx || "")});
      let falhou = "";
      for (let k = 1; k <= n && !falhou; k++){
        const c = await indepCheck(qq, ctx.banca || "", ctx.disc || "", k, tierRev(prep, ctx.tier));
        checks.push(c);
        if (c.gabarito !== q.gabarito) falhou = `a revisão independente ${k} ${c.gabarito ? "chegou à letra " + c.gabarito : "achou a questão sem resposta única"} (${clip(c.justificativa, 220)})`;
      }
      if (falhou){ motivo = falhou; continue; }
      return {q, base:a.base, prova:a.prova, textoProva:a.textoProva, check:checks[checks.length - 1], checks:checks.length, doutrina:prep.modo === "doutrina"};
    }
    throw {code:"sem_base", motivo:`${GERR.sem_base} Motivo da última: ${motivo}.`};
  }
  // 21/11/2026 (auditoria v118, economia de limite): LOTE. Uma chamada escreve até 5 questões (instruções da banca uma vez só) e
  // uma chamada resolve as que passaram na conferência automática, do zero, sem ver o gabarito. A que falhar volta como null e
  // sai depois pelo caminho normal (gerarConferida), então o rigor por questão é o mesmo.
  async function gerarLote(itens, fazPrompt, opts, ctxDe, revisar){
    const res = await sample.json(fazPrompt(itens.map(it => blocoDe(it.prep))), opts);
    const arr = Array.isArray(res) ? res : res && Array.isArray(res.questoes) ? res.questoes : null;
    if (!arr) throw {code:"invalid_json"};
    const ok = [];
    for (let i = 0; i < itens.length; i++){
      const it = itens[i], q = arr[i];
      if (!q || it.ruim(q)) continue;
      const a = await conferirAuto(q, it.prep, ctxDe(it), opts).catch(e => { if (e && e.code === "cancelled") throw e; return {motivo:"erro"}; });
      if (a.motivo) continue;
      ok.push({i, a, qq:Object.assign({}, a.q, {disc:it.slot ? it.slot.disc : "", ctxLei:it.prep.modo === "lei" ? it.prep.base.texto : "", ctx:(ctxDe(it).textoFatos || (() => ""))()})});
    }
    const out = itens.map(() => null);
    if (!ok.length) return out;
    const gabs = await revisar(ok.map(o => o.qq), ok.some(o => itens[o.i].prep.modo !== "lei"));
    ok.forEach((o, k) => {
      const c = gabs[k]; if (!c || c.gabarito !== o.a.q.gabarito) return;
      const prep = itens[o.i].prep;
      out[o.i] = {q:o.a.q, base:o.a.base, prova:o.a.prova, textoProva:o.a.textoProva, check:c, checks:1, doutrina:prep.modo === "doutrina"};
    });
    return out;
  }
  function baseHtml(q){
    let h = "";
    if (q.est) return ebComentario(q.est, q.picked !== q.gabarito);   // v697: questão da aula do Estratégia
    if (q.banco) return `<div class="lbase"><div class="lb-h"><b>Questão pronta da Central</b><span>ficha ${esc(q.fichaBanco || "")}</span></div><p class="hint" style="margin:0">Feita junto com a ficha, com o comentário acima. <button type="button" class="lnk" data-ficha="${esc(q.fichaBanco || "")}">Abrir a ficha</button></p></div>`;
    if (q.base){
      const b = q.base, tit = b.tipo === "lei" ? "Base legal conferida" : b.tipo === "regra" ? "Regra da base conferida" : "Fonte oficial conferida";
      const botao = b.tipo === "lei" ? `<button type="button" class="lnk" data-leiver="${esc(b.lei + "|" + b.art)}">Abrir o ${esc(artNome(b.rot))} na lei seca</button>` : `<button type="button" class="lnk" data-leiver="${esc(b.lei + "|txt:" + (b.busca || ""))}">Abrir na fonte</button>${b.url ? ` · <a class="lnk" href="${esc(b.url)}" target="_blank" rel="noopener">página oficial ↗</a>` : ""}`;
      h += `<div class="lbase"><div class="lb-h"><b>${tit}</b><span>${esc(b.disp)}</span></div><blockquote>${b.linhas.map(l => `<p>${esc(l)}</p>`).join("")}</blockquote><div class="hint">Trecho achado palavra por palavra ${b.tipo === "regra" ? "na base de regras da Central" : "no texto oficial"}: ${esc(b.nome)} (${esc(b.fonte)}). ${botao}</div></div>`;
    } else if (q.prova) h += `<div class="lbase"><div class="lb-h"><b>Conferida pela página</b></div><p class="hint" style="margin:0">${esc(q.prova)}</p></div>`;
    else if (q.textoProva) h += `<div class="lbase"><div class="lb-h"><b>Comprovação no texto</b></div><blockquote><p>${esc(q.textoProva)}</p></blockquote><div class="hint">Trecho achado palavra por palavra no texto da questão.</div></div>`;
    else if (q.doutrina) h += `<div class="hint">Assunto de doutrina: não há artigo de lei para conferir.${q.fonte ? " Base: " + esc(q.fonte) + "." : ""}</div>`;
    else if (q.fonte) h += `<div class="hint">Base: ${esc(q.fonte)}</div>`;
    if (q.checks) h += `<div class="hint">${q.checks > 1 ? `${q.checks} revisões independentes` : "Uma revisão independente"} resolveu a questão do zero e chegou ao mesmo gabarito.</div>`;
    return h;
  }
  const baseChip = q => q.base ? `<span class="chip done">${q.base.tipo === "lei" ? "lei seca conferida" : q.base.tipo === "regra" ? "regra conferida" : "fonte oficial conferida"}</span>` : q.prova ? `<span class="chip done">${/Tabela|arranjos|combinações/.test(q.prova) ? "lógica conferida" : "conta conferida"}</span>` : q.textoProva ? `<span class="chip done">comprovada no texto</span>` : q.doutrina ? `<span class="chip">doutrina</span>` : "";
  const baseCtx = q => q.ctxLei ? `\n\nBase (texto literal guardado na Central). Julgue com base neste texto; se ele não resolver a questão, responda ANULAR:\n<<<\n${q.ctxLei}\n>>>` : "";
  const baseFonte = q => q.base ? `${q.base.disp} — “${clip(q.base.linhas.filter(l => l !== "(…)").join(" "), 420)}”` : q.prova ? `${q.fonte ? q.fonte + " — " : ""}${q.prova}` : q.textoProva ? `Texto-base — “${clip(q.textoProva, 300)}”` : (q.fonte || "");
  // questão que passou pela conferência (as antigas, guardadas antes de 21/10/2026, não têm estes campos)
  const conferida = q => !!(q && (q.base || q.prova || q.textoProva || q.checks));
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-leiver]"); if (!b) return;
    const [id, art] = b.dataset.leiver.split("|");
    abrirLeiArt(id, art);
  });
  if (window.__SEED) window.__lei = {refsDe, ancora, prepararBase, conferirBase, unidadesDe, gerarLote};   // só no teste (dev/harness)
