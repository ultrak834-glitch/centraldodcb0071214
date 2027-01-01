#!/usr/bin/env python3
# 01/01/2027 (v712): O que mudou na lei, de 2023 em diante, dentro do recorte do edital TJ-SP (mais as ADIs 7.042 e 7.043, de 2022, desde a v716).
# Fonte única das mudanças. Grava duas coisas:
#   1. dev/src/mudou.json  -> a tela "O que mudou na lei" (mod_mudou.js);
#   2. o aviso dentro do próprio artigo, em lei/*.json e nas fichas de lei de fichas.json:
#      cada parágrafo da lei é [texto, nota, aviso, fora]. aviso = "rótulo|texto"; fora = 1 quando o trecho não vale mais
#      (os geradores de questão, as lacunas e o "trecho da lei" pulam esse parágrafo).
# Uso, na raiz da Central: python3 dev/mudou.py [--seco]
# Confere sozinho: o trecho "lit" tem de estar, palavra por palavra, no artigo guardado; cada aviso tem de achar o seu parágrafo.
#
# m(id, tipo, matéria, data, norma, lei, artigo, título, hoje, antes, errada, olho, lit, fonte, avisos, vale)
#   tipo: "pos" = entrou depois do edital (19/10/2026) e pode cair; "stf" = decisão do STF; "ant" = de 2023 até o edital; "nao" = não vale na prova
#   antes: "" = o dispositivo não existia; None = o texto anterior não está na fonte oficial (a linha "Antes" não aparece)
#   errada: a alternativa do treino; "" = usa o "antes"
#   data: nas normas do Tribunal e da Corregedoria só o ano é certo (o dia serve para ordenar); a tela mostra só o ano nas mudanças "ant"
#   avisos: lista de (artigo, começo do parágrafo, texto próprio ou None, fora 0/1)
import json, re, sys, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SECO = '--seco' in sys.argv
M = []
def m(id, t, d, dt, n, l, a, ti, h, x, f, o, lit, u, av=(), v=None): M.append(dict(id=id, t=t, d=d, dt=dt, n=n, l=l, a=a, ti=ti, h=h, x=x, f=f, o=o, lit=lit, u=u, av=list(av), v=v or dt))
DC, DPP, DPC, DP, DA, LI, PD = 'Direito Constitucional', 'Direito Processual Penal', 'Direito Processual Civil', 'Direito Penal', 'Direito Administrativo', 'Legislação Interna do TJSP', 'Estatuto da Pessoa com Deficiência'
PL = 'https://www.planalto.gov.br/ccivil_03/'
EC = lambda n: PL + f'constituicao/emendas/emc/emc{n}.htm'
L = lambda ano, n: PL + f'_ato2023-2026/{ano}/lei/l{n}.htm'
INF = lambda n: f'https://www.stf.jus.br/arquivo/informativo/documento/informativo{n}.htm'
AL = 'https://www.al.sp.gov.br/repositorio/legislacao/'
LC1419, LC1441, L18473 = AL + 'lei.complementar/2024/lei.complementar-1419-27.12.2024.html', AL + 'lei.complementar/2026/lei.complementar-1441-05.05.2026.html', AL + 'lei/2026/lei-18473-03.06.2026.html'
TJ = lambda n: f'https://esaj.tjsp.jus.br/gcn-frontend-vue/legislacao/find/{n}'
RIPDF = 'https://www.tjsp.jus.br/Download/Portal/Biblioteca/Biblioteca/Legislacao/RegimentoInternoTJSP.pdf'
NSC = 'https://www.tjsp.jus.br/Corregedoria/Comunicados/NormasJudiciais'
ADI = 'https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto&link=S&tipo=ADI&numeroAto=00007156&seqAto=001&valorAno=2026&orgao=STF&cod_modulo=630&cod_menu=9373'

# ---------------------------------------------------------------- Constituição
m('cf-descanso', 'pos', DC, '2026-10-16', 'Emenda Constitucional 141/2026', 'LEI-CF', '7', 'Descanso semanal',
  'O repouso semanal remunerado é de 2 dias, e um deles cai, de preferência, no domingo.',
  'O texto falava só em repouso semanal, preferencialmente aos domingos, sem dizer quantos dias.',
  'O repouso semanal remunerado é de 1 dia, que cai, de preferência, no domingo.',
  'São DOIS dias, e a preferência pelo domingo vale para UM deles. “Preferencialmente” não é “obrigatoriamente”.',
  'repouso semanal remunerado de 2 (dois) dias, um dos quais preferencialmente aos domingos', EC(141), [('7', 'XV - ', None, 0)], '2026-12-16')
m('cf-jornada', 'ant', DC, '2026-10-16', 'Emenda Constitucional 141/2026', 'LEI-CF', '7', 'Jornada de trabalho',
  'A jornada normal é de até 8 horas por dia e 40 horas por semana.',
  'Eram 8 horas por dia e 44 horas por semana.',
  'A jornada normal é de até 8 horas por dia e 44 horas por semana.',
  'O texto da Constituição já diz QUARENTA. A emenda reduz por etapas: até 42 horas desde 16/12/2026 e até 40 a partir de 16/12/2027.',
  'duração do trabalho normal não superior a 8 (oito) horas diárias e 40 (quarenta) horas semanais', EC(141), [('7', 'XIII - ', 'Mudou|Emenda Constitucional 141/2026. Antes: 8 horas por dia e 44 por semana. A redução é por etapas: até 42 horas desde 16/12/2026 e até 40 a partir de 16/12/2027.', 0)])
m('cf-compensa', 'ant', DC, '2026-10-16', 'Emenda Constitucional 141/2026', 'LEI-CF', '7', 'Compensação dos descansos',
  'Acordo ou convenção coletiva pode compensar os descansos no mês, se a média for de 2 dias por semana e cada semana tiver ao menos 1.',
  '', 'Acordo ou convenção coletiva pode juntar todos os descansos no fim do mês, mesmo que alguma semana fique sem nenhum.',
  'Exige acordo ou convenção COLETIVA. A conta é a MÉDIA do mês, com pelo menos 1 dia dentro de cada semana de trabalho.',
  'garantido o gozo de pelo menos 1 (um) dos dias dentro do período máximo de 1 (uma) semana de trabalho', EC(141), [('7', '§ 2º', None, 0), ('7', '§ 3º', None, 0)])
m('cf-vitima', 'pos', DC, '2026-12-03', 'Emenda Constitucional 142/2026', 'LEI-CF', '5', 'Direitos da vítima de crime',
  'A Constituição garante à vítima de crime proteção, informação, assistência, acesso à justiça e participação no processo penal.',
  '', 'A Constituição trata dos direitos do acusado no processo penal e deixa para a lei comum tudo o que diz respeito à vítima de crime.',
  'O inciso LXXX destaca as MULHERES (“especialmente às mulheres”) e depende de regulamentação (“na FORMA DA LEI”).',
  'é assegurada às vítimas de infração penal a tutela judicial efetiva', EC(142), [('5', 'LXXX - ', None, 0)])
m('cf-pena', 'pos', DC, '2026-12-03', 'Emenda Constitucional 142/2026', 'LEI-CF', '5', 'Para que serve a pena',
  'A pena deve prestar justiça à vítima, reparar o dano e proteger a sociedade, para prevenir novo crime.',
  '', 'A Constituição dá à pena uma finalidade, que é a ressocialização do condenado, sem falar em vítima nem em reparação do dano.',
  'São três finalidades no inciso LXXXI: JUSTIÇA à vítima, REPARAÇÃO do dano e PROTEÇÃO da sociedade.',
  'a pena será imposta e executada com o rigor necessário para a prestação de justiça à vítima, a reparação do dano causado e a proteção da sociedade', EC(142), [('5', 'LXXXI - ', None, 0)])
m('cf-faccao', 'pos', DC, '2026-12-03', 'Emenda Constitucional 142/2026', 'LEI-CF', '5', 'Facções e milícias',
  'A lei deve prever sanções mais graves e regime especial para integrantes e líderes de facções, milícias e grupos paramilitares.',
  '', 'A Constituição proíbe tratar integrantes e líderes de facções e milícias com mais rigor do que os outros condenados pelo mesmo crime.',
  'As sanções são PROPORCIONAIS à posição na hierarquia. A lei pode restringir ou vedar progressão de regime, liberdade provisória e saída temporária.',
  'disciplinará sanções mais gravosas e regime legal especial aplicáveis aos seus integrantes e líderes, proporcionais às posições hierárquicas que ocupem', EC(142), [('5', 'XLVI-A - ', None, 0)])
m('cf-portal', 'pos', DC, '2026-12-13', 'Emenda Constitucional 143/2026', 'LEI-CF', '37', 'Divulgação dos salários',
  'Todo valor pago a agente público é divulgado por pessoa, no portal do ente e em um portal nacional gerido pela União.',
  '', 'Os valores pagos a agentes públicos são divulgados pelo total de cada órgão, sem o nome da pessoa, em um portal nacional gerido pelos Estados.',
  'Vale para QUALQUER parcela, seja qual for o nome ou a natureza. Quem gere o portal nacional é a UNIÃO.',
  'deverá ser divulgado, de forma individualizada e discriminada, em portal da transparência do respectivo ente federativo e em portal nacional de remunerações, a ser gerido pela União', EC(143), [('37', 'X-A ', None, 0)])
m('cf-servicos', 'pos', DC, '2026-12-13', 'Emenda Constitucional 143/2026', 'LEI-CF', '37', 'Centros de serviços compartilhados',
  'Os entes podem criar centros de serviços compartilhados, inclusive em cooperação com outros entes e Poderes.',
  '', 'Os entes são obrigados a criar centros de serviços compartilhados, e cada Poder mantém o seu, sem cooperação com os outros.',
  '“PODERÃO instituir” é faculdade. Serve para atividade ADMINISTRATIVA e de apoio, na forma da lei.',
  'poderão instituir, na forma da lei, centros de serviços compartilhados para a gestão unificada de atividades administrativas e de apoio operacional', EC(143), [('37', '§ 19.', None, 0)])
