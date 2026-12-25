  // ---------- 22/12/2026: Treino de ouvido. A Central pergunta em voz alta, espera, responde; a mão só entra para marcar "Não sabia" ----------
  // Usa a voz do próprio aparelho (speechSynthesis), sem IA e sem arquivo. Sem voz em português, os cartões passam no mesmo ritmo, em silêncio.
  // Fila: pares vencidos, regras dos erros de hoje (gatilho → regra) e pares sorteados. "Não sabia" num par marca D+1, como na rodada comum.
  const OUV_N = 20, OUV_PAUSA = [4, 7, 12];
  const OUV_FORA = new Set(["cra", "pal", "vir", "ref"]), OUV_TIT = new Set(["neg", "mor", "teto"]);   // crase, há/a/à, vírgula e $ só se decidem lendo; nos outros três, o título faz parte da pergunta
  let ouvTrava = null;
  // 22/12 (v389): velocidade da voz, guardada no aparelho como o tempo de pausa
  const OUV_VEL = [0.9, 1.05, 1.25, 1.45], ouvVel = () => { const v = +lsGet("ouv-vel"); return OUV_VEL.includes(v) ? v : 1.05; }, ouvVelTx = v => "Voz: " + String(v).replace(".", ",") + "×";
  const ouvVoz = () => { try { const v = speechSynthesis.getVoices().filter(x => /^pt/i.test(x.lang)); return v.find(x => /BR/i.test(x.lang) && x.localService) || v.find(x => /BR/i.test(x.lang)) || v[0] || null; } catch(_){ return null; } };
  function ouvLimpa(s){
    return String(s || "").replace(/\bCPC\b/g, "Código de Processo Civil").replace(/\bCPP\b/g, "Código de Processo Penal").replace(/\bCP\b/g, "Código Penal").replace(/\bCF\b/g, "Constituição").replace(/\barts\. ?/gi, "artigos ").replace(/\bart\. ?/gi, "artigo ")
      .replace(/§§ ?/g, "parágrafos ").replace(/§ ?/g, "parágrafo ").replace(/\bn[ºo°]\.? ?(?=\d)/g, "número ").replace(/\bx\b|×/g, "ou").replace(/[A-ZÀ-Ú]{4,}/g, m => m.toLowerCase()).replace(/→|⇒/g, ": ").replace(/ = /g, ": ").replace(/≠/g, " diferente de ").replace(/[“”"*_#]/g, "").replace(/\s+/g, " ").trim();
  }
  function ouvFila(){
    const par = k => { const [id, n] = k.split("."), f = pmFam(id), it = f[4][+n]; return {k, cab:f[1] + " · " + f[2], p:it[0], tit:OUV_TIT.has(id) ? f[2] + ". " : "", op:f[3].length <= 3 ? f[3].join(", ").replace(/, ([^,]*)$/, " ou $1") + "?" : "Qual é?", r:f[3][it[1]] + ".", c:it[2]}; };
    const da = k => !OUV_FORA.has(k.split(".")[0]), venc = pmVence().filter(da).slice(0, 8), erros = queue().filter(i => i.gatilho && i.regra && i.regra.length <= 260 && i.gatilho.length <= 160).slice(0, 8)
      .map(i => ({e:i.id, cab:i.disciplina + " · " + clip(i.assunto || "", 50), p:i.gatilho, op:"Qual é a regra?", r:"", c:i.regra}));
    const novos = pmMonta(null).concat(pmMonta(null)).filter((k, i, l) => da(k) && l.indexOf(k) === i && !venc.includes(k)), a = venc.concat(novos).slice(0, OUV_N - erros.length).map(par), out = [];
    while (a.length || erros.length){ if (a.length) out.push(a.shift()); if (a.length) out.push(a.shift()); if (erros.length) out.push(erros.shift()); }
    // 22/12: até 4 bizus vencidos entram espalhados na rodada ("Não sabia" volta o bizu para D+1)
    let bz = []; try { bz = shuffle(bzVence()).slice(0, 4).map(bzPor).filter(Boolean).map(bzOuvItem); } catch(_){}
    bz.forEach((x, i) => out.splice(Math.min(out.length, 2 + i * 5), 0, x));
    return out.slice(0, OUV_N + bz.length);
  }
  // 22/12 (v365): revisão do dia em áudio: só o que vence hoje (erros com gatilho e regra, e bizus vencidos), intercalados
  function ouvHojeFila(){
    const er = queue().filter(i => i.regra && i.regra.length <= 300).slice(0, 20).map(i => ({e:i.id, cab:i.disciplina + " · " + clip(i.assunto || "", 50), p:i.gatilho || clip(i.assunto || "", 120), op:"Qual é a regra?", r:"", c:i.regra}));
    let bz = []; try { bz = shuffle(bzVence()).slice(0, 10).map(bzPor).filter(Boolean).map(bzOuvItem); } catch(_){}
    const out = []; while (er.length || bz.length){ if (er.length) out.push(er.shift()); if (er.length) out.push(er.shift()); if (bz.length) out.push(bz.shift()); }
    return out;
  }
  function ouvidoHoje(){
    const f = ouvHojeFila(); if (!f.length){ toast("Nada vence hoje: abrindo a rodada comum."); ouvidoAbre(); return; }
    ouvPara(); folhaAbrir({tipo:"ouvido", fila:f, pos:0, fase:"p", no:[], anda:true, seq:0, pausa:+lsGet("ouv-pausa") || 7, mudo:!ouvVoz(), hoje:true});
    try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(l => { if (folha && folha.tipo === "ouvido") ouvTrava = l; else l.release(); }).catch(() => {}); } catch(_){}
    ouvToca();
  }
  function ouvidoAbre(){
    const f = ouvFila(); if (!f.length){ toast("Nada para ouvir agora."); return; }
    ouvPara(); folhaAbrir({tipo:"ouvido", fila:f, pos:0, fase:"p", no:[], anda:true, seq:0, pausa:+lsGet("ouv-pausa") || 7, mudo:!ouvVoz()});
    try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(l => { if (folha && folha.tipo === "ouvido") ouvTrava = l; else l.release(); }).catch(() => {}); } catch(_){}
    if (folha.mudo && "speechSynthesis" in window) try { speechSynthesis.onvoiceschanged = () => { if (folha && folha.tipo === "ouvido" && ouvVoz()){ folha.mudo = false; folhaRender(); } }; } catch(_){}
    ouvToca();
  }
  function ouvPara(){ try { speechSynthesis.cancel(); } catch(_){} if (ouvTrava){ try { ouvTrava.release(); } catch(_){} ouvTrava = null; } }
  // fala e só segue quando termina; o prazo cobre aparelhos que não avisam o fim da fala
  function ouvFala(txt, vale){
    const t = ouvLimpa(txt), teto = 1200 + t.length * (folha && folha.mudo ? 45 : 110 * 1.05 / ouvVel());
    return new Promise(ok => {
      let fim = false; const acaba = () => { if (!fim){ fim = true; ok(); } }; const v = ouvVoz();
      if (!v || !vale()){ setTimeout(acaba, vale() ? teto : 0); return; }
      try { const u = new SpeechSynthesisUtterance(t); u.lang = v.lang; u.voice = v; u.rate = ouvVel(); u.onend = acaba; u.onerror = acaba; speechSynthesis.speak(u); } catch(_){}
      setTimeout(acaba, teto);
    });
  }
  async function ouvToca(){
    const p = folha, s = ++p.seq, vale = () => folha === p && p.seq === s && p.anda, dorme = ms => new Promise(r => setTimeout(r, ms));
    while (vale() && p.pos < p.fila.length){
      const x = p.fila[p.pos]; hlAtv = Date.now();   // ouvir conta nas horas líquidas, mesmo sem tocar na tela
      if (p.fase === "p"){ folhaRender(); await ouvFala((x.tit || "") + x.p + (/[.?!]$/.test(x.p) ? " " : ". ") + x.op, vale); if (!vale()) return; p.fase = "s"; folhaRender(); await dorme(p.pausa * 1000); if (!vale()) return; p.fase = "r"; }
      folhaRender(); await ouvFala((x.r ? x.r + " " : "") + x.c, vale); if (!vale()) return;
      await dorme(1600); if (!vale()) return; p.pos++; p.fase = "p";
    }
    if (vale()){ ouvPara(); folhaRender(); }
  }
  function ouvRender(t, b){
    const p = folha; t.textContent = "Treino de ouvido";
    if (p.pos >= p.fila.length){
      b.innerHTML = `<div class="pm pm-fim"><strong>${p.fila.length} perguntas${p.no.length ? `, ${p.no.length} que você não sabia` : ""}</strong>${p.no.length ? `<h4>Guarde</h4><ul>${p.no.map(x => `<li><b>${esc(x.r || x.p)}</b><span>${esc(x.c)}</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-ouvido>Mais uma rodada</button><button type="button" class="btn" data-ouv="sai">Fechar</button></div></div>`; return;
    }
    const x = p.fila[p.pos], r = p.fase === "r", marcado = p.no.includes(x);
    b.innerHTML = `<div class="pm ouv"><div class="pm-cab"><span>${esc(x.cab)}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="pm-sit">${esc(x.p)}</p><p class="ouv-op">${esc(x.op)}</p>
      <div class="ouv-r" aria-live="polite">${r ? `${x.r ? `<b>${esc(x.r)}</b> ` : ""}${esc(x.c)}` : `<span class="ouv-esp${p.fase === "s" && p.anda ? " anda" : ""}" style="--s:${p.pausa}s"><i></i></span><span class="hint">${p.fase === "s" ? "Responda em voz alta" : p.mudo ? "Leia" : "Ouça"}</span>`}</div>
      <button type="button" class="btn big${marcado ? "" : " primary"}" data-ouv="no"${marcado ? " disabled" : ""}>${marcado ? "Marcada para rever" : "Não sabia"}</button>
      <div class="row"><button type="button" class="btn" data-ouv="anda">${p.anda ? "Pausar" : "Continuar"}</button><button type="button" class="btn" data-ouv="pula">${r ? "Próxima" : "Ver resposta"}</button><button type="button" class="btn" data-ouv="pausa">Tempo: ${p.pausa} s</button>${p.mudo ? "" : `<button type="button" class="btn" data-ouv="vel" aria-label="Velocidade da voz">${ouvVelTx(ouvVel())}</button>`}</div>
      ${p.mudo ? `<p class="hint">Este aparelho não tem voz em português aqui: os cartões passam sozinhos, no mesmo ritmo.</p>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    if (!folha || folha.tipo !== "ouvido") return; const x = e.target.closest("button[data-ouv]"); if (!x) return; const p = folha, a = x.dataset.ouv;
    if (a === "sai"){ folhaFechar(); return; }
    if (a === "no"){ const c = p.fila[p.pos]; if (!p.no.includes(c)){ p.no.push(c); if (c.k){ (est.pm ||= {})[c.k] = [0, pmDias(1)]; estSalvar(); } if (c.bz){ (est.bz ||= {})[c.bz] = [0, bzDias(1)]; estSalvar(); } } if (p.fase !== "r"){ p.fase = "r"; ouvCorta(); } else folhaRender(); return; }
    if (a === "anda"){ p.anda = !p.anda; if (p.anda) ouvCorta(); else { p.seq++; try { speechSynthesis.cancel(); } catch(_){} folhaRender(); } return; }
    if (a === "pula"){ if (p.fase === "r"){ p.pos++; p.fase = "p"; } else p.fase = "r"; p.anda = true; ouvCorta(); return; }
    if (a === "vel"){ const v = OUV_VEL[(OUV_VEL.indexOf(ouvVel()) + 1) % OUV_VEL.length]; lsSet("ouv-vel", String(v)); x.textContent = ouvVelTx(v); toast("Vale a partir da próxima fala."); }
    if (a === "pausa"){ p.pausa = OUV_PAUSA[(OUV_PAUSA.indexOf(p.pausa) + 1) % OUV_PAUSA.length]; lsSet("ouv-pausa", String(p.pausa)); x.textContent = `Tempo: ${p.pausa} s`; }
  });
  function ouvCorta(){ try { speechSynthesis.cancel(); } catch(_){} if (folha.pos >= folha.fila.length){ folha.seq++; ouvPara(); folhaRender(); } else ouvToca(); }
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-ouvido]"); if (x){ e.preventDefault(); ouvidoAbre(); } });
