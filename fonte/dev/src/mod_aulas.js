  // ---------- Aulas do Estratégia (07/11/2026): a aula certa de cada assunto do TJ-SP e da PM SC ----------
  // src/aulas.json (montado por src/montar_aulas_pmsc.ps1), injetado na marca AULAS. map: "Concurso||Disciplina||Assunto" (tr.c||tr.d||tr.a do bloco) → [[curso, nº da aula]].
  // cursos: c (concurso, igual ao tr.c), n (nome), g (Pós-edital, Passo Estratégico, Bizu Estratégico), s (endereço no site), p (pasta no PC, a partir de `raiz`),
  // a (títulos das aulas, na ordem do site), b (nºs das aulas já baixadas em PDF). Só leitura: nada vai para o banco.
  const AULAS = /*@AULAS@*/{};
  const AUL_G = {"Pós-edital": "Pós", "Passo Estratégico": "Passo", "Bizu Estratégico": "Bizu", "Pré-edital": "Pré"};
  const aulaUrl = c => (AULAS.url || "") + c.s;
  const aulaPasta = c => (AULAS.raiz || "") + "\\" + c.p;
  function aulasDe(tr){
    if (!tr || !AULAS.map) return [];
    return (AULAS.map[tr.c + "||" + tr.d + "||" + tr.a] || []).map(([k, n]) => {
      const c = AULAS.cursos[k]; if (!c) return null;
      return {k, n, c, t: c.a[n - 1] || "", ok: (c.b || []).includes(n)};
    }).filter(Boolean);
  }
  const aulaTit = o => `${o.c.g} · ${o.c.n} · aula ${o.n}: ${o.t}${o.ok ? ` (PDF em ${aulaPasta(o.c)})` : " (ainda não baixada)"}`;
  // na lista do plano: "Estratégia: Pós 13 · Passo 7" (cada um abre o curso no site; o título completo fica no balão)
  function aulasLinks(x){
    const l = aulasDe(x.tr); if (!l.length) return "";
    return `<span class="aul">Estratégia: ${l.map(o => `<a class="lnk" href="${esc(aulaUrl(o.c))}" target="_blank" rel="noopener" title="${esc(aulaTit(o))}">${esc(AUL_G[o.c.g] || o.c.g)} ${o.n}${o.ok ? "" : "*"}</a>`).join(" · ")}</span>`;
  }
  // no cartão Agora: a lista com o título e a pasta de cada PDF
  function aulasBox(x){
    const l = aulasDe(x.tr); if (!l.length) return "";
    return `<details class="aulbox"><summary>Aulas do Estratégia para este assunto (${l.length})</summary><ul>${l.map(o => `<li><a class="lnk" href="${esc(aulaUrl(o.c))}" target="_blank" rel="noopener">${esc(o.c.g)} · ${esc(o.c.n)}, aula ${o.n} ↗</a><span>${esc(o.t)}</span><small>${o.ok ? `PDF em ${esc(aulaPasta(o.c))}` : "ainda não baixada"}</small>${o.ok ? leitBt(o.k, o.n) : ""}</li>`).join("")}</ul></details>`;
  }
  // aba Fichas: índice de todos os cursos, por concurso e por grupo
  function renderAulasIdx(){
    const v = $("view-fichas"); if (!v || !AULAS.cursos || $("f-aulas")) return;
    const chave = new Map(Object.entries(AULAS.cursos).map(([k, c]) => [c, k]));
    const todos = Object.values(AULAS.cursos), nPdf = l => l.reduce((a, c) => a + (c.b || []).length, 0);
    // 09/11/2026: curso de prova arquivada (PM SC) vai para o fim, marcado, e não abre sozinho
    const arqC = cc => !!cc && (provaDe(cc) || {}).status === "arquivada";
    const concs = [...new Set(todos.map(c => c.c || ""))].sort((a, b) => arqC(a) - arqC(b));
    // 21/11/2026 (auditoria v118, carga cognitiva mínima): na tela só a prova da vez; as outras (e a arquivada) ficam na gaveta "Arquivo / Biblioteca"
    const vez = typeof alvo === "function" ? alvo() : "";
    const caixa = cc => {
      const cs = todos.filter(c => (c.c || "") === cc);
      const grupos = ["Pós-edital", "Passo Estratégico", "Bizu Estratégico", "Pré-edital"].map(g => {
        const l = cs.filter(c => c.g === g).sort((a, b) => a.n.localeCompare(b.n, "pt"));
        if (!l.length) return "";
        return `<div class="tgroup"><div class="tlabel">${esc(g)} · ${nPdf(l)} PDFs</div>${l.map(c => { const k = c.c === "TJ-SP Escrevente" ? chave.get(c) : "";
          const falta = c.a.length - (c.b || []).length;
          return `<details class="aulc"><summary><b>${esc(c.n)}</b><span>${(c.b || []).length} de ${c.a.length} em PDF${falta ? ` · ${falta} ainda não` : ""}</span></summary>
            <p class="hint"><a class="lnk" href="${esc(aulaUrl(c))}" target="_blank" rel="noopener">abrir o curso no Estratégia ↗</a> · pasta: <code>${esc(aulaPasta(c))}</code>${c.o ? ` · ${esc(c.o)}` : ""}</p>
            <ol>${c.a.map((t, i) => `<li class="${(c.b || []).includes(i + 1) ? "" : "nao"}">${esc(t)}${(c.b || []).includes(i + 1) && k ? " " + leitBt(k, i + 1, 0, "Ler") : ""}</li>`).join("")}</ol></details>`;
        }).join("")}</div>`;
      }).join("");
      return `<details class="aulbox"${concs.length === 1 ? " open" : ""}><summary>${esc(cc || "Outros")}${arqC(cc) ? " (arquivada)" : ""} · ${nPdf(cs)} PDFs em ${cs.length} cursos</summary>${grupos}</details>`;
    };
    const outras = concs.filter(cc => cc !== vez), nOut = nPdf(todos.filter(c => (c.c || "") !== vez));
    const blocos = (concs.includes(vez) ? caixa(vez) : "") + (outras.length ? `<details class="aulbox"><summary>Arquivo / Biblioteca · outras provas e arquivadas · ${nOut} PDFs</summary>${outras.map(caixa).join("")}</details>` : "");
    const sec = document.createElement("section");
    sec.className = "panel"; sec.id = "f-aulas"; sec.setAttribute("aria-label", "Aulas do Estratégia");
    sec.innerHTML = `<div class="panel-head"><h2>Aulas do Estratégia</h2><span class="hint">${nPdf(todos)} PDFs em ${esc(AULAS.raiz)}, por concurso e disciplina</span></div>
      <p class="hint" style="margin:0">Cada bloco do plano já mostra a aula do assunto (Pós, Passo e Bizu). Aqui fica só a prova da vez; as outras estão na gaveta Arquivo / Biblioteca. Aula riscada ainda não foi baixada.</p><button type="button" class="btn primary lt-bt" data-lt="">Abrir as aulas na Central</button>${blocos}`;
    const fichas = v.querySelector('section[aria-label="Fichas"]');
    v.insertBefore(sec, fichas || null);
  }
  renderAulasIdx();
