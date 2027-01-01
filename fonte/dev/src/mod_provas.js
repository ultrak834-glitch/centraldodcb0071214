  // ---------- aba Provas: o cadastro que move o resto do ambiente ----------
  // Cada prova tem um documento em "concursos/<slug>": para as provas do provas.json, só os campos de
  // CAMPOS_EDITAVEIS (situação, data, horário, observação, inscrição paga); para as cadastradas aqui, a prova inteira.
  // Mudou o cadastro: montarProvas() refaz EDITAL, CONC etc., e o plano, a fila, os pontos e o Treino seguem a nova prova da vez.
  const fmtDataL = s => s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : "";
  const WDN = ["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
  const wdLong = s => WDN[new Date(s + "T12:00:00-03:00").getUTCDay()];
  let pvConfirma = "", pvData = "", pvAberto = false, pvPrevia = null;
  const PV_COR = ["var(--bar)","var(--amber)","var(--green)","var(--red)","var(--muted)","var(--primary)"];

  let alvoAntes = alvo();
  function aplicarProvas(){
    montarProvas();
    const a = alvo();
    if (!CONC[G.conc] || !noPlano(G.conc) || (G.conc === alvoAntes && a !== alvoAntes)) G.conc = a;   // o Treino acompanha a prova da vez
    alvoAntes = a;
    refreshAjuste(); renderTopo(); render(); renderProvas(); renderInscricao();
    if (!$("view-gerador").hidden) renderPicker();
  }
  async function salvarProva(doc, patch, msg){
    if (!db){ toast("Sem conexão com o banco: a mudança não fica salva."); return false; }
    if (readOnly){ toast("Você pode ver este ambiente, mas não editar."); return false; }
    const antes = provasDb[doc];
    const novo = Object.assign({}, antes || {}, patch, {atualizado:new Date().toISOString()});
    provasDb = Object.assign({}, provasDb, {[doc]:novo}); aplicarProvas();
    try { await db.collection("concursos").doc(doc).set(novo); if (msg) toast(msg); return true; }
    catch(e){ provasDb = Object.assign({}, provasDb, {[doc]:antes}); if (!antes) delete provasDb[doc]; aplicarProvas(); handleWriteError(e); return false; }
  }
  async function apagarProva(doc){
    if (!db || readOnly) return;
    const antes = provasDb[doc]; const n = Object.assign({}, provasDb); delete n[doc]; provasDb = n; aplicarProvas();
    try { await db.collection("concursos").doc(doc).delete(); toast("Prova excluída do cadastro."); }
    catch(e){ provasDb = Object.assign({}, provasDb, {[doc]:antes}); aplicarProvas(); handleWriteError(e); }
  }

  // ---------- lembrete de inscrição (aba Hoje e cartão da prova) ----------
  // 27/10/2026: ele paga cada inscrição na véspera do limite (campo "lembrar"). Antes da véspera desse dia
  // o aviso fica só no cartão da aba Provas; a partir dela, aparece também no alto da aba Hoje.
  function inscricaoPendente(p){
    if (!p || !(p.status === "ativa" || (p.status === "arquivada" && p.faz_prova)) || !p.inscricao || p.inscricao_paga) return null;   // 19/11/2026: prova arquivada que ele vai fazer também lembra a inscrição
    const lim = p.inscricao.boleto || p.inscricao.ate, t = today(), lb = p.inscricao.lembrar || "";
    if (p.status === "arquivada" && t > lim) return null;
    return {p, vencida: t > lim, d: diffDays(t, p.inscricao.ate), lb, cedo: !!lb && t < addDays(lb, -1)};
  }
  // 09/12/2026 (Avisos 2.0, pedido dele: "quero ver a diferença"): no alto da aba Hoje, cada inscrição vira uma linha
  // (prova · prazo · Já paguei); o texto do edital abre num toque. Antes eram 2 cartões de 190 px e o botão do painel do dia
  // ficava abaixo da dobra no celular.
  function inscricaoLinha(x){
    const p = x.p, t = today(), i = p.inscricao || {}, urg = x.vencida || x.d <= 1;
    const quando = x.vencida ? "o prazo passou" : x.d > 1 ? `inscrição até ${br(i.ate)} · faltam ${x.d} dias` : x.d === 1 ? "inscrição termina amanhã" : x.d === 0 ? "inscrição termina hoje" : `só o boleto vale, até ${br(i.boleto)}`;
    const bol = !x.vencida && x.d >= 0 && x.d <= 1 && i.boleto && i.boleto !== i.ate ? ` · boleto até ${br(i.boleto)}` : "";
    const lb = x.lb && !x.vencida ? (t < x.lb ? ` Combinado: pagar em ${br(x.lb)}.` : t === x.lb ? " Hoje é o dia combinado de pagar." : "") : "";
    return `<div class="insc2${x.vencida ? " venc" : urg ? " urg" : ""}"><details><summary><span class="i2-t"><b>${esc(p.id)}</b><span>${quando}${bol}</span></span><span class="i2-ab" aria-hidden="true"></span></summary>
      <p>${esc(x.vencida ? "Se você não pagou, arquive a prova na aba Provas para ela sair do plano." : i.txt || "")}${esc(lb)}</p><button type="button" class="lnk" data-pv-ir>Ver na aba Provas</button></details>
      ${readOnly || !db ? "" : `<button type="button" class="btn sm${urg ? " primary" : ""}" data-pv-pago="${esc(p.doc)}">Já paguei</button>`}</div>`;
  }
  function inscricaoHtml(x, onde){
    if (onde === "hoje") return inscricaoLinha(x);
    const p = x.p, t = today(), quando = (x.vencida ? "o prazo passou" : x.d > 1 ? `faltam ${x.d} dias` : x.d === 1 ? "o prazo termina amanhã" : x.d === 0 ? "o prazo termina hoje" : "só o boleto ainda vale")
      + (x.lb && !x.vencida ? (t < x.lb ? ` · pagar em ${br(x.lb)}` : t === x.lb ? " · hoje é o dia de pagar" : " · o dia combinado já passou") : "");
    return `<div class="insc${x.vencida ? " venc" : ""}"><div><b>Inscrição ${esc(p.id)}: ${quando}</b><span>${esc(x.vencida ? "Se você não pagou, arquive a prova na aba Provas para ela sair do plano." : p.inscricao.txt || "")}</span></div>
      <div class="row">${readOnly || !db ? "" : `<button type="button" class="btn sm primary" data-pv-pago="${esc(p.doc)}">Já paguei</button>`}${onde === "hoje" ? `<button type="button" class="btn sm ghost" data-pv-ir>Ver na aba Provas</button>` : ""}</div></div>`;
  }
  function renderInscricao(){
    const el = $("h-insc"); if (!el) return;
    // 19/11/2026 (revisão completa): na aba Hoje, o aviso de prazo vencido fica só 7 dias (antes ficava até a prova, até no dia dela)
    const xs = PROVS.filter(p => p.status === "ativa" || (p.status === "arquivada" && p.faz_prova)).map(inscricaoPendente).filter(x => x && !x.cedo && !(x.vencida && diffDays(x.p.inscricao.boleto || x.p.inscricao.ate, today()) > 7));
    el.hidden = !xs.length;
    setH(el, xs.map(x => inscricaoHtml(x, "hoje")).join(""));
  }

  // ---------- cartões ----------
  function pontosDe(p){
    return Object.keys(p.edital).map(d => ({d, q:p.edital[d], pts:p.edital[d] * pesoQ(p.id, d)})).sort((a, b) => b.pts - a.pts);
  }
  function fatosDe(p){
    if (Array.isArray(p.fatos) && p.fatos.length) return p.fatos;
    const q = p.questoes || Object.values(p.edital).reduce((s, x) => s + x, 0);
    return [["Prova", `${wdLong(p.data)}, ${fmtDataL(p.data)}${p.hora ? ", " + p.hora : ""}`], ["Questões", `${q}, com ${p.alts || 5} alternativas`]].concat(p.minutos ? [["Tempo", `${fmtT(p.minutos)} (${num1(p.minutos / q).replace(",0", "")} min por questão)`]] : []);
  }
  function acoesDe(p){
    if (readOnly || !db) return "";
    const b = (acao, txt, cls) => {
      const k = p.doc + "|" + acao, conf = pvConfirma === k;
      return `<button type="button" class="btn sm ${conf ? "danger" : cls || ""}" data-pv="${esc(acao)}" data-doc="${esc(p.doc)}">${conf ? "Confirmar: " + txt.toLowerCase() : txt}</button>`;
    };
    const out = [];
    if (p.status === "ativa") out.push(b("feita", "Já fiz a prova"), b("data", "Mudar data"), b("arquivar", "Arquivar", "ghost"));
    else if (p.status === "aguardando") out.push(b("encerrar", "Encerrar"), b("ativa", "Voltar a estudar", "ghost"), b("arquivar", "Arquivar", "ghost"));
    else if (p.status === "encerrada") out.push(b("ativa", "Reabrir", "ghost"), b("arquivar", "Arquivar", "ghost"));
    else out.push(b("ativa", "Voltar ao plano"));
    if (p.custom) out.push(b("excluir", "Excluir", "ghost"));
    return `<div class="row pv-acts">${out.join("")}</div>` + (pvData === p.doc ? `<form class="pv-dt" data-doc="${esc(p.doc)}"><label class="field">Nova data<input type="date" name="data" value="${esc(p.data)}" required></label><label class="field">Horário ou duração<input name="hora" value="${esc(p.hora || "")}" placeholder="ex.: 13h às 17h"></label><div class="row"><button class="btn sm primary" type="submit">Salvar data</button><button class="btn sm ghost" type="button" data-pv="data-x" data-doc="${esc(p.doc)}">Cancelar</button></div></form>` : "");
  }
  function cartao(p){
    const a = alvo(), vez = p.id === a && p.status === "ativa", d = diffDays(today(), p.data), pts = pontosDe(p), tot = pts.reduce((s, x) => s + x.pts, 0);
    const insc = inscricaoPendente(p);
    const sit = p.presencial && today() <= p.data ? "simulado presencial (sem horas desviadas do TJ-SP)" : p.status === "ativa" ? (vez ? "prova da vez" : pausada(p) ? `pausada até ${br(addDays(p.estudo_desde, -1))}` : "na fila") : (SITUACOES[p.status] || p.status).toLowerCase();
    const grande = p.status === "ativa" ? (d > 0 ? `${d}<small>${d === 1 ? "dia" : "dias"} · ${esc(wdLong(p.data))}, ${esc(fmtDataL(p.data))}</small>` : d === 0 ? "hoje" : `passou<small>${esc(fmtDataL(p.data))} · marque como feita</small>`)
      : `${esc(fmtDataL(p.data))}<small>${esc(sit)}</small>`;
    const erros = items.filter(i => i.concurso === p.id).length, eq = vez ? items.filter(i => i.concurso !== p.id && naVez(i)).length : 0;
    // 09/12/2026 (Provas 2.0): o cartão da vez mostra o que decide a prova (data, inscrição, regras, pesos, links) e guarda notas e histórico numa gaveta;
    // fora da vez (pausada, na fila, simulado presencial, arquivada) fica só o essencial, com o resto em "Detalhes".
    const notas = `${p.nota ? `<p class="pv-nota">${esc(p.nota)}</p>` : ""}${p.motivo ? `<p class="pv-nota">${esc(p.motivo)}</p>` : ""}`;
    const fatos = `<dl class="pv-fatos">${fatosDe(p).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`;
    const pesos = tot ? `<div class="pv-pesos" role="img" aria-label="Distribuição dos ${tot} pontos">${pts.map((x, i) => `<span data-disc="${esc(x.d)}" style="width:${x.pts / tot * 100}%;background:var(--dc, ${PV_COR[i % PV_COR.length]})"></span>`).join("")}</div>
      <div class="pv-leg">${pts.map((x, i) => `<span data-disc="${esc(x.d)}"><i style="background:var(--dc, ${PV_COR[i % PV_COR.length]})"></i>${esc(x.d)} <b>${x.q}</b>${pesoQ(p.id, x.d) > 1 ? ` × ${pesoQ(p.id, x.d)}` : ""}</span>`).join("")}</div>` : "";
    const taf = p.taf ? `<details class="pv-taf"><summary>Teste físico</summary><p>${esc(p.taf)}</p></details>` : "";
    const links = (p.links || []).length || p.kit ? `<div class="pv-links">${(p.links || []).map(([t, h]) => `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join("")}${p.kit && !(p.links || []).some(l => l[1] === p.kit) ? `<a href="${esc(p.kit)}" target="_blank" rel="noopener">Prompts do NotebookLM ↗</a>` : ""}</div>` : "";
    const errosP = `<p class="hint" style="margin:0">${erros ? `${erros} erro${erros > 1 ? "s" : ""} registrado${erros > 1 ? "s" : ""} nesta prova` : "Nenhum erro registrado nesta prova ainda"}${eq ? ` · ${eq} erro${eq > 1 ? "s" : ""} de outras provas valem aqui pela disciplina equivalente` : ""}${p.edital_ref ? " · " + esc(p.edital_ref) : ""}</p>`;
    const corpo = vez ? `${fatos}${pesos}${taf}${links ? `<details class="pv-mais"><summary>Edital, provas e cadernos (${(links.match(/<a /g) || []).length} links)</summary>${links}</details>` : ""}${errosP}${notas ? `<details class="pv-mais"><summary>Notas e histórico desta prova</summary>${notas}</details>` : ""}`
      : `<details class="pv-mais"><summary>Detalhes: regras, pesos e links</summary>${notas}${fatos}${pesos}${taf}${links}${errosP}</details>`;
    return `<article class="pv${vez ? " vez" : " mini"}${p.status === "ativa" ? "" : " fora"}" id="pv-${esc(p.doc)}">
      <div class="panel-head"><div><div class="eyebrow">${esc(p.banca)}${p.cargo ? " · " + esc(p.cargo) : ""}</div><h3>${esc(p.id)}</h3></div><span class="chip ${vez ? "today" : p.status === "ativa" ? "" : "done"}">${esc(sit)}</span></div>
      <div class="pv-falta">${grande}</div>
      ${insc ? inscricaoHtml(insc, "card") : ""}
      ${corpo}
      ${p.dia && /^(ativa|aguardando)$/.test(p.status) ? `<button type="button" class="btn" data-diaprova="">Dia da prova e depois</button>` : ""}
      ${acoesDe(p)}
    </article>`;
  }
  function linhaTempo(){
    const t = today(), fora = PROVS.filter(p => p.status !== "arquivada");
    if (!fora.length) return `<div class="hint">Nenhuma prova no plano.</div>`;
    return `<ol class="pv-tl">${fora.map(p => { const d = diffDays(t, p.data); return `<li class="${p.id === alvo() && p.status === "ativa" ? "vez" : d < 0 ? "past" : ""}"><span class="pd">${esc(fmtDataL(p.data).slice(0, 5))}</span><span class="pn">${esc(p.id)} <small>${esc(p.banca)}</small></span><span class="pp">${p.status === "ativa" ? (d > 0 ? `${d} d` : d === 0 ? "hoje" : "passou") : esc((SITUACOES[p.status] || "").toLowerCase())}</span></li>`; }).join("")}</ol>`;
  }

  // ---------- cadastro de prova nova ----------
  // Disciplinas, uma por linha: "Língua Portuguesa; 10; 2" (nome; questões; pontos por questão, opcional).
  // Assuntos, uma linha por disciplina: "Língua Portuguesa: crase; pontuação; concordância".
  function lerCadastro(f){
    const v = n => (f.elements[n].value || "").trim(), erros = [], edital = {}, peso = {}, disc = {};
    const nome = v("nome").replace(/\s+/g, " "), banca = v("banca").replace(/\s+/g, " ").toUpperCase(), data = v("data");
    if (!nome) erros.push("Dê um nome à prova.");
    else if (PROVS.some(p => p.id.toLowerCase() === nome.toLowerCase()) || provasDb[slugProva(nome)]) erros.push("Já existe uma prova com esse nome.");
    if (!banca) erros.push("Informe a banca.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) erros.push("Informe a data da prova.");
    else if (data < today()) erros.push("A data da prova já passou.");
    v("disc").split(/\n+/).map(l => l.trim()).filter(Boolean).forEach(l => {
      const [n, q, p] = l.split(/[;|\t]/).map(x => (x || "").trim());
      const qq = parseInt(q, 10), pp = parseFloat(String(p || "").replace(",", "."));
      if (!n || !(qq > 0)) { erros.push(`Linha sem questões: “${l}”. Use: disciplina; questões; pontos por questão.`); return; }
      edital[n] = (edital[n] || 0) + qq; if (pp > 0 && pp !== 1) peso[n] = pp; disc[n] = disc[n] || [];
    });
    if (!Object.keys(edital).length && !erros.some(e => e.startsWith("Linha"))) erros.push("Liste pelo menos uma disciplina com o número de questões.");
    v("assuntos").split(/\n+/).map(l => l.trim()).filter(Boolean).forEach(l => {
      const i = l.indexOf(":"); if (i < 1) return;
      const n = l.slice(0, i).trim(), alvoD = Object.keys(edital).find(d => d.toLowerCase() === n.toLowerCase());
      if (!alvoD) { erros.push(`Assuntos de “${n}”: essa disciplina não está na lista.`); return; }
      disc[alvoD] = disc[alvoD].concat(l.slice(i + 1).split(";").map(x => x.trim()).filter(Boolean));
    });
    const minutos = parseInt(v("min"), 10) || 0, alts = parseInt(v("alts"), 10) || 5;
    return {erros, doc: slugProva(nome), prova: {nome, banca, cargo:v("cargo"), orgao:"", data, hora:v("hora"), minutos, alts, edital, peso, disc,
      nota:v("nota"), status:"ativa", inicio:today(), criado_em:today()}};
  }
  function previaHtml(r){
    if (!r) return "";
    if (r.erros.length) return `<div class="notice">${r.erros.map(esc).join("<br>")}</div>`;
    const p = normalizarProva(r.prova, r.doc), pts = pontosDe(p), tot = pts.reduce((s, x) => s + x.pts, 0);
    const absor = Object.entries(p.abs).filter(([, f]) => f.length).map(([d]) => d);
    const fim = PLANX.length ? PLANX[PLANX.length - 1].d : today();
    return `<div class="box"><b>${esc(p.id)} · ${esc(p.banca)} · ${esc(fmtDataL(p.data))}</b>
      <span class="hint">${Object.keys(p.edital).length} disciplinas · ${p.questoes} questões · ${tot} pontos. ${absor.length ? `Erros de Penal, Processo Penal e Constitucional de outras provas contam em ${esc(absor.join(", "))}.` : ""} ${fim >= p.data ? "O plano pronto da prova anterior vai até depois desta data: o ciclo automático desta prova não entra no plano." : "O plano do dia ganha um ciclo de estudos automático para esta prova."}</span></div>`;
  }

  function renderProvas(){
    const v = $("view-provas"); if (!v || v.hidden) return;
    const a = provaDe(alvo()), ordem = {ativa:1, aguardando:2, encerrada:3};
    const ativ = PROVS.filter(p => p.status !== "arquivada").sort((x, y) => (x === a ? 0 : ordem[x.status] || 4) - (y === a ? 0 : ordem[y.status] || 4) || x.data.localeCompare(y.data));
    const arq = PROVS.filter(p => p.status === "arquivada");
    setH($("pv-tl"), linhaTempo());
    $("pv-sub").textContent = a ? (a.status === "ativa" ? `Prova da vez: ${a.id}. O plano, a fila do Caderno, os pontos em risco e o Treino seguem esta prova.` : "Nenhuma prova em estudo: cadastre a próxima abaixo.") : "Nenhuma prova cadastrada.";
    // 09/12/2026 (Provas 2.0): a da vez numa coluna larga; as outras, compactas, ao lado (no PC) ou embaixo (no celular)
    const vezP = ativ.filter(p => a && p === a && p.status === "ativa"), outras = ativ.filter(p => !vezP.includes(p));
    setH($("pv-cards"), ativ.length ? (vezP.length ? `<div class="pv-col pv-col-vez">${vezP.map(cartao).join("")}</div>` : "")
      + (outras.length ? `<div class="pv-col pv-col-outras">${vezP.length ? `<div class="pv-col-h">Outras provas <span class="hint">${outras.length} · em pausa, na fila ou como simulado</span></div>` : ""}${outras.map(cartao).join("")}</div>` : "")
      : `<div class="empty"><strong>Sem provas no plano</strong>Cadastre a próxima abaixo.</div>`);
    $("pv-arq-n").textContent = arq.length ? `${arq.length} prova${arq.length > 1 ? "s" : ""} · toque para ver` : "vazio";
    setH($("pv-arq"), arq.length ? arq.map(cartao).join("") : `<div class="hint">Nenhuma prova arquivada.</div>`);
    { const cd = $("pv-cmd-det"); if (cd && !cd._lk){ cd._lk = 1; cd.open = lsGet("fx-cmd") === "1"; } }
    $("pv-form").hidden = !pvAberto; $("pv-form-off").hidden = pvAberto; $("pv-novo").hidden = pvAberto || readOnly || !db;
    setH($("pv-previa"), previaHtml(pvPrevia));
  }

  const CMDS = [
    ["/checkin", "3 perguntas de Certo ou Errado sobre o que você estudou no dia anterior", "Aqui: cartão Check-in, no alto da aba Hoje"],
    ["/socorro [tópico]", "Analogia simples, depois a linguagem da prova e uma questão aplicada", "Aqui: Treino → Socorro"],
    ["/cadernodeerros [questão]", "Por que a pegadinha pegou, o artigo exato e um alerta mental", "Aqui: Registrar erro (cole o print)"],
    ["/simuladinho [matéria]", "10 questões bate-pronto só dos temas de maior incidência", "Aqui: Treino → Bate-pronto"],
    ["/resumo [tema]", "Resumo em tópicos, com as exceções e tabela comparando conceitos parecidos", ""],
    ["/questoes [tema] [quantidade]", "Questões inéditas no nível da banca, com gabarito comentado no fim", ""],
    ["/mnemonico [assunto]", "Mnemônicos e acrônimos para listas, prazos e competências", ""],
    ["/leiseca [artigo ou lei]", "O artigo com as palavras perigosas destacadas e a explicação em uma frase", ""],
    ["/discursiva [tema]", "Correção rigorosa da sua redação, com nota e melhorias no texto", ""],
    ["/pomodoro", "Uma frase de motivação e a meta de revisão dos próximos 25 minutos", ""]
  ];
  (function(){
    const el = $("pv-cmds"); if (!el) return;
    el.innerHTML = CMDS.map(([c, o, onde]) => `<div class="cmd"><code>${esc(c)}</code><span class="oq">${esc(o)}${onde ? `<small>${esc(onde)}</small>` : ""}</span><button class="btn sm" type="button" data-cmd="${esc(c.split(" ")[0])}">Copiar</button></div>`).join("");
  })();

  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const ds = b.dataset;
    if (ds.pvPago){ salvarProva(ds.pvPago, {inscricao_paga:true}, "Inscrição marcada como paga."); return; }
    if (b.hasAttribute("data-pv-ir")){ setTab("provas"); return; }
    if (ds.cmd){
      const txt = ds.cmd + " ";
      try { navigator.clipboard.writeText(txt).then(() => toast("Copiado: cole no chat do projeto"), () => toast("Não deu para copiar: digite " + ds.cmd)); } catch(err){ toast("Não deu para copiar: digite " + ds.cmd); }
      return;
    }
    if (b.id === "pv-novo"){ pvAberto = true; pvPrevia = null; renderProvas(); setTimeout(() => { const f = $("pv-form"); f.scrollIntoView({behavior:"smooth", block:"start"}); f.elements.nome.focus(); }, 30); return; }
    if (b.id === "pv-cancel"){ pvAberto = false; pvPrevia = null; $("pv-form").reset(); renderProvas(); return; }
    if (b.id === "pv-ver"){ pvPrevia = lerCadastro($("pv-form")); renderProvas(); return; }
    if (!ds.pv) return;
    const doc = ds.doc, p = PROVS.find(x => x.doc === doc); if (!p) return;
    const k = doc + "|" + ds.pv, perigo = ["arquivar","excluir","encerrar","feita"].includes(ds.pv);
    if (ds.pv === "data"){ pvData = doc; pvConfirma = ""; renderProvas(); return; }
    if (ds.pv === "data-x"){ pvData = ""; renderProvas(); return; }
    if (perigo && pvConfirma !== k){ pvConfirma = k; renderProvas(); clearTimeout(renderProvas._t); renderProvas._t = setTimeout(() => { if (pvConfirma === k){ pvConfirma = ""; renderProvas(); } }, 6000); return; }
    pvConfirma = "";
    if (ds.pv === "feita") salvarProva(doc, {status:"aguardando"}, `${p.id}: aguardando resultado. A próxima prova em estudo virou a prova da vez.`);
    else if (ds.pv === "encerrar") salvarProva(doc, {status:"encerrada"}, `${p.id} encerrada.`);
    else if (ds.pv === "ativa") salvarProva(doc, {status:"ativa"}, `${p.id} voltou ao plano.`);
    else if (ds.pv === "arquivar") salvarProva(doc, {status:"arquivada", motivo:p.motivo || `Arquivada em ${br(today())}.`}, `${p.id} arquivada: saiu do plano. Os erros dela continuam no Caderno.`);
    else if (ds.pv === "excluir") apagarProva(doc);
  });
  document.addEventListener("submit", e => {
    const f = e.target;
    if (f.classList && f.classList.contains("pv-dt")){
      e.preventDefault();
      const data = f.elements.data.value, hora = f.elements.hora.value.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data)){ toast("Escolha uma data."); return; }
      pvData = ""; salvarProva(f.dataset.doc, {data, hora}, `Data salva: ${fmtDataL(data)}.`);
    } else if (f.id === "pv-form"){
      e.preventDefault();
      const r = lerCadastro(f); pvPrevia = r;
      if (r.erros.length){ renderProvas(); return; }
      salvarProva(r.doc, r.prova, `${r.prova.nome} cadastrada.`).then(ok => { if (ok){ pvAberto = false; pvPrevia = null; f.reset(); renderProvas(); setTimeout(() => { const c = $("pv-" + r.doc); if (c) c.scrollIntoView({behavior:"smooth", block:"start"}); }, 60); } });
    }
  });

  // ---------- Redação: proposta, foto da folha, transcrição conferida e correção pelos critérios do edital ----------
  // 19/10/2026: TJ-SP Escrevente (Vunesp, Edital 02/2026, cap. XI): nota de 0 a 40, aprova com 24.
  // O edital não publica o peso de cada critério: aqui cada um dos 4 vale de 0 a 10 (estimativa de treino).
  // As regras mecânicas do edital (linhas, nota zero por tema ou gênero) são aplicadas aqui no código, não pelo modelo.
  // Fluxo: proposta (prova real, inédita gerada ou tema digitado) → fotos (ou texto digitado) → transcrição que o
  // candidato confere → correção → coleção "redacoes" (uma por redação; a proposta inédita é gravada assim que sai).
  // 19/10/2026 (noite): o corretor serve a mais de uma prova. Cada uma tem banca, escala e regras do próprio edital.
  // PM SC Soldado (Instituto AOCP, Edital 002/CCP/2026, item 11): NPR = NC − NE ÷ TL; NC até 20 (conteúdo), NE = erros de
  // língua, TL = linhas escritas; menos 0,20 por linha abaixo de 20; acima de 30 linhas não é lido; aprova com 10.
  // O edital da PM SC também não divide a NC entre os aspectos: aqui cada um dos 4 vale de 0 a 5 (estimativa de treino).
  const RED_CRIT = [["tema", "Tema", "a"], ["estrutura", "Estrutura e coerência", "b"], ["lingua", "Língua", "c"], ["coesao", "Coesão", "d"]];
  const RED_MIN = 24, RED_CONC = "TJ-SP Escrevente", RED_CH = 70;   // ~70 caracteres por linha manuscrita (estimativa para texto digitado)
  const RED_PM = "PM SC Soldado";
  const RED_PMSP = "PM SP Soldado";   // 07/11/2026: Vunesp, Edital DP-4/321/26, Cap. VIII, itens 3 a 6: 0 a 40, habilita com 20, até 30 linhas
  const RED_TRF = "TRF3 Técnico Suporte";   // 27/10/2026: mesmos critérios da Vunesp do TJ-SP, nota de 0 a 10 (Edital nº 1/2026, itens 9.51 a 9.54 e 12)
  // 31/10/2026: Bombeiros PE (AOCP, item 12 e Tabela 12.2: 4 aspectos com valores próprios, 8, 8, 7 e 7) e PC PE (Cebraspe, item 9.8.5:
  // NPD = NC − 6 × NE ÷ TL). modo "nc" = conteúdo menos erros por linha (PM SC e PC PE); "aspectos" = soma dos aspectos do edital.
  const RED_BPE = "Bombeiros PE Tenente", RED_PCPE = "PC PE Agente";
  const RED_CFG = {
    [RED_CONC]: {banca:"VUNESP", nome:"Vunesp", max:40, min:24, esc:10, crit:RED_CRIT, linhas:"25 a 30", tempo:"60 min (na prova, guarde 1h15 com o passar a limpo)",
      intro:"TJ-SP Escrevente · Vunesp. A redação vale de 0 a 40 e elimina abaixo de 24 (Edital 02/2026, cap. XI).",
      conf:"O edital zera com 7 ou menos e tira pontos com 20 ou menos.", tese:"o edital diz que o posicionamento é imprescindível."},
    [RED_PM]: {banca:"AOCP", nome:"AOCP", modo:"nc", fne:1, linMin:20, penLin:0.2, linMax:30, temaKeys:["tema"], itens:{nota:"item 11.5", tema:"item 11.13, a", linMax:"item 11.7"}, max:20, min:10, esc:5, crit:[["tema", "Tema e desenvolvimento", "a"], ["coesao", "Coesão", "b"], ["coerencia", "Coerência", "c"], ["estrutura", "Estrutura dissertativa", "d"]],
      linhas:"20 a 30", tempo:"50 min (na prova, as 5 h valem para a objetiva e a redação)",
      intro:"PM SC Soldado · Instituto AOCP. A redação vale de 0 a 20 e elimina abaixo de 10 (Edital 002/CCP/2026, item 11). Só é corrigida até a 2.000ª posição da objetiva.",
      conf:"Mínimo de 20 e máximo de 30 linhas: cada linha que faltar para 20 tira 0,20 ponto; o que passar da 30ª não é lido.", tese:"a banca avalia informatividade e argumentação (item 11.5, a)."},
    [RED_TRF]: {banca:"VUNESP", nome:"Vunesp", max:10, min:5, esc:10, media:true, crit:RED_CRIT, linhas:"mais de 20", tempo:"60 min (na prova, as 4h30 valem para a objetiva e a redação)",
      mire:"Escreva mais de 20 linhas: com 20 ou menos, língua e coesão não chegam à nota máxima. O edital não fixa um máximo; respeite o espaço da folha.",
      intro:"TRF3 Técnico Judiciário · Vunesp. A redação vale de 0 a 10 e elimina abaixo de 5 (Edital nº 1/2026, item 12.1). Só é corrigida até a 100ª posição da objetiva na ampla concorrência (item 9.49).",
      conf:"O edital zera com 7 linhas ou menos e tira pontos com 20 ou menos (itens 9.53, h, e 9.54.4).", tese:"o edital diz que o posicionamento é imprescindível (item 9.52, b).",
      cargo:"do TRF3 (Técnico Judiciário – Apoio Especializado – Suporte Técnico), banca Fundação Vunesp (Edital nº 1/2026)",
      itens:{crit:"item 9.52", tema:"item 9.52, a", genero:"item 9.52, b", lin7:"item 9.53, h", lc:"item 9.54.4"}},
    [RED_PMSP]: {banca:"VUNESP", nome:"Vunesp", max:40, min:20, esc:10, crit:RED_CRIT, linhas:"21 a 30", tempo:"60 min (na prova, as 5 h valem para a objetiva e a redação)",
      mire:"Escreva de 21 a 30 linhas: com 20 ou menos, língua e coesão não chegam à nota máxima, e o que passar da 30ª linha fica fora do limite do edital (Cap. VIII, item 3.1).",
      intro:"PM SP Aluno-Soldado · Vunesp. A redação vale de 0 a 40 e elimina abaixo de 20 (Edital DP-4/321/26, Cap. VIII, itens 3 e 4). Só é corrigida para quem fizer 30 ou mais na objetiva (item 2.1).",
      conf:"O edital zera com 7 linhas ou menos e tira pontos com 20 ou menos (Cap. VIII, itens 5.8 e 6.4).", tese:"o edital diz que o posicionamento é imprescindível (Cap. VIII, item 4.1.2).",
      cargo:"da PM SP (Aluno-Soldado PM do Quadro de Praças), banca Fundação Vunesp (Edital DP-4/321/26)",
      itens:{crit:"Cap. VIII, item 4.1", tema:"item 4.1.1", genero:"item 4.1.2", lin7:"item 5.8", lc:"item 6.4"}},
    [RED_BPE]: {banca:"AOCP", nome:"AOCP", modo:"aspectos", max:30, min:9, esc:8,
      crit:[["tema", "Tema, informatividade e argumentação", "a", 8], ["coesao", "Coesão e coerência", "b", 8], ["estrutura", "Estrutura dissertativa", "c", 7], ["gramatica", "Modalidade gramatical", "d", 7]],
      linhas:"15 a 20", tempo:"50 min (na prova, as 5 h valem para a objetiva e a redação)",
      intro:"Bombeiros PE 2º Tenente · Instituto AOCP. A redação vale de 0 a 30 e elimina abaixo de 9 (Edital 002/2026, item 12.3, b). Só é corrigida até a 234ª posição da objetiva na ampla concorrência (Tabela 12.1).",
      conf:"De 15 a 20 linhas: fora disso o edital tira pontos (item 12.8.1) e o que passa da 20ª não é lido (item 12.6).", tese:"a banca avalia informatividade e argumentação (Tabela 12.2, aspecto 1).",
      peso:"a Tabela 12.2 do edital dá o valor de cada aspecto (8, 8, 7 e 7), então a soma segue a régua oficial",
      desc:"4 aspectos com os valores da Tabela 12.2 (8, 8, 7 e 7), de 0 a 30",
      gerando:"Textos motivadores e frase-tema, no padrão de redação dos Bombeiros PE. Leva de 15 s a 1 min.",
      corrigindo:"Os 4 aspectos da Tabela 12.2, os desvios de língua e as reescritas. Leva de 30 s a 2 min.",
      comando:"Com base no(s) texto(s) motivador(es) e em seus conhecimentos, redija uma dissertação de 15 a 20 linhas, na norma-padrão da língua portuguesa, sobre o tema:"},
    [RED_PCPE]: {banca:"CEBRASPE", nome:"Cebraspe", modo:"nc", fne:6, linMax:30, temaKeys:["eixo1", "eixo2", "eixo3"], itens:{nota:"item 9.8.5", tema:"item 9.8.5, f", linMax:"item 9.8.5, c"}, max:30, min:15, esc:8,
      crit:[["apresentacao", "Apresentação e estrutura textual", "a", 6], ["eixo1", "Tema: 1º aspecto pedido", "b", 8], ["eixo2", "Tema: 2º aspecto pedido", "c", 8], ["eixo3", "Tema: 3º aspecto pedido", "d", 8]],
      linhas:"até 30", tempo:"60 min (na prova, as 4 h valem para as objetivas e a discursiva)",
      mire:"Escreva entre 20 e 30 linhas: o que passa da 30ª não é lido, e cada erro de língua pesa mais num texto curto (6 × erros ÷ linhas).",
      intro:"PC PE Agente · Cebraspe. A discursiva vale de 0 a 30 e aprova com 15 (Edital nº 1, itens 9.8.5 e 9.8.5.1): nota = conteúdo (até 30) − 6 × erros ÷ linhas escritas. Só é corrigida para os 4.680 primeiros da ampla concorrência nas objetivas (item 8.11.7).",
      conf:"Até 30 linhas: o que passar da 30ª não é lido (item 9.8.5, c). Cada erro de língua tira 6 ÷ linhas escritas.", tese:"o desenvolvimento dos aspectos pedidos é quase toda a nota de conteúdo.",
      peso:"o edital não divide a nota de conteúdo entre apresentação e tema; aqui a apresentação vale 6 e cada aspecto pedido, 8 (estimativa de treino)",
      desc:"conteúdo menos 6 × erros de língua ÷ linhas, de 0 a 30",
      gerando:"Tema atual de segurança pública com os três aspectos a desenvolver, no padrão Cebraspe. Leva de 15 s a 1 min.",
      corrigindo:"Conteúdo (apresentação e os três aspectos pedidos) e a contagem de erros de língua, com as reescritas. Leva de 30 s a 2 min.",
      comando:"Redija um texto dissertativo de até 30 linhas, na norma-padrão da língua portuguesa, acerca do tema abaixo. Ao elaborar seu texto, aborde os aspectos a seguir."}
  };
  const redMax = (cfg, k) => ((cfg.crit.find(c => c[0] === k) || [])[3]) || cfg.esc;
  const redCfg = c => RED_CFG[c] || RED_CFG[RED_CONC];
  const redConcDoc = d => (d && d.concurso) || RED_CONC;
  const redNum = v => String(Math.round((+v || 0) * 100) / 100).replace(".", ",");
  const RED_ASSUNTO = {"concordância":"Concordância verbal e nominal", "regência":"Regência verbal e nominal", "crase":"Crase", "pontuação":"Pontuação",
    "colocação pronominal":"Colocação pronominal", "emprego de pronome":"Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)",
    "conectivo":"Relações entre ideias e recursos de coesão", "repetição":"Relações entre ideias e recursos de coesão", "léxico":"Significação contextual de palavras e expressões",
    "registro":"Significação contextual de palavras e expressões", "ortografia":"Redação: ortografia e acentuação", "acentuação":"Redação: ortografia e acentuação"};
  const RED_ERR = {images_unavailable:"Ler fotos não está disponível neste app. Digite o texto no campo abaixo das fotos.", image_rejected:"Não deu para abrir uma das fotos. Tente em JPG ou PNG.",
    invalid_json:"A resposta veio num formato que não deu para ler. Tente de novo.", prompt_too_large:"Texto grande demais para uma correção. Confira se colou só a redação."};
  // desvios da redação da PM SC caem nos assuntos de Português do edital da PM SC (Anexo II)
  const RED_ASSUNTO_PM = {"concordância":"Concordância verbal e nominal", "regência":"Regência verbal e nominal", "crase":"Crase", "pontuação":"Pontuação",
    "colocação pronominal":"Sintaxe da oração e do período", "emprego de pronome":"Emprego das classes de palavras no texto", "conectivo":"Elementos de coesão", "repetição":"Elementos de coesão",
    "léxico":"Semântica: denotação e conotação, sinonímia e antonímia, figuras de linguagem", "registro":"Semântica: denotação e conotação, sinonímia e antonímia, figuras de linguagem",
    "ortografia":"Estrutura e formação das palavras; ortografia e acentuação", "acentuação":"Estrutura e formação das palavras; ortografia e acentuação"};
  const RED_ASSUNTO_BPE = {"concordância":"Concordância nominal e verbal", "regência":"Regência nominal e verbal", "crase":"Crase", "pontuação":"Pontuação",
    "colocação pronominal":"Colocação pronominal", "emprego de pronome":"Emprego das classes de palavras", "conectivo":"Mecanismos de coesão textual", "repetição":"Mecanismos de coesão textual",
    "léxico":"Formação de palavras e significação das palavras", "registro":"Formação de palavras e significação das palavras", "ortografia":"Ortografia oficial e acentuação gráfica", "acentuação":"Ortografia oficial e acentuação gráfica"};
  const RED_ASSUNTO_PCPE = {"concordância":"Concordância verbal e nominal", "regência":"Regência verbal e nominal", "crase":"Crase", "pontuação":"Pontuação",
    "colocação pronominal":"Colocação dos pronomes átonos", "emprego de pronome":"Classes de palavras", "conectivo":"Coesão: referenciação, substituição, repetição e conectores", "repetição":"Coesão: referenciação, substituição, repetição e conectores",
    "léxico":"Reescrita de frases e parágrafos: sentido, substituição e reorganização", "registro":"Reescrita de frases e parágrafos: sentido, substituição e reorganização", "ortografia":"Ortografia oficial", "acentuação":"Ortografia oficial"};
  const redErrTxt = e => RED_ERR[e && e.code] || GERR[e && e.code] || GERR.upstream_error;
  let redDocs = [], redLoaded = false;
  const R = {fase:"inicio", prop:null, id:null, fotos:[], tr:null, res:null, err:null, ctl:null, ctx:null, ver:null, conc:RED_CFG[alvo()] ? alvo() : RED_CONC};

  // propostas de provas reais: vêm de provas.json (anteriores[].redacao), só o resumo dos textos motivadores
  function redReais(){
    const out = [];
    PROVS.filter(p => p.id === R.conc).forEach(p => (p.anteriores || []).forEach(a => { if (a.redacao) out.push({id:a.id, tipo:"real", tema:a.redacao.tema, comando:a.redacao.comando, textos:a.redacao.textos.map(t => ({titulo:t.fonte, corpo:t.resumo})), resumo:true, pdf:a.pdf, pagina:a.redacao.pagina, nota:a.redacao.nota, nome:a.nome}); }));
    return out;
  }
  const redCorrigidas = () => redDocs.filter(d => d.total != null && redConcDoc(d) === R.conc).sort((a, b) => (b.em || "").localeCompare(a.em || ""));
  const redAbertas = () => redDocs.filter(d => d.total == null && d.prop && redConcDoc(d) === R.conc).sort((a, b) => (b.em || "").localeCompare(a.em || ""));
  const redNovoId = () => "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const redSalvar = (id, doc) => { if (!db || readOnly) return Promise.resolve(false); return db.collection("redacoes").doc(id).set(JSON.parse(JSON.stringify(doc))).then(() => true, e => { handleWriteError(e); return false; }); };

  // ----- painel da esquerda -----
  function redOpts(){
    const cs = $("r-conc"), ids = Object.keys(RED_CFG).filter(id => (provaDe(id) && noPlano(id)) || id === R.conc);   // 07/11/2026: só prova cadastrada e não arquivada (a PE saiu em 04/11 e o corretor ainda a listava)
    cs.innerHTML = ids.map(id => `<option value="${esc(id)}">${esc(id)} · ${esc(redCfg(id).nome)}</option>`).join(""); cs.value = R.conc;
    $("r-intro").textContent = redCfg(R.conc).intro;
    const sel = $("r-prop"), cur = sel.value;
    const reais = redReais(), abertas = redAbertas().slice(0, 5);
    sel.innerHTML = reais.map(p => `<option value="${esc(p.id)}">Prova real: ${esc(clip(p.tema, 60))}</option>`).join("") + redBanco().map(p => `<option value="${p.id}">Inédita: ${esc(clip(p.tema, 62))}${redDocs.some(d => d.prop && d.prop.tema === p.tema) ? " ✓" : ""}</option>`).join("")
      + `<option value="nova">Gerar uma proposta inédita no padrão ${esc(redCfg(R.conc).nome)}</option><option value="livre">Digitar o tema</option>`
      + abertas.map(d => `<option value="doc:${esc(d.id)}">Retomar: ${esc(clip(d.prop.tema, 50))} (${br(d.criado_em)})</option>`).join("");
    if ([...sel.options].some(o => o.value === cur)) sel.value = cur;
    $("r-tema-wrap").hidden = sel.value !== "livre";
    $("r-prop-go").textContent = sel.value === "nova" ? "Gerar a proposta" : "Abrir a proposta";
  }
  function redCtxHtml(){
    const c = R.ctx;
    $("r-ctx").hidden = !c;
    if (c) $("r-ctx").innerHTML = `<span>Do plano: <b>${esc(c.w)}</b> (${br(c.d)}). A nota entra no plano.</span><button class="btn ghost sm" type="button" data-red="semctx">Desligar</button>`;
  }
  function redFotosHtml(){
    $("r-foto-wrap").hidden = !imgLimits;
    $("r-foto-max").textContent = imgLimits ? `Até ${imgLimits.maxCount} fotos, na ordem do texto (ex.: metade de cima e metade de baixo da folha). Foto de cima, com luz, a folha inteira no quadro.` : "";
    $("r-fotos").innerHTML = R.fotos.map((f, i) => `<span class="r-foto"><img src="${f.url}" alt="Foto ${i + 1} da folha"><button type="button" class="btn ghost sm" data-red="tirafoto" data-i="${i}" aria-label="Tirar a foto ${i + 1}">×</button></span>`).join("");
    const tem = R.fotos.length, txt = $("r-texto").value.trim();
    const si = semIa(), nl = +$("r-linhas").value > 0;
    $("r-go").textContent = si ? "Autocorreção pelo edital (sem IA)" : tem ? `Ler ${tem > 1 ? `as ${tem} fotos` : "a foto"} e conferir` : "Corrigir o texto digitado";
    $("r-go").disabled = si ? !txt && !nl && !tem : !tem && !txt;
    $("r-linhas-est").textContent = !tem && txt && !$("r-linhas").value ? `Sem o número, conto ≈ ${redEstLinhas(txt)} linhas (${RED_CH} caracteres por linha manuscrita).` : "";
    if (G.mode === "red") redTrilha();
  }
  function redEstLinhas(t){ return String(t || "").split(/\n+/).map(p => p.trim()).filter(Boolean).reduce((s, p) => s + Math.max(1, Math.ceil(p.length / RED_CH)), 0); }
  function redLeft(){ redOpts(); redCtxHtml(); redFotosHtml(); }

  // ----- 09/12/2026 (Redação 2.0): trilha dos 5 passos no alto e cronômetro da escrita -----
  // O cronômetro guarda o início em localStorage (red-timer): sobrevive a fechar o app enquanto ele escreve à mão.
  const RT = "red-timer";
  function redTimer(){ try { const t = JSON.parse(lsGet(RT) || "null"); return t && t.ini ? t : null; } catch(e){ return null; } }
  function redResta(t){ return Math.max(0, t.ini + t.min * 60000 - Date.now()); }
  const redMMSS = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  function redTempoTxt(){ const t = redTimer(); if (!t) return ""; const r = redResta(t); return r ? `⏱ ${redMMSS(r)}` : "⏱ tempo esgotado"; }
  function redTick(){
    const els = document.querySelectorAll("[data-red-tempo]"), t = redTimer();
    if (!els.length || !t){ clearInterval(redTick._i); redTick._i = 0; return; }
    const r = redResta(t); els.forEach(e => { e.textContent = r ? redMMSS(r) : "0:00"; });
    if (!r && !t.fim){ t.fim = 1; lsSet(RT, JSON.stringify(t)); toast("Tempo esgotado: termine a frase, conte as linhas e fotografe a folha."); redRender(); redTrilha(); }
  }
  function redTickOn(){ if (!redTick._i && redTimer()) redTick._i = setInterval(redTick, 1000); }
  function redPasso(){
    const f = R.fase;
    if (f === "resultado" || f === "corrigindo" || f === "ver") return 5;
    if (f === "conferir" || f === "lendo") return 4;
    if (R.fotos.length || ($("r-texto") && $("r-texto").value.trim())) return 3;
    if (f === "proposta" && R.prop) return 2;
    return 1;
  }
  function redTrilha(){
    const box = $("r-trilha"); if (!box) return;
    const p = redPasso(), t = redTimer(), nomes = ["Proposta", "Escrever", "Foto ou texto", "Conferir", "Nota"];
    box.innerHTML = nomes.map((n, i) => `<li class="${i + 1 < p ? "ok" : i + 1 === p ? "rt-ag" : ""}"${i + 1 === p ? ' aria-current="step"' : ""}><span class="rt-n">${i + 1 < p ? "✓" : i + 1}</span><span class="rt-t">${n}${i === 1 && t && p <= 3 ? ` <b data-red-tempo>${redResta(t) ? redMMSS(redResta(t)) : "0:00"}</b>` : ""}</span></li>`).join("");
    redTickOn();
  }

  // ----- proposta -----
  async function redProposta(){
    const v = $("r-prop").value;
    if (v.startsWith("doc:")){ const d = redDocs.find(x => x.id === v.slice(4)); if (!d) return; R.prop = d.prop; R.id = d.id; R.fase = "proposta"; R.res = null; R.ver = null; redRender(); return; }
    if (v === "livre"){
      const t = $("r-tema").value.trim();
      if (t.length < 8){ toast("Escreva a frase temática."); $("r-tema").focus(); return; }
      R.prop = {id:"livre", tipo:"livre", tema:t, textos:[]}; R.id = null; R.fase = "proposta"; R.res = null; R.ver = null; redRender(); return;
    }
    if (v !== "nova"){ const p = redProntas().find(x => x.id === v); if (!p) return; R.prop = p; R.id = null; R.fase = "proposta"; R.res = null; R.ver = null; redRender(); return; }
    if (semIa()){ toast("Modo sem IA: escolha uma das propostas prontas da lista (prova real ou inédita) ou escreva o seu tema."); return; }
    if (!sample){ toast(sampleChecked ? GERR.sampling_disabled : "O Claude ainda está conectando. Tente de novo em alguns segundos."); return; }
    if (R.ctl) R.ctl.abort();
    R.fase = "gerando"; R.err = null; R.res = null; R.ver = null; R.ctl = new AbortController(); redRender();
    const usados = [...new Set(redProntas().map(p => p.tema).concat(redDocs.map(d => d.prop && d.prop.tema).filter(Boolean)))].slice(0, 25);
    const p = R.conc === RED_PM ? redPropPM(usados) : R.conc === RED_BPE ? redPropBPE(usados) : R.conc === RED_PCPE ? redPropPCPE(usados) : `Crie uma proposta de redação INÉDITA no padrão da banca Vunesp para o concurso ${R.conc === RED_TRF ? "do TRF3 (Técnico Judiciário – Apoio Especializado – Suporte Técnico)" : R.conc === RED_PMSP ? "da PM SP (Aluno-Soldado PM)" : "TJ-SP Escrevente Técnico Judiciário"} (prova discursiva: texto dissertativo-argumentativo em prosa).
Formato da Vunesp: uma coletânea de 3 textos motivadores curtos (de 60 a 120 palavras cada) e uma frase temática no estilo "Assunto: entre A e B", "Assunto: desafios e caminhos" ou uma pergunta direta. Tema social, atual e brasileiro, que admita mais de uma tese (trabalho, tecnologia, saúde, educação, cidadania, convivência, informação, consumo, meio ambiente, segurança, envelhecimento, desigualdade...).
Não repita estes temas: ${usados.map(t => "«" + t + "»").join("; ")}.
Os 3 textos são ORIGINAIS, escritos por você, com ângulos diferentes: um de contexto, um que sustente um lado e um contraponto ou problema. Não copie textos existentes, não atribua falas a pessoas, jornais ou instituições reais e não use números, percentuais ou datas específicas (este treino não tem como conferir dados): descreva tendências sem números.
Escreva em português do Brasil, na norma-padrão.
Responda somente com JSON: {"tema":"frase temática","textos":[{"titulo":"Texto 1","corpo":"..."},{"titulo":"Texto 2","corpo":"..."},{"titulo":"Texto 3","corpo":"..."}],"eixos":["de 2 a 4 caminhos de tese possíveis, uma linha cada"]}`;
    try {
      const r = await sample.json(p, {modelTier:"default", cache:false, signal:R.ctl.signal});
      const textos = (r && Array.isArray(r.textos) ? r.textos : []).filter(t => t && t.corpo).slice(0, 4).map((t, i) => ({titulo:String(t.titulo || `Texto ${i + 1}`), corpo:String(t.corpo)}));
      const aspectos = (Array.isArray(r && r.aspectos) ? r.aspectos : []).map(x => String(x).trim()).filter(Boolean).slice(0, 3);
      if (!r || !r.tema || textos.length < (R.conc === RED_CONC || R.conc === RED_TRF || R.conc === RED_PMSP ? 2 : 1) || (R.conc === RED_PCPE && aspectos.length < 3)) throw {code:"invalid_json"};
      R.prop = {id:"nova", tipo:"nova", tema:String(r.tema).trim(), textos, eixos:(Array.isArray(r.eixos) ? r.eixos : []).map(String).slice(0, 4), comando:redCfg(R.conc).comando ? redCfg(R.conc).comando : R.conc === RED_PM ? "Com base no(s) texto(s) motivador(es) e em seus conhecimentos, redija um texto dissertativo de 20 a 30 linhas, na norma-padrão da língua portuguesa, sobre o tema:" : "Com base nos textos apresentados e em seus próprios conhecimentos, escreva um texto dissertativo-argumentativo, empregando a norma-padrão da língua portuguesa, sobre o tema:"};
      if (aspectos.length) R.prop.aspectos = aspectos;
      R.id = redNovoId(); R.fase = "proposta";
      redSalvar(R.id, {criado_em:today(), em:new Date().toISOString(), concurso:R.conc, prop:R.prop, plano:R.ctx ? {d:R.ctx.d, ii:R.ctx.ii} : null});
    } catch(e){ if (e && e.code === "cancelled"){ R.fase = "inicio"; } else { R.fase = "inicio"; R.err = e; } }
    R.ctl = null; redRender();
  }
  // proposta inédita da PM SC: o tema sai do bloco "Ordem Pública" do Anexo II (só para a redação)
  function redPropPM(usados){
    return `Crie uma proposta de redação INÉDITA para a prova de redação do concurso de Soldado da Polícia Militar de Santa Catarina (Edital 002/CCP/2026 – CFP, banca Instituto AOCP).
O que o edital diz (item 11.2): o tema é escolhido dentro do conteúdo programático de Ordem Pública e vem com um ou mais textos motivadores ou fragmentos; o candidato escreve uma dissertação de 20 a 30 linhas.
Conteúdo de Ordem Pública do edital (Anexo II): 1. Sistema de justiça criminal. 2. Políticas públicas de ordem pública e cidadania. 3. Ordem pública na Constituição Federal de 1988: 3.1. competências das Polícias Militares; 3.2. Polícia Militar como força auxiliar e reserva do Exército; 3.3. Polícia Militar organizada com base na hierarquia e na disciplina.
Escolha um recorte desse conteúdo que admita mais de uma tese e que um candidato de nível superior consiga desenvolver sem decorar números.
Não repita estes temas: ${usados.map(t => "«" + t + "»").join("; ")}.
Escreva de 2 a 3 textos motivadores ORIGINAIS, curtos (de 50 a 110 palavras cada), com ângulos diferentes. Não copie textos existentes, não atribua falas a pessoas, jornais ou instituições reais e não use números, percentuais ou datas específicas (este treino não tem como conferir dados). Pode citar a Constituição só pelo que é certo (por exemplo, que o art. 144 trata da segurança pública).
Não se sabe como a AOCP formata a proposta da PMSC (não há prova anterior dela para este cargo): use um comando direto e uma frase-tema clara.
Escreva em português do Brasil, na norma-padrão.
Responda somente com JSON: {"tema":"frase-tema","textos":[{"titulo":"Texto 1","corpo":"..."},{"titulo":"Texto 2","corpo":"..."}],"eixos":["de 2 a 4 caminhos de tese possíveis, uma linha cada"]}`;
  }
  // 31/10/2026: Bombeiros PE (item 12.2): tema com um ou mais textos ou fragmentos; tipologia "dissertação", de 15 a 20 linhas
  function redPropBPE(usados){
    return `Crie uma proposta de redação INÉDITA para a prova de redação do concurso de 2º Tenente do Corpo de Bombeiros Militar de Pernambuco (Edital de Abertura 002/2026, banca Instituto AOCP).
O que o edital diz (item 12.2): a redação parte de um tema proposto, baseado em um ou mais textos ou fragmentos de textos; o candidato adota uma linha de abordagem na tipologia "dissertação", apresentando valores, opiniões, crenças, hipóteses e ideias; de 15 a 20 linhas (item 12.6).
O edital não limita o tema a um conteúdo. Escolha um tema social e atual brasileiro que admita mais de uma tese e que um candidato de nível superior consiga desenvolver sem decorar números (pode envolver defesa civil, prevenção de desastres, meio ambiente, saúde, cidadania ou serviço público, mas não precisa).
Não repita estes temas: ${usados.map(t => "«" + t + "»").join("; ")}.
Escreva de 1 a 3 textos motivadores ORIGINAIS, curtos (de 50 a 110 palavras cada), com ângulos diferentes. Não copie textos existentes, não atribua falas a pessoas, jornais ou instituições reais e não use números, percentuais ou datas específicas (este treino não tem como conferir dados).
Não há prova anterior desta banca para este cargo na Central: use um comando direto e uma frase-tema clara.
Escreva em português do Brasil, na norma-padrão.
Responda somente com JSON: {"tema":"frase-tema","textos":[{"titulo":"Texto 1","corpo":"..."}],"eixos":["de 2 a 4 caminhos de tese possíveis, uma linha cada"]}`;
  }
  // 31/10/2026: PC PE (item 9.1): redação acerca de tema relevante e atual na área de segurança pública, em até 30 linhas.
  // O formato com três aspectos a abordar é o habitual do Cebraspe nas discursivas; o edital não descreve a proposta.
  function redPropPCPE(usados){
    return `Crie uma proposta de prova discursiva (redação) INÉDITA para o concurso de Agente de Polícia da Polícia Civil de Pernambuco (Edital nº 1 – PCPE, de 02/10/2026, banca Cebraspe).
O que o edital diz (item 9.1): a prova consiste de redação acerca de tema relevante e atual na área de segurança pública, a ser respondida em até 30 linhas. A nota de conteúdo avalia a apresentação, a estrutura textual e o desenvolvimento do tema (item 9.8.5).
Formato da proposta: um ou dois textos motivadores curtos (de 50 a 110 palavras cada), uma frase que diga o tema e EXATAMENTE três aspectos que o candidato deve abordar, cada um numa frase curta (por exemplo: o conceito ou o contexto; as causas, os riscos ou os fatores envolvidos; o papel da polícia civil, os limites legais ou as medidas possíveis).
Tema atual de segurança pública que um candidato a agente consiga desenvolver sem decorar números: investigação, inteligência, crime organizado, violência doméstica, crimes digitais, uso de tecnologia, direitos fundamentais na atividade policial, prevenção, cooperação entre órgãos, atendimento à vítima...
Não repita estes temas: ${usados.map(t => "«" + t + "»").join("; ")}.
Os textos são ORIGINAIS: não copie textos existentes, não atribua falas a pessoas, jornais ou instituições reais e não use números, percentuais ou datas específicas (este treino não tem como conferir dados). Pode citar a Constituição só pelo que é certo (por exemplo, que o art. 144 trata da segurança pública e das polícias civis).
Escreva em português do Brasil, na norma-padrão.
Responda somente com JSON: {"tema":"o tema, numa frase","textos":[{"titulo":"Texto 1","corpo":"..."}],"aspectos":["1º aspecto","2º aspecto","3º aspecto"],"eixos":["de 2 a 4 caminhos de tese possíveis, uma linha cada"]}`;
  }
  function redPropHtml(p){
    const real = p.tipo === "real";
    let h = `<div class="red-prop"><div class="meta"><span class="chip">${real ? "Prova real" : p.tipo === "nova" ? "Proposta inédita" : "Tema digitado"}</span><span>${esc(R.conc)} · ${esc(redCfg(R.conc).banca)}</span></div>`;
    if (p.textos && p.textos.length){
      if (real) h += `<p class="hint" style="margin:0">${esc(p.nota || "")} <a class="lnk" href="${esc(p.pdf)}" target="_blank" rel="noopener">Abrir a prova (p. ${p.pagina}) ↗</a></p>`;
      h += p.textos.map(t => `<div class="red-txt"><b>${esc(t.titulo)}${real ? " · resumo" : ""}</b><p>${esc(t.corpo)}</p></div>`).join("");
    }
    if (p.comando) h += `<p class="red-cmd">${esc(p.comando)}</p>`;
    h += `<p class="red-tema">${esc(p.tema)}</p>`;
    if (p.aspectos && p.aspectos.length) h += `<ol class="red-pars">${p.aspectos.map(a => `<li>${esc(a)}</li>`).join("")}</ol>`;
    h += `</div>`;
    return h;
  }
  const RED_REGRAS_PM = `<details class="red-regras"><summary>O que a AOCP cobra na PM SC (Edital 002/CCP/2026, item 11)</summary><ul>
    <li><b>Dissertação</b> sobre o tema de Ordem Pública, a partir dos textos motivadores: valores, opiniões, hipóteses e ideias organizados num texto dissertativo-argumentativo (item 11.2).</li>
    <li><b>Nota de conteúdo (até 20):</b> tema e desenvolvimento (informatividade e argumentação), coesão, coerência e estrutura do texto e dos parágrafos (item 11.5, a).</li>
    <li><b>Cada erro de língua desconta:</b> nota final = conteúdo − erros ÷ linhas escritas (ortografia, morfossintaxe e pontuação; item 11.5, b e e).</li>
    <li><b>De 20 a 30 linhas:</b> cada linha que faltar para 20 tira 0,20; o que passar da 30ª não é lido (itens 11.5, g, e 11.7).</li>
    <li><b>Nota zero:</b> fuga ao tema, letra ilegível, texto desestruturado, lápis ou tinta que não seja azul ou preta, folha em branco ou qualquer marca que identifique você (item 11.13).</li>
    <li>Aprova com <b>10 de 20</b>, e a redação só é corrigida para quem fica até a 2.000ª posição na objetiva (itens 11.1.1 e 11.4.1).</li></ul></details>`;
  const RED_REGRAS = `<details class="red-regras"><summary>O que a Vunesp cobra (Edital 02/2026, cap. XI)</summary><ul>
    <li><b>Tese clara</b> e macroestrutura completa: introdução, desenvolvimento e conclusão. Não precisa de proposta de intervenção.</li>
    <li><b>Sem 1ª pessoa do singular e sem 2ª pessoa</b>; sem “como diz o texto I” ou “como pede a proposta”: o texto tem de se sustentar sozinho.</li>
    <li><b>Não copie a coletânea</b>: trecho copiado ou paráfrase predominante leva à nota mínima em estrutura, língua e coesão; cópia predominante zera.</li>
    <li>Repertório só conta se estiver ligado ao tema e à sua tese; citação solta é penalizada.</li>
    <li><b>Mais de 20 linhas</b>: com 20 ou menos, língua e coesão não chegam à nota máxima; com 15 ou menos, perdem um ponto; com 7 ou menos, nota zero.</li>
    <li>Título é opcional e não é avaliado; a frase temática copiada fora do corpo conta como título.</li>
    <li>Caneta esferográfica preta, letra legível, nada de nome, assinatura ou marca na folha.</li></ul></details>`;
  const RED_REGRAS_TRF = `<details class="red-regras"><summary>O que a Vunesp cobra no TRF3 (Edital nº 1/2026, itens 9.49 a 9.54 e 12)</summary><ul>
    <li><b>Tese clara</b> e macroestrutura completa: introdução, desenvolvimento e conclusão. Não precisa de proposta de intervenção (9.54.6).</li>
    <li><b>Sem 1ª pessoa do singular e sem 2ª pessoa</b>; sem “como diz o texto I” ou “como pede a proposta”: o texto tem de se sustentar sozinho (9.52, b).</li>
    <li><b>Não copie a coletânea</b>: trecho copiado ou paráfrase predominante leva à nota mínima em estrutura, língua e coesão; cópia predominante zera (9.54.8). Modelo pronto decorado também zera ou derruba a nota (9.54.9).</li>
    <li>Repertório só conta se estiver ligado ao tema e à sua tese; citação solta é penalizada (9.54.7).</li>
    <li><b>Mais de 20 linhas</b>: com 20 ou menos, língua e coesão não chegam à nota máxima; com 15 ou menos, perdem um ponto; com 7 ou menos, nota zero (9.54.4 e 9.53, h).</li>
    <li>Título é opcional e não é avaliado; a frase temática copiada fora do corpo conta como título (9.54.3).</li>
    <li><b>Vale de 0 a 10 e elimina abaixo de 5</b> (12.1). Só é corrigida até a 100ª posição da objetiva na ampla concorrência (9.49). No desempate, a redação é o 1º critério de nota (13.3, b1).</li>
    <li>Caneta esferográfica de tinta preta ou azul-escura, de material transparente; letra legível; nada de nome, assinatura ou marca na folha (9.50 e 9.53, b).</li></ul></details>`;
  const RED_REGRAS_PMSP = `<details class="red-regras"><summary>O que a Vunesp cobra na PM SP (Edital DP-4/321/26, Cap. VIII, itens 2 a 6)</summary><ul>
    <li><b>Tese clara</b> e macroestrutura completa: introdução, desenvolvimento e conclusão. Não precisa de proposta de intervenção (6.6).</li>
    <li><b>Sem 1ª pessoa do singular e sem 2ª pessoa</b>; sem “como diz o texto I” ou “como pede a proposta”: o texto tem de se sustentar sozinho (4.1.2).</li>
    <li><b>Não copie a coletânea</b>: cópia ou paráfrase predominante leva à nota mínima em estrutura, língua e coesão; cópia predominante zera (6.8). Modelo pronto decorado zera (6.9).</li>
    <li>Repertório só conta se estiver ligado ao tema e à sua tese; citação solta é penalizada (6.7).</li>
    <li><b>De 21 a 30 linhas</b>: o máximo é 30 (3.1); com 20 ou menos, língua e coesão não chegam à nota máxima; com 15 ou menos, perdem um ponto (6.4); com 7 ou menos, nota zero (5.8).</li>
    <li>Título é opcional e não é avaliado; a frase temática copiada fora do corpo conta como título (6.3).</li>
    <li><b>Vale de 0 a 40 e elimina abaixo de 20</b> (3 e 4). Só é corrigida para quem fez 30 ou mais na objetiva (2.1).</li>
    <li>Letra legível; nada de nome, rubrica, iniciais ou marca na folha (5.2 e 6.5).</li></ul></details>`;
  const RED_REGRAS_BPE = `<details class="red-regras"><summary>O que a AOCP cobra nos Bombeiros PE (Edital 002/2026, item 12)</summary><ul>
    <li><b>Dissertação</b> sobre o tema proposto, a partir de um ou mais textos ou fragmentos: valores, opiniões, crenças, hipóteses e ideias (item 12.2).</li>
    <li><b>Quatro aspectos com valor fixo</b> (Tabela 12.2): tema, informatividade e argumentação (8); coesão e coerência (8); estrutura do texto dissertativo-argumentativo e dos parágrafos (7); modalidade gramatical, inclusive legibilidade (7).</li>
    <li><b>De 15 a 20 linhas:</b> fora disso o edital tira pontos (item 12.8.1); o que passa da 20ª linha é desconsiderado (item 12.6).</li>
    <li><b>Nota zero:</b> fuga ao tema, outra tipologia, acentuada desestruturação, lápis ou tinta que não seja azul ou preta, folha em branco, letra ilegível ou qualquer marca que identifique você (item 12.8).</li>
    <li>Aprova com <b>9 de 30</b>, e a redação só é corrigida para quem fica até a 234ª posição na objetiva, na ampla concorrência (itens 12.1.1 e 12.3, b; Tabela 12.1).</li></ul></details>`;
  const RED_REGRAS_PCPE = `<details class="red-regras"><summary>O que o Cebraspe cobra na PC PE (Edital nº 1, itens 9.1, 9.4 e 9.8.5)</summary><ul>
    <li><b>Tema atual de segurança pública</b>, em até 30 linhas (item 9.1). O que passa da 30ª linha, ou fica fora do espaço, não é lido (item 9.8.5, c).</li>
    <li><b>Nota de conteúdo (até 30):</b> apresentação e estrutura textuais e desenvolvimento do tema (item 9.8.5, a). Responda a cada aspecto pedido, de preferência na ordem, com um parágrafo para cada.</li>
    <li><b>Cada erro de língua desconta:</b> nota = conteúdo − 6 × erros ÷ linhas escritas (grafia, morfossintaxe e propriedade vocabular; item 9.8.5, b e d). Texto curto com erros pesa mais.</li>
    <li><b>Nota zero:</b> fuga ao tema ou texto em branco; nota negativa vira zero (item 9.8.5, e e f).</li>
    <li><b>Caneta esferográfica de tinta preta</b>, de material transparente, e letra legível (item 9.4).</li>
    <li>Aprova com <b>15 de 30</b> (item 9.8.5.1); só é corrigida para quem fica entre os 4.680 primeiros da ampla concorrência nas objetivas (item 8.11.7).</li></ul></details>`;
  const redRegras = () => ({[RED_PM]:RED_REGRAS_PM, [RED_TRF]:RED_REGRAS_TRF, [RED_PMSP]:RED_REGRAS_PMSP, [RED_BPE]:RED_REGRAS_BPE, [RED_PCPE]:RED_REGRAS_PCPE})[R.conc] || RED_REGRAS;

  // ----- fotos e transcrição -----
  async function redPrepFoto(file){
    const L = imgLimits || {};
    if ((!L.mediaTypes || L.mediaTypes.includes(file.type)) && (!L.maxInputBytes || file.size <= L.maxInputBytes) && file.size <= 4.5e6) return file;
    const bmp = await createImageBitmap(file);           // HEIC e foto grande: converte para JPEG de até 2400 px
    const s = Math.min(1, 2400 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error("toBlob")), "image/jpeg", 0.88));
  }
  async function redAddFotos(files){
    const max = imgLimits ? imgLimits.maxCount : 0;
    for (const f of [...files]){
      if (R.fotos.length >= max){ toast(`No máximo ${max} fotos por correção.`); break; }
      try { const b = await redPrepFoto(f); R.fotos.push({blob:b, url:URL.createObjectURL(b)}); }
      catch(e){ toast("Não deu para abrir essa foto. Use JPG ou PNG."); }
    }
    redFotosHtml();
  }
  function redGo(){
    if (semIa()){ redAuto(); return; }
    if (!sample){ toast(sampleChecked ? GERR.sampling_disabled : "O Claude ainda está conectando. Tente de novo em alguns segundos."); return; }
    if (!R.prop){ const v = $("r-prop").value; if (v === "nova"){ toast("Gere a proposta primeiro (passo 1), ou escolha a prova real ou o seu tema."); return; } redPropSilenciosa(v); if (!R.prop) return; }
    if (R.fotos.length) redLer();
    else {
      const t = $("r-texto").value.trim();
      if (t.length < 80){ toast("Digite a redação inteira, ou mande a foto da folha."); $("r-texto").focus(); return; }
      const n = +$("r-linhas").value;
      R.tr = {titulo:"", texto:t, linhas:n > 0 ? n : redEstLinhas(t), est:!(n > 0), ilegiveis:0, rasuras:0, marcas:"", aviso:"", digitado:true};
      redCorrigir();
    }
  }
  // ---------- 09/12/2026 (Modo sem IA): autocorreção pelos critérios do edital ----------
  // Os itens de cada critério são os mesmos que o corretor por IA recebe (redPrompt); a escala de 0 a 10 também. As regras
  // mecânicas do edital (zero por tema/gênero, 7 linhas ou menos, teto de língua e coesão até 20 linhas) seguem em redNotas.
  const RED_AUTO = {
    tema:["O texto atende à frase temática da proposta (fuga completa ao tema = nota zero total)"],
    estrutura:["Dissertativo-argumentativo em prosa, com introdução, desenvolvimento e conclusão (fuga ao gênero = zero total)", "Posicionamento claro (tese) sustentado do começo ao fim", "Sem 1ª pessoa do singular nem 2ª pessoa", "Sem referência à situação de prova (“como afirma o texto I”, “como solicitado”)", "Repertório ligado ao tema e à tese, sem copiar nem parafrasear a coletânea"],
    lingua:["Concordância e regência", "Ortografia e acentuação", "Pontuação", "Precisão vocabular e registro formal"],
    coesao:["Conectivos adequados entre frases e parágrafos", "Paragrafação (sem monobloco), parágrafos nem muito curtos nem muito longos", "Sem repetir demais o mesmo recurso coesivo"]};
  const RED_ESC = [[10, "sem falhas relevantes"], [9, "falhas pontuais"], [8, "falhas pontuais"], [7, "falhas recorrentes, mas cumpre"], [6, "falhas recorrentes, mas cumpre"], [5, "falhas graves ou frequentes"], [4, "falhas graves ou frequentes"], [3, "mal atende"], [2, "mal atende"], [1, "mal atende"], [0, "não atende"]];
  function redAuto(){
    if (redCfg(R.conc).modo){ toast("Modo sem IA: a autocorreção segue os critérios da Vunesp (TJ-SP, PM SP e TRF3)."); return; }
    if (!R.prop){ const v = $("r-prop").value; if (v === "nova"){ toast("Sem IA não sai proposta inédita: no passo 1, escolha a prova real, uma proposta guardada ou escreva o seu tema."); return; } redPropSilenciosa(v); if (!R.prop) return; }
    const t = $("r-texto").value.trim(), n = Math.round(+$("r-linhas").value);
    if (!(n > 0) && t.length < 80){ toast("Sem IA a foto não é lida: diga quantas linhas a redação tem (ou digite o texto) e faça a autocorreção."); $("r-linhas").focus(); return; }
    R.tr = {titulo:"", texto:t, linhas:n > 0 ? n : redEstLinhas(t), est:!(n > 0), ilegiveis:0, rasuras:0, marcas:"", aviso:"", digitado:true};
    R.fase = "auto"; R.err = null; redRender();
  }
  function redAutoHtml(){
    return `<div class="red-auto"><p class="hint" style="margin:0">Releia a redação ao lado da folha e marque o que ela cumpre. A nota de cada critério vai de 0 a 10 (a sugestão sai das marcas; ajuste se quiser). As regras do edital sobre linhas e nota zero são aplicadas depois, como na correção com IA.</p>
      ${RED_CRIT.map(([k, nome, l]) => `<fieldset class="ra-c" data-ra="${k}"><legend>${l}) ${esc(nome)}</legend>${RED_AUTO[k].map((x, i) => `<label class="check"><input type="checkbox" data-ra-i="${i}"><span>${esc(x)}</span></label>`).join("")}
        <label class="field ra-n">Nota<select data-ra-n>${RED_ESC.map(([v, d]) => `<option value="${v}"${v === 6 ? " selected" : ""}>${v}: ${d}</option>`).join("")}</select></label></fieldset>`).join("")}
      <label class="field rc-lin">Linhas na folha, sem o título<input id="ra-linhas" type="number" inputmode="numeric" min="1" max="60" value="${R.tr.linhas}"></label>
      <div class="row"><button class="btn primary" type="button" data-red="auto">Calcular a nota</button><button class="btn ghost" type="button" data-red="voltar">Voltar</button></div>
      <details class="nuc-d ra-gem"${(R.tr.texto || "").length >= 80 ? "" : " hidden"}><summary>Ou corrigir com o Gemini (sem gastar o Claude)</summary>
        <ol class="ent-passos"><li>Copie o pedido: vão os critérios do edital (${esc(redCfg(R.conc).banca || "Vunesp")}) e a sua redação.</li><li>Cole no Gemini (gemini.google.com) e copie a resposta inteira.</li><li>Cole aqui e toque em Usar a correção. As regras do edital (linhas, nota zero) são aplicadas aqui, como na correção com o Claude.</li></ol>
        <div class="row"><button class="btn sm" type="button" data-red="gemcopia">Copiar pedido</button><a class="btn sm ghost" href="https://gemini.google.com/app" target="_blank" rel="noopener">Abrir o Gemini ↗</a></div>
        <textarea id="ra-gem" rows="5" spellcheck="false" placeholder="Cole aqui a resposta do Gemini" aria-label="Resposta do Gemini"></textarea>
        <div class="row"><button class="btn primary" type="button" data-red="gemusar">Usar a correção do Gemini</button></div></details></div>`;
  }
  // a sugestão: todas as marcas = 10; cada item sem marca tira 2 (tema: sem a marca = 0, que o edital trata como fuga)
  document.addEventListener("change", e => {
    const c = e.target.closest && e.target.closest(".ra-c"); if (!c || !e.target.matches("[data-ra-i]")) return;
    const k = c.dataset.ra, tot = RED_AUTO[k].length, ok = c.querySelectorAll("[data-ra-i]:checked").length;
    c.querySelector("[data-ra-n]").value = String(k === "tema" ? (ok ? 9 : 0) : Math.max(2, 10 - 2 * (tot - ok)));
  });
  function redAutoNota(){
    const crit = {}; RED_CRIT.forEach(([k]) => { const c = document.querySelector(`.ra-c[data-ra="${k}"]`), ok = c ? [...c.querySelectorAll("[data-ra-i]")].filter(x => !x.checked).map(x => RED_AUTO[k][+x.dataset.raI]) : [];
      crit[k] = {nota:+(c && c.querySelector("[data-ra-n]").value) || 0, comentario:ok.length ? "A melhorar: " + ok.join("; ") + "." : "Todos os itens do edital cumpridos."}; });
    const n = Math.round(+$("ra-linhas").value); if (n > 0){ R.tr.linhas = n; R.tr.est = false; }
    const res = {criterios:crit, ne:0, desvios:[]}, nt = redNotas(res, R.tr.linhas);
    R.id = R.id || redNovoId();
    R.res = {id:R.id, criado_em:today(), em:new Date().toISOString(), concurso:R.conc, prop:R.prop, titulo:"", texto:R.tr.texto, linhas:R.tr.linhas, linhas_est:R.tr.est, digitado:true, auto:true,
      notas:nt.n, total:nt.total, zero:nt.zero, aj:nt.aj, res:{tese:"", zero:"", copia:"", repertorio:"", com:Object.fromEntries(RED_CRIT.map(([k]) => [k, crit[k].comentario])), paragrafos:[], desvios:[], interlocucao:[], fortes:[], reescritas:[], metas:[]}, cad:[], plano:R.ctx ? {d:R.ctx.d, ii:R.ctx.ii} : null};
    R.fase = "resultado";
    redSalvar(R.id, R.res).then(ok => { if (ok && R.ctx) redNoPlano(R.ctx, R.id, nt.total); });
    redRender();
  }
  function redPropSilenciosa(v){   // corrigir sem ter aberto a proposta: usa a escolhida no passo 1
    if (v === "livre"){ const t = $("r-tema").value.trim(); if (t.length < 8){ toast("Escreva a frase temática no passo 1."); $("r-tema").focus(); return; } R.prop = {id:"livre", tipo:"livre", tema:t, textos:[]}; return; }
    if (v.startsWith("doc:")){ const d = redDocs.find(x => x.id === v.slice(4)); if (d){ R.prop = d.prop; R.id = d.id; } return; }
    R.prop = redProntas().find(x => x.id === v) || null;
  }
  async function redLer(){
    if (R.ctl) R.ctl.abort();
    R.fase = "lendo"; R.err = null; R.ctl = new AbortController(); redRender();
    const n = R.fotos.length;
    const p = `As imagens são fotos da folha de redação manuscrita de um candidato a concurso (prova discursiva, texto dissertativo-argumentativo).${n > 1 ? ` São ${n} fotos, na ordem do texto: junte tudo na sequência e não repita linhas que apareçam em duas fotos.` : ""}
Transcreva o texto EXATAMENTE como está escrito: não corrija ortografia, acentuação, pontuação, concordância nem nada; não complete palavras; mantenha a divisão em parágrafos (uma linha em branco entre parágrafos) e junte as linhas de um mesmo parágrafo.
Palavra que você não conseguir ler: escreva [?]. Trecho riscado ou rasurado: não transcreva (a banca considera não escrito) e conte em "rasuras".
Se a primeira linha for um título separado do corpo do texto, ponha-o em "titulo" e não no texto.
Conte as linhas pautadas da folha ocupadas pelo corpo do texto (sem o título): cada linha com escrita conta uma, mesmo incompleta.
Responda somente com JSON: {"titulo":"","texto":"","linhas":0,"ilegiveis":0,"rasuras":0,"marcas":"nome, assinatura, iniciais ou desenho que identifique o candidato, se houver; senão vazio","aviso":"o que atrapalhou a leitura (foto cortada, tremida, escura), se algo; senão vazio"}`;
    try {
      const r = await sample.json(p, {images:R.fotos.map(f => f.blob), modelTier:"complex", cache:false, signal:R.ctl.signal});
      if (!r || typeof r.texto !== "string" || r.texto.trim().length < 20) throw {code:"invalid_json"};
      const lin = Math.round(+r.linhas);
      R.tr = {titulo:String(r.titulo || "").trim(), texto:r.texto.trim(), linhas:lin > 0 ? lin : redEstLinhas(r.texto), est:!(lin > 0), ilegiveis:+r.ilegiveis || 0, rasuras:+r.rasuras || 0, marcas:String(r.marcas || "").trim(), aviso:String(r.aviso || "").trim(), digitado:false};
      R.fase = "conferir";
    } catch(e){ R.fase = "proposta"; if (!e || e.code !== "cancelled") R.err = e; }
    R.ctl = null; redRender();
  }

  // ----- correção -----
  function redPrompt(p, tr){
    const cfg = redCfg(R.conc);
    const cole = (p.textos || []).length ? (p.resumo ? "Coletânea (RESUMO dos textos motivadores; o original não está aqui, então não dá para checar cópia literal):\n" : "Coletânea (textos motivadores):\n") + p.textos.map(t => `${t.titulo}: ${t.corpo}`).join("\n") : "Sem coletânea: o candidato escreveu só a partir da frase temática.";
    return `Você é examinador(a) da prova discursiva (redação) do concurso ${cfg.cargo || "TJ-SP Escrevente Técnico Judiciário, banca Fundação Vunesp (Edital 02/2026)"}. Corrija a redação abaixo com o rigor da banca, aplicando SÓ os critérios do edital.

CRITÉRIOS DO EDITAL (${cfg.itens ? cfg.itens.crit : "cap. XI, item 7.1"})
Espera-se um texto dissertativo-argumentativo em prosa, coerente, coeso e na norma-padrão, a partir da leitura dos textos auxiliares.
a) Tema: se o texto atende ao tema proposto. Fuga completa ao tema = nota zero total.
b) Estrutura (gênero/tipo de texto e coerência): fuga completa ao gênero = nota zero total. Avalia como a tese é sustentada e organizada na macroestrutura (introdução, desenvolvimento e conclusão); é imprescindível um posicionamento claro. Por ser dissertação-argumentativa, preza-se a objetividade: 1ª pessoa do singular e 2ª pessoa podem ser penalizadas, assim como a referência direta à situação de prova ("como afirma o texto I", "como solicitado nesta proposta"), porque o texto deve ter autonomia. Na coerência: compreensão dos textos de apoio, repertório, pertinência dos argumentos, encadeamento das ideias. Aspectos negativos: falta de partes da macroestrutura, falta de posicionamento, falta de autonomia, contradição, argumentos não desenvolvidos, conclusão que não decorre do exposto.
c) Língua (modalidade e registro): adequação à modalidade escrita e ao registro formal: concordância, regência, ortografia, acentuação, pontuação, precisão vocabular e grau de formalidade.
d) Coesão: anáforas, catáforas, substituições, conjunções. Aspectos negativos: conectivo inadequado ou ausente, texto em monobloco (sem parágrafos), quebras indevidas entre frases ou parágrafos, repetição excessiva do mesmo recurso coesivo, predominância de parágrafos muito curtos ou muito longos, de um só período.
Outras regras do edital: o título não é avaliado; repertório só vale se ligado ao tema e à tese; trechos copiados da coletânea ou paráfrase predominante dela levam à nota mínima em b, c e d; cópia predominante, identificação do candidato, texto não articulado ou recusa explícita dão nota zero.

