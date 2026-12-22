  // ===== 22/12/2026 (Central 5, 45ª rodada): a diferença entre a que você marcou e a certa =====
  // Quando as duas alternativas são quase iguais (a banca trocou uma palavra), as palavras diferentes ficam marcadas nas duas, na correção.
  const dfPal = t => String(t || "").match(/\S+/g) || [], dfN = w => w.toLowerCase().replace(/^[“"'(]+|[.,;:”"')]+$/g, "");
  function dfPar(a, b){   // índices das palavras que só existem em cada lado (maior subsequência comum); null = textos diferentes demais
    const A = dfPal(a), B = dfPal(b), n = A.length, m = B.length; if (n < 4 || m < 4 || n > 140 || m > 140) return null;
    const x = A.map(dfN), y = B.map(dfN), L = Array.from({length:n + 1}, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    if (2 * L[0][0] / (n + m) < .6) return null; const da = new Set(A.keys()), db = new Set(B.keys());
    for (let i = 0, j = 0; i < n && j < m;) if (x[i] === y[j]){ da.delete(i++); db.delete(j++); } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    return da.size + db.size ? {A, B, da, db} : null;
  }
  const dfTxt = (P, s) => { let h = "", on = false; P.forEach((w, i) => { const k = s.has(i); if (on && !k){ h += "</mark>"; on = false; } h += (i ? " " : "") + (k && !on ? '<mark class="df">' : "") + esc(w); if (k) on = true; }); return h + (on ? "</mark>" : ""); };
  // texto da alternativa l já corrigida: com marcas se l é a marcada errada ou a certa
  function dfAlt(alts, l, marc, gab, rev){
    if (!rev || !marc || marc === gab || (l !== marc && l !== gab)) return esc(alts[l]);
    const d = dfPar(alts[marc], alts[gab]); return d ? (l === marc ? dfTxt(d.A, d.da) : dfTxt(d.B, d.db)) : esc(alts[l]);
  }
  if (window.__SEED) window.__df = {dfPar, dfAlt};   // só no teste