m('cf-pensao', 'pos', DC, '2026-12-03', 'Emenda Constitucional 142/2026', 'LEI-CF', '40', 'Pensão por morte em serviço',
  'A lei do ente pode tratar de forma mais favorável a morte do policial em razão da função, mesmo sem agressão.',
  'A lei do ente trataria de forma diferenciada só a morte por agressão sofrida no exercício ou em razão da função.',
  'A lei do ente trata de forma diferenciada a morte do policial em razão da função só quando houver agressão.',
  'Saiu a palavra AGRESSÃO. E “TRATARÁ” virou “PODERÁ tratar”. Vale para policial, agente penitenciário e agente socioeducativo.',
  'a qual poderá tratar de forma mais favorável a hipótese de morte dos servidores de que trata o § 4º-B deste artigo, decorrente do exercício da função ou em razão dela', EC(142), [('40', '§ 7º', None, 0)])
m('cf-acs', 'ant', DC, '2026-10-16', 'Emenda Constitucional 140/2026', 'LEI-CF', '40', 'Aposentadoria do agente de saúde',
  'O agente comunitário de saúde e o de combate às endemias se aposentam com 57 anos (mulher) ou 60 (homem) e 25 anos na atividade.',
  '', 'O agente comunitário de saúde e o de combate às endemias se aposentam com a mesma idade dos outros servidores.',
  '57 MULHER, 60 HOMEM, com 25 anos de contribuição e de exercício na própria atividade.',
  'será de 57 (cinquenta e sete) anos de idade, se mulher, e 60 (sessenta) anos de idade, se homem', EC(140), [('40', '§ 5º-A', None, 0)])
m('cf-rju', 'stf', DC, '2024-11-06', 'STF, ADI 2.135', 'LEI-CF', '39', 'Regime jurídico único',
  'O ente não é mais obrigado a adotar regime jurídico único para os seus servidores.',
  'Desde 2007, uma liminar do STF mantinha a redação antiga, que obrigava a adotar regime jurídico único.',
  'O ente é obrigado a adotar regime jurídico único para os servidores da administração direta, das autarquias e das fundações.',
  'A decisão vale DALI PARA A FRENTE, e o servidor atual NÃO muda de regime.',
  'instituirão conselho de política de administração e remuneração de pessoal', INF(1158),
  [('39', 'Art. 39.', 'STF|Este é o texto que vale desde 06/11/2024 (ADI 2.135). Acabou a obrigação de regime jurídico único. A decisão vale dali para a frente e não muda o regime de quem já era servidor.', 0)])
m('cf-professor', 'ant', DC, '2025-12-19', 'Emenda Constitucional 138/2025', 'LEI-CF', '37', 'Professor com outro cargo',
  'O professor pode acumular o cargo com outro de qualquer natureza, se os horários forem compatíveis.',
  'O outro cargo tinha de ser técnico ou científico.',
  'O professor pode acumular o cargo apenas com outro de professor ou com um técnico ou científico, se os horários forem compatíveis.',
  '“TÉCNICO OU CIENTÍFICO” é o texto velho. Continuam valendo a compatibilidade de HORÁRIOS e o teto.',
  'a de um cargo de professor com outro de qualquer natureza', EC(138), [('37', 'b) a de um cargo de professor', None, 0)])
m('cf-teto', 'ant', DC, '2024-12-20', 'Emenda Constitucional 135/2024', 'LEI-CF', '37', 'O que fica fora do teto',
  'Fica fora do teto a parcela indenizatória expressamente prevista em lei ordinária nacional, aprovada pelo Congresso.',
  'Bastava a parcela indenizatória estar prevista em lei.',
  'Fica fora do teto a parcela de caráter indenizatório prevista em lei do próprio ente, seja ela federal, estadual ou municipal.',
  'Lei ORDINÁRIA, do CONGRESSO, de caráter NACIONAL. Enquanto ela não sai, valem as parcelas da legislação atual (art. 3º da emenda).',
  'as parcelas de caráter indenizatório expressamente previstas em lei ordinária, aprovada pelo Congresso Nacional, de caráter nacional', EC(135), [('37', '§ 11.', None, 0)])
m('cf-nacionalidade', 'ant', DC, '2023-10-03', 'Emenda Constitucional 131/2023', 'LEI-CF', '12', 'Outra nacionalidade',
  'Adquirir outra nacionalidade não tira a brasileira. Perde quem faz pedido expresso, salvo se ficar sem pátria.',
  'Perdia a nacionalidade quem adquirisse outra, salvo as duas exceções do texto.',
  'Adquirir outra nacionalidade tira a brasileira, salvo se a lei estrangeira reconhecer a originária ou impuser a naturalização.',
  'Precisa de PEDIDO EXPRESSO à autoridade brasileira. Nem o pedido vale se ele gerar APATRIDIA.',
  'fizer pedido expresso de perda da nacionalidade brasileira perante autoridade brasileira competente, ressalvadas situações que acarretem apatridia', EC(131), [('12', 'II - fizer pedido', None, 0)])
m('cf-naturalizacao', 'ant', DC, '2023-10-03', 'Emenda Constitucional 131/2023', 'LEI-CF', '12', 'Cancelamento da naturalização',
  'A naturalização é cancelada, por sentença, por fraude nesse processo ou por atentado contra a ordem constitucional.',
  'Era cancelada, por sentença, por atividade nociva ao interesse nacional.',
  'A naturalização é cancelada, por sentença, quando há atividade nociva ao interesse nacional.',
  '“Atividade NOCIVA AO INTERESSE NACIONAL” é o texto velho. Continua exigindo SENTENÇA JUDICIAL.',
  'em virtude de fraude relacionada ao processo de naturalização ou de atentado contra a ordem constitucional e o Estado Democrático', EC(131), [('12', 'I - tiver cancelada', None, 0)])
m('cf-readquirir', 'ant', DC, '2023-10-03', 'Emenda Constitucional 131/2023', 'LEI-CF', '12', 'Voltar a ser brasileiro',
  'Quem renuncia à nacionalidade brasileira pode readquirir a nacionalidade originária, nos termos da lei.',
  '', 'Quem renuncia à nacionalidade brasileira perde a nacionalidade originária de forma definitiva.',
  'A renúncia “NÃO IMPEDE o interessado de readquirir” a nacionalidade originária.',
  'não impede o interessado de readquirir sua nacionalidade brasileira originária, nos termos da lei', EC(131), [('12', '§ 5º', None, 0)])

# ---------------------------------------------------------------- Processo Penal
m('cpp-hc-oral', 'pos', DPP, '2026-12-29', 'Lei 15.605/2026', 'LEI-CPP', '664', 'Sustentação oral no habeas corpus',
  'Se pedir na própria impetração, quem impetrou o habeas corpus é avisado da data do julgamento e pode sustentar oralmente.',
  '', 'O habeas corpus é julgado sem aviso da data a quem impetrou, mesmo que o pedido de sustentação oral conste da própria impetração.',
  'O pedido vem NA IMPETRAÇÃO. Sem ele, o tribunal não é obrigado a intimar da data.',
  'Se o impetrante o requerer na impetração, será intimado da data do julgamento do habeas corpus, no qual ser-lhe-á assegurada a sustentação oral', L(2026, 15605), [('664', '§ 1º', None, 0), ('664', '§ 3º', None, 0)])
m('cpp-hc-agravo', 'pos', DPP, '2026-12-29', 'Lei 15.605/2026', 'LEI-CPP', '664', 'Agravo interno no habeas corpus',
  'Cabe sustentação oral no agravo interno contra decisão monocrática que extingue o habeas corpus ou lhe nega seguimento.',
  '', 'Não cabe sustentação oral no agravo interno contra decisão monocrática que extingue o habeas corpus ou lhe nega seguimento.',
  'Decisão MONOCRÁTICA que extingue ou nega seguimento: agravo interno COM sustentação oral.',
  'Caberá sustentação oral no agravo interno interposto contra decisão monocrática que extinguir o habeas corpus ou lhe negar seguimento', L(2026, 15605), [('664', '§ 2º', None, 0)])
m('cpp-empate', 'ant', DPP, '2024-04-09', 'Lei 14.836/2024', 'LEI-CPP', '615', 'Empate no julgamento penal',
  'Empatou o julgamento penal no tribunal, vale na hora a decisão mais favorável ao réu.',
  'O presidente que ainda não tivesse votado desempatava. Só se ele já tivesse votado valia a decisão mais favorável.',
  'Empatou o julgamento penal no tribunal, o presidente que ainda não votou dá o voto de desempate.',
  'Vale em TODO julgamento penal colegiado, mesmo com vaga aberta, impedimento, suspeição ou ausência. A Lei 15.605/2026 apagou o desempate também do habeas corpus.',
  'havendo empate, prevalecerá a decisão mais favorável ao indivíduo imputado, proclamando-se de imediato esse resultado', L(2024, 14836),
  [('615', '§ 1º', None, 0), ('664', 'Parágrafo único', 'Revogado|O desempate pelo presidente saiu daqui com a Lei 15.605/2026, de 29/12/2026. Empate no habeas corpus: vale a decisão mais favorável ao réu (art. 615, § 1º).', 0)])
m('cpp-hc-oficio', 'ant', DPP, '2024-04-09', 'Lei 14.836/2024', 'LEI-CPP', '647-A', 'Habeas corpus de ofício',
  'Qualquer autoridade judicial pode dar habeas corpus de ofício, individual ou coletivo, em qualquer processo de sua competência.',
  '', 'O habeas corpus de ofício cabe apenas em processo penal, em favor de pessoa determinada, e depende de a ação ou o recurso ter sido conhecido.',
  'INDIVIDUAL ou COLETIVO. Vale até quando a ação ou o recurso não é conhecido.',
  'qualquer autoridade judicial poderá expedir de ofício ordem de habeas corpus, individual ou coletivo', L(2024, 14836), [('647-A', 'Art. 647-A.', None, 0)])
m('cpp-abandono', 'ant', DPP, '2023-12-13', 'Lei 14.752/2023', 'LEI-CPP', '265', 'Defensor que abandona o processo',
  'O defensor que abandona o processo sem justo motivo responde por infração disciplinar no órgão correicional.',
  'O juiz aplicava multa de 10 a 100 salários mínimos.',
  'O defensor que abandona o processo sem justo motivo paga multa de 10 a 100 salários mínimos.',
  '“Multa de 10 a 100 SALÁRIOS MÍNIMOS” é o texto velho. O justo motivo é comunicado ANTES ao juiz.',
  'sob pena de responder por infração disciplinar perante o órgão correicional competente', L(2023, 14752), [('265', 'Art. 265.', None, 0)])