ESCALA DESTE TREINO: ${cfg.media ? "a redação vale de 0 a 10 e aprova com 5, mas o edital não publica o peso de cada critério; o aplicativo usa a média dos 4." : "a prova vale de 0 a 40 e aprova com 24, mas o edital não publica o peso de cada critério."} Dê de 0 a 10 a cada um dos 4 critérios, em números inteiros: 10 = sem falhas relevantes; 8 a 9 = falhas pontuais; 6 a 7 = falhas recorrentes, mas o critério é cumprido; 4 a 5 = falhas graves ou frequentes; 1 a 3 = mal atende; 0 = não atende. Não aplique descontos por número de linhas: o aplicativo aplica.

PROPOSTA
Frase temática: ${p.tema}
${cole}

REDAÇÃO DO CANDIDATO (${tr.digitado ? "digitada por ele" : "transcrição conferida por ele"}; [?] = palavra que não deu para ler)
Título: ${tr.titulo || "(sem título)"}
Linhas na folha, sem o título: ${tr.linhas}${tr.est ? " (estimativa)" : ""}
Texto:
${tr.texto}

COMO CORRIGIR
- Aponte só desvios reais da norma-padrão; não troque escolhas válidas por gosto de estilo. Copie o trecho exatamente como está no texto do candidato.
- [?] é falha da leitura, não erro do candidato: não conte.
- No máximo 15 desvios, dos mais graves para os mais leves. No máximo 3 reescritas, dos trechos que mais custaram nota.
- Comentário de cada critério: o motivo da nota, em até 3 frases, citando o trecho quando ajudar.

