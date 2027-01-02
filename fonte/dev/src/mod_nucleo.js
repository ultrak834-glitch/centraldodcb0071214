  // ---------- Núcleo (11/11/2026, pedido dele: "uma central mais inteligente") ----------
  // A aba Hoje deixa de ser um calendário. Ele diz quanto tempo tem e a sessão vem montada:
  //   1. revisão do que venceu no Caderno (recuperação espaçada);
  //   2. um ou mais blocos de assunto, tirados de uma FILA DE PRIORIDADE (não de uma data);
  //   3. questões misturadas dos assuntos já vistos (prática intercalada);
  //   4. fechamento de cabeça.
  // Cada assunto guarda o resultado (feitas, acertos) e VOLTA sozinho: reaprendizagem sucessiva
  // (acerto < 60% volta em 1 ou 2 dias; 60 a 79% em 3; 80% ou mais em 7, 15, 33 e 45 dias).
  // Nada tem "dia certo": dia perdido não gera atraso, a fila só continua de onde parou.
  // Os assuntos vêm da faixa do plano deslizante (DESL_S em app.js): trocar de prova = trocar a faixa.
  // Banco: estado/nucleo = {tp:{"Disciplina|Assunto":{h:[[data,feitas,acertos]…], iv, due}}, ses:{data:{min, keys, done, skip}}, ult}.
  let nuc = {tp:{}, ses:{}, ult:"", teo:{}}, nucLoaded = false, nucSujo = 0, nucT = null, nucCache = null;
  const NUC_MIN = [30, 60, 120, 180, 240];
  const NUC_ROT = {30:"30 min", 60:"1 h", 120:"2 h", 180:"3 h", 240:"4 h"};
  const NUC_PLANO = {30:{rev:8, bl:[20], mixQ:0, mixMin:0, fecho:2}, 60:{rev:10, bl:[45], mixQ:5, mixMin:5, fecho:0}, 120:{rev:15, bl:[50, 40], mixQ:10, mixMin:12, fecho:3}, 180:{rev:20, bl:[55, 50, 40], mixQ:10, mixMin:12, fecho:3}, 240:{rev:20, bl:[50, 45, 45, 40], mixQ:15, mixMin:15, fecho:5}};   // 12/11/2026: 4 h (o tempo real dele), com pausa de 10 min entre blocos
  // 19/11/2026: "Baixa" encurta a sessão só naquele dia (nuc-min-dia); antes gravava 30 min como o tempo de todos os dias seguintes
  const nucMinSalvo = () => { const v = +lsGet("nuc-min"); return NUC_MIN.includes(v) ? v : 120; };
  const nucMinDia = () => { const p = (lsGet("nuc-min-dia") || "").split("|"); return p[0] === today() && NUC_MIN.includes(+p[1]) ? +p[1] : null; };
  // 28/11/2026 (pedido dele: "a semana do inventário (1 e 2/12) no modo mínimo"): dia mínimo abre com 30 min (revisão curta + 1 bloco),
  // e registrar o bloco já conta como dia estudado. Se sobrar energia, ele escolhe mais tempo e a escolha vale só naquele dia
  // (nuc-min-dia); o tempo dos outros dias (nuc-min) não muda. Dia mínimo novo: acrescente a data aqui.
  const NUC_DIAS_MIN = {"2026-12-01":"inventário dos depósitos", "2026-12-02":"inventário dos depósitos"};
  // 31/12/2026: tempo de cada dia da semana (Minha semana, mod_semana.js); cópia no aparelho, porque aqui o banco ainda não chegou. Folga abre com 30 min
  const nucMinSemana = T => { try { const s = JSON.parse(lsGet("nuc-sem") || "null"); return s && Array.isArray(s.m) ? (NUC_MIN.includes(+s.m[new Date(T + "T12:00:00-03:00").getUTCDay()]) ? +s.m[new Date(T + "T12:00:00-03:00").getUTCDay()] : 30) : 0; } catch(_){ return 0; } };
  const nucMinPadrao = T => NUC_DIAS_MIN[T] ? 30 : nucMinSemana(T) || nucMinSalvo();
  let nucMin = nucMinDia() || nucMinPadrao(today());
  // 08/12/2026 (Modo Volta): 3 dias ou mais sem registro na Sessão (antes de hoje) = hoje é dia de volta: 30 min, lote curto do
  // Caderno (10) e sem a barra de energia. Vale o dia inteiro, mesmo depois de registrar; amanhã volta ao tempo dele.
  function nucUltAntes(T){ let u = ""; for (const k in (nuc.tp || {})) for (const x of ((nuc.tp[k] || {}).h || [])) if (x && x[0] < T && x[0] > u) u = x[0]; for (const d in (nuc.ses || {})) if (d < T && d > u && (nuc.ses[d].av || []).length) u = d;
    // 08/12/2026: conta também o lote do Caderno marcado no plano, revisões, erros importados e treinos (diasEstudo, app.js)
    try { for (const [d, o] of diasEstudo()) if (d < T && d > u && o && (o.plano || o.q || o.rev || o.err)) u = d; } catch(_){}
    return u; }
  let nucVoltaForcou = false;
  // Volta = 2 dias ou mais sem estudo (sem contar domingos) entre o último estudo e hoje; nunca em domingo, simulado ou prova
  function nucVolta(T){
    if (!nucLoaded || (db && !planoLoaded) || NUC_DIAS_MIN[T] || !nucEhDiaDeEstudo(T)) return 0;
    const u = nucUltAntes(T); if (!u) return 0;
    let n = 0; for (let d = addDays(u, 1), i = 0; d < T && i < 400; d = addDays(d, 1), i++) if (new Date(d + "T12:00:00-03:00").getUTCDay() !== 0) n++;
    return n >= 2 ? nucDias(u, T) : 0;
  }
  function nucVoltaHoje(){ return nucVolta(today()) > 0; }
  let nucCal = lsGet("nuc-cal") === "1";
  // 11/12/2026: modo essencial (padrão ligado): a aba Hoje mostra só o plano do dia, a revisão e o registro;
  // missões, insígnias e o nível de XP ficam escondidos até ele religar no rodapé
  const nucEss = () => lsGet("nuc-ess") !== "0";
  var nucSimHero = false;   // 09/12/2026: o painel do dia está mostrando o passo do calendário (dia de simulado/prova); app.js esconde o cartão Agora antigo
  const NUC_EXTRA_FX = {
    "Direito Processual Civil|CPC, arts. 144 a 155 — impedimento, suspeição e auxiliares da justiça": ["LEI-CPC", "TJ-5"],
    "Direito Processual Civil|CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais": ["LEI-CPC", "TJ-5"],
    "Direito Processual Civil|CPC, arts. 318 a 357 — petição inicial, contestação, revelia e saneamento": ["LEI-CPC", "TJ-5"],
    "Direito Processual Civil|CPC, arts. 509 a 538 — liquidação e cumprimento de sentença": ["LEI-CPC", "TJ-5"],
    "Direito Processual Penal|CPP, arts. 351 a 372 — citações e intimações": ["LEI-CPP", "TJ-1"],
    "Legislação Interna do TJSP|Normas da Corregedoria, Tomo I, Cap. II, Seção I (subseções I e II)": ["TJ-3", "LEI-NS1", "LEI-NS2"]
  };
  // 19/11/2026: peso de cada assunto = questões esperadas na prova = questões da disciplina no edital × incidência da Vunesp no assunto
  // (INCID_TJ, provas de 2021 a 2025). Antes era o número de questões da disciplina dividido igualmente pelos blocos do plano, e a fila
  // andava disciplina por disciplina: Processo Penal e Processo Civil inteiros só começavam em fevereiro. Sem dado de incidência, vale o do plano.
  // fo: dentro (true) ou fora (false) dos 80% mais cobrados na disciplina; null = sem dado.
  const NUC_S = (() => { const seen = new Set(), out = [], TJ = "TJ-SP Escrevente";
    const tj = PROVAS_BASE.find(p => p.id === TJ) || {}, ed = tj.edital || {};
    const peso = (c, d, a, vPlano) => { const pct = c === TJ ? incAssunto(c, d, a) : null; return pct == null || !ed[d] ? (+vPlano || 0.5) : Math.max(0.02, Math.round(ed[d] * pct) / 100); };
    const foco = (c, d, a) => { const f = focoDe(c, d, a); return f ? f.in : null; };
    DESL_S.forEach((s, i) => { const x = s.x0, tr = x.tr; if (!tr || !tr.d || !tr.a || x.passe === 2 || x.k !== "bloco" || DISC_FORA_ESTUDO.has(tr.d)) return;
      const k = tr.d + "|" + tr.a; if (seen.has(k)) return; seen.add(k);
      const c = tr.c || TJ;
      out.push({k, disc:tr.d, a:tr.a, c:tr.c || "", v:peso(c, tr.d, tr.a, x.v), fo:foco(c, tr.d, tr.a), w:x.w, fx:x.fx || NUC_EXTRA_FX[k] || null, o:i});
      partesDe(c, tr.d, tr.a).forEach(p => seen.add(tr.d + "|" + p)); });   // o item do edital que este assunto já cobre não entra de novo
    if (tj.disc){
      let idx = out.length;
      for (const [d, asList] of Object.entries(tj.disc)){
        if (DISC_FORA_ESTUDO.has(d)) continue;   // 28/11/2026: Atualidades (22/11, pedido dele) voltava por aqui, pela lista do edital
        for (const a of asList){
          const k = d + "|" + a; if (seen.has(k)) continue; seen.add(k);
          out.push({k, disc:d, a, c:TJ, v:peso(TJ, d, a, 0.45), fo:foco(TJ, d, a), w:`${d.split(" ").pop()}: ${a}`, fx:NUC_EXTRA_FX[k] || null, o:idx++});
        }
      }
    }
    return out; })();
  function calcEnergiaCircadiana(){
    const h = new Date().getHours();
    if (h >= 5 && h < 13) return "alta";
    if (h >= 13 && h < 20) return "media";
    return "baixa";
  }
  // 19/11/2026: sem escolha dele, a energia é "média" (neutra). Antes vinha da hora em que a página abriu (alta até 13h, média até 20h,
  // baixa depois) e mudava os assuntos da sessão: aberta às 9h trazia Português + Atualidades; às 21h, Informática + Administrativo.
  // A hora agora é só sugestão na tela; a fila do dia muda apenas quando ele toca em Alta ou Baixa.
  const nucEnergiaDoDia = () => { const d = lsGet("cad-nuc-energia-dia"), v = lsGet("cad-nuc-energia"); return d === today() && ["alta", "media", "baixa"].includes(v) ? v : null; };
  let nucEnergiaAuto = !nucEnergiaDoDia();
  let nucEnergia = nucEnergiaDoDia() || "media";
  const DISC_INTERSECAO = {
    "Língua Portuguesa": ["TJ-SP","GCM", "PRF"],
    "Raciocínio Lógico": ["TJ-SP","PRF"],
    "Raciocínio Lógico-Matemático": ["TJ-SP","PRF"],
    "Matemática": ["TJ-SP", "GCM", "PRF"],
    "Informática": ["TJ-SP","PRF"],
    "Noções de Informática": ["TJ-SP","PRF"],
    "Direito Constitucional": ["TJ-SP","GCM", "PRF"],
    "Direito Administrativo": ["TJ-SP","PRF"],
    "Noções de Administração Pública": ["TJ-SP","PRF"],
    "Direito Penal": ["TJ-SP", "GCM", "PRF"],
    "Direito Processual Penal": ["TJ-SP", "GCM", "PRF"],
    "Atualidades": ["TJ-SP"]
  };
  function interProvasDe(disc){ return window.MULTI_EDITAL_ON ? (DISC_INTERSECAO[disc] || ["TJ-SP"]) : ["TJ-SP"]; }   // 18/11/2026: foco único TJ-SP
  const NUC_POR_K = new Map(NUC_S.map(s => [s.k, s]));
  const nucDias = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const nucRec = k => (nuc.tp && nuc.tp[k]) || null;
  const nucVisto = k => { const r = nucRec(k); return !!(r && r.h && r.h.length); };
  const nucUlt = r => r && r.h && r.h.length ? r.h[r.h.length - 1] : null;
  const nucAcc = r => { const u = nucUlt(r); return u && u[1] ? u[2] / u[1] : null; };
  const nucPct = (ok, n) => n ? Math.round(ok / n * 100) + "%" : "sem questões";
  // ---------- 17/11/2026: Reta final (pedido dele: "encaixar uma reta final dentro do método") ----------
  // Os 28 últimos dias mudam a FILA, não o método (questão → erro no Caderno → regra → gatilho; superado = 2 acertos com 48 h):
  //   fase 1, Consolidação (D-28 a D-15): assunto novo só de peso alto (v na metade de cima); reaprender vem sempre antes; misturadas em dobro.
  //   fase 2, Afiação (D-14 a D-3): nenhum assunto novo. Todo assunto já visto e parado há 10 dias ou mais volta para uma última
  //           recuperação; os superados vêm por último. O último bloco da sessão vira questões misturadas (formato da prova).
  //   fase 3, Véspera (D-2 a D): 1 bloco no máximo, misturadas curtas; o Caderno já entra no modo véspera.
  // Sempre (não só na reta final): o retorno nunca passa de 1/4 dos dias que faltam para a prova (Cepeda e colegas, 2008: o
  // intervalo ótimo é uma fração do tempo até a prova). Antes, retorno de 33 ou 45 dias podia cair depois da prova e sumir.
  // Calendário: simulado completo em todo sábado das 4 últimas semanas (dev/rf_1711.py).
  const RF = {ini:addDays(DESL.fim, -27), af:addDays(DESL.fim, -13), vesp:addDays(DESL.fim, -1), prova:addDays(DESL.fim, 1)};
  const RF_NOME = ["", "Consolidação", "Afiação", "Véspera"];
  const rfFase = T => T < RF.ini || T > RF.prova ? 0 : T < RF.af ? 1 : T < RF.vesp ? 2 : 3;
  const RF_VMIN = (() => { const v = NUC_S.map(s => s.v).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : 0; })();
  const nucSuperado = r => { const h = (r && r.h) || [], a = h[h.length - 2], b = h[h.length - 1];
    return !!(a && b && a[1] && b[1] && a[2] / a[1] >= 0.8 && b[2] / b[1] >= 0.8 && nucDias(a[0], b[0]) >= 2); };
  function nucPlano(T){
    const P = NUC_PLANO[nucMin], f = rfFase(T); if (!f) return P;
    const q = Object.assign({}, P), bl = P.bl.slice();
    if (f === 1){ q.mixQ = P.mixQ ? P.mixQ * 2 : 5; q.mixMin = P.mixMin ? P.mixMin * 2 : 5; }
    if (f === 2){
      if (bl.length > 1){ const m = bl.pop(); q.mixQ = P.mixQ + Math.round(m / 2.5); q.mixMin = P.mixMin + m; }
      else { const m = Math.round(bl[0] / 3); bl[0] -= m; q.mixQ = P.mixQ + Math.round(m / 2.5); q.mixMin = P.mixMin + m; }
    }
    if (f === 3){ bl.splice(1); bl[0] = Math.min(bl[0], 30); q.mixQ = 10; q.mixMin = 12; q.fecho = Math.max(P.fecho, 3); }
    q.bl = bl; return q;
  }
  function nucAgenda(r, n, ok, T){
    const acc = n ? ok / n : null, ant = (r && r.iv) || 0;
    let iv;
    if (acc == null) iv = 2;
    else if (acc >= 0.8) iv = ant ? Math.min(45, Math.max(7, Math.round(ant * 2.2))) : 7;
    else if (acc >= 0.6) iv = 3;
    else iv = ant ? 2 : 1;
    const ri = nucDias(T, RF.prova); if (ri > 1) iv = Math.max(1, Math.min(iv, Math.round(ri / 4)));   // 17/11/2026: teto de 1/4 do que falta
    return {iv, due:addDays(T, iv)};
  }
  function nucAtivo(){ const T = today(); return NUC_S.length > 0 && T >= DESL.ini && T <= DESL.fim; }
  function nucUsados(){ return NUC_S.filter(s => nucVisto(s.k)).map(s => s.w); }      // o deslizante do calendário não repete o que já foi feito aqui
  function nucDiasAdd(add){ for (const d in (nuc.ses || {})){ const dn = (nuc.ses[d] || {}).done || {}; for (const k in dn) add(d, "plano"); ((nuc.ses[d] || {}).av || []).forEach(() => add(d, "q")); const f = +(nuc.ses[d] || {}).foco || 0; if (f >= 10){ add(d, "plano"); add(d, "min", f); } } }
  function nucEstudados(conc){ return NUC_S.filter(s => (!s.c || s.c === conc) && nucVisto(s.k)); }
  function nucFila(T, excl){
    const venc = [], novos = [], tot = {}, vis = {};
    NUC_S.forEach(s => { tot[s.disc] = (tot[s.disc] || 0) + 1; if (nucVisto(s.k)) vis[s.disc] = (vis[s.disc] || 0) + 1; });
    const ontem = new Set(); { const ds = Object.keys(nuc.ses || {}).filter(d => d < T).sort(); const u = ds.length ? nuc.ses[ds[ds.length - 1]] : null; Object.keys((u && u.done) || {}).forEach(k => ontem.add(k.split("|")[0])); }
    const f = rfFase(T);
    NUC_S.forEach(s => { if (excl.has(s.k)) return; const r = nucRec(s.k);
      // reta final: na Consolidação, assunto novo só dentro do foco 80% (sem dado de incidência: peso na metade de cima); na Afiação, nada novo
      if (!nucVisto(s.k)){ if (f >= 2 || (f === 1 && (s.fo === false || (s.fo == null && s.v < RF_VMIN)))) return;
        const falta = 1 - (vis[s.disc] || 0) / tot[s.disc]; novos.push({s, p:s.v * (1 + 0.5 * falta) * (ontem.has(s.disc) ? 0.6 : 1)}); return; }
      const venceu = r.due && r.due <= T, parado = f >= 2 && nucDias(nucUlt(r)[0], T) >= 10;   // Afiação: última recuperação de tudo o que está parado
      if (venceu || parado){ const acc = nucAcc(r), need = 1 - (acc == null ? 0.5 : acc) * 0.8;
        venc.push({s, p:s.v * need * (1 + (venceu ? Math.min(14, nucDias(r.due, T)) : 0) * 0.08) * (f && nucSuperado(r) ? 0.5 : 1)}); }
    });
    // Módulo 7: Roteador Multi-Edital pondera matérias de intersecção (4-em-1)
    const multInter = d => 1 + Math.max(0, interProvasDe(d).length - 1) * (nucEnergia === "baixa" ? 0.12 : 0.06);
    novos.forEach(o => { o.p *= multInter(o.s.disc); });
    venc.forEach(o => { o.p *= multInter(o.s.disc); });
    if (nucEnergia === "alta"){
      novos.forEach(o => { o.p *= 1.25; });
      venc.forEach(o => { const hasErr = items.some(it => !it.dominada && it.disciplina === o.s.disc && it.assunto === o.s.a && isReincidente(it)); if (hasErr) o.p *= 1.4; });
    } else if (nucEnergia === "baixa"){
      venc.forEach(o => { o.p *= 1.35; });
      novos.forEach(o => { if (o.s.v > 1.2) o.p *= 0.7; });
    }
    const ord = (a, b) => b.p - a.p || a.s.o - b.s.o;
    // 19/11/2026: regra dos 80% (a mesma do plano deslizante): assunto novo fora do foco 80% da disciplina só entra depois de todos os do foco
    const tier = o => nvFirme(o.s.k) ? 2 : o.s.fo === false ? 1 : 0;   // 01/01/2027 (v719): firme no teste de nível vai para o fim da fila; fraco pesa 25% a mais
    novos.forEach(o => { const s = nvLe(o.s.k); if (s && s[0] === 1) o.p *= 1.25; });
    return {venc:venc.sort(ord).map(o => o.s), novos:novos.sort((a, b) => tier(a) - tier(b) || ord(a, b)).map(o => o.s)};
  }
  // 19/11/2026 (revisão completa): cobertura do foco 80% garantida. A alternância pura (revisão, novo, revisão…) entrega 1 assunto novo
  // a cada 2 dias em sessão de 1 bloco (30 min ou 1 h) e 1 por dia em 2 ou 3 blocos. Simulação até a prova, 6 dias por semana sem os
  // sábados de simulado: com 30 min ou 1 h, o foco 80% (51 assuntos) não fechava antes da reta final (44 dos 76 assuntos nunca vistos).
  // Agora, quando os assuntos do foco ainda não vistos passam do que a alternância entrega até o início da reta final, os primeiros
  // blocos do dia são assunto novo do foco, até voltar ao ritmo. Devolve quantos blocos de hoje têm de ser assunto novo (0 = alternância normal).
  // dias de estudo de `de` (inclusive) até `ate` (exclusive): sem domingo e sem dia de simulado ou prova (conta por baixo, para não faltar)
  const nucEhDiaDeEstudo = d => { const dy = PLANX.find(x => x.d === d); return !(dy && (dy.cls || /simulado/i.test(dy.tag || ""))) && new Date(d + "T12:00:00-03:00").getUTCDay() !== 0; };
  function nucDiasEstudo(de, ate){ let n = 0; for (let d = de, i = 0; d < ate && i < 800; d = addDays(d, 1), i++) if (nucEhDiaDeEstudo(d)) n++; return n; }
  function nucCobertura(T, nb){
    if (rfFase(T) || T >= RF.ini) return 0;
    const falta = NUC_S.filter(s => s.fo !== false && !nucVisto(s.k) && !nvFirme(s.k)).length; if (!falta) return 0;
    const dias = Math.max(1, nucDiasEstudo(T, RF.ini));
    const alterna = nb > 1 ? Math.floor(nb / 2) || 1 : 0.5;                  // novos por dia que a alternância entrega
    return falta > dias * alterna ? Math.min(nb, Math.ceil(falta / dias)) : 0;
  }
  // ---------- 28/11/2026: RLM fixo, 2 blocos por semana (pedido dele) ----------
  // RLM = Raciocínio Lógico + Matemática (11 das 70 questões; o ponto mais fraco dele hoje). Não vira foco: a fila continua pelo peso
  // na prova. A regra só garante a constância: toda semana (segunda a domingo) tem pelo menos 2 blocos de RLM, o 1º até segunda e o
  // 2º até quinta. Se o dia fixo passar sem estudo, o bloco vai para o próximo dia de estudo da mesma semana (no máximo 1 por dia);
  // o bloco de RLM que a fila trouxer sozinha na semana também conta. Não entra em dia mínimo, em dia de simulado ou de prova, nem na Véspera.
  // Assunto: o de RLM que venceu para reaprender; senão o próximo novo (foco 80% primeiro); senão o de pior acerto ainda não superado.
  // Se o foco 80% estiver tão atrasado que todos os blocos do dia têm de ser assunto novo (nucCobertura), só entra RLM novo do foco:
  // fechar o foco antes da reta final vale mais.
  const NUC_RLM = {discs:new Set(["Raciocínio Lógico", "Matemática"]), dias:[1, 4]};   // getUTCDay: 1 = segunda, 4 = quinta
  const nucDow = d => new Date(d + "T12:00:00-03:00").getUTCDay();
  const nucSegunda = d => addDays(d, -((nucDow(d) + 6) % 7));
  const nucEhRlm = k => NUC_RLM.discs.has(String(k).split("|")[0]);
  function nucRlmSemana(T){   // feitos: blocos de RLM registrados na semana de T, antes de T; devidos: quantos já deviam estar feitos até T
    const ini = nucSegunda(T); let feitos = 0, devidos = 0;
    for (const d in (nuc.ses || {})) if (d >= ini && d < T) feitos += Object.keys(((nuc.ses[d] || {}).done) || {}).filter(nucEhRlm).length;
    for (let d = ini; d <= T; d = addDays(d, 1)) if (NUC_RLM.dias.includes(nucDow(d))) devidos++;
    return {feitos, devidos};
  }
  const nucRlmElegivel = T => !NUC_DIAS_MIN[T] && nucEhDiaDeEstudo(T) && rfFase(T) < 3;
  function nucRlmDevido(T){ if (!nucRlmElegivel(T)) return false; const w = nucRlmSemana(T); return w.feitos < w.devidos; }
  function nucRlmPega(venc, novos, discs, excl, soNovo){
    const ok = x => nucEhRlm(x.k) && !discs.has(x.disc);
    const tira = (arr, f) => { const i = arr.findIndex(f); return i < 0 ? null : arr.splice(i, 1)[0]; };
    if (soNovo) return tira(novos, x => ok(x) && x.fo !== false);
    const x = tira(venc, ok) || tira(novos, ok); if (x) return x;
    const acc = s => { const a = nucAcc(nucRec(s.k)); return a == null ? 1 : a; };
    const c = NUC_S.filter(s => ok(s) && !excl.has(s.k) && nucVisto(s.k) && !nucSuperado(nucRec(s.k)));
    c.sort((a, b) => acc(a) - acc(b) || nucUlt(nucRec(a.k))[0].localeCompare(nucUlt(nucRec(b.k))[0]) || a.o - b.o);
    return c[0] || null;
  }
  function nucRlmTexto(T, s){
    if (rfFase(T) >= 3) return "";
    const w = nucRlmSemana(T), n = Math.min(2, w.feitos + Object.keys((s && s.done) || {}).filter(nucEhRlm).length);
    return `RLM da semana: ${n} de 2 blocos${n >= 2 ? " (feito)" : ""}. Os dias fixos são segunda e quinta; se um deles passar sem estudo, o bloco vai para o próximo dia de estudo da semana.`;
  }
  // 16/12/2026 (pedido dele: "a Central deveria ser deslizante, eu não deveria ter que pedir isso"): dia perdido não pula.
  // nucHerda junta o que ficou sem fazer nos dias planejados dos últimos 7 dias (o mais recente primeiro): assunto do plano daquele
  // dia, sem registro de estudo depois dele, que ele não tirou da Sessão (skip) e que ainda existe no plano. Na Afiação, nada novo.
  // O plano de cada dia fica em nuc.plano[dia] ("k1~k2") na 1ª vez que a Sessão aparece, mesmo sem nada feito (nucPlanoGuarda).
  function nucHerda(T, excl){
    const ses = nuc.ses || {}, pl = nuc.plano || {}, tp = nuc.tp || {}, f = rfFase(T), ks = [], de = {}, vistos = new Set(excl);
    const ds = [...new Set(Object.keys(pl).concat(Object.keys(ses)))].filter(d => d < T && nucDias(d, T) <= 7).sort().reverse();
    for (const d of ds){
      const o = ses[d] || {}, base = Array.isArray(o.keys) && o.keys.length ? o.keys : String(pl[d] || "").split("~").filter(Boolean);
      const dn = o.done || {}, sk = new Set(o.skip || []);
      for (const k of base){
        if (vistos.has(k) || !NUC_POR_K.has(k) || dn[k] != null || sk.has(k)) continue;
        if (((tp[k] || {}).h || []).some(x => x[0] > d && x[0] < T)) continue;   // estudado depois daquele dia: em dia
        if (f >= 2 && !nucVisto(k)) continue;
        vistos.add(k); ks.push(k); de[k] = d;
      }
    }
    return {d:ds[0] || null, ks, de};
  }
  function nucPlanoGuarda(T, s){
    // só com o histórico lido do banco: antes disso, nucSujo > 0 faria a leitura do banco ser ignorada
    if (!db || !nucLoaded || readOnly || !s || !Array.isArray(s.keys) || !s.keys.length || ((nuc.ses || {})[T] || {}).keys) return;
    const v = s.keys.join("~"), pl = nuc.plano || (nuc.plano = {});
    if (pl[T] === v) return;
    pl[T] = v; for (const d in pl) if (nucDias(d, T) > 14) delete pl[d];
    nucSujo++; nucSalvar();
  }
  // ---------- 02/01/2027 (v729): um bloco de Direito por Sessão até a projeção sair da zona de corte ----------
  // Degrau = mínimo do edital + 20% (TJ-SP: 15 vira 18). dirInfo: {min, alvo, i, q, discs} do bloco eliminatório de Direito da prova da vez.
  let dirMemo = null;
  function dirInfo(){
    const k = [today(), alvo(), items.length, treinos.length, nucSujo].join("|"); if (dirMemo && dirMemo.k === k) return dirMemo.v;
    let v = null; try { const m = metaDe(alvo()), b = m && m.blocos.find(b => /^Direito/i.test(b.nome) && b.min), o = b && v5MapaDados(), x = o && o.bl.find(y => y.nome === b.nome); if (x) v = {min:b.min, alvo:Math.min(x.q, Math.ceil(b.min * 1.2)), i:x.i, q:x.q, discs:b.discs}; } catch(_){}
    dirMemo = {k, v}; return v;
  }
  const dirEh = d => { const o = dirInfo(); return !!o && o.discs.includes(d); }, dirAbaixo = () => { const o = dirInfo(); return !!o && o.i < o.alvo; };
  const dirOntem = T => { const ds = Object.keys(nuc.ses || {}).filter(d => d < T && Object.keys((nuc.ses[d] || {}).done || {}).length).sort(), u = ds.length ? nuc.ses[ds[ds.length - 1]] : null; return !!u && Object.keys(u.done).some(k => dirEh(k.split("|")[0])); };
  // matéria com mais pontos a ganhar e menos blocos nos últimos 7 dias; dentro dela, o vencido com metade ou menos de acerto vem antes
  function dirPega(T, venc, novos){
    const P = {}, n = {}; perf().forEach(r => { P[r.d] = r.q * Math.max(.05, .9 - r.est); });
    Object.entries(nuc.tp || {}).forEach(([k, r]) => (r.h || []).forEach(x => { if (x[0] < T && nucDias(x[0], T) <= 7){ const d = k.split("|")[0]; n[d] = (n[d] || 0) + 1; } }));
    const nota = (s, v) => { const a = v ? nucAcc(nucRec(s.k)) : null; return (P[s.disc] || 0) / (1 + 1.5 * (n[s.disc] || 0)) * (v ? a != null && a <= .5 ? 1.6 : 1.1 : 1) * Math.sqrt(s.v || .1); };
    const l = venc.filter(s => dirEh(s.disc)).map(s => [s, nota(s, true), venc]).concat(novos.filter(s => dirEh(s.disc)).map(s => [s, nota(s, false), novos])).sort((a, b) => b[1] - a[1])[0];
    if (!l) return null; l[2].splice(l[2].indexOf(l[0]), 1); return l[0];
  }
  const dirTexto = () => { const o = dirInfo(); return o && o.i < o.alvo ? `Direito entra em toda Sessão até a projeção chegar a ${o.alvo} (hoje: ${o.i} de ${o.q}; o mínimo é ${o.min}).` : ""; };
  function nucSessao(T){
    let sv = (nuc.ses || {})[T];
    // 19/11/2026: a sessão de 19/11 veio com o RLM "concluído" com os números de 18/11, sem registro em 19/11 no histórico.
    // Concluído só vale se o histórico do assunto tem um registro do mesmo dia; senão a sessão é remontada sem ele.
    if (sv && sv.done){ const bad = Object.keys(sv.done).filter(k => !(((nuc.tp || {})[k] || {}).h || []).some(x => x[0] === T)); if (bad.length){ const dn = Object.assign({}, sv.done); bad.forEach(k => delete dn[k]); sv = {min:sv.min, keys:null, done:dn, skip:sv.skip || []}; } }
    if (sv && sv.min === nucMin && Array.isArray(sv.keys)) return sv;
    if (nucCache && nucCache.T === T && nucCache.min === nucMin && nucCache.v === nucSujo && !sv) return nucCache.s;
    const done = Object.assign({}, sv && sv.done), skip = (sv && sv.skip) || [];
    const nb = nucPlano(T).bl.length, keys = Object.keys(done).filter(k => NUC_POR_K.has(k)), f = rfFase(T);
    // 16/12/2026: dia perdido não pula: o que ficou por fazer nos últimos dias planejados abre a Sessão (antes de qualquer assunto novo)
    const her = nucHerda(T, new Set([...keys, ...skip])).ks.slice(0, Math.max(0, nb - keys.length)); keys.push(...her);
    const {venc, novos} = nucFila(T, new Set([...keys, ...skip]));
    const discs = new Set(keys.map(k => k.split("|")[0]));
    const pega = arr => { let i = arr.findIndex(x => !discs.has(x.disc)); if (i < 0) i = 0; const x = arr.splice(i, 1)[0]; if (x) discs.add(x.disc); return x; };
    let vez = venc.length && (nb > 1 || nuc.ult !== "v") ? "v" : "n";
    // blocos de hoje que têm de ser assunto novo do foco 80% (nucCobertura), descontando os novos já feitos hoje
    let forca = Math.max(0, nucCobertura(T, nb) - Object.values(done).filter(d => d && !(d[3] || d[2])).length - her.filter(k => !nucVisto(k)).length);
    // 28/11/2026: bloco fixo de RLM (2 por semana), antes dos outros blocos de hoje
    if (keys.length < nb && !keys.some(nucEhRlm) && nucRlmDevido(T)){
      const x = nucRlmPega(venc, novos, discs, new Set([...keys, ...skip]), forca >= nb - keys.length);
      if (x){ keys.push(x.k); discs.add(x.disc); if (!nucVisto(x.k)){ forca = Math.max(0, forca - 1); vez = "v"; } else vez = "n"; }
    }
    // 02/01/2027: Direito elimina. Enquanto a projeção do bloco não chega ao primeiro degrau, toda Sessão tem um assunto dele (dirPega)
    if (keys.length < nb && f < 3 && !keys.some(k => dirEh(k.split("|")[0])) && dirAbaixo() && (nb > 1 || !dirOntem(T))){
      const x = dirPega(T, venc, novos);
      if (x){ keys.push(x.k); discs.add(x.disc); if (!nucVisto(x.k)){ forca = Math.max(0, forca - 1); vez = "v"; } else vez = "n"; }
    }
    while (keys.length < nb){
      const novoAgora = forca > 0;
      const x = novoAgora ? (pega(novos) || pega(venc)) : vez === "v" || f ? (pega(venc) || pega(novos)) : (pega(novos) || pega(venc));   // reta final: reaprender sempre antes de novo
      if (!x) break; keys.push(x.k);
      if (novoAgora){ forca--; vez = "v"; } else vez = vez === "v" ? "n" : "v";
    }
    const s = {min:nucMin, keys, done, skip};
    nucCache = {T, min:nucMin, v:nucSujo, s};
    return s;
  }
  // v254: lembrete atrasado (mais de 7 dias, com histórico) ou "💾 Backup" no rodapé da Sessão
  function nucBkInfo(T){ const u = lsGet("cad-bk-ult") || "", n = u ? nucDias(u, T) : 999; return {u, n, lembra: !!Object.keys(nuc.tp || {}).length && n > 7}; }
  function nucGravar(){
    nucSujo++; nucCache = null;
    const T = today(); for (const d in nuc.ses) if (nucDias(d, T) > 30) delete nuc.ses[d];
    if (nuc.hd) for (const d in nuc.hd) if (nucDias(d, T) > 400) delete nuc.hd[d];
    if (nuc.hlog) for (const d in nuc.hlog) if (nucDias(d, T) > 30) delete nuc.hlog[d];   // v699: registro dos trechos, 30 dias   // v272: horas por fonte ficam 400 dias
    renderHoje(); nucSalvar();
  }
  function nucSalvar(){
    if (!db || readOnly) return;
    clearTimeout(nucT);
    nucT = setTimeout(() => { const n = nucSujo, doc = JSON.parse(JSON.stringify(Object.assign({at:Date.now()}, nuc))); db.collection("estado").doc("nucleo").set(doc).catch(handleWriteError).then(() => { if (nucSujo === n) nucSujo = 0; }); try { lsSet("nuc-espelho", JSON.stringify(doc)); } catch(_){} }, 350);   // 08/12/2026: cópia local (mesmo "at" do banco) para recuperar
  }
  function nucFixar(T){ const s = nucSessao(T), o = (nuc.ses || {})[T] || {}, av = o.av; nuc.ses[T] = {min:s.min, keys:s.keys.slice(), done:Object.assign({}, s.done), skip:(s.skip || []).slice()}; if (av) nuc.ses[T].av = av.slice(); if (o.foco) nuc.ses[T].foco = o.foco; return nuc.ses[T]; }
  // 08/12/2026: questões feitas fora da Sessão (QConcursos avulso), por disciplina: contam como dia estudado e no placar semanal (ses[T].av = [[disc, n, ok]])
  const nucAvHoje = T => (((nuc.ses || {})[T] || {}).av || []);
  function nucAvRegistrar(disc, n, ok){
    if (!nucPronto()) return;
    const T = today(); if (!nuc.ses[T]) nucFixar(T);
    nuc.ses[T].av = nucAvHoje(T).concat([[disc, n, ok]]); const at = nucAvTot(); nuc.avTot = [at[0] + n, at[1] + ok]; nucGravar();
    toast(`Registrado: ${ok} de ${n} em ${disc}. O dia conta.`);
    if (typeof hlPlacar === "function") hlPlacar(n, 0);   // 30/12/2026 (v700): questões do QConcursos lançadas aqui fecham o tempo de lá
  }
  // 09/12/2026 (horas líquidas): minutos de foco por dia (ses[T].foco), do Pomodoro (sozinho, no fim de cada foco) e lançados à
  // mão (+15/+30/+60 em "Sua semana"); acumulado em nuc.focoTot, que não some com a limpeza de 30 dias.
  let nucFocoUlt = null;
  const nucFmtH = m => { m = Math.round(+m || 0); const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h${r ? String(r).padStart(2, "0") : ""}` : `${r} min`; };
  function nucFocoTot(){ if (typeof nuc.focoTot === "number") return nuc.focoTot; let m = 0; for (const d in (nuc.ses || {})) m += +(nuc.ses[d] || {}).foco || 0; return m; }
  // 17/12/2026 (v272): fonte do tempo (qc, nlm, pdf, gem, cen, out = contados sozinhos em mod_horas.js; pomo; man) em nuc.hd[T][fonte],
  // que não entra na limpeza de 30 dias (o Painel desenha 12 semanas). O total do dia segue em ses[T].foco.
  // 28/12/2026 (v699): registro do dia em nuc.hlog[T] = [[fonte, início, fim, min], …] (30 dias). ini = hora em que o trecho
  // começou (link aberto); sem ini, o trecho termina agora. O tempo ativo na Central emenda no trecho anterior (até 5 min de folga).
  // 30/12/2026 (v700): fim = hora em que o trecho acabou (padrão: agora); solto = lançado no botão (+15/+30/+60), sem horário de
  // verdade: fica marcado com 1 no 5º campo e não conta como "tempo já ocupado" quando outro trecho cai no mesmo horário.
  function nucFocoLog(T, fonte, dl, ini, fim, solto){
    const L = nuc.hlog || (nuc.hlog = {}), l = L[T] || (L[T] = []), t1 = fim || Date.now();
    if (dl > 0){ const u = l[l.length - 1];
      if (!ini && !solto && fonte === "cen" && u && u[0] === "cen" && t1 - u[2] < 5 * 60000){ u[2] = t1; u[3] += dl; }
      else l.push(solto ? [fonte, t1 - dl * 60000, t1, dl, 1] : [fonte, ini || t1 - dl * 60000, t1, dl]); }
    else if (dl < 0){ let r = -dl; for (let i = l.length - 1; i >= 0 && r > 0; i--) if (l[i][0] === fonte){ const c = Math.min(r, l[i][3]); l[i][3] -= c; r -= c; if (!l[i][3]) l.splice(i, 1); } }
    if (!l.length) delete L[T];
  }
  function nucFocoTira(T, t0){   // apaga um trecho do registro (✕ no Painel ou Desfazer) e tira os minutos dele do dia
    const l = ((nuc.hlog || {})[T]) || [], i = l.findIndex(x => +x[1] === +t0); if (i < 0) return false;
    const [f, , , m] = l[i]; l.splice(i, 1); if (!l.length) delete nuc.hlog[T];
    const s = nuc.ses[T]; if (s) s.foco = Math.max(0, (+s.foco || 0) - m);
    const h = (nuc.hd || {})[T]; if (h){ h[f] = Math.max(0, (+h[f] || 0) - m); if (!h[f]) delete h[f]; if (!Object.keys(h).length) delete nuc.hd[T]; }
    nuc.focoTot = Math.max(0, nucFocoTot() - m); nucFocoUlt = null; nucGravar(); return true;
  }
  function nucFocoAdd(min, manual, fonte, ini, fim){
    fonte = fonte || (manual ? "man" : "pomo");
    if (!nucLoaded && (db || !manual)){ if (!manual && min > 0){ lsSet("foco-pend", String((+lsGet("foco-pend") || 0) + min)); let pf = {}; try { pf = JSON.parse(lsGet("foco-pend-f") || "{}") || {}; } catch(_){} pf[fonte] = (+pf[fonte] || 0) + min; lsSet("foco-pend-f", JSON.stringify(pf)); } return false; }   // foco que terminou com o app fechado: entra quando a Sessão carregar
    const T = today(), tot = nucFocoTot(); if (!nuc.ses[T]) nucFixar(T);
    const s = nuc.ses[T], novo = Math.max(0, (+s.foco || 0) + min), dl = novo - (+s.foco || 0); s.foco = novo; nuc.focoTot = Math.max(0, tot + dl);
    if (dl){ const hd = nuc.hd || (nuc.hd = {}), h = hd[T] || (hd[T] = {}); h[fonte] = Math.max(0, (+h[fonte] || 0) + dl); if (!h[fonte]) delete h[fonte]; if (!Object.keys(h).length) delete hd[T]; nucFocoLog(T, fonte, dl, ini, fim, manual && !ini); }
    nucFocoUlt = manual && min > 0 ? {T, min, fonte} : null; nucGravar(); return true;
  }
  // 09/12/2026 (Questões do dia 2.0): cartão sempre à vista, disciplina em toques (o select escondido segue como fonte),
  // lançamentos de hoje em linhas com % e apagar, e o link para os cadernos do QConcursos.
  const NUC_QC_URL = "https://www.qconcursos.com/usuario/cadernos";
  // v252: "Abrir" leva ao caderno do QConcursos do próximo assunto da Sessão (antes: a lista "Meus cadernos"); a Entrada usa o mesmo
  function nucQcProx(T){
    try { const s = nucSessao(T || today()), ks = s.keys || [], k0 = ks.find(k => !(s.done || {})[k]) || ks[0], x0 = NUC_S.find(x => x.k === k0), qc = x0 && typeof qcFindFor === "function" ? qcFindFor(x0.c || alvo(), x0.disc, x0.a) : null;
      if (qc) return {u:qc.u, t:"Caderno " + qc.cod + " · " + qc.n}; } catch(e){}
    return {u:NUC_QC_URL, t:"Meus cadernos do QConcursos"};
  }
  // 11/12/2026: data do último erro do QConcursos que chegou ao Caderno (erro "qc-…" ou lote importado do QC).
  // A importação automática parou em 04/12; o aviso no Hoje mostra há quantos dias nada chega, para ele trazer na mão.
  function nucQcUlt(){
    let u = "";
    try {
      (typeof items !== "undefined" && Array.isArray(items) ? items : []).forEach(it => {
        if (it && (/^qc-/.test(String(it.id || "")) || it.origem === "qconcursos") && it.criado_em && it.criado_em > u) u = String(it.criado_em).slice(0, 10); });
      (typeof entLotes !== "undefined" && Array.isArray(entLotes) ? entLotes : []).forEach(L => {
        if (L && L.fonte === "qc" && L.criado_em && L.criado_em > u) u = String(L.criado_em).slice(0, 10); });
    } catch(_){ return ""; }
    return /^\d{4}-\d{2}-\d{2}$/.test(u) ? u : "";
  }
  function nucQcAviso(T){
    const u = nucQcUlt(); if (!u) return "";
    const n = nucDias(u, T);
    if (n < 3) return `<p class="hint nuc-qcu">Último erro do QConcursos no Caderno: ${br(u)}${n === 0 ? " (hoje)" : n === 1 ? " (ontem)" : ""}.</p>`;
    return `<p class="nuc-av nuc-qcu">Erros do QConcursos no Caderno: até ${br(u)}. Toque em <b>📥 Trazer</b> para colar os mais novos e eles entram na revisão de amanhã.</p>`;
  }
  function nucAvHtml(T){
    const av = nucAvHoje(T), discs = [...new Set(NUC_S.map(x => x.disc))], ult = lsGet("nuc-av-d"), sel = discs.includes(ult) ? ult : discs[0];
    const tot = av.reduce((a, x) => [a[0] + x[1], a[1] + x[2]], [0, 0]);
    const qcAb = nucQcProx(T);
    return `<section class="nuc-qc${av.length ? " tem" : ""}" aria-label="Questões fora da Sessão">
      <div class="nuc-qch"><span class="nuc-kl">🎯 Questões no QConcursos</span><span class="nuc-qcb"><button type="button" class="nuc-qca" data-ent-abrir="qc">📥 Trazer</button><a class="nuc-qca" href="${esc(qcAb.u)}" target="_blank" rel="noopener" title="${esc(qcAb.t)}">Abrir ↗</a></span></div>
      ${nucQcAviso(T)}
      <p class="nuc-qct">${av.length ? `Hoje: <b>${tot[1]} de ${tot[0]}</b> · ${nucPct(tot[1], tot[0])}` : "Fez questões no QConcursos? Toque na disciplina e lance aqui."}</p>
      <form class="nuc-f nuc-qcf" data-nuc-avf novalidate>
        <div class="nuc-qcd" role="group" aria-label="Disciplina">${discs.map(d => `<button type="button" class="chip${d === sel ? " on" : ""}" data-nuc-avd="${esc(d)}" aria-pressed="${d === sel}" title="${esc(d)}">${esc(nucCurto(d))}</button>`).join("")}</div>
        <select name="d" class="vh" aria-hidden="true" tabindex="-1">${discs.map(d => `<option${d === sel ? " selected" : ""}>${esc(d)}</option>`).join("")}</select>
        <div class="nuc-qcn"><label>Fiz <input type="number" inputmode="numeric" min="0" max="300" name="n" aria-label="Questões feitas"></label><label>acertei <input type="number" inputmode="numeric" min="0" max="300" name="ok" aria-label="Acertos"></label><button type="submit" class="btn sm primary">Lançar</button></div>
        <span class="nuc-e" role="alert"></span>
      </form>
      ${av.length ? `<ul class="nuc-qcl">${av.map((x, i) => { const p = x[1] ? Math.round(x[2] / x[1] * 100) : 0;
        return `<li><b>${esc(nucCurto(x[0]))}</b><span>${x[2]} de ${x[1]}</span><span class="nq-p ${p >= 80 ? "ok" : p >= 60 ? "mei" : "no"}">${p}%</span><button type="button" class="lnk" data-nuc-avx="${i}" aria-label="Apagar este lançamento" title="Apagar">✕</button></li>`; }).join("")}</ul>`
        : `<p class="hint">Conta como dia estudado e entra no placar da semana. Os erros entram no Caderno quando você os traz pelo botão 📥 Trazer.</p>`}
    </section>`;
  }
  function nucAvTot(){ if (Array.isArray(nuc.avTot)) return nuc.avTot; let n = 0, ok = 0; for (const d in (nuc.ses || {})) ((nuc.ses[d] || {}).av || []).forEach(x => { n += +x[1] || 0; ok += +x[2] || 0; }); return [n, ok]; }
  // 09/12/2026 (benchmarking Operação Concursos/Sistema 4P, sem copiar): missões do dia tiradas do método (revisão, questões, fecho)
  function nucMissoes(T){
    const s = ((nuc.ses || {})[T]) || {}, feitas = typeof feitasHoje === "function" ? feitasHoje() : 0, resta = typeof batch === "function" ? batch().length : 0;
    let q = 0; Object.values(s.done || {}).forEach(v => { q += +v[0] || 0; }); (s.av || []).forEach(v => { q += +v[1] || 0; });
    const qa = nucMin >= 120 ? 40 : nucMin >= 60 ? 30 : 15, fok = !!nucPsGet(T, "__fecho")[0];
    return [
      {k:"rev", t:"Revisão do Caderno", n:feitas, a:feitas + resta, ok:!resta, s:resta ? `faltam ${resta}` : feitas ? "lote de hoje zerado" : "nada vencido hoje", xp:60},
      {k:"q", t:`${qa} questões`, n:Math.min(q, qa), a:qa, ok:q >= qa, s:"Sessão + QConcursos", xp:80},
      {k:"fecho", t:"Fecho: 3 regras de cabeça", n:fok ? 1 : 0, a:1, ok:fok, s:"último passo do dia", xp:40}];
  }
  function nucMisHtml(T){
    const m = nucMissoes(T), nok = m.filter(x => x.ok).length;
    return `<div class="nuc-mis${nok === m.length ? " fim" : ""}" aria-label="Missões de hoje"><div class="ns-h"><span class="nuc-kl">🎯 Missões de hoje</span><span class="ns-c"><b>${nok} de ${m.length}</b> cumpridas</span></div>
      <ol>${m.map(x => { const p = x.a ? Math.round(x.n / x.a * 100) : 100;
        return `<li class="nm-${x.k}${x.ok ? " ok" : ""}"><div class="nm-t"><b>${x.ok ? "✓ " : ""}${esc(x.t)}</b><span>${x.a > 1 ? `${x.n}/${x.a}` : ""}</span></div><span class="nm-bar"><i style="width:${x.ok ? 100 : p}%"></i></span><small>${esc(x.s)} · <em>+${x.xp} XP</em></small></li>`; }).join("")}</ol></div>`;
  }
  // retenção por matéria: cada assunto do edital pelo intervalo atual da revisão (nuc.tp[k].iv)
  const NUC_RET = [["nv","Não visto"],["r1","Visto"],["r2","Fixando"],["r3","Firme"],["r4","Sólido"],["r5","Blindado"]];
  const nucRetNivel = k => { const r = nucRec(k); if (!r || !r.h || !r.h.length) return "nv"; const iv = +r.iv || 0; return iv >= 60 ? "r5" : iv >= 21 ? "r4" : iv >= 7 ? "r3" : iv >= 2 ? "r2" : "r1"; };
  function nucRetHtml(){
    const by = new Map(); NUC_S.forEach(x => { const o = by.get(x.disc) || {t:0, c:{}}; o.t++; const n = nucRetNivel(x.k); o.c[n] = (o.c[n] || 0) + 1; by.set(x.disc, o); });
    if (!by.size) return "";
    const tot = {}; by.forEach(o => NUC_RET.forEach(([k]) => tot[k] = (tot[k] || 0) + (o.c[k] || 0)));
    const vistos = NUC_S.length - (tot.nv || 0);
    return `<details class="nuc-ret"${lsGet("nuc-ret") === "0" ? "" : " open"} data-lk="nuc-ret"><summary><span class="nuc-kl">Retenção por matéria</span><span class="ns-c"><b>${vistos} de ${NUC_S.length}</b> assuntos em revisão</span></summary>
      <div class="nr-leg">${NUC_RET.slice(1).map(([k, n]) => `<span class="${k}"><i></i>${n}${tot[k] ? ` ${tot[k]}` : ""}</span>`).join("")}</div>
      <ul>${[...by.entries()].map(([d, o]) => `<li data-disc="${esc(d)}"><span class="nr-d" title="${esc(d)}">${esc(nucCurto(d))}</span><span class="nr-b">${NUC_RET.map(([k]) => o.c[k] ? `<i class="${k}" style="flex:${o.c[k]}" title="${esc(NUC_RET.find(x => x[0] === k)[1])}: ${o.c[k]}"></i>` : "").join("")}</span><span class="nr-n">${o.t - (o.c.nv || 0)}/${o.t}</span></li>`).join("")}</ul>
      <p class="hint">Cada assunto sobe de nível quando você acerta na data certa e o intervalo da revisão cresce: Visto (1 dia), Fixando (até 6), Firme (até 20), Sólido (até 59), Blindado (60 ou mais).</p></details>`;
  }
  const NIVEL_T = ["Candidato","Aspirante","Leitor de lei seca","Caçador de pegadinhas","Especialista Vunesp","Escrevente em formação","Pronto para a prova","Elite do TJ-SP"];
  function nucQTot(){
    let q = 0; for (const k in (nuc.tp || {})) ((nuc.tp[k] || {}).h || []).forEach(h => { q += +h[1] || 0; });
    return q + nucAvTot()[0] + (typeof treinos !== "undefined" && Array.isArray(treinos) ? treinos.length : 0);
  }
  function xpTotal(){
    const q = nucQTot();
    let rv = 0; (typeof items !== "undefined" ? items : []).forEach(i => { rv += (i.historico || []).length; });
    let dias = 0; if (typeof diasEstudo === "function") diasEstudo().forEach(o => { if (o.plano || o.q || o.rev || o.err) dias++; });
    return q * 2 + rv * 10 + (typeof items !== "undefined" ? items.length : 0) * 5 + dias * 20;
  }
  function nivelDe(xp){ const n = Math.floor(Math.sqrt(xp / 100)) + 1, ini = 100 * (n - 1) ** 2, prox = 100 * n ** 2; return {n, xp, prox, p:Math.round((xp - ini) / (prox - ini) * 100), t:NIVEL_T[Math.min(n, NIVEL_T.length) - 1]}; }
  // 09/12/2026 (benchmarking: medalhas → insígnias próprias): conquistas permanentes tiradas do que já está no banco. Depois de
  // conquistada, fica guardada neste aparelho (localStorage ins-v) e não volta atrás; nova conquista avisa com um toast.
  const nucTry = (f, d) => { try { return f(); } catch(_){ return d; } };
  function nucSeqMax(ds){
    if (!ds.size) return 0;
    const T = today(); let d = [...ds].sort()[0], cur = 0, best = 0, g = 0;
    while (d <= T && g++ < 900){ if (ds.has(d)){ cur++; best = Math.max(best, cur); } else if (new Date(d + "T12:00:00").getDay() !== 0) cur = 0; d = addDays(d, 1); }
    return best;
  }
  const NUC_INS = [
    ["d1","🥾","Primeiro passo","1 dia com estudo registrado", S => [S.dias, 1]],
    ["s3","🔥","Três seguidos","3 dias de estudo em sequência (domingo vazio não quebra)", S => [S.seq, 3]],
    ["s7","🪖","Semana fechada","7 dias de estudo em sequência", S => [S.seq, 7]],
    ["s14","🛡️","Quinzena de ferro","14 dias de estudo em sequência", S => [S.seq, 14]],
    ["q100","🎯","Cem questões","100 questões feitas e lançadas", S => [S.q, 100]],
    ["q500","🏹","Quinhentas","500 questões feitas e lançadas", S => [S.q, 500]],
    ["q1k","🏆","Mil questões","1.000 questões feitas e lançadas", S => [S.q, 1000]],
    ["rv50","🔁","Revisor","50 revisões do Caderno", S => [S.rv, 50]],
    ["dm10","🪤","Desarmador","10 erros dominados no Caderno", S => [S.dm, 10]],
    ["dm50","🧹","Caderno em ordem","50 erros dominados no Caderno", S => [S.dm, 50]],
    ["hip5","⚡","Hipercorreção","5 erros cometidos com certeza, dominados", S => [S.hip, 5]],
    ["cal","🧭","Bússola calibrada","30 respostas com Certeza e 90% de acerto nelas", S => S.cal[0] < 30 ? [S.cal[0], 30, `${S.cal[0]}/30 respostas`] : [Math.round(S.cal[1] / S.cal[0] * 100), 90, `${Math.round(S.cal[1] / S.cal[0] * 100)}% de 90%`]],
    ["mt10","🔒","Memória longa","10 erros acertados na manutenção de 30 dias", S => [S.mt, 10]],
    ["firme","🧱","Base firme","10 assuntos do edital em Firme ou acima", S => [S.firme, 10]],
    ["sim","⏱️","Primeiro simulado","1 simulado de 20 questões ou mais corrigido", S => [S.sim, 1]],
    ["red","✍️","Primeira redação","1 redação corrigida", S => [S.red, 1]],
    ["nv5","⭐","Nível 5","chegar ao nível 5 (Especialista Vunesp)", S => [S.nv, 5]],
    ["h10","🕰️","Dez horas","10 horas líquidas de foco (Pomodoro ou lançadas)", S => [S.foco, 600, `${nucFmtH(S.foco)} de 10h`]],
    ["h50","⏳","Cinquenta horas","50 horas líquidas de foco", S => [S.foco, 3000, `${nucFmtH(S.foco)} de 50h`]]];
  function nucInsStats(){
    const it = nucTry(() => items, []), ds = new Set();
    if (typeof diasEstudo === "function") nucTry(() => diasEstudo().forEach((o, d) => { if (o.plano || o.q || o.rev || o.err) ds.add(d); }));
    let rv = 0; it.forEach(i => { rv += (i.historico || []).length; });
    let sim = 0; nucTry(() => { for (const d in plano) for (const k in ((plano[d] || {}).res || {})) if (+plano[d].res[k].n >= 20) sim++; });
    return {q:nucQTot(), rv, dias:ds.size, seq:nucSeqMax(ds), dm:it.filter(i => i.dominada).length, hip:it.filter(i => i.dominada && i.certeza).length,
      mt:it.filter(i => i.manut_ok).length, firme:NUC_S.filter(x => /r[345]/.test(nucRetNivel(x.k))).length, sim,
      red:nucTry(() => redDocs.filter(d => d.total != null).length, 0), cal:nucTry(() => calDados().alta, [0, 0]), nv:nivelDe(xpTotal()).n, foco:nucFocoTot()};
  }
  const nucInsVistas = () => { const v = nucTry(() => JSON.parse(lsGet("ins-v") || "null"), null); return Array.isArray(v) ? v : null; };
  function nucInsignias(){
    const S = nucInsStats(), v = new Set(nucInsVistas() || []);
    return NUC_INS.map(([k, i, t, d, f]) => { const [c, m, tx] = f(S), ok = c >= m || v.has(k); return {k, i, t, d, ok, c:Math.min(c, m), m, tx}; });
  }
  // avisa a insígnia nova; mais de 2 de uma vez = dados chegando do banco na abertura (guarda sem avisar)
  function nucInsChecar(){
    if (db && !nucLoaded) return;
    { const p = +lsGet("foco-pend") || 0; if (p > 0){ let pf = {}; try { pf = JSON.parse(lsGet("foco-pend-f") || "{}") || {}; } catch(_){} lsSet("foco-pend", ""); lsSet("foco-pend-f", ""); let r = p; for (const f in pf){ const v = Math.min(r, +pf[f] || 0); if (v > 0){ nucFocoAdd(v, false, f); r -= v; } } if (r > 0) nucFocoAdd(r); } }
    const L = nucTry(nucInsignias, null); if (!L) return;
    const v = nucInsVistas(), ok = L.filter(x => x.ok).map(x => x.k), novas = v ? ok.filter(k => !v.includes(k)) : [];
    if (v && !novas.length) return;
    lsSet("ins-v", JSON.stringify([...new Set((v || []).concat(ok))]));
    if (v && novas.length <= 2 && typeof toast === "function" && !nucEss()){ const x = L.find(y => y.k === novas[novas.length - 1]); toast(`🎖 Nova insígnia: ${x.t}`); }
  }
  document.addEventListener("click", e => {
    if (!e.target.closest) return; if (e.target.closest("#hud-lv")) return nucInsAbrir();
    const li = e.target.closest(".ni-g li[data-ins]"); if (!li) return; const x = NUC_INS.find(y => y[0] === li.dataset.ins);
    if (x) toast(`${x[1]} ${x[2]}: ${x[3]}${li.classList.contains("ok") ? " · conquistada" : ""}`);
  });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("#hud-lv")){ e.preventDefault(); nucInsAbrir(); } });
  function nucInsAbrir(){
    const t = $("tab-hoje"); if (t && t.getAttribute("aria-selected") !== "true") t.click();
    setTimeout(() => { const d = $("nuc-ins"); if (!d) return; d.open = true; lsSet("nuc-ins", "1"); d.scrollIntoView({block:"start", behavior:"smooth"}); }, 80);
  }
  function nucInsHtml(){
    const L = nucTry(nucInsignias, []); if (!L.length) return "";
    const ok = L.filter(x => x.ok), prox = L.filter(x => !x.ok).sort((a, b) => b.c / b.m - a.c / a.m)[0], pt = x => x.tx || `${x.c.toLocaleString("pt-BR")}/${x.m.toLocaleString("pt-BR")}`;
    return `<details class="nuc-ins" id="nuc-ins"${lsGet("nuc-ins") === "1" ? " open" : ""} data-lk="nuc-ins"><summary><span class="nuc-kl">🎖 Insígnias</span><span class="ni-s" aria-hidden="true">${ok.slice(-5).map(x => `<i>${x.i}</i>`).join("")}</span><span class="ns-c"><b>${ok.length} de ${L.length}</b></span></summary>
      ${prox ? `<p class="ni-p"><span>Próxima: <b>${prox.i} ${esc(prox.t)}</b></span><em>${esc(pt(prox))}</em><span class="nm-bar"><i style="width:${Math.round(prox.c / prox.m * 100)}%"></i></span></p>` : ""}
      <ul class="ni-g">${L.map(x => `<li class="${x.ok ? "ok" : ""}" data-ins="${x.k}" title="${esc(x.d)}" tabindex="0"><span class="ni-m">${x.i}</span><b>${esc(x.t)}</b>${x.ok ? `<em>✓</em>` : `<span class="nm-bar"><i style="width:${Math.round(x.c / x.m * 100)}%"></i></span><em>${esc(pt(x))}</em>`}</li>`).join("")}</ul>
      <p class="hint">Toque numa insígnia para ver a regra. Conquistada, fica para sempre.</p></details>`;
  }
  function nucAvApagar(i){
    const T = today(), av = nucAvHoje(T); if (!nucPronto() || !av[i] || !nuc.ses[T]) return;
    const x = av[i]; nuc.ses[T].av = av.filter((_, j) => j !== i); const at = nucAvTot(); nuc.avTot = [Math.max(0, at[0] - x[1]), Math.max(0, at[1] - x[2])]; nucGravar();
    toast(`Apagado: ${x[2]} de ${x[1]} em ${x[0]}.`);
  }
  // 19/11/2026: antes de o banco carregar, nuc está vazio e a gravação (set do documento inteiro) apagaria o histórico
  const nucPronto = () => { if (!db || nucLoaded) return true; toast("Ainda carregando o seu histórico. Tente de novo em instantes."); return false; };
  // Td: dia da sessão em que o bloco apareceu (o formulário guarda). Sessão de ontem deixada aberta e registrada hoje entra no dia dela.
  function nucRegistrar(k, n, ok, Td){
    if (!nucPronto()) return;
    const T0 = today(), r = nuc.tp[k] || {h:[]}, u = nucUlt(r);
    const T = Td && Td < T0 && nucDias(Td, T0) === 1 && (!u || u[0] <= Td) && !((nuc.ses[Td] || {}).done || {})[k] ? Td : T0;
    const s = nucFixar(T), ag = nucAgenda(r, n, ok, T);
    s.done[k] = [n, ok, r.iv || 0, r.due || ""];
    if (!r.ini) r.ini = (r.h && r.h[0] && r.h[0][0]) || T;      // 1ª vez no assunto (o histórico guarda só os 6 últimos)
    r.h = (r.h || []).concat([[T, n, ok]]).slice(-6); r.iv = ag.iv; r.due = ag.due > DESL.fim ? "" : ag.due;
    if (T !== T0) toast(`Registrado na sessão de ${br(T)}, em que o bloco apareceu.`);
    nuc.tp[k] = r; nuc.ult = r.h.length > 1 ? "v" : "n";
    // v116: Se o acerto foi < 80%, puxa os flashcards da ficha do assunto para revisão prioritária (caixa 0)
    if (n > 0 && (ok / n) < 0.8){
      const x = NUC_POR_K.get(k);
      if (x && x.fx && typeof FD !== "undefined" && FD && FD.cards && typeof est !== "undefined" && est && est.cx){
        const fset = new Set(x.fx);
        let rebaixados = 0;
        FD.cards.forEach(c => { if (fset.has(c.f) && est.cx[c.id] && est.cx[c.id][0] > 0){ est.cx[c.id] = [0, T]; rebaixados++; } });
        if (rebaixados && typeof estSalvar === "function") estSalvar();
      }
    }
    nucGravar();
  }
  function nucDesfazer(k){
    if (!nucPronto()) return;
    const T = today(), s = (nuc.ses || {})[T], d = s && s.done && s.done[k], r = nuc.tp[k]; if (!d || !r) return;
    const u = nucUlt(r); if (u && u[0] === T) r.h.pop();
    if (r.h.length){ r.iv = d[2] || 0; r.due = d[3] || ""; } else delete nuc.tp[k];
    delete s.done[k]; nucGravar();
  }
  function nucTrocar(k){
    if (!nucPronto()) return;
    const T = today(), s = nucFixar(T); if (s.done[k]) return;
    s.skip = (s.skip || []).concat([k]); s.keys = null; delete s.min;      // remonta a sessão sem este assunto (só hoje)
    nucGravar();
  }
  function nucProgresso(T){
    const vistos = NUC_S.filter(s => nucVisto(s.k)), faltam = NUC_S.length - vistos.length;
    const venc = vistos.filter(s => { const r = nucRec(s.k); return r.due && r.due <= T; }).length;
    const rec = vistos.filter(s => { const r = nucRec(s.k); return nucDias(r.ini || r.h[0][0], T) < 14; }).length, ritmo = rec / 14;
    const fim = d => br(d) + "/" + d.slice(0, 4);
    // 19/11/2026: "1 por dia" conta dias de estudo (sem domingo e sem dia de simulado ou prova); antes contava dias corridos
    const diaEstudo = n => { let d = T; for (let i = 0; n > 0 && i < 400; i++){ d = addDays(d, 1); if (nucEhDiaDeEstudo(d)) n--; } return d; };
    const quando = d => d > DESL.fim ? "depois da prova" : "em " + fim(d);
    let prev;
    if (!faltam) prev = "1ª passagem completa. Daqui até a prova, a fila só traz o que precisa voltar e os simulados.";
    else if (rec < 5){ prev = `Ainda é cedo para prever: há ${rec} assunto${rec === 1 ? "" : "s"} novo${rec === 1 ? "" : "s"} registrado${rec === 1 ? "" : "s"} em 14 dias. Com 1 assunto novo por dia de estudo (sem domingos e sábados de simulado), a 1ª passagem fecha ${quando(diaEstudo(faltam))}; com 2, ${quando(diaEstudo(Math.ceil(faltam / 2)))}.`; }
    else if (ritmo > 0){ const d = addDays(T, Math.ceil(faltam / ritmo)); prev = d <= DESL.fim ? `No seu ritmo dos últimos 14 dias (${rec} assunto${rec > 1 ? "s" : ""} novo${rec > 1 ? "s" : ""}), a 1ª passagem fecha em ${fim(d)}.` : `No seu ritmo dos últimos 14 dias (${rec} assunto${rec > 1 ? "s" : ""} novo${rec > 1 ? "s" : ""}), ${faltam - Math.floor(ritmo * Math.max(0, nucDias(T, DESL.fim)))} assuntos ficam de fora até a prova: são os de menor peso, a fila já deixa por último.`; }
    else { const d = diaEstudo(faltam); prev = `Sem registro nos últimos 14 dias, não dá para prever. Com 1 assunto novo por dia de estudo, a 1ª passagem fecha ${quando(d)}${d > DESL.fim && diaEstudo(Math.ceil(faltam / 2)) <= DESL.fim ? ": 2 por dia resolvem" : ""}.`; }
    // 19/11/2026: o foco 80% vem antes da 1ª passagem inteira (nucCobertura)
    const foco = NUC_S.filter(s => s.fo !== false), fv = foco.filter(s => nucVisto(s.k)).length;
    if (faltam && fv < foco.length && T < RF.ini) prev = `Foco 80%: ${fv} de ${foco.length} assuntos já vistos. A fila prioriza o foco para ele fechar antes da reta final (${br(RF.ini)}): se atrasar, a sessão começa por assunto novo do foco. ` + prev;
    if (rfFase(T) && faltam) prev = `Reta final: ${rfFase(T) >= 2 ? "nenhum assunto novo entra mais" : `só entram assuntos novos de peso alto`}. ${faltam} ainda não vistos ficam para o Treino, se sobrar tempo.`;
    const sup = vistos.filter(s => nucSuperado(nucRec(s.k))).length;
    return {vistos:vistos.length, tot:NUC_S.length, venc, prev, sup};
  }
  function nucMapaHtml(){
    const by = new Map();
    NUC_S.forEach(s => { const o = by.get(s.disc) || {t:0, v:0, n:0, ok:0, peso:0, tSeg:0, tCnt:0}; o.t++; o.peso += s.v; const u = nucUlt(nucRec(s.k)); if (u){ o.v++; o.n += u[1]; o.ok += u[2]; } by.set(s.disc, o); });
    items.forEach(it => {
      const o = by.get(it.disciplina); if (!o) return;
      (it.historico || []).forEach(h => { if (h && +h.tempo_s > 0){ o.tSeg += +h.tempo_s; o.tCnt++; } });
    });
    return [...by.entries()].sort((a, b) => b[1].peso - a[1].peso).map(([d, o]) => {
      const avgS = o.tCnt ? Math.round(o.tSeg / o.tCnt) : 0;
      const paceStr = avgS ? ` · ⏱️ ${avgS >= 60 ? Math.floor(avgS/60) + "m" + String(avgS%60).padStart(2,"0") + "s" : avgS + "s"}/q` : "";
      return `<div class="nuc-m"><span class="nuc-md">${esc(d)}</span><span class="nuc-mb"><i style="width:${Math.round(o.v / o.t * 100)}%"></i></span><span class="nuc-mn">${o.v}/${o.t}${o.n ? " · " + nucPct(o.ok, o.n) : ""}${paceStr}</span></div>`;
    }).join("");
  }
  // 09/12/2026 (Sua semana): os últimos 7 dias em barras de questões lançadas (Sessão + QConcursos), dia com estudo em verde,
  // total e acerto da semana; a constância de 14 dias continua no rodapé.
  function nucSemHtml(T){
    const m = diasEstudo(), ses = nuc.ses || {}, on = d => { const o = m.get(d); return !!(o && (o.plano || o.q || o.rev || o.err)); };
    const dias = []; for (let i = 6; i >= 0; i--){ const d = addDays(T, -i), x = ses[d] || {}; let q = 0, a = 0, qc = 0;
      Object.values(x.done || {}).forEach(v => { q += +v[0] || 0; a += +v[1] || 0; }); (x.av || []).forEach(v => { qc += +v[1] || 0; a += +v[2] || 0; });
      dias.push({d, on:on(d), q:q + qc, a, qc, rv:+((m.get(d) || {}).rev) || 0, hj:i === 0}); }
    const max = Math.max(10, ...dias.map(x => x.q)), tq = dias.reduce((t, x) => t + x.q, 0), ta = dias.reduce((t, x) => t + x.a, 0), tqc = dias.reduce((t, x) => t + x.qc, 0), trv = dias.reduce((t, x) => t + x.rv, 0), rvTxt = n => `${n} ${n === 1 ? "revisão" : "revisões"} no Caderno`, non = dias.filter(x => x.on).length;
    return `<div class="nuc-sem nuc-c" aria-label="Últimos 7 dias">
      ${calHtml(T)}
      <div class="ns-h"><span class="nuc-kl">Sua semana</span><span class="ns-c"><b>${non} de 7</b> dias com estudo</span></div>
      <ol class="ns-g">${dias.map(x => `<li class="${x.on ? "on" : ""}${x.hj ? " hj" : ""}" title="${br(x.d)}: ${x.q} ${x.q === 1 ? "questão" : "questões"}${x.rv ? ", " + rvTxt(x.rv) : ""}"><span class="ns-n">${x.q || (x.on ? "✓" : "")}</span><span class="ns-b"><i style="height:${x.q ? Math.max(8, Math.round(x.q / max * 100)) : x.on ? 6 : 0}%"></i></span><span class="ns-d">${x.hj ? "HOJE" : wdOf(x.d)}<small>${+x.d.slice(8)}</small></span></li>`).join("")}</ol>
      <p class="ns-t"><span>${tq ? `<b>${tq} questões</b> · ${nucPct(ta, tq)} de acerto${tqc ? ` · ${tqc} do QConcursos` : ""}${trv ? ` · ${rvTxt(trv)}` : ""}` : trv ? `Nenhuma questão lançada; <b>${rvTxt(trv)}</b> nos últimos 7 dias.` : "Nenhuma questão lançada nos últimos 7 dias."}</span><small>Sequência: <b>${nucSeqAtual(m, T)}</b></small></p>
      ${nucHorasHtml(T)}
    </div>`;
  }
  // sequência atual: dias seguidos com estudo até ontem (ou hoje, se já estudou); domingo vazio não quebra
  function nucSeqAtual(m, T){
    const on = d => { const o = m.get(d); return !!(o && (o.plano || o.q || o.rev || o.err)); };
    let d = on(T) ? T : addDays(T, -1), n = 0, g = 0;
    while (g++ < 900){ if (on(d)) n++; else if (new Date(d + "T12:00:00").getDay() !== 0) break; d = addDays(d, -1); }
    return n === 1 ? "1 dia" : `${n} dias`;
  }
  function nucHorasHtml(T){
    const ses = nuc.ses || {}; let sem = 0; for (let i = 6; i >= 0; i--) sem += +(ses[addDays(T, -i)] || {}).foco || 0;
    const hj = +(ses[T] || {}).foco || 0, u = nucFocoUlt && nucFocoUlt.T === T;
    return `<div class="ns-hl"><p>⏱ <b>${nucFmtH(sem)}</b> de foco na semana${hj ? ` · hoje ${nucFmtH(hj)}` : ""}</p>
      <div class="ns-hb" role="group" aria-label="Lançar tempo de estudo"><span class="hint">Longe da Central? Lance:</span>${[15, 30, 60].map(v => `<button type="button" class="chip" data-nuc-foco="${v}" aria-label="Lançar ${v} minutos de estudo">+${v}′</button>`).join("")}${u ? `<button type="button" class="lnk" data-nuc-foco="-">desfazer</button>` : ""}</div>
      <p class="hint ns-auto">Conta sozinho: QConcursos, NotebookLM, PDF e o tempo ativo aqui. <button type="button" class="lnk" data-hl-painel>📊 Abrir o painel</button></p></div>`;
  }
  const NUC_PQ = [
    ["Questão antes da teoria", "Tentar responder antes de estudar (pré-teste) faz a leitura seguinte render mais, mesmo quando você erra. Por isso o bloco começa pelas questões.", "https://pubmed.ncbi.nlm.nih.gov/33793291/", "Pan e Sana, 2021"],
    ["Testar e espaçar", "Numa revisão de dez técnicas de estudo, só duas ficaram com nota máxima: fazer questões e distribuir o estudo no tempo. Reler e grifar ficaram entre as piores.", "https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html", "Dunlosky e colegas, 2013"],
    ["Voltar ao assunto até acertar", "Acertar uma vez não basta. O que segura a matéria é atingir a meta em várias sessões separadas por dias. É o que os intervalos de retorno fazem.", "https://journals.sagepub.com/doi/full/10.1177/09637214221100484", "Rawson e Dunlosky, 2022"],
    ["Misturar assuntos", "Questões misturadas rendem mais que em bloco, principalmente entre regras parecidas. O ganho varia com o tipo de matéria, então aqui é só o fim da sessão.", "https://pubmed.ncbi.nlm.nih.gov/31556629/", "Brunmair e Richter, 2019"],
    ["O retorno acompanha a data da prova", "Com mais de 1.300 pessoas, o melhor intervalo entre revisões foi uma fração do tempo até a prova: longe dela, intervalos longos; perto, curtos. Por isso nenhum assunto volta depois de 1/4 dos dias que faltam.", "https://pubmed.ncbi.nlm.nih.gov/19076480/", "Cepeda e colegas, 2008"]
  ];
  // 17/11/2026: o que muda em cada fase da reta final (texto da tela)
  const RF_REG = ["",
    "Assunto novo só se for de peso alto na prova; o resto que você ainda não viu fica de fora. Reaprender vem antes de assunto novo. Misturadas em dobro. Sábado é simulado completo, cronometrado, e domingo é a correção.",
    "Nenhum assunto novo. Tudo o que você já viu e está parado há 10 dias ou mais volta para uma última recuperação; os superados (2 acertos de 80% com 48 h) vêm por último. O último bloco virou questões misturadas, como na prova.",
    "Sessão leve: 1 bloco, misturadas curtas e o Caderno no modo véspera. Nada novo. Durma cedo: o sono consolida o que você revisou."];
  const RF_DET = () => `<details class="nuc-d"><summary>Reta final: o que muda nos últimos 28 dias</summary>
      <p>O método não muda (questão primeiro, erro no Caderno com pegadinha, regra e gatilho, e tópico superado com 2 acertos e 48 h entre eles). Muda o que a fila traz:</p>
      <p><b>1. Consolidação, ${br(RF.ini)} a ${br(addDays(RF.af, -1))}.</b> ${RF_REG[1]}</p>
      <p><b>2. Afiação, ${br(RF.af)} a ${br(addDays(RF.vesp, -1))}.</b> ${RF_REG[2]}</p>
      <p><b>3. Véspera, ${br(RF.vesp)} a ${br(RF.prova)}.</b> ${RF_REG[3]}</p>
      <p><b>Por quê.</b> Fazer questões é a técnica de estudo com mais prova a favor: em 222 estudos com 48 mil alunos, testar rendeu meio desvio-padrão a mais que reestudar (<a href="https://doi.org/10.1037/bul0000309" target="_blank" rel="noopener">Yang e colegas, 2021</a>), e o ganho é maior quando o teste se parece com a prova e vem com correção. Simulado semanal e misturadas fazem isso. O intervalo entre revisões encolhe junto com o tempo até a prova (<a href="https://pubmed.ncbi.nlm.nih.gov/19076480/" target="_blank" rel="noopener">Cepeda e colegas, 2008</a>), por isso a Afiação puxa de volta tudo o que está parado. Cortar assunto novo de peso baixo segue a sua regra dos 80% de incidência.</p>
      <p class="hint">Limite honesto: não existe estudo que compare "métodos de reta final" pela taxa de aprovação. O que existe, e está aqui, é o que mais aumenta o acerto em prova.</p></details>`;
  // 12/11/2026 (pedido dele: "faço as questões e depois? queria algo que me guiasse sem eu ter que parar pra decidir"):
  // cada bloco vira passos marcáveis (questões → corrigir no Caderno → ler só o erro → registrar) e o próximo passo
  // da sessão inteira ganha o selo "Agora". Marcas só neste aparelho (localStorage nuc-ps), zeradas a cada dia; não vão para o banco.
  const NUC_PS_N = 3;
  let nucPs = (() => { try { const o = JSON.parse(lsGet("nuc-ps")); return o && o.m ? o : null; } catch(e){ return null; } })() || {d:"", m:{}};
  const nucPsDia = T => { if (nucPs.d !== T) nucPs = {d:T, m:{}}; return nucPs.m; };
  const nucPsGet = (T, k) => (nucPsDia(T)[k] || []).slice(0, NUC_PS_N);
  const nucPsSet = (T, k, j, v) => { const m = nucPsDia(T), a = m[k] || []; a[j] = v; m[k] = a; lsSet("nuc-ps", JSON.stringify(nucPs)); };
  function nucAgora(T, s, due){
    if (due && !nucPsGet(T, "__rev")[0]) return "__rev:0";
    for (const k of s.keys){ if (s.done[k]) continue; const a = nucPsGet(T, k); for (let j = 0; j < NUC_PS_N; j++) if (!a[j]) return k + ":" + j; return k + ":f"; }
    return "";
  }
  const nucSelo = on => on ? `<span class="nuc-ag">Agora</span>` : "";
  // 09/12/2026 (Plano do dia 2.0): só o bloco de agora (e o 1º assunto ainda por fazer) fica aberto; os outros viram uma linha com
  // "Ver os passos". Aberto à mão continua aberto até recarregar.
  const nucAbre = new Set(), V5_UM = document.documentElement.classList.contains("v5") && lsGet("v5-tudo") !== "1";
  const nucPre = new Map();
  // volta do Treino: leva ao painel do dia se ele for desse assunto; senão, ao bloco do assunto (aberto)
  function nucIrBloco(k){
    const hf = document.querySelector("#h-nuc form[data-nuc-hf]");
    if (!k || (hf && hf.dataset.nucHf === k)){ const t = document.querySelector("#h-nuc .nuc-hero, #h-nuc"); if (t) t.scrollIntoView({block:"start"}); return; }
    if (!nucAbre.has(k)){ nucAbre.add(k); renderHoje(); }
    const b = [...document.querySelectorAll("#h-nuc li[data-nb]")].find(li => li.dataset.nb === k);
    for (let d = b && b.closest("details:not([open])"); d; d = d.parentElement && d.parentElement.closest("details:not([open])")) d.open = true;   // dia de simulado: blocos ficam na gaveta "Se sobrar tempo"
    if (b) b.scrollIntoView({block:"start"}); else { const t = document.querySelector("#h-nuc"); if (t) t.scrollIntoView({block:"start"}); }
  }   // 09/12/2026: números vindos do resultado do Treino (k → [feitas, certas]) para o registro já preenchido
  function nucBloco(k, i, T, s, ag){
    const x = NUC_POR_K.get(k); if (!x) return "";
    const P = nucPlano(T), min = P.bl[Math.min(i, P.bl.length - 1)], d = s.done[k], r = nucRec(k);
    const novo = d ? !(d[3] || d[2]) && r && r.h.length <= 1 : !nucVisto(k), curto = min <= 25;
    const u = d ? null : nucUlt(r);
    const rlm = nucEhRlm(k) && s.keys.find(nucEhRlm) === k && nucRlmDevido(T);   // 28/11/2026: o bloco fixo de RLM da semana
    const chip = (novo ? `<span class="chip">Assunto novo</span>` : `<span class="chip nuc-re">${rfFase(T) >= 2 ? "Última recuperação" : "Reaprender"}</span>`)
      + (rlm ? `<span class="chip nuc-rlm" title="2 blocos de RLM por semana: segunda e quinta">RLM da semana</span>` : "");
    let corpo;
    if (d){
      const rr = nucRec(k), volta = rr && rr.due ? `Volta em ${rr.iv} dia${rr.iv > 1 ? "s" : ""} (${br(rr.due)}).` : "Não volta mais antes da prova.";
      const errCnt = d[0] ? Math.max(0, d[0] - d[1]) : 0, lowAcc = d[0] ? (d[1] / d[0]) < 0.8 : false;
      const errBar = errCnt > 0 ? `<div class="nuc-err-hook ${lowAcc ? "warn" : ""}">
        <span><b>${lowAcc ? "🚨 Abaixo de 80%" : "🎯 Engenharia Reversa"}:</b> Você errou <b>${errCnt}</b> ${errCnt === 1 ? "questão" : "questões"} nesta bateria. Extraia a Regra + Gatilho das erradas agora:</span>
        <div class="row">
          <button type="button" class="btn sm primary" data-nuc-adderr="${esc(k)}">+ Registrar / Colar erro deste assunto</button>
          ${x.fx && x.fx[0] ? `<button type="button" class="btn sm" data-nuc-fx="${esc(x.fx[0])}" data-nuc-k="${esc(k)}">📖 Ler Ficha (${esc(x.fx[0])})</button>` : ""}
          <button type="button" class="btn sm" data-nuc-flash-disc="${esc(x.disc)}">⚡ Flashcards de ${esc(x.disc)}</button>
        </div>
      </div>` : "";
      corpo = `<p class="nuc-ok">Feito: ${d[0] ? `${d[1]} de ${d[0]} (${nucPct(d[1], d[0])})` : "sem questões lançadas"}. ${volta}</p>${errBar}<div class="row"><button type="button" class="lnk" data-nuc-undo="${esc(k)}">desfazer</button></div>`;
    } else {
      const passos = novo
        ? [`<b>${curto ? "10" : "15 a 20"} questões</b> Vunesp só deste assunto, <b>sem consultar nada</b> antes.`, `<b>Corrigir:</b> erros e chutes vão para o Caderno, com a causa e 1 alerta.`, `<b>Ler só o que errou</b> (ficha ou artigo da lei), não o assunto inteiro.`]
        : [`<b>10 questões</b> do assunto, <b>sem reler antes</b>.`, `<b>Corrigir:</b> erros e chutes para o Caderno, com a causa e 1 alerta.`, `<b>Abaixo de 80%:</b> releia só o que errou. Com 80% ou mais, só marque e siga.`];
      const a = nucPsGet(T, k);
      const ps = passos.map((t, j) => `<li class="${a[j] ? "ok" : ""}${ag === k + ":" + j ? " agora" : ""}"><label><input type="checkbox" data-nuc-ps="${esc(k)}" data-j="${j}"${a[j] ? " checked" : ""}><span>${t}</span></label>${nucSelo(ag === k + ":" + j)}</li>`).join("");
      corpo = `${u ? `<p class="hint">Última vez: ${u[1] ? `${u[2]} de ${u[1]} (${nucPct(u[2], u[1])})` : "sem questões"} em ${br(u[0])}. Meta: 80%.</p>` : ""}${typeof teoriaNoBlocoHtml === "function" ? teoriaNoBlocoHtml(k) : ""}${ebNota(x.disc, x.a)}<ol class="nuc-ps">${ps}<li class="${ag === k + ":f" ? "agora" : ""}"><span class="nuc-ps4" title="Abaixo de 60% volta em 1 ou 2 dias; de 60 a 79% em 3; com 80% ou mais em 7 ou mais (nunca depois de 1/4 do tempo que falta para a prova)."><b>Registrar</b> quantas fez e acertou, aqui embaixo. O assunto volta sozinho na data certa.</span>${nucSelo(ag === k + ":f")}</li></ol>
        <div class="row nuc-res"><button type="button" class="btn sm" data-nuc-tr="${esc(k)}">Questões no Treino</button>${DISC_LEGAL.test(x.disc) ? `<button type="button" class="btn sm" data-lacuna data-lac-k="${esc(k)}">Lei em lacunas</button>` : ""}${x.fx && x.fx[0] ? `<button type="button" class="btn sm" data-nuc-fx="${esc(x.fx[0])}">Ficha (${esc(x.fx[0])})</button>` : ""}${typeof nucPonteBtns === "function" ? nucPonteBtns(x) : ""}<button type="button" class="lnk" data-nuc-skip="${esc(k)}">trocar por outro</button></div>
        <form class="nuc-f" data-nuc-f="${esc(k)}" data-nuc-d="${T}" novalidate><label>Fiz <input type="number" inputmode="numeric" min="0" max="200" name="n" aria-label="Questões feitas"${nucPre.has(k) ? ` value="${nucPre.get(k)[0]}"` : ""}></label><label>acertei <input type="number" inputmode="numeric" min="0" max="200" name="ok" aria-label="Acertos"${nucPre.has(k) ? ` value="${nucPre.get(k)[1]}"` : ""}></label><button type="submit" class="btn sm primary">Registrar</button><span class="nuc-e" role="alert"></span></form>`;
    }
    const cur = !d && nucKAg(ag)[0] === k, fech = !d && !cur && (V5_UM || s.keys.find(q => !s.done[q]) !== k) && !nucAbre.has(k);   // Central 5: só o passo de agora fica aberto
    const feitos = d ? 0 : nucPsGet(T, k).filter(Boolean).length;
    return `<li class="nuc-b${d ? " done" : ""}${cur ? " cur" : ""}${fech ? " fech" : ""}" data-nb="${esc(k)}" data-disc="${esc(x.disc)}"><div class="nuc-bh">${chip}<span class="nuc-t">${esc(x.disc)}</span>${interProvasDe(x.disc).length > 1 ? `<span class="inter-badge" title="Aproveitamento cruzado em: ${esc(interProvasDe(x.disc).join(", "))}">🔗 ${interProvasDe(x.disc).length} Editais</span>` : ""}<span class="hint">≈ ${min} min</span></div><div class="nuc-a">${esc(x.a)}</div>${!fech && NUC_POR_K.has(k) ? `<button type="button" class="lnk nuc-tudo" data-as-k="${esc(k)}">Tudo deste assunto</button>` : ""}${fech ? `<button type="button" class="nuc-abre" data-nuc-abre="${esc(k)}" aria-expanded="false">Ver os 4 passos${feitos ? ` · ${feitos} feito${feitos > 1 ? "s" : ""}` : ""}<span class="nuc-abre-min"> · ≈ ${min} min</span></button>` : ""}${corpo}</li>`;
  }
  // 09/12/2026 (Hoje 2.0, pedido dele: "quero revisão e melhoria real, quero ver a diferença"): a Sessão abre com o painel do dia.
  // Em cima, o passo de agora com o botão que já faz a ação e, quando é bloco de assunto, o registro ali mesmo (ele se perdia
  // depois das questões); embaixo, a trilha do dia (cada passo leva ao seu bloco). Os blocos continuam abaixo.
  const NUC_CURTO = {"Língua Portuguesa":"Português", "Raciocínio Lógico":"RLM", "Direito Processual Civil":"Proc. Civil", "Direito Processual Penal":"Proc. Penal", "Legislação Interna do TJSP":"Leg. TJSP", "Direito Constitucional":"Constitucional", "Direito Administrativo":"Administrativo", "Direito Penal":"Penal"};
  const NUC_TRI = {"Constitucional":"Const.", "Administrativo":"Adm.", "Informática":"Inform.", "Matemática":"Mat.", "Português":"Port."};   // v714: na trilha do celular o nome tem de caber inteiro
  const nucTriNome = (n, tot) => `<span${NUC_TRI[n] && (tot > 5 || n.length > 9) ? ` data-c="${NUC_TRI[n]}"` : ""}>${esc(n)}</span>`;
  const nucCurto = d => NUC_CURTO[d] || String(d || "").replace(/^Direito /, "");
  const nucKAg = ag => { const i = ag ? ag.lastIndexOf(":") : -1; return i > 0 ? [ag.slice(0, i), ag.slice(i + 1)] : ["", ""]; };
  // 01/01/2027 (v714): as misturadas são um passo da Sessão. Antes ficavam só na lista, e o painel ia dos blocos direto para o fecho.
  // Feito = um simulado ou umas misturadas de hoje com 5 respostas ou mais (vale em qualquer aparelho), ou o "Já fiz".
  const nucMixTem = (P, s) => !!P.mixQ && s.keys.length > 0 && NUC_S.filter(x => nucVisto(x.k) && !s.keys.includes(x.k)).length >= 2;
  const nucMixOk = T => !!nucPsGet(T, "__mix")[0] || treinos.filter(t => t.criado_em === T && t.origem === "simulado" && t.marcada).length >= 5;
  function nucTrilha(T, s, P, ag, due, lt, sim, rh){
    const ka = nucKAg(ag)[0], st = [], todos = s.keys.length && s.keys.every(k => s.done[k]), fok = !!nucPsGet(T, "__fecho")[0], mix = !sim && nucMixTem(P, s), mixOk = !mix || nucMixOk(T);
    if (due) st.push({k:"__rev", n:"Revisão", ok:!lt || !!nucPsGet(T, "__rev")[0], ag:ka === "__rev"});
    if (sim){ if (sim.passos) sim.passos.forEach(p => st.push({k:"__cal", n:p.n, ok:p.ok, ag:p.ag && ka !== "__rev"})); else st.push({k:"__cal", n:"Simulado", ok:false, ag:ka !== "__rev"}); }
    else s.keys.forEach(k => { const x = NUC_POR_K.get(k); if (x) st.push({k, n:nucCurto(x.disc), t:x.disc + ": " + x.a, ok:!!s.done[k], ag:ka === k}); });
    const redOk = !rh || rh.feito;
    if (mix) st.push({k:"__mix", n:"Mistas", t:"Questões misturadas do que você já estudou", ok:mixOk, ag:!ag && todos && !mixOk});
    if (!sim && rh) st.push({k:"__red", n:"Redação", ok:rh.feito, ag:!ag && (todos || !s.keys.length) && mixOk && !rh.feito});
    if (!sim && P.fecho && s.keys.length) st.push({k:"__fecho", n:"Fecho", ok:fok, ag:!ag && todos && mixOk && !fok && redOk});
    return st;
  }
  const nucRedProp = x => { const t = String(x.w || "").replace(/^Redação[^:]*:\s*/, ""); return t ? t[0].toUpperCase() + t.slice(1) : ""; };
  function nucRedLi(rh, cur){
    const nota = rh.nota != null ? `<span class="nuc-rn ${rh.nota >= rh.min ? "ok" : "no"}">${String(rh.nota).replace(".", ",")}/${rh.max}</span>` : "";
    const prop = nucRedProp(rh.x);
    return `<li class="nuc-b nuc-red${rh.feito ? " done" : ""}${cur ? " cur" : ""}" data-nb="__red"><div class="nuc-bh"><span class="chip">Redação</span><span class="nuc-t">Redação da semana</span><span class="hint">${rh.t ? "≈ " + rh.t + " min" : ""}</span></div>
      <p class="hint">${prop ? `<b>${esc(prop)}.</b> ` : ""}Eliminatória: precisa de ${rh.min} de 40. À mão e com cronômetro; a correção sai pelos critérios do edital e entra no plano.</p>
      <div class="row">${nota}<button type="button" class="btn sm${rh.feito ? "" : " primary"}" data-red="${esc(rh.key)}">${rh.nota != null ? "Ver a correção" : rh.feito ? "📷 Corrigir pela foto" : "✍️ Abrir a proposta"}</button>${rh.feito ? "" : `<button type="button" class="btn sm ghost" data-feito="${esc(rh.key)}">✓ Já fiz</button>`}${nucSelo(cur)}</div></li>`;
  }
  // 09/12/2026 (Próximas datas, pedido dele: "quero ver a diferença"): o que vem pela frente sem abrir o calendário: simulados,
  // redações, simulados presenciais, último dia de inscrição e reta final, e a prova sempre na última linha.
  function nucDatasHtml(T){
    const ev = [], dias = d => nucDias(T, d), pa = provaDe(alvo());
    PLANX.forEach(d => {
      if (d.d <= T || dias(d.d) > 60 || d.cls === "exam") return;
      const esp = d.cls === "sim" || /simulado/i.test(d.tag || ""), red = (d.items || []).find(x => x.red && !x.off);
      if (esp){ const x = (d.items || []).find(i => i.k === "ant" || i.cum || i.k === "simg"); ev.push({d:d.d, k:"sim", t:d.tag, s:[x ? x.qf || x.qm : "", x && x.tf ? fmtT(x.tf) : "", red ? "com redação" : ""].filter(Boolean).join(" · ")}); }
      else if (red) ev.push({d:d.d, k:"red", t:"Redação da semana", s:"eliminatória: 24 de 40"});
    });
    PROVS.forEach(p => {
      if (p.data > T && dias(p.data) <= 120 && p.id !== (pa && pa.id) && (p.presencial || (p.status === "arquivada" && p.faz_prova))) ev.push({d:p.data, k:"pres", t:p.id, s:"simulado presencial"});
      const x = typeof inscricaoPendente === "function" ? inscricaoPendente(p) : null;
      if (x && !x.vencida && p.inscricao.ate > T && dias(p.inscricao.ate) <= 60) ev.push({d:p.inscricao.ate, k:"insc", t:"Inscrição " + p.id, s:"último dia"});
    });
    [[RF.ini, "Reta final: " + RF_NOME[1]], [RF.af, "Reta final: " + RF_NOME[2]]].forEach(([d, t]) => { if (d > T && dias(d) <= 60) ev.push({d, k:"rf", t, s:""}); });
    ev.sort((a, b) => a.d.localeCompare(b.d));
    const top = ev.slice(0, 4); if (pa && pa.data > T) top.push({d:pa.data, k:"prova", t:"A prova", s:pa.id});
    if (!top.length) return "";
    const IC = {sim:"📝", prova:"🏁", red:"✍️", pres:"🎟️", insc:"⚠️", rf:"🎯"};
    return `<div class="nuc-datas"><span class="nuc-kl">Próximas datas</span><ol>${top.map(e => { const n = dias(e.d);
      return `<li class="nd-${e.k}"><span class="nd-d"><b>${br(e.d)}</b><small>${wdOf(e.d)}</small></span><span class="nd-t"><b><i aria-hidden="true">${IC[e.k] || ""}</i> ${esc(e.t)}</b>${e.s ? `<small>${esc(e.s)}</small>` : ""}</span><span class="nd-n">${n === 1 ? "amanhã" : `em ${n} dias`}</span></li>`; }).join("")}</ol></div>`;
  }
  function nucPts(){
    if (typeof perf !== "function") return null;
    try { const r = perf(); const tot = r.reduce((a, x) => a + x.pts, 0), est = r.reduce((a, x) => a + x.pts * x.est, 0); return tot && est ? {tot, est:Math.round(est), pct:Math.round(est / tot * 100)} : null; } catch(_){ return null; }
  }
  function nucHeroHtml(o){
    const {T, s, P, ag, due, lt, revMin, sim, dy, feitosHoje} = o, [k, j] = nucKAg(ag), x = k && k !== "__rev" ? NUC_POR_K.get(k) : null;
    const st = nucTrilha(T, s, P, ag, due, lt, sim && (o.sh || true), o.rh), nOk = st.filter(e => e.ok).length, todos = s.keys.length && s.keys.every(kk => s.done[kk]);
    const feito = (id, t) => `<button type="button" class="btn" data-nuc-feito="${esc(id)}">✓ ${t}</button>`;
    let rot = "Agora", tit = "", sub = "", acts = "", form = "", fim = false, meta = "";   // meta: o Pomodoro usa como meta do foco (09/12/2026)
    if (k === "__rev"){
      meta = `Revisão do Caderno: ${lt} ${lt > 1 ? "erros" : "erro"} de cabeça, antes de abrir a resposta`;
      tit = "Revisão do Caderno";
      sub = `${lt} ${lt > 1 ? "erros" : "erro"} · ≈ ${revMin} min · responda de cabeça antes de abrir a resposta.`;
      acts = `<button type="button" class="btn big primary" data-nuc-rev>▶ Abrir a revisão</button>${feito("__rev:0", "Já fiz")}`;
    } else if (sim && o.sh){
      ({rot, tit, sub, acts, form, meta} = o.sh); fim = o.sh.rot === "Feito";
    } else if (sim){
      tit = dy.cls === "exam" ? "Prova do calendário" : "Simulado do calendário"; meta = tit;
      sub = `${dy.tag ? esc(dy.tag) + ". " : ""}É o estudo do dia; os blocos de assunto ficam para se sobrar tempo.`;
      acts = `<button type="button" class="btn big primary" data-nuc-vai="__cal">▶ Ver no calendário</button>`;
    } else if (x){
      const i = s.keys.indexOf(k), min = P.bl[Math.min(i, P.bl.length - 1)], novo = !nucVisto(k), nq = novo ? (min <= 25 ? "10" : "15 a 20") : "10";
      const qc = typeof qcFindFor === "function" ? qcFindFor(x.c || alvo(), x.disc, x.a) : null, conc = x.c || alvo();
      const qcA = qc ? `<a class="btn big primary" data-qc-launch="${esc(qc.cod)}" data-qc-nome="${esc(qc.n)}" data-qc-k="${esc(x.k)}" data-qc-conc="${esc(conc)}" data-qc-disc="${esc(x.disc)}" data-qc-assunto="${esc(x.a)}" href="${esc(qc.u)}" target="_blank" rel="noopener" title="${esc(qc.n)} (${qc.q} questões)">▶ Questões no QConcursos ↗</a>` : "";
      if (j === "0"){
        tit = esc(x.a); meta = `${nq} questões de ${x.a}, sem consultar nada antes`;
        sub = `${nq} questões Vunesp só deste assunto, sem consultar nada antes · ${esc(nucCurto(x.disc))} · ≈ ${min} min.${ebNota(x.disc, x.a).replace(/<[^>]+>/g, " ")}`;
        acts = (qcA ? qcA + `<button type="button" class="btn" data-nuc-tr="${esc(k)}">Treino</button>` : `<button type="button" class="btn big primary" data-nuc-tr="${esc(k)}">▶ Questões no Treino</button>`) + feito(k + ":0", "Fiz as questões");
      } else if (j === "1"){
        tit = "Corrigir no Caderno"; meta = `Corrigir no Caderno os erros de ${x.a}, com causa e alerta`;
        sub = `Cada erro e cada chute de ${esc(x.a)} vai para o Caderno, com a causa e 1 alerta.`;
        acts = `<button type="button" class="btn big primary" data-nuc-adderr="${esc(k)}">＋ Registrar os erros</button>${feito(k + ":1", "Corrigi")}`;
      } else if (j === "2"){
        tit = novo ? "Ler só o que errou" : "Abaixo de 80%? Releia só o que errou"; meta = `Reler só o que errou em ${x.a}`;
        sub = novo ? "Ficha ou artigo da lei. Nada de reler o assunto inteiro." : "Com 80% ou mais, só marque e siga.";
        acts = (x.fx && x.fx[0] ? `<button type="button" class="btn big primary" data-nuc-fx="${esc(x.fx[0])}" data-nuc-k="${esc(k)}">📖 Abrir a ficha ${esc(x.fx[0])}</button>` : "") + feito(k + ":2", "Feito");
      } else {
        tit = `Registrar: ${esc(x.a)}`; meta = `Registrar ${x.a}`;
        sub = "Quantas fez e quantas acertou. O assunto volta sozinho na data certa.";
      }
      form = `<form class="nuc-f nuc-hf" data-nuc-hf="${esc(k)}" data-nuc-d="${T}" novalidate><span class="nuc-hfl">${j === "f" ? "Registrar" : "Já fez as questões?"}</span><label>Fiz <input type="number" inputmode="numeric" min="0" max="200" name="n" aria-label="Questões feitas"${nucPre.has(k) ? ` value="${nucPre.get(k)[0]}"` : ""}></label><label>acertei <input type="number" inputmode="numeric" min="0" max="200" name="ok" aria-label="Acertos"${nucPre.has(k) ? ` value="${nucPre.get(k)[1]}"` : ""}></label><button type="submit" class="btn sm primary">Registrar</button><span class="nuc-e" role="alert"></span></form>`;
    } else if (todos && st.some(e => e.k === "__mix" && !e.ok)){
      tit = `${P.mixQ} questões misturadas`; meta = `${P.mixQ} questões misturadas, só de assuntos já estudados`;
      sub = `≈ ${P.mixMin} min · só do que você já estudou, com as matérias alternadas. Treina descobrir qual regra a questão pede.`;
      acts = `<button type="button" class="btn big primary" data-nuc-mix>▶ Começar as ${P.mixQ}</button>${feito("__mix:0", "Já fiz")}`;
    } else if (o.rh && !o.rh.feito && (todos || !s.keys.length)){
      tit = "Redação da semana"; meta = "Redação: " + (nucRedProp(o.rh.x) || "proposta da semana");
      sub = `${esc(nucRedProp(o.rh.x))}. Eliminatória: precisa de ${o.rh.min} de 40. À mão, com cronômetro${o.rh.t ? `, ≈ ${o.rh.t} min` : ""}.`;
      acts = `<button type="button" class="btn big primary" data-red="${esc(o.rh.key)}">✍️ Abrir a proposta</button><button type="button" class="btn" data-feito="${esc(o.rh.key)}">✓ Já fiz</button>`;
    } else if (todos && st.some(e => e.k === "__fecho" && !e.ok)){
      rot = "Último passo"; tit = "Fecho: de cabeça, sem olhar"; meta = "Fecho: escrever de cabeça as 3 regras que errei hoje";
      sub = "Escreva as 3 regras que você errou hoje. Depois confira. É a última recuperação do dia.";
      acts = feito("__fecho:0", "Fiz o fecho");
    } else if (todos){
      let n = 0, a = 0; s.keys.forEach(kk => { const d = s.done[kk]; if (d){ n += +d[0] || 0; a += +d[1] || 0; } });
      rot = "Feito"; fim = true; tit = "Sessão de hoje concluída";
      sub = `${feitosHoje} bloco${feitosHoje > 1 ? "s" : ""}${n ? ` · ${a} de ${n} (${nucPct(a, n)})` : ""}. O dia já conta na constância; amanhã a fila continua sozinha.`;
      acts = P.mixQ ? `<button type="button" class="btn" data-nuc-mix>Mais ${P.mixQ} questões misturadas</button>` : "";
    } else {
      rot = "Hoje"; tit = "A fila acabou por hoje";
      sub = "Nenhum assunto novo e nada para reaprender. Treine com questões misturadas do que você já viu.";
      acts = `<button type="button" class="btn big primary" data-nuc-mix>▶ Questões misturadas</button>`;
    }
    const tri = st.length > 1 ? `<ol class="nuc-tri${st.length > 5 ? " mts" : ""}" aria-label="Passos de hoje">${st.map((e, i) => `<li class="${e.ok ? "ok" : e.ag ? "ag" : ""}"><button type="button" data-nuc-vai="${esc(e.k)}" title="${esc(e.t || e.n)}"><i>${e.ok ? "✓" : i + 1}</i>${nucTriNome(e.n, st.length)}</button></li>`).join("")}</ol>` : "";
    return `<div class="nuc-hero${fim ? " fim" : ""}${o.sh && sim && k !== "__rev" ? " sd" : ""}" aria-live="polite" data-pomo-meta="${esc(meta)}">
        <div class="nuc-hk"><span class="nuc-hr">${rot}</span>${st.length > 1 ? `<span class="nuc-hn">${nOk} de ${st.length} passos</span>` : ""}</div>
        <h2 class="nuc-ht">${tit}</h2>${sub ? `<p class="nuc-hs">${sub}</p>` : ""}
        ${acts ? `<div class="nuc-hb">${acts}</div>` : ""}${form}${tri}
      </div>`;
  }
  function renderNucleo(){
    const el = $("h-nuc"), view = $("view-hoje"); if (!el || !view) return;
    if (!nucAtivo()){ nucSimHero = false; el.hidden = true; view.classList.remove("nuc-so"); if ($("nuc-ir")) $("nuc-ir").hidden = true; return; }
    const T0 = today(), volta = nucVolta(T0);
    if (volta && !nucMinDia() && nucMin !== 30){ nucMin = 30; nucVoltaForcou = true; nucCache = null; }
    else if (!volta && nucVoltaForcou && !nucMinDia()){ nucMin = nucMinPadrao(T0); nucVoltaForcou = false; nucCache = null; }   // os dados chegaram depois e não era dia de volta
    try { document.body.classList.toggle("essencial", nucEss()); } catch(_){}
    const T = T0, P = nucPlano(T), s = nucSessao(T), pa = provaDe(alvo()), rf = rfFase(T);
    const dy = PLANX.find(d => d.d === T), especial = !!dy && (!!dy.cls || /simulado/i.test(dy.tag || ""));
    el.hidden = false;
    // 28/11/2026: o número é o do lote de hoje (o mesmo que a aba Caderno mostra), não o total vencido: 107 vencidas assustavam
    // e o Caderno só pede o lote (25 por padrão); o resto entra nos próximos dias, na ordem de valor.
    const due = queue().length, lm = due ? loteMeta() : 0;   // mesma conta do batch() (app.js), sem montar a fila de novo
    const lt = !due ? 0 : lm ? Math.min(due, Math.max(0, lm + loteExtra() - feitasHoje())) : due, revMin = Math.min(P.rev, Math.max(3, Math.round((lt || due) * 1.2)));
    const vistos = NUC_S.filter(x => nucVisto(x.k) && !s.keys.includes(x.k)), pg = nucProgresso(T);
    const feitosHoje = s.keys.filter(k => s.done[k]).length, ag = nucAgora(T, s, lt);
    // 09/12/2026 (Dia de simulado 2.0): o painel do dia mostra o passo do calendário (prova, folha de respostas, correção);
    // o calendário só abre sozinho quando o painel não consegue (plano ainda carregando)
    const sh = especial && !feitosHoje && typeof simHero === "function" ? simHero(T) : null;
    nucSimHero = !!sh && nucKAg(ag)[0] !== "__rev";   // com revisão antes, o painel mostra a revisão e o cartão do calendário segue valendo
    const cal = nucCal || (especial && !sh); view.classList.toggle("nuc-so", !cal);
    const revTxt = !lt ? `Lote de hoje feito. ${due} ${due > 1 ? "vencidas ficam" : "vencida fica"} para os próximos dias, na ordem de valor.`
      : `${lt < due ? `Lote de hoje: ${lt} das ${due} vencidas, as de mais valor primeiro` : `${due} ${due > 1 ? "questões vencidas" : "questão vencida"}`}. De cabeça antes de abrir a resposta; o que não couber em ${revMin} min fica para amanhã, sem culpa.`;
    let li = "";
    li += `<li class="nuc-b${lt ? "" : " vazio"}${ag === "__rev:0" ? " cur" : ""}" data-nb="__rev"><div class="nuc-bh"><span class="chip">Revisão</span><span class="nuc-t">Caderno de Erros</span><span class="hint">${lt ? "≈ " + revMin + " min" : ""}</span></div>${due
      ? `<p class="hint">${revTxt}</p>${lt ? `<div class="row nuc-res"><button type="button" class="btn sm" data-nuc-rev>Abrir a revisão</button><label class="nuc-rk${ag === "__rev:0" ? " agora" : ""}"><input type="checkbox" data-nuc-ps="__rev" data-j="0"${nucPsGet(T, "__rev")[0] ? " checked" : ""}> Revisão feita</label>${nucSelo(ag === "__rev:0")}</div>` : ""}`
      : `<p class="hint">Nada vencido hoje. O Caderno enche sozinho com os erros dos blocos abaixo.</p>`}</li>`;
    const pausa = `<li class="nuc-pz">Pausa de 10 min: levante, água, longe do celular.</li>`;
    let resto = (typeof teoriaBlocoHtml === "function" ? teoriaBlocoHtml(T, s) : "") + s.keys.map((k, i) => (i && nucMin >= 180 ? pausa : "") + nucBloco(k, i, T, s, ag)).join("");   // 19/11/2026: teoria dirigida (mod_teoria.js)
    nucPlanoGuarda(T, s);
    { const hz = nucHerda(T, new Set()), dentro = hz.ks.filter(k => s.keys.includes(k)), hk = dentro.filter(k => !s.done[k]);   // 16/12/2026: aviso do que veio do dia perdido (o que já foi feito hoje sai do aviso)
      if (hk.length){ const dd = [...new Set(hk.map(k => hz.de[k]))], q = dd.length > 1 ? "Nos últimos dias" : nucDias(dd[0], T) === 1 ? "Ontem" : `Em ${br(dd[0])}`;
        const nm = [...new Set(hk.map(k => nucCurto(NUC_POR_K.get(k).disc)))], lista = nm.length > 1 ? nm.slice(0, -1).join(", ") + " e " + nm[nm.length - 1] : nm[0], fora = hz.ks.length - dentro.length;
        resto = `<li class="nuc-herda" role="note">↻ ${q} ficou por fazer: <b>${esc(lista)}</b>. ${hk.length > 1 ? "Abrem" : "Abre"} a Sessão de hoje, sem pular nada.${fora > 0 ? ` ${fora > 1 ? `Os outros ${fora} assuntos entram` : "O outro assunto entra"} na próxima Sessão.` : ""}</li>` + resto; } }
    if (!s.keys.length) resto += `<li class="nuc-b vazio"><p class="hint">A fila acabou por hoje: nenhum assunto novo e nada para reaprender. Faça um simulado no Treino.</p></li>`;
    const fim = !s.keys.length || s.keys.every(k => s.done[k]), mix = nucMixTem(P, s), mok = nucMixOk(T), mag = mix && !(especial && !feitosHoje) && !ag && fim && !mok;
    if (P.mixQ && vistos.length >= 2) resto += `<li class="nuc-b${mix && mok ? " done" : ""}${mag ? " cur" : ""}"${mix ? ` data-nb="__mix"` : ""}><div class="nuc-bh"><span class="chip">Misturadas</span><span class="nuc-t">${P.mixQ} questões de assuntos já vistos</span><span class="hint">≈ ${P.mixMin} min</span></div><p class="hint">Disciplinas diferentes, só do que você já estudou: misturar treina reconhecer a regra, como na prova.</p><div class="row"><button type="button" class="btn sm" data-nuc-mix>${mix && mok ? `Mais ${P.mixQ}` : `Começar as ${P.mixQ}`}</button>${mix ? `<label class="nuc-rk${mag ? " agora" : ""}"><input type="checkbox" data-nuc-ps="__mix" data-j="0"${mok ? " checked" : ""}> Misturadas feitas</label>${nucSelo(mag)}` : ""}</div></li>`;
    const rh = !especial && typeof redHoje === "function" ? redHoje(T) : null;
    if (rh) resto += nucRedLi(rh, !ag && !rh.feito && fim && (!mix || mok));
    if (P.fecho){ const fok = !!nucPsGet(T, "__fecho")[0];
      resto += `<li class="nuc-b${fok ? " done" : ""}" data-nb="__fecho"><div class="nuc-bh"><span class="chip">Fecho</span><span class="nuc-t">De cabeça, sem olhar</span><span class="hint">≈ ${P.fecho} min</span></div><p class="hint">Escreva as 3 regras que você errou hoje. Depois confira. É a última recuperação do dia.</p><label class="nuc-rk"><input type="checkbox" data-nuc-ps="__fecho" data-j="0"${fok ? " checked" : ""}> Fiz o fecho</label></li>`; }
    // 19/11/2026: em dia de simulado ou de prova, o dia é o do calendário; os blocos da Sessão ficam fechados, como "se sobrar tempo"
    // (antes vinham 2 blocos de assunto a mais num sábado de simulado de 5 h, e a decisão ficava com ele)
    if (especial && !feitosHoje) li += `<li class="nuc-b vazio"><details class="nuc-opc"><summary>Se sobrar tempo depois ${dy.cls === "exam" ? "da prova" : "do simulado"}: ${s.keys.length} bloco${s.keys.length === 1 ? "" : "s"} de assunto da Sessão</summary><ol class="nuc-l">${resto}</ol></details></li>`;
    else li += resto;
    const sim = especial && !feitosHoje, enH = volta && !feitosHoje ? "" : nucEnergia === "baixa" ? "Energia baixa: 30 min só hoje, reaprender primeiro." : nucEnergiaAuto && calcEnergiaCircadiana() === "baixa" ? "Cansado? Toque em Baixa: a sessão encurta só hoje." : "";
    const pts = nucPts(), pgPct = pg.tot ? Math.round(pg.vistos / pg.tot * 100) : 0;
    const pgMais = [pg.venc ? `${pg.venc} para reaprender` : "", pg.sup ? `${pg.sup} superado${pg.sup > 1 ? "s" : ""}` : "", feitosHoje ? `hoje: ${feitosHoje} bloco${feitosHoje > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ");
    const h = `<div class="nuc2"><div class="nuc2-main">
      <div class="eyebrow nuc-ey">Sessão de hoje · ${wdOf(T)} ${br(T)}${pa && pa.data >= T ? `<span class="nuc-ey-f"> · faltam ${nucDias(T, pa.data)} dias para ${esc(pa.id)}</span>` : ""}</div>
      ${nucHeroHtml({T, s, P, ag, due, lt, revMin, sim, dy, feitosHoje, sh, rh})}
      <div class="nuc-top">
        <div class="nuc-cfg">
          <div class="nuc-head"><span class="nuc-lbl">Tempo</span><div class="nuc-seg" role="group" aria-label="Tempo de hoje">${NUC_MIN.map(m => `<button type="button" class="btn sm" data-nuc-min="${m}" aria-pressed="${m === nucMin}">${NUC_ROT[m]}</button>`).join("")}</div></div>
          <div class="en-bar" role="group" aria-label="Energia de hoje"${volta && !feitosHoje ? " hidden" : ""}><span class="nuc-lbl">Energia</span><span class="en-seg"><button type="button" data-nuc-en="alta" aria-pressed="${nucEnergia === "alta"}" title="Pico de foco: matérias densas e reincidentes">⚡ Alta</button><button type="button" data-nuc-en="media" aria-pressed="${nucEnergia === "media"}" title="Ritmo estável: reaprender + assunto novo">⚖ Média</button><button type="button" data-nuc-en="baixa" aria-pressed="${nucEnergia === "baixa"}" title="Sessão de 30 min só hoje, reaprender primeiro">🔋 Baixa</button></span></div>
        </div>
        ${enH ? `<p class="hint en-h">${enH}</p>` : ""}
      </div>
      ${volta ? (feitosHoje || nucAvHoje(T).length ? `<p class="nuc-av nuc-volta"><b>Dia de volta cumprido.</b> O dia já conta na constância. Se sobrar energia, escolha mais tempo acima (vale só hoje).</p>`
        : `<p class="nuc-av nuc-volta" data-volta="${br(nucUltAntes(T))} há ${volta} dias"><b>Hoje em 30 min.</b> Revisão curta, 1 bloco e o registro: o dia já conta.</p>`) : ""}
      ${typeof renderMultiEditalBar === "function" ? renderMultiEditalBar(T) : ""}
      ${(pa && pa.id === "TJ-SP Escrevente" && pa.data !== RF.prova) ? `<p class="nuc-av">A data da prova do TJ-SP no cadastro (${br(pa.data)}) não é a do calendário (${br(RF.prova)}). A fila, a reta final e o calendário ainda seguem ${br(RF.prova)}: peça no chat para refazer o plano com a data nova.</p>` : ""}
      ${especial && !sh ? `<p class="nuc-av">Hoje o calendário tem ${dy.cls === "exam" ? "prova" : "simulado"}: ele está logo abaixo e é o estudo do dia. Faça antes a revisão do Caderno, se houver; os blocos de assunto ficam para se sobrar tempo.</p>` : ""}
      ${NUC_DIAS_MIN[T] ? `<p class="nuc-av">Hoje é dia mínimo (${esc(NUC_DIAS_MIN[T])}): a sessão abre com 30 min, revisão curta e 1 bloco, e isso já conta como dia estudado. Se sobrar energia, escolha mais tempo acima; vale só para hoje.</p>` : ""}
      ${rf ? `<div class="nuc-rf"><b>Reta final · fase ${rf} de 3: ${RF_NOME[rf]}</b><span class="hint"> até ${br(rf === 1 ? addDays(RF.af, -1) : rf === 2 ? addDays(RF.vesp, -1) : RF.prova)}</span><p class="hint">${RF_REG[rf]}</p></div>`
        : T < RF.ini && nucDias(T, RF.ini) <= 45 ? `<p class="hint">A reta final começa em ${br(RF.ini)} (faltam ${nucDias(T, RF.ini)} dias). Veja abaixo o que muda.</p>` : ""}
      <div class="nuc-lh"><span class="nuc-lbl">Plano de hoje</span><span class="hint">${ssHora(T) ? ssHr(ssHora(T)) + " · " : ""}${NUC_ROT[nucMin] || ""}${s.keys.length ? ` · ${s.keys.length} bloco${s.keys.length > 1 ? "s" : ""} de assunto` : ""}</span></div>
      <ol class="nuc-l">${li}</ol>
      ${nucAvHtml(T)}
    </div>
    <aside class="nuc2-side" aria-label="Seu desempenho">
      ${nucMisHtml(T)}
      ${nucSemHtml(T)}
      ${nucRetHtml()}
      ${lembraHtml()}
      ${nucInsHtml()}
      <div class="nuc-kpi">
        <div class="nuc-k nuc-pg"><span class="nuc-kl">Edital <button type="button" class="lnk" data-edital>ver todos</button></span><span class="nuc-kv"><b>${pg.vistos} de ${pg.tot}</b> assuntos</span><span class="nuc-pgb"><i style="width:${pgPct}%"></i></span>${pgMais ? `<small>${pgMais}</small>` : `<small>já passaram por você</small>`}</div>
        ${pts ? `<div class="nuc-k"><span class="nuc-kl">Projeção</span><span class="nuc-kv"><b>${pts.est} de ${pts.tot}</b> pts</span>${v5Cel() ? dgHtml() : ""}${corteHtml() || `<span class="nuc-pgb"><i style="width:${pts.pct}%"></i></span><small>${pts.pct}% com o que você já lançou</small>`}</div>` : ""}
      </div>
      ${ssCardHtml(T)}
      ${nucDatasHtml(T)}
      ${typeof teoriaPainelHtml === "function" ? teoriaPainelHtml(T) : ""}
      <details class="nuc-d nuc-mais"><summary>Ritmo, pontos em risco, mapa e reta final</summary>
        <p class="hint">${esc(pg.prev)}</p>
        ${rf < 3 ? `<p class="hint">${esc(nucRlmTexto(T, s))}</p>` : ""}${rf < 3 && dirTexto() ? `<p class="hint">${esc(dirTexto())}</p>` : ""}
        ${typeof nucRadarFechamentoHtml === "function" ? nucRadarFechamentoHtml(T) : ""}
        ${typeof nucPontosEmbutidoHtml === "function" ? nucPontosEmbutidoHtml() : ""}
        <details class="nuc-d"><summary>Mapa por disciplina</summary><p class="hint">Barra: assuntos já vistos. Percentual: acerto na última vez de cada um. A ordem é a do peso na prova (questões da Vunesp de 2025, fonte em cada bloco do calendário).</p>${nucMapaHtml()}</details>
        <details class="nuc-d"><summary>Por que a sessão é montada assim</summary>${NUC_PQ.map(p => `<p><b>${p[0]}.</b> ${p[1]} <a href="${p[2]}" target="_blank" rel="noopener">${p[3]}</a></p>`).join("")}<p class="hint">Limite honesto: esses estudos medem retenção em aulas e laboratório, não aprovação em concurso. O que eles garantem é que o tempo sentado rende mais; o tempo sentado continua sendo com você.</p><p><button type="button" class="btn sm" data-metodo="funciona">Todas as técnicas, com o estudo de cada uma</button></p></details>
        ${RF_DET()}
      </details>
      ${(() => { const {u, n, lembra} = nucBkInfo(T); return lembra ? `<p class="hint nuc-bk">${u ? `Último backup há ${n} dias.` : "Você ainda não baixou um backup neste aparelho."} <button type="button" class="lnk" data-nuc-bk>Baixar agora</button> (1 arquivo, guarda tudo).</p>` : ""; })()}
      <div class="row nuc-ft">${(() => { const {u, n, lembra} = nucBkInfo(T); return lembra ? "" : `<button type="button" class="lnk" data-nuc-bk title="Baixar ou restaurar o backup da Central">💾 Backup${u ? ` · último ${n === 0 ? "hoje" : n === 1 ? "ontem" : "há " + n + " dias"}` : ""}</button>`; })()}<button type="button" class="lnk" data-nuc-ess title="${nucEss() ? "Mostrar missões, insígnias e nível de XP" : "Esconder missões, insígnias e nível de XP"}">${nucEss() ? "Mostrar missões e XP" : "Modo essencial"}</button><button type="button" class="lnk" data-nuc-cal>${cal ? (especial && !sh ? "" : "Esconder o calendário") : "Ver o calendário (simulados, redação, avisos)"}</button><span class="hint">${db ? (nucLoaded ? "Salvo na sua conta." : "Carregando…") : "Sem conexão: o que você registrar agora não fica salvo."}</span></div>
    </aside></div>`;
    setH(el, h);
    nucIrAtualiza(!nucSimHero ? ag : sh.rot === "Feito" ? "" : "__sd:" + (/^Correção/.test(sh.tit) ? "1" : "0"));   // 09/12/2026: em dia de simulado, o botão flutuante leva ao simulado
  }
  // 08/12/2026: botão flutuante "Agora" (canto inferior esquerdo): quem volta do QConcursos acha o passo atual com 1 toque.
  // Some quando o passo já está na tela, fora da aba Hoje e quando a sessão acabou.
  let nucIrObs = null;
  function nucIrAtualiza(ag){
    let b = $("nuc-ir");
    if (!b){
      b = document.createElement("button"); b.type = "button"; b.id = "nuc-ir"; b.className = "nuc-ir"; b.hidden = true; document.body.appendChild(b);
      b.addEventListener("click", () => { const t = document.querySelector("#h-nuc .nuc-hero"); if (t) t.scrollIntoView({block:"start"}); });   // 09/12/2026: leva ao painel do dia (botão da ação + registro)   // salto direto: rolagem suave longa no celular parava no meio
    }
    if (nucIrObs){ nucIrObs.disconnect(); nucIrObs = null; }
    const view = $("view-hoje"), alvo = document.querySelector("#h-nuc .nuc-hero");
    if (!ag || !alvo || !view || view.hidden || alvo.closest("details:not([open])") || typeof IntersectionObserver !== "function"){ b.hidden = true; return; }
    const i = ag.lastIndexOf(":"), k = ag.slice(0, i), j = ag.slice(i + 1), x = NUC_POR_K.get(k);
    const nome = x && x.a ? (x.a.length > 24 ? x.a.slice(0, 23) + "…" : x.a) : "";
    const txt = k === "__sd" ? (j === "0" ? "simulado do dia" : "correção do simulado") : k === "__rev" ? "revisão do Caderno" : j === "f" ? "registrar o bloco" : j === "0" ? "questões" + (nome ? " de " + nome : "") : j === "1" ? "corrigir no Caderno" : "ler só o que errou";
    // v724: o cartão “Agora” da Central 5 também conta. Com ele na tela, o flutuante repetia o mesmo botão e ficava por cima dele no celular
    const vis = new Set(), ag5 = $("h-agora");
    nucIrObs = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target));
      b.hidden = vis.size > 0 || $("view-hoje").hidden;
      b.textContent = "▶ Agora: " + txt;
    });
    nucIrObs.observe(alvo); if (ag5) nucIrObs.observe(ag5);
  }
  (function(){
    const el = $("h-nuc"); if (!el) return;
    el.addEventListener("click", e => {
      const fe = e.target.closest(".nuc-b.fech");
      if (fe && !e.target.closest("a,input,label,.inter-badge")){ const ab = fe.querySelector("[data-nuc-abre]"); if (ab){ nucAbre.add(ab.dataset.nucAbre); ab.remove(); } fe.classList.remove("fech"); return; }
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.nucAvd){ const f = b.closest("form"); f.elements.d.value = b.dataset.nucAvd; lsSet("nuc-av-d", b.dataset.nucAvd);
        f.querySelectorAll("[data-nuc-avd]").forEach(c => { const on = c === b; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
        if (!f.elements.n.value) f.elements.n.focus({preventScroll:true}); return; }
      if (b.dataset.nucAvx != null){ nucAvApagar(+b.dataset.nucAvx); return; }
      if (b.dataset.nucFoco){
        if (!nucPronto()) return;
        if (b.dataset.nucFoco === "-"){ const u = nucFocoUlt; if (u && nucFocoAdd(-u.min, false, u.fonte)) toast(`Desfeito: −${u.min} min.`); return; }
        const v = +b.dataset.nucFoco; if (nucFocoAdd(v, true)) toast(`+${v} min de foco. Hoje: ${nucFmtH(+(nuc.ses[today()] || {}).foco || 0)}.`); return; }
      if (b.dataset.nucMin){
        nucMin = +b.dataset.nucMin;
        if (NUC_DIAS_MIN[today()] || nucVoltaHoje() || nucMinSemana(today())) lsSet("nuc-min-dia", today() + "|" + nucMin);   // 08/12/2026: no dia de volta, também só hoje   // 28/11/2026: em dia mínimo, a escolha vale só hoje
        else { lsSet("nuc-min", String(nucMin)); lsSet("nuc-min-dia", ""); }
        nucCache = null; renderHoje(); return;
      }
      if (b.dataset.nucEn){
        nucEnergia = b.dataset.nucEn; nucEnergiaAuto = false; lsSet("cad-nuc-energia", nucEnergia); lsSet("cad-nuc-energia-dia", today());
        if (nucEnergia === "baixa" && nucMin > 30){ nucMin = 30; lsSet("nuc-min-dia", today() + "|30"); }
        else if (nucEnergia !== "baixa" && nucMinDia() && !NUC_DIAS_MIN[today()]){ lsSet("nuc-min-dia", ""); nucMin = nucMinPadrao(today()); }
        nucCache = null; renderHoje(); return;
      }
      if (b.dataset.nucFeito){ const [k, j] = nucKAg(b.dataset.nucFeito); if (k){ nucPsSet(today(), k, +j, true); renderHoje(); } return; }
      if (b.dataset.nucVai){
        const k = b.dataset.nucVai, t = k === "__cal" ? (nucSimHero ? el.querySelector(".nuc-hero") : document.querySelector("#view-hoje > .grid")) : el.querySelector(`[data-nb="${CSS.escape(k)}"]`);
        if (t && t.classList.contains("fech")){ nucAbre.add(k); t.classList.remove("fech"); }
        if (t) t.scrollIntoView({block:"start"}); return;
      }

      if (b.hasAttribute("data-nuc-autopilot")){ if (typeof acionarPilotoAutomatico === "function") acionarPilotoAutomatico(); return; }
      if (b.hasAttribute("data-nuc-rev")){ setTab("caderno"); window.scrollTo({top:0}); return; }
      if (b.hasAttribute("data-nuc-mix")){
        // 22/12 (60ª rodada): 1 toque já abre as questões misturadas (antes só levava ao Treino)
        const n = nucPlano(today()).mixQ || 10; setTab("gerador"); window.scrollTo({top:0}); const g = document.querySelector('#g-atalhos [data-gat="mix"]');
        if (g){ G.mixN = n; g.click(); }
        return;
      }
      if (b.dataset.nucAdderr){
        const x = NUC_POR_K.get(b.dataset.nucAdderr);
        setTab("caderno");
        $("export-panel").hidden = true; $("add-form").reset();
        $("add-panel").hidden = false;
        if (x){
          $("f-concurso").value = x.c || alvo();
          $("f-disciplina").value = x.disc;
          $("f-assunto").value = x.a;
        }
        // 09/12/2026 (Registrar erro 2.0): modo Sessão: vários erros seguidos e "Terminei" volta ao painel do dia
        if (typeof addSesIniciar === "function") addSesIniciar(b.dataset.nucAdderr, x);
        $("add-panel").scrollIntoView({block:"start"});
        if (!matchMedia("(pointer:coarse)").matches) $("f-regra").focus({preventScroll:true});
        toast("Print da questão (ou Ctrl+V), ou toque nas letras e escreva a regra.");
        return;
      }
      if (b.dataset.nucFlashDisc){
        if (typeof abrirFlash === "function") abrirFlash({disc: b.dataset.nucFlashDisc});
        return;
      }
      if (b.hasAttribute("data-nuc-ess")){ lsSet("nuc-ess", nucEss() ? "0" : "1"); renderHoje(); return; }
      if (b.hasAttribute("data-nuc-cal")){ nucCal = !nucCal; lsSet("nuc-cal", nucCal ? "1" : "0"); renderHoje(); return; }
      if (b.dataset.nucTr){ const x = NUC_POR_K.get(b.dataset.nucTr); if (x) treinaBloco(x); return; }
      // 09/12/2026 (Ficha 2.0): a ficha abre por cima da aba Hoje (antes trocava para Fichas e, ao fechar, ele ficava perdido lá);
      // vinda do passo "ler só o erro" (data-nuc-k), ela traz o botão "Li: próximo passo"
      if (b.dataset.nucFx){ abrirFicha(b.dataset.nucFx, null, b.dataset.nucK ? {ses:b.dataset.nucK} : null); return; }
      if (b.dataset.nucSkip){ nucTrocar(b.dataset.nucSkip); return; }
      if (b.dataset.nucUndo){ nucDesfazer(b.dataset.nucUndo); return; }
    });
    el.addEventListener("change", e => {
      const c = e.target.closest("input[data-nuc-ps]"); if (!c) return;
      nucPsSet(today(), c.dataset.nucPs, +c.dataset.j, c.checked); renderHoje();
      const nx = el.querySelector(".nuc-ag"); if (nx && c.checked) try { nx.scrollIntoView({block:"nearest", behavior:"smooth"}); } catch(_){}
    });
    el.addEventListener("submit", e => {
      const fa = e.target.closest("form[data-nuc-avf]");
      if (fa){ e.preventDefault(); const n = fa.elements.n.value === "" ? NaN : +fa.elements.n.value, ok = fa.elements.ok.value === "" ? 0 : +fa.elements.ok.value, er = fa.querySelector(".nuc-e");
        if (!Number.isInteger(n) || n < 1 || n > 300){ er.textContent = "Diga quantas questões fez."; return; }
        if (!Number.isInteger(ok) || ok < 0 || ok > n){ er.textContent = "Os acertos não podem passar das feitas."; return; }
        nucAvRegistrar(fa.elements.d.value, n, ok); return; }
      const f = e.target.closest("form[data-nuc-f],form[data-nuc-hf]"); if (!f) return; e.preventDefault();
      const n = f.elements.n.value === "" ? NaN : +f.elements.n.value, ok = f.elements.ok.value === "" ? 0 : +f.elements.ok.value, er = f.querySelector(".nuc-e");
      if (!Number.isInteger(n) || n < 0 || n > 200){ er.textContent = "Diga quantas questões fez (0 se só leu)."; return; }
      if (!Number.isInteger(ok) || ok < 0 || ok > n){ er.textContent = "Os acertos não podem passar das feitas."; return; }
      nucRegistrar(f.dataset.nucF || f.dataset.nucHf, n, ok, f.dataset.nucD);
    });
  })();
