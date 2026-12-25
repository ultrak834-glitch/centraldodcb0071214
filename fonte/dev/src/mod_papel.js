  // ---------- 25/12/2026 (v466): Prova no papel ----------
  // Monta uma prova na proporção do edital, só com questões prontas da Central, e baixa em A4 (duas colunas, cartão-resposta e gabarito em folha separada).
  // Depois passa as respostas para a Central: o resultado, os erros e o histórico do Ensaio saem como num simulado feito na tela.
  // Guardada só neste aparelho (pp-provas, as 3 últimas): {id, d, c, n, min, plan, qs, resp, ok}.
  const PP_K = "pp-provas", PP_MAX = 3, ppLer = () => { try { const l = JSON.parse(lsGet(PP_K) || "[]"); return Array.isArray(l) ? l.filter(p => p && p.qs && CONC[p.c]) : []; } catch(_){ return []; } };
  const ppGrava = l => { for (let k = Math.min(PP_MAX, l.length); k >= 0; k--) try { localStorage.setItem(PP_K, JSON.stringify(l.slice(0, k))); return k; } catch(_){} return 0; };
  const ppMin = (c, n) => Math.max(10, Math.round(n * ensMin(c) / Math.max(1, ensN(c)) / 5) * 5), ppTam = c => [...new Set([20, 40, ensN(c)])].filter(n => n && n <= ensN(c));
  async function ppMonta(c, n){
    await Promise.resolve(fdLoad()).catch(() => {});
    const cf = CONC[c], cfg = {conc:c, banca:cf.banca, cargo:cf.cargo, alts:cf.alts, nivel:"prova", tier:"", useErr:false, mode:"sim", disc:"Simulado", n, cum:false, banco:true, papel:true, tempo:ppMin(c, n) / n}; if (n === ensN(c)) cfg.ens = true;
    const plan = ensOrdem(makeDist(c, n).flatMap(x => { const s = sorteador(c, x.d); return Array.from({length:x.k}, () => { const a = s(); return {disc:x.d, assunto:a, inc:!!a}; }); }), c), r = {cfg, plan, qs:[], idx:0}, ok = [], ja = new Set();
    for (const s of plan) for (let t = 0; t < 4; t++){ let q = null; try { q = await semIaTirar(r, s); } catch(_){} if (!q) continue; const k = q.enunciado + JSON.stringify(q.alternativas); if (ja.has(k)) continue; ja.add(k); r.qs.push(q); ok.push(s); break; }
    if (r.qs.length < Math.min(5, n)) return null;
    // sem questão pronta na disciplina, a vaga sai de outra do bloco: reagrupa, senão o título do bloco e o texto-base se repetem
    const or = ensOrdem(r.qs.map((q, i) => ({disc:q.disc, i})), c).map(x => x.i), qs = or.map(i => r.qs[i]), pl = or.map(i => Object.assign({}, ok[i], {disc:r.qs[i].disc}));
    const l = ppLer(), p = {id:l.reduce((a, x) => Math.max(a, x.id), 0) + 1, d:today(), c, n:r.qs.length, min:ppMin(c, r.qs.length), cfg:Object.assign(cfg, {n:r.qs.length}), plan:pl, qs, resp:Array(r.qs.length).fill(""), ok:null};
    p.guardada = ppGrava([p, ...l]) > 0; return p;
  }
  const ppBlocos = p => { const bs = ensBlocos(p.c) || []; let u = null; return p.qs.map(q => { const b = bs.find(b => b.discs.includes(q.disc)), t = b ? b.nome : q.disc, novo = t !== u; u = t; return novo ? t : ""; }); };
  function ppHtml(p){
    const bl = ppBlocos(p), L = LETTERS.slice(0, p.cfg.alts), tx = s => esc(String(s || "").trim()); let ant = "";
    const corpo = p.qs.map((q, i) => { const base = q.texto_base && q.texto_base !== ant ? q.texto_base : ""; let ate = i; if (base) while (p.qs[ate + 1] && p.qs[ate + 1].texto_base === base) ate++; ant = q.texto_base || "";
      return `${bl[i] ? `<h2>${esc(bl[i])}</h2>` : ""}${base ? `<div class="tx"><b>${ate > i ? `Leia o texto para responder às questões de ${i + 1} a ${ate + 1}.` : `Leia o texto para responder à questão ${i + 1}.`}</b><p>${tx(base)}</p></div>` : ""}<div class="q"><p><b class="n">${i + 1}.</b> ${figTx(q.enunciado)}</p>${figDe(q.enunciado)}<ol>${Object.keys(q.alternativas).map(l => `<li><span>(${l})</span><span>${tx(q.alternativas[l])}</span></li>`).join("")}</ol></div>`; }).join("");
    const cols = f => `<div class="ct">${p.qs.map((q, i) => `<div><b>${i + 1}</b>${f(q)}</div>`).join("")}</div>`;
    return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prova ${p.id} · ${esc(p.c)}</title><style>
body{font:14px/1.4 Arial,Helvetica,sans-serif;color:#000;background:#fff;margin:16px auto;padding:0 14px;max-width:900px}h1{font-size:18px;margin:0}.c{margin:4px 0 0}header{border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:12px}
.p{columns:2;column-gap:8mm;column-rule:1px solid #999}@media screen and (max-width:640px){.p{columns:1}}h2{font-size:14px;text-align:center;border:1px solid #000;padding:3px;margin:0 0 10px;break-after:avoid}p{margin:0 0 6px;white-space:pre-line;text-align:left}
.q{break-inside:avoid;margin:0 0 14px}.tx{margin:0 0 12px}.tx p{margin-top:6px}.q ol{list-style:none;margin:0;padding:0}.q li{display:grid;grid-template-columns:24px 1fr;margin:0 0 3px;white-space:pre-line}
.fg{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px 14px;margin:4px 0 8px}.fg figure{margin:0;text-align:center}.fg figcaption{font-size:11px}.fg svg{max-width:100%;height:auto;fill:#000}.fg line{stroke:#000;stroke-width:2}.fg rect{stroke:#666}.fg rect.b{fill:#fff}.fg rect.p{fill:#222}.gr{margin:4px 0 8px;max-width:320px;break-inside:avoid}.gr figcaption{font-size:12px}.gr svg{width:100%;height:auto}.gr table{border-collapse:collapse}.gr th,.gr td{border:1px solid #000;padding:3px 10px;text-align:center;font-weight:400}.fg-q{border-collapse:collapse;margin:4px 0 8px}.fg-q td{width:64px;height:36px;border:1px solid #000;text-align:center;font-size:16px}
.folha{break-before:page;margin-top:30px}.ct{columns:5;column-gap:6mm;margin-top:10px}@media screen and (max-width:640px){.ct{columns:2}}.ct div{break-inside:avoid;display:flex;align-items:center;gap:4px;padding:3px 0}.ct b{width:24px;text-align:right}.ct i{font-style:normal;border:1px solid #000;border-radius:50%;width:17px;height:17px;display:inline-grid;place-items:center;font-size:10px}
@media print{@page{size:A4;margin:12mm 11mm}body{margin:0;padding:0;max-width:none;font-size:10.5pt}.folha{margin-top:0}}</style></head><body>
<header><h1>Prova ${p.id} · ${esc(p.c)}</h1><p class="c">${p.n} questões · ${ensTempo(p.min)} · montada em ${br(p.d)}</p><p class="c">Início: ____ h ____ &nbsp; Fim: ____ h ____</p></header><div class="p">${corpo}</div>
<section class="folha"><h1>Cartão-resposta · Prova ${p.id}</h1><p class="c">Preencha o círculo inteiro, à caneta. Depois, na Central: Provas, Prova no papel, Passar as respostas.</p>${cols(() => L.map(l => `<i>${l}</i>`).join(""))}</section>
<section class="folha"><h1>Gabarito · Prova ${p.id}</h1><p class="c">Separe esta folha antes de começar.</p>${cols(q => `<span>${q.gabarito}</span>`)}</section></body></html>`;
  }
  async function ppBaixa(p){
    if (!downloads){ toast("O download não funciona neste aparelho."); return; }
    try { await downloads.save({filename:`prova-${p.id}-${p.n}-questoes-${p.d}.html`, data:ppHtml(p)}); toast("Prova baixada: abra no navegador e imprima."); } catch(_){ toast("O download não foi concluído."); }
  }
  function papelAbre(id){ folhaAbrir({tipo:"papel", id:id || 0, at:0, seg:"", faz:false}); }
  const ppSalva = p => { const l = ppLer(), i = l.findIndex(x => x.id === p.id); if (i >= 0){ l[i] = p; ppGrava(l); } };
  function ppCorrige(p, min){
    if (run && run.ctl) run.ctl.abort(); if (run && !run.finished) estGuardar(run);
    const qs = JSON.parse(JSON.stringify(p.qs)); qs.forEach((q, i) => { q.picked = p.resp[i] || null; });
    G.conc = p.c; setMode("sim"); setTab("gerador"); if (typeof altFechar === "function") altFechar();
    run = {cfg:Object.assign({}, p.cfg), assuntos:[], plan:p.plan.slice(), qs, idx:0, gen:false, ctl:null, err:null, elapsed:Math.round((min || p.min) * 60), finished:false, confirmEnd:false};
    p.ok = qs.filter(q => q.picked && q.picked === q.gabarito).length; p.f = today(); ppSalva(p); folhaFechar(); if (lsGet("v5-tudo") !== "1") document.body.classList.add("v5-play"); finishSim();
  }
  function ppRender(t, b){
    const f = folha, l = ppLer(), p = f.id && l.find(x => x.id === f.id), c = alvo(); t.textContent = p ? `Prova ${p.id}: passar as respostas` : "Prova no papel";
    if (!p){
      b.innerHTML = `<div class="pp"><p>Baixe, imprima e faça no papel, no tempo da prova. Depois, passe as respostas aqui e a Central corrige.</p>${f.faz ? `<p class="hint" role="status">Montando a prova…</p>` : `<div class="pp-n">${ppTam(c).map((n, i, a) => `<button type="button" class="btn${i === a.length - 1 ? " primary" : ""}" data-pp-n="${n}"><b>${n} questões</b><span>${ensTempo(ppMin(c, n))}${n === ensN(c) ? ", prova inteira" : ""}</span></button>`).join("")}</div>`}
        ${l.map(p => { const r = p.resp.filter(Boolean).length; return `<div class="pp-l"><div><b>Prova ${p.id}</b><span>${br(p.d)} · ${p.n} questões · ${p.ok != null ? `${p.ok} certas` : r ? `${r} respostas passadas` : "sem respostas ainda"}</span></div><div class="row"><button type="button" class="btn sm primary" data-pp-ab="${p.id}">${p.ok != null ? "Rever as respostas" : "Passar as respostas"}</button><button type="button" class="btn sm" data-pp-bx="${p.id}">Baixar</button><button type="button" class="btn ghost sm" data-pp-rm="${p.id}">Apagar</button></div></div>`; }).join("")}
        <p class="hint">Só questões prontas da Central, na proporção do edital. Ficam guardadas neste aparelho as ${PP_MAX} últimas; passe as respostas no mesmo aparelho.</p></div>`; return; }
    const L = LETTERS.slice(0, p.cfg.alts), bl = ppBlocos(p), r = p.resp.filter(Boolean).length;
    b.innerHTML = `<div class="pp"><p class="hint">Toque na letra que marcou. No teclado: ${L[0]} a ${L[L.length - 1]} marca e passa à próxima, espaço deixa em branco.</p><div class="pp-g">${p.qs.map((q, i) => `${bl[i] ? `<h3>${esc(bl[i])}</h3>` : ""}<div class="pp-q${i === f.at ? " at" : ""}" role="group" aria-label="Questão ${i + 1}"><b>${i + 1}</b>${L.map(x => `<button type="button" data-pp-r="${i},${x}" aria-pressed="${p.resp[i] === x}">${x}</button>`).join("")}</div>`).join("")}</div>
      <div class="pp-fim"><label>Tempo usado, em minutos <input type="number" id="pp-min" min="1" max="600" inputmode="numeric" value="${esc(String(f.min || p.min))}"></label><button type="button" class="btn primary" data-pp-ok ${r ? "" : "disabled"}>Corrigir: ${r} de ${p.n} marcadas</button></div></div>`;
  }
  function ppMarca(p, i, x){ p.resp[i] = p.resp[i] === x && x ? "" : x; ppSalva(p); }
  const ppFica = () => { const m = $("pp-min"); if (m) folha.min = m.value; folha.manter = true; folhaRender(); const x = document.querySelector("#sheet-body .pp-q.at"); if (x) x.scrollIntoView({block:"nearest"}); };
  $("sheet-body").addEventListener("click", async e => { const f = folha; if (!f || f.tipo !== "papel") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset, p = ppLer().find(x => x.id === (f.id || +(d.ppAb || d.ppBx || d.ppRm || 0)));
    if (d.ppN){ f.faz = true; folhaRender(); const n = await ppMonta(alvo(), +d.ppN); if (folha === f){ f.faz = false; folhaRender(); } if (!n) toast("Não deu para montar a prova agora. Tente de novo."); else { if (!n.guardada) toast("Sem espaço para guardar: corrija pela folha de gabarito."); ppBaixa(n); } }
    else if (d.ppAb){ f.id = p.id; f.at = Math.max(0, p.resp.findIndex(x => !x)); folhaRender(); } else if (d.ppBx) ppBaixa(p);
    else if (d.ppRm){ if (z.dataset.ok){ ppGrava(ppLer().filter(x => x.id !== p.id)); folhaRender(); } else { z.dataset.ok = "1"; z.textContent = "Apagar mesmo"; } }
    else if (d.ppR){ const [i, x] = d.ppR.split(","); ppMarca(p, +i, x); f.at = p.resp[+i] ? Math.min(p.n - 1, +i + 1) : +i; ppFica(); const y = document.querySelector(`#sheet-body [data-pp-r="${i},${x}"]`); if (y) y.focus({preventScroll:true}); }
    else if (d.ppOk != null) ppCorrige(p, +($("pp-min") || {}).value || 0); });
  document.addEventListener("keydown", e => { const f = folha; if (!f || f.tipo !== "papel" || !f.id || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName)) return; const p = ppLer().find(x => x.id === f.id); if (!p) return; const k = e.key.toUpperCase(), L = LETTERS.slice(0, p.cfg.alts);
    if (L.includes(k)){ p.resp[f.at] = k; ppSalva(p); f.at = Math.min(p.n - 1, f.at + 1); } else if (k === " " && !(e.target && e.target.closest && e.target.closest("[data-pp-ok],#sheet-x"))){ p.resp[f.at] = ""; ppSalva(p); f.at = Math.min(p.n - 1, f.at + 1); } else if (k === "BACKSPACE" || k === "ARROWUP") f.at = Math.max(0, f.at - 1); else if (k === "ARROWDOWN") f.at = Math.min(p.n - 1, f.at + 1); else return;
    e.preventDefault(); e.stopPropagation(); if (document.activeElement && document.activeElement.closest && document.activeElement.closest(".pp-q")) document.activeElement.blur(); ppFica(); }, true);
  const enPp0 = ensPainel; ensPainel = function(){ const o = enPp0.apply(this, arguments), el = $("ens-pn"), g = el && el.querySelector("[data-ensgo]"); if (g && !el.querySelector("[data-papel]")) g.insertAdjacentHTML("afterend", `<button type="button" class="btn" data-papel>Prova no papel</button>`); return o; };
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-papel]"); if (x){ e.preventDefault(); papelAbre(); } });
  if (window.__SEED) window.__pp = {ppMonta, ppHtml, ppLer, f:() => folha, run:() => run};