Responda somente com JSON:
{"zero":"motivo que zera a redação pelo edital (fuga total ao tema ou ao gênero, cópia predominante, identificação, texto não articulado), ou vazio",
"tese":"a tese do candidato em uma frase, ou vazio se não há posicionamento claro",
"criterios":{"tema":{"nota":0,"comentario":""},"estrutura":{"nota":0,"comentario":""},"lingua":{"nota":0,"comentario":""},"coesao":{"nota":0,"comentario":""}},
"paragrafos":[{"n":1,"funcao":"introdução, desenvolvimento ou conclusão","comentario":"o que funciona e o que falta, em 1 ou 2 frases"}],
"desvios":[{"trecho":"trecho exato do candidato, até 15 palavras","correcao":"o mesmo trecho corrigido","tipo":"um destes: concordância, regência, crase, pontuação, ortografia, acentuação, colocação pronominal, emprego de pronome, conectivo, repetição, léxico, registro, outro","regra":"a regra em uma linha"}],
"interlocucao":["cada uso de 1ª pessoa do singular, 2ª pessoa ou referência à prova ou à coletânea, com o trecho"],
"copia":"trechos copiados ou parafraseados da coletânea, se houver; senão vazio",
"repertorio":"se o repertório está ligado à tese ou é citação solta, em uma frase; vazio se não há repertório",
"fortes":["até 3 pontos fortes"],
"reescritas":[{"original":"trecho do candidato","melhor":"versão reescrita","porque":"o ganho, em uma frase"}],
"metas":["3 metas objetivas para a próxima redação, da mais importante para a menos"]}`;
  }
  function redPromptPM(p, tr){
    const cole = (p.textos || []).length ? "Textos motivadores:\n" + p.textos.map(t => `${t.titulo}: ${t.corpo}`).join("\n") : "Sem textos motivadores: o candidato escreveu só a partir da frase-tema.";
    return `Você é examinador(a) da prova de redação do concurso de Soldado da Polícia Militar de Santa Catarina (Edital 002/CCP/2026 – CFP, banca Instituto AOCP). Corrija a redação abaixo com o rigor da banca, aplicando SÓ os critérios do edital (item 11).

