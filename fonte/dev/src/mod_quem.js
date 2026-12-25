  // ---------- 25/12/2026 (v469): Quem recebe? (Para, Cc, Cco, Responder, Responder a todos, Encaminhar) ----------
  // Correio eletrônico é o assunto de Informática que mais cai no TJ-SP. A mensagem aparece como na tela do e-mail; quem estuda toca nas pessoas e confere.
  // Regras em configuração padrão, as mesmas de mod_email.js. Rodada de 8, com situação sorteada; nada gravado (qr-rec, melhor rodada, fica no aparelho).
  const QR_N = 8, qrOrd = l => EM_NOMES.filter(n => l.includes(n));
  const qrFrase = l => emLista(qrOrd(l));
  function qrGera(k){
    const N = shuffle(EM_NOMES.slice()), S = N.pop(), fora = N.pop(), P = N.splice(0, ctI(1, 3)), C = N.splice(0, ctI(0, 2)), O = N.splice(0, ctI(1, 2)), vis = [S, ...P, ...C], m = {S, P, C, O}, sem = (l, x) => l.filter(y => y !== x);
    const RT = "RESPONDER A TODOS = remetente + Para + Cc, menos quem responde. O Cco nunca entra.", R1 = "RESPONDER = só o remetente da mensagem respondida.";
    const T = {
      r1:() => { const x = ctP([...P, ...C, ...O]); return {q:`${x} clicou em “Responder”. Quem recebe a resposta?`, r:[S], rg:R1, er:u => u.length > 1 ? "Isso seria “Responder a todos”." : ""}; },
      rt:() => { const x = ctP([...P, ...C]); return {q:`${x} clicou em “Responder a todos”. Quem recebe a resposta?`, r:sem(vis, x), rg:RT}; },
      ro:() => { const x = ctP(O); return {q:`${x}, que está em Cco, clicou em “Responder a todos”. Quem recebe a resposta?`, r:vis, rg:RT + (O.length > 1 ? ` Quem está em Cco também não enxerga o outro Cco.` : "") + ` E todos descobrem que ${x} recebeu a mensagem.`}; },
      en:() => { const x = ctP([...P, ...C]); return {q:`${x} encaminhou a mensagem para ${fora}. Quem recebe esta nova mensagem?`, r:[fora], ex:[fora], rg:"ENCAMINHAR = só quem for digitado agora. Nenhum destinatário da mensagem original recebe."}; },
      ve:() => { const x = ctP([...P, ...C]); return {q:`${x} abriu a mensagem. Que nomes aparecem nos campos de destinatários?`, r:[...P, ...C], rg:"Para e Cc ficam à vista de todos. O Cco (cópia OCULTA) não aparece."}; },
      sc:() => ({q:`Além do próprio ${O.length > 1 ? "destinatário oculto" : O[0]}, quem sabe que ${O[0]} recebeu a mensagem?`, r:[S], rg:"Só o REMETENTE enxerga o Cco, na pasta de enviados."}),
      c1:() => { const [x, y] = shuffle([...P, ...C]); return y ? {q:`${x} clicou em “Responder a todos”. Depois, ${y} abriu a resposta de ${x} e clicou em “Responder”. Quem recebe a mensagem de ${y}?`, r:[x], rg:`${R1} Aqui a mensagem respondida é a de ${x}, não a de ${S}.`} : null; },
      c2:() => { const [x, y] = shuffle([...P, ...C]); return y ? {q:`${x} clicou em “Responder a todos”. Depois, ${y} abriu a resposta de ${x} e também clicou em “Responder a todos”. Quem recebe a mensagem de ${y}?`, r:sem(vis, y), rg:`${RT} Quem estava em Cco no começo já saiu da conversa na 1ª resposta.`} : null; },
      to:() => ({q:"Quem recebeu a mensagem original?", r:[...P, ...C, ...O], rg:"Para, Cc e Cco: todos RECEBEM. O que muda é quem aparece."})
    }, f = T[k](); if (!f) return qrGera(k); return Object.assign(f, {k, m, todos:qrOrd([S, ...P, ...C, ...O, ...(f.ex || [])]), sel:new Set(), ok:null});
  }
  const QR_K = ["rt", "ro", "r1", "ve", "en", "c1", "c2", "sc", "to"];
  // o deslize sai da diferença entre o marcado e o certo
  function qrDeslize(o){
    const u = [...o.sel], a = u.filter(x => !o.r.includes(x)), f = o.r.filter(x => !o.sel.has(x)), {S, P, C, O} = o.m, L = [];
    if (o.er && o.er(u)) L.push(o.er(u)); if (a.some(x => O.includes(x))) L.push(`${qrFrase(a.filter(x => O.includes(x)))} em Cco: ${/^(ve|sc)$/.test(o.k) ? "não aparece" : "não recebe"}${a.filter(x => O.includes(x)).length > 1 ? "m" : ""}.`); if (a.includes(S) && o.k !== "en") L.push(o.k === "c1" ? `Quem escreveu por último não foi ${S}.` : o.k === "ve" || o.k === "to" ? `${S} enviou a mensagem: fica no campo De.` : `${S} não entra.`);
    { const x = /^(rt|ro|c1|c2)$/.test(o.k) && a.find(x => (o.k[0] === "c" ? o.q.indexOf("Depois, " + x) >= 0 : o.q.indexOf(x) === 0)); if (x) L.unshift(`${x} é quem responde: não recebe a própria resposta.`); } if (f.some(x => C.includes(x)) && f.length) L.push(`Faltou o Cc: ${qrFrase(f.filter(x => C.includes(x)))}.`); if (f.includes(S)) L.push(`Faltou ${S}, que enviou a mensagem.`); if (f.some(x => P.includes(x))) L.push(`Faltou, do campo Para: ${qrFrase(f.filter(x => P.includes(x)))}.`); if (f.some(x => O.includes(x))) L.push(`Faltou o Cco: ${qrFrase(f.filter(x => O.includes(x)))}.`); return L.slice(0, 2).join(" ");
  }
  function quemAbre(){ const ks = shuffle(QR_K.slice()).slice(0, QR_N); if (!ks.includes("rt")) ks[0] = "rt"; folhaAbrir({tipo:"quem", ks, i:0, o:qrGera(ks[0]), n:0, L:[]}); }
  function qrRender(t, b){
    const p = folha, o = p.o; t.textContent = "Quem recebe?";
    if (p.fim){ const rec = Math.max(p.n, +(lsGet("qr-rec") || 0)); lsSet("qr-rec", String(rec)); const er = p.L.filter(x => !x[1]);
      b.innerHTML = `<div class="qr"><p class="qr-pt"><b>${p.n} de ${p.ks.length}</b> ${p.n === p.ks.length ? "Rodada perfeita." : `Melhor rodada: ${rec}.`}</p>${er.length ? `<ul class="qr-er">${[...new Set(er.map(x => x[0]))].map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-qr-nv>Outra rodada</button><button type="button" class="btn" data-ct="xmai">Tabela Para, Cc e Cco</button></div></div>`; return; }
    const c = (n, l) => l.length ? `<div><dt>${n}</dt><dd>${l.map(x => `<span>${esc(x)}</span>`).join("")}</dd></div>` : "", ok = o.ok;
    b.innerHTML = `<div class="qr"><div class="qr-t" aria-hidden="true">${p.ks.map((_, i) => `<i class="${p.L[i] ? p.L[i][1] ? "s" : "n" : i === p.i ? "a" : ""}"></i>`).join("")}</div><dl class="qr-m">${c("De", [o.m.S])}${c("Para", o.m.P)}${c("Cc", o.m.C)}${c("Cco", o.m.O)}</dl><p class="qr-q">${esc(o.q)}</p>
      <div class="qr-ps">${o.todos.map(x => { const s = o.sel.has(x), r = o.r.includes(x), cl = ok == null ? "" : r ? "bom" : s ? "ruim" : ""; return `<button type="button" class="${cl}" data-qr-p="${esc(x)}" aria-pressed="${s}" ${ok == null ? "" : "disabled"}>${esc(x)}${ok == null ? "" : `<small>${r ? s ? "certo" : "faltou" : s ? "não" : ""}</small>`}</button>`; }).join("")}</div>
      ${ok == null ? `<button type="button" class="btn primary big" data-qr-ok ${o.sel.size ? "" : "disabled"}>Conferir</button>` : `<div class="pm-pq ${ok ? "" : "ruim"}" role="status"><b>${ok ? "Certo." : `Resposta: ${esc(qrFrase(o.r))}.`}</b> ${ok ? "" : esc(qrDeslize(o))}<br>${esc(o.rg)}</div><button type="button" class="btn primary big" data-qr-pr>${p.i + 1 < p.ks.length ? "Próxima" : "Ver resultado"}</button>`}</div>`;
  }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "quem") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset, o = p.o, foca = q => { const x = document.querySelector("#sheet-body " + q); if (x) x.focus({preventScroll:true}); };
    if (d.qrNv != null) quemAbre(); else if (d.qrP && o.ok == null){ o.sel.has(d.qrP) ? o.sel.delete(d.qrP) : o.sel.add(d.qrP); p.manter = true; folhaRender(); foca(`[data-qr-p="${d.qrP}"]`); }
    else if (d.qrOk != null){ o.ok = o.sel.size === o.r.length && o.r.every(x => o.sel.has(x)); p.L.push([o.rg, o.ok]); if (o.ok) p.n++; p.manter = true; folhaRender(); foca("[data-qr-pr]"); }
    else if (d.qrPr != null){ p.i++; if (p.i >= p.ks.length) p.fim = true; else p.o = qrGera(p.ks[p.i]); folhaRender(); } });
  const qrLink = it => it && /inform|tecnolog/i.test(it.disciplina || it.disc || "") && /\bcco\b|\bcc\b|responder a todos|encaminhar|correio|gmail|outlook/i.test([it.assunto, it.regra].join(" ")) && /\bcco\b|\bcc\b|respond|encaminh|destinat/i.test([it.assunto, it.regra, it.gatilho, it.enunciado].join(" ")) ? `<button type="button" class="btn sm" data-quem>✉ Quem recebe?</button>` : "";
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-quem]"); if (x){ e.preventDefault(); quemAbre(); } });
  if (window.__SEED) window.__qr = {qrGera, qrDeslize, qrLink, QR_K, f:() => folha};
