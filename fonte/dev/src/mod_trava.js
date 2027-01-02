  // ---------- 02/01/2027 (v729): erro travado sai do lote ----------
  // Nos dados dele, 30 erros com 5 revisões ou mais tomaram 241 das 668 revisões, com 31% de acerto: reler a mesma regra no dia seguinte não resolvia.
  // No 4º erro (e em cada erro depois dele), a questão sai do lote por 7 dias e a regra vai para a Cópia à mão, que volta em D+1, D+3, D+7 e D+15.
  // Quem já estava travado recebe a mesma data só na memória (tvAjusta); o banco muda quando ele responder.
  const TV_N = 4, TV_DIAS = 7, TV_LOTE = 3;
  const tvErros = it => (it && it.historico || []).filter(h => !h.acertou).length, tvE = it => !!it && !it.dominada && tvErros(it) >= TV_N;
  const tvUlt = it => { const h = it.historico || [], u = h[h.length - 1]; return u && !u.acertou && u.data ? u.data : ""; };
  const tvAte = it => { const u = tvE(it) && tvUlt(it); return u ? addDays(u, TV_DIAS) : ""; };
  function tvAjusta(l){ const t = today(); l.forEach(i => { const d = tvAte(i); if (d && d > t && (i.proxima_revisao || "") < d) i.proxima_revisao = limiteProva(i, d); }); return l; }
  const tvPausa = () => { const t = today(); return items.filter(i => tvE(i) && !errArq(i) && naVez(i) && tvUlt(i) && (i.proxima_revisao || "") > t && addDays(tvUlt(i), 1) < (i.proxima_revisao || "")); };
  // no lote do dia, no máximo 3 travados: o resto espera os próximos
  function tvCorta(q){ const t = today(); let n = items.filter(i => tvErros(i) >= TV_N && (i.historico || []).some(h => h.data === t)).length; return q.filter(i => !tvE(i) || ++n <= TV_LOTE); }
  function tvCopia(it){ if (!estLoaded || readOnly || !cpmErro(it)) return false; const m = est.af ||= {}, k = "cop.er:" + it.id, s = m[k]; if (!s || s[0] === 9){ m[k] = [-1, today()]; estSalvar(); } return true; }
  const tvBox = r => r.tv && r.acertou === false ? `<div class="box tv-b"><b>${r.tv} erros nesta questão: sai do lote por uma semana</b><span>Volta em ${br(r.nextDate)}. Até lá, leia a explicação abaixo e escreva a regra à mão.${r.tvCp ? " Ela já é a primeira linha da próxima Cópia à mão." : ""}</span>${r.tvCp ? `<div class="row"><button type="button" class="btn primary" data-cpm="">Copiar à mão agora</button></div>` : ""}</div>` : "";
  // no Caderno, quem está em pausa e quando volta
  function tvMostra(){
    const ref = $("lote-box"); if (!ref) return; let d = $("tv-p"); const l = tvPausa().sort((a, b) => a.proxima_revisao < b.proxima_revisao ? -1 : 1);
    if (!l.length){ if (d) d.remove(); return; } if (!d){ d = document.createElement("details"); d.id = "tv-p"; d.className = "nuc-d tv-p"; ref.after(d); }
    setH(d, `<summary>${l.length > 1 ? `${l.length} erros travados em pausa` : "1 erro travado em pausa"}</summary><p class="hint">Quatro erros ou mais na mesma questão. Cada um volta 7 dias depois do último erro.</p><ul>${l.map(i => `<li><b>${br(i.proxima_revisao)}</b><span>${esc(clip(i.regra || i.assunto || "", 150))}</span></li>`).join("")}</ul><div class="row"><button type="button" class="btn sm" data-cpm="">Copiar à mão</button></div>`);
  }
  if (window.__SEED) window.__tv = {tvE, tvAte, tvPausa, tvCorta, lote:() => batch().map(i => i.id)};