O QUE O EDITAL PEDE (item 11.2): uma dissertação sobre o tema proposto, a partir de um ou mais textos motivadores; o texto deve apresentar valores, opiniões, crenças, hipóteses e ideias (os aspectos axiológicos ou cognitivos desse tipo de texto). O tema vem do conteúdo de Ordem Pública do edital: sistema de justiça criminal; políticas públicas de ordem pública e cidadania; ordem pública na Constituição de 1988 (competências das polícias militares; PM como força auxiliar e reserva do Exército; PM organizada com base na hierarquia e na disciplina).

COMO A NOTA É CALCULADA (item 11.5)
a) NC, nota de conteúdo, até 20 pontos: atendimento ao tema e seu desenvolvimento (informatividade e argumentação); coesão intra e entre parágrafos (referencial e sequencial, diversificada e recorrente); coerência (progressão, articulação, não contradição); atendimento à estrutura proposta (organização do texto dissertativo-argumentativo e dos parágrafos).
b) NE, número de erros no domínio da modalidade escrita: ortografia, morfossintaxe (concordância, regência, crase, colocação, flexão) e pontuação. Conte TODOS os erros reais.
c) TL, linhas escritas. O aplicativo calcula a nota final (NC − NE ÷ TL) e desconta 0,20 por linha abaixo de 20: não aplique esses descontos você mesmo.
Nota zero (item 11.13): fuga ao tema; letra ilegível; acentuada desestruturação na organização textual ou atentado ao pudor; texto em branco; qualquer identificação do candidato.

