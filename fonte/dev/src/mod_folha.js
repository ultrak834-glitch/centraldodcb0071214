  // ---------- 25/12/2026 (v452): Folha dobrável dos erros ----------
  // As regras que mais erra numa folha A4: à esquerda a pista (assunto e gatilho), à direita a regra. Dobra na linha do meio, tenta lembrar e confere.
  // No fim, as tabelas de contraste ligadas aos erros. Sai em HTML (o navegador imprime ou salva em PDF); sem impressora, serve na tela.
  const FH_N = 40, fhLimpa = s => String(s || "").replace(/\s+/g, " ").replace(/\*\*/g, "").trim();
  function fhDados(d){
    const vis = new Set(), T = rgLista().filter(o => !d || o.d === d), L = [];
    T.forEach(o => { if (L.length >= FH_N) return; const i = o.er.slice().sort((a, b) => fhQ(b) - fhQ(a))[0], r = fhLimpa(i.regra); if (r.length < 12) return; const k = pmSem(r).replace(/[^a-z0-9]/g, "").slice(0, 60); if (vis.has(k)) return; vis.add(k); L.push({d:o.d, nome:o.nome, n:o.ps, g:fhLimpa(i.gatilho), r}); });
    const er = ctErros(), dl = x => String(x).replace(/^Direito /, "").replace("Língua Portuguesa", "Português").replace("Noções de ", "");
    return {L, T:ctLista().filter(t => er.get(t[0]) && (!d || dl(t[1]) === d)).sort((a, b) => er.get(b[0]) - er.get(a[0])).slice(0, d ? 4 : 6)};
  }
  const fhQ = i => { const n = fhLimpa(i.regra).length; return (n >= 30 && n <= 260 ? 2 : n > 12 ? 1 : 0) + (i.gatilho ? 1 : 0); };   // regra de tamanho bom e com gatilho primeiro
  function fhHtml(d){
    const {L, T} = fhDados(d), ds = [...new Set(L.map(x => x.d))], c = (s, n) => esc(clip(s, n));
    return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Folha dos erros${d ? " · " + esc(d) : ""}</title><style>
body{font:14px/1.35 system-ui,sans-serif;color:#14161c;background:#fff;margin:16px auto;padding:0 12px;max-width:900px}h1{font-size:19px;margin:0 0 2px}h2{font-size:14px;margin:16px 0 0;padding:3px 0;border-bottom:2px solid #14161c}.c{font-size:12px;color:#555;margin:0 0 6px}
.l{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #ccc;break-inside:avoid}.l>div{padding:6px 10px 6px 0}.l>div+div{border-left:1px dashed #888;padding:6px 0 6px 10px}.l small{display:block;color:#555}
table{border-collapse:collapse;width:100%;margin:6px 0 12px;font-size:12px}th,td{border:1px solid #bbb;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eee}.t{break-inside:avoid}
@media print{@page{size:A4;margin:10mm}body{margin:0;padding:0;max-width:none;font-size:11px}h2{break-after:avoid}}</style></head><body>
<h1>Folha dos erros${d ? " · " + esc(d) : ""}</h1><p class="c">${br(today())} · ${L.length} regra${L.length > 1 ? "s" : ""}, da que mais errou para a que menos errou. Dobre na linha tracejada: leia a pista, diga a regra, confira.</p>
${ds.map(x => `<h2>${esc(x)}</h2>${L.filter(y => y.d === x).map(y => `<div class="l"><div><b>${c(y.nome, 90)}</b>${y.g ? `<small>${c(y.g, 150)}</small>` : ""}</div><div>${c(y.r, 320)}</div></div>`).join("")}`).join("")}
${T.length ? `<h2>Institutos parecidos</h2>${T.map(t => `<div class="t"><p><b>${esc(t[2])}</b></p><table><tr><th></th>${ctCols(t).map(z => `<th>${esc(z)}</th>`).join("")}</tr>${ctLin(t).map(([a, ...v]) => `<tr><th>${esc(a)}</th>${v.map(z => `<td>${esc(z)}</td>`).join("")}</tr>`).join("")}</table></div>`).join("")}` : ""}</body></html>`;
  }
  async function fhBaixa(d){
    if (!downloads){ toast("O download não funciona neste aparelho."); return; }
    try { await downloads.save({filename:`folha-dos-erros${d ? "-" + pmSem(d).replace(/[^a-z0-9]+/g, "-") : ""}-${today()}.html`, data:fhHtml(d)}); toast("Folha baixada: abra no navegador para ler ou imprimir."); } catch(_){ toast("O download não foi concluído."); }
  }
  $("sheet-body").addEventListener("click", e => { const z = e.target.closest("[data-fh]"); if (z && folha && folha.tipo === "rgerro") fhBaixa(folha.d || ""); });
  if (window.__SEED) window.__fh = {fhDados, fhHtml};
