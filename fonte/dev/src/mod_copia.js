  // ---------- 31/12/2026 (v702): Cópia à mão. Poucas linhas que valem ponto (prazo, regra, gatilho), uma por vez, em letra grande, para o caderno de papel ----------
  // Pedido dele: "eu sempre falei que eu gosto de copiar à mão coisas pra fixar melhor, como: prazos, regras, gatilhos". Ler e copiar sozinho fixa pouco:
  // desde 02/01/2027 (v728) ele tenta antes de copiar: escreve o que lembra, confere e copia só o que errou; a cada 3 cópias vira a folha e escreve de novo.
  // A linha errada volta em D+1, D+3, D+7 e D+15, já coberta; a que ele já sabia, em D+7 e D+15. Sessão: até 10 linhas de outros dias e 8 novas (4 prazos, 2 regras, 2 gatilhos).
  // Fontes: prazos do Quadro de prazos (qpLinhas), regras dos erros abertos (rgLista), gatilhos dos erros e dos resumos (RES, mod_bizu.js). Nada de Atualidades nem de prova arquivada.
  // Agenda em est.af, chave "cop.<pz|er|bz>:<id>": [passo, data]; passo -1 = ele marcou para copiar e ainda não copiou.
  const CPM_N = 8, CPM_Q = {prazo:4, regra:2, gatilho:2}, CPM_B = 3, CPM_REV = 10, CPM_T = {prazo:"Prazos", regra:"Regras", gatilho:"Gatilhos"};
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
  // prazos que valem a mão: [chave do Quadro de prazos, do que é o prazo, linha própria]. A pista diz o assunto e nunca o número; sem linha própria, vale a do Quadro. Linha própria em lista = um número por vez (chave com ~2, ~3…).
  // Só entra o que está aqui: no Quadro há linha que, sozinha no papel, não diz do que trata ("5 DIAS."). A ordem é a de importância.
  const CPM_P = [
    ["CPC|226|5dia", "Prazos do juiz no CPC", ["Despacho: 5 dias.", "Decisão interlocutória: 10 dias.", "Sentença: 30 dias."]],
    ["CPC|1003|15dia", "Prazo dos recursos no CPC", "Recursos em geral: 15 dias. A exceção são os embargos de declaração."],
    ["CPP|593|5dia", "Apelação no processo penal", ["Interpor: 5 dias.", "Apresentar as razões: 8 dias.", "Razões na contravenção: 3 dias."]],
    ["SP10261|52|30dia", "Posse do servidor", ["Tomar posse em 30 dias da publicação.", "A pedido, prorroga por mais 30 dias."]],
    ["CF|41|3ano", "Estabilidade do servidor"],
    ["9099|82|10dia", "Apelação no Juizado Criminal", "Apelar em 10 dias, já com as razões."],
    ["CPC|523|10%", "Cumprimento de sentença: pagar quantia", ["Pagar em 15 dias.", "Não pagou: multa de 10%, e honorários no mesmo percentual."]],
    ["CPP|400|60dia", "Prazo da audiência em cada rito penal", ["Rito ordinário: 60 dias.", "Rito sumário: 30 dias.", "Primeira fase do júri: termina em 90 dias."]],
    ["SP10261|261|5ano", "Prescrição da punição do servidor", ["Demissão e cassação: 5 anos.", "Repreensão, suspensão e multa: 2 anos."]],
    ["CPC|218|5dia", "Prazo da parte sem lei nem juiz fixando", ["Sem prazo na lei nem do juiz: 5 dias.", "Intimação para comparecer só obriga depois de 48 horas."]],
    ["CPC|1023|5dia", "Embargos de declaração no CPC", ["Opor em 5 dias, sem preparo.", "Se puderem modificar a decisão, o embargado responde em 5 dias."]],
    ["CPP|619|2dia", "Embargos de declaração no CPP", "Opor em 2 dias da publicação do acórdão."],
    ["9099|83|5dia", "Embargos de declaração no Juizado Criminal", "Opor em 5 dias, por escrito ou oralmente; interrompem o prazo do recurso."],
    ["SP10261|273|60dia", "Sindicância e processo administrativo", ["Sindicância: concluir em 60 dias.", "Processo administrativo: concluir em 90 dias da citação.", "Sindicância: 3 testemunhas.", "Processo administrativo: 5 testemunhas."]],
    ["SP10261|292|7dia", "Fim do processo administrativo", ["Alegações finais: 7 dias.", "Relatório: 10 dias.", "Julgamento: 20 dias."]],
    ["CPP|396|10dia", "Resposta à acusação", "10 dias, no rito ordinário, no sumário e no júri."],
    ["CPP|401|8testemunha", "Número de testemunhas em cada rito penal", ["Rito ordinário: 8 testemunhas.", "Rito sumário: 5 testemunhas.", "Plenário do júri: 5 testemunhas."]],
    ["8429|12|14ano", "Improbidade: suspensão dos direitos políticos", ["Enriquecimento ilícito: até 14 anos.", "Lesão ao erário: até 12 anos.", "Ato contra os princípios: NÃO HÁ suspensão."]],
    ["CPC|228|1dia", "Prazos do serventuário", ["Fazer a conclusão: 1 dia.", "Executar os atos processuais: 5 dias."]],
    ["CPC|321|15dia", "Emenda da petição inicial"],
    ["CPC|331|5dia", "Apelação contra o indeferimento da inicial"],
    ["CPC|334|20dia", "Audiência de conciliação ou mediação", ["Marcar com pelo menos 30 dias de antecedência.", "Citar o réu pelo menos 20 dias antes."]],
    ["CPC|528|3dia", "Devedor de alimentos", ["Pagar, provar que pagou ou justificar em 3 dias.", "Não pagou nem justificou: prisão de 1 a 3 meses, em regime fechado."]],
    ["CPC|534|30dia", "Cumprimento de sentença contra a Fazenda", "A Fazenda tem 30 dias para impugnar (art. 535), sem a multa do cumprimento comum."],
    ["CPC|146|15dia", "Impedimento ou suspeição do juiz"],
    ["CPC|246|3dia", "Citação eletrônica", ["Fazer a citação em 2 dias úteis da decisão que a determina.", "O réu confirma em 3 dias úteis.", "Não confirmou nem justificou: multa de até 5% do valor da causa."]],
    ["CPC|257|20dia", "Citação por edital no CPC"],
    ["CPP|361|15dia", "Réu não encontrado no processo penal"],
    ["CPC|254|10dia", "Depois da citação com hora certa"],
    ["CPC|238|45dia", "Prazo para efetivar a citação"],
    ["CPC|303|15dia", "Tutela antecipada antecedente", "Aditar a inicial em 15 dias, ou em prazo maior que o juiz fixar."],
    ["CPC|308|30dia", "Cautelar antecedente: pedido principal", "Efetivada a cautelar, pedido principal em 30 dias."],
    ["CPC|306|5dia", "Cautelar antecedente: contestação", "Contestar a cautelar em 5 dias."],
    ["CPC|304|2ano", "Tutela antecipada que ficou estável"],
    ["CPC|357|5dia", "Saneamento do processo"],
    ["CPC|401|15dia", "Exibição de documento: quem responde quando", ["Terceiro responde em 15 dias.", "A parte responde em 5 dias."]],
    ["CPC|430|15dia", "Falsidade de documento", "Alega-se na contestação, na réplica ou em 15 dias da intimação da juntada."],
    ["CPC|437|15dia", "Documento novo nos autos"],
    ["CPC|465|15dia", "Nomeação do perito", ["Partes: 15 dias para impedimento, assistente e quesitos.", "Perito: 5 dias para honorários e currículo."]],
    ["CPC|477|20dia", "Laudo do perito", ["Laudo entregue 20 dias antes da audiência.", "As partes se manifestam em 15 dias, prazo comum."]],
    ["CPC|485|5dia", "Abandono da causa pelo autor", ["É abandono quando fica parado por mais de 30 dias.", "Antes de extinguir, o juiz intima o autor pessoalmente para agir em 5 dias."]],
    ["CPC|517|3dia", "Protesto da sentença", "Certidão para protesto fornecida em 3 dias."],
    ["CPC|496|500salário mínimo", "Quando não há remessa necessária", ["União: abaixo de 1.000 salários mínimos.", "Estados e capitais: abaixo de 500 salários mínimos.", "Outros Municípios: abaixo de 100 salários mínimos."]],
    ["CPC|1019|15dia", "Agravo de instrumento no tribunal", ["O agravado responde em 15 dias.", "O relator age em 5 dias."]],
    ["CPC|1026|2%", "Embargos de declaração protelatórios", ["Primeira vez: multa de até 2%.", "Na reiteração: multa de até 10%, com depósito prévio para recorrer."]],
    ["CPC|268|10dia", "Devolução da carta cumprida", "Volta ao juízo de origem em 10 dias, sem traslado, pagas as custas."],
    ["CPC|1006|5dia", "Depois do trânsito em julgado no tribunal"],
    ["CPP|403|20minuto", "Alegações finais no processo penal", ["Orais: 20 minutos para cada parte.", "Prorrogação das orais: mais 10 minutos.", "Memoriais: 5 dias para cada parte, sucessivos.", "Depois dos memoriais, sentença em 10 dias."]],
    ["CPP|581|5dia", "Denúncia ou queixa que o juiz não recebe", ["No CPP: recurso em sentido estrito, em 5 dias.", "No Juizado Criminal: apelação, em 10 dias."]],
    ["CPP|609|10dia", "Embargos infringentes no processo penal", "Acórdão não unânime e contra o réu: 10 dias, só para a defesa."],
    ["CPP|640|48hora", "Carta testemunhável", ["Pedir ao escrivão em 48 horas do despacho que denegar.", "Escrivão que se nega: suspenso por 30 dias (art. 642)."]],
    ["CPP|598|15dia", "Ofendido não habilitado que quer apelar"],
    ["CPP|660|24hora", "Habeas corpus"],
    ["CPP|477|1hora", "Debates no júri", ["Debate: 90 minutos para cada parte.", "Réplica e tréplica: 1 hora cada."]],
    ["CPP|479|3dia", "Documento para ler no plenário do júri", "Juntar pelo menos 3 dias úteis antes, com ciência da outra parte."],
    ["CPP|447|25jurado", "Jurados: sorteio, sessão e Conselho", ["Sorteados: 25 jurados.", "Para instalar a sessão: 15 jurados presentes.", "No Conselho de Sentença: 7 jurados."]],
    ["CPP|468|3jurado", "Recusas sem motivo no júri", "Até 3 jurados por parte: primeiro a defesa, depois o Ministério Público."],
    ["CPP|436|18ano", "Quem pode ser jurado", ["Maior de 18 anos e de notória idoneidade.", "Pode pedir dispensa: maior de 70 anos."]],
    ["CPP|428|6mês", "Desaforamento por excesso de serviço", "Cabe se o júri não puder ocorrer em 6 meses do trânsito em julgado da pronúncia."],
    ["CPP|430|5dia", "Assistente que quer atuar no plenário", "Pedir a habilitação até 5 dias antes da sessão."],
    ["9099|61|2ano", "Infração de menor potencial ofensivo", "Toda contravenção e todo crime de pena máxima até 2 anos."],
    ["9099|89|2ano", "Suspensão condicional do processo", ["Cabe quando a pena mínima é de até 1 ano.", "O processo fica suspenso por 2 a 4 anos."]],
    ["9099|16|15dia", "Juizado Cível: sessão de conciliação"],
    ["12153|7|30dia", "Juizado da Fazenda: citação", "Pelo menos 30 dias antes da audiência; a Fazenda não tem prazo diferenciado."],
    ["12153|13|60dia", "Juizado da Fazenda: pequeno valor", "Paga em 60 dias da entrega da requisição; não pagou, sequestro."],
    ["12153|10|5dia", "Juizado da Fazenda: laudo", "Entregue até 5 dias antes da audiência."],
    ["8429|17|30dia", "Contestação na ação de improbidade"],
    ["8429|20|90dia", "Afastamento do cargo na improbidade"],
    ["8429|23|365dia", "Inquérito civil de improbidade", ["Concluir em 365 dias corridos, prorrogável uma vez.", "Encerrado o inquérito, 30 dias para propor a ação."]],
    ["SP10261|78|8dia", "Casamento e luto do servidor", ["Casamento, cônjuge, filhos, pais e irmãos: até 8 dias.", "Avós, netos, sogros, padrasto e madrasta: até 2 dias."]],
    ["SP10261|61|8dia", "Servidor que muda de sede"],
    ["SP10261|240|30dia", "Direito de petição do servidor", "Reconsideração e recurso: 30 dias, salvo previsão específica."],
    ["SP10261|254|90dia", "Pena de suspensão do servidor"],
    ["SP10261|260|30dia", "Quem aplica a suspensão e até quanto", ["Diretor: até 30 dias.", "Coordenador: até 60 dias.", "Chefe de Gabinete: até 90 dias."]],
    ["SP10261|265|30dia", "Infração sem autor conhecido", "Apuração preliminar, só investigativa, em 30 dias."],
    ["SP10261|277|8dia", "Processo administrativo: começo e fim", "Instaurar em 8 dias."],
    ["SP10261|278|2dia", "Processo administrativo: citação"],
    ["SP10261|296|15dia", "Processo administrativo: diligência antes de julgar", ["Cumprir a diligência em 15 dias.", "Depois dela, a defesa fala em 5 dias."]],
    ["SP10261|307|5ano", "Demitido que quer voltar ao serviço público", ["Demissão: só depois de 5 anos.", "Demissão a bem do serviço público: só depois de 10 anos."]],
    ["SP10261|312|30dia", "Recurso do servidor punido"],
    ["SP10261|267-I|1ano", "Termo de Ajustamento de Conduta", ["Dura no mínimo 1 ano.", "Dura no máximo 2 anos."]],
    ["SP10261|32|30dia", "Reintegração do servidor"],
    ["CF|7|120dia", "Licença à gestante"],
    ["CF|7|2ano", "Ação trabalhista", ["Entrar com a ação até 2 anos depois do fim do contrato.", "Cobrar os últimos 5 anos."]],
    ["CP|299|1ano", "Falsidade ideológica: pena", ["Documento público: 1 a 5 anos.", "Documento particular: 1 a 3 anos."]],
    ["CP|305|2ano", "Supressão de documento: pena", ["Documento público: 2 a 6 anos.", "Documento particular: 1 a 5 anos."]],
    ["NS3B|165|1hora", "Carga rápida e retirada para cópia", "As duas duram 1 hora."],
    ["NS3B|164|2hora", "Prazo comum às partes: retirar para cópia", "Cada procurador fica com os autos de 2 a 6 horas."],
    ["NS3B|161|10dia", "Processo findo, sem segredo de justiça", "Qualquer advogado faz carga por 10 dias, mesmo sem procuração."],
    ["NS3B|167|0.5salário mínimo", "Advogado que não devolve os autos", ["Intimado pessoalmente, devolve em 3 dias.", "Não devolveu: perde a vista fora do cartório, paga meio salário mínimo e a OAB é avisada."]],
    ["NS3B|172|5dia", "Peça desentranhada e objeto anexado", ["Retirar a peça desentranhada: 5 dias.", "Retirar o objeto anexado: 30 dias do trânsito, sob pena de destruição (art. 174)."]],
    ["NS3B|87|24hora", "Autuação da petição inicial em papel", ["Autuar em 24 horas, sem certidão da autuação.", "Cada volume tem até 200 folhas."]],
    ["NS3B|104|5dia", "Certidão do ofício de justiça"],
    ["NS3A|72|5dia", "Registro da sentença"],
    ["NS11|1257-A|48hora", "Triagem de petição no processo eletrônico", ["Com tutela ou medida protetiva de urgência: 48 horas.", "As demais: 10 dias corridos."]],
    ["NS11|1258|45dia", "Papel que já foi digitalizado"],
    ["NS11|1205-A|3hora", "Indisponibilidade severa do sistema", "Falha de mais de 3 horas em dia útil, seguidas ou não."],
    ["NS2|6|60dia", "Ata de correição: envio à Corregedoria", ["Correição ordinária: 60 dias.", "Correição extraordinária ou visita correcional: 15 dias."]],
    ["NS2|9|30dia", "Juiz que assume a corregedoria permanente", "Visita correcional em 30 dias, sem edital."],
    ["RI|118|30minuto", "Magistrado que não aparece na audiência"],
    ["RI|122|48hora", "Erro em ata de julgamento"],
    ["RI|127|5dia", "Pauta de julgamento"],
    ["RI|173|10dia", "Pedido de vista do desembargador", ["Vista de 10 dias.", "Prorroga por no máximo mais 10 dias."]],
    ["RI|29-A|2ano", "Ouvidor do TJSP", "Eleito pelo Órgão Especial por 2 anos, com uma reeleição."],
    ["850|9|30minuto", "Teletrabalho: almoço", ["Duração: 30 minutos.", "Tolerância: até 15 minutos."]],
    ["850|9|70%", "Teletrabalho: quantos servidores por unidade", ["Presidência, Vice, Corregedoria e Seções: até 70%.", "Primeiro grau: até 50%."]],
    ["850|24|3dia", "Teletrabalho do juiz: presença no fórum", ["Entrância final, ou intermediária com mais de três varas: 3 dias.", "Entrância inicial, intermediária com até três varas e juiz substituto: 4 dias."]],
    ["850|13|2dia", "Teletrabalho descumprido"],
    ["963|16|24hora", "eproc: servidor que saiu da unidade"],
    ["1111|14|1ano", "Progressão e promoção do servidor do TJSP", ["Progressão: 1 ano no grau, com avaliação positiva.", "Promoção: 1 ano no último grau do nível (art. 22)."]],
    ["1111|11|36mês", "Estágio probatório do servidor do TJSP"],
    ["1111|7|5%", "Adicional por tempo de serviço do TJSP", "5% a cada quinquênio. A sexta-parte é outra vantagem."],
    ["1111|37-B|15%", "Adicional de Qualificação do TJSP", ["Doutor: 20%.", "Mestre: 15%.", "Especialização: 10%.", "Graduação: 7,5%."]]
  ];
  // pares que a banca troca: vão para a mesma folha e aparecem lado a lado depois da tentativa. Vale a 1ª linha de cada prazo; as outras partes formam o grupo do próprio prazo
  const CPM_PAR = [["CPP|593|5dia", "9099|82|10dia", "CPC|1003|15dia"], ["CPP|619|2dia", "CPC|1023|5dia", "9099|83|5dia"], ["CPC|257|20dia", "CPP|361|15dia"], ["CPC|303|15dia", "CPC|308|30dia"], ["9099|61|2ano", "9099|89|2ano"], ["CPC|523|10%", "CPC|528|3dia", "CPC|534|30dia"], ["CPC|321|15dia", "CPC|331|5dia"], ["CPC|477|20dia", "12153|10|5dia"], ["CPC|334|20dia", "12153|7|30dia", "9099|16|15dia"], ["CPP|396|10dia", "8429|17|30dia", "CPC|306|5dia"], ["NS3B|165|1hora", "NS3B|164|2hora", "NS3B|161|10dia"], ["CF|41|3ano", "1111|11|36mês"], ["CPP|479|3dia", "CPP|430|5dia"], ["CPP|609|10dia", "CPP|598|15dia"]], CPM_G = new Map(CPM_PAR.flatMap(l => l.map(k => [k, l[0] + "+"])));
  let cpmMemo = null;
  function cpmTodas(){   // a ordem é fixa no dia: o que mais erra primeiro, matérias e leis revezadas
    const k = [today(), alvo(), !!FD, items.filter(i => !i.dominada).length].join("|"); if (cpmMemo && cpmMemo.k === k) return cpmMemo.l;
    const vis = new Set(), l = [], poe = x => { if (!x) return; const c = pmSem(x.s.length < 60 ? x.p + x.s : x.s).replace(/[^a-z0-9]/g, "").slice(0, x.s.length < 60 ? 200 : 60); if (vis.has(c)) return; vis.add(c); l.push(x); };
    const roda = (L, f) => { const m = new Map(), out = []; L.forEach(x => (m.get(f(x)) || m.set(f(x), []).get(f(x))).push(x)); for (let i = 0, mais = true; mais; i++){ mais = false; m.forEach(v => { if (v[i]){ out.push(v[i]); mais = true; } }); } return out; };
    const er = []; try { rgLista().forEach(o => o.er.forEach(i => { const x = cpmErro(i, /^t:/.test(o.k) ? o.nome : ""); if (x){ x.tv = tvE(i); er.push(x); } })); er.sort((a, b) => b.tv - a.tv); } catch(_){}
    roda(er, x => x.t + x.d).forEach(poe);
    try { roda(resTodos().filter(b => b.g).map(b => [b, resPeso(b)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([b]) => { const s = cpmCurta(b.r, 190), g = cpmCurta(b.g, 150); return s && g ? {id:"bz:" + b.id, t:"gatilho", d:cpmG(b.d), p:b.t, s, g} : null; }).filter(Boolean), x => x.d).forEach(poe); } catch(_){}
    // prazos: um número por linha. Primeiro os de artigo com erro aberto no Caderno, depois os de questão errada, depois a ordem de CPM_P; o grupo anda junto
    if (FD) try {
      const q = new Map(qpLinhas().map(o => [o.k, o])), E = mlErros(), gs = new Map();
      CPM_P.forEach(([k, p, s]) => { const o = q.get("LEI-" + k); if (!o) return; const a = mlK(o.art), n = E.has(o.lei + "|" + o.art) ? 2 : qpSt(o) === "no" ? 1 : 0;
        [].concat(s || o.rg).forEach((s, i) => { const gr = !i && CPM_G.get(k) || k, g = gs.get(gr) || gs.set(gr, {n:0, l:[]}).get(gr); g.n = Math.max(g.n, n); g.l.push({id:"pz:" + o.k + (i ? "~" + (i + 1) : ""), t:"prazo", d:"Direito", p:`${p} (${qpSig(o.lei)}, art. ${a.n.toLocaleString("pt-BR")}${a.n < 10 ? "º" : ""}${a.s})`, s, g:"", gr}); }); });
      [...gs.values()].sort((a, b) => b.n - a.n).forEach(g => g.l.forEach(poe));
    } catch(_){}
    cpmMemo = {k, l}; return l;
  }
  const cpmSt = x => (est.af || {})["cop." + x.id], cpmPassa = (x, p) => (!p.t || x.t === p.t) && (!p.d || x.d === p.d);
  const cpmVence = () => { const T = today(); return cpmTodas().filter(x => { const s = cpmSt(x); return s && s[0] >= 0 && s[0] < 9 && s[1] <= T; }); };
  function cpmLote(p){
    const L = cpmTodas().filter(x => cpmPassa(x, p)), due = cpmVence().filter(x => cpmPassa(x, p)).sort((a, b) => cpmSt(a)[1] < cpmSt(b)[1] ? -1 : 1), r0 = due.slice(0, CPM_REV), rev = [];
    r0.forEach(x => { if (!rev.includes(x)) rev.push(x, ...r0.filter(y => y !== x && x.gr && y.gr === x.gr)); });   // o par fica junto também na volta
    const cota = p.t ? {[p.t]:CPM_N} : Object.assign({}, CPM_Q), por = {prazo:[], regra:[], gatilho:[]}, pega = x => { por[x.t].push(x); cota[x.t]--; }, n = () => por.prazo.length + por.regra.length + por.gatilho.length, ds = {};
    L.filter(x => (cpmSt(x) || [])[0] === -1).slice(0, CPM_N).forEach(x => { pega(x); ds[x.d] = (ds[x.d] || 0) + 1; }); const marc = Object.values(por).flat(), nv = L.filter(x => !cpmSt(x));
    const prazos = m => { const gs = new Map(); nv.filter(x => x.t === "prazo" && !por.prazo.includes(x)).forEach(x => (gs.get(x.gr) || gs.set(x.gr, []).get(x.gr)).push(x)); for (const g of gs.values()){ if (m <= 0) break; if (g.length > m && por.prazo.length) continue; g.slice(0, m).forEach(x => { pega(x); m--; }); } };
    const outras = (t, m) => { const f = nv.filter(x => x.t === t && !por[t].includes(x)); while (m-- > 0 && f.length){ let j = 0; f.forEach((x, i) => { if ((ds[x.d] || 0) < (ds[f[j].d] || 0)) j = i; }); const x = f.splice(j, 1)[0]; ds[x.d] = (ds[x.d] || 0) + 1; pega(x); } };
    const sobra = () => Math.max(0, CPM_N - n()), tem = t => !p.t || p.t === t;
    if (tem("prazo")) prazos(Math.min(cota.prazo, sobra())); ["regra", "gatilho"].filter(tem).forEach(t => outras(t, Math.min(cota[t], sobra()))); ["regra", "gatilho"].filter(tem).forEach(t => outras(t, sobra())); if (tem("prazo")) prazos(sobra());
    // folha: grupo de prazos, regra, gatilho, outro grupo… O que ele marcou na correção vem primeiro
    const novos = marc.slice(), gp = [], ou = []; por.prazo.filter(x => !marc.includes(x)).forEach(x => { const u = gp[gp.length - 1]; if (u && u[0].gr === x.gr) u.push(x); else gp.push([x]); });
    for (let i = 0; i < CPM_N; i++) ["regra", "gatilho"].forEach(t => { const x = por[t].filter(x => !marc.includes(x))[i]; if (x) ou.push(x); });
    while (gp.length || ou.length){ if (gp.length) novos.push(...gp.shift()); novos.push(...ou.splice(0, gp.length ? 2 : ou.length)); }
    return {rev, novos, fica:due.length - rev.length};
  }
  const cpmMin = (rev, n) => Math.max(2, Math.round(n.reduce((s, x) => s + (x.s.length + x.g.length) / 160 + .5, 0) + rev.length * .5));
  function cpmGrava(x, passo, dias){ if (!estLoaded || readOnly) return; (est.af ||= {})["cop." + x.id] = [passo, pmDias(dias)]; estSalvar(); }
  // destaque = o que a banca troca (maiúsculas e prazos); coberto = o mesmo trecho em branco. Sem destaque ou com destaque demais, some a linha toda
  const cpmForte = s => ulPinta(s, t => `<b>${esc(t)}</b>`);
  const cpmCobre = x => { if (x.t === "prazo"){ const h = qpTapa(x.s); return cpmGruda(/qp-x/.test(h) ? h : ulTapa(x.s)); } const n = ulChaves(x.s).reduce((t, k) => t + k[1] - k[0], 0); return n && n < x.s.length * .7 ? cpmGruda(ulTapa(x.s)) : ""; }, cpmGruda = h => h.replace(/(<i class="qp-x">[^<]*<\/i>[.,;:)%]*)/g, `<span class="cpm-n">$1</span>`);   // a pontuação não fica sozinha no começo da linha
  let cpmLuz = null;   // tela ligada enquanto ele escreve
  function cpmTela(){ try { if (cpmLuz || !navigator.wakeLock) return; cpmLuz = 1; navigator.wakeLock.request("screen").then(l => { if (folha && folha.tipo === "copia"){ cpmLuz = l; const t = setInterval(() => { if (!folha || folha.tipo !== "copia"){ clearInterval(t); l.release().catch(() => {}); cpmLuz = null; } }, 3000); l.addEventListener("release", () => { clearInterval(t); cpmLuz = null; }); } else { l.release(); cpmLuz = null; } }).catch(() => { cpmLuz = null; }); } catch(_){ cpmLuz = null; } }
  function copiaAbre(t){ folhaAbrir({tipo:"copia", t:t || "", d:"", passos:null}); fdLoad().then(() => { if (folha && folha.tipo === "copia" && !folha.passos) folhaRender(); }, () => {}); }
  // sem trecho para cobrir, o começo da frase serve de deixa: só o assunto seria adivinhação (regra dele: nada de adivinhar sem contexto)
  const cpmDeixa = s => { const w = s.split(" "), n = Math.min(7, Math.max(2, Math.ceil(w.length * .3))); return w.slice(0, n).join(" ").replace(/[\s,;:.]+$/, ""); };
  // 02/01/2027: tentar antes de copiar. "l" = escrever de memória (rev: de outro dia; volta: depois de virar a folha), "c" = copiar, "v" = virar a folha
  function cpmComeca(){
    const p = folha, {rev, novos} = p.lote;
    p.passos = rev.map(x => ({k:"l", x, rev:true})).concat(novos.map(x => ({k:cpmCobre(x) || /^er:/.test(x.id) ? "l" : "c", x, novo:true})));   // resumo que ele nunca viu e sem lacuna possível: a primeira vez é cópia. A regra de erro dele, já lida na correção, vai com a deixa
    p.pos = 0; p.ve = ""; p.ok = 0; p.de = p.passos.filter(y => y.k === "l").length; p.cop = []; p.virar = []; p.vok = 0; p.no = []; p.total = p.passos.length; cpmTela(); cpmVai();
  }
  function cpmErrou(){   // errou de memória: copia a certa; a linha entra na próxima virada de folha
    const p = folha, o = p.passos[p.pos]; cpmGrava(o.x, 0, 1); p.ve = ""; if (o.volta) p.no.push(o.x); p.passos.splice(p.pos + 1, 0, {k:"c", x:o.x, volta:o.volta, errou:true}); p.pos++; cpmVai();
  }
  function cpmSegue(){
    const p = folha; p.pos++; p.ve = ""; const n = p.virar.length;
    if (n && (n >= CPM_B || !p.passos[p.pos])){ p.passos.splice(p.pos, 0, {k:"v", n}, ...p.virar.map(x => ({k:"l", x, volta:true}))); p.virar = []; }
    cpmVai();
  }
  function cpmVai(){ folha.manter = false; folhaRender(); const b = document.querySelector("#sheet-body [data-cpm-f]"); if (b) b.focus({preventScroll:true}); }
  const cpmPapel = (x, h) => `<div class="cpm-f"><p>${h}</p>${x.g ? `<p class="cpm-g"><i>Gatilho</i> ${esc(x.g)}</p>` : ""}</div>`;
  // o par só aparece se ainda não vai ser perguntado nesta sessão
  const cpmPar = x => { const p = folha, falta = new Set(p.passos.slice(p.pos + 1).filter(y => y.k === "l").map(y => y.x.id).concat(p.virar.map(y => y.id))); return x.gr ? cpmTodas().filter(y => y.gr === x.gr && y.id !== x.id && !falta.has(y.id)) : []; };
  const cpmLado = l => l.length ? `<div class="cpm-par"><b>Não confunda</b><ul>${l.map(y => `<li>${y.p === folha.passos[folha.pos].x.p ? "" : `<small>${esc(y.p)}</small>`}<span>${cpmForte(y.s)}</span></li>`).join("")}</ul></div>` : "";
  function cpmRender(t, b){
    const p = folha; t.textContent = "Cópia à mão"; if (!estLoaded || !FD && !p.passos){ b.innerHTML = `<p class="hint">Separando as linhas…</p>`; return; }
    if (!p.passos){
      p.lote = cpmLote(p); const {rev, novos, fica} = p.lote, T = cpmTodas(), ds = [...new Set(T.filter(x => !p.t || x.t === p.t).map(x => x.d))].sort(), ch = (a, v, n, on) => `<button type="button" class="chip${on ? " on" : ""}" aria-pressed="${on}" data-cpm-${a}="${esc(v)}">${esc(n)}</button>`;
      const pi = new Map(); novos.forEach(x => { const o = pi.get(x.p) || pi.set(x.p, {d:x.d, n:0}).get(x.p); o.n++; });
      b.innerHTML = `<div class="ml cpm"><div class="chips" role="group" aria-label="O que copiar">${ch("t", "", "Tudo", !p.t)}${Object.entries(CPM_T).filter(([k]) => T.some(x => x.t === k)).map(([k, n]) => ch("t", k, n, p.t === k)).join("")}</div>
        ${ds.length > 1 ? `<div class="chips" role="group" aria-label="Matéria">${ch("d", "", "Todas", !p.d)}${ds.map(d => ch("d", d, d, p.d === d)).join("")}</div>` : ""}
        ${rev.length + novos.length ? `<button type="button" class="btn big primary" data-cpm-ir data-cpm-f>Começar com papel e caneta · ${cpmMin(rev, novos)} min</button>
        <p class="hint">Escreva primeiro o que você lembra. Depois confira e copie só o que errou.${rev.length ? ` Começa com ${rev.length > 1 ? `${rev.length} linhas` : "1 linha"} de outros dias${fica ? `; mais ${fica} ${fica > 1 ? "ficam" : "fica"} para a próxima vez` : ""}.` : ""}</p>` : `<div class="empty"><strong>Tudo em dia aqui</strong>Escolha outro tipo ou outra matéria.</div>`}
        ${novos.length ? `<h4>${novos.length > 1 ? `${novos.length} linhas novas` : "1 linha nova"}</h4><ul class="cpm-l">${[...pi].map(([n, o]) => `<li><small>${esc(o.d)}</small>${esc(n)}${o.n > 1 ? ` <small class="cpm-x">${o.n} linhas</small>` : ""}</li>`).join("")}</ul>` : ""}</div>`; return;
    }
    const o = p.passos[p.pos];
    if (!o){
      const no = [...new Set(p.no)];
      b.innerHTML = `<div class="pm pm-fim cpm"><strong>${p.de ? `${p.ok} de ${p.de} de memória` : "Linhas no caderno"}</strong><p>${p.cop.length ? `Você copiou ${p.cop.length > 1 ? `${p.cop.length} linhas` : "1 linha"} e acertou ${p.vok} com a folha virada. ${p.cop.length > 1 ? "Elas voltam" : "Ela volta"} amanhã. ` : ""}${p.ok ? "O que você já lembrava volta mais espaçado." : ""}</p>${no.length ? `<h4>As que mais escapam</h4><ul>${no.map(x => `<li><b>${esc(x.p)}</b><span>${cpmForte(x.s)}</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-cpm="" data-cpm-f>Mais linhas</button></div></div>`; return;
    }
    const x = o.x, nr = p.passos.slice(0, p.pos + 1).filter(y => y.rev || y.novo).length, cab = a => `<div class="pm-cab"><span>${esc(a)}${x ? ` · ${esc(x.d)}` : ""}</span><span>${nr} de ${p.total}</span></div>`;
    if (o.k === "v"){ b.innerHTML = `<div class="pm cpm">${cab("Sem olhar")}<p class="cpm-v">Vire a folha.</p><p class="hint">Escreva de memória ${o.n > 1 ? `as ${o.n} linhas que você copiou` : "a linha que você copiou"}.</p><button type="button" class="btn big primary" data-cpm-px data-cpm-f>Virei</button></div>`; return; }
    if (o.k === "c"){
      const l = cpmPar(x), h = cpmForte(x.s);
      b.innerHTML = `<div class="pm cpm">${cab(o.errou ? "Copie a certa" : "Copie")}<h3>${esc(x.p)}</h3>${cpmPapel(x, h)}${cpmLado(l)}<p class="hint">${l.length ? `Escreva ${l.length > 1 ? "todas" : "as duas"}, uma embaixo da outra.` : /<b>/.test(h) ? "Sublinhe no papel o que está em destaque: é o que a banca troca." : "Escreva a linha inteira."}</p><button type="button" class="btn big primary" data-cpm-cp data-cpm-f>Copiei</button>${o.novo ? `<div class="cpm-a"><button type="button" class="lnk" data-cpm-sei>Já sei esta, tirar</button></div>` : ""}</div>`; return;
    }
    const co = cpmCobre(x);
    b.innerHTML = `<div class="pm cpm">${cab(o.volta ? "Sem olhar" : o.rev ? "De outro dia" : "O que você lembra?")}<h3>${esc(x.p)}</h3>${p.ve ? cpmPapel(x, cpmForte(x.s)) + cpmLado(cpmPar(x)) : `<div class="cpm-f"><p>${co || `${esc(cpmDeixa(x.s))}… <span class="cpm-vz">escreva o resto</span>`}</p>${x.g && !o.novo ? `<p class="cpm-g"><i>Gatilho</i> <span class="cpm-vz">escreva também</span></p>` : ""}</div>`}
      ${!p.ve ? `<button type="button" class="btn big primary" data-cpm-ver data-cpm-f>Escrevi, conferir</button><div class="cpm-a"><button type="button" class="lnk" data-cpm-nao>Não lembro</button></div>` : `<p class="hint">Compare com o seu papel.</p><div class="cpm-j"><button type="button" class="btn big" data-cpm-j="n">Errei ou faltou</button><button type="button" class="btn big primary" data-cpm-j="s" data-cpm-f>Saiu certo</button></div>${o.volta ? "" : `<div class="cpm-a"><button type="button" class="lnk" data-cpm-sei>Já sei esta, tirar</button></div>`}`}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    const p = folha; if (!p || p.tipo !== "copia") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset, o = p.passos && p.passos[p.pos];
    if (d.cpmT != null){ p.t = d.cpmT; p.d = ""; folhaRender(); return; }
    if (d.cpmD != null){ p.d = d.cpmD; folhaRender(); return; }
    if (d.cpmIr != null) cpmComeca();
    else if (!o) return;
    else if (d.cpmPx != null) cpmSegue();
    else if (d.cpmCp != null){ if (!o.volta){ if (!o.errou) cpmGrava(o.x, 0, 1); p.cop.push(o.x); p.virar.push(o.x); } cpmSegue(); }
    else if (d.cpmSei != null){ if (o.k === "l") p.ok++; cpmGrava(o.x, 9, 30); cpmSegue(); }
    else if (d.cpmVer != null){ p.ve = "v"; cpmVai(); }
    else if (d.cpmNao != null || d.cpmJ === "n") cpmErrou();
    else if (d.cpmJ){
      if (o.volta) p.vok++;   // já está marcada para amanhã
      else { p.ok++; const s = cpmSt(o.x), n = o.rev && s ? s[0] + 1 : 2; n >= CA_D.length ? cpmGrava(o.x, 9, 30) : cpmGrava(o.x, n, CA_D[n]); }   // nova e já sabida: D+7 e D+15 bastam
      cpmSegue();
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
  function cpmHoje(){ if (!estLoaded) return null; const n = Object.entries(est.af || {}).filter(([k, v]) => k.startsWith("cop.") && v[0] >= 0 && v[0] < 9 && v[1] <= today()).length; return n || items.some(i => !i.dominada && !errArq(i)) ? n ? `Cópia à mão: ${n} para escrever de memória` : `Cópia à mão: tente lembrar e copie só o que errar` : null; }
  if (window.__SEED) window.__cpm = {CPM_P, cpmCobre, cpmVence, cpmTodas, cpmLote, cpmErro, cpmLink, cpmCurta, f:() => folha, est:() => est.af};   // só no teste
