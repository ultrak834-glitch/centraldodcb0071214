  // ---------- 25/12/2026 (v450): Tabelas de contraste. Institutos parecidos lado a lado, para ler, cobrir e treinar "de quem é isso?" ----------
  // Direito: cada célula conferida no texto de b/lei (a letra da lei, encurtada). Português, lógica e informática: norma-padrão e uso comum dos programas.
  // [id, disciplina, título, "coluna|coluna", ["critério|célula|célula", …], refs]. Célula vazia = a lei não traz ou não ajuda a separar.
  // refs liga o erro à tabela: "CPC 144 145" (artigos; "+" separa leis) ou uma regex no texto do erro. O treino usa a revisão dos Pares (est.pm), com a
  // chave "id.LC" (linha × 10 + coluna): acrescente linhas só no fim e não mude a ordem das colunas.
  const CT_LEI = {CPC:"LEI-CPC", CPP:"LEI-CPP", CP:"LEI-CP", CF:"LEI-CF", E:"LEI-SP10261", J:"LEI-9099", F:"LEI-12153", I:"LEI-8429"};
  const CT_C = "Direito Processual Civil", CT_P = "Direito Processual Penal", CT_N = "Direito Penal", CT_K = "Direito Constitucional", CT_A = "Direito Administrativo", CT_L = "Língua Portuguesa", CT_R = "Raciocínio Lógico", CT_I = "Informática";
  const CT = [
    ["ximp", CT_C, "Impedimento e suspeição", "Impedimento|Suspeição", [
      "Relação|Ele, o cônjuge ou parente até o 3º grau é parte ou advogado|Amigo íntimo ou inimigo da parte ou do advogado",
      "Dinheiro|Herdeiro presuntivo, donatário ou empregador da parte|Credor ou devedor da parte",
      "O que ele já fez|Atuou no processo como mandatário, perito, MP ou testemunha, ou decidiu em outro grau|Aconselhou a parte ou recebeu presente de interessado",
      "Briga ou interesse|Move ação contra a parte ou o advogado dela|Tem interesse em que uma das partes vença",
      "Foro íntimo||Pode se declarar sem dizer as razões",
      "Prazo da parte|15 dias do conhecimento do fato|15 dias do conhecimento do fato"], "CPC 144 145 146 147 148"],
    ["xtut", CT_C, "Tutelas provisórias", "Antecipada antecedente|Cautelar antecedente|Da evidência", [
      "Perigo de dano|Exige|Exige|Dispensa",
      "Autor, depois de concedida|Adita a inicial em 15 dias, ou prazo maior do juiz|Faz o pedido principal em 30 dias da efetivação|",
      "Réu|Citado e intimado para a audiência de conciliação|Citado para contestar em 5 dias|",
      "Ninguém recorreu|Fica estável; dá para rever em até 2 anos||",
      "Exemplo|Entregar já o remédio pedido na ação|Arresto e sequestro de bens|Abuso do direito de defesa",
      "Faltam elementos|Emenda em até 5 dias||"], "CPC 300 301 302 303 304 305 306 307 308 309 310 311"],
    ["xcit", CT_C, "Citação por hora certa e por edital", "Hora certa|Edital", [
      "Quando|Procurado 2 vezes sem ser achado, com suspeita de ocultação|Citando desconhecido, ou lugar ignorado, incerto ou inacessível",
      "Como|Avisa família ou vizinho e volta no dia útil imediato|Publica no site do tribunal e na plataforma do CNJ",
      "Prazo|Carta de ciência em 10 dias da juntada do mandado|De 20 a 60 dias, fixado pelo juiz",
      "Má-fé||Multa de 5 salários mínimos por alegação dolosa",
      "Réu revel|Curador especial|Curador especial"], "CPC 252 253 254 256 257 258 259"],
    ["xcpp", CT_P, "Citação: processo civil e penal", "Processo civil|Processo penal", [
      "Regra|Preferencialmente por meio eletrônico|Por mandado",
      "Prazo do edital|De 20 a 60 dias|15 dias, se o réu não for encontrado",
      "Citado por edital e sumiu|Curador especial e o processo segue|Suspende o processo e a prescrição",
      "Hora certa e não apareceu|Curador especial|Defensor dativo",
      "Defesa|Contestação em 15 dias|Resposta à acusação em 10 dias",
      "Citando especial|Pessoa jurídica de direito público: órgão da Advocacia Pública|Militar: pelo chefe do serviço; preso: pessoalmente"], "CPP 351 352 353 355 357 358 360 361 362 363 366 + CPC 246"],
    ["xrec", CT_C, "Recursos do CPC", "Apelação|Agravo de instrumento|Agravo interno|Embargos de declaração", [
      "Contra|Sentença|Interlocutória da lista do art. 1.015|Decisão do relator|Qualquer decisão com obscuridade, contradição, omissão ou erro material",
      "Prazo|15 dias|15 dias|15 dias|5 dias",
      "Petição dirigida|Ao juízo de 1º grau|Direto ao tribunal|Ao relator|A quem decidiu",
      "Efeito|Suspensivo, em regra|O relator pode dar o suspensivo||Sem suspensivo, mas interrompe o prazo dos outros recursos",
      "Preparo|No ato da interposição, sob pena de deserção|Custas e porte de retorno, quando devidos||Não há",
      "Multa|||De 1% a 5%, se inadmissível ou improcedente por votação unânime|Até 2% se protelatórios; até 10% na reiteração"], "CPC 994 995 1003 1007 1009 1010 1012 1015 1016 1017 1019 1021 1022 1023 1024 1026"],
    ["xjec", CT_C, "Juizado Cível, Juizado da Fazenda e procedimento comum", "Juizado Cível|Juizado da Fazenda|Procedimento comum", [
      "Valor|Até 40 salários mínimos|Até 60 salários mínimos|Sem limite",
      "Réu|Nunca pessoa jurídica de direito público|Estado, DF, Território, Município e suas entidades|",
      "Recurso da sentença|10 dias||15 dias",
      "Preparo|Até 48 horas depois de interpor, sem intimação||No ato da interposição",
      "Efeito do recurso|Só devolutivo; o juiz pode dar o suspensivo||Suspensivo, em regra",
      "Citação por edital|Proibida||Admitida",
      "Prazo da Fazenda||Sem prazo diferenciado|Em dobro",
      "Advogado|Dispensado até 20 salários mínimos; no recurso, obrigatório||",
      "Testemunhas|Até 3 para cada parte||"], "J 3 8 9 18 34 41 42 43 54 + F 2 4 5 7 11 13 + CPC 183"],
    ["xmer", CT_C, "Sentença sem e com resolução do mérito", "Sem mérito (485)|Com mérito (487)", [
      "O autor desiste|Desistência da ação|Renúncia à pretensão",
      "Matéria|Perempção, litispendência ou coisa julgada|Prescrição ou decadência",
      "Acordo|Convenção de arbitragem|Transação homologada",
      "Logo no começo|Indeferimento da petição inicial|Improcedência liminar do pedido",
      "Partes|Abandono por mais de 30 dias; processo parado mais de 1 ano|Réu reconhece a procedência do pedido",
      "Condição|Falta de legitimidade ou de interesse|Pedido acolhido ou rejeitado",
      "Nova ação|Pode propor de novo|"], "CPC 485 486 487 354"],
    ["xini", CT_C, "Inicial indeferida e improcedência liminar", "Indeferimento (330)|Improcedência liminar (332)", [
      "Defeito|Inepta, parte ilegítima, sem interesse ou não emendada|Contraria súmula, repetitivo, IRDR ou assunção de competência",
      "Tempo||Prescrição ou decadência vista desde logo",
      "Mérito|Sem resolução do mérito|Com resolução do mérito",
      "Requisito||Causa que dispensa a fase instrutória",
      "Retratação depois da apelação|5 dias|5 dias"], "CPC 330 331 332"],
    ["xcum", CT_C, "Cumprimento de sentença", "Quantia certa|Alimentos|Fazenda Pública", [
      "Intimado para|Pagar em 15 dias|Pagar, provar que pagou ou justificar em 3 dias|Impugnar em 30 dias",
      "Não pagou|Multa de 10% e honorários de 10%|Protesto e prisão de 1 a 3 meses, em regime fechado|Precatório ou requisição de pequeno valor",
      "Defesa|Impugnação nos 15 dias seguintes, sem penhora|Só vale a impossibilidade absoluta de pagar|",
      "Detalhe||A prisão cobre até as 3 prestações anteriores e as que vencerem|A multa de 10% não se aplica"], "CPC 523 524 525 528 534 535"],

    ["xpro", CT_P, "Procedimentos: ordinário, sumário e sumaríssimo", "Ordinário|Sumário|Sumaríssimo", [
      "Pena máxima|4 anos ou mais|Menos de 4 anos|Até 2 anos, e as contravenções",
      "Testemunhas|Até 8 para cada parte|Até 5 para cada parte|",
      "Audiência|Em até 60 dias|Em até 30 dias|",
      "Alegações|20 minutos + 10, ou memoriais em 5 dias|20 minutos + 10, sempre orais|",
      "Resposta à acusação|Por escrito, em 10 dias|Por escrito, em 10 dias|Oral, no começo da audiência",
      "Apelação|5 dias, com razões em 8|5 dias, com razões em 8|10 dias, já com as razões"], "CPP 394 396 400 401 403 531 532 533 534 538 + J 61 81 82"],
    ["xrse", CT_P, "Recurso em sentido estrito e apelação", "Sentido estrito|Apelação", [
      "Cabe contra|Não recebimento da denúncia, incompetência, fiança|Condenação ou absolvição por juiz singular",
      "Fim da 1ª fase do júri|Pronúncia|Impronúncia ou absolvição sumária",
      "Interposição|5 dias|5 dias",
      "Razões|2 dias|8 dias; na contravenção, 3 dias",
      "O próprio juiz|Reforma ou sustenta a decisão em 2 dias|",
      "Prazo diferente|20 dias: jurado incluído ou excluído da lista geral|15 dias: ofendido, se o MP não apelou"], "CPP 581 582 583 584 586 588 589 593 596 597 598 600"],
    ["xjur", CT_P, "Fim da primeira fase do júri", "Pronúncia|Impronúncia|Absolvição sumária|Desclassificação", [
      "Quando|Materialidade e indícios suficientes de autoria|Falta materialidade ou faltam indícios suficientes|Provado que o fato não existiu ou que não foi ele|O crime não é da competência do júri",
      "Recurso|Recurso em sentido estrito|Apelação|Apelação|",
      "Depois|Julgamento pelos jurados|Nova denúncia, se surgir prova nova||Autos ao juiz competente"], "CPP 413 414 415 416 418 419 420 421"],
    ["xemb", CT_P, "Embargos de declaração em cada lei", "CPC|CPP|Lei 9.099", [
      "Prazo|5 dias|2 dias|5 dias",
      "Contra|Qualquer decisão judicial|Acórdão|Sentença ou acórdão",
      "Vício próprio|Erro material|Ambiguidade|",
      "Forma|Petição escrita||Por escrito ou oralmente"], "CPP 619 620 + J 48 49 50 83 + CPC 1022 1023 1026"],
    ["xtra", CT_P, "Composição, transação e suspensão do processo", "Composição civil|Transação penal|Suspensão do processo", [
      "O que é|Acordo sobre o dano|Pena restritiva de direitos ou multa, sem processo|Processo parado de 2 a 4 anos",
      "Quem propõe|As partes, com homologação do juiz|O MP, na audiência preliminar|O MP, ao oferecer a denúncia",
      "Limite||Não ter tido o mesmo benefício em 5 anos|Pena mínima de até 1 ano",
      "Efeito|Título executivo e, na ação privada ou condicionada, renúncia à queixa ou à representação|Não gera reincidência|Descumpriu sem motivo: revoga"], "J 72 73 74 75 76 77 89"],

    ["xvan", CT_N, "Vantagem indevida", "Concussão|Corrupção passiva|Corrupção ativa|Excesso de exação", [
      "Verbo|Exigir|Solicitar, receber ou aceitar promessa|Oferecer ou prometer|Exigir tributo indevido ou cobrar com vexame",
      "Quem comete|Funcionário|Funcionário|Particular|Funcionário",
      "Pena|Reclusão de 2 a 12 anos, e multa|Reclusão de 2 a 12 anos, e multa|Reclusão de 2 a 12 anos, e multa|Reclusão de 3 a 8 anos, e multa"], "CP 316 317 333"],
    ["xfun", CT_N, "O funcionário deixa de agir como deve", "Prevaricação|Condescendência criminosa|Corrupção passiva privilegiada|Advocacia administrativa", [
      "Motivo|Interesse ou sentimento pessoal|Indulgência|Cede a pedido ou influência de outro|Patrocina interesse privado",
      "Conduta|Retarda, omite ou pratica ato contra a lei|Não pune nem comunica a falta do subordinado|Retarda, omite ou pratica ato, violando dever|Usa a condição de funcionário perante a administração",
      "Pena|Detenção de 3 meses a 1 ano, E multa|Detenção de 15 dias a 1 mês, OU multa|Detenção de 3 meses a 1 ano, OU multa|Detenção de 1 a 3 meses, OU multa"], "CP 317 319 320 321"],
    ["xpec", CT_N, "Os quatro peculatos", "Apropriação ou desvio|Furto|Culposo|Erro de outrem", [
      "O bem|Já está com ele, em razão do cargo|Não está com ele: subtrai usando a facilidade do cargo|Outro comete o crime por descuido dele|Chegou a ele por engano de alguém",
      "Pena|Reclusão de 2 a 12 anos, e multa|Reclusão de 2 a 12 anos, e multa|Detenção de 3 meses a 1 ano|Reclusão de 1 a 4 anos, e multa",
      "Reparou o dano|||Antes da sentença irrecorrível, extingue a punibilidade; depois, metade da pena|"], "CP 312 313"],
    ["xsis", CT_N, "Crimes nos sistemas de informação", "Inserção de dados falsos (313-A)|Modificação do sistema (313-B)", [
      "Quem|Funcionário autorizado|Funcionário sem autorização",
      "Alvo|Os dados: insere falso, altera ou exclui correto|O sistema ou o programa",
      "Fim|Obter vantagem ou causar dano|Não exige finalidade",
      "Pena|Reclusão de 2 a 12 anos, e multa|Detenção de 3 meses a 2 anos, e multa",
      "Houve dano||Aumenta de um terço até a metade"], "CP 313-A 313-B"],
    ["xfal", CT_N, "Falsidades", "Documento público|Documento particular|Ideológica|Falsa identidade", [
      "O que é falso|O próprio papel, de origem pública|O próprio papel, de origem particular|O conteúdo: papel verdadeiro, declaração falsa|A pessoa: diz ser outra",
      "Entra aqui|Testamento particular e título ao portador|Cartão de crédito ou débito|Omitir declaração que devia constar|",
      "Pena|Reclusão de 2 a 6 anos, e multa|Reclusão de 1 a 5 anos, e multa|Reclusão: público, 1 a 5; particular, 1 a 3|Detenção de 3 meses a 1 ano, OU multa"], "CP 297 298 299 304 307 308"],
    ["xres", CT_N, "Resistência, desobediência e desacato", "Resistência|Desobediência|Desacato", [
      "Conduta|Opõe-se à execução de ato legal|Não cumpre ordem legal|Ofende o funcionário",
      "Violência ou ameaça|Exige|Não exige|Não exige",
      "Pena|Detenção de 2 meses a 2 anos|Detenção de 15 dias a 6 meses, E multa|Detenção de 6 meses a 2 anos, OU multa",
      "Detalhe|O ato não se executa: reclusão de 1 a 3 anos||No exercício da função ou em razão dela"], "CP 329 330 331"],
    ["xacu", CT_N, "Acusações e comunicações falsas", "Denunciação caluniosa|Comunicação falsa|Autoacusação falsa", [
      "Contra quem|Pessoa determinada, que sabe ser inocente|Ninguém: só comunica o fato|Ele mesmo",
      "Fato|Crime, infração ético-disciplinar ou ato ímprobo|Crime ou contravenção que não ocorreu|Crime inexistente ou de outra pessoa",
      "Pena|Reclusão de 2 a 8 anos, e multa|Detenção de 1 a 6 meses, OU multa|Detenção de 3 meses a 2 anos, OU multa",
      "Contravenção|Reduz a pena à metade|Pune igual|"], "CP 339 340 341"],
    ["xinf", CT_N, "Tráfico de influência e exploração de prestígio", "Tráfico de influência (332)|Exploração de prestígio (357)", [
      "Diz influir em|Funcionário público no exercício da função|Juiz, jurado, MP, perito, tradutor, intérprete ou testemunha",
      "Verbos|Solicitar, exigir, cobrar ou obter|Solicitar ou receber",
      "Pena|Reclusão de 2 a 5 anos, e multa|Reclusão de 1 a 5 anos, e multa",
      "Diz que também é para ele|Aumenta da metade|Aumenta de um terço"], "CP 332 357"],
    ["xjus", CT_N, "Crimes no meio do processo", "Falso testemunho|Coação no curso do processo|Fraude processual", [
      "Conduta|Afirma o falso, nega ou cala a verdade|Usa violência ou grave ameaça|Muda lugar, coisa ou pessoa para enganar juiz ou perito",
      "Quem|Testemunha, perito, contador, tradutor ou intérprete|Qualquer pessoa|Qualquer pessoa",
      "Pena|Reclusão de 2 a 4 anos, e multa|Reclusão de 1 a 4 anos, e multa, mais a da violência|Detenção de 3 meses a 2 anos, e multa",
      "Detalhe|Retratação antes da sentença: deixa de ser punível|Crime contra a dignidade sexual: de um terço até a metade|Processo penal, ainda que não iniciado: pena em dobro"], "CP 342 344 347"],

    ["xrem", CT_K, "Remédios constitucionais", "Habeas corpus|Habeas data|Mandado de segurança|Mandado de injunção|Ação popular", [
      "Protege|Liberdade de locomoção|Informações sobre a própria pessoa em registro público|Direito líquido e certo, fora do HC e do HD|Direito parado por falta de norma regulamentadora|Patrimônio público, moralidade e meio ambiente",
      "Quem|Qualquer pessoa, em seu favor ou de outrem||Coletivo: partido, sindicato, entidade de classe ou associação||Qualquer cidadão",
      "Custas|Gratuito|Gratuito|||Isento, salvo má-fé",
      "Palavra da banca|Prisão, ir e vir|Conhecer ou retificar dados|Autoridade pública responsável pelo ato|Omissão da lei|Anular ato lesivo"], "CF 5"],
    ["xnat", CT_K, "Brasileiro nato e naturalizado", "Nato|Naturalizado", [
      "Quem|Nascido no Brasil, salvo filho de estrangeiros a serviço do país deles|Estrangeiro há mais de 15 anos aqui, sem condenação penal, que requeira",
      "Atalho|Filho de brasileiro nascido fora, com pai ou mãe a serviço do Brasil|País de língua portuguesa: 1 ano de residência e idoneidade moral",
      "Extradição|Nunca|Crime comum anterior à naturalização, ou tráfico",
      "Só ele pode ser|Presidente, ministro do STF, diplomata, oficial das Forças Armadas|",
      "Perda por sentença||Fraude na naturalização ou atentado contra a ordem constitucional"], "CF 12"],
    ["xcar", CT_K, "Cargo efetivo, em comissão e função de confiança", "Cargo efetivo|Cargo em comissão|Função de confiança", [
      "Quem ocupa|Aprovado em concurso público|Livre nomeação, com percentual mínimo para servidor de carreira|Só servidor de cargo efetivo",
      "Atribuições||Direção, chefia e assessoramento|Direção, chefia e assessoramento",
      "Saída|Sentença, processo administrativo ou avaliação de desempenho|Livre exoneração|",
      "Estabilidade|Após 3 anos de efetivo exercício||"], "CF 37 41"],
    ["xida", CT_K, "Idade mínima para se eleger", "35 anos|30 anos|21 anos|18 anos", [
      "Cargo|Presidente e Vice da República|Governador e Vice|Deputado|Vereador",
      "Também|Senador||Prefeito, Vice e juiz de paz|"], "CF 14"],
    ["xvot", CT_K, "Alistamento e voto", "Obrigatório|Facultativo|Não pode se alistar", [
      "Idade|Maior de 18 anos|16 e 17 anos; maior de 70|",
      "Situação||Analfabeto|Estrangeiro e conscrito no serviço militar obrigatório"], "CF 14"],

    ["xrei", CT_A, "Volta ao serviço público (Lei 10.261)", "Reintegração|Reversão|Aproveitamento|Readmissão", [
      "Quem volta|Quem venceu na Justiça|Aposentado|Funcionário em disponibilidade|Ex-funcionário demitido ou exonerado",
      "Prejuízos|Com ressarcimento|||Sem ressarcimento",
      "Exige|Decisão judicial passada em julgado|Inspeção médica; a pedido, até 58 anos|Vaga e inspeção médica|Reexame do processo, se foi demitido",
      "Prazo|Decreto em até 30 dias|||5 anos, se demitido a bem do serviço público"], "E 30 31 32 35 36 37 38 39 40"],
    ["xmov", CT_A, "Mudança de cargo ou de lugar (Lei 10.261)", "Transferência|Remoção|Readaptação|Acesso", [
      "O que muda|O cargo, por outro do mesmo padrão|A repartição ou o órgão, na mesma Secretaria|O cargo, por um compatível com a capacidade|Sobe a cargo de maior responsabilidade",
      "Exige|Conveniência do serviço e requisitos do cargo|Respeito à lotação|Inspeção médica, sempre|3 anos de interstício e mérito"], "E 26 27 28 29 33 34 41 42 43 44 45"],
    ["xpos", CT_A, "Posse e exercício (Lei 10.261)", "Posse|Exercício", [
      "O que é|Investe o cidadão no cargo|Assume as atribuições do cargo",
      "Prazo|30 dias da publicação do ato|30 dias da posse",
      "Mais 30 dias|A requerimento do interessado|A requerimento e a juízo da autoridade",
      "Perdeu o prazo|Ato de provimento sem efeito|Exoneração"], "E 46 52 53 57 59 60"],
    ["xpen", CT_A, "Penas disciplinares (Lei 10.261)", "Repreensão|Suspensão|Demissão|Demissão a bem do serviço público", [
      "Caso|Indisciplina ou falta de cumprimento dos deveres|Falta grave ou reincidência|Procedimento irregular grave, ineficiência ou inassiduidade|Crime contra a administração, propina ou insubordinação grave",
      "Prescreve em|2 anos|2 anos|5 anos|5 anos",
      "Detalhe|Aplicada por escrito|Até 90 dias; vira multa de 50% por dia|Ineficiência: só se não der para readaptar|",
      "Novo cargo público|||Incompatível por 5 anos|Incompatível por 10 anos"], "E 251 252 253 254 256 257 261 307"],
    ["xsin", CT_A, "Apuração preliminar, sindicância e processo (Lei 10.261)", "Apuração preliminar|Sindicância|Processo administrativo", [
      "Quando|Infração mal caracterizada ou autoria não definida|Repreensão, suspensão ou multa|Demissão ou cassação de aposentadoria",
      "Prazo|30 dias|60 dias|90 dias da citação",
      "Testemunhas||Até 3 por acusado|Até 5 por acusado",
      "Natureza|Só investiga|Contraditório e ampla defesa|Contraditório e ampla defesa",
      "Começa|||Portaria em 8 dias, prazo improrrogável"], "E 264 265 266 268 269 270 272 273 274 277 283"],
    ["xcmp", CT_A, "Quem pode suspender (Lei 10.261)", "Chefe de Gabinete|Coordenador|Diretor de Departamento e Divisão", [
      "Limite|Suspensão, sem outro teto|Suspensão de até 60 dias|Suspensão de até 30 dias"], "E 260"],
    ["xrea", CT_A, "Recurso, reconsideração e revisão (Lei 10.261)", "Recurso|Reconsideração|Revisão", [
      "Contra|Decisão que aplica penalidade|Decisão do Governador em única instância|Punição sem recurso, com fato novo ou vício insanável",
      "Prazo|30 dias|30 dias|A qualquer tempo",
      "Repetir|Uma única vez|Não pode ser renovado|Não com o mesmo fundamento"], "E 312 313 314 315 316 317"],
    ["ximb", CT_A, "Improbidade administrativa", "Enriquecimento ilícito (9º)|Prejuízo ao erário (10)|Contra os princípios (11)", [
      "Marca|Aufere vantagem patrimonial indevida|Causa perda patrimonial efetiva e comprovada|Viola honestidade, imparcialidade ou legalidade",
      "Direitos políticos|Suspensos por até 14 anos|Suspensos por até 12 anos|Não são suspensos",
      "Multa|Valor do acréscimo patrimonial|Valor do dano|Até 24 vezes a remuneração",
      "Contratar com o poder público|Proibido por até 14 anos|Proibido por até 12 anos|Proibido por até 4 anos",
      "Elemento|Dolo|Dolo|Dolo"], "I 9 10 11 12"],

    ["xpor", CT_L, "Por que, por quê, porque, porquê", "Por que|Por quê|Porque|Porquê", [
      "Troque por|Por qual razão, ou pelo qual|Por qual razão, no fim da frase|Pois, já que|O motivo",
      "Exemplo|Não sei ___ ele faltou.|Ele faltou, ___?|Faltou ___ adoeceu.|Não explicou o ___ da falta.",
      "Marca|Pergunta direta ou indireta, ou “razão” subentendida|Encosta no ponto|Traz a resposta, a explicação|Vem com artigo ou outro determinante"], /por ?qu[eê]\b.*por ?qu[eê]|porqu[eê]s\b/i],
    ["xhav", CT_L, "Haver, existir e fazer", "Haver (= existir)|Existir|Fazer (tempo)", [
      "Plural|Nunca: não tem sujeito|Sim: concorda com o sujeito|Nunca: tempo não é sujeito",
      "Certo|Havia dúvidas.|Existiam dúvidas.|Faz dois anos.",
      "Com auxiliar|Deve haver dúvidas.|Devem existir dúvidas.|Deve fazer dois anos."], /\bhaver\b|impessoa/i],
    ["xcra", CT_L, "Crase", "Obrigatória|Proibida|Facultativa", [
      "Caso 1|Locução feminina: às vezes, à espera de|Antes de verbo: a partir de|Antes de possessivo feminino no singular: a (à) sua casa",
      "Caso 2|Hora determinada: às 14 horas|Antes de palavra masculina: a prazo|Depois de “até”: até a (à) porta",
      "Caso 3|Verbo que pede A + nome feminino definido: obedeceu à lei|Palavras repetidas: cara a cara|Antes de nome próprio de mulher: a (à) Maria",
      "Caso 4|A + aquele: referiu-se àquele caso|A no singular + palavra no plural: a reuniões|"], /crase/i],
    ["xadj", CT_L, "Oração adjetiva", "Explicativa|Restritiva", [
      "Vírgulas|Entre vírgulas|Sem vírgulas",
      "Sentido|Vale para todos do grupo|Vale só para uma parte do grupo",
      "Exemplo|Os escreventes, que são concursados, votaram.|Os escreventes que são concursados votaram.",
      "Tirar a oração|A ideia central fica|O sentido do nome muda"], /adjetiva|restritiv|explicativa/i],
    ["xque", CT_L, "O “que”", "Conjunção integrante|Pronome relativo|Conjunção consecutiva", [
      "Teste|A oração toda vira ISSO|Vira O QUAL, A QUAL|Vem depois de TÃO, TANTO, TAL",
      "Exemplo|Disse que voltaria.|O livro que li é bom.|Falou tanto que cansou.",
      "Antes dele|Verbo ou nome que pede complemento|Um nome que ele retoma|Uma ideia de intensidade"], /conjun[çc][ãa]o integrante|pronome relativo|fun[çc][õo]es do .?que/i],
    ["xcol", CT_L, "Colocação do pronome", "Próclise (antes)|Ênclise (depois)|Mesóclise (no meio)", [
      "Quando|Há palavra que atrai: não, que, quem, já, tudo|Verbo inicia a frase|Futuro do presente ou do pretérito, sem atração",
      "Exemplo|Não me avisaram.|Avisaram-me ontem.|Avisar-me-ão amanhã.",
      "Nunca|Começando a frase|Depois de particípio ou de futuro|Com palavra que atrai"], /coloca[çc][ãa]o pronominal|pr[óo]clise|[êe]nclise|mes[óo]clise/i],
    ["xcnc", CT_L, "Conectivos", "Adversativo|Concessivo|Conclusivo|Causal", [
      "Palavras|Mas, porém, todavia, no entanto|Embora, ainda que, conquanto|Logo, portanto, por conseguinte|Porque, já que, visto que",
      "Ideia|Oposição que pesa mais|Obstáculo que não impede|Resultado do que foi dito|Motivo do fato",
      "Exemplo|Estudou, mas não passou.|Embora doente, trabalhou.|Estudou; logo, passou.|Faltou, já que adoeceu."], /conectiv|conjun[çc][õo]es|concess|adversativ/i],
    ["xhaa", CT_L, "Há, a, à", "Há|A|À", [
      "Uso|Tempo passado (= faz)|Tempo futuro ou distância|A + A de nome feminino",
      "Exemplo|Trabalha aqui ___ dez anos.|A prova será daqui ___ dois meses.|Entregou o pedido ___ diretora."], /\bh[áa] e a\b|há, a|há ou a/i],
    ["xreg", CT_L, "Verbos que mudam de sentido com a preposição", "Com a preposição A|Sem preposição", [
      "Assistir|Ver, presenciar|Ajudar, dar assistência",
      "Visar|Ter como objetivo|Mirar, ou dar visto",
      "Aspirar|Desejar, almejar|Respirar, sorver",
      "Querer|Gostar, estimar alguém|Desejar ter algo",
      "Exemplo|Visava ao cargo.|Visou o cheque.",
      "Mais um exemplo|Assistiu ao julgamento.|O médico assistiu o ferido."], /reg[êe]ncia/i],
    ["xsen", CT_L, "Senão, se não, mal, mau", "Senão|Se não|Mal|Mau", [
      "Quer dizer|Do contrário, a não ser|Caso não (condição)|Contrário de bem|Contrário de bom",
      "Exemplo|Estude; ___, reprova.|___ chover, sairei.|Dormiu ___ esta noite.|É um ___ exemplo."], /sen[ãa]o\b.*se n[ãa]o|\bmal\b.*\bmau\b/i],

    ["xneg", CT_R, "Negação e equivalência", "Negação|Equivalência", [
      "Se P, então Q|P e não Q|Se não Q, então não P; ou: não P ou Q",
      "P e Q|Não P ou não Q|Q e P",
      "P ou Q|Não P e não Q|Se não P, então Q",
      "P se, e somente se, Q|Ou P, ou Q|Se P, então Q, e se Q, então P",
      "Todo A é B|Algum A não é B|Quem não é B não é A",
      "Nenhum A é B|Algum A é B|Nenhum B é A",
      "Algum A é B|Nenhum A é B|Algum B é A"], /nega[çc][ãa]o|equival|contrapositiva|de morgan/i],
    ["xtab", CT_R, "Quando cada conectivo é verdadeiro", "E|Ou|Ou… ou|Se… então|Se, e somente se", [
      "Regra|Só é verdadeiro com as duas verdadeiras|Só é falso com as duas falsas|Verdadeiro com valores diferentes|Só é falso com a 1ª V e a 2ª F|Verdadeiro com valores iguais",
      "V com F|Falso|Verdadeiro|Verdadeiro|Falso|Falso",
      "F com F|Falso|Falso|Falso|Verdadeiro|Verdadeiro"], /tabela.verdade|valor l[óo]gico|conectivos? l[óo]gic/i],

    ["xmai", CT_I, "Para, Cc e Cco", "Para|Cc|Cco", [
      "Quem recebe|Destinatário principal|Cópia, para conhecimento|Cópia escondida dos outros",
      "Endereço aparece|Para todos|Para todos|Só para quem enviou",
      "Clicaram em Responder a todos|Recebe a resposta|Recebe a resposta|Fica de fora"], /\bcco?\b|c[óo]pia oculta/i],
    ["xenv", CT_I, "Responder, responder a todos e encaminhar", "Responder|Responder a todos|Encaminhar", [
      "Vai para|Só quem enviou|Quem enviou e os outros destinatários visíveis|Quem você escolher",
      "Anexos|Não vão|Não vão|Vão junto"], /encaminhar|responder a todos/i],
    ["xcon", CT_I, "Contar e somar no Excel", "CONT.NÚM|CONT.VALORES|CONT.SE|SOMASE", [
      "O que faz|Conta só as células com números|Conta as células não vazias|Conta as que atendem ao critério|Soma as que atendem ao critério",
      "Exemplo|=CONT.NÚM(A1:A9)|=CONT.VALORES(A1:A9)|=CONT.SE(A1:A9;\">5\")|=SOMASE(A1:A9;\">5\")"], /cont\.(se|n[úu]m|valores)|somase/i],
    ["xcif", CT_I, "O cifrão na referência do Excel", "$A$1|$A1|A$1|A1", [
      "Copiou para outra célula|Nada muda|Só a linha muda|Só a coluna muda|Linha e coluna mudam",
      "O que está preso|Coluna e linha|A coluna|A linha|Nada"], /refer[êe]ncias? (absolut|relativ|mist)|cifr[ãa]o|\$[a-z]/i],
    ["xali", CT_I, "Alinhamento no Word em português", "Ctrl + Q|Ctrl + E|Ctrl + G|Ctrl + J", [
      "Alinha|À esquerda|No centro|À direita|Justificado"], /alinhamento|justificar = ctrl/i],
    ["xwin", CT_I, "Atalhos com a tecla Windows", "Windows + E|Windows + L|Windows + D|Windows + V|Windows + Shift + S", [
      "Abre ou faz|Explorador de Arquivos|Bloqueia o computador|Mostra a área de trabalho|Histórico da área de transferência|Recorta parte da tela"], /windows \+|win ?\+|tecla windows/i]
  ];
  const ctCols = t => t[3].split("|"), ctLin = t => t[4].map(l => l.split("|"));
  const ctLista = () => { const ds = (CONC[alvo()] || {}).disc || {}; return CT.filter(t => ds[t[1]]); };
  // família para o treino dos Pares: cada célula que só serve a uma coluna vira uma pergunta; a correção mostra a linha inteira
  const ctFamC = new Map();
  function ctFam(id){
    if (ctFamC.has(id)) return ctFamC.get(id); const t = CT.find(x => x[0] === id); if (!t) return undefined;
    const cs = ctCols(t), it = []; ctLin(t).forEach(([cr, ...v], r) => v.forEach((x, c) => { if (!x || v.filter(y => y === x).length > 1) return; const n = v.map((y, i) => y && i !== c ? `${cs[i]}: ${y}` : "").filter(Boolean); it[r * 10 + c] = [/^(Caso \d|Exemplo|Mais um exemplo)$/.test(cr) ? x : `${cr}: ${x}`, c, `${cs[c]}. ${n.length ? "Os outros: " + n.join(" · ") : cr + ": " + x}`]; }));
    const f = [id, t[1], t[2], cs, it, true]; ctFamC.set(id, f); return f;
  }
  // tabela ligada a um erro ou questão: pelo artigo citado (lei seca) ou pelas palavras do assunto, da regra e do gatilho
  function ctDoErro(it){
    if (!it) return null; const L = ctLista(), leg = DISC_LEGAL.test(it.disciplina || "");
    if (!leg){ const s = [it.assunto, it.regra, it.gatilho].join(" "), d = pmSem(it.disciplina).slice(0, 6); return L.find(t => t[5] instanceof RegExp && pmSem(t[1]).slice(0, 6) === d && t[5].test(s)) || null; }
    let c = null; try { c = artCitado(it); } catch(_){} if (!c) return null; const k = c.k.n + (c.k.s || ""), pal = pmSem([it.regra, it.gatilho, it.assunto].join(" "));
    const l = L.filter(t => typeof t[5] === "string" && t[5].split(" + ").some(g => { const [s, ...a] = g.split(" "); return CT_LEI[s] === c.lei && a.includes(k); }));
    const nt = t => ctCols(t).filter(x => pal.includes(pmSem(x).split(" (")[0])).length; l.sort((a, b) => nt(b) - nt(a));
    return l[0] && (l[0][5] !== "CF 5" && l[0][0] !== "xcar" || nt(l[0])) ? l[0] : null;   // CF, arts. 5º e 37: artigo grande, só com o nome do instituto no erro
  }
  const ctLink = it => { const t = ctDoErro(it); return t ? `<button type="button" class="btn sm" data-ct="${t[0]}">▤ Comparar: ${esc(t[2].replace(/ \(Lei 10\.261\)$/, "").replace(/^./, x => x.toLowerCase()))}</button>` : ""; };
  function ctAbre(id, volta){ folhaAbrir({tipo:"contraste", id:id || "", cobre:false, ab:new Set(), volta:volta || ""}); if (!id && !FD) fdLoad().then(() => { if (folha && folha.tipo === "contraste"){ folha.er = null; folha.manter = true; folhaRender(); } }, () => {}); }
  function ctErros(){ const m = new Map(); items.forEach(i => { if (i.dominada || errArq(i)) return; const t = ctDoErro(i); if (t) m.set(t[0], (m.get(t[0]) || 0) + 1); }); return m; }
  function ctRender(t, b){
    const p = folha, x = p.id && CT.find(z => z[0] === p.id); t.textContent = "Tabelas de contraste";
    if (!x){
      const er = p.er ||= ctErros(), hj = today(), ve = new Map(), by = new Map(); Object.entries(est.pm || {}).forEach(([k, v]) => { if (v[1] <= hj){ const i = k.split(".")[0]; ve.set(i, (ve.get(i) || 0) + 1); } });
      const te = l => l.reduce((n, z) => n + (er.get(z[0]) || 0), 0);   // disciplina com mais erros primeiro
      ctLista().forEach(z => (by.get(z[1]) || by.set(z[1], []).get(z[1])).push(z));
      b.innerHTML = `<div class="ml"><p class="cam-t"><b>${ctLista().length}</b><span>quadros de institutos que a banca troca um pelo outro. Leia, cubra e treine “de quem é isso?”.</span></p>${[...by].sort((a, c) => te(c[1]) - te(a[1])).map(([d, l]) => `<section data-disc="${esc(d)}"><h4>${esc(d)}</h4>${l.slice().sort((a, c) => (er.get(c[0]) || 0) - (er.get(a[0]) || 0)).map(z => { const n = er.get(z[0]) || 0, v = ve.get(z[0]) || 0, inf = [n ? `${n} ${n > 1 ? "erros seus" : "erro seu"}` : "", v ? `${v} para rever` : ""].filter(Boolean).join(" · "); return `<button type="button" class="ed-a" data-ct="${z[0]}"><i class="as-${n ? "fraco" : "novo"}"></i><span><b>${esc(z[2])}</b><small>${inf || esc(ctCols(z).join(" · "))}</small></span></button>`; }).join("")}</section>`).join("")}</div>`; return;
    }
    const cs = ctCols(x), L = ctLin(x), nq = Object.keys(ctFam(x[0])[4]).length;
    b.innerHTML = `<div class="ml ct"><button type="button" class="lnk" data-ct="">← Todas as tabelas</button><h3>${esc(x[2])}</h3>
      <div class="row"><button type="button" class="btn primary" data-pares-abre="${x[0]}">De quem é isso? · ${Math.min(12, nq)}</button><button type="button" class="btn" data-ct-cobre aria-pressed="${p.cobre}">${p.cobre ? "Mostrar tudo" : "Cobrir as respostas"}</button></div>
      <div class="ct-t n${cs.length}" style="--n:${cs.length}" role="table" aria-label="${esc(x[2])}"><div class="ct-h" role="row"><span role="columnheader"></span>${cs.map((c, i) => `<b role="columnheader" class="c${i}">${esc(c)}</b>`).join("")}</div>${L.map(([cr, ...v], r) => `<div class="ct-l" role="row"><h4 role="rowheader">${esc(cr)}</h4>${v.map((y, c) => { const k = r + "." + c, f = p.cobre && y && !p.ab.has(k); return `<div role="cell" class="c${c}${y ? "" : " ct-v"}"><small>${esc(cs[c])}</small>${f ? `<button type="button" class="ct-x" data-ct-ver="${k}" aria-label="Mostrar ${esc(cr)}, ${esc(cs[c])}">?</button>` : `<span>${y ? esc(y) : "—"}</span>`}</div>`; }).join("")}</div>`).join("")}</div>
      ${typeof x[5] === "string" ? `<p class="hint">Base: ${esc(x[5].split(" + ").map(g => { const [s, ...a] = g.split(" "); return `${{E:"Lei 10.261", J:"Lei 9.099", F:"Lei 12.153", I:"Lei 8.429"}[s] || s}, art${a.length > 1 ? "s" : ""}. ${a.map(n => n.replace(/^(\d)(\d{3})$/, "$1.$2")).join(", ")}`; }).join("; "))}. Texto encurtado da lei guardada na Central.</p>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    const p = folha; if (!p || p.tipo !== "contraste") return; const z = e.target.closest("button"); if (!z) return;
    if (z.dataset.ctVer){ p.ab.add(z.dataset.ctVer); p.manter = true; folhaRender(); const n = $("sheet-body").querySelector("[data-ct-ver]"); if (n) n.focus({preventScroll:true}); }
    else if (z.dataset.ctCobre != null){ p.cobre = !p.cobre; p.ab = new Set(); p.manter = true; folhaRender(); }
  });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-ct]"); if (x){ e.preventDefault(); ctAbre(x.dataset.ct); } });
  if (window.__SEED) window.__ct = {CT, ctFam, ctDoErro, ctLista, ctErros};   // só no teste