m('cpp-novo-defensor', 'ant', DPP, '2023-12-13', 'Lei 14.752/2023', 'LEI-CPP', '265', 'Novo defensor depois do abandono',
  'Abandonado o processo, o acusado é intimado para constituir outro defensor. A nomeação vem se ele não for achado.',
  '', 'Abandonado o processo, o juiz nomeia de imediato um defensor público ou dativo, e o acusado é intimado depois, para ciência.',
  'Primeiro INTIMA o acusado. Não achou: nomeia defensor PÚBLICO ou advogado DATIVO.',
  'o acusado será intimado para constituir novo defensor, se assim o quiser', L(2023, 14752), [('265', '§ 3º', None, 0)])
m('cpp-prioridade', 'ant', DPP, '2024-10-10', 'Lei 14.994/2024', 'LEI-CPP', '394-A', 'Processos com prioridade',
  'Têm prioridade em todas as instâncias os processos de crime hediondo e os de violência contra a mulher.',
  'Só os processos de crime hediondo tinham prioridade.',
  'Têm prioridade em todas as instâncias os processos de crime hediondo, e os de violência contra a mulher seguem a ordem comum.',
  'São DOIS grupos: crime HEDIONDO ou violência contra a MULHER.',
  'crime hediondo ou violência contra a mulher terão prioridade de tramitação em todas as instâncias', L(2024, 14994), [('394-A', 'Art. 394-A.', None, 0)])
m('cpp-custas', 'ant', DPP, '2024-10-10', 'Lei 14.994/2024', 'LEI-CPP', '394-A', 'Custas na violência contra a mulher',
  'No processo de violência contra a mulher, a vítima não paga custas, salvo má-fé. O acusado não tem essa isenção.',
  '', 'No processo de violência contra a mulher, ninguém paga custas, porque a isenção da vítima alcança também o acusado, salvo má-fé.',
  'A isenção é só da VÍTIMA e, se ela morrer, do cônjuge, ascendente, descendente ou irmão.',
  'aplicam-se apenas à vítima e, em caso de morte, ao cônjuge, ascendente, descendente ou irmão', L(2024, 14994), [('394-A', '§ 1º', None, 0), ('394-A', '§ 2º', None, 0)])
m('cpp-rese', 'ant', DPP, '2026-03-25', 'Lei 15.358/2026', 'LEI-CPP', '584', 'Efeito suspensivo no recurso em sentido estrito',
  'No recurso em sentido estrito sobre fiança, preventiva ou liberdade provisória, dá para pedir efeito suspensivo ao tribunal.',
  '', 'No recurso em sentido estrito sobre fiança, preventiva ou liberdade provisória, é vedado pedir ao tribunal efeito suspensivo ou ativo.',
  'Só na hipótese do art. 581, V. O pedido vai ao TRIBUNAL, a qualquer tempo, ATÉ O JULGAMENTO.',
  'o recorrente poderá pedir ao Tribunal ad quem concessão de efeito suspensivo ou ativo ao recurso interposto', L(2026, 15358), [('584', '§ 4º', None, 0)])
m('cpp-juri-prisao', 'stf', DPP, '2024-09-12', 'STF, RE 1.235.340 (Tema 1.068)', 'LEI-CPP', '492', 'Prisão logo depois do júri',
  'Quem é condenado pelo júri pode começar a cumprir a pena na hora, seja qual for o total da pena.',
  'O Código manda executar na hora só a condenação de 15 anos ou mais.',
  'Quem é condenado pelo júri só pode começar a cumprir a pena na hora se ela for de 15 anos ou mais.',
  'O limite de 15 ANOS caiu por causa da SOBERANIA DOS VEREDICTOS. Se o enunciado pedir só o texto do Código, ele ainda traz os 15 anos.',
  'no caso de condenação a uma pena igual ou superior a 15 (quinze) anos de reclusão, determinará a execução provisória das penas', 'https://noticias.stf.jus.br/postsnoticias/condenados-por-juri-popular-podem-ser-presos-imediatamente-apos-o-julgamento-decide-stf/',
  [('492', 'e) mandará', 'STF|O limite de 15 anos caiu em 12/09/2024 (RE 1.235.340, Tema 1.068). A condenação do júri pode ser executada na hora, seja qual for o total da pena.', 0),
   ('492', '§ 4º', 'STF|O limite de 15 anos também saiu daqui em 12/09/2024 (RE 1.235.340, Tema 1.068).', 0), ('492', 'II - levanta questão', 'STF|O limite de 15 anos também saiu daqui em 12/09/2024 (RE 1.235.340, Tema 1.068).', 0)])
m('cpp-vitima-audiencia', 'stf', DPP, '2024-05-23', 'STF, ADPF 1.107', 'LEI-CPP', '400-A', 'A vida da vítima na audiência',
  'Em processo de violência contra a mulher, é proibido usar a vida sexual passada ou o modo de vida da vítima.',
  'O Código fala só em elementos alheios aos fatos, sem dizer quais.',
  'Em processo de violência contra a mulher, a defesa pode usar o modo de vida da vítima como argumento.',
  'Causa NULIDADE, mas a defesa que fez isso não pode pedir a nulidade. O juiz tem o DEVER de impedir.',
  'a manifestação sobre circunstâncias ou elementos alheios aos fatos objeto de apuração nos autos', INF(1138),
  [('400-A', 'I - a manifestação', 'STF|Decidiu em 23/05/2024 (ADPF 1.107): é proibido usar a vida sexual passada ou o modo de vida da vítima em processo de violência contra a mulher, sob pena de nulidade. O juiz deve impedir.', 0)])
m('cpp-honra', 'stf', DPP, '2023-08-01', 'STF, ADPF 779', 'LEI-CPP', '483', 'Legítima defesa da honra',
  'A tese da “legítima defesa da honra” é proibida em todo o processo penal, inclusive no júri.',
  None, 'A tese da “legítima defesa da honra” pode ser usada no júri, por causa da plenitude de defesa.',
  'Ninguém pode usar: nem defesa, nem acusação, nem polícia, nem juiz. Se usar, o ato ou o julgamento é NULO.',
  'se o acusado deve ser absolvido', 'https://www.stf.jus.br/arquivo/cms/publicacaoBOInternet/anexo/link_download/casos_relevantes/pt/ADPF_779.pdf',
  [('483', 'III – se o acusado', 'STF|Decidiu em 01/08/2023 (ADPF 779): a tese da “legítima defesa da honra” é proibida em todo o processo, inclusive no júri, sob pena de nulidade.', 0)])

# ---------------------------------------------------------------- Processo Civil
m('cpc-cliente', 'stf', DPC, '2023-08-21', 'STF, ADI 5.953', 'LEI-CPC', '144', 'Juiz e o cliente do escritório do parente',
  'O juiz não fica impedido só porque a parte é cliente do escritório de um parente dele, se outro escritório a defende.',
  'O inciso VIII criava esse impedimento.',
  'O juiz fica impedido quando a parte é cliente do escritório de um parente dele, mesmo que outro escritório a defenda.',
  'Caiu o inciso VIII. Continua o inciso III: há IMPEDIMENTO quando o parente até o 3º grau, ou o escritório dele, ATUA no processo.',
  'mesmo que patrocinado por advogado de outro escritório', INF(1104),
  [('144', 'VIII - ', 'STF|Não vale mais. O STF declarou este inciso inconstitucional em 21/08/2023 (ADI 5.953). O inciso III continua valendo.', 1)])
m('cpc-rpv', 'stf', DPC, '2023-04-24', 'STF, ADI 5.492', 'LEI-CPC', '535', 'Onde a Fazenda deposita o pequeno valor',
  'O pagamento de pequeno valor pela Fazenda, em 2 meses, pode ser depositado em banco público ou privado.',
  'O Código exigia depósito em agência de banco oficial.',
  'O pagamento de pequeno valor pela Fazenda, em 2 meses, só pode ser depositado em banco oficial.',
  'O prazo de 2 MESES continua. Caiu só a exigência de “banco OFICIAL”.',
  'será realizado no prazo de 2 (dois) meses contado da entrega da requisição', INF(1092),
  [('535', 'II - por ordem do juiz', 'STF|As palavras “de banco oficial” caíram em 24/04/2023 (ADI 5.492): a agência pode ser de banco público ou privado. O prazo de 2 meses continua.', 0),
   ('535', '§ 4º', 'STF|Para saber se a parte incontroversa sai por precatório ou por pequeno valor, conta o valor total da condenação (ADI 5.534, 18/12/2020).', 0)])
m('cpc-inexigivel', 'stf', DPC, '2025-04-23', 'STF, AR 2.876', 'LEI-CPC', '525', 'Título baseado em lei derrubada pelo STF',
  'Dá para alegar que o título se apoia em lei derrubada pelo STF, tenha a decisão vindo antes ou depois do trânsito em julgado.',
  'O Código exigia que a decisão do STF fosse anterior ao trânsito em julgado.',
  'Só dá para alegar que o título se apoia em lei derrubada pelo STF se a decisão veio antes do trânsito em julgado.',
  'Salvo PRECLUSÃO. Na rescisória: 2 ANOS do trânsito em julgado da decisão do STF, e os efeitos voltam no máximo 5 ANOS, se o STF não disser outra coisa.',
  'em controle de constitucionalidade concentrado ou difuso', INF(1177),
  [('525', '§ 14.', 'STF|Não vale mais. O STF declarou este parágrafo inconstitucional em 23/04/2025 (AR 2.876). A alegação cabe seja a decisão do STF anterior ou posterior ao trânsito em julgado, salvo preclusão.', 1),
   ('525', '§ 15.', 'STF|Regra completada em 23/04/2025 (AR 2.876): prazo de 2 anos, e os efeitos voltam no máximo 5 anos antes do ajuizamento, se o STF não disser outra coisa.', 0),
   ('535', '§ 7º', 'STF|Não vale mais. O STF declarou este parágrafo inconstitucional em 23/04/2025 (AR 2.876). A alegação cabe seja a decisão do STF anterior ou posterior ao trânsito em julgado, salvo preclusão.', 1),
   ('535', '§ 8º', 'STF|Regra completada em 23/04/2025 (AR 2.876): prazo de 2 anos, e os efeitos voltam no máximo 5 anos antes do ajuizamento, se o STF não disser outra coisa.', 0)])
