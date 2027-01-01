  // ---------- 01/01/2027 (v709): riscar alternativas e medir a troca de resposta ----------
  // Riscar existe nas provas de papel e nas grandes plataformas. Aqui o risco também ensina: se ele cortou a certa, o veredito diz, e o Método soma quantas vezes isso acontece.
  // q.rs (Treino) e reviewing.rs (Revisão) = letras riscadas. est.af["rs.n"] = [9, data, riscou a certa, questões com risco, acertos com duas na mesa, questões com duas na mesa].
  // Troca de resposta no simulado: q.p1 = a primeira marcada. est.af["tr.n"] = [9, data, errada→certa, certa→errada, errada→errada]. Passo 9 nunca vence em agenda nenhuma.
  const RS_IC = `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="5" cy="5.400" r="2.400"/><circle cx="5" cy="14.600" r="2.400"/><path d="M7 6.800 17 15.200M7 13.200 17 4.800"/></svg>`;
  function rsDe(id){   // a questão aberta em cada tela: {o: onde guarda, alts, gab, aberta}
    if (id === "g-play"){ const r = run, q = r && r.qs[r.idx]; if (!q || !q.alternativas || G.mode === "red" || (typeof altAtivo === "function" && altAtivo())) return null; return {o:q, alts:q.alternativas, gab:anulada(q) ? "" : q.gabarito, pick:q.picked, aberta:r.cfg.mode === "sim" ? !r.finished : !q.picked}; }
    const r = reviewing; if (!r || !r.it) return null; const q = r.mode === "espelho" && r.mq ? r.mq : r.it, k = (r.mode || "") + "|" + (r.mq && r.mode === "espelho" ? r.mq.enunciado : ""); if (r.rsK !== k){ r.rsK = k; r.rs = []; r.rsOk = false; r.gf = []; r.gfOk = false; }
    return q.alternativas ? {o:r, alts:q.alternativas, gab:q.gabarito, pick:r.picked, aberta:!r.revealed} : null;
  }
  const rsNo = id => { const b = $(id), a = b && b.querySelector(".alts"); return a && a.querySelector("button.alt") ? a : null; };
  function rsPoe(id){
    const al = rsNo(id), d = al && rsDe(id); if (!d) return; const rs = d.o.rs || [], bs = [...al.querySelectorAll("button.alt")];
    if (!d.aberta){ const v = d.gab && rs.includes(d.gab) && d.pick && d.pick !== d.gab && $(id).querySelector(".verdict"), t = v && (v.parentElement.classList.contains("row") ? v.parentElement : v); if (t && !$(id).querySelector(".rs-v")) t.insertAdjacentHTML("afterend", `<p class="rs-v">Você riscou a <b>${esc(d.gab)}</b>, que era a certa.</p>`); return; }
    if (bs.length < 4 || readOnly) return; al.classList.add("rsg");
    bs.forEach((b, i) => { const l = b.dataset.gpick || b.dataset.pick, on = rs.includes(l); b.style.gridRow = i + 1; b.classList.toggle("rsx", on); if (!b.disabled) b.insertAdjacentHTML("afterend", `<button type="button" class="rsc" style="grid-row:${i + 1}" data-rsc="${l}" aria-pressed="${on}" aria-label="Riscar a alternativa ${l}" title="Riscar (Shift + ${l})">${RS_IC}</button>`); });
  }
  function rsTroca(id, l, tira){
    const d = rsDe(id), al = rsNo(id); if (!d || !al || !d.aberta) return; const rs = d.o.rs || [], on = rs.includes(l); if (tira && !on) return; d.o.rs = on ? rs.filter(x => x !== l) : rs.concat(l);
    const b = al.querySelector(`[data-gpick="${l}"],[data-pick="${l}"]`), c = al.querySelector(`[data-rsc="${l}"]`); if (b) b.classList.toggle("rsx", !on); if (c) c.setAttribute("aria-pressed", String(!on));
  }
  function rsConta(o, alts, gab, pick){
    const s = (o.rs || []).filter(l => l !== pick); if (!s.length || o.rsOk || readOnly || !estLoaded || !pick) return; o.rsOk = true; const a = ((est.af ||= {})["rs.n"] || [9, "", 0, 0, 0, 0]).slice(), dois = !o.dvCorte && Object.keys(alts).length - s.length === 2;
    a[1] = today(); a[3]++; if (s.includes(gab)) a[2]++; if (dois){ a[5]++; if (pick === gab) a[4]++; } est.af["rs.n"] = a; estSalvar();
  }
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest("[data-rsc],#g-play .alt.rsx,#review .alt.rsx,#g-play [data-gpick]"); if (!t) return; const id = t.closest("#review") ? "review" : "g-play";
    if (t.dataset.rsc){ e.preventDefault(); e.stopPropagation(); rsTroca(id, t.dataset.rsc); return; }
    const l = t.dataset.gpick || t.dataset.pick; if (t.classList.contains("rsx")) rsTroca(id, l, true);   // marcar uma riscada tira o risco
    // simulado: a primeira marcada. Toque errado corrigido em até 4 s não conta como troca
    if (id === "g-play" && run && run.cfg.mode === "sim" && !run.finished){ const q = run.qs[run.idx]; if (q && (!q.p1 || q.p1 !== l && Date.now() - q.p1t < 4000)){ q.p1 = l; q.p1t = Date.now(); } }
  }, true);
  document.addEventListener("keydown", e => {   // Shift + letra risca (só a letra marca, como sempre)
    if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || e.repeat || folha || !/^[a-e]$/i.test(e.key) || e.target.closest && e.target.closest("input,textarea,select,[contenteditable]")) return;
    const id = ["g-play", "review"].find(x => { const a = rsNo(x); return a && a.offsetParent !== null; }), c = id && rsNo(id).querySelector(`[data-rsc="${e.key.toUpperCase()}"]`); if (!c) return; e.preventDefault(); e.stopPropagation(); c.click();
  }, true);
  const rpRs0 = renderPlay0; renderPlay0 = function(){ const o = rpRs0.apply(this, arguments); try { rsPoe("g-play"); trPoe(); } catch(_){} return o; };
  const rrRs0 = renderReview0; renderReview0 = function(){ const o = rrRs0.apply(this, arguments); try { rsPoe("review"); } catch(_){} return o; };
  const ltRs0 = logTreino; logTreino = async function(q){ try { if (!q.rep && !anulada(q)) rsConta(q, q.alternativas || {}, q.gabarito, q.picked); } catch(_){} return ltRs0.apply(this, arguments); };
  const grRs0 = grade; grade = async function(ok, pick){ try { const d = rsDe("review"); if (d) rsConta(d.o, d.alts, d.gab, pick); } catch(_){} return grRs0.apply(this, arguments); };
  // ---------- troca de resposta ----------
  const trMudou = q => !!(q && q.p1 && q.picked && q.p1 !== q.picked && !anulada(q)), trSoma = l => l.filter(trMudou).reduce((s, q) => { s[q.picked === q.gabarito ? 0 : q.p1 === q.gabarito ? 1 : 2]++; return s; }, [0, 0, 0]);
  const fsTr0 = finishSim; finishSim = function(){
    const r = run, era = r && r.finished; if (r && !era && r.cfg.mode === "sim" && !r.tr){ r.tr = trSoma(r.qs); if (r.tr.some(Boolean) && estLoaded && !readOnly){ const a = (est.af ||= {})["tr.n"] || [9, "", 0, 0, 0]; est.af["tr.n"] = [9, today(), a[2] + r.tr[0], a[3] + r.tr[1], a[4] + r.tr[2]]; estSalvar(); } }
    return fsTr0.apply(this, arguments);
  };
  const trQt = (n, s, p) => `${n} ${n === 1 ? s : p}`, trFrase = t => [t[0] && trQt(t[0], "virou certa", "viraram certas"), t[1] && trQt(t[1], "deixou de ser certa", "deixaram de ser certas"), t[2] && trQt(t[2], "foi de errada para errada", "foram de errada para errada")].filter(Boolean).join(", ").replace(/, ([^,]*)$/, " e $1");
  function trPoe(){
    const r = run; if (!r || r.cfg.mode !== "sim" || !r.finished || G.mode === "red" || (typeof altAtivo === "function" && altAtivo())) return;
    const fim = document.querySelector("#g-play>.result"), q = r.qs[r.idx], n = (r.tr || []).reduce((a, b) => a + b, 0);
    if (fim){ if (n && !r.pvPede && !fim.querySelector(".tr-r")){ const at = fim.querySelector(".sim-ver,.score"); if (at) at.insertAdjacentHTML("afterend", `<p class="hint tr-r">Você trocou ${trQt(n, "resposta", "respostas")}: ${trFrase(r.tr)}.</p>`); } return; }
    if (trMudou(q)){ const v = $("g-play").querySelector(".verdict"); if (v && !$("g-play").querySelector(".tr-q")) v.insertAdjacentHTML("afterend", `<p class="hint tr-q">Você tinha marcado a ${esc(q.p1)} e trocou pela ${esc(q.picked)}.</p>`); }
  }
  // para Método, Seus números
  function rsNumeros(){
    const a = ((est && est.af) || {})["rs.n"], t = ((est && est.af) || {})["tr.n"], h = [], pc = (x, y) => Math.round(x / y * 100);
    if (t && t[2] + t[3] + t[4] >= 5) h.push(`<p class="met-f"><b>Trocando de resposta nos simulados, você ganhou ${trQt(t[2], "ponto", "pontos")} e perdeu ${t[3]}.</b> ${t[2] > t[3] ? "Quando achar um motivo, troque." : t[2] < t[3] ? "Sem motivo novo, fique com a primeira." : "Até aqui, empate."}</p>`);
    if (a && a[3] >= 10) h.push(`<p class="met-f"><b>Ao riscar, você cortou a certa em ${a[2]} de ${a[3]} questões.</b>${a[5] >= 5 ? ` Com duas na mesa, acertou ${pc(a[4], a[5])}%.` : ""}</p>`);
    return h.join("");
  }
  if (window.__SEED) window.__rs = {rsDe, trSoma, trFrase, rsNumeros, run:() => run, rev:() => reviewing, af:() => est.af, pinta:() => renderPlay()};
