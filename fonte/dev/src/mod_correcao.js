  // ---------- 01/01/2027 (v710): a correção em ordem ----------
  // Depois de responder na revisão vinham até 16 botões e 4 telas de celular. Agora a ordem é sempre a mesma: veredito, regra e gatilho, texto da lei, um próximo passo
  // (só quando errou) e a conversa (dúvida, anotação, guardar). O resto continua a um toque, na gaveta “Mais desta questão”, que fica como ele deixou enquanto a questão está na tela.
  function rvMais(h, P){
    const x = P.filter(p => p && p[1]); if (!x.length) return ""; const nomes = [...new Set(x.map(p => p[0]))].join(", ");
    return `<details class="rv-tudo"${h && h.maisAb ? " open" : ""}><summary><b>Mais desta questão</b><small>${esc(nomes)}</small></summary><div class="rv-tc">${x.map(p => p[1]).join("")}</div></details>`;
  }
  document.addEventListener("toggle", e => { const d = e.target; if (!d.classList || !d.classList.contains("rv-tudo")) return; const h = d.closest("#review") ? reviewing : d.closest("#g-play") && run ? run.qs[run.idx] : null; if (h) h.maisAb = d.open; }, true);
  // levar uma alternativa para o Caderno como item de certo ou errado (antes, um botão em cada alternativa)
  const rvDis = alts => readOnly ? "" : `<div class="rv-dis"><span>Levar uma alternativa para o Caderno, como certo ou errado:</span>${Object.keys(alts || {}).filter(l => alts[l]).map(l => `<button type="button" class="btn sm dis-btn" data-dissect-alt="${l}" aria-label="Levar a alternativa ${l}">${l}</button>`).join("")}</div>`;
  // o próximo passo de quem errou: na Lógica, resolver por passos; no resto, a regra volta sozinha no mesmo lote (mod_repesca.js) e não há nada a tocar
  const rvAcao = (it, r) => { if (r.acertou !== false || readOnly) return ""; const g = gdLink(it); return g ? `<div class="row rv-ac">${g.replace("btn sm", "btn")}</div>` : ""; };
  // tempo da resposta: elogio de ritmo só para quem acertou
  const rvTempo = (r, disc) => r.acertou === false ? r.tempoSeg ? `<span class="chip">⏱️ ${r.tempoSeg >= 60 ? `${Math.floor(r.tempoSeg / 60)}m${String(r.tempoSeg % 60).padStart(2, "0")}s` : `${r.tempoSeg}s`}</span>` : "" : paceBadgeHtml(r.tempoSeg, disc);
  // teoria na hora do erro: a gaveta já vem aberta só quando a mesma regra caiu duas vezes ou mais
  const rvTeoAbre = (it, r) => r.acertou === false && (it.historico || []).filter(h => !h.acertou).length >= 2;
  // quantas vezes ele já passou pela original, sem dizer “0 vezes”
  const rvPassou = n => n ? ` · outra questão: você já passou ${n} vez${n > 1 ? "es" : ""} pela original` : " · outra questão, no lugar da original";
