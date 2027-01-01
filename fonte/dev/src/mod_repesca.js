  // ---------- 01/01/2027 (v710): Repescagem na revisão ----------
  // Nos dados dele, a regra errada na revisão cai de novo no dia seguinte quase metade das vezes: era lida uma vez e só voltava amanhã. Acertar uma vez no próprio dia e rever espaçado depois
  // (reaprendizagem sucessiva: Rawson e Dunlosky, 2022) segura mais. O Repasse do dia já fazia isso, mas dependia de ele abrir; agora a regra errada volta sozinha no mesmo lote, 8 questões
  // depois, em outra questão. O que não voltar aqui continua no Repasse. Não mexe em etapa, data nem histórico: grava no erro só `rp:[dia, tentativas, 0|1]`, como o Repasse.
  const RC_K = "cad-repesca", RC_D = 8, rcOn = () => lsGet(RC_K) !== "0";
  let rcMem = null;   // neste aparelho: id -> [quantas revisões do dia já tinham sido feitas quando ele errou, tentativas na repescagem (9 = pulou)]
  function rcLe(){ if (!rcMem){ let o = null; try { o = JSON.parse(lsGet("cad-rc-o") || "null"); } catch(_){} rcMem = o || {}; } if (rcMem.d !== today()) rcMem = {d:today(), o:{}}; return rcMem.o; }
  function rcMarca(id, n, k){ rcLe()[id] = [n, k]; lsSet("cad-rc-o", JSON.stringify(rcMem)); }
  // a que já esperou 8 questões; a que espera há mais tempo vem primeiro
  function rcVez(done){
    if (!rcOn() || readOnly || !batch().length) return null; const o = rcLe(), n = feitasHoje(), v = i => o[i.id] || [0, 0];
    return rpLista().filter(i => i.id !== done && !i.dominada && !errArq(i) && v(i)[1] < 2 && n - v(i)[0] >= RC_D).sort((a, b) => v(a)[0] - v(b)[0])[0] || null;
  }
  function rcNova(i){
    const r = {id:i.id, it:i, picked:null, revealed:false, startedAt:Date.now(), mode:"espelho", pratica:true, rc:Math.max(1, feitasHoje() - (rcLe()[i.id] || [0])[0]), mq:null, gr:[]};
    gdEntra(r); if (!r.mq){ r.mq = espPerto(i) || espOrig(i); if (!r.mq) r.mode = "original"; } return r;   // na Lógica, com os passos; sem outra questão da regra, a original
  }
  async function rcGrava(r, ok){
    const k = (rcLe()[r.id] || [0, 0])[1] + 1; rcMarca(r.id, feitasHoje(), k); r.rcFim = ok || k > 1; if (!r.rcFim || readOnly || !db) return;
    const rp = [today(), k, ok ? 1 : 0], i = items.find(x => x.id === r.id); if (i) i.rp = rp; r.it.rp = rp;
    try { await db.collection("erros").doc(r.id).update({rp}); } catch(e){ handleWriteError(e); }
  }
  const rcHint = r => r.chute ? "Acertou no chute: a regra ainda não está firme. Amanhã ela volta." : r.acertou ? "A regra voltou. A revisão de amanhã continua marcada." : r.rcFim ? "Releia a regra. Amanhã ela volta." : "Releia a regra: ela volta mais uma vez hoje.";
  const rcTopo = r => `<div class="rp-top"><div><b>Repescagem</b><span>Você errou esta regra há ${r.rc} ${r.rc === 1 ? "questão" : "questões"}. ${r.mode === "original" || r.mq && r.mq.par === "original" ? "É a mesma questão" : "A questão é outra"}, e a data da revisão não muda.</span></div>${r.revealed ? "" : `<button type="button" class="btn ghost sm" data-rc-pula>Pular</button>`}</div>`;
  // a próxima do lote: a repescagem que já esperou, ou a seguinte da fila
  function rcSegue(done){
    const q = batch().filter(i => i.id !== done), v = rcVez(done); reviewing = v ? rcNova(v) : q.length ? {id:q[0].id, it:q[0], picked:null, revealed:false, startedAt:Date.now()} : null;
    if (!reviewing && typeof autoMark === "function" && feitasHoje()) autoMark("fila"); renderReview(); renderStats();
  }
  $("review").addEventListener("click", e => { const r = reviewing; if (!r || !r.rc || !e.target.closest("[data-rc-pula]")) return; rcMarca(r.id, feitasHoje(), 9); rcSegue(r.id); });
  { const c = $("g-rc-on"); if (c){ c.checked = rcOn(); c.addEventListener("change", () => lsSet(RC_K, c.checked ? "1" : "0")); } }
  // fim do lote: o que ainda falta acertar hoje vem antes das questões novas (abre o Repasse do dia)
  function rcFim(){
    const t = today(), R = items.filter(i => i.rp && i.rp[0] === t), c = R.filter(i => i.rp[2]).length, n = rcOn() ? rpLista().length : 0;
    return (R.length ? `<p class="hint rp-pl">${c} de ${R.length} ${R.length > 1 ? "regras erradas hoje já voltaram" : "regra errada hoje já voltou"}.</p>` : "") + (n ? `<div class="rv-novas"><b>${n > 1 ? `${n} regras erradas hoje ainda sem acerto` : "1 regra errada hoje ainda sem acerto"}</b><span class="hint">Acertar uma vez no mesmo dia ajuda a lembrar amanhã. Cerca de ${Math.max(1, Math.ceil(Math.min(n, RP_LOTE) * .7))} min, e as datas não mudam.</span><div class="row"><button class="btn primary" type="button" data-repasse>Fazer o repasse</button></div></div>` : "");
  }
  if (window.__SEED) window.__rc = {vez:rcVez, mem:rcLe, r:() => reviewing, lista:() => rpLista().map(i => i.id)};   // só no teste
