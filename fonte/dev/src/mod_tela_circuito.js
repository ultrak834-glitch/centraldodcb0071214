  // ---------- 25/12/2026 (v479): Circuito. Um toque abre 5 ferramentas curtas em sequência, com as matérias intercaladas ----------
  // A escolha de cada etapa soma: o que vence hoje, o que os erros indicam (mod_indica.js), o que ainda não foi visto e o descanso de quem já saiu hoje.
  // Usa a corrente da Fila rápida (mod_fila.js): `fila.lista` no lugar de filaLista(). O último uso fica só neste aparelho (cad-circ).
  const CI_G = {d:"Direito", p:"Português", l:"Lógica", i:"Informática"}, CI_ORD = ["d", "p", "l", "p", "i"];
  // [chave da Fila, grupo, nome, prefixo da agenda, quantos itens existem, abre]
  const CI = [["faz", "d", "Quem faz?", "faz.", () => QF.length, () => fazAbre()], ["ord", "d", "Ordem do processo", "ord.", () => OD.length, () => ordemAbre()], ["pares", "d", "Pares que a banca troca", "", () => 0, () => paresAbre("")],
    ["evi", "p", "Ache a prova", "evi.", () => Object.keys(EV).length, () => provaAbre()], ["comp", "p", "Complete o texto", "com.", () => CZ.length, () => completaAbre()], ["rev", "p", "Revise o texto", "rev.", () => RZ.length, () => reviseAbre()], ["caca", "p", "Caça ao erro", "", () => 0, () => cacaAbre("")], ["arrume", "p", "Arrume a frase", "", () => 0, () => arrumeAbre("")], ["par", "p", "Monte o parágrafo", "par.", () => PG.length, () => paragrafoAbre()],
    ["sup", "l", "Suponha e confira", "sup.", () => Object.keys(HP_F).length, () => suponhaAbre()], ["dia", "l", "Diagrama do argumento", "dia.", () => DG_F.length, () => diagramaAbre()], ["arg", "l", "Vale ou não vale?", "arg.", () => AG_FORMA.length, () => argAbre()], ["monta", "l", "Monte a frase", "mon.", () => MO_P.length + MO_Q.length, () => montaAbre()],
    ["faixa", "i", "Faixa de opções", "fai.", () => FX.length, () => faixaAbre("")], ["teclado", "i", "Teclado de atalhos", "tec.", () => TK.length, () => tecladoAbre("")]];
  function ciEscolhe(rnd = Math.random){
    let ind = [], ult = {}, due = {}; try { ind = indicadas().map(x => x.t); } catch(_){} try { ult = JSON.parse(localStorage.getItem("cad-circ") || "{}"); } catch(_){} try { filaLista().forEach(x => due[x.k] = x.n); } catch(_){}
    const af = Object.keys(est.af || {}), T = today(), nota = x => { const tot = x[4](), v = tot ? af.filter(k => k.startsWith(x[3])).length / tot : .5; return (due[x[0]] ? 3 : 0) + (ind.includes(x[2]) ? 2 : 0) + 2 * (1 - Math.min(1, v)) - (ult[x[0]] === T ? 4 : 0) + rnd() * 1.5; };
    const N = CI.map(x => [x, nota(x)]).sort((a, b) => b[1] - a[1]), usa = new Set(); return CI_ORD.map(g => { const x = N.find(([x]) => x[1] === g && !usa.has(x[0])); usa.add(x[0][0]); return x[0]; });
  }
  function circuitoAbre(){
    if (!estLoaded) return; const L = ciEscolhe(); let u = {}; try { u = JSON.parse(localStorage.getItem("cad-circ") || "{}"); } catch(_){}
    fila = {circ:true, res:[], t0:Date.now(), feitos:new Set([L[0][0]]), lista:L.map((x, i) => ({k:x[0], n:1, nome:x[2], t:() => `${x[2]} (${i + 1} de ${L.length})`, f:x[5]}))}; L.forEach(x => u[x[0]] = today()); try { localStorage.setItem("cad-circ", JSON.stringify(u)); } catch(_){} fila.lista[0].f();
  }
  // chamado por filaFim: guarda o resultado da etapa que terminou
  function ciAnota(){ if (!fila || !fila.circ || !folha || folha.ciOk) return; const n = [...fila.feitos].pop(), x = fila.lista.find(y => y.k === n); if (!x) return; folha.ciOk = true; fila.res.push({nome:x.nome, ok:folha.ok || 0, tot:folha.tot || folha.total || (folha.fila || []).length}); }
  function ciFim(){ const f = fila; fila = false; folhaAbrir({tipo:"circ", res:f.res, min:Math.max(1, Math.round((Date.now() - f.t0) / 60000))}); }
  function ciRender(t, b){ const p = folha, ok = p.res.reduce((s, x) => s + x.ok, 0), tot = p.res.reduce((s, x) => s + x.tot, 0), pior = p.res.slice().sort((a, c) => a.ok / (a.tot || 1) - c.ok / (c.tot || 1))[0]; t.textContent = "Circuito";
    b.innerHTML = `<div class="pm pm-fim ci"><strong>${ok} de ${tot}</strong><p>${p.res.length} etapas em ${p.min} min. ${ok < tot ? "O que você errou volta amanhã na Fila rápida." : "Tudo certo de primeira."}</p><ul>${p.res.map(x => `<li><b>${esc(x.nome)}</b><span>${x.ok} de ${x.tot}</span><i style="--p:${Math.round(100 * x.ok / (x.tot || 1))}%"></i></li>`).join("")}</ul>${pior && pior.ok < pior.tot ? `<div class="pm-pq"><b>Mais fraco:</b> ${esc(pior.nome)}. Amanhã ele tem prioridade no circuito.</div>` : ""}<div class="row"><button type="button" class="btn primary" data-circuito>Outro circuito</button></div></div>`; }
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-circuito]"); if (x){ e.preventDefault(); circuitoAbre(); } });
  if (window.__SEED) window.__ci = {CI, ciEscolhe, fila:() => fila, f:() => folha, fim:() => { folha.ok = Math.max(0, folha.fila.length - 1); if (folha.tot != null) folha.tot = folha.fila.length; folha.pos = folha.fila.length; folhaRender(); }};
