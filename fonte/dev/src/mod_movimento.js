  // 11/12/2026 (pedido dele: "visual mais dinâmico, nível profissional"): camada de movimento v2.
  // - pílula luminosa que desliza até a aba escolhida (embaixo no celular, na faixa de abas no PC);
  // - números da "Sua semana" contam de 0 até o valor ao abrir a aba Hoje;
  // - barras da semana sobem e quadrados da constância acendem em sequência (CSS, só na entrada da tela);
  // - marcar um item do plano solta uma pequena explosão de faíscas (some no modo essencial).
  // Nada disso roda com "reduzir movimento" ligado no sistema. Tudo é transform/opacity: leve no celular.
  const movOk = () => !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  function movIndicador(){
    const nav = document.querySelector("nav.tabs"); if (!nav || nav.querySelector(".tab-ind")) return;
    const ind = document.createElement("span"); ind.className = "tab-ind"; ind.setAttribute("aria-hidden", "true");
    // 16/12/2026: a regra que gruda as abas no alto do PC (extra.html) vem depois deste script. Medida aqui, a posição dava
    // "static" e o position:relative em linha desgrudava as abas (a barra de busca do Caderno ficava solta a 68 px do topo).
    // Agora a conta se refaz com a página inteira lida: relative só se a aba continuar static.
    const pos = () => { nav.style.position = ""; if (getComputedStyle(nav).position === "static") nav.style.position = "relative"; };
    pos(); if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pos, {once:true});
    nav.appendChild(ind); nav.classList.add("com-ind");
    let primeira = true;
    const posiciona = () => {
      const t = nav.querySelector('.tab[aria-selected="true"]');
      if (!t || nav.offsetParent === null && getComputedStyle(nav).position !== "fixed"){ ind.style.opacity = "0"; return; }
      const x = t.offsetLeft, w = t.offsetWidth, y = t.offsetTop, h = t.offsetHeight;
      if (primeira) ind.style.transition = "none";
      ind.style.width = w + "px"; ind.style.height = h + "px";
      ind.style.transform = `translate(${x}px, ${y}px)`; ind.style.opacity = "1";
      if (primeira){ void ind.offsetWidth; ind.style.transition = ""; primeira = false; }
    };
    const obs = new MutationObserver(posiciona);
    nav.querySelectorAll(".tab").forEach(t => obs.observe(t, {attributes:true, attributeFilter:["aria-selected"]}));
    let rz = 0; window.addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(posiciona); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(posiciona).catch(() => {});
    requestAnimationFrame(posiciona); setTimeout(posiciona, 600);
  }

  // conta de 0 até o número que já está no texto (só o primeiro número inteiro de cada elemento)
  function movConta(el, ms = 650){
    const m = /\d+/.exec(el.textContent || ""); if (!m || +m[0] < 2 || el._movConta) return;
    const alvo = +m[0], ini = performance.now(), antes = el.textContent.slice(0, m.index), depois = el.textContent.slice(m.index + m[0].length);
    el._movConta = true;
    const passo = agora => {
      const p = Math.min(1, (agora - ini) / ms), v = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      el.textContent = antes + v + depois;
      if (p < 1) requestAnimationFrame(passo); else el._movConta = false;
    };
    requestAnimationFrame(passo);
  }
  function movContaHoje(){
    if (!movOk()) return;
    const v = document.getElementById("view-hoje"); if (!v || v.hidden) return;
    v.querySelectorAll(".ns-c b, .ns-t b, .ns-hl b").forEach(el => { if (el.children.length === 0) movConta(el); });
  }

  // faíscas ao marcar um item do plano
  function movFaiscas(x, y){
    if (!movOk() || document.body.classList.contains("essencial")) return;
    const box = document.createElement("div"); box.className = "mov-faisca"; box.setAttribute("aria-hidden", "true");
    box.style.left = x + "px"; box.style.top = y + "px";
    const n = 10;
    for (let i = 0; i < n; i++){
      const s = document.createElement("i"), a = (Math.PI * 2 * i) / n + Math.random() * .4, d = 26 + Math.random() * 22;
      s.style.setProperty("--dx", Math.round(Math.cos(a) * d) + "px"); s.style.setProperty("--dy", Math.round(Math.sin(a) * d) + "px");
      s.style.animationDelay = Math.round(Math.random() * 40) + "ms";
      box.appendChild(s);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 900);
  }

  function movIniciar(){
    try {
      movIndicador();
      // primeira pintura: a tela de abertura também entra com movimento (barras, quadrados e números)
      document.body.classList.add("mov-ini"); setTimeout(() => document.body.classList.remove("mov-ini"), 1400);
      setTimeout(movContaHoje, 250);
      const th = document.getElementById("tab-hoje"); if (th) th.addEventListener("click", () => setTimeout(movContaHoje, 60));
      const vh = document.getElementById("view-hoje");
      if (vh) vh.addEventListener("change", e => {
        const b = e.target; if (!b || !b.dataset || !b.dataset.pd || !b.checked) return;
        const r = b.getBoundingClientRect(); movFaiscas(r.left + r.width / 2, r.top + r.height / 2);
      }, true);   // captura: roda antes do redesenho da lista, enquanto a caixa ainda está na tela
    } catch(e){ console.warn("movimento:", e); }
  }