ESCALA DESTE TREINO: o edital não divide os 20 pontos de NC entre os aspectos. Dê de 0 a 5 a cada um dos 4, em números inteiros: 5 = sem falhas relevantes; 4 = falhas pontuais; 3 = falhas recorrentes, mas o aspecto é cumprido; 2 = falhas graves ou frequentes; 1 = mal atende; 0 = não atende.

PROPOSTA
Frase-tema: ${p.tema}
${cole}

REDAÇÃO DO CANDIDATO (${tr.digitado ? "digitada por ele" : "transcrição conferida por ele"}; [?] = palavra que não deu para ler)
Título: ${tr.titulo || "(sem título)"}
Linhas na folha, sem o título: ${tr.linhas}${tr.est ? " (estimativa)" : ""}
Texto:
${tr.texto}

COMO CORRIGIR
- Aponte só erros reais da norma-padrão; não troque escolhas válidas por gosto de estilo. Copie o trecho exatamente como está no texto do candidato.
- [?] é falha da leitura, não erro do candidato: não conte.
- "ne" é o total de erros de língua que você contou no texto inteiro (pode ser maior que a lista). Liste no máximo 15, dos mais graves para os mais leves. No máximo 3 reescritas, dos trechos que mais custaram nota.
- Comentário de cada aspecto: o motivo da nota, em até 3 frases, citando o trecho quando ajudar. Se o texto usar conhecimento sobre a PM ou a Constituição de forma errada, diga no comentário de tema.