m('cpc-feriado', 'ant', DPC, '2024-07-31', 'Lei 14.939/2024', 'LEI-CPC', '1003', 'Recurso sem prova do feriado local',
  'Faltou provar o feriado local, o tribunal manda corrigir ou dispensa a prova se a informação já está no processo eletrônico.',
  'A lei só mandava provar o feriado local no ato da interposição, sem falar em correção.',
  'Faltou provar o feriado local na interposição, o tribunal não conhece do recurso, mesmo que a informação já esteja no processo eletrônico.',
  'A prova ainda é feita NO ATO da interposição. A novidade é o que acontece quando ela falta: CORREÇÃO do vício.',
  'se não o fizer, o tribunal determinará a correção do vício formal, ou poderá desconsiderá-lo caso a informação já conste do processo eletrônico', L(2024, 14939), [('1003', '§ 6º', None, 0)])
m('cpc-perdas', 'ant', DPC, '2024-03-28', 'Lei 14.833/2024', 'LEI-CPC', '499', 'Conversão em perdas e danos',
  'Pedida a conversão em perdas e danos, nos casos do parágrafo único o juiz dá primeiro a chance de cumprir a obrigação.',
  '', 'Pedida a conversão em perdas e danos, o juiz converte na hora, inclusive nos casos do parágrafo único, sem dar a chance de cumprir a obrigação.',
  'Casos do parágrafo único: vício oculto, empreitada, seguro e responsabilidade subsidiária ou solidária.',
  'o juiz concederá, primeiramente, a faculdade para o cumprimento da tutela específica', L(2024, 14833), [('499', 'Parágrafo único', None, 0)])

# ---------------------------------------------------------------- Penal
m('cp-prevaricacao', 'pos', DP, '2026-11-30', 'STF, ADPF 881', 'LEI-CP', '319', 'Prevaricação de juiz e de promotor',
  'Juiz e promotor também podem cometer prevaricação, se agirem com dolo para satisfazer interesse ou sentimento pessoal.',
  'Desde 2022, uma liminar afastava o crime quando o juiz ou o promotor agia com base na própria interpretação da lei.',
  'Juiz e promotor não podem cometer prevaricação, porque a independência funcional afasta esse crime.',
  'Divergir na INTERPRETAÇÃO da lei ou na avaliação da prova não é prevaricação. O crime exige interesse ou sentimento PESSOAL.',
  'para satisfazer interesse ou sentimento pessoal', INF(1241),
  [('319', 'Art. 319 - ', 'STF|Decidiu em 30/11/2026 (ADPF 881), depois do edital: o crime também vale para juízes e membros do Ministério Público. Divergir na interpretação da lei não é prevaricação.', 0)])

# ---------------------------------------------------------------- Administrativo: improbidade (ADIs 7.156 e 7.236, conclusão em 01/07/2026)
def im(id, a, ti, h, x, f, o, lit, av): m(id, 'stf', DA, '2026-07-01', 'STF, ADIs 7.156 e 7.236', 'LEI-8429', a, ti, h, x, f, o, lit, ADI, av)
im('im-rol', '11', 'Lista do art. 11', 'A lista de condutas do art. 11 é fechada, e só o que está nos incisos é ofensa aos princípios.', 'Até 2021, a lista do art. 11 era só de exemplos.',
  'A lista de condutas do art. 11 é de exemplos, e qualquer ofensa a princípio configura improbidade.',
  'O STF confirmou a lista FECHADA. Manteve também a falta de suspensão dos direitos políticos no art. 11 e a proibição de inverter o ônus da prova contra o réu.',
  'caracterizada por uma das seguintes condutas', [('11', 'Art. 11.', 'STF|Confirmado em 2026 (ADIs 7.156 e 7.236): a lista de condutas é fechada.', 0), ('12', 'III - na hipótese do art. 11', 'STF|Confirmado em 2026 (ADIs 7.156 e 7.236): ofensa aos princípios não suspende os direitos políticos.', 0), ('17', 'II - a imposição de ônus', 'STF|Confirmado em 2026 (ADIs 7.156 e 7.236): não se inverte o ônus da prova contra o réu.', 0)])
im('im-divergencia', '1', 'Divergência de interpretação', 'A divergência de interpretação só afasta a improbidade se tiver base em jurisprudência assentada e não houver dolo, fraude ou erro grosseiro.',
  'O texto dizia apenas que a divergência baseada em jurisprudência, ainda que não pacificada, não configura improbidade.',
  'A divergência de interpretação afasta a improbidade sempre que houver alguma decisão a favor, mesmo com fraude ou erro grosseiro.',
  'Não protege DOLO, FRAUDE nem ERRO GROSSEIRO. A base é jurisprudência do STF e dos Tribunais Superiores ou, na falta dela, decisão colegiada definitiva de 2º grau.',
  'Não configura improbidade a ação ou omissão decorrente de divergência interpretativa da lei, baseada em jurisprudência',
  [('1', '§ 8º', 'STF|Vale com limite desde 2026 (ADIs 7.156 e 7.236): não protege dolo, fraude ou erro grosseiro, e a divergência precisa de base em jurisprudência assentada.', 0)])
im('im-socio', '3', 'Sócio e diretor da empresa', 'O sócio ou diretor responde pelo ato da empresa se ficar provada a participação dele, mesmo sem benefício direto.',
  'O texto exigia participação e benefícios diretos.', 'O sócio ou diretor da empresa responde pelo ato dela se ficarem provados, ao mesmo tempo, a participação e o benefício direto.',
  'Caiu “e BENEFÍCIOS DIRETOS”. Basta a PARTICIPAÇÃO comprovada, e ele responde no limite dela.',
  'caso em que responderão nos limites da sua participação', [('3', '§ 1º', 'STF|As palavras “e benefícios diretos” caíram em 2026 (ADIs 7.156 e 7.236). Basta a participação comprovada.', 0)])
im('im-perda', '12', 'Perda da função pública', 'A perda da função alcança, como regra, também os outros vínculos do agente com o poder público.',
  'A perda atingia apenas o vínculo que o agente tinha na época, e a extensão aos outros era excepcional.',
  'A perda da função atinge apenas o vínculo que o agente tinha com o poder público na época do ato.',
  'A regra se inverteu: ALCANÇAR os outros vínculos é o normal. Deixar de estender é a exceção e exige FUNDAMENTO.',
  'A sanção de perda da função pública, nas hipóteses dos incisos I e II do caput deste artigo',
  [('12', '§ 1º', 'STF|A regra se inverteu em 2026 (ADIs 7.156 e 7.236): a perda da função alcança, como regra, também os outros vínculos do agente. Deixar de estender é a exceção, com fundamento.', 0)])
im('im-contratar', '12', 'Proibição de contratar', 'A proibição de contratar vale para todo o poder público, e não só para o ente que sofreu o dano.',
  'A proibição ficava limitada ao ente lesado, e só era ampliada em caráter excepcional.', 'A proibição de contratar vale só para o ente que sofreu o dano, salvo em caráter excepcional.',
  'Caiu a limitação ao ente LESADO. O prazo continua: até 14 anos (art. 9º), até 12 (art. 10) e até 4 (art. 11).',
  'pelo prazo não superior a 4 (quatro) anos', [('12', '§ 4º', 'STF|A limitação ao ente lesado caiu em 2026 (ADIs 7.156 e 7.236): a proibição de contratar vale para todo o poder público.', 0)])
im('im-detracao', '12', 'Conta da suspensão dos direitos políticos', 'O tempo entre a decisão do tribunal e o trânsito em julgado não é descontado da suspensão dos direitos políticos.',
  'O § 10 mandava descontar esse tempo.', 'O tempo entre a decisão do tribunal e o trânsito em julgado é descontado da suspensão dos direitos políticos.',
  'Caiu o § 10. A suspensão corre INTEIRA depois da condenação definitiva.',
  'somente poderão ser executadas após o trânsito em julgado da sentença condenatória', [('12', '§ 10.', 'STF|Não vale mais. Parágrafo declarado inconstitucional em 2026 (ADIs 7.156 e 7.236): a suspensão dos direitos políticos corre inteira depois da condenação definitiva.', 1)])
im('im-bloqueio-perigo', '16', 'Bloqueio de bens sem prova de perigo', 'O juiz pode bloquear bens sem prova de perigo de dano, em caso excepcional e com fundamentação.',
  'O bloqueio só era possível com prova de perigo de dano ou de risco ao resultado do processo.', 'O juiz só pode bloquear bens com prova de perigo de dano ou de risco ao resultado do processo.',
  'Continua preciso mostrar que o ato é PROVÁVEL e, como regra, ouvir o réu em 5 DIAS.',
  'desde que o juiz se convença da probabilidade da ocorrência dos atos descritos na petição inicial', [('16', '§ 3º', 'STF|A exigência absoluta de provar o perigo de dano caiu em 2026 (ADIs 7.156 e 7.236): em caso excepcional e com fundamentação, o bloqueio dispensa essa prova.', 0)])
im('im-bloqueio-urgencia', '16', 'Urgência do bloqueio de bens', 'A urgência do bloqueio de bens pode ser presumida, em caso excepcional e com fundamentação.',
  'O texto proibia presumir a urgência.', 'A urgência do bloqueio de bens não pode ser presumida, nem mesmo em caso excepcional e com decisão fundamentada.',
  'Bloqueio SEM ouvir o réu antes: quando o aviso puder frustrar a medida ou outra circunstância recomendar a liminar.',
  'sempre que o contraditório prévio puder comprovadamente frustrar a efetividade da medida', [('16', '§ 4º', 'STF|As palavras “não podendo a urgência ser presumida” caíram em 2026 (ADIs 7.156 e 7.236).', 0)])
im('im-bloqueio-multa', '16', 'O que o bloqueio de bens cobre', 'O bloqueio de bens pode cobrir o ressarcimento do dano, a multa civil e o enriquecimento ilícito.',
  'O bloqueio ficava limitado ao ressarcimento do dano.', 'O bloqueio de bens cobre só o ressarcimento do dano, sem alcançar a multa civil.',
  'Caiu “sem incidir sobre os valores… a título de MULTA CIVIL”.',
  'A indisponibilidade recairá sobre bens que assegurem exclusivamente o integral ressarcimento do dano ao erário', [('16', '§ 10.', 'STF|A parte que excluía a multa civil e o acréscimo patrimonial caiu em 2026 (ADIs 7.156 e 7.236): o bloqueio pode cobrir ressarcimento, multa civil e enriquecimento ilícito.', 0)])
