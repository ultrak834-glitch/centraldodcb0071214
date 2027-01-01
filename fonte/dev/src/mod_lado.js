  // ---------- 01/01/2027 (v709): o texto ao lado da questão ----------
  // Ir e voltar entre o texto e a pergunta gasta memória de trabalho: juntar as duas fontes rende g = 0,63 (Schroeder e Cenkci, 2018, 58 comparações, 2.426 alunos).
  // No PC o texto fica parado à esquerda e a questão rola à direita. No celular, quando o texto sai da tela, fica uma faixa no alto que o abre por cima da questão.
  const LD_MIN = 350, LD_IC = `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 7.500 10 12.500 15 7.500"/></svg>`;
  const ldY = {}, ldT = {};   // ldY: onde a leitura parou em cada texto; ldT: {tela: {tx, k, rev}}
  let ldAnt = "", ldRaf = 0;
  const ldChave = tx => tx.textContent.trim().slice(0, 80);
  // onde a pergunta começa numa questão em blocos (prova real): depois da fonte “(Autor. Jornal, data. Adaptado)”, das notas e do vocabulário;
  // sem fonte, em “Considere…”, nas passagens citadas ou no último bloco. 0 = não há texto que valha separar.
  const LD_FT = /^\([\s\S]{6,300}\)\.?$/, LD_NT = /^(?:\*|[¹²³⁴⁵⁶⁷⁸⁹]|Vocabul[áa]rio|Gloss[áa]rio)/i;
  function ldCorta(L, soFonte){
    const n = L.length, t = L.map(s => String(s || "").replace(/[\ue000-\uf8ff\u00ad]/g, "").trim()); let i = -1;
    for (let k = 0; k < n - 1; k++) if (LD_FT.test(t[k]) && !/par[áa]grafo\)|linhas? \d/i.test(t[k]) && /Adaptad|https?:|www\.|Dispon|\d{4}|[A-ZÀ-Ú][a-zà-ú]+,/.test(t[k])) i = k + 1;
    if (i < 0){ if (soFonte) return 0; i = n - 1; const c = t.findIndex((s, k) => k > 0 && k >= n - 7 && /^(?:Considere|Observe|Leia (?:as |os |a frase|o trecho)|Para responder)/i.test(s)); if (c > 0) i = c; else while (i > 1 && (/^(?:…|\.\.\.|[–—])/.test(t[i - 1]) || /par[áa]grafo\)\.?$/i.test(t[i - 1]))) i--; }
    else if (LD_NT.test(t[i])){ const v = /^(?:Vocabul|Gloss)/i.test(t[i]); i++; while (i < n - 1 && (LD_NT.test(t[i]) || v && /^[^.:?]{2,40}:\s/.test(t[i]))) i++; }
    return i > 0 && i < n && t.slice(0, i).join("").length >= LD_MIN ? i : 0;
  }
  // [texto, pergunta] de um enunciado que traz os dois no mesmo campo
  const ldParte = (e, est) => { e = String(e || "").trim(); const m = /^Leia o texto[^\n]*\n\n([\s\S]{200,})\n\n([^\n]{6,420})$/.exec(e) || /^([\s\S]{500,})\n\n([\s\S]{10,420})$/.exec(e); if (m) return [m[1].trim(), m[2]]; const L = e.split("\n"), i = L.length > 2 ? ldCorta(L, !est) : 0; return i ? [L.slice(0, i).join("\n").trim(), L.slice(i).join("\n").trim()] : null; };
  function ldPoe(id){
    const box = $(id); if (!box) return; box.classList.remove("lado"); delete ldT[id]; let tx = [...box.children].find(x => x.classList.contains("textbase"));
    // erro guardado (ou questão irmã do banco) com o texto no mesmo campo: o último parágrafo é a pergunta
    if (!tx && id === "review" && reviewing && reviewing.it){ const it = reviewing.it, mq = reviewing.mode === "espelho" ? reviewing.mq : it, t = ldParte(mq && mq.enunciado, it.est && mq === it), s = t && [...box.children].find(x => x.classList.contains("stem"));
      if (s){ tx = document.createElement("div"); tx.className = "textbase"; tx.innerHTML = pvTexto(t[0], Object.assign({disc:it.disciplina}, mq, {enunciado:t[1]}), reviewing.revealed); s.before(tx); s.innerHTML = figTx(t[1]); } }
    // questão real que veio das aulas: os blocos do texto saem de dentro do enunciado
    const qe = id === "g-play" && run && run.qs[run.idx]; if (!tx && qe && qe.est){ const s = [...box.children].find(x => x.classList.contains("eb-st")), c = s ? [...s.children] : [], i = ldCorta(c.map(x => x.textContent));
      if (i){ tx = document.createElement("div"); tx.className = "textbase eb-tx"; Object.assign(tx.dataset, s.dataset); tx.append(...c.slice(0, i)); s.before(tx); if (/Portugu/i.test(qe.disc)) gfNos(tx); } }
    if (!tx || tx.textContent.length < LD_MIN){ ldVe(); return; }
    const w = document.createElement("div"); w.className = "ld-q"; while (tx.nextSibling) w.appendChild(tx.nextSibling); tx.after(w); box.classList.toggle("lado", innerWidth < 1100 || box.clientWidth > 800); tx.tabIndex = 0; tx.setAttribute("role", "region"); tx.setAttribute("aria-label", "Texto da questão");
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
      const bs = x => x && (x.texto_base || x.est && x.est.b) || ""; if (q && q !== ldAnt && innerWidth < 900 && bs(q) && bs(ldAnt) === bs(q) && !q.picked){ const s = document.querySelector("#g-play .stem"); requestAnimationFrame(() => { if (s && s.isConnected) window.scrollTo(0, Math.max(0, scrollY + s.getBoundingClientRect().top - 64)); }); }
      ldAnt = q || "";
    } catch(_){} return o; };
  const rrLd0 = renderReview0; renderReview0 = function(){ const o = rrLd0.apply(this, arguments); try { ldPoe("review"); } catch(_){} return o; };
  const stLd0 = setTab; setTab = function(){ const o = stLd0.apply(this, arguments); ldPede(); return o; };
