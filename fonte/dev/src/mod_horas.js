  // ---------- 17/12/2026 (v272, pedido dele: "tá muito manual", "quero gráfico, horas líquidas, dashboard, dados") ----------
  // Horas líquidas contadas sozinhas, sem Pomodoro e sem pausa:
  //  • Link para fora (QConcursos, NotebookLM, PDF/aula, Gemini, outros): o relógio corre do toque até a volta para a Central
  //    (foco, aba visível ou toque na página). Só conta se a Central perder o foco em até 2 min (link aberto de verdade).
  //    Até 4 h entra sozinho (com "Desfazer"); acima disso pergunta. Se a página recarregar na volta (celular), conta na carga.
  //  • Tempo ativo aqui dentro (Treino, Caderno, Fichas, PDF lido na Central…): conta enquanto a aba está visível e houve toque,
  //    tecla ou rolagem nos últimos 3 min. O Painel aberto não conta.
  //  • Pomodoro rodando: ele é o dono do tempo (soma no fim do foco) e a contagem sozinha pausa, para não contar duas vezes.
  // Tudo cai em nucFocoAdd(min, false, fonte) → ses[T].foco (o total de sempre) e nuc.hd[T][fonte] (por fonte, sem limpeza de 30 dias).
  const HL_F = {   // ordem fixa das cores (paleta categórica validada: azul, laranja, água, amarelo, magenta, verde, violeta, vermelho)
    qc:["QConcursos", "#257de0", "#338ced"], nlm:["NotebookLM", "#f47230", "#e76624"], pdf:["PDF e aulas", "#00b894", "#00a888"],
    cen:["Aqui na Central", "#f2a600", "#d28e05"], pomo:["Pomodoro", "#ee7fac", "#e24d8b"], man:["Lançado à mão", "#008a17", "#0aac23"],
    gem:["Gemini", "#6a4ce2", "#9887ef"], out:["Lei seca e outros sites", "#ec4647", "#eb6263"], old:["Antes do registro por fonte", "#a8a8a8", "#5c5c5c"]};
  const HL_ORD = ["qc", "nlm", "pdf", "cen", "pomo", "man", "gem", "out", "old"];
  const HL_SAI_MS = 120000, HL_ATIVO_MS = 180000, HL_AUTO_MAX = 240, HL_TICK = 15000;
  const hlLigado = () => lsGet("hl-on") !== "0";
  const hlJ = k => { try { return JSON.parse(lsGet(k) || "null"); } catch(_){ return null; } };
  const hlSet = (k, v) => lsSet(k, v == null ? "" : JSON.stringify(v));
  const hlCor = f => (HL_F[f] || HL_F.out)[document.documentElement.getAttribute("data-theme") === "light" ? 1 : 2];
  function hlFonte(u){
    let x; try { x = new URL(u, location.href); } catch(_){ return null; }
    if (!/^https?:$/.test(x.protocol) || x.origin === location.origin) return null;
    const h = x.hostname.replace(/^www\./, ""), p = x.pathname.toLowerCase();
    if (/(^|\.)qconcursos\.com$/.test(h)) return /^arquivos\./.test(h) || /\.pdf$/.test(p) ? "pdf" : "qc";
    if (/^notebooklm\.google\.com$/.test(h)) return "nlm";
    if (/^gemini\.google\.com$/.test(h)) return "gem";
    if (/\.pdf$/.test(p) || /estrategia(concursos)?\.com/.test(h) || /^drive\.google\.com$/.test(h) || /(^|\.)youtube\.com$|^youtu\.be$/.test(h) || /cloudfront\.net$/.test(h)) return "pdf";
    if (/^claude\.ai$/.test(h) && /\/artifact\//.test(p)) return null;   // outra página do Claude (prompts): o tempo lá vira NotebookLM/Gemini no próximo link
    return "out";
  }
  function hlPomoRoda(){ try { return !!(pomo && pomo.fase === "foco" && pomo.fim && pomo.fim > Date.now()); } catch(_){ return false; } }
  const hlPainelAberto = () => !$("sheet").hidden && $("sheet").classList.contains("hl-sh");

  // ---- crédito (com fila quando a Sessão ainda não carregou) ----
  function hlCredita(f, min){
    min = Math.round(min); if (!(min > 0)) return false;
    if (typeof nucFocoAdd !== "function") return false;
    const ok = nucFocoAdd(min, false, f);
    hlPill(); if (hlPainelAberto()) hlPainelRender();
    return ok !== false;
  }
  // segundos ativos aqui dentro: somam em hl-acc e viram minuto inteiro
  function hlAcumula(f, s){
    const T = today(); let a = hlJ("hl-acc"); if (!a || a.T !== T) a = {T, s:{}};
    a.s[f] = (a.s[f] || 0) + s; const m = Math.floor(a.s[f] / 60);
    if (m >= 1 && hlCredita(f, m)) a.s[f] -= m * 60;
    hlSet("hl-acc", a);
  }

  // ---- links para fora ----
  function hlSaida(url){
    if (!hlLigado() || hlPomoRoda()) return;
    const f = hlFonte(url); if (!f) return;
    const p = hlJ("hl-ext");
    if (p && p.sai) hlVolta();   // abriu outro link sem voltar antes: fecha o anterior
    hlSet("hl-ext", {f, t0:Date.now(), sai:0, u:String(url).slice(0, 200)});
  }
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    if (a.target === "_blank" || hlFonte(a.href)) hlSaida(a.href);
  }, true);
  { const wo = window.open; window.open = function(u){ try { if (u) hlSaida(u); } catch(_){} return wo.apply(window, arguments); }; }
  function hlSaiu(){
    const p = hlJ("hl-ext"); if (!p || p.sai) return;
    if (Date.now() - p.t0 > HL_SAI_MS){ hlSet("hl-ext", null); return; }   // tocou no link e não saiu
    p.sai = Date.now(); hlSet("hl-ext", p);
  }
  function hlVolta(naCarga){
    const p = hlJ("hl-ext"); if (!p) return;
    if (!p.sai && !naCarga){ if (Date.now() - p.t0 > HL_SAI_MS) hlSet("hl-ext", null); return; }
    hlSet("hl-ext", null);
    const min = Math.round((Date.now() - p.t0) / 60000), nome = HL_F[p.f][0];
    if (min < 1) return;
    if (min > HL_AUTO_MAX){ hlAviso(`Você ficou ${nucFmtH(min)} fora (${nome}). Quanto disso foi estudo?`, [[`Contar ${nucFmtH(HL_AUTO_MAX)}`, () => hlCredita(p.f, HL_AUTO_MAX)], ["Contar 2h", () => hlCredita(p.f, 120)], ["1h", () => hlCredita(p.f, 60)], ["Nada", () => {}]], true); return; }
    if (hlCredita(p.f, min)) hlAviso(`⏱ +${nucFmtH(min)} de ${nome} contados. Hoje: ${nucFmtH(hlHoje())}.`, [["Desfazer", () => { if (nucFocoAdd(-min, false, p.f) !== false){ hlPill(); if (hlPainelAberto()) hlPainelRender(); toast(`Desfeito: −${nucFmtH(min)}.`); } }]]);
  }
  window.addEventListener("blur", hlSaiu);
  window.addEventListener("focus", () => hlVolta());
  document.addEventListener("visibilitychange", () => { if (document.hidden) hlSaiu(); else hlVolta(); });
  document.addEventListener("pointerdown", () => { const p = hlJ("hl-ext"); if (p && p.sai) hlVolta(); }, true);

  // ---- tempo ativo aqui dentro ----
  let hlAtv = 0, hlUlt = Date.now();
  ["pointerdown", "keydown", "wheel", "touchstart", "scroll", "input"].forEach(ev => document.addEventListener(ev, () => { hlAtv = Date.now(); }, {passive:true, capture:true}));
  function hlTick(){
    const now = Date.now(), dt = Math.min(now - hlUlt, HL_TICK * 2); hlUlt = now;
    if (!hlLigado() || document.hidden || hlPomoRoda() || hlPainelAberto()) return;
    const p = hlJ("hl-ext"); if (p && p.sai) return;
    if (!hlAtv || now - hlAtv > HL_ATIVO_MS || dt <= 0) return;
    hlAcumula("cen", dt / 1000); hlPill();
  }
  setInterval(hlTick, HL_TICK);

  // ---- aviso com botões (o toast comum não tem) ----
  function hlAviso(msg, acoes, fica){
    let el = $("hl-av"); if (!el){ el = document.createElement("div"); el.id = "hl-av"; el.className = "hl-av"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.innerHTML = `<span>${esc(msg)}</span>${acoes.map((a, i) => `<button type="button" class="btn sm" data-hl-av="${i}">${esc(a[0])}</button>`).join("")}`;
    el.hidden = false; clearTimeout(hlAviso._t);
    el.onclick = e => { const b = e.target.closest("[data-hl-av]"); if (!b) return; el.hidden = true; acoes[+b.dataset.hlAv][1](); };
    if (!fica) hlAviso._t = setTimeout(() => { el.hidden = true; }, 9000);
  }

  // ---- dados ----
  function hlDia(d){   // minutos por fonte no dia d (o que não tem fonte, de antes da v272, vira "old")
    const hd = ((typeof nuc !== "undefined" && nuc.hd) || {})[d] || {}, o = {}; let s = 0;
    for (const f in hd) if (HL_F[f] && +hd[f] > 0){ o[f] = +hd[f]; s += o[f]; }
    const tot = Math.max(+((nuc.ses || {})[d] || {}).foco || 0, s);
    if (tot - s >= 1) o.old = tot - s;
    return {tot, f:o};
  }
  const hlHoje = () => hlDia(today()).tot;
  function hlQuest(de){   // questões e acertos por dia e por matéria desde a data de (QConcursos lançado, Treino e revisões do Caderno)
    const dia = {}, mat = {}, add = (d, disc, n, ok) => { if (!d || d < de) return; const a = dia[d] = dia[d] || [0, 0]; a[0] += n; a[1] += ok;
      const k = String(disc || "Outras").trim() || "Outras", b = mat[k] = mat[k] || [0, 0]; b[0] += n; b[1] += ok; };
    for (const d in (nuc.ses || {})) (nuc.ses[d].av || []).forEach(x => Array.isArray(x) && add(d, x[0], +x[1] || 0, +x[2] || 0));
    (typeof treinos !== "undefined" ? treinos : []).forEach(t => { if (t.marcada && t.gabarito) add(t.criado_em || t.data, t.disciplina, 1, t.acertou ? 1 : 0); });
    (typeof items !== "undefined" ? items : []).forEach(i => (i.historico || []).forEach(h => add(h.data, i.disciplina, 1, h.acertou ? 1 : 0)));
    return {dia, mat};
  }

  // ---- pílula no topo ----
  function hlPill(){
    const b = $("hl-pill"); if (!b) return;
    let m = 0; try { if (typeof nuc !== "undefined") m = hlHoje(); } catch(_){}
    const meta = (() => { try { return nucMin; } catch(_){ return 120; } })();
    b.innerHTML = `📊 <b>${nucFmtH(m)}</b> hoje<i class="hl-pbar" aria-hidden="true"><i style="width:${Math.min(100, Math.round(m / meta * 100))}%"></i></i>`;
    b.title = `Horas líquidas de hoje: ${nucFmtH(m)} de ${nucFmtH(meta)} (meta do dia). Toque para abrir o Painel.`;
  }

  // ---- gráficos (SVG à mão, sem biblioteca) ----
  const hlEstreito = () => window.innerWidth < 640;
  const hlFx = n => n.toLocaleString("pt-BR");
  function hlColunas(dias, meta){   // colunas empilhadas por fonte, linha tracejada da meta
    const W = hlEstreito() ? 380 : 640, H = hlEstreito() ? 200 : 220, L = 30, B = 26, R = 6, TOP = 12, n = dias.length;
    const mx = Math.max(meta || 0, ...dias.map(x => x.v.tot), 60), esc2 = Math.ceil(mx / 60) * 60, y = v => TOP + (H - TOP - B) * (1 - v / esc2);
    const pw = (W - L - R) / n, bw = Math.min(30, pw * 0.62);
    let g = "";
    for (let h = 0; h <= esc2; h += esc2 > 360 ? 120 : 60) g += `<line x1="${L}" x2="${W - R}" y1="${y(h)}" y2="${y(h)}" class="hl-grid"/><text x="${L - 6}" y="${y(h) + 4}" class="hl-ax" text-anchor="end">${h / 60}h</text>`;
    dias.forEach((x, i) => {
      const cx = L + pw * i + pw / 2; let base = 0; const segs = HL_ORD.filter(f => x.v.f[f] > 0);
      segs.forEach((f, j) => { const v = x.v.f[f], y0 = y(base), y1 = y(base + v), top = j === segs.length - 1, hgt = Math.max(0, y0 - y1 - (top ? 0 : 2));
        g += top ? `<path d="M${cx - bw / 2},${y0} V${y1 + Math.min(4, hgt)} q0,-4 4,-4 H${cx + bw / 2 - 4} q4,0 4,4 V${y0} Z" fill="${hlCor(f)}"/>` : `<rect x="${cx - bw / 2}" y="${y1}" width="${bw}" height="${hgt}" fill="${hlCor(f)}"/>`;
        base += v; });
      const tip = `${x.rot}: ${nucFmtH(x.v.tot)}` + (segs.length ? " · " + segs.map(f => `${HL_F[f][0]} ${nucFmtH(x.v.f[f])}`).join(" · ") : "");
      g += `<rect x="${L + pw * i}" y="${TOP}" width="${pw}" height="${H - TOP - B + 4}" fill="transparent" data-tip="${esc(tip)}" class="hl-hit"/>`;
      if (x.v.tot >= 1 && (n <= 14 || x.hj)) g += `<text x="${cx}" y="${y(x.v.tot) - 4}" class="hl-vl" text-anchor="middle">${x.v.tot >= 60 ? (x.v.tot / 60).toFixed(1).replace(".", ",") : x.v.tot + "'"}</text>`;
      g += `<text x="${cx}" y="${H - 8}" class="hl-ax${x.hj ? " hj" : ""}" text-anchor="middle">${esc(x.eixo)}</text>`;
    });
    if (meta) g += `<line x1="${L}" x2="${W - R}" y1="${y(meta)}" y2="${y(meta)}" class="hl-meta"/>`;
    return `<svg class="hl-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Horas líquidas por dia">${g}</svg>`;
  }
  function hlBarrasH(linhas, fmt, max){   // barras horizontais: [rótulo, valor, cor, extra]
    max = max || Math.max(1, ...linhas.map(l => l[1]));
    return `<div class="hl-hb">${linhas.map(l => `<div class="hl-hr"${l[4] ? "" : ` data-disc="${esc(l[0])}"`} data-tip="${esc(l[0] + ": " + fmt(l[1]) + (l[3] ? " · " + l[3] : ""))}"><span class="hl-hl">${l[4] ? `<i class="hl-sw" style="background:${l[2]}"></i>` : ""}${esc(l[0])}</span><span class="hl-ht"><i style="width:${Math.max(1.5, l[1] / max * 100)}%;background:${l[4] ? l[2] : `var(--dc, ${l[2]})`}"></i></span><b>${fmt(l[1])}</b>${l[3] ? `<small>${esc(l[3])}</small>` : ""}</div>`).join("")}</div>`;
  }

  // ---- Painel ----
  function hlPainelRender(){
    const t = $("sheet-t"), b = $("sheet-body"); if (!t || !b) return;
    const T = today(), meta = (() => { try { return nucMin; } catch(_){ return 120; } })();
    t.textContent = "📊 Painel de rendimento";
    const D = i => addDays(T, -i), sem = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
    const d14 = []; for (let i = 13; i >= 0; i--){ const d = D(i); d14.push({d, v:hlDia(d), rot:`${sem[new Date(d + "T12:00:00").getDay()]} ${br(d)}`, eixo:i === 0 ? "hoje" : br(d).slice(0, 2), hj:i === 0}); }
    const soma = (a, b2) => { let m = 0; for (let i = a; i <= b2; i++) m += hlDia(D(i)).tot; return m; };
    const hj = hlDia(T), s7 = soma(0, 6), s7a = soma(7, 13), s30 = soma(0, 29);
    let dias7 = 0; for (let i = 0; i < 7; i++) if (hlDia(D(i)).tot >= 10) dias7++;
    const Q = hlQuest(D(29)); let q7 = 0, o7 = 0, q14 = 0, o14 = 0, q7a = 0, o7a = 0;
    for (const d in Q.dia){ const k = nucDias(d, T); if (k < 7){ q7 += Q.dia[d][0]; o7 += Q.dia[d][1]; } else if (k < 14){ q7a += Q.dia[d][0]; o7a += Q.dia[d][1]; } if (k < 14){ q14 += Q.dia[d][0]; o14 += Q.dia[d][1]; } }
    const pc = (o, n) => n ? Math.round(o / n * 100) : null, ac7 = pc(o7, q7), ac7a = pc(o7a, q7a);
    const qph = s7 >= 30 ? (q7 / (s7 / 60)) : null;
    const delta = (a, b2, un) => b2 == null || a == null ? "" : a === b2 ? `<small class="hl-dl">= semana passada</small>` : `<small class="hl-dl ${a > b2 ? "up" : "dn"}">${a > b2 ? "▲" : "▼"} ${un(Math.abs(a - b2))} vs semana passada</small>`;
    const kpi = (lbl, val, sub, extra) => `<div class="hl-k"><span>${lbl}</span><b>${val}</b><small>${sub}</small>${extra || ""}</div>`;
    // fontes da semana
    const f7 = {}; for (let i = 0; i < 7; i++){ const v = hlDia(D(i)).f; for (const f in v) f7[f] = (f7[f] || 0) + v[f]; }
    const fl = HL_ORD.filter(f => f7[f] > 0).map(f => [HL_F[f][0], f7[f], hlCor(f), s7 ? Math.round(f7[f] / s7 * 100) + "%" : "", true]);
    // 12 semanas
    const w12 = []; for (let w = 11; w >= 0; w--){ const f = {}; let m = 0; for (let i = 0; i < 7; i++){ const v = hlDia(D(w * 7 + i)); m += v.tot; for (const k in v.f) f[k] = (f[k] || 0) + v.f[k]; } const ini = D(w * 7 + 6); w12.push({d:ini, v:{tot:m, f}, rot:`semana de ${br(ini)} a ${br(D(w * 7))}`, eixo:w === 0 ? "esta" : hlEstreito() && w % 2 ? "" : br(ini).slice(0, 5), hj:w === 0}); }
    // matérias (30 dias)
    const mats = Object.entries(Q.mat).filter(([, v]) => v[0] >= 3).sort((a, b2) => b2[1][0] - a[1][0]).slice(0, 10);
    const ml = mats.map(([k, v]) => { const p = pc(v[1], v[0]); return [k, p, "var(--hl-q)", `${hlFx(v[1])} de ${hlFx(v[0])}${p < 65 ? " · ⚠ abaixo de 65%" : ""}`]; });
    // questões por dia (14)
    const qd = d14.map(x => { const a = Q.dia[x.d] || [0, 0]; return {d:x.d, rot:x.rot, eixo:x.eixo, hj:x.hj, v:{tot:a[0], f:a[0] ? {qc:a[0]} : {}}, ac:pc(a[1], a[0])}; });
    const qcol = (() => { const W = hlEstreito() ? 380 : 640, H = 170, L = 34, B = 26, R = 6, TOP = 14, n = qd.length, mx = Math.max(10, ...qd.map(x => x.v.tot)), y = v => TOP + (H - TOP - B) * (1 - v / mx), pw = (W - L - R) / n, bw = Math.min(30, pw * 0.62);
      let g = `<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" class="hl-grid"/><line x1="${L}" x2="${W - R}" y1="${y(mx)}" y2="${y(mx)}" class="hl-grid"/><text x="${L - 6}" y="${y(mx) + 4}" class="hl-ax" text-anchor="end">${mx}</text><text x="${L - 6}" y="${y(0) + 4}" class="hl-ax" text-anchor="end">0</text>`;
      qd.forEach((x, i) => { const cx = L + pw * i + pw / 2, v = x.v.tot;
        if (v) g += `<path d="M${cx - bw / 2},${y(0)} V${y(v) + Math.min(4, y(0) - y(v))} q0,-4 4,-4 H${cx + bw / 2 - 4} q4,0 4,4 V${y(0)} Z" class="hl-qb"/><text x="${cx}" y="${y(v) - 4}" class="hl-vl" text-anchor="middle">${v}</text>`;
        g += `<rect x="${L + pw * i}" y="${TOP}" width="${pw}" height="${H - TOP - B + 4}" fill="transparent" data-tip="${esc(`${x.rot}: ${v} questões${x.ac != null ? ` · ${x.ac}% de acerto` : ""}`)}" class="hl-hit"/><text x="${cx}" y="${H - 8}" class="hl-ax${x.hj ? " hj" : ""}" text-anchor="middle">${esc(x.eixo)}</text>`; });
      return `<svg class="hl-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Questões por dia">${g}</svg>`; })();
    // tabela
    const linhasT = d14.slice().reverse().map(x => { const a = Q.dia[x.d] || [0, 0]; return `<tr${x.hj ? ` class="hj"` : ""}><td>${esc(x.rot)}</td><td><b>${x.v.tot ? nucFmtH(x.v.tot) : "—"}</b></td><td>${HL_ORD.filter(f => x.v.f[f] > 0).map(f => `${HL_F[f][0]} ${nucFmtH(x.v.f[f])}`).join(" · ") || "—"}</td><td>${a[0] || "—"}</td><td>${a[0] ? pc(a[1], a[0]) + "%" : "—"}</td></tr>`; }).join("");
    const legenda = HL_ORD.filter(f => d14.some(x => x.v.f[f] > 0)).map(f => `<span><i class="hl-sw" style="background:${hlCor(f)}"></i>${HL_F[f][0]}</span>`).join("") + `<span><i class="hl-ln" aria-hidden="true"></i>meta do dia (${nucFmtH(meta)})</span>`;
    b.innerHTML = `<div class="hl-pn">
      <div class="hl-ks">
        ${kpi("Hoje", nucFmtH(hj.tot), `de ${nucFmtH(meta)} da meta`, `<i class="hl-kbar"><i style="width:${Math.min(100, Math.round(hj.tot / meta * 100))}%"></i></i>`)}
        ${kpi("Últimos 7 dias", nucFmtH(s7), `${dias7} de 7 dias · média ${nucFmtH(s7 / 7)}/dia`, delta(s7, s7a, nucFmtH))}
        ${kpi("Questões · 7 dias", hlFx(q7), ac7 != null ? `${ac7}% de acerto` : "sem questões lançadas", delta(ac7, ac7a, v => v + " pontos"))}
        ${kpi("Rendimento", qph != null ? qph.toFixed(1).replace(".", ",") : "—", qph != null ? "questões por hora líquida (7 dias)" : "aparece com 30 min na semana")}
      </div>
      <section class="hl-c"><div class="hl-ch"><h3>Horas líquidas por dia</h3><span class="hint">14 dias · 30 dias: <b>${nucFmtH(s30)}</b></span></div>
        ${legenda ? `<div class="hl-lg">${legenda}</div>` : ""}${hlColunas(d14, meta)}</section>
      <div class="hl-2">
        <section class="hl-c"><div class="hl-ch"><h3>De onde vêm as horas</h3><span class="hint">7 dias</span></div>${fl.length ? hlBarrasH(fl, nucFmtH) : `<p class="hint">Ainda sem horas nesta semana. Abra o QConcursos ou o NotebookLM pela Central e o tempo entra sozinho.</p>`}</section>
        <section class="hl-c"><div class="hl-ch"><h3>Acerto por matéria</h3><span class="hint">30 dias · mín. 3 questões</span></div>${ml.length ? hlBarrasH(ml, v => v + "%", 100) : `<p class="hint">Aparece quando houver questões lançadas (QConcursos, Treino ou revisão do Caderno).</p>`}</section>
      </div>
      <section class="hl-c"><div class="hl-ch"><h3>Questões por dia</h3><span class="hint">14 dias · ${hlFx(q14)} questões${pc(o14, q14) != null ? ` · ${pc(o14, q14)}% de acerto` : ""}</span></div>${qcol}</section>
      <section class="hl-c"><div class="hl-ch"><h3>Horas por semana</h3><span class="hint">12 semanas</span></div>${hlColunas(w12, 0)}</section>
      <details class="hl-tb"><summary>Ver os números em tabela (14 dias)</summary><div class="hl-tw"><table><thead><tr><th>Dia</th><th>Horas</th><th>Fontes</th><th>Questões</th><th>Acerto</th></tr></thead><tbody>${linhasT}</tbody></table></div></details>
      <section class="hl-c hl-cfg">
        <label class="check"><input type="checkbox" id="hl-on"${hlLigado() ? " checked" : ""}><span><b>Contar as horas sozinho</b></span></label>
        <p class="hint">Conta o tempo no QConcursos, NotebookLM, PDF e Gemini abertos pela Central (do toque no link até você voltar) e o tempo ativo aqui dentro (sem toque por 3 min, para). Com o Pomodoro rodando, só ele conta. Acima de ${nucFmtH(HL_AUTO_MAX)} fora, a Central pergunta.</p>
        <div class="row hl-man"><span class="hint">Estudou longe da Central (livro, aula no celular)? Lance:</span>${[15, 30, 60].map(v => `<button type="button" class="btn sm" data-hl-man="${v}">+${v}′</button>`).join("")}<button type="button" class="btn sm" data-hl-man="-15">−15′</button></div>
      </section>
    </div>`;
  }
  function hlPainel(){
    if (typeof folhaAbrir === "function") folhaAbrir({tipo:"painel"}); else $("sheet").hidden = false;
    $("sheet").classList.add("hl-sh"); hlPainelRender();
  }
  // tooltip único dos gráficos (mouse e toque)
  const hlTip = document.createElement("div"); hlTip.className = "hl-tip"; hlTip.hidden = true; document.body.appendChild(hlTip);
  const hlTipMostra = e => { const el = e.target.closest && e.target.closest("[data-tip]"); if (!el || !el.closest(".hl-pn")){ hlTip.hidden = true; return; }
    hlTip.textContent = el.getAttribute("data-tip"); hlTip.hidden = false; const r = hlTip.getBoundingClientRect(), x = Math.min(window.innerWidth - r.width - 8, Math.max(8, e.clientX - r.width / 2)), y = e.clientY - r.height - 14;
    hlTip.style.left = x + "px"; hlTip.style.top = (y < 8 ? e.clientY + 18 : y) + "px"; };
  document.addEventListener("pointermove", hlTipMostra, {passive:true});
  document.addEventListener("pointerdown", hlTipMostra, {passive:true});
  $("sheet").addEventListener("scroll", () => { hlTip.hidden = true; }, true);
  new MutationObserver(() => { if ($("sheet").hidden){ $("sheet").classList.remove("hl-sh"); hlTip.hidden = true; } }).observe($("sheet"), {attributes:true, attributeFilter:["hidden"]});
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-hl-painel],[data-hl-man]"); if (!b) return;
    if (b.hasAttribute("data-hl-painel")){ hlPainel(); return; }
    const v = +b.dataset.hlMan; if (typeof nucFocoAdd === "function" && nucFocoAdd(v, v > 0, "man") !== false){ hlPill(); hlPainelRender(); toast(v > 0 ? `+${v} min lançados. Hoje: ${nucFmtH(hlHoje())}.` : `−${-v} min. Hoje: ${nucFmtH(hlHoje())}.`); }
  });
  document.addEventListener("change", e => { if (e.target && e.target.id === "hl-on"){ lsSet("hl-on", e.target.checked ? "1" : "0"); if (!e.target.checked) hlSet("hl-ext", null); toast(e.target.checked ? "Contagem sozinha ligada." : "Contagem sozinha desligada: só o Pomodoro e o lançado à mão contam."); } });
  // na carga: volta de um link com a página recarregada (comum no celular) e a pílula
  setTimeout(() => { const p = hlJ("hl-ext"); if (p){ if (Date.now() - p.t0 > 12 * 36e5) hlSet("hl-ext", null); else if (!document.hidden) hlVolta(true); } hlPill(); }, 1500);
  window.__hl = {fonte:hlFonte, dia:d => hlDia(d), volta:hlVolta, saiu:hlSaiu, tick:hlTick, painel:hlPainel, atv:() => { hlAtv = Date.now(); }};
