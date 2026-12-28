  // ---------- 22/12/2026: Duelo. O erro vencido que hoje não cabe no lote, só com duas alternativas: a certa e a que foi marcada ----------
  // Serve para a fila que passou do tamanho do lote: 12 decisões em poucos minutos. Não dá alta nem muda a etapa (isso continua só na
  // revisão completa): acertou, volta em D+3; errou, segue vencido e vai para a frente da fila. Grava `duelo:[dia, 0|1]` no erro.
  const DU_N = 12, DU_FORA = /Racioc|Matem/;
  const duServe = it => { const a = it.alternativas, m = it.marcada, g = it.gabarito; return !!(a && a[g] && a[m] && m !== g && String(a[g]).trim() !== String(a[m]).trim() && it.enunciado && it.enunciado.length <= 620 && !DU_FORA.test(it.disciplina || "")
    && !/(assinale|marque|indique).{0,60}(incorret|exce)/i.test(it.enunciado + "") && !falhou((it.historico || []).slice(-1)[0] || {acertou:true}) && !(it.duelo && it.duelo[0] === today())); };
  function duLista(){ const b = new Set(batch().map(i => i.id)); return queue().filter(i => !b.has(i.id) && duServe(i)); }
  // errou no duelo e ainda não reviu por inteiro: entra na frente da disciplina (app.js, reinc)
  const duPeso = it => { if (!it.duelo || it.duelo[1]) return 0; const h = (it.historico || []).slice(-1)[0]; return !h || h.data < it.duelo[0] ? 3 : 0; };
  function dueloAbre(){
    const l = duLista().slice(0, DU_N); if (!l.length){ toast("Nenhum erro para o duelo agora."); return; }
    folhaAbrir({tipo:"duelo", fila:l.map(i => ({it:i, op:Math.random() < .5 ? [i.gabarito, i.marcada] : [i.marcada, i.gabarito]})), pos:0, esc:null, ok:0, no:[], t0:Date.now()});
  }
  async function duResp(n){
    const p = folha, x = p.fila[p.pos], it = x.it, t = today(); if (!x || p.esc != null) return;
    p.esc = n; const certo = x.op[n] === it.gabarito; if (certo) p.ok++; else p.no.push(it);
    folha.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-du-prox]"); if (b) b.focus({preventScroll:true});
    if (readOnly) return;
    const patch = {duelo:[t, certo ? 1 : 0]}; if (certo) patch.proxima_revisao = limiteProva(it, addDays(t, 3));
    try { await db.collection("erros").doc(it.id).update(patch); } catch(e){ handleWriteError(e); }
  }
  function duRender(t, b){
    const p = folha; t.textContent = "Duelo: a certa e a que você marcou";
    if (p.pos >= p.fila.length){
      const n = p.fila.length, mais = duLista().filter(i => !p.fila.some(x => x.it.id === i.id)).length;
      b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${n} decididos</strong><p>${p.ok ? `${p.ok} ${p.ok > 1 ? "voltam" : "volta"} em 3 dias` : ""}${p.ok && p.no.length ? "; " : ""}${p.no.length ? `${p.no.length} ${p.no.length > 1 ? "vão" : "vai"} para a frente da fila` : ""}. Tempo: ${Math.max(1, Math.round((Date.now() - p.t0) / 60000))} min.</p>${p.no.length ? `<h4>Para rever por inteiro</h4><ul>${p.no.map(i => `<li><b>${esc(clip(i.assunto || i.disciplina, 80))}</b><span>${esc(clip(i.regra || "", 170))}</span></li>`).join("")}</ul>` : ""}<div class="row">${mais ? `<button type="button" class="btn primary" data-duelo>Mais ${Math.min(mais, DU_N)}</button>` : ""}<button type="button" class="btn${mais ? "" : " primary"}" data-du-sai>Fechar</button></div></div>`; return;
    }
    const x = p.fila[p.pos], it = x.it, r = p.esc != null;
    b.innerHTML = `<div class="pm du"><div class="pm-cab"><span>${esc(it.disciplina)} · ${esc(clip(it.assunto || "", 60))}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="pm-sit">${esc(it.enunciado)}</p>
      <div class="pm-op" role="group" aria-label="Escolha">${x.op.map((l, i) => `<button type="button" data-du="${i}" class="${r ? l === it.gabarito ? "certa" : i === p.esc ? "errada" : "apaga" : ""}"${r ? " disabled" : ""}>${dfAlt(it.alternativas, l, r ? it.marcada : "", it.gabarito, r)}${r && l === it.gabarito ? " ✓" : r && i === p.esc ? " ✗" : ""}</button>`).join("")}</div>
      ${r ? `${it.regra ? `<div class="pm-pq" role="status"><b>Regra:</b> ${esc(it.regra)}${it.gatilho ? `<br><b>Gatilho:</b> ${esc(it.gatilho)}` : ""}</div>` : ""}${artDoErro(it, x.op[p.esc] !== it.gabarito)}<button type="button" class="btn big primary" data-du-prox>${p.pos + 1 < p.fila.length ? "Próximo" : "Ver resultado"}</button>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    if (!folha || folha.tipo !== "duelo") return; const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.du != null) duResp(+x.dataset.du);
    else if (x.dataset.duProx != null){ folha.pos++; folha.esc = null; folhaRender(); }
    else if (x.dataset.duSai != null) folhaFechar();
  });
  document.addEventListener("keydown", e => { if (!folha || folha.tipo !== "duelo" || folha.esc != null || e.ctrlKey || e.metaKey || e.altKey) return; const b = /^[12]$/.test(e.key) && document.querySelector(`#sheet-body [data-du="${e.key - 1}"]`); if (b){ e.preventDefault(); b.click(); } });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-duelo]"); if (x){ e.preventDefault(); dueloAbre(); } });
  function duBotao(){
    const box = $("lote-box"); if (!box) return; let b = $("du-abre"); const n = duLista().length;
    if (!n){ if (b) b.remove(); return; }
    if (!b){ b = document.createElement("button"); b.id = "du-abre"; b.type = "button"; b.className = "du-abre"; b.dataset.duelo = ""; }
    const h = `<b>Duelo · ${n} ${n > 1 ? "erros vencidos" : "erro vencido"} fora do lote</b><span>Duas alternativas: a certa e a que você marcou. ${Math.min(n, DU_N)} em ${Math.max(1, Math.ceil(Math.min(n, DU_N) / 3))} min.</span>`; if (b._h !== h) b.innerHTML = b._h = h;
    // com lote para fazer, ele vem antes; o Duelo fica depois da questão e sobe quando o lote acaba
    const antes = batch().length ? $("review") : box; if (antes.nextElementSibling !== b) antes.after(b);
  }
