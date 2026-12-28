  // ---------- 28/12/2026 (v696): áudios de fora (NotebookLM, pasta "Audios" do Drive dele) ----------
  // Pedido dele: "puxe os áudios que são gerados no notebook lm e vão pro drive, cria um campo separado pra eu poder ouvir, mas que eu possa saber
  // que eles vieram de fonte externa e não de você". Ficam no banco, na coleção "externos" (só o dono lê e grava), longe de audios/ (revisão diária).
  //   externos/idx         {v, l:[{id, t:título, d:data, s:segundos, p:partes, o:id do arquivo no Drive}]}
  //   externos/a~ID~N      {b} parte N do MP3 em base64
  const EXT_COL = "externos";
  let extL = null, extOn = false, extSel = "", extUrl = "", extSeq = 0;
  const extTem = () => Array.isArray(extL) && extL.length > 0;
  const extMin = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  async function extLigar(){
    if (extL || !db) return;
    try { const s = await db.collection(EXT_COL).doc("idx").get(); if (s && s.exists){ const j = dbCopia(s.data()); extL = (j.l || []).slice().sort((a, b) => String(b.d).localeCompare(String(a.d)) || String(a.t).localeCompare(String(b.t), "pt")); } } catch(_){}
  }
  function extSeg(){ return extTem() ? `<div class="row ext-seg" role="group" aria-label="Origem do áudio"><button type="button" class="btn sm${extOn ? "" : " primary"}" data-ext="0" aria-pressed="${!extOn}">Feitos pela Central</button><button type="button" class="btn sm${extOn ? " primary" : ""}" data-ext="1" aria-pressed="${extOn}">Fonte externa: NotebookLM (${extL.length})</button></div>` : ""; }
  const extSolta = () => { if (extUrl){ URL.revokeObjectURL(extUrl); extUrl = ""; } };
  async function extArquivo(a){
    const ps = await Promise.all(Array.from({length:a.p}, (_, i) => db.collection(EXT_COL).doc(`a~${a.id}~${i}`).get()));
    const bs = ps.map(x => { if (!x || !x.exists) throw new Error("falta"); const s = atob(x.data().b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; });
    return new Blob(bs, {type:"audio/mpeg"});
  }
  function extRender(tocar){
    const b = $("sheet-body"); if (!b || $("sheet").hidden) return; extSolta();
    const ouv = auLer(AU_OUV), vel = +(lsGet(AU_VEL) || 1), A = extL.find(a => a.id === extSel) || extL[0]; extSel = A.id;
    b.innerHTML = `<div class="au">${extSeg()}<p class="hint" style="margin:0">Estes áudios não foram feitos pela Central: vieram da pasta “Audios” do seu Drive. A Central só toca; confira na lei o que parecer estranho.</p>
      <div class="au-play"><div class="au-tit"><b>${esc(A.t)}</b><span class="hint"><span class="chip warn">Fonte externa</span> ${esc(auData(A.d))} · ${extMin(A.s)}</span></div>
        <audio id="au-el" controls></audio><p class="hint" id="ext-st" role="status">Buscando o áudio…</p>
        <div class="row au-vel" role="group" aria-label="Velocidade">${[1, 1.25, 1.5, 1.75, 2].map(v => `<button type="button" class="btn sm${v === vel ? " primary" : ""}" data-au-vel="${v}">${String(v).replace(".", ",")}x</button>`).join("")}</div></div>
      <ul class="au-lista">${extL.map(a => `<li><button type="button" class="au-item${a.id === A.id ? " on" : ""}" data-ext-id="${esc(a.id)}" aria-pressed="${a.id === A.id}"><span>${ouv["x:" + a.id] ? "✓" : "🎧"}</span><b>${esc(a.t)}</b><span class="hint">${esc(auData(a.d))} · ${extMin(a.s)}</span></button></li>`).join("")}</ul></div>`;
    const el = $("au-el"), K = "x:" + A.id, s = ++extSeq;
    el.addEventListener("loadedmetadata", () => { const p = +auLer(AU_K)[K] || 0; if (p > 5 && p < el.duration - 5) el.currentTime = p; el.playbackRate = +(lsGet(AU_VEL) || 1); }, {once:true});
    el.addEventListener("timeupdate", () => { if (Math.abs((el._t || 0) - el.currentTime) < 4) return; el._t = el.currentTime; try { hlAtv = Date.now(); } catch(_){} const o = auLer(AU_K); o[K] = Math.floor(el.currentTime); auGrava(AU_K, o); });
    el.addEventListener("ended", () => { const o = auLer(AU_OUV); o[K] = 1; auGrava(AU_OUV, o); const p = auLer(AU_K); delete p[K]; auGrava(AU_K, p); toast("Áudio ouvido até o fim. ✓"); const li = b.querySelector('.au-item.on span'); if (li) li.textContent = "✓"; });
    extArquivo(A).then(f => { if (s !== extSeq || !el.isConnected) return; extUrl = URL.createObjectURL(f); el.src = extUrl; $("ext-st").textContent = ""; if (tocar) el.play().catch(() => {}); },
      () => { if (s === extSeq && $("ext-st")) $("ext-st").textContent = "Não consegui buscar este áudio agora. Confira a conexão e toque nele de novo."; });
  }
  async function extAbre(){ if (!db){ toast("Espere o banco abrir e tente de novo."); return; } await extLigar(); if (!extTem()){ toast("Os áudios do NotebookLM ficam só na Central do claude.ai, na sua conta."); return; } extOn = true; auAbrir(); }
  document.addEventListener("click", e => {
    const m = e.target.closest("[data-ext]"); if (m){ extOn = m.dataset.ext === "1"; extSeq++; auRender(); return; }
    const a = e.target.closest("[data-ext-id]"); if (a){ extSel = a.dataset.extId; extRender(true); }
  });
  if (window.__SEED) window.__ext = {extAbre, lista:() => extL};