im('im-capitulacao', '17', 'O juiz e o artigo indicado na inicial', 'O juiz pode condenar por artigo diferente do indicado na petição inicial, porque o nome jurídico dos fatos cabe a ele.',
  'O juiz ficava preso ao tipo indicado pelo autor, e a sentença por outro tipo era nula.', 'O juiz não pode condenar por artigo diferente do indicado na petição inicial, porque fica preso ao tipo escolhido pelo autor da ação.',
  'Caíram os §§ 10-C, 10-D e 10-F, I. Continua NULA a sentença sem as PROVAS que o réu pediu a tempo (§ 10-F, II).',
  'condenar o requerido sem a produção das provas por ele tempestivamente especificadas',
  [('17', '§ 10-C.', 'STF|Não vale mais. Declarado inconstitucional em 2026 (ADIs 7.156 e 7.236): o juiz não fica preso ao artigo indicado pelo autor.', 1), ('17', '§ 10-D.', 'STF|Não vale mais. Declarado inconstitucional em 2026 (ADIs 7.156 e 7.236).', 1), ('17', 'I - condenar o requerido por tipo diverso', 'STF|Não vale mais. Declarado inconstitucional em 2026 (ADIs 7.156 e 7.236).', 1)])
im('im-tribunal-contas', '17-B', 'Acordo e Tribunal de Contas', 'O acordo de não persecução civil não depende de ouvir o Tribunal de Contas sobre o valor do dano.',
  'O § 3º obrigava a ouvir o Tribunal de Contas, que tinha 90 dias para responder.', 'O acordo de não persecução civil depende de ouvir o Tribunal de Contas, que responde em 90 dias.',
  'Continuam obrigatórias a oitiva do ENTE LESADO e a HOMOLOGAÇÃO JUDICIAL.',
  'de homologação judicial, independentemente de o acordo ocorrer antes ou depois do ajuizamento da ação', [('17-B', '§ 3º', 'STF|Não vale mais. Declarado inconstitucional em 2026 (ADIs 7.156 e 7.236): o acordo não depende do Tribunal de Contas.', 1)])
im('im-solidariedade', '17-C', 'Vários réus na improbidade', 'Os réus podem responder juntos pelo ressarcimento do dano, mas a sanção é individual.',
  'O texto vedava qualquer solidariedade e limitava a condenação aos benefícios diretos.', 'Os réus não podem responder juntos em nenhum caso, nem pelo ressarcimento do dano.',
  'SANÇÃO é de cada um. RESSARCIMENTO pode ser SOLIDÁRIO.',
  'Na hipótese de litisconsórcio passivo, a condenação ocorrerá no limite da participação', [('17-C', '§ 2º', 'STF|As palavras “e dos benefícios diretos” caíram em 2026 (ADIs 7.156 e 7.236). A solidariedade é vedada nas sanções, mas possível no ressarcimento do dano.', 0)])
im('im-natureza', '17-D', 'Natureza da ação de improbidade', 'A ação de improbidade é repressiva, tem natureza cível própria e não substitui a ação civil pública.',
  'O texto dizia que ela “não constitui ação civil”.', 'A ação de improbidade é repressiva, tem natureza penal e substitui a ação civil pública.',
  'No parágrafo único caiu “agentes públicos, inclusive POLÍTICOS”: todos continuam sujeitos à Lei de Improbidade.',
  'A ação por improbidade administrativa é repressiva', [('17-D', 'Art. 17-D.', 'STF|Lido assim desde 2026 (ADIs 7.156 e 7.236): a ação é repressiva e não pode substituir a ação civil pública, mas a natureza dela é cível.', 0), ('17-D', 'Parágrafo único', 'STF|As palavras “agentes públicos, inclusive políticos” caíram em 2026 (ADIs 7.156 e 7.236).', 0)])
im('im-absolvicao', '21', 'Absolvição criminal e improbidade', 'A absolvição criminal só barra a ação de improbidade se negar o fato ou a autoria ou reconhecer excludente de ilicitude.',
  'Qualquer absolvição criminal confirmada por decisão colegiada barrava a ação.', 'A absolvição criminal confirmada por decisão colegiada barra a ação de improbidade, seja qual for o fundamento.',
  'Absolvição por FALTA DE PROVA não barra a ação de improbidade.',
  'quando concluírem pela inexistência da conduta ou pela negativa da autoria', [('21', '§ 4º', 'STF|Vale com limite desde 2026 (ADIs 7.156 e 7.236): a absolvição criminal só barra a ação se negar o fato ou a autoria ou reconhecer excludente de ilicitude.', 0)])
im('im-prescricao', '23', 'Prescrição depois da interrupção', 'Interrompida, a prescrição recomeça pelo prazo inteiro de 8 anos, com limite total de 20 anos.',
  'O prazo recomeçava pela metade, 4 anos.', 'Interrompida, a prescrição recomeça pela metade do prazo, ou seja, 4 anos, e o limite total é de 20 anos.',
  '8 ANOS do fato. Interrompeu, conta de novo os 8, sem passar de 20 no total. O inquérito SUSPENDE por até 180 dias.',
  'prescreve em 8 (oito) anos, contados a partir da ocorrência do fato', [('23', '§ 5º', 'STF|As palavras “pela metade do prazo previsto no caput deste artigo” caíram em 2026 (ADIs 7.156 e 7.236): o prazo recomeça inteiro, 8 anos, com limite total de 20.', 0)])
im('im-partido', '23-C', 'Dinheiro de partido político', 'O desvio de dinheiro público de partido responde pela Lei dos Partidos e também pela Lei de Improbidade.',
  'O texto mandava responsabilizar nos termos da Lei dos Partidos (Lei 9.096/1995).', 'O desvio de dinheiro público de partido responde só pela Lei dos Partidos, sem a Lei de Improbidade.',
  'Vale para partido e para a FUNDAÇÃO do partido.',
  'recursos públicos dos partidos políticos, ou de suas fundações', [('23-C', 'Art. 23-C.', 'STF|Lido assim desde 2026 (ADIs 7.156 e 7.236): aplica-se a Lei dos Partidos sem afastar a Lei de Improbidade.', 0)])

# ADIs 7.042 e 7.043 (Plenário, 31/08/2022; acórdão publicado em 2023): quem propõe a ação e o acordo, e a defesa do gestor. Texto oficial: Senado, Legislação Federal.
ADI22 = 'https://legis.senado.leg.br/norma/36329586/publicacao/36881779'
def im2(id, a, ti, h, x, f, o, lit, av): m(id, 'stf', DA, '2022-08-31', 'STF, ADIs 7.042 e 7.043', 'LEI-8429', a, ti, h, x, f, o, lit, ADI22, av)
im2('im-legitimidade', '17', 'Quem propõe a ação de improbidade', 'O Ministério Público e a pessoa jurídica prejudicada podem propor a ação e fazer o acordo, cada um por si.',
  'O texto de 2021 dava a ação e o acordo só ao Ministério Público.', 'Só o Ministério Público pode propor a ação e fazer o acordo, e a pessoa jurídica prejudicada apenas acompanha.',
  'Legitimidade CONCORRENTE (os dois podem) e DISJUNTIVA (um não depende do outro). O CIDADÃO representa, mas não propõe a ação.',
  'A ação para a aplicação das sanções de que trata esta Lei será proposta pelo Ministério Público',
  [('17', 'Art. 17.', 'STF|Lido assim desde 2022 (ADIs 7.042 e 7.043): a pessoa jurídica interessada também pode propor a ação, sem depender do Ministério Público.', 0),
   ('17', '§ 6º-A', 'STF|Desde 2022 (ADIs 7.042 e 7.043), a pessoa jurídica interessada também pode pedir as tutelas provisórias.', 0),
   ('17', '§ 14.', 'STF|Confirmado em 2022 (ADIs 7.042 e 7.043): a pessoa jurídica interessada é intimada e entra no processo se quiser.', 0),
   ('17-B', 'Art. 17-B.', 'STF|Lido assim desde 2022 (ADIs 7.042 e 7.043): a pessoa jurídica interessada também pode celebrar o acordo.', 0),
   ('17-B', '§ 5º', 'STF|Desde 2022 (ADIs 7.042 e 7.043), a pessoa jurídica interessada também pode negociar o acordo.', 0),
   ('17-B', '§ 7º', 'STF|Desde 2022 (ADIs 7.042 e 7.043), a regra vale também para o acordo feito pela pessoa jurídica interessada.', 0)])
im2('im-parecer', '17', 'Defesa do gestor pelo advogado público', 'A assessoria jurídica que deu o parecer não é obrigada a defender o gestor, mas pode ser autorizada a isso.',
  'O § 20 obrigava a assessoria a defender o gestor até o trânsito em julgado.', 'A assessoria jurídica que deu o parecer é obrigada a defender o gestor na ação até o trânsito em julgado.',
  'PODE, e não DEVE: a Advocacia Pública autoriza a defesa, nos termos de LEI ESPECÍFICA.',
  'A assessoria jurídica que emitiu o parecer atestando a legalidade prévia dos atos administrativos',
  [('17', '§ 20.', 'STF|A obrigação caiu em 2022 (ADIs 7.042 e 7.043): a assessoria jurídica pode ser autorizada a defender o gestor, mas não é obrigada.', 0)])

# ---------------------------------------------------------------- Administrativo: Estatuto dos Funcionários (Lei 10.261/1968)
def es(id, a, ti, h, x, f, o, lit, av, n='Lei Complementar 1.419/2024', dt='2024-12-27', u=LC1419): m(id, 'ant', DA, dt, n, 'LEI-SP10261', a, ti, h, x, f, o, lit, u, av)
es('es-preside', '271', 'Quem preside o processo disciplinar', 'O processo disciplinar é presidido por servidor de cargo efetivo, confirmado na respectiva carreira.',
  'Era da Procuradoria Geral do Estado, presidido por Procurador do Estado confirmado na carreira.', 'O processo disciplinar é presidido por Procurador do Estado, confirmado na respectiva carreira.',
  '“PROCURADOR DO ESTADO” é o texto velho. Agora é servidor EFETIVO e CONFIRMADO na carreira.',
  'serão presididos por servidores ocupantes de cargos efetivos e confirmados na respectiva carreira',
  [('271', 'Artigo 271', None, 0), ('272', '§ 1°', 'Mudou|Lei Complementar 1.419/2024. Antes quem comunicava era o Procurador do Estado que presidia a sindicância.', 0), ('277', '§ 2°', 'Mudou|Lei Complementar 1.419/2024. Antes quem encaminhava o relatório era o Procurador do Estado que presidia o processo.', 0)])