Responda somente com JSON:
{"zero":"motivo que zera a redação pelo edital (fuga ao tema, desestruturação acentuada, identificação), ou vazio",
"tese":"a tese do candidato em uma frase, ou vazio se não há posicionamento claro",
"criterios":{"tema":{"nota":0,"comentario":""},"coesao":{"nota":0,"comentario":""},"coerencia":{"nota":0,"comentario":""},"estrutura":{"nota":0,"comentario":""}},
"ne":0,
"paragrafos":[{"n":1,"funcao":"introdução, desenvolvimento ou conclusão","comentario":"o que funciona e o que falta, em 1 ou 2 frases"}],
"desvios":[{"trecho":"trecho exato do candidato, até 15 palavras","correcao":"o mesmo trecho corrigido","tipo":"um destes: concordância, regência, crase, pontuação, ortografia, acentuação, colocação pronominal, emprego de pronome, conectivo, repetição, léxico, registro, outro","regra":"a regra em uma linha"}],
"copia":"trechos copiados ou parafraseados dos textos motivadores, se houver; senão vazio",
"repertorio":"se o conhecimento usado está ligado à tese ou é citação solta, em uma frase; vazio se não há",
"fortes":["até 3 pontos fortes"],
"reescritas":[{"original":"trecho do candidato","melhor":"versão reescrita","porque":"o ganho, em uma frase"}],
"metas":["3 metas objetivas para a próxima redação, da mais importante para a menos"]}`;
  }
  // Bombeiros PE (31/10/2026): 4 aspectos com os valores da Tabela 12.2; zero pelos casos do item 12.8
  function redPromptBPE(p, tr){
    const cole = (p.textos || []).length ? "Textos motivadores:\n" + p.textos.map(t => `${t.titulo}: ${t.corpo}`).join("\n") : "Sem textos motivadores: o candidato escreveu só a partir da frase-tema.";
    return `Você é examinador(a) da prova de redação do concurso de 2º Tenente do Corpo de Bombeiros Militar de Pernambuco (Edital de Abertura 002/2026, banca Instituto AOCP). Corrija a redação abaixo com o rigor da banca, aplicando SÓ os critérios do edital (item 12 e Tabela 12.2).

O QUE O EDITAL PEDE (item 12.2): uma dissertação sobre o tema proposto, a partir de um ou mais textos ou fragmentos; o texto deve apresentar valores, opiniões, crenças, hipóteses e ideias (os aspectos axiológicos ou cognitivos desse tipo de texto). De 15 a 20 linhas (item 12.6).

ASPECTOS E VALORES MÁXIMOS (Tabela 12.2), em números inteiros:
a) "tema", de 0 a 8: atendimento e desenvolvimento do tema; informatividade e argumentação.
b) "coesao", de 0 a 8: coesão intra e entre parágrafos (referencial e sequencial, diversificada e recorrente) e coerência (progressão, articulação, não contradição).
c) "estrutura", de 0 a 7: atendimento à estrutura textual proposta (organização do texto dissertativo-argumentativo e dos parágrafos).
d) "gramatica", de 0 a 7: modalidade gramatical: pontuação, grafia (inclusive legibilidade), concordância, regência e colocação pronominal.
Régua de cada aspecto: o máximo = sem falhas relevantes; cerca de 80% = falhas pontuais; cerca de 60% = falhas recorrentes, mas o aspecto é cumprido; cerca de 40% = falhas graves ou frequentes; 1 ou 2 = mal atende; 0 = não atende.
Nota zero (item 12.8): fuga ao tema; texto fora da tipologia exigida; acentuada desestruturação na organização textual ou atentado ao pudor; folha em branco ou letra ilegível; qualquer identificação do candidato. Não aplique descontos por número de linhas: o aplicativo avisa.

PROPOSTA
Frase-tema: ${p.tema}
${cole}

REDAÇÃO DO CANDIDATO (${tr.digitado ? "digitada por ele" : "transcrição conferida por ele"}; [?] = palavra que não deu para ler)
Título: ${tr.titulo || "(sem título)"}
Linhas na folha, sem o título: ${tr.linhas}${tr.est ? " (estimativa)" : ""}
Texto:
${tr.texto}

COMO CORRIGIR
- Aponte só desvios reais da norma-padrão; não troque escolhas válidas por gosto de estilo. Copie o trecho exatamente como está no texto do candidato.
- [?] é falha da leitura, não erro do candidato: não conte.
- No máximo 15 desvios, dos mais graves para os mais leves. No máximo 3 reescritas, dos trechos que mais custaram nota.
- Comentário de cada aspecto: o motivo da nota, em até 3 frases, citando o trecho quando ajudar.

Responda somente com JSON:
{"zero":"motivo que zera a redação pelo edital (item 12.8), ou vazio",
"tese":"a tese do candidato em uma frase, ou vazio se não há posicionamento claro",
"criterios":{"tema":{"nota":0,"comentario":""},"coesao":{"nota":0,"comentario":""},"estrutura":{"nota":0,"comentario":""},"gramatica":{"nota":0,"comentario":""}},
"paragrafos":[{"n":1,"funcao":"introdução, desenvolvimento ou conclusão","comentario":"o que funciona e o que falta, em 1 ou 2 frases"}],
"desvios":[{"trecho":"trecho exato do candidato, até 15 palavras","correcao":"o mesmo trecho corrigido","tipo":"um destes: concordância, regência, crase, pontuação, ortografia, acentuação, colocação pronominal, emprego de pronome, conectivo, repetição, léxico, registro, outro","regra":"a regra em uma linha"}],
"copia":"trechos copiados ou parafraseados dos textos motivadores, se houver; senão vazio",
"repertorio":"se o conhecimento usado está ligado à tese ou é citação solta, em uma frase; vazio se não há",
"fortes":["até 3 pontos fortes"],
"reescritas":[{"original":"trecho do candidato","melhor":"versão reescrita","porque":"o ganho, em uma frase"}],
"metas":["3 metas objetivas para a próxima redação, da mais importante para a menos"]}`;
  }
  // PC PE (31/10/2026): NC até 30 (apresentação e estrutura + desenvolvimento do tema), NE, TL; NPD = NC − 6 × NE ÷ TL (item 9.8.5)
  function redPromptPCPE(p, tr){
    const cole = (p.textos || []).length ? "Textos motivadores:\n" + p.textos.map(t => `${t.titulo}: ${t.corpo}`).join("\n") : "Sem textos motivadores: o candidato escreveu só a partir do tema.";
    const asp = (p.aspectos || []).length === 3 ? p.aspectos.map((a, i) => `${i + 1}. ${a}`).join("\n") : "A proposta não trouxe aspectos: avalie o desenvolvimento em três partes, 1. contexto e conceito do problema, 2. causas, riscos ou fatores envolvidos e 3. o papel da polícia, os limites legais ou as medidas possíveis.";
    return `Você é examinador(a) da prova discursiva do concurso de Agente de Polícia da Polícia Civil de Pernambuco (Edital nº 1 – PCPE, de 02/10/2026, banca Cebraspe). Corrija a redação abaixo com o rigor da banca, aplicando SÓ os critérios do edital (itens 9.1 e 9.8.5).

O QUE O EDITAL PEDE (item 9.1): redação acerca de tema relevante e atual na área de segurança pública, em até 30 linhas.
COMO A NOTA É CALCULADA (item 9.8.5)
a) NC, nota de conteúdo, até 30 pontos: a apresentação e a estrutura textuais e o desenvolvimento do tema.
b) NE, número de erros no domínio da modalidade escrita: aspectos de natureza gramatical, como grafia, morfossintaxe e propriedade vocabular. Conte TODOS os erros reais.
c) TL, linhas escritas. O aplicativo calcula a nota final (NPD = NC − 6 × NE ÷ TL): não aplique esse desconto você mesmo. Fragmento além da 30ª linha não é avaliado.
Nota zero: fuga ao tema ou ausência de texto (item 9.8.5, f).

ESCALA DESTE TREINO: o edital não divide os 30 pontos de NC. Dê, em números inteiros: "apresentacao" de 0 a 6 (organização em parágrafos, introdução, desenvolvimento e conclusão, clareza e progressão); "eixo1", "eixo2" e "eixo3" de 0 a 8 cada, um para cada aspecto pedido, abaixo, pela correção, pela pertinência e pela profundidade com que foi desenvolvido (8 = completo e correto; 6 = bom, com lacuna pontual; 4 = superficial ou parcialmente correto; 2 = mal abordado; 0 = não abordado ou errado).
Aspectos pedidos:
${asp}

PROPOSTA
Tema: ${p.tema}
${cole}

REDAÇÃO DO CANDIDATO (${tr.digitado ? "digitada por ele" : "transcrição conferida por ele"}; [?] = palavra que não deu para ler)
Título: ${tr.titulo || "(sem título)"}
Linhas na folha, sem o título: ${tr.linhas}${tr.est ? " (estimativa)" : ""}
Texto:
${tr.texto}

COMO CORRIGIR
- Aponte só erros reais da norma-padrão; não troque escolhas válidas por gosto de estilo. Copie o trecho exatamente como está no texto do candidato.
- [?] é falha da leitura, não erro do candidato: não conte.
- "ne" é o total de erros de língua que você contou no texto inteiro (pode ser maior que a lista). Liste no máximo 15, dos mais graves para os mais leves. No máximo 3 reescritas, dos trechos que mais custaram nota.
- Comentário de cada critério: o motivo da nota, em até 3 frases, citando o trecho quando ajudar. Se o texto usar conhecimento jurídico ou policial de forma errada, diga no comentário do aspecto.

