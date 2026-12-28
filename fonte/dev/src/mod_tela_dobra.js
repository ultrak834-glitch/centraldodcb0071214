  // ---------- 25/12/2026 (v484): painéis da Agenda dobrados ----------
  // A Agenda tinha 7 mil px no celular. Fila, pontos, Raio-X da banca e Plano dia a dia abrem num toque no título; o que ficar aberto continua aberto (dob, neste aparelho).
  // No computador a coluna da direita está livre: fila e pontos já vêm abertos.
  const dobLe = () => { const v = lsGet("dob"); return v == null ? innerWidth >= 900 ? ["fila", "pontos"] : [] : v.split(",").filter(Boolean); };
  function dobPoe(p, abre){ const b = p.querySelector(".dob-b"); p.classList.toggle("dob-f", !abre); if (b) b.setAttribute("aria-expanded", String(!!abre)); }
  function dobAbre(p){ dobPoe(p, true); lsSet("dob", [...new Set([...dobLe(), p.dataset.dob])].join(",")); }
  (function(){
    if (!document.documentElement.classList.contains("v5") || lsGet("v5-tudo") === "1") return;
    const ab = dobLe(); [["fila", "Fila do Caderno"], ["pontos", "Onde estão os pontos"], ["banca", "Raio-X da banca"], ["dias", "Plano dia a dia"]].forEach(([k, n]) => {
      const p = document.querySelector(`#view-hoje section.panel[aria-label="${n}"]`), h = p && p.querySelector(":scope > .panel-head"); if (!h) return;
      p.dataset.dob = k; p.classList.add("dob"); h.insertAdjacentHTML("beforeend", `<button type="button" class="dob-b" aria-label="${n}: abrir ou fechar"></button>`); dobPoe(p, ab.includes(k));
      h.querySelector(".dob-b").addEventListener("click", () => { if (p.classList.contains("dob-f")) dobAbre(p); else { dobPoe(p, false); lsSet("dob", dobLe().filter(x => x !== k).join(",")); } });
    });
  })();
