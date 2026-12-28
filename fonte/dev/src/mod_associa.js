  // ---------- 25/12/2026 (v464): Quadro de associação. A tabela pessoa × atributo na tela: toca, elimina, o resto se fecha sozinho ----------
  // Desafio: pistas com solução única, resolvível uma pista por vez (conferido pela própria Dica); Livre: os nomes da questão que a pessoa está fazendo.
  // Marca da pessoa: 1 = não, 2 = sim. O que decorre dela (sim fecha linha e coluna; sobrou um na linha ou na coluna) aparece mais claro. Nada em `est`.
  const QA_NOM = {"profissão":"Profissão", "cidade":"Cidade", "cor do carro":"Carro"};
  const qaQuem = (t, v) => t.n === "profissão" ? `quem é ${v}` : t.n === "cidade" ? `quem mora em ${v}` : `quem tem carro ${v}`, qaTem = (t, v, s) => (s ? "" : "não ") + (t.n === "profissão" ? `é ${v}` : t.n === "cidade" ? `mora em ${v}` : `tem carro ${v}`);
  const qaPerm = n => { const R = [], f = (a, r) => { if (!r.length) R.push(a); r.forEach((x, i) => f(a.concat(x), r.filter((_, j) => j !== i))); }; f([], [...Array(n).keys()]); return R; };
  // fecha a tabela a partir das marcas: M[atributo][pessoa][valor]
  function qaFecha(M){
    const D = M.map(a => a.map(l => l.slice())); let mudou = true;
    while (mudou){ mudou = false; D.forEach(a => { const n = a.length, m = a[0].length, pos = (i, j, v) => { if (!a[i][j]){ a[i][j] = v; mudou = true; } };
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (a[i][j] === 2){ for (let k = 0; k < m; k++) if (k !== j) pos(i, k, 1); for (let k = 0; k < n; k++) if (k !== i) pos(k, j, 1); }
      if (n === m){ for (let i = 0; i < n; i++){ const v = a[i].map((x, j) => x === 1 ? -1 : j).filter(j => j >= 0); if (v.length === 1) pos(i, v[0], 2); } for (let j = 0; j < m; j++){ const v = a.map((l, i) => l[j] === 1 ? -1 : i).filter(i => i >= 0); if (v.length === 1) pos(v[0], j, 2); } } }); }
    return D;
  }
  const qaCabe = (s, D) => D.every((a, x) => a.every((l, i) => l.every((c, j) => c !== 1 || s[x][i] !== j) && l.every((c, j) => c !== 2 || s[x][i] === j)));
  // próxima casa decidida por UMA pista só, diante do que já está no quadro
  function qaDica(g, D){
    const base = g.todas.filter(s => qaCabe(s, D)); for (const c of g.pistas){ const r = base.filter(c.ok); if (!r.length) return null; for (const quer of [2, 1]) for (let x = 0; x < 2; x++) for (let i = 0; i < g.n; i++) for (let j = 0; j < g.n; j++) if (!D[x][i][j]){ const q = r.filter(s => s[x][i] === j).length; if (quer === 2 ? q === r.length : q === 0) return {c, x, i, j, v:quer}; } } return null;
  }
  function qaGera(n){
    const Pm = qaPerm(n), todas = Pm.flatMap(x => Pm.map(y => [x, y]));
    for (let t = 0; t < 200; t++){
      const P = shuffle(AS_P.slice()).slice(0, n).sort(), A = shuffle(AS_AT.slice()).slice(0, 2), V = A.map(a => shuffle(a.v.slice()).slice(0, n).sort()), sol = [shuffle([...Array(n).keys()]), shuffle([...Array(n).keys()])], C = [];
      for (let a = 0; a < 2; a++) for (let p = 0; p < n; p++) for (let v = 0; v < n; v++) if (sol[a][p] !== v) C.push({t:A[a].nf(P[p], V[a][v]), ok:s => s[a][p] !== v}); else if (Math.random() < .3) C.push({t:A[a].f(P[p], V[a][v]), ok:s => s[a][p] === v});
      for (let v = 0; v < n; v++) for (let w = 0; w < n; w++){ const sim = sol[1][sol[0].indexOf(v)] === w; if (sim || Math.random() < .3) C.push({t:`${qaQuem(A[0], V[0][v])} ${qaTem(A[1], V[1][w], sim)}`, ok:s => (s[1][s[0].indexOf(v)] === w) === sim, cz:1}); }
      let r = todas; const us = []; shuffle(C).sort((a, b) => (b.cz || 0) - (a.cz || 0) + (Math.random() - .5) * 2.4).forEach(c => { if (r.length > 1){ const q = r.filter(c.ok); if (q.length < r.length){ us.push(c); r = q; } } }); if (r.length !== 1) continue;
      for (let i = us.length - 1; i >= 0; i--){ const sem = us.filter((_, j) => j !== i); if (todas.filter(s => sem.every(c => c.ok(s))).length === 1) us.splice(i, 1); }
      const g = {n, P, A:A.map(a => a.n), V, sol, todas, pistas:us.map(c => ({t:c.t.charAt(0).toUpperCase() + c.t.slice(1), ok:c.ok}))}; if (us.length < n || us.length > n + 3) continue;
      let D = [0, 1].map(() => P.map(() => Array(n).fill(0))), k = 0; for (; k < 60; k++){ const d = qaDica(g, D); if (!d) break; D[d.x][d.i][d.j] = d.v; D = qaFecha(D); } if (D.every((a, x) => a.every((l, i) => l[sol[x][i]] === 2))) return g;
    }
    return null;
  }
  const qaZero = g => g.V.map(v => g.P.map(() => v.map(() => 0)));
  function associaAbre(o){ const n = o && o.n || +(lsGet("qa-n") || 4), g = o && o.livre || qaGera(n) || qaGera(3); folhaAbrir({tipo:"assoc", g, M:qaZero(g), us:new Set(), msg:"", ed:false, t0:Date.now(), dicas:0, fim:false}); }
  function qaLivre(tx){ const L = String(tx).split("\n").map(l => { const m = /^([^:]*):(.*)$/.exec(l); return [m ? m[1].trim() : "", (m ? m[2] : l).split(/[,;]/).map(x => x.trim()).filter(Boolean)]; }).filter(l => l[1].length); if (L.length < 2 || L.some(l => l[1].length < 2 || l[1].length > 8)) return null; return {n:L[0][1].length, P:L[0][1], A:L.slice(1).map((l, i) => l[0] || `Quadro ${i + 1}`), V:L.slice(1).map(l => l[1]), pistas:null}; }
  function qaRender(t, b){
    const p = folha, g = p.g, D = qaFecha(p.M); t.textContent = "Quadro de associação";
    const quad = (a, x) => `<table class="qa-t"><caption>${esc(QA_NOM[g.A[x]] || g.A[x])}</caption><thead><tr><th></th>${g.V[x].map(v => `<th scope="col">${esc(v)}</th>`).join("")}</tr></thead><tbody>${a.map((l, i) => `<tr class="${l.every(c => c === 1) || l.filter(c => c === 2).length > 1 ? "ruim" : ""}"><th scope="row">${esc(g.P[i])}</th>${l.map((c, j) => `<td><button type="button" data-qa="${x},${i},${j}" class="${c === 2 ? "sim" : c === 1 ? "nao" : ""}${c && !p.M[x][i][j] ? " auto" : ""}${p.alvo === `${x},${i},${j}` ? " alvo" : ""}" aria-label="${esc(g.P[i])} e ${esc(g.V[x][j])}: ${c === 2 ? "sim" : c === 1 ? "não" : "em aberto"}">${c === 2 ? "✓" : c === 1 ? "✕" : ""}</button></td>`).join("")}</tr>`).join("")}</tbody></table>`;
    b.innerHTML = `<div class="qa">${g.pistas ? `<ol class="qa-p">${g.pistas.map((c, i) => `<li><button type="button" data-qa-p="${i}" class="${p.us.has(i) ? "usada" : ""}" aria-pressed="${p.us.has(i)}">${esc(c.t)}.</button></li>`).join("")}</ol>` : ""}
      ${p.fim ? `<div class="pm-pq" role="status"><b>Fechou.</b> ${g.P.map((n, i) => `${esc(n)}: ${g.V.map((v, x) => esc(v[g.sol[x][i]])).join(", ")}`).join("; ")}.<br>${p.dicas ? `${p.dicas} dica${p.dicas > 1 ? "s" : ""}. ` : "Sem dica. "}${Math.max(1, Math.round((p.t1 - p.t0) / 60000))} min.</div>` : p.msg ? `<p class="qa-m" role="status">${esc(p.msg)}</p>` : `<p class="hint">Um toque: não. Dois: sim. O que decorre se fecha sozinho.</p>`}
      ${D.map(quad).join("")}
      <div class="row">${g.pistas && !p.fim ? `<button type="button" class="btn" data-qa-dica>Dica</button>` : ""}${p.fim ? `<button type="button" class="btn primary" data-qa-novo="${g.n}">Outro desafio</button>` : ""}<button type="button" class="btn ghost" data-qa-limpa>Limpar</button></div>
      <div class="chips"><button type="button" class="chip" data-qa-novo="3">3 pessoas</button><button type="button" class="chip" data-qa-novo="4">4 pessoas</button><button type="button" class="chip" data-qa-ed>Nomes da minha questão</button></div>
      ${p.ed ? `<div class="pl-cl"><textarea id="qa-tx" rows="4" aria-label="Nomes da questão, uma lista por linha" placeholder="Ana, Bia, Caio&#10;Cor: azul, verde, preto&#10;Cidade: Santos, Bauru, Lins"></textarea><button type="button" class="btn primary" data-qa-poe>Montar o quadro</button></div>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "assoc") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset, g = p.g, fica = q => { p.manter = true; folhaRender(); const x = q && document.querySelector("#sheet-body " + q); if (x) x.focus({preventScroll:true}); };
    if (d.qa){ if (p.fim) return; const [x, i, j] = d.qa.split(",").map(Number), c = p.M[x][i][j]; p.M[x][i][j] = (c + 1) % 3; p.msg = ""; p.alvo = ""; const D = qaFecha(p.M); if (g.sol && D.every((a, x) => a.every((l, i) => l[g.sol[x][i]] === 2 && l.filter(k => k === 2).length === 1))){ p.fim = true; p.t1 = Date.now(); } fica(`[data-qa="${d.qa}"]`); }
    else if (d.qaP != null){ const i = +d.qaP; p.us.has(i) ? p.us.delete(i) : p.us.add(i); fica(`[data-qa-p="${i}"]`); }
    else if (d.qaDica != null){ p.dicas++; const D = qaFecha(p.M); let er = null; p.M.forEach((a, x) => a.forEach((l, i) => l.forEach((c, j) => { if (!er && c && (c === 2) !== (g.sol[x][i] === j)) er = [x, i, j]; }))); if (er){ p.alvo = er.join(); p.msg = `A marca de ${g.P[er[1]]} com ${g.V[er[0]][er[2]]} não combina com as pistas. Tire e siga.`; } else { const h = qaDica(g, D); if (h){ p.alvo = `${h.x},${h.i},${h.j}`; p.msg = `Olhe a pista “${h.c.t}”. Com o que já está no quadro, ${g.P[h.i]} ${h.v === 2 ? "só pode ficar" : "não fica"} com ${g.V[h.x][h.j]}.`; } else p.msg = "Releia as pistas ainda não riscadas."; } fica("[data-qa-dica]"); }
    else if (d.qaNovo){ lsSet("qa-n", d.qaNovo); associaAbre({n:+d.qaNovo}); } else if (d.qaLimpa != null){ p.M = qaZero(g); p.us = new Set(); p.fim = false; p.msg = p.alvo = ""; fica(); }
    else if (d.qaEd != null){ p.ed = !p.ed; fica(); const x = document.getElementById("qa-tx"); if (x) x.focus(); } else if (d.qaPoe != null){ const o = qaLivre(document.getElementById("qa-tx").value); if (o) associaAbre({livre:o}); else toast("Uma lista por linha, com vírgulas: a 1ª linha são as pessoas."); } });
  const qaLink = it => it && /l[óo]gic|matem/i.test(it.disciplina || it.disc || "") && /associa|rela[çc][õo]es arbitr/i.test([it.assunto, it.regra].join(" ")) ? `<button type="button" class="btn sm" data-associa>▦ Quadro de associação</button>` : "";
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-associa]"); if (x){ e.preventDefault(); associaAbre(); } });
  if (window.__SEED) window.__qa = {qaGera, qaDica, qaFecha, qaLivre, qaLink, f:() => folha};
