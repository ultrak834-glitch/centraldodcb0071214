  // ---------- 17/12/2026 (v272, pedido dele: "tá muito manual", "quero gráfico, horas líquidas, dashboard, dados") ----------
  // Horas líquidas contadas sozinhas, sem Pomodoro e sem pausa:
  //  • Link para fora (QConcursos, NotebookLM, PDF/aula, Gemini, outros): o relógio corre do toque até a volta para a Central
  //    (foco, aba visível, carga ou toque na página); regra atual na seção "links para fora" (v699).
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
  const HL_ATIVO_MS = 180000, HL_AUTO_MAX = 240, HL_TICK = 15000;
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
  // 30/12/2026 (v700): trecho com horário (ini, fim) desconta o que já foi contado no mesmo intervalo (nada conta duas vezes:
  // Central + QConcursos, pergunta de "ficou fora" + placar…). Os botões +15/+30 (sem horário, 5º campo = 1) não descontam.
  function hlOcupado(a, b){
    let m = 0; (((((typeof nuc !== "undefined" && nuc && nuc.hlog) || {})[today()]) || [])).forEach(x => {
      if (x[4]) return; const i = Math.max(a, +x[1]), f = Math.min(b, +x[2]), d = +x[2] - +x[1];
      if (f > i && d > 0) m += (+x[3] || 0) * Math.min(1, (f - i) / d); });
    return m;
  }
  function hlCredita(f, min, ini, fim){
    min = Math.round(min); if (!(min > 0)) return false;
    if (ini){ min = Math.round(min - hlOcupado(+ini, fim || Date.now())); if (!(min > 0)){ hlDbg("= " + f); return false; } }
    if (typeof nucFocoAdd !== "function") return false;
    hlDbg("C " + f + " " + min);
    try { if (typeof nuc !== "undefined" && nuc){ const g = nuc.hdbg || (nuc.hdbg = {}); g[hlDev] = hlJ("hl-dbg"); } } catch(_){}
    const ok = nucFocoAdd(min, false, f, ini, fim);
    hlPill(); if (hlPainelAberto()) hlPainelRender();
    return ok !== false ? min : false;
  }
  // diário dos sinais de hoje (link, saída, volta, crédito, pergunta, placar): vai para o banco junto do próximo crédito
  // (nuc.hdbg[aparelho]), para achar o buraco se a contagem falhar de novo
  const hlDev = (() => { let d = lsGet("hl-dev"); if (!d){ d = (window.innerWidth <= 640 ? "cel" : "pc") + Math.random().toString(36).slice(2, 6); lsSet("hl-dev", d); } return d; })();
  function hlDbg(c){
    try { const T = today(); let g = hlJ("hl-dbg"); if (!g || g.T !== T) g = {T, e:[]};
      const h = new Date(), x = `${String(h.getHours()).padStart(2, "0")}:${String(h.getMinutes()).padStart(2, "0")}:${String(h.getSeconds()).padStart(2, "0")} ${c}`;
      if (g.e[g.e.length - 1] && g.e[g.e.length - 1].slice(9) === c && /^[SVO]/.test(c)) return;
      g.e.push(x); if (g.e.length > 90) g.e.splice(0, g.e.length - 90); hlSet("hl-dbg", g); } catch(_){}
  }
  // segundos ativos aqui dentro: somam em hl-acc e viram minuto inteiro
  function hlAcumula(f, s){
    const T = today(); let a = hlJ("hl-acc"); if (!a || a.T !== T) a = {T, s:{}};
    a.s[f] = (a.s[f] || 0) + s; const m = Math.floor(a.s[f] / 60);
    if (m >= 1 && hlCredita(f, m)) a.s[f] -= m * 60;
    hlSet("hl-acc", a);
  }

  // ---- links para fora ----
  // 28/12/2026 (v699, queixa dele: "fiquei desde que cliquei nas questões até agora e contou 3 minutos"): a v272 só contava se a
  // Central percebesse a saída (blur ou aba escondida) em até 2 min, e no claude.ai esse sinal pode não chegar. Agora:
  //  • o toque no link (pointerdown, click ou window.open) já marca a hora; a marca fica no aparelho (hl-ext) E no banco (nuc.hext),
  //    e sobrevive a recarga, publicação nova e troca de aparelho;
  //  • a volta é o 1º sinal depois disso: foco, aba visível, carga da página ou toque/tecla na Central. Conta do toque no link até ela;
  //  • sem sinal de saída, um toque na Central entre 20 s e 3 min depois do link quer dizer que você não saiu (cancela);
  //  • cada trecho contado vai para o registro do dia (nuc.hlog), que o Painel mostra com hora de início e fim e um ✕.
  // 30/12/2026 (v700, queixa dele: "qconcursos nem contou", "quero que melhore tudo"): o placar 20/20 de Concordância foi lançado
  // no retorno do QC às 19h59 e nada entrou como QConcursos (a marca do link tinha caído antes). Agora:
  //  • QConcursos: o tempo vai do toque no caderno até o placar no retorno (dock ou Questões do dia), com ou sem sinal de saída;
  //    o que já foi contado nesse intervalo (Central, link) é descontado. Acima de 3 h, pergunta;
  //  • voltou à Central e saiu de novo em até 3 min (uma olhada): o mesmo estudo continua contando (trecho novo, mesma fonte;
  //    até 20 min entra sozinho, acima disso pergunta);
  //  • fora da Central 10 min ou mais sem link (aba escondida, outra janela ou 10 min sem mexer): pergunta onde estudou, com 1 toque
  //    por fonte (QConcursos, PDF/aula, NotebookLM, outro estudo) ou "Não estudei";
  //  • trecho com horário nunca conta duas vezes (hlOcupado).
  const HL_FICOU_MS = 180000, HL_AFINA_MS = 20000, HL_SEG_MAX = 20, HL_PLACAR_MAX = 180;
  const hlHora = t => { const d = new Date(t); return d.getHours() + "h" + String(d.getMinutes()).padStart(2, "0"); };
  function hlPend(){   // pendente: o mais novo entre o do aparelho e o do banco
    const a = hlJ("hl-ext"), b = (typeof nuc !== "undefined" && nuc && nuc.hext && nuc.hext.t0) ? nuc.hext : null;
    const p = a && b ? (+a.t0 >= +b.t0 ? a : b) : (a || b);
    if (p && Date.now() - p.t0 > 12 * 36e5){ hlPendGrava(null); return null; }   // link de mais de 12 h sem volta (ou vindo de um backup velho): esquece
    return p;
  }
  function hlTira(T, t0){ const ok = typeof nucFocoTira === "function" && nucFocoTira(T, t0); if (ok){ hlPill(); if (hlPainelAberto()) hlPainelRender(); } return ok; }
  function hlPendGrava(p){
    hlSet("hl-ext", p);
    try { if (typeof nuc !== "undefined" && nucLoaded){ const tem = !!(nuc.hext && nuc.hext.t0); if (p) nuc.hext = p; else if (tem) delete nuc.hext; else return; nucSujo++; nucCache = null; nucSalvar(); } } catch(_){}
  }
  const hlLinkExt = el => { const a = el && el.closest && el.closest("a[href]"); return a && hlFonte(a.href) ? a : null; };
  function hlSaida(url){
    if (!hlLigado() || hlPomoRoda()) return;
    const f = hlFonte(url); if (!f) return;
    const p = hlPend();
    if (p && String(p.u) === String(url).slice(0, 200) && Date.now() - p.t0 < 5000) return;   // o mesmo toque (pointerdown + click)
    if (p) hlVolta("outro");   // abriu outro link sem voltar antes: fecha o anterior
    lsSet("hl-oc", ""); lsSet("hl-seg", ""); lsSet("hl-ult", f); hlForaAb = null;
    hlPendGrava({f, t0:Date.now(), sai:0, u:String(url).slice(0, 200)}); hlDbg("L " + f); hlPill();
  }
  document.addEventListener("pointerdown", e => { hlVolta("toque"); hlApareceu(); if (e.button === 0 || e.pointerType !== "mouse"){ const a = hlLinkExt(e.target); if (a) hlSaida(a.href); } }, true);
  document.addEventListener("click", e => { const a = hlLinkExt(e.target); if (a) hlSaida(a.href); }, true);
  document.addEventListener("keydown", e => { const p = hlPend(); if (p && !(e.key === "Enter" && hlLinkExt(e.target))) hlVolta("toque"); hlApareceu(); }, true);
  { const wo = window.open; window.open = function(u){ try { if (u) hlSaida(u); } catch(_){} return wo.apply(window, arguments); }; }
  // saída (blur ou aba escondida): marca no link aberto; sem link, logo depois de uma volta (até 3 min), é o mesmo estudo que
  // continua (trecho novo da mesma fonte); fora disso, começa um "fora da Central" (pergunta na volta se passar de 10 min)
  function hlSaiu(tipo){
    if (!hlLigado()) return;
    const p = hlPend(), agora = Date.now();
    if (p){ if (!p.sai){ p.sai = agora; hlSet("hl-ext", p); hlDbg("S" + tipo + " " + p.f); } return; }
    if (hlPomoRoda()) return;
    const sg = hlJ("hl-seg");
    if (sg && agora < sg.ate && HL_F[sg.f]){ lsSet("hl-seg", ""); hlPendGrava({f:sg.f, t0:agora, sai:agora, u:"segue", seg:1}); hlDbg("S" + tipo + " segue " + sg.f); hlPill(); return; }
    if (!lsGet("hl-oc")){ lsSet("hl-oc", String(agora)); hlDbg("O" + tipo); }
  }
  function hlVolta(sinal){
    const p = hlPend(); if (!p) return;
    const agora = Date.now(), el = agora - p.t0;
    if (sinal === "toque" && !p.sai){
      if (el < HL_AFINA_MS) return;   // ainda é o próprio toque no link (ou o "Abrir" do aviso de link)
      if (el < HL_FICOU_MS){ hlPendGrava(null); hlDbg("X " + p.f); hlPill(); return; }   // mexeu na Central logo depois: não saiu (o placar do QC ainda recupera)
    }
    if ((sinal === "foco" || sinal === "visivel") && !p.sai && el < HL_FICOU_MS) return;
    hlPendGrava(null); hlAtv = agora; lsSet("hl-oc", ""); lsSet("hl-ult", p.f);
    hlDbg("V" + sinal.slice(0, 1) + " " + p.f);
    if (sinal !== "outro" && sinal !== "placar") hlSet("hl-seg", {f:p.f, ate:agora + HL_FICOU_MS});
    const min = Math.round(el / 60000), nome = HL_F[p.f][0], quando = `das ${hlHora(p.t0)} às ${hlHora(agora)}`;
    hlPill(); if (min < 1 || sinal === "placar") return;
    const teto = p.seg ? HL_SEG_MAX : HL_AUTO_MAX;
    if (min > teto){ hlAviso(p.seg ? `Você voltou para ${nome} às ${hlHora(p.t0)} e só voltou aqui às ${hlHora(agora)} (${nucFmtH(min)}). Contar?` : `Você abriu ${nome} às ${hlHora(p.t0)} e voltou às ${hlHora(agora)} (${nucFmtH(min)}). Quanto disso foi estudo?`,
      [[`Tudo (${nucFmtH(min)})`, () => hlCredita(p.f, min, p.t0, agora)]].concat(p.seg ? [] : [[`${nucFmtH(HL_AUTO_MAX)}`, () => hlCredita(p.f, HL_AUTO_MAX, p.t0, p.t0 + HL_AUTO_MAX * 60000)], ["2h", () => hlCredita(p.f, 120, p.t0, p.t0 + 72e5)], ["1h", () => hlCredita(p.f, 60, p.t0, p.t0 + 36e5)]], [["Nada", () => {}]]), true); return; }
    const m = hlCredita(p.f, min, p.t0, agora);
    if (m) hlAviso(`⏱ ${nome} ${quando}: +${nucFmtH(m)}${p.seg ? " (continuou depois de olhar a Central)" : ""}. Hoje: ${nucFmtH(hlHoje())}.`, [["Desfazer", () => { if (hlTira(today(), p.t0)){ toast(`Desfeito: −${nucFmtH(m)}.`); } }]]);
  }
  // fora da Central sem link (abriu o site por conta própria, outra janela, ou parado): na volta, pergunta onde estudou
  const HL_FORA_MS = 10 * 60000;
  let hlForaAb = null;   // pergunta na tela: {de, ate}
  function hlEscondeu(){ hlSaiu("h"); }
  function hlApareceu(){
    const t = +lsGet("hl-oc") || 0; if (!t) return; lsSet("hl-oc", "");
    if (hlPend()) return;
    const agora = Date.now(); hlAtv = agora; hlDbg("Vf " + Math.round((agora - t) / 60000));
    hlForaPergunta(t, agora);
  }
  function hlForaPergunta(de, ate){
    if (ate - de >= 60000) hlSet("hl-of", {de, ate});
    const el = ate - de; if (el < HL_FORA_MS || el > 12 * 36e5 || !hlLigado() || hlPomoRoda()) return;
    const min = Math.round(el / 60000), u = lsGet("hl-ult"), ord = ["qc", "pdf", "nlm"].sort((a, b) => (b === u) - (a === u));
    const rot = {qc:"QConcursos", pdf:"PDF/aula", nlm:"NotebookLM"};
    hlForaAb = {de, ate}; hlDbg("A " + min);
    hlAviso(`Você ficou ${nucFmtH(min)} fora da Central (das ${hlHora(de)} às ${hlHora(ate)}). Estava estudando onde?`,
      ord.map(f => [rot[f], () => hlForaResp(f)]).concat([["Outro estudo", () => hlForaResp("man")], ["Não estudei", () => { hlForaAb = null; hlDbg("R -"); }]]), true);
  }
  function hlForaResp(f){
    const o = hlForaAb; hlForaAb = null; if (!o) return; hlDbg("R " + f);
    const m = hlCredita(f, Math.round((o.ate - o.de) / 60000), o.de, o.ate);
    if (m) hlAviso(`⏱ ${HL_F[f][0]} das ${hlHora(o.de)} às ${hlHora(o.ate)}: +${nucFmtH(m)}. Hoje: ${nucFmtH(hlHoje())}.`, [["Desfazer", () => { if (hlTira(today(), o.de)) toast(`Desfeito: −${nucFmtH(m)}.`); }]]);
  }
  // placar do QConcursos lançado na Central (dock do retorno ou Questões do dia): o tempo do caderno vai do toque no link (t0)
  // até agora, menos o que já contou nesse intervalo. Fecha o link do QC que ainda estiver aberto e responde a pergunta de "fora".
  function hlPlacar(n, t0){
    if (!hlLigado() || hlPomoRoda()) return;
    const agora = Date.now(), p = hlPend(), o = hlForaAb, of = hlJ("hl-of");
    t0 = +t0 || 0;
    if (p && p.f === "qc"){ if (!t0 || p.t0 < t0) t0 = p.t0; hlVolta("placar"); }
    if (o){ hlForaAb = null; const e = $("hl-av"); if (e) e.hidden = true; if (!t0 || o.de < t0) t0 = o.de; }
    if (!t0 && of && agora - of.ate < 15 * 60000 && of.ate - of.de >= HL_FICOU_MS) t0 = of.de;
    lsSet("hl-seg", ""); hlDbg("P " + n + (t0 ? " " + Math.round((agora - t0) / 60000) : " -"));
    if (!t0 || agora - t0 > 12 * 36e5 || agora - t0 < 60000) return;
    hlQcRotula(t0, agora);
    const tot = Math.round((agora - t0) / 60000), q = n ? ` (${n} questões)` : "";
    const vai = (min, fim) => { const m = hlCredita("qc", min, t0, fim); if (m) hlAviso(`⏱ QConcursos das ${hlHora(t0)} às ${hlHora(fim)}${q}: +${nucFmtH(m)}${m < min - 1 ? " (o resto desse horário já estava contado)" : ""}. Hoje: ${nucFmtH(hlHoje())}.`, [["Desfazer", () => { if (hlTira(today(), t0)) toast(`Desfeito: −${nucFmtH(m)}.`); }]]); else hlPill(); };
    if (tot > HL_PLACAR_MAX){ const est = Math.max(15, Math.min(tot, (n || 10) * 3));
      hlAviso(`Você abriu o caderno às ${hlHora(t0)} e lançou o placar às ${hlHora(agora)} (${nucFmtH(tot)}). Quanto foi QConcursos?`, [[`Tudo (${nucFmtH(tot)})`, () => vai(tot, agora)], [nucFmtH(est), () => vai(est, t0 + est * 60000)], ["Nada", () => {}]], true); return; }
    vai(tot, agora);
  }
  // "Outro estudo" respondido dentro do intervalo do caderno era o QConcursos: passa para a fonte certa
  function hlQcRotula(a, b){
    const T = today(), l = ((nuc.hlog || {})[T]) || [], h = (nuc.hd || {})[T]; let n = 0;
    l.forEach(x => { if (x[0] === "man" && !x[4] && +x[1] >= a - 60000 && +x[2] <= b + 60000 && h){ h.man = Math.max(0, (+h.man || 0) - x[3]); if (!h.man) delete h.man; h.qc = (+h.qc || 0) + x[3]; x[0] = "qc"; n++; } });
    if (n){ nucSujo++; nucCache = null; nucGravar(); }
  }
  window.addEventListener("blur", () => hlSaiu("b"));
  window.addEventListener("focus", () => { hlVolta("foco"); hlApareceu(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) hlSaiu("h"); else { hlVolta("visivel"); hlApareceu(); } });

  // ---- tempo ativo aqui dentro ----
  let hlAtv = 0, hlUlt = Date.now();
  // v700: parado 10 min ou mais com a Central na tela (sem sinal de saída nenhum): no 1º toque ou tecla, pergunta como no "fora";
  // rolar a Central (roda do mouse, dedo) também quer dizer que você voltou
  function hlMexeu(e){
    const a = hlAtv, agora = Date.now(), t = e.type; hlAtv = agora;
    if (t === "wheel" || t === "touchstart") hlApareceu();
    if ((t === "pointerdown" || t === "keydown" || t === "touchstart") && a && agora - a >= HL_FORA_MS && !document.hidden && !lsGet("hl-oc") && !hlPend() && !hlForaAb){ hlDbg("Vp " + Math.round((agora - a) / 60000)); hlForaPergunta(a, agora); }
  }
  ["pointerdown", "keydown", "wheel", "touchstart", "scroll", "input"].forEach(ev => document.addEventListener(ev, hlMexeu, {passive:true, capture:true}));
  function hlTick(){
    const now = Date.now(), dt = Math.min(now - hlUlt, HL_TICK * 2); hlUlt = now;
    hlPill();
    if (!hlLigado() || document.hidden || hlPomoRoda() || hlPainelAberto()) return;
    if (hlPend()) return;   // está fora (link aberto): o trecho conta inteiro na volta
    if (!hlAtv || now - hlAtv > HL_ATIVO_MS || dt <= 0) return;
    hlAcumula("cen", dt / 1000);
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
    const b = $("hl-pill");
    let m = 0; try { if (typeof nuc !== "undefined") m = hlHoje(); } catch(_){}
    const meta = (() => { try { return nucMin; } catch(_){ return 120; } })();
    const p = hlPend(), corre = p ? Math.max(0, Math.floor((Date.now() - p.t0) / 60000)) : 0;
    const tit = `Horas líquidas de hoje: ${nucFmtH(m)} de ${nucFmtH(meta)} (meta do dia)${p ? `. ${HL_F[p.f][0]} aberto às ${hlHora(p.t0)}: contando (${nucFmtH(corre)} até agora)` : ""}. Toque para abrir o Painel.`;
    if (b){ b.innerHTML = `📊 <b>${nucFmtH(m)}</b> hoje<i class="hl-pbar" aria-hidden="true"><i style="width:${Math.min(100, Math.round(m / meta * 100))}%"></i></i>`; b.title = tit; }
    // v699: na Central 5 o topo antigo some; o relógio fica na barra de cima, ao lado do 🔥 (toque abre o Painel)
    //      no celular, embaixo do título (na barra não cabe sem quebrar o título em duas linhas)
    const ac = $("v5-ac"), tt = $("v5-sub") && $("v5-sub").parentNode; let c = $("hl-v5");
    if (ac && !c){ c = document.createElement("button"); c.type = "button"; c.id = "hl-v5"; c.setAttribute("data-hl-painel", ""); }
    if (c && ac){ const cel = window.innerWidth <= 480 && tt;
      if (cel && c.parentNode !== tt){ tt.appendChild(c); c.className = "hl-v5 hl-v5t"; }
      else if (!cel && c.parentNode !== ac){ const st = $("hud-streak"); ac.insertBefore(c, st && st.parentNode === ac ? st.nextSibling : ac.firstChild); c.className = "hud-pill hl-v5"; }
      c.innerHTML = `⏱ <b>${nucFmtH(m + corre)}</b>${c.classList.contains("hl-v5t") ? " hoje" : ""}${p ? `<i class="hl-roda" aria-hidden="true"></i>` : ""}`; c.title = tit; c.setAttribute("aria-label", tit); c.classList.toggle("roda", !!p); }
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
      ${hlRegHtml(T, hj.tot)}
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
        <p class="hint">QConcursos: do toque no caderno até o placar que você lança na volta. NotebookLM, PDF e Gemini abertos pela Central: do toque no link até você voltar (uma olhada rápida aqui não encerra). Tempo ativo aqui dentro também conta (sem toque por 3 min, para). Ficou 10 min ou mais fora sem link, a Central pergunta onde você estudou. Nada conta duas vezes no mesmo horário. Com o Pomodoro rodando, só ele conta.</p>
        <div class="row hl-man"><span class="hint">Estudou longe da Central (livro, aula no celular)? Lance:</span>${[15, 30, 60].map(v => `<button type="button" class="btn sm" data-hl-man="${v}">+${v}′</button>`).join("")}<button type="button" class="btn sm" data-hl-man="-15">−15′</button></div>
      </section>
    </div>`;
  }
  // v699: registro de hoje, trecho por trecho (o que entrou, de que horas a que horas) com ✕ para tirar o que não foi estudo
  function hlRegHtml(T, tot){
    const l = (((nuc.hlog || {})[T]) || []).slice().sort((x, y) => x[1] - y[1]), p = hlPend();
    let soma = 0; l.forEach(x => soma += +x[3] || 0);
    const sem = Math.round(tot - soma), linhas = l.map(x => `<li><span class="hl-rh">${x[4] || (x[0] === "man" && x[3] < 2) ? hlHora(x[2]) : `${hlHora(x[1])}–${hlHora(x[2])}`}</span><i class="hl-sw" style="background:${hlCor(x[0])}"></i><span class="hl-rf">${esc(HL_F[x[0]] ? HL_F[x[0]][0] : x[0])}</span><b>${nucFmtH(x[3])}</b><button type="button" class="lnk" data-hl-tira="${+x[1]}" aria-label="Tirar este trecho (${nucFmtH(x[3])})" title="Não foi estudo: tirar">✕</button></li>`);
    if (p) linhas.push(`<li class="roda"><span class="hl-rh">${hlHora(p.t0)}–agora</span><i class="hl-sw" style="background:${hlCor(p.f)}"></i><span class="hl-rf">${esc(HL_F[p.f][0])}</span><b>contando</b><span></span></li>`);
    return `<section class="hl-c hl-reg"><div class="hl-ch"><h3>Registro de hoje</h3><span class="hint">trecho por trecho · ✕ tira o que não foi estudo</span></div>
      ${linhas.length ? `<ul>${linhas.join("")}</ul>` : `<p class="hint">Nada ainda hoje. Abra o QConcursos, o NotebookLM ou um PDF pela Central: o relógio começa no toque e para quando você volta.</p>`}
      ${sem >= 1 ? `<p class="hint">+ ${nucFmtH(sem)} lançados antes do registro por horário (sem hora marcada).</p>` : ""}</section>`;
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
    const x = e.target.closest && e.target.closest("[data-hl-tira]"); if (x){ const t0 = +x.dataset.hlTira; if (hlTira(today(), t0)) toast(`Trecho tirado. Hoje: ${nucFmtH(hlHoje())}.`); return; }
    const b = e.target.closest && e.target.closest("[data-hl-painel],[data-hl-man]"); if (!b) return;
    if (b.hasAttribute("data-hl-painel")){ hlPainel(); return; }
    const v = +b.dataset.hlMan; if (typeof nucFocoAdd === "function" && nucFocoAdd(v, v > 0, "man") !== false){ hlPill(); hlPainelRender(); toast(v > 0 ? `+${v} min lançados. Hoje: ${nucFmtH(hlHoje())}.` : `−${-v} min. Hoje: ${nucFmtH(hlHoje())}.`); }
  });
  document.addEventListener("change", e => { if (e.target && e.target.id === "hl-on"){ lsSet("hl-on", e.target.checked ? "1" : "0"); if (!e.target.checked) hlPendGrava(null); toast(e.target.checked ? "Contagem sozinha ligada." : "Contagem sozinha desligada: só o Pomodoro e o lançado à mão contam."); } });
  // na carga: volta de um link com a página recarregada (comum no celular) e a pílula
  // na carga (e quando o banco chega): volta de um link com a página recarregada (celular, publicação nova, outro aparelho)
  function hlCarga(){ const p = hlPend(); if (p && !document.hidden) hlVolta("carga"); else if (!document.hidden) hlApareceu(); hlPill(); }
  setTimeout(hlCarga, 1500);
  window.addEventListener("resize", () => { clearTimeout(hlCarga._r); hlCarga._r = setTimeout(hlPill, 200); });
  { let n = 0; const iv = setInterval(() => { n++; try { if (nucLoaded){ clearInterval(iv); hlCarga(); } } catch(_){} if (n > 40) clearInterval(iv); }, 500); }
  window.__hl = {placar:(n, t0) => hlPlacar(n, t0), ocupado:hlOcupado, dbg:() => hlJ("hl-dbg"), fonte:hlFonte, dia:d => hlDia(d), volta:hlVolta, saiu:hlSaiu, tick:hlTick, painel:hlPainel, atv:() => { hlAtv = Date.now(); }, pend:() => hlPend(), escondeu:hlEscondeu, apareceu:hlApareceu};