es('es-sindicancia', '272', 'Quem manda abrir sindicância', 'A sindicância é aberta pelas autoridades do art. 260 e também pelo Controlador Geral do Estado.',
  'Só as autoridades do art. 260 podiam mandar abrir.', 'A sindicância é aberta só pelas autoridades do art. 260, sem o Controlador Geral do Estado.',
  'A competência do Controlador Geral é CONCORRENTE: soma com a das autoridades do art. 260.',
  'as autoridades enumeradas no artigo 260 desta lei e, concorrentemente, o Controlador Geral do Estado', [('272', 'Artigo 272', None, 0)])
es('es-processo', '274', 'Quem manda abrir processo administrativo', 'O processo administrativo é aberto pelas autoridades do art. 260, até o inciso IV, e pelo Controlador Geral do Estado.',
  'Só as autoridades do art. 260, até o inciso IV, podiam mandar abrir.', 'O processo administrativo é aberto por todas as autoridades do art. 260, inclusive os Diretores do inciso V.',
  'SINDICÂNCIA: todas as do art. 260. PROCESSO: só até o inciso IV, sem os Diretores. Nos dois, mais o CONTROLADOR GERAL.',
  'até o inciso IV, inclusive, e, concorrentemente, o Controlador Geral do Estado', [('274', 'Artigo 274', None, 0)])
es('es-aplica', '260', 'Quem aplica penalidades', 'O Controlador Geral do Estado também aplica penalidades, ao lado dos Secretários e do Procurador Geral.',
  'O inciso II citava os Secretários, o Procurador Geral e os Superintendentes de Autarquia.', 'O Controlador Geral do Estado pode abrir o processo, mas não está entre as autoridades que aplicam penalidades.',
  'Inciso II: SECRETÁRIOS, PROCURADOR GERAL, CONTROLADOR GERAL e SUPERINTENDENTES de Autarquia.',
  'os Secretários de Estado, o Procurador Geral do Estado, o Controlador Geral do Estado e os Superintendentes de Autarquia', [('260', 'II - ', None, 0)])
es('es-ouvidoria', '241', 'Denúncia à ouvidoria', 'O dever de comunicar irregularidade também se cumpre com denúncia direta à ouvidoria ou a outro órgão competente.',
  '', 'O dever de comunicar irregularidade se cumpre com representação ao superior imediato, e a denúncia direta à ouvidoria não vale.',
  'É o dever do inciso V (representar aos superiores). A OUVIDORIA do próprio órgão também serve.',
  'apresentar denúncia sobre referida irregularidade diretamente à unidade de ouvidoria do órgão ou entidade a que esteja vinculado', [('241', 'Parágrafo único', None, 0)])
es('es-tac', '267-G', 'Quem homologa o Termo de Ajustamento de Conduta', 'O Termo de Ajustamento de Conduta é homologado pela autoridade que pode abrir a sindicância ou o processo.',
  'Era homologado pelo Chefe de Gabinete, com manifestação prévia da Consultoria Jurídica.', 'O Termo de Ajustamento de Conduta é homologado pelo Chefe de Gabinete, ouvida a Consultoria Jurídica.',
  'Cumprido o termo, a extinção da punibilidade é declarada pela MESMA autoridade. O Chefe de Gabinete ficou só no acordo AUTOCOMPOSITIVO (art. 267-D, § 3º).',
  'será homologado pela autoridade administrativa competente para determinar a instauração da sindicância ou do processo administrativo',
  [('267-G', 'Artigo 267-G', None, 0), ('267-J', 'Artigo 267-J', 'Mudou|Lei Complementar 1.419/2024. Antes quem declarava extinta a punibilidade era o Chefe de Gabinete.', 0)])
es('es-suspensao', '267-N', 'Suspensão da sindicância', 'Quem preside a sindicância pode propor a suspensão por 1 a 2 anos ao servidor com mais de 5 anos de exercício e sem punição nos últimos 5.',
  'Quem propunha era o Procurador do Estado que presidia a sindicância.', 'Só o Procurador do Estado pode propor a suspensão da sindicância, por 1 a 2 anos, ao servidor com mais de 5 anos de exercício.',
  '1 a 2 ANOS de suspensão; mais de 5 ANOS de exercício; 5 ANOS sem punição. Durante ela não corre prescrição nem se ocupa cargo em comissão.',
  'o responsável que a presidir poderá propor sua suspensão pelo prazo de 1 (um) a 2 (dois) anos', [('267-N', 'Artigo 267-N', None, 0), ('267-N', '§ 3°', 'Mudou|Lei Complementar 1.419/2024. Antes os autos iam à Secretaria de Estado ou à Autarquia.', 0)])
es('es-autocomposicao', '267-A', 'Quem propõe a solução consensual', 'Podem propor acordo, ajustamento de conduta e suspensão a autoridade que manda apurar e o responsável pela condução.',
  'No lugar do responsável pela condução estava o Procurador do Estado.', 'Podem propor acordo, ajustamento de conduta e suspensão a autoridade que manda apurar e o Procurador do Estado.',
  'Sempre por DESPACHO FUNDAMENTADO. As práticas autocompositivas cabem em QUALQUER FASE (art. 267-C).',
  'ficam autorizados, mediante despacho fundamentado, a propor as práticas autocompositivas', [('267-A', 'Artigo 267-A', None, 0), ('267-C', 'Artigo 267-C', None, 0), ('267-D', 'Artigo 267-D', None, 0)])
es('es-condicoes', '267-P', 'Condições da suspensão da sindicância', 'Quem disciplina as condições da suspensão da sindicância é a Controladoria Geral do Estado.',
  'Cada Secretaria, a Procuradoria, a Controladoria e as Autarquias podiam estabelecer as suas.', 'Cada Secretaria de Estado e cada Autarquia disciplina as suas condições de suspensão da sindicância.',
  'CONTROLADORIA Geral do Estado, órgão central do sistema.',
  'A Controladoria Geral do Estado, como órgão central do Sistema de Correição, poderá estabelecer condições para a suspensão da sindicância', [('267-P', 'Artigo 267-P', None, 0), ('272', '§ 2°', None, 0)])
es('es-imprensa', '306', 'Notas à imprensa', 'Nota à imprensa sobre o processo é proibida, salvo a juízo do Secretário, do Controlador Geral ou do Procurador Geral.',
  'O Controlador Geral do Estado não estava na lista.', 'Nota à imprensa sobre o processo é livre, porque os atos administrativos são públicos, e não depende de nenhuma autoridade.',
  '“É DEFESO” quer dizer que é proibido. A exceção é o interesse da ADMINISTRAÇÃO PÚBLICA.',
  'salvo no interesse da Administração Pública, a juízo do Secretário de Estado, do Controlador Geral do Estado ou do Procurador Geral do Estado', [('306', 'Artigo 306', None, 0)])
es('es-revisao', '319', 'Quem faz a revisão', 'A revisão é feita por servidor efetivo, confirmado na carreira, que não atuou no processo da punição.',
  'Era feita por Procurador do Estado que não tivesse atuado no processo.', 'A revisão é feita por Procurador do Estado, mesmo que ele tenha atuado no processo da punição.',
  'O impedimento continua: quem ATUOU no processo da punição não faz a revisão.',
  'e que não tenha funcionado no procedimento disciplinar de que resultou a punição do requerente', [('319', 'Artigo 319', None, 0)])
es('es-paternidade', '78', 'Licença-paternidade', 'Conta como efetivo exercício a licença-paternidade, que agora é de 20 dias.',
  'Contavam 5 dias.', 'Conta como efetivo exercício a licença-paternidade, que é de 5 dias.',
  'O prazo saiu do art. 78 e foi para o art. 198-A, fora do seu edital: 20 DIAS. Na internação prolongada do bebê, pode contar da ALTA.',
  'licença-paternidade', [('78', 'XVI - ', 'Mudou|Lei 18.473/2026, de 03/06/2026. Antes o inciso dizia “por 5 (cinco) dias”. O prazo agora é de 20 dias e está no art. 198-A.', 0)], 'Lei estadual 18.473/2026', '2026-06-03', L18473)
es('es-adocao', '78', 'Licença por adoção', 'Conta como efetivo exercício a licença por adoção ou por guarda judicial para adoção.',
  '', 'A licença por adoção ou por guarda judicial para adoção não conta como efetivo exercício.',
  'Inciso XVIII, novo no art. 78: ADOÇÃO ou GUARDA JUDICIAL para fins de adoção.',
  'licença por adoção ou guarda judicial para fins de adoção', [('78', 'XVIII - ', None, 0)], 'Lei estadual 18.473/2026', '2026-06-03', L18473)

# ---------------------------------------------------------------- Legislação interna do TJSP
m('li-qualificacao', 'ant', LI, '2026-05-05', 'Lei Complementar 1.441/2026', 'LEI-1111', '37-B', 'Adicional de Qualificação',
  'O Adicional de Qualificação é de 20% (doutor), 15% (mestre), 10% (especialização) e 7,5% (graduação).',
  'Era de 12,5% (doutor), 10% (mestre), 7,5% (especialização) e 5% (graduação).',
  'O Adicional de Qualificação é de 12,5% (doutor), 10% (mestre), 7,5% (especialização) e 5% (graduação).',
  'NÃO acumula: vale um percentual só. Conta do PROTOCOLO do diploma no Tribunal.',
  '20% (vinte por cento), em se tratando de título de Doutor', LC1441, [('37-B', 'I - ', None, 0), ('37-B', 'II - ', 'Mudou|Lei Complementar 1.441/2026. Antes: 10%.', 0), ('37-B', 'III -', 'Mudou|Lei Complementar 1.441/2026. Antes: 7,5%.', 0), ('37-B', 'IV - ', 'Mudou|Lei Complementar 1.441/2026. Antes: 5%.', 0)])
