  // ---------- 25/12/2026 (v478): Quem faz? Cada ato e quem o pratica, só do texto da lei ----------
  // [id, quem, ato, artigo, o que fixa]. Quem: J juiz, E escrivão ou chefe de secretaria, O oficial de justiça, M Ministério Público, A parte ou advogado.
  // Agenda em est.af, chave "faz.<id>"; o id nunca muda. O Vence do dia entra na Fila rápida.
  const QF_N = 12, QF_Q = {J:"Juiz", E:"Escrivão", O:"Oficial de justiça", M:"Ministério Público", A:"Parte ou advogado"};
  const QF = [
    ["e1", "E", "redigir ofícios, mandados e cartas precatórias", "CPC, art. 152, I", "Escrivão REDIGE o mandado; oficial CUMPRE."],
    ["e2", "E", "praticar, sem despacho, os atos meramente ordinatórios, como a juntada e a vista obrigatória", "CPC, arts. 152, VI, e 203, § 4º", "Ato ordinatório = de ofício pelo servidor, com REVISÃO do juiz quando necessário."],
    ["e3", "E", "manter os autos sob guarda e responsabilidade", "CPC, art. 152, IV", "Os autos só saem do cartório nas exceções da lei."],
    ["e4", "E", "fornecer certidão de ato ou termo do processo, mesmo sem despacho", "CPC, art. 152, V", "Certidão INDEPENDE de despacho, respeitado o segredo de justiça."],
    ["e5", "E", "ir às audiências ou designar um servidor para substituí-lo", "CPC, art. 152, III", "Não podendo ir, ELE MESMO designa o substituto."],
    ["e6", "E", "autuar a petição inicial, com juízo, natureza, número, partes e data de início", "CPC, art. 206", "AUTUAR = escrivão."],
    ["e7", "E", "numerar e rubricar todas as folhas dos autos", "CPC, art. 207", "Aos outros é FACULTADO rubricar as folhas dos atos em que intervierem."],
    ["e8", "E", "datar e rubricar as notas de juntada, vista e conclusão", "CPC, art. 208", "Juntada, vista e conclusão = notas DATADAS e RUBRICADAS por ele."],
    ["e9", "E", "remeter os autos conclusos no prazo de 1 dia", "CPC, art. 228", "Serventuário: conclusão em 1 DIA, atos em 5 DIAS."],
    ["e10", "E", "enviar carta ao réu, em 10 dias, depois da citação com hora certa", "CPC, art. 254", "Quem CITA é o oficial; quem manda a CARTA é o escrivão."],
    ["e11", "E", "passar para os autos cópia autêntica do termo de audiência", "CPC, art. 367, § 3º", "O juiz DITA, o servidor LAVRA, o escrivão TRASLADA."],
    ["e12", "E", "atender, preferencialmente, à ordem cronológica para publicar e efetivar os pronunciamentos", "CPC, art. 153", "Fora da ordem: urgentes reconhecidos pelo juiz e preferências legais."],
    ["e13", "E", "intimar diretamente a parte que está presente no cartório", "CPC, art. 274", "Regra: correio. PRESENTE em cartório: escrivão, na hora."],
    ["o1", "O", "fazer pessoalmente citações, penhoras e arrestos", "CPC, art. 154, I", "Diligência na RUA = oficial, se possível com 2 testemunhas."],
    ["o2", "O", "certificar no mandado o ocorrido, com lugar, dia e hora", "CPC, art. 154, I", "Certidão NO MANDADO = oficial. Certidão de ato do processo = escrivão."],
    ["o3", "O", "entregar o mandado em cartório depois de cumpri-lo", "CPC, art. 154, III", "O mandado sai do escrivão e volta pelo OFICIAL."],
    ["o4", "O", "auxiliar o juiz na manutenção da ordem", "CPC, art. 154, IV", "Manter a ORDEM na audiência: o oficial AUXILIA o juiz."],
    ["o5", "O", "efetuar avaliações, quando for o caso", "CPC, art. 154, V", "Penhorou, AVALIOU: oficial."],
    ["o6", "O", "certificar no mandado a proposta de acordo feita na hora da citação", "CPC, art. 154, VI", "Depois, a outra parte tem 5 DIAS para responder; silêncio = RECUSA."],
    ["o7", "O", "avisar a família ou o vizinho de que voltará no dia útil imediato, na hora marcada", "CPC, art. 252", "Hora certa: 2 procuras + suspeita de OCULTAÇÃO."],
    ["o8", "O", "dar por feita a citação, se o citando não estiver em casa na hora marcada", "CPC, art. 253, § 1º", "Não precisa de NOVO DESPACHO."],
    ["o9", "O", "certificar que o réu do processo penal se oculta e citá-lo com hora certa", "CPP, art. 362", "No processo penal também há hora certa; sem comparecer, defensor DATIVO."],
    ["o10", "O", "ler o mandado ao citando e entregar a contrafé, no processo penal", "CPP, art. 357", "LEITURA + CONTRAFÉ, com dia e hora."],
    ["j1", "J", "proferir despachos, no prazo de 5 dias", "CPC, art. 226, I", "Despacho 5, interlocutória 10, sentença 30."],
    ["j2", "J", "editar o ato que regulamenta a prática dos atos ordinatórios pelo cartório", "CPC, art. 152, § 1º", "Quem PRATICA é o escrivão; quem REGULAMENTA é o juiz titular."],
    ["j3", "J", "convocar substituto quando o escrivão estiver impedido", "CPC, art. 152, § 2º", "IMPEDIMENTO do escrivão: juiz convoca. Falta à AUDIÊNCIA: o escrivão designa."],
    ["j4", "J", "verificar se o serventuário excedeu os prazos sem motivo legítimo", "CPC, art. 233", "O juiz VERIFICA e manda instaurar processo; parte, MP e Defensoria REPRESENTAM."],
    ["j5", "J", "indeferir diligências inúteis ou meramente protelatórias", "CPC, art. 370, parágrafo único", "Sempre em decisão FUNDAMENTADA."],
    ["j6", "J", "determinar provas de ofício", "CPC, art. 370", "De ofício OU a requerimento."],
    ["j7", "J", "comunicar à OAB que o advogado intimado não devolveu os autos", "CPC, art. 234, § 3º", "Quem MULTA e pune o advogado é a OAB; o juiz COMUNICA."],
    ["j8", "J", "nomear defensor ao acusado que não tem um", "CPP, art. 263", "O acusado pode, A TODO TEMPO, trocar pelo de sua confiança."],
    ["j9", "J", "arbitrar os honorários do defensor dativo do acusado que não é pobre", "CPP, art. 263, parágrafo único", "O juiz ARBITRA; o acusado que não é pobre PAGA."],
    ["j10", "J", "dirigir os debates no plenário do júri e intervir em caso de abuso", "CPP, art. 497, III", "Polícia da sessão e debates = juiz PRESIDENTE."],
    ["j11", "J", "homologar a conciliação obtida no Juizado Especial Cível", "Lei 9.099, art. 22, § 1º", "O conciliador CONDUZ; só o juiz TOGADO homologa."],
    ["j12", "J", "rubricar as folhas do termo de audiência que não foi registrado em meio eletrônico", "CPC, art. 367, § 1º", "Folhas dos AUTOS = escrivão. Folhas do TERMO DE AUDIÊNCIA = juiz."],
    ["j13", "J", "reduzir até a metade a multa proposta no Juizado Especial Criminal, quando ela é a única pena aplicável", "Lei 9.099, art. 76, § 1º", "O MP PROPÕE; o juiz pode REDUZIR até a metade."],
    ["m1", "M", "propor a aplicação imediata de pena restritiva de direitos ou multa no Juizado Especial Criminal", "Lei 9.099, art. 76", "TRANSAÇÃO penal = proposta do MP, aceita por autor e defensor, levada ao juiz."],
    ["m2", "M", "propor a suspensão do processo ao oferecer a denúncia", "Lei 9.099, art. 89", "SUSPENSÃO por 2 a 4 anos: pena MÍNIMA até 1 ano."],
    ["m3", "M", "oferecer denúncia oral na audiência preliminar, se não houver aplicação imediata de pena", "Lei 9.099, art. 77", "Denúncia ORAL, de imediato, se não faltarem diligências."],
    ["m4", "M", "instaurar inquérito civil para apurar ato de improbidade", "Lei 8.429, art. 22", "Inquérito CIVIL: o MP instaura. Inquérito POLICIAL: o MP requisita."],
    ["m5", "M", "promover, privativamente, a ação penal pública", "CPP, art. 257, I", "PRIVATIVAMENTE = só ele."],
    ["a1", "A", "intimar a testemunha que arrolou para a audiência cível", "CPC, art. 455", "No cível, o ADVOGADO intima a própria testemunha, com aviso de recebimento."],
    ["a2", "A", "juntar aos autos, 3 dias antes da audiência, a prova de que a testemunha foi intimada", "CPC, art. 455, § 1º", "Não intimou = DESISTIU da testemunha."],
    ["a3", "A", "requerer o depoimento pessoal da outra parte", "CPC, art. 385", "Uma parte pede o depoimento DA OUTRA; o juiz pode ordenar de ofício."],
    ["a4", "A", "reclamar, nos próprios autos, da quebra da ordem cronológica", "CPC, art. 153, § 4º", "O servidor presta informações em 2 DIAS."],
    ["a5", "A", "pedir ajustes na decisão de saneamento, em 5 dias", "CPC, art. 357, § 1º", "Prazo COMUM de 5 dias; depois a decisão fica ESTÁVEL."],
    ["a6", "A", "levar ao juiz, para homologação, a delimitação consensual das questões de fato e de direito", "CPC, art. 357, § 2º", "Se HOMOLOGADA, vincula as partes e o juiz."],
    ["a7", "A", "devolver os autos em 3 dias, depois da intimação para isso", "CPC, art. 234, § 2º", "Não devolveu: perde a VISTA fora de cartório e paga MEIO salário mínimo."]
  ];
  const qfVence = () => { const T = today(); return Object.entries(est.af || {}).filter(([k, v]) => k.startsWith("faz.") && v[0] < 9 && v[1] <= T).map(([k]) => QF.find(x => "faz." + x[0] === k)).filter(Boolean); };
  function fazAbre(so){ const T = today(), ve = qfVence(), m = est.af || {}, L = so ? shuffle(ve.slice()).slice(0, QF_N) : shuffle(QF.map(x => { const s = m["faz." + x[0]]; return [x, (ve.includes(x) ? 100 : !s ? 10 : s[1] > T ? 0 : 5) + Math.random() * 8]; }).sort((a, b) => b[1] - a[1]).slice(0, QF_N).map(x => x[0])); folhaAbrir({tipo:"faz", fila:L.map(x => ({x})), total:L.length, pos:0, r:"", ok:0, no:[]}); }
  function qfResp(k){ const p = folha, o = p.fila[p.pos]; if (!o || p.r) return; p.r = k; const c = k === o.x[1];
    if (!o.volta){ if (c) p.ok++; else { p.no.push([o.x, k]); p.fila.push({x:o.x, volta:true}); }
      if (estLoaded && !readOnly){ const m = est.af ||= {}, q = "faz." + o.x[0], s = m[q]; if (!c) m[q] = [0, pmDias(1)]; else if (!s) m[q] = [9, pmDias(30)]; else if (s[1] <= today()){ const n = s[0] + 1; m[q] = n >= CA_D.length ? [9, pmDias(30)] : [n, pmDias(CA_D[n])]; } estSalvar(); } }
    p.manter = false; folhaRender(); const b = document.querySelector("#sheet-body [data-qf-px]"); if (b) b.focus({preventScroll:true}); }
  function qfRender(t, b){
    const p = folha, o = p.fila[p.pos]; t.textContent = "Quem faz?";
    if (!o){ b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.total} de primeira</strong><p>${p.total ? p.no.length ? "Os que você errou voltam amanhã." : "Todos certos de primeira." : "Nada para hoje."}</p>${p.no.length ? `<h4>Quem você trocou</h4><ul>${p.no.map(([x, k]) => `<li><b>${esc(QF_Q[x[1]])}, e não ${esc(QF_Q[k].toLowerCase().replace("ministério público", "Ministério Público"))}</b><span>${esc(x[2])}. ${esc(x[4])} ${esc(x[3])}.</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-fazquem>Mais ${QF_N}</button></div></div>`; return; }
    const x = o.x, v = p.r, c = v === x[1];
    b.innerHTML = `<div class="pm tk qf"><div class="pm-cab"><span>${o.volta ? "de novo · " : ""}${esc(x[3].split(",")[0])}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="fx-q">Quem deve ou pode <b>${esc(x[2])}</b>?</p><div class="qf-o">${Object.entries(QF_Q).map(([k, n]) => `<button type="button" data-qf="${k}" ${v ? "disabled" : ""} class="${v ? k === x[1] ? "bom" : k === v ? "ruim" : "" : ""}">${esc(n)}${k === "E" ? "<small>ou chefe de secretaria</small>" : ""}</button>`).join("")}</div>${v ? `<div class="pm-pq ${c ? "" : "ruim"}" role="status"><b>${c ? "Isso." : `${esc(QF_Q[x[1]])}.`}</b> ${esc(x[4])} <span class="hint">${esc(x[3])}</span></div><button type="button" class="btn big primary" data-qf-px>${p.pos + 1 < p.fila.length ? "Próximo" : "Ver resultado"}</button>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "faz") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset; if (d.qf) qfResp(d.qf); else if (d.qfPx != null){ p.pos++; p.r = ""; p.manter = false; folhaRender(); } });
  const qfLink = it => { if (!it || !/process|legisla|normas/i.test(it.disciplina || it.disc || "")) return ""; return /escriv[ãa]o|chefe de secretaria|oficial de justi[çc]a|auxiliares da justi|serventu[áa]rio|ordinat[óo]rio/i.test([it.assunto, it.regra].join(" ")) ? `<button type="button" class="btn sm" data-fazquem>⚖ Quem faz?</button>` : ""; };
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-fazquem]"); if (x){ e.preventDefault(); fazAbre(); } });
  if (window.__SEED) window.__qf = {QF, QF_Q, qfLink, f:() => folha, est:() => est.af};
