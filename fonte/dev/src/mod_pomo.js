  // ---------- 08/11/2026: cronômetro Pomodoro (pedido dele: "um pequeno campo, fácil de acessar, só para controlar as sessões") ----------
  // Botão fixo no canto inferior direito, em todas as abas. Abre um painel pequeno: foco 25 min e pausa 5 min (a cada 4 focos,
  // pausa longa de 15), ou 50/10 (longa de 20). A fase seguinte não começa sozinha: ao fim, toca um aviso e espera o toque.
  // Estado só neste aparelho (localStorage): o tempo segue certo se a página recarregar, porque guarda a hora do fim.
  // Não marca nada no plano nem na constância.
  const POMO_K = "cad-pomo", POMO_P = {"25": {foco:25, pausa:5, longa:15}, "50": {foco:50, pausa:10, longa:20}};
  const POMO_N = {foco:"Foco", pausa:"Pausa", longa:"Pausa longa"};
  let pomo = (() => { try { return JSON.parse(localStorage.getItem(POMO_K)) || null; } catch(e){ return null; } })();
  if (!pomo || !POMO_P[pomo.preset]) pomo = {preset:"25", fase:"foco", fim:null, resta:null, ciclo:0, dias:{}};
  if (!pomo.dias) pomo.dias = {};
  const pomoSalva = () => { try { localStorage.setItem(POMO_K, JSON.stringify(pomo)); } catch(e){} };
  const pomoDur = f => POMO_P[pomo.preset][f] * 60;
  const pomoResta = () => pomo.fim ? Math.max(0, Math.round((pomo.fim - Date.now()) / 1000)) : (pomo.resta != null ? pomo.resta : pomoDur(pomo.fase));
  const pomoFmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  let pomoAudio = null;
  function pomoBip(){
    try {
      const a = pomoAudio; if (!a) return;
      [0, 0.35, 0.7].forEach(t => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = 0.15;
        o.connect(g); g.connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.2); });
    } catch(e){}
    try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch(e){}
  }
  const pomoEl = document.createElement("div");
  pomoEl.className = "pomo"; pomoEl.id = "pomo";
  // 09/12/2026 (Pomodoro 2.0): anel do tempo, 4 bolinhas do ciclo, meta de recuperação ativa (vem do passo de agora da Sessão
  // ou escrita à mão) e, nos 5 min finais do foco, o fechamento em 3 toques com atalho para registrar na Sessão.
  pomoEl.innerHTML = `<div class="pomo-pn" id="pomo-pn" hidden role="dialog" aria-label="Pomodoro">
      <div class="pomo-top"><span class="pomo-ft"><span class="pomo-ic" id="pomo-ic" aria-hidden="true">🎯</span><b id="pomo-fase">Foco</b></span><button type="button" class="pomo-x" id="pomo-x" aria-label="Fechar o Pomodoro">✕</button></div>
      <div class="pomo-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="pomo-trk" cx="60" cy="60" r="52"/><circle class="pomo-arc" id="pomo-arc" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>
        <div class="pomo-c"><div class="pomo-t" id="pomo-t" aria-live="off">25:00</div><div class="pomo-de" id="pomo-de">de 25 min</div></div></div>
      <div class="pomo-dots" id="pomo-dots" aria-hidden="true"></div>
      <div class="pomo-meta" id="pomo-meta-w"><label for="pomo-meta">Meta deste foco <small id="pomo-meta-src"></small></label>
        <p class="pomo-mt" id="pomo-meta-ses" hidden></p><input id="pomo-meta" type="text" maxlength="120" autocomplete="off" enterkeyhint="done"></div>
      <p class="pomo-mt" id="pomo-mt" hidden></p>
      <div class="pomo-ck" id="pomo-ck" hidden><b>Fechamento · 5 min finais</b>
        <label><input type="checkbox" data-pomo-ck="0"><span>Contei quantas fiz e quantas acertei</span></label>
        <label><input type="checkbox" data-pomo-ck="1"><span>Mandei cada erro para o Caderno</span></label>
        <label><input type="checkbox" data-pomo-ck="2"><span>Escrevi 1 gatilho de cabeça</span></label>
        <button type="button" class="btn sm" id="pomo-reg">Registrar na Sessão de hoje</button></div>
      <div class="pomo-acts"><button type="button" class="btn primary" id="pomo-go">Começar</button><button type="button" class="btn pomo-ib" id="pomo-pula" title="Pular para a próxima fase" aria-label="Pular">⏭</button><button type="button" class="btn pomo-ib" id="pomo-zera" title="Zerar: volta ao foco 1" aria-label="Zerar">↺</button></div>
      <div class="pomo-pre" role="group" aria-label="Duração"><button type="button" data-pomo-pre="25">25/5</button><button type="button" data-pomo-pre="50">50/10</button></div>
      <p class="hint" id="pomo-hj" style="margin:0"></p>
    </div>
    <button type="button" class="pomo-fab" id="pomo-fab" aria-expanded="false" aria-controls="pomo-pn">Pomodoro</button>`;
  document.body.appendChild(pomoEl);
  let pomoEd = false;
  const pomoMetaSes = () => { const h = document.querySelector("#h-nuc .nuc-hero"); return (h && h.dataset.pomoMeta) || ""; };
  function pomoRender(){
    const s = pomoResta(), roda = !!pomo.fim, T = today(), dh = pomo.dias[T] || {n:0, min:0}, n = dh.n, aberto = !$("pomo-pn").hidden;
    const dur = pomoDur(pomo.fase), foco = pomo.fase === "foco", meio = pomo.resta != null && pomo.resta < dur, ativo = roda || meio;
    const p = Math.max(0, Math.min(100, Math.round((1 - s / dur) * 1000) / 10));
    $("pomo-fase").textContent = POMO_N[pomo.fase] + (foco ? ` ${pomo.ciclo % 4 + 1} de 4` : "");
    $("pomo-ic").textContent = foco ? "🎯" : "☕";
    $("pomo-t").textContent = pomoFmt(s);
    $("pomo-de").textContent = `de ${POMO_P[pomo.preset][pomo.fase]} min`;
    $("pomo-arc").setAttribute("stroke-dashoffset", String(100 - p)); $("pomo-arc").style.opacity = p > 0 ? "1" : "0";
    $("pomo-pn").classList.toggle("pausa", !foco); $("pomo-pn").classList.toggle("roda", roda);
    $("pomo-go").textContent = roda ? "Pausar" : meio ? "Continuar" : foco ? "Começar foco" : "Começar pausa";
    $("pomo-go").dataset.ic = roda ? "pausa" : "play";
    document.querySelectorAll("[data-pomo-pre]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.pomoPre === pomo.preset)));
    const fe = pomo.ciclo % 4;
    $("pomo-dots").innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < fe ? "ok" : i === fe && foco ? "ag" : ""}"></i>`).join("");
    $("pomo-hj").textContent = n ? `Hoje: ${n} ${n > 1 ? "focos concluídos" : "foco concluído"} (${fmtT(dh.min)}).` : "Hoje: nenhum foco concluído ainda.";
    // meta: digitável antes de começar; durante o foco vira uma linha fixa
    const mi = $("pomo-meta"), ms = pomoMetaSes();
    $("pomo-meta-w").hidden = !foco || ativo;
    const daSes = !!ms && !pomoEd && !pomo.metaTxt;   // meta da Sessão em texto inteiro; "trocar" abre o campo
    if (document.activeElement !== mi) mi.value = pomo.metaTxt || "";
    mi.placeholder = ms || "Ex.: 10 questões de crase sem reler"; mi.hidden = daSes;
    $("pomo-meta-ses").hidden = !daSes; $("pomo-meta-ses").innerHTML = daSes ? `🎯 ${esc(ms)} <button type="button" class="lnk" id="pomo-meta-ed">trocar</button>` : "";
    $("pomo-meta-src").textContent = daSes ? "· da Sessão de hoje" : "";
    $("pomo-pn").classList.toggle("ativo", ativo);
    $("pomo-mt").hidden = !(foco && ativo && pomo.meta); $("pomo-mt").textContent = pomo.meta ? "🎯 " + pomo.meta : "";
    // fechamento: nos 5 min finais do foco e na pausa que vem depois dele (até marcar os 3)
    const ck = pomo.ck || [], tudo = [0, 1, 2].every(i => ck[i]);
    $("pomo-ck").hidden = !((foco && ativo && s <= 300) || (!foco && pomo.fechar && !tudo));
    document.querySelectorAll("[data-pomo-ck]").forEach(c => { c.checked = !!ck[+c.dataset.pomoCk]; });
    const fab = $("pomo-fab");
    fab.textContent = ativo ? `${foco ? "Foco" : "Pausa"} ${pomoFmt(s)}${roda ? "" : " ⏸"}` : "Pomodoro";
    fab.classList.toggle("on", roda); fab.classList.toggle("pausa", !foco); fab.classList.toggle("meio", meio && !roda);
    fab.style.setProperty("--p", p + "%");
    fab.setAttribute("aria-expanded", String(aberto));
  }
  function pomoFimFase(){
    const T = today();
    if (pomo.fase === "foco"){
      const dh = pomo.dias[T] = pomo.dias[T] || {n:0, min:0}; dh.n++; dh.min += POMO_P[pomo.preset].foco; pomo.ciclo++;
      if (typeof nucFocoAdd === "function") try { nucFocoAdd(POMO_P[pomo.preset].foco); } catch(_){}   // 09/12/2026: horas líquidas na Sessão
      Object.keys(pomo.dias).sort().slice(0, -14).forEach(d => delete pomo.dias[d]);
      pomo.fase = pomo.ciclo % 4 === 0 ? "longa" : "pausa";
      toast(pomo.fase === "longa" ? "4 focos feitos. Feche o foco (3 toques) e faça a pausa longa, longe da tela." : "Foco concluído. Feche o foco (3 toques) e faça a pausa: levante, água, longe do celular.");
      pomo.fechar = ![0, 1, 2].every(i => (pomo.ck || [])[i]); if (pomo.fechar) $("pomo-pn").hidden = false;
    } else { pomo.fase = "foco"; toast("Pausa acabou. Comece o próximo foco."); }
    pomo.fim = null; pomo.resta = null;
    pomoSalva(); pomoBip(); pomoRender();
  }
  $("pomo-fab").addEventListener("click", () => { const p = $("pomo-pn"); p.hidden = !p.hidden; pomoRender(); });
  $("pomo-x").addEventListener("click", () => { $("pomo-pn").hidden = true; pomoRender(); });
  $("pomo-go").addEventListener("click", () => {
    try { if (!pomoAudio) pomoAudio = new (window.AudioContext || window.webkitAudioContext)(); if (pomoAudio.state === "suspended") pomoAudio.resume(); } catch(e){}
    if (pomo.fim){ pomo.resta = pomoResta(); pomo.fim = null; }
    else {
      if (pomo.fase === "foco" && pomo.resta == null){ pomo.meta = ($("pomo-meta").value || "").trim() || pomoMetaSes(); pomo.metaTxt = ""; pomoEd = false; pomo.ck = [false, false, false]; pomo.fechar = false; }
      pomo.fim = Date.now() + pomoResta() * 1000; pomo.resta = null;
    }
    pomoSalva(); pomoRender();
  });
  $("pomo-pula").addEventListener("click", () => {
    if (pomo.fase === "foco"){ pomo.fase = "pausa"; } else pomo.fase = "foco";   // pular não conta foco como feito
    pomo.fim = null; pomo.resta = null; pomoSalva(); pomoRender();
  });
  $("pomo-zera").addEventListener("click", () => { pomo.fim = null; pomo.resta = null; pomo.fase = "foco"; pomo.ciclo = 0; pomo.fechar = false; pomoSalva(); pomoRender(); });
  $("pomo-meta").addEventListener("input", e => { pomo.metaTxt = e.target.value; pomoSalva(); $("pomo-meta-src").textContent = ""; });
  $("pomo-meta-w").addEventListener("click", e => {
    if (!e.target.closest("#pomo-meta-ed")) return;
    pomoEd = true; pomoRender(); const mi = $("pomo-meta"); mi.value = pomoMetaSes(); pomo.metaTxt = mi.value; pomoSalva(); mi.focus(); mi.select();
  });
  $("pomo-meta").addEventListener("keydown", e => { if (e.key === "Enter"){ e.preventDefault(); e.target.blur(); } });
  $("pomo-ck").addEventListener("change", e => {
    const c = e.target.closest("[data-pomo-ck]"); if (!c) return;
    pomo.ck = pomo.ck || [false, false, false]; pomo.ck[+c.dataset.pomoCk] = c.checked;
    if ([0, 1, 2].every(i => pomo.ck[i])){ pomo.fechar = false; toast("Foco fechado. Agora sim, pausa."); }
    pomoSalva(); pomoRender();
  });
  $("pomo-reg").addEventListener("click", () => {
    const t = $("tab-hoje"); if (t) t.click();
    if (innerWidth <= 640) $("pomo-pn").hidden = true;
    setTimeout(() => { const h = document.querySelector("#h-nuc .nuc-hero"); if (!h) return; h.scrollIntoView({block:"start"}); const i = h.querySelector("form[data-nuc-hf] input"); if (i) i.focus({preventScroll:true}); }, 80);
    pomoRender();
  });
  document.querySelectorAll("[data-pomo-pre]").forEach(b => b.addEventListener("click", () => {
    if (pomo.preset === b.dataset.pomoPre) return;
    pomo.preset = b.dataset.pomoPre; pomo.fim = null; pomo.resta = null; pomoSalva(); pomoRender();
  }));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("pomo-pn").hidden){ $("pomo-pn").hidden = true; pomoRender(); } });
  setInterval(() => { if (pomo.fim && Date.now() >= pomo.fim) pomoFimFase(); else if (pomo.fim) pomoRender(); }, 1000);
  if (pomo.fim && Date.now() >= pomo.fim) pomoFimFase(); else pomoRender();
