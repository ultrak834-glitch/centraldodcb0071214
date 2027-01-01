  // ---------- 31/12/2026: Minha semana ----------
  // Pedido dele: comparar com as grandes plataformas e trazer o que falta. QConcursos, Gran, Estudei e Aprovado planejam por dia da semana, com alarme;
  // a Central só tinha o tempo de hoje. Aqui: tempo e hora de cada dia (a Sessão já abre com o tempo do dia), a prévia do que ela vai trazer
  // (a mesma conta dela, num rascunho), o plano "se… então" (Gollwitzer e Sheeran, 2006: 94 testes, d = 0,65) e o lembrete na agenda dele.
  // nuc.sem = {m:[dom…sáb] em minutos (0 = folga), h:[dom…sáb] "19:00", o:"o que faz quando der a hora"}; cópia em "nuc-sem", que mod_nucleo.js lê ao abrir.
  const SS_N = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], SS_BY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"], SS_ORD = [1, 2, 3, 4, 5, 6, 0], SS_O = "sento, deixo o celular longe e abro a revisão";
  const ssLe = o => o && Array.isArray(o.m) && o.m.length === 7 && Array.isArray(o.h) && o.h.length === 7 ? {m:o.m.map(x => NUC_MIN.includes(+x) ? +x : 0), h:o.h.map(x => /^\d\d:\d\d$/.test(x) ? x : ""), o:String(o.o || "").slice(0, 140)} : null;
  const ssSem = () => { const a = ssLe(nuc.sem); if (a) return a; try { return ssLe(JSON.parse(lsGet("nuc-sem") || "null")); } catch(_){ return null; } };
  const ssHr = h => { const [a, b] = String(h || "").split(":"); return a ? `${+a}h${b && b !== "00" ? b : ""}` : ""; };
  const ssHora = T => { const s = ssSem(); return s && s.m[nucDow(T)] ? s.h[nucDow(T)] : ""; };
  // valores de partida: o tempo que ele já usa e a hora em que costuma começar (primeiro trecho de 10 min ou mais do dia, arredondado para a meia hora)
  function ssSugere(){
    const v = []; for (const d in (nuc.hlog || {})){ const x = nuc.hlog[d].filter(l => l[0] !== "man" && !l[4] && l[3] >= 10).map(l => l[1]).sort((a, b) => a - b)[0]; if (x){ const p = new Date(x - 3 * 3600000); v.push(p.getUTCHours() * 60 + p.getUTCMinutes()); } }
    v.sort((a, b) => a - b); const k = v.length ? Math.round(v[v.length >> 1] / 30) * 30 % 1440 : 19 * 60, h = `${String(Math.floor(k / 60)).padStart(2, "0")}:${k % 60 ? "30" : "00"}`;
    return {m:Array(7).fill(nucMinSalvo()), h:Array(7).fill(h), o:""};
  }
  // chegou do banco (boot.js) ou acabou de salvar: guarda a cópia do aparelho e ajusta o tempo de hoje, se ele não escolheu outro
  function ssAplica(){ const s = ssLe(nuc.sem); if (!s) return; const tx = JSON.stringify(s); if (lsGet("nuc-sem") !== tx) lsSet("nuc-sem", tx); if (!nucMinDia() && !nucVoltaForcou && nucMinPadrao(today()) !== nucMin){ nucMin = nucMinPadrao(today()); nucCache = null; } }
  // rascunho: roda a Sessão dos próximos dias numa cópia do histórico, como se cada dia fosse feito com o acerto médio. Nada é gravado
  function ssPrevia(n){
    const s = ssSem(), T = today(), real = nuc, min0 = nucMin, ca0 = nucCache, out = [];
    try {
      nuc = JSON.parse(JSON.stringify(real));
      for (let i = 0; i < n; i++){
        const d = addDays(T, i), dy = PLANX.find(x => x.d === d), m = !i ? min0 : s ? s.m[nucDow(d)] : nucMinSalvo(), o = {d, m, h:s ? s.h[nucDow(d)] : "", ks:[]};
        if (dy){ const sim = dy.cls === "sim" || dy.cls === "exam" || /simulado/i.test(dy.tag || ""), x = (dy.items || []).find(z => z.k === "ant" || z.cum || z.k === "simg"); if (sim){ o.sim = dy.tag; o.sx = x ? x.qf || x.qm || "" : ""; o.st = x && x.tf ? fmtT(x.tf) : ""; } if ((dy.items || []).some(z => z.red && !z.off)) o.red = true; }
        if (m && !(o.sim && i)){ nucMin = m; nucCache = null; const S = nucSessao(d); o.ks = S.keys.slice(); o.ok = o.ks.filter(k => (S.done || {})[k] != null).length;
          const dn = {}; o.ks.forEach(k => { const r = nuc.tp[k] = Object.assign({}, nuc.tp[k]); r.h = (r.h || []).filter(x => x[0] !== d).concat([[d, 20, 14]]); r.due = addDays(d, 3); dn[k] = [20, 14]; }); nuc.ses[d] = {min:m, keys:o.ks.slice(), done:dn, skip:[]}; }
        out.push(o);
      }
    } catch(_){} finally { nuc = real; nucMin = min0; nucCache = ca0; }
    return out;
  }
  const ssAss = k => { const [d, ...a] = k.split("|"); return `<span class="ss-a" data-disc="${esc(d)}">${esc(v5AssCurto(a.join("|")).replace(/^./, c => c.toUpperCase()))}</span>`; };
  function ssCardHtml(T){
    if (!nucLoaded) return ""; const s = ssSem(), P = ssPrevia(7); if (!P.length) return "";
    const feito = d => Object.values((nuc.hd || {})[d] || {}).reduce((a, x) => a + (+x || 0), 0), plan = s ? s.m.reduce((a, x) => a + x, 0) : 0, seg = nucSegunda(T); let fz = 0; for (let d = seg; d <= T; d = addDays(d, 1)) fz += feito(d);
    return `<div class="ss"><div class="ss-h"><div><span class="nuc-kl">Minha semana</span>${s ? `<b>${nucFmtH(plan)} por semana</b><small>${nucFmtH(fz)} desde segunda</small>` : `<b>Os próximos 7 dias</b>`}</div><button type="button" class="btn sm${s ? "" : " primary"}" data-ss="abre">${s ? "Ajustar" : "Definir horários"}</button></div>
      <ol>${P.map((o, i) => `<li class="${i ? "" : "hj"}${o.m || o.sim ? "" : " fg"}"><span class="nd-d"><b>${br(o.d)}</b><small>${i ? wdOf(o.d) : "hoje"}</small></span><div>${o.m || o.sim ? `<b>${[s && o.h ? ssHr(o.h) : "", o.sim && i ? o.st : o.m ? NUC_ROT[o.m] : ""].filter(Boolean).join(" · ") || "Simulado"}</b>` : "<b>Folga</b>"}<p>${o.sim ? `<span class="ss-a ss-s">${esc(o.sim)}${o.sx ? ` · ${esc(o.sx)}` : ""}</span>` : ""}${o.red ? `<span class="ss-a ss-s">Redação da semana</span>` : ""}${o.ks.map(ssAss).join("")}</p></div></li>`).join("")}</ol>
      <p class="hint">Prévia. A ordem muda com os seus resultados, e o dia que não couber passa para o seguinte.${s ? ` <button type="button" class="lnk" data-ss="agenda">Pôr na agenda, com alarme</button>` : ""}</p></div>`;
  }
  // ---------- ajuste, plano "se… então" e agenda ----------
  function ssAbre(ver){ const s = ssSem() || ssSugere(); folhaAbrir({tipo:"semana", s, ver:ver === "agenda" && ssSem() ? "agenda" : "form"}); }
  const ssFrase = (s, h) => `Se for ${ssHr(h)}, então eu ${s.o || SS_O}.`;
  // dias com a mesma hora e o mesmo tempo viram um evento só, repetido toda semana até a véspera da prova
  function ssGrupos(s){ const g = {}; SS_ORD.forEach(i => { if (s.m[i] && s.h[i]) (g[s.h[i] + "|" + s.m[i]] = g[s.h[i] + "|" + s.m[i]] || []).push(i); }); return Object.entries(g).map(([k, dias]) => { const [h, m] = k.split("|"); return {h, m:+m, dias}; }); }
  const ssFim = () => { const p = provaDe(alvo()); return p && p.data > today() ? addDays(p.data, -1) : addDays(today(), 90); };
  function ssEvento(g){
    const T = today(), ag = new Date(Date.now() - 3 * 3600000), jaFoi = g.h <= `${String(ag.getUTCHours()).padStart(2, "0")}:${String(ag.getUTCMinutes()).padStart(2, "0")}`; let d = addDays(T, jaFoi ? 1 : 0); while (!g.dias.includes(nucDow(d))) d = addDays(d, 1);
    const [a, b] = g.h.split(":").map(Number), f = a * 60 + b + g.m, d2 = f >= 1440 ? addDays(d, 1) : d, hm = x => `${String(Math.floor(x / 60) % 24).padStart(2, "0")}${String(x % 60).padStart(2, "0")}00`, di = x => x.replace(/-/g, "");
    return {ini:`${di(d)}T${hm(a * 60 + b)}`, fim:`${di(d2)}T${hm(f)}`, rr:`RRULE:FREQ=WEEKLY;BYDAY=${g.dias.map(i => SS_BY[i]).join(",")};UNTIL=${di(addDays(ssFim(), 1))}T025959Z`};
  }
  const ssGoogle = (s, g) => { const e = ssEvento(g), q = {action:"TEMPLATE", text:"Estudar", dates:`${e.ini}/${e.fim}`, ctz:"America/Sao_Paulo", recur:e.rr, details:ssFrase(s, g.h)}; return "https://calendar.google.com/calendar/render?" + Object.entries(q).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&"); };
  function ssIcs(s){
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Central de Estudos//Minha semana//PT", "CALSCALE:GREGORIAN", "BEGIN:VTIMEZONE", "TZID:America/Sao_Paulo", "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:-0300", "TZOFFSETTO:-0300", "TZNAME:-03", "END:STANDARD", "END:VTIMEZONE"], tx = x => x.replace(/([\\,;])/g, "\\$1");
    const st = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
    ssGrupos(s).forEach((g, i) => { const e = ssEvento(g); L.push("BEGIN:VEVENT", `UID:semana-${st}-${i}@central`, `DTSTAMP:${st}`, `DTSTART;TZID=America/Sao_Paulo:${e.ini}`, `DTEND;TZID=America/Sao_Paulo:${e.fim}`, e.rr, "SUMMARY:Estudar", `DESCRIPTION:${tx(ssFrase(s, g.h))}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${tx(ssFrase(s, g.h))}`, "TRIGGER:PT0M", "END:VALARM", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Estudo em 10 minutos", "TRIGGER:-PT10M", "END:VALARM", "END:VEVENT"); });
    return L.concat("END:VCALENDAR", "").join("\r\n");
  }
  async function ssBaixa(nome, data, tipo){
    if (downloads){ try { await downloads.save({filename:nome, data}); return true; } catch(_){ toast("O download não foi concluído."); return false; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], {type:tipo || "text/plain;charset=utf-8"})); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); return true;
  }
  const ssDias = l => { const n = l.map(i => SS_N[i]); return l.length === 7 ? "todos os dias" : l.length === 5 && !l.includes(0) && !l.includes(6) ? "segunda a sexta" : n.length > 1 ? n.slice(0, -1).join(", ") + " e " + n[n.length - 1] : n[0]; };
  function ssRender(t, b){
    const p = folha, s = p.s; t.textContent = "Minha semana";
    if (p.ver === "agenda"){ const G = ssGrupos(s);
      b.innerHTML = `<div class="pm ss-f"><p class="ss-se">${esc(ssFrase(s, (G[0] || {h:"19:00"}).h))}</p><p class="hint">Quem decide antes a hora, o lugar e o primeiro gesto começa mais vezes. Ponha na agenda do celular, com alarme.</p>
        ${G.map(g => `<a class="btn big primary" target="_blank" rel="noopener" href="${esc(ssGoogle(s, g))}">Google Agenda: ${esc(ssDias(g.dias))}, ${ssHr(g.h)}</a>`).join("")}
        <button type="button" class="btn big" data-ss="ics">Baixar para outra agenda (.ics, com alarme)</button><button type="button" class="btn ghost" data-ss="form">Mudar dias e horários</button></div>`; return; }
    b.innerHTML = `<div class="pm ss-f"><p class="hint">A Sessão abre com o tempo de cada dia. Dá para mudar na hora, sem mexer aqui.</p>
      <div class="ss-g">${SS_ORD.map(i => `<div class="ss-l${s.m[i] ? "" : " fg"}"><b>${SS_N[i]}</b><select data-ss-m="${i}" aria-label="Tempo de ${SS_N[i]}">${[0].concat(NUC_MIN).map(m => `<option value="${m}"${m === s.m[i] ? " selected" : ""}>${m ? NUC_ROT[m] : "Folga"}</option>`).join("")}</select><input type="time" data-ss-h="${i}" aria-label="Hora de começar, ${SS_N[i]}" value="${s.h[i]}"${s.m[i] ? "" : " disabled"}></div>`).join("")}</div>
      <button type="button" class="lnk" data-ss="igual">Repetir a segunda de terça a sexta</button>
      <label class="field">Quando der a hora, então eu…<input type="text" id="ss-o" maxlength="140" value="${esc(s.o)}" placeholder="${esc(SS_O)}"></label>
      <p class="ss-t"><b>${nucFmtH(s.m.reduce((a, x) => a + x, 0))}</b> por semana</p><button type="button" class="btn big primary" data-ss="salva">Salvar</button></div>`;
  }
  $("sheet-body").addEventListener("change", e => { if (!folha || folha.tipo !== "semana") return; const s = folha.s, d = e.target.dataset; if (d.ssM != null){ s.m[+d.ssM] = +e.target.value; folhaRender(); const x = document.querySelector(`[data-ss-m="${d.ssM}"]`); if (x) x.focus({preventScroll:true}); } else if (d.ssH != null) s.h[+d.ssH] = e.target.value; });
  $("sheet-body").addEventListener("input", e => { if (folha && folha.tipo === "semana" && e.target.id === "ss-o") folha.s.o = e.target.value.trim().slice(0, 140); });
  function ssSalva(s){ if (!nucPronto()) return false; nuc.sem = ssLe(s); ssAplica(); nucGravar(); return true; }
  document.addEventListener("click", async e => {
    const b = e.target.closest && e.target.closest("[data-ss]"); if (!b) return; e.preventDefault(); const k = b.dataset.ss, p = folha;
    if (k === "abre" || k === "agenda") ssAbre(k);
    else if (k === "am"){ const x = $("ss-am"), h = x && x.value; if (!/^\d\d:\d\d$/.test(h)){ if (x) x.focus(); return; } const s = ssSem() || ssSugere(), i = nucDow(addDays(today(), 1)); s.h[i] = h; if (!s.m[i]) s.m[i] = 60; if (ssSalva(s)){ const c = b.closest(".ss-am"); if (c) c.outerHTML = ssFecho(); toast(`Combinado: amanhã às ${ssHr(h)}.`); } }
    else if (!p || p.tipo !== "semana") return;
    else if (k === "form"){ p.ver = "form"; folhaRender(); }
    else if (k === "igual"){ [2, 3, 4, 5].forEach(i => { p.s.m[i] = p.s.m[1]; p.s.h[i] = p.s.h[1]; }); folhaRender(); }
    else if (k === "salva"){ if (p.s.m.some((m, i) => m && !p.s.h[i])){ toast("Falta a hora de um dos dias."); const x = [...document.querySelectorAll("[data-ss-h]")].find(z => !z.disabled && !z.value); if (x) x.focus(); return; }
      if (!p.s.m.some(Boolean)){ toast("Escolha pelo menos um dia."); return; } if (ssSalva(p.s)){ p.ver = "agenda"; folhaRender(); toast("Semana salva."); } }
    else if (k === "ics"){ if (await ssBaixa("minha-semana.ics", ssIcs(p.s), "text/calendar;charset=utf-8")) toast("Abra o arquivo no celular para pôr na agenda."); }
  });
  // no fim das Regras de cabeça: o começo de amanhã já decidido
  function ssFecho(){
    const x = ssPrevia(2)[1]; if (!x) return ""; const s = ssSem(), h = s && x.h, g = ssSugere();
    if (s && !x.m && !x.sim) return `<div class="ss-am"><b>Amanhã é folga</b><span>${esc(ssProx())}</span></div>`;
    return `<div class="ss-am"><b>Amanhã${h ? `, ${ssHr(h)}` : ""}${x.m ? ` · ${NUC_ROT[x.m]}` : ""}</b><p>${x.sim ? `<span class="ss-a ss-s">${esc(x.sim)}</span>` : ""}${x.red ? `<span class="ss-a ss-s">Redação da semana</span>` : ""}${x.ks.map(ssAss).join("")}</p>${h ? `<span>${esc(ssFrase(s, h))}</span>` : `<div class="row"><label>A que horas você começa? <input type="time" id="ss-am" value="${g.h[0]}"></label><button type="button" class="btn sm" data-ss="am">Combinado</button></div>`}</div>`;
  }
  function ssProx(){ const s = ssSem(); for (let i = 1; i < 8; i++){ const d = addDays(today(), i), w = nucDow(d); if (s.m[w]) return `Volta ${i === 1 ? "amanhã" : SS_N[w]}${s.h[w] ? `, ${ssHr(s.h[w])}` : ""}.`; } return ""; }
  if (window.__SEED) window.__ss = {ssPrevia, ssIcs, ssGoogle, ssGrupos, ssSem, ssSugere, ssFecho, ssEvento, nuc:() => nuc, min:() => nucMin};
