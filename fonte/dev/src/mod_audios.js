  // ---------- 17/12/2026: Áudios da revisão passiva (pedido dele: "um ambiente onde eu posso selecionar e ouvir os áudios") ----------
  // A tarefa diária (5h47) grava audios/AAAA-MM-DD.mp3 e atualiza audios/index.json nos arquivos da Central:
  // [{d:"AAAA-MM-DD", f:"audios/AAAA-MM-DD.mp3", min:11, n:15, disc:[...], it:[[disciplina, assunto, gatilho], ...]}]
  // Aqui: lista do mais novo ao mais antigo, player com velocidade, retoma de onde parou e marca "ouvido".
  const AU_K = "audios-pos", AU_OUV = "audios-ouvidos", AU_VEL = "audios-vel";
  const AU_OUVIDO = `<button type="button" class="du-abre" data-ouvido><b>Treino de ouvido</b><span>A Central pergunta em voz alta, espera e responde. Pares e gatilhos dos seus erros, mãos livres.</span></button>`;   // mod_ouvido.js
  let auLista = null, auErr = false, auSel = null;
  const auLer = k => { try { return JSON.parse(lsGet(k) || "{}"); } catch(_){ return {}; } };
  const auGrava = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch(_){} };
  const auData = d => { const [x, s] = String(d || "").split("~"); return x.split("-").reverse().join("/") + (s ? " · " + s : ""); };   // 02/01/2027: "AAAA-MM-DD~música" = versão para decorar
  async function auCarregar(){
    try { const r = await fetch("audios/index.json", {cache:"no-cache"}); if (!r.ok) throw 0; const j = await r.json(); auLista = (Array.isArray(j) ? j : []).slice().sort((a, b) => String(b.d).localeCompare(String(a.d))); auErr = false; }
    catch(_){ auLista = []; auErr = true; }
  }
  async function auAbrir(){
    $("sheet-t").textContent = "🎧 Áudios da revisão";
    $("sheet-body").innerHTML = `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div class="hint">Buscando os áudios.</div></div>`;
    if (typeof folhaAbrir === "function") folhaAbrir({tipo:"audios"}); else $("sheet").hidden = false;
    await Promise.all([auCarregar(), extLigar()]); if (!auSel && auLista.length) auSel = auLista[0].d; auRender();
  }
  function auRender(){
    const b = $("sheet-body"); if (!b || $("sheet").hidden) return;
    if (extOn && extTem()){ extRender(); return; }   // 28/12/2026: áudios do Drive (mod_externos.js)
    if (!auLista.length){ b.innerHTML = extSeg() + AU_OUVIDO + `<p class="hint">${auErr ? "Não consegui abrir a lista de áudios. Os áudios ficam na Central do claude.ai; confira a conexão e abra de novo." : "Ainda não há áudios. O primeiro chega amanhã cedo, junto com a revisão do dia."}</p>`; return; }
    const ouv = auLer(AU_OUV), vel = +(lsGet(AU_VEL) || 1), A = auLista.find(a => a.d === auSel) || auLista[0];
    b.innerHTML = `<div class="au">${extSeg()}${AU_OUVIDO}
      <div class="au-play"><div class="au-tit"><b>Revisão de ${esc(auData(A.d))}</b><span class="hint">${A.n || (A.it || []).length} erros${A.min ? " · " + A.min + " min" : ""}${(A.disc || []).length ? " · " + esc(A.disc.join(", ")) : ""}</span></div>
        <audio id="au-el" controls preload="metadata" src="${esc(A.f)}"></audio>
        <div class="row au-vel" role="group" aria-label="Velocidade">${[1, 1.25, 1.5, 1.75, 2].map(v => `<button type="button" class="btn sm${v === vel ? " primary" : ""}" data-au-vel="${v}">${String(v).replace(".", ",")}x</button>`).join("")}</div>
        ${(A.it || []).length ? `<details class="au-it"><summary>Acompanhar lendo (${A.it.length} gatilhos)</summary><ol>${A.it.map(x => `<li><span class="hint">${esc(x[0])} · ${esc(x[1])}</span><br>${esc(x[2])}</li>`).join("")}</ol></details>` : ""}</div>
      <ul class="au-lista">${auLista.map(a => `<li><button type="button" class="au-item${a.d === A.d ? " on" : ""}" data-au="${esc(a.d)}" aria-pressed="${a.d === A.d}"><span>${ouv[a.d] ? "✓" : "🎧"}</span><b>${esc(auData(a.d))}</b><span class="hint">${a.n || (a.it || []).length} erros${a.min ? " · " + a.min + " min" : ""}</span></button></li>`).join("")}</ul></div>`;
    const el = $("au-el"), pos = auLer(AU_K);
    el.playbackRate = vel;
    el.addEventListener("loadedmetadata", () => { const p = +pos[A.d] || 0; if (p > 5 && p < el.duration - 5) el.currentTime = p; el.playbackRate = vel; }, {once:true});
    el.addEventListener("timeupdate", () => { if ((el._t || 0) + 4 > el.currentTime && el._t <= el.currentTime) return; el._t = el.currentTime; try { hlAtv = Date.now(); } catch(_){} const o = auLer(AU_K); o[A.d] = Math.floor(el.currentTime); auGrava(AU_K, o); });
    el.addEventListener("ended", () => { const o = auLer(AU_OUV); o[A.d] = 1; auGrava(AU_OUV, o); const p = auLer(AU_K); delete p[A.d]; auGrava(AU_K, p); toast("Áudio ouvido até o fim. ✓"); const i = auLista.findIndex(a => a.d === A.d); const li = $("sheet-body").querySelector(`[data-au="${A.d}"] span`); if (li) li.textContent = "✓"; });
  }
  document.addEventListener("click", e => {
    const ab = e.target.closest("[data-au-abrir]"); if (ab){ e.preventDefault(); auAbrir(); return; }
    const it = e.target.closest("[data-au]"); if (it){ auSel = it.dataset.au; auRender(); const el = $("au-el"); if (el) el.play().catch(() => {}); return; }
    const v = e.target.closest("[data-au-vel]"); if (v){ try { localStorage.setItem(AU_VEL, v.dataset.auVel); } catch(_){} const el = $("au-el"); if (el) el.playbackRate = +v.dataset.auVel; $("sheet-body").querySelectorAll("[data-au-vel]").forEach(x => x.classList.toggle("primary", x === v)); }
  });
  // fechar a folha para o áudio
  new MutationObserver(() => { if ($("sheet").hidden){ const el = $("au-el"); if (el) el.pause(); extOn = false; extSolta(); } }).observe($("sheet"), {attributes:true, attributeFilter:["hidden"]});
