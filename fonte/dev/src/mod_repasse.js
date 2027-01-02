  // ---------- 22/12/2026 (49ª rodada): Repasse do dia. O que caiu na revisão de hoje, até acertar uma vez ----------
  // Reaprendizagem sucessiva (Rawson e Dunlosky): lembrar certo uma vez no próprio dia do erro. Usa a questão nova do gerador da regra
  // quando existe; senão, a mesma com as alternativas em outra ordem (repQ). Não muda etapa, data nem histórico: grava só `rp:[dia, tentativas, 0|1]`.
  const RP_MAX = 3, RP_LOTE = 15;
  const rpDa = it => !!(it.enunciado && it.alternativas && it.alternativas[it.gabarito] && Object.keys(it.alternativas).length > 1);
  const rpServe = it => { const h = (it.historico || []).slice(-1)[0], t = today(); return !!(h && h.data === t && falhou(h) && rpDa(it) && !(it.rp && it.rp[0] === t)); };
  const rpLista = () => items.filter(i => rpServe(i) && !tvAte(i));   // v729: travado em pausa não volta no repasse do dia
  const rpQ = it => repQ({ger:it.ger, enunciado:it.enunciado, alternativas:it.alternativas, gabarito:it.gabarito, disc:it.disciplina, assunto:it.assunto, banca:it.banca, regra:it.regra}, it.concurso);
  // 67ª rodada: com `ids` (lista filtrada do Caderno) é um refazer livre: não grava nada; o que passa de 15 fica para o "Mais"
  function repasseAbre(ids){
    const l = (ids ? ids.map(id => items.find(i => i.id === id)).filter(i => i && rpDa(i)) : rpLista()).slice(0, RP_LOTE); if (!l.length){ toast("Nenhum erro da revisão de hoje para repassar."); return; }
    folhaAbrir({tipo:"repasse", fila:l.map(it => ({it, q:rpQ(it), n:1})), total:l.length, esc:null, ok:0, prim:0, no:[], t0:Date.now(), resto:ids ? ids.slice(RP_LOTE) : null});
  }
  async function rpResp(l){
    const p = folha, x = p.fila[0]; if (!x || p.esc != null) return; p.esc = l;
    const certo = l === x.q.gabarito, fim = certo || x.n >= RP_MAX; x.certo = certo; x.fim = fim;
    if (certo){ p.ok++; if (x.n === 1) p.prim++; } else if (fim) p.no.push(x.it);
    folha.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-rp-prox]"); if (b) b.focus({preventScroll:true});
    if (!fim || p.resto || readOnly || !db) return;
    try { await db.collection("erros").doc(x.it.id).update({rp:[today(), x.n, certo ? 1 : 0]}); } catch(e){ handleWriteError(e); }
  }
  function rpProx(){ const p = folha, x = p.fila.shift(); if (!x.fim) p.fila.push({it:x.it, q:rpQ(x.it), n:x.n + 1}); p.esc = null; folhaRender(); }
  function rpRender(t, b){
    const p = folha; t.textContent = p.resto ? "Refazer erros" : "Repasse do dia";
    if (!p.fila.length){
      const mais = p.resto ? p.resto.length : rpLista().length;
      b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.total} recuperad${p.total > 1 ? "os" : "o"}</strong><p>${p.prim} de primeira${p.ok > p.prim ? `, ${p.ok - p.prim} na segunda ou terceira tentativa` : ""}. Tempo: ${Math.max(1, Math.round((Date.now() - p.t0) / 60000))} min. As datas de revisão continuam as mesmas.</p>${p.no.length ? `<h4>Ainda não firmou</h4><ul>${p.no.map(i => `<li><b>${esc(clip(i.assunto || i.disciplina, 80))}</b><span>${esc(clip(i.regra || "", 170))}</span></li>`).join("")}</ul>` : ""}<div class="row">${mais ? `<button type="button" class="btn primary" ${p.resto ? "data-rp-mais" : "data-repasse"}>Mais ${Math.min(mais, RP_LOTE)}</button>` : ""}<button type="button" class="btn${mais ? "" : " primary"}" data-rp-sai>Fechar</button></div></div>`; return;
    }
    const x = p.fila[0], it = x.it, q = x.q, r = p.esc != null, L = Object.keys(q.alternativas);
    b.innerHTML = `<div class="pm du rp"><div class="pm-cab"><span>${esc(it.disciplina)} · ${esc(clip(it.assunto || "", 60))}</span><span>${p.fila.length > 1 ? `faltam ${p.fila.length}` : "última"}</span></div>${x.n > 1 ? `<p class="hint">${x.n}ª tentativa${q.novo ? ", outra questão" : ", alternativas em outra ordem"}</p>` : ""}<p class="pm-sit">${esc(q.enunciado)}</p>
      <div class="pm-op" role="group" aria-label="Alternativas">${L.map(l => `<button type="button" data-rp="${esc(l)}" class="${r ? l === q.gabarito ? "certa" : l === p.esc ? "errada" : "apaga" : ""}"${r ? " disabled" : ""}><b>${esc(l)}</b><span>${dfAlt(q.alternativas, l, r ? p.esc : "", q.gabarito, r)}${r && l === q.gabarito ? " ✓" : r && l === p.esc ? " ✗" : ""}</span></button>`).join("")}</div>
      ${r ? `${q.regra || it.regra ? `<div class="pm-pq" role="status"><b>Regra:</b> ${esc(q.regra || it.regra)}${it.gatilho ? `<br><b>Gatilho:</b> ${esc(it.gatilho)}` : ""}</div>` : ""}${artDoErro(it, !x.certo)}${x.certo ? "" : `<p class="hint">${x.fim ? p.resto ? "Fica para a próxima revisão dele." : "Fica para a revisão de amanhã." : "Volta no fim deste repasse."}</p>`}<button type="button" class="btn big primary" data-rp-prox>${p.fila.length > 1 || !x.fim ? "Próxima" : "Ver resultado"}</button>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    if (!folha || folha.tipo !== "repasse") return; const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.rp != null) rpResp(x.dataset.rp); else if (x.dataset.rpProx != null) rpProx(); else if (x.dataset.rpMais != null) repasseAbre(folha.resto); else if (x.dataset.rpSai != null) folhaFechar();
  });
  document.addEventListener("keydown", e => { if (!folha || folha.tipo !== "repasse" || folha.esc != null || !folha.fila.length || e.ctrlKey || e.metaKey || e.altKey) return; const l = /^[1-5]$/.test(e.key) ? "ABCDE"[e.key - 1] : e.key.toUpperCase(), b = /^[A-E]$/.test(l) && document.querySelector(`#sheet-body [data-rp="${l}"]`); if (b){ e.preventDefault(); b.click(); } });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-repasse]"); if (x){ e.preventDefault(); repasseAbre(); } });
  if (window.__SEED) window.__rp = {itens:() => items.map(i => ({id:i.id, enunciado:i.enunciado, etapa:i.etapa, dominada:i.dominada, prox:i.proxima_revisao, h:i.historico, rp:i.rp})).sort((a, b) => a.id < b.id ? -1 : 1), gab:() => folha.fila[0].q.gabarito};
  // no Caderno: aparece com 3 erros no dia, ou com qualquer número quando o lote acaba
  function rpBotao(){
    const box = $("lote-box"); if (!box) return; let b = $("rp-abre"); const n = rpLista().length, resta = batch().length;
    if (!n || resta && (n < 3 || rcOn()) || !resta && document.querySelector("#review [data-repasse]")){ if (b) b.remove(); return; }
    if (!b){ b = document.createElement("button"); b.id = "rp-abre"; b.type = "button"; b.className = "du-abre"; b.dataset.repasse = ""; }
    const m = Math.min(n, RP_LOTE), h = `<b>Repasse do dia · ${n} ${n > 1 ? "erros" : "erro"} de hoje</b><span>Refazer até acertar uma vez, ainda hoje. Cerca de ${Math.max(1, Math.ceil(m * .7))} min. Não muda as datas.</span>`; if (b._h !== h) b.innerHTML = b._h = h;
    const antes = resta ? $("review") : box; if (antes.nextElementSibling !== b) antes.after(b);
  }
