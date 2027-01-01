  // ---------- 31/12/2026 (v702): Cópia à mão. Poucas linhas que valem ponto (prazo, regra, gatilho), uma por vez, em letra grande, para o caderno de papel ----------
  // Pedido dele: "eu sempre falei que eu gosto de copiar à mão coisas pra fixar melhor, como: prazos, regras, gatilhos". Ler e copiar sozinho fixa pouco:
  // a cada 3 linhas ele vira a folha e escreve de novo o que sumiu; a linha volta em D+1, D+3, D+7 e D+15, já coberta.
  // Fontes: prazos do Quadro de prazos (qpLinhas), regras dos erros abertos (rgLista), gatilhos dos erros e dos resumos (RES, mod_bizu.js). Nada de Atualidades nem de prova arquivada.
  // Agenda em est.af, chave "cop.<pz|er|bz>:<id>": [passo, data]; passo -1 = ele marcou para copiar e ainda não copiou.
  const CPM_N = 6, CPM_B = 3, CPM_REV = 4, CPM_T = {prazo:"Prazos", regra:"Regras", gatilho:"Gatilhos"};
  const cpmG = d => /portug/i.test(d) ? "Português" : /inform|tecnolog/i.test(d) ? "Informática" : /racioc|matem|estat/i.test(d) ? "RLM e Matemática" : "Direito";
  // frase que só faz sentido com a questão do lado (cita alternativa, enunciado, personagem de conta) não vai para o papel
  const CPM_FORA = /\b(?:letra|alternativa|op[çc][ãa]o|item|afirmativa)s? [A-E]\b|(?:^|[.;:] )[A-E] (?:cai|erra|troca|est[áa]|é|usa|diz|fala)\b|\bA letra [A-E]|enunciado|nesta quest[ãa]o|na quest[ãa]o|gabarito|\bd[ao] texto d[ae]|\bcai pel|\(aqui\b|^Incorreta|\bEm [A-E],|pr[áa]tica t[áa]til|trocas entre salas|pr[óo]pria rua|andares dos/i;
  // até 190 letras, sempre em frase inteira; sem frase inteira que caiba, a linha fica de fora
  function cpmCurta(s, max){
    s = String(s || "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim(); if (!s) return ""; let o = "";
    for (const f of s.split(/(?<!\b(?:arts?|n|inc|al|par|ex|p|Dr|Sr|nº))(?<=[.!;])\s+(?=[A-ZÀ-Ú“"])/)){ if ((o + " " + f).trim().length > max) break; o = (o + " " + f).trim(); }
    return o.length < 18 || CPM_FORA.test(o) ? "" : o.replace(/;$/, ".");
  }
  const cpmContas = s => /[=×÷+] ?\d/.test(s) && (s.match(/\d+/g) || []).length > 4;   // conta com os números daquela questão
  // nome de personagem daquela questão ("Davi vê os três", "Projeto D sobra para Charlie") ou valor dela ("A=28", "C=F"): não vira regra
  const cpmCaso = (s, i) => { const e = [i.enunciado, i.texto_base, ...Object.values(i.alternativas || {})].join(" "); return (/racioc|matem|estat/i.test(i.disciplina || "") && /\b[A-Z] ?(?:=|≠|\() ?(?:≤ ?)?(?:\d|[A-Z]\b|Fals|Verd)/.test(s)) || (/racioc|matem|estat/i.test(i.disciplina || "") || /inform|tecnolog/i.test(i.disciplina || "") && /\bCco?\b|e-mail|remetente/.test(s)) && (s.match(/(?<![\wÀ-ú])[A-ZÀ-Ú][a-zà-ú]{2,}/g) || []).some(w => new RegExp(`[a-zà-ú,;] ${w}(?![\\wà-ú])`).test(e) && !/^(Outlook|Gmail|Para|Cco|Responder|Encaminhar|Todos|Morgan|Lei|Venn|Todo|Algum|Nenhum)$/.test(w)); };
  function cpmErro(i, nome){
    if (!i || i.dominada || errArq(i)) return null; const s = cpmCurta(i.regra, 190); if (!s || cpmContas(s) || cpmCaso(s, i)) return null;
    let g = cpmCurta(i.gatilho, 150); if (cpmContas(g) || cpmCaso(g, i)) g = "";
    return {id:"er:" + i.id, t:g ? "gatilho" : "regra", d:cpmG(i.disciplina || ""), p:clip(String(nome || i.assunto || i.disciplina).replace(/ ?\((?:lei seca|texto integral[^)]*)\)/g, "").replace(/^./, c => c.toUpperCase()), 90), s, g};
  }
  // prazos que valem a mão: [chave do Quadro de prazos, do que é o prazo, linha própria]. A pista diz o assunto e nunca o número; sem linha própria, vale a do Quadro.
  // Só entra o que está aqui: no Quadro há linha que, sozinha no papel, não diz do que trata ("5 DIAS."). A ordem é a de importância.
  const CPM_P = [
    ["CPC|226|5dia", "Prazos do juiz no CPC", "Despacho em 5 dias, decisão interlocutória em 10 dias, sentença em 30 dias."],
    ["CPC|1003|15dia", "Prazo dos recursos no CPC"],
    ["CPP|593|5dia", "Apelação no processo penal", "Interpor em 5 dias; razões em 8 dias; na contravenção, razões em 3 dias."],
    ["SP10261|52|30dia", "Posse do servidor"],
    ["CF|41|3ano", "Estabilidade do servidor"],
    ["9099|82|10dia", "Apelação no Juizado Criminal", "Apelação em 10 dias, já com as razões. No CPP, são 5 dias para interpor."],
    ["CPC|523|10%", "Cumprimento de sentença: pagar quantia", "15 dias para pagar; sem pagamento, multa de 10% mais honorários de 10%."],
    ["CPP|400|60dia", "Prazo da audiência em cada rito penal", "Ordinário, 60 dias; sumário, 30 dias. A 1ª fase do júri termina em 90 dias."],
    ["SP10261|261|5ano", "Prescrição da punição do servidor"],
    ["CPC|218|5dia", "Prazo da parte sem lei nem juiz fixando", "Sem prazo na lei nem do juiz: 5 dias. Intimação para comparecer só obriga depois de 48 horas."],
    ["CPC|1023|5dia", "Embargos de declaração no CPC", "5 dias, sem preparo. Se puderem modificar a decisão, o embargado também tem 5 dias."],
    ["CPP|619|2dia", "Embargos de declaração no CPP"],
    ["9099|83|5dia", "Embargos de declaração no Juizado Criminal", "5 dias, escritos ou orais, e interrompem o prazo do recurso."],
    ["SP10261|273|60dia", "Sindicância e processo administrativo", "Sindicância: 3 testemunhas e 60 dias. Processo: 5 testemunhas e 90 dias da citação."],
    ["SP10261|292|7dia", "Fim do processo administrativo", "Alegações finais, 7 dias; relatório, 10 dias; julgamento, 20 dias."],
    ["CPP|396|10dia", "Resposta à acusação", "10 dias, no rito ordinário, no sumário e no júri."],
    ["CPP|401|8testemunha", "Número de testemunhas em cada rito penal", "Ordinário, 8 testemunhas; sumário, 5 testemunhas; plenário do júri, 5 testemunhas."],
    ["8429|12|14ano", "Improbidade: suspensão dos direitos políticos", "Enriquecimento ilícito, até 14 anos; lesão ao erário, até 12 anos; ato contra os princípios, não há suspensão."],
    ["CPC|228|1dia", "Prazos do serventuário", "Conclusão em 1 dia; executar os atos processuais em 5 dias."],
    ["CPC|321|15dia", "Emenda da petição inicial"],
    ["CPC|331|5dia", "Apelação contra o indeferimento da inicial"],
    ["CPC|334|20dia", "Audiência de conciliação ou mediação", "Marcada com pelo menos 30 dias de antecedência; réu citado pelo menos 20 dias antes."],
    ["CPC|528|3dia", "Devedor de alimentos", "Intimação pessoal para pagar, provar que pagou ou justificar em 3 dias. Prisão de 1 a 3 meses, em regime fechado."],
    ["CPC|534|30dia", "Cumprimento de sentença contra a Fazenda", "30 dias para impugnar (art. 535), sem a multa de 10%."],
    ["CPC|146|15dia", "Impedimento ou suspeição do juiz"],
    ["CPC|246|3dia", "Citação eletrônica", "Fazer em 2 dias úteis; o réu confirma em 3 dias úteis. Sem confirmar nem justificar: multa de até 5% da causa."],
    ["CPC|257|20dia", "Citação por edital no CPC"],
    ["CPP|361|15dia", "Réu não encontrado no processo penal"],
    ["CPC|254|10dia", "Depois da citação com hora certa"],
    ["CPC|238|45dia", "Prazo para efetivar a citação"],
    ["CPC|303|15dia", "Tutela antecipada antecedente"],
    ["CPC|308|30dia", "Cautelar antecedente: pedido principal", "Efetivada a cautelar, pedido principal em 30 dias. Na antecipada, é aditamento da inicial em 15 dias."],
    ["CPC|306|5dia", "Cautelar antecedente: contestação"],
    ["CPC|304|2ano", "Tutela antecipada que ficou estável"],
    ["CPC|357|5dia", "Saneamento do processo"],
    ["CPC|401|15dia", "Exibição de documento: quem responde quando", "Terceiro responde em 15 dias; a parte, em 5 dias."],
    ["CPC|430|15dia", "Falsidade de documento", "Alega-se na contestação, na réplica ou em 15 dias da intimação da juntada."],
    ["CPC|437|15dia", "Documento novo nos autos"],
    ["CPC|465|15dia", "Nomeação do perito", "Partes: 15 dias para impedimento, assistente e quesitos. Perito: 5 dias para honorários e currículo."],
    ["CPC|477|20dia", "Laudo do perito"],
    ["CPC|485|5dia", "Abandono da causa pelo autor", "Parado por mais de 30 dias: antes de extinguir, o juiz intima o autor pessoalmente para agir em 5 dias."],
    ["CPC|517|3dia", "Protesto da sentença", "Certidão para protesto fornecida em 3 dias."],
    ["CPC|496|500salário mínimo", "Quando não há remessa necessária", "Abaixo de 1.000 salários mínimos, União; 500 salários mínimos, Estados e capitais; 100 salários mínimos, os outros Municípios."],
    ["CPC|1019|15dia", "Agravo de instrumento no tribunal"],
    ["CPC|1026|2%", "Embargos de declaração protelatórios", "Multa de até 2%; na reiteração, até 10%, com depósito prévio para recorrer."],
    ["CPC|268|10dia", "Devolução da carta cumprida", "Volta ao juízo de origem em 10 dias, sem traslado, pagas as custas."],
    ["CPC|1006|5dia", "Depois do trânsito em julgado no tribunal"],
    ["CPP|403|20minuto", "Alegações finais no processo penal", "Orais: 20 minutos, mais 10 minutos. Memoriais: 5 dias sucessivos, e sentença em 10 dias."],
    ["CPP|581|5dia", "Denúncia ou queixa que o juiz não recebe", "No CPP, recurso em sentido estrito em 5 dias. No Juizado Criminal, apelação em 10 dias."],
    ["CPP|609|10dia", "Embargos infringentes no processo penal", "Acórdão não unânime e contra o réu: 10 dias, só para a defesa."],
    ["CPP|640|48hora", "Carta testemunhável"],
    ["CPP|598|15dia", "Ofendido não habilitado que quer apelar"],
    ["CPP|660|24hora", "Habeas corpus"],
    ["CPP|477|1hora", "Debates no júri", "Cada parte tem 90 minutos; a réplica e a tréplica, 1 hora cada."],
    ["CPP|479|3dia", "Documento para ler no plenário do júri", "Juntar pelo menos 3 dias úteis antes, com ciência da outra parte."],
    ["CPP|447|25jurado", "Jurados: sorteio, sessão e Conselho", "25 jurados sorteados; 15 jurados presentes instalam a sessão; 7 jurados formam o Conselho."],
    ["CPP|468|3jurado", "Recusas sem motivo no júri", "Até 3 jurados por parte: primeiro a defesa, depois o Ministério Público."],
    ["CPP|436|18ano", "Quem pode ser jurado", "Maior de 18 anos e de notória idoneidade; maior de 70 anos pode pedir dispensa."],
    ["CPP|428|6mês", "Desaforamento por excesso de serviço", "Cabe se o júri não puder ocorrer em 6 meses do trânsito em julgado da pronúncia."],
    ["CPP|430|5dia", "Assistente que quer atuar no plenário", "Pedir a habilitação até 5 dias antes da sessão."],
    ["9099|61|2ano", "Infração de menor potencial ofensivo", "Toda contravenção e todo crime de pena máxima até 2 anos."],
    ["9099|89|2ano", "Suspensão condicional do processo", "Pena mínima até 1 ano; suspensão por 2 a 4 anos."],
    ["9099|16|15dia", "Juizado Cível: sessão de conciliação"],
    ["12153|7|30dia", "Juizado da Fazenda: citação", "Pelo menos 30 dias antes da audiência; a Fazenda não tem prazo diferenciado."],
    ["12153|13|60dia", "Juizado da Fazenda: pequeno valor", "Paga em 60 dias da entrega da requisição; não pagou, sequestro."],
    ["12153|10|5dia", "Juizado da Fazenda: laudo", "Entregue até 5 dias antes da audiência."],
    ["8429|17|30dia", "Contestação na ação de improbidade"],
    ["8429|20|90dia", "Afastamento do cargo na improbidade"],
    ["8429|23|365dia", "Inquérito civil de improbidade"],
    ["SP10261|78|8dia", "Casamento e luto do servidor", "Casamento, cônjuge, filhos, pais e irmãos: até 8 dias. Avós, netos, sogros, padrasto e madrasta: até 2 dias."],
    ["SP10261|61|8dia", "Servidor que muda de sede"],
    ["SP10261|240|30dia", "Direito de petição do servidor", "Reconsideração e recurso: 30 dias, salvo previsão específica."],
    ["SP10261|254|90dia", "Pena de suspensão do servidor"],
    ["SP10261|260|30dia", "Quem aplica a suspensão e até quanto"],
    ["SP10261|265|30dia", "Infração sem autor conhecido", "Apuração preliminar, só investigativa, em 30 dias."],
    ["SP10261|277|8dia", "Processo administrativo: começo e fim"],
    ["SP10261|278|2dia", "Processo administrativo: citação"],
    ["SP10261|296|15dia", "Processo administrativo: diligência antes de julgar"],
    ["SP10261|307|5ano", "Demitido que quer voltar ao serviço público"],
    ["SP10261|312|30dia", "Recurso do servidor punido"],
    ["SP10261|267-I|1ano", "Termo de Ajustamento de Conduta"],
    ["SP10261|32|30dia", "Reintegração do servidor"],
    ["CF|7|120dia", "Licença à gestante"],
    ["CF|7|2ano", "Ação trabalhista"],
    ["CP|299|1ano", "Falsidade ideológica: pena"],
    ["CP|305|2ano", "Supressão de documento: pena", "Documento público, 2 a 6 anos; documento particular, 1 a 5 anos."],
    ["NS3B|165|1hora", "Carga rápida e retirada para cópia", "As duas duram 1 hora."],
    ["NS3B|164|2hora", "Prazo comum às partes: retirar para cópia", "Cada procurador fica com os autos de 2 a 6 horas."],
    ["NS3B|161|10dia", "Processo findo, sem segredo de justiça", "Qualquer advogado faz carga por 10 dias, mesmo sem procuração."],
    ["NS3B|167|0.5salário mínimo", "Advogado que não devolve os autos", "3 dias da intimação pessoal; depois, perde a vista fora do cartório, paga meio salário mínimo e a OAB é avisada."],
    ["NS3B|172|5dia", "Peça desentranhada e objeto anexado"],
    ["NS3B|87|24hora", "Autuação da petição inicial em papel"],
    ["NS3B|104|5dia", "Certidão do ofício de justiça"],
    ["NS3A|72|5dia", "Registro da sentença"],
    ["NS11|1257-A|48hora", "Triagem de petição no processo eletrônico"],
    ["NS11|1258|45dia", "Papel que já foi digitalizado"],
    ["NS11|1205-A|3hora", "Indisponibilidade severa do sistema", "Falha de mais de 3 horas, seguidas ou não, das 9h às 19h de dia útil."],
    ["NS2|6|60dia", "Ata de correição: envio à Corregedoria", "Ordinária, 60 dias; extraordinária ou visita correcional, 15 dias."],
    ["NS2|9|30dia", "Juiz que assume a corregedoria permanente", "Visita correcional em 30 dias, sem edital."],
    ["RI|118|30minuto", "Magistrado que não aparece na audiência"],
    ["RI|122|48hora", "Erro em ata de julgamento"],
    ["RI|127|5dia", "Pauta de julgamento"],
    ["RI|173|10dia", "Pedido de vista do desembargador"],
    ["RI|29-A|2ano", "Ouvidor do TJSP", "Eleito pelo Órgão Especial por 2 anos, com uma reeleição."],
    ["850|9|30minuto", "Teletrabalho: almoço"],
    ["850|9|70%", "Teletrabalho: quantos servidores por unidade", "Presidência, Vice, Corregedoria e Seções, até 70%; primeiro grau, até 50%."],
    ["850|24|3dia", "Teletrabalho do juiz: presença no fórum"],
    ["850|13|2dia", "Teletrabalho descumprido"],
    ["963|16|24hora", "eproc: servidor que saiu da unidade"],
    ["1111|14|1ano", "Progressão e promoção do servidor do TJSP"],
    ["1111|11|36mês", "Estágio probatório do servidor do TJSP"],
    ["1111|7|5%", "Adicional por tempo de serviço do TJSP"],
    ["1111|37-B|15%", "Adicional de Qualificação do TJSP", "Doutor, 20%; mestre, 15%; especialização, 10%; graduação, 7,5%. Não se acumulam."]
  ];
  let cpmMemo = null;
  function cpmTodas(){   // a ordem é fixa no dia: o que mais erra primeiro, matérias e leis revezadas
    const k = [today(), alvo(), !!FD, items.filter(i => !i.dominada).length].join("|"); if (cpmMemo && cpmMemo.k === k) return cpmMemo.l;
    const vis = new Set(), l = [], poe = x => { if (!x) return; const c = pmSem(x.s).replace(/[^a-z0-9]/g, "").slice(0, 60); if (vis.has(c)) return; vis.add(c); l.push(x); };
    const roda = (L, f) => { const m = new Map(), out = []; L.forEach(x => (m.get(f(x)) || m.set(f(x), []).get(f(x))).push(x)); for (let i = 0, mais = true; mais; i++){ mais = false; m.forEach(v => { if (v[i]){ out.push(v[i]); mais = true; } }); } return out; };
    const er = []; try { rgLista().forEach(o => o.er.forEach(i => { const x = cpmErro(i, /^t:/.test(o.k) ? o.nome : ""); if (x) er.push(x); })); } catch(_){}
    roda(er, x => x.t + x.d).forEach(poe);
    try { roda(resTodos().filter(b => b.g).map(b => [b, resPeso(b)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([b]) => { const s = cpmCurta(b.r, 190), g = cpmCurta(b.g, 150); return s && g ? {id:"bz:" + b.id, t:"gatilho", d:cpmG(b.d), p:b.t, s, g} : null; }).filter(Boolean), x => x.d).forEach(poe); } catch(_){}
    if (FD) try { const q = new Map(qpLinhas().map(o => [o.k, o])), er = [], ou = []; CPM_P.forEach(([k, p, s]) => { const o = q.get("LEI-" + k); if (!o) return; const a = mlK(o.art); (qpSt(o) === "no" ? er : ou).push({id:"pz:" + o.k, t:"prazo", d:"Direito", p:`${p} (${qpSig(o.lei)}, art. ${a.n.toLocaleString("pt-BR")}${a.n < 10 ? "º" : ""}${a.s})`, s:s || o.rg, g:""}); }); er.concat(ou).forEach(poe); } catch(_){}
    cpmMemo = {k, l}; return l;
  }
  const cpmSt = x => (est.af || {})["cop." + x.id], cpmPassa = (x, p) => (!p.t || x.t === p.t) && (!p.d || x.d === p.d);
  const cpmVence = () => { const T = today(); return cpmTodas().filter(x => { const s = cpmSt(x); return s && s[0] >= 0 && s[0] < 9 && s[1] <= T; }); };
  function cpmLote(p){
    const L = cpmTodas().filter(x => cpmPassa(x, p)), rev = cpmVence().filter(x => cpmPassa(x, p)).sort((a, b) => cpmSt(a)[1] < cpmSt(b)[1] ? -1 : 1).slice(0, CPM_REV);
    const marc = L.filter(x => (cpmSt(x) || [])[0] === -1).slice(0, CPM_N), nv = L.filter(x => !cpmSt(x)), por = {}, novos = marc.slice(); nv.forEach(x => (por[x.t] ||= []).push(x));
    const ds = {}; marc.forEach(x => ds[x.d] = (ds[x.d] || 0) + 1);
    for (let i = 0, vazio = 0; novos.length < CPM_N && vazio < 3; i++){ const f = por[["prazo", "regra", "gatilho"][i % 3]]; if (!f || !f.length){ vazio++; continue; } vazio = 0; let j = 0; f.forEach((x, n) => { if ((ds[x.d] || 0) < (ds[f[j].d] || 0)) j = n; }); const x = f.splice(j, 1)[0]; ds[x.d] = (ds[x.d] || 0) + 1; novos.push(x); }
    return {rev, novos};
  }
  const cpmMin = (rev, n) => Math.max(2, Math.round(n.reduce((s, x) => s + (x.s.length + x.g.length) / 80 + .5, 0) + rev.length * .7));
  function cpmGrava(x, passo, dias){ if (!estLoaded || readOnly) return; (est.af ||= {})["cop." + x.id] = [passo, pmDias(dias)]; estSalvar(); }
  // destaque = o que a banca troca (maiúsculas e prazos); coberto = o mesmo trecho em branco. Sem destaque ou com destaque demais, some a linha toda
  const cpmForte = s => ulPinta(s, t => `<b>${esc(t)}</b>`);
  const cpmCobre = x => { if (x.t === "prazo") return cpmGruda(qpTapa(x.s)); const n = ulChaves(x.s).reduce((t, k) => t + k[1] - k[0], 0); return n && n < x.s.length * .7 ? cpmGruda(ulTapa(x.s)) : ""; }, cpmGruda = h => h.replace(/(<i class="qp-x">[^<]*<\/i>[.,;:)%]*)/g, `<span class="cpm-n">$1</span>`);   // a pontuação não fica sozinha no começo da linha
  let cpmLuz = null;   // tela ligada enquanto ele escreve
  function cpmTela(){ try { if (cpmLuz || !navigator.wakeLock) return; cpmLuz = 1; navigator.wakeLock.request("screen").then(l => { if (folha && folha.tipo === "copia"){ cpmLuz = l; const t = setInterval(() => { if (!folha || folha.tipo !== "copia"){ clearInterval(t); l.release().catch(() => {}); cpmLuz = null; } }, 3000); l.addEventListener("release", () => { clearInterval(t); cpmLuz = null; }); } else { l.release(); cpmLuz = null; } }).catch(() => { cpmLuz = null; }); } catch(_){ cpmLuz = null; } }
  function copiaAbre(t){ folhaAbrir({tipo:"copia", t:t || "", d:"", passos:null}); fdLoad().then(() => { if (folha && folha.tipo === "copia" && !folha.passos) folhaRender(); }, () => {}); }
  function cpmComeca(ja){   // ja: copiou tudo pela lista; falta só escrever de memória
    const p = folha, {rev, novos} = p.lote, P = rev.map(x => ({k:"l", x, rev:true}));
    if (ja) novos.forEach(x => cpmGrava(x, 0, 1));
    for (let i = 0; i < novos.length; i += ja ? novos.length : CPM_B){ const b = novos.slice(i, ja ? undefined : i + CPM_B); if (!ja) b.forEach(x => P.push({k:"c", x})); P.push({k:"v", n:b.length}); b.forEach(x => P.push({k:"l", x})); }
    p.passos = P; p.pos = 0; p.ve = ""; p.ok = 0; p.no = []; p.novos = novos.length; cpmTela(); cpmVai();
  }
  function cpmVai(){ folha.manter = false; folhaRender(); const b = document.querySelector("#sheet-body [data-cpm-f]"); if (b) b.focus({preventScroll:true}); }
  const cpmPapel = (x, h) => `<div class="cpm-f"><p>${h}</p>${x.g ? `<p class="cpm-g"><i>Gatilho</i> ${esc(x.g)}</p>` : ""}</div>`;
  function cpmRender(t, b){
    const p = folha; t.textContent = "Cópia à mão"; if (!estLoaded || !FD && !p.passos){ b.innerHTML = `<p class="hint">Separando as linhas…</p>`; return; }
    if (!p.passos){
      p.lote = cpmLote(p); const {rev, novos} = p.lote, T = cpmTodas(), ds = [...new Set(T.filter(x => !p.t || x.t === p.t).map(x => x.d))].sort(), ch = (a, v, n, on) => `<button type="button" class="chip${on ? " on" : ""}" aria-pressed="${on}" data-cpm-${a}="${esc(v)}">${esc(n)}</button>`;
      b.innerHTML = `<div class="ml cpm"><div class="chips" role="group" aria-label="O que copiar">${ch("t", "", "Tudo", !p.t)}${Object.entries(CPM_T).filter(([k]) => T.some(x => x.t === k)).map(([k, n]) => ch("t", k, n, p.t === k)).join("")}</div>
        ${ds.length > 1 ? `<div class="chips" role="group" aria-label="Matéria">${ch("d", "", "Todas", !p.d)}${ds.map(d => ch("d", d, d, p.d === d)).join("")}</div>` : ""}
        ${rev.length + novos.length ? `<button type="button" class="btn big primary" data-cpm-ir data-cpm-f>Começar com papel e caneta · ${cpmMin(rev, novos)} min</button>
        <p class="hint">${rev.length ? `Primeiro, ${rev.length > 1 ? `${rev.length} linhas de outros dias` : "1 linha de outro dia"} para escrever de memória. ` : ""}${novos.length ? `${novos.length > 1 ? `${novos.length} linhas novas` : "1 linha nova"}, uma de cada vez. A cada ${CPM_B}, vire a folha e escreva de novo o que sumiu.` : ""}</p>` : `<div class="empty"><strong>Tudo copiado aqui</strong>Escolha outro tipo ou outra matéria.</div>`}
        ${novos.length ? `<h4>Linhas de hoje</h4><ol class="cpm-l">${novos.map(x => `<li><small>${esc(x.d)} · ${esc(x.p)}</small>${cpmPapel(x, cpmForte(x.s))}</li>`).join("")}</ol><button type="button" class="btn" data-cpm-ja>Já copiei todas daqui: testar sem olhar</button>` : ""}</div>`; return;
    }
    const o = p.passos[p.pos], ls = p.passos.filter(z => z.k === "l").length;
    if (!o){
      b.innerHTML = `<div class="pm pm-fim cpm"><strong>${p.ok} de ${ls} de memória</strong><p>${p.novos ? `${p.novos} ${p.novos > 1 ? "linhas novas" : "linha nova"} no seu caderno. ` : ""}${p.novos || p.no.length ? "Amanhã elas voltam cobertas, para você escrever sem olhar." : "As próximas voltam mais espaçadas."}</p>${p.no.length ? `<h4>Escreva mais uma vez</h4><ul>${p.no.map(x => `<li><b>${esc(x.p)}</b><span>${cpmForte(x.s)}</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-cpm="" data-cpm-f>Mais linhas</button></div></div>`; return;
    }
    const cab = (a, x) => `<div class="pm-cab"><span>${esc(a)}${x ? ` · ${esc(x.d)}` : ""}</span><span>${p.pos + 1} de ${p.passos.length}</span></div>`, x = o.x;
    if (o.k === "v"){ b.innerHTML = `<div class="pm cpm">${cab("Sem olhar")}<p class="cpm-v">Vire a folha.</p><p class="hint">Agora escreva ${o.n > 1 ? `as ${o.n} linhas` : "a linha"} de memória. A tela mostra só a pista.</p><button type="button" class="btn big primary" data-cpm-px data-cpm-f>Virei</button></div>`; return; }
    if (o.k === "c"){ b.innerHTML = `<div class="pm cpm">${cab("Copie", x)}<h3>${esc(x.p)}</h3>${cpmPapel(x, cpmForte(x.s))}<p class="hint">${/<b>/.test(cpmForte(x.s)) ? "Sublinhe no papel o que está em destaque: é o que a banca troca." : "Escreva a linha inteira."}</p><button type="button" class="btn big primary" data-cpm-cp data-cpm-f>Copiei</button><div class="cpm-a">${p.pos && p.passos[p.pos - 1].k === "c" ? `<button type="button" class="lnk" data-cpm-an>← Linha anterior</button>` : ""}<button type="button" class="lnk" data-cpm-sei>Já sei esta, tirar</button></div></div>`; return; }
    const co = cpmCobre(x);
    b.innerHTML = `<div class="pm cpm">${cab(o.rev ? "De outro dia, sem olhar" : "Sem olhar", x)}<h3>${esc(x.p)}</h3>${p.ve ? cpmPapel(x, cpmForte(x.s)) : `<div class="cpm-f"><p>${co || `<span class="cpm-vz">Escreva a regra inteira</span>`}</p>${x.g ? `<p class="cpm-g"><i>Gatilho</i> <span class="cpm-vz">escreva também</span></p>` : ""}</div>`}
      ${!p.ve ? `<button type="button" class="btn big primary" data-cpm-ver data-cpm-f>Escrevi, conferir</button>` : p.ve === "v" ? `<p class="hint">Compare com o seu papel.</p><div class="cpm-j"><button type="button" class="btn big" data-cpm-j="n">Errei ou faltou</button><button type="button" class="btn big primary" data-cpm-j="s" data-cpm-f>Saiu certo</button></div>` : `<div class="pm-pq ruim" role="status">Escreva a linha certa mais uma vez, inteira. Ela volta amanhã.</div><button type="button" class="btn big primary" data-cpm-px data-cpm-f>Escrevi</button>`}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    const p = folha; if (!p || p.tipo !== "copia") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset, o = p.passos && p.passos[p.pos], segue = () => { p.pos++; p.ve = ""; cpmVai(); };
    if (d.cpmT != null){ p.t = d.cpmT; p.d = ""; folhaRender(); return; }
    if (d.cpmD != null){ p.d = d.cpmD; folhaRender(); return; }
    if (d.cpmIr != null) cpmComeca(false); else if (d.cpmJa != null) cpmComeca(true);
    else if (!o) return;
    else if (d.cpmPx != null) segue();
    else if (d.cpmCp != null){ cpmGrava(o.x, 0, 1); segue(); }
    else if (d.cpmAn != null){ p.pos--; cpmVai(); }
    else if (d.cpmSei != null){ cpmGrava(o.x, 9, 30); p.novos--; const iv = p.passos.findIndex((y, i) => i > p.pos && y.k === "v"); if (iv > 0 && !--p.passos[iv].n) p.passos.splice(iv, 1); p.passos = p.passos.filter(y => y.x !== o.x); cpmVai(); }
    else if (d.cpmVer != null){ p.ve = "v"; cpmVai(); }
    else if (d.cpmJ){
      const s = cpmSt(o.x) || [0, ""];
      if (d.cpmJ === "s"){ p.ok++; if (o.rev){ const n = s[0] + 1; n >= CA_D.length ? cpmGrava(o.x, 9, 30) : cpmGrava(o.x, n, CA_D[n]); } segue(); }
      else { p.no.push(o.x); cpmGrava(o.x, 0, 1); p.ve = "n"; cpmVai(); }
    }
  });
  // na correção: manda a regra do erro para a próxima cópia; tocar de novo tira
  const cpmRot = i => (est.af || {})["cop.er:" + i] ? "✓ Vai para o papel" : "✍ Copiar à mão";
  const cpmLink = it => { const i = it && it.id && items.find(x => x.id === it.id); return i && estLoaded && cpmErro(i) ? `<button type="button" class="btn sm" data-cpm-er="${esc(i.id)}">${cpmRot(i.id)}</button>` : ""; };
  document.addEventListener("click", e => {
    const x = e.target.closest && e.target.closest("[data-cpm],[data-cpm-er]"); if (!x) return; e.preventDefault();
    if (x.dataset.cpm != null){ copiaAbre(x.dataset.cpm); return; }
    if (!estLoaded || readOnly) return; const i = x.dataset.cpmEr, k = "cop.er:" + i, m = est.af ||= {}, s = m[k];
    if (s && s[0] === -1) delete m[k]; else if (!s || s[0] === 9) m[k] = [-1, today()]; else { toast("Você já copiou esta. Ela volta sozinha na data certa."); return; }
    estSalvar(); x.textContent = cpmRot(i); toast(m[k] ? "Entra na próxima Cópia à mão." : "Tirada da Cópia à mão.");
  });
  // botão no Hoje
  function cpmHoje(){ if (!estLoaded) return null; const n = Object.entries(est.af || {}).filter(([k, v]) => k.startsWith("cop.") && v[0] >= 0 && v[0] < 9 && v[1] <= today()).length; return n || items.some(i => !i.dominada && !errArq(i)) ? n ? `Cópia à mão: ${n} para escrever de memória` : `Cópia à mão: ${CPM_N} linhas de prazo, regra e gatilho` : null; }
  if (window.__SEED) window.__cpm = {cpmTodas, cpmLote, cpmErro, cpmLink, cpmCurta, f:() => folha, est:() => est.af};   // só no teste
