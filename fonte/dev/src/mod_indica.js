  // ---------- 25/12/2026 (v462): Indicadas pelos seus erros. As ferramentas que mais erros abertos do Caderno pedem, no alto da lista ----------
  // Usa os mesmos atalhos que aparecem na correção (agLink, moLink…): cada erro aponta as ferramentas que servem para ele; sobe a mais pedida de cada matéria.
  // Erro repetido pesa mais. Conta uma vez por abertura da aba, no aparelho; nada é gravado.
  const IN_F = [["Arrume a frase", "✎", it => afLink(it), "p"], ["Vale ou não vale?", "⊢", it => agLink(it), "l"], ["Monte a frase", "¬", it => moLink(it), "l"], ["Quadro de associação", "▦", it => qaLink(it), "l"], ["Planilha de bolso", "▦", it => plLink(it), "i"], ["Teclado de atalhos", "⌨", it => tkLink(it), "i"], ["Manchete completa", "▤", it => mnLink(it), "p"], ["Ordem do processo", "⇅", it => odLink(it), "d"], ["Tabela de contraste", "▤", it => /portug|inform|racioc|matem/i.test(it.disciplina || "") ? "" : ctLink(it), "d"],
    ["Raio-X da alternativa", "☰", it => /portug/i.test(it.disciplina || "") && /interpreta|infer[êe]ncia|ponto de vista/i.test([it.assunto, it.regra].join(" ")) ? "<b data-raio>" : "", "p"]];
  let inMemo = null;
  function indicadas(){
    const ab = items.filter(i => !i.dominada && !errArq(i) && naVez(i)), k = today() + "|" + ab.length + "|" + alvo(); if (inMemo && inMemo.k === k) return inMemo.l; const c = new Map();
    ab.forEach(it => { const p = it.reincidente ? 2 : 1; IN_F.forEach((f, j) => { let h = ""; try { h = f[2](it) || ""; } catch(_){} const m = /\s(data-[a-z]+)(?:="([^"]*)")?/.exec(h.replace(/ class="[^"]*"| type="[^"]*"/g, "")); if (!m) return; const a = m[1] + (m[1] === "data-planilha" || !m[2] ? "" : `="${m[2]}"`), o = c.get(f[0]) || {f, n:0, p:0, at:{}}; o.n++; o.p += p; o.at[a] = (o.at[a] || 0) + 1; c.set(f[0], o); }); });
    const l = [...c.values()].filter(o => o.n >= 2).sort((a, b) => b.p - a.p).filter((o, i, L) => L.findIndex(x => x.f[3] === o.f[3]) === i).map(o => { const at = Object.entries(o.at).sort((a, b) => b[1] - a[1])[0]; return {t:o.f[0], ic:o.f[1], n:o.n, at:at[0]}; }); inMemo = {k, l}; return l;
  }
  const indicaHtml = () => { let l = []; try { l = indicadas(); } catch(_){} return l.length ? `<h4 class="g-fer-g">Indicadas pelos seus erros</h4><div class="g-at-row g-ind">${l.map(x => `<button type="button" class="g-at" ${x.at}><b>${x.ic} ${esc(x.t)}</b><span>para ${x.n} erros seus</span></button>`).join("")}</div>` : ""; };
  if (window.__SEED) window.__in = {indicadas};
