  // ---------- 28/12/2026 (v696): áudios de fora (NotebookLM, pasta "Audios" do Drive dele) ----------
  // Pedido dele: "puxe os áudios que são gerados no notebook lm e vão pro drive, cria um campo separado pra eu poder ouvir, mas que eu possa saber
  // que eles vieram de fonte externa e não de você". Ficam no banco, na coleção "externos" (só o dono lê e grava), longe de audios/ (revisão diária).
  //   externos/idx         {v, l:[{id, t:título, d:data, s:segundos, p:partes, o:id do arquivo no Drive}]}
  //   externos/a~ID~N      {b} parte N do MP3 em base64
  // 02/01/2027 (pedido dele): a mesma pasta traz os do Gemini. No idx, g:"e" = explicativo do Gemini, g:"m" = música do Gemini, sem g = NotebookLM.
  // extOn: 0 = feitos pela Central, 1 = NotebookLM, 2 = Gemini. extG: a subpasta aberta do Gemini.
  const EXT_COL = "externos";
  let extL = null, extOn = 0, extG = "e", extSel = "", extUrl = "", extSeq = 0;
  const extTem = () => Array.isArray(extL) && extL.length > 0;
  const extDe = () => extL.filter(a => extOn === 2 ? a.g === extG : !a.g);
  const extMin = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  async function extLigar(){
    if (extL || !db) return;
    try { const s = await db.collection(EXT_COL).doc("idx").get(); if (s && s.exists){ const j = dbCopia(s.data()); extL = (j.l || []).slice().sort((a, b) => String(b.d).localeCompare(String(a.d)) || String(a.t).localeCompare(String(b.t), "pt")); } } catch(_){}
  }
  const extBt = (at, v, on, t) => `<button type="button" class="btn sm${on ? " primary" : ""}" ${at}="${v}" aria-pressed="${on}">${t}</button>`;
  function extSeg(){
    if (!extTem()) return "";
    const n = f => extL.filter(f).length;
    return `<div class="row ext-seg" role="group" aria-label="Origem do áudio">${extBt("data-ext", 0, !extOn, "Feitos pela Central")}${extBt("data-ext", 1, extOn === 1, `Fonte externa: NotebookLM (${n(a => !a.g)})`)}${extBt("data-ext", 2, extOn === 2, `Fonte externa: Gemini (${n(a => a.g)})`)}</div>` +
      (extOn === 2 ? `<div class="row ext-seg" role="group" aria-label="Tipo de áudio do Gemini">${extBt("data-ext-g", "e", extG === "e", `Áudios explicativos (${n(a => a.g === "e")})`)}${extBt("data-ext-g", "m", extG === "m", `Músicas (${n(a => a.g === "m")})`)}</div>` : "");
  }
  const extSolta = () => { if (extUrl){ URL.revokeObjectURL(extUrl); extUrl = ""; } };
  async function extArquivo(a){
    const ps = await Promise.all(Array.from({length:a.p}, (_, i) => db.collection(EXT_COL).doc(`a~${a.id}~${i}`).get()));
    const bs = ps.map(x => { if (!x || !x.exists) throw new Error("falta"); const s = atob(x.data().b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; });
    return new Blob(bs, {type:"audio/mpeg"});
  }
  function extRender(tocar){
    const b = $("sheet-body"); if (!b || $("sheet").hidden) return; extSolta();
    const ouv = auLer(AU_OUV), vel = +(lsGet(AU_VEL) || 1), L = extDe(), A = L.find(a => a.id === extSel) || L[0];
    if (!A){ extSeq++; b.innerHTML = `<div class="au">${extSeg()}<p class="hint">Ainda não há áudios aqui. Eles chegam de manhã, da pasta “Audios” do seu Drive.</p></div>`; return; }
    extSel = A.id;
    b.innerHTML = `<div class="au">${extSeg()}<p class="hint" style="margin:0">Estes áudios não foram feitos pela Central: vieram da pasta “Audios” do seu Drive. A Central só toca; confira na lei o que parecer estranho.</p>
      <div class="au-play"><div class="au-tit"><b>${esc(A.t)}</b><span class="hint"><span class="chip warn">Fonte externa: ${A.g ? "Gemini" : "NotebookLM"}</span> ${esc(auData(A.d))} · ${extMin(A.s)}</span></div>
        <audio id="au-el" controls></audio><p class="hint" id="ext-st" role="status">Buscando o áudio…</p>
        <div class="row au-vel" role="group" aria-label="Velocidade">${[1, 1.25, 1.5, 1.75, 2].map(v => `<button type="button" class="btn sm${v === vel ? " primary" : ""}" data-au-vel="${v}">${String(v).replace(".", ",")}x</button>`).join("")}</div></div>
      <ul class="au-lista">${L.map(a => `<li><button type="button" class="au-item${a.id === A.id ? " on" : ""}" data-ext-id="${esc(a.id)}" aria-pressed="${a.id === A.id}"><span>${ouv["x:" + a.id] ? "✓" : "🎧"}</span><b>${esc(a.t)}</b><span class="hint">${esc(auData(a.d))} · ${extMin(a.s)}</span></button></li>`).join("")}</ul></div>`;
    const el = $("au-el"), K = "x:" + A.id, s = ++extSeq;
    el.addEventListener("loadedmetadata", () => { const p = +auLer(AU_K)[K] || 0; if (p > 5 && p < el.duration - 5) el.currentTime = p; el.playbackRate = +(lsGet(AU_VEL) || 1); }, {once:true});
    el.addEventListener("timeupdate", () => { if (Math.abs((el._t || 0) - el.currentTime) < 4) return; el._t = el.currentTime; try { hlAtv = Date.now(); } catch(_){} const o = auLer(AU_K); o[K] = Math.floor(el.currentTime); auGrava(AU_K, o); });
    el.addEventListener("ended", () => { const o = auLer(AU_OUV); o[K] = 1; auGrava(AU_OUV, o); const p = auLer(AU_K); delete p[K]; auGrava(AU_K, p); toast("Áudio ouvido até o fim. ✓"); const li = b.querySelector('.au-item.on span'); if (li) li.textContent = "✓"; });
    extArquivo(A).then(f => { if (s !== extSeq || !el.isConnected) return; extUrl = URL.createObjectURL(f); el.src = extUrl; $("ext-st").textContent = ""; if (tocar) el.play().catch(() => {}); },
      () => { if (s === extSeq && $("ext-st")) $("ext-st").textContent = "Não consegui buscar este áudio agora. Confira a conexão e toque nele de novo."; });
  }
  async function extAbre(){ if (!db){ toast("Espere o banco abrir e tente de novo."); return; } await extLigar(); if (!extTem()){ toast("Os áudios do NotebookLM e do Gemini ficam só na Central do claude.ai, na sua conta."); return; } extOn = 1; auAbrir(); }
  document.addEventListener("click", e => {
    const m = e.target.closest("[data-ext]"); if (m){ extOn = +m.dataset.ext; extSeq++; auRender(); return; }
    const g = e.target.closest("[data-ext-g]"); if (g){ extG = g.dataset.extG; extSeq++; auRender(); return; }
    const a = e.target.closest("[data-ext-id]"); if (a){ extSel = a.dataset.extId; extRender(true); }
  });
  if (window.__SEED) window.__ext = {extAbre, lista:() => extL};
