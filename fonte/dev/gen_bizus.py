#!/usr/bin/env python3
# 22/12/2026 (71ª rodada): bizus da Central. Mnemônico + regra de uma linha + gatilho, só do que está no edital do TJ-SP.
# Direito: cada bizu traz em `ck` os trechos que têm de estar, palavra por palavra, no texto oficial guardado em lei/ (o script para se faltar).
# Sigla com letras: as letras da sigla (um dígito repete a letra anterior: "P3" = PPP) têm de ser as letras dos itens, na ordem.
# Saída: dev/src/bizus.json (o build injeta em /*@BIZUS@*/). Para acrescentar, ponha no fim da lista: o id é a chave da agenda (est.bz).
import json, re, os, sys, unicodedata
os.chdir(os.path.dirname(os.path.abspath(__file__)))
LEI = '../lei' if os.path.isdir('../lei') else 'lei'
def sem(s): return re.sub(r'\s+', ' ', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()).strip()
_cache = {}
FICHAS = '../fichas.json' if os.path.exists('../fichas.json') else 'fichas.json'
def art(lei, n):
    if lei not in _cache:
        if os.path.exists(f'{LEI}/{lei}.json'): _cache[lei] = json.load(open(f'{LEI}/{lei}.json', encoding='utf8'))
        else: _cache[lei] = next(f for f in json.load(open(FICHAS, encoding='utf8'))['fichas'] if f['id'] == lei)   # Normas, Regimento e Resoluções do TJ-SP: texto nas fichas de lei seca
    for k, v in _cache[lei]['arts']:
        if re.fullmatch(r'Art(igo)?\.? ' + re.escape(n) + r'(º|o|°)?\.?', k.strip()): return ' '.join(x[0] for x in v)
    return None
B = []
def bz(id, d, a, t, s, it, r, g, f, ck=(), m=(), ob=''):
    B.append(dict(id=id, d=d, a=a, t=t, s=s, it=it, r=r, g=g, f=f, ck=list(ck), m=list(m), ob=ob))

# ---------------- Direito Constitucional ----------------
bz('cf-casa', 'Direito Constitucional', 'CF, art. 5º — direitos e deveres individuais e coletivos', 'Casa: quando dá para entrar sem o morador deixar', 'DJ FDP',
   [['D', 'Determinação'], ['J', 'Judicial: só DURANTE O DIA'], ['F', 'Flagrante delito'], ['D', 'Desastre'], ['P', 'Prestar socorro']],
   'Sem consentimento: flagrante, desastre ou socorro a qualquer hora; ordem judicial, só de dia.',
   '“À noite, por determinação judicial” = ERRADO.', 'CF, art. 5º, XI',
   [('LEI-CF', '5', 'salvo em caso de flagrante delito ou desastre, ou para prestar socorro, ou, durante o dia, por determinação judicial')],
   ['inviolabilidade', 'asilo inviolavel', 'domicil', 'art. 5, xi', '5o, xi', 'consentimento do morador'])
bz('cf-nato-cargos', 'Direito Constitucional', 'CF, arts. 12 e 13 — nacionalidade', 'Cargos privativos de brasileiro nato', 'MP3.COM',
   [['M', 'Ministro do STF'], ['P', 'Presidente e Vice-Presidente da República'], ['P', 'Presidente da Câmara dos Deputados'], ['P', 'Presidente do Senado Federal'],
    ['C', 'Carreira diplomática'], ['O', 'Oficial das Forças Armadas'], ['M', 'Ministro de Estado da Defesa']],
   'São 7 cargos, todos no art. 12, § 3º. Deputado, senador e ministro do STJ podem ser naturalizados.',
   '“Presidente do TSE” ou “do CNJ” não está na lista: é nato só porque o cargo é ocupado por ministro do STF.', 'CF, art. 12, § 3º',
   [('LEI-CF', '12', 'de Presidente e Vice-Presidente da República'), ('LEI-CF', '12', 'de Presidente da Câmara dos Deputados'), ('LEI-CF', '12', 'de Presidente do Senado Federal'),
    ('LEI-CF', '12', 'de Ministro do Supremo Tribunal Federal'), ('LEI-CF', '12', 'da carreira diplomática'), ('LEI-CF', '12', 'de oficial das Forças Armadas'), ('LEI-CF', '12', 'de Ministro de Estado da Defesa'),
    ('LEI-CF', '119', 'elegerá seu Presidente e o Vice-Presidente dentre os Ministros do Supremo Tribunal Federal'), ('LEI-CF', '103-B', 'presidido pelo Presidente do Supremo Tribunal Federal')],
   ['privativo', 'brasileiro nato', 'art. 12, § 3', 'cargos privativos'])
bz('cf-nato-quem', 'Direito Constitucional', 'CF, arts. 12 e 13 — nacionalidade', 'Quem é brasileiro nato', '1 SOLO + 2 SANGUES',
   [['1', 'Solo: nasceu no Brasil (salvo pais estrangeiros a serviço do país DELES)'], ['2', 'Sangue + serviço: no exterior, com pai ou mãe a serviço do Brasil'], ['3', 'Sangue + registro em repartição brasileira, OU residência no Brasil + opção depois dos 18']],
   'Nato pelo solo ou pelo sangue; no sangue, precisa de serviço, registro ou residência com opção.',
   'Pais estrangeiros a serviço do próprio país → filho nascido aqui NÃO é nato.', 'CF, art. 12, I',
   [('LEI-CF', '12', 'ainda que de pais estrangeiros, desde que estes não estejam a serviço de seu país'), ('LEI-CF', '12', 'desde que qualquer deles esteja a serviço da República Federativa do Brasil'),
    ('LEI-CF', '12', 'desde que sejam registrados em repartição brasileira competente ou venham a residir na República Federativa do Brasil e optem, em qualquer tempo, depois de atingida a maioridade')],
   ['brasileiro nato', 'natos', 'nacionalidade originaria'])
bz('cf-natu', 'Direito Constitucional', 'CF, arts. 12 e 13 — nacionalidade', 'Naturalização: os prazos', '1 ANO LUSO · 15 ANOS O RESTO',
   [['1', 'Países de língua portuguesa: 1 ano ininterrupto de residência + idoneidade moral'], ['15', 'Qualquer outro: mais de 15 anos ininterruptos + sem condenação penal + requerer']],
   'Lusófono: 1 ano + idoneidade; demais: mais de 15 anos, sem condenação, e pede.',
   'Troca dos números (15 para lusófono, 1 para os demais) é a pegadinha.', 'CF, art. 12, II',
   [('LEI-CF', '12', 'apenas residência por um ano ininterrupto e idoneidade moral'), ('LEI-CF', '12', 'há mais de quinze anos ininterruptos e sem condenação penal, desde que requeiram')],
   ['naturaliza'])
bz('cf-limpe', 'Direito Constitucional', 'CF, arts. 37 e 38 — administração pública', 'Princípios do art. 37', 'LIMPE',
   [['L', 'Legalidade'], ['I', 'Impessoalidade'], ['M', 'Moralidade'], ['P', 'Publicidade'], ['E', 'Eficiência']],
   'O caput do art. 37 tem exatamente 5 princípios expressos.',
   'Razoabilidade, proporcionalidade e supremacia do interesse público NÃO estão no caput.', 'CF, art. 37, caput',
   [('LEI-CF', '37', 'obedecerá aos princípios de legalidade, impessoalidade, moralidade, publicidade e eficiência')],
   ['principios da administracao', 'art. 37', 'limpe', 'impessoalidade', 'moralidade administrativa'])
bz('cf-acumula', 'Direito Constitucional', 'CF, arts. 37 e 38 — administração pública', 'Quando dá para acumular cargos', 'P+P · P+QUALQUER · S+S',
   [['P+P', 'Dois cargos de professor'], ['P+Q', 'Professor + outro cargo de QUALQUER natureza (EC 138/2025)'], ['S+S', 'Dois cargos ou empregos privativos de profissionais de saúde regulamentados']],
   'Só com compatibilidade de horários e respeitando o teto; a regra alcança empregos e funções na indireta.',
   'Questão antiga diz “professor + técnico ou científico”: o texto vigente diz “de qualquer natureza”.', 'CF, art. 37, XVI e XVII',
   [('LEI-CF', '37', 'a de dois cargos de professor'), ('LEI-CF', '37', 'a de um cargo de professor com outro de qualquer natureza'),
    ('LEI-CF', '37', 'a de dois cargos ou empregos privativos de profissionais de saúde, com profissões regulamentadas'), ('LEI-CF', '37', 'quando houver compatibilidade de horários')],
   ['acumula', 'acumulacao'], ob='Mudança recente: a EC 138/2025 trocou “técnico ou científico” por “de qualquer natureza”.')
bz('cf-estavel', 'Direito Constitucional', 'CF, arts. 39 a 41 — servidores públicos', 'Estável perde o cargo por', 'SPA (depois de 3 anos)',
   [['S', 'Sentença judicial transitada em julgado'], ['P', 'Processo administrativo com ampla defesa'], ['A', 'Avaliação periódica de desempenho (lei complementar), com ampla defesa']],
   'Estabilidade: 3 anos de efetivo exercício + avaliação especial obrigatória por comissão.',
   '“2 anos” ou “dispensa a avaliação especial” = ERRADO.', 'CF, art. 41',
   [('LEI-CF', '41', 'São estáveis após três anos de efetivo exercício'), ('LEI-CF', '41', 'em virtude de sentença judicial transitada em julgado'),
    ('LEI-CF', '41', 'mediante processo administrativo em que lhe seja assegurada ampla defesa'), ('LEI-CF', '41', 'mediante procedimento de avaliação periódica de desempenho, na forma de lei complementar'),
    ('LEI-CF', '41', 'é obrigatória a avaliação especial de desempenho por comissão instituída para essa finalidade')],
   ['estabilidade', 'estavel', 'art. 41'])
bz('cf-reintegra', 'Direito Constitucional', 'CF, arts. 39 a 41 — servidores públicos', 'Demissão anulada: o que acontece com cada um', 'REI-RECO',
   [['REI', 'REIntegrado: o servidor demitido volta'], ['RECO', 'RECOnduzido: quem ocupava a vaga volta ao cargo de origem, sem indenização (ou aproveitado, ou disponibilidade)']],
   'Demitido volta por REINTEGRAÇÃO; o ocupante estável da vaga sai por RECONDUÇÃO.',
   'Trocar reintegração por recondução é a pegadinha clássica.', 'CF, art. 41, § 2º',
   [('LEI-CF', '41', 'será ele reintegrado, e o eventual ocupante da vaga, se estável, reconduzido ao cargo de origem, sem direito a indenização')],
   ['reintegra', 'reconduc'])
bz('cf-mandato', 'Direito Constitucional', 'CF, arts. 37 e 38 — administração pública', 'Servidor eleito', 'F-E-D AFASTA · PREFEITO ESCOLHE · VEREADOR ACUMULA',
   [['FED', 'Mandato federal, estadual ou distrital: afastado'], ['PREF', 'Prefeito: afastado, pode optar pela remuneração do cargo'], ['VER', 'Vereador: com horários compatíveis, recebe os dois; sem, regra do prefeito']],
   'O tempo de afastamento conta para tudo, menos promoção por merecimento.',
   '“Vereador sempre se afasta” = ERRADO; depende da compatibilidade de horários.', 'CF, art. 38',
   [('LEI-CF', '38', 'tratando-se de mandato eletivo federal, estadual ou distrital, ficará afastado'), ('LEI-CF', '38', 'sendo-lhe facultado optar pela sua remuneração'),
    ('LEI-CF', '38', 'havendo compatibilidade de horários, perceberá as vantagens de seu cargo'), ('LEI-CF', '38', 'exceto para promoção por merecimento')],
   ['mandato eletivo', 'art. 38', 'vereador'])
bz('cf-gratis', 'Direito Constitucional', 'CF, art. 5º — garantias processuais e remédios constitucionais', 'Ações gratuitas', 'OS DOIS H SÃO DE GRAÇA',
   [['H', 'Habeas corpus'], ['H', 'Habeas data']],
   'São gratuitas o habeas corpus e o habeas data (e os atos da cidadania, na forma da lei).',
   'Mandado de segurança e ação popular não estão nessa frase.', 'CF, art. 5º, LXXVII',
   [('LEI-CF', '5', 'são gratuitas as ações de habeas corpus e habeas data')],
   ['gratuit', 'habeas data'])
bz('cf-remedios', 'Direito Constitucional', 'CF, art. 5º — garantias processuais e remédios constitucionais', 'Qual remédio usar', 'CORPO · DADO · SOBRA · FALTA',
   [['HC', 'Corpo: liberdade de locomoção'], ['HD', 'Dado: informação sobre a própria pessoa'], ['MS', 'Sobra: direito líquido e certo que não cabe em HC nem HD'], ['MI', 'Falta: norma regulamentadora que não existe']],
   'MS é residual: só quando não couber habeas corpus nem habeas data.',
   '“Falta de norma” → mandado de injunção; “direito líquido e certo” → mandado de segurança.', 'CF, art. 5º, LXVIII a LXXII',
   [('LEI-CF', '5', 'conceder-se-á habeas corpus sempre que alguém sofrer ou se achar ameaçado de sofrer violência ou coação em sua liberdade de locomoção'),
    ('LEI-CF', '5', 'para proteger direito líquido e certo, não amparado por habeas corpus ou habeas data'), ('LEI-CF', '5', 'sempre que a falta de norma regulamentadora torne inviável')],
   ['remedio', 'mandado de seguranca', 'mandado de injuncao', 'habeas'])
bz('cf-prisao-civil', 'Direito Constitucional', 'CF, art. 5º — direitos e deveres individuais e coletivos', 'Prisão civil por dívida', 'SÓ A PENSÃO PRENDE',
   [['A', 'Alimentos: inadimplemento voluntário e inescusável']],
   'O texto cita alimentos e depositário infiel, mas a Súmula Vinculante 25 proíbe a do depositário: na prática, só a do alimentante.',
   'Prova literal: “o texto da CF menciona o depositário infiel” é CERTO; “é lícita a prisão do depositário infiel” é ERRADO.', 'CF, art. 5º, LXVII',
   [('LEI-CF', '5', 'não haverá prisão civil por dívida, salvo a do responsável pelo inadimplemento voluntário e inescusável de obrigação alimentícia e a do depositário infiel')],
   ['prisao civil', 'depositario'])
bz('cf-sociais', 'Direito Constitucional', 'CF, arts. 6º a 11 — direitos sociais', 'Direitos sociais do art. 6º', 'EDU SAÚ ALI · TRA MO TRANS · LA SE PRE · PROTE ASSIS',
   [['EDU', 'Educação'], ['SAÚ', 'Saúde'], ['ALI', 'Alimentação'], ['TRA', 'Trabalho'], ['MO', 'Moradia'], ['TRANS', 'Transporte'], ['LA', 'Lazer'], ['SE', 'Segurança'], ['PRE', 'Previdência social'], ['PROTE', 'Proteção à maternidade e à infância'], ['ASSIS', 'Assistência aos desamparados']],
   'São 11 direitos sociais; o parágrafo único garante renda básica familiar a quem está em vulnerabilidade.',
   'Alimentação, moradia e transporte entraram por emenda e são os mais esquecidos.', 'CF, art. 6º',
   [('LEI-CF', '6', 'São direitos sociais a educação, a saúde, a alimentação, o trabalho, a moradia, o transporte, o lazer, a segurança, a previdência social, a proteção à maternidade e à infância, a assistência aos desamparados')],
   ['direitos sociais', 'art. 6'])
bz('cf-judiciario', 'Direito Constitucional', 'CF, art. 92 — órgãos do Poder Judiciário', 'Órgãos do Judiciário (art. 92)', 'S-C-S-T · F-T-E-M-E',
   [['S', 'Supremo Tribunal Federal'], ['C', 'Conselho Nacional de Justiça'], ['S', 'Superior Tribunal de Justiça'], ['T', 'Tribunal Superior do Trabalho'],
    ['F', 'Federais (TRFs e juízes)'], ['T', 'do Trabalho'], ['E', 'Eleitorais'], ['M', 'Militares'], ['E', 'Estaduais e do DF']],
   'O CNJ é órgão do Judiciário, mas não julga processos: jurisdição em todo o país só o STF e os Tribunais Superiores.',
   'TSE e STM não têm inciso próprio: estão em “Tribunais e Juízes Eleitorais/Militares”.', 'CF, art. 92',
   [('LEI-CF', '92', 'o Conselho Nacional de Justiça'), ('LEI-CF', '92', 'o Tribunal Superior do Trabalho'), ('LEI-CF', '92', 'O Supremo Tribunal Federal e os Tribunais Superiores têm jurisdição em todo o território nacional')],
   ['orgaos do poder judiciario', 'art. 92', 'cnj'])

# ---------------- Direito Penal ----------------
bz('cp-verbos', 'Direito Penal', 'CP, arts. 312 a 317 — peculato, inserção de dados falsos, concussão e corrupção passiva', 'Pelo verbo, o crime', 'EXIGIU = CONCUSSÃO · SRA. CORRUPÇÃO',
   [['E', 'EXIGIR vantagem: concussão (art. 316)'], ['S', 'SOLICITAR: corrupção passiva (art. 317)'], ['R', 'RECEBER: corrupção passiva'], ['A', 'ACEITAR PROMESSA: corrupção passiva']],
   'Funcionário que impõe = concussão; que pede, recebe ou aceita promessa = corrupção passiva.',
   'Verbo “exigir” no enunciado → concussão, mesmo fora da função ou antes de assumir.', 'CP, arts. 316 e 317',
   [('LEI-CP', '316', 'Exigir, para si ou para outrem, direta ou indiretamente, ainda que fora da função ou antes de assumi-la'),
    ('LEI-CP', '317', 'Solicitar ou receber, para si ou para outrem'), ('LEI-CP', '317', 'ou aceitar promessa de tal vantagem')],
   ['concuss', 'corrupcao passiva'])
bz('cp-ativa', 'Direito Penal', 'CP, arts. 328 a 333, 336 e 337 — crimes de particular contra a administração', 'Corrupção ativa (particular)', 'O.P. = OFERECE OU PROMETE',
   [['O', 'Oferecer vantagem indevida'], ['P', 'Prometer vantagem indevida']],
   'O particular que oferece ou promete comete corrupção ativa; dar o que o funcionário exigiu não é corrupção ativa.',
   'Particular que “paga o que foi exigido” = vítima de concussão, não corruptor.', 'CP, art. 333',
   [('LEI-CP', '333', 'Oferecer ou prometer vantagem indevida a funcionário público')],
   ['corrupcao ativa'])
bz('cp-peculato-culposo', 'Direito Penal', 'CP, arts. 312 a 317 — peculato, inserção de dados falsos, concussão e corrupção passiva', 'Peculato culposo: reparar o dano', 'ANTES APAGA · DEPOIS METADE',
   [['A', 'Antes da sentença irrecorrível: extingue a punibilidade'], ['D', 'Depois: reduz a pena pela metade']],
   'Só vale para o peculato CULPOSO (§ 2º); no doloso, reparar não extingue.',
   '“Reparação no peculato doloso extingue a punibilidade” = ERRADO.', 'CP, art. 312, § 3º',
   [('LEI-CP', '312', 'a reparação do dano, se precede à sentença irrecorrível, extingue a punibilidade; se lhe é posterior, reduz de metade a pena imposta')],
   ['peculato culposo', 'reparacao do dano'])
bz('cp-peculato', 'Direito Penal', 'CP, arts. 312 a 317 — peculato, inserção de dados falsos, concussão e corrupção passiva', 'Peculato: as formas', 'A-D-F',
   [['A', 'Apropriação: fica com o bem que tem a posse em razão do cargo'], ['D', 'Desvio: dá outro destino ao bem'], ['F', 'Furto (§ 1º): sem a posse, subtrai valendo-se da facilidade do cargo']],
   'O bem pode ser público OU particular; basta estar com o funcionário em razão do cargo.',
   '“Só bem público” = ERRADO.', 'CP, art. 312',
   [('LEI-CP', '312', 'dinheiro, valor ou qualquer outro bem móvel, público ou particular, de que tem a posse em razão do cargo, ou desviá-lo'), ('LEI-CP', '312', 'embora não tendo a posse do dinheiro, valor ou bem, o subtrai')],
   ['peculato'])
bz('cp-prevarica', 'Direito Penal', 'CP, arts. 319 a 327 — prevaricação, condescendência, advocacia administrativa e conceito de funcionário público', 'Prevaricação x condescendência x advocacia administrativa', 'SIP · INDULGENTE · PATROCINA',
   [['SIP', 'Prevaricação: atrasa ou deixa de agir para Satisfazer Interesse ou sentimento Pessoal'], ['IND', 'Condescendência: por INDULGÊNCIA, não responsabiliza o subordinado'], ['PAT', 'Advocacia administrativa: PATROCINA interesse privado valendo-se do cargo']],
   'Prevaricação não tem vantagem paga: o motor é o interesse ou sentimento pessoal.',
   'Recebeu dinheiro para retardar → corrupção passiva (com aumento), não prevaricação.', 'CP, arts. 319 a 321',
   [('LEI-CP', '319', 'para satisfazer interesse ou sentimento pessoal'), ('LEI-CP', '320', 'por indulgência, de responsabilizar subordinado'),
    ('LEI-CP', '321', 'Patrocinar, direta ou indiretamente, interesse privado perante a administração pública, valendo-se da qualidade de funcionário'),
    ('LEI-CP', '317', 'o funcionário retarda ou deixa de praticar qualquer ato de ofício')],
   ['prevarica', 'condescend', 'advocacia administrativa'])
bz('cp-funcionario', 'Direito Penal', 'CP, arts. 319 a 327 — prevaricação, condescendência, advocacia administrativa e conceito de funcionário público', 'Quem é funcionário público para o CP', 'TRANSITÓRIO E SEM SALÁRIO TAMBÉM',
   [['T', 'Transitoriamente: conta'], ['S', 'Sem remuneração: conta'], ['E', 'Equiparado: paraestatal e empresa contratada para atividade típica']],
   'Exerce cargo, emprego ou função pública, mesmo transitório e sem remuneração.',
   'Comissionado ou direção na direta, empresa pública, sociedade de economia mista ou fundação: pena + 1/3.', 'CP, art. 327',
   [('LEI-CP', '327', 'quem, embora transitoriamente ou sem remuneração, exerce cargo, emprego ou função pública'),
    ('LEI-CP', '327', 'quem trabalha para empresa prestadora de serviço contratada ou conveniada para a execução de atividade típica'), ('LEI-CP', '327', 'A pena será aumentada da terça parte')],
   ['funcionario publico', 'art. 327'])
bz('cp-resist', 'Direito Penal', 'CP, arts. 328 a 333, 336 e 337 — crimes de particular contra a administração', 'Resistência, desobediência e desacato', 'FORÇA · NÃO · OFENSA',
   [['R', 'Resistência: se opõe ao ato legal com VIOLÊNCIA ou AMEAÇA'], ['D', 'Desobediência: só desobedece a ordem legal'], ['D', 'Desacato: ofende o funcionário no exercício ou em razão da função']],
   'Resistência que impede o ato vira reclusão (1 a 3 anos).',
   'Sem violência nem ameaça, “não cumpro” = desobediência, não resistência.', 'CP, arts. 329 a 331',
   [('LEI-CP', '329', 'Opor-se à execução de ato legal, mediante violência ou ameaça'), ('LEI-CP', '329', 'Se o ato, em razão da resistência, não se executa'),
    ('LEI-CP', '330', 'Desobedecer a ordem legal de funcionário público'), ('LEI-CP', '331', 'Desacatar funcionário público no exercício da função ou em razão dela')],
   ['resistencia', 'desobedien', 'desacat'])
bz('cp-falsidade', 'Direito Penal', 'CP, arts. 293 a 305 — falsificação de papéis públicos e falsidade documental', 'Falsidade material x ideológica', 'MATERIAL MEXE NO PAPEL · IDEOLÓGICA MENTE NO CONTEÚDO',
   [['M', 'Material: falsifica ou altera o documento (arts. 297 e 298)'], ['I', 'Ideológica: documento verdadeiro, declaração falsa ou omitida (art. 299)']],
   'Ideológica: omitir ou inserir declaração falsa, com o fim de prejudicar direito, criar obrigação ou alterar a verdade.',
   'Cartão de crédito ou débito equipara-se a documento PARTICULAR.', 'CP, arts. 297 a 299',
   [('LEI-CP', '297', 'Falsificar, no todo ou em parte, documento público, ou alterar documento público verdadeiro'),
    ('LEI-CP', '299', 'Omitir, em documento público ou particular, declaração que dele devia constar, ou nele inserir ou fazer inserir declaração falsa'),
    ('LEI-CP', '298', 'equipara-se a documento particular o cartão de crédito ou débito')],
   ['falsidade ideologica', 'falsificacao de documento', 'falsidade material'])
bz('cp-justica', 'Direito Penal', 'CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça', 'Acusar alguém falsamente: qual crime', 'ALGUÉM · NINGUÉM · EU',
   [['ALGUÉM', 'Denunciação caluniosa: dá causa a investigação contra pessoa que sabe inocente'], ['NINGUÉM', 'Comunicação falsa de crime: crime que não aconteceu, sem apontar autor'], ['EU', 'Autoacusação falsa: acusa a si mesmo']],
   'Denunciação caluniosa exige um acusado certo e a instauração de investigação ou processo.',
   'Anonimato ou nome suposto na denunciação: pena + 1/6.', 'CP, arts. 339 a 341',
   [('LEI-CP', '339', 'Dar causa à instauração de inquérito policial'), ('LEI-CP', '340', 'comunicando-lhe a ocorrência de crime ou de contravenção que sabe não se ter verificado'),
    ('LEI-CP', '341', 'Acusar-se, perante a autoridade, de crime inexistente ou praticado por outrem'), ('LEI-CP', '339', 'se o agente se serve de anonimato ou de nome suposto')],
   ['denunciacao caluniosa', 'comunicacao falsa', 'autoacusacao', 'auto-acusacao'])
bz('cp-falso-test', 'Direito Penal', 'CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça', 'Falso testemunho: como escapar', 'VOLTOU ATRÁS ANTES DA SENTENÇA',
   [['R', 'Retrata-se ou declara a verdade'], ['S', 'Antes da sentença do processo em que mentiu']],
   'A retratação antes da sentença torna o fato não punível.',
   '“Depois da sentença” ou “até o trânsito em julgado” = ERRADO.', 'CP, art. 342, § 2º',
   [('LEI-CP', '342', 'O fato deixa de ser punível se, antes da sentença no processo em que ocorreu o ilícito, o agente se retrata ou declara a verdade')],
   ['falso testemunho', 'falsa pericia'])

# ---------------- Direito Processual Penal ----------------
bz('pp-ritos', 'Direito Processual Penal', 'CPP, arts. 394 a 405 — procedimento comum', 'Qual rito: o número 4', '4 OU MAIS = ORDINÁRIO',
   [['O', 'Ordinário: pena máxima igual ou superior a 4 anos'], ['S', 'Sumário: pena máxima inferior a 4 anos'], ['SS', 'Sumaríssimo: menor potencial ofensivo (até 2 anos, Lei 9.099)']],
   'Olhe a pena MÁXIMA: 4 anos exatos já é ordinário.',
   '“Pena máxima de 4 anos → sumário” = ERRADO.', 'CPP, art. 394, § 1º',
   [('LEI-CPP', '394', 'quando tiver por objeto crime cuja sanção máxima cominada for igual ou superior a 4 (quatro) anos'),
    ('LEI-CPP', '394', 'quando tiver por objeto crime cuja sanção máxima cominada seja inferior a 4 (quatro) anos')],
   ['procedimento comum', 'ordinario', 'sumario', 'rito'])
bz('pp-prazos-rec', 'Direito Processual Penal', 'CPP, arts. 574 a 646 — recursos', 'Prazos dos recursos no CPP', '5 · 5 · 2 · 10 · 48H',
   [['5', 'Recurso em sentido estrito: 5 dias'], ['5', 'Apelação: 5 dias'], ['2', 'Embargos de declaração: 2 dias'], ['10', 'Embargos infringentes e de nulidade: 10 dias'], ['48h', 'Carta testemunhável: 48 horas']],
   'No CPP quase tudo é 5 dias; embargos de declaração são 2 (no CPC são 5).',
   'Lista de jurados (RESE do art. 581, XIV): 20 dias.', 'CPP, arts. 586, 593, 609, 619 e 640',
   [('LEI-CPP', '586', 'O recurso voluntário poderá ser interposto no prazo de cinco dias'), ('LEI-CPP', '586', 'o prazo será de vinte dias'),
    ('LEI-CPP', '593', 'Caberá apelação no prazo de 5 (cinco) dias'), ('LEI-CPP', '619', 'no prazo de dois dias contados da sua publicação'),
    ('LEI-CPP', '609', 'que poderão ser opostos dentro de 10 (dez) dias'), ('LEI-CPP', '640', 'nas quarenta e oito horas seguintes ao despacho que denegar o recurso')],
   ['prazo', 'recurso em sentido estrito', 'apelacao', 'embargos'])
bz('pp-quesitos', 'Direito Processual Penal', 'CPP, arts. 406 a 497 — procedimento do Júri', 'Ordem dos quesitos do Júri', 'MA-AU-AB-DI-QUA',
   [['MA', 'Materialidade do fato'], ['AU', 'Autoria ou participação'], ['AB', 'O jurado absolve o acusado?'], ['DI', 'Causa de DIminuição alegada pela defesa'], ['QUA', 'QUAlificadora ou causa de aumento']],
   'Mais de 3 “não” na materialidade ou na autoria encerram a votação e absolvem.',
   'Diminuição vem ANTES da qualificadora.', 'CPP, art. 483',
   [('LEI-CPP', '483', 'a materialidade do fato'), ('LEI-CPP', '483', 'a autoria ou participação'), ('LEI-CPP', '483', 'se o acusado deve ser absolvido'),
    ('LEI-CPP', '483', 'se existe causa de diminuição de pena alegada pela defesa'), ('LEI-CPP', '483', 'A resposta negativa, de mais de 3 (três) jurados')],
   ['quesito', 'juri'])
bz('pp-citacao', 'Direito Processual Penal', 'CPP, arts. 351 a 372 — citações e intimações', 'Réu não achado x réu escondido', 'SUMIU = EDITAL · ESCONDEU = HORA CERTA',
   [['E', 'Não encontrado: edital, prazo de 15 dias'], ['H', 'Se oculta: hora certa, certificada pelo oficial de justiça']],
   'Hora certa completa e réu ausente → defensor dativo.',
   '“Ocultou-se → edital” = ERRADO.', 'CPP, arts. 361 e 362',
   [('LEI-CPP', '361', 'Se o réu não for encontrado, será citado por edital, com o prazo de 15 (quinze) dias'), ('LEI-CPP', '362', 'Verificando que o réu se oculta para não ser citado'),
    ('LEI-CPP', '362', 'ser-lhe-á nomeado defensor dativo')],
   ['citacao', 'hora certa', 'edital'])
bz('pp-hc', 'Direito Processual Penal', 'CPP, arts. 647 a 667 — habeas corpus', 'Habeas corpus: quando não cabe', 'IR E VIR, MENOS PUNIÇÃO DISCIPLINAR',
   [['C', 'Cabe: violência ou coação ilegal, atual ou iminente, na liberdade de ir e vir'], ['N', 'Não cabe: punição disciplinar']],
   'HC protege só a locomoção, inclusive contra ameaça (preventivo).',
   'Enunciado com “punição disciplinar” → não cabe HC (pelo texto do art. 647).', 'CPP, art. 647',
   [('LEI-CPP', '647', 'na iminência de sofrer violência ou coação ilegal na sua liberdade de ir e vir, salvo nos casos de punição disciplinar')],
   ['habeas corpus'])
bz('pp-imp-susp', 'Direito Processual Penal', 'CPP, arts. 251 a 258 e 274 — juiz, Ministério Público, impedimentos e suspeições', 'Impedimento x suspeição do juiz', 'IMPEDIMENTO = FATO NO PROCESSO · SUSPEIÇÃO = ÂNIMO COM AS PARTES',
   [['I', 'Impedimento: ele ou parente atuou no processo, foi testemunha, julgou em outra instância ou é parte'], ['S', 'Suspeição: amigo íntimo, inimigo capital, aconselhou, credor ou devedor, sócio de sociedade interessada']],
   'Impedimento é objetivo (presença no processo); suspeição é a relação pessoal com as partes.',
   '“Aconselhou a parte” = suspeição; “funcionou como advogado no processo” = impedimento.', 'CPP, arts. 252 e 254',
   [('LEI-CPP', '252', 'ele próprio houver desempenhado qualquer dessas funções ou servido como testemunha'), ('LEI-CPP', '254', 'se for amigo íntimo ou inimigo capital de qualquer deles'),
    ('LEI-CPP', '254', 'se tiver aconselhado qualquer das partes')],
   ['impediment', 'suspei'])
bz('jecrim', 'Direito Processual Penal', 'Lei 9.099/1995, arts. 60 a 83, 88 e 89 — Juizado Especial Criminal', 'JECrim em números', '2 · 1 · 2 A 4',
   [['2', 'Menor potencial ofensivo: pena MÁXIMA até 2 anos (e contravenções)'], ['1', 'Suspensão do processo: pena MÍNIMA até 1 ano'], ['2-4', 'Período de prova: 2 a 4 anos']],
   'Menor potencial olha a máxima; suspensão condicional olha a mínima.',
   'Trocar máxima por mínima é a armadilha.', 'Lei 9.099, arts. 61 e 89',
   [('LEI-9099', '61', 'os crimes a que a lei comine pena máxima não superior a 2 (dois) anos'), ('LEI-9099', '89', 'Nos crimes em que a pena mínima cominada for igual ou inferior a um ano'),
    ('LEI-9099', '89', 'poderá propor a suspensão do processo, por dois a quatro anos')],
   ['menor potencial', 'suspensao condicional do processo', '9.099', 'juizado especial criminal'])
bz('je-principios', 'Direito Processual Civil', 'Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível', 'Critérios dos Juizados', 'O SIM E C',
   [['O', 'Oralidade'], ['S', 'Simplicidade'], ['I', 'Informalidade'], ['E', 'Economia processual'], ['C', 'Celeridade']],
   'São os mesmos 5 critérios no cível (art. 2º) e no criminal (art. 62).',
   'Publicidade e gratuidade não estão na lista.', 'Lei 9.099, arts. 2º e 62',
   [('LEI-9099', '2', 'oralidade, simplicidade, informalidade, economia processual e celeridade'), ('LEI-9099', '62', 'oralidade, simplicidade, informalidade, economia processual e celeridade')],
   ['criterios', 'principios do juizado', 'oralidade'])

# ---------------- Direito Processual Civil ----------------
bz('cpc-prazos', 'Direito Processual Civil', 'CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais', 'Prazos no CPC', '15 ÚTEIS · 5 NOS EMBARGOS',
   [['15', 'Recursos e respostas: 15 dias'], ['5', 'Embargos de declaração: 5 dias'], ['U', 'Só dias ÚTEIS, e só nos prazos processuais']],
   'No CPC conta só dia útil; no CPP e na Lei 10.261 conta dia corrido.',
   '“Embargos de declaração em 15 dias” = ERRADO (são 5).', 'CPC, arts. 219, 1.003, § 5º, e 1.023',
   [('LEI-CPC', '219', 'computar-se-ão somente os dias úteis'), ('LEI-CPC', '219', 'aplica-se somente aos prazos processuais'),
    ('LEI-CPC', '1.003', 'Excetuados os embargos de declaração, o prazo para interpor os recursos e para responder-lhes é de 15 (quinze) dias'), ('LEI-CPC', '1.023', 'Os embargos serão opostos, no prazo de 5 (cinco) dias'),
    ('LEI-SP10261', '323', 'Os prazos previstos neste Estatuto serão todos contados por dias corridos')],
   ['dias uteis', 'prazo', 'embargos de declaracao'])
bz('cpc-revelia', 'Direito Processual Civil', 'CPC, arts. 318 a 357 — petição inicial, contestação, revelia e saneamento', 'Revelia sem efeito', 'PLURI · INDI · INSTRU · INVERO',
   [['PLURI', 'Pluralidade de réus e algum contestou'], ['INDI', 'Direitos INDIsponíveis'], ['INSTRU', 'Falta INSTRUmento indispensável à prova do ato'], ['INVERO', 'Alegações INVEROssímeis ou contra a prova dos autos']],
   'Revel: presumem-se verdadeiros os FATOS alegados pelo autor, salvo nesses 4 casos.',
   'A presunção é dos fatos, não do direito.', 'CPC, arts. 344 e 345',
   [('LEI-CPC', '344', 'presumir-se-ão verdadeiras as alegações de fato formuladas pelo autor'), ('LEI-CPC', '345', 'havendo pluralidade de réus, algum deles contestar a ação'),
    ('LEI-CPC', '345', 'o litígio versar sobre direitos indisponíveis'), ('LEI-CPC', '345', 'as alegações de fato formuladas pelo autor forem inverossímeis')],
   ['revel'])
bz('cpc-urgencia', 'Direito Processual Civil', 'CPC, arts. 294 a 311 — tutela provisória', 'Tutela de urgência: requisitos', 'PROVÁVEL + PERIGO',
   [['P', 'Probabilidade do direito'], ['P', 'Perigo de dano ou risco ao resultado útil do processo']],
   'Antecipada não sai se houver perigo de irreversibilidade dos efeitos.',
   'Caução pode ser exigida, e dispensada para o hipossuficiente.', 'CPC, art. 300',
   [('LEI-CPC', '300', 'a probabilidade do direito e o perigo de dano ou o risco ao resultado útil do processo'), ('LEI-CPC', '300', 'não será concedida quando houver perigo de irreversibilidade dos efeitos da decisão')],
   ['tutela de urgencia', 'tutela provisoria', 'tutela antecipada'])
bz('cpc-imp-susp', 'Direito Processual Civil', 'CPC, arts. 144 a 155 — impedimento, suspeição e auxiliares da justiça', 'Suspeição no CPC: o juiz pode alegar', 'FORO ÍNTIMO SEM DIZER POR QUÊ',
   [['F', 'Suspeição por foro íntimo: sem declarar as razões'], ['I', 'Impedimento: atuou no processo, parente postulando, parte, sócio de PJ parte, herdeiro, empregador...']],
   'Suspeição: amigo íntimo ou inimigo da parte OU do advogado, presentes, aconselhou, credor ou devedor, interessado.',
   'No CPC, amizade com o ADVOGADO também gera suspeição.', 'CPC, arts. 144 e 145',
   [('LEI-CPC', '145', 'Poderá o juiz declarar-se suspeito por motivo de foro íntimo, sem necessidade de declarar suas razões'),
    ('LEI-CPC', '145', 'amigo íntimo ou inimigo de qualquer das partes ou de seus advogados')],
   ['suspei', 'impediment', 'foro intimo'])
bz('je-valores', 'Direito Processual Civil', 'Lei 12.153/2009 — Juizados Especiais da Fazenda Pública', 'Juizados em salários mínimos', '20 · 40 · 60',
   [['20', 'Até 20: a parte pode ir sem advogado (JEC)'], ['40', 'Até 40: teto do Juizado Especial Cível'], ['60', 'Até 60: Juizado da Fazenda Pública']],
   'Acima de 20 no JEC, o advogado é obrigatório.',
   'Juizado da Fazenda não julga mandado de segurança, desapropriação, improbidade nem execução fiscal.', 'Lei 9.099, arts. 3º e 9º; Lei 12.153, art. 2º',
   [('LEI-9099', '9', 'Nas causas de valor até vinte salários mínimos'), ('LEI-9099', '3', 'as causas cujo valor não exceda a quarenta vezes o salário mínimo'),
    ('LEI-12153', '2', 'até o valor de 60 (sessenta) salários mínimos'), ('LEI-12153', '2', 'as ações de mandado de segurança, de desapropriação')],
   ['salarios minimos', 'juizado especial civel', 'fazenda publica', '12.153'])

# ---------------- Direito Administrativo ----------------
bz('imp-tipos', 'Direito Administrativo', 'Lei 8.429/1992 (Improbidade) — atos de improbidade', 'Os 3 tipos de improbidade', 'E-L-P (9-10-11)',
   [['E', 'Art. 9: Enriquecimento ilícito'], ['L', 'Art. 10: Lesão ao erário'], ['P', 'Art. 11: Princípios (honestidade, imparcialidade, legalidade)']],
   'Desde 2021, os três exigem DOLO; não existe mais improbidade culposa.',
   '“Lesão ao erário por culpa” = ERRADO.', 'Lei 8.429, arts. 9º a 11',
   [('LEI-8429', '9', 'importando em enriquecimento ilícito auferir, mediante a prática de ato doloso'), ('LEI-8429', '10', 'que causa lesão ao erário qualquer ação ou omissão dolosa'),
    ('LEI-8429', '11', 'que atenta contra os princípios da administração pública a ação ou omissão dolosa que viole os deveres de honestidade, de imparcialidade e de legalidade')],
   ['improbidade'])
bz('imp-prescr', 'Direito Administrativo', 'Lei 8.429/1992 (Improbidade) — sanções, processo e prescrição', 'Prescrição da improbidade', '8 · METADE · 180 · 365',
   [['8', '8 anos do fato (ou do fim da permanência)'], ['4', 'Interrompeu: recomeça pela METADE (4 anos)'], ['180', 'Inquérito civil ou processo administrativo suspende por até 180 dias'], ['365', 'Inquérito civil: 365 dias, prorrogável uma vez']],
   'Ação de improbidade prescreve em 8 anos; interrompida, volta a correr com 4.',
   'Contagem é do FATO, não da ciência do fato.', 'Lei 8.429, art. 23',
   [('LEI-8429', '23', 'prescreve em 8 (oito) anos, contados a partir da ocorrência do fato'), ('LEI-8429', '23', 'pela metade do prazo previsto no caput'),
    ('LEI-8429', '23', 'suspende o curso do prazo prescricional por, no máximo, 180 (cento e oitenta) dias corridos'), ('LEI-8429', '23', 'concluído no prazo de 365 (trezentos e sessenta e cinco) dias corridos, prorrogável uma única vez')],
   ['prescri', 'improbidade'])
bz('sp-penas', 'Direito Administrativo', 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323', 'Penas da Lei 10.261', 'RE-SU-MU · DE-DE-CA',
   [['RE', 'Repreensão'], ['SU', 'Suspensão (até 90 dias)'], ['MU', 'Multa'], ['DE', 'Demissão'], ['DE', 'Demissão a bem do serviço público'], ['CA', 'Cassação de aposentadoria ou disponibilidade']],
   'São 6 penas; a suspensão não passa de 90 dias.',
   'Advertência NÃO é pena da Lei 10.261 (é da Lei 8.112).', 'Lei 10.261, arts. 251 e 254',
   [('LEI-SP10261', '251', 'repreensão'), ('LEI-SP10261', '251', 'demissão a bem do serviço público'), ('LEI-SP10261', '251', 'cassação de aposentadoria ou disponibilidade'),
    ('LEI-SP10261', '254', 'A pena de suspensão, que não excederá de 90 (noventa) dias')],
   ['penas disciplinares', 'penalidade', '10.261', 'repreensao'])
bz('sp-multa', 'Direito Administrativo', 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323', 'Suspensão vira multa', 'MEIO DIA DE SALÁRIO, TRABALHANDO',
   [['50', '50% por dia de vencimento ou remuneração'], ['T', 'Obrigado a permanecer em serviço']],
   'Quem aplica a suspensão pode convertê-la em multa de 50% por dia, e o servidor continua trabalhando.',
   '“Converte em multa e fica afastado” = ERRADO.', 'Lei 10.261, art. 254, § 2º',
   [('LEI-SP10261', '254', 'poderá converter essa penalidade em multa, na base de 50% (cinqüenta por cento) por dia de vencimento ou remuneração, sendo o funcionário, nesse caso, obrigado a permanecer em serviço')],
   ['multa', 'suspensao', 'conversao'])
bz('sp-posse', 'Direito Administrativo', 'Lei 10.261/1968 (Estatuto dos Funcionários Públicos Civis de SP), arts. 1º a 86', 'Posse e exercício na Lei 10.261', '30 + 30 · 30 + 30',
   [['P', 'Posse: 30 dias da publicação, + 30 a pedido; não tomou → ato sem efeito'], ['E', 'Exercício: 30 dias da posse, + 30; não entrou → exonerado']],
   'Perdeu a posse: o ato fica sem efeito. Perdeu o exercício: exoneração.',
   'Trocar “sem efeito” por “exonerado” é a pegadinha.', 'Lei 10.261, arts. 52 e 60',
   [('LEI-SP10261', '52', 'A posse deverá verificar-se no prazo de 30 (trinta) dias'), ('LEI-SP10261', '52', 'será tornado sem efeito o ato de provimento'),
    ('LEI-SP10261', '60', 'O exercício do cargo terá início dentro do prazo de 30 (trinta) dias'), ('LEI-SP10261', '60', 'O funcionário que não entrar em exercício dentro do prazo será exonerado')],
   ['posse', 'exercicio'])
bz('sp-reab', 'Direito Administrativo', 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323', 'Depois da pena', '5 LIMPA · 5 E 10 DE FORA',
   [['5', '5 anos sem nova infração: a pena não pesa mais, nem para reincidência'], ['5', 'Demissão: 5 anos sem nova investidura'], ['10', 'Demissão a bem do serviço público: 10 anos']],
   'A pena some da conta depois de 5 anos de exercício sem infração.',
   'Demissão simples = 5; a bem do serviço público = 10.', 'Lei 10.261, art. 307',
   [('LEI-SP10261', '307', 'Decorridos 5 (cinco) anos de efetivo exercício'), ('LEI-SP10261', '307', 'pelo prazo de 5 (cinco) e 10 (dez) anos, respectivamente')],
   ['reincid', 'nova investidura', 'demissao'])
bz('sp-pad', 'Direito Administrativo', 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323', 'Sindicância x processo administrativo', 'SINDI 3 E 60 · PAD 5',
   [['3', 'Sindicância: até 3 testemunhas por lado'], ['60', 'Sindicância: concluída em 60 dias'], ['5', 'Processo administrativo: até 5 testemunhas'], ['30', 'Apuração preliminar: 30 dias']],
   'Prazos da Lei 10.261 são em dias corridos.',
   'Alegações finais no processo: 7 dias; relatório: 10 dias.', 'Lei 10.261, arts. 265, 273, 283, 292 e 293',
   [('LEI-SP10261', '273', 'poderão arrolar até 3 (três) testemunhas'), ('LEI-SP10261', '273', 'a sindicância deverá estar concluída no prazo de 60 (sessenta) dias'),
    ('LEI-SP10261', '283', 'poderão arrolar até 5 (cinco) testemunhas'), ('LEI-SP10261', '265', 'A apuração preliminar deverá ser concluída no prazo de 30 (trinta) dias'),
    ('LEI-SP10261', '292', 'no prazo de 7 (sete) dias'), ('LEI-SP10261', '293', 'O relatório deverá ser apresentado no prazo de 10 (dez) dias')],
   ['sindicancia', 'processo administrativo', 'testemunhas'])


# ---------------- Legislação Interna do TJSP (texto nas fichas de lei seca) ----------------
LI = 'Legislação Interna do TJSP'
bz('tj-eproc-cs', LI, 'Resolução TJSP 963/2025 — sistema eproc', 'eproc: onde começa o cumprimento de sentença', 'NASCEU NO LEGADO, CUMPRE NO LEGADO',
   [['E', 'Processo do eproc: petição inicial autônoma, classe “Cumprimento de Sentença”'], ['L', 'Processo do legado: começa no legado, até o eproc ter a funcionalidade']],
   'Processo antigo fica no legado até o fim, com recursos e incidentes; petição intermediária vai no sistema em que o processo está.',
   'Caiu em 2025: cumprimento de processo do legado vai para o eproc = ERRADO.', 'Res. 963/2025, arts. 10 e 11',
   [('LEI-963', '10', 'será iniciado por petição inicial autônoma, observada a classe processual "Cumprimento de Sentença"'),
    ('LEI-963', '11', 'oriundo de processo que tramitou no sistema legado deverá ser iniciado nesse mesmo sistema'), ('LEI-963', '11', 'continuarão tramitando no sistema legado até o seu encerramento')],
   ['cumprimento de sentenca', 'sistema legado', 'eproc'])
bz('tj-eproc-queda', LI, 'Resolução TJSP 963/2025 — sistema eproc', 'eproc fora do ar: quando o prazo passa', '60 MIN DO MEIO-DIA ÀS 23 · QUALQUER QUEDA DEPOIS DAS 23',
   [['12h', 'Entre 12h e 23h: mais de 60 minutos, seguidos ou não'], ['23h01', 'Entre 23h01 e 0h: qualquer tempo'], ['0h01', 'Entre 0h01 e 11h59, feriado e fim de semana: não prorroga']],
   'Prorroga para o dia útil seguinte à volta do sistema; falha do equipamento do usuário não conta.',
   'Nas Normas (SAJ) a faixa é 6h às 23h; no eproc é 12h às 23h.', 'Res. 963/2025, art. 21',
   [('LEI-963', '21', 'for superior a 60 (sessenta) minutos, ininterruptos ou não, e ocorrer entre 12h00min e 23h00min'), ('LEI-963', '21', 'por qualquer período entre 23h01min e 00h00min'),
    ('LEI-963', '21', 'A indisponibilidade ocorrida entre 00h01min e 11h59min'), ('LEI-NS11', '1.205', 'se ocorrida entre as 6h00 e 23h00')],
   ['indisponibilidade', 'eproc fora do ar'])
bz('tj-saj-queda', LI, 'Normas da Corregedoria, Tomo I, Cap. XI, Seções I a VII', 'SAJ fora do ar (Normas): quando o prazo passa', '6 ÀS 23: + DE 60 MIN · 23 ÀS 24: QUALQUER',
   [['6h', 'Entre 6h e 23h: mais de 60 minutos, seguidos ou não'], ['23h', 'Entre 23h e 24h: qualquer tempo'], ['0h', 'Entre 0h e 6h, feriado e fim de semana: não prorroga'], ['3h', 'Severa: mais de 3 horas entre 9h e 19h de dia útil']],
   'Prorroga para o 1º dia útil seguinte à solução; prazo em horas: queda de mais de 60 min nas últimas 24 h ou nos 60 min finais.',
   'Faixa do eproc (12h–23h) trocada pela do SAJ (6h–23h) é a pegadinha.', 'Normas, arts. 1.205 e 1.205-A',
   [('LEI-NS11', '1.205', 'seja superior a 60 (sessenta) minutos, ininterruptos ou não, se ocorrida entre as 6h00 e 23h00'), ('LEI-NS11', '1.205', 'ocorra entre as 23h e 24h'),
    ('LEI-NS11', '1.205', 'As indisponibilidades ocorridas entre a 0h00 e às 6h00'), ('LEI-NS11', '1.205-A', 'superior a 3 (três) horas, ininterruptas ou não, no período entre 9h00 e 19h00, em dias úteis')],
   ['indisponibilidade severa', 'indisponibilidade do sistema'])
bz('tj-prazo-eletr', LI, 'Normas da Corregedoria, Tomo I, Cap. XI, Seções I a VII', 'Petição eletrônica no prazo', 'ATÉ MEIA-NOITE DE BRASÍLIA',
   [['24', 'Tempestiva até as 24h do último dia, hora de Brasília'], ['U', 'Vence em dia sem expediente: vai até as 24h do 1º dia útil seguinte'], ['R', 'Vale o dia e a hora do RECEBIMENTO no sistema']],
   'Petição enviada em dia sem expediente conta como protocolada no 1º dia útil seguinte.',
   '“Até o fim do expediente forense” = ERRADO para o processo eletrônico.', 'Normas, art. 1.198',
   [('LEI-NS11', '1.198', 'quando recebida até as 24 (vinte e quatro horas) do último dia do prazo, considerada a hora oficial de Brasília'),
    ('LEI-NS11', '1.198', 'consideram-se realizados no dia e na hora de seu recebimento'), ('LEI-NS11', '1.198', 'As petições recebidas em dias sem expediente forense serão consideradas protocoladas no primeiro dia útil seguinte')],
   ['tempestiv', 'hora oficial de brasilia'])
bz('tj-tele-quem', LI, 'Resolução TJSP 850/2021 — teletrabalho', 'Teletrabalho: quem NÃO pode', 'SAÚDE · PUNIDO 2 · DESLIGADO 6 · REMOVIDO 6 · SEM CONCEITO · 1º ANO',
   [['S', 'Contraindicação de saúde com laudo'], ['2', 'Penalidade disciplinar nos 2 anos anteriores'], ['6', 'Desligado do teletrabalho nos últimos 6 meses'], ['6', 'Removido nos últimos 6 meses'], ['C', 'Sem conceito positivo na última avaliação'], ['1', 'No 1º ano do estágio probatório']],
   'São 6 vedações; o estágio probatório só impede no 1º ano.',
   'Estágio probatório só impede no 1º ano: no 2º e no 3º, pode.', 'Res. 850/2021, art. 11',
   [('LEI-850', '11', 'tenham sofrido penalidade disciplinar nos 2 (dois) anos anteriores'), ('LEI-850', '11', 'tenham sido desligados(as) do teletrabalho nos últimos 6 (seis) meses'),
    ('LEI-850', '11', 'tenham sido relotados(as) pelo processo de remoção, nos últimos 6 (seis) meses'), ('LEI-850', '11', 'estejam no primeiro ano do estágio probatório'),
    ('LEI-850', '11', 'não tenham alcançado conceito positivo na avaliação de desempenho mais recente')],
   ['teletrabalho', 'estagio probatorio'])
bz('tj-tele-limite', LI, 'Resolução TJSP 850/2021 — teletrabalho', 'Teletrabalho: quantos podem', '1º GRAU 50 · CÚPULA 70 · GABINETE O JUIZ DECIDE',
   [['50', 'Unidades de 1º grau (fora gabinetes): até 50%'], ['70', 'Unidades ligadas à Presidência, Vice, Corregedoria e Presidências de Seção: até 70%'], ['G', 'Gabinetes: o juiz ou o desembargador define'], ['↑', 'Fração arredonda para CIMA']],
   'Só atividade de processamento digital; mesmos direitos, com auxílio-alimentação e sem auxílio-transporte.',
   '“Arredonda para baixo” ou “inclui auxílio-transporte” = ERRADO.', 'Res. 850/2021, arts. 8º e 9º',
   [('LEI-850', '9', 'poderá ser de até 70% (setenta por cento) do quadro'), ('LEI-850', '9', 'será de até 50% (cinquenta por cento) do quadro'),
    ('LEI-850', '9', 'arredondadas as frações para o primeiro número inteiro imediatamente superior'), ('LEI-850', '9', 'será definido pelo(a) Juiz(a) ou Desembargador(a)'),
    ('LEI-850', '8', 'incluído o auxílio-alimentação e excluído o auxílio-transporte'), ('LEI-850', '9', 'exclusivamente, relativas a processamentos digitais')],
   ['teletrabalho', 'auxilio transporte'])
bz('tj-carreira', LI, 'LC 1.111/2010 — plano de cargos e carreiras do TJSP', 'Carreira no TJ-SP', 'PRO-PRO-A · 36 MESES',
   [['PRO', 'Progressão: grau seguinte, mesma referência e nível'], ['PRO', 'Promoção: nível e grau seguintes, mesma referência'], ['A', 'Acesso: efetivo vai para cargo em comissão de chefia'], ['36', 'Estágio probatório: 36 meses (assiduidade, pontualidade, aptidão, capacidade, eficiência)']],
   'Os três institutos da carreira são Progressão, Promoção e Acesso.',
   'Adicional por tempo de serviço: 5% por quinquênio, mais a sexta-parte.', 'LC 1.111/2010, arts. 7º, 11 e 12',
   [('LEI-1111', '12', 'dar-se-á por meio dos institutos da Progressão, Promoção e do Acesso'), ('LEI-1111', '11', 'durante o período de 36 (trinta e seis) meses, a Estágio Probatório'),
    ('LEI-1111', '11', 'a assiduidade, pontualidade, aptidão, capacidade e eficiência'), ('LEI-1111', '7', 'na base de 5% (cinco por cento) por quinquênio')],
   ['progressao', 'promocao', 'acesso', 'estagio probatorio', '1 111'])
bz('tj-correicao', LI, 'Normas da Corregedoria, Tomo I, Cap. II, Seção I (subseções I e II)', 'Correições', 'ORDINÁRIA 1×/ANO, DEZEMBRO, EDITAL 15 · EXTRA SEM AVISO · PRESÍDIO 1×/MÊS',
   [['O', 'Ordinária: 1 vez por ano, de preferência em dezembro; edital com 15 dias e aviso à OAB'], ['E', 'Extraordinária: a qualquer momento, sem prévio anúncio'], ['V', 'Visita correcional: verifica um ponto específico'], ['P', 'Presídios: visita 1 vez por mês']],
   'Atas à CGJ: ordinária em até 60 dias; extraordinária ou visita em até 15 dias.',
   'Distrito policial está dispensado da correição ordinária anual.', 'Normas, arts. 6º, 8º e 13',
   [('LEI-NS2', '8', 'uma vez por ano, de preferência no mês de dezembro'), ('LEI-NS2', '8', 'com pelo menos quinze dias de antecedência'), ('LEI-NS2', '6', 'realizada a qualquer momento e sem prévio anúncio'),
    ('LEI-NS2', '13', 'serão visitados uma vez por mês'), ('LEI-NS2', '6', 'correição ordinária – até 60 (sessenta) dias após realizada'), ('LEI-NS2', '6', 'correição extraordinária ou visita correcional – até 15 (quinze) dias após realizada'),
    ('LEI-NS2', '8', 'É dispensada a correição ordinária anual estabelecida no caput para os distritos policiais')],
   ['correicao', 'visita correcional', 'corregedor permanente'])
bz('tj-disciplina', LI, 'Normas da Corregedoria, Tomo I, Cap. II, Seção I (subseções I e II)', 'Qual procedimento disciplinar (Normas)', 'AUTOR? APURA · LEVE? SINDICA · GRAVE? PROCESSO',
   [['A', 'Apuração preliminar: infração não caracterizada ou autoria indefinida'], ['S', 'Sindicância: repreensão, suspensão ou multa'], ['P', 'Processo administrativo: demissão, dispensa ou cassação de aposentadoria']],
   'Instaurados por Portaria, sem registro em livro, em formato digital.',
   'Pena de suspensão → sindicância, não processo administrativo.', 'Normas, art. 15',
   [('LEI-NS2', '15', 'quando a infração não estiver suficientemente caracterizada ou definida a autoria'), ('LEI-NS2', '15', 'possa determinar as penas de repreensão, suspensão ou multa'),
    ('LEI-NS2', '15', 'possa determinar as penas de demissão ou dispensa'), ('LEI-NS2', '15', 'serão instaurados por Portaria, dispensado o registro em livro')],
   ['apuracao preliminar', 'sindicancia', 'procedimento disciplinar'])
bz('tj-cartorio', LI, 'Normas da Corregedoria, Tomo I, Cap. III, Seções VIII (subseções I a III) a XIX', 'Prazos do cartório', '24H AUTUA · 1 DIA CONCLUI · 5 DIAS O RESTO',
   [['24h', 'Autuação da inicial ou da denúncia'], ['1', 'Conclusão dos autos: 1 dia'], ['5', 'Atos processuais: 5 dias'], ['5', 'Certidões: 5 dias do pedido']],
   'Autua em 24 horas, conclui em 1 dia, cumpre os atos e expede certidão em 5 dias.',
   'Certidão de processo em segredo: depende de despacho do juiz, salvo pedido da parte ou do procurador habilitado.', 'Normas, arts. 87, 97 e 104',
   [('LEI-NS3B', '87', 'em 24 (vinte e quatro) horas, a autuação'), ('LEI-NS3B', '97', 'conclusão dos autos no prazo de 1 (um) dia e executados os atos processuais no prazo de 5 (cinco) dias'),
    ('LEI-NS3B', '104', 'As certidões serão expedidas no prazo de 5 (cinco) dias'), ('LEI-NS3B', '104', 'dependerá de despacho do juiz competente, exceto se requerida por parte ou procurador regularmente habilitado')],
   ['autuacao', 'conclusao dos autos', 'certidao', 'certidoes'])
bz('tj-recesso', LI, 'Regimento Interno do TJSP', 'Recesso do fim do ano (Regimento)', '20/12 A 20/01 PARA · PLANTÃO ATÉ 6/01',
   [['20', 'De 20/12 a 20/01: prazos suspensos, sem audiências nem sessões'], ['6', 'Até 6 de janeiro: só plantão'], ['9-17', 'Sessões: dias úteis, das 9h às 17h']],
   'O período vai de 20 de dezembro a 20 de janeiro, inclusive.',
   'Órgão Especial: 25 desembargadores, com Presidente, Vice e Corregedor como membros natos.', 'Regimento, arts. 8º e 116',
   [('LEI-RI', '116', 'No período de 20 de dezembro a 20 de janeiro, inclusive, suspenso o curso dos prazos processuais'), ('LEI-RI', '116', 'até o dia 6 de janeiro, pelo sistema de plantões judiciários'),
    ('LEI-RI', '116', 'entre nove e dezessete horas dos dias úteis'), ('LEI-RI', '8', 'constituído por vinte e cinco desembargadores')],
   ['recesso', 'orgao especial', 'sessoes'])

# ---------------- Língua Portuguesa (norma-padrão) ----------------
bz('pt-crase', 'Língua Portuguesa', 'Crase', 'Crase antes de nome de lugar', 'VOU A, VOLTO DA: CRASE HÁ · VOU A, VOLTO DE: CRASE PRA QUÊ?',
   [['DA', 'Volto DA Bahia → vou À Bahia'], ['DE', 'Volto DE Roma → vou A Roma']],
   'Troque “ir a” por “voltar de”: se aparecer “da”, há crase.',
   'Lugar com adjetivo leva artigo: “vou à Roma antiga”.', 'Norma-padrão (crase)', [], ['crase'])
bz('pt-crase-masc', 'Língua Portuguesa', 'Crase', 'Crase: o teste do masculino', 'TROCA POR “AO”',
   [['AO', 'Se no masculino vira “ao”, há crase: “ao diretor” → “à diretora”'], ['A', 'Se fica “a”, não há: “a pé”, “a cavalo”, “a partir”']],
   'Crase = preposição a + artigo a; antes de verbo e de masculino, não há.',
   '“Às vezes”, “à noite”, “à medida que” são locuções femininas: têm crase.', 'Norma-padrão (crase)', [], ['crase'])
bz('pt-proclise', 'Língua Portuguesa', 'Colocação pronominal', 'Próclise obrigatória', 'NÃO · QUE · QUEM · ONDE · ADVÉRBIO PUXAM',
   [['N', 'Negação: não, nunca, jamais'], ['Q', 'Pronomes relativos e conjunções subordinativas: que, quem, onde, quando'], ['A', 'Advérbio sem vírgula'], ['I', 'Indefinidos: tudo, ninguém, alguém']],
   'Palavra atrativa antes do verbo puxa o pronome para antes.',
   'Com vírgula depois do advérbio, a atração some: “Aqui, faz-se”.', 'Norma-padrão (colocação)', [], ['proclise', 'colocacao pronominal', 'enclise', 'mesoclise'])
bz('pt-virgula', 'Língua Portuguesa', 'Pontuação', 'Vírgula proibida', 'S ↛ V ↛ C',
   [['S', 'Não separe o sujeito do verbo'], ['V', 'Não separe o verbo do complemento']],
   'Sujeito longo continua sem vírgula antes do verbo.',
   'Duas vírgulas isolando um termo entre sujeito e verbo podem; uma só, não.', 'Norma-padrão (pontuação)', [], ['virgula', 'pontuacao'])
bz('pt-adj', 'Língua Portuguesa', 'Pontuação', 'Que com vírgula x sem vírgula', 'COM VÍRGULA = TODOS · SEM = SÓ ALGUNS',
   [['E', 'Explicativa (entre vírgulas): fala do grupo inteiro'], ['R', 'Restritiva (sem vírgula): separa só uma parte']],
   'Pôr ou tirar a vírgula antes do “que” muda o sentido.',
   '“Os servidores, que faltaram, foram punidos” = todos faltaram.', 'Norma-padrão (pontuação)', [], ['oracao adjetiva', 'explicativa', 'restritiva'])
bz('pt-concessiva', 'Língua Portuguesa', 'Relações entre ideias e recursos de coesão', 'Conectivo concessivo', 'EMBORA = APESAR DE = AINDA QUE = MESMO QUE',
   [['C', 'Concessão: o fato não impede o resto'], ['S', 'Pede verbo no subjuntivo: “embora ESTEJA”']],
   'Concessivo admite o obstáculo e mantém a conclusão.',
   'Troca segura de “mas” é por “embora” só invertendo a ordem das orações.', 'Norma-padrão (coesão)', [], ['concessiv', 'conectivo', 'coesao'])
bz('pt-porques', 'Língua Portuguesa', 'Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)', 'Os porquês', 'PERGUNTA SEPARA · FIM ACENTUA · RESPOSTA JUNTA · ARTIGO SUBSTANTIVA',
   [['?', 'Por que (pergunta ou “pelo qual”)'], ['.', 'Por quê (no fim da frase)'], ['!', 'Porque (explicação, resposta)'], ['O', 'O porquê (substantivo: o motivo)']],
   'Dá para trocar por “pelo qual”? Separado.',
   'Antes de ponto, o “quê” ganha acento.', 'Norma-padrão (ortografia)', [], ['porque', 'por que'])

# ---------------- Raciocínio Lógico ----------------
bz('rl-neg-se', 'Raciocínio Lógico', 'Estruturas lógicas: proposições, conectivos, negação e equivalência', 'Negar o “se… então”', 'MA NÉ',
   [['MA', 'MAntém a 1ª'], ['E', 'troca por E'], ['NÉ', 'NEga a 2ª']],
   '~(A → B) ≡ A e ~B. A negação de condicional NUNCA é outro condicional.',
   'Alternativa com “se… então” quando se pede a negação = ERRADA.', 'Tabela-verdade', [], ['negacao', 'condicional', 'se... entao'])
bz('rl-eq-se', 'Raciocínio Lógico', 'Estruturas lógicas: proposições, conectivos, negação e equivalência', 'Equivalentes do “se… então”', 'VOLTA NEGANDO · NEYMAR',
   [['C', 'Contrapositiva: inverte e nega as duas (~B → ~A)'], ['NE', 'NEga a 1ª'], ['Y', 'troca por OU (Y)'], ['MAR', 'MAntém a 2ª (~A ou B)']],
   'A → B ≡ ~B → ~A ≡ ~A ou B.',
   'Só inverter (B → A) ou só negar (~A → ~B) NÃO equivale.', 'Tabela-verdade', [], ['equivalen', 'contrapositiva', 'disjuncao'])
bz('rl-morgan', 'Raciocínio Lógico', 'Estruturas lógicas: proposições, conectivos, negação e equivalência', 'Negar “e” e “ou”', 'NEGA TUDO E TROCA O CONECTIVO',
   [['E', '~(A e B) ≡ ~A ou ~B'], ['OU', '~(A ou B) ≡ ~A e ~B']],
   'De Morgan: nega as duas partes e troca e ↔ ou.',
   'Negar só uma parte ou manter o conectivo = ERRADO.', 'Tabela-verdade', [], ['morgan', 'negacao'])
bz('rl-quant', 'Raciocínio Lógico', 'Lógica de argumentação', 'Negar “todo” e “nenhum”', 'TODO → ALGUM NÃO · NENHUM → ALGUM',
   [['T', 'Não é verdade que todo A é B ≡ algum A não é B'], ['N', 'Não é verdade que nenhum A é B ≡ algum A é B']],
   'A negação de “todo” não é “nenhum”.',
   '“Pelo menos um”, “existe” e “algum” são o mesmo quantificador.', 'Lógica de quantificadores', [], ['quantificador', 'todo', 'nenhum', 'categorica'])

# ---------------- Informática ----------------
bz('if-cifrao', 'Informática', 'Excel: células, fórmulas e funções', 'O $ no Excel', 'O $ TRAVA O QUE VEM DEPOIS',
   [['$A', '$A1: trava a coluna A'], ['A$', 'A$1: trava a linha 1'], ['$$', '$A$1: trava as duas']],
   'Copiar a fórmula muda só o que não tem $ antes.',
   'Fórmula copiada para a direita muda a COLUNA; para baixo, a LINHA.', 'Excel (Microsoft)', [], ['referencia', 'absoluta', 'relativa', 'cifrao', 'excel'])
bz('if-cco', 'Informática', 'Correio eletrônico e internet (URL, links, busca e impressão)', 'Para, Cc e Cco', 'Cco = CÓPIA OCULTA',
   [['P', 'Para: destinatário principal'], ['C', 'Cc: cópia, todos veem'], ['O', 'Cco: cópia oculta, ninguém vê esse endereço']],
   'Quem está em Cco recebe, mas os outros não sabem.',
   'Quem está em Cco não vê os outros em Cco.', 'Correio eletrônico', [], ['cco', 'copia oculta', 'e-mail', 'correio'])
bz('if-busca', 'Informática', 'Correio eletrônico e internet (URL, links, busca e impressão)', 'Operadores de busca', 'ASPAS EXATA · MENOS TIRA · SITE: RESTRINGE',
   [['“”', 'Aspas: expressão exata, na ordem'], ['-', 'Menos colado: exclui a palavra ou o site'], ['S', 'site: só aquele domínio'], ['F', 'filetype: só aquele tipo de arquivo']],
   'O sinal de menos vem colado ao termo: -site:exemplo.com.',
   'Espaço entre o menos e a palavra desfaz a exclusão.', 'Busca na internet', [], ['busca', 'google', 'pesquisa'])
bz('if-win', 'Informática', 'Windows 10 ou superior: pastas, arquivos, atalhos, área de transferência', 'Atalhos do Windows', 'E · D · L · V',
   [['E', 'Win + E: Explorador de Arquivos'], ['D', 'Win + D: mostrar a área de trabalho'], ['L', 'Win + L: bloquear (Lock)'], ['V', 'Win + V: histórico da área de transferência']],
   'Win + letra: E de Explorer, D de Desktop, L de Lock, V do colar.',
   'Ctrl + Shift + Esc abre o Gerenciador de Tarefas direto.', 'Windows (Microsoft)', [], ['atalho', 'windows', 'teclado'])

# ---------------- Matemática ----------------
bz('mt-juros', 'Matemática', 'Porcentagem e juros simples', 'Juros simples', 'J = C · i · t (“JuCIT”)',
   [['C', 'Capital'], ['i', 'taxa (na mesma unidade do tempo)'], ['t', 'tempo']],
   'Montante = capital + juros; a taxa e o tempo têm de estar na mesma unidade.',
   'Taxa ao mês com tempo em anos: converta antes de multiplicar.', 'Matemática', [], ['juros'])
bz('mt-pct', 'Matemática', 'Porcentagem e juros simples', 'Aumentos e descontos seguidos', 'MULTIPLICA, NÃO SOMA',
   [['A', 'Aumento de 20%: × 1,20'], ['D', 'Desconto de 20%: × 0,80'], ['S', 'Seguidos: multiplica os fatores']],
   '+20% e depois −20% = × 0,96: perde 4%, não volta ao começo.',
   '“Aumentou 10% e depois 10%” = 21%, não 20%.', 'Matemática', [], ['porcent', 'percentu', 'aumento', 'desconto'])


# ---------------- 2ª leva (22/12/2026, 73ª rodada) ----------------
bz('cf-inafianc', 'Direito Constitucional', 'CF, art. 5º — direitos e deveres individuais e coletivos', 'Inafiançáveis e imprescritíveis', 'RAÇÃO NÃO PRESCREVE · 3TH SEM GRAÇA',
   [['RA', 'RAcismo: inafiançável e imprescritível'], ['AÇÃO', 'AÇÃO de grupos armados contra a ordem constitucional: inafiançável e imprescritível'], ['3T', 'Tortura, Tráfico, Terrorismo: inafiançáveis, sem graça nem anistia'], ['H', 'Hediondos: inafiançáveis, sem graça nem anistia']],
   'Só racismo e ação de grupos armados são imprescritíveis; 3TH prescrevem, mas não têm fiança, graça nem anistia.',
   '“Tortura é imprescritível” = ERRADO.', 'CF, art. 5º, XLII a XLIV',
   [('LEI-CF', '5', 'a prática do racismo constitui crime inafiançável e imprescritível'), ('LEI-CF', '5', 'constitui crime inafiançável e imprescritível a ação de grupos armados'),
    ('LEI-CF', '5', 'crimes inafiançáveis e insuscetíveis de graça ou anistia a prática da tortura , o tráfico ilícito de entorpecentes e drogas afins, o terrorismo e os definidos como crimes hediondos')])
bz('cf-penas', 'Direito Constitucional', 'CF, art. 5º — direitos e deveres individuais e coletivos', 'Penas proibidas', 'MOR-PER-TRA-BA-CRU',
   [['MOR', 'Morte, salvo guerra declarada'], ['PER', 'Caráter perpétuo'], ['TRA', 'Trabalhos forçados'], ['BA', 'Banimento'], ['CRU', 'Cruéis']],
   'A única exceção é a pena de morte em guerra declarada.',
   '“Prisão perpétua em guerra” = ERRADO: a exceção da guerra é só para a morte.', 'CF, art. 5º, XLVII',
   [('LEI-CF', '5', 'de morte, salvo em caso de guerra declarada'), ('LEI-CF', '5', 'de caráter perpétuo'), ('LEI-CF', '5', 'de trabalhos forçados'), ('LEI-CF', '5', 'de banimento')])
bz('cf-extradicao', 'Direito Constitucional', 'CF, arts. 12 e 13 — nacionalidade', 'Extradição de brasileiro', 'NATO NUNCA · NATURALIZADO: CRIME ANTES OU DROGA',
   [['N', 'Nato: nunca é extraditado'], ['A', 'Naturalizado: crime comum praticado ANTES da naturalização'], ['D', 'Naturalizado: tráfico de drogas, a qualquer tempo']],
   'Estrangeiro por crime político ou de opinião também não é extraditado.',
   '“Naturalizado por crime comum depois da naturalização” = ERRADO.', 'CF, art. 5º, LI',
   [('LEI-CF', '5', 'nenhum brasileiro será extraditado, salvo o naturalizado, em caso de crime comum, praticado antes da naturalização, ou de comprovado envolvimento em tráfico ilícito de entorpecentes')])
bz('cf-concurso', 'Direito Constitucional', 'CF, arts. 37 e 38 — administração pública', 'Concurso público: validade', 'ATÉ 2 + 2 UMA VEZ',
   [['2', 'Validade de até 2 anos'], ['+', 'Prorrogável UMA vez, por igual período'], ['P', 'Aprovado tem prioridade sobre novos concursados no prazo do edital']],
   '“Até 2 anos” é o teto: o edital pode fixar menos, e a prorrogação repete o mesmo prazo.',
   '“Prorrogável por mais 2 anos, independentemente do prazo inicial” = ERRADO.', 'CF, art. 37, III e IV',
   [('LEI-CF', '37', 'o prazo de validade do concurso público será de até dois anos, prorrogável uma vez, por igual período'), ('LEI-CF', '37', 'será convocado com prioridade sobre novos concursados')])
bz('cf-confianca', 'Direito Constitucional', 'CF, arts. 37 e 38 — administração pública', 'Função de confiança x cargo em comissão', 'FUNÇÃO SÓ EFETIVO · COMISSÃO QUALQUER UM (COM MÍNIMO DE CARREIRA)',
   [['F', 'Função de confiança: exclusivamente servidor de cargo efetivo'], ['C', 'Cargo em comissão: livre, com percentual mínimo de servidores de carreira'], ['DCA', 'Os dois: só Direção, Chefia e Assessoramento']],
   'Ambos servem só para direção, chefia e assessoramento.',
   '“Cargo em comissão só por efetivo” = ERRADO (isso é a função de confiança).', 'CF, art. 37, V',
   [('LEI-CF', '37', 'as funções de confiança, exercidas exclusivamente por servidores ocupantes de cargo efetivo'), ('LEI-CF', '37', 'destinam-se apenas às atribuições de direção, chefia e assessoramento')])
bz('cf-compulsoria', 'Direito Constitucional', 'CF, arts. 39 a 41 — servidores públicos', 'Aposentadoria compulsória', '70, OU 75 COM LEI COMPLEMENTAR',
   [['70', '70 anos'], ['75', '75 anos, na forma de lei complementar'], ['P', 'Proventos proporcionais ao tempo de contribuição']],
   'Compulsória: 70 ou 75 anos (lei complementar), com proventos proporcionais.',
   'Voluntária na União: 62 (mulher) e 65 (homem); professor, 5 anos a menos.', 'CF, art. 40, § 1º, II e III',
   [('LEI-CF', '40', 'compulsoriamente, com proventos proporcionais ao tempo de contribuição, aos 70 (setenta) anos de idade, ou aos 75 (setenta e cinco) anos de idade, na forma de lei complementar'),
    ('LEI-CF', '40', 'aos 62 (sessenta e dois) anos de idade, se mulher, e aos 65 (sessenta e cinco) anos de idade, se homem')])
bz('pp-juri-fase1', 'Direito Processual Penal', 'CPP, arts. 406 a 497 — procedimento do Júri', 'Fim da 1ª fase do Júri', 'PIAD',
   [['P', 'Pronúncia: materialidade + indícios de autoria → vai a júri (cabe RESE)'], ['I', 'Impronúncia: faltam provas → arquiva; prova nova reabre (cabe apelação)'], ['A', 'Absolvição sumária: provada a inocência, ou não é crime (cabe apelação)'], ['D', 'Desclassificação: não é crime doloso contra a vida → outro juiz']],
   'Impronúncia e absolvição sumária: apelação. Pronúncia: recurso em sentido estrito.',
   '“Contra a pronúncia cabe apelação” = ERRADO.', 'CPP, arts. 413 a 416, 419 e 581, IV',
   [('LEI-CPP', '413', 'pronunciará o acusado, se convencido da materialidade do fato e da existência de indícios suficientes de autoria'), ('LEI-CPP', '414', 'poderá ser formulada nova denúncia ou queixa se houver prova nova'),
    ('LEI-CPP', '416', 'Contra a sentença de impronúncia ou de absolvição sumária caberá apelação'), ('LEI-CPP', '581', 'que pronunciar o réu'), ('LEI-CPP', '415', 'provada a inexistência do fato')])
bz('cpc-evidencia', 'Direito Processual Civil', 'CPC, arts. 294 a 311 — tutela provisória', 'Tutela da evidência', 'SEM PERIGO: ABUSO · TESE · DEPÓSITO · DOCUMENTO',
   [['A', 'Abuso do direito de defesa ou propósito protelatório'], ['T', 'Prova só documental + tese de repetitivos ou súmula vinculante'], ['D', 'Depósito: pedido reipersecutório com prova do contrato'], ['P', 'Prova documental do autor sem dúvida razoável do réu']],
   'Evidência dispensa perigo de dano; liminar só nos casos da tese e do depósito.',
   '“Tutela da evidência exige perigo de dano” = ERRADO.', 'CPC, art. 311',
   [('LEI-CPC', '311', 'independentemente da demonstração de perigo de dano ou de risco ao resultado útil do processo'), ('LEI-CPC', '311', 'Nas hipóteses dos incisos II e III, o juiz poderá decidir liminarmente')])
bz('je-partes', 'Direito Processual Civil', 'Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível', 'Quem NÃO pode ser parte no JEC', 'IN-PRE-PJ-EPU-MA-INS',
   [['IN', 'Incapaz'], ['PRE', 'Preso'], ['PJ', 'Pessoa jurídica de direito público'], ['EPU', 'Empresa pública da União'], ['MA', 'Massa falida'], ['INS', 'Insolvente civil']],
   'Esses seis não podem ser parte no Juizado Especial Cível.',
   'Causa alimentar, falimentar, fiscal e da Fazenda também ficam fora da competência.', 'Lei 9.099, arts. 3º, § 2º, e 8º',
   [('LEI-9099', '8', 'o incapaz, o preso, as pessoas jurídicas de direito público, as empresas públicas da União, a massa falida e o insolvente civil'),
    ('LEI-9099', '3', 'as causas de natureza alimentar, falimentar, fiscal e de interesse da Fazenda Pública')])
bz('imp-sancoes', 'Direito Administrativo', 'Lei 8.429/1992 (Improbidade) — sanções, processo e prescrição', 'Improbidade: suspensão de direitos políticos e proibição de contratar', '14 · 12 · PRINCÍPIOS SEM SUSPENSÃO',
   [['14', 'Enriquecimento (art. 9º): até 14 anos'], ['12', 'Lesão ao erário (art. 10): até 12 anos'], ['P', 'Princípios (art. 11): só multa de até 24 vezes a remuneração e proibição de contratar até 4 anos']],
   'Art. 11 não tem perda da função nem suspensão dos direitos políticos.',
   'Multa: enriquecimento = valor do acréscimo; erário = valor do dano; princípios = até 24 remunerações.', 'Lei 8.429, art. 12',
   [('LEI-8429', '12', 'suspensão dos direitos políticos até 14 (catorze) anos'), ('LEI-8429', '12', 'suspensão dos direitos políticos até 12 (doze) anos'),
    ('LEI-8429', '12', 'pagamento de multa civil de até 24 (vinte e quatro) vezes o valor da remuneração percebida pelo agente'), ('LEI-8429', '12', 'pelo prazo não superior a 4 (quatro) anos')])
bz('sp-acumula', 'Direito Administrativo', 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323', 'Acumulação na Lei 10.261', 'JUIZ+PROF · PROF+PROF · PROF+TEC · MED+MED',
   [['J', 'Juiz + professor'], ['P', 'Dois cargos de professor'], ['T', 'Professor + técnico ou científico'], ['M', 'Dois cargos privativos de médico'], ['BF', 'Boa-fé: fica no cargo mais antigo; má-fé: demitido de todos e 5 anos inabilitado']],
   'A lei paulista exige correlação de matérias e compatibilidade de horários.',
   'Prova literal da Lei 10.261 ≠ CF: “médico” aqui, “profissionais de saúde” na CF.', 'Lei 10.261, arts. 171 e 174',
   [('LEI-SP10261', '171', 'a de um juiz e um cargo de professor'), ('LEI-SP10261', '171', 'a de dois cargos privativos de médico'), ('LEI-SP10261', '171', 'quando haja correlação de matérias e compatibilidade de horários'),
    ('LEI-SP10261', '174', 'Provada a boa-fé, o funcionário será mantido no cargo ou função que exercer há mais tempo'), ('LEI-SP10261', '174', 'inabilitado pelo prazo de 5 (cinco) anos')])
bz('sp-deveres', 'Direito Administrativo', 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323', 'Dever x proibição (Lei 10.261)', 'DEVE: CUMPRIR E REPRESENTAR · PROIBIDO: TRATAR DO PARTICULAR NA REPARTIÇÃO',
   [['D', 'Dever: cumprir ordens, representando se forem manifestamente ilegais'], ['D', 'Dever: residir no local do cargo (ou onde autorizado)'], ['P', 'Proibido: tratar de interesses particulares na repartição'], ['P', 'Proibido: comércio entre colegas e listas de donativos']],
   'Ordem manifestamente ilegal: cumprir não é dever; o dever é representar.',
   'Denúncia à ouvidoria conta como representar.', 'Lei 10.261, arts. 241 e 242',
   [('LEI-SP10261', '241', 'cumprir as ordens superiores, representando quando forem manifestamente ilegais'), ('LEI-SP10261', '241', 'residir no local onde exerce o cargo ou, onde autorizado'),
    ('LEI-SP10261', '242', 'tratar de interesses particulares na repartição'), ('LEI-SP10261', '242', 'exercer comércio entre os companheiros de serviço, promover ou subscrever listas de donativos')])
bz('pt-regencia', 'Língua Portuguesa', 'Regência verbal e nominal', 'Verbos que mudam de sentido com a preposição', 'ASSISTIR A · VISAR A · ASPIRAR A = OBJETIVO',
   [['ASS', 'Assistir A (ver) · assistir O (ajudar)'], ['VIS', 'Visar A (pretender) · visar O (mirar, dar visto)'], ['ASP', 'Aspirar A (desejar) · aspirar O (inalar)']],
   'Com “a”, o verbo indica objetivo ou ver; sem “a”, sentido concreto.',
   '“Assistiu o filme” = ERRADO na norma-padrão.', 'Norma-padrão (regência)', [])
bz('pt-regencia2', 'Língua Portuguesa', 'Regência verbal e nominal', 'Regência que a banca cobra', 'OBEDECER A · PREFERIR ... A · IMPLICAR SEM “EM”',
   [['O', 'Obedecer/desobedecer A alguém ou algo'], ['P', 'Preferir uma coisa A outra (nunca “do que”, nem “mais”)'], ['I', 'Implicar (acarretar) é direto: “implica riscos”']],
   'Prefiro X a Y; obedeço às regras; isso implica custos.',
   '“Prefiro mais X do que Y” tem dois erros.', 'Norma-padrão (regência)', [])
bz('pt-haver', 'Língua Portuguesa', 'Concordância verbal e nominal', 'Haver e fazer impessoais', 'HAVER = EXISTIR FICA NO SINGULAR',
   [['H', 'Haver no sentido de existir ou ocorrer: singular (“houve problemas”)'], ['F', 'Fazer indicando tempo: singular (“faz dez anos”)'], ['A', 'O auxiliar também fica no singular (“deve haver erros”)']],
   'Haver = existir não tem sujeito: não vai para o plural.',
   '“Existir” concorda (“existem erros”); “haver” não.', 'Norma-padrão (concordância)', [])
bz('pt-se', 'Língua Portuguesa', 'Concordância verbal e nominal', 'Verbo com “se”', 'DIRETO CONCORDA · COM PREPOSIÇÃO FICA',
   [['VTD', 'Verbo direto + se: concorda (“vendem-se casas”)'], ['VTI', 'Verbo com preposição + se: singular (“precisa-se de técnicos”)']],
   'Com objeto direto, o “se” é passivo e o verbo concorda com o sujeito.',
   '“Aluga-se salas” = ERRADO; “trata-se de questões” = CERTO.', 'Norma-padrão (concordância)', [])
bz('if-excel-se', 'Informática', 'Excel: células, fórmulas e funções', 'Funções do Excel que mais caem', 'SE · SOMASE · CONT.SE · PROCV',
   [['SE', '=SE(teste; se verdadeiro; se falso)'], ['SOMASE', '=SOMASE(intervalo; critério; [intervalo da soma])'], ['CONT.SE', '=CONT.SE(intervalo; critério): conta as células que atendem'], ['PROCV', '=PROCV(valor; tabela; nº da coluna; [FALSO = exata])']],
   'No Excel em português, o separador dos argumentos é o ponto e vírgula.',
   'PROCV procura na 1ª coluna da tabela e devolve a coluna pedida.', 'Excel (Microsoft)', [])
bz('if-word', 'Informática', 'Word: formatação, parágrafos, colunas, marcadores e numeração', 'Alinhamento no Word', 'Q-E-G-J (CTRL)',
   [['Q', 'Ctrl+Q: alinhar à esQuerda'], ['E', 'Ctrl+E: cEntralizar'], ['G', 'Ctrl+G: alinhar à direita'], ['J', 'Ctrl+J: Justificar']],
   'No Word em português: Q esquerda, E centro, G direita, J justificado.',
   'Ctrl+E no Word em português é centralizar, não “localizar”.', 'Word (Microsoft)', [])
bz('rl-diagramas', 'Raciocínio Lógico', 'Diagramas lógicos', 'Diagramas: todo, algum, nenhum', 'TODO DENTRO · ALGUM CRUZA · NENHUM SEPARA',
   [['T', 'Todo A é B: o círculo A dentro de B'], ['A', 'Algum A é B: os círculos se cruzam (há pelo menos um em comum)'], ['N', 'Nenhum A é B: círculos separados']],
   'Desenhe antes de ler as alternativas; teste o caso em que A fica menor.',
   '“Todo A é B” NÃO garante “todo B é A”.', 'Lógica de quantificadores', [])
bz('mt-regra3', 'Matemática', 'Razão, proporção e regra de três simples e composta', 'Regra de três: direta ou inversa', 'MAIS COM MAIS RETA · MAIS COM MENOS CRUZA AO CONTRÁRIO',
   [['D', 'Direta: as duas sobem juntas → multiplica cruzado'], ['I', 'Inversa: uma sobe e a outra desce → multiplica em linha']],
   'Antes de montar, pergunte: se dobra uma, a outra dobra ou cai pela metade?',
   '“Mais operários, menos dias” = inversa.', 'Matemática', [])
bz('mt-media', 'Matemática', 'Média aritmética simples e ponderada', 'Média ponderada', 'VALOR × PESO, SOMA, DIVIDE PELOS PESOS',
   [['×', 'Multiplica cada valor pelo seu peso'], ['Σ', 'Soma os produtos'], ['÷', 'Divide pela soma dos PESOS (não pelo número de valores)']],
   'Ponderada divide pela soma dos pesos.',
   'Média que aumenta quando entra um valor: o novo valor é maior que a média antiga.', 'Matemática', [])
bz('mt-pitagoras', 'Matemática', 'Sistemas de medidas; geometria (perímetro, área, volume, ângulo, Pitágoras)', 'Pitágoras rápido', '3-4-5 · 5-12-13 · 6-8-10',
   [['3-4-5', 'Triângulo retângulo clássico'], ['×k', 'Os múltiplos também valem: 6-8-10, 9-12-15'], ['5-12-13', 'O outro trio que mais cai']],
   'Hipotenusa² = cateto² + cateto²; reconheça os trios antes de fazer a conta.',
   'A hipotenusa é sempre o maior lado, oposto ao ângulo reto.', 'Matemática', [])

# 22/12/2026: palavras que ligam o bizu ao erro (assunto vale 1, regra/gatilho/fonte valem 2; precisa de 2). Só termos específicos:
# termo genérico ("prazo", "excel", "todo") ligava bizu errado ao erro.
# ---------------- 3ª leva (22/12/2026, 75ª rodada): os pontos fracos dele em RLM e Matemática ----------------
# Tirados dos erros do Caderno: verdades e mentiras (7 erros), dedução em cadeia, ciclos de plantão, "dos demais", contraexemplo, associação.
bz('rl-vm', 'Raciocínio Lógico', 'Lógica de argumentação', 'Verdades e mentiras: por onde começar', 'ACHA A BRIGA',
   [['1º', 'Ache as duas falas que não podem ser verdade juntas (uma diz o contrário da outra)'], ['2º', '“Só um mente”: o mentiroso está nessa dupla; todos os outros falam a verdade'],
    ['3º', 'Use as falas verdadeiras para montar a cadeia; teste a dupla só no fim'], ['E', 'Sem briga visível: suponha que o 1º fala a verdade e veja se dá contradição']],
   'Comece pela contradição, não pela primeira fala.',
   '“Exatamente um mente” ou “só uma é falsa” no enunciado → caça a dupla que briga.', 'Raciocínio lógico', [],
   ['verdades e mentiras', 'verdade e mentira', 'mente', 'mentiroso', 'mentem'])
bz('rl-cascata', 'Raciocínio Lógico', 'Estruturas lógicas: proposições, conectivos, negação e equivalência', 'Premissas verdadeiras: onde dá para cravar', 'VERA FISCHER · E É TUDO V · OU FALSO É TUDO F',
   [['SE', '“Se A, então B” só é FALSO com V e F (VERA FISCHER)'], ['E', '“A e B” verdadeiro → as duas são V'], ['OU', '“A ou B” falso → as duas são F'], ['FATO', 'Proposição simples dada como verdade: comece por ela']],
   'Comece pelo fato simples ou pela fórmula que só tem um jeito de dar aquele valor; depois propague.',
   'Condicional verdadeira com a 1ª falsa não diz nada da 2ª: não chute.', 'Tabela-verdade', [],
   ['deducao', 'cascata', 'premissa', 'conclusao', 'ou exclusivo', 'bicondicional'])
bz('rl-conect', 'Raciocínio Lógico', 'Estruturas lógicas: proposições, conectivos, negação e equivalência', 'Quando cada conectivo é verdadeiro', 'E TUDO · OU UM · SE VF CAI · SSE IGUAL · OU…OU DIFERENTE',
   [['E', 'Verdadeiro só com tudo V'], ['OU', 'Verdadeiro com pelo menos um V'], ['SE', 'Falso só em V → F'], ['SSE', '“Se e somente se”: verdadeiro quando as duas são iguais'], ['OU…OU', '“Ou A ou B” (exclusivo): verdadeiro quando são diferentes']],
   'O bicondicional e o “ou… ou” são opostos: um quer iguais, o outro quer diferentes.',
   '“Ou… ou” com as duas verdadeiras = FALSO.', 'Tabela-verdade', [],
   ['tabela-verdade', 'tabela verdade', 'valor logico', 'conectivo'])
bz('rl-mmc', 'Raciocínio Lógico', 'Problemas lógicos', 'MMC ou MDC?', 'JUNTOS DE NOVO = MMC · PEDAÇOS IGUAIS E MAIORES = MDC',
   [['MMC', '“Voltam a coincidir”, “encontram-se de novo”, plantões, sinais que piscam'], ['MDC', '“Dividir em partes iguais, do maior tamanho possível, sem sobra”'], ['CICLO', 'Plantão: ciclo = trabalho + folga (12 × 36 → 48 h)']],
   'Coincidir no futuro é MMC; repartir sem sobra é MDC.',
   'Escala “12 por 36”: o ciclo é 48 h, não 36.', 'Matemática', [],
   ['mmc', 'mdc', 'plantao', 'plantoes', 'ciclo', 'coincid'])
bz('mt-resto', 'Matemática', 'Frações, números decimais e operações', 'Fração “dos demais”', 'DOS DEMAIS = DO QUE SOBROU',
   [['T', '“Do total”: a fração incide sobre o todo'], ['R', '“Dos demais”, “do restante”, “do que sobrou”: incide só sobre o resto'], ['C', 'Confira: as partes somadas dão o total']],
   'Antes de multiplicar, pergunte: fração de quê?',
   '“1/3 dos demais” sobre o total = ERRADO.', 'Matemática', [],
   ['dos demais', 'restante', 'fracao', 'fracoes', 'frações'])
bz('rl-contraex', 'Raciocínio Lógico', 'Lógica de argumentação', '“Sempre” x “pode”', 'SEMPRE CAI COM 1 · PODE BASTA 1',
   [['S', '“Sempre”, “nunca”, “não pode”, “todo”: um contraexemplo derruba'], ['P', '“Pode”, “é possível”, “existe”: um exemplo confirma']],
   'Afirmação absoluta: procure um caso que fura. Afirmação de possibilidade: procure um caso que funciona.',
   '√2 · √2 = 2: produto de irracionais pode ser racional.', 'Raciocínio lógico', [],
   ['contraexemplo', 'sempre', 'irracion', 'racionais'])
bz('rl-assoc', 'Raciocínio Lógico', 'Problemas lógicos', 'Associação: a tabela que resolve', 'TABELA · DIRETAS · X · SOBRA',
   [['TAB', 'Monte a tabela: pessoas nas linhas, características nas colunas'], ['DIR', 'Marque primeiro as pistas diretas (“Ana é a médica”)'], ['X', 'Cada certeza põe X no resto da linha e da coluna'], ['SOBRA', 'Onde sobrou um quadrado só, é ele']],
   'Pista de ordem (“mais velho que”, “ao lado de”) só depois das diretas.',
   'Mesa redonda: liste os vizinhos proibidos e monte a única corrente que sobra.', 'Raciocínio lógico', [],
   ['associac', 'relacionamentos', 'mesa circular', 'ordenacao'])
bz('rl-pfc', 'Raciocínio Lógico', 'Problemas lógicos', 'Contar caminhos e escolhas', 'E MULTIPLICA · OU SOMA · ORDEM IMPORTA?',
   [['E', 'Uma escolha E depois outra: multiplique'], ['OU', 'Um caminho OU outro: some'], ['ORD', 'Trocar a ordem muda? Arranjo (conta a ordem). Não muda? Combinação (divide)']],
   'Faça um traço para cada etapa e escreva quantas opções tem cada uma.',
   'Comissão, grupo, salada: a ordem não importa.', 'Matemática', [],
   ['principio multiplicativo', 'combinatoria', 'arranjo', 'combinacao', 'possibilidades'])
bz('mt-areas', 'Matemática', 'Geometria plana: perímetro e área', 'Áreas que caem', 'QUA LADO² · RE B·H · TRI B·H/2 · TRA (B+b)·H/2',
   [['QUA', 'Quadrado: lado × lado'], ['RE', 'Retângulo: base × altura'], ['TRI', 'Triângulo: base × altura ÷ 2'], ['TRA', 'Trapézio: (base maior + base menor) × altura ÷ 2'], ['CÍR', 'Círculo: π × raio²']],
   'Triângulo e trapézio dividem por 2; o círculo usa o raio, não o diâmetro.',
   'Figura partida em pedaços: escreva a área de cada pedaço e iguale à soma.', 'Matemática', [],
   ['area', 'geometria plana', 'trapezio', 'perimetro'])


# ---------------- 4ª leva (22/12/2026, 77ª rodada): Português e Informática do TJ-SP ----------------
bz('pt-derivacao', 'Língua Portuguesa', 'Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)', 'Formação de palavras', 'PRÉ · SUF · PARA · IMPRÓPRIA · REGRESSIVA',
   [['PRÉ', 'Prefixal: prefixo antes do radical (infeliz, reler)'], ['SUF', 'Sufixal: sufixo depois do radical (felizmente, realismo)'], ['PARA', 'Parassintética: prefixo e sufixo ao mesmo tempo; sem um deles a palavra não existe (entardecer, emagrecer)'],
    ['IMP', 'Imprópria: muda a classe sem mudar a forma (o jantar, um não, o belo)'], ['REG', 'Regressiva: corta o fim do verbo e vira substantivo (atacar → o ataque, debater → o debate)']],
   'Parassintética: tire o prefixo ou o sufixo; se sobrar palavra que não existe (“entarde”, “tardecer”), é parassíntese.',
   'Artigo antes de verbo, adjetivo ou advérbio (“o olhar”, “o sim”) → derivação imprópria.', 'Gramática (formação de palavras)', [],
   ['formacao de palavras', 'derivacao', 'sufixo', 'prefixo', 'parassintetica', 'impropria', 'regressiva'])
bz('pt-conc-posp', 'Língua Portuguesa', 'Concordância verbal e nominal', 'Verbo antes do sujeito', 'ACHE O SUJEITO, MESMO DEPOIS DO VERBO',
   [['ACHE', 'Pergunte ao verbo: o que falta? o que existe? o que aconteceu?'], ['PL', 'Sujeito no plural → verbo no plural (“Faltam três dias”, “Existem regras”)'], ['SE', '“Haver” no sentido de existir não tem sujeito: fica no singular (“Há regras”)']],
   'Sujeito depois do verbo continua mandando na concordância.',
   '“Falta três dias”, “Existe muitas regras” = ERRADO.', 'Norma-padrão (concordância)', [],
   ['sujeito posposto', 'concordancia verbal', 'verbo antes do sujeito', 'existir', 'faltar'])
bz('pt-conc-nom', 'Língua Portuguesa', 'Concordância verbal e nominal', 'Concordância nominal que cai', 'COM ARTIGO CONCORDA · ADVÉRBIO NÃO VARIA',
   [['PROIB', '“É proibido entrada” (sem artigo) × “É proibida a entrada” (com artigo)'], ['MEIO', '“meio cansada” (advérbio, não varia) × “meia hora” (numeral, varia)'], ['BAST', '“bastante cansados” (advérbio) × “bastantes provas” (adjetivo: muitas)'],
    ['ANEXO', '“Seguem anexas as cópias” (varia) × “em anexo” (não varia)']],
   'Palavra que modifica adjetivo ou verbo é advérbio e não varia; se modifica substantivo, concorda com ele.',
   'Troque por “muito”: se couber “muito cansada”, é advérbio e fica no masculino singular.', 'Norma-padrão (concordância)', [],
   ['concordancia nominal', 'proibido', 'bastante', 'meio', 'anexo', 'obrigado'])
bz('pt-vozes', 'Língua Portuguesa', 'Concordância verbal e nominal', 'Voz passiva: a troca que a banca pede', 'OBJETO SOBE · SER + PARTICÍPIO · AGENTE COM “POR”',
   [['OBJ', 'O objeto direto da ativa vira sujeito da passiva'], ['SER', 'Passiva analítica: verbo ser no MESMO tempo + particípio (“foi feito”)'], ['POR', 'O sujeito da ativa vira agente da passiva, com “por/pelo”'], ['SE', 'Passiva sintética: verbo + se, concordando com o sujeito (“Vendem-se casas”)']],
   'Na passagem de voz, o tempo do verbo não muda: “fez” → “foi feito”; “fazia” → “era feito”.',
   'Alternativa que muda o tempo (“fez” → “era feito”) = ERRADA.', 'Norma-padrão (vozes verbais)', [],
   ['voz passiva', 'voz ativa', 'vozes verbais', 'passiva analitica', 'passiva sintetica', 'agente da passiva'])
bz('if-chrome', 'Informática', 'Correio eletrônico e internet (URL, links, busca e impressão)', 'Atalhos do navegador', 'T ABRE · W FECHA · SHIFT+T VOLTA · N JANELA',
   [['T', 'Ctrl + T: nova guia'], ['W', 'Ctrl + W: fecha a guia'], ['ST', 'Ctrl + Shift + T: reabre a guia fechada'], ['N', 'Ctrl + N: nova janela'], ['SN', 'Ctrl + Shift + N: janela anônima no Chrome e no Edge · Ctrl + Shift + P no Firefox'],
    ['H', 'Ctrl + H: histórico · Ctrl + J: downloads · Ctrl + D: favoritar']],
   'No Mac, troque Ctrl por Command (⌘).',
   'Janela anônima não esconde a navegação do provedor nem do site: só não guarda histórico no aparelho.', 'Atalhos oficiais (Google Chrome)', [],
   ['chrome', 'navegador', 'guia anonima', 'janela anonima', 'atalhos de teclado'])


# ---------------- 5ª leva (22/12/2026, 78ª rodada): Penal e Processo Penal do TJ-SP ----------------
bz('cp-exacao', 'Direito Penal', 'CP, arts. 312 a 317 — peculato, inserção de dados falsos, concussão e corrupção passiva', 'Excesso de exação', 'TRIBUTO INDEVIDO OU COBRANÇA VEXATÓRIA',
   [['IND', 'Exige tributo ou contribuição social que sabe ou deveria saber indevido'], ['VEX', 'Ou, sendo devido, cobra por meio vexatório ou gravoso, que a lei não autoriza']],
   'É a concussão do tributo: está no § 1º do art. 316.',
   '“Exigir vantagem indevida” é concussão; “exigir TRIBUTO indevido” é excesso de exação.', 'CP, art. 316, § 1º',
   [('LEI-CP', '316', 'Se o funcionário exige tributo ou contribuição social que sabe ou deveria saber indevido'), ('LEI-CP', '316', 'emprega na cobrança meio vexatório ou gravoso, que a lei não autoriza')])
bz('cp-descaminho', 'Direito Penal', 'CP, arts. 328 a 337-A — crimes praticados por particular contra a administração', 'Descaminho x contrabando', 'DESCAMINHO DRIBLA O IMPOSTO · CONTRABANDO É PROIBIDO',
   [['DES', 'Descaminho: mercadoria permitida, mas sem pagar o imposto (art. 334)'], ['CON', 'Contrabando: mercadoria proibida (art. 334-A)']],
   'O que decide é a mercadoria: permitida e sem imposto = descaminho; proibida = contrabando.',
   'Cigarro, arma ou remédio proibido entrando no país → contrabando.', 'CP, arts. 334 e 334-A',
   [('LEI-CP', '334', 'Iludir, no todo ou em parte, o pagamento de direito ou imposto devido pela entrada, pela saída ou pelo consumo de mercadoria'), ('LEI-CP', '334-A', 'Importar ou exportar mercadoria proibida')])
bz('cp-prestigio', 'Direito Penal', 'CP, arts. 328 a 337-A — crimes praticados por particular contra a administração', 'Tráfico de influência x exploração de prestígio', 'JUSTIÇA = PRESTÍGIO · RESTO = INFLUÊNCIA',
   [['INF', 'Tráfico de influência: a pretexto de influir em ato de funcionário público (art. 332)'], ['PRE', 'Exploração de prestígio: a pretexto de influir em juiz, jurado, MP, funcionário de justiça, perito, tradutor, intérprete ou testemunha (art. 357)'],
    ['+', 'Nos dois, a pena aumenta se ele diz ou insinua que a vantagem também vai para o funcionário ou a autoridade']],
   'Quem vende uma influência que diz ter: se o alvo é do Judiciário ou da prova, é exploração de prestígio.',
   '“Influir em juiz ou testemunha” → art. 357, não 332.', 'CP, arts. 332 e 357',
   [('LEI-CP', '332', 'a pretexto de influir em ato praticado por funcionário público no exercício da função'),
    ('LEI-CP', '357', 'a pretexto de influir em juiz, jurado, órgão do Ministério Público, funcionário de justiça, perito, tradutor, intérprete ou testemunha')])
bz('pp-perdao', 'Direito Processual Penal', 'CP, arts. 100 a 106 e CPP, arts. 24 a 62 — ação penal', 'Renúncia x perdão', 'RENÚNCIA ANTES E SOZINHA · PERDÃO DEPOIS E ACEITO',
   [['REN', 'Renúncia: antes da queixa; ato só do ofendido (não precisa aceitar)'], ['PER', 'Perdão: com a ação já em curso; só vale se o querelado aceitar'], ['TODOS', 'O perdão dado a um querelado aproveita a todos, menos a quem recusar']],
   'Renúncia impede a queixa; perdão faz a ação parar, mas é bilateral.',
   '“O perdão independe de aceitação” = ERRADO.', 'CP, arts. 104 a 106; CPP, art. 51',
   [('LEI-CP', '104', 'O direito de queixa não pode ser exercido quando renunciado expressa ou tacitamente'), ('LEI-CP', '105', 'obsta ao prosseguimento da ação'), ('LEI-CP', '106', 'se o querelado o recusa, não produz efeito'),
    ('LEI-CPP', '51', 'O perdão concedido a um dos querelados aproveitará a todos, sem que produza, todavia, efeito em relação ao que o recusar')])
bz('pp-decadencia', 'Direito Processual Penal', 'CP, arts. 100 a 106 e CPP, arts. 24 a 62 — ação penal', 'Prazo da queixa e da representação', '6 MESES DE QUANDO SOUBE QUEM FOI',
   [['6', 'Seis meses para oferecer queixa ou representação'], ['Q', 'Conta do dia em que soube QUEM é o autor, não do dia do crime']],
   'Passou o prazo, decai o direito e a punibilidade se extingue.',
   '“Seis meses contados da data do fato” = ERRADO.', 'CPP, art. 38',
   [('LEI-CPP', '38', 'dentro do prazo de seis meses, contado do dia em que vier a saber quem é o autor do crime')])
bz('pp-inq-prazo', 'Direito Processual Penal', 'CPP, arts. 4º a 23 — inquérito policial', 'Prazo do inquérito', 'PRESO 10 · SOLTO 30',
   [['10', 'Indiciado preso (flagrante ou preventiva): 10 dias, contados da prisão'], ['30', 'Indiciado solto: 30 dias (pode ser prorrogado pelo juiz)']],
   'No CPP, regra geral: preso 10, solto 30.',
   'Prazo do preso que corre “da instauração” e não “da prisão” = ERRADO.', 'CPP, art. 10',
   [('LEI-CPP', '10', 'no prazo de 10 dias, se o indiciado tiver sido preso em flagrante'), ('LEI-CPP', '10', 'no prazo de 30 dias, quando estiver solto')])
bz('pp-flagrante', 'Direito Processual Penal', 'CPP, arts. 282 a 350 — prisão, medidas cautelares e liberdade provisória', 'Tipos de flagrante', 'ESTÁ OU ACABOU = PRÓPRIO · PERSEGUIDO = IMPRÓPRIO · ACHADO COM AS COISAS = PRESUMIDO',
   [['PRÓ', 'Próprio: está cometendo ou acaba de cometer'], ['IMP', 'Impróprio: é perseguido logo após, em situação que faça presumir ser o autor'], ['PRE', 'Presumido: é encontrado logo depois com instrumentos, armas ou objetos do crime']],
   'Perseguição contínua mantém o flagrante, mesmo que dure horas.',
   '“Encontrado logo depois com a arma” = flagrante presumido (ficto), não impróprio.', 'CPP, art. 302',
   [('LEI-CPP', '302', 'está cometendo a infração penal'), ('LEI-CPP', '302', 'acaba de cometê-la'), ('LEI-CPP', '302', 'é perseguido, logo após'),
    ('LEI-CPP', '302', 'é encontrado, logo depois, com instrumentos, armas, objetos ou papéis que façam presumir ser ele autor da infração')])
bz('pp-preventiva', 'Direito Processual Penal', 'CPP, arts. 282 a 350 — prisão, medidas cautelares e liberdade provisória', 'Prisão preventiva: por quê e quando', '2 ORDENS · INSTRUÇÃO · APLICAÇÃO · DOLOSO + DE 4',
   [['ORD', 'Garantia da ordem pública ou da ordem econômica'], ['INS', 'Conveniência da instrução criminal'], ['APL', 'Assegurar a aplicação da lei penal'], ['+4', 'Cabe em regra nos crimes dolosos com pena máxima SUPERIOR a 4 anos']],
   'Precisa de um dos fundamentos do art. 312 e de uma das hipóteses do art. 313.',
   '“Crime culposo admite preventiva pela regra do inciso I” = ERRADO: o inciso I fala em doloso.', 'CPP, arts. 312 e 313',
   [('LEI-CPP', '312', 'garantia da ordem pública, da ordem econômica, por conveniência da instrução criminal ou para assegurar a aplicação da lei penal'),
    ('LEI-CPP', '313', 'nos crimes dolosos punidos com pena privativa de liberdade máxima superior a 4 (quatro) anos')])


# ---------------- 6ª leva (22/12/2026, 79ª rodada): CPC do escrevente ----------------
bz('cpc-serventuario', 'Direito Processual Civil', 'CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais', 'Prazos do serventuário', '1 PARA CONCLUIR · 5 PARA EXECUTAR',
   [['1', 'Remeter os autos conclusos ao juiz: 1 dia'], ['5', 'Executar os atos processuais: 5 dias'], ['DE', 'Conta de quando concluiu o ato anterior ou teve ciência da ordem do juiz']],
   'É o prazo do cargo de escrevente: 1 dia para conclusão, 5 para cumprir.',
   'Nos autos eletrônicos, a juntada de petições é automática, sem ato do serventuário.', 'CPC, art. 228',
   [('LEI-CPC', '228', 'remeter os autos conclusos no prazo de 1 (um) dia e executar os atos processuais no prazo de 5 (cinco) dias'),
    ('LEI-CPC', '228', 'a juntada de petições ou de manifestações em geral ocorrerá de forma automática, independentemente de ato de serventuário da justiça')])
bz('cpc-juiz', 'Direito Processual Civil', 'CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais', 'Prazos do juiz', '5 · 10 · 30: DESPACHO · DECISÃO · SENTENÇA',
   [['5', 'Despachos: 5 dias'], ['10', 'Decisões interlocutórias: 10 dias'], ['30', 'Sentenças: 30 dias']],
   'Quanto mais importante o ato, maior o prazo: 5, 10, 30.',
   'Troca entre despacho (5) e interlocutória (10) é a pegadinha clássica.', 'CPC, art. 226',
   [('LEI-CPC', '226', 'os despachos no prazo de 5 (cinco) dias'), ('LEI-CPC', '226', 'as decisões interlocutórias no prazo de 10 (dez) dias'), ('LEI-CPC', '226', 'as sentenças no prazo de 30 (trinta) dias')])
bz('cpc-horario', 'Direito Processual Civil', 'CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais', 'Quando os atos acontecem', 'DIA ÚTIL DAS 6 ÀS 20 · CITAÇÃO PODE FORA · 20/12 A 20/1 PARA O PRAZO',
   [['6-20', 'Atos em dias úteis, das 6 às 20 horas'], ['FORA', 'Citação, intimação e penhora podem ser fora do horário, nas férias e feriados, sem autorização do juiz'], ['REC', 'De 20 de dezembro a 20 de janeiro, inclusive: o prazo fica suspenso e não há audiência']],
   'Na suspensão de fim de ano, juízes e servidores continuam trabalhando; só o prazo e as audiências param.',
   '“Citação fora do horário depende de autorização judicial” = ERRADO.', 'CPC, arts. 212 e 220',
   [('LEI-CPC', '212', 'Os atos processuais serão realizados em dias úteis, das 6 (seis) às 20 (vinte) horas'),
    ('LEI-CPC', '212', 'Independentemente de autorização judicial, as citações, intimações e penhoras poderão realizar-se no período de férias forenses'),
    ('LEI-CPC', '220', 'Suspende-se o curso do prazo processual nos dias compreendidos entre 20 de dezembro e 20 de janeiro, inclusive'),
    ('LEI-CPC', '220', 'Durante a suspensão do prazo, não se realizarão audiências nem sessões de julgamento')])
bz('cpc-escrivao', 'Direito Processual Civil', 'CPC, arts. 144 a 155 — impedimento, suspeição e auxiliares da justiça', 'O que incumbe ao escrivão', 'REDIGE · EFETIVA · COMPARECE · GUARDA · CERTIFICA',
   [['RED', 'Redigir ofícios, mandados, cartas precatórias e os atos do ofício'], ['EFE', 'Efetivar as ordens judiciais, realizar citações e intimações'], ['COM', 'Comparecer às audiências ou designar servidor que o substitua'],
    ['GUA', 'Guardar os autos, que só saem do cartório nos casos da lei'], ['CER', 'Fornecer certidão de ato ou termo do processo, sem despacho, salvo segredo de justiça']],
   'Escrivão e oficial de justiça respondem civil e regressivamente se recusarem cumprir o ato no prazo ou praticarem ato nulo com dolo ou culpa.',
   'Fazer pessoalmente penhoras e prisões é do OFICIAL DE JUSTIÇA (art. 154), não do escrivão.', 'CPC, arts. 152, 154 e 155',
   [('LEI-CPC', '152', 'redigir, na forma legal, os ofícios, os mandados, as cartas precatórias e os demais atos que pertençam ao seu ofício'), ('LEI-CPC', '152', 'efetivar as ordens judiciais, realizar citações e intimações'),
    ('LEI-CPC', '152', 'comparecer às audiências ou, não podendo fazê-lo, designar servidor para substituí-lo'), ('LEI-CPC', '152', 'manter sob sua guarda e responsabilidade os autos'),
    ('LEI-CPC', '154', 'fazer pessoalmente citações, prisões, penhoras, arrestos e demais diligências próprias do seu ofício'), ('LEI-CPC', '155', 'são responsáveis, civil e regressivamente')])
bz('cpc-segredo', 'Direito Processual Civil', 'CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais', 'Segredo de justiça', 'PÚBLICO · FAMÍLIA · INTIMIDADE · ARBITRAGEM',
   [['PÚB', 'Quando o exigir o interesse público ou social'], ['FAM', 'Casamento, divórcio, união estável, filiação, alimentos e guarda de crianças e adolescentes'], ['INT', 'Dados protegidos pela intimidade'], ['ARB', 'Arbitragem com confidencialidade comprovada']],
   'Em segredo, só as partes e os procuradores consultam os autos; terceiro com interesse jurídico pode pedir certidão do dispositivo da sentença.',
   '“Qualquer pessoa pode consultar autos de divórcio” = ERRADO.', 'CPC, art. 189',
   [('LEI-CPC', '189', 'em que o exija o interesse público ou social'), ('LEI-CPC', '189', 'que versem sobre casamento, separação de corpos, divórcio, separação, união estável, filiação, alimentos e guarda de crianças e adolescentes'),
    ('LEI-CPC', '189', 'é restrito às partes e aos seus procuradores')])
bz('cpc-compet', 'Direito Processual Civil', 'CPC, arts. 42 a 69 — competência', 'Incompetência absoluta x relativa', 'ABSOLUTA A QUALQUER TEMPO E DE OFÍCIO · RELATIVA NA CONTESTAÇÃO OU PRORROGA',
   [['ABS', 'Absoluta: alegada em qualquer tempo e grau; o juiz declara de ofício'], ['REL', 'Relativa: o réu alega em preliminar de contestação; se não alegar, a competência se prorroga'], ['MP', 'O MP pode alegar a relativa nas causas em que atuar']],
   'As duas são alegadas como preliminar de contestação, mas só a absoluta sobrevive se ninguém alegar.',
   '“Juiz declara de ofício a incompetência relativa” = ERRADO.', 'CPC, arts. 64 e 65',
   [('LEI-CPC', '64', 'A incompetência absoluta pode ser alegada em qualquer tempo e grau de jurisdição e deve ser declarada de ofício'),
    ('LEI-CPC', '65', 'Prorrogar-se-á a competência relativa se o réu não alegar a incompetência em preliminar de contestação'), ('LEI-CPC', '65', 'pode ser alegada pelo Ministério Público nas causas em que atuar')])


# ---------------- 7ª leva (22/12/2026, 85ª rodada): Constitucional do TJ-SP ----------------
bz('cf-prisao', 'Direito Constitucional', 'CF, art. 5º — garantias processuais e remédios constitucionais', 'Prisão e direitos do preso', 'FLAGRANTE OU ORDEM ESCRITA DO JUIZ · CALADO · CULPADO SÓ NO TRÂNSITO',
   [['PRE', 'Prisão: só em flagrante ou por ordem escrita e fundamentada de autoridade judiciária'], ['CAL', 'O preso é informado de que pode ficar calado'], ['CUL', 'Ninguém é culpado antes do trânsito em julgado da sentença penal condenatória']],
   'Ordem verbal ou de delegado sem flagrante não prende; o silêncio é direito do preso.',
   '“Autoridade policial pode mandar prender por escrito, sem flagrante” = ERRADO.', 'CF, art. 5º, LVII, LXI e LXIII',
   [('LEI-CF', '5', 'ninguém será considerado culpado até o trânsito em julgado de sentença penal condenatória'), ('LEI-CF', '5', 'ninguém será preso senão em flagrante delito ou por ordem escrita e fundamentada de autoridade judiciária competente'),
    ('LEI-CF', '5', 'o preso será informado de seus direitos, entre os quais o de permanecer calado')])
bz('cf-idades', 'Direito Constitucional', 'CF, arts. 14 a 16 — direitos políticos', 'Idade mínima para se eleger', '35 · 30 · 21 · 18',
   [['35', 'Presidente, Vice-Presidente e Senador'], ['30', 'Governador e Vice-Governador'], ['21', 'Deputado (federal, estadual ou distrital), Prefeito, Vice-Prefeito e juiz de paz'], ['18', 'Vereador']],
   'Senador está no grupo do Presidente (35); Prefeito está no do Deputado (21).',
   '“Senador aos 30” ou “Prefeito aos 30” = ERRADO.', 'CF, art. 14, § 3º, VI',
   [('LEI-CF', '14', 'trinta e cinco anos para Presidente e Vice-Presidente da República e Senador'), ('LEI-CF', '14', 'trinta anos para Governador e Vice-Governador de Estado e do Distrito Federal'),
    ('LEI-CF', '14', 'vinte e um anos para Deputado Federal, Deputado Estadual ou Distrital, Prefeito, Vice-Prefeito e juiz de paz'), ('LEI-CF', '14', 'dezoito anos para Vereador')])
bz('cf-voto', 'Direito Constitucional', 'CF, arts. 14 a 16 — direitos políticos', 'Voto obrigatório, facultativo e proibido', 'FACULTA: ANALFA, 70+, 16-17 · PROÍBE: ESTRANGEIRO E CONSCRITO',
   [['OBR', 'Obrigatório: maiores de 18'], ['FAC', 'Facultativo: analfabetos, maiores de 70, maiores de 16 e menores de 18'], ['NÃO', 'Não podem se alistar: estrangeiros e conscritos no serviço militar obrigatório'], ['INE', 'Inelegíveis: inalistáveis e analfabetos']],
   'Analfabeto pode votar, mas não pode ser votado.',
   '“Analfabeto é inalistável” = ERRADO: o voto dele é facultativo.', 'CF, art. 14, §§ 1º, 2º e 4º',
   [('LEI-CF', '14', 'os analfabetos'), ('LEI-CF', '14', 'os maiores de setenta anos'), ('LEI-CF', '14', 'os maiores de dezesseis e menores de dezoito anos'),
    ('LEI-CF', '14', 'Não podem alistar-se como eleitores os estrangeiros e, durante o período do serviço militar obrigatório, os conscritos'), ('LEI-CF', '14', 'São inelegíveis os inalistáveis e os analfabetos')])
bz('cf-resp', 'Direito Constitucional', 'CF, arts. 37 e 38 — administração pública', 'Responsabilidade do Estado', 'ESTADO PAGA SEM CULPA · AGENTE SÓ COM DOLO OU CULPA',
   [['OBJ', 'Pessoa jurídica de direito público e privada que presta serviço público: respondem pelo dano, sem precisar provar culpa'], ['REG', 'Regresso contra o agente: só se ele agiu com dolo ou culpa']],
   'Vítima cobra do Estado (objetiva); o Estado cobra do agente (subjetiva).',
   'Concessionária de serviço público também responde objetivamente.', 'CF, art. 37, § 6º',
   [('LEI-CF', '37', 'As pessoas jurídicas de direito público e as de direito privado prestadoras de serviços públicos responderão'), ('LEI-CF', '37', 'responderão pelos danos que seus agentes, nessa qualidade, causarem a terceiros, assegurado o direito de regresso contra o responsável nos casos de dolo ou culpa')])
bz('cf-juiz', 'Direito Constitucional', 'CF, arts. 92 a 100 — Poder Judiciário', 'Garantias e vedações do juiz', 'VIR · 1 MAGISTÉRIO · SEM PARTIDO · QUARENTENA 3',
   [['V', 'Vitaliciedade: no 1º grau, após 2 anos de exercício'], ['I', 'Inamovibilidade, salvo interesse público'], ['R', 'Irredutibilidade de subsídio'],
    ['MAG', 'Vedado outro cargo ou função, salvo UMA de magistério'], ['PAR', 'Vedada atividade político-partidária'], ['Q3', 'Advogar no juízo ou tribunal de onde saiu só depois de 3 anos']],
   'Garantias VIR; vedações: um magistério só, sem partido e 3 anos de quarentena.',
   '“Juiz pode exercer dois cargos de magistério” = ERRADO.', 'CF, art. 95',
   [('LEI-CF', '95', 'vitaliciedade, que, no primeiro grau, só será adquirida após dois anos de exercício'), ('LEI-CF', '95', 'inamovibilidade, salvo por motivo de interesse público'), ('LEI-CF', '95', 'irredutibilidade de subsídio'),
    ('LEI-CF', '95', 'exercer, ainda que em disponibilidade, outro cargo ou função, salvo uma de magistério'), ('LEI-CF', '95', 'dedicar-se à atividade político-partidária'),
    ('LEI-CF', '95', 'exercer a advocacia no juízo ou tribunal do qual se afastou, antes de decorridos três anos do afastamento do cargo por aposentadoria ou exoneração')])
bz('cf-publico', 'Direito Constitucional', 'CF, arts. 92 a 100 — Poder Judiciário', 'Julgamento público e decisão fundamentada', 'PÚBLICO E FUNDAMENTADO OU NULO',
   [['PUB', 'Todo julgamento do Judiciário é público'], ['FUN', 'Toda decisão é fundamentada'], ['NUL', 'Sem isso: nulidade']],
   'A lei pode limitar a presença às partes e advogados para proteger a intimidade, se não prejudicar o interesse público à informação.',
   '“Decisão interlocutória dispensa fundamentação” = ERRADO.', 'CF, art. 93, IX',
   [('LEI-CF', '93', 'todos os julgamentos dos órgãos do Poder Judiciário serão públicos, e fundamentadas todas as decisões, sob pena de nulidade'), ('LEI-CF', '93', 'podendo a lei limitar a presença, em determinados atos, às próprias partes e a seus advogados')])


# ---------------- 8ª leva (22/12/2026, 86ª rodada): Juizados ----------------
bz('je-recurso', 'Direito Processual Civil', 'Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível', 'Recurso no Juizado Cível', '10 · 48H · 10 · 5 · 3 TOGADOS',
   [['10', 'Recurso: 10 dias da ciência da sentença, por escrito'], ['48h', 'Preparo: 48 horas depois de recorrer, sem intimação, senão deserção'], ['10', 'Resposta do recorrido: 10 dias'],
    ['5', 'Embargos de declaração: 5 dias, por escrito ou oralmente'], ['3T', 'Julga a turma de 3 juízes togados do 1º grau; no recurso, advogado é obrigatório']],
   'Não cabe recurso da sentença que homologa conciliação ou laudo arbitral.',
   '“Recurso inominado em 15 dias” = ERRADO (isso é o CPC).', 'Lei 9.099/1995, arts. 41, 42 e 49',
   [('LEI-9099', '41', 'O recurso será julgado por uma turma composta por três Juízes togados'), ('LEI-9099', '41', 'No recurso, as partes serão obrigatoriamente representadas por advogado'),
    ('LEI-9099', '42', 'será interposto no prazo de dez dias, contados da ciência da sentença'), ('LEI-9099', '42', 'nas quarenta e oito horas seguintes à interposição, sob pena de deserção'),
    ('LEI-9099', '49', 'no prazo de cinco dias, contados da ciência da decisão')])
bz('je-citacao', 'Direito Processual Civil', 'Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível', 'Citação no Juizado Cível', 'CORREIO · RECEPÇÃO · OFICIAL · EDITAL NUNCA',
   [['COR', 'Por correspondência, com aviso de recebimento em mão própria'], ['REC', 'Pessoa jurídica: entrega ao encarregado da recepção, identificado'], ['OF', 'Se preciso, oficial de justiça, sem mandado ou carta precatória'], ['NÃO', 'Não se faz citação por edital']],
   'Comparecer espontaneamente supre a falta ou a nulidade da citação.',
   '“Réu em local incerto: cita por edital no JEC” = ERRADO.', 'Lei 9.099/1995, art. 18',
   [('LEI-9099', '18', 'por correspondência, com aviso de recebimento em mão própria'), ('LEI-9099', '18', 'Não se fará citação por edital'), ('LEI-9099', '18', 'O comparecimento espontâneo suprirá a falta ou nulidade da citação')])
bz('je-extincao', 'Direito Processual Civil', 'Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível', 'Quando o processo do Juizado se extingue', 'AUTOR FALTOU, ACABOU · TERRITÓRIO ERRADO, EXTINGUE',
   [['FAL', 'O autor deixou de comparecer a qualquer audiência'], ['TER', 'Reconhecida a incompetência territorial (não remete: extingue)'], ['INA', 'Procedimento inadmissível ou impedimento do art. 8º (quem não pode ser parte)'],
    ['30', 'Morte do autor ou do réu sem habilitação ou citação dos sucessores em 30 dias']],
   'Extingue sem precisar intimar a parte pessoalmente antes.',
   '“Incompetência territorial: remessa ao juízo competente” = ERRADO no JEC.', 'Lei 9.099/1995, art. 51',
   [('LEI-9099', '51', 'quando o autor deixar de comparecer a qualquer das audiências do processo'), ('LEI-9099', '51', 'quando for reconhecida a incompetência territorial'),
    ('LEI-9099', '51', 'A extinção do processo independerá, em qualquer hipótese, de prévia intimação pess')])
bz('jecrim-transacao', 'Direito Processual Penal', 'Lei 9.099/1995, arts. 60 a 83, 88 e 89 — Juizado Especial Criminal', 'Transação penal', 'MP OFERECE PENA LEVE · NÃO SE JÁ FOI PRESO NEM SE USOU EM 5 ANOS',
   [['MP', 'O MP propõe pena restritiva de direitos ou multa, já na audiência preliminar'], ['PPL', 'Não cabe se ele já foi condenado por crime à pena privativa de liberdade, por sentença definitiva'],
    ['5', 'Não cabe se ele recebeu transação nos últimos 5 anos'], ['½', 'Multa como única pena: o juiz pode reduzir à metade']],
   'Cabe com representação ou em ação penal pública incondicionada, quando não é caso de arquivamento.',
   'Recurso no JECrim (apelação) também é de 10 dias; embargos de declaração, 5.', 'Lei 9.099/1995, arts. 76, 82 e 83',
   [('LEI-9099', '76', 'o Ministério Público poderá propor a aplicação imediata de pena restritiva de direitos ou multas'), ('LEI-9099', '76', 'pela prática de crime, à pena privativa de liberdade, por sentença definitiva'),
    ('LEI-9099', '76', 'no prazo de cinco anos, pela aplicação de pena restritiva ou multa'), ('LEI-9099', '76', 'o Juiz poderá reduzi-la até a metade'),
    ('LEI-9099', '82', 'A apelação será interposta no prazo de dez dias')])


M = {
 'cf-criacao': ['autarquia', 'autorizadas por lei', 'criada por lei', 'empresa publica', 'sociedade de economia mista'],
 'mt-composta': ['regra de tres composta', 'tres composta'],
 'mt-medidas': ['conversao de unidades', 'hectare', 'metro cubico', 'litros', 'unidades de medida'],
 'rl-neg-bicond': ['negacao do bicondicional', 'negacao da bicondicional', 'negacao do ou exclusivo'],
 'if-erros-excel': ['div/0', 'valores de erro', 'erro do excel', 'erros do excel'],
 'if-contar': ['cont valores', 'cont num', 'contar vazio', 'cont ses', 'funcoes de contagem'],
 'if-arquivos': ['shift delete', 'lixeira', 'renomear', 'nova pasta', 'alt tab'],
 'if-url': ['partes da url', 'estrutura da url', 'protocolo https', 'protocolo http', 'cadeado', 'nome de dominio'],
 'pt-mesoclise': ['mesoclise', 'futuro do presente', 'futuro do preterito', 'imperativo afirmativo'],
 'pt-virgula-obrig': ['vocativo', 'aposto', 'adjunto adverbial deslocado', 'zeugma', 'intercalada'],
 'pt-pois': ['conjuncao conclusiva', 'conjuncao explicativa', 'pois conclusivo', 'pois explicativo', 'conjuncoes coordenativas'],
 'pt-este-esse': ['pronome demonstrativo', 'demonstrativos', 'anafora', 'catafora', 'pronomes demonstrativos'],
 'ri-orgaos': ['orgao especial', 'tribunal pleno', 'conselho superior da magistratura', 'decano'],
 'ri-eleicao': ['eleicao do presidente', 'segundo escrutinio', 'cargos de direcao', 'cargos de cupula'],
 'tj-eproc-usuarios': ['usuarios internos', 'usuarios externos', 'credenciamento', 'perfil de gestor'],
 'tj-eproc-ato': ['horario oficial de brasilia', 'tempestivo', 'distribuidos automaticamente'],
 'tj-eproc-certifica': ['certidao narratoria', 'objeto e pe', 'certificacao manual'],
 'tj-tele-custo': ['despesa ao tribunal', 'suas expensas', 'teletrabalho facultativo'],
 'tj-tele-deveres': ['meta de produtividade', 'deveres do servidor em teletrabalho'],
 'tj-tele-desliga': ['desligado do teletrabalho', 'desligamento do teletrabalho'],
 'imp-anpc': ['acordo de nao persecucao civil', 'nao persecucao civil'],
 'imp-transito': ['afastamento do agente', 'perda da funcao publica', 'transito em julgado da sentenca condenatoria'],
 'imp-independe': ['efetiva ocorrencia de dano', 'tribunal de contas', 'aprovacao ou rejeicao das contas'],
 'imp-dolo': ['dolo especifico', 'vontade livre e consciente', 'voluntariedade'],
 'sp-reingresso': ['reintegracao', 'reversao', 'aproveitamento', 'readmissao', 'readaptacao', 'formas de provimento'],
 'sp-vacancia': ['vacancia', 'exoneracao a pedido', 'vacancia do cargo'],
 'sp-mandato': ['mandato eletivo', 'vereanca', 'vereador', 'mandato de prefeito'],
 'sp-efetivo': ['efetivo exercicio', 'luto', 'nojo', 'gala', 'licenca-premio'],
 'sp-demissao': ['demissao a bem do servico publico', 'inassiduidade', 'ineficiencia no servico'],
 'sp-pad-prazos': ['portaria', 'relatorio final', 'alegacoes finais', 'dias corridos'],
 'sp-testemunha': ['eximir-se de depor', 'denunciante', 'advogado dativo', 'revelia'],
 'sp-prescricao': ['prescricao da falta', 'extingue-se a punibilidade', 'prescricao disciplinar'],
 'sp-recurso': ['pedido de reconsideracao', 'revisao de punicao', 'recurso administrativo', 'efeito suspensivo'],
 'sp-tac': ['termo de ajustamento de conduta', 'ajustamento de conduta', 'tac'],
 'sp-afastamento': ['afastamento preventivo', 'atividades exclusivamente burocraticas'],
 'cf-subsidio': ['subsidio', 'parcela unica', 'verba de representacao'],
 'cf-39-art7': ['fgts', 'direitos sociais do servidor', 'seguro-desemprego', 'aviso previo'],
 'cf-disponib': ['disponibilidade', 'desnecessidade', 'escolas de governo', 'aproveitamento'],
 'cf-teto': ['teto remuneratorio', 'teto constitucional', 'subsidio do prefeito', 'subsidio mensal'],
 'cf-remuneracao': ['revisao geral anual', 'irredutiveis', 'irredutibilidade', 'vinculacao ou equiparacao'],
 'cf-37-direitos': ['associacao sindical', 'promocao pessoal', 'portadoras de deficiencia', 'greve do servidor'],
 'cf-improbidade': ['indisponibilidade dos bens', 'ressarcimento ao erario', 'suspensao dos direitos politicos'],
 'cf-trab-num': ['turnos ininterruptos', 'servico extraordinario', 'licenca a gestante', 'ferias anuais', 'prazo prescricional'],
 'cf-menor-trab': ['menores de dezoito', 'menores de dezesseis', 'aprendiz', 'trabalho noturno'],
 'cf-sindical': ['sindicato', 'sindical', 'direito de greve', 'base territorial'],
 'cf-reuniao': ['direito de reuniao', 'reunir-se pacificamente', 'previo aviso'],
 'cf-associacao': ['liberdade de associacao', 'associacoes', 'carater paramilitar', 'dissolvidas'],
 'cf-sigilo': ['sigilo da correspondencia', 'comunicacoes telefonicas', 'interceptacao telefonica', 'sigilo de dados'],
 'cf-seguranca': ['direito adquirido', 'ato juridico perfeito', 'irretroatividade', 'inafastabilidade'],
 'cpc-antecipada-ant': ['carater antecedente', 'estabilizacao', 'tutela antecipada antecedente', 'aditar a peticao'],
 'cpc-cautelar-ant': ['pedido principal', 'tutela cautelar antecedente', 'cessa a eficacia'],
 'cpc-tutela-regras': ['carater incidental', 'revogada ou modificada'],
 'cpc-arguir': ['arguicao de impedimento', 'arguir o impedimento', 'substituto legal', 'incidente de suspeicao'],
 'cpc-oficial': ['oficial de justica', 'penhoras', 'arrestos', 'proposta de autocomposicao'],
 'cpc-auxiliares': ['auxiliares da justica', 'regulador de avarias', 'partidor', 'depositario'],
 'cpc-embargos': ['embargos protelatorios', 'manifestamente protelatorios', 'obscuridade', 'omissao', 'contradicao'],
 'cpc-rec-gerais': ['desistencia do recurso', 'renuncia ao direito de recorrer', 'aceitacao tacita', 'data de postagem'],
 'cpc-apel-forma': ['contrarrazoes', 'juizo de admissibilidade', 'preliminar de apelacao'],
 'jfp-partes': ['juizado especial da fazenda', 'juizados especiais da fazenda', 'microempresas', 'competencia e absoluta'],
 'jfp-fora': ['execucoes fiscais', 'pena de demissao', 'nao se incluem na competencia'],
 'jfp-rito': ['reexame necessario', 'prazo diferenciado'],
 'jfp-pagamento': ['requisicao de pequeno valor', 'pequeno valor', 'precatorio', 'sequestro'],
 'cpc-onus': ['onus da prova', 'fato constitutivo', 'fato impeditivo', 'fatos notorios', 'incontroversos', 'distribuicao do onus'],
 'cpc-testemunha': ['testemunhas', 'testemunha arrolada', 'rol de testemunhas'],
 'cpc-sentenca': ['coisa julgada', 'elementos essenciais da sentenca', 'erro material', 'inexatidoes materiais', 'dispositivo da sentenca'],
 'cpc-emenda': ['emenda da inicial', 'emendar a inicial', 'peticao inicial', 'inepcia', 'inepta'],
 'cpc-liminar-improc': ['improcedencia liminar', 'liminarmente improcedente'],
 'cpc-conciliacao': ['audiencia de conciliacao', 'mediacao', 'contestacao', 'reconvencao'],
 'cpc-saneamento': ['saneamento', 'litispendencia', 'preliminares'],
 'cpc-dobro': ['prazo em dobro', 'contagem em dobro', 'prazos contados em dobro'],
 'cpc-prazo-vazio': ['lei for omissa', 'quarenta e oito horas', 'tempestivo', 'prazo de 5 dias'],
 'cpc-justa-causa': ['justa causa', 'preclusao', 'prazos peremptorios', 'prorrogar os prazos'],
 'pp-rec-regras': ['reformatio in pejus', 'fungibilidade', 'desistir de recurso', 'recurso de oficio'],
 'pp-razoes': ['razoes de apelacao', 'arrazoar', 'oferecer razoes'],
 'pp-carta-test': ['carta testemunhavel', 'denegar o recurso'],
 'jecrim-tco': ['termo circunstanciado', 'autor do fato'],
 'jecrim-composicao': ['composicao dos danos', 'composicao civil', 'danos civis'],
 'jecrim-sursis': ['periodo de prova', 'reparacao do dano', 'condicoes da suspensao'],
 'jecrim-aij': ['lesoes corporais leves', 'lesao corporal leve', 'turma recursal', 'turma composta de tres juizes'],
 'pp-cit-onde': ['carta precatoria', 'carta rogatoria', 'reu preso', 'contrafe', 'citacao por mandado'],
 'pp-366-367': ['suspensos o processo', 'prazo prescricional', 'revelia', 'producao antecipada'],
 'pp-intima': ['intimacao do defensor', 'defensor nomeado', 'intimacao pessoal', 'intimacoes'],
 'pp-parente3': ['terceiro grau', 'juizos coletivos', 'serventuarios e funcionarios da justica'],
 'pp-afinidade': ['parentesco por afinidade', 'dissolucao do casamento', 'afinidade'],
 'pp-susp-criada': ['injuriar o juiz', 'privativamente a acao penal publica', 'forca publica'],
 'pp-rejeita': ['rejeicao da denuncia', 'denuncia sera rejeitada', 'denuncia inepta'],
 'pp-absolve': ['absolvicao sumaria', 'absolver sumariamente'],
 'pp-resposta': ['resposta a acusacao', 'responder a acusacao'],
 'pp-aij': ['audiencia de instrucao e julgamento', 'alegacoes finais', 'memoriais'],
 'cp-usurpa': ['usurpacao de funcao publica', 'usurpacao de funcao', 'usurpar'],
 'cp-edital-livro': ['inutilizacao de edital', 'subtracao ou inutilizacao de livro', 'edital afixado', 'conspurcar'],
 'cp-coisa-propria': ['coisa propria', 'determinacao judicial ou convencao'],
 'cp-sigilo': ['violacao de sigilo funcional', 'sigilo funcional', 'emprestimo de senha', 'acesso restrito'],
 'cp-abandono': ['abandono de funcao', 'abandonar cargo publico', 'exercicio funcional ilegalmente antecipado', 'faixa de fronteira'],
 'cp-outros-func': ['violencia arbitraria', 'aparelho telefonico', 'sigilo de proposta de concorrencia', 'proposta de concorrencia'],
 'cp-dados': ['insercao de dados falsos', 'sistema de informacoes', 'programa de informatica', 'dados falsos'],
 'cp-corrup-formas': ['corrupcao passiva privilegiada', 'pedido ou influencia de outrem'],
 'cp-extravio': ['extravio', 'sonegacao ou inutilizacao de livro', 'emprego irregular de verbas', 'livro oficial'],
 'cp-doc-equip': ['documento publico por equiparacao', 'testamento particular', 'livros mercantis', 'titulo ao portador'],
 'cp-uso-supressao': ['uso de documento falso', 'supressao de documento'],
 'cp-atestados': ['atestado medico falso', 'certidao ou atestado ideologicamente falso', 'falsidade de atestado medico', 'atestado falso'],
 'cp-papeis': ['falsificacao de papeis publicos', 'papeis publicos', 'vale postal', 'selo destinado a controle tributario'],
 'ns-prioridade': ['atendimento prioritario', 'crianca de colo', 'lactantes'],
 'ns-escritura': ['escrituracao', 'corretivo', 'rasura', 'entrelinhas', 'chancela'],
 'ns-livros': ['auditoria semanal', 'livros obrigatorios', 'classificadores', 'escrivao judicial'],
 'ns-assinatura': ['por ordem do juiz', 'alvara de soltura', 'subscricao do juiz'],
 'if-word-quebras': ['quebra de pagina', 'quebra de secao', 'quebra de coluna', 'sumario', 'legenda', 'numeracao de paginas', 'caixa de texto'],
 'if-excel-graf': ['grafico do excel', 'xlsm', 'imprimir titulos', 'folha de grafico'],
 'if-onedrive': ['onedrive', 'arquivos sob demanda', 'sempre manter neste dispositivo'],
 'if-teams': ['teams', 'canal privado', 'reuniao', 'gravacao da reuniao'],
 'pt-paronimos': ['paronimos', 'paronimo', 'ratificar', 'retificar', 'eminente', 'iminente', 'descriminar'],
 'pt-inferencia': ['inferencia', 'inferencias', 'depreende', 'infere', 'informacoes literais', 'extrapola'],
 'pt-contexto': ['vocabulario contextual', 'sentido contextual', 'sentido da palavra'],
 'pt-figurado': ['sentido figurado', 'metafora', 'metonimia', 'ironia', 'hiperbole', 'figura de linguagem'],
 'pt-ponto-vista': ['ponto de vista', 'opiniao do autor', 'tese do autor'],
 'rl-seq-dif': ['sequencia numerica', 'sequencias numericas', 'proximo termo', 'termo da sequencia'],
 'rl-seq-alt': ['intercalada', 'intercaladas', 'alternada'],
 'rl-seq-letras': ['sequencia de letras', 'alfabeto'],
 'rl-seq-ciclo': ['sequencia figural', 'sequencias figurais', 'resto da divisao', 'ciclo'],
 'mt-bhaskara': ['segundo grau', '2o grau', 'bhaskara', 'delta', 'raizes'],
 'mt-sistema': ['sistema de equacoes', 'sistemas do 1o grau', 'sistema do 1o grau'],
 'mt-graficos': ['grafico', 'graficos', 'variacao percentual', 'pontos percentuais'],
 'pp-defensor': ['defensor dativo', 'defensor', 'acusado e defensor', 'sem defensor'],
 'pp-sumario': ['procedimento sumario', 'rito sumario'],
 'pp-restauracao': ['restauracao de autos', 'autos extraviados'],
 'cpc-recursos': ['recursos cabiveis', 'rol de recursos', 'agravo interno', 'embargos de divergencia'],
 'cpc-apelacao': ['efeito suspensivo', 'apelacao'],
 'cpc-agravo': ['agravo de instrumento', 'decisoes interlocutorias'],
 'cpc-adesivo': ['recurso adesivo', 'adesivo'],
 'cpc-citacao': ['citacao', 'hora certa', 'citacao por edital', 'citacao eletronica'],
 'cpc-inicio-prazo': ['inicio do prazo', 'juntada', 'aviso de recebimento', 'dia do comeco do prazo'],
 'cpc-cumprimento': ['cumprimento de sentenca', 'multa de dez por cento', 'pagamento voluntario'],
 'cpc-merito': ['sem resolucao de merito', 'com resolucao de merito', 'litispendencia', 'perempcao'],
 'cp-identidade': ['falsa identidade', 'documento de identidade alheia', 'identidade alheia'],
 'cp-certame': ['certame', 'fraudes em certames', 'conteudo sigiloso', 'fraude em concurso'],
 'cp-coacao': ['coacao no curso do processo', 'exercicio arbitrario', 'proprias maos'],
 'cp-fraude-proc': ['fraude processual', 'inovar artificiosamente'],
 'cp-suborno': ['corrupcao de testemunha', 'suborno de testemunha'],
 'cf-inafianc': ['inafiancavel', 'inafiancaveis', 'imprescritivel', 'imprescritiveis', 'graca ou anistia'],
 'cf-penas': ['penas proibidas', 'pena de morte', 'carater perpetuo', 'banimento', 'trabalhos forcados'],
 'cf-extradicao': ['extradicao', 'extraditado'],
 'cf-concurso': ['validade do concurso', 'prazo de validade', 'concurso publico'],
 'cf-confianca': ['funcao de confianca', 'funcoes de confianca', 'cargo em comissao', 'cargos em comissao'],
 'cf-compulsoria': ['aposentadoria compulsoria', 'compulsoria', 'aposentadoria'],
 'pp-juri-fase1': ['pronuncia', 'impronuncia', 'absolvicao sumaria', 'desclassificacao'],
 'cpc-evidencia': ['tutela da evidencia', 'tutela de evidencia'],
 'je-partes': ['nao poderao ser partes', 'partes no juizado', 'massa falida', 'insolvente civil'],
 'imp-sancoes': ['sancoes da improbidade', 'suspensao dos direitos politicos', 'multa civil', 'proibicao de contratar'],
 'sp-acumula': ['acumulacao', 'acumular'],
 'sp-deveres': ['deveres do funcionario', 'proibicoes', 'proibido ao funcionario', 'manifestamente ilegais'],
 'pt-regencia': ['assistir', 'visar', 'aspirar', 'regencia verbal'],
 'pt-regencia2': ['obedecer', 'preferir', 'implicar', 'regencia verbal'],
 'pt-haver': ['verbo haver', 'haver impessoal', 'verbos impessoais', 'verbo fazer'],
 'pt-se': ['particula apassivadora', 'indice de indeterminacao', 'voz passiva sintetica', 'pronome se'],
 'if-excel-se': ['procv', 'somase', 'cont se', 'funcao se', 'funcoes do excel'],
 'if-word': ['alinhamento', 'centralizar', 'justificar'],
 'rl-diagramas': ['diagramas', 'diagrama logico', 'conjuntos', 'venn'],
 'mt-regra3': ['regra de tres', 'inversamente proporcional', 'diretamente proporcional'],
 'mt-media': ['media ponderada', 'media aritmetica'],
 'mt-pitagoras': ['pitagoras', 'triangulo retangulo', 'hipotenusa'],
 'tj-eproc-cs': ['cumprimento de sentenca', 'sistema legado'],
 'tj-eproc-queda': ['indisponibilidade do eproc', 'eproc fora do ar', 'indisponibilidade do sistema eproc'],
 'tj-saj-queda': ['indisponibilidade severa', 'indisponibilidade do sistema'],
 'tj-prazo-eletr': ['tempestiva', 'tempestividade', 'hora oficial de brasilia'],
 'tj-tele-quem': ['vedada a participacao em teletrabalho', 'nao pode teletrabalhar', 'teletrabalho e estagio probatorio'],
 'tj-tele-limite': ['teletrabalho', 'auxilio transporte'],
 'tj-carreira': ['progressao', 'promocao', 'institutos da carreira', 'lc 1 111'],
 'tj-correicao': ['correicao', 'correicoes', 'visita correcional'],
 'tj-disciplina': ['apuracao preliminar', 'procedimento disciplinar'],
 'tj-cartorio': ['autuacao', 'conclusao dos autos', 'certidoes', 'certidao de objeto e pe'],
 'tj-recesso': ['recesso', 'orgao especial', '20 de dezembro'],
 'cf-casa': ['inviolabilidade de domicilio', 'inviolabilidade domiciliar', 'asilo inviolavel', 'consentimento do morador', 'casa e asilo'],
 'cf-nato-cargos': ['privativos de brasileiro nato', 'cargos privativos', 'privativo de nato', 'privativos de nato'],
 'cf-nato-quem': ['brasileiro nato', 'brasileiros natos', 'nacionalidade originaria', 'nacionalidade primaria'],
 'cf-natu': ['naturalizacao', 'residencia por um ano', 'quinze anos ininterruptos', 'nacionalidade secundaria'],
 'cf-limpe': ['limpe', 'principios expressos', 'legalidade impessoalidade'],
 'cf-acumula': ['acumulacao de cargos', 'acumular cargos', 'acumulacao remunerada'],
 'cf-estavel': ['estabilidade', 'servidor estavel', 'avaliacao especial de desempenho'],
 'cf-reintegra': ['reintegracao', 'reintegrado', 'reconducao', 'reconduzido'],
 'cf-mandato': ['mandato eletivo', 'servidor eleito', 'mandato federal', 'mandato de vereador', 'vereador'],
 'cf-gratis': ['gratuidade', 'sao gratuitas', 'gratuitas as acoes'],
 'cf-remedios': ['mandado de seguranca', 'mandado de injuncao', 'habeas data', 'remedio constitucional cabivel'],
 'cf-prisao-civil': ['prisao civil', 'depositario infiel'],
 'cf-sociais': ['direitos sociais'],
 'cf-judiciario': ['orgaos do poder judiciario', 'orgaos do judiciario'],
 'cp-verbos': ['concussao', 'corrupcao passiva'],
 'cp-ativa': ['corrupcao ativa'],
 'cp-peculato-culposo': ['peculato culposo'],
 'cp-peculato': ['peculato', 'peculato furto', 'peculato desvio'],
 'cp-prevarica': ['prevaricacao', 'condescendencia criminosa', 'advocacia administrativa'],
 'cp-funcionario': ['funcionario publico para os efeitos penais', 'conceito de funcionario publico', 'funcionario publico por equiparacao', 'equiparado a funcionario publico'],
 'cp-resist': ['resistencia', 'desobediencia', 'desacato'],
 'cp-falsidade': ['falsidade ideologica', 'falsidade material', 'falsificacao de documento'],
 'cp-justica': ['denunciacao caluniosa', 'comunicacao falsa de crime', 'autoacusacao falsa', 'auto acusacao falsa'],
 'cp-falso-test': ['falso testemunho', 'falsa pericia'],
 'pp-ritos': ['procedimento ordinario', 'procedimento sumario', 'rito ordinario', 'rito sumario', 'sumarissimo'],
 'pp-prazos-rec': ['recurso em sentido estrito', 'prazo da apelacao', 'prazo de apelacao', 'embargos infringentes', 'carta testemunhavel'],
 'pp-quesitos': ['quesitos do juri', 'ordem dos quesitos', 'quesitacao'],
 'pp-citacao': ['citacao por edital', 'citacao com hora certa', 'hora certa'],
 'pp-hc': ['habeas corpus'],
 'pp-imp-susp': ['impedimento do juiz', 'suspeicao do juiz', 'juiz suspeito', 'juiz impedido'],
 'jecrim': ['menor potencial ofensivo', 'suspensao condicional do processo', 'transacao penal'],
 'je-principios': ['oralidade', 'criterios do juizado', 'principios do juizado'],
 'cpc-prazos': ['dias uteis', 'embargos de declaracao', 'prazo recursal', 'prazo para recorrer'],
 'cpc-revelia': ['revelia', 'revel'],
 'cpc-urgencia': ['tutela de urgencia', 'tutela antecipada', 'tutela provisoria', 'tutela cautelar'],
 'cpc-imp-susp': ['suspeicao', 'impedimento do juiz', 'foro intimo'],
 'je-valores': ['salarios minimos', 'juizado especial civel', 'juizado da fazenda', 'juizados da fazenda'],
 'imp-tipos': ['enriquecimento ilicito', 'lesao ao erario', 'prejuizo ao erario', 'contra os principios da administracao', 'tipos de improbidade', 'improbidade culposa'],
 'imp-prescr': ['prescricao intercorrente', 'prescreve em 8', 'oito anos', 'prescricao da improbidade'],
 'sp-penas': ['penas disciplinares', 'penalidades disciplinares', 'repreensao', 'cassacao de aposentadoria'],
 'sp-multa': ['convertida em multa', 'converter em multa', 'conversao da suspensao', 'suspensao em multa'],
 'sp-posse': ['posse e exercicio', 'prazo para posse', 'prazo de posse', 'entrar em exercicio', 'entra em exercicio', 'tornado sem efeito', 'nomeacao sem efeito'],
 'sp-reab': ['reincidencia', 'nova investidura'],
 'sp-pad': ['sindicancia', 'apuracao preliminar'],
 'pt-crase': ['crase antes de nome de lugar', 'nome de lugar', 'toponimo'],
 'pt-crase-masc': ['crase'],
 'pt-proclise': ['proclise', 'colocacao pronominal', 'enclise', 'palavra atrativa'],
 'pt-virgula': ['virgula entre sujeito e verbo', 'separar o sujeito', 'sujeito do verbo', 'entre sujeito e verbo'],
 'pt-adj': ['oracao adjetiva', 'adjetiva explicativa', 'adjetiva restritiva'],
 'pt-concessiva': ['concessiva', 'concessivo', 'concessivas', 'conectivos concessivos'],
 'pt-porques': ['porques', 'uso do porque', 'uso dos porques'],
 'rl-neg-se': ['negacao do condicional', 'negacao da condicional', 'negar o condicional', 'negacao de condicional'],
 'rl-eq-se': ['contrapositiva', 'se nao p', 'equivalencia do condicional', 'equivalencia da disjuncao', 'equivalente ao condicional', 'neymar'],
 'rl-morgan': ['de morgan'],
 'rl-quant': ['quantificador', 'quantificadores', 'proposicao categorica', 'proposicoes categoricas'],
 'if-cifrao': ['referencia absoluta', 'referencia relativa', 'referencia mista', 'cifrao', 'referencias absolutas', 'referencias relativas'],
 'if-cco': ['cco', 'copia oculta'],
 'if-busca': ['operadores de busca', 'operador de busca', 'filetype', 'busca avancada'],
 'if-win': ['atalhos do windows', 'atalho do windows', 'tecla windows', 'tecla do windows', 'logotipo do windows'],
 'mt-juros': ['juros simples'],
 'mt-pct': ['aumentos sucessivos', 'descontos sucessivos', 'percentuais sucessivos'],
 'rl-vm': ['verdades e mentiras', 'verdade e mentira', 'mentiroso', 'mentirosos', 'mentem', 'so 1 falsa', 'uma falsa'],
 'rl-cascata': ['premissas verdadeiras', 'resolva em cascata', 'propague', 'deducao com conectivos', 'so tem 1 jeito'],
 'rl-conect': ['valor logico', 'ou exclusivo', 'bicondicional', 'disjuncao exclusiva'],
 'rl-mmc': ['mmc', 'mdc', 'plantao', 'plantoes', 'coincidir', 'coincidem'],
 'mt-resto': ['dos demais', 'do restante', 'do que sobrou', 'sobre o resto'],
 'rl-contraex': ['contraexemplo', 'contra-exemplo', 'irracionais', 'racionais e irracionais'],
 'rl-assoc': ['associacoes', 'associacao', 'mesa circular', 'pistas diretas', 'relacionamentos e associacoes'],
 'rl-pfc': ['principio multiplicativo', 'analise combinatoria', 'arranjo', 'combinacao'],
 'mt-areas': ['geometria plana', 'trapezio', 'trapezios', 'area de cada'],
 'pt-derivacao': ['formacao de palavras', 'derivacao', 'sufixo', 'prefixo', 'parassintetica', 'derivacao impropria'],
 'pt-conc-posp': ['sujeito posposto', 'verbo antes do sujeito', 'concorda com o sujeito'],
 'pt-conc-nom': ['concordancia nominal', 'e proibido entrada', 'e proibida a', 'bastante', 'em anexo', 'anexas', 'meio cansada'],
 'pt-vozes': ['voz passiva', 'voz ativa', 'vozes verbais', 'passiva analitica', 'passiva sintetica'],
 'if-chrome': ['google chrome', 'chrome', 'teclas de atalho do navegador', 'janela anonima', 'guia anonima'],
 'cp-exacao': ['excesso de exacao', 'tributo indevido', 'meio vexatorio'],
 'cp-descaminho': ['descaminho', 'contrabando'],
 'cp-prestigio': ['trafico de influencia', 'exploracao de prestigio'],
 'pp-perdao': ['perdao', 'renuncia', 'querelado'],
 'pp-decadencia': ['decadencia', 'decai', 'prazo decadencial', 'seis meses'],
 'pp-inq-prazo': ['prazo do inquerito', 'conclusao do inquerito', 'inquerito policial'],
 'pp-flagrante': ['flagrante proprio', 'flagrante improprio', 'flagrante presumido', 'flagrante ficto', 'quase flagrante'],
 'pp-preventiva': ['prisao preventiva', 'preventiva'],
 'cpc-serventuario': ['serventuario', 'autos conclusos', 'conclusos'],
 'cpc-juiz': ['despachos', 'decisoes interlocutorias', 'prazo do juiz', 'prazos do juiz'],
 'cpc-horario': ['das 6 as 20', '6 (seis) as 20', 'ferias forenses', '20 de dezembro', 'horario dos atos'],
 'cpc-escrivao': ['escrivao', 'chefe de secretaria'],
 'cpc-segredo': ['segredo de justica'],
 'cpc-compet': ['incompetencia absoluta', 'incompetencia relativa', 'competencia relativa', 'prorroga'],
 'cf-prisao': ['presuncao de inocencia', 'transito em julgado', 'permanecer calado', 'ordem escrita e fundamentada', 'direito ao silencio'],
 'cf-idades': ['idade minima', 'elegibilidade', 'condicoes de elegibilidade'],
 'cf-voto': ['alistamento eleitoral', 'voto facultativo', 'alistamento', 'inalistaveis', 'conscritos'],
 'cf-resp': ['responsabilidade objetiva', 'responsabilidade civil do estado', 'direito de regresso', 'acao regressiva'],
 'cf-juiz': ['vitaliciedade', 'inamovibilidade', 'irredutibilidade', 'garantias da magistratura', 'quarentena'],
 'cf-publico': ['fundamentadas todas as decisoes', 'publicidade dos julgamentos'],
 'je-recurso': ['recurso inominado', 'turma recursal', 'preparo', 'desercao'],
 'je-citacao': ['citacao no juizado', 'citacao por edital no juizado', 'aviso de recebimento em mao propria'],
 'je-extincao': ['extincao do processo', 'incompetencia territorial', 'deixar de comparecer'],
 'jecrim-transacao': ['transacao penal', 'audiencia preliminar', 'pena restritiva'],
}

# ---------------- 9ª leva (22/12/2026, rodada 7 de 20): Penal, as lacunas do edital do TJ-SP ----------------
bz('cp-identidade', 'Direito Penal', 'CP, arts. 307, 308 e 311-A — falsa identidade e fraudes em certames', 'Falsa identidade x documento alheio', 'FINGIU SER = 307 · USOU OU EMPRESTOU O DOCUMENTO = 308',
   [['307', 'Atribuir-se ou atribuir a terceiro falsa identidade, para obter vantagem ou causar dano: detenção de 3 meses a 1 ano, OU multa'],
    ['308', 'Usar como próprio documento de identidade alheio (passaporte, título, reservista) ou CEDER o seu para outro usar: detenção de 4 meses a 2 anos, E multa']],
   'Os dois são subsidiários: só valem se o fato não for crime mais grave.',
   'Emprestar a própria identidade para outro usar também é 308.', 'CP, arts. 307 e 308',
   [('LEI-CP', '307', 'Atribuir-se ou atribuir a terceiro falsa identidade para obter vantagem, em proveito próprio ou alheio, ou para causar dano a outrem'),
    ('LEI-CP', '308', 'Usar, como próprio, passaporte, título de eleitor, caderneta de reservista ou qualquer documento de identidade alheia ou ceder a outrem'),
    ('LEI-CP', '307', 'se o fato não constitui elemento de crime mais grave')])
bz('cp-certame', 'Direito Penal', 'CP, arts. 307, 308 e 311-A — falsa identidade e fraudes em certames', 'Fraude em certame de interesse público', 'USOU OU DIVULGOU O SIGILOSO · QUEM FACILITA RESPONDE IGUAL',
   [['CON', 'Concurso público'], ['AVA', 'Avaliação ou exame públicos'], ['SUP', 'Processo seletivo para o ensino superior'], ['LEI', 'Exame ou processo seletivo previsto em lei'], ['FAC', 'Quem permite ou facilita o acesso não autorizado: mesmas penas']],
   'Utilizar ou divulgar conteúdo sigiloso para beneficiar alguém ou comprometer o certame: reclusão de 1 a 4 anos e multa.',
   '“Vazar o gabarito do vestibular não é crime do art. 311-A” = ERRADO.', 'CP, art. 311-A',
   [('LEI-CP', '311-A', 'Utilizar ou divulgar, indevidamente, com o fim de beneficiar a si ou a outrem, ou de comprometer a credibilidade do certame, conteúdo sigiloso de'),
    ('LEI-CP', '311-A', 'processo seletivo para ingresso no ensino superior'), ('LEI-CP', '311-A', 'Nas mesmas penas incorre quem permite ou facilita, por qualquer meio, o acesso de pessoas não autorizadas')])
bz('cp-coacao', 'Direito Penal', 'CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça', 'Coação no curso do processo x exercício arbitrário', 'AMEAÇOU QUEM ATUA NO PROCESSO = 344 · FEZ JUSTIÇA COM AS PRÓPRIAS MÃOS = 345',
   [['344', 'Violência ou grave ameaça contra autoridade, parte ou quem atua em processo judicial, policial, administrativo ou arbitral: reclusão de 1 a 4 anos'],
    ['345', 'Satisfazer pretensão, mesmo legítima, pelas próprias mãos: detenção de 15 dias a 1 mês'], ['Q', 'No 345 sem violência: só se procede mediante queixa']],
   'Pretensão legítima não salva o 345: o crime é fazer por conta própria.',
   '“Exercício arbitrário sem violência é ação pública incondicionada” = ERRADO.', 'CP, arts. 344 e 345',
   [('LEI-CP', '344', 'Usar de violência ou grave ameaça, com o fim de favorecer interesse próprio ou alheio, contra autoridade, parte, ou qualquer outra pessoa que funciona ou é chamada a intervir em processo judicial, policial ou administrativo, ou em juízo arbitral'),
    ('LEI-CP', '345', 'Fazer justiça pelas próprias mãos, para satisfazer pretensão, embora legítima, salvo quando a lei o permite'), ('LEI-CP', '345', 'Se não há emprego de violência, somente se procede mediante queixa')])
bz('cp-fraude-proc', 'Direito Penal', 'CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça', 'Fraude processual e desobediência à decisão', 'MEXEU NA CENA = 347 (DOBRO NO PENAL) · VOLTOU A EXERCER O QUE O JUIZ TIROU = 359',
   [['347', 'Inovar artificiosamente o estado de lugar, coisa ou pessoa para enganar o juiz ou o perito, em processo civil ou administrativo'], ['2x', 'Se for para processo penal, ainda que não iniciado: pena em dobro'],
    ['359', 'Exercer função, atividade, direito ou autoridade de que foi suspenso ou privado por decisão judicial']],
   'Fraude processual pede processo civil ou administrativo pendente; no penal basta o processo que ainda vai começar.',
   'Lavar a cena do crime antes da polícia chegar → 347, com pena em dobro.', 'CP, arts. 347 e 359',
   [('LEI-CP', '347', 'Inovar artificiosamente, na pendência de processo civil ou administrativo, o estado de lugar, de coisa ou de pessoa, com o fim de induzir a erro o juiz ou o perito'),
    ('LEI-CP', '347', 'Se a inovação se destina a produzir efeito em processo penal, ainda que não iniciado, as penas aplicam-se em dobro'),
    ('LEI-CP', '359', 'Exercer função, atividade, direito, autoridade ou múnus, de que foi suspenso ou privado por decisão judicial')])
bz('cp-suborno', 'Direito Penal', 'CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça', 'Comprar a testemunha', 'QUEM PAGA A TESTEMUNHA = 343 (PENA MAIOR QUE A DELA)',
   [['343', 'Dar, oferecer ou prometer vantagem a testemunha, perito, contador, tradutor ou intérprete para mentir ou calar: reclusão de 3 a 4 anos'],
    ['+', 'Aumenta de 1/6 a 1/3 se for para prova em processo penal ou civil com entidade da administração pública']],
   'Quem suborna responde pelo 343; a testemunha que mente responde pelo falso testemunho (342).',
   'Oferecer e a testemunha recusar já consuma o 343 (basta oferecer ou prometer).', 'CP, art. 343',
   [('LEI-CP', '343', 'Dar, oferecer ou prometer dinheiro ou qualquer outra vantagem a testemunha, perito, contador, tradutor ou intérprete, para fazer afirmação falsa, negar ou calar a verdade'),
    ('LEI-CP', '343', 'As penas aumentam-se de um sexto a um terço')])


# ---------------- 10ª leva (22/12/2026, rodada 8 de 20): CPC que faltava no edital do TJ-SP ----------------
bz('cpc-recursos', 'Direito Processual Civil', 'CPC, arts. 994 a 1.026 — recursos', 'Os 9 recursos do CPC', 'APELAÇÃO · 3 AGRAVOS · 2 EMBARGOS · RO · RESP · RE',
   [['A', 'Apelação'], ['AI', 'Agravo de instrumento'], ['AINT', 'Agravo interno'], ['ED', 'Embargos de declaração'], ['RO', 'Recurso ordinário'], ['RESP', 'Recurso especial'], ['RE', 'Recurso extraordinário'], ['ARE', 'Agravo em recurso especial ou extraordinário'], ['EDIV', 'Embargos de divergência']],
   'São 9; embargos infringentes e agravo retido não existem mais no CPC.',
   '“Agravo retido” ou “embargos infringentes” na lista do CPC = ERRADO.', 'CPC, art. 994',
   [('LEI-CPC', '994', 'apelação; II - agravo de instrumento; III - agravo interno; IV - embargos de declaração; V - recurso ordinário; VI - recurso especial; VII - recurso extraordinário; VIII - agravo em recurso especial ou extraordinário; IX - embargos de divergência')])
bz('cpc-apelacao', 'Direito Processual Civil', 'CPC, arts. 994 a 1.026 — recursos', 'Apelação: quando a sentença vale na hora', 'REGRA SUSPENDE · EXCEÇÃO: ALIMENTOS, TUTELA, INTERDIÇÃO, TERRAS, ARBITRAGEM, EMBARGOS',
   [['SUS', 'Regra: a apelação tem efeito suspensivo'], ['ALI', 'Produz efeito já: condena a pagar alimentos'], ['TUT', 'Confirma, concede ou revoga tutela provisória'], ['INT', 'Decreta a interdição'],
    ['TER', 'Homologa divisão ou demarcação de terras'], ['ARB', 'Julga procedente a instituição de arbitragem'], ['EMB', 'Extingue ou julga improcedentes os embargos do executado']],
   'Nesses casos o apelado pode pedir o cumprimento provisório logo após a publicação.',
   '“Sentença de alimentos: apelação com efeito suspensivo” = ERRADO.', 'CPC, art. 1.012',
   [('LEI-CPC', '1.012', 'A apelação terá efeito suspensivo'), ('LEI-CPC', '1.012', 'condena a pagar alimentos'), ('LEI-CPC', '1.012', 'confirma, concede ou revoga tutela provisória'), ('LEI-CPC', '1.012', 'decreta a interdição')])
bz('cpc-agravo', 'Direito Processual Civil', 'CPC, arts. 994 a 1.026 — recursos', 'Agravo de instrumento: os que mais caem', 'TUTELA · MÉRITO · GRATUIDADE · DESCONSIDERAÇÃO · TERCEIROS',
   [['TUT', 'Tutelas provisórias'], ['MER', 'Mérito do processo'], ['GRA', 'Rejeição da gratuidade ou acolhimento da revogação'], ['DES', 'Incidente de desconsideração da personalidade jurídica'], ['TER', 'Admissão ou inadmissão de intervenção de terceiros']],
   'Interlocutória fora do rol do art. 1.015 não preclui: vai na preliminar da apelação ou nas contrarrazões.',
   'Decisão que NEGA a gratuidade: agravo; a que CONCEDE: não está no rol.', 'CPC, arts. 1.009 e 1.015',
   [('LEI-CPC', '1.015', 'Cabe agravo de instrumento contra as decisões interlocutórias que versarem sobre'), ('LEI-CPC', '1.015', 'incidente de desconsideração da personalidade jurídica'),
    ('LEI-CPC', '1.015', 'rejeição do pedido de gratuidade da justiça ou acolhimento do pedido de sua revogação'), ('LEI-CPC', '1.015', 'admissão ou inadmissão de intervenção de terceiros'),
    ('LEI-CPC', '1.009', 'não são cobertas pela preclusão e devem ser suscitadas em preliminar de apelação')])
bz('cpc-adesivo', 'Direito Processual Civil', 'CPC, arts. 994 a 1.026 — recursos', 'Recurso adesivo', 'OS DOIS PERDERAM · NO PRAZO DA RESPOSTA · CAI JUNTO',
   [['2', 'Só quando autor e réu ficaram vencidos'], ['PRA', 'Interposto no prazo de responder ao recurso do outro'], ['SUB', 'Subordinado ao recurso principal: se este não for conhecido, o adesivo cai'], ['ONDE', 'Cabe na apelação, no recurso especial e no extraordinário']],
   'Adesivo segue a sorte do recurso independente.',
   '“Cabe adesivo em agravo de instrumento” = ERRADO.', 'CPC, art. 997',
   [('LEI-CPC', '997', 'Sendo vencidos autor e réu, ao recurso interposto por qualquer deles poderá aderir o outro'), ('LEI-CPC', '997', 'O recurso adesivo fica subordinado ao recurso independente'),
    ('LEI-CPC', '997', 'no prazo de que a parte dispõe para responder'), ('LEI-CPC', '997', 'será admissível na apelação, no recurso extraordinário e no recurso especial'),
    ('LEI-CPC', '997', 'não será conhecido, se houver desistência do recurso principal ou se for ele considerado inadmissível')])
bz('cpc-citacao', 'Direito Processual Civil', 'CPC, arts. 236 a 275 — comunicação dos atos: cartas, citação e intimações', 'Citação no CPC', 'ELETRÔNICA PRIMEIRO · 2 VEZES E SUSPEITA = HORA CERTA · INCERTO = EDITAL',
   [['ELE', 'Preferencialmente por meio eletrônico, em até 2 dias úteis da decisão'], ['HC', 'Hora certa: o oficial procurou 2 vezes, suspeita de ocultação, avisa família ou vizinho e volta no dia útil seguinte'],
    ['POR', 'Em condomínio ou loteamento com portaria, vale o aviso ao porteiro'], ['EDI', 'Edital: citando desconhecido ou incerto, ou lugar ignorado, incerto ou inacessível']],
   'Hora certa pede duas procuras E suspeita de ocultação.',
   '“Uma tentativa basta para a hora certa” = ERRADO.', 'CPC, arts. 246, 252 e 256',
   [('LEI-CPC', '246', 'A citação será feita preferencialmente por meio eletrônico, no prazo de até 2 (dois) dias úteis'),
    ('LEI-CPC', '252', 'Quando, por 2 (duas) vezes, o oficial de justiça houver procurado o citando em seu domicílio ou residência sem o encontrar, deverá, havendo suspeita de ocultação'),
    ('LEI-CPC', '252', 'será válida a intimação a que se refere o caput feita a funcionário da portaria'), ('LEI-CPC', '256', 'quando desconhecido ou incerto o citando')])
bz('cpc-inicio-prazo', 'Direito Processual Civil', 'CPC, arts. 236 a 275 — comunicação dos atos: cartas, citação e intimações', 'Quando o prazo começa', 'CORREIO = JUNTOU O AR · OFICIAL = JUNTOU O MANDADO · ESCRIVÃO = NO ATO · EDITAL = FIM DA DILAÇÃO',
   [['AR', 'Pelo correio: data da juntada do aviso de recebimento'], ['MAN', 'Por oficial de justiça: data da juntada do mandado cumprido'], ['ESC', 'Por ato do escrivão: a própria data da citação ou intimação'], ['EDI', 'Por edital: dia útil seguinte ao fim do prazo do edital']],
   'Correio e oficial contam da JUNTADA, não do dia em que a parte recebeu.',
   '“Prazo conta da data em que o réu assinou o AR” = ERRADO.', 'CPC, art. 231',
   [('LEI-CPC', '231', 'a data de juntada aos autos do aviso de recebimento, quando a citação ou a intimação for pelo correio'), ('LEI-CPC', '231', 'a data de juntada aos autos do mandado cumprido'),
    ('LEI-CPC', '231', 'a data de ocorrência da citação ou da intimação, quando ela se der por ato do escrivão'), ('LEI-CPC', '231', 'o dia útil seguinte ao fim da dilação assinada pelo juiz')])
bz('cpc-cumprimento', 'Direito Processual Civil', 'CPC, arts. 509 a 538 — liquidação e cumprimento de sentença', 'Cumprimento de sentença: não pagou em 15 dias', '15 DIAS · +10% MULTA · +10% HONORÁRIOS',
   [['15', 'Intimado, o executado tem 15 dias para pagar'], ['10M', 'Não pagou: multa de 10%'], ['10H', 'E honorários de advogado de 10%'], ['PAR', 'Pagou parte: a multa e os honorários incidem só sobre o restante']],
   'Começa a requerimento do exequente.',
   '“Multa de 10% OU honorários de 10%” = ERRADO: são os dois.', 'CPC, art. 523',
   [('LEI-CPC', '523', 'sendo o executado intimado para pagar o débito, no prazo de 15 (quinze) dias'), ('LEI-CPC', '523', 'o débito será acrescido de multa de dez por cento e, também, de honorários de advogado de dez por cento')])
bz('cpc-merito', 'Direito Processual Civil', 'CPC, arts. 358 a 508 — audiência, provas, sentença e coisa julgada', 'Sentença com ou sem mérito', 'SEM: INICIAL INDEFERIDA, PARADO 1 ANO, ABANDONO 30 DIAS, LITISPENDÊNCIA · COM: PEDIDO, PRESCRIÇÃO, ACORDO',
   [['SEM', 'Sem mérito: indefere a inicial; parado mais de 1 ano; autor abandona por mais de 30 dias; perempção, litispendência ou coisa julgada; falta de legitimidade ou interesse'],
    ['COM', 'Com mérito: acolhe ou rejeita o pedido; decadência ou prescrição; homologa reconhecimento, transação ou renúncia']],
   'Prescrição e decadência resolvem o mérito.',
   '“Reconhecida a prescrição, extingue sem resolução de mérito” = ERRADO.', 'CPC, arts. 485 e 487',
   [('LEI-CPC', '485', 'o processo ficar parado durante mais de 1 (um) ano por negligência das partes'), ('LEI-CPC', '485', 'o autor abandonar a causa por mais de 30 (trinta) dias'),
    ('LEI-CPC', '487', 'decidir, de ofício ou a requerimento, sobre a ocorrência de decadência ou prescrição')])

# ---------------- 11ª leva (22/12/2026, rodada 9 de 20): CPP que faltava no edital do TJ-SP ----------------
bz('pp-defensor', 'Direito Processual Penal', 'CPP, arts. 261 a 267 — acusado e defensor', 'Acusado e defensor', 'NINGUÉM SEM DEFENSOR · JUIZ NOMEIA · RICO PAGA O DATIVO · SEM PROCURAÇÃO NO INTERROGATÓRIO',
   [['SEM', 'Nenhum acusado, mesmo ausente ou foragido, é processado ou julgado sem defensor'], ['NOM', 'Sem defensor, o juiz nomeia; o acusado pode trocar a qualquer tempo ou se defender se for advogado'],
    ['PAG', 'Acusado que não é pobre paga os honorários do dativo'], ['PRO', 'Indicou o defensor no interrogatório: dispensa procuração'], ['PAR', 'Parente do juiz não funciona como defensor']],
   'Defensor que abandona sem justo motivo comunicado ao juiz responde por infração disciplinar.',
   '“Réu foragido pode ser julgado sem defensor” = ERRADO.', 'CPP, arts. 261 a 267',
   [('LEI-CPP', '261', 'Nenhum acusado, ainda que ausente ou foragido, será processado ou julgado sem defensor'), ('LEI-CPP', '263', 'O acusado, que não for pobre, será obrigado a pagar os honorários do defensor dativo'),
    ('LEI-CPP', '266', 'A constituição de defensor independerá de instrumento de mandato, se o acusado o indicar por ocasião do interrogatório'), ('LEI-CPP', '267', 'não funcionarão como defensores os parentes do juiz'),
    ('LEI-CPP', '265', 'O defensor não poderá abandonar o processo sem justo motivo, previamente comunicado ao juiz')])
bz('pp-sumario', 'Direito Processual Penal', 'CPP, arts. 531 a 538 e 541 a 548 — procedimento sumário e restauração de autos', 'Procedimento sumário', 'MENOS DE 4 ANOS · AUDIÊNCIA EM 30 DIAS · 5 TESTEMUNHAS',
   [['-4', 'Sumário: pena máxima inferior a 4 anos (4 ou mais = ordinário)'], ['30', 'Audiência de instrução e julgamento em até 30 dias'], ['5', 'Até 5 testemunhas da acusação e 5 da defesa (no ordinário são 8)'], ['JEC', 'O que vem do JECrim para o juízo comum segue o sumário']],
   'Na audiência: ofendido, testemunhas da acusação, depois da defesa, peritos, acareação, reconhecimento, interrogatório e debates.',
   '“No sumário, 8 testemunhas para cada parte” = ERRADO.', 'CPP, arts. 394, 531, 532 e 538',
   [('LEI-CPP', '394', 'sumário, quando tiver por objeto crime cuja sanção máxima cominada seja inferior a 4 (quatro) anos'), ('LEI-CPP', '531', 'a ser realizada no prazo máximo de 30 (trinta) dias'),
    ('LEI-CPP', '532', 'poderão ser inquiridas até 5 (cinco) testemunhas arroladas pela acusação e 5 (cinco) pela defesa'), ('LEI-CPP', '538', 'observar-se-á o procedimento sumário previsto neste Capítulo'), ('LEI-CPP', '401', 'até 8 (oito) testemunhas arroladas pela acusação')])
bz('pp-restauracao', 'Direito Processual Penal', 'CPP, arts. 531 a 538 e 541 a 548 — procedimento sumário e restauração de autos', 'Restauração de autos', 'CÓPIA AUTÊNTICA VALE COMO ORIGINAL · SEM ELA, O ESCRIVÃO CERTIFICA',
   [['COP', 'Existindo cópia autêntica ou certidão do processo, ela vale como original'], ['ESC', 'Sem cópia: o escrivão certifica o estado do processo pela lembrança e pelos registros'], ['OF', 'O juiz manda restaurar de ofício ou a pedido das partes']],
   'Autos extraviados ou destruídos, em 1ª ou 2ª instância, são restaurados.',
   'É o escrivão (o cargo do edital) que certifica o estado do processo.', 'CPP, art. 541',
   [('LEI-CPP', '541', 'Os autos originais de processo penal extraviados ou destruídos, em primeira ou segunda instância, serão restaurados'),
    ('LEI-CPP', '541', 'Se existir e for exibida cópia autêntica ou certidão do processo, será uma ou outra considerada como original'), ('LEI-CPP', '541', 'o escrivão certifique o estado do processo, segundo a sua lembrança')])

# ---------------- 12ª leva (22/12/2026, rodadas 10 e 13 de 20): sequências (26,7% de RLM) e Matemática que faltava ----------------
SQ = 'Sequências numéricas, de letras e figurais'
bz('rl-seq-dif', 'Raciocínio Lógico', SQ, 'Sequência numérica: o 1º teste', 'DIFERENÇA · DIFERENÇA DA DIFERENÇA · RAZÃO',
   [['DIF', 'Subtraia vizinhos: diferença constante = soma sempre o mesmo'], ['DD', 'Diferenças crescem? Olhe a diferença das diferenças (2, 5, 10, 17: +3, +5, +7)'], ['RAZ', 'Nada disso: divida vizinhos (3, 6, 12, 24: ×2)']],
   'Teste nesta ordem: diferença, diferença da diferença, razão, e só então padrões mistos.',
   'Números que dobram ou triplicam → razão, não diferença.', 'Raciocínio lógico', [],
   ['sequencia numerica', 'sequencias numericas', 'termo da sequencia', 'proximo termo'])
bz('rl-seq-alt', 'Raciocínio Lógico', SQ, 'Sequência que não fecha: duas em uma', 'PULA UM: ÍMPARES DE UM LADO, PARES DO OUTRO',
   [['IMP', 'Separe as posições 1, 3, 5... numa sequência'], ['PAR', 'E as posições 2, 4, 6... em outra'], ['CAD', 'Cada uma tem a sua regra (ex.: 1, 10, 2, 20, 3, 30)']],
   'Quando os números sobem e descem, quase sempre são duas sequências intercaladas.',
   'Sobe, desce, sobe, desce → separe as posições.', 'Raciocínio lógico', [],
   ['intercalada', 'alternada', 'sequencias intercaladas'])
bz('rl-seq-letras', 'Raciocínio Lógico', SQ, 'Letra para número', 'EJOTY: E=5 · J=10 · O=15 · T=20 · Y=25',
   [['E', '5'], ['J', '10'], ['O', '15'], ['T', '20'], ['Y', '25']],
   'Transforme as letras em posição (A=1... Z=26), ache a regra nos números e volte para letra.',
   'Confira se o enunciado usa o alfabeto de 26 letras (com K, W e Y) ou outro.', 'Raciocínio lógico', [],
   ['sequencia de letras', 'letras', 'alfabeto'])
bz('rl-seq-ciclo', 'Raciocínio Lógico', SQ, 'Padrão que se repete: qual vem na posição 100?', 'REPETE A CADA N? DIVIDA POR N E OLHE O RESTO',
   [['N', 'Descubra de quantos em quantos o padrão se repete (o ciclo)'], ['RES', 'Posição pedida ÷ ciclo: o resto diz a posição dentro do ciclo'], ['0', 'Resto 0 = último elemento do ciclo']],
   'Serve para figuras, dias da semana, cores e letras que se repetem.',
   'Dia da semana daqui a 100 dias: 100 ÷ 7 deixa resto 2 → dois dias à frente.', 'Raciocínio lógico', [],
   ['sequencia figural', 'sequencias figurais', 'figuras', 'ciclo', 'repete'])
EQ = 'Equações do 1º e do 2º grau; sistemas do 1º grau'
bz('mt-bhaskara', 'Matemática', EQ, 'Equação do 2º grau', 'DELTA = B² − 4AC · SOMA = −B/A · PRODUTO = C/A',
   [['Δ', 'Δ = b² − 4·a·c; x = (−b ± √Δ) ÷ 2a'], ['>0', 'Δ > 0: duas raízes reais diferentes · Δ = 0: uma raiz (dupla) · Δ < 0: nenhuma real'], ['S', 'Soma das raízes = −b/a'], ['P', 'Produto das raízes = c/a']],
   'Pergunta só a soma ou o produto? Não precisa achar as raízes.',
   'x² − 5x + 6 = 0: soma 5, produto 6 → raízes 2 e 3.', 'Matemática', [],
   ['segundo grau', '2o grau', 'bhaskara', 'delta', 'raizes'])
bz('mt-sistema', 'Matemática', EQ, 'Sistema do 1º grau em problema', 'NOMEIA · MONTA 2 EQUAÇÕES · SOMA OU SUBSTITUI · CONFERE',
   [['NOM', 'Dê letra a cada incógnita (x = adultos, y = crianças)'], ['MON', 'Uma equação para a quantidade, outra para o valor'], ['RES', 'Some as equações para sumir uma letra, ou isole e substitua'], ['CON', 'Confira o resultado nas duas frases do enunciado']],
   'Problema com dois totais (quantidade e valor) é sistema de duas equações.',
   'Galinhas e coelhos: cabeças dão uma equação, pés dão a outra.', 'Matemática', [],
   ['sistema', 'sistemas', 'primeiro grau', '1o grau', 'equacao do 1o grau'])
TG = 'Tabelas e gráficos'
bz('mt-graficos', 'Matemática', TG, 'Tabela e gráfico: as contas que caem', 'PARTE ÷ TOTAL · VARIAÇÃO ÷ ANTIGO · PONTOS ≠ POR CENTO',
   [['%', 'Porcentagem: parte ÷ total × 100'], ['VAR', 'Variação percentual: (novo − antigo) ÷ antigo × 100'], ['PP', 'De 20% para 25%: subiu 5 pontos percentuais, mas 25% em relação ao valor antigo']],
   'Leia o título, a unidade e a legenda antes de calcular.',
   '“Aumentou 5%” quando passou de 20% para 25% = ERRADO (foram 5 pontos percentuais).', 'Matemática', [],
   ['grafico', 'graficos', 'tabela', 'tabelas', 'variacao percentual', 'pontos percentuais'])

# ---------------- 13ª leva (22/12/2026, rodada 11 de 20): Interpretação (20,2% de Português na Vunesp do TJ-SP) ----------------
bz('pt-inferencia', 'Língua Portuguesa', 'Interpretação: informações literais e inferências', 'Literal x inferência', 'DIZ = ESTÁ ESCRITO · PERMITE CONCLUIR = DEDUZ SEM INVENTAR',
   [['DIZ', '“Segundo o texto”, “o autor afirma”: precisa estar escrito, com outras palavras'], ['INF', '“Infere-se”, “depreende-se”, “permite concluir”: sai do texto, sem precisar de dado de fora'],
    ['EXT', 'Extrapolação: alternativa que vai além do texto, mesmo sendo verdade no mundo real'], ['ABS', '“Sempre”, “nunca”, “todos”, “somente”: desconfie, o texto quase nunca é tão absoluto']],
   'A resposta certa se apoia numa frase do texto que você consegue apontar.',
   'Alternativa verdadeira na vida real, mas que o texto não sustenta = ERRADA.', 'Interpretação de texto', [],
   ['interpretacao', 'inferencia', 'inferencias', 'depreende', 'compreensao'])
bz('pt-contexto', 'Língua Portuguesa', 'Significação contextual de palavras e expressões', 'Sentido da palavra no texto', 'TROCA, RELÊ, CONFERE O TOM',
   [['TRO', 'Ponha a alternativa no lugar da palavra'], ['REL', 'Releia a frase inteira: o sentido e a gramática têm de se manter'], ['TOM', 'Confira o tom: “barato” (elogio) x “de baixa qualidade” (crítica) não são a mesma coisa']],
   'Vale o sentido que a palavra tem NAQUELA frase, não o do dicionário.',
   '“Sem prejuízo do sentido” no enunciado → teste a troca dentro da frase.', 'Interpretação de texto', [],
   ['significacao contextual', 'sentido da palavra', 'sinonimo', 'sinonimos', 'antonimo', 'antonimos', 'sem prejuizo do sentido'])
bz('pt-figurado', 'Língua Portuguesa', 'Sentido próprio e figurado', 'Sentido figurado que cai', 'METÁFORA COMPARA SEM “COMO” · METONÍMIA TROCA POR VIZINHO · IRONIA DIZ O CONTRÁRIO',
   [['MET', 'Metáfora: comparação sem “como” (“aquele juiz é uma rocha”)'], ['MTN', 'Metonímia: troca pelo que está perto (“ler Machado” = a obra; “a cidade parou” = as pessoas)'],
    ['IRO', 'Ironia: diz o contrário do que pensa (“que beleza, perdi o ônibus”)'], ['HIP', 'Hipérbole: exagero (“já falei mil vezes”)']],
   'Sentido próprio é o literal; figurado é o desviado para criar efeito.',
   'Comparação COM “como” é comparação (símile), não metáfora.', 'Interpretação de texto', [],
   ['sentido figurado', 'sentido proprio', 'metafora', 'metonimia', 'ironia', 'hiperbole', 'figura de linguagem'])
bz('pt-ponto-vista', 'Língua Portuguesa', 'Ponto de vista do autor', 'Onde aparece a opinião do autor', 'ADJETIVO QUE JULGA · ADVÉRBIO QUE AVALIA · VERBO QUE ORDENA',
   [['ADJ', 'Adjetivos de valor: “absurdo”, “necessário”, “lamentável”'], ['ADV', 'Advérbios e expressões: “infelizmente”, “felizmente”, “sem dúvida”'], ['VER', 'Verbos de dever e poder: “é preciso”, “deve-se”, “não se pode”'], ['CON', 'Conclusão: o último parágrafo costuma trazer a tese']],
   'Fato se comprova; opinião é avaliação de quem escreve.',
   'Alternativa que atribui ao autor a opinião de alguém que ele só cita = ERRADA.', 'Interpretação de texto', [],
   ['ponto de vista', 'opiniao do autor', 'tese do autor', 'posicionamento do autor'])

bz('pt-paronimos', 'Língua Portuguesa', 'Sinônimos e antônimos', 'Sinônimo, antônimo e as palavras parecidas', 'RATIFICA CONFIRMA · RETIFICA CORRIGE · EMINENTE IMPORTANTE · IMINENTE PRESTES',
   [['RAT', 'Ratificar = confirmar · Retificar = corrigir'], ['EMI', 'Eminente = importante · Iminente = prestes a acontecer'], ['DES', 'Descriminar = deixar de ser crime · Discriminar = separar, tratar diferente'], ['TRA', 'Tráfego = trânsito · Tráfico = comércio (ilegal)']],
   'Sinônimo é decidido pelo contexto; parônimo (som parecido, sentido diferente) é a armadilha.',
   'Alternativa que troca uma palavra pelo parônimo dela muda o sentido = ERRADA.', 'Vocabulário', [],
   ['paronimos', 'paronimo', 'ratificar', 'retificar', 'eminente', 'iminente'])

# ---------------- 14ª leva (22/12/2026, rodada 12 de 20): Informática que faltava no edital do TJ-SP ----------------
bz('if-word-quebras', 'Informática', 'Word: tabelas, quebras, numeração de páginas, legendas, índices, campos e caixas de texto', 'Quebras e onde fica cada coisa no Word', 'ENTER PÁGINA · SHIFT ENTER LINHA · CTRL SHIFT ENTER COLUNA · REFERÊNCIAS: SUMÁRIO E LEGENDA',
   [['CE', 'Ctrl + Enter: quebra de página'], ['SE', 'Shift + Enter: quebra de linha, sem novo parágrafo'], ['CSE', 'Ctrl + Shift + Enter: quebra de coluna'], ['SEÇ', 'Quebra de seção (Layout > Quebras): cada seção pode ter orientação, margem e numeração próprias'],
    ['REF', 'Guia Referências: Sumário, Inserir Legenda, notas de rodapé · Guia Inserir: número de página, caixa de texto, tabela']],
   'Página em paisagem no meio do documento → quebra de seção, não de página.',
   'Sumário automático usa os Estilos de Título; sem eles, não aparece.', 'Word (Microsoft 365)', [],
   ['quebra de pagina', 'quebra de secao', 'quebra de coluna', 'sumario', 'legenda', 'numeracao de paginas', 'caixa de texto'])
bz('if-excel-graf', 'Informática', 'Excel: gráficos, classificação, impressão, dados externos e macros', 'Excel: gráfico, impressão e macro', 'F11 FOLHA NOVA · ALT F1 NA PLANILHA · XLSM GUARDA MACRO',
   [['F11', 'F11: cria gráfico numa folha de gráfico separada'], ['AF1', 'Alt + F1: cria gráfico na própria planilha'], ['IMP', 'Imprimir títulos (Layout da Página): repete a linha do cabeçalho em todas as páginas'], ['XLSM', 'Pasta com macro se salva como .xlsm; .xlsx não guarda macros']],
   'Classificar e Filtrar ficam na guia Dados.',
   'Salvar macro em .xlsx: o Excel avisa que ela será perdida.', 'Excel (Microsoft 365)', [],
   ['grafico', 'graficos', 'macro', 'macros', 'xlsm', 'imprimir titulos', 'classificar'])
bz('if-onedrive', 'Informática', 'OneDrive: armazenamento e compartilhamento', 'OneDrive: os ícones e o compartilhamento', 'NUVEM SÓ ONLINE · ✓ NO APARELHO · ● SEMPRE MANTER',
   [['NUV', 'Nuvem: arquivo só online (Arquivos sob Demanda), abre com internet'], ['VER', 'Marca verde com borda: baixado, disponível no aparelho'], ['SOL', 'Círculo verde cheio: “Sempre manter neste dispositivo”'],
    ['LNK', 'Compartilhar: qualquer pessoa com o link, pessoas da organização, pessoas com acesso ou pessoas específicas; pode editar ou só exibir']],
   'Arquivos sob Demanda economiza espaço: o arquivo aparece na pasta sem ocupar o disco.',
   '“Arquivo com ícone de nuvem abre sem internet” = ERRADO.', 'OneDrive (Microsoft 365)', [],
   ['onedrive', 'arquivos sob demanda', 'sincronizacao', 'compartilhamento'])
bz('if-teams', 'Informática', 'Teams: chats, chamadas, grupos, reuniões e gravação', 'Teams: equipe, canal, chat e gravação', 'EQUIPE TEM CANAIS · CHAT É FORA DA EQUIPE · GRAVOU NO CANAL VAI PRO SHAREPOINT',
   [['EQU', 'Equipe: grupo de pessoas, organizado em canais (padrão, privado ou compartilhado)'], ['CHA', 'Chat: conversa de 1 para 1 ou em grupo, fora dos canais'], ['@', '@menção avisa a pessoa ou o canal'],
    ['GRA', 'Gravação de reunião de canal: fica no SharePoint do canal; das outras reuniões, no OneDrive de quem gravou']],
   'Canal privado só mostra para os membros que o dono adicionou.',
   '“Toda gravação do Teams fica no OneDrive de quem gravou” = ERRADO (reunião de canal vai para o SharePoint).', 'Teams (Microsoft 365)', [],
   ['teams', 'canal', 'canais', 'reuniao', 'gravacao', 'chat'])

# ---------------- 15ª leva (22/12/2026, rodada 14 de 20): Normas da Corregedoria, Cap. III (o ofício do escrevente) ----------------
NS3 = 'Normas da Corregedoria, Tomo I, Cap. III, Seções I, II, V, VI e VII'
bz('ns-prioridade', 'Legislação Interna do TJSP', NS3, 'Atendimento prioritário no cartório', 'DEFI · IDOSO · GESTANTE · LACTANTE · CRIANÇA DE COLO',
   [['DEF', 'Pessoa com deficiência'], ['IDO', 'Idoso'], ['GES', 'Gestante'], ['LAC', 'Lactante'], ['COL', 'Pessoa com criança de colo']],
   'Fila, senha, balcão exclusivo ou outro sistema que garanta a prioridade; vale também para advogadas, promotoras e procuradoras gestantes ou lactantes.',
   'Criança de COLO, não qualquer criança acompanhando.', 'Normas da Corregedoria, arts. 27 e 27-A',
   [('LEI-NS3A', '27', 'darão atendimento prioritário às pessoas portadoras de deficiência, aos idosos, às gestantes, às lactantes e às pessoas acompanhadas por crianças de colo')])
bz('ns-escritura', 'Legislação Interna do TJSP', NS3, 'Escrituração: o que é proibido', 'SEM BORRACHA · SEM CORRETIVO · SEM ASSINAR EM BRANCO · SEM ABREVIAR · SEM CHANCELA DO JUIZ',
   [['BOR', 'Borracha, raspagem, corretivo ou correção química: vedado'], ['BRA', 'Assinar ato ou termo em branco, total ou parcialmente: vedado'], ['ABR', 'Abreviaturas e siglas: vedadas, salvo as consagradas e as oficiais'],
    ['CHA', 'Chancela ou reprodução mecânica da assinatura do juiz: vedada'], ['EVI', 'Evitar (não vedar): entrelinhas, rasuras, “sem efeito” e anotação a lápis']],
   'Errou? Ressalva legível e autenticada antes de assinar, nunca apagar.',
   'Rasura e entrelinha são “evitadas”; borracha e corretivo são “vedados”: a banca troca os verbos.', 'Normas da Corregedoria, arts. 81 e 82',
   [('LEI-NS3A', '82', 'a utilização de borracha ou raspagem por outro meio mecânico, bem como a uso de corretivo'), ('LEI-NS3A', '82', 'a assinatura de atos ou termos em branco, total ou parcialmente'),
    ('LEI-NS3A', '82', 'a utilização de chancela, ou de qualquer recurso que propicie a reprodução mecânica da assinatura do juiz'), ('LEI-NS3A', '81', 'Na escrituração serão evitadas as seguintes práticas')])
bz('ns-livros', 'Legislação Interna do TJSP', NS3, 'Livros, auditoria e guarda', 'ESCRIVÃO ABRE E ENCERRA · AUDITORIA SEMANAL · OFÍCIOS 1 ANO · GUIAS 2 ANOS',
   [['ESC', 'Os livros são abertos, numerados, autenticados e encerrados pelo escrivão judicial, vedada a troca de folhas'], ['SEM', 'Auditoria semanal no sistema, comunicando irregularidade à Corregedoria Geral'],
    ['1', 'Ofícios e mensagens expedidos e recebidos: guardados por 1 ano'], ['2', 'Guias de diligência do oficial de justiça: no mínimo 2 anos do arquivamento']],
   'Passado o prazo, só se inutiliza com autorização do Juiz Corregedor Permanente.',
   '“Auditoria mensal” = ERRADO: é semanal.', 'Normas da Corregedoria, arts. 51, 66, 78 e 79',
   [('LEI-NS3A', '66', 'serão abertos, numerados, autenticados e encerrados pelo escrivão judicial'), ('LEI-NS3A', '51', 'realizarão auditoria semanal no sistema'),
    ('LEI-NS3A', '78', 'serão conservadas pelo prazo de 1 (um) ano'), ('LEI-NS3A', '79', 'conservadas pelo prazo mínimo de dois anos contados do arquivamento'), ('LEI-NS3A', '78', 'mediante a autorização do Juiz Corregedor Permanente')])
bz('ns-assinatura', 'Legislação Interna do TJSP', NS3, 'Quem assina o mandado', 'ESCRIVÃO ASSINA “POR ORDEM DO JUIZ” · PRISÃO, SOLTURA E ALVARÁ = JUIZ',
   [['ESC', 'Mandados, cartas e ofícios em cumprimento de ato judicial: o escrivão assina, declarando que o faz por ordem do juiz'],
    ['JUI', 'O juiz assina quando a lei ou as Normas exigem: busca e apreensão, prisão, contramandado, alvará de soltura, alvarás, levantamento de depósito, arrombamento'],
    ['ALI', 'Também: desconto de pensão alimentícia e papéis dirigidos a autoridades']],
   'A regra é o escrivão; as exceções mexem com liberdade, dinheiro ou autoridade.',
   '“Alvará de soltura assinado pelo escrivão por ordem do juiz” = ERRADO.', 'Normas da Corregedoria, art. 85',
   [('LEI-NS3A', '85', 'serão assinados pelos escrivães, declarando que o fazem por ordem do juiz'), ('LEI-NS3A', '85', 'busca e apreensão cautelar, prisão, contramandado de prisão e alvará de soltura, alvarás em geral, levantamento de depósito judicial'),
    ('LEI-NS3A', '85', 'houver determinação de desconto de pensão alimentícia')])

# ---------------- 17ª leva (22/12/2026, rodada 16 de 50): CP, arts. 293 a 305 (falsificação de papéis públicos e falsidade documental) ----------------
FAL = 'CP, arts. 293 a 305 — falsificação de papéis públicos e falsidade documental'
bz('cp-doc-equip', 'Direito Penal', FAL, 'Documento público por equiparação', 'PARA · TÍTULO · AÇÕES · LIVROS · TESTAMENTO',
   [['PARA', 'Documento emanado de entidade paraestatal'], ['TÍT', 'Título ao portador ou transmissível por endosso'], ['AÇÕ', 'Ações de sociedade comercial'],
    ['LIV', 'Livros mercantis'], ['TES', 'Testamento particular']],
   'Falsificar qualquer um deles é falsificação de documento PÚBLICO: reclusão de 2 a 6 anos e multa.',
   'Testamento PARTICULAR falsificado = documento PÚBLICO (art. 297, § 2º).', 'CP, art. 297, § 2º',
   [('LEI-CP', '297', 'equiparam-se a documento público o emanado de entidade paraestatal, o título ao portador ou transmissível por endosso, as ações de sociedade comercial, os livros mercantis e o testamento particular'),
    ('LEI-CP', '297', 'Pena - reclusão, de dois a seis anos, e multa')])
bz('cp-uso-supressao', 'Direito Penal', FAL, 'Usar o falso x sumir com o verdadeiro', 'USOU O FALSO = PENA DE QUEM FALSIFICOU · SUMIU COM O VERDADEIRO = 305',
   [['304', 'Uso de documento falso: fazer uso dos papéis dos arts. 297 a 302; pena = a da falsificação'],
    ['305', 'Supressão: destruir, suprimir ou ocultar documento VERDADEIRO de que não podia dispor; público 2 a 6 anos, particular 1 a 5']],
   'O art. 304 não tem pena própria: copia a pena do crime de falsificação do papel usado.',
   'Rasgou documento verdadeiro de que não podia dispor = supressão (305), não dano.', 'CP, arts. 304 e 305',
   [('LEI-CP', '304', 'Fazer uso de qualquer dos papéis falsificados ou alterados, a que se referem os arts. 297 a 302'), ('LEI-CP', '304', 'Pena - a cominada à falsificação ou à alteração'),
    ('LEI-CP', '305', 'Destruir, suprimir ou ocultar, em benefício próprio ou de outrem, ou em prejuízo alheio, documento público ou particular verdadeiro, de que não podia dispor')])
bz('cp-atestados', 'Direito Penal', FAL, 'Certidão falsa x atestado médico falso', 'FUNÇÃO PÚBLICA = 301 · MÉDICO = 302 · LUCRO SOMA MULTA',
   [['301', 'Atestar ou certificar falsamente, em razão de função pública, fato que habilite alguém a cargo, isenção ou vantagem: detenção de 2 meses a 1 ano'],
    ['§1º', 'Falsificar ou alterar o atestado ou a certidão (falsidade material): detenção de 3 meses a 2 anos'],
    ['302', 'Médico, no exercício da profissão, dá atestado falso: detenção de 1 mês a 1 ano'], ['$', 'Com fim de lucro: soma multa (301, § 2º, e 302, parágrafo único)']],
   'Os três são de detenção, as menores penas da falsidade documental.',
   'Atestado médico falso dado pelo médico = 302; a certidão do servidor = 301.', 'CP, arts. 301 e 302',
   [('LEI-CP', '301', 'Atestar ou certificar falsamente, em razão de função pública'), ('LEI-CP', '301', 'Pena - detenção, de dois meses a um ano'), ('LEI-CP', '301', 'Pena - detenção, de três meses a dois anos'),
    ('LEI-CP', '301', 'Se o crime é praticado com o fim de lucro, aplica-se, além da pena privativa de liberdade, a de multa'), ('LEI-CP', '302', 'Dar o médico, no exercício da sua profissão, atestado falso'), ('LEI-CP', '302', 'Pena - detenção, de um mês a um ano')])
bz('cp-papeis', 'Direito Penal', FAL, 'Papéis públicos e o funcionário que falsifica', 'SELO · CRÉDITO · VALE POSTAL · PENHOR · GUIA · BILHETE · FUNCIONÁRIO + 1/6',
   [['SEL', 'Selo de controle tributário ou papel de arrecadação de tributo'], ['CRÉ', 'Papel de crédito público que NÃO seja moeda de curso legal'], ['VAL', 'Vale postal'],
    ['PEN', 'Cautela de penhor ou caderneta de depósito de caixa econômica'], ['GUI', 'Talão, recibo, guia ou alvará de arrecadação de rendas públicas'], ['BIL', 'Bilhete, passe ou conhecimento de transporte público'],
    ['1/6', 'Funcionário que se prevalece do cargo: pena aumentada de sexta parte (arts. 295, 296, 297 e 299)']],
   'Falsificar esses papéis (art. 293): reclusão de 2 a 8 anos e multa; quem usa ou guarda também responde.',
   'Moeda de curso legal não entra no 293: é moeda falsa (art. 289).', 'CP, arts. 293 a 295',
   [('LEI-CP', '293', 'papel de crédito público que não seja moeda de curso legal'), ('LEI-CP', '293', 'vale postal'), ('LEI-CP', '293', 'Pena - reclusão, de dois a oito anos, e multa'),
    ('LEI-CP', '293', 'usa, guarda, possui ou detém qualquer dos papéis falsificados'), ('LEI-CP', '295', 'aumenta-se a pena de sexta parte')])

# ---------------- 18ª leva (22/12/2026, rodada 17 de 50): CP, arts. 313-A a 317 ----------------
PEC = 'CP, arts. 312 a 317 — peculato, inserção de dados falsos, concussão e corrupção passiva'
bz('cp-dados', 'Direito Penal', PEC, 'Dado falso no sistema x mexer no sistema', 'DADO FALSO = 313-A · MEXEU NO PROGRAMA = 313-B',
   [['313-A', 'Funcionário AUTORIZADO insere ou facilita dado falso, altera ou exclui dado correto, para obter vantagem ou causar dano: reclusão de 2 a 12 anos e multa'],
    ['313-B', 'Funcionário modifica ou altera sistema ou programa sem autorização: detenção de 3 meses a 2 anos e multa; com dano, + 1/3 até a metade']],
   'No 313-A o alvo é o DADO e exige o fim de vantagem ou dano; no 313-B o alvo é o PROGRAMA.',
   '“Funcionário autorizado” só aparece no 313-A: é a palavra que separa os dois.', 'CP, arts. 313-A e 313-B',
   [('LEI-CP', '313-A', 'Inserir ou facilitar, o funcionário autorizado, a inserção de dados falsos, alterar ou excluir indevidamente dados corretos'), ('LEI-CP', '313-A', 'Pena – reclusão, de 2 (dois) a 12 (doze) anos, e multa'),
    ('LEI-CP', '313-B', 'Modificar ou alterar, o funcionário, sistema de informações ou programa de informática sem autorização'), ('LEI-CP', '313-B', 'Pena – detenção, de 3 (três) meses a 2 (dois) anos, e multa'),
    ('LEI-CP', '313-B', 'As penas são aumentadas de um terço até a metade se da modificação ou alteração resulta dano')])
bz('cp-corrup-formas', 'Direito Penal', PEC, 'Corrupção passiva: mais pena e menos pena', 'VENDEU O ATO = + 1/3 · CEDEU A PEDIDO = PRIVILEGIADA',
   [['+1/3', 'Por causa da vantagem, retarda, deixa de praticar ou pratica o ato infringindo dever funcional: pena aumentada de um terço'],
    ['§2º', 'Pratica, deixa de praticar ou retarda o ato cedendo a pedido ou influência de outrem: detenção de 3 meses a 1 ano, ou multa'],
    ['319', 'Por interesse ou sentimento PESSOAL, sem pedido de ninguém: prevaricação']],
   'Corrupção passiva simples: solicitar, receber ou aceitar promessa de vantagem indevida; reclusão de 2 a 12 anos e multa.',
   'Atendeu ao pedido do colega, sem vantagem = corrupção privilegiada (§ 2º), não prevaricação.', 'CP, arts. 317 e 319',
   [('LEI-CP', '317', 'A pena é aumentada de um terço, se, em conseqüência da vantagem ou promessa, o funcionário retarda ou deixa de praticar qualquer ato de ofício'),
    ('LEI-CP', '317', 'cedendo a pedido ou influência de outrem'), ('LEI-CP', '317', 'Pena - detenção, de três meses a um ano, ou multa'), ('LEI-CP', '319', 'para satisfazer interesse ou sentimento pessoal')])
bz('cp-extravio', 'Direito Penal', PEC, 'Sumir com livro oficial x desviar verba', 'GUARDA DO LIVRO = 314 · VERBA EM OUTRA COISA = 315',
   [['314', 'Extraviar, sonegar ou inutilizar livro oficial ou documento de que tem a guarda em razão do cargo: reclusão de 1 a 4 anos, se não for crime mais grave'],
    ['315', 'Dar às verbas ou rendas públicas aplicação diversa da estabelecida em lei: detenção de 1 a 3 meses, ou multa']],
   'No 315 o dinheiro continua público, só foi para outro fim; se foi para o bolso, é peculato.',
   'Verba aplicada em outra finalidade pública = 315 (pena mínima do capítulo), não peculato.', 'CP, arts. 314 e 315',
   [('LEI-CP', '314', 'Extraviar livro oficial ou qualquer documento, de que tem a guarda em razão do cargo'), ('LEI-CP', '314', 'se o fato não constitui crime mais grave'),
    ('LEI-CP', '315', 'Dar às verbas ou rendas públicas aplicação diversa da estabelecida em lei'), ('LEI-CP', '315', 'Pena - detenção, de um a três meses, ou multa')])

# ---------------- 19ª leva (22/12/2026, rodada 18 de 50): CP, arts. 319-A e 322 a 326 ----------------
PRV = 'CP, arts. 319 a 327 — prevaricação, condescendência, advocacia administrativa e conceito de funcionário público'
bz('cp-sigilo', 'Direito Penal', PRV, 'Violação de sigilo funcional', 'CONTOU O SEGREDO · EMPRESTOU A SENHA · USOU O ACESSO · COM DANO VIRA RECLUSÃO',
   [['REV', 'Revelar fato que sabe em razão do cargo e deve ficar em segredo, ou facilitar a revelação: detenção de 6 meses a 2 anos, ou multa'],
    ['SEN', 'Permitir ou facilitar, com empréstimo de senha ou de outra forma, o acesso de pessoa não autorizada ao sistema: mesmas penas'],
    ['ACE', 'Usar indevidamente o acesso restrito: mesmas penas'], ['DAN', 'Se resulta dano à Administração ou a outrem: reclusão de 2 a 6 anos e multa']],
   'Subsidiário: só vale se o fato não for crime mais grave.',
   'Emprestar a senha do sistema ao estagiário = 325, § 1º, I.', 'CP, art. 325',
   [('LEI-CP', '325', 'Revelar fato de que tem ciência em razão do cargo e que deva permanecer em segredo, ou facilitar-lhe a revelação'), ('LEI-CP', '325', 'Pena - detenção, de seis meses a dois anos, ou multa'),
    ('LEI-CP', '325', 'mediante atribuição, fornecimento e empréstimo de senha'), ('LEI-CP', '325', 'se utiliza, indevidamente, do acesso restrito'), ('LEI-CP', '325', 'Pena – reclusão, de 2 (dois) a 6 (seis) anos, e multa')])
bz('cp-abandono', 'Direito Penal', PRV, 'Abandonar o cargo x exercer fora de hora', 'SAIU = 323 · ENTROU ANTES OU FICOU DEPOIS = 324 · 15 DIAS A 1 MÊS',
   [['323', 'Abandonar cargo público fora dos casos permitidos em lei: detenção de 15 dias a 1 mês, ou multa'], ['PRE', 'Se resulta prejuízo público: detenção de 3 meses a 1 ano e multa'],
    ['FRO', 'Na faixa de fronteira: detenção de 1 a 3 anos e multa'],
    ['324', 'Entrar em exercício antes de cumprir as exigências legais, ou continuar depois de saber OFICIALMENTE que foi exonerado, removido, substituído ou suspenso: 15 dias a 1 mês, ou multa']],
   'Os dois têm a mesma pena básica, a menor do capítulo.',
   'No 324 o funcionário precisa saber OFICIALMENTE da exoneração.', 'CP, arts. 323 e 324',
   [('LEI-CP', '323', 'Abandonar cargo público, fora dos casos permitidos em lei'), ('LEI-CP', '323', 'Pena - detenção, de quinze dias a um mês, ou multa'), ('LEI-CP', '323', 'Se do fato resulta prejuízo público'),
    ('LEI-CP', '323', 'faixa de fronteira'), ('LEI-CP', '324', 'depois de saber oficialmente que foi exonerado, removido, substituído ou suspenso')])
bz('cp-outros-func', 'Direito Penal', PRV, 'Celular no presídio, violência e proposta', 'CELULAR AO PRESO = 319-A · VIOLÊNCIA = 322 · PROPOSTA = 326',
   [['319-A', 'Diretor de penitenciária ou agente público deixa de vedar ao preso o acesso a celular ou rádio: detenção de 3 meses a 1 ano'],
    ['322', 'Praticar violência no exercício da função ou a pretexto de exercê-la: detenção de 6 meses a 3 anos, além da pena da violência'],
    ['326', 'Devassar o sigilo de proposta de concorrência pública: detenção de 3 meses a 1 ano e multa']],
   'No 322 as penas se somam: a do crime funcional e a da violência.',
   'O 319-A é omissão: “deixar de vedar” o acesso ao aparelho.', 'CP, arts. 319-A, 322 e 326',
   [('LEI-CP', '319-A', 'de cumprir seu dever de vedar ao preso o acesso a aparelho telefônico, de rádio ou similar'), ('LEI-CP', '319-A', 'Pena: detenção, de 3 (três) meses a 1 (um) ano'),
    ('LEI-CP', '322', 'Praticar violência, no exercício de função ou a pretexto de exercê-la'), ('LEI-CP', '322', 'além da pena correspondente à violência'),
    ('LEI-CP', '326', 'Devassar o sigilo de proposta de concorrência pública'), ('LEI-CP', '326', 'Pena - Detenção, de três meses a um ano, e multa')])

# ---------------- 20ª leva (22/12/2026, rodada 19 de 50): CP, arts. 328, 336, 337 e 346 ----------------
PAR = 'CP, arts. 328 a 333, 336 e 337 — crimes de particular contra a administração'
ADJ = 'CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça'
bz('cp-usurpa', 'Direito Penal', PAR, 'Usurpação de função pública', 'FINGIU SER O FUNCIONÁRIO = DETENÇÃO · GANHOU COM ISSO = RECLUSÃO',
   [['SIM', 'Usurpar o exercício de função pública: detenção de 3 meses a 2 anos e multa'], ['VAN', 'Se aufere vantagem: reclusão de 2 a 5 anos e multa']],
   'Usurpar é EXERCER a função de que não é titular; só dizer que é funcionário, sem exercer, não basta.',
   'Particular se passa por oficial de justiça e cobra “taxa” = 328, parágrafo único.', 'CP, art. 328',
   [('LEI-CP', '328', 'Usurpar o exercício de função pública'), ('LEI-CP', '328', 'Pena - detenção, de três meses a dois anos, e multa'), ('LEI-CP', '328', 'Se do fato o agente aufere vantagem'),
    ('LEI-CP', '328', 'Pena - reclusão, de dois a cinco anos, e multa')])
bz('cp-edital-livro', 'Direito Penal', PAR, 'Rasgar o edital x sumir com o processo', 'EDITAL OU SELO = 336 · LIVRO, PROCESSO OU DOCUMENTO = 337',
   [['336', 'Rasgar, inutilizar ou conspurcar edital afixado por ordem de funcionário; violar selo ou sinal que identifica ou fecha objeto: detenção de 1 mês a 1 ano, ou multa'],
    ['337', 'Subtrair ou inutilizar livro oficial, processo ou documento confiado à custódia de funcionário: reclusão de 2 a 5 anos, se não for crime mais grave'],
    ['314', 'Se quem some com o livro é o funcionário que tem a guarda: extravio (art. 314)']],
   'São crimes de qualquer pessoa: o objeto está sob a guarda do Estado.',
   'Particular arranca folhas do processo no balcão do cartório = 337.', 'CP, arts. 336 e 337',
   [('LEI-CP', '336', 'Rasgar ou, de qualquer forma, inutilizar ou conspurcar edital afixado por ordem de funcionário público'), ('LEI-CP', '336', 'Pena - detenção, de um mês a um ano, ou multa'),
    ('LEI-CP', '337', 'livro oficial, processo ou documento confiado à custódia de funcionário'), ('LEI-CP', '337', 'Pena - reclusão, de dois a cinco anos, se o fato não constitui crime mais grave'),
    ('LEI-CP', '314', 'de que tem a guarda em razão do cargo')])
bz('cp-coisa-propria', 'Direito Penal', ADJ, 'Pegar de volta a própria coisa penhorada', 'É MINHA, MAS ESTÁ COM O DEPOSITÁRIO = 346',
   [['346', 'Tirar, suprimir, destruir ou danificar coisa PRÓPRIA que está em poder de terceiro por determinação judicial ou convenção: detenção de 6 meses a 2 anos e multa'],
    ['345', 'Tomar à força o que acha que lhe devem: exercício arbitrário das próprias razões (detenção de 15 dias a 1 mês)']],
   'Ser dono não autoriza: a coisa está com o terceiro por ordem do juiz ou por contrato.',
   'Devedor retira o carro que está com o depositário judicial = 346, mesmo sendo dele.', 'CP, arts. 345 e 346',
   [('LEI-CP', '346', 'Tirar, suprimir, destruir ou danificar coisa própria, que se acha em poder de terceiro por determinação judicial ou convenção'),
    ('LEI-CP', '346', 'Pena - detenção, de seis meses a dois anos, e multa'), ('LEI-CP', '345', 'Fazer justiça pelas próprias mãos')])

# ---------------- 21ª leva (22/12/2026, rodada 20 de 50): CPP, arts. 395 a 403 (procedimento comum) ----------------
PCO = 'CPP, arts. 394 a 405 — procedimento comum'
bz('pp-rejeita', 'Direito Processual Penal', PCO, 'Quando a denúncia é rejeitada', 'INEPTA · SEM PRESSUPOSTO OU CONDIÇÃO · SEM JUSTA CAUSA',
   [['INE', 'For manifestamente inepta'], ['PRE', 'Faltar pressuposto processual ou condição para a ação penal'], ['JUS', 'Faltar justa causa para a ação penal']],
   'São só três hipóteses de rejeição; o resto (fato não é crime, punibilidade extinta) é absolvição sumária, depois da resposta.',
   '“Rejeita-se a denúncia quando o fato evidentemente não constitui crime” = ERRADO: é absolvição sumária (art. 397).', 'CPP, arts. 395 e 397',
   [('LEI-CPP', '395', 'for manifestamente inepta'), ('LEI-CPP', '395', 'faltar pressuposto processual ou condição para o exercício da ação penal'), ('LEI-CPP', '395', 'faltar justa causa para o exercício da ação penal'),
    ('LEI-CPP', '397', 'que o fato narrado evidentemente não constitui crime')])
bz('pp-absolve', 'Direito Processual Penal', PCO, 'Absolvição sumária: as 4 hipóteses', 'ILÍCITO EXCLUÍDO · CULPA EXCLUÍDA (SALVO INIMPUTÁVEL) · NÃO É CRIME · PUNIBILIDADE EXTINTA',
   [['ILI', 'Causa excludente da ilicitude manifesta (legítima defesa, por exemplo)'], ['CUL', 'Causa excludente da culpabilidade manifesta, SALVO inimputabilidade'],
    ['CRI', 'O fato narrado evidentemente não constitui crime'], ['PUN', 'Extinta a punibilidade do agente']],
   'Vem depois da resposta à acusação: o juiz DEVE absolver quando verificar uma delas.',
   'Inimputável não é absolvido sumariamente no rito comum: pode precisar de medida de segurança.', 'CPP, art. 397',
   [('LEI-CPP', '397', 'o juiz deverá absolver sumariamente o acusado quando verificar'), ('LEI-CPP', '397', 'a existência manifesta de causa excludente da ilicitude do fato'),
    ('LEI-CPP', '397', 'causa excludente da culpabilidade do agente, salvo inimputabilidade'), ('LEI-CPP', '397', 'extinta a punibilidade do agente')])
bz('pp-resposta', 'Direito Processual Penal', PCO, 'Resposta à acusação', '10 DIAS · CITADO POR EDITAL CONTA DO COMPARECIMENTO · SEM RESPOSTA, JUIZ NOMEIA DEFENSOR',
   [['10', 'Recebida a denúncia, o acusado é citado para responder por escrito em 10 dias'], ['EDI', 'Citação por edital: o prazo corre do comparecimento pessoal do acusado ou do defensor constituído'],
    ['TUD', 'Na resposta: preliminares, tudo o que interesse à defesa, documentos, provas e testemunhas'], ['NOM', 'Sem resposta no prazo, ou sem defensor constituído: o juiz nomeia defensor, com vista por 10 dias']],
   'A resposta à acusação é obrigatória: não há processo sem ela.',
   '“O prazo do citado por edital corre da publicação do edital” = ERRADO.', 'CPP, arts. 396 e 396-A',
   [('LEI-CPP', '396', 'para responder à acusação, por escrito, no prazo de 10 (dez) dias'), ('LEI-CPP', '396', 'começará a fluir a partir do comparecimento pessoal do acusado ou do defensor constituído'),
    ('LEI-CPP', '396-A', 'o juiz nomeará defensor para oferecê-la, concedendo-lhe vista dos autos por 10 (dez) dias')])
bz('pp-aij', 'Direito Processual Penal', PCO, 'Audiência do rito ordinário em números', '60 DIAS · 8 + 8 TESTEMUNHAS · 20 + 10 MINUTOS · MEMORIAIS EM 5 DIAS',
   [['60', 'Audiência de instrução e julgamento em no máximo 60 dias'], ['8', 'Até 8 testemunhas da acusação e 8 da defesa; não contam as que não prestam compromisso e as referidas'],
    ['20', 'Alegações finais orais: 20 minutos para cada parte, prorrogáveis por mais 10'], ['5', 'Caso complexo ou muitos acusados: memoriais em 5 dias, sucessivamente']],
   'Ordem: ofendido, testemunhas da acusação, da defesa, peritos, acareações, reconhecimento e, por último, o interrogatório.',
   'O juiz que presidiu a instrução deve proferir a sentença (identidade física do juiz).', 'CPP, arts. 399 a 403',
   [('LEI-CPP', '400', 'a ser realizada no prazo máximo de 60 (sessenta) dias'), ('LEI-CPP', '401', 'até 8 (oito) testemunhas arroladas pela acusação e 8 (oito) pela defesa'),
    ('LEI-CPP', '401', 'Nesse número não se compreendem as que não prestem compromisso e as referidas'), ('LEI-CPP', '403', 'alegações finais orais por 20 (vinte) minutos, respectivamente, pela acusação e pela defesa, prorrogáveis por mais 10 (dez)'),
    ('LEI-CPP', '403', 'prazo de 5 (cinco) dias sucessivamente para a apresentação de memoriais'), ('LEI-CPP', '399', 'O juiz que presidiu a instrução deverá proferir a sentença'), ('LEI-CPP', '400', 'interrogando-se, em seguida, o acusado')])

# ---------------- 22ª leva (22/12/2026, rodada 21 de 50): CPP, arts. 251 a 258 e 274 ----------------
JMP = 'CPP, arts. 251 a 258 e 274 — juiz, Ministério Público, impedimentos e suspeições'
bz('pp-parente3', 'Direito Processual Penal', JMP, 'Parentesco que impede: até o 3º grau', 'ATÉ O 3º GRAU, INCLUSIVE · RETA OU COLATERAL · SANGUE OU AFINIDADE',
   [['3º', 'Cônjuge ou parente, consanguíneo ou afim, em linha reta ou colateral até o 3º grau, inclusive'], ['COL', 'Juízos coletivos: juízes parentes entre si até o 3º grau não servem no mesmo processo'],
    ['MP', 'O promotor também não funciona se o juiz ou a parte for seu parente até o 3º grau']],
   'A mesma régua vale para juiz, promotor e, no que couber, para serventuários e funcionários da justiça (art. 274).',
   '“Até o 2º grau” = ERRADO no CPP: é até o 3º, inclusive.', 'CPP, arts. 252, 253, 258 e 274',
   [('LEI-CPP', '252', 'em linha reta ou colateral até o terceiro grau, inclusive'), ('LEI-CPP', '253', 'Nos juízos coletivos, não poderão servir no mesmo processo os juízes que forem entre si parentes'),
    ('LEI-CPP', '258', 'Os órgãos do Ministério Público não funcionarão nos processos em que o juiz ou qualquer das partes for seu cônjuge'),
    ('LEI-CPP', '274', 'As prescrições sobre suspeição dos juízes estendem-se aos serventuários e funcionários da justiça')])
bz('pp-afinidade', 'Direito Processual Penal', JMP, 'Divórcio acaba com o impedimento?', 'SEPAROU SEM FILHOS = CESSA · COM FILHOS = CONTINUA · SOGRO, PADRASTO, CUNHADO, GENRO E ENTEADO NUNCA',
   [['CES', 'Parentesco por afinidade: o impedimento ou a suspeição cessa com a dissolução do casamento'], ['DES', 'Salvo se sobrevieram descendentes'],
    ['NUN', 'Mesmo dissolvido sem descendentes, não funciona como juiz o sogro, o padrasto, o cunhado, o genro ou o enteado de quem é parte']],
   'Afinidade some com o divórcio, menos nos cinco parentes do art. 255.',
   'Ex-sogro da parte, casamento desfeito e sem filhos: continua sem poder julgar.', 'CPP, art. 255',
   [('LEI-CPP', '255', 'cessará pela dissolução do casamento que Ihe tiver dado causa, salvo sobrevindo descendentes'),
    ('LEI-CPP', '255', 'não funcionará como juiz o sogro, o padrasto, o cunhado, o genro ou enteado de quem for parte no processo')])
bz('pp-susp-criada', 'Direito Processual Penal', JMP, 'Suspeição provocada e o papel do MP', 'INJURIOU O JUIZ DE PROPÓSITO = NÃO HÁ SUSPEIÇÃO · MP PROMOVE A AÇÃO PÚBLICA PRIVATIVAMENTE',
   [['256', 'A suspeição não pode ser declarada quando a parte injuria o juiz ou de propósito dá motivo para criá-la'],
    ['257', 'Ao MP cabe promover, privativamente, a ação penal pública e fiscalizar a execução da lei'], ['251', 'Ao juiz cabe manter a ordem no processo, podendo requisitar a força pública']],
   'Ninguém escolhe o juiz criando inimizade com ele.',
   '“A parte que ofende o juiz torna-o suspeito” = ERRADO (art. 256).', 'CPP, arts. 251, 256 e 257',
   [('LEI-CPP', '256', 'A suspeição não poderá ser declarada nem reconhecida, quando a parte injuriar o juiz ou de propósito der motivo para criá-la'),
    ('LEI-CPP', '257', 'promover, privativamente, a ação penal pública'), ('LEI-CPP', '257', 'fiscalizar a execução da lei'), ('LEI-CPP', '251', 'podendo, para tal fim, requisitar a força pública')])

# ---------------- 23ª leva (22/12/2026, rodada 22 de 50): CPP, arts. 351 a 372 (citações e intimações) ----------------
CIT = 'CPP, arts. 351 a 372 — citações e intimações'
bz('pp-cit-onde', 'Direito Processual Penal', CIT, 'Como citar, conforme onde o réu está', 'NA COMARCA = MANDADO · FORA = PRECATÓRIA · ESTRANGEIRO = ROGATÓRIA · PRESO = PESSOALMENTE',
   [['MAN', 'No território do juiz: mandado (leitura pelo oficial e entrega da contrafé)'], ['PRE', 'Fora do território do juiz: carta precatória'],
    ['ROG', 'No estrangeiro, em lugar sabido: carta rogatória, e a prescrição fica suspensa até o cumprimento'], ['PRE', 'Réu preso: citado pessoalmente'],
    ['MIL', 'Militar: por intermédio do chefe do serviço; funcionário público: notifica ele e o chefe da repartição']],
   'Legação estrangeira também se cita por carta rogatória.',
   '“Réu preso é citado na pessoa do diretor do presídio” = ERRADO: é pessoalmente.', 'CPP, arts. 351, 353, 357 a 360, 368 e 369',
   [('LEI-CPP', '351', 'A citação inicial far-se-á por mandado'), ('LEI-CPP', '353', 'será citado mediante precatória'), ('LEI-CPP', '360', 'Se o réu estiver preso, será pessoalmente citado'),
    ('LEI-CPP', '368', 'será citado mediante carta rogatória, suspendendo-se o curso do prazo de prescrição até o seu cumprimento'), ('LEI-CPP', '358', 'A citação do militar far-se-á por intermédio do chefe do respectivo serviço'),
    ('LEI-CPP', '359', 'será notificado assim a ele como ao chefe de sua repartição'), ('LEI-CPP', '357', 'leitura do mandado ao citando pelo oficial e entrega da contrafé')])
bz('pp-366-367', 'Direito Processual Penal', CIT, 'Edital sem comparecer x revelia', 'EDITAL E SUMIU = SUSPENDE PROCESSO E PRESCRIÇÃO · CITADO PESSOALMENTE E FALTOU = SEGUE SEM ELE',
   [['366', 'Citado por edital, não comparece nem constitui advogado: suspendem-se o processo e o prazo prescricional'], ['URG', 'O juiz pode antecipar provas urgentes e, se for o caso, decretar a preventiva'],
    ['367', 'Citado ou intimado pessoalmente, falta sem motivo ou muda sem avisar o endereço: o processo segue sem ele']],
   'A suspensão do 366 é só para quem foi citado por edital.',
   '“Citado por edital e ausente: decreta-se a revelia e o processo segue” = ERRADO.', 'CPP, arts. 366 e 367',
   [('LEI-CPP', '366', 'ficarão suspensos o processo e o curso do prazo prescricional'), ('LEI-CPP', '366', 'podendo o juiz determinar a produção antecipada das provas consideradas urgentes'),
    ('LEI-CPP', '367', 'O processo seguirá sem a presença do acusado que, citado ou intimado pessoalmente para qualquer ato, deixar de comparecer sem motivo justificado')])
bz('pp-intima', 'Direito Processual Penal', CIT, 'Como cada um é intimado', 'CONSTITUÍDO = PUBLICAÇÃO COM O NOME DO RÉU · MP E DATIVO = PESSOAL',
   [['PUB', 'Defensor constituído, advogado do querelante e assistente: publicação no órgão oficial, com o nome do acusado, sob pena de nulidade'],
    ['PES', 'Ministério Público e defensor nomeado: intimação pessoal'], ['ESC', 'Comarca sem órgão de publicação: escrivão, mandado, via postal ou outro meio idôneo']],
   'Adiada a instrução, o juiz marca na hora o novo dia, na presença das partes e testemunhas (art. 372).',
   '“Defensor dativo é intimado pela imprensa oficial” = ERRADO: é pessoal.', 'CPP, arts. 370 e 372',
   [('LEI-CPP', '370', 'far-se-á por publicação no órgão incumbido da publicidade dos atos judiciais da comarca, incluindo, sob pena de nulidade, o nome do acusado'),
    ('LEI-CPP', '370', 'A intimação do Ministério Público e do defensor nomeado será pessoal'), ('LEI-CPP', '372', 'o juiz marcará desde logo, na presença das partes e testemunhas, dia e hora para seu prosseguimento')])

# ---------------- 24ª leva (22/12/2026, rodada 23 de 50): Lei 9.099, JECrim ----------------
JCR = 'Lei 9.099/1995, arts. 60 a 83, 88 e 89 — Juizado Especial Criminal'
bz('jecrim-tco', 'Direito Processual Penal', JCR, 'Termo circunstanciado no lugar do flagrante', 'TCO · FOI AO JUIZADO OU SE COMPROMETEU = SEM FLAGRANTE E SEM FIANÇA',
   [['TCO', 'A autoridade policial lavra termo circunstanciado e encaminha ao Juizado o autor do fato e a vítima'],
    ['SEM', 'Encaminhado na hora ou compromissado a comparecer: não se impõe prisão em flagrante nem se exige fiança'],
    ['LAR', 'Violência doméstica: o juiz pode afastar o autor do lar como medida de cautela']],
   'A denúncia oral se baseia no termo circunstanciado, dispensado o inquérito policial.',
   '“No JECrim, o autor que se compromete a comparecer paga fiança” = ERRADO.', 'Lei 9.099/1995, arts. 69 e 77',
   [('LEI-9099', '69', 'lavrará termo circunstanciado e o encaminhará imediatamente ao Juizado'), ('LEI-9099', '69', 'não se imporá prisão em flagrante, nem se exigirá fiança'),
    ('LEI-9099', '77', 'com dispensa do inquérito policial')])
bz('jecrim-composicao', 'Direito Processual Penal', JCR, 'Composição dos danos civis', 'ACORDO HOMOLOGADO = TÍTULO NO CÍVEL · EM AÇÃO PRIVADA OU CONDICIONADA = RENÚNCIA',
   [['IRR', 'Reduzida a escrito e homologada por sentença IRRECORRÍVEL'], ['TÍT', 'Vale como título a ser executado no juízo cível'],
    ['REN', 'Na ação privada ou pública condicionada: o acordo homologado é renúncia à queixa ou à representação'],
    ['REP', 'Sem acordo, a vítima pode representar ali, verbalmente; se não o fizer, ainda tem o prazo da lei (não decai na hora)']],
   'Na ação pública incondicionada, o acordo não impede a denúncia.',
   '“Não representou na audiência preliminar = decadência” = ERRADO (art. 75, parágrafo único).', 'Lei 9.099/1995, arts. 74 e 75',
   [('LEI-9099', '74', 'homologada pelo Juiz mediante sentença irrecorrível, terá eficácia de título a ser executado no juízo civil competente'),
    ('LEI-9099', '74', 'o acordo homologado acarreta a renúncia ao direito de queixa ou representação'), ('LEI-9099', '75', 'O não oferecimento da representação na audiência preliminar não implica decadência do direito')])
bz('jecrim-sursis', 'Direito Processual Penal', JCR, 'Suspensão condicional do processo: as condições', 'REPARA · NÃO FREQUENTA · NÃO SAI DA COMARCA · APARECE TODO MÊS',
   [['REP', 'Reparação do dano, salvo impossibilidade'], ['FRE', 'Proibição de frequentar determinados lugares'], ['COM', 'Proibição de sair da comarca sem autorização do juiz'],
    ['MÊS', 'Comparecimento pessoal e obrigatório a juízo, mensalmente']],
   'Proposta pelo MP ao oferecer a denúncia, se a pena MÍNIMA for até 1 ano; período de prova de 2 a 4 anos.',
   'Vale para crimes de fora da Lei 9.099 também: “abrangidas ou não por esta Lei”.', 'Lei 9.099/1995, art. 89',
   [('LEI-9099', '89', 'pena mínima cominada for igual ou inferior a um ano, abrangidas ou não por esta Lei'), ('LEI-9099', '89', 'reparação do dano, salvo impossibilidade de fazê-lo'),
    ('LEI-9099', '89', 'proibição de freqüentar determinados lugares'), ('LEI-9099', '89', 'proibição de ausentar-se da comarca onde reside, sem autorização do Juiz'),
    ('LEI-9099', '89', 'comparecimento pessoal e obrigatório a juízo, mensalmente')])
bz('jecrim-aij', 'Direito Processual Penal', JCR, 'Audiência e apelação no JECrim', 'DEFESA FALA ANTES DO RECEBIMENTO · APELAÇÃO EM 10 DIAS · TURMA DE 3 JUÍZES · LESÃO LEVE PEDE REPRESENTAÇÃO',
   [['DEF', 'Aberta a audiência, o defensor responde à acusação; só depois o juiz recebe ou não a denúncia'], ['ORD', 'Vítima, testemunhas, interrogatório, debates e sentença, na mesma audiência'],
    ['10', 'Apelação em 10 dias, com as razões na petição; resposta em 10 dias'], ['3', 'Julgada por turma de 3 juízes de 1º grau'],
    ['REP', 'Lesão corporal leve e lesão culposa dependem de representação']],
   'Confirmada a sentença pelos próprios fundamentos, a súmula do julgamento serve de acórdão.',
   'No JECrim a apelação já vem com as razões: não há prazo separado de 8 dias.', 'Lei 9.099/1995, arts. 81, 82 e 88',
   [('LEI-9099', '81', 'será dada a palavra ao defensor para responder à acusação, após o que o Juiz receberá, ou não, a denúncia ou queixa'),
    ('LEI-9099', '82', 'turma composta de três Juízes em exercício no primeiro grau de jurisdição'), ('LEI-9099', '82', 'A apelação será interposta no prazo de dez dias'),
    ('LEI-9099', '82', 'a súmula do julgamento servirá de acórdão'), ('LEI-9099', '88', 'lesões corporais leves e lesões culposas')])

# ---------------- 25ª leva (22/12/2026, rodada 24 de 50): CPP, recursos (arts. 574 a 640) ----------------
REC = 'CPP, arts. 574 a 646 — recursos'
bz('pp-rec-regras', 'Direito Processual Penal', REC, 'Regras gerais dos recursos no CPP', 'MP NÃO DESISTE · RECURSO ERRADO SEM MÁ-FÉ VALE · O DO CORRÉU APROVEITA · SÓ O RÉU APELOU, PENA NÃO PIORA',
   [['576', 'O MP não pode desistir do recurso que interpôs'], ['579', 'Fungibilidade: salvo má-fé, a parte não é prejudicada por interpor um recurso por outro'],
    ['580', 'Concurso de agentes: o recurso de um réu aproveita aos outros, se o motivo não for exclusivamente pessoal'],
    ['617', 'Só o réu apelou: a pena não pode ser agravada (proibição da reformatio in pejus)'], ['577', 'Sem interesse na reforma, não se admite recurso']],
   'Recursos são voluntários, mas o juiz recorre de ofício da sentença que concede habeas corpus.',
   '“O MP pode desistir do recurso que interpôs” = ERRADO (art. 576).', 'CPP, arts. 574, 576, 577, 579, 580 e 617',
   [('LEI-CPP', '576', 'O Ministério Público não poderá desistir de recurso que haja interposto'), ('LEI-CPP', '579', 'Salvo a hipótese de má-fé, a parte não será prejudicada pela interposição de um recurso por outro'),
    ('LEI-CPP', '580', 'se fundado em motivos que não sejam de caráter exclusivamente pessoal, aproveitará aos outros'), ('LEI-CPP', '617', 'não podendo, porém, ser agravada a pena, quando somente o réu houver apelado da sentença'),
    ('LEI-CPP', '574', 'da sentença que conceder habeas corpus'), ('LEI-CPP', '577', 'Não se admitirá, entretanto, recurso da parte que não tiver interesse')])
bz('pp-razoes', 'Direito Processual Penal', REC, 'Apelação: interpor em 5, arrazoar em 8', 'INTERPÕE EM 5 · RAZÕES EM 8 · CONTRAVENÇÃO 3 · ASSISTENTE 3',
   [['5', 'Interposição da apelação: 5 dias'], ['8', 'Razões: 8 dias para o apelante e, depois, 8 para o apelado'], ['3', 'Contravenção: razões em 3 dias'],
    ['ASS', 'Assistente: 3 dias, depois do MP'], ['2', 'No RESE, o juiz tem 2 dias para reformar ou sustentar a decisão (juízo de retratação)']],
   'O prazo curto (5) é para recorrer; o longo (8) é para escrever as razões.',
   '“A apelação é interposta em 8 dias” = ERRADO: 8 é o prazo das razões.', 'CPP, arts. 589, 593 e 600',
   [('LEI-CPP', '593', 'Caberá apelação no prazo de 5 (cinco) dias'), ('LEI-CPP', '600', 'terão o prazo de oito dias cada um para oferecer razões, salvo nos processos de contravenção, em que o prazo será de três dias'),
    ('LEI-CPP', '600', 'Se houver assistente, este arrazoará, no prazo de três dias, após o Ministério Público'), ('LEI-CPP', '589', 'dentro de dois dias, reformará ou sustentará o seu despacho')])
bz('pp-carta-test', 'Direito Processual Penal', REC, 'Carta testemunhável e embargos de declaração', 'RECURSO BARRADO = CARTA EM 48 H AO ESCRIVÃO · ACÓRDÃO OBSCURO = EMBARGOS EM 2 DIAS',
   [['DEN', 'Carta testemunhável: da decisão que denega o recurso ou que, admitindo, impede que ele suba'], ['48h', 'Requerida ao escrivão (ou secretário do tribunal) nas 48 horas seguintes, indicando as peças'],
    ['2', 'Embargos de declaração: 2 dias da publicação, contra ambiguidade, obscuridade, contradição ou omissão']],
   'A carta testemunhável se pede ao ESCRIVÃO, não ao juiz.',
   '“Carta testemunhável é dirigida ao juiz em 5 dias” = ERRADO.', 'CPP, arts. 619, 639 e 640',
   [('LEI-CPP', '639', 'da decisão que denegar o recurso'), ('LEI-CPP', '640', 'será requerida ao escrivão, ou ao secretário do tribunal, conforme o caso, nas quarenta e oito horas seguintes'),
    ('LEI-CPP', '619', 'no prazo de dois dias contados da sua publicação, quando houver na sentença ambiguidade, obscuridade, contradição ou omissão')])

# ---------------- 26ª leva (22/12/2026, rodada 25 de 50): CPC, prazos (arts. 180 a 229) ----------------
PZC = 'CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais'
bz('cpc-dobro', 'Direito Processual Civil', PZC, 'Quem tem prazo em dobro no CPC', 'MP · FAZENDA · DEFENSORIA · LITISCONSORTES COM ADVOGADOS DE ESCRITÓRIOS DIFERENTES',
   [['MP', 'Ministério Público, contado da intimação pessoal'], ['FAZ', 'União, Estados, DF, Municípios, autarquias e fundações de direito público'],
    ['DEF', 'Defensoria Pública (e núcleos de prática jurídica das faculdades)'], ['LIT', 'Litisconsortes com procuradores diferentes, de escritórios distintos, sem precisar pedir']],
   'Não há dobro quando a lei dá prazo próprio ao MP ou ao ente público.',
   'Litisconsortes em autos ELETRÔNICOS não têm prazo em dobro (art. 229, § 2º).', 'CPC, arts. 180, 183, 186 e 229',
   [('LEI-CPC', '180', 'O Ministério Público gozará de prazo em dobro para manifestar-se nos autos'), ('LEI-CPC', '183', 'autarquias e fundações de direito público gozarão de prazo em dobro'),
    ('LEI-CPC', '186', 'A Defensoria Pública gozará de prazo em dobro'), ('LEI-CPC', '229', 'Os litisconsortes que tiverem diferentes procuradores, de escritórios de advocacia distintos'),
    ('LEI-CPC', '229', 'Não se aplica o disposto no caput aos processos em autos eletrônicos'), ('LEI-CPC', '183', 'Não se aplica o benefício da contagem em dobro quando a lei estabelecer, de forma expressa, prazo próprio')])
bz('cpc-prazo-vazio', 'Direito Processual Civil', PZC, 'Quando a lei não diz o prazo', 'LEI OMISSA = JUIZ FIXA · NINGUÉM FIXOU = 5 DIAS · COMPARECER = 48 H · ANTES DO PRAZO VALE',
   [['JUI', 'Lei omissa: o juiz determina o prazo pela complexidade do ato'], ['5', 'Sem lei e sem prazo do juiz: 5 dias para o ato da parte'],
    ['48h', 'Intimação para comparecer sem prazo: só obriga depois de 48 horas'], ['ANT', 'Ato praticado antes do termo inicial do prazo é tempestivo']],
   'A regra residual do CPC é 5 dias; a da intimação para comparecer, 48 horas.',
   '“Ato antes de começar o prazo é intempestivo” = ERRADO (art. 218, § 4º).', 'CPC, art. 218',
   [('LEI-CPC', '218', 'Quando a lei for omissa, o juiz determinará os prazos em consideração à complexidade do ato'), ('LEI-CPC', '218', 'será de 5 (cinco) dias o prazo para a prática de ato processual a cargo da parte'),
    ('LEI-CPC', '218', 'as intimações somente obrigarão a comparecimento após decorridas 48 (quarenta e oito) horas'), ('LEI-CPC', '218', 'Será considerado tempestivo o ato praticado antes do termo inicial do prazo')])
bz('cpc-justa-causa', 'Direito Processual Civil', PZC, 'Perdeu o prazo: preclusão e justa causa', 'PASSOU = PERDEU, SEM O JUIZ DECLARAR · SALVO JUSTA CAUSA · TRANSPORTE DIFÍCIL = ATÉ 2 MESES',
   [['PRE', 'Decorrido o prazo, extingue-se o direito de praticar ou emendar o ato, independentemente de declaração judicial'],
    ['JC', 'Justa causa: evento alheio à vontade da parte que a impediu; o juiz fixa novo prazo'], ['OBS', 'Obstáculo criado contra a parte suspende o prazo e devolve o que faltava'],
    ['2M', 'Comarca de transporte difícil: o juiz pode prorrogar até 2 meses (mais, em calamidade)'], ['RED', 'Reduzir prazo peremptório: só com anuência das partes']],
   'A preclusão é automática; quem perdeu o prazo precisa PROVAR a justa causa.',
   '“O juiz pode reduzir prazo peremptório por conta própria” = ERRADO.', 'CPC, arts. 221 a 223',
   [('LEI-CPC', '223', 'extingue-se o direito de praticar ou de emendar o ato processual, independentemente de declaração judicial'), ('LEI-CPC', '223', 'Considera-se justa causa o evento alheio à vontade da parte'),
    ('LEI-CPC', '221', 'Suspende-se o curso do prazo por obstáculo criado em detrimento da parte'), ('LEI-CPC', '222', 'o juiz poderá prorrogar os prazos por até 2 (dois) meses'),
    ('LEI-CPC', '222', 'Ao juiz é vedado reduzir prazos peremptórios sem anuência das partes')])

# ---------------- 27ª leva (22/12/2026, rodada 26 de 50): CPC, arts. 319 a 357 ----------------
PIN = 'CPC, arts. 318 a 357 — petição inicial, contestação, revelia e saneamento'
bz('cpc-emenda', 'Direito Processual Civil', PIN, 'Petição inicial com defeito', 'EMENDA EM 15 DIAS · NÃO EMENDOU = INDEFERE · INEPTA = SEM PEDIDO, INDETERMINADO, ILÓGICO OU INCOMPATÍVEL',
   [['15', 'Faltou requisito ou há defeito: o juiz manda emendar em 15 dias, indicando com precisão o que corrigir'], ['IND', 'Não emendou: indefere a petição inicial'],
    ['INE', 'Inepta: falta pedido ou causa de pedir, pedido indeterminado, conclusão que não decorre dos fatos, pedidos incompatíveis'],
    ['OUT', 'Também indefere: parte manifestamente ilegítima ou autor sem interesse processual']],
   'Antes de indeferir por defeito sanável, o juiz tem de dar a chance de emenda.',
   '“Emenda da inicial em 10 dias” = ERRADO no CPC: são 15.', 'CPC, arts. 321 e 330',
   [('LEI-CPC', '321', 'no prazo de 15 (quinze) dias, a emende ou a complete, indicando com precisão o que deve ser corrigido ou completado'), ('LEI-CPC', '321', 'Se o autor não cumprir a diligência, o juiz indeferirá a petição inicial'),
    ('LEI-CPC', '330', 'lhe faltar pedido ou causa de pedir'), ('LEI-CPC', '330', 'contiver pedidos incompatíveis entre si'), ('LEI-CPC', '330', 'a parte for manifestamente ilegítima')])
bz('cpc-liminar-improc', 'Direito Processual Civil', PIN, 'Improcedência liminar do pedido', 'SEM CITAR O RÉU · SÚMULA STF/STJ · REPETITIVO · IRDR · SÚMULA DO TJ SOBRE LEI LOCAL · PRESCRIÇÃO',
   [['SÚM', 'Pedido contra súmula do STF ou do STJ'], ['REP', 'Contra acórdão do STF ou STJ em recursos repetitivos'], ['IRDR', 'Contra entendimento em IRDR ou assunção de competência'],
    ['TJ', 'Contra súmula de tribunal de justiça sobre direito local'], ['PRE', 'Também pode, se já vê decadência ou prescrição']],
   'Só em causa que dispensa a fase de provas; o juiz julga improcedente antes mesmo de citar o réu.',
   '“Improcedência liminar exige citação do réu” = ERRADO: é “independentemente da citação”.', 'CPC, art. 332',
   [('LEI-CPC', '332', 'Nas causas que dispensem a fase instrutória, o juiz, independentemente da citação do réu, julgará liminarmente improcedente o pedido'),
    ('LEI-CPC', '332', 'enunciado de súmula do Supremo Tribunal Federal ou do Superior Tribunal de Justiça'), ('LEI-CPC', '332', 'enunciado de súmula de tribunal de justiça sobre direito local'),
    ('LEI-CPC', '332', 'a ocorrência de decadência ou de prescrição')])
bz('cpc-conciliacao', 'Direito Processual Civil', PIN, 'Audiência de conciliação e contestação', 'AUDIÊNCIA COM 30 DIAS · RÉU CITADO COM 20 · CONTESTA EM 15 DA AUDIÊNCIA · SESSÕES ATÉ 2 MESES',
   [['30', 'Audiência de conciliação ou mediação marcada com antecedência mínima de 30 dias'], ['20', 'Réu citado com pelo menos 20 dias de antecedência'],
    ['2M', 'Mais de uma sessão, sem passar de 2 meses da primeira'], ['15', 'Contestação em 15 dias, contados da audiência (ou do pedido de cancelamento do réu)'],
    ['REC', 'Reconvenção vai na própria contestação; o autor responde em 15 dias']],
   'O autor é intimado para a audiência na pessoa do advogado.',
   '“Contestação em 15 dias da juntada do mandado”, quando houve audiência = ERRADO: conta da audiência.', 'CPC, arts. 334, 335 e 343',
   [('LEI-CPC', '334', 'com antecedência mínima de 30 (trinta) dias, devendo ser citado o réu com pelo menos 20 (vinte) dias de antecedência'), ('LEI-CPC', '334', 'não podendo exceder a 2 (dois) meses da data de realização da primeira sessão'),
    ('LEI-CPC', '335', 'O réu poderá oferecer contestação, por petição, no prazo de 15 (quinze) dias'), ('LEI-CPC', '343', 'Na contestação, é lícito ao réu propor reconvenção'),
    ('LEI-CPC', '343', 'para apresentar resposta no prazo de 15 (quinze) dias'), ('LEI-CPC', '334', 'A intimação do autor para a audiência será feita na pessoa de seu advogado')])
bz('cpc-saneamento', 'Direito Processual Civil', PIN, 'Decisão de saneamento', 'QUESTÕES PROCESSUAIS · FATOS E PROVAS · ÔNUS · DIREITO · AUDIÊNCIA · AJUSTES EM 5 DIAS',
   [['PRO', 'Resolve as questões processuais pendentes'], ['FAT', 'Delimita os fatos a provar e os meios de prova'], ['ÔNU', 'Define a distribuição do ônus da prova'],
    ['DIR', 'Delimita as questões de direito relevantes'], ['AIJ', 'Designa, se preciso, a audiência de instrução'], ['5', 'As partes pedem esclarecimentos ou ajustes em 5 dias; depois, a decisão fica estável']],
   'Preliminares do réu (art. 337) vêm ANTES do mérito: citação, competência, valor da causa, inépcia, litispendência, coisa julgada...',
   'Ação idêntica = mesmas partes, mesma causa de pedir e mesmo pedido (litispendência ou coisa julgada).', 'CPC, arts. 337 e 357',
   [('LEI-CPC', '357', 'resolver as questões processuais pendentes, se houver'), ('LEI-CPC', '357', 'definir a distribuição do ônus da prova'),
    ('LEI-CPC', '357', 'no prazo comum de 5 (cinco) dias, findo o qual a decisão se torna estável'), ('LEI-CPC', '337', 'Incumbe ao réu, antes de discutir o mérito, alegar'),
    ('LEI-CPC', '337', 'Uma ação é idêntica a outra quando possui as mesmas partes, a mesma causa de pedir e o mesmo pedido')])

# ---------------- 28ª leva (22/12/2026, rodada 27 de 50): CPC, provas, sentença e coisa julgada ----------------
PRV2 = 'CPC, arts. 358 a 508 — audiência, provas, sentença e coisa julgada'
bz('cpc-onus', 'Direito Processual Civil', PRV2, 'Ônus da prova e o que não precisa provar', 'AUTOR = CONSTITUTIVO · RÉU = IMPEDITIVO, MODIFICATIVO, EXTINTIVO · SEM PROVA: NOTÓRIO, CONFESSADO, INCONTROVERSO, PRESUMIDO',
   [['AUT', 'Autor prova o fato constitutivo do seu direito'], ['RÉU', 'Réu prova fato impeditivo, modificativo ou extintivo do direito do autor'],
    ['INV', 'O juiz pode distribuir de outro modo, por decisão fundamentada, dando à parte chance de se desincumbir'],
    ['SEM', 'Não dependem de prova: notórios, confessados pela parte contrária, incontroversos e os que têm presunção legal']],
   'Réu: IME (impeditivo, modificativo, extintivo).',
   '“Fato incontroverso precisa ser provado pelo autor” = ERRADO (art. 374, III).', 'CPC, arts. 373 e 374',
   [('LEI-CPC', '373', 'ao autor, quanto ao fato constitutivo de seu direito'), ('LEI-CPC', '373', 'ao réu, quanto à existência de fato impeditivo, modificativo ou extintivo do direito do autor'),
    ('LEI-CPC', '373', 'desde que o faça por decisão fundamentada'), ('LEI-CPC', '374', 'Não dependem de prova os fatos: I - notórios'), ('LEI-CPC', '374', 'admitidos no processo como incontroversos')])
bz('cpc-testemunha', 'Direito Processual Civil', PRV2, 'Testemunhas no CPC', 'ATÉ 10 · 3 POR FATO · O ADVOGADO INTIMA POR CARTA COM AR · JUNTA 3 DIAS ANTES',
   [['10', 'No máximo 10 testemunhas por parte'], ['3', 'No máximo 3 para a prova de cada fato'], ['ADV', 'Cabe ao advogado informar ou intimar a sua testemunha, dispensada a intimação do juízo'],
    ['AR', 'Por carta com aviso de recebimento, juntando cópia e comprovante pelo menos 3 dias antes da audiência']],
   'A parte também pode se comprometer a levar a testemunha, sem intimação.',
   '“No CPC, quem intima a testemunha é sempre o cartório” = ERRADO: em regra, o advogado.', 'CPC, arts. 357 e 455',
   [('LEI-CPC', '357', 'O número de testemunhas arroladas não pode ser superior a 10 (dez), sendo 3 (três), no máximo, para a prova de cada fato'),
    ('LEI-CPC', '455', 'Cabe ao advogado da parte informar ou intimar a testemunha por ele arrolada'), ('LEI-CPC', '455', 'com antecedência de pelo menos 3 (três) dias da data da audiência')])
bz('cpc-sentenca', 'Direito Processual Civil', PRV2, 'Sentença: partes, correção e coisa julgada', 'RELATÓRIO · FUNDAMENTOS · DISPOSITIVO · DEPOIS DE PUBLICADA, SÓ ERRO MATERIAL OU EMBARGOS · MOTIVO NÃO FAZ COISA JULGADA',
   [['REL', 'Relatório: partes, suma do pedido e da contestação, principais ocorrências'], ['FUN', 'Fundamentos: questões de fato e de direito'], ['DIS', 'Dispositivo: resolve as questões principais'],
    ['494', 'Publicada, só se altera para corrigir inexatidão material ou erro de cálculo, ou por embargos de declaração'],
    ['504', 'Não fazem coisa julgada: os motivos e a verdade dos fatos tomada como fundamento']],
   'Coisa julgada material: torna imutável e indiscutível a decisão de MÉRITO não mais sujeita a recurso.',
   'O que transita em julgado é o DISPOSITIVO, não a fundamentação.', 'CPC, arts. 489, 494, 502 e 504',
   [('LEI-CPC', '489', 'o relatório, que conterá os nomes das partes'), ('LEI-CPC', '489', 'o dispositivo, em que o juiz resolverá as questões principais'),
    ('LEI-CPC', '494', 'inexatidões materiais ou erros de cálculo'), ('LEI-CPC', '494', 'por meio de embargos de declaração'),
    ('LEI-CPC', '502', 'a autoridade que torna imutável e indiscutível a decisão de mérito não mais sujeita a recurso'), ('LEI-CPC', '504', 'os motivos, ainda que importantes'), ('LEI-CPC', '504', 'a verdade dos fatos, estabelecida como fundamento da sentença')])

# ---------------- 29ª leva (22/12/2026, rodada 28 de 50): Lei 12.153/2009 (Juizados da Fazenda Pública) ----------------
JFP = 'Lei 12.153/2009 — Juizados Especiais da Fazenda Pública'
bz('jfp-partes', 'Direito Processual Civil', JFP, 'Quem é parte no Juizado da Fazenda', 'AUTOR: PESSOA FÍSICA, ME E EPP · RÉU: ESTADO, DF, MUNICÍPIO, AUTARQUIA, FUNDAÇÃO E EMPRESA PÚBLICA',
   [['AUT', 'Autores: pessoas físicas, microempresas e empresas de pequeno porte'], ['RÉU', 'Réus: Estados, DF, Territórios, Municípios e suas autarquias, fundações e empresas públicas'],
    ['ABS', 'Onde o Juizado da Fazenda está instalado, a competência é ABSOLUTA'], ['12', 'Parcelas vincendas: 12 delas mais as vencidas não podem passar de 60 salários mínimos']],
   'União não é ré aqui: as causas dela vão ao Juizado Federal.',
   '“A competência do Juizado da Fazenda é opcional para o autor” = ERRADO onde ele está instalado.', 'Lei 12.153/2009, arts. 2º e 5º',
   [('LEI-12153', '5', 'como autores, as pessoas físicas e as microempresas e empresas de pequeno porte'), ('LEI-12153', '5', 'bem como autarquias, fundações e empresas públicas a eles vinculadas'),
    ('LEI-12153', '2', 'No foro onde estiver instalado Juizado Especial da Fazenda Pública, a sua competência é absoluta'), ('LEI-12153', '2', 'a soma de 12 (doze) parcelas vincendas')])
bz('jfp-fora', 'Direito Processual Civil', JFP, 'O que não vai ao Juizado da Fazenda', 'MS · DESAPROPRIAÇÃO · DEMARCAÇÃO · POPULAR · IMPROBIDADE · EXECUÇÃO FISCAL · COLETIVAS · IMÓVEIS DO ENTE · DEMISSÃO',
   [['MS', 'Mandado de segurança, desapropriação, divisão e demarcação, ação popular'], ['IMP', 'Improbidade, execução fiscal e direitos difusos ou coletivos'],
    ['IMÓ', 'Causas sobre bens imóveis do ente, suas autarquias e fundações'], ['DEM', 'Impugnação da pena de DEMISSÃO de servidor civil ou de sanção disciplinar a militar']],
   'Até 60 salários mínimos, mas nem toda causa da Fazenda: a lista do art. 2º, § 1º, fica de fora.',
   'Servidor que contesta suspensão (não demissão) pode ir ao Juizado; demissão, não.', 'Lei 12.153/2009, art. 2º, § 1º',
   [('LEI-12153', '2', 'as ações de mandado de segurança, de desapropriação, de divisão e demarcação, populares, por improbidade administrativa, execuções fiscais'),
    ('LEI-12153', '2', 'as causas sobre bens imóveis dos Estados'), ('LEI-12153', '2', 'impugnação da pena de demissão imposta a servidores públicos civis')])
bz('jfp-rito', 'Direito Processual Civil', JFP, 'Rito no Juizado da Fazenda', 'SEM PRAZO EM DOBRO · CITAÇÃO 30 DIAS ANTES · SEM REEXAME · RECURSO SÓ DA SENTENÇA (E DA LIMINAR)',
   [['PRZ', 'Nenhum prazo diferenciado para a Fazenda, nem para recorrer'], ['30', 'Citação para a audiência de conciliação com antecedência mínima de 30 dias'],
    ['REX', 'Não há reexame necessário'], ['REC', 'Só cabe recurso contra a sentença, salvo das cautelares e antecipatórias'], ['DOC', 'O réu entrega os documentos até a instalação da audiência']],
   'O procurador do ente pode conciliar, transigir ou desistir, nos termos da lei do ente.',
   '“A Fazenda tem prazo em dobro no Juizado” = ERRADO (art. 7º).', 'Lei 12.153/2009, arts. 3º, 4º, 7º, 9º e 11',
   [('LEI-12153', '7', 'Não haverá prazo diferenciado para a prática de qualquer ato processual pelas pessoas jurídicas de direito público'),
    ('LEI-12153', '7', 'com antecedência mínima de 30 (trinta) dias'), ('LEI-12153', '11', 'não haverá reexame necessário'), ('LEI-12153', '4', 'somente será admitido recurso contra a sentença'),
    ('LEI-12153', '9', 'apresentando-a até a instalação da audiência de conciliação')])
bz('jfp-pagamento', 'Direito Processual Civil', JFP, 'Como a Fazenda paga no Juizado', 'RPV EM 60 DIAS · NÃO PAGOU = SEQUESTRO · ESTADO 40 SM · MUNICÍPIO 30 SM · PASSOU = PRECATÓRIO',
   [['60', 'Pequeno valor: pago em até 60 dias da requisição, sem precatório'], ['SEQ', 'Não atendida a requisição: sequestro do dinheiro, sem ouvir a Fazenda'],
    ['40', 'Sem lei do ente: pequeno valor até 40 salários mínimos para Estados e DF'], ['30', 'E até 30 salários mínimos para Municípios'],
    ['FRA', 'Proibido fracionar o valor para pagar parte por RPV e parte por precatório']],
   'Acima do pequeno valor, sempre precatório, salvo se o autor renunciar ao excedente.',
   'Teto da RPV estadual (40) é diferente do teto do Juizado (60): a banca mistura.', 'Lei 12.153/2009, art. 13',
   [('LEI-12153', '13', 'no prazo máximo de 60 (sessenta) dias, contado da entrega da requisição do juiz'), ('LEI-12153', '13', 'determinará o sequestro do numerário suficiente ao cumprimento da decisão'),
    ('LEI-12153', '13', '40 (quarenta) salários mínimos, quanto aos Estados e ao Distrito Federal'), ('LEI-12153', '13', '30 (trinta) salários mínimos, quanto aos Municípios'),
    ('LEI-12153', '13', 'São vedados o fracionamento, a repartição ou a quebra do valor da execução')])

# ---------------- 30ª leva (22/12/2026, rodada 29 de 50): CPC, recursos (arts. 998 a 1.026) ----------------
RCC = 'CPC, arts. 994 a 1.026 — recursos'
bz('cpc-embargos', 'Direito Processual Civil', RCC, 'Embargos de declaração no CPC', 'OBSCURO · CONTRADITÓRIO · OMISSO · ERRO MATERIAL · 5 DIAS · INTERROMPE · PROTELATÓRIO 2% E 10%',
   [['OCO', 'Cabem contra QUALQUER decisão: obscuridade, contradição, omissão ou erro material'], ['5', '5 dias, por petição ao juiz, sem preparo'],
    ['INT', 'Não têm efeito suspensivo e INTERROMPEM o prazo dos outros recursos'], ['2%', 'Manifestamente protelatórios: multa de até 2% do valor da causa'],
    ['10%', 'Repetiu os protelatórios: até 10%, e outro recurso só com o depósito da multa']],
   'Interromper é zerar: depois dos embargos, o prazo do outro recurso começa de novo inteiro.',
   '“Embargos de declaração suspendem o prazo recursal” = ERRADO: interrompem.', 'CPC, arts. 1.022, 1.023 e 1.026',
   [('LEI-CPC', '1.022', 'Cabem embargos de declaração contra qualquer decisão judicial'), ('LEI-CPC', '1.022', 'corrigir erro material'), ('LEI-CPC', '1.023', 'no prazo de 5 (cinco) dias, em petição dirigida ao juiz'),
    ('LEI-CPC', '1.023', 'não se sujeitam a preparo'), ('LEI-CPC', '1.026', 'não possuem efeito suspensivo e interrompem o prazo para a interposição de recurso'),
    ('LEI-CPC', '1.026', 'multa não excedente a dois por cento sobre o valor atualizado da causa'), ('LEI-CPC', '1.026', 'a multa será elevada a até dez por cento')])
bz('cpc-rec-gerais', 'Direito Processual Civil', RCC, 'Desistir, renunciar e aceitar a decisão', 'DESISTE SEM PEDIR LICENÇA · RENUNCIA SEM PEDIR LICENÇA · ACEITOU, NÃO RECORRE · CORREIO VALE A POSTAGEM',
   [['DES', 'Desistência do recurso: a qualquer tempo, sem anuência do recorrido ou dos litisconsortes'], ['REN', 'Renúncia ao direito de recorrer: independe da aceitação da outra parte'],
    ['ACE', 'Quem aceita a decisão, expressa ou tacitamente (ato incompatível com recorrer), não pode recorrer'], ['POS', 'Recurso pelo correio: vale a data da postagem'],
    ['AUD', 'Decisão proferida em audiência: as partes saem intimadas ali']],
   'No CPC, nenhuma dessas atitudes depende do outro lado concordar.',
   '“Desistir do recurso exige concordância do recorrido” = ERRADO (art. 998).', 'CPC, arts. 998 a 1.000 e 1.003',
   [('LEI-CPC', '998', 'sem a anuência do recorrido ou dos litisconsortes, desistir do recurso'), ('LEI-CPC', '999', 'A renúncia ao direito de recorrer independe da aceitação da outra parte'),
    ('LEI-CPC', '1.000', 'A parte que aceitar expressa ou tacitamente a decisão não poderá recorrer'), ('LEI-CPC', '1.003', 'será considerada como data de interposição a data de postagem'),
    ('LEI-CPC', '1.003', 'considerar-se-ão intimados em audiência quando nesta for proferida a decisão')])
bz('cpc-apel-forma', 'Direito Processual Civil', RCC, 'Apelação: onde entra e o que leva', 'DIRIGIDA AO 1º GRAU · CONTRARRAZÕES EM 15 · SOBE SEM ADMISSIBILIDADE · O QUE NÃO COUBE AGRAVO VAI NA PRELIMINAR',
   [['1º', 'Petição dirigida ao juízo de primeiro grau, com partes, fato e direito, razões e pedido de nova decisão'], ['15', 'Apelado apresenta contrarrazões em 15 dias'],
    ['SOB', 'O juiz remete ao tribunal SEM fazer juízo de admissibilidade'],
    ['PRE', 'Decisão interlocutória que não comporta agravo não preclui: vai em preliminar de apelação ou nas contrarrazões']],
   'Quem faz o juízo de admissibilidade da apelação é o tribunal, não o juiz que sentenciou.',
   '“O juiz de 1º grau pode negar seguimento à apelação intempestiva” = ERRADO no CPC.', 'CPC, arts. 1.009 e 1.010',
   [('LEI-CPC', '1.010', 'A apelação, interposta por petição dirigida ao juízo de primeiro grau'), ('LEI-CPC', '1.010', 'para apresentar contrarrazões no prazo de 15 (quinze) dias'),
    ('LEI-CPC', '1.010', 'independentemente de juízo de admissibilidade'), ('LEI-CPC', '1.009', 'não são cobertas pela preclusão e devem ser suscitadas em preliminar de apelação')])

# ---------------- 31ª leva (22/12/2026, rodada 30 de 50): CPC, arts. 144 a 155 ----------------
AUX = 'CPC, arts. 144 a 155 — impedimento, suspeição e auxiliares da justiça'
bz('cpc-arguir', 'Direito Processual Civil', AUX, 'Como arguir impedimento ou suspeição no CPC', 'DO JUIZ: 15 DIAS DO CONHECIMENTO · RECONHECEU = AO SUBSTITUTO · NÃO = 15 DIAS E SOBE AO TRIBUNAL',
   [['15', 'A parte alega em 15 dias do conhecimento do fato, em petição específica ao juiz do processo'], ['SUB', 'O juiz reconhece: remete os autos ao substituto legal'],
    ['TRI', 'Não reconhece: autua em apartado, dá suas razões em 15 dias e manda o incidente ao tribunal'],
    ['MP', 'MP e auxiliares: arguir na primeira oportunidade de falar nos autos; incidente em separado, sem suspender o processo, arguido ouvido em 15 dias']],
   'Para o juiz o incidente vai ao tribunal; para o MP e os auxiliares, o próprio juiz da causa decide.',
   '“A arguição contra o perito suspende o processo” = ERRADO (art. 148, § 2º).', 'CPC, arts. 146 e 148',
   [('LEI-CPC', '146', 'No prazo de 15 (quinze) dias, a contar do conhecimento do fato, a parte alegará o impedimento ou a suspeição'), ('LEI-CPC', '146', 'o juiz ordenará imediatamente a remessa dos autos a seu substituto legal'),
    ('LEI-CPC', '146', 'ordenando a remessa do incidente ao tribunal'), ('LEI-CPC', '148', 'na primeira oportunidade em que lhe couber falar nos autos'),
    ('LEI-CPC', '148', 'O juiz mandará processar o incidente em separado e sem suspensão do processo, ouvindo o arguido no prazo de 15 (quinze) dias'), ('LEI-CPC', '148', 'aos auxiliares da justiça')])
bz('cpc-oficial', 'Direito Processual Civil', AUX, 'O que incumbe ao oficial de justiça', 'CITA, PRENDE, PENHORA E ARRESTA COM 2 TESTEMUNHAS · DEVOLVE O MANDADO · MANTÉM A ORDEM · AVALIA · CERTIFICA O ACORDO',
   [['PES', 'Pessoalmente: citações, prisões, penhoras e arrestos, sempre que possível com 2 testemunhas'], ['CER', 'Certifica no mandado lugar, dia e hora'],
    ['ORD', 'Executa as ordens do juiz, entrega o mandado em cartório e auxilia na ordem'], ['AVA', 'Faz avaliações, quando for o caso'],
    ['ACO', 'Certifica a proposta de acordo; a outra parte tem 5 dias, e o silêncio vale como recusa']],
   'Escrivão, chefe de secretaria e oficial respondem civil e regressivamente por recusa sem justo motivo ou por ato nulo com dolo ou culpa.',
   'Silêncio sobre a proposta de acordo certificada = RECUSA, não aceitação.', 'CPC, arts. 154 e 155',
   [('LEI-CPC', '154', 'fazer pessoalmente citações, prisões, penhoras, arrestos e demais diligências próprias do seu ofício, sempre que possível na presença de 2 (duas) testemunhas'),
    ('LEI-CPC', '154', 'efetuar avaliações, quando for o caso'), ('LEI-CPC', '154', 'no prazo de 5 (cinco) dias, sem prejuízo do andamento regular do processo, entendendo-se o silêncio como recusa'),
    ('LEI-CPC', '155', 'são responsáveis, civil e regressivamente'), ('LEI-CPC', '155', 'praticarem ato nulo com dolo ou culpa')])
bz('cpc-auxiliares', 'Direito Processual Civil', AUX, 'Quem são os auxiliares da justiça', 'ESCRIVÃO · CHEFE DE SECRETARIA · OFICIAL · PERITO · DEPOSITÁRIO · ADMINISTRADOR · INTÉRPRETE · TRADUTOR · MEDIADOR · CONCILIADOR · PARTIDOR · DISTRIBUIDOR · CONTABILISTA · REGULADOR DE AVARIAS',
   [['CAR', 'Do cartório: escrivão, chefe de secretaria, oficial de justiça, distribuidor, contabilista, partidor'], ['TÉC', 'Técnicos: perito, intérprete, tradutor, regulador de avarias'],
    ['BEN', 'Dos bens: depositário e administrador'], ['ACO', 'Do acordo: mediador e conciliador judicial']],
   'A lista não é fechada: a organização judiciária pode criar outros.',
   'Impedimento e suspeição valem também para os auxiliares (art. 148, II).', 'CPC, arts. 148 e 149',
   [('LEI-CPC', '149', 'o escrivão, o chefe de secretaria, o oficial de justiça, o perito, o depositário, o administrador, o intérprete, o tradutor, o mediador, o conciliador judicial, o partidor, o distribuidor, o contabilista e o regulador de avarias'),
    ('LEI-CPC', '149', 'além de outros cujas atribuições sejam determinadas pelas normas de organização judiciária')])

# ---------------- 32ª leva (22/12/2026, rodada 31 de 50): CPC, tutela provisória antecedente ----------------
TUT = 'CPC, arts. 294 a 311 — tutela provisória'
bz('cpc-antecipada-ant', 'Direito Processual Civil', TUT, 'Tutela antecipada antecedente e estabilização', 'ADITA EM 15 · RÉU NÃO RECORREU = ESTABILIZA E EXTINGUE · 2 ANOS PARA REVER',
   [['15', 'Concedida, o autor adita a inicial em 15 dias (ou prazo maior que o juiz fixar)'], ['EST', 'Se não houver recurso contra a decisão, a tutela fica estável e o processo é extinto'],
    ['2A', 'Qualquer parte pode pedir para rever, reformar ou invalidar em 2 anos da ciência da extinção'], ['EFE', 'Enquanto não revista, conserva os efeitos']],
   'Estabilizar não é coisa julgada: dá para rever em 2 anos por ação própria.',
   'O que estabiliza é a ANTECIPADA antecedente; a cautelar não estabiliza.', 'CPC, arts. 303 e 304',
   [('LEI-CPC', '303', 'em 15 (quinze) dias ou em outro prazo maior que o juiz fixar'), ('LEI-CPC', '304', 'torna-se estável se da decisão que a conceder não for interposto o respectivo recurso'),
    ('LEI-CPC', '304', 'No caso previsto no caput , o processo será extinto'), ('LEI-CPC', '304', 'extingue-se após 2 (dois) anos'), ('LEI-CPC', '304', 'A tutela antecipada conservará seus efeitos enquanto não revista')])
bz('cpc-cautelar-ant', 'Direito Processual Civil', TUT, 'Cautelar antecedente: o pedido principal', 'EFETIVOU = PEDIDO PRINCIPAL EM 30 DIAS NOS MESMOS AUTOS · SEM NOVAS CUSTAS · PERDE EFICÁCIA SE NÃO VIER',
   [['30', 'Efetivada a cautelar, o pedido principal vem em 30 dias, nos mesmos autos, sem novas custas'], ['CIT', 'Sem nova citação do réu: as partes são intimadas para a audiência de conciliação'],
    ['CES', 'Cessa a eficácia: sem pedido principal no prazo, não efetivada em 30 dias, ou pedido principal improcedente ou extinto'],
    ['NOV', 'Cessou a eficácia: não se renova o pedido, salvo com novo fundamento']],
   'Na antecipada o número é 15 (aditar); na cautelar é 30 (pedido principal).',
   '“O pedido principal da cautelar exige nova citação do réu” = ERRADO (art. 308, § 3º).', 'CPC, arts. 308 e 309',
   [('LEI-CPC', '308', 'o pedido principal terá de ser formulado pelo autor no prazo de 30 (trinta) dias'), ('LEI-CPC', '308', 'não dependendo do adiantamento de novas custas processuais'),
    ('LEI-CPC', '308', 'sem necessidade de nova citação do réu'), ('LEI-CPC', '309', 'não for efetivada dentro de 30 (trinta) dias'), ('LEI-CPC', '309', 'é vedado à parte renovar o pedido, salvo sob novo fundamento')])
bz('cpc-tutela-regras', 'Direito Processual Civil', TUT, 'Tutela provisória: regras gerais', 'URGÊNCIA OU EVIDÊNCIA · INCIDENTAL SEM CUSTAS · REVOGÁVEL A QUALQUER TEMPO · QUEM PEDIU PAGA O PREJUÍZO SE PERDER',
   [['TIP', 'Fundamenta-se em urgência ou evidência; a de urgência pode ser cautelar ou antecipada, antecedente ou incidental'], ['CUS', 'Incidental independe do pagamento de custas'],
    ['REV', 'Conserva a eficácia no processo, mas pode ser revogada ou modificada a qualquer tempo'],
    ['DAN', 'Quem obteve responde pelo prejuízo se a sentença lhe for desfavorável, se a medida perder a eficácia ou se houver prescrição ou decadência']],
   'Responde mesmo sem má-fé: basta cair numa das hipóteses do art. 302.',
   '“Tutela incidental exige recolhimento de custas” = ERRADO (art. 295).', 'CPC, arts. 294 a 296 e 302',
   [('LEI-CPC', '294', 'A tutela provisória pode fundamentar-se em urgência ou evidência'), ('LEI-CPC', '295', 'A tutela provisória requerida em caráter incidental independe do pagamento de custas'),
    ('LEI-CPC', '296', 'pode, a qualquer tempo, ser revogada ou modificada'), ('LEI-CPC', '302', 'a parte responde pelo prejuízo que a efetivação da tutela de urgência causar à parte adversa')])

# ---------------- 33ª leva (22/12/2026, rodada 32 de 50): CF, art. 5º (direitos individuais) ----------------
DIC = 'CF, art. 5º — direitos e deveres individuais e coletivos'
bz('cf-reuniao', 'Direito Constitucional', DIC, 'Direito de reunião', 'PACÍFICA · SEM ARMAS · LOCAL ABERTO · SEM AUTORIZAÇÃO · SÓ AVISO PRÉVIO · NÃO FRUSTRAR OUTRA',
   [['PAC', 'Reunião pacífica e sem armas'], ['ABE', 'Em local aberto ao público'], ['AUT', 'Independe de autorização'], ['AVI', 'Exige apenas prévio aviso à autoridade competente'],
    ['OUT', 'Desde que não frustre outra reunião convocada antes para o mesmo local']],
   'Aviso não é pedido: a autoridade é informada, não autoriza.',
   '“Reunião em local público depende de autorização” = ERRADO: só aviso prévio.', 'CF, art. 5º, XVI',
   [('LEI-CF', '5', 'todos podem reunir-se pacificamente, sem armas, em locais abertos ao público, independentemente de autorização'), ('LEI-CF', '5', 'sendo apenas exigido prévio aviso à autoridade competente'),
    ('LEI-CF', '5', 'não frustrem outra reunião anteriormente convocada para o mesmo local')])
bz('cf-associacao', 'Direito Constitucional', DIC, 'Associações: criar, suspender e dissolver', 'CRIA SEM AUTORIZAÇÃO · SUSPENDE SÓ POR DECISÃO JUDICIAL · DISSOLVE SÓ COM TRÂNSITO EM JULGADO · NINGUÉM É OBRIGADO',
   [['LIC', 'Plena liberdade para fins lícitos; vedada a de caráter paramilitar'], ['AUT', 'Criação independe de autorização; vedada a interferência estatal'],
    ['SUS', 'Atividades suspensas: só por decisão judicial'], ['DIS', 'Dissolução compulsória: só por decisão judicial transitada em julgado'],
    ['OBR', 'Ninguém é obrigado a se associar ou a permanecer associado']],
   'Suspender pede decisão judicial; dissolver pede decisão judicial com trânsito em julgado.',
   '“Associação pode ser dissolvida por ato administrativo” = ERRADO.', 'CF, art. 5º, XVII a XX',
   [('LEI-CF', '5', 'é plena a liberdade de associação para fins lícitos, vedada a de caráter paramilitar'),
    ('LEI-CF', '5', 'a criação de associações e, na forma da lei, a de cooperativas independem de autorização, sendo vedada a interferência estatal em seu funcionamento'),
    ('LEI-CF', '5', 'as associações só poderão ser compulsoriamente dissolvidas ou ter suas atividades suspensas por decisão judicial, exigindo-se, no primeiro caso, o trânsito em julgado'),
    ('LEI-CF', '5', 'ninguém poderá ser compelido a associar-se ou a permanecer associado')])
bz('cf-sigilo', 'Direito Constitucional', DIC, 'Sigilo das comunicações', 'CORRESPONDÊNCIA, TELEGRAMA, DADOS E TELEFONE · SÓ O TELEFONE ABRE · ORDEM JUDICIAL · SÓ PARA O PENAL',
   [['INV', 'Inviolável o sigilo da correspondência, das comunicações telegráficas, de dados e telefônicas'], ['TEL', 'A ressalva do texto é para as comunicações telefônicas (“no último caso”)'],
    ['JUD', 'Por ordem judicial, nas hipóteses e na forma da lei'], ['PEN', 'Só para investigação criminal ou instrução processual penal']],
   'Interceptação telefônica para processo civil ou administrativo não tem base no art. 5º, XII.',
   '“O delegado pode determinar a interceptação telefônica” = ERRADO: só ordem judicial.', 'CF, art. 5º, XII',
   [('LEI-CF', '5', 'é inviolável o sigilo da correspondência e das comunicações telegráficas, de dados e das comunicações telefônicas'),
    ('LEI-CF', '5', 'salvo, no último caso, por ordem judicial, nas hipóteses e na forma que a lei estabelecer para fins de investigação criminal ou instrução processual penal')])
bz('cf-seguranca', 'Direito Constitucional', DIC, 'Segurança jurídica no art. 5º', 'JUDICIÁRIO SEMPRE ABERTO · DIREITO ADQUIRIDO, ATO PERFEITO E COISA JULGADA · LEI PENAL SÓ VOLTA PARA AJUDAR',
   [['XXXV', 'A lei não exclui do Judiciário lesão ou ameaça a direito'], ['XXXVI', 'A lei não prejudica direito adquirido, ato jurídico perfeito e coisa julgada'],
    ['XL', 'A lei penal não retroage, salvo para beneficiar o réu']],
   'Ameaça também se leva ao Judiciário: não precisa esperar a lesão.',
   '“A lei penal mais grave retroage para alcançar fato anterior” = ERRADO.', 'CF, art. 5º, XXXV, XXXVI e XL',
   [('LEI-CF', '5', 'a lei não excluirá da apreciação do Poder Judiciário lesão ou ameaça a direito'), ('LEI-CF', '5', 'a lei não prejudicará o direito adquirido, o ato jurídico perfeito e a coisa julgada'),
    ('LEI-CF', '5', 'a lei penal não retroagirá, salvo para beneficiar o réu')])

# ---------------- 34ª leva (22/12/2026, rodada 33 de 50): CF, arts. 7º a 11 (direitos sociais) ----------------
SOC = 'CF, arts. 6º a 11 — direitos sociais'
bz('cf-trab-num', 'Direito Constitucional', SOC, 'Direitos do trabalhador em números', 'TURNO 6 H · EXTRA + 50% · FÉRIAS + 1/3 · GESTANTE 120 DIAS · PRESCRIÇÃO 5 ANOS, ATÉ 2 DEPOIS',
   [['6H', 'Turnos ininterruptos de revezamento: jornada de 6 horas, salvo negociação coletiva'], ['50%', 'Hora extra: no mínimo 50% acima da normal'],
    ['1/3', 'Férias anuais com pelo menos um terço a mais'], ['120', 'Licença à gestante de 120 dias, sem prejuízo do emprego e do salário'],
    ['5/2', 'Ação trabalhista: prescrição de 5 anos, até o limite de 2 anos depois de acabar o contrato']],
   'Licença-paternidade fica “nos termos fixados em lei”: a CF não dá o número.',
   '“Prescrição de 2 anos durante o contrato” = ERRADO: 5 anos, com limite de 2 após a extinção.', 'CF, art. 7º',
   [('LEI-CF', '7', 'jornada de seis horas para o trabalho realizado em turnos ininterruptos de revezamento'), ('LEI-CF', '7', 'remuneração do serviço extraordinário superior, no mínimo, em cinqüenta por cento à do normal'),
    ('LEI-CF', '7', 'gozo de férias anuais remuneradas com, pelo menos, um terço a mais do que o salário normal'), ('LEI-CF', '7', 'licença à gestante, sem prejuízo do emprego e do salário, com a duração de cento e vinte dias'),
    ('LEI-CF', '7', 'com prazo prescricional de cinco anos para os trabalhadores urbanos e rurais, até o limite de dois anos após a extinção do contrato de trabalho'), ('LEI-CF', '7', 'licença-paternidade, nos termos fixados em lei')])
bz('cf-menor-trab', 'Direito Constitucional', SOC, 'Idade para trabalhar', '18: NOTURNO, PERIGOSO, INSALUBRE · 16: QUALQUER TRABALHO · 14: SÓ APRENDIZ',
   [['18', 'Abaixo de 18: proibido trabalho noturno, perigoso ou insalubre'], ['16', 'Abaixo de 16: proibido qualquer trabalho'], ['14', 'Exceção: aprendiz a partir de 14 anos']],
   'Escada 14 · 16 · 18: aprendiz, qualquer trabalho, trabalho pesado ou à noite.',
   '“Aprendiz a partir de 12 anos” ou “qualquer trabalho a partir de 14” = ERRADO.', 'CF, art. 7º, XXXIII',
   [('LEI-CF', '7', 'proibição de trabalho noturno, perigoso ou insalubre a menores de dezoito e de qualquer trabalho a menores de dezesseis anos, salvo na condição de aprendiz, a partir de quatorze anos')])
bz('cf-sindical', 'Direito Constitucional', SOC, 'Sindicato, greve e representante', 'SEM AUTORIZAÇÃO DO ESTADO · UM SÓ NA BASE (MÍNIMO 1 MUNICÍPIO) · NINGUÉM É OBRIGADO · DIRIGENTE: DA CANDIDATURA ATÉ 1 ANO DEPOIS',
   [['AUT', 'A lei não pode exigir autorização do Estado para fundar sindicato'], ['UNI', 'Unicidade: um só sindicato da categoria na mesma base territorial, nunca menor que um Município'],
    ['FIL', 'Ninguém é obrigado a filiar-se ou a manter-se filiado'], ['DIR', 'Dirigente, mesmo suplente: não pode ser dispensado do registro da candidatura até 1 ano após o mandato'],
    ['GRE', 'Greve: os trabalhadores decidem quando e por quais interesses'], ['200', 'Empresa com mais de 200 empregados: eleição de 1 representante, só para o entendimento direto com os empregadores']],
   'A estabilidade do dirigente começa na CANDIDATURA, não na posse.',
   '“Base territorial mínima de um Estado” = ERRADO: de um Município.', 'CF, arts. 8º, 9º e 11',
   [('LEI-CF', '8', 'a lei não poderá exigir autorização do Estado para a fund'), ('LEI-CF', '8', 'na mesma base territorial'), ('LEI-CF', '8', 'não podendo ser inferior à área de um Município'),
    ('LEI-CF', '8', 'ninguém será obrigado a filiar-se ou a manter-se filiado a sindicato'),
    ('LEI-CF', '8', 'é vedada a dispensa do empregado sindicalizado a partir do registro da candidatura a cargo de direção ou representação sindical e, se eleito, ainda que suplente, até um ano após o final do mandato'),
    ('LEI-CF', '9', 'competindo aos trabalhadores decidir sobre a oportunidade de exercê-lo'), ('LEI-CF', '11', 'Nas empresas de mais de duzentos empregados, é assegurada a eleição de um representante destes')])

# ---------------- 35ª leva (22/12/2026, rodada 34 de 50): CF, art. 37 ----------------
ADM = 'CF, arts. 37 e 38 — administração pública'
bz('cf-teto', 'Direito Constitucional', ADM, 'Teto remuneratório', 'GERAL: MINISTRO DO STF · MUNICÍPIO: PREFEITO · ESTADO: GOVERNADOR, DEPUTADO ESTADUAL E DESEMBARGADOR (90,25% DO STF)',
   [['STF', 'Teto geral: subsídio mensal dos Ministros do STF'], ['MUN', 'Nos Municípios: subsídio do Prefeito'],
    ['EXE', 'Estados e DF, no Executivo: subsídio do Governador'], ['LEG', 'No Legislativo: subsídio dos Deputados Estaduais e Distritais'],
    ['JUD', 'No Judiciário: Desembargador do TJ, limitado a 90,25% do subsídio do Ministro do STF (vale para MP, Procuradores e Defensores)']],
   'Servidor do TJ-SP: o teto dele é o subsídio do Desembargador.',
   '“O teto do servidor estadual do Judiciário é o subsídio do Governador” = ERRADO.', 'CF, art. 37, XI',
   [('LEI-CF', '37', 'subsídio mensal, em espécie, dos Ministros do Supremo Tribunal Federal'), ('LEI-CF', '37', 'nos Municípios, o subsídio do Prefeito'),
    ('LEI-CF', '37', 'o subsídio mensal do Governador no âmbito do Poder Executivo'), ('LEI-CF', '37', 'o subsídio dos Deputados Estaduais e Distritais no âmbito do Poder Legislativo'),
    ('LEI-CF', '37', 'noventa inteiros e vinte e cinco centésimos por cento do subsídio mensal')])
bz('cf-remuneracao', 'Direito Constitucional', ADM, 'Remuneração do servidor na CF', 'REVISÃO ANUAL NA MESMA DATA E MESMO ÍNDICE · LEGISLATIVO E JUDICIÁRIO NÃO PASSAM O EXECUTIVO · SEM VINCULAÇÃO · IRREDUTÍVEL',
   [['REV', 'Revisão geral anual, sempre na mesma data e sem distinção de índices'], ['EXE', 'Vencimentos do Legislativo e do Judiciário não podem superar os do Executivo'],
    ['VIN', 'Vedada a vinculação ou equiparação de espécies remuneratórias'], ['IRR', 'Subsídio e vencimentos são irredutíveis']],
   'Revisão geral é para todos ao mesmo tempo; reajuste de uma carreira só é outra coisa.',
   '“Vincular o salário do servidor ao salário mínimo é permitido” = ERRADO (art. 37, XIII).', 'CF, art. 37, X, XII, XIII e XV',
   [('LEI-CF', '37', 'assegurada revisão geral anual, sempre na mesma data e sem distinção de índices'), ('LEI-CF', '37', 'os vencimentos dos cargos do Poder Legislativo e do Poder Judiciário não poderão ser superiores aos pagos pelo Poder Executivo'),
    ('LEI-CF', '37', 'é vedada a vinculação ou equiparação de quaisquer espécies remuneratórias'), ('LEI-CF', '37', 'o subsídio e os vencimentos dos ocupantes de cargos e empregos públicos são irredutíveis')])
bz('cf-37-direitos', 'Direito Constitucional', ADM, 'Sindicato, greve, vagas PcD e publicidade', 'SINDICATO É LIVRE · GREVE POR LEI ESPECÍFICA · VAGAS PARA PcD · PUBLICIDADE SEM PROMOÇÃO PESSOAL',
   [['SIN', 'Servidor civil tem direito à livre associação sindical'], ['GRE', 'Greve: nos termos e limites de lei específica'],
    ['PcD', 'A lei reserva percentual de cargos e empregos para pessoas com deficiência'], ['PUB', 'Publicidade oficial: sem nomes, símbolos ou imagens de promoção pessoal']],
   'Sindicato é direito pleno; a greve depende de lei específica.',
   'Placa da obra com o nome e a foto do prefeito = viola o art. 37, § 1º.', 'CF, art. 37, VI a VIII e § 1º',
   [('LEI-CF', '37', 'o direito à livre associação sindical'), ('LEI-CF', '37', 'o direito de greve será exercido nos termos e nos limites definidos em lei específica'),
    ('LEI-CF', '37', 'a lei reservará percentual dos cargos e empregos públicos para as pessoas portadoras de deficiência'),
    ('LEI-CF', '37', 'não podendo constar nomes, símbolos ou imagens que caracterizem promoção pessoal de autoridades ou servidores públicos')])
bz('cf-improbidade', 'Direito Constitucional', ADM, 'Improbidade na Constituição', 'SUSPENDE DIREITOS POLÍTICOS · PERDE A FUNÇÃO · BENS INDISPONÍVEIS · RESSARCE · SEM PREJUÍZO DA AÇÃO PENAL',
   [['SUS', 'Suspensão dos direitos políticos'], ['PER', 'Perda da função pública'], ['IND', 'Indisponibilidade dos bens'], ['RES', 'Ressarcimento ao erário'],
    ['PEN', 'Sem prejuízo da ação penal cabível; prescrição fixada em lei, ressalvadas as ações de ressarcimento']],
   'Improbidade SUSPENDE direitos políticos; não cassa.',
   '“Improbidade gera cassação dos direitos políticos” = ERRADO: suspensão.', 'CF, art. 37, §§ 4º e 5º',
   [('LEI-CF', '37', 'a suspensão dos direitos políticos, a perda da função pública, a indisponibilidade dos bens e o ressarcimento ao erário'), ('LEI-CF', '37', 'ressalvadas as respectivas ações de ressarcimento'),
    ('LEI-CF', '37', 'sem prejuízo da ação penal cabível')])

# ---------------- 36ª leva (22/12/2026, rodada 35 de 50): CF, arts. 39 e 41 ----------------
SRV = 'CF, arts. 39 a 41 — servidores públicos'
bz('cf-subsidio', 'Direito Constitucional', SRV, 'Quem recebe por subsídio', 'MEMBRO DE PODER · MANDATO ELETIVO · MINISTRO · SECRETÁRIO · PARCELA ÚNICA, NADA POR CIMA',
   [['POD', 'Membros de Poder (juízes, por exemplo) e detentores de mandato eletivo'], ['MIN', 'Ministros de Estado e Secretários Estaduais e Municipais'],
    ['ÚNI', 'Subsídio em parcela única, vedado acrescentar gratificação, adicional, abono, prêmio ou verba de representação']],
   'Subsídio também respeita a revisão geral anual e o teto (art. 37, X e XI).',
   '“Subsídio com gratificação de representação” = ERRADO (art. 39, § 4º).', 'CF, art. 39, § 4º',
   [('LEI-CF', '39', 'O membro de Poder, o detentor de mandato eletivo, os Ministros de Estado e os Secretários Estaduais e Municipais serão remunerados exclusivamente por subsídio fixado em parcela única'),
    ('LEI-CF', '39', 'vedado o acréscimo de qualquer gratificação, adicional, abono, prêmio, verba de representação ou outra espécie remuneratória')])
bz('cf-39-art7', 'Direito Constitucional', SRV, 'Direitos trabalhistas que o servidor tem', 'TEM: MÍNIMO · 13º · NOTURNO · SALÁRIO-FAMÍLIA · JORNADA · REPOUSO · EXTRA · FÉRIAS · GESTANTE · PATERNIDADE · NÃO TEM: FGTS, SEGURO-DESEMPREGO, AVISO PRÉVIO',
   [['SIM', 'Salário mínimo, 13º, adicional noturno, salário-família, jornada, repouso semanal, hora extra, férias com 1/3, licenças gestante e paternidade'],
    ['MUL', 'Proteção do mercado de trabalho da mulher, redução dos riscos e proibição de diferença de salários por sexo, idade, cor ou estado civil'],
    ['NÃO', 'Fora da lista do art. 39, § 3º: FGTS, seguro-desemprego e aviso prévio, entre outros']],
   'A lei pode exigir requisitos diferentes de admissão quando a natureza do cargo pedir.',
   '“Servidor estatutário tem direito a FGTS pela CF” = ERRADO.', 'CF, art. 39, § 3º',
   [('LEI-CF', '39', 'Aplica-se aos servidores ocupantes de cargo público o disposto no art. 7º, IV, VII, VIII, IX, XII, XIII, XV, XVI, XVII, XVIII, XIX, XX, XXII e XXX'),
    ('LEI-CF', '39', 'podendo a lei estabelecer requisitos diferenciados de admissão quando a natureza do cargo o exigir')])
bz('cf-disponib', 'Direito Constitucional', SRV, 'Cargo extinto e escola de governo', 'CARGO EXTINTO OU DESNECESSÁRIO = DISPONIBILIDADE PROPORCIONAL · ESCOLA DE GOVERNO CONTA PARA PROMOÇÃO',
   [['DIS', 'Extinto o cargo ou declarada a desnecessidade: o estável fica em disponibilidade'], ['PRO', 'Remuneração proporcional ao tempo de serviço, até o aproveitamento em outro cargo'],
    ['ESC', 'União, Estados e DF mantêm escolas de governo; participar dos cursos é requisito para promoção']],
   'A disponibilidade do art. 41, § 3º, é garantia do servidor ESTÁVEL.',
   '“Disponibilidade com remuneração integral” = ERRADO: proporcional ao tempo de serviço.', 'CF, arts. 39, § 2º, e 41, § 3º',
   [('LEI-CF', '41', 'o servidor estável ficará em disponibilidade, com remuneração proporcional ao tempo de serviço, até seu adequado aproveitamento em outro cargo'),
    ('LEI-CF', '39', 'manterão escolas de governo para a formação e o aperfeiçoamento dos servidores públicos, constituindo-se a participação nos cursos um dos requisitos para a promoção na carreira')])

# ---------------- 37ª leva (22/12/2026, rodada 36 de 50): Lei 10.261, arts. 261 a 316 ----------------
EST = 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323'
bz('sp-prescricao', 'Direito Administrativo', EST, 'Prescrição da falta disciplinar', 'LEVE (REPREENSÃO, SUSPENSÃO, MULTA) = 2 ANOS · GRAVE (DEMISSÃO, CASSAÇÃO) = 5 ANOS · CRIME = PRAZO PENAL SE MAIOR',
   [['2', 'Repreensão, suspensão ou multa: prescreve em 2 anos'], ['5', 'Demissão, demissão a bem do serviço público e cassação: 5 anos'],
    ['PEN', 'Falta que também é crime: o prazo da prescrição penal em abstrato, se for maior que 5 anos'], ['INI', 'Conta do dia da falta; na continuada ou permanente, do dia em que cessou']],
   'A portaria que instaura sindicância ou processo interrompe a prescrição.',
   '“Falta punível com suspensão prescreve em 5 anos” = ERRADO: 2 anos.', 'Lei 10.261/1968, art. 261',
   [('LEI-SP10261', '261', 'da falta sujeita à pena de repreensão, suspensão ou multa, em 2 (dois) anos'),
    ('LEI-SP10261', '261', 'da falta sujeita à pena de demissão, de demissão a bem do serviço público e de cassação da aposentadoria ou disponibilidade, em 5 (cinco) anos'),
    ('LEI-SP10261', '261', 'no prazo de prescrição em abstrato da pena criminal, se for superior a 5 (cinco) anos'), ('LEI-SP10261', '261', 'do dia em que a falta for cometida'),
    ('LEI-SP10261', '261', 'Interrompem a prescrição a portaria que instaura sin')])
bz('sp-recurso', 'Direito Administrativo', EST, 'Recurso, reconsideração e revisão', 'RECURSO 1 VEZ EM 30 DIAS · RECONSIDERAÇÃO DO GOVERNADOR EM 30 · SEM EFEITO SUSPENSIVO · REVISÃO A QUALQUER TEMPO, SEM PIORAR',
   [['30', 'Recurso, uma única vez, em 30 dias da publicação no DOE ou da intimação pessoal'], ['10', 'Apresentado a quem aplicou a pena, que tem 10 dias para manter ou reformar'],
    ['REC', 'Decisão do Governador em única instância: pedido de reconsideração em 30 dias, não renovável'], ['SUS', 'Recursos sem efeito suspensivo; providos, retroagem à data da punição'],
    ['REV', 'Revisão a qualquer tempo, com fato novo ou vício insanável; a pena não pode ser agravada']],
   'Simples alegação de injustiça não basta para a revisão; o ônus da prova é de quem pede.',
   '“A revisão pode agravar a pena” = ERRADO (art. 316).', 'Lei 10.261/1968, arts. 312 a 316',
   [('LEI-SP10261', '312', 'Caberá recurso, por uma única vez, da decisão que aplicar penalidade'), ('LEI-SP10261', '312', 'O prazo para recorrer é de 30 (trinta) dias'),
    ('LEI-SP10261', '312', 'que terá o prazo de 10 (dez) dias para, motivadamente, manter sua decisão ou reformá-la'),
    ('LEI-SP10261', '313', 'Caberá pedido de reconsideração, que não poderá ser renovado, de decisão tomada pelo Governador do Estado em única instância, no prazo de 30 (trinta) dias'),
    ('LEI-SP10261', '314', 'não têm efeito suspensivo'), ('LEI-SP10261', '315', 'Admitir-se-á, a qualquer tempo, a revisão de punição disciplinar'), ('LEI-SP10261', '316', 'A pena imposta não poderá ser agravada pela revisão'),
    ('LEI-SP10261', '315', 'A simples alegação da injustiça da decisão não constitui fundamento do pedido')])
bz('sp-tac', 'Direito Administrativo', EST, 'Termo de Ajustamento de Conduta', 'SEM DOLO · MAIS DE 5 ANOS NO CARGO · SEM PUNIÇÃO EM 5 · SEM PROCESSO EM CURSO · SEM TAC EM 3',
   [['DOL', 'Não ter agido com dolo ou má-fé'], ['5A', 'Mais de 5 anos de efetivo exercício no cargo ou função'], ['5P', 'Nenhuma punição disciplinar nos últimos 5 anos'],
    ['CUR', 'Nenhuma sindicância ou processo disciplinar em curso'], ['3', 'Nenhum TAC celebrado nos últimos 3 anos']],
   'Cumprido o TAC, extingue-se a punibilidade; durante o prazo dele, a prescrição não corre.',
   'Extravio ou dano a bem público sem dolo: TAC só com ressarcimento integral.', 'Lei 10.261/1968, arts. 267-E, 267-F, 267-J e 267-M',
   [('LEI-SP10261', '267-F', 'não ter agido com dolo ou má-fé'), ('LEI-SP10261', '267-F', 'ter mais de 5 (cinco) anos de efetivo exercício no cargo ou função'),
    ('LEI-SP10261', '267-F', 'não ter sofrido punição de natureza disciplinar nos últimos 5 (cinco) anos'), ('LEI-SP10261', '267-F', 'não ter sindicância ou processo disciplinar em curso'),
    ('LEI-SP10261', '267-F', 'não ter celebrado Termo de Ajustamento de Conduta nos últimos 3 (três) anos'), ('LEI-SP10261', '267-J', 'implicará a extinção da punibilidade'),
    ('LEI-SP10261', '267-M', 'Não corre a prescrição durante o prazo fixado para o cumprimento do Termo de Ajustamento de Conduta'), ('LEI-SP10261', '267-E', 'terá como requisito obrigatório o integral ressarcimento do prejuízo')])
bz('sp-afastamento', 'Direito Administrativo', EST, 'Afastamento preventivo', 'ATÉ 180 DIAS + 180 UMA VEZ · COM VENCIMENTOS · CONTA COMO EXERCÍCIO · NÃO DESCONTA DA SUSPENSÃO',
   [['180', 'Até 180 dias, prorrogável uma única vez por igual período'], ['VEN', 'Sem prejuízo de vencimentos ou vantagens'],
    ['BUR', 'Alternativa: designar o acusado só para atividades burocráticas até a decisão final'], ['EXE', 'O período conta como efetivo exercício e não é descontado da suspensão aplicada']],
   'Ordenado pelo Chefe de Gabinete, por despacho fundamentado, quando a moralidade ou a apuração recomendar.',
   '“O afastamento preventivo é descontado da pena de suspensão” = ERRADO (art. 267).', 'Lei 10.261/1968, arts. 266 e 267',
   [('LEI-SP10261', '266', 'sem prejuízo de vencimentos ou vantagens, até 180 (cento e oitenta) dias, prorrogáveis uma única vez por igual período'),
    ('LEI-SP10261', '266', 'designação do servidor acusado para o exercício de atividades exclusivamente burocráticas'),
    ('LEI-SP10261', '267', 'O período de afastamento preventivo computa-se como de efetivo exercício, não sendo descontado da pena de suspensão eventualmente aplicada'),
    ('LEI-SP10261', '266', 'poderá o Chefe de Gabinete, por despacho fundamentado')])

# ---------------- 38ª leva (22/12/2026, rodada 37 de 50): Lei 10.261, demissão e processo ----------------
EST2 = 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323'
bz('sp-demissao', 'Direito Administrativo', EST2, 'Demissão x demissão a bem do serviço público', 'DEMISSÃO: GRAVE, INEFICIENTE, DINHEIRO MAL APLICADO, INASSÍDUO · A BEM: CRIME, PROPINA, SEGREDO, AGRESSÃO, LESÃO AOS COFRES',
   [['DEM', 'Demissão: procedimento irregular grave, ineficiência (se não der para readaptar), aplicação indevida de dinheiro público, inassiduidade'],
    ['INA', 'Inassiduidade: mais de 15 dias consecutivos ou mais de 20 dias úteis intercalados em 1 ano, sem causa justificável'],
    ['BEM', 'A bem do serviço público: crime contra a administração, a fé pública ou a Fazenda, propina, segredo revelado com dolo e prejuízo, insubordinação grave, ofensa física em serviço, lesão aos cofres']],
   'Receber presente ou vantagem em razão das funções, mesmo fora delas: demissão a BEM do serviço público.',
   '“Ineficiência gera demissão mesmo com possibilidade de readaptação” = ERRADO.', 'Lei 10.261/1968, arts. 256 e 257',
   [('LEI-SP10261', '256', 'procedimento irregular, de natureza grave'), ('LEI-SP10261', '256', 'aplicação indevida de dinheiros públicos'),
    ('LEI-SP10261', '256', 'por mais de 15 (quinze) dias consecutivos, ou por mais de 20 (vinte) dias úteis intercalados, durante 1 (um) ano'),
    ('LEI-SP10261', '256', 'só será aplicada quando verificada a impossibilidade de readaptação'), ('LEI-SP10261', '257', 'praticar ato definido como crime contra a administração pública, a fé pública e a Fazenda Estadual'),
    ('LEI-SP10261', '257', 'receber ou solicitar propinas, comissões, presentes ou vantagens de qualquer espécie'), ('LEI-SP10261', '257', 'lesar o patrimônio ou os cofres públicos')])
bz('sp-pad-prazos', 'Direito Administrativo', EST2, 'Prazos do processo administrativo', 'PORTARIA EM 8 · CONCLUI EM 90 DA CITAÇÃO · PROVAS EM 3 · ALEGAÇÕES EM 7 · RELATÓRIO EM 10 · JULGA EM 20 · PUBLICA EM 8',
   [['8', 'Portaria de instauração: 8 dias improrrogáveis do recebimento da determinação'], ['90', 'Conclusão: 90 dias da citação do acusado'], ['3', 'Depois do interrogatório: 3 dias para requerer provas'],
    ['7', 'Alegações finais: 7 dias'], ['10', 'Relatório: 10 dias das alegações'], ['20', 'Julgamento: 20 dias do recebimento do processo relatado'], ['8P', 'Decisão publicada no DOE em 8 dias']],
   'Na Lei 10.261 todos os prazos são em dias corridos (art. 323).',
   'A portaria traz a penalidade mais elevada em tese cabível.', 'Lei 10.261/1968, arts. 277, 283, 292, 293, 295, 299 e 323',
   [('LEI-SP10261', '277', 'no prazo improrrogável de 8 (oito) dias do recebimento da determinação, e concluído no de 90 (noventa) dias da citação do acusado'),
    ('LEI-SP10261', '283', 'inicia-se o prazo de 3 (três) dias para requerer a produção de provas'), ('LEI-SP10261', '292', 'poderá apresentar alegações finais, no prazo de 7 (sete) dias'),
    ('LEI-SP10261', '293', 'O relatório deverá ser apresentado no prazo de 10 (dez) dias'), ('LEI-SP10261', '295', 'no prazo de 20 (vinte) dias, proferir o julgamento'),
    ('LEI-SP10261', '299', 'As decisões serão sempre publicadas no Diário Oficial do Estado, dentro do prazo de 8 (oito) dias'), ('LEI-SP10261', '323', 'Os prazos previstos neste Estatuto serão todos contados por dias corridos'),
    ('LEI-SP10261', '277', 'a penalidade mais elevada em tese cabível')])
bz('sp-testemunha', 'Direito Administrativo', EST2, 'Testemunha no processo disciplinar', 'TEM DE DEPOR · SALVO PARENTE PRÓXIMO DO ACUSADO · PARENTE DO DENUNCIANTE NÃO DEPÕE · REVEL GANHA DATIVO',
   [['DEP', 'A testemunha não pode se recusar a depor'], ['PAR', 'Pode se eximir: ascendente, descendente, cônjuge (mesmo separado), companheiro, irmão, sogro, cunhado e pais ou filho adotivos do acusado'],
    ['DEN', 'Parentes do DENUNCIANTE ficam proibidos de depor'], ['EXC', 'Exceção: quando não houver outro modo de obter a prova'],
    ['REV', 'Acusado que não comparece: revelia decretada e advogado dativo nomeado']],
   'As testemunhas do acusado vão à audiência sem notificação.',
   '“Parente do denunciante pode depor livremente” = ERRADO: é proibido, salvo se não houver outra prova.', 'Lei 10.261/1968, arts. 280, 281, 285 e 287',
   [('LEI-SP10261', '285', 'A testemunha não poderá eximir-se de depor, salvo se for ascendente, descendente, cônjuge, ainda que legalmente separado, companheiro, irmão, sogro e cunhado'),
    ('LEI-SP10261', '285', 'Se o parentesco das pessoas referidas for com o denunciante, ficam elas proibidas de depor'), ('LEI-SP10261', '285', 'exceto quando não for possível, por outro modo, obter-se ou integrar-se a prova'),
    ('LEI-SP10261', '280', 'decretada sua revelia'), ('LEI-SP10261', '281', 'Ao acusado revel será nomeado advogado dativo'), ('LEI-SP10261', '287', 'comparecerão à audiência designada independente de notificação')])

# ---------------- 39ª leva (22/12/2026, rodada 38 de 50): Lei 10.261, arts. 11 a 86 ----------------
E86 = 'Lei 10.261/1968 (Estatuto dos Funcionários Públicos Civis de SP), arts. 1º a 86'
bz('sp-reingresso', 'Direito Administrativo', E86, 'As formas de voltar ao serviço público', 'REINTEGRA (JUIZ ANULOU) · REVERTE (APOSENTADO) · APROVEITA (DISPONIBILIDADE) · READMITE (DEMITIDO OU EXONERADO) · READAPTA (SAÚDE)',
   [['REI', 'Reintegração: decisão judicial passada em julgado, com ressarcimento; decreto em até 30 dias'], ['REV', 'Reversão: o aposentado reingressa, a pedido ou de ofício'],
    ['APR', 'Aproveitamento: volta quem estava em disponibilidade'], ['REA', 'Readmissão: ex-funcionário demitido ou exonerado volta SEM ressarcimento; a bem do serviço público, só depois de 5 anos'],
    ['RDP', 'Readaptação: cargo mais compatível com a capacidade, sempre com inspeção médica, sem mudar o vencimento']],
   'Formas de provimento: nomeação, transferência, reintegração, acesso, reversão, aproveitamento e readmissão.',
   '“Readmissão com ressarcimento dos prejuízos” = ERRADO: ressarcimento é na REINTEGRAÇÃO.', 'Lei 10.261/1968, arts. 11 e 30 a 42',
   [('LEI-SP10261', '11', 'nomeação; II - transferência; III - reintegração; IV - acesso; V - reversão; VI - aproveitamento; e VII - readmissão'),
    ('LEI-SP10261', '30', 'decorrente da decisão judicial passada em julgado, com ressarcimento de prejuízos resultantes do afastamento'), ('LEI-SP10261', '32', 'no prazo máximo de 30 (trinta) dias'),
    ('LEI-SP10261', '35', 'Reversão é o ato pelo qual o aposentado reingressa no serviço público'), ('LEI-SP10261', '37', 'Aproveitamento é o reingresso no serviço público do funcionário em disponibilidade'),
    ('LEI-SP10261', '39', 'sem direito a ressarcimento de prejuízos'), ('LEI-SP10261', '39', 'a readmissão não poderá ser decretada antes de decorridos 5 (cinco) anos do ato demissório'),
    ('LEI-SP10261', '41', 'dependerá sempre de inspeção médica'), ('LEI-SP10261', '42', 'A readaptação não acarretará diminuição, nem aumento de vencimento')])
bz('sp-vacancia', 'Direito Administrativo', E86, 'Vacância e exoneração', 'EXONERAÇÃO · DEMISSÃO · TRANSFERÊNCIA · ACESSO · APOSENTADORIA · FALECIMENTO · EXONERA: A PEDIDO, COMISSIONADO OU NÃO ENTROU EM EXERCÍCIO',
   [['VAC', 'O cargo vaga por exoneração, demissão, transferência, acesso, aposentadoria ou falecimento'], ['PED', 'Exoneração a pedido do funcionário'],
    ['COM', 'A critério do Governo, no cargo em comissão'], ['EXE', 'Quando não entra em exercício no prazo legal'], ['DEM', 'Demissão é sempre penalidade']],
   'Exoneração não é pena; demissão é.',
   '“Exoneração é penalidade disciplinar” = ERRADO.', 'Lei 10.261/1968, art. 86',
   [('LEI-SP10261', '86', 'exoneração; II - demissão; III - transferência; IV - acesso; V - aposentadoria; e VI - falecimento'), ('LEI-SP10261', '86', 'a critério do Governo, quando se tratar de ocupante de cargo em comissão'),
    ('LEI-SP10261', '86', 'quando o funcionário não entrar em exercício dentro do prazo legal'), ('LEI-SP10261', '86', 'A demissão será aplicada como penalidade nos casos previstos nesta lei')])
bz('sp-mandato', 'Direito Administrativo', E86, 'Funcionário eleito ou preso', 'FEDERAL OU ESTADUAL = AFASTA SEM VENCIMENTO · PREFEITO OU VEREADOR PAGO = AFASTA E ESCOLHE · VEREADOR SEM SALÁRIO = SÓ NA SESSÃO · PRESO = SEM REMUNERAÇÃO',
   [['FED', 'Mandato federal ou estadual: afastado, com prejuízo do vencimento'], ['PRE', 'Prefeito ou vereador remunerado: afastado, podendo optar entre o subsídio e o vencimento'],
    ['VER', 'Vereança não remunerada: afasta só nos dias de sessão que coincidirem com o expediente, sem prejuízo do vencimento'],
    ['PRI', 'Preso em flagrante, preventiva, temporária ou pronunciado: afastado com prejuízo da remuneração até o trânsito em julgado']],
   'Durante a vereança não remunerada, o funcionário não pode ser removido nem transferido.',
   '“Vereador remunerado acumula subsídio e vencimento” = ERRADO na Lei 10.261: opta.', 'Lei 10.261/1968, arts. 70, 72, 73 e 74',
   [('LEI-SP10261', '72', 'ficará afastado de seu cargo, com prejuízo do vencimento ou remuneração'), ('LEI-SP10261', '73', 'com a faculdade de opção entre os subsídios do mandato e os vencimentos'),
    ('LEI-SP10261', '74', 'o afastamento somente ocorrerá nos dias de sessão'), ('LEI-SP10261', '74', 'É vedada a remoção ou transferência do funcionário durante o exercício do mandato'),
    ('LEI-SP10261', '70', 'será considerado afastado do exercício do cargo, com prejuízo da remuneração, até a condenação ou absolvição transitada em julgado')])
bz('sp-efetivo', 'Direito Administrativo', E86, 'Afastamentos que contam como efetivo exercício', 'CASAMENTO 8 · LUTO DE CÔNJUGE, FILHO, PAI E IRMÃO 8 · AVÓS, NETOS, SOGROS E PADRASTO 2 · FÉRIAS · GESTANTE · LICENÇA-PRÊMIO · ACIDENTE EM SERVIÇO',
   [['8C', 'Casamento: até 8 dias'], ['8L', 'Falecimento de cônjuge, filhos, pais e irmãos: até 8 dias'], ['2', 'Falecimento de avós, netos, sogros, padrasto ou madrasta: até 2 dias'],
    ['LIC', 'Férias, licença-prêmio, licença à gestante, licença por acidente em serviço ou doença profissional'], ['TRÂ', 'Trânsito por mudança de sede: até 8 dias']],
   'Processo administrativo: conta se for inocentado ou punido só com repreensão ou multa.',
   '“Luto pelo sogro: 8 dias” = ERRADO: 2 dias.', 'Lei 10.261/1968, arts. 61 e 78',
   [('LEI-SP10261', '78', 'casamento, até 8 (oito) dias'), ('LEI-SP10261', '78', 'falecimento do cônjuge, filhos, pais e irmãos, até 8 (oito) dias'),
    ('LEI-SP10261', '78', 'falecimento dos avós, netos, sogros, do padrasto ou madrasta, até 2 (dois) dias'), ('LEI-SP10261', '78', 'licença à funcionária gestante'),
    ('LEI-SP10261', '78', 'se o funcionário for declarado inocente ou se a pena imposta for de repreensão ou multa'), ('LEI-SP10261', '61', 'até 8 (oito) dias, a contar do desligamento')])

# ---------------- 40ª leva (22/12/2026, rodada 39 de 50): Lei 8.429 (improbidade) ----------------
IMS = 'Lei 8.429/1992 (Improbidade) — sanções, processo e prescrição'
IMA = 'Lei 8.429/1992 (Improbidade) — atos de improbidade'
bz('imp-anpc', 'Direito Administrativo', IMS, 'Acordo de não persecução civil', 'RESSARCE TUDO · DEVOLVE A VANTAGEM · OUVE O ENTE LESADO · ÓRGÃO DO MP APROVA EM 60 DIAS (ANTES DA AÇÃO) · JUIZ SEMPRE HOMOLOGA',
   [['RES', 'Resultado mínimo: integral ressarcimento do dano'], ['VAN', 'E reversão à pessoa jurídica lesada da vantagem indevida'], ['OUV', 'Oitiva do ente federativo lesado'],
    ['60', 'Antes da ação: aprovação em até 60 dias pelo órgão do MP que aprecia arquivamento de inquérito civil'], ['HOM', 'Homologação judicial, antes ou depois de ajuizada a ação']],
   'Quem celebra é o Ministério Público; os requisitos são cumulativos.',
   '“Acordo feito antes da ação dispensa homologação judicial” = ERRADO.', 'Lei 8.429/1992, art. 17-B',
   [('LEI-8429', '17-B', 'celebrar acordo de não persecução civil'), ('LEI-8429', '17-B', 'o integral ressarcimento do dano'), ('LEI-8429', '17-B', 'a reversão à pessoa jurídica lesada da vantagem indevida obtida'),
    ('LEI-8429', '17-B', 'da oitiva do ente federativo lesado'), ('LEI-8429', '17-B', 'de aprovação, no prazo de até 60 (sessenta) dias'),
    ('LEI-8429', '17-B', 'de homologação judicial, independentemente de o acordo ocorrer antes ou depois do ajuizamento da ação')])
bz('imp-transito', 'Direito Administrativo', IMS, 'Perder o cargo e afastar durante o processo', 'PERDA DA FUNÇÃO E DIREITOS POLÍTICOS = SÓ COM TRÂNSITO EM JULGADO · AFASTAMENTO CAUTELAR ATÉ 90 + 90, COM SALÁRIO',
   [['TRÂ', 'Perda da função pública e suspensão dos direitos políticos só se efetivam com o trânsito em julgado'],
    ['AFA', 'O juiz pode afastar o agente, sem prejuízo da remuneração, para a instrução ou para evitar novos ilícitos'], ['90', 'Até 90 dias, prorrogáveis uma única vez por igual prazo']],
   'O afastamento cautelar não é pena: o agente continua recebendo.',
   '“Afastamento cautelar sem remuneração” = ERRADO (art. 20, § 1º).', 'Lei 8.429/1992, art. 20',
   [('LEI-8429', '20', 'A perda da função pública e a suspensão dos direitos políticos só se efetivam com o trânsito em julgado da sentença condenatória'),
    ('LEI-8429', '20', 'sem prejuízo da remuneração, quando a medida for necessária à instrução processual'), ('LEI-8429', '20', 'será de até 90 (noventa) dias, prorrogáveis uma única vez por igual prazo')])
bz('imp-independe', 'Direito Administrativo', IMS, 'Do que a condenação por improbidade não depende', 'SEM DANO TAMBÉM (SALVO RESSARCIMENTO E ART. 10) · CONTAS APROVADAS NÃO SALVAM',
   [['DAN', 'Independe de dano efetivo ao patrimônio público, salvo para a pena de ressarcimento e para as condutas do art. 10'],
    ['CON', 'Independe da aprovação ou rejeição das contas pelo controle interno ou pelo Tribunal de Contas'],
    ['ABS', 'Sentença civil ou penal que conclui pela inexistência da conduta ou negativa de autoria produz efeitos na improbidade']],
   'Lesão ao erário (art. 10) é a única que pede dano efetivo.',
   '“Tribunal de Contas aprovou, logo não há improbidade” = ERRADO (art. 21, II).', 'Lei 8.429/1992, art. 21',
   [('LEI-8429', '21', 'da efetiva ocorrência de dano ao patrimônio público, salvo quanto à pena de ressarcimento e às condutas previstas no art. 10'),
    ('LEI-8429', '21', 'da aprovação ou rejeição das contas pelo órgão de controle interno ou pelo Tribunal ou Conselho de Contas'),
    ('LEI-8429', '21', 'quando concluírem pela inexistência da conduta ou pela negativa da autoria')])
bz('imp-dolo', 'Direito Administrativo', IMA, 'O dolo que a lei de improbidade exige', 'VONTADE DE ALCANÇAR O RESULTADO ILÍCITO · NÃO BASTA AGIR VOLUNTARIAMENTE · SÓ EXERCER A FUNÇÃO NÃO É IMPROBIDADE',
   [['DOL', 'Dolo: vontade livre e consciente de alcançar o resultado ilícito dos arts. 9º, 10 e 11'], ['VOL', 'Não basta a voluntariedade do agente'],
    ['FUN', 'O mero exercício da função, sem ato doloso com fim ilícito, afasta a responsabilidade']],
   'Atos de improbidade são só as condutas DOLOSAS dos arts. 9º, 10 e 11 (ressalvadas leis especiais).',
   'Servidor que errou de boa-fé ao aplicar a norma: sem dolo, não há improbidade.', 'Lei 8.429/1992, art. 1º, §§ 1º a 3º',
   [('LEI-8429', '1', 'Considera-se dolo a vontade livre e consciente de alcançar o resultado ilícito tipificado nos arts. 9º, 10 e 11 desta Lei, não bastando a voluntariedade do agente'),
    ('LEI-8429', '1', 'Consideram-se atos de improbidade administrativa as condutas dolosas tipificadas nos arts. 9º, 10 e 11'),
    ('LEI-8429', '1', 'O mero exercício da função ou desempenho de competências públicas, sem comprovação de ato doloso com fim ilícito, afasta a responsabilidade')])

# ---------------- 41ª leva (22/12/2026, rodada 40 de 50): Res. TJSP 850/2021 (teletrabalho) ----------------
TEL = 'Resolução TJSP 850/2021 — teletrabalho'
bz('tj-tele-custo', 'Legislação Interna do TJSP', TEL, 'Teletrabalho: quem paga e quem pede', 'FACULTATIVO, A CRITÉRIO DA ADMINISTRAÇÃO · SERVIDOR PAGA TUDO · TJ NÃO GASTA NADA · REQUERIMENTO COM AUTORIZAÇÃO DO JUIZ OU GESTOR',
   [['FAC', 'Facultativo, no interesse e a critério da Administração'], ['REQ', 'Requerimento em formulário, com autorização prévia do Desembargador, Juiz ou gestor e declaração de que o local atende às exigências'],
    ['PAG', 'O servidor providencia, às suas expensas, mesa, cadeira, computador, internet e o mais que precisar'], ['ZER', 'Não é permitido se implicar qualquer despesa ao TJ'],
    ['STI', 'Pode usar o suporte remoto da STI, no expediente, só para configurar e instalar programas do trabalho']],
   'Mesmos direitos do presencial, com auxílio-alimentação e sem auxílio-transporte.',
   '“O TJ fornece o computador do servidor em teletrabalho” = ERRADO (arts. 5º e 20).', 'Res. 850/2021, arts. 3º a 5º, 10 e 20',
   [('LEI-850', '10', 'O teletrabalho, de caráter facultativo e realizado no interesse e a critério da Administração'), ('LEI-850', '5', 'às suas expensas e sob sua responsabilidade'),
    ('LEI-850', '4', 'O regime de teletrabalho não será permitido se implicar qualquer despesa ao Tribunal de Justiça de São Paulo'),
    ('LEI-850', '10', 'autorização prévia do(a) Desembargador(a), Juiz(a) ou gestor(a) da unidade'), ('LEI-850', '20', 'atendimento exclusivo de forma remota dos serviços de configuração e instalação de softwares')])
bz('tj-tele-deveres', 'Legislação Interna do TJSP', TEL, 'Deveres de quem está em teletrabalho', 'META COM QUALIDADE · COMPARECE QUANDO CHAMADO · TELEFONE ATIVO · E-MAIL TODO DIA · PRODUZ MAIS QUE O PRESENCIAL',
   [['MET', 'Cumprir a meta de produtividade, com a qualidade exigida'], ['COM', 'Comparecer ao Tribunal quando os superiores pedirem, salvo impossibilidade justificada'],
    ['TEL', 'Telefone atualizado e ativo nos dias úteis, no expediente'], ['MAI', 'Consultar diariamente o e-mail institucional e o portal do TJ'],
    ['SUP', 'Produtividade SUPERIOR à da atividade presencial da unidade'], ['2', 'Descumpriu ou foi denunciado: esclarece em 2 dias úteis ao gestor, que pode suspender']],
   'Só cabe em tarefa que permita medir o desempenho de forma objetiva.',
   '“Produtividade igual à do presencial basta” = ERRADO: tem de ser superior (art. 18).', 'Res. 850/2021, arts. 12, 13, 17 e 18',
   [('LEI-850', '12', 'cumprir a meta de produtividade estabelecida'), ('LEI-850', '12', 'consultar diariamente sua caixa de correio eletrônico institucional'),
    ('LEI-850', '18', 'deverá ser superior à produtividade aferida na atividade presencial'), ('LEI-850', '13', 'em 2 (dois) dias úteis, esclarecimentos'),
    ('LEI-850', '17', 'restrito a tarefas que possibilitem mensuração objetiva do desempenho')])
bz('tj-tele-desliga', 'Legislação Interna do TJSP', TEL, 'Quando o servidor sai do teletrabalho', 'PEDIU · A UNIDADE ACABOU COM ELE · PRECISA DE PRESENCIAL · NÃO BATEU META · O GESTOR OU A PRESIDÊNCIA QUIS · MUDOU DE CARGO',
   [['PED', 'A qualquer tempo, por pedido pessoal'], ['FIM', 'Fim ou descontinuidade do teletrabalho na unidade'], ['NEC', 'Interesse da Administração, pela necessidade de trabalho presencial'],
    ['MET', 'Não atingiu as metas ou descumpriu as regras'], ['GES', 'A critério do gestor ou por deliberação da Presidência, a qualquer tempo'], ['CAR', 'Mudança de posto de trabalho ou de cargo']],
   'O gestor manda relatório semestral de produtividade e comunica desligamentos à SGP.',
   'Desligado por não bater meta ou descumprir regra: 6 meses sem poder voltar (art. 11, III).', 'Res. 850/2021, arts. 11, 15 e 19',
   [('LEI-850', '19', 'a qualquer tempo, por pedido pessoal'), ('LEI-850', '19', 'pelo não atingimento das metas'), ('LEI-850', '19', 'a critério do(a) gestor(a) da unidade ou por deliberação da Presidência, a qualquer tempo'),
    ('LEI-850', '15', 'enviar relatório semestral, com nome e produtividade'), ('LEI-850', '11', 'tenham sido desligados(as) do teletrabalho nos últimos 6 (seis) meses, nos termos indicados no artigo 19, inciso IV')])

# ---------------- 42ª leva (22/12/2026, rodada 41 de 50): Res. TJSP 963/2025 (eproc) ----------------
EPR = 'Resolução TJSP 963/2025 — sistema eproc'
bz('tj-eproc-usuarios', 'Legislação Interna do TJSP', EPR, 'Usuários do eproc e quem os credencia', 'INTERNOS: JUIZ, SERVIDOR, ESTAGIÁRIO, VOLUNTÁRIO · EXTERNOS: PARTES, ADVOGADOS, MP, DEFENSORIA, POLÍCIA, PERITOS · GESTOR = SGS · DEMAIS = CHEFIA GESTORA',
   [['INT', 'Internos: magistrados, servidores, estagiários, cedidos, voluntários e auxiliares autorizados'], ['EXT', 'Externos: partes, advogados, procuradores, defensores, MP, policiais, peritos, tradutores, leiloeiros, administradores judiciais'],
    ['SGS', 'Credenciamento do servidor com perfil de gestor: Secretaria de Governança de Sistemas'], ['CHE', 'Demais usuários internos: a chefia com perfil de gestor do sistema'],
    ['ASS', 'Atos assinados com certificado digital ou com login e senha do credenciamento']],
   'O gestor do sistema gerencia e interrompe o acesso dos subordinados quando o vínculo acaba.',
   'Promotor e policial são usuários EXTERNOS do eproc.', 'Res. 963/2025, arts. 15, 16 e 19',
   [('LEI-963', '15', 'magistrados, servidores, estagiários, servidores cedidos por outros órgãos, voluntários'), ('LEI-963', '15', 'membros do Ministério Público, policiais, peritos, tradutores, intérpretes, leiloeiros'),
    ('LEI-963', '16', 'Pela Secretaria de Governança de Sistemas - SGS, quanto aos servidores com perfil de gestor do sistema'), ('LEI-963', '16', 'Pela chefia que possua perfil de gestor do sistema, quanto aos demais usuários internos'),
    ('LEI-963', '19', 'assinatura digital, baseada em certificado digital, ou de assinatura eletrônica, com uso de login e senha')])
bz('tj-eproc-ato', 'Legislação Interna do TJSP', EPR, 'Quando o ato no eproc vale', 'NO ENVIO · PRAZO ATÉ 24 H DO ÚLTIMO DIA · HORÁRIO DE BRASÍLIA · CONEXÃO NÃO CONTA · DISTRIBUIÇÃO AUTOMÁTICA',
   [['ENV', 'O ato se considera feito no dia e hora do envio ao eproc'], ['24', 'Para prazo: tempestivo se transmitido inteiro até as 24 horas do último dia'],
    ['BSB', 'Vale o horário oficial de Brasília'], ['CON', 'Não contam a hora em que ele se conectou ou começou a enviar'], ['DIS', 'Iniciais, recursos e demais atos são distribuídos automaticamente pelo sistema']],
   'O que vale é o envio COMPLETO; começar às 23h59 e terminar à 0h01 é fora do prazo.',
   '“Vale a hora em que o advogado começou o envio” = ERRADO (art. 26, § 3º).', 'Res. 963/2025, arts. 25 e 26',
   [('LEI-963', '26', 'Considera-se realizado o ato processual no dia e hora do seu envio ao sistema eproc'), ('LEI-963', '26', 'transmitido integralmente até as 24 (vinte e quatro) horas do seu último dia'),
    ('LEI-963', '26', 'O eproc considerará o horário oficial de Brasília'), ('LEI-963', '26', 'Não serão considerados para efeito de tempestividade o horário inicial da conexão'),
    ('LEI-963', '25', 'serão distribuídos automaticamente pelo sistema')])
bz('tj-eproc-certifica', 'Legislação Interna do TJSP', EPR, 'O evento do eproc é a certidão', 'EVENTO = CERTIFICAÇÃO · SEM CERTIDÃO MANUAL DE CONCLUSÃO, PUBLICAÇÃO OU TRÂNSITO · CERTIDÃO NARRATÓRIA = OBJETO E PÉ · QUEM MOVIMENTA RESPONDE',
   [['EVE', 'Os eventos registrados equivalem à certificação da prática do ato'], ['MAN', 'Conclusão, publicação, distribuição de recurso, pauta e trânsito em julgado feitos pelo sistema não se certificam à mão'],
    ['NAR', 'Comprovar evento: certidão narratória, com a mesma validade da certidão de objeto e pé'], ['RES', 'Cada movimentação registra data, hora e usuário, que responde por ela'],
    ['SIG', 'Sigilo pode ser indicado de ofício ou no peticionamento, sujeito à ratificação do juízo']],
   'No eproc o escrevente não certifica o que o sistema já registrou.',
   '“Trânsito em julgado lançado pelo eproc exige certidão manual” = ERRADO (art. 28, § 1º).', 'Res. 963/2025, arts. 27, 28, 31 e 32',
   [('LEI-963', '28', 'equivalem à certificação da prática do ato processual para todos os fins de direito'), ('LEI-963', '28', 'não serão objeto de certificação manual pelas unidades judiciais'),
    ('LEI-963', '31', 'certidão narratória'), ('LEI-963', '31', 'terá a mesma validade de certidão de objeto e pé'), ('LEI-963', '27', 'É de exclusiva responsabilidade do usuário identificado a movimentação processual registrada no sistema'),
    ('LEI-963', '32', 'sujeito a posterior ratificação pelo juízo')])

# ---------------- 43ª leva (22/12/2026, rodada 42 de 50): Regimento Interno do TJSP ----------------
RIT = 'Regimento Interno do TJSP'
bz('ri-orgaos', 'Legislação Interna do TJSP', RIT, 'Pleno, Órgão Especial e Conselho Superior', 'PLENO = TODOS, ELEGE · ÓRGÃO ESPECIAL = 25 (12 ELEITOS PELO PLENO, OS OUTROS PELA ANTIGUIDADE) · CSM = PRESIDENTE, VICE, CORREGEDOR, DECANO E PRESIDENTES DE SEÇÃO',
   [['PLE', 'Tribunal Pleno: todos os desembargadores; elege Presidente, Vice, Corregedor e os 12 eleitos do Órgão Especial'],
    ['25', 'Órgão Especial: 25 desembargadores; Presidente, Vice e Corregedor são membros natos, contados na classe a que pertencem'], ['5º', 'Desembargadores vindos do MP e da Advocacia ocupam, alternadamente, a quinta cadeira'],
    ['CSM', 'Conselho Superior da Magistratura: Presidente (que preside), Vice, Corregedor, Decano e Presidentes das Seções; no empate, vale o voto do presidente']],
   'O CSM manda ao Órgão Especial as listas de promoção de juízes e do quinto constitucional.',
   '“O Órgão Especial tem 12 membros” = ERRADO: tem 25; 12 são os ELEITOS pelo Pleno.', 'Regimento Interno, arts. 4º, 8º, 15 e 16',
   [('LEI-RI', '4', 'O Tribunal Pleno é composto por todos os desembargadores'), ('LEI-RI', '4', 'eleger doze desembargadores que integrarão o Órgão Especial'),
    ('LEI-RI', '8', 'constituído por vinte e cinco desembargadores'), ('LEI-RI', '8', 'ocuparão, alternadamente, a quinta cadeira a eles destinada'),
    ('LEI-RI', '15', 'composto pelo Presidente do Tribunal, que o preside, pelo Vice-Presidente, pelo Corregedor Geral da Justiça, pelo Decano e pelos Presidentes das Seções'),
    ('LEI-RI', '15', 'Havendo empate na votação, prevalecerá o voto do presidente do Conselho'), ('LEI-RI', '16', 'oferecer ao Órgão Especial as listas de promoção dos juízes')])
bz('ri-eleicao', 'Legislação Interna do TJSP', RIT, 'Eleição da cúpula do TJ-SP', '2ª QUARTA-FEIRA DE NOVEMBRO · RENÚNCIA EM 10 DIAS, ABERTOS 25 ANTES · MAIORIA ABSOLUTA, SE NÃO, 2º ESCRUTÍNIO ENTRE OS 2 MAIS VOTADOS',
   [['NOV', 'Pleno se reúne na segunda quarta-feira de novembro do ano em que terminam os mandatos'], ['25', 'Vinte e cinco dias antes, abre-se prazo de dez dias para renúncia dos elegíveis'],
    ['MAJ', '1º escrutínio: maioria absoluta dos integrantes efetivos'], ['2º', '2º escrutínio: os dois mais votados; vence a maioria dos votantes, contados brancos e nulos'],
    ['SEÇ', 'No mesmo dia, as Seções elegem seus Presidentes (cargos de cúpula)']],
   'Presidente, Vice e Corregedor são cargos de DIREÇÃO; Presidentes de Seção são de CÚPULA.',
   '“Presidente de Seção é cargo de direção” = ERRADO: é de cúpula (art. 20).', 'Regimento Interno, arts. 17 a 20',
   [('LEI-RI', '17', 'cujos cargos são considerados de direção'), ('LEI-RI', '17', 'na segunda quarta-feira de novembro do ano em que findarem os mandatos'),
    ('LEI-RI', '18', 'Vinte e cinco dias antes da data prevista para a eleição, será aberto o prazo de dez dias, para renúncia expressa'),
    ('LEI-RI', '19', 'se nenhum dos candidatos alcançar a maioria absoluta dos votos dos integrantes efetivos do Tribunal'), ('LEI-RI', '19', 'computados os votos brancos e nulos'),
    ('LEI-RI', '20', 'cujos cargos são considerados de cúpula')])

# ---------------- 44ª leva (22/12/2026, rodada 43 de 50): Língua Portuguesa ----------------
bz('pt-mesoclise', 'Língua Portuguesa', 'Colocação pronominal', 'Ênclise e mesóclise: quando cada uma', 'COMEÇO DE FRASE = ÊNCLISE · FUTURO SEM ATRAÇÃO = MESÓCLISE · IMPERATIVO AFIRMATIVO E GERÚNDIO = ÊNCLISE',
   [['INÍ', 'Não se começa frase com pronome oblíquo: “Dê-me o processo”, não “Me dê”'], ['FUT', 'Futuro do presente ou do pretérito, sem palavra atrativa: mesóclise (“Far-se-á”, “Dir-lhe-ia”)'],
    ['IMP', 'Imperativo afirmativo: ênclise (“Entregue-o hoje”)'], ['GER', 'Gerúndio sem “em”: ênclise (“informando-o”); com “em”, próclise (“em se tratando”)'],
    ['ATR', 'Havendo palavra atrativa (não, que, quem, advérbio), a próclise vence até o futuro: “Não se fará”']],
   'Ênclise com verbo no futuro nunca: “Farei-o” é errado; ou mesóclise, ou próclise com atrativo.',
   '“Me empresta a caneta” no início = desvio da norma; VUNESP cobra a ênclise.', 'Norma-padrão: colocação pronominal')
bz('pt-virgula-obrig', 'Língua Portuguesa', 'Pontuação', 'Vírgula obrigatória', 'APOSTO · VOCATIVO · ADVÉRBIO DESLOCADO · INTERCALAÇÃO · VERBO OMITIDO · ANTES DE MAS',
   [['APO', 'Aposto explicativo: “Ana, a escrevente, assinou”'], ['VOC', 'Vocativo: “Doutor, o prazo venceu”'], ['DES', 'Adjunto adverbial deslocado (longo): “No fim do expediente, o juiz despachou”'],
    ['INT', 'Expressões intercaladas: “isto é”, “ou seja”, “por exemplo”'], ['ZEU', 'Verbo omitido (zeugma): “Eu fiquei com a ata; ela, com os autos”'], ['MAS', 'Antes de conjunção adversativa: “Tentou, mas não conseguiu”']],
   'Advérbio curto deslocado: a vírgula é facultativa; o longo pede vírgula.',
   'Vocativo sem vírgula é erro de pontuação: “Doutor, o prazo venceu”.', 'Norma-padrão: pontuação')
bz('pt-pois', 'Língua Portuguesa', 'Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)', 'O “pois” que explica x o “pois” que conclui', 'POIS ANTES DO VERBO = EXPLICA · POIS DEPOIS DO VERBO, ENTRE VÍRGULAS = CONCLUI',
   [['EXP', 'Anteposto ao verbo: explicativa (= porque): “Saia cedo, pois o fórum fecha às 19h”'], ['CON', 'Posposto, entre vírgulas: conclusiva (= portanto): “Estudou; passou, pois, na prova”'],
    ['SUB', 'Conclusivas: logo, portanto, por isso, por conseguinte; explicativas: porque, que, porquanto']],
   'Teste: troque por “porque” ou por “portanto”; o que mantiver o sentido diz o valor.',
   '“Pois” entre vírgulas depois do verbo trocado por “porque” = ERRADO.', 'Norma-padrão: conjunções coordenativas')
bz('pt-este-esse', 'Língua Portuguesa', 'Relações entre ideias e recursos de coesão', 'Este, esse e aquele no texto', 'VAI FALAR = ESTE · JÁ FALOU = ESSE · DOIS TERMOS: ESTE = O MAIS PERTO, AQUELE = O MAIS LONGE',
   [['CAT', 'Catáfora (anuncia o que vem): este, esta, isto: “O problema é este: faltou prazo”'], ['ANÁ', 'Anáfora (retoma o que já foi dito): esse, essa, isso'],
    ['2T', 'Retomando dois termos: “este” para o último citado, “aquele” para o primeiro']],
   '“Recursos e prazos são cobrados; estes caem mais” = os prazos (o mais próximo).',
   '“Isto” retomando o que foi dito antes = desvio na norma-padrão; o certo é “isso”.', 'Norma-padrão: pronomes demonstrativos e coesão')

# ---------------- 45ª leva (22/12/2026, rodada 44 de 50): Informática ----------------
XL = 'Excel: células, fórmulas e funções'
WN = 'Windows 10 ou superior: pastas, arquivos, atalhos, área de transferência'
NET = 'Correio eletrônico e internet (URL, links, busca e impressão)'
bz('if-erros-excel', 'Informática', XL, 'Erros do Excel: o que cada um diz', '#DIV/0! = DIVIDIU POR ZERO · #N/D = NÃO ACHOU · #NOME? = NOME ERRADO · #REF! = CÉLULA SUMIU · #VALOR! = TIPO ERRADO · ##### = COLUNA ESTREITA',
   [['DIV', '#DIV/0!: divisão por zero ou por célula vazia'], ['N/D', '#N/D: valor não disponível (o PROCV não achou)'], ['NOM', '#NOME?: função ou nome digitado errado'],
    ['REF', '#REF!: referência inválida, a célula foi excluída'], ['VAL', '#VALOR!: tipo de dado errado, como somar texto com número'], ['###', '#####: a coluna está estreita para mostrar o valor']],
   '##### não é erro de fórmula: alargue a coluna.',
   '“=SOMA(A1:A3)” digitado “=SOMMA(A1:A3)” → #NOME?.', 'Excel: valores de erro')
bz('if-contar', 'Informática', XL, 'Funções de contar no Excel', 'CONT.VALORES = NÃO VAZIAS · CONT.NÚM = SÓ NÚMEROS · CONTAR.VAZIO = VAZIAS · CONT.SE = COM CRITÉRIO · CONT.SES = VÁRIOS CRITÉRIOS',
   [['VAL', 'CONT.VALORES: conta as células não vazias (texto, número, erro)'], ['NÚM', 'CONT.NÚM: só as que têm número'], ['VAZ', 'CONTAR.VAZIO: as vazias'],
    ['SE', 'CONT.SE(intervalo; critério): um critério'], ['SES', 'CONT.SES(intervalo1; critério1; intervalo2; critério2...): vários critérios']],
   'Critério com comparação vai entre aspas: =CONT.SE(B2:B9;">=7").',
   'Contar quantas células têm nome digitado = CONT.VALORES, não CONT.NÚM.', 'Excel: funções estatísticas')
bz('if-arquivos', 'Informática', WN, 'Atalhos de arquivos no Windows', 'F2 RENOMEIA · DELETE = LIXEIRA · SHIFT + DELETE = APAGA DE VEZ · CTRL + SHIFT + N = NOVA PASTA · ALT + TAB = TROCA JANELA',
   [['F2', 'F2: renomear o arquivo ou a pasta selecionada'], ['DEL', 'Delete: manda para a Lixeira'], ['SHD', 'Shift + Delete: exclui sem passar pela Lixeira'],
    ['NOV', 'Ctrl + Shift + N no Explorador: nova pasta'], ['TAB', 'Alt + Tab: alterna entre as janelas abertas'], ['ZY', 'Ctrl + Z desfaz; Ctrl + Y refaz']],
   'Arrastar arquivo com Ctrl copia; com Shift move.',
   '“Shift + Delete manda para a Lixeira” = ERRADO: apaga direto.', 'Windows: atalhos de teclado')
bz('if-url', 'Informática', NET, 'Lendo uma URL', 'PROTOCOLO :// DOMÍNIO / CAMINHO · HTTPS = CONEXÃO CRIPTOGRAFADA · O DOMÍNIO DE VERDADE É O QUE VEM ANTES DA PRIMEIRA BARRA',
   [['PRO', 'Protocolo: https:// (seguro, criptografado) ou http://'], ['DOM', 'Domínio: www.tjsp.jus.br; termina antes da primeira barra'],
    ['CAM', 'Caminho: o que vem depois da barra, a página dentro do site'], ['GOL', 'Golpe: “tjsp.jus.br.site-falso.com” pertence a site-falso.com']],
   'HTTPS garante a conexão cifrada, não que o site seja honesto.',
   '“Cadeado na barra = site confiável” = ERRADO: só indica conexão criptografada.', 'Internet: endereços e segurança')

# ---------------- 46ª leva (22/12/2026, rodada 45 de 50): Matemática e Raciocínio Lógico ----------------
bz('mt-composta', 'Matemática', 'Razão, proporção e regra de três simples e composta', 'Regra de três composta', 'COMPARE CADA GRANDEZA SÓ COM A QUE VOCÊ PROCURA · DIRETA MANTÉM A FRAÇÃO · INVERSA VIRA A FRAÇÃO · MULTIPLICA TUDO',
   [['ISO', 'Isole a grandeza da incógnita e compare uma por vez com ela, fingindo que as outras não mudam'], ['DIR', 'Direta (sobe junto): a razão fica como está'],
    ['INV', 'Inversa (uma sobe, a outra desce): inverta a razão'], ['MUL', 'A razão da incógnita = produto das outras razões']],
   'Exemplo: 4 escreventes fazem 20 ofícios em 5 h; 8 escreventes em 2 h fazem x: x = 20 × (8/4) × (2/5) = 16.',
   '“Mais pessoas, mais produção” = direta; “mais pessoas, menos dias” = inversa.', 'Matemática: regra de três composta')
bz('mt-medidas', 'Matemática', 'Sistemas de medidas; geometria (perímetro, área, volume, ângulo, Pitágoras)', 'Conversões que mais caem', '1 dm³ = 1 L · 1 m³ = 1.000 L · 1 ha = 10.000 m² · 1 km² = 1.000.000 m² · 1 h = 3.600 s',
   [['L', '1 dm³ = 1 litro; 1 m³ = 1.000 litros; 1 cm³ = 1 mL'], ['M²', 'Área anda de 100 em 100: 1 m² = 100 dm² = 10.000 cm²'], ['M³', 'Volume anda de 1.000 em 1.000: 1 m³ = 1.000 dm³'],
    ['HA', '1 hectare = 10.000 m²'], ['H', '1 hora = 60 minutos = 3.600 segundos; 0,5 h = 30 min, 0,1 h = 6 min']],
   'Comprimento pula de 10 em 10; área, de 100 em 100; volume, de 1.000 em 1.000.',
   '“1,2 hora = 1 h 20 min” = ERRADO: 0,2 h = 12 min, então 1 h 12 min.', 'Matemática: sistemas de medidas')
bz('rl-neg-bicond', 'Raciocínio Lógico', 'Estruturas lógicas: proposições, conectivos, negação e equivalência', 'Negar o “se e somente se” e o “ou… ou”', 'NÃO (A ↔ B) = OU A OU B · NÃO (OU A OU B) = A ↔ B · OU NEGAR SÓ UM LADO: ~A ↔ B',
   [['↔', '~(A ↔ B) ≡ A ⊻ B (ou A, ou B, mas não ambos)'], ['⊻', '~(A ⊻ B) ≡ A ↔ B'], ['UM', 'Também vale: ~(A ↔ B) ≡ ~A ↔ B (nega só uma das partes)'],
    ['EQ', 'A ↔ B ≡ (A → B) e (B → A)']],
   'Bicondicional quer iguais, ou exclusivo quer diferentes: negar um dá o outro.',
   'Negar as DUAS partes do bicondicional (~A ↔ ~B) dá uma equivalência, não a negação.', 'Lógica: negação de conectivos')

# ---------------- 47ª leva (22/12/2026, rodada 49 de 50): conferência das ligações com os erros dele ----------------
bz('cf-criacao', 'Direito Constitucional', 'CF, arts. 37 e 38 — administração pública', 'Criada x autorizada por lei', 'AUTARQUIA = CRIADA POR LEI · EP, SEM E FUNDAÇÃO = AUTORIZADAS · LC DEFINE AS ÁREAS DA FUNDAÇÃO · SUBSIDIÁRIA PEDE AUTORIZAÇÃO',
   [['AUT', 'Autarquia: a própria lei específica CRIA'], ['EP', 'Empresa pública, sociedade de economia mista e fundação: a lei específica AUTORIZA a instituição'],
    ['LC', 'Fundação: lei complementar define as áreas de atuação'], ['SUB', 'Subsidiárias e participação em empresa privada: dependem de autorização legislativa']],
   'Autarquia nasce com a lei; as outras nascem do registro, depois da autorização.',
   '“Lei específica cria empresa pública” = ERRADO: autoriza a instituição.', 'CF, art. 37, XIX e XX',
   [('LEI-CF', '37', 'somente por lei específica poderá ser criada autarquia e autorizada a instituição de empresa pública, de sociedade de economia mista e de fundação'),
    ('LEI-CF', '37', 'cabendo à lei complementar, neste último caso, definir as áreas de sua atuação'), ('LEI-CF', '37', 'depende de autorização legislativa, em cada caso, a criação de subsidiárias')])

# ---------- 25/12/2026 (v445): um bizu para cada regra que ele errou no TJ-SP e que ainda não tinha ----------
_E2 = 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323'; _E1 = 'Lei 10.261/1968 (Estatuto dos Funcionários Públicos Civis de SP), arts. 1º a 86'; _S = 'LEI-SP10261'
_C5 = 'CF, art. 5º — direitos e deveres individuais e coletivos'; _C5G = 'CF, art. 5º — garantias processuais e remédios constitucionais'
_PI = 'Interpretação: informações literais e inferências'; _PC = 'Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)'
bz('sp-repor', 'Direito Administrativo', _E2, 'Causou prejuízo: repõe como?', 'ALCANCE, DESFALQUE, OMISSÃO = DE UMA VEZ · O RESTO = ATÉ UM DÉCIMO',
   [['1x', 'Alcance, desfalque, remissão ou omissão em recolher no prazo: de uma só vez'], ['1/10', 'Outros prejuízos: desconto de até a 10ª parte do vencimento']],
   'Dinheiro que devia ter entrado no cofre volta de uma vez; dano comum sai em descontos de até a 10ª parte.', '“Alcance: descontado em parcelas” = ERRADO.', 'Lei 10.261, arts. 247 e 248',
   [(_S, '247', 'repor, de uma só vez, a importância do prejuízo causado em virtude de alcance, desfalque, remissão ou omissão em efetuar recolhimento'), (_S, '248', 'não excedendo o desconto à 10ª (décima) parte do valor destes')])
bz('sp-esporte', 'Direito Administrativo', _E1, 'Competição esportiva: com ou sem salário', 'BRASIL OU ESTADO, OFICIAL = RECEBE · CLUBE = NÃO RECEBE',
   [['SEM', 'Sem prejuízo: representa o Brasil ou o Estado em competição oficial'], ['COM', 'Com prejuízo: quaisquer outros casos'], ['GOV', 'Sempre com autorização do Governador e prazo certo']],
   'Representou o Brasil ou o Estado em prova oficial: sem prejuízo. Outro caso: com prejuízo.', '“Só se representar o Brasil” = ERRADO: o Estado também vale.', 'Lei 10.261, art. 75',
   [(_S, '75', 'sem prejuízo do vencimento ou remuneração, quando representar o Brasil, ou o Estado, em competições desportivas oficiais'), (_S, '75', 'com prejuízo do vencimento ou remuneração, em quaisquer outros casos')])
bz('sp-procurador', 'Direito Administrativo', _E2, 'Servidor procurador de alguém: pode?', 'SÓ CÔNJUGE OU ATÉ 2º GRAU',
   [['PODE', 'Cônjuge, pais, filhos, avós, netos e irmãos'], ['NÃO', 'Tio, sobrinho, primo, amigo, mesmo de graça e fora do expediente']],
   'É proibido ser procurador ou intermediário em repartição pública, exceto por cônjuge ou parente até 2º grau.', 'Tio e sobrinho são 3º grau; primo é 4º: proibido.', 'Lei 10.261, art. 243, IX',
   [(_S, '243', 'constituir-se procurador de partes ou servir de intermediário perante qualquer repartição pública, exceto quando se tratar de interesse de cônjuge ou parente até segundo grau')])
bz('sp-usura', 'Direito Administrativo', _E2, 'Usura x empréstimo comum', 'JURO ABUSIVO = PROIBIDO · EMPRESTAR A UM AMIGO ≠ USURA',
   [['USURA', 'Lucro excessivo com empréstimo de dinheiro: proibida'], ['INATIVO', 'Aposentado que pratica usura: cassação da aposentadoria']],
   'A lei proíbe a usura, não todo empréstimo.', '“É vedado qualquer empréstimo entre colegas” = ERRADO.', 'Lei 10.261, arts. 243, VIII, e 259, IV',
   [(_S, '243', 'praticar a usura'), (_S, '259', 'praticou a usura em qualquer de suas formas')])
bz('sp-empresa', 'Direito Administrativo', _E2, 'Servidor em empresa que negocia com o Governo', 'SÓCIO DE CARTEIRA PODE · GERENTE NÃO',
   [['PODE', 'Ser acionista, quotista ou comanditário'], ['NÃO', 'Participar da gerência ou da administração'], ['NÃO', 'Contratar com o Governo, por si ou por outro']],
   'Gerir empresa que tem relação com o Governo é proibido; ser acionista, quotista ou comanditário pode.', '“Não pode ter nenhuma participação” = ERRADO.', 'Lei 10.261, art. 243, I, II e VI',
   [(_S, '243', 'podendo, em qualquer caso, ser acionista, quotista ou comanditário'), (_S, '243', 'participar da gerência ou administração de empresas bancárias ou industriais')])
bz('sp-instancias', 'Direito Administrativo', _E2, 'Absolvido no crime: volta ao cargo?', 'NEGOU FATO OU AUTORIA = VOLTA · FALTOU PROVA = NÃO',
   [['REGRA', 'Responsabilidade administrativa é independente da civil e da criminal'], ['VOLTA', 'Decisão definitiva que nega a autoria ou o fato'], ['PARA', 'O processo só espera a Justiça por despacho motivado']],
   'Só a decisão penal definitiva que nega o fato ou a autoria reintegra o servidor.', '“Absolvido por falta de provas: reintegração automática” = ERRADO.', 'Lei 10.261, art. 250',
   [(_S, '250', 'A responsabilidade administrativa é independente da civil e da criminal'), (_S, '250', 'decisão que negue a existência de sua autoria ou do fato que deu origem à sua demissão')])
bz('sp-suspensao', 'Direito Administrativo', _E2, 'Suspensão: teto e o que se perde', '90 DIAS NO MÁXIMO · PERDE TUDO DO EXERCÍCIO',
   [['90', 'Teto de 90 dias; falta grave ou reincidência'], ['50%', 'Convertida em multa: 50% por dia de vencimento'], ['FICA', 'Com a multa, o servidor permanece em serviço']],
   'Suspensão até 90 dias tira todas as vantagens do exercício; pode virar multa de 50% por dia, trabalhando.', '“Suspenso conserva as vantagens” = ERRADO: perde todas as do exercício.', 'Lei 10.261, art. 254',
   [(_S, '254', 'não excederá de 90 (noventa) dias'), (_S, '254', 'perderá todas as vantagens e direitos decorrentes do exercício do cargo'), (_S, '254', 'obrigado a permanecer em serviço')])
bz('sp-reparticao', 'Direito Administrativo', _E2, 'Proibido na repartição: com e sem exceção', 'LEVAR = COM PERMISSÃO · PARTICULAR = NUNCA',
   [['EXCETO', 'Retirar documento ou objeto: pode, com prévia permissão'], ['SEMPRE', 'Tratar de interesse particular na repartição'], ['SEMPRE', 'Palestras, leituras e atividades estranhas no horário'], ['SEMPRE', 'Manifestação de apreço ou de desapreço']],
   'Só a retirada de documento ou objeto admite permissão; o resto da lista é proibido sem ressalva.', '“Manifestação de apreço é permitida” = ERRADO: apreço também é proibido.', 'Lei 10.261, art. 242',
   [(_S, '242', 'retirar, sem prévia permissão da autoridade competente, qualquer documento ou objeto existente na repartição'), (_S, '242', 'promover manifestações de apreço ou desapreço dentro da repartição')])
bz('imp-indisp', 'Direito Administrativo', 'Lei 8.429/1992 (Improbidade) — sanções, processo e prescrição', 'Bloqueio de bens na improbidade', '40 SALÁRIOS E CASA: PROTEGIDOS · CONTA É A ÚLTIMA',
   [['40', 'Até 40 salários mínimos em poupança, aplicação ou conta: não bloqueia'], ['CASA', 'Bem de família: não, salvo se fruto de vantagem indevida'], ['FIM', 'Conta bancária só na falta de outros bens'], ['AI', 'Da decisão cabe agravo de instrumento']],
   'Veículos, imóveis e outros bens primeiro; conta bancária por último; a multa civil fica fora do bloqueio.', '“A urgência é presumida” = ERRADO: o perigo tem de ser demonstrado.', 'Lei 8.429, art. 16',
   [('LEI-8429', '16', 'apenas na inexistência desses, o bloqueio de contas bancárias'), ('LEI-8429', '16', 'não podendo a urgência ser presumida'), ('LEI-8429', '16', 'caberá agravo de instrumento')])
bz('cf-escusa', 'Direito Constitucional', _C5, 'Escusa de consciência', 'DUAS RECUSAS = PERDE',
   [['1ª', 'Recusou a obrigação legal a todos imposta'], ['2ª', 'Recusou também a prestação alternativa, fixada em lei']],
   'Só perde direitos quem recusa a obrigação e também a prestação alternativa.', 'Uma recusa só = não perde. Vale para crença religiosa e convicção filosófica ou política.', 'CF, art. 5º, VIII',
   [('LEI-CF', '5', 'salvo se as invocar para eximir-se de obrigação legal a todos imposta e recusar-se a cumprir prestação alternativa, fixada em lei')])
bz('cf-profissao', 'Direito Constitucional', _C5, 'Liberdade de profissão: norma contida', 'VALE JÁ · A LEI PODE CONTER',
   [['JÁ', 'Sem lei, o exercício é livre'], ['LEI', 'Com lei, é preciso atender às qualificações dela']],
   'O art. 5º, XIII, é o exemplo clássico de eficácia contida: aplica-se desde já e a lei pode restringir.', '“Depende de lei para produzir efeito” = ERRADO: isso é a limitada.', 'CF, art. 5º, XIII',
   [('LEI-CF', '5', 'atendidas as qualificações profissionais que a lei estabelecer')])
bz('cf-contraditorio', 'Direito Constitucional', _C5G, 'Contraditório: as duas faces', 'SABER + INFLUIR',
   [['SABER', 'Formal: ser informado dos atos do processo'], ['INFLUIR', 'Substancial: poder reagir e influenciar a decisão'], ['ONDE', 'Processo judicial e também administrativo']],
   'Contraditório é ciência dos atos mais possibilidade real de influir na decisão.', '“Só em processo judicial” ou “só para acusados” = ERRADO.', 'CF, art. 5º, LV',
   [('LEI-CF', '5', 'aos litigantes, em processo judicial ou administrativo, e aos acusados em geral são assegurados o contraditório e ampla defesa')])
bz('cf-assist', 'Direito Constitucional', _C5, 'Assistência religiosa', 'CIVIL E MILITAR, NOS TERMOS DA LEI',
   [['ONDE', 'Entidades civis e militares de internação coletiva'], ['COMO', 'Nos termos da lei, sem preferência por um credo']],
   'Presídio, hospital e quartel: assistência religiosa assegurada, nos termos da lei.', '“Só nas entidades militares” = ERRADO.', 'CF, art. 5º, VII',
   [('LEI-CF', '5', 'a prestação de assistência religiosa nas entidades civis e militares de internação coletiva')])
bz('cf-idade-conc', 'Direito Constitucional', _C5, 'Limite de idade e crença no concurso', 'IDADE = LEI + CARGO JUSTIFICA · CRENÇA = PODE REMARCAR',
   [['IDADE', 'Só vale se a natureza das atribuições do cargo justificar (Súmula 683)'], ['CRENÇA', 'Outra data é possível, com razoabilidade e igualdade (Tema 386)']],
   'Limite de idade só com justificativa no cargo; remarcar por crença é possível, sem ônus desproporcional.', '“Sempre” e “nunca” erram nos dois casos.', 'STF, Súmula 683 e Tema 386', ob='Jurisprudência: não está no texto da CF.')
bz('cf-esquecimento', 'Direito Constitucional', _C5, 'Direito ao esquecimento', 'ESQUECER NÃO É DIREITO · ABUSO SE PAGA',
   [['NÃO', 'Proibir fato verdadeiro só porque o tempo passou: incompatível com a CF'], ['SIM', 'Excesso ou abuso: responde, caso a caso']],
   'O direito ao esquecimento é incompatível com a Constituição; abusos são julgados caso a caso.', 'Notícia antiga, verídica e lícita = pode ser divulgada.', 'STF, Tema 786', ob='Jurisprudência: não está no texto da CF.')
bz('cf-prisao-esp', 'Direito Constitucional', _C5, 'Diploma dá prisão especial?', 'DIPLOMA NÃO SEPARA PRESO',
   [['NÃO', 'Prisão especial só por ter curso superior: não foi recebida pela CF'], ['POR QUÊ', 'Ofende a isonomia']],
   'O STF afastou a prisão especial fundada apenas no diploma de curso superior.', '“Bacharel tem direito a cela especial por ser bacharel” = ERRADO.', 'STF, ADPF 334', ob='Jurisprudência: não está no texto da CF.')
bz('cf-geracoes', 'Direito Constitucional', _C5, 'Gerações dos direitos', 'LIBERDADE · IGUALDADE · FRATERNIDADE',
   [['1ª', 'Liberdades civis e políticas: o Estado não atrapalha'], ['2ª', 'Direitos sociais: o Estado faz'], ['3ª', 'De todos: ambiente, paz']],
   'Os direitos fundamentais são históricos, protegem a minoria contra a maioria e não são absolutos.', '“Direitos sociais são de 1ª geração” = ERRADO.', 'Doutrina', ob='Doutrina: não está no texto da CF.')
bz('pt-hiper', 'Língua Portuguesa', 'Relações entre ideias e recursos de coesão', 'Hipônimo e hiperônimo', 'TODO X É UM Y',
   [['HIPO', 'Espécie: cão, rosa, martelo'], ['HIPER', 'Gênero: animal, flor, ferramenta']],
   'Se a frase “todo X é um Y” dá certo, Y é o hiperônimo de X.', 'Coletivo (lobo e matilha) e parte-todo (dedo e mão) não contam.', '')
bz('pt-denota', 'Língua Portuguesa', _PC, 'Só, também, até: o que cada um indica', 'SÓ EXCLUI · TAMBÉM INCLUI · ATÉ INCLUI O INESPERADO',
   [['SÓ', 'Só, apenas, somente, unicamente: exclusão'], ['TAMBÉM', 'Também, inclusive, até: inclusão'], ['MENOS', 'Menos, mais, muito: intensidade ou quantidade']],
   '“Apenas” fecha a porta; “também” abre; “menos” mede.', 'Trocar “apenas” por “menos” muda o sentido = ERRADO.', '')
bz('pt-lona', 'Língua Portuguesa', 'Colocação pronominal', 'Quando o “o” vira “lo” ou “no”', 'R, S, Z CAEM: LO · SOM DE NARIZ: NO',
   [['LO', 'Verbo em R, S ou Z: comer + o = comê-lo; fiz + o = fi-lo'], ['NO', 'Verbo com fim nasal: deixam + a = deixam-na; põe + o = põe-no'], ['O', 'Nos demais: vende + o = vende-o']],
   'Terminou em R, S, Z: corta e põe L. Terminou em som nasal: põe N.', '“Deixam-la” e “comer-o” = ERRADOS.', '')
bz('pt-lhe', 'Língua Portuguesa', _PC, 'Os dois “lhe”', 'LHE DO VERBO = A ELE · LHE DO NOME = DELE',
   [['A ELE', 'Entreguei-lhe o recibo = entreguei a ele'], ['DELE', 'Admirava-lhe a coragem = admirava a coragem dele']],
   'Troque: se couber “dele, dela, seu” junto do substantivo, é possessivo; se couber “a ele”, é objeto indireto.', '“Encontrei-lhe na rua” = ERRADO: encontrar é direto, encontrei-O.', '')
bz('pt-pessoa', 'Língua Portuguesa', _PC, 'Imperativo: não misture as pessoas', 'TU TIRA O S · VOCÊ PEDE O SUBJUNTIVO · NÃO: TODOS NO SUBJUNTIVO',
   [['TU', 'Presente sem o S: tu falas, fala; não fales'], ['VOCÊ', 'Subjuntivo: fale; não fale'], ['NÓS', 'Subjuntivo: falemos; não falemos']],
   'Mudou a pessoa, mudam todos os verbos e pronomes da frase, inclusive o verbo negado.', '“Vem e traga seu livro” mistura tu e você = ERRADO na norma-padrão.', '')
bz('pt-futsub', 'Língua Portuguesa', _PC, 'Depois de “se” e “quando”', 'SE EU TIVER, VIER, VIR, PUSER, FIZER',
   [['TER', 'Quando ele tiver'], ['VIR', 'Quando ele vier'], ['VER', 'Quando ele vir'], ['PÔR', 'Quando ele puser']],
   'Futuro do subjuntivo nasce do “eles” no passado: eles tiveram → tiver; eles viram → vir; eles vieram → vier.', '“Se ele ver” e “quando ele ter” = ERRADOS.', '')
bz('pt-circunst', 'Língua Portuguesa', _PC, 'Que circunstância é essa?', 'COMO = MODO · POR QUÊ = CAUSA · PARA QUÊ = FIM',
   [['MODO', 'Falou claramente; saiu às pressas'], ['CAUSA', 'Morta de cansaço; tremia de frio'], ['FIM', 'Saiu para barrar a obra'], ['TEMPO', 'De manhã; de vez em quando']],
   'Faça a pergunta ao verbo: a preposição “de” sozinha não diz a circunstância.', '“De cansaço” depois de estado = CAUSA, não modo.', '')
bz('pt-dever', 'Língua Portuguesa', 'Significação contextual de palavras e expressões', 'Dever: obrigação ou suposição', 'TEM DE = OBRIGA · PROVAVELMENTE = SUPÕE',
   [['OBRIGA', 'Você deve assinar aqui = tem de assinar'], ['SUPÕE', 'Ele deve estar em casa = provavelmente está'], ['ACABOU', 'Acabou de sair = saiu agora há pouco']],
   'Troque por “tem de” e por “provavelmente”: a troca que mantém o sentido dá o valor.', 'Dever e acabar de nunca indicam condição.', '')
bz('pt-duplas', 'Língua Portuguesa', _PI, 'Alternativa com duas ideias', 'UMA FALSA DERRUBA A DUPLA',
   [['1º', 'Risque a dupla em que a primeira não cabe'], ['2º', 'Nas que sobram, teste só a segunda'], ['3º', 'Aponte no texto a prova de cada uma']],
   'Par de substantivos ou de afirmações: as duas têm de estar no texto.', 'A isca costuma acertar a primeira e exagerar a segunda.', '')
bz('pt-polos', 'Língua Portuguesa', 'Ponto de vista do autor', 'Neutro, realista, pessimista, irônico', 'DOIS LADOS SEM ESCOLHER = NEUTRO · AVANÇO + PROBLEMA = REALISTA',
   [['NEUTRO', 'Apresenta os polos e não adere a nenhum'], ['REALISTA', 'Mostra dado bom e admite o problema'], ['PESSIMISTA', 'Só vê o lado ruim'], ['IRÔNICO', 'Diz o contrário do que pensa']],
   'Procure o adjetivo que julga: se não houver em nenhum lado, o autor é neutro.', 'Citar um problema não faz do autor um pessimista.', '')
bz('pt-pistas', 'Língua Portuguesa', _PI, 'Palavra que passa do texto', 'SÓ · TODOS · SEMPRE · DEFINITIVAMENTE: CADÊ NO TEXTO?',
   [['EXAGERA', 'Só, todos, nunca, sempre, definitivamente'], ['ACRESCENTA', 'Causa, salário, companheiro que o texto não citou'], ['TROCA', 'Pode por deve; alguns por todos']],
   '“O texto informa que” aceita só o que está escrito; “uma das” já avisa que existem outras.', 'Achou a palavra forte na alternativa e não achou no texto = ERRADA.', '')
bz('pt-cronica', 'Língua Portuguesa', _PI, 'O final da crônica', 'COMEÇA NA COISA, TERMINA NA GENTE',
   [['COMEÇO', 'Um fato pequeno do dia a dia'], ['VIRADA', 'O fato vira imagem de um comportamento'], ['FIM', 'Reflexão sobre a vida, o convívio, o tempo']],
   'O fecho costuma ampliar o tema: do objeto ou da palavra para o modo de viver.', 'Alternativa que supõe o que o leitor pensava antes = extrapolação.', '')
bz('if-prioridade', 'Informática', 'Correio eletrônico e internet (URL, links, busca e impressão)', 'Outlook: onde fica a prioridade', 'MARCAS MARCA · INCLUIR ANEXA',
   [['MARCAS', 'Aba Mensagem: Acompanhar, Prioridade Alta e Baixa'], ['INCLUIR', 'Aba Mensagem: Anexar Arquivo e Assinatura'], ['OPÇÕES', 'Aba Opções: Cco, confirmação de leitura']],
   'Prioridade fica na aba Mensagem, grupo Marcas: alta é a exclamação vermelha; baixa, a seta azul.', '“Prioridade fica no grupo Incluir” = ERRADO.', 'Outlook 2016')
bz('if-gdrive', 'Informática', 'OneDrive: armazenamento e compartilhamento', 'Drive: os três papéis', 'LEITOR VÊ · COMENTADOR FALA · EDITOR MEXE',
   [['LEITOR', 'Só visualiza'], ['COMENTADOR', 'Visualiza e comenta'], ['EDITOR', 'Altera o conteúdo']],
   'Botão direito no arquivo, Compartilhar, escolha a pessoa e o papel.', '“Comentador pode editar” = ERRADO.', 'Google Drive')
bz('if-eerros', 'Informática', 'Excel: células, fórmulas e funções', 'ÉERRO x ÉERROS', 'COM S PEGA TODOS · SEM S DEIXA O #N/D',
   [['ÉERROS', 'Qualquer erro, inclusive #N/D'], ['ÉERRO', 'Qualquer erro, menos #N/D'], ['É.NÃO.DISP', 'Só o #N/D']],
   'O plural pega todos; o singular deixa escapar o #N/D.', '=ÉERRO(A1), com #N/D em A1, devolve FALSO.', 'Excel em português')
bz('if-letras', 'Informática', 'Correio eletrônico e internet (URL, links, busca e impressão)', 'Navegador: D, F, H, J, L', 'D FAVORITA · F ACHA · H HISTÓRIA · J BAIXA · L LINHA DO ENDEREÇO',
   [['D', 'Adiciona aos favoritos'], ['F', 'Localiza na página'], ['H', 'Histórico'], ['J', 'Downloads'], ['L', 'Barra de endereço']],
   'Todos com Ctrl, no Chrome e no Edge do Windows.', 'Ctrl + F busca na página, não abre favoritos.', 'Chrome e Edge')
bz('rl-citacao', 'Raciocínio Lógico', 'Lógica de argumentação', 'Fala que só é verdadeira se citar o próprio lugar', 'CITOU O SEU = VERDADE · CITOU OUTRO = MENTIRA',
   [['1º', 'A regra do enunciado manda mais que a lógica'], ['2º', 'Teste cada lugar para cada pessoa'], ['3º', 'Corte o lugar em que a fala entra em choque com a regra']],
   'Frase sempre verdadeira só cabe a quem mora em lugar citado nela; se não cita, a regra a torna mentira.', 'Duas falas da mesma pessoa: as duas têm de valer no mesmo lugar.', '')
bz('rl-chapeu', 'Raciocínio Lógico', 'Lógica de argumentação', 'Quem fala não é quem parece', '“MEU” É DE QUEM ESTÁ FALANDO',
   [['1º', 'Separe pessoa, chapéu e fala em três colunas'], ['2º', 'Fixe quem mente'], ['3º', 'Só então ligue a fala à pessoa']],
   'Rótulo trocado: “meu chapéu” é o chapéu que está na cabeça de quem fala.', 'Fala dada pelo nome do chapéu ≠ fala da pessoa de mesmo nome.', '')
bz('mt-idades', 'Matemática', 'Resolução de situações-problema', 'Soma de idades, pesos, preços', 'FECHE O CONHECIDO · TIRE DO TOTAL · REPARTA O RESTO',
   [['1º', 'Calcule o bloco que o enunciado já resolve'], ['2º', 'Subtraia do total'], ['3º', 'Use a última pista no que sobrou']],
   'Primeiro o que dá para calcular direto; a incógnita fica para o resto.', 'A alternativa isca é o resultado do 2º passo.', '')
bz('mt-caminhos', 'Matemática', 'Operações com números reais; MMC e MDC', 'Mesma conta por caminhos diferentes', 'ARREDONDE, MULTIPLIQUE, CONSERTE',
   [['99×7', '100 × 7 − 7 = 693'], ['25×12', '100 × 3 = 300'], ['×0,25', 'Dividir por 4'], ['2³×5³', '10³ = 1.000']],
   'Se cada passo respeita a propriedade, todos os caminhos dão o mesmo número.', 'Na distributiva, o número de fora multiplica os dois termos.', '')
_M2 = {
 'sp-repor': ['alcance desfalque', 'alcance desfalque', 'de uma so vez', '10ª parte', 'indenizacao a fazenda'], 'sp-esporte': ['competicao representando', 'competicoes desportivas'],
 'sp-procurador': ['procurador de partes'], 'sp-usura': ['usura'], 'sp-empresa': ['acionista', 'quotista'], 'sp-instancias': ['sobrestado', 'instancias sejam independentes'], 'sp-suspensao': ['pena de suspensao', 'suspensao nao excede'],
 'sp-reparticao': ['interesses particulares na reparticao', 'atividade estranha ao servico', 'proibicoes expediente'], 'imp-indisp': ['indisponibilidade'],
 'cf-escusa': ['prestacao alternativa', 'escusa de consciencia'], 'cf-profissao': ['eficacia contida'], 'cf-contraditorio': ['contraditorio tem', 'ciencia bilateral', 'contraditorio'], 'cf-assist': ['assistencia religiosa'],
 'cf-idade-conc': ['limite etario', 'sumula 683', 'tema 386'], 'cf-esquecimento': ['direito ao esquecimento'], 'cf-prisao-esp': ['prisao especial'], 'cf-geracoes': ['historicidade', 'contramajoritaria', '1ª geracao'],
 'pt-hiper': ['hiperonimo', 'hiponimo'], 'pt-denota': ['expressa exclusao', 'expressa inclusao', 'palavra denotativa'], 'pt-lona': ['som nasal', 'vira lo la', 'corta o r'], 'pt-lhe': ['lhe possessivo', 'lhe com valor possessivo'],
 'pt-pessoa': ['uniformidade de pessoa', 'transposicao de imperativo'], 'pt-futsub': ['futuro do subjuntivo'], 'pt-circunst': ['adverbio em mente', 'locucoes adverbiais', 'circunstancias', 'costuma ser modo'], 'pt-dever': ['verbo dever'],
 'pt-duplas': ['pares de substantivos', 'alternativa com 2 afirmacoes'], 'pt-polos': ['classificado como realista', 'dois polos'], 'pt-pistas': ['o texto informa que', 'uma profissao da area', 'sintese literal'], 'pt-cronica': ['cronicas reflexivas'],
 'if-prioridade': ['prioridade alta', 'grupo marcas'], 'if-gdrive': ['google drive', 'perfil leitor'], 'if-eerros': ['eerro', 'eerros'], 'if-letras': ['ctrl d adiciona', 'ctrl d', 'ctrl f busca', 'ctrl j downloads'],
 'rl-citacao': ['propria rua', 'condicional de citacao', 'citando paises'], 'rl-chapeu': ['chapeu'], 'mt-idades': ['bloco das avos'], 'mt-caminhos': ['caminhos diferentes'], 
}
# 22/12/2026 (v367): trava de edital. Cada bizu fica num assunto do edital do TJ-SP (INCID_TJ em src/app.js). O que está fora do
# recorte do TJ-SP leva fora="TJ-SP Escrevente": não entra no treino, na lista nem no bizu do dia dessa prova, mas continua ligado
# aos erros dele de outras provas (bzDoErro usa todos).
FIX_A = {
 'cp-prestigio': 'CP, arts. 328 a 333, 336 e 337 — crimes de particular contra a administração',
 'mt-resto': 'Operações com números reais; MMC e MDC',
 'mt-areas': 'Sistemas de medidas; geometria (perímetro, área, volume, ângulo, Pitágoras)',
 'rl-assoc': 'Relações arbitrárias: associação e ordenação de pessoas, lugares e eventos',
}
FIX_D = {'rl-mmc': ('Matemática', 'Operações com números reais; MMC e MDC'), 'rl-pfc': ('Matemática', 'Resolução de situações-problema'),
         'rl-contraex': ('Raciocínio Lógico', 'Lógica de argumentação'), 'rl-vm': ('Raciocínio Lógico', 'Lógica de argumentação')}
FORA_TJ = {'cf-idades', 'cf-voto', 'cf-juiz', 'cf-publico', 'cp-descaminho', 'cpc-compet', 'pp-perdao', 'pp-decadencia', 'pp-inq-prazo', 'pp-flagrante', 'pp-preventiva', 'je-recurso', 'je-extincao'}
for b in B:
    if b['id'] in FIX_A: b['a'] = FIX_A[b['id']]
    if b['id'] in FIX_D:
        if FIX_D[b['id']][0] != b['d']: b['d2'] = b['d']   # a disciplina de antes continua ligando os erros dele
        b['d'], b['a'] = FIX_D[b['id']]
    if b['id'] in FORA_TJ: b['fora'] = 'TJ-SP Escrevente'
_app = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'app.js'), encoding='utf8').read()
_inc = json.loads(re.search(r'const INCID_TJ = (\{.*?\});\n', _app).group(1))
_ed = set((d, a) for d, l in _inc.items() for a, _ in l)
_sem = [b['id'] for b in B if not b.get('fora') and (b['d'], b['a']) not in _ed and not b['d'].startswith('Legisla')]
if _sem: print('fora do edital do TJ-SP sem marca:', _sem); sys.exit(1)
for b in B:
    if b['id'] in ('mt-pct', 'mt-idades', 'mt-caminhos', 'mt-regra3'): b['d2'] = 'Raciocínio Lógico'   # o QConcursos põe essas contas em Raciocínio Lógico
# 25/12/2026 (v445): mais gatilhos para os erros dele acharem bizus que já existiam
_MAIS = {'imp-dolo': ['mero exercicio da funcao', 'ato doloso com fim ilicito'], 'sp-mandato': ['preso em flagrante', 'pronunciado'], 'mt-pct': ['aumento de x', 'aumento percentual'], 'rl-neg-se': ['negar se p entao q'], 'pt-pois': ['pois depois do verbo', 'pois antes do verbo'], 'pt-concessiva': ['concessao embora', 'embora se bem que'], 'pt-figurado': ['sentido proprio'], 'if-busca': ['operador de intervalo', 'sinal de menos', 'exige aspas'],
 'sp-deveres': ['dever residir', 'e dever residir'], 'pt-contexto': ['vocabulario contextual', 'adjetivo que resume'], 'pt-paronimos': ['fortuito']}
M.update(_M2)
for k, v in _MAIS.items(): M[k] = M.get(k, []) + v
for b in B: b['m'] = M.get(b['id'], b['m'])
falta = [b['id'] for b in B if b['id'] not in M]
if falta: print('sem M:', falta)
# ======================================================================
erros = []
for b in B:
    for lei, n, tr in b['ck']:
        t = art(lei, n)
        if t is None: erros.append(f"{b['id']}: {lei} art. {n} não achado"); continue
        if sem(tr) not in sem(t): erros.append(f"{b['id']}: trecho não está em {lei} art. {n}: {tr[:80]}")
    if len(b['r']) > 160: erros.append(f"{b['id']}: regra longa ({len(b['r'])})")
ids = [b['id'] for b in B]
if len(set(ids)) != len(ids): erros.append('id repetido')
# sigla de letras: confere com os itens quando os itens são letras únicas
for b in B:
    ks = [k for k, _ in b['it']]
    if all(re.fullmatch(r'[A-ZÁÉÍÓÚ]', k) for k in ks) and re.fullmatch(r'[A-Z0-9.]+', b['s']):
        s = re.sub(r'([A-Z])(\d)', lambda m: m.group(1) * int(m.group(2)), b['s'].replace('.', ''))
        if s != ''.join(ks): erros.append(f"{b['id']}: sigla {b['s']} ≠ itens {''.join(ks)}")
if erros: print('\n'.join(erros)); sys.exit(1)
out = [{k: v for k, v in b.items() if k != 'ck' and v not in ('', [])} for b in B]
json.dump(out, open('src/bizus.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'bizus;', sum(len(b['ck']) for b in B), 'trechos conferidos no texto da lei')
