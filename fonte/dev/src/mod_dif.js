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
  // 01/01/2027: frases de um texto, como [início, fim]. Não corta em abreviatura (art., s.f., J.) nem no número de um item (“1.”)
  const TX_AB = /(?:^|[\s(“"])(?:arts?|incs?|nº|sra?|dra?|profa?|pág|p|ex|av|fig|pl|s\.[fm])\.$/i, TX_IN = /(?:^|[\s(“"])[A-ZÀ-Ú]\.$|^[“"(]?\d{1,2}[.)]$/;
  function txFrases(tx){
    const o = []; let p = 0;
    tx.split("\n").forEach(l => { const re = /[.!?…][”"’)]*[.,]?\s+(?=[A-ZÀ-Ú“"‘(–—]|\d{1,2}[.)]\s)/g, fim = l.trimEnd().length; let a = l.length - l.trimStart().length, m;
      while ((m = re.exec(l))){ const b = m.index + m[0].trimEnd().length, s = l.slice(a, b); if (TX_AB.test(s) || TX_IN.test(s)) continue; o.push([p + a, p + b]); a = re.lastIndex; }
      if (fim > a) o.push([p + a, p + fim]); p += l.length + 1; });
    return o;
  }
  // 48ª rodada: Português: na correção, o trecho do texto citado na explicação (ou no enunciado) fica marcado no próprio texto
  // 01/01/2027: [início, fim, decide]. Decide = citado na explicação, ou a frase de EV e EVX (mod_tela_evidencia.js). Aspas simples e duplas valem o mesmo.
  const pvAs = s => s.toLowerCase().replace(/[“”‘’']/g, '"');
  function pvTrechos(tx, q){
    const baixo = pvAs(tx), ex = [q.regra, (q.comentarios || {})[q.gabarito], q.explicacao].filter(Boolean).join(" "), fr = [], on = [], L = /[\p{L}\d]/u; if (baixo.length !== tx.length) return on;
    const pega = (t, min, d) => (t.match(/[“"]([^”"]{3,400})[”"]/g) || []).forEach(f => f.slice(1, -1).split(/…|\.\.\.|\(\.\.\.\)/).forEach(p => { const x = pvAs(p.trim().replace(/[.,;:!?]+$/, "")); if (x.length >= min) fr.push([x, d]); }));
    const k = q.banco && (EV[q.banco] || EVX[q.banco]); pega(ex, 8, k ? 0 : 1); pega(q.enunciado || "", 4, 0);
    fr.forEach(([f, d]) => { let i = -1; while ((i = baixo.indexOf(f, i + 1)) >= 0){ if (!(i && L.test(baixo[i - 1])) && !L.test(baixo[i + f.length] || " ")){ on.push([i, i + f.length, d]); break; } } });
    if (k){ const F = txFrases(tx); evAcha(F.map(([a, b]) => tx.slice(a, b)), k).forEach(i => on.push([F[i][0], F[i][1], 1])); }
    return on.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  }
  // texto de Português com 200 caracteres ou mais: cada frase é um <span class="gf">, que um toque marca (mod_marca.js)
  const GF_MIN = 200;
  function pvTexto(tx, q, rev){
    if (!/Portugu/i.test(q.disc || q.disciplina || "")) return esc(tx);
    const M = rev ? pvTrechos(tx, q) : [], F = tx.length >= GF_MIN ? txFrases(tx) : [], pinta = (a, b) => { let h = "", k = a; M.forEach(([x, y, d]) => { x = Math.max(x, k); y = Math.min(y, b); if (y <= x) return; h += esc(tx.slice(k, x)) + `<mark class="prv-t${d ? " pv-d" : ""}">${esc(tx.slice(x, y))}</mark>`; k = y; }); return h + esc(tx.slice(k, b)); };
    if (!F.length) return pinta(0, tx.length);
    let h = "", k = 0; F.forEach(([a, b], i) => { h += esc(tx.slice(k, a)) + `<span class="gf" data-gf="${i}">${pinta(a, b)}</span>`; k = b; }); return h + esc(tx.slice(k));
  }
  if (window.__SEED) window.__df = {dfPar, dfAlt, pvTexto, pvTrechos, txFrases};   // só no teste