Responda somente com JSON:
{"zero":"motivo que zera a redação pelo edital (fuga ao tema ou ausência de texto), ou vazio",
"tese":"a tese do candidato em uma frase, ou vazio se não há posicionamento claro",
"criterios":{"apresentacao":{"nota":0,"comentario":""},"eixo1":{"nota":0,"comentario":""},"eixo2":{"nota":0,"comentario":""},"eixo3":{"nota":0,"comentario":""}},
"ne":0,
"paragrafos":[{"n":1,"funcao":"introdução, desenvolvimento ou conclusão","comentario":"o que funciona e o que falta, em 1 ou 2 frases"}],
"desvios":[{"trecho":"trecho exato do candidato, até 15 palavras","correcao":"o mesmo trecho corrigido","tipo":"um destes: concordância, regência, crase, pontuação, ortografia, acentuação, colocação pronominal, emprego de pronome, conectivo, repetição, léxico, registro, outro","regra":"a regra em uma linha"}],
"copia":"trechos copiados ou parafraseados dos textos motivadores, se houver; senão vazio",
"repertorio":"se o conhecimento usado está ligado ao tema ou é citação solta, em uma frase; vazio se não há",
"fortes":["até 3 pontos fortes"],
"reescritas":[{"original":"trecho do candidato","melhor":"versão reescrita","porque":"o ganho, em uma frase"}],
"metas":["3 metas objetivas para a próxima redação, da mais importante para a menos"]}`;
  }
  // conteúdo menos erros por linha: PM SC, NPR = NC − NE ÷ TL (item 11.5, e), menos 0,20 por linha abaixo de 20 (11.5, g), zero por fuga
  // ao tema (11.13, a); PC PE (31/10/2026), NPD = NC − 6 × NE ÷ TL (item 9.8.5, d), nota negativa vira zero (9.8.5, e), zero por fuga (f)
  function redNotasNC(res, linhas, c){
    const n = {}, aj = [], it = c.itens || {};
    c.crit.forEach(([k]) => { const v = Math.round(+(((res.criterios || {})[k] || {}).nota)); n[k] = isFinite(v) ? Math.max(0, Math.min(redMax(c, k), v)) : 0; });
    const ne = Math.max(Math.round(+res.ne) || 0, Array.isArray(res.desvios) ? res.desvios.length : 0), tl = Math.max(1, +linhas || 0);
    let zero = String(res.zero || "").trim();
    if (!zero && (c.temaKeys || ["tema"]).reduce((s, k) => s + (n[k] || 0), 0) === 0) zero = `Fuga ao tema (${it.tema || "edital"}).`;
    if (zero){ c.crit.forEach(([k]) => { n[k] = 0; }); return {n, total:0, zero, aj, nc:0, ne, tl}; }
    const nc = c.crit.reduce((s, [k]) => s + n[k], 0);
    let total = nc - (c.fne || 1) * ne / tl;
    if (c.linMin && linhas > 0 && linhas < c.linMin){ const f = c.linMin - linhas, pen = f * (c.penLin || 0); total -= pen; aj.push(`${f} linha${f > 1 ? "s" : ""} abaixo do mínimo de ${c.linMin}: menos ${redNum(pen)} ponto${pen >= 2 ? "s" : ""} (item 11.5, g).`); }
    if (c.linMax && linhas > c.linMax) aj.push(`Mais de ${c.linMax} linhas: na prova, o que passa da ${c.linMax}ª não é lido${it.linMax ? ` (${it.linMax})` : ""}. Aqui o texto inteiro foi corrigido.`);
    return {n, total:Math.max(0, Math.round(total * 100) / 100), zero:"", aj, nc, ne, tl};
  }
  // Bombeiros PE: a soma dos 4 aspectos (Tabela 12.2); linhas fora de 15 a 20 tiram pontos que o edital não quantifica (item 12.8.1)
  function redNotasAsp(res, linhas, c){
    const n = {}, aj = [];
    c.crit.forEach(([k]) => { const v = Math.round(+(((res.criterios || {})[k] || {}).nota)); n[k] = isFinite(v) ? Math.max(0, Math.min(redMax(c, k), v)) : 0; });
    let zero = String(res.zero || "").trim();
    if (!zero && n.tema === 0) zero = "Fuga ao tema (item 12.8, a).";
    if (!zero && n.estrutura === 0) zero = "Texto fora da tipologia dissertativa ou com acentuada desestruturação (item 12.8, b e c).";
    if (zero){ c.crit.forEach(([k]) => { n[k] = 0; }); return {n, total:0, zero, aj}; }
    if (linhas > 0 && linhas < 15) aj.push("Menos de 15 linhas: o edital tira pontos por isso, sem dizer quantos (item 12.8.1). Aqui a nota não foi reduzida; na prova, seria.");
    if (linhas > 20) aj.push("Mais de 20 linhas: na prova, o que passa da 20ª é desconsiderado (item 12.6). Aqui o texto inteiro foi corrigido.");
    return {n, total:c.crit.reduce((s, [k]) => s + n[k], 0), zero:"", aj};
  }
  // regras do edital aplicadas aqui: zero por tema/gênero/linhas; ≤ 20 linhas tira a nota máxima de língua e coesão; ≤ 15 tira mais 1
  function redNotas(res, linhas){
    const cfg = redCfg(R.conc);
    if (cfg.modo === "nc") return redNotasNC(res, linhas, cfg);
    if (cfg.modo === "aspectos") return redNotasAsp(res, linhas, cfg);
    const n = {}, aj = [], it = cfg.itens || {tema:"item 7.1, a", genero:"item 7.1, b", lin7:"item 8, h", lc:"item 10, d"};
    RED_CRIT.forEach(([k]) => { const v = Math.round(+(((res.criterios || {})[k] || {}).nota)); n[k] = isFinite(v) ? Math.max(0, Math.min(10, v)) : 0; });
    let zero = String(res.zero || "").trim();
    if (!zero && n.tema === 0) zero = `Fuga ao tema (${it.tema}).`;
    if (!zero && n.estrutura === 0) zero = `Fuga ao gênero dissertativo-argumentativo (${it.genero}).`;
    if (!zero && linhas > 0 && linhas <= 7) zero = `7 linhas ou menos (${it.lin7}).`;
    if (zero){ RED_CRIT.forEach(([k]) => { n[k] = 0; }); return {n, total:0, zero, aj}; }
    if (linhas > 0 && linhas <= 20){ ["lingua", "coesao"].forEach(k => { if (n[k] > 9) n[k] = 9; }); aj.push(`Com 20 linhas ou menos, língua e coesão não chegam à nota máxima (${it.lc}).`); }
    if (linhas > 0 && linhas <= 15){
      // TRF3: a nota vai de 0 a 10 e aqui é a média dos 4 critérios, então 1 ponto da nota = 4 na escala de 0 a 10 do critério
      const d = cfg.media ? 4 : 1;
      ["lingua", "coesao"].forEach(k => { n[k] = Math.max(0, n[k] - d); });
      aj.push(cfg.media ? `Com 15 linhas ou menos, menos 1 ponto da nota em língua e em coesão (${it.lc}).` : "Com 15 linhas ou menos, menos 1 ponto em língua e em coesão (item 10, d; aqui na escala de 10).");
    }
    const soma = RED_CRIT.reduce((s, [k]) => s + n[k], 0);
    return {n, total:cfg.media ? Math.round(soma / RED_CRIT.length * 100) / 100 : soma, zero:"", aj};
  }
  // 21/10/2026: desvio só fica se o trecho estiver no texto do candidato e uma revisão independente confirmar a regra
  // (com o código da base de regras da Central, quando o tipo tem regra lá). Os descartados saem da contagem.
  const RED_SECS = {"concordância":["Concordância verbal","Concordância nominal"], "regência":["Regência verbal","Regência nominal"], "crase":["Crase"], "pontuação":["Pontuação"], "ortografia":["Ortografia e palavras que confundem","Hífen"], "acentuação":["Acentuação gráfica"], "colocação pronominal":["Colocação pronominal"], "emprego de pronome":["Classes de palavras"], "conectivo":["Coesão e reescrita","Classes de palavras"]};
  async function redConferirDesvios(ds, texto, signal){
    if (!ds.length) return {lista:[], descartados:0};
    const no = " " + nz(texto) + " ";
    const vis = ds.filter(x => nz(x.trecho).length >= 2 && no.includes(" " + nz(x.trecho) + " "));
    let descartados = ds.length - vis.length;
    if (!vis.length) return {lista:[], descartados};
    const f = await leiDados("REF-NORMA").catch(() => null);
    const regras = f ? f.arts.map(a => `## ${a[0]}\n` + a[1].map(y => y[0]).join("\n")).join("\n\n") : "";   // a base inteira: a regra certa pode estar em outra seção (onde/aonde está em Ortografia)
    const p = `Você é revisor da norma-padrão do português. Para cada desvio apontado numa redação, diga se é mesmo um desvio da norma-padrão (e não questão de estilo) e, quando houver, qual regra da base abaixo ele contraria. Seja rigoroso: se a forma do candidato também é aceita pela norma, se depende de gosto ou se a regra tem divergência entre gramáticos (a base diz "a Central não cobra"), responda false.${regras ? `\n\nBASE DE REGRAS:\n<<<\n${regras}\n>>>` : ""}\n\nDESVIOS:\n${vis.map((x, i) => `${i + 1}. tipo ${x.tipo}: "${x.trecho}" → "${x.correcao}" (${x.regra})`).join("\n")}\n\nResponda só com JSON: {"desvios":[{"i":1,"confirmado":true,"codigo":"NP-XX-NN da regra, ou string vazia","motivo":"uma frase"}]}`;
    const res = await sample.json(p, {modelTier:"complex", cache:false, signal});
    const js = (res && Array.isArray(res.desvios)) ? res.desvios : [];
    const cods = new Set(regras.match(/\bNP-[A-Z]{2}-\d{2}\b/g) || []);
    const lista = vis.filter((x, i) => {
      const j = js.find(y => +y.i === i + 1); if (!j || j.confirmado !== true) return false;
      const c = String(j.codigo || "").trim();
      if (RED_SECS[x.tipo]){ if (!cods.has(c)) return false; x.codigo = c; }
      return true;
    });
    descartados += vis.length - lista.length;
    return {lista, descartados};
  }
  // 10/12/2026 (v226): a resposta do corretor (Claude, ou o Gemini quando o Claude está no limite) vira o resultado. Sem signal = veio
  // colada do Gemini: os desvios só passam pela conferência local (o trecho tem de existir no texto), sem a revisão pela IA.
  function redDesviosLocal(ds, texto){ const no = " " + nz(texto) + " ", vis = ds.filter(x => nz(x.trecho).length >= 2 && no.includes(" " + nz(x.trecho) + " ")); return {lista:vis, descartados:ds.length - vis.length}; }
  async function redAplicar(res, p, tr, signal){
    const cfg = redCfg(R.conc), CR = cfg.crit;
    if (!res || !res.criterios || CR.some(([k]) => !res.criterios[k] || !isFinite(+res.criterios[k].nota))) throw {code:"invalid_json"};
    const arr = (v, m) => (Array.isArray(v) ? v : []).slice(0, m);
    const S = v => String(v == null ? "" : v).trim();
    const limpo = {tese:S(res.tese), zero:S(res.zero), copia:S(res.copia), repertorio:S(res.repertorio),
      com:Object.fromEntries(CR.map(([k]) => [k, S(res.criterios[k].comentario)])),
      paragrafos:arr(res.paragrafos, 12).map(x => ({n:+x.n || 0, funcao:S(x.funcao), comentario:S(x.comentario)})),
      desvios:arr(res.desvios, 15).map(x => ({trecho:S(x.trecho), correcao:S(x.correcao), tipo:S(x.tipo).toLowerCase(), regra:S(x.regra)})).filter(x => x.trecho && x.correcao && x.trecho !== x.correcao),
      interlocucao:arr(res.interlocucao, 8).map(S).filter(Boolean), fortes:arr(res.fortes, 3).map(S).filter(Boolean),
      reescritas:arr(res.reescritas, 3).map(x => ({original:S(x.original), melhor:S(x.melhor), porque:S(x.porque)})).filter(x => x.original && x.melhor),
      metas:arr(res.metas, 3).map(S).filter(Boolean)};
    const cd = signal ? await redConferirDesvios(limpo.desvios, tr.texto, signal) : redDesviosLocal(limpo.desvios, tr.texto);
    limpo.desvios = cd.lista; limpo.descartados = cd.descartados;
    res.desvios = cd.lista; res.ne = Math.max(cd.lista.length, (Math.round(+res.ne) || 0) - cd.descartados);
    const nt = redNotas(res, tr.linhas);
    R.id = R.id || redNovoId();
    R.res = {id:R.id, criado_em:today(), em:new Date().toISOString(), concurso:R.conc, prop:p, titulo:tr.titulo, texto:tr.texto, linhas:tr.linhas, linhas_est:tr.est, digitado:tr.digitado,
      notas:nt.n, total:nt.total, zero:nt.zero, aj:nt.aj, res:limpo, cad:[], plano:R.ctx ? {d:R.ctx.d, ii:R.ctx.ii} : null};
    if (cfg.modo === "nc") Object.assign(R.res, {nc:nt.nc, ne:nt.ne, tl:nt.tl});
    if (!signal) R.res.gemini = true;   // veio colada do Gemini
    R.fase = "resultado";
    redSalvar(R.id, R.res).then(ok => { if (ok && R.ctx) redNoPlano(R.ctx, R.id, nt.total); });
    try { localStorage.removeItem("cad-red-texto"); } catch(e){}
  }
  async function redCorrigir(){
    if (R.ctl) R.ctl.abort();
    R.fase = "corrigindo"; R.err = null; R.ctl = new AbortController(); redRender();
    const p = R.prop, tr = R.tr;
    try {
      const cfg = redCfg(R.conc), CR = cfg.crit;
      const fp = ({[RED_PM]:redPromptPM, [RED_BPE]:redPromptBPE, [RED_PCPE]:redPromptPCPE})[R.conc] || redPrompt;
      const res = await sample.json(fp(p, tr), {modelTier:"complex", cache:false, signal:R.ctl.signal});
      await redAplicar(res, p, tr, R.ctl.signal);
    } catch(e){ R.fase = R.tr && !R.tr.digitado ? "conferir" : "proposta"; if (!e || e.code !== "cancelled") R.err = e; }
    R.ctl = null; redRender();
  }
  function redNoPlano(c, id, total){
    const cfg = redCfg(R.conc);
    savePlano(c.d, p => { p.res = p.res || {}; p.res[c.ii] = {red:id, nota:total, max:cfg.max, min:cfg.min, c:R.conc, d:"D:Língua Portuguesa"}; p.feitos = p.feitos || {}; p.em = p.em || {}; p.feitos[c.ii] = true; p.em[c.ii] = today(); });
    R.ctx = null; redCtxHtml(); toast(`Nota ${redNum(total)}/${cfg.max} lançada no plano.`);
  }
  // desvio de língua → Caderno de Erros, como questão de 2 alternativas (o trecho como escreveu × o corrigido)
  async function redCaderno(doc, i){
    const x = doc.res.desvios[i];
    if (!x || !db || readOnly || (doc.cad || []).includes(i)) return false;
    const t = today(), certoA = Math.random() < 0.5;
    const dc = redConcDoc(doc), asn = ({[RED_PM]:RED_ASSUNTO_PM, [RED_BPE]:RED_ASSUNTO_BPE, [RED_PCPE]:RED_ASSUNTO_PCPE})[dc] || RED_ASSUNTO;
    const e = {criado_em:t, concurso:dc, banca:redCfg(dc).banca, disciplina:"Língua Portuguesa", assunto:asn[x.tipo] || "Redação: norma-padrão",
      enunciado:`Na sua redação de ${br(doc.criado_em)} (tema: ${doc.prop.tema}), qual versão do trecho segue a norma-padrão?`,
      alternativas:certoA ? {A:x.correcao, B:x.trecho} : {A:x.trecho, B:x.correcao}, marcada:certoA ? "B" : "A", gabarito:certoA ? "A" : "B", causa:"conteudo",
      regra:x.regra || `${x.tipo}: ${x.correcao}`, explicacao:`Você escreveu: “${x.trecho}”. Na norma-padrão: “${x.correcao}”.${x.regra ? " " + x.regra : ""}`, fonte:"Correção de redação feita por IA: confira a regra na gramática.",
      qid:"", origem:"redacao", etapa:0, dominada:false, proxima_revisao:addDays(t, 1), historico:[]};
    try { await db.collection("erros").add(e); } catch(err){ handleWriteError(err); return false; }
    doc.cad = (doc.cad || []).concat(i);
    db.collection("redacoes").doc(doc.id).update({cad:doc.cad}).catch(() => {});
    return true;
  }

  // ----- painel da direita -----
  const redChip = (t, cfg) => (cfg = cfg || redCfg(R.conc), t >= cfg.min ? `<span class="chip done">acima do mínimo de ${cfg.min}</span>` : `<span class="chip warn">abaixo de ${cfg.min}: reprovaria</span>`);
  function redResHtml(d, salvo, ver){
    const r = d.res || {}, cfg = redCfg(redConcDoc(d)), CR = cfg.crit, E = cfg.esc;
    let h = `<div class="result red-res"><div class="red-score"><div><div class="score">${redNum(d.total)}<small>/${cfg.max}</small></div><div class="hint">nota estimada · ${br(d.criado_em)}</div></div><div class="meta">${redChip(d.total, cfg)}${d.plano ? `<span class="chip">plano de ${br(d.plano.d)}</span>` : ""}</div></div>`;
    h += `<p class="red-tema sm">${esc(d.prop.tema)}</p>`;
    if (d.gemini) h += `<p class="hint">Correção feita pelo Gemini com os critérios do edital; as regras de linhas e nota zero foram aplicadas aqui. Os desvios citados foram conferidos no seu texto.</p>`;
    if (d.auto) h += `<p class="hint">Autocorreção pelos critérios do edital, feita no Modo sem IA. Quando a IA voltar, você pode refazer com a correção completa (desvios de língua e reescritas).</p>`;
    if (d.zero) h += `<div class="notice"><b>Nota zero pelo edital:</b> ${esc(d.zero)}</div>`;
    h += `<div class="red-crits">${CR.map(([k, nome, l]) => { const M = redMax(cfg, k); return `<div class="red-crit"><div class="rc-h"><span>${l}) ${nome}</span><b>${d.notas[k]}/${M}</b></div><div class="rc-bar" aria-hidden="true"><i style="width:${d.notas[k] / M * 100}%" class="${d.notas[k] >= 0.8 * M ? "ok" : d.notas[k] < 0.6 * M ? "no" : ""}"></i></div>${r.com && r.com[k] ? `<p>${esc(r.com[k])}</p>` : ""}</div>`; }).join("")}</div>`;
    if (cfg.modo === "nc" && d.nc != null){ const f = cfg.fne || 1; h += `<div class="box"><b>Como a nota saiu (${esc((cfg.itens || {}).nota || "edital")})</b><span>Conteúdo ${d.nc} − ${f > 1 ? f + " × " : ""}erros de língua ${d.ne} ÷ ${d.tl} linhas (${redNum(f * d.ne / Math.max(1, d.tl))})${d.aj && d.aj.some(x => /abaixo do mínimo/.test(x)) ? " − linhas que faltaram" : ""} = <b>${redNum(d.total)}</b></span></div>`; }
    h += `<p class="hint" style="margin:0">Estimativa de treino: o edital vale ${cfg.max} e aprova com ${cfg.min}${cfg.peso ? `; ${cfg.peso}` : `, mas não publica o peso de cada critério; ${cfg.media ? `aqui cada um vai de 0 a ${E} e a nota é a média dos 4` : `aqui cada um vale ${E}`}`}. A nota dada por IA oscila de uma correção para outra: acompanhe os desvios e o critério mais fraco, não o número. ${d.linhas} linhas${d.linhas_est ? " (estimadas)" : ""}.${d.prop.resumo ? " Cópia literal da coletânea não foi checada (a Central guarda só o resumo dos textos)." : ""}</p>`;
    if (d.aj && d.aj.length) h += `<div class="notice">${d.aj.map(esc).join(" ")}</div>`;
    if (r.tese) h += `<div class="box"><b>Sua tese, como a banca leria</b><span>${esc(r.tese)}</span></div>`;
    else if (!d.zero) h += `<div class="notice">A correção não encontrou uma tese clara: ${esc(cfg.tese)}</div>`;
    if (r.metas && r.metas.length) h += `<div class="box red-metas"><b>Metas para a próxima</b><ol>${r.metas.map(m => `<li>${esc(m)}</li>`).join("")}</ol></div>`;
    if (r.desvios && r.desvios.length){
      const falta = r.desvios.map((x, i) => i).filter(i => !(d.cad || []).includes(i));
      h += `<div class="red-sec"><div class="panel-head"><h3>${cfg.modo === "nc" ? "Erros de língua (cada um conta na nota)" : "Desvios de língua e coesão"} (${r.desvios.length})</h3>${salvo && falta.length && db && !readOnly ? `<button class="btn sm" type="button" data-red="cadtodos">Mandar ${falta.length > 1 ? `os ${falta.length}` : "o desvio"} para o Caderno</button>` : ""}</div>
        <p class="hint" style="margin:0">Cada desvio foi conferido: o trecho está no seu texto e uma revisão independente confirmou o erro${r.descartados ? `; ${r.descartados} ${r.descartados > 1 ? "apontados não se confirmaram e saíram" : "apontado não se confirmou e saiu"} da lista e da contagem` : ""}.</p>
        <ul class="red-devs">${r.desvios.map((x, i) => `<li><div class="rd-par"><s>${esc(x.trecho)}</s><span aria-hidden="true">→</span><b>${esc(x.correcao)}</b></div><div class="rd-info"><span class="chip">${esc(x.tipo || "outro")}</span>${x.codigo ? `<span class="chip done">${esc(x.codigo)}</span>` : ""}<span>${esc(x.regra)}</span>${salvo && db && !readOnly ? ((d.cad || []).includes(i) ? `<span class="chip done">no Caderno</span>` : `<button class="lnk" type="button" data-red="cad" data-i="${i}">mandar para o Caderno</button>`) : ""}</div></li>`).join("")}</ul>
        <p class="hint" style="margin:0">No Caderno, cada desvio vira uma questão de duas versões do trecho e volta na revisão espaçada, com questão espelho no estilo ${esc(cfg.nome)}.</p></div>`;
    }
    if (r.interlocucao && r.interlocucao.length) h += `<div class="red-sec"><h3>Interlocução (1ª pessoa, 2ª pessoa, “o texto I”)</h3><ul>${r.interlocucao.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
    if (r.copia) h += `<div class="red-sec"><h3>Cópia ou paráfrase da coletânea</h3><p>${esc(r.copia)}</p></div>`;
    if (r.repertorio) h += `<div class="red-sec"><h3>Repertório</h3><p>${esc(r.repertorio)}</p></div>`;
    if (r.paragrafos && r.paragrafos.length) h += `<div class="red-sec"><h3>Parágrafo a parágrafo</h3><ol class="red-pars">${r.paragrafos.map(x => `<li><b>${esc(x.funcao)}</b> ${esc(x.comentario)}</li>`).join("")}</ol></div>`;
    if (r.reescritas && r.reescritas.length) h += `<div class="red-sec"><h3>Reescritas</h3>${r.reescritas.map(x => `<div class="red-rw"><p class="o">${esc(x.original)}</p><p class="m">${esc(x.melhor)}</p>${x.porque ? `<p class="hint">${esc(x.porque)}</p>` : ""}</div>`).join("")}</div>`;
    if (r.fortes && r.fortes.length) h += `<div class="red-sec"><h3>O que já funciona</h3><ul>${r.fortes.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
    if (d.prop.eixos && d.prop.eixos.length) h += `<div class="red-sec"><h3>Caminhos de tese que o tema permitia</h3><ul>${d.prop.eixos.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
    h += `<details class="red-regras"><summary>${d.digitado ? "Texto corrigido" : "Transcrição corrigida"}</summary>${d.titulo ? `<p><b>${esc(d.titulo)}</b></p>` : ""}${esc(d.texto).split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, " ")}</p>`).join("")}</details>`;
    h += `<p class="hint" style="margin:0">Correção feita por IA com os critérios do edital: use como treino e confira as regras de gramática antes de fixar.</p>`;
    h += `<div class="row"><button class="btn primary" type="button" data-red="refazer">Reescrever este tema</button><button class="btn" type="button" data-red="nova">${ver ? "Voltar ao histórico" : "Nova redação"}</button></div></div>`;
    return h;
  }
  function redHistHtml(){
    const cs = redCorrigidas();
    if (!cs.length) return "";
    const ult = cs.slice(0, 3), med = k => ult.reduce((s, d) => s + d.notas[k], 0) / ult.length;
    const cfg = redCfg(R.conc), CR = cfg.crit;
    const fraco = CR.slice().sort((a, b) => med(a[0]) / redMax(cfg, a[0]) - med(b[0]) / redMax(cfg, b[0]))[0];
    const mt = ult.reduce((s, d) => s + d.total, 0) / ult.length;
    let h = `<div class="red-sec"><div class="panel-head"><h3>Suas redações (${cs.length})</h3><span class="hint">média das últimas ${ult.length}: <b>${num1(mt).replace(",0", "")}/${cfg.max}</b></span></div>`;
    if (ult.length >= 2) h += `<p class="hint" style="margin:0">Critério mais fraco nas últimas ${ult.length}: <b>${fraco[1]}</b> (${num1(med(fraco[0])).replace(",0", "")}/${redMax(cfg, fraco[0])}). É ele que a próxima redação tem de atacar.</p>`;
    h += `<ul class="red-hist">${cs.slice(0, 12).map(d => `<li><button type="button" data-red="ver" data-id="${esc(d.id)}"><span class="rh-n ${d.total >= cfg.min ? "ok" : "no"}">${redNum(d.total)}</span><span class="rh-t"><b>${esc(clip(d.prop.tema, 80))}</b><small>${br(d.criado_em)} · ${CR.map(([k, , l]) => `${l.toUpperCase()} ${d.notas[k]}`).join(" · ")}</small></span></button></li>`).join("")}</ul></div>`;
    return h;
  }
  const redWait = (t, s) => `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div><b>${t}</b><div class="hint">${s}</div></div></div><div class="row"><button class="btn ghost sm" type="button" data-red="parar">Cancelar</button></div>`;
  function redRender(){
    if (G.mode !== "red") return;
    redTrilha();
    const box = $("g-play");
    $("g-nav").hidden = true; $("g-stop").hidden = true;
    $("g-progress").textContent = R.fase === "resultado" ? "Corrigida" : R.fase === "conferir" ? "Confira a transcrição" : "";
    let h = R.err ? `<div class="notice">Não saiu: ${esc(redErrTxt(R.err))}</div>` : "";
    if (R.ctx && R.fase !== "resultado") h += `<div class="hint">Redação do plano: ${esc(R.ctx.w)}.</div>`;
    const cfg = redCfg(R.conc);
    if (R.fase === "gerando") h += redWait("Montando uma proposta inédita", cfg.gerando ? cfg.gerando : R.conc === RED_PM ? "Textos motivadores e frase-tema de Ordem Pública, como no edital da PM SC. Leva de 15 s a 1 min." : "Coletânea de 3 textos e frase temática no padrão Vunesp. Leva de 15 s a 1 min.");
    else if (R.fase === "lendo") h += redWait(`Lendo ${R.fotos.length > 1 ? `as ${R.fotos.length} fotos` : "a foto"} da folha`, "A transcrição sai sem correção nenhuma, para você conferir. Leva de 30 s a 2 min.");
    else if (R.fase === "corrigindo") h += redWait("Corrigindo pelos critérios do edital", cfg.corrigindo ? cfg.corrigindo : R.conc === RED_PM ? "Conteúdo (tema, coesão, coerência e estrutura) e a contagem de erros de língua, com as reescritas. Leva de 30 s a 2 min." : "Tema, estrutura e coerência, língua e coesão, com os desvios e as reescritas. Leva de 30 s a 2 min.");
    else if (R.fase === "proposta" && R.prop){
      h += redPropHtml(R.prop) + redRegras();
      const tm = redTimer(), min = parseInt(cfg.tempo, 10) || 60, resta = tm ? redResta(tm) : 0;
      h += pjHtml(R.prop);
      h += `<div class="box red-tempo"><b>Agora escreva</b><span class="hint">À mão, numa folha pautada, em até ${esc(cfg.tempo)}. ${cfg.mire || `Mire de ${cfg.linhas} linhas.`}</span>
        ${tm ? `<div class="rt-big${resta ? "" : " fim"}"><span>${resta ? "Faltam" : "Tempo esgotado"}</span><b data-red-tempo>${redMMSS(resta)}</b><small>${resta ? `até ${new Date(tm.ini + tm.min * 60000).toLocaleTimeString("pt-BR", {hour:"2-digit", minute:"2-digit"})}` : "termine a frase e conte as linhas"}</small></div>` : ""}
        <div class="row">${tm ? `<button class="btn primary" type="button" data-red="irfoto">📷 Terminei: mandar a foto</button><button class="btn ghost" type="button" data-red="timerstop">${resta ? "Parar o cronômetro" : "Zerar"}</button>` : `<button class="btn primary big" type="button" data-red="timer" data-min="${min}">⏱ Começar os ${min} min</button><button class="btn ghost" type="button" data-red="irfoto">Já escrevi: mandar a foto</button>`}</div></div>`;
    }
    else if (R.fase === "conferir" && R.tr){
      const t = R.tr, avisos = [t.ilegiveis ? `${t.ilegiveis} palavra${t.ilegiveis > 1 ? "s" : ""} não deu para ler ([?])` : "", t.rasuras ? `${t.rasuras} trecho${t.rasuras > 1 ? "s" : ""} rasurado${t.rasuras > 1 ? "s" : ""} (a banca considera não escrito)` : "", t.marcas ? `marca que identifica: ${t.marcas} (na prova, isso zera)` : "", t.aviso].filter(Boolean);
      h += `<div class="red-conf"><p class="hint" style="margin:0">Confira com a folha: conserte <b>só o que a leitura errou</b> e troque os [?] pelo que você escreveu. Não corrija os seus próprios erros: eles são o que vai ser avaliado.</p>
        ${avisos.length ? `<div class="notice">${avisos.map(esc).join(" · ")}</div>` : ""}
        <label class="field">Título (opcional, não é avaliado)<input id="rc-titulo" type="text" value="${esc(t.titulo)}"></label>
        <label class="field">Texto<textarea id="rc-texto" class="red-ta" spellcheck="false">${esc(t.texto)}</textarea></label>
        <label class="field rc-lin">Linhas na folha, sem o título<input id="rc-linhas" type="number" inputmode="numeric" min="1" max="60" value="${t.linhas}"></label>
        <span class="hint">${t.est ? "Estimativa: conte na folha e corrija." : "O Claude contou; confira na folha."} ${esc(cfg.conf)}</span>
        <div class="row"><button class="btn primary" type="button" data-red="corrigir">Corrigir</button><button class="btn ghost" type="button" data-red="voltar">Voltar</button></div></div>`;
    }
    else if (R.fase === "auto" && R.tr) h += redAutoHtml();
    else if (R.fase === "resultado" && R.res) h += redResHtml(R.res, true);
    else if (R.fase === "ver" && R.ver) h += redResHtml(R.ver, true, true);
    else {
      const nRed = redCorrigidas().length;
      h += `<div class="red-ini"><span class="eyebrow">Redação no padrão ${esc(cfg.nome)}</span><b>${nRed ? "Próxima redação" : "Sua primeira redação"}</b><span>Nota pelos critérios do edital (${cfg.desc ? cfg.desc : R.conc === RED_PM ? "conteúdo menos erros de língua por linha, de 0 a 20" : cfg.media ? "4 critérios, nota de 0 a 10" : "4 critérios, de 0 a 40"})${cfg.min ? `; abaixo de ${cfg.min} elimina` : ""}. Você escreve à mão em ${esc(cfg.tempo.split(" (")[0])}, fotografa a folha e recebe os desvios, as reescritas e 3 metas.</span><div class="row"><button class="btn primary big" type="button" data-red="abrir">Abrir a proposta</button></div></div>`;
      if (redBanco().length) h += `<button type="button" class="du-abre ts-abre" data-paragrafo><b>Monte o parágrafo · 4 min, sem escrever</b><span>Ponha as frases na ordem e veja a função de cada uma: ideia, explicação, exemplo, fechamento.</span></button><button type="button" class="du-abre ts-abre" data-tese><b>Tese certa · 3 min, sem escrever</b><span>5 temas: ache a frase que serve de tese e o argumento que a sustenta.</span></button><button type="button" class="du-abre ts-abre" data-repert><b>Repertório da Constituição · 4 min</b><span>8 temas: ache o artigo que sustenta cada um e veja a frase pronta para citar.</span></button>`;
      h += redRegras() + redHistHtml();
    }
    box.innerHTML = h;
  }
  function redAbrir(ctx){
    R.ctx = ctx || null;
    if (ctx && ctx.conc && RED_CFG[ctx.conc] && ctx.conc !== R.conc){ R.conc = ctx.conc; R.prop = null; R.id = null; R.tr = null; R.res = null; if (R.fase !== "ver") R.fase = "inicio"; }
    if (ctx && ctx.prop){ const sel = $("r-prop"); redOpts(); if ([...sel.options].some(o => o.value === ctx.prop)) sel.value = ctx.prop; redOpts(); }
    setMode("red"); setTab("gerador"); window.scrollTo({top:0, behavior:"smooth"});
  }

  // ----- eventos -----
  $("r-conc").addEventListener("change", e => {
    R.conc = e.target.value; R.ctx = null; R.prop = null; R.id = null; R.tr = null; R.res = null; R.ver = null; R.err = null; R.fase = "inicio";
    $("r-prop").value = ""; redLeft(); redRender();
  });
  $("r-prop").addEventListener("change", () => { R.prop = null; R.id = null; if (R.fase === "proposta") R.fase = "inicio"; redOpts(); redRender(); });
  $("r-prop-go").addEventListener("click", () => { R.err = null; redProposta(); if (matchMedia("(max-width:900px)").matches) $("gen-play").scrollIntoView({behavior:"smooth", block:"start"}); });
  $("r-foto").addEventListener("change", e => { redAddFotos(e.target.files || []); e.target.value = ""; });
  $("r-texto").addEventListener("input", () => { redFotosHtml(); clearTimeout(redFotosHtml._t); redFotosHtml._t = setTimeout(() => lsSet("cad-red-texto", $("r-texto").value), 400); });
  $("r-linhas").addEventListener("input", redFotosHtml);
  $("r-go").addEventListener("click", () => { R.err = null; redGo(); if (matchMedia("(max-width:900px)").matches) $("gen-play").scrollIntoView({behavior:"smooth", block:"start"}); });
  $("g-red-fields").addEventListener("click", e => {
    const b = e.target.closest("button[data-red]"); if (!b) return;
    if (b.dataset.red === "tirafoto"){ const f = R.fotos.splice(+b.dataset.i, 1)[0]; if (f) URL.revokeObjectURL(f.url); redFotosHtml(); }
    else if (b.dataset.red === "semctx"){ R.ctx = null; redCtxHtml(); redRender(); }
  });
  $("g-play").addEventListener("click", async e => {
    if (G.mode !== "red") return;
    const b = e.target.closest("button[data-red]"); if (!b) return;
    const a = b.dataset.red;
    if (a === "parar"){ if (R.ctl) R.ctl.abort(); }
    else if (a === "abrir"){ $("r-prop-go").click(); }
    else if (a === "timer"){ lsSet(RT, JSON.stringify({ini:Date.now(), min:+b.dataset.min || 60})); redRender(); toast("Valendo: escreva à mão. O cronômetro segue mesmo se você fechar o app."); }
    else if (a === "timerstop"){ lsSet(RT, ""); redRender(); }
    else if (a === "irfoto"){ const p2 = $("r-passo2"); if (p2) p2.scrollIntoView({block:"start", behavior:"smooth"}); }
    else if (a === "voltar"){ R.fase = "proposta"; redRender(); }
    else if (a === "auto"){ redAutoNota(); }
    else if (a === "gemcopia"){
      const fp = ({[RED_PM]:redPromptPM, [RED_BPE]:redPromptBPE, [RED_PCPE]:redPromptPCPE})[R.conc] || redPrompt, txt = fp(R.prop, R.tr) + "\n\nResponda APENAS com o JSON pedido, sem texto antes ou depois.";
      navigator.clipboard.writeText(txt).then(() => toast("Pedido copiado: cole no Gemini e traga a resposta para a caixa."), () => { const t = $("ra-gem"); if (t){ t.value = txt; t.select(); } toast("Copie o texto selecionado na caixa."); });
    }
    else if (a === "gemusar"){
      const raw = (($("ra-gem") || {}).value || "").replace(/```(?:json)?/gi, ""), i = raw.indexOf("{"), j = raw.lastIndexOf("}");
      let res = null; try { res = JSON.parse(raw.slice(i, j + 1)); } catch(_){}
      if (!res || !res.criterios){ toast("Não reconheci a correção: cole a resposta inteira do Gemini (o JSON com os critérios)."); return; }
      const n = Math.round(+(($("ra-linhas") || {}).value)); if (n > 0){ R.tr.linhas = n; R.tr.est = false; }
      b.disabled = true;
      redAplicar(res, R.prop, R.tr, null).then(() => redRender(), () => { b.disabled = false; toast("A resposta do Gemini veio sem a nota de algum critério. Peça de novo ou use a autocorreção."); });
    }
    else if (a === "corrigir"){
      const t = $("rc-texto").value.trim(), n = Math.round(+$("rc-linhas").value);
      if (t.length < 20){ toast("O texto está vazio."); return; }
      R.tr = Object.assign({}, R.tr, {titulo:$("rc-titulo").value.trim(), texto:t, linhas:n > 0 ? n : R.tr.linhas, est:n > 0 ? false : R.tr.est});
      redCorrigir();
    }
    else if (a === "cad" || a === "cadtodos"){
      const d = R.fase === "ver" ? R.ver : R.res; if (!d) return;
      b.disabled = true;
      const idx = a === "cad" ? [+b.dataset.i] : d.res.desvios.map((x, i) => i).filter(i => !(d.cad || []).includes(i));
      let n = 0; for (const i of idx) if (await redCaderno(d, i)) n++;
      if (n) toast(n > 1 ? `${n} desvios no Caderno. Primeira revisão amanhã.` : "No Caderno. Primeira revisão amanhã.");
      redRender();
    }
    else if (a === "ver"){ const d = redDocs.find(x => x.id === b.dataset.id); if (d){ R.ver = JSON.parse(JSON.stringify(d)); R.fase = "ver"; redRender(); $("gen-play").scrollIntoView({behavior:"smooth", block:"start"}); } }
    else if (a === "refazer"){ const d = R.fase === "ver" ? R.ver : R.res; if (!d) return; R.prop = d.prop; R.id = null; R.tr = null; R.res = null; R.ver = null; R.fotos.forEach(f => URL.revokeObjectURL(f.url)); R.fotos = []; $("r-texto").value = ""; $("r-linhas").value = ""; R.fase = "proposta"; redLeft(); redRender(); }
    else if (a === "nova"){ R.prop = null; R.id = null; R.tr = null; R.res = null; R.ver = null; R.fotos.forEach(f => URL.revokeObjectURL(f.url)); R.fotos = []; $("r-texto").value = ""; $("r-linhas").value = ""; R.fase = "inicio"; redLeft(); redRender(); }
  });
  (function(){ const t = lsGet("cad-red-texto"); if (t) $("r-texto").value = t; })();
