  // ---------- 01/01/2027 (v709): o texto ao lado da questão ----------
  // Ir e voltar entre o texto e a pergunta gasta memória de trabalho: juntar as duas fontes rende g = 0,63 (Schroeder e Cenkci, 2018, 58 comparações, 2.426 alunos).
  // No PC o texto fica parado à esquerda e a questão rola à direita. No celular, quando o texto sai da tela, fica uma faixa no alto que o abre por cima da questão.
  const LD_MIN = 350, LD_IC = `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 7.500 10 12.500 15 7.500"/></svg>`;
  const ldY = {}, ldT = {};   // ldY: onde a leitura parou em cada texto; ldT: {tela: {tx, k, rev}}
  let ldAnt = "", ldRaf = 0;
  const ldChave = tx => tx.textContent.trim().slice(0, 80);
  function ldPoe(id){
    const box = $(id); if (!box) return; box.classList.remove("lado"); delete ldT[id]; let tx = [...box.children].find(x => x.classList.contains("textbase"));
    // erro guardado com o texto no mesmo campo: o último parágrafo é a pergunta
    if (!tx && id === "review" && reviewing && reviewing.it && reviewing.mode !== "espelho"){ const it = reviewing.it, m = /^([\s\S]{500,})\n\n([\s\S]{10,420})$/.exec(String(it.enunciado || "").trim()), s = m && [...box.children].find(x => x.classList.contains("stem"));
      if (s){ tx = document.createElement("div"); tx.className = "textbase"; tx.innerHTML = pvTexto(m[1].trim(), Object.assign({disc:it.disciplina}, it, {enunciado:m[2]}), reviewing.revealed); s.before(tx); s.innerHTML = figTx(m[2]); } }
    if (!tx || tx.textContent.length < LD_MIN){ ldVe(); return; }
    const w = document.createElement("div"); w.className = "ld-q"; while (tx.nextSibling) w.appendChild(tx.nextSibling); tx.after(w); box.classList.add("lado"); tx.tabIndex = 0; tx.setAttribute("role", "region"); tx.setAttribute("aria-label", "Texto da questão");
    const k = ldChave(tx), mk = tx.querySelector("mark.prv-t"), rev = !!w.querySelector(".verdict"); ldT[id] = {tx, k, rev};
    tx.scrollTop = mk && ldY[k + "!"] !== mk.textContent ? Math.max(0, mk.offsetTop - 70) : ldY[k] || 0; if (mk) ldY[k + "!"] = mk.textContent; ldVe();   // respondeu: o texto vai até o primeiro trecho marcado
  }
  // celular: a faixa aparece quando a pergunta está na tela e o começo do texto já saiu
  function ldVe(){
    let f = $("ld-top"); const t = innerWidth < 1100 && !folha && Object.values(ldT).find(x => x.tx.isConnected && x.tx.offsetParent !== null), r = t && t.tx.getBoundingClientRect(), on = !!(r && r.top < -40 && r.bottom < innerHeight - 110);
    if (!on){ if (f && !f.hidden){ ldFecha(); f.hidden = true; } return; }
    if (!f){ f = document.createElement("div"); f.id = "ld-top"; document.body.appendChild(f); }
    if (f._tx !== t.tx){ const k = t.k + (t.rev ? "!" : ""), ab = f.classList.contains("ab") && f._k === k, n = t.tx.querySelectorAll("mark.prv-t").length; f._tx = t.tx; f._k = k; f.classList.toggle("ab", ab);   // respondeu ou mudou de texto: a faixa fecha
      f.innerHTML = `<button type="button" data-ld aria-expanded="${ab}"><b>Texto</b><span>${n ? `${n} ${n > 1 ? "trechos marcados" : "trecho marcado"}` : esc(t.tx.textContent.trim().replace(/^Texto \d+\s*/i, "").replace(/\s+/g, " ").slice(0, 60))}</span>${LD_IC}</button><div class="ld-tx" tabindex="0">${t.tx.innerHTML}</div>`; if (ab) f.lastChild.scrollTop = ldY[t.k] || 0; }
    f.hidden = false;
  }
  function ldFecha(){ const f = $("ld-top"), b = f && f.querySelector("[data-ld]"); if (!b) return; f.classList.remove("ab"); b.setAttribute("aria-expanded", "false"); }
  const ldPede = () => { if (!ldRaf) ldRaf = requestAnimationFrame(() => { ldRaf = 0; ldVe(); }); };
  addEventListener("scroll", ldPede, {passive:true}); addEventListener("resize", ldPede);
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("#ld-top [data-ld]"); if (!b) return; const f = $("ld-top"); if (f.classList.contains("ab")){ ldFecha(); return; }
    f.classList.add("ab"); b.setAttribute("aria-expanded", "true"); const t = f.querySelector(".ld-tx"), mk = t.querySelector("mark.prv-t"); t.scrollTop = mk ? Math.max(0, mk.offsetTop - 90) : ldY[f._k] || 0;
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") ldFecha(); });
  document.addEventListener("scroll", e => { const t = e.target; if (!t || !t.classList || !t.clientHeight) return; if (t.classList.contains("ld-tx")) ldY[$("ld-top")._k.replace(/!$/, "")] = t.scrollTop; else if (t.classList.contains("textbase")) ldY[ldChave(t)] = t.scrollTop; }, true);
  const rpLd0 = renderPlay0; renderPlay0 = function(){
    const o = rpLd0.apply(this, arguments); try {
      const r = run, q = r && r.qs[r.idx]; ldPoe("g-play");
      // segunda questão do mesmo texto no celular: abre já na pergunta, com o texto na faixa
      if (q && q !== ldAnt && innerWidth < 900 && q.texto_base && ldAnt && ldAnt.texto_base === q.texto_base && !q.picked){ const s = document.querySelector("#g-play .stem"); requestAnimationFrame(() => { if (s && s.isConnected) window.scrollTo(0, Math.max(0, scrollY + s.getBoundingClientRect().top - 64)); }); }
      ldAnt = q || "";
    } catch(_){} return o; };
  const rrLd0 = renderReview0; renderReview0 = function(){ const o = rrLd0.apply(this, arguments); try { ldPoe("review"); } catch(_){} return o; };
  const stLd0 = setTab; setTab = function(){ const o = stLd0.apply(this, arguments); ldPede(); return o; };
