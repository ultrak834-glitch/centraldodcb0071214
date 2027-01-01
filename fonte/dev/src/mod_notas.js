  // ---------- 31/12/2026 (v705): Anotações que cobram e questões guardadas ----------
  // A anotação nasce na questão, com as palavras de quem estuda, e vira flashcard com a pergunta que ela responde: anotar sem voltar a puxar da memória não segura nada.
  // Um documento só, meu_banco/anotacoes (fonte "nt"): cards [{f, v, k, d, em, off}]. k = começo do enunciado, para a nota aparecer na mesma questão no Treino, na Revisão e no Teste.
  // A caixa do flashcard é por posição: apagar deixa a vaga (off), nunca tira da lista. Guardadas em est.fav = {id da questão: dia}.
  const NT_ID = "anotacoes", ntK = q => entNorm(q.k || q.e).replace(/[^a-z0-9 ]/g, "").slice(0, 90);
  const ntLote = () => entLotes.find(L => L && L.fonte === "nt"), ntTodas = () => ((ntLote() || {}).cards || []).filter(c => !c.off && c.v);
  const ntDa = q => { const k = ntK(q); return k ? ntTodas().find(c => c.k === k) : null; }, ntFav = id => (est.fav || {})[id];
  // a pergunta sai do próprio enunciado; comprido, fica o começo e a frase final, que é onde está o que a banca quer
  function ntDeixa(q){
    const e = String(q.e || "").replace(/\s+/g, " ").trim(); let d = ""; try { d = ulDeixa({e}); } catch(_){} if (d && d.length <= 150) return d;
    if (!e || /^(Leia|Considere|Assinale)/i.test(e)) return `${String(q.assunto || q.disc || "Esta questão").split(/ — |: /)[0]}: o que decide?`;
    const fs = e.split(/(?<=[.!?]) /), ult = fs.length > 1 && fs[fs.length - 1].length <= 60 ? " " + fs[fs.length - 1].replace(/^(?:De acordo com|Segundo|Nos termos d[aeo]|Conforme) [^,]+, /, "") : ""; const n = 150 - ult.length; return (e.length > n ? e.slice(0, n).replace(/[\s,;]+\S*$/, "") + "…" : e) + (e.length > n ? ult : "");
  }
  function ntForm(q, n){
    return `<div class="dv-c dv-nf"><label>O que você quer lembrar<textarea rows="2" maxlength="400" data-nt="v" placeholder="Com as suas palavras, em uma linha">${esc(n ? n.v : "")}</textarea></label><label>A pergunta que vai cobrar isso<input maxlength="160" data-nt="f" value="${esc(n ? n.f : ntDeixa(q))}"></label>
      <div class="row"><button type="button" class="btn sm primary" data-dv="ns">Guardar</button>${n ? `<button type="button" class="btn ghost sm" data-dv="na">Apagar</button>` : ""}<span class="hint">Volta nos Flashcards do dia até você saber.</span></div></div>`;
  }
  async function ntGrava(cards){
    if (!db || readOnly){ toast("Sem conexão com o banco: a anotação não foi guardada."); return false; }
    const L = ntLote(), doc = {criado_em:L && L.criado_em || today(), at:Date.now(), fonte:"nt", d:"Minhas anotações", t:"Minhas anotações", cards};
    try { await db.collection("meu_banco").doc(NT_ID).set(doc); } catch(e){ handleWriteError(e); return false; }
    entGuardar(entLotes.filter(x => x.id !== NT_ID).concat([Object.assign({id:NT_ID}, doc)])); return true;
  }
  async function ntDoForm(id, k){
    const o = dvM.get(id), box = $(id); if (!o || !box) return; const q = o.q, key = ntK(q), v = (box.querySelector('[data-nt="v"]') || {}).value || "", f = (box.querySelector('[data-nt="f"]') || {}).value || "";
    const cards = ((ntLote() || {}).cards || []).map(c => Object.assign({}, c)), i = cards.findIndex(c => c.k === key && !c.off);
    if (k === "na"){ if (i < 0) return; cards[i] = {off:true, k:"", f:"", v:""}; if (await ntGrava(cards)){ o.h.dv.ab = ""; toast("Anotação apagada."); dvPinta(id); } return; }
    if (v.trim().length < 3){ toast("Escreva o que você quer lembrar."); box.querySelector('[data-nt="v"]').focus(); return; }
    const c = {f:(f.trim() || ntDeixa(q)).slice(0, 160), v:v.trim().slice(0, 400), k:key, d:q.disc || "", em:i >= 0 ? cards[i].em : today()}; if (i >= 0) cards[i] = c; else cards.push(c);
    if (await ntGrava(cards)){ o.h.dv.ab = ""; toast("Anotação guardada. Ela volta nos Flashcards do dia."); dvPinta(id); }
  }
  async function ntGuarda(q){ if (!q.id || !estLoaded || readOnly) return; const m = est.fav ||= {}; if (m[q.id]) delete m[q.id]; else m[q.id] = today(); estSalvar(); }

  // ---------- a lista: menu e busca ----------
  function notasAbre(){ folhaAbrir({tipo:"notas", b:""}); if (!FD) fdLoad().then(() => { if (folha && folha.tipo === "notas"){ folha.manter = true; folhaRender(); } }, () => {}); }
  function ntRender(t, b){
    const p = folha, N = ntTodas(), qi = FD ? new Map(FD.questoes.map(q => [q.id, q])) : new Map(), F = Object.entries(est.fav || {}).sort((a, c) => a[1] < c[1] ? 1 : -1).map(([id]) => qi.get(id)).filter(Boolean), bz = entNorm(p.b), L = bz ? N.filter(c => entNorm(`${c.f} ${c.v} ${c.d}`).includes(bz)) : N, D = new Map(); L.forEach(c => (D.get(c.d || "Outras") || D.set(c.d || "Outras", []).get(c.d || "Outras")).push(c));
    t.textContent = "Anotações e questões guardadas"; const y = b.scrollTop;
    b.innerHTML = `<div class="nt">${N.length || F.length ? `<div class="row">${N.length ? `<button type="button" class="btn primary" data-ntl="treina">Puxar da memória · ${N.length}</button>` : ""}${F.length ? `<button type="button" class="btn${N.length ? "" : " primary"}" data-ntl="refaz">Refazer as guardadas · ${F.length}</button>` : ""}</div>` : ""}
      ${N.length > 5 ? `<input class="nt-b" type="search" data-ntl-b placeholder="Procurar nas anotações" aria-label="Procurar nas anotações" value="${esc(p.b)}">` : ""}
      ${N.length ? [...D].map(([d, l]) => `<section data-disc="${esc(d)}"><h4>${esc(d)}</h4><ul class="nt-l">${l.map(c => `<li><b>${esc(c.f)}</b><p>${esc(c.v)}</p><button type="button" class="lnk" data-ntl="tira" data-k="${esc(c.k)}">Apagar</button></li>`).join("")}</ul></section>`).join("") || `<p class="hint">Nenhuma anotação com isso.</p>` : `<p class="empty"><strong>Nenhuma anotação ainda</strong>Depois do gabarito, toque em Anotar: a nota vira um flashcard e volta até você saber.</p>`}
      ${F.length ? `<section><h4>Questões guardadas</h4><ul class="nt-l">${F.slice(0, 60).map(q => `<li><p>${esc(clip(String(q.e).replace(/\s+/g, " "), 170))}</p><button type="button" class="lnk" data-ntl="solta" data-k="${esc(q.id)}">Tirar</button></li>`).join("")}</ul></section>` : ""}${avListaHtml()}</div>`;
    b.scrollTop = p.manter ? y : 0; p.manter = false;
  }
  $("sheet-body").addEventListener("click", async e => {
    const p = folha, z = p && p.tipo === "notas" && e.target.closest("[data-ntl]"); if (!z) return; const k = z.dataset.ntl;
    if (k === "treina"){ await fdLoad(); abrirFlash({ficha:"MEU-" + NT_ID.slice(0, 6).toUpperCase()}); }
    else if (k === "refaz"){ const ids = Object.entries(est.fav || {}).sort((a, c) => a[1] < c[1] ? -1 : 1).map(x => x[0]).filter(i => FD && FD.questoes.some(q => q.id === i)).slice(0, 20); if (ids.length) abrirTeste({ids, nome:"Questões guardadas"}); }
    else if (k === "avisada"){ await avDevolve(z.dataset.k, ""); p.manter = true; folhaRender(); toast("Ela voltou a entrar."); }
    else if (k === "solta"){ delete (est.fav ||= {})[z.dataset.k]; estSalvar(); p.manter = true; folhaRender(); }
    else if (k === "tira"){ const cards = ((ntLote() || {}).cards || []).map(c => c.k === z.dataset.k && !c.off ? {off:true, k:"", f:"", v:""} : c); if (await ntGrava(cards)){ p.manter = true; folhaRender(); toast("Anotação apagada."); } }
  });
  $("sheet-body").addEventListener("input", e => { if (!folha || folha.tipo !== "notas" || !e.target.hasAttribute("data-ntl-b")) return; folha.b = e.target.value; folha.manter = true; folhaRender(); const i = $("sheet-body").querySelector("[data-ntl-b]"); if (i){ i.focus(); i.setSelectionRange(i.value.length, i.value.length); } });
  if (window.__SEED) window.__nt = {ntTodas, ntDa, ntK, ntGrava, est:() => est};   // só no teste