def ri(id, t, dt, n, a, ti, h, x, f, o, lit, u, av): m(id, t, LI, dt, n, 'LEI-RI', a, ti, h, x, f, o, lit, u, av)
A597, A598, A599 = 'Assento Regimental 597/2026', 'Assento Regimental 598/2026', 'Assento Regimental 599/2026'
ri('ri-turma', 'pos', '2026-10-22', A597, '31', 'Quem compõe a Turma Especial', 'Na Turma Especial de Direito Público e na Criminal ficam o desembargador mais antigo de cada Câmara ordinária e um suplente.',
  'Eram os dois desembargadores mais antigos de cada Câmara ordinária.', 'Na Turma Especial de Direito Público e na Criminal ficam os dois desembargadores mais antigos de cada Câmara ordinária.',
  'Em Direito PRIVADO a conta é por GRUPO de Câmaras: o mais antigo e um suplente de cada Grupo.',
  'serão compostas pelo desembargador mais antigo de cada Câmara ordinária da respectiva Seção e um suplente', TJ(246641), [('31', 'Art. 31.', None, 0), ('31', 'I - ', 'Novo|Assento Regimental 597/2026, depois do edital: pode cair.', 0)])
ri('ri-sumula', 'pos', '2026-10-22', A597, '190', 'Súmula e enunciado', 'Súmula é só do Órgão Especial. Enunciado também sai das Turmas Especiais e dos Grupos de Câmaras especializadas.',
  'A divisão já era essa. O texto novo ajustou os Grupos, que agora são os do art. 32, § 1º.', 'Súmula e enunciado podem ser aprovados pelo Órgão Especial, pelas Turmas Especiais ou pelos Grupos de Câmaras.',
  'SÚMULA: exclusividade do ÓRGÃO ESPECIAL. Aprova-se por MAIORIA SIMPLES, com voto de qualidade do presidente (art. 191).',
  'As súmulas serão aprovadas e editadas com exclusividade pelo Órgão Especial', TJ(246641), [('190', '§ 1º', None, 0), ('190', '§ 2º', 'Mudou|Assento Regimental 597/2026, depois do edital: pode cair. Os Grupos de Câmaras que aprovam enunciado agora são os do art. 32, § 1º.', 0)])
ri('ri-conflito', 'pos', '2026-10-22', A597, '200', 'Conflito de competência no Tribunal', 'Conflito entre Seções vai ao Órgão Especial. Conflito dentro da mesma Seção vai à Turma Especial.',
  'O conflito entre Subseções de Direito Privado ia a um Grupo Especial de nove desembargadores.', 'Conflito entre Seções vai à Turma Especial. Conflito dentro da mesma Seção vai ao Órgão Especial.',
  'O Grupo Especial de nove desembargadores ACABOU. Podem suscitar: Presidentes de Seção, órgãos fracionários, Ministério Público, parte e terceiro prejudicado.',
  'O conflito de competência será dirimido pelo Órgão Especial, se envolver órgãos vinculados a mais de uma Seção, ou pelas Turmas Especiais', TJ(246641), [('200', 'Art. 200.', None, 0), ('32', 'III - ', 'Mudou|Assento Regimental 597/2026, depois do edital: pode cair. O conflito entre Subseções de Direito Privado ia a um Grupo Especial de nove desembargadores, que acabou.', 0)])
ri('ri-camara-especial', 'pos', '2026-11-12', A598, '33', 'Câmara Especial e os cartórios', 'A Câmara Especial julga recurso de decisão do Corregedor-Geral sobre incapacidade permanente de titular de cartório.',
  '', 'O recurso de decisão do Corregedor-Geral sobre incapacidade permanente de titular de cartório vai ao Órgão Especial.',
  'Só recurso de decisão ORIGINÁRIA do Corregedor-Geral. A Câmara Especial é presidida pelo VICE-PRESIDENTE.',
  'nos processos de aferição de incapacidade permanente de titulares de delegação de serviços notariais e de registro', TJ(247040), [('33', 'b) nos processos', None, 0)])
ri('ri-substituto', 'pos', '2026-12-17', A599, '281', 'Juiz Substituto em Segundo Grau', 'O Juiz Substituto em Segundo Grau pode receber processos em vaga própria, conforme a necessidade do serviço.',
  'O Juiz Substituto não tinha cadeira definida nas Câmaras e só substituía ou auxiliava.', 'O Juiz Substituto em Segundo Grau só substitui ou auxilia, sem nunca receber distribuição própria.',
  'Quem COLOCA À DISPOSIÇÃO é o Presidente do Tribunal; quem DESIGNA são os Presidentes de Seção.',
  'podendo receber distribuição própria em vaga específica, conforme as necessidades do serviço', TJ(247747), [('281', 'Art. 281.', None, 0), ('281', '§ 2º', 'Mudou|Assento Regimental 599/2026, depois do edital: pode cair. Antes o Tribunal “manterá” esse quadro; agora “poderá manter”.', 0)])
ri('ri-vitalicio', 'ant', '2026-01-01', 'Assento Regimental 593/2026', '74', 'Vitaliciamento', 'O vitaliciamento é conduzido pela Corregedoria Geral da Justiça e termina em até 90 dias depois dos 2 anos de exercício.',
  None, 'O vitaliciamento é conduzido pelo Conselho Superior da Magistratura e termina em até 120 dias depois dos 2 anos de exercício.',
  'CORREGEDORIA dá o parecer, CONSELHO SUPERIOR se manifesta, ÓRGÃO ESPECIAL decide em sessão pública. Parecer contrário abre 15 DIAS de defesa.',
  'deverá ser concluído no prazo máximo de 90 (noventa) dias, contados do término dos dois anos de efetivo exercício no cargo', RIPDF, [('74', 'Art. 74.', None, 0)])
ri('ri-ouvidor', 'ant', '2026-01-02', 'Assento Regimental 595/2026', '29-A', 'Eleição do Ouvidor', 'O Ouvidor e o substituto são eleitos em chapa, pelo Órgão Especial, para 2 anos, com uma reeleição.',
  None, 'O Ouvidor e o substituto são indicados pelo Presidente do Tribunal para 2 anos, sem reeleição.',
  'TODOS os desembargadores participam. O Presidente só INDICA se não houver interessado. Limite de 4 ANOS seguidos.',
  'serão eleitos pelo Órgão Especial, para o período de 2 (dois) anos', RIPDF, [('29-A', '§ 4°', None, 0)])
def ns(id, dt, n, l, a, ti, h, x, f, o, lit, av): m(id, 'ant', LI, dt, n, l, a, ti, h, x, f, o, lit, NSC, av)
ns('ns-triagem', '2026-01-03', 'Provimento CG 04/2026', 'LEI-NS11', '1257-A', 'Triagem das petições', 'A triagem das petições juntadas é feita em até 10 dias corridos e, no pedido urgente, o processo vai ao juiz em até 48 horas.',
  '', 'A triagem das petições juntadas é feita em até 15 dias úteis e, no pedido urgente, o processo vai ao juiz em até 5 dias.',
  '10 dias CORRIDOS, contados do PROTOCOLO. 48 HORAS: tutela de urgência ou medida protetiva de urgência.',
  'deverá ser realizada no prazo máximo de 10 (dez) dias corridos, contados da data do protocolo no sistema', [('1257-A', 'Art. 1.257-A.', None, 0), ('1257-A', '§ 1º', None, 0)])
ns('ns-iniciais', '2025-01-03', 'Provimento CG 46/2025', 'LEI-NS3B', '138', 'Nome das partes no segredo de justiça', 'No segredo de justiça, decisões, sentenças e publicações trazem só as iniciais das partes.',
  'A regra das iniciais valia só para a publicação no Diário da Justiça.', 'No segredo de justiça, só a publicação no Diário usa iniciais, e a sentença traz o nome completo das partes.',
  'Vale para RELATÓRIO, FUNDAMENTAÇÃO e DISPOSITIVO. No edital de citação, o nome do RÉU vai completo (art. 141).',
  'é vedada a menção ao nome completo das partes', [('138', 'Art. 138.', None, 0)])
ns('ns-audiencia', '2025-01-02', 'Provimento CG 18/2025', 'LEI-NS3B', '150', 'Gravação da audiência', 'A audiência é gravada direto no sistema oficial e fica guardada em nuvem.',
  'A gravação ia em mídia juntada aos autos, com outra cópia no ofício de justiça.', 'A audiência é gravada em mídia física, juntada aos autos, com outra cópia no ofício de justiça.',
  'Fica guardada até acabar o prazo da AÇÃO RESCISÓRIA (civil) ou até a EXTINÇÃO DA PENA (penal), conforme o art. 153.',
  'As audiências serão gravadas diretamente no sistema informatizado oficial e armazenadas em ambiente de nuvem', [('150', 'Art. 150.', None, 0), ('153', 'Art. 153.', 'Mudou|Provimento CG 18/2025. Antes a cópia da gravação ficava no ofício de justiça.', 0)])
ns('ns-certidao', '2024-01-02', 'Provimento CG 41/2024', 'LEI-NS3B', '104', 'Certidão no segredo de justiça', 'A certidão de processo em segredo de justiça dispensa despacho do juiz quando quem pede é a parte ou o procurador habilitado.',
  'Dependia sempre de despacho do juiz.', 'A certidão de processo em segredo de justiça depende de despacho do juiz, mesmo quando quem pede é a parte.',
  'Regra: precisa de DESPACHO. Exceção: PARTE ou PROCURADOR regularmente habilitado nos autos.',
  'dependerá de despacho do juiz competente, exceto se requerida por parte ou procurador regularmente habilitado nos autos', [('104', '§ 5º', None, 0)])
ns('ns-visitas', '2024-01-01', 'Provimento CG 13/2024', 'LEI-NS3A', '67', 'Livro de Visitas e Correições', 'As atas de visitas e correições ficam em expediente administrativo digital, e o livro físico é encerrado.',
  None, 'As atas de visitas e correições ficam em livro físico, e o expediente digital é facultativo.',
  'O livro físico já digitalizado fica na unidade por 2 ANOS e depois pode ser inutilizado.',
  'o Livro de Visitas e Correições físico deverá ser encerrado, mediante o lançamento de certidão pelo Escrivão Judicial', [('67', 'Art. 67', None, 0)])
