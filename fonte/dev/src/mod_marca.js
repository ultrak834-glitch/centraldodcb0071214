  // ---------- 01/01/2027 (v710): a frase que prova ----------
  // Em questão de texto, um toque marca a frase que responde, como a caneta no caderno da prova. Depois da resposta, a Central diz se era ela.
  // Marcas em q.gf (Treino) e reviewing.gf (Revisão, zerado em rsDe). As frases são os .gf do pvTexto; a que decide tem mark.pv-d (explicação, EV ou EVX).
  // est.af["gf.n"] = [9, data, achou e acertou, achou e errou, outra e acertou, outra e errou]. Passo 9 nunca vence.
  const GF_GRAM = /considere (?:as?|os?) |destacad|lacuna|preench|pronome|conjun[çc]|adv[ée]rbi|preposi[çc]|locu[çc]|ora[çc][ãa]o|voz passiva|verbal|verbo|concord[âa]nc|reg[êe]ncia|crase|v[íi]rgula|pontua[çc]|travess|aspas|acentua|ortogr|sin[ôo]nim|ant[ôo]nim|substitu[íi]d|reescrit|sujeito|objeto (?:direto|indireto)|norma-padr|sentido de|sentido figurado|sentido pr[óo]prio|manchete|abreviatura|radical|prefixo|sufixo/i;
  function gfDe(id){   // questão aberta na tela: {o: onde guarda, aberta, certa, en, est: referência da aula}
    if (id === "g-play"){ const r = run, q = r && r.qs[r.idx]; return q && q.enunciado ? {o:q, aberta:r.cfg.mode === "sim" ? !r.finished : !q.picked, certa:q.picked === q.gabarito, en:q.est ? [...document.querySelectorAll("#g-play .eb-st>*")].map(x => x.textContent).join("\n") : q.enunciado, nula:anulada(q) || !q.picked, est:q.est || null} : null; }
    const r = reviewing; if (!r || !r.it) return null; rsDe("review"); const q = r.mode === "espelho" && r.mq ? r.mq : r.it; return {o:r, aberta:!r.revealed, certa:r.picked === q.gabarito, en:(ldParte(q.enunciado, r.it.est && q === r.it) || [0, q.enunciado])[1], nula:!r.picked, est:q === r.it && typeof ebLe === "function" ? ebLe(r.it.est) : null};
  }
  const gfCabe = en => !/[“"]/.test(en || "") && !GF_GRAM.test(en || "");   // pergunta sobre o que o texto diz, e não sobre a forma
  const gfTela = el => el.closest("#review") ? "review" : el.closest("#g-play") ? "g-play" : (Object.entries(ldT).find(([, x]) => x.tx.isConnected && x.tx.offsetParent !== null) || [])[0];
  function gfPinta(id, d){
    const g = d.o.gf || [], tb = document.querySelector(`#${id} .textbase`); document.querySelectorAll(`#${id} .textbase .gf,#ld-top .gf`).forEach(s => s.classList.toggle("on", g.includes(+s.dataset.gf)));
    if (tb){ tb.classList.toggle("gf-a", d.aberta); tb.classList.toggle("gf-h", d.aberta && !g.length && gfCabe(d.en)); }
  }
  // texto que já está na página, em blocos com negrito e itálico: fn(nó de texto, início, fim) devolve os pedaços [início, fim, elemento]
  function gfFatia(p, faz){
    const W = document.createTreeWalker(p, 4), N = []; let k = 0; while (W.nextNode()) N.push([W.currentNode, k, k += W.currentNode.data.length]);
    N.forEach(([t, a, b]) => { const f = document.createDocumentFragment(); let c = a; faz(a, b).forEach(([x, y, el]) => { x = Math.max(x, c); y = Math.min(y, b); if (y <= x) return; if (x > c) f.append(t.data.slice(c - a, x - a)); el.append(t.data.slice(x - a, y - a)); f.append(el); c = y; }); if (c === a) return; if (c < b) f.append(t.data.slice(c - a)); t.replaceWith(f); });
  }
  const gfEl = (tag, cls, n) => { const e = document.createElement(tag); e.className = cls; if (n != null) e.dataset.gf = n; return e; };
  function gfNos(tb){ let n = 0; [...tb.children].forEach(p => { if (p.querySelector("img,table")) return; const F = txFrases(p.textContent); gfFatia(p, (a, b) => F.map(([x, y], i) => [x, y, x < b && y > a ? gfEl("span", "gf", n + i) : null]).filter(z => z[2])); n += F.length; }); }
  // questão das aulas: o comentário do professor cita o texto, e os trechos citados ficam em azul. Só na tela: nada do comentário é gravado.
  async function gfProf(id, tb, d){
    let c; try { c = (await ebDoc(d.est.doc)).find(x => x.id === d.est.id); } catch(_){ return; } if (!c || !tb.isConnected || tb.querySelector(".pv-d")) return;
    const cm = c.c.map(ebTx).join("\n"), ln = cm.split("\n").map(l => pvAs(l.replace(/^[\s–—“”".…-]+|[\s“”".…-]+$/g, ""))).filter(l => l.length >= 30); let n = 0;
    (tb.classList.contains("eb-tx") ? [...tb.children] : [tb]).forEach(p => { const t = p.textContent, bx = pvAs(t); if (bx.length !== t.length || p.querySelector("img,table")) return; const M = pvTrechos(t, {regra:cm}).concat(ln.map(l => [bx.indexOf(l), l.length]).filter(x => x[0] >= 0).map(([i, k]) => [i, i + k, 1])).sort((a, b) => a[0] - b[0]); if (!M.length) return; n += M.length; gfFatia(p, () => M.map(([x, y]) => [x, y, gfEl("mark", "prv-t pv-d")])); });
    if (!n) return; gfPoe(id); const f = $("ld-top"); if (f){ f._tx = null; ldVe(); }
  }
  function gfPoe(id){
    const box = $(id), tb = box && box.querySelector(".textbase"); if (!tb || !tb.querySelector(".gf")) return; const d = gfDe(id); if (!d) return; gfPinta(id, d);
    if (!d.aberta && d.est && !tb._prof){ tb._prof = true; gfProf(id, tb, d); }
    const g = d.o.gf || [], v = box.querySelector(".verdict"); if (d.aberta || d.nula || !v || !g.length || g.length > 3 || box.querySelector(".gf-v")) return;
    const dec = [...tb.querySelectorAll(".gf")].filter(s => s.querySelector(".pv-d")).map(s => +s.dataset.gf); if (!dec.length || !gfCabe(d.en)) return; const ok = g.some(x => dec.includes(x));
    const at = box.querySelector(".rs-v") || (v.parentElement.classList.contains("row") ? v.parentElement : v); at.insertAdjacentHTML("afterend", `<p class="gf-v${ok ? " ok" : ""}">${d.est ? ok ? "O comentário do professor cita a frase que você marcou." : "O comentário do professor cita outro trecho: está em azul no texto." : ok ? d.certa ? "Você marcou a frase que decide." : "A frase que você marcou é a que decide. Releia com calma: a certa diz o mesmo com outras palavras." : dec.length > 1 ? "Quem decide são as frases marcadas em azul no texto." : "A frase que decide era outra: está em azul no texto."}</p>`);
    if (!d.est && !d.o.gfOk && !d.o.rep && !readOnly && estLoaded){ d.o.gfOk = true; const a = ((est.af ||= {})["gf.n"] || [9, "", 0, 0, 0, 0]).slice(); a[1] = today(); a[2 + (ok ? 0 : 2) + (d.certa ? 0 : 1)]++; est.af["gf.n"] = a; estSalvar(); }
  }
  document.addEventListener("click", e => {
    const s = e.target.closest && e.target.closest(".gf"); if (!s || readOnly || !getSelection().isCollapsed) return; const id = gfTela(s), d = id && gfDe(id); if (!d || !d.aberta) return;
    const n = +s.dataset.gf, g = d.o.gf || []; d.o.gf = g.includes(n) ? g.filter(x => x !== n) : g.concat(n); gfPinta(id, d);
  });
  const rpGf0 = renderPlay0; renderPlay0 = function(){ const o = rpGf0.apply(this, arguments); try { gfPoe("g-play"); } catch(_){} return o; };
  const rrGf0 = renderReview0; renderReview0 = function(){ const o = rrGf0.apply(this, arguments); try { gfPoe("review"); } catch(_){} return o; };
  // para Método, Seus números
  function gfNumeros(){
    const a = ((est && est.af) || {})["gf.n"]; if (!a) return ""; const s = a[2] + a[3], n = a[4] + a[5], pc = (x, y) => Math.round(x / y * 100); if (s < 4 || n < 4) return "";
    return `<p class="met-f"><b>Nos textos, quando você marcou a frase que decide, acertou ${pc(a[2], s)}%. Quando marcou outra, ${pc(a[4], n)}%.</b> Ache a frase antes de ler as alternativas.</p>`;
  }
  if (window.__SEED) window.__gf = {gfDe, gfCabe, gfNumeros, run:() => run, rev:() => reviewing, af:() => est.af};
