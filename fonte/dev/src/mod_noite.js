  // ---------- Briefing da manhã: documento manutencao/briefing, escrito pela tarefa noturna ----------
  // {data, v, titulo, linhas[], novidades[]}. Aparece no alto da aba Hoje quando `data` é hoje ou ontem.
  // "Entendi" esconde neste aparelho até chegar um briefing novo (data ou v diferentes). Mesmo código do PC-PR Foco Total.
  let briefing = null;
  const noiteChave = b => b ? `${b.data}|${b.v || ""}` : "";
  // 28/11/2026 (pedido dele: "esse resumo diário pode parar também"): a rotina das 5h foi desligada e o painel não aparece mais.
  // Para religar: ligar a rotina "Atualização diária da Central (5h)" e pôr true aqui.
  const BRIEFING_LIGADO = false;
  function renderNoite(){
    const el = $("h-noite"); if (!el) return;
    if (!BRIEFING_LIGADO){ el.hidden = true; return; }
    const b = briefing;
    if (!b || !b.data || b.data < addDays(today(), -1) || lsGet("cad-noite") === noiteChave(b)){ el.hidden = true; return; }
    const li = a => (Array.isArray(a) ? a : []).filter(x => typeof x === "string" && x.trim()).slice(0, 8).map(x => `<li>${esc(x)}</li>`).join("");
    const l1 = li(b.linhas), l2 = li(b.novidades);
    if (!l1 && !l2){ el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<div class="panel-head"><div><div class="eyebrow">Briefing · ${esc(br(b.data))}</div><h2>${esc(b.titulo || "O que importa hoje")}</h2></div><button type="button" class="btn ghost sm" data-noite-ok>Entendi</button></div>
      ${l1 ? `<ul>${l1}</ul>` : ""}${l2 ? `<div class="nv"><b>O que mudou esta noite</b><ul>${l2}</ul></div>` : ""}`;
  }
  document.addEventListener("click", e => {
    if (e.target.closest("[data-noite-ok]")){ lsSet("cad-noite", noiteChave(briefing)); renderNoite(); }
  });
