  // ---------- 31/12/2026: Explique antes de ver a regra e certeza medida na hora ----------
  // Pedido dele: comparar com as grandes plataformas e seguir o que os estudos comprovam. Nos dados dele, quem erra na revisão erra de novo no dia
  // seguinte metade das vezes: a correção era só lida. Agora, no erro (e no acerto por chute), ele diz por que a certa é a certa antes de a regra
  // aparecer (autoexplicação: Bisra e colegas, 2018, 64 estudos, g = 0,55, com resposta aberta). Escrever, falar em voz alta ou pular: um toque.
  // Grava em erros/<id>.exp = [{d:dia, t:texto} | {d, v:1 (falou)}], as 3 últimas; não mexe em etapa, data nem histórico.
  const EX_K = "cad-explica", exOn = () => lsGet(EX_K) !== "0";
  const exRegra = r => r.mode === "espelho" && r.mq ? rvPrim(r.it, r.mq) : (r.it && r.it.regra) || "";   // v710: a mesma regra que vem primeiro na tela
  const exPede = r => !!(r && r.revealed && (r.acertou === false || r.chute) && !r.pratica && r.gd !== "passos" && !r.exOk && !readOnly && exRegra(r) && exOn());
  // o que a regra tem de decisivo: número, palavra que muda o sentido, termo em maiúsculas e o resto; compara com o que ele escreveu
  const EX_MUDA = /^(salvo|exceto|vedad|nunca|somente|apenas|proib|obrig|facult|depend|indepen|dispens|sem|nao|nem|pode|podem|deve|devem|antes|depois|mesmo|ainda|prescin|imprescin|gratuit|oficio|unic|exclus)/;
  // número de artigo, parágrafo, inciso ou lei não é o que decide: "arts. 41 e 42", "§ 2º", "Lei 9.099/95"
  const EX_ART = /(?:\barts?\.?\s*(?:[\d.]+[ºª]?(?:-[A-Z])?\s*(?:,|e|a|ao)\s*)*|\b(?:inc|s[úu]mula|n[º.])\.?\s*|\blei(?: complementar)?\s*(?:n[º.]+\s*)?(?:[\d.]+\/)?|§+\s*)$/i, EX_UN = /^\s*(?:\([^)]*\)\s*)?(?:dias?|horas?|meses|m[êe]s|anos?|minutos|vezes|%|ter[çc]os|quintos)/i;
  const EX_NUM = {um:"1", uma:"1", dois:"2", duas:"2", tres:"3", quatro:"4", cinco:"5", seis:"6", sete:"7", oito:"8", nove:"9", dez:"10", doze:"12", quinze:"15", vinte:"20", trinta:"30", sessenta:"60", noventa:"90"};
  const EX_VAZIA = new Set("para como sobre pelo pela pelos pelas quando onde quais isso esta este essa esse entre mais menos questao alternativa texto caso regra sempre dele dela seus suas porque porem tambem cada outro outra ele ela seja sendo quem qual que com por dos das uma uns nas nos aos art arts inc par lei cpc cpp".split(" "));
  function exTermos(s){
    const out = []; String(s || "").replace(/[A-Za-zÀ-ÿ]+|\d+(?:[.,]\d+)*/g, (w, i) => {
      const n = normTxt(w), num = /^\d/.test(w) ? w : EX_NUM[n]; let p = 0;
      if (num){ if (EX_ART.test(s.slice(Math.max(0, i - 40), i)) && !EX_UN.test(s.slice(i + w.length))) return w; p = 4; } else if (EX_MUDA.test(n)) p = 3; else if (n.length < 4 || EX_VAZIA.has(n)) return w; else p = w.length > 2 && w === w.toUpperCase() ? 2 : 1;
      out.push({w, i, k:num ? "#" + num : n.slice(0, p === 3 ? 4 : 5), p}); return w; });
    return out;
  }
  function exCompara(tx, regra){
    const tem = new Set(exTermos(tx).map(t => t.k)), R = exTermos(regra), vis = new Set(), falta = [], sim = [];
    R.forEach(t => { if (vis.has(t.k)) return; vis.add(t.k); (tem.has(t.k) ? sim : falta).push(t); });
    let h = "", u = 0; R.forEach(t => { h += esc(regra.slice(u, t.i)) + (tem.has(t.k) ? `<mark class="ex-s">${esc(t.w)}</mark>` : t.p >= 3 ? `<mark class="ex-f">${esc(t.w)}</mark>` : esc(t.w)); u = t.i + t.w.length; });
    return {html:h + esc(regra.slice(u)), sim, falta:falta.sort((a, b) => b.p - a.p), n:vis.size};
  }
  // devolutiva curta: o que decide a regra e ficou de fora. Não dá nota: quem confere é ele, com a regra na frente
  function exVolta(c){
    const f = c.falta.filter(t => t.p >= 2).slice(0, 3), s = c.sim.filter(t => t.p >= 2).length;
    return !c.sim.length ? "Nada do que você escreveu está na regra. Leia, cubra e diga de novo." : f.length ? `${s ? "Você pegou parte do que decide. " : ""}Faltou: ${f.map(t => `<b>${esc(t.w)}</b>`).join(", ")}.` : "Está tudo o que decide a questão.";
  }
  const exUlt = it => ((it && it.exp) || []).filter(x => x && x.t).slice(-1)[0];
  function exPorta(){
    const box = $("review"), r = reviewing; if (!box) return; const v = box.querySelector(".verdict"), on = exPede(r) && !!v; box.classList.toggle("ex-on", on);
    if (!r || !r.revealed || !v) return;
    const lin = v.closest(".row") && box.contains(v.closest(".row")) ? v.closest(".row") : v, q = r.mode === "espelho" && r.mq ? r.mq : r.it, gab = q.gabarito, mk = r.picked;
    if (on){
      if (revProxObs){ revProxObs.disconnect(); revProxObs = null; } if ($("rev-prox")) $("rev-prox").hidden = true;
      const d = document.createElement("div"); d.className = "ex-box";
      d.innerHTML = `<label for="ex-t"><b>${r.chute ? `Você acertou no chute. Por que a ${esc(gab)} é a certa?` : mk && mk !== gab ? `Por que a ${esc(gab)} é a certa e a ${esc(mk)} cai?` : `Por que a ${esc(gab)} é a certa?`}</b><span>Diga com as suas palavras, antes de ver a regra. Uma linha basta.</span></label><textarea id="ex-t" rows="2" maxlength="400" spellcheck="false" placeholder="A regra, a exceção ou o número que decide">${esc(r.exTx || "")}</textarea><div class="row"><button type="button" class="btn primary" data-ex="t">Comparar com a regra</button><button type="button" class="btn" data-ex="v">Falei em voz alta</button><button type="button" class="btn ghost" data-ex="p">Pular</button></div>`;
      lin.after(d); if (!toque()) setTimeout(() => { const t = $("ex-t"); if (t && document.activeElement === document.body) t.focus({preventScroll:true}); }, 0);
      return;
    }
    const rg = box.querySelector(".rule"), tx = r.exOk === "t" && r.exTx, ant = !tx && exUlt(r.it), regra = exRegra(r); if (!rg) return;
    if (tx){ const c = exCompara(tx, regra), d = document.createElement("div"); d.className = "ex-r"; d.innerHTML = `<p><small>Você escreveu</small>${esc(tx)}</p><p class="ex-v">${exVolta(c)}</p>`; rg.before(d); const rt = rg.querySelector(".rv-rt"); rg.innerHTML = (rt ? rt.outerHTML : "") + c.html; }
    else if (ant && (r.it.exp || []).length){ const d = document.createElement("p"); d.className = "hint ex-a"; d.textContent = `Em ${br(ant.d)} você explicou assim: “${ant.t}”`; rg.after(d); }
  }
  async function exFeito(k){
    const r = reviewing; if (!exPede(r)) return; const el = $("ex-t"), tx = el ? el.value.trim() : "";
    if (k === "t" && tx.length < 3){ toast("Escreva o que você lembra, ou toque em “Falei em voz alta”."); if (el) el.focus(); return; }
    r.exOk = k; r.exTx = k === "t" ? tx.slice(0, 400) : ""; renderReview();
    const alvoEl = document.querySelector("#review .ex-r, #review .rule"); if (alvoEl){ const b = alvoEl.getBoundingClientRect(); if (b.top < 60 || b.bottom > innerHeight) window.scrollTo({top:Math.max(0, scrollY + b.top - innerHeight * .25)}); }
    if (k === "p" || !db) return;
    const it = items.find(i => i.id === r.id) || r.it, exp = (it.exp || []).filter(x => x && x.d !== today()).concat([k === "t" ? {d:today(), t:r.exTx} : {d:today(), v:1}]).slice(-3); it.exp = r.it.exp = exp;
    try { await db.collection("erros").doc(r.id).update({exp}); } catch(e){ handleWriteError(e); }
  }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#review [data-ex]"); if (b) exFeito(b.dataset.ex); });
  document.addEventListener("input", e => { if (e.target.id === "ex-t" && reviewing){ reviewing.exTx = e.target.value; revGuarda(); } });
  document.addEventListener("keydown", e => {
    const on = $("review") && $("review").classList.contains("ex-on") && !$("view-caderno").hidden && !folha; if (!on || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.target.id === "ex-t"){ if (e.key === "Enter" && !e.shiftKey){ e.preventDefault(); exFeito("t"); } return; }
    if (e.target.closest("input,textarea,select,button,a")) return;
    if (/^[12]$|^Enter$/.test(e.key)){ e.preventDefault(); e.stopImmediatePropagation(); const t = $("ex-t"); if (t) t.focus(); }   // sem pular a explicação sem querer
  }, true);
  { const c = $("g-exp-on"); if (c){ c.checked = exOn(); c.addEventListener("change", () => { lsSet(EX_K, c.checked ? "1" : "0"); if (reviewing) renderReview(); }); } }

  // ---------- certeza medida na hora: quanto ele acerta quando diz Certeza, Dúvida e Chute, ali, antes do gabarito ----------
  function exCerteza(){
    let g; try { g = calDados(); } catch(_){ return ""; } const p = k => g[k][0] >= 10 ? Math.round(g[k][1] / g[k][0] * 100) : null, a = p("alta"), m = p("media"), x = p("chute");
    const l = [a != null && `Certeza, ${a}%`, m != null && `Dúvida, ${m}%`, x != null && `Chute, ${x}%`].filter(Boolean); if (!l.length) return "";
    return `<span class="gc-h">Seu acerto até hoje: ${l.join(" · ")}${a != null && a < 80 ? `. ${a < 65 ? "Sua certeza engana: procure a palavra que muda a regra." : ""}` : ""}</span>`;
  }

  if (window.__SEED) window.__ex = {exCompara, exTermos, exVolta, exCerteza, r:() => reviewing, fila:() => queue().map(i => i.id)};
