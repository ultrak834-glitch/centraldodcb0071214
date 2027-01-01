  // ---------- 25/12/2026 (v447): Regras de 1 linha. Dentro do Mapa da lei, o comentário curto das questões vira a regra de cada artigo, com as palavras-chave cobertas ----------
  // Os comentários escrevem em MAIÚSCULAS o que a banca troca: é isso que fica coberto. Tentar lembrar, tocar, conferir e dizer se lembrou.
  // est.ul guarda só o que NÃO foi lembrado ("lei|artigo|nº" → dia); lembrou depois, sai da lista. O botão do topo treina as questões dessas regras.
  const UL_SIGLA = /^(STF|STJ|CPC|CPP|CF|CP|LC|RI|MP|OAB|TJSP|TJ|SP|CNJ|CPF|CNPJ|RG|PDF|SAJ|DJE|DEPRE|RPV|BNMP|TRF|TRT|TRE|CPI|PAD|IPTU|SAJ\/PG|FGTS|INSS|CTPS|ADI|HC|MS|RE|ICP|II|III|IV|VI|VII|VIII|IX|XI|XII|XIII|XIV|XV|XVI|XVII|XVIII|XIX|XX|XXI)$/;
  const UL_RE = /(?<![\wÀ-ú])[A-ZÀ-Ú]{2,}(?:[-/][A-ZÀ-Ú]{2,})*(?:[ ,]{1,2}(?:[A-ZÀ-Ú] )?[A-ZÀ-Ú]{2,}(?:-[A-ZÀ-Ú]{2,})*)*(?![\wà-ú])/g;
  const ulCaixa = s => [...s.matchAll(UL_RE)].filter(m => m[0].split(/[ ,]+/).some(w => !UL_SIGLA.test(w)));
  function ulChaves(s){   // [início, fim] do que fica coberto: palavras em maiúsculas e prazos ("30 DIAS", "5 dias"), juntando o que encosta
    const f = [...ulCaixa(s), ...s.matchAll(QP_RE)].map(m => [m.index, m.index + m[0].length]).sort((a, b) => a[0] - b[0]), out = [];
    f.forEach(([a, b]) => { const u = out[out.length - 1]; if (u && a <= u[1] + 1) u[1] = Math.max(u[1], b); else out.push([a, b]); }); return out;
  }
  const ulDeixa = q => { const e = q.tx ? "" : String(q.e || "").replace(/(^|[.!] )(?:De acordo com|Segundo|Nos termos d[aeo]|Conforme|Pel[ao]|À luz d[aeo])[^,]{0,110}, (.)/, (_, a, c) => a + c.toUpperCase()).trim(); return e.length <= 170 && !/^Assinale.*(?:norma-padr[ãa]o|sentido da frase|de acordo com|adequad)/i.test(e) && !/:$/.test(e) && !/correta|incorret/i.test(e) ? e.replace(/[,;]$/, "") + (/[.?!]$/.test(e) ? "" : "…") : ""; };   // o enunciado curto serve de deixa
  // Português, Informática, RLM e Matemática: mesma tela, por assunto (o código "as" da questão pronta), sem as questões presas a um texto
  const UL_DISC = [["LP", "Língua Portuguesa", ["int", "sig", "sin", "fig", "coe", "cls", "vb", "sx", "con", "reg", "cra", "col", "pon"]], ["TI", "Informática", ["win", "word", "w2", "xl", "x2", "net", "od", "teams"]], ["RLM", "Raciocínio Lógico e Matemática", ["est", "arg", "dia", "seq", "rel", "mn", "mp", "mj", "mm", "me", "mt", "mg", "ms"]]];
  function ulTemas(){
    const D = Object.keys(EDITAL[alvo()] || {}).join("|"), out = []; UL_DISC.forEach(([g, d, as]) => { if (!(g === "LP" ? /portugu/i : g === "TI" ? /inform/i : /racioc|matem/i).test(D)) return;
      as.forEach(a => { const qs = FD.questoes.filter(q => q.g === g && q.as === a && vivo(q) && !q.tx); if (qs.length) out.push({id:`as|${a}`, d, a:BANCO_AS[a] || a, lei:"as:" + a, qs}); }); }); return out;
  }
  // 25/12 (v449): lote do dia: 12 regras tiradas dos erros abertos (a questão irmã de cada erro diz a regra) e das que não lembrou em outro dia
  let ulLoteC = null, ulLoteN = 0;
  function ulLote(){
    if (ulLoteC && ulLoteC.dia === today() && ulLoteC.n === ulLoteN && ulLoteC.fd === FD) return ulLoteC.x;
    const de = new Map(), ids = new Map(), qi = new Map(FD.questoes.map(q => [q.id, q])); [...ulTemas(), ...mlTrechos()].forEach(t => ulArtigos(t).forEach(a => a.rs.forEach(r => { if (de.has(r.q.id)) return; const o = Object.assign({}, r, {f:t.qs ? t.a : String(r.q.c).split(":")[0]}); de.set(r.q.id, o); ids.set(r.id, o); })));
    const reg = q => { if (de.has(q.id)) return de.get(q.id); const s = ulRegra(q), o = s ? {id:`lote||${q.id}`, s, d:ulDeixa(q), q, f:/^(LP|TI|RLM)$/.test(q.g) ? BANCO_AS[q.as] || "" : String(q.c).split(":")[0]} : null; de.set(q.id, o); return o; };   // regra que ficou fora da lista por ser parecida com outra: aqui ela serve
    const nao = Object.entries(est.ul || {}).filter(([, d]) => d < today()).sort((a, b) => a[1] < b[1] ? -1 : 1).map(([k]) => ids.get(k) || (qi.has(k.split("|").pop()) && reg(qi.get(k.split("|").pop())))).filter(Boolean), cand = [], porD = new Map(), vis = new Set();
    const fila = [...new Set([...queue(), ...items.filter(i => !i.dominada && !errArq(i))])].filter(i => !/atualidades/i.test(i.disciplina || ""));
    fila.forEach(i => { const l = DISC_LEGAL.test(i.disciplina || "") ? irmaLista(i) : irmaTema(i), o = l.map(z => reg(z.q)).find(r => r && !vis.has(r.id)); if (o){ vis.add(o.id); cand.push(o); (porD.get(i.disciplina) || porD.set(i.disciplina, []).get(i.disciplina)).push(o); } });
    cand.length = 0; for (let k = 0, mais = true; mais; k++){ mais = false; porD.forEach(v => { if (v[k]){ cand.push(v[k]); mais = true; } }); }   // intercala as disciplinas
    const pos = cand.length > 12 ? (Math.floor(Date.parse(today()) / 864e5) + ulLoteN) * 12 % cand.length : 0, L = [...new Map([...nao.slice(0, 4), ...cand.slice(pos), ...cand.slice(0, pos)].map(r => [r.id, r])).values()].slice(0, 12);
    const x = L.length >= 5 ? {id:"@lote", lote:true, d:"", a:`${L.length} regras dos seus erros`, lei:"", qs:[], mais:cand.length > 24, arts:L.map((r, i) => ({art:String(i + 1), rs:[r]}))} : null;
    ulLoteC = {dia:today(), n:ulLoteN, fd:FD, x}; return x;
  }
  const ulAcha = id => id === "@lote" ? ulLote() : mlTrechos(true).find(t => t.id === id) || ulTemas().find(t => t.id === id);
  // fora da lei, só entra o que vale para outra questão: nada de conta com os números dela nem de nome de personagem
  const ulGeral = (q, c) => c.length >= 45 && !/\d ?(?:[×+÷*/−=<>]|[-–] )=? ?\(?\d|\bx\b/.test(c) && !(q.g === "RLM" && (c.match(/\d+/g) || []).length > 2) && !(c.slice(1).match(/(?<![.:?!“] )(?<!^)\b[A-ZÀ-Ú][a-zà-ú]{2,}/g) || []).some(w => String(q.e).includes(w) && !/^(Word|Excel|Windows|Outlook|Teams|Google|Chrome|Edge|OneDrive|Ctrl|Shift|Alt|Tab|Enter|Explorador|Bahia)$/.test(w));
  function ulRegra(q){   // a parte depois da citação; sem palavra em maiúsculas ou longa demais, não serve
    const c = String(q.c || ""), m = /^[^:]{0,110}\bart[^:]{0,60}: /i.exec(c) || (/^(LP|TI|RLM)$/.test(q.g) ? [""] : null); if (!m || (m[0] === "" && !ulGeral(q, c)) || /^incorreta|\bas (?:outras|demais)\b|nas outras|\b[A-E] (?:contraria|ignora|inverte)|; [B-E] (?:nega|é a |seria)/i.test(c)) return "";
    const s = c.slice(m[0].length).replace(/^./, x => x.toUpperCase()), k = ulChaves(s), n = k.reduce((t, x) => t + x[1] - x[0], 0);
    return s.length <= 190 && !/^[^(]*\)|\([^)]*$/.test(s) && ulCaixa(s).length && n < s.length * .62 ? s : "";
  }
  const ulPal = s => new Set((s.toLowerCase().match(/[a-zà-ú\d]{4,}/g) || []));
  let ulC = null; const ulArtigos = x => { if (x.arts) return x.arts; if (!ulC || ulC.fd !== FD){ ulC = new Map(); ulC.fd = FD; } return ulC.get(x.id) || ulC.set(x.id, ulMonta(x)).get(x.id); };
  function ulMonta(x){
    if (x.qs){ const v = []; x.qs.map(q => ({q, s:ulRegra(q)})).filter(o => o.s).forEach(o => { const p = ulPal(o.s); if (v.some(r => { let n = 0; p.forEach(w => r.p.has(w) && n++); return n >= Math.min(p.size, r.p.size) * .6; })) return; v.push(Object.assign(o, {p})); }); return v.map((r, i) => ({art:String(i + 1), rs:[{id:`${x.lei}||${r.q.id}`, s:r.s, d:ulDeixa(r.q), q:r.q}]})); }
      // [{k, art, rs:[{id, s, q}]}] na ordem da lei; no máximo 3 regras por artigo (na CF, por inciso ou parágrafo), sem repetir a mesma ideia
    const l = mlQuestoes().get(x.lei) || new Map(), usada = new Set(), out = [];
    [...l.keys()].filter(k => mlTem(x, mlK(k))).sort((a, b) => cmpK(mlK(a), mlK(b))).forEach(k => {
      const rs = []; l.get(k).map(q => ({q, s:usada.has(q.id) ? "" : ulRegra(q)})).filter(o => o.s).sort((a, b) => a.s.length - b.s.length).reverse().forEach(o => {
        const i = x.lei === "LEI-CF" ? (/(?:§ ?\d+|(?<![\wÀ-ú])[IVXL]+(?![\wÀ-ú]))/.exec(o.q.c) || [""])[0] : ""; if (rs.filter(r => r.i === i).length >= 3) return; o.i = i; const p = ulPal(o.s); if (rs.some(r => { let n = 0; p.forEach(w => r.p.has(w) && n++); return n >= Math.min(p.size, r.p.size) * .45; })) return; rs.push(Object.assign(o, {p})); usada.add(o.q.id); });
      if (rs.length) out.push({art:k, rs:rs.map(r => ({id:`${x.lei}|${k}|${r.q.id}`, s:r.s, d:ulDeixa(r.q), q:r.q}))});
    }); return out;
  }
  const ulPinta = (s, f) => { let h = "", i = 0; ulChaves(s).forEach(([a, b]) => { h += esc(s.slice(i, a)) + f(s.slice(a, b)); i = b; }); return h + esc(s.slice(i)); };
  const ulTapa = s => ulPinta(s, t => `<i class="qp-x">${"&nbsp;".repeat(Math.min(16, Math.max(5, Math.round(t.length * 1.3))))}</i>`), ulMostra = s => ulPinta(s, t => `<b>${esc(t)}</b>`);
  const ulNao = x => { const l = est.ul || {}; return ulArtigos(x).flatMap(a => a.rs).filter(r => l[r.id]); };
  const ulModo = x => { if (x.qs) return ""; const n = ulArtigos(x).reduce((t, a) => t + a.rs.length, 0); return n < 3 ? "" : `<div class="chips" role="group" aria-label="Modo"><button type="button" class="chip${folha.modo ? "" : " on"}" data-ul-modo="" aria-pressed="${!folha.modo}">Artigos</button><button type="button" class="chip${folha.modo ? " on" : ""}" data-ul-modo="regras" aria-pressed="${!!folha.modo}">Regras de 1 linha · ${n}</button></div>`; };
  let ulTreino = null;   // regras do último treino: a que foi acertada sai da lista das não lembradas
  function ulBaixa(){ if (!ulTreino) return; let n = 0; ulTreino.forEach(r => { if (est.ul && est.ul[r.id] && est.qa[r.q.id] && est.qa[r.q.id][0] === r.q.gab && est.qa[r.q.id][1] === today()){ delete est.ul[r.id]; n++; } }); ulTreino = null; if (n && !readOnly) estSalvar(); }
  function ulRender(x, b){
    ulBaixa(); const p = folha, v = p.ulV ||= new Map(), A = ulArtigos(x), no = ulNao(x), so = p.ulSo && no.length, L = so ? A.map(a => Object.assign({}, a, {rs:a.rs.filter(r => (est.ul || {})[r.id] || v.has(r.id))})).filter(a => a.rs.length) : A;
    const vistas = [...v.values()].filter(Boolean).length, sim = [...v.values()].filter(z => z === "s").length;
    const lin = r => { const e = v.get(r.id), ab = v.has(r.id) || p.ulTudo; return `<li>${r.f ? `<small class="ul-f">${esc(r.f)}</small>` : ""}${r.d ? `<p class="ul-d">${esc(r.d)}</p>` : ""}${ab ? `<p class="ul-r">${ulMostra(r.s)}</p><span class="ul-b">${e ? `<small class="${e === "s" ? "ul-s" : "ul-n"}">${e === "s" ? "✓ lembrou" : "✗ não lembrou"}</small>` : p.ulTudo ? "" : `<button type="button" class="btn sm" data-ul-j="s" data-ul-id="${esc(r.id)}">Lembrei</button><button type="button" class="btn sm" data-ul-j="n" data-ul-id="${esc(r.id)}">Não lembrei</button>`}</span>` : `<button type="button" class="ul-r ul-t" data-ul-ver="${esc(r.id)}" aria-label="Mostrar as palavras cobertas">${ulTapa(r.s)}</button>`}</li>`; };
    b.innerHTML = `<div class="ml"><button type="button" class="lnk" data-ml-t="">← Todos os assuntos</button><h3>${esc(x.a)}</h3>${ulModo(x)}
      <p class="hint">${vistas ? `${vistas} conferida${vistas > 1 ? "s" : ""}, ${sim} de cabeça.` : "O que a banca troca está coberto. Tente lembrar e toque para conferir."}</p>
      <div class="row">${no.length ? `<button type="button" class="btn primary" data-ul-q>Treinar ${no.length > 1 ? `as ${Math.min(15, no.length)} que não lembrei` : "a que não lembrei"}</button><button type="button" class="btn" data-ul-so aria-pressed="${!!so}">${so ? "Ver todas" : "Só as que não lembrei"}</button>` : ""}<button type="button" class="btn ghost" data-ul-tudo aria-pressed="${!!p.ulTudo}">${p.ulTudo ? "Cobrir de novo" : "Ler sem cobrir"}</button>${x.mais ? `<button type="button" class="btn ghost" data-ul-mais>Outras 12</button>` : ""}</div>
      <ol class="ul${x.qs ? " ul-1" : ""}">${L.map(a => `<li>${x.qs ? "" : `<button type="button" class="ul-a" data-ul-art="${esc(a.art)}" aria-label="Abrir o artigo ${esc(a.art)}">${mlK(a.art).n.toLocaleString("pt-BR")}${mlK(a.art).n < 10 ? "º" : ""}${esc(mlK(a.art).s)}</button>`}<ul>${a.rs.map(lin).join("")}</ul></li>`).join("")}</ol></div>`;
  }
  function ulLista(b){   // entrada: assuntos por disciplina, com o que falta lembrar em cima
    const l = Object.keys(est.ul || {}), S = new Map(); [...ulTemas(), ...mlTrechos(true)].forEach(x => { const n = ulArtigos(x).reduce((t, a) => t + a.rs.length, 0); if (n < 3) return; const ids = l.length ? ulNao(x).length : 0; (S.get(x.d) || S.set(x.d, []).get(x.d)).push([x, n, ids]); });
    let tot = 0, nl = 0; S.forEach(v => v.forEach(([, n, k]) => { tot += n; nl += k; }));
    b.innerHTML = `<div class="ml"><p class="cam-t"><b>${tot.toLocaleString("pt-BR")}</b><span>regras de 1 linha, com o que a banca troca coberto.${nl ? ` ${nl} para rever.` : ""}</span></p>${(z => z ? `<button type="button" class="btn primary" data-ml-t="@lote">${esc(z.a)}</button>` : "")(ulLote())}${[...S].map(([d, v]) => `<section data-disc="${esc(d)}"><h4>${esc(d)}</h4>${v.map(([x, n, k]) => `<button type="button" class="ed-a" data-ml-t="${esc(x.id)}"><i class="as-${k ? "fraco" : "novo"}"></i><span><b>${esc(x.a)}</b><small>${n} regras${k ? ` · ${k} para rever` : ""}</small></span></button>`).join("")}</section>`).join("")}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    const p = folha; if (!p || p.tipo !== "mapalei") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset, x = p.id && ulAcha(p.id);
    if (d.mlT != null){ p.ulV = null; p.ulSo = p.ulTudo = false; return; } if (!x) return;
    const refaz = foco => { p.manter = true; folhaRender(); const n = foco && $("sheet-body").querySelector(foco); if (n) n.focus({preventScroll:true}); };
    if (d.ulModo != null){ p.modo = d.ulModo; folhaRender(); return; }
    if (d.ulVer != null){ (p.ulV ||= new Map()).set(d.ulVer, ""); refaz(`[data-ul-j="s"][data-ul-id="${CSS.escape(d.ulVer)}"]`); return; }
    if (d.ulJ){ p.ulV.set(d.ulId, d.ulJ); const l = est.ul ||= {}, tinha = l[d.ulId]; if (d.ulJ === "n") l[d.ulId] = today(); else delete l[d.ulId]; if (!readOnly && (d.ulJ === "n" || tinha)) estSalvar(); const t = [...$("sheet-body").querySelectorAll("[data-ul-ver]")], i = z.getBoundingClientRect().top, px = t.find(n => n.getBoundingClientRect().top > i); refaz(px ? `[data-ul-ver="${CSS.escape(px.dataset.ulVer)}"]` : ""); return; }
    if (d.ulTudo != null){ p.ulTudo = !p.ulTudo; refaz("[data-ul-tudo]"); return; }
    if (d.ulMais != null){ ulLoteN++; p.ulV = null; p.ulSo = p.ulTudo = false; folhaRender(); return; }
    if (d.ulSo != null){ p.ulSo = !p.ulSo; p.ulV = new Map(); folhaRender(); return; }
    if (d.ulArt != null){ p.modo = ""; p.art = d.ulArt; folhaRender(); return; }
    if (d.ulQ != null){ ulTreino = ulNao(x).slice(0, 15); const qs = ulTreino.map(r => r.q.id); if (qs.length) abrirTeste({ids:qs, nome:x.a.split(" — ")[0], volta:{id:p.id, modo:"regras"}}); }
  });
  if (window.__SEED) window.__ul = {ulTemas, ulRegra, ulArtigos, ulLote, ulTapa, ulNao, mlTrechos};   // só no teste
