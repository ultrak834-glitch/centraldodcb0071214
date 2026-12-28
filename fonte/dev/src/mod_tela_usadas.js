  // ---------- 25/12/2026 (v494): ferramentas abertas há pouco e quanto já foi visto de cada uma ----------
  // As 4 últimas ferramentas abertas ficam no alto da lista (só neste aparelho, "g-ult"). O "12 de 80" vem da agenda (est.af) e do total em CI (mod_tela_circuito.js).
  const ULT_N = 4, ultLe = () => { try { const l = JSON.parse(lsGet("g-ult") || "[]"); return Array.isArray(l) ? l : []; } catch(_){ return []; } };
  const ultChave = b => { const a = [...b.attributes].find(x => x.name.startsWith("data-") && x.name !== "data-gat" && x.name !== "data-ult"); return a ? [a.name, a.value] : null; };
  const ultNome = b => { const c = b.querySelector("b"); if (!c) return ""; const k = c.cloneNode(true); k.querySelectorAll("i,em").forEach(x => x.remove()); return k.textContent.trim(); };
  function ferExtra(el){
    if (lsGet("v5-tudo") === "1") return;
    const B = [...el.querySelectorAll(".g-fer .g-at")], af = Object.keys(est.af || {});
    CI.forEach(([, , nome, pfx, tot]) => { if (!pfx) return; const n = af.filter(k => k.startsWith(pfx)).length, t = tot(), b = n && t && B.find(x => ultNome(x).endsWith(nome)); if (b) b.insertAdjacentHTML("beforeend", `<em class="g-prog" style="--p:${Math.min(100, Math.round(100 * n / t))}%">${Math.min(n, t)} de ${t}</em>`); });
    const L = ultLe().map(([a, v]) => B.find(x => x.getAttribute(a) === v)).filter(Boolean).slice(0, ULT_N); if (!L.length) return;
    const h = el.querySelector(".g-fer-h"); if (h) h.insertAdjacentHTML("afterend", `<div class="g-ult" role="group" aria-label="Ferramentas abertas há pouco"><span>Abertas há pouco</span>${L.map((x, i) => `<button type="button" class="chip" data-ult="${i}">${esc(ultNome(x))}</button>`).join("")}</div>`);
    el.querySelectorAll("[data-ult]").forEach(c => c.addEventListener("click", () => L[+c.dataset.ult].click()));
  }
  $("g-atalhos").addEventListener("click", e => { const b = e.target.closest(".g-fer .g-at"); if (!b) return; const c = ultChave(b); if (!c) return;
    lsSet("g-ult", JSON.stringify([c, ...ultLe().filter(x => x[0] !== c[0] || x[1] !== c[1])].slice(0, 8))); }, true);