ns('ns-sigilo', '2023-01-03', 'Provimento CG 13/2023', 'LEI-NS11', '1263', 'Informação financeira da parte', 'A informação financeira da parte entra no processo digital como documento sigiloso, aberto só aos habilitados.',
  'Com informação financeira nos autos, o processo inteiro passava a correr em segredo de justiça.', 'Com a informação financeira da parte nos autos, o processo inteiro passa a correr em segredo de justiça.',
  'Sigiloso é o DOCUMENTO, e não o processo inteiro. Sem tipo próprio, usa-se “documento sigiloso”.',
  'serão juntadas aos autos com o tipo específico de documento digital sigiloso', [('1263', '§ 1º', None, 0)])
ns('ns-contadoria', '2023-01-02', 'Provimento CG 11/2023', 'LEI-NS3A', '29', 'O que faz o distribuidor', 'O ofício de distribuição cuida da distribuição, da partidoria e, nos termos da lei, do arquivo geral.',
  'Cuidava também da contadoria.', 'O ofício de distribuição cuida da distribuição, da contadoria, da partidoria e, nos termos da lei, do arquivo geral.',
  'Saiu a CONTADORIA. Na comarca de vara única, o próprio ofício de justiça faz distribuição e partidoria.',
  'os serviços de distribuição e partidoria, e, nos termos da lei, do arquivo geral', [('29', '§ 1º', None, 0), ('29', '§ 2º', None, 0)])
ns('ns-fisicos', '2023-01-01', 'Provimento CG 02/2023', 'LEI-NS11', '1286', 'Autos físicos depois do cumprimento de sentença', 'Depois de 30 dias no cartório para consulta, os autos físicos da fase de conhecimento são arquivados definitivamente.',
  'O arquivamento era provisório.', 'Depois de 30 dias no cartório para consulta, os autos físicos da fase de conhecimento são arquivados provisoriamente.',
  '30 DIAS, contados do pedido de cumprimento de sentença DEFINITIVO. Baixa e arquivamento definitivos.',
  'serão baixados e arquivados definitivamente, com lançamento de movimentação específica', [('1286', '§ 4º', None, 0)])

# ---------------------------------------------------------------- Estatuto da Pessoa com Deficiência
m('pcd-comunicacao', 'ant', PD, '2025-11-04', 'Lei 15.249/2025', 'LEI-13146', '3', 'Definição nova no art. 3º',
  'A lei define a pessoa com necessidades complexas de comunicação, que tem dificuldade para compreender ou expressar mensagens.',
  '', 'A lei define a pessoa com necessidades complexas de comunicação como a que tem deficiência auditiva ou visual comprovada por laudo.',
  'Inciso XV: dificuldade para COMPREENDER ou EXPRESSAR mensagens, “por qualquer motivo”.',
  'tem dificuldades significativas para compreender ou expressar mensagens', L(2025, 15249), [('3', 'XV ', None, 0)])
m('pcd-telemedicina', 'ant', PD, '2023-11-14', 'Lei 14.724/2023', 'LEI-13146', '2', 'Exame da avaliação da deficiência',
  'O exame médico-pericial da avaliação da deficiência pode ser feito por telemedicina ou por análise de documentos.',
  '', 'O exame médico-pericial da avaliação da deficiência é presencial e não pode ser feito por telemedicina nem por análise de documentos.',
  '“PODERÁ ser realizado”, conforme o regulamento. A avaliação continua BIOPSICOSSOCIAL.',
  'poderá ser realizado com o uso de tecnologia de telemedicina ou por análise documental', L(2023, 14724), [('2', '§ 3º', None, 0)])
m('pcd-girassol', 'ant', PD, '2023-07-17', 'Lei 14.624/2023', 'LEI-13146', '2-A', 'Cordão de girassóis',
  'O cordão de girassóis identifica a pessoa com deficiência oculta, e o uso é opcional.',
  '', 'O cordão de girassóis é obrigatório para a pessoa com deficiência oculta exercer os seus direitos.',
  'OPCIONAL: a falta dele não tira direito. E ele NÃO dispensa o documento da deficiência, se for pedido.',
  'O uso do símbolo de que trata o caput deste artigo é opcional, e sua ausência não prejudica o exercício de direitos e garantias previstos em lei', L(2023, 14624), [('2-A', 'Art. 2º-A.', None, 0)])

# ---------------------------------------------------------------- mudou, mas não vale na sua prova
m('nao-10a', 'nao', PD, '2026-12-30', 'Lei 15.619/2026', 'LEI-13146', '10-A', 'Desaparecimento de pessoa com deficiência',
  'O edital cobra o Estatuto como estava no dia da publicação, 19/10/2026. Este artigo é posterior.', '', '', '',
  'A investigação do desaparecimento da pessoa com deficiência será realizada imediatamente', L(2026, 15619), [('10-A', 'Art. 10-A.', 'Fora da prova|Lei 15.619/2026, de 29/12/2026. O edital cobra o Estatuto como estava em 19/10/2026.', 1), ('10-A', 'Parágrafo único', 'Fora da prova|Lei 15.619/2026, de 29/12/2026. O edital cobra o Estatuto como estava em 19/10/2026.', 1)])
m('nao-cpc', 'nao', DPC, '2026-07-30', 'Lei 15.479/2026', 'LEI-CPC', '196', 'Mudanças no CPC que só começam em 30/07/2027',
  'A lei mexe nos arts. 196 e 529-A do CPC, mas só entra em vigor depois da sua prova.', '', '', '',
  'Compete ao Conselho Nacional de Justiça', L(2026, 15479), [])

# ================================================================ grava
F = json.load(open('fichas.json', encoding='utf-8')); fx = {f['id']: f for f in F['fichas']}; ativas = {q['id'] for q in F['questoes'] if not q.get('arq')}
arqs, erros = {}, []
def lei(l):
    if l not in arqs:
        p = f'lei/{l}.json'
        arqs[l] = (p, json.load(open(p, encoding='utf-8'))) if os.path.exists(p) else (None, fx[l])
    return arqs[l][1]['arts']
def artigo(l, a):
    for r, ps in lei(l):
        k = re.match(r'^Art(?:igo)?\.?\s*(\d[\d.]*)\s*[º°o]?\s*(-[A-Z](?:-[A-Z])?)?\s*$', r)
        if k and k[1].replace('.', '') + (k[2] or '') == a: return ps
    return None
MES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split()
LEIS = sorted({x['l'] for x in M})
# limpa os avisos antigos (a lista é refeita inteira)
for l in LEIS:
    for _, ps in lei(l):
        for i, p in enumerate(ps): del p[2:]
ids = [x['id'] for x in M]
if len(set(ids)) != len(ids): erros.append('id repetido')
for x in M:
    ps = artigo(x['l'], x['a'])
    if not ps: erros.append(f"{x['id']}: artigo {x['a']} não existe em {x['l']}"); continue
    if x['lit'] and not any(x['lit'] in p[0] for p in ps): erros.append(f"{x['id']}: trecho literal não está no artigo {x['a']}")
    if x['t'] != 'nao' and not (x['h'] and (x['f'] or x['x']) and x['o']): erros.append(f"{x['id']}: falta texto")
    a, b = len(x['h']), len(x['f'] or x['x'] or '')
    if x['t'] != 'nao' and not .6 <= a / max(1, b) <= 1.67: erros.append(f"{x['id']}: tamanhos desiguais ({a} e {b})")
    for (ar, ini, tx, fora) in x['av']:
        q = artigo(x['l'], ar); p = q and [p for p in q if p[0].startswith(ini)]
        if not p or len(p) != 1: erros.append(f"{x['id']}: aviso do art. {ar} “{ini}” achou {len(p or [])}"); continue
        if len(p[0]) > 2: erros.append(f"{x['id']}: aviso repetido no art. {ar} “{ini}”"); continue
        if tx is None:
            rot = 'Novo' if x['x'] == '' else 'Mudou'
            tx = f"{rot}|{x['n']}" + (', em vigor desde ' + '/'.join(reversed(x['v'].split('-'))) if x['v'] != x['dt'] else '') + (', depois do edital: pode cair.' if x['t'] == 'pos' else '.') + (f" Antes: {x['x'][0].lower() + x['x'][1:]}" if x['x'] else '')
        while len(p[0]) < 2: p[0].append('')
        p[0].append(tx)
        # 1 = o dispositivo inteiro caiu; 2 = caiu um trecho (o texto aparece, mas não vira questão nem lacuna)
        if not fora and tx.startswith('STF|') and re.search(r'\b(caiu|caíram|inverteu|saiu daqui|Vale com limite|Lido assim)\b', tx): fora = 2
        if fora: p[0].append(fora)
if erros: print('\n'.join(erros)); sys.exit(1)
ORD = [DC, DPP, DPC, DP, DA, LI, PD]
# quem treina cada mudança: dev/mudou_q.txt (id da mudança: ids das questões)
QS = {}
if os.path.exists('dev/mudou_q.txt'):
    for l in open('dev/mudou_q.txt', encoding='utf-8'):
        l = l.split('#')[0].strip()
        if l: k, v = l.split(':'); QS[k.strip()] = v.split()
    for k, v in QS.items():
        if k not in ids: print('mudou_q: não existe', k); sys.exit(1)
        fal = [q for q in v if q not in ativas]
        if fal: print('mudou_q: questão fora do banco', k, fal); sys.exit(1)
def disp(i):   # começo do parágrafo -> código do dispositivo: "" caput, "§4", "PU", "XVI", "b)"
    k = re.match(r'^(?:(Art)|§\s*(\d+)[º°o]?(-[A-Z])?|(Par[áa]grafo [úu]nico)|([IVXLC]+(?:-[A-Z]\b)?)\s*[-–— ]|([a-z]\)))', i)
    return '' if k[1] else '§' + k[2] + (k[3] or '') if k[2] else 'PU' if k[4] else k[5] or k[6]
out = [dict({k: x[k] for k in ('id', 't', 'd', 'dt', 'n', 'l', 'a', 'ti', 'h', 'x', 'f', 'o', 'lit', 'u')}, q=QS.get(x['id'], []), p=[a + '|' + disp(i) for a, i, _, _ in x['av']], **({'v': x['v']} if x['v'] != x['dt'] else {})) for x in sorted(M, key=lambda x: (ORD.index(x['d']), -int(x['dt'].replace('-', ''))))]
print(len(out), 'mudanças;', sum(len(x['av']) for x in M), 'avisos em', len(LEIS), 'leis;', sum(1 for x in out if x['q']), 'com questões ligadas')
if not SECO:
    json.dump(out, open('dev/src/mudou.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for l, (p, j) in arqs.items():
        if p: json.dump(j, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(F, open('fichas.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
