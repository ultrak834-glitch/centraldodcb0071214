  // ---------- 02/01/2027 (v729): lógica e matemática, montar antes de ver as alternativas ----------
  // Nos dados dele: menos de 40 s, 7 certas em 33; 70 s ou mais, 16 em 36. As alternativas aparecem depois que ele escreve a resposta dele
  // ou diz que montou no papel (a partir de 30 s). Fora do simulado, do teste de nível e das questões que já vêm por passos.
  const MT_S = 30, mtOn = () => lsGet("cad-monta") !== "0", mtDisc = d => /Racioc|L[óo]gic|Matem/i.test(d || "");
  const mtFalta = (h, d, q) => !!h && !h.mt && !readOnly && mtOn() && mtDisc(d) && Object.keys((q && q.alternativas) || {}).filter(l => q.alternativas[l]).length > 2;
  // o que dá para montar depende do que o enunciado pede
  const mtDica = e => /nega[çc][ãa]o|equivalen/i.test(e) ? "Escreva a frase da resposta: troque o conectivo e confira cada parte." : /sequ[êe]ncia|sucess[ãa]o|padr[ãa]o|pr[óo]xim[oa] (n[úu]mero|termo|figura|letra)/i.test(e) ? "Escreva a diferença entre os termos e ache o próximo." : /\btod[oa]s?\b|\balgu(m|ns|ma|mas)\b|\bnenhum/i.test(e) && /conclu|correto afirmar|verdadeir|necessariamente/i.test(e) ? "Desenhe os conjuntos e veja o que fica obrigatório." : /\bse\b.+\bent[ãa]o\b|verdadeir|fals[ao]/i.test(e) ? "Marque V ou F em cada frase, começando pela que só tem uma saída." : "Monte a conta ou o quadro e chegue ao seu resultado.";
  function mtHtml(h, e){
    h.mtA ||= Date.now();
    return `<div class="mt" role="group" aria-label="Montar antes das alternativas"><div class="pm-cab"><span>Monte antes de ver as alternativas</span></div><p>${mtDica(e || "")}</p><label class="field">Sua resposta<input type="text" id="mt-t" maxlength="120" autocomplete="off" spellcheck="false" value="${esc(h.mtT || "")}"></label><div class="row"><button type="button" class="btn primary" data-mt="t">Ver as alternativas</button><button type="button" class="btn" data-mt="p">Montei no papel</button></div></div>`;
  }
  const mtLinha = h => h && h.mt && h.mt !== 1 ? `<p class="hint mt-l">Sua resposta antes das alternativas: <b>${esc(h.mt)}</b></p>` : "";
  const mtHost = b => b.closest("#review") ? reviewing : b.closest("#g-play") && run ? run.qs[run.idx] : null;
  function mtVai(el, k){
    const h = mtHost(el); if (!h || h.mt) return; const i = $("mt-t"), v = i ? i.value.trim() : "";
    if (k === "t" && !v){ toast("Escreva a sua resposta ou, se montou no papel, toque em “Montei no papel”."); if (i) i.focus(); return; }
    if (k === "p" && !v){ const s = MT_S - Math.floor((Date.now() - h.mtA) / 1000); if (s > 0){ toast(`Ainda faltam ${s} s: monte no papel primeiro.`); return; } }
    h.mt = v || 1; h === reviewing ? renderReview() : renderPlay();
    const a = document.querySelector(h === reviewing ? "#review .alts" : "#g-play .alts"); if (a){ const r = a.getBoundingClientRect(); if (r.bottom > innerHeight - 90) window.scrollTo({top:Math.max(0, scrollY + Math.min(r.top - 90, r.bottom - innerHeight + 110))}); }
  }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-mt]"); if (b) mtVai(b, b.dataset.mt); });
  document.addEventListener("input", e => { if (e.target.id === "mt-t"){ const h = mtHost(e.target); if (h) h.mtT = e.target.value; } });
  document.addEventListener("keydown", e => { if (e.target.id === "mt-t" && e.key === "Enter"){ e.preventDefault(); mtVai(e.target, "t"); } });
  { const c = $("g-monta-on"); if (c){ c.checked = mtOn(); c.addEventListener("change", () => { lsSet("cad-monta", c.checked ? "1" : "0"); if (reviewing) renderReview(); if (run) renderPlay(); }); } }
