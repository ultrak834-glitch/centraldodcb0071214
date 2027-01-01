  // ---------- 22/12/2026 (55ª rodada): Fila rápida. Tudo o que vence hoje fora do Caderno, numa sequência só ----------
  // Pares, frases da Caça, artigos em lacunas, cartões e o repasse têm datas próprias. Um botão no Hoje abre o primeiro; no fim de cada um,
  // o próximo aparece como ação principal. Fechar a folha encerra a sequência.
  let fila = false;
  function filaLista(){
    if (!estLoaded) return []; const t = today(), vence = (o, f) => Object.entries(o || {}).filter(([k, v]) => v && v[1] <= t && f(k, v)).length, L = [];
    const rp = rpLista().length, resta = batch().length; if (rp && (rp >= 3 || !resta)) L.push({k:"repasse", n:rp, t:n => n > 1 ? `${n} erros de hoje` : "1 erro de hoje", m:.7, max:RP_LOTE, f:repasseAbre});
    const pm = pmVence().length; if (pm) L.push({k:"pares", n:pm, t:n => n > 1 ? `${n} pares` : "1 par", m:.2, max:12, f:() => paresAbre("", true)});
    const ca = vence(est.ca, (k, v) => { const [a, i] = k.split("."); return v[0] < 9 && PT_PARES[a] && PT_PARES[a].it[+i]; }); if (ca) L.push({k:"caca", n:ca, t:n => n > 1 ? `${n} frases` : "1 frase", m:.25, max:12, f:() => cacaAbre("", true)});
    const af = afVence(); if (af) L.push({k:"arrume", n:af, t:n => n > 1 ? `${n} frases para arrumar` : "1 frase para arrumar", m:.3, max:AF_N, f:() => arrumeAbre("", true)});
    const ag = agVence().length; if (ag) L.push({k:"arg", n:ag, t:n => n > 1 ? `${n} argumentos` : "1 argumento", m:.2, max:AG_N, f:() => argAbre(true)});
    const mo = moVence().length; if (mo) L.push({k:"monta", n:mo, t:n => n > 1 ? `${n} frases de lógica` : "1 frase de lógica", m:.35, max:MO_N, f:() => montaAbre(true)});
    const pg = pgVence().length; if (pg) L.push({k:"par", n:pg, t:n => n > 1 ? `${n} parágrafos` : "1 parágrafo", m:.7, max:PG_N, f:() => paragrafoAbre(true)});
    const od = pgVence("ord").length; if (od) L.push({k:"ord", n:od, t:n => n > 1 ? `${n} ordens de processo` : "1 ordem de processo", m:.6, max:PG_N, f:() => ordemAbre(true)});
    const dg = dgVence().length; if (dg) L.push({k:"dia", n:dg, t:n => n > 1 ? `${n} diagramas` : "1 diagrama", m:.6, max:DG_N, f:() => diagramaAbre(true)});
    const qf = qfVence().length; if (qf) L.push({k:"faz", n:qf, t:n => n > 1 ? `${n} atos de quem faz` : "1 ato de quem faz", m:.15, max:QF_N, f:() => fazAbre(true)});
    const pl = glVence().length; if (pl) L.push({k:"pal", n:pl, t:n => n > 1 ? `${n} palavras` : "1 palavra", m:.15, max:GL_N, f:() => palAbre(true)});
    const cx = ctxVence().length; if (cx) L.push({k:"ctx", n:cx, t:n => n > 1 ? `${n} palavras no contexto` : "1 palavra no contexto", m:.25, max:CTX_N, f:() => ctxAbre(true)});
    const mu = muVence().length; if (mu) L.push({k:"mud", n:mu, t:n => n > 1 ? `${n} regras que mudaram` : "1 regra que mudou", m:.3, max:MU_N, f:() => mudouAbre({so:true})});
    const rz = rzVence().length; if (rz) L.push({k:"rev", n:rz, t:n => n > 1 ? `${n} textos para revisar` : "1 texto para revisar", m:4, max:RZ_N, f:() => reviseAbre(true)});
    const hp = hpVence().length; if (hp) L.push({k:"sup", n:hp, t:n => n > 1 ? `${n} formatos de verdades e mentiras` : "1 formato de verdades e mentiras", m:1.2, max:HP_N, f:() => suponhaAbre(true)});
    const an = anVence().length; if (an) L.push({k:"ana", n:an, t:n => n > 1 ? `${n} redações por dentro` : "1 redação por dentro", m:4, max:AN_N, f:() => anatomiaAbre(true)});
    const ev = evVence().length; if (ev) L.push({k:"evi", n:ev, t:n => n > 1 ? `${n} textos para achar a prova` : "1 texto para achar a prova", m:2, max:EV_N, f:() => provaAbre(true)});
    const def = defVence().length; if (def) L.push({k:"def", n:def, t:n => `${n} ${n === 1 ? "alternativa" : "alternativas"} para achar o defeito`, m:4, max:DEF_N, f:() => defeitoAbre(true)});
    const cas = casVence().length; if (cas) L.push({k:"cas", n:cas, t:n => `${n} ${n === 1 ? "processo" : "processos"} para refazer`, m:3, max:CAS_N, f:() => casoAbre(true)});
    const lcr = lcrVence().length; if (lcr) L.push({k:"lcr", n:lcr, t:n => `${n} ${n === 1 ? "texto" : "textos"} para reler com relógio`, m:3, max:LCR_N, f:() => leituraAbre(true)});
    const cz = czVence().length; if (cz) L.push({k:"comp", n:cz, t:n => n > 1 ? `${n} textos com lacunas` : "1 texto com lacunas", m:1.2, max:CZ_N, f:() => completaAbre(true)});
    const fx = fxVence().length; if (fx) L.push({k:"faixa", n:fx, t:n => n > 1 ? `${n} recursos do Word e do Excel` : "1 recurso do Word ou do Excel", m:.25, max:FX_N, f:() => faixaAbre("", true)});
    const tk = tkVence().length; if (tk) L.push({k:"teclado", n:tk, t:n => n > 1 ? `${n} atalhos` : "1 atalho", m:.2, max:TK_N, f:() => tecladoAbre("", true)});
    const ar = vence(est.ar, k => { const x = /^(.+)\|(\d+)(.*)$/.exec(k); return x && leiFicha(x[1]); }); if (ar) L.push({k:"lacuna", n:ar, t:n => n > 1 ? `${n} artigos` : "1 artigo", m:.8, max:5, f:() => lacunaAbre({venc:true})});
    const co = cobVence().length; if (co) L.push({k:"cob", n:co, t:n => n > 1 ? `${n} artigos que você cobriu` : "1 artigo que você cobriu", m:.5, max:COB_N, f:() => cobAbre({so:true})});
    const fb = fbVence().length; if (fb) L.push({k:"branca", n:fb, t:n => n > 1 ? `${n} folhas em branco` : "1 folha em branco", m:4, max:1, f:() => brancoAbre({venc:true})});   // 31/12: mod_tela_branco.js
    const bz = bzVence().length; if (bz) L.push({k:"bizus", n:bz, t:n => n > 1 ? `${n} bizus` : "1 bizu", m:.25, max:BZ_N, f:() => bizusAbre({so:true})});
    const fc = FD ? FD.cards.filter(c => vivo(c) && cxVence(c.id)).length : 0; if (fc) L.push({k:"flash", n:fc, t:n => n > 1 ? `${n} cartões` : "1 cartão", m:.2, max:20, f:() => abrirFlash({modo:"venc", n:20})});
    return L;
  }
  const filaMin = L => Math.max(1, Math.round(L.reduce((s, x) => s + Math.min(x.n, x.max) * x.m, 0)));
  function filaAbre(){ const L = filaLista(); if (!L.length){ fila = false; toast("Nada vencido na Fila rápida."); return; } fila = {feitos:new Set([L[0].k])}; L[0].f(); }
  function filaSegue(){ const p = fila && (fila.lista || filaLista()).find(x => !fila.feitos.has(x.k)); if (!p && fila && fila.circ){ ciFim(); return; } if (!p){ fila = false; folhaFechar(); return; } fila.feitos.add(p.k); p.f(); }
  // botão no "Tempo livre agora"
  let filaFd = false;   // cartões e artigos vencidos precisam do material: abre com a página parada, e o fdLoad refaz o botão
  function filaHtml(){ if (!FD && !filaFd && estLoaded){ const t = today(); if ([est.cx, est.ar].some(o => Object.values(o || {}).some(v => v[1] <= t))){ filaFd = true; setTimeout(() => (window.requestIdleCallback || setTimeout)(() => fdLoad().catch(() => {})), 1500); } }
    const L = filaLista(); if (!L.length || L.length === 1 && /repasse|pares/.test(L[0].k)) return ""; return `<button type="button" id="v5-fila" data-fila><b>Fila rápida · ${filaMin(L)} min</b><span>${esc(L.map(x => x.t(x.n)).join(", "))}. Tudo em sequência.</span></button>`; }
  function filaFim(){
    if (!fila || !folha) return; const r = document.querySelector("#sheet-body .pm-fim>.row, #sheet-body .fl-fim .fl-acts, #sheet-body .bz-fim .fl-acts"); if (!r || r.querySelector("[data-fila-prox]")) return;
    ciAnota(); const p = (fila.lista || filaLista()).find(x => !fila.feitos.has(x.k)), b = document.createElement("button"); r.querySelectorAll(".btn.primary").forEach(x => x.classList.remove("primary"));
    b.type = "button"; b.className = "btn primary"; b.dataset.filaProx = ""; b.textContent = p ? `Próximo: ${p.t(p.n)}` : fila.circ ? "Ver o circuito" : "Fila zerada: fechar"; r.insertBefore(b, r.firstChild);
  }
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-fila],[data-fila-prox]"); if (!x) return; e.preventDefault(); if (x.dataset.fila != null) filaAbre(); else filaSegue(); });
  if (window.__SEED) window.__fi = {lista:() => filaLista().map(x => [x.k, x.n])};
