  // ===== 22/12/2026 (Central 5, 38ª rodada): o artigo na hora do erro =====
  // Lê a citação do erro ("Lei SP 10.261/1968, art. 243, IX") e mostra ali mesmo o texto literal guardado em lei/*.json, com o inciso ou o
  // parágrafo citado em destaque. Artigo comprido: caput + o que foi citado + o que tem as palavras da regra; o resto abre com um toque.
  const ART_MAX = 5;
  // 01/01/2027 (v712): aviso preso ao dispositivo (dev/mudou.py grava em lei/*.json: [texto, nota, "rótulo|aviso", fora]); fora 1 = caiu inteiro, 2 = caiu um trecho
  const avHtml = a => { if (!a) return ""; const [r, t] = String(a).split("|"); return `<p class="av-lei" data-av="${esc(r)}"><b>${esc(r)}</b>${esc(t)}</p>`; }, avFora = n => n ? ` data-fora="${n}"` : "";
  // v725: “o art. 5º, LXII, manda… (o MP aparece no art. 306 do CPP)”: a lei do comentário entre parênteses não é a do artigo principal
  const artFora = t => { const s = t.replace(/\((?=[^()]*\barts?\.\s*\d)[^()]*\)/gi, " "); return s === t ? t : /\barts?\.\s*\d/i.test(s) ? s : t.replace(/\(([^()]*\barts?\.\s*\d[^()]*)\)/gi, ", $1, "); };   // e o artigo que só aparece entre parênteses também conta
  function artCitado(it){
    if (!FD || !it) return null;
    const disc = it.disciplina || it.disc || "", fts = [it.fonte && String(it.fonte).split(/\s+—\s+“/)[0], it.regra, it.assunto, it.explicacao].filter(Boolean).map(t => artFora(String(t).replace(/\bLei (?:Estadual )?SP (?=\d)/g, "Lei ")));
    if (!DISC_LEGAL.test(disc) && !fts.some(t => leisNoTexto(t).length)) return null;
    // a lei pode estar num campo e o artigo em outro ("Art. 243, IX" na regra, "Lei 10.261" no assunto)
    const leis = fts.flatMap(t => refsDe(t).filter(r => r.lei && leiFicha(r.lei)).map(r => r.lei)), ds = DISC_LEGAL.test(disc) ? leisDaDisc(it.concurso || alvo(), disc).filter(leiFicha) : [];
    for (const t of fts){
      const rs = refsDe(t).filter(r => r.faixas && r.faixas.length), r = rs.find(r => r.lei) || rs[0]; if (!r) continue;
      if (r.lei && !leiFicha(r.lei)) return null;   // a lei citada não está na Central: melhor nada do que outra lei
      const lei = r.lei || leis[0] || (ds.length === 1 ? ds[0] : ""), k = r.faixas[0][0]; if (!lei || cmpK(r.faixas[0][0], r.faixas[0][1])) continue;   // faixa larga ("arts. 236 a 239") não aponta o artigo
      return {lei, k, txt:t};
    }
    return null;
  }
  function artMarcas(c){   // incisos, parágrafos e alíneas citados logo depois do número do artigo
    const n = String(c.k.n).replace(/\B(?=(\d{3})+$)/g, "\\.?"), m = new RegExp(`arts?\\.?\\s*${n}\\s*[º°o]?(?:-[A-Z])?((?:\\s*(?:,|e|c\\/c)?\\s*(?:§+\\s*\\d+\\s*[º°o]?|par[áa]grafo [úu]nico|incisos?|inc\\.|[IVXLC]+(?:-[A-Z])?\\b|al[íi]neas?|["“']?[a-z]["”']?\\)?(?=[\\s,.;:)]|$)))*)`, "i").exec(c.txt), s = m ? m[1] : "";
    const m2 = /§§/.test(s) && /§§\s*(\d+)\s*[º°o]?\s*(?:e|,)\s*(\d+)/.exec(c.txt);   // "§§ 13 e 14"
    return {par:(s.match(/§+\s*(\d+)/g) || []).map(x => +x.replace(/\D/g, "")).concat(m2 ? [+m2[2]] : []), un:/[úu]nico/i.test(s), al:(/["“']([a-z])["”']/.exec(s) || /,\s*([a-df-z])\s*(?=[,.:;)]|$)/.exec(s) || [])[1] || "", inc:s.replace(/par[áa]grafo [úu]nico|incisos?|inc\.|al[íi]neas?/gi, " ").match(/\b[IVXLC]+(?:-[A-Z])?\b/g) || []};
  }
  function artHtml(f, c, regra, tudo){
    const a = f.arts.find(([rot]) => { const k = rotKey(rot); return k && !k.p && k.n === c.k.n && (k.s || "") === (c.k.s || ""); }); if (!a) return "";
    const ls = a[1].map(x => x[0]), mk = artMarcas(c), pal = new Set(toks(regra || "")); let par = 0, iP = -1, iI = -1;
    const L = ls.map((t, i) => { const p = /^§\s*(\d+)/.exec(t), pu = /^Par[áa]grafo [úu]nico/i.test(t), inc = /^([IVXLC]+(?:-[A-Z](?=\s*[-–—]))?)(?:\s*[-–—.)]|\s)/.exec(t); if (p) par = +p[1]; else if (pu) par = -1; if (p || pu){ iP = i; iI = -1; } else if (inc) iI = i; const al = /^[a-z]\)/.test(t), pai = al ? (iI >= 0 ? iI : iP) : inc && iP >= 0 ? iP : -1;
      const noPar = mk.par.length ? mk.par.includes(par) : mk.un ? par === -1 : par === 0, hit = inc ? mk.inc.includes(inc[1]) && noPar : p ? mk.par.includes(par) && !mk.inc.length : pu && mk.un && !mk.inc.length;
      const cab = p && mk.par.includes(par) && mk.inc.length > 0; return {t, i, hit, pai, v:i === 0 || hit || cab, n:toks(t).reduce((s, w) => s + pal.has(w), 0)}; });
    const curtoL = L.length <= ART_MAX || tudo, outroPar = (String(regra).match(/§/g) || []).length > mk.par.length;
    const ord = L.slice(ls.length > 1 ? 1 : 0).concat(ls.length > 1 ? [L[0]] : []).sort((x, y) => y.n - x.n), m = ord[0], hs = L.filter(x => x.hit); let av = "";
    const filho = x => { for (let k = x.pai; k >= 0; k = L[k].pai) if (L[k].hit) return true; return false; }, sub = hs.length ? L.filter(filho) : [];   // alíneas do inciso citado e incisos do parágrafo citado
    if (sub.length && !curtoL){ const b = (mk.al && sub.find(x => x.t.startsWith(mk.al + ")"))) || sub.slice().sort((x, y) => y.n - x.n)[0]; if (mk.al && b.t.startsWith(mk.al + ")")) b.n = 9; sub.forEach(x => { if (sub.length <= 4) x.v = true; }); if (b.n >= 2) b.v = b.hit = true; }
    else if (sub.length){ const b = (mk.al && sub.find(x => x.t.startsWith(mk.al + ")"))) || sub.slice().sort((x, y) => y.n - x.n)[0]; if (mk.al && b.t.startsWith(mk.al + ")")) b.n = 9; if (b.n >= 2) b.hit = true; }
    if (!hs.length){ if (m && m.n >= 3) ord.slice(0, 2).filter(x => x.n >= Math.max(3, m.n - 1)).forEach(x => { x.hit = x.v = true; }); }
    else if (!sub.length && m && !m.hit && m.i > 0 && m.n >= 3 && Math.max(...hs.map(x => x.n)) === 0 && !outroPar){ hs.forEach(x => { x.hit = false; }); m.hit = m.v = true; av = `<span class="hint">A anotação cita outro inciso ou parágrafo; o trecho que trata disto é o destacado.</span>`; }
    const exMin = hs.some(x => x.n > 0 && x.hit) ? Math.max(4, ...hs.map(x => x.n)) : 2;   // v725: com o inciso citado já à vista, outro trecho só entra se falar do mesmo tanto
    const curto = L.length <= ART_MAX || tudo; if (!curto) L.filter(x => !x.v).sort((x, y) => y.n - x.n).slice(0, Math.max(0, 3 - L.filter(x => x.v).length)).forEach(x => { if (x.n >= exMin) x.v = true; });
    let h = "", pulou = false; L.forEach(x => { if (!curto && !x.v){ pulou = true; return; } if (pulou){ h += `<p class="art-p">(…)</p>`; pulou = false; } h += `<p${x.hit ? ' class="art-hit"' : ""}${avFora(a[1][x.i][3])}>${esc(x.t)}</p>${avHtml(a[1][x.i][2])}`; }); if (pulou) h += `<p class="art-p">(…)</p>`;
    return h + av + `<div class="row">${curto ? "" : `<button type="button" class="btn ghost sm" data-art-tudo>Artigo inteiro</button>`}<button type="button" class="btn ghost sm" data-lacuna data-lac-ver="">Lacunas</button><button type="button" class="btn ghost sm" data-leiver="${esc(c.lei + "|" + keyArt(Object.assign({p:""}, c.k)))}">Abrir na lei seca</button></div>`;
  }
  let artSeq = 0; const artPed = new Map();
  // gaveta com o artigo; no erro já vem aberta. O texto da lei só é baixado quando a gaveta abre
  function artDoErro(it, abre){
    if (!FD){ const id = "art-e" + ++artSeq; fdLoad().then(() => { const e = $(id); if (e) e.outerHTML = FD ? artDoErro(it, abre) : ""; }, () => {}); return `<div id="${id}"></div>`; }
    try { const c = artCitado(it); if (!c) return ""; const f = leiFicha(c.lei), id = "art-v" + ++artSeq; artPed.set(id, {c, regra:`${it.regra || ""} ${it.gatilho || ""}`}); if (artPed.size > 40) artPed.delete(artPed.keys().next().value);
      if (abre) setTimeout(() => artEnche(id), 0);
      const rv = /\b(STF|Supremo|ADIs?|ADPF|Emenda|EC \d)/.test(`${it.regra || ""} ${it.gatilho || ""} ${it.explicacao || ""}`) ? "" : muAviso(it, c);   // a regra do erro já cita a mudança: não repete
      return `${rv}<details class="art-v" id="${id}"${abre ? " open" : ""}><summary><b>Art. ${c.k.n.toLocaleString("pt-BR")}${c.k.n < 10 ? "º" : ""}${esc(c.k.s || "")}</b><span>${esc(leiSigla(f))}</span></summary><div class="art-c"><span class="hint">Abrindo o texto da lei…</span></div></details>`;
    } catch(_){ return ""; }
  }
  function artEnche(id, tudo){
    const p = artPed.get(id), el = () => document.querySelector(`#${id} .art-c`); if (!p) return;
    leiDados(p.c.lei).then(f => { const e = el(); if (!e) return; const h = f && artHtml(f, p.c, p.regra, tudo); if (h) e.innerHTML = h.replace('data-lac-ver=""', `data-lac-ver="${id}"`) + irmaBtn(p.c, p.regra); else e.closest("details").remove(); }, () => { const e = el(); if (e) e.innerHTML = `<span class="hint">Sem conexão com o texto da lei agora.</span>`; });
  }
  document.addEventListener("toggle", e => { const d = e.target; if (d.classList && d.classList.contains("art-v") && d.open && d.querySelector(".art-c>.hint")) artEnche(d.id); }, true);
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-art-tudo]"); if (b) artEnche(b.closest(".art-v").id, true); });
  if (window.__SEED) window.__art = {artCitado, artHtml, artDoErro, leiDados, items:() => items.filter(i => !errArq(i)), fd:() => fdLoad()};   // só no teste
