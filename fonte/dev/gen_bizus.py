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
   [('LEI-CF', '6', 'São direitos sociais a educação, a saúde, a alimentação, o trabalho, a moradia, o transporte, o lazer, a segurança, a previdência social, a proteção à maternidade e à infância, a assistência aos desamparados'), ('LEI-CF', '6', 'terá direito a uma renda básica familiar, garantida pelo poder público em programa permanente de transferência de renda')],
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
bz('imp-prescr', 'Direito Administrativo', 'Lei 8.429/1992 (Improbidade) — sanções, processo e prescrição', 'Prescrição da improbidade', '8 · RECOMEÇA INTEIRO · TETO 20 · 180 · 365',
   [['8', '8 anos do fato (ou do fim da permanência)'], ['INT', 'Interrompeu: recomeça por inteiro, 8 anos (o STF derrubou a metade em 2026)'], ['20', 'Teto: 20 anos, somadas as interrupções'], ['180', 'Inquérito civil ou processo administrativo suspende por até 180 dias'], ['365', 'Inquérito civil: 365 dias, prorrogável uma vez']],
   'Ação de improbidade prescreve em 8 anos; interrompida, recomeça por inteiro, com teto de 20 anos.',
   '“Recomeça pela metade” = ERRADO desde 2026. E a contagem é do FATO, não da ciência dele.', 'Lei 8.429, art. 23, e STF, ADIs 7.156 e 7.236',
   [('LEI-8429', '23', 'prescreve em 8 (oito) anos, contados a partir da ocorrência do fato'), ('LEI-8429', '23', 'Interrompida a prescrição, o prazo recomeça a correr do dia da interrupção'),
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
    ['+', 'Nos dois, a pena aumenta se ele diz ou insinua que a vantagem também vai para o funcionário ou a autoridade: da metade no 332, de um terço no 357']],
   'Quem vende uma influência que diz ter: se o alvo é do Judiciário ou da prova, é exploração de prestígio.',
   '“Influir em juiz ou testemunha” → art. 357, não 332.', 'CP, arts. 332 e 357',
   [('LEI-CP', '332', 'a pretexto de influir em ato praticado por funcionário público no exercício da função'),
    ('LEI-CP', '357', 'a pretexto de influir em juiz, jurado, órgão do Ministério Público, funcionário de justiça, perito, tradutor, intérprete ou testemunha'),
    ('LEI-CP', '332', 'A pena é aumentada da metade'), ('LEI-CP', '357', 'As penas aumentam-se de um terço')])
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











































































































 'cf-trab-mais': ['aviso previo', 'repouso semanal', 'trabalhador avulso', 'creches e pre-escolas'],
 'cf-ingresso': ['provas e titulos', 'excepcional interesse publico', 'contratacao temporaria', 'cargos acessiveis aos estrangeiros'],
 'cf-estab-aquis': ['avaliacao especial', 'estagio probatorio', 'tres anos de efetivo exercicio'],
 'cf-acum-alcance': ['estende-se a empregos', 'compatibilidade de horarios'],
 'ri-camaras': ['grupo de camaras', 'grupos de camaras', 'turma de tres', 'secao de direito'],
 'ri-quoruns': ['ouvidor', 'ouvidoria', 'treze desembargadores', 'quorum de instalacao'],
 'ns-certificado': ['certificacao digital', 'certificado digital', 'chave privada', 'icp-brasil'],
 'ns-severa': ['indisponibilidade severa', 'periodo de graca', 'segundo dia de indisponibilidade'],
 'ns-sempre-digital': ['peticionamento eletronico obrigatorio', 'termos de conclusao', 'embargos de terceiros'],
 'ns-correicoes': ['correicao extraordinaria', 'correicao ordinaria', 'visita correcional', 'previo anuncio'],
 'ns-disc-cgj': ['corregedoria geral', 'proposta de demissao', 'decisoes absolutorias'],
 'ns-audiencia': ['designacao de audiencias', 'indelegavel', 'termo de audiencia', 'transcricao'],
 'ns-carga': ['carga rapida', 'carga dos autos', 'retencao do documento', 'prazo comum'],
 'ns-arquivo': ['arquivamento', 'arquivo provisorio', 'arquivo terceirizado'],
 'ns-volume': ['200 folhas', 'renumeracao', 'setor de protocolo', 'volume'],
 'ns-andamento': ['conclusao dos autos', 'paralisado', 'reiterara a diligencia'],
 'ns-email': ['email institucional', 'e-mail institucional', 'comunicacao eletronica', 'confirmacao de leitura'],
 'tj-eproc-gov': ['comite gestor do eproc', 'cge', 'nucleo de gestao', 'comite interinstitucional'],
 'tj-eproc-recursos': ['agravo no eproc', 'autos apartados', 'remessa eletronica'],
 'tj-eproc-peticionante': ['peticionante', 'sistema processual correto', 'campos obrigatorios'],
 'tj-tele-cargos': ['escreventes tecnicos judiciarios', 'upj', 'demais cargos'],
 'tj-tele-plano': ['plano de trabalho', 'ga-tel', 'grupo de acompanhamento'],
 'tj-tele-juiz': ['teletrabalho de magistrados', 'entrancia final', 'juizes substitutos'],
 'tj-gratific': ['gratificacao judiciaria', 'adicional de qualificacao', 'retej', 'estenotipista'],
 'tj-novo-cargo': ['dispensado do estagio probatorio', 'outro cargo de provimento efetivo'],
 'tj-acesso-pct': ['provimento vertical', 'cargos em comissao reservados', 'chefe de secao'],
 'tj-intersticio': ['intersticio', 'comite de recursos humanos', 'avaliacao de desempenho'],
 'tj-jornada': ['escala de vencimentos', 'optar pela percepcao', 'medico judiciario'],
 'sp-conceitos': ['conceito de cargo', 'cargos isolados', 'conjunto de carreiras', 'conjunto de classes'],
 'sp-nomeacao': ['provas e titulos', 'ordem de classificacao', 'carater vitalicio'],
 'sp-posse-req': ['requisitos para a posse', 'requisitos da posse', 'desincorporacao', 'obrigacoes militares'],
 'sp-sind-x-pad': ['sindicancia', 'processo administrativo obrigatorio', 'cargos efetivos e confirmados'],
 'sp-quem-instaura': ['instauracao de sindicancia', 'instauracao de processo administrativo', 'controlador geral'],
 'sp-denunciante': ['denunciante', 'interrogatorio do acusado', 'oitiva do denunciante'],
 'sp-competencia': ['competencia para aplicar', 'competentes para aplicacao', 'diretores de departamento', 'coordenadores'],
 'sp-cassacao': ['cassacao de aposentadoria', 'cassacao da aposentadoria', 'cassacao de disponibilidade'],
 'sp-aplicacao': ['repreensao', 'assentamento individual', 'praticas autocompositivas'],
 'imp-9x10': ['enriquecimento ilicito', 'lesao ao erario', 'preco superior ao de mercado', 'valor de mercado'],
 'imp-quem': ['agente publico para improbidade', 'induza ou concorra', 'concorra dolosamente', 'socios e diretores'],
 'imp-11-rol': ['rol taxativo', 'nepotismo', 'designacoes reciprocas', 'prestar contas', 'principios da administracao publica'],
 'imp-vinculo': ['perda da funcao publica', 'multa civil', 'vinculo'],
 'imp-declara': ['declaracao de bens', 'declaracao de imposto de renda', 'representar a autoridade administrativa'],
 'cpc-aij-adia': ['adiamento da audiencia', 'audiencia de instrucao e julgamento', 'trinta minutos', '30 minutos'],
 'cpc-confissao': ['confissao', 'pena de confesso', 'depoimento pessoal'],
 'cpc-test-incapaz': ['incapazes', 'menos de 16', 'prova testemunhal'],
 'cpc-generico': ['pedido generico', 'pedido determinado', 'acoes universais'],
 'cpc-impugnacao-esp': ['impugnacao especificada', 'negativa geral', 'curador especial'],
 'cpc-antecipado': ['julgamento antecipado', 'julgamento antecipado parcial', 'parcialmente o merito', 'incontroverso'],
 'cpc-cautelar-meios': ['arresto', 'sequestro', 'arrolamento de bens', 'protesto contra alienacao'],
 'cpc-cautelar-rito': ['cautelar em carater antecedente', 'indeferimento da tutela cautelar'],
 'cpc-juizes-parentes': ['juizes parentes', 'substituto legal'],
 'cpc-contagem': ['contagem do prazo', 'disponibilizacao', 'diario da justica eletronico', 'dia do comeco'],
 'cpc-atraso': ['restituir os autos', 'vista fora de cartorio', 'exceder os prazos', 'corregedor do tribunal'],
 'cpc-negocio': ['negocio juridico processual', 'negocio processual', 'calendario processual', 'calendario'],
 'cpc-ferias': ['ferias forenses', 'feriado forense', 'feriados'],
 'cpc-autos': ['lingua portuguesa', 'tradutor juramentado', 'desistencia da acao', 'rasuras'],
 'jfp-leigo': ['juiz leigo da fazenda', 'juizes leigos dos juizados especiais da fazenda'],
 'jfp-turmas': ['turma recursal', 'turmas recursais', 'pedido de uniformizacao', 'uniformizacao de interpretacao'],
 'jfp-atos': ['laudo', 'oficio do juiz', 'transigir ou desistir'],
 'je-foro': ['foro competente no juizado', 'domicilio do reu', 'local do ato ou fato'],
 'je-auxiliares': ['juiz leigo', 'juizes leigos', 'intervencao de terceiro', 'litisconsorcio'],
 'je-pedido': ['pedido oral', 'pedido generico', 'sessao de conciliacao'],
 'je-competencia': ['despejo para uso proprio', 'menor complexidade', 'acoes possessorias'],
 'cpc-preparo': ['preparo', 'desercao', 'porte de remessa'],
 'cpc-tempestivo': ['tempestividade', 'data de postagem', 'intimados em audiencia'],
 'cpc-devolutivo': ['efeito devolutivo', 'causa madura', 'materia impugnada'],
 'cpc-agravo-interno': ['agravo interno', 'decisao do relator', 'decisao monocratica'],
 'cpc-cartas': ['carta de ordem', 'carta rogatoria', 'carta arbitral', 'carta precatoria no cpc'],
 'cpc-citacao-val': ['comparecimento espontaneo', 'integrar a relacao processual'],
 'cpc-correio-nao': ['citacao pelo correio', 'acoes de estado', 'pessoa de direito publico'],
 'cpc-intimacao': ['intimacao eletronica', 'orgao oficial', 'endereco constante dos autos', 'nomes das partes e de seus advogados'],
 'cpc-liquida': ['liquidacao', 'liquidacao por arbitramento', 'calculo aritmetico', 'quantia iliquida'],
 'cpc-titulos-jud': ['titulos executivos judiciais', 'titulo executivo judicial', 'sentenca arbitral'],
 'cpc-impugnacao': ['impugnacao ao cumprimento', 'protesto da decisao', 'excesso de execucao'],
 'cpc-provisorio': ['cumprimento provisorio', 'caucao'],
 'pp-susp-6': ['suspeicao do juiz', 'amigo intimo', 'inimigo capital', 'fato analogo'],
 'jecrim-rito': ['denuncia oral', 'conducao coercitiva', 'nenhum ato sera adiado'],
 'pp-precatoria': ['carta precatoria', 'precatoria itinerante', 'juiz deprecado'],
 'pp-formacao': ['completada a sua formacao', 'formacao do processo', 'edital de citacao'],
 'jecrim-preliminar': ['audiencia preliminar', 'conciliador', 'conciliadores'],
 'pp-rese': ['recurso em sentido estrito', 'rese', 'sentido estrito'],
 'pp-infringentes': ['embargos infringentes', 'infringentes e de nulidade'],
 'pp-revisao': ['revisao criminal', 'processos findos'],
 'pp-diligencia': ['diligencia imprescindivel', 'assistente do ministerio publico', 'sem necessidade de transcricao', 'memorial'],
 'jecrim-criterios': ['oralidade', 'informalidade', 'celeridade', 'criterios do juizado'],
 'jecrim-citacao': ['juizo comum', 'citacao pessoal', 'citacao por edital no juizado'],
 'jecrim-88': ['lesoes corporais leves', 'lesao corporal leve', 'lesoes culposas', 'lesao culposa'],
 'pp-juri-1fase': ['primeira fase do juri', '1a fase do juri', 'judicium accusationis', 'sumario da culpa'],
 'pp-juri-plenario': ['conselho de sentenca', 'plenario do juri', 'recusa imotivada', 'replica', 'treplica'],
 'pp-jurado': ['jurado', 'jurados', 'servico do juri', 'algemas'],
 'pp-def-audiencia': ['abandono do processo', 'defensor substituto', 'abertura da audiencia', 'curador'],
 'pp-hc-ilegal': ['coacao ilegal', 'manifestamente nulo', 'preso por mais tempo'],
 'pp-hc-quem': ['salvo-conduto', 'impetrado por qualquer pessoa', 'de oficio ordem de habeas corpus'],
 'cp-penas-319': ['violencia arbitraria', 'interesse ilegitimo', 'sigilo de proposta'],
 'cp-resist-penas': ['resistencia', 'desobediencia', 'desacato', 'ato nao se executa'],
 'cp-insinua': ['alega ou insinua', 'trafico de influencia', 'exploracao de prestigio'],
 'cp-um-terco': ['aumentada de um terco', 'corrupcao ativa', 'retarda ou omite'],
 'cp-coacao-aum': ['coacao no curso do processo', 'exercicio arbitrario', 'proprias razoes', 'dignidade sexual'],
 'cp-fraude-dobro': ['fraude processual', 'inovar artificiosamente'],
 'cp-erro-outrem': ['erro de outrem', 'peculato mediante erro', 'peculato-estelionato'],
 'cp-penas-func': ['pena da concussao', 'pena do peculato', 'pena da corrupcao passiva'],
 'cp-antes-cargo': ['antes de assumi-la', 'fora da funcao', 'em razao dela'],
 'cp-previd': ['previdencia social', 'segurado obrigatorio', 'carteira de trabalho', 'ctps'],
 'cp-filatelia': ['filatelica', 'peca filatelica', 'selo de colecao'],
 'cp-certame-dano': ['dano a administracao publica', 'conteudo sigiloso', 'certame'],
 'cp-denunc': ['denunciacao caluniosa', 'nome suposto', 'infracao etico-disciplinar'],
 'cp-falso-aumento': ['falso testemunho', 'falsa pericia', 'juizo arbitral', 'mediante suborno'],
 'cp-penas-fal': ['pena da falsificacao', 'falsificacao de documento particular', 'falso reconhecimento de firma', 'reconhecimento de firma'],
 'cp-sexta': ['sexta parte', 'prevalecendo-se do cargo', 'assentamento de registro civil'],
 'cp-cartao': ['cartao de credito', 'cartao de debito', 'logotipo', 'logotipos', 'selo publico', 'sinal publico'],
 'cf-sede': ['sede na capital federal', 'jurisdicao em todo o territorio nacional'],
 'cf-juri': ['plenitude de defesa', 'soberania dos veredictos', 'sigilo das votacoes', 'tribunal do juri', 'instituicao do juri'],
 'cf-peticao': ['direito de peticao', 'obtencao de certidoes', 'certidoes'],
 'cf-devido': ['tribunal de excecao', 'juizo de excecao', 'devido processo legal', 'provas ilicitas', 'meios ilicitos', 'juiz natural'],
 'cf-erro-jud': ['erro judiciario', 'razoavel duracao', 'assistencia juridica integral'],
 'cf-perda-nac': ['perda da nacionalidade', 'apatridia', 'cancelada sua naturalizacao', 'readquirir'],
 'cf-portugues': ['portugueses', 'portugues', 'quase nacionalidade', 'reciprocidade', 'natos e naturalizados'],
 'cf-simbolos': ['simbolos nacionais', 'idioma oficial', 'simbolos da republica'],
 'pcd-trabalho': ['aptidao plena', 'trabalho de igual valor', 'pessoa com deficiencia no trabalho'],
 'pcd-habilita': ['habilitacao profissional', 'reabilitacao profissional'],
 'pcd-colocacao': ['colocacao competitiva', 'trabalho com apoio', 'processo seletivo publico ou privado'],
 'pcd-prioridade': ['atendimento prioritario', 'atendente pessoal', 'acompanhante da pessoa com deficiencia'],
 'pcd-consent': ['consentimento previo, livre e esclarecido', 'institucionalizacao forcada'],
 'pcd-comunicar': ['dever de todos comunicar'],
 'pcd-barreiras': ['barreiras atitudinais', 'barreira atitudinal', 'barreiras arquitetonicas', 'barreiras urbanisticas', 'barreiras tecnologicas'],
 'pcd-desenho': ['desenho universal', 'tecnologia assistiva', 'ajuda tecnica'],
 'pcd-capacidade': ['capacidade civil', 'esterilizacao compulsoria'],
 'pcd-vulner': ['especialmente vulneraveis'],
 'pcd-conceito': ['impedimento de longo prazo', 'conceito de pessoa com deficiencia', 'estatuto da pessoa com deficiencia', 'lei 13.146', 'lei brasileira de inclusao'],
 'pcd-avaliacao': ['biopsicossocial', 'avaliacao da deficiencia', 'multiprofissional e interdisciplinar'],
 'pcd-discrim': ['adaptacoes razoaveis', 'adaptacao razoavel', 'acao afirmativa', 'discriminacao em razao da deficiencia'],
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
   ['grafico', 'graficos', 'macro', 'macros', 'xlsm', 'imprimir titulos'])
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
   'Veículos, imóveis e outros bens primeiro; conta bancária por último. O bloqueio pode alcançar também a multa civil (STF, 2026).', '“A urgência nunca se presume” = ERRADO desde 2026: o STF admite em caso excepcional, com fundamento.', 'Lei 8.429, art. 16, e STF, ADIs 7.156 e 7.236',
   [('LEI-8429', '16', 'apenas na inexistência desses, o bloqueio de contas bancárias'), ('LEI-8429', '16', 'poderá ser decretada sem a oitiva prévia do réu'), ('LEI-8429', '16', 'caberá agravo de instrumento')])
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
# ---------------- 48ª leva (25/12/2026, rodada 1 de 100): Estatuto da Pessoa com Deficiência, arts. 1º a 4º ----------------
PCD1 = 'Estatuto da Pessoa com Deficiência (Lei 13.146/2015), arts. 1º a 13'
bz('pcd-conceito', 'Atualidades', PCD1, 'Quem é pessoa com deficiência', 'LONGO PRAZO + FMIS + BARREIRA',
   [['LP', 'Impedimento de LONGO PRAZO'], ['FMIS', 'Natureza física, mental, intelectual ou sensorial'], ['BAR', 'Em interação com uma ou mais barreiras, pode obstruir a participação plena']],
   'Deficiência = impedimento de longo prazo que, com as barreiras, pode obstruir a participação em igualdade.',
   '“Qualquer limitação temporária” ou “basta o laudo médico” = ERRADO: longo prazo + barreiras.', 'Lei 13.146/2015, art. 2º',
   [('LEI-13146', '2', 'aquela que tem impedimento de longo prazo de natureza física, mental, intelectual ou sensorial'),
    ('LEI-13146', '2', 'em interação com uma ou mais barreiras, pode obstruir sua participação plena e efetiva na sociedade em igualdade de condições')])
bz('pcd-avaliacao', 'Atualidades', PCD1, 'Avaliação da deficiência', 'BIOPSICOSSOCIAL · QUANDO NECESSÁRIA · EQUIPE MULTI E INTER',
   [['BIO', 'Biopsicossocial, e só quando necessária'], ['EQ', 'Equipe multiprofissional e interdisciplinar'], ['4', 'Considera: impedimentos do corpo, fatores socioambientais, psicológicos e pessoais, limitação nas atividades e restrição de participação'],
    ['TEL', 'O exame médico-pericial pode ser por telemedicina ou análise documental']],
   'A avaliação, quando necessária, é biopsicossocial, feita por equipe multiprofissional e interdisciplinar.',
   '“Avaliação sempre obrigatória e só médica” = ERRADO.', 'Lei 13.146/2015, art. 2º, §§ 1º e 3º',
   [('LEI-13146', '2', 'A avaliação da deficiência, quando necessária, será biopsicossocial, realizada por equipe multiprofissional e interdisciplinar'),
    ('LEI-13146', '2', 'os fatores socioambientais, psicológicos e pessoais'), ('LEI-13146', '2', 'poderá ser realizado com o uso de tecnologia de telemedicina ou por análise documental')])
bz('pcd-discrim', 'Atualidades', PCD1, 'Discriminação e ação afirmativa', 'RECUSAR ADAPTAÇÃO = DISCRIMINAR · COTA É DIREITO, NÃO OBRIGAÇÃO',
   [['AÇ', 'Distinção, restrição ou exclusão, por ação OU omissão'], ['ADP', 'Inclui recusar adaptação razoável e tecnologia assistiva'], ['AF', 'A pessoa NÃO é obrigada a usar benefício de ação afirmativa']],
   'Discriminar é distinguir, restringir ou excluir, até por omissão; recusar adaptação razoável também é.',
   '“A pessoa com deficiência é obrigada a concorrer pela cota” = ERRADO.', 'Lei 13.146/2015, art. 4º',
   [('LEI-13146', '4', 'toda forma de distinção, restrição ou exclusão, por ação ou omissão'), ('LEI-13146', '4', 'incluindo a recusa de adaptações razoáveis e de fornecimento de tecnologias assistivas'),
    ('LEI-13146', '4', 'não está obrigada à fruição de benefícios decorrentes de ação afirmativa')])

# ---------------- 49ª leva (25/12/2026, rodada 2 de 100): Estatuto da Pessoa com Deficiência, arts. 3º, 5º e 6º ----------------
bz('pcd-barreiras', 'Atualidades', PCD1, 'Os 6 tipos de barreira', 'UATCAT',
   [['U', 'Urbanísticas: vias e espaços públicos ou de uso coletivo'], ['A', 'Arquitetônicas: edifícios públicos e privados'], ['T', 'Transportes: sistemas e meios de transporte'],
    ['C', 'Comunicações e informação'], ['A', 'Atitudinais: atitudes ou comportamentos'], ['T', 'Tecnológicas: acesso às tecnologias']],
   'Barreira é qualquer entrave, obstáculo, atitude ou comportamento que limite a participação; são 6 tipos.',
   'Preconceito que impede a participação = barreira ATITUDINAL; prédio sem rampa = ARQUITETÔNICA.', 'Lei 13.146/2015, art. 3º, IV',
   [('LEI-13146', '3', 'barreiras urbanísticas: as existentes nas vias e nos espaços públicos e privados abertos ao público ou de uso coletivo'),
    ('LEI-13146', '3', 'barreiras arquitetônicas: as existentes nos edifícios públicos e privados'), ('LEI-13146', '3', 'barreiras nos transportes'),
    ('LEI-13146', '3', 'barreiras nas comunicações e na informação'), ('LEI-13146', '3', 'barreiras atitudinais: atitudes ou comportamentos'), ('LEI-13146', '3', 'barreiras tecnológicas')])
bz('pcd-desenho', 'Atualidades', PCD1, 'Desenho universal x adaptação razoável', 'UNIVERSAL = PARA TODOS, SEM ADAPTAR · RAZOÁVEL = CASO A CASO, SEM ÔNUS DESPROPORCIONAL',
   [['DU', 'Desenho universal: produto ou ambiente usado por todos, sem adaptação nem projeto específico'], ['AR', 'Adaptação razoável: ajuste necessário, quando requerido em cada caso, sem ônus desproporcional e indevido'],
    ['TA', 'Tecnologia assistiva (ajuda técnica): produtos e serviços que promovem a funcionalidade e a autonomia']],
   'Desenho universal nasce pronto para todos; adaptação razoável é o ajuste pedido no caso, sem ônus desproporcional.',
   '“Adaptação razoável a qualquer custo” = ERRADO: sem ônus desproporcional e indevido.', 'Lei 13.146/2015, art. 3º, II, III e VI',
   [('LEI-13146', '3', 'a serem usados por todas as pessoas, sem necessidade de adaptação ou de projeto específico'),
    ('LEI-13146', '3', 'que não acarretem ônus desproporcional e indevido, quando requeridos em cada caso'), ('LEI-13146', '3', 'tecnologia assistiva ou ajuda técnica')])
bz('pcd-capacidade', 'Atualidades', PCD1, 'Deficiência não tira a capacidade civil', 'CASA · FILHOS · FÉRTIL · FAMÍLIA · GUARDA',
   [['CAS', 'Casar-se e constituir união estável'], ['SEX', 'Direitos sexuais e reprodutivos e decidir o número de filhos'], ['FER', 'Conservar a fertilidade: esterilização compulsória é vedada'],
    ['FAM', 'Família e convivência familiar e comunitária'], ['GUA', 'Guarda, tutela, curatela e adoção, como adotante ou adotando']],
   'A deficiência não afeta a plena capacidade civil; a lista do art. 6º é exemplificativa ("inclusive").',
   '“Pode ser esterilizada por decisão da família” = ERRADO: é vedada a esterilização compulsória.', 'Lei 13.146/2015, art. 6º',
   [('LEI-13146', '6', 'A deficiência não afeta a plena capacidade civil da pessoa, inclusive para'), ('LEI-13146', '6', 'casar-se e constituir união estável'),
    ('LEI-13146', '6', 'sendo vedada a esterilização compulsória'), ('LEI-13146', '6', 'à guarda, à tutela, à curatela e à adoção, como adotante ou adotando')])
bz('pcd-vulner', 'Atualidades', PCD1, 'Especialmente vulneráveis', 'CAMI: CRIANÇA, ADOLESCENTE, MULHER, IDOSO',
   [['C', 'Criança com deficiência'], ['A', 'Adolescente com deficiência'], ['M', 'Mulher com deficiência'], ['I', 'Idoso com deficiência']],
   'Para a proteção contra negligência, violência e tratamento degradante, são especialmente vulneráveis 4 grupos.',
   'Em risco, emergência ou calamidade, TODA pessoa com deficiência é considerada vulnerável (art. 10).', 'Lei 13.146/2015, arts. 5º e 10',
   [('LEI-13146', '5', 'são considerados especialmente vulneráveis a criança, o adolescente, a mulher e o idoso, com deficiência'),
    ('LEI-13146', '10', 'a pessoa com deficiência será considerada vulnerável')])

# ---------------- 50ª leva (25/12/2026, rodada 3 de 100): Estatuto da Pessoa com Deficiência, arts. 7º, 9º e 11 a 13 ----------------
bz('pcd-prioridade', 'Atualidades', PCD1, 'Atendimento prioritário e o acompanhante', 'ACOMPANHANTE GANHA TUDO, MENOS IR E PROCESSO',
   [['SOC', 'Proteção e socorro em quaisquer circunstâncias'], ['ATD', 'Atendimento em todas as instituições e serviços abertos ao público'], ['IR', 'Restituição de imposto de renda'],
    ['PRO', 'Tramitação processual e procedimentos judiciais e administrativos'], ['ACO', 'Acompanhante e atendente pessoal: todos os direitos, EXCETO IR e tramitação processual'],
    ['EMG', 'Emergência: a prioridade depende dos protocolos de atendimento médico']],
   'A prioridade vale também para o acompanhante, salvo restituição de IR e tramitação processual.',
   '“Acompanhante tem prioridade na restituição do imposto de renda” = ERRADO.', 'Lei 13.146/2015, art. 9º',
   [('LEI-13146', '9', 'recebimento de restituição de imposto de renda'), ('LEI-13146', '9', 'tramitação processual e procedimentos judiciais e administrativos em que for parte ou interessada'),
    ('LEI-13146', '9', 'são extensivos ao acompanhante da pessoa com deficiência ou ao seu atendente pessoal, exceto quanto ao disposto nos incisos VI e VII deste artigo'),
    ('LEI-13146', '9', 'a prioridade conferida por esta Lei é condicionada aos protocolos de atendimento médico')])
bz('pcd-consent', 'Atualidades', PCD1, 'Consentimento para tratamento', 'PRÉVIO, LIVRE E ESCLARECIDO · SEM ELE, SÓ RISCO DE MORTE OU EMERGÊNCIA',
   [['NÃO', 'Ninguém é obrigado a intervenção clínica ou cirúrgica, tratamento ou institucionalização forçada'], ['CLE', 'Consentimento prévio, livre e esclarecido: indispensável para tratamento, procedimento, hospitalização e pesquisa'],
    ['CUR', 'Na curatela: participação no maior grau possível; o consentimento pode ser suprido na forma da lei'], ['EXC', 'Sem consentimento: só risco de morte e emergência em saúde']],
   'Sem consentimento prévio, livre e esclarecido, só há atendimento em risco de morte ou emergência em saúde.',
   '“A família autoriza a internação forçada” = ERRADO.', 'Lei 13.146/2015, arts. 11 a 13',
   [('LEI-13146', '11', 'não poderá ser obrigada a se submeter a intervenção clínica ou cirúrgica, a tratamento ou a institucionalização forçada'),
    ('LEI-13146', '12', 'O consentimento prévio, livre e esclarecido da pessoa com deficiência é indispensável'), ('LEI-13146', '12', 'no maior grau possível'),
    ('LEI-13146', '13', 'somente será atendida sem seu consentimento prévio, livre e esclarecido em casos de risco de morte e de emergência em saúde')])
bz('pcd-comunicar', 'Atualidades', PCD1, 'Quem comunica a violação', 'TODOS COMUNICAM · JUIZ REMETE AO MP',
   [['TOD', 'É dever de TODOS comunicar à autoridade competente ameaça ou violação'], ['JUI', 'Juízes e tribunais que souberem de violação remetem peças ao Ministério Público']],
   'Comunicar violação é dever de todos; juiz que toma conhecimento remete peças ao MP.',
   '“Só o Ministério Público deve comunicar” = ERRADO: o dever é de todos.', 'Lei 13.146/2015, art. 7º',
   [('LEI-13146', '7', 'É dever de todos comunicar à autoridade competente qualquer forma de ameaça ou de violação'),
    ('LEI-13146', '7', 'devem remeter peças ao Ministério Público para as providências cabíveis')])

# ---------------- 51ª leva (25/12/2026, rodada 4 de 100): Estatuto da Pessoa com Deficiência, arts. 34 a 38 (trabalho) ----------------
PCD2 = 'Estatuto da Pessoa com Deficiência (Lei 13.146/2015), arts. 34 a 38'
bz('pcd-trabalho', 'Atualidades', PCD2, 'Trabalho: o que é vedado', 'SEM RESTRIÇÃO · SEM APTIDÃO PLENA · IGUAL SALÁRIO',
   [['ESC', 'Trabalho de livre escolha e aceitação, em ambiente acessível e inclusivo'], ['SAL', 'Igual remuneração por trabalho de igual valor'],
    ['VED', 'Vedada discriminação do recrutamento à reabilitação, inclusive nos exames admissional e periódico'], ['APT', 'Vedada a exigência de aptidão plena']],
   'É vedada qualquer discriminação em todas as etapas, inclusive exigir aptidão plena.',
   '“O edital pode exigir aptidão plena” = ERRADO.', 'Lei 13.146/2015, art. 34',
   [('LEI-13146', '34', 'direito ao trabalho de sua livre escolha e aceitação, em ambiente acessível e inclusivo'), ('LEI-13146', '34', 'igual remuneração por trabalho de igual valor'),
    ('LEI-13146', '34', 'inclusive nas etapas de recrutamento, seleção, contratação, admissão, exames admissional e periódico'), ('LEI-13146', '34', 'bem como exigência de aptidão plena')])
bz('pcd-habilita', 'Atualidades', PCD2, 'Habilitação x reabilitação profissional', 'HABILITA = ADQUIRIR · REABILITA = RESTAURAR · EQUIPE MULTIDISCIPLINAR INDICA',
   [['HAB', 'Habilitação: adquirir conhecimentos, habilidades e aptidões para ingressar no trabalho'], ['REA', 'Reabilitação: restaurar a capacidade e a habilidade profissional'],
    ['EQ', 'Equipe multidisciplinar indica o programa'], ['EMP', 'Na empresa: contrato de emprego prévio, por tempo determinado, conta para a reserva de vagas']],
   'O poder público oferece habilitação e reabilitação, respeitando livre escolha, vocação e interesse.',
   '“Habilitação na empresa não conta para a cota” = ERRADO: conta, por tempo determinado.', 'Lei 13.146/2015, art. 36',
   [('LEI-13146', '36', 'respeitados sua livre escolha, sua vocação e seu interesse'), ('LEI-13146', '36', 'Equipe multidisciplinar indicará'),
    ('LEI-13146', '36', 'restaurar sua capacidade e habilidade profissional ou adquirir novas capacidades e habilidades de trabalho'),
    ('LEI-13146', '36', 'que será considerada para o cumprimento da reserva de vagas prevista em lei, desde que por tempo determinado')])
bz('pcd-colocacao', 'Atualidades', PCD2, 'Colocação competitiva e trabalho com apoio', 'COMPETITIVA + APOIO · BANCA DO CONCURSO TAMBÉM CUMPRE',
   [['COM', 'Colocação competitiva: igualdade de oportunidades, com acessibilidade, tecnologia assistiva e adaptação razoável'],
    ['APO', 'Trabalho com apoio: prioridade a quem tem maior dificuldade de inserção, suportes individualizados, avaliações periódicas'],
    ['BAN', 'Entidade contratada para processo seletivo, público ou privado, deve cumprir a lei e as normas de acessibilidade']],
   'A colocação competitiva pode ser com apoio; a banca do concurso também está obrigada à acessibilidade.',
   '“A banca contratada não responde pela acessibilidade, só o órgão” = ERRADO.', 'Lei 13.146/2015, arts. 37 e 38',
   [('LEI-13146', '37', 'Constitui modo de inclusão da pessoa com deficiência no trabalho a colocação competitiva'), ('LEI-13146', '37', 'pode ocorrer por meio de trabalho com apoio'),
    ('LEI-13146', '37', 'prioridade no atendimento à pessoa com deficiência com maior dificuldade de inserção no campo de trabalho'),
    ('LEI-13146', '38', 'A entidade contratada para a realização de processo seletivo público ou privado para cargo, função ou emprego está obrigada')])

# ---------------- 52ª leva (25/12/2026, rodada 5 de 100): nacionalidade, CF, arts. 12, §§ 1º, 2º, 4º e 5º, e 13 ----------------
NAC = 'CF, arts. 12 e 13 — nacionalidade'
bz('cf-perda-nac', 'Direito Constitucional', NAC, 'Perda da nacionalidade', 'FRAUDE OU ATENTADO (SENTENÇA) · PEDIDO EXPRESSO (SEM APATRIDIA)',
   [['CAN', 'Naturalização cancelada por sentença judicial: fraude na naturalização ou atentado contra a ordem constitucional e o Estado Democrático'],
    ['PED', 'Pedido expresso de perda perante autoridade brasileira competente, salvo se gerar apatridia'], ['VOL', 'Quem renunciou pode readquirir a nacionalidade originária, nos termos da lei']],
   'Só 2 hipóteses: cancelamento judicial da naturalização ou pedido expresso; quem renunciou pode readquirir.',
   '“Perde quem adquire outra nacionalidade” não está mais no texto: as alíneas a e b estão revogadas.', 'CF, art. 12, §§ 4º e 5º',
   [('LEI-CF', '12', 'tiver cancelada sua naturalização, por sentença judicial, em virtude de fraude relacionada ao processo de naturalização ou de atentado contra a ordem constitucional e o Estado Democrático'),
    ('LEI-CF', '12', 'fizer pedido expresso de perda da nacionalidade brasileira perante autoridade brasileira competente, ressalvadas situações que acarretem apatridia'),
    ('LEI-CF', '12', 'não impede o interessado de readquirir sua nacionalidade brasileira originária')])
bz('cf-portugues', 'Direito Constitucional', NAC, 'Português residente e distinção nato x naturalizado', 'PORTUGUÊS: RESIDÊNCIA PERMANENTE + RECIPROCIDADE · DISTINÇÃO SÓ PELA CF',
   [['POR', 'Português com residência permanente, havendo reciprocidade, tem os direitos de brasileiro, salvo os casos da CF'], ['LEI', 'A LEI não pode distinguir nato de naturalizado: só a própria Constituição']],
   'Português residente com reciprocidade recebe direitos de brasileiro; distinção entre nato e naturalizado só a CF faz.',
   '“Lei ordinária pode reservar cargo a brasileiro nato” = ERRADO.', 'CF, art. 12, §§ 1º e 2º',
   [('LEI-CF', '12', 'Aos portugueses com residência permanente no País, se houver reciprocidade em favor de brasileiros, serão atribuídos os direitos inerentes ao brasileiro'),
    ('LEI-CF', '12', 'A lei não poderá estabelecer distinção entre brasileiros natos e naturalizados, salvo nos casos previstos nesta Constituição')])
bz('cf-simbolos', 'Direito Constitucional', NAC, 'Idioma e símbolos nacionais', 'BHAS: BANDEIRA, HINO, ARMAS, SELO',
   [['B', 'Bandeira'], ['H', 'Hino'], ['A', 'Armas'], ['S', 'Selo']],
   'Língua portuguesa é o idioma oficial; os 4 símbolos são bandeira, hino, armas e selo; entes podem ter símbolos próprios.',
   '“Brasão e Libras como símbolo/idioma oficial” = ERRADO; Estados, DF e Municípios PODEM ter símbolos próprios.', 'CF, art. 13',
   [('LEI-CF', '13', 'A língua portuguesa é o idioma oficial da República Federativa do Brasil'), ('LEI-CF', '13', 'a bandeira, o hino, as armas e o selo nacionais'),
    ('LEI-CF', '13', 'os Municípios poderão ter símbolos próprios')])

# ---------------- 53ª leva (25/12/2026, rodada 6 de 100): CF, art. 92, §§, e garantias do art. 5º ----------------
G5 = 'CF, art. 5º — garantias processuais e remédios constitucionais'
bz('cf-sede', 'Direito Constitucional', 'CF, art. 92 — órgãos do Poder Judiciário', 'Sede x jurisdição nacional', 'SEDE: STF + CNJ + SUPERIORES · JURISDIÇÃO: STF + SUPERIORES (SEM CNJ)',
   [['SED', 'Sede na Capital Federal: STF, CNJ e Tribunais Superiores'], ['JUR', 'Jurisdição em todo o território nacional: STF e Tribunais Superiores']],
   'O CNJ tem sede em Brasília, mas não tem jurisdição: ele não julga processos.',
   '“O CNJ tem jurisdição em todo o território nacional” = ERRADO.', 'CF, art. 92, §§ 1º e 2º',
   [('LEI-CF', '92', 'O Supremo Tribunal Federal, o Conselho Nacional de Justiça e os Tribunais Superiores têm sede na Capital Federal'),
    ('LEI-CF', '92', 'O Supremo Tribunal Federal e os Tribunais Superiores têm jurisdição em todo o território nacional')])
bz('cf-juri', 'Direito Constitucional', G5, 'Júri na Constituição', 'PSSC: PLENITUDE, SIGILO, SOBERANIA, COMPETÊNCIA',
   [['P', 'Plenitude de defesa'], ['S', 'Sigilo das votações'], ['S', 'Soberania dos veredictos'], ['C', 'Competência para os crimes dolosos contra a vida']],
   'O júri tem 4 garantias; julga crimes DOLOSOS contra a vida.',
   '“Ampla defesa no júri” e “publicidade das votações” são trocas da banca: é PLENITUDE de defesa e SIGILO.', 'CF, art. 5º, XXXVIII',
   [('LEI-CF', '5', 'a plenitude de defesa'), ('LEI-CF', '5', 'o sigilo das votações'), ('LEI-CF', '5', 'a soberania dos veredictos'),
    ('LEI-CF', '5', 'a competência para o julgamento dos crimes dolosos contra a vida')])
bz('cf-peticao', 'Direito Constitucional', G5, 'Petição, certidão e informação', 'PETIÇÃO E CERTIDÃO: SEM TAXA · INFORMAÇÃO: SALVO SIGILO IMPRESCINDÍVEL',
   [['PET', 'Petição aos Poderes Públicos contra ilegalidade ou abuso de poder: independe de taxa'], ['CER', 'Certidão em repartição pública para defesa de direitos: independe de taxa'],
    ['INF', 'Informação de órgão público: no prazo da lei, salvo sigilo imprescindível à segurança da sociedade e do Estado']],
   'Petição e certidão são gratuitas; informação pode ser negada só por sigilo imprescindível.',
   'Certidão negada → mandado de segurança (direito líquido e certo), não habeas data.', 'CF, art. 5º, XXXIII e XXXIV',
   [('LEI-CF', '5', 'independentemente do pagamento de taxas'), ('LEI-CF', '5', 'o direito de petição aos Poderes Públicos em defesa de direitos ou contra ilegalidade ou abuso de poder'),
    ('LEI-CF', '5', 'ressalvadas aquelas cujo sigilo seja imprescindível à segurança da sociedade e do Estado')])
bz('cf-devido', 'Direito Constitucional', G5, 'Devido processo e provas', 'JUIZ NATURAL · DEVIDO PROCESSO · PROVA ILÍCITA FORA',
   [['EXC', 'Não haverá juízo ou tribunal de exceção'], ['COM', 'Processado e sentenciado só pela autoridade competente'], ['DPL', 'Liberdade e bens só com devido processo legal'],
    ['ILI', 'Provas obtidas por meios ilícitos: inadmissíveis'], ['PUB', 'Publicidade só se restringe pela intimidade ou interesse social']],
   'Juiz natural, devido processo legal e vedação da prova ilícita andam juntos no art. 5º.',
   '“Prova ilícita pode ser usada se for decisiva” = ERRADO: é inadmissível.', 'CF, art. 5º, XXXVII, LIII, LIV, LVI e LX',
   [('LEI-CF', '5', 'não haverá juízo ou tribunal de exceção'), ('LEI-CF', '5', 'ninguém será processado nem sentenciado senão pela autoridade competente'),
    ('LEI-CF', '5', 'ninguém será privado da liberdade ou de seus bens sem o devido processo legal'), ('LEI-CF', '5', 'são inadmissíveis, no processo, as provas obtidas por meios ilícitos'),
    ('LEI-CF', '5', 'quando a defesa da intimidade ou o interesse social o exigirem')])
bz('cf-erro-jud', 'Direito Constitucional', G5, 'Erro judiciário, assistência e duração', 'ERRO OU PRESO A MAIS = INDENIZA · INSUFICIÊNCIA = ASSISTÊNCIA INTEGRAL · RAZOÁVEL DURAÇÃO',
   [['IND', 'Indeniza o condenado por erro judiciário e quem ficar preso além do tempo da sentença'], ['AJ', 'Assistência jurídica integral e gratuita a quem comprovar insuficiência de recursos'],
    ['RD', 'Razoável duração do processo no âmbito judicial E administrativo']],
   'Preso além do tempo também é indenizado; razoável duração vale também no processo administrativo.',
   '“Razoável duração só no processo judicial” = ERRADO.', 'CF, art. 5º, LXXIV, LXXV e LXXVIII',
   [('LEI-CF', '5', 'o Estado indenizará o condenado por erro judiciário, assim como o que ficar preso além do tempo fixado na sentença'),
    ('LEI-CF', '5', 'o Estado prestará assistência jurídica integral e gratuita aos que comprovarem insuficiência de recursos'),
    ('LEI-CF', '5', 'a todos, no âmbito judicial e administrativo, são assegurados a razoável duração do processo')])

# ---------------- 54ª leva (25/12/2026, rodada 7 de 100): falsidades, CP, arts. 296 a 300 ----------------
FAL = 'CP, arts. 293 a 305 — falsificação de papéis públicos e falsidade documental'
bz('cp-penas-fal', 'Direito Penal', FAL, 'Penas das falsidades', 'PÚBLICO 2-6 · PARTICULAR 1-5 · IDEOLÓGICA 1-5 / 1-3',
   [['SEL', 'Selo ou sinal público (296): reclusão de 2 a 6'], ['PUB', 'Documento público (297): reclusão de 2 a 6'], ['PAR', 'Documento particular (298): reclusão de 1 a 5'],
    ['IDE', 'Ideológica (299): 1 a 5 se público; 1 a 3 se particular'], ['FIR', 'Falso reconhecimento de firma (300): 1 a 5 público; 1 a 3 particular']],
   'Falsidade material: público 2 a 6, particular 1 a 5; ideológica e firma: 1 a 5 (público) ou 1 a 3 (particular).',
   'Todas são de RECLUSÃO; “detenção” na falsificação de documento público = ERRADO.', 'CP, arts. 296 a 300',
   [('LEI-CP', '296', 'Pena - reclusão, de dois a seis anos, e multa'), ('LEI-CP', '297', 'Pena - reclusão, de dois a seis anos, e multa'),
    ('LEI-CP', '298', 'Pena - reclusão, de um a cinco anos, e multa'), ('LEI-CP', '299', 'reclusão, de um a cinco anos, e multa, se o documento é público, e reclusão de um a três anos'),
    ('LEI-CP', '300', 'reclusão, de um a cinco anos, e multa, se o documento é público; e de um a três anos, e multa, se o documento é particular')])
bz('cp-sexta', 'Direito Penal', FAL, 'Funcionário que falsifica: quanto aumenta', 'FALSIDADE = + 1/6 · CERTAME = + 1/3',
   [['1/6', 'Selo (296), documento público (297) e ideológica (299): funcionário prevalecendo-se do cargo, mais 1/6'],
    ['REG', 'Ideológica em assentamento de registro civil: também mais 1/6'], ['1/3', 'Fraude em certame (311-A) por funcionário público: mais 1/3']],
   'Nas falsidades, o funcionário que se vale do cargo leva mais 1/6; no certame, mais 1/3.',
   '“Aumento de 1/3 na falsificação de documento público por funcionário” = ERRADO: é sexta parte.', 'CP, arts. 296, § 2º, 297, § 1º, 299, p. único, e 311-A, § 3º',
   [('LEI-CP', '296', 'prevalecendo-se do cargo, aumenta-se a pena de sexta parte'), ('LEI-CP', '297', 'prevalecendo-se do cargo, aumenta-se a pena de sexta parte'),
    ('LEI-CP', '299', 'ou se a falsificação ou alteração é de assentamento de registro civil, aumenta-se a pena de sexta parte'),
    ('LEI-CP', '311-A', 'Aumenta-se a pena de 1/3 (um terço) se o fato é cometido por funcionário público')])
bz('cp-cartao', 'Direito Penal', FAL, 'Cartão, logotipo e selo', 'CARTÃO = PARTICULAR · LOGOTIPO DO ÓRGÃO = SELO PÚBLICO',
   [['CAR', 'Cartão de crédito ou débito equipara-se a documento particular (298)'], ['LOG', 'Alterar ou usar indevidamente marca, logotipo ou sigla de órgão público: pena do selo (296, § 1º, III)'],
    ['USO', 'Usar selo verdadeiro indevidamente em prejuízo de outrem também é 296']],
   'Clonar cartão é falsificação de documento particular; usar logotipo de órgão é crime do art. 296.',
   '“Cartão de crédito é documento público por equiparação” = ERRADO.', 'CP, arts. 296, § 1º, e 298, p. único',
   [('LEI-CP', '298', 'equipara-se a documento particular o cartão de crédito ou débito'),
    ('LEI-CP', '296', 'quem altera, falsifica ou faz uso indevido de marcas, logotipos, siglas ou quaisquer outros símbolos utilizados ou identificadores de órgãos ou entidades da Administração Pública'),
    ('LEI-CP', '296', 'quem utiliza indevidamente o selo ou sinal verdadeiro em prejuízo de outrem')])

# ---------------- 55ª leva (25/12/2026, rodada 8 de 100): previdência, filatelia, certame com dano, denunciação e falso testemunho ----------------
bz('cp-previd', 'Direito Penal', FAL, 'Falso para a previdência', 'FOLHA · CARTEIRA · CONTÁBIL = DOCUMENTO PÚBLICO (297)',
   [['FOL', 'Inserir na folha de pagamento quem não é segurado obrigatório'], ['CTP', 'Declaração falsa na Carteira de Trabalho'], ['CON', 'Declaração falsa em documento contábil da empresa perante a previdência'],
    ['OMI', 'Omitir nome, dados, remuneração ou vigência do contrato: mesmas penas']],
   'Mentir na folha, na carteira ou na contabilidade para a previdência tem a pena do documento público.',
   '“Anotação falsa na CTPS é falsidade de documento particular” = ERRADO: 297, § 3º.', 'CP, art. 297, §§ 3º e 4º',
   [('LEI-CP', '297', 'pessoa que não possua a qualidade de segurado obrigatório'), ('LEI-CP', '297', 'na Carteira de Trabalho e Previdência Social do empregado'),
    ('LEI-CP', '297', 'em documento contábil ou em qualquer outro documento relacionado com as obrigações da empresa perante a previdência social')])
bz('cp-filatelia', 'Direito Penal', FAL, 'Selo de coleção x selo público', 'COLEÇÃO = 303 (DETENÇÃO) · SALVO SE ANOTADO NA FACE OU NO VERSO',
   [['303', 'Reproduzir ou alterar selo ou peça filatélica de coleção: detenção de 1 a 3 anos'], ['ANO', 'Não é crime se a reprodução está visivelmente anotada na face ou no verso'],
    ['COM', 'Quem usa para comércio: mesma pena'], ['296', 'Selo público que autentica atos oficiais é outro crime (296), de reclusão']],
   'Selo de coleção é o art. 303, de detenção; selo oficial é o 296, de reclusão.',
   'Reprodução com anotação visível no verso não é crime.', 'CP, art. 303',
   [('LEI-CP', '303', 'Reproduzir ou alterar selo ou peça filatélica que tenha valor para coleção'),
    ('LEI-CP', '303', 'salvo quando a reprodução ou a alteração está visivelmente anotada na face ou no verso do selo ou peça'), ('LEI-CP', '303', 'Pena - detenção, de um a três anos, e multa')])
bz('cp-certame-dano', 'Direito Penal', 'CP, arts. 307, 308 e 311-A — falsa identidade e fraudes em certames', 'Fraude em certame: as faixas de pena', '1-4 · DANO 2-6 · FUNCIONÁRIO + 1/3',
   [['1-4', 'Utilizar ou divulgar conteúdo sigiloso: reclusão de 1 a 4 anos e multa'], ['2-6', 'Se resulta dano à administração pública: reclusão de 2 a 6 anos'],
    ['1/3', 'Cometido por funcionário público: aumenta 1/3']],
   'O dano à administração qualifica (2 a 6); o funcionário público aumenta em 1/3.',
   '“O dano à administração aumenta a pena de 1/3” = ERRADO: qualifica para 2 a 6.', 'CP, art. 311-A, §§ 2º e 3º',
   [('LEI-CP', '311-A', 'Pena - reclusão, de 1 (um) a 4 (quatro) anos, e multa'), ('LEI-CP', '311-A', 'Se da ação ou omissão resulta dano à administração pública: Pena - reclusão, de 2 (dois) a 6 (seis) anos, e multa'),
    ('LEI-CP', '311-A', 'Aumenta-se a pena de 1/3 (um terço) se o fato é cometido por funcionário público')])
bz('cp-denunc', 'Direito Penal', 'CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça', 'Denunciação caluniosa: alcance e penas', 'IP · PIC · PROCESSO · PAD · IC · IMPROBIDADE',
   [['ALC', 'Inquérito policial, procedimento investigatório criminal, processo judicial, PAD, inquérito civil ou ação de improbidade'],
    ['IMP', 'Imputa crime, infração ético-disciplinar ou ato ímprobo a quem sabe inocente: reclusão de 2 a 8'], ['+1/6', 'Anonimato ou nome suposto: mais 1/6'],
    ['-1/2', 'Imputação de contravenção: pena diminuída de metade']],
   'Denunciação caluniosa alcança até PAD e ação de improbidade; contravenção diminui a pena de metade.',
   '“Imputar contravenção não é denunciação caluniosa” = ERRADO: é, com pena pela metade.', 'CP, art. 339',
   [('LEI-CP', '339', 'de processo administrativo disciplinar, de inquérito civil ou de ação de improbidade administrativa contra alguém'),
    ('LEI-CP', '339', 'imputando-lhe crime, infração ético-disciplinar ou ato ímprobo de que o sabe inocente'), ('LEI-CP', '339', 'Pena - reclusão, de dois a oito anos, e multa'),
    ('LEI-CP', '339', 'A pena é diminuída de metade, se a imputação é de prática de contravenção')])
bz('cp-falso-aumento', 'Direito Penal', 'CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça', 'Falso testemunho: quem comete e quando aumenta', 'TESTEMUNHA, PERITO, CONTADOR, TRADUTOR, INTÉRPRETE · SUBORNO = + 1/6 A 1/3',
   [['QUE', 'Testemunha, perito, contador, tradutor ou intérprete'], ['ONDE', 'Processo judicial ou administrativo, inquérito policial ou juízo arbitral'],
    ['AUM', 'Mais 1/6 a 1/3: suborno, prova para processo penal ou processo civil com ente público'], ['PEN', 'Pena: reclusão de 2 a 4 anos e multa']],
   'Falso testemunho vale até no juízo arbitral e no processo administrativo; suborno aumenta de 1/6 a 1/3.',
   '“A parte que mente comete falso testemunho” = ERRADO: a lista não inclui a parte.', 'CP, art. 342',
   [('LEI-CP', '342', 'como testemunha, perito, contador, tradutor ou intérprete em processo judicial, ou administrativo, inquérito policial, ou em juízo arbitral'),
    ('LEI-CP', '342', 'As penas aumentam-se de um sexto a um terço, se o crime é praticado mediante suborno'), ('LEI-CP', '342', 'Pena - reclusão, de 2 (dois) a 4 (quatro) anos, e multa')])

# ---------------- 56ª leva (25/12/2026, rodada 9 de 100): crimes do funcionário, CP, arts. 312 a 317 ----------------
FUN = 'CP, arts. 312 a 317 — peculato, inserção de dados falsos, concussão e corrupção passiva'
bz('cp-erro-outrem', 'Direito Penal', FUN, 'Peculato mediante erro de outrem', 'RECEBEU POR ENGANO E FICOU = 313',
   [['ERR', 'Recebeu, no exercício do cargo, dinheiro ou utilidade por erro de outrem, e se apropria'], ['PEN', 'Reclusão de 1 a 4 anos e multa (menor que o peculato comum)']],
   'O erro é de quem entrega; o funcionário só se apropria: é o peculato-estelionato, pena de 1 a 4.',
   'Se o funcionário provocou o erro, não é 313: a banca troca o “erro de outrem” por fraude do agente.', 'CP, art. 313',
   [('LEI-CP', '313', 'Apropriar-se de dinheiro ou qualquer utilidade que, no exercício do cargo, recebeu por erro de outrem'), ('LEI-CP', '313', 'Pena - reclusão, de um a quatro anos, e multa')])
bz('cp-penas-func', 'Direito Penal', FUN, 'Penas dos crimes do funcionário', 'PECULATO, CONCUSSÃO E CORRUPÇÃO: 2 A 12 · EXAÇÃO: 3 A 8',
   [['2-12', 'Peculato (312), concussão (316) e corrupção passiva (317): reclusão de 2 a 12'], ['3-8', 'Excesso de exação (316, § 1º): reclusão de 3 a 8'],
    ['DES', 'Desviar o que recebeu indevidamente para recolher aos cofres (316, § 2º): 2 a 12'], ['CUL', 'Peculato culposo: detenção de 3 meses a 1 ano']],
   'Os três grandes (peculato, concussão, corrupção passiva) têm a mesma pena: reclusão de 2 a 12.',
   '“Concussão tem pena maior que corrupção passiva” = ERRADO: as duas são 2 a 12.', 'CP, arts. 312, 316 e 317',
   [('LEI-CP', '312', 'Pena - reclusão, de dois a doze anos, e multa'), ('LEI-CP', '316', 'Pena - reclusão, de 2 (dois) a 12 (doze) anos, e multa'),
    ('LEI-CP', '316', 'Pena - reclusão, de 3 (três) a 8 (oito) anos, e multa'), ('LEI-CP', '316', 'o que recebeu indevidamente para recolher aos cofres públicos'),
    ('LEI-CP', '317', 'reclusão, de 2 (dois) a 12 (doze) anos, e multa'), ('LEI-CP', '312', 'Pena - detenção, de três meses a um ano')])
bz('cp-antes-cargo', 'Direito Penal', FUN, 'Antes de assumir o cargo também é crime', 'FORA DA FUNÇÃO OU ANTES DE ASSUMI-LA, MAS EM RAZÃO DELA',
   [['CON', 'Concussão: exigir vantagem indevida'], ['COR', 'Corrupção passiva: solicitar, receber ou aceitar promessa'], ['TEM', 'Vale ainda que fora da função ou antes de assumi-la, desde que em razão dela'],
    ['IND', 'Direta ou indiretamente, para si ou para outrem']],
   'Aprovado que ainda não tomou posse e já cobra propina pela função comete concussão ou corrupção.',
   '“Só comete quem já está no exercício do cargo” = ERRADO.', 'CP, arts. 316 e 317',
   [('LEI-CP', '316', 'ainda que fora da função ou antes de assumi-la, mas em razão dela, vantagem indevida'),
    ('LEI-CP', '317', 'ainda que fora da função ou antes de assumi-la, mas em razão dela, vantagem indevida, ou aceitar promessa de tal vantagem')])

# ---------------- 57ª leva (25/12/2026, rodada 10 de 100): particular contra a administração e contra a justiça ----------------
PART = 'CP, arts. 328 a 333, 336 e 337 — crimes de particular contra a administração'
JUS = 'CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça'
bz('cp-resist-penas', 'Direito Penal', PART, 'Resistência, desobediência e desacato: penas', 'RESISTÊNCIA QUE IMPEDE O ATO VIRA RECLUSÃO',
   [['RES', 'Resistência: detenção de 2 meses a 2 anos'], ['QUA', 'Se o ato não se executa por causa da resistência: reclusão de 1 a 3 anos'],
    ['DES', 'Desobediência: detenção de 15 dias a 6 meses e multa'], ['DAC', 'Desacato: detenção de 6 meses a 2 anos, ou multa'], ['VIO', 'Resistência: soma a pena da violência']],
   'A única forma com reclusão é a resistência que impede o ato; a pena da violência é somada.',
   '“Desobediência exige violência ou ameaça” = ERRADO: isso é resistência.', 'CP, arts. 329 a 331',
   [('LEI-CP', '329', 'Pena - detenção, de dois meses a dois anos'), ('LEI-CP', '329', 'Se o ato, em razão da resistência, não se executa: Pena - reclusão, de um a três anos'),
    ('LEI-CP', '330', 'Pena - detenção, de quinze dias a seis meses, e multa'), ('LEI-CP', '331', 'Pena - detenção, de seis meses a dois anos, ou multa'),
    ('LEI-CP', '329', 'sem prejuízo das correspondentes à violência')])
bz('cp-insinua', 'Direito Penal', PART, 'Disse que o dinheiro também é para o funcionário', 'TRÁFICO DE INFLUÊNCIA + 1/2 · EXPLORAÇÃO DE PRESTÍGIO + 1/3',
   [['332', 'Tráfico de influência (ato de funcionário): reclusão de 2 a 5; alega ou insinua que é para o funcionário: mais METADE'],
    ['357', 'Exploração de prestígio (juiz, jurado, MP, perito, testemunha): reclusão de 1 a 5; alega ou insinua: mais 1/3']],
   'A mesma insinuação aumenta metade no 332 e um terço no 357.',
   'Prometeu influir em JUIZ ou testemunha = exploração de prestígio (357), não tráfico de influência.', 'CP, arts. 332 e 357',
   [('LEI-CP', '332', 'Pena - reclusão, de 2 (dois) a 5 (cinco) anos, e multa'), ('LEI-CP', '332', 'A pena é aumentada da metade, se o agente alega ou insinua que a vantagem é também destinada ao funcionário'),
    ('LEI-CP', '357', 'Pena - reclusão, de um a cinco anos, e multa'), ('LEI-CP', '357', 'As penas aumentam-se de um terço, se o agente alega ou insinua')])
bz('cp-um-terco', 'Direito Penal', PART, 'Corrupção que funcionou: + 1/3', 'DEU CERTO = + 1/3 (ATIVA E PASSIVA)',
   [['PAS', 'Corrupção passiva: funcionário retarda, deixa de praticar ou pratica com infração de dever: mais 1/3'],
    ['ATI', 'Corrupção ativa: em razão da vantagem, o funcionário retarda, omite ou infringe dever: mais 1/3'], ['PEN', 'Base das duas: reclusão de 2 a 12 e multa']],
   'Nas duas corrupções, se o ato de ofício é efetivamente afetado, a pena aumenta 1/3.',
   '“Corrupção ativa exaurida aumenta metade” = ERRADO: 1/3.', 'CP, arts. 317, § 1º, e 333, p. único',
   [('LEI-CP', '317', 'A pena é aumentada de um terço, se, em conseqüência da vantagem ou promessa, o funcionário retarda ou deixa de praticar qualquer ato de ofício'),
    ('LEI-CP', '333', 'A pena é aumentada de um terço, se, em razão da vantagem ou promessa, o funcionário retarda ou omite ato de ofício'),
    ('LEI-CP', '333', 'Pena – reclusão, de 2 (dois) a 12 (doze) anos, e multa')])
bz('cp-coacao-aum', 'Direito Penal', JUS, 'Coação no processo e justiça com as próprias mãos', 'COAÇÃO + 1/3 A 1/2 (DIGNIDADE SEXUAL) · ARBITRÁRIO SEM VIOLÊNCIA = QUEIXA',
   [['COA', 'Coação no curso do processo: reclusão de 1 a 4, mais a pena da violência'], ['SEX', 'Processo sobre crime contra a dignidade sexual: aumenta de 1/3 até a metade'],
    ['ARB', 'Exercício arbitrário das próprias razões: detenção de 15 dias a 1 mês, ou multa'], ['QUE', 'Sem violência: só mediante queixa']],
   'Coação vale até em juízo arbitral; exercício arbitrário sem violência é de ação privada.',
   '“Exercício arbitrário é sempre de ação pública incondicionada” = ERRADO.', 'CP, arts. 344 e 345',
   [('LEI-CP', '344', 'Pena - reclusão, de um a quatro anos, e multa, além da pena correspondente à violência'), ('LEI-CP', '344', 'A pena aumenta-se de 1/3 (um terço) até a metade se o processo envolver crime contra a dignidade sexual'),
    ('LEI-CP', '345', 'Se não há emprego de violência, somente se procede mediante queixa')])
bz('cp-fraude-dobro', 'Direito Penal', JUS, 'Fraude processual em dobro', 'PROCESSO PENAL, AINDA QUE NÃO INICIADO = DOBRO',
   [['CIV', 'Inovar o estado de lugar, coisa ou pessoa em processo civil ou administrativo, para enganar juiz ou perito'], ['PEN', 'Detenção de 3 meses a 2 anos e multa'],
    ['DOB', 'Para produzir efeito em processo penal, ainda que não iniciado: penas em dobro']],
   'Limpar a cena do crime antes do inquérito já é fraude processual com pena em dobro.',
   '“Só há fraude processual se o processo penal já começou” = ERRADO.', 'CP, art. 347',
   [('LEI-CP', '347', 'Inovar artificiosamente, na pendência de processo civil ou administrativo, o estado de lugar, de coisa ou de pessoa'),
    ('LEI-CP', '347', 'Se a inovação se destina a produzir efeito em processo penal, ainda que não iniciado, as penas aplicam-se em dobro')])

# ---------------- 58ª leva (25/12/2026, rodada 11 de 100): penas dos arts. 319 a 326 ----------------
PRE = 'CP, arts. 319 a 327 — prevaricação, condescendência, advocacia administrativa e conceito de funcionário público'
bz('cp-penas-319', 'Direito Penal', PRE, 'Penas de 319 a 326 (todas de detenção)', 'CONDESCENDÊNCIA É A MENOR · VIOLÊNCIA ARBITRÁRIA É A MAIOR',
   [['PRE', 'Prevaricação: 3 meses a 1 ano e multa'], ['CON', 'Condescendência: 15 dias a 1 mês, ou multa'], ['ADV', 'Advocacia administrativa: 1 a 3 meses, ou multa; interesse ilegítimo: 3 meses a 1 ano'],
    ['VIO', 'Violência arbitrária: 6 meses a 3 anos, mais a pena da violência'], ['SIG', 'Sigilo funcional: 6 meses a 2 anos, ou multa'], ['PRO', 'Sigilo de proposta de concorrência: 3 meses a 1 ano e multa']],
   'De 319 a 326 tudo é detenção; a advocacia administrativa piora se o interesse é ilegítimo.',
   '“Advocacia administrativa só existe se o interesse for ilegítimo” = ERRADO: o ilegítimo só aumenta a pena.', 'CP, arts. 319 a 326',
   [('LEI-CP', '319', 'Pena - detenção, de três meses a um ano, e multa'), ('LEI-CP', '320', 'Pena - detenção, de quinze dias a um mês, ou multa'),
    ('LEI-CP', '321', 'Se o interesse é ilegítimo: Pena - detenção, de três meses a um ano, além da multa'),
    ('LEI-CP', '322', 'Pena - detenção, de seis meses a três anos, além da pena correspondente à violência'),
    ('LEI-CP', '326', 'Devassar o sigilo de proposta de concorrência pública')])

# ---------------- 59ª leva (25/12/2026, rodada 12 de 100): defensor e habeas corpus no CPP ----------------
bz('pp-def-audiencia', 'Direito Processual Penal', 'CPP, arts. 261 a 267 — acusado e defensor', 'Defensor faltou ou abandonou', 'PROVA ATÉ ABRIR A AUDIÊNCIA · SENÃO, SUBSTITUTO · ABANDONOU: INTIMA O RÉU',
   [['ADI', 'Audiência pode ser adiada se o defensor, por motivo justificado, não puder comparecer'], ['PRO', 'O defensor prova o impedimento até a abertura da audiência; senão, o juiz nomeia substituto'],
    ['ABA', 'Abandono: o acusado é intimado para constituir outro; não achado, defensor público ou dativo'], ['FUN', 'Defensor público ou dativo: manifestação sempre fundamentada'], ['MEN', 'Acusado menor: curador']],
   'Sem prova do impedimento até a abertura da audiência, nada se adia: nomeia-se substituto.',
   '“O juiz adia a audiência sempre que o defensor faltar” = ERRADO.', 'CPP, arts. 261, 262 e 265',
   [('LEI-CPP', '265', 'Incumbe ao defensor provar o impedimento até a abertura da audiência'), ('LEI-CPP', '265', 'devendo nomear defensor substituto, ainda que provisoriamente ou só para o efeito do ato'),
    ('LEI-CPP', '265', 'o acusado será intimado para constituir novo defensor, se assim o quiser'), ('LEI-CPP', '261', 'será sempre exercida através de manifestação fundamentada'),
    ('LEI-CPP', '262', 'Ao acusado menor dar-se-á curador')])
bz('pp-hc-ilegal', 'Direito Processual Penal', 'CPP, arts. 647 a 667 — habeas corpus', 'Quando a coação é ilegal (art. 648)', 'SEM CAUSA · PRAZO · COMPETÊNCIA · CESSOU · FIANÇA · NULO · EXTINTA',
   [['JC', 'Sem justa causa'], ['TEM', 'Preso por mais tempo que a lei determina'], ['COM', 'Quem ordenou não tinha competência'], ['CES', 'Cessou o motivo da coação'],
    ['FIA', 'Não admitido a prestar fiança quando a lei autoriza'], ['NUL', 'Processo manifestamente nulo'], ['EXT', 'Punibilidade extinta']],
   'São 7 hipóteses de coação ilegal; todas abrem caminho para o habeas corpus.',
   'HC concedido por nulidade não encerra tudo: o processo é renovado (art. 652).', 'CPP, arts. 648 e 652',
   [('LEI-CPP', '648', 'quando não houver justa causa'), ('LEI-CPP', '648', 'quando alguém estiver preso por mais tempo do que determina a lei'),
    ('LEI-CPP', '648', 'quando houver cessado o motivo que autorizou a coação'), ('LEI-CPP', '648', 'quando o processo for manifestamente nulo'), ('LEI-CPP', '648', 'quando extinta a punibilidade'),
    ('LEI-CPP', '652', 'Se o habeas corpus for concedido em virtude de nulidade do processo, este será renovado')])
bz('pp-hc-quem', 'Direito Processual Penal', 'CPP, arts. 647 a 667 — habeas corpus', 'Quem impetra e em quanto tempo decide', 'QUALQUER PESSOA + MP + DE OFÍCIO · 24 HORAS · AMEAÇA = SALVO-CONDUTO',
   [['QUA', 'Qualquer pessoa, em seu favor ou de outrem, e o Ministério Público'], ['OFI', 'Juízes e tribunais podem expedir de ofício no curso do processo'],
    ['24H', 'O juiz decide fundamentadamente em 24 horas'], ['SAL', 'Concedido para evitar ameaça: salvo-conduto assinado pelo juiz'], ['MAF', 'Coação por má-fé ou abuso: a autoridade paga as custas']],
   'HC dispensa advogado: qualquer pessoa impetra, e o juiz pode conceder de ofício.',
   '“Só advogado pode impetrar habeas corpus” = ERRADO.', 'CPP, arts. 653, 654 e 660',
   [('LEI-CPP', '654', 'O habeas corpus poderá ser impetrado por qualquer pessoa, em seu favor ou de outrem, bem como pelo Ministério Público'),
    ('LEI-CPP', '654', 'Os juízes e os tribunais têm competência para expedir de ofício ordem de habeas corpus'), ('LEI-CPP', '660', 'o juiz decidirá, fundamentadamente, dentro de 24 (vinte e quatro) horas'),
    ('LEI-CPP', '660', 'dar-se-á ao paciente salvo-conduto assinado pelo juiz'), ('LEI-CPP', '653', 'por má-fé ou evidente abuso de poder')])

# ---------------- 60ª leva (25/12/2026, rodada 13 de 100): Júri em números ----------------
JUR = 'CPP, arts. 406 a 497 — procedimento do Júri'
bz('pp-juri-1fase', 'Direito Processual Penal', JUR, 'Júri, 1ª fase: os números', 'RESPOSTA 10 · TESTEMUNHAS 8 · MP 5 · DEBATE 20+10 · TUDO EM 90',
   [['10', 'Resposta à acusação, por escrito, em 10 dias'], ['8', 'Até 8 testemunhas para cada lado'], ['5', 'MP ou querelante fala sobre preliminares e documentos em 5 dias'],
    ['20', 'Alegações orais: 20 minutos, prorrogáveis por mais 10'], ['90', 'A 1ª fase termina em no máximo 90 dias']],
   'Na 1ª fase: 10 dias de resposta, 8 testemunhas e conclusão em até 90 dias.',
   '“Na 1ª fase do Júri, 5 testemunhas” = ERRADO: 5 é no plenário.', 'CPP, arts. 406, 409, 411 e 412',
   [('LEI-CPP', '406', 'para responder a acusação, por escrito, no prazo de 10 (dez) dias'), ('LEI-CPP', '406', 'até o máximo de 8 (oito), na denúncia ou na queixa'),
    ('LEI-CPP', '409', 'sobre preliminares e documentos, em 5 (cinco) dias'), ('LEI-CPP', '411', 'pelo prazo de 20 (vinte) minutos, prorrogáveis por mais 10 (dez)'),
    ('LEI-CPP', '412', 'O procedimento será concluído no prazo máximo de 90 (noventa) dias')])
bz('pp-juri-plenario', 'Direito Processual Penal', JUR, 'Júri, plenário: os números', '5 TESTEMUNHAS · 25 SORTEADOS · 7 NO CONSELHO · 3 RECUSAS · 1H30 + 1H',
   [['5', 'Rol de até 5 testemunhas para o plenário, em 5 dias'], ['25', '25 jurados sorteados; 7 formam o Conselho de Sentença'], ['3', 'Até 3 recusas sem motivo para cada parte, primeiro a defesa'],
    ['1H30', 'Debates: 1h30 para cada parte; réplica e tréplica de 1 hora'], ['+1', 'Mais de um acusado: mais 1 hora e réplica e tréplica em dobro'], ['3D', 'Documento novo só se juntado com 3 dias úteis de antecedência']],
   'Plenário: 25 sorteados, 7 julgam, 3 recusas imotivadas por parte, 1h30 de debate.',
   '“O MP recusa primeiro” = ERRADO: a defesa fala primeiro na recusa.', 'CPP, arts. 422, 447, 468, 477 e 479',
   [('LEI-CPP', '422', 'até o máximo de 5 (cinco)'), ('LEI-CPP', '447', 'por 25 (vinte e cinco) jurados que serão sorteados dentre os alistados, 7 (sete) dos quais constituirão o Conselho de Sentença'),
    ('LEI-CPP', '468', 'a defesa e, depois dela, o Ministério Público poderão recusar os jurados sorteados, até 3 (três) cada parte, sem motivar a recusa'),
    ('LEI-CPP', '477', 'será de uma hora e meia para cada, e de uma hora para a réplica e outro tanto para a tréplica'),
    ('LEI-CPP', '477', 'será acrescido de 1 (uma) hora e elevado ao dobro o da réplica e da tréplica'), ('LEI-CPP', '479', 'com a antecedência mínima de 3 (três) dias úteis')])
bz('pp-jurado', 'Direito Processual Penal', JUR, 'Quem é jurado e o que não se pode dizer', 'MAIOR DE 18 · OBRIGATÓRIO · RECUSA = 1 A 10 SM · NADA DE PRONÚNCIA, ALGEMAS OU SILÊNCIO',
   [['18', 'Cidadãos maiores de 18 anos de notória idoneidade'], ['OBR', 'Serviço obrigatório; recusa injustificada: multa de 1 a 10 salários mínimos'],
    ['NUL', 'Nos debates, citar a pronúncia ou as algemas como argumento de autoridade, ou o silêncio do réu, gera nulidade']],
   'Jurado: maior de 18 e idôneo; nos debates não se usa pronúncia, algemas nem silêncio do réu.',
   '“Jurado precisa ter 21 anos” = ERRADO: maior de 18.', 'CPP, arts. 436 e 478',
   [('LEI-CPP', '436', 'O serviço do júri é obrigatório. O alistamento compreenderá os cidadãos maiores de 18 (dezoito) anos de notória idoneidade'),
    ('LEI-CPP', '436', 'multa no valor de 1 (um) a 10 (dez) salários mínimos'), ('LEI-CPP', '478', 'à determinação do uso de algemas como argumento de autoridade'),
    ('LEI-CPP', '478', 'ao silêncio do acusado ou à ausência de interrogatório por falta de requerimento, em seu prejuízo')])

# ---------------- 61ª leva (25/12/2026, rodada 14 de 100): fim da audiência no rito comum e JECrim ----------------
JEC = 'Lei 9.099/1995, arts. 60 a 83, 88 e 89 — Juizado Especial Criminal'
bz('pp-diligencia', 'Direito Processual Penal', 'CPP, arts. 394 a 405 — procedimento comum', 'Diligência, assistente e gravação', 'DILIGÊNCIA = MEMORIAL EM 5 · SENTENÇA EM 10 · ASSISTENTE 10 MIN · VÍDEO SEM TRANSCRIÇÃO',
   [['DIL', 'Diligência imprescindível: audiência termina sem alegações; depois, memoriais em 5 dias sucessivos e sentença em 10'],
    ['ASS', 'Assistente do MP fala 10 minutos depois do MP, e a defesa ganha o mesmo tempo a mais'], ['REQ', 'Diligências se pedem ao final da audiência, se nascidas da instrução'],
    ['VID', 'Registro audiovisual: cópia às partes, sem necessidade de transcrição']],
   'Diligência imprescindível adia as alegações: memorial em 5 dias e sentença em 10.',
   '“Gravação em vídeo precisa ser transcrita” = ERRADO.', 'CPP, arts. 402 a 405',
   [('LEI-CPP', '402', 'poderão requerer diligências cuja necessidade se origine de circunstâncias ou fatos apurados na instrução'),
    ('LEI-CPP', '404', 'no prazo sucessivo de 5 (cinco) dias, suas alegações finais, por memorial, e, no prazo de 10 (dez) dias, o juiz proferirá a sentença'),
    ('LEI-CPP', '403', 'Ao assistente do Ministério Público, após a manifestação desse, serão concedidos 10 (dez) minutos, prorrogando-se por igual período o tempo de manifestação da defesa'),
    ('LEI-CPP', '405', 'será encaminhado às partes cópia do registro original, sem necessidade de transcrição')])
bz('jecrim-criterios', 'Direito Processual Penal', JEC, 'Critérios do JECrim', 'OSIEC: ORALIDADE, SIMPLICIDADE, INFORMALIDADE, ECONOMIA, CELERIDADE',
   [['O', 'Oralidade'], ['S', 'Simplicidade'], ['I', 'Informalidade'], ['E', 'Economia processual'], ['C', 'Celeridade']],
   'O JECrim busca, sempre que possível, reparar o dano da vítima e aplicar pena não privativa de liberdade.',
   'Competência pelo LUGAR da infração; nulidade só com prejuízo.', 'Lei 9.099/1995, arts. 62, 63 e 65',
   [('LEI-9099', '62', 'pelos critérios da oralidade, simplicidade, informalidade, economia processual e celeridade'),
    ('LEI-9099', '62', 'a reparação dos danos sofridos pela vítima e a aplicação de pena não privativa de liberdade'),
    ('LEI-9099', '63', 'determinada pelo lugar em que foi praticada a infração penal'), ('LEI-9099', '65', 'Não se pronunciará qualquer nulidade sem que tenha havido prejuízo')])
bz('jecrim-citacao', 'Direito Processual Penal', JEC, 'Citação e intimação no JECrim', 'CITAÇÃO PESSOAL · NÃO ACHOU = JUÍZO COMUM · SEM EDITAL',
   [['PES', 'Citação pessoal, no próprio Juizado ou por mandado'], ['COM', 'Acusado não encontrado: peças vão para o juízo comum'],
    ['INT', 'Intimação por correspondência com AR, oficial de justiça ou qualquer meio idôneo'], ['ADV', 'Deve comparecer com advogado; sem ele, defensor público']],
   'No JECrim não há citação por edital: réu não achado, o caso vai para o juízo comum.',
   '“Réu não encontrado é citado por edital no JECrim” = ERRADO.', 'Lei 9.099/1995, arts. 66 a 68',
   [('LEI-9099', '66', 'A citação será pessoal e far-se-á no próprio Juizado, sempre que possível, ou por mandado'),
    ('LEI-9099', '66', 'o Juiz encaminhará as peças existentes ao Juízo comum'), ('LEI-9099', '67', 'por qualquer meio idôneo de comunicação'),
    ('LEI-9099', '68', 'ser-lhe-á designado defensor público')])
bz('jecrim-88', 'Direito Processual Penal', JEC, 'Lesão leve e culposa: representação', 'LEVE OU CULPOSA = REPRESENTAÇÃO',
   [['LEV', 'Lesão corporal leve: depende de representação'], ['CUL', 'Lesão corporal culposa: depende de representação'], ['CON', 'Conexão com crime do juízo comum ou do Júri: transação e composição continuam valendo']],
   'A Lei 9.099 tornou condicionada à representação a ação nas lesões leves e culposas.',
   '“Lesão leve é de ação penal pública incondicionada” = ERRADO pela Lei 9.099.', 'Lei 9.099/1995, arts. 60 e 88',
   [('LEI-9099', '88', 'dependerá de representação a ação penal relativa aos crimes de lesões corporais leves e lesões culposas'),
    ('LEI-9099', '60', 'observar-se-ão os institutos da transação penal e da composição dos danos civis')])

# ---------------- 62ª leva (25/12/2026, rodada 15 de 100): recursos no CPP ----------------
REC = 'CPP, arts. 574 a 646 — recursos'
bz('pp-rese', 'Direito Processual Penal', REC, 'RESE: as decisões que mais caem', 'NÃO RECEBEU · INCOMPETENTE · PRONÚNCIA · FIANÇA E PRISÃO · EXTINGUIU PUNIBILIDADE · HC',
   [['REJ', 'Não receber a denúncia ou a queixa'], ['INC', 'Concluir pela incompetência do juízo'], ['PRO', 'Pronunciar o réu'],
    ['FIA', 'Conceder, negar, arbitrar ou cassar fiança; indeferir ou revogar preventiva; relaxar o flagrante'], ['EXT', 'Decretar a prescrição ou extinguir a punibilidade'], ['HC', 'Conceder ou negar habeas corpus']],
   'Pronúncia e rejeição da denúncia desafiam RESE; a pronúncia só suspende o julgamento.',
   '“Da decisão que RECEBE a denúncia cabe RESE” = ERRADO: só da que não recebe.', 'CPP, arts. 581 e 584',
   [('LEI-CPP', '581', 'que não receber a denúncia ou a queixa'), ('LEI-CPP', '581', 'que concluir pela incompetência do juízo'), ('LEI-CPP', '581', 'que pronunciar o réu'),
    ('LEI-CPP', '581', 'que decretar a prescrição ou julgar, por outro modo, extinta a punibilidade'), ('LEI-CPP', '581', 'que conceder ou negar a ordem de habeas corpus'),
    ('LEI-CPP', '584', 'O recurso da pronúncia suspenderá tão-somente o julgamento')])
bz('pp-infringentes', 'Direito Processual Penal', REC, 'Embargos infringentes e de nulidade', 'NÃO UNÂNIME + CONTRA O RÉU + 10 DIAS',
   [['NU', 'Decisão de 2ª instância não unânime'], ['DES', 'Desfavorável ao réu (só a defesa usa)'], ['10', 'Prazo: 10 dias da publicação do acórdão'], ['PAR', 'Desacordo parcial: só a parte divergente']],
   'Infringentes no CPP só existem para a defesa, contra acórdão não unânime.',
   '“O MP opõe embargos infringentes contra absolvição por maioria” = ERRADO.', 'CPP, art. 609, p. único',
   [('LEI-CPP', '609', 'Quando não for unânime a decisão de segunda instância, desfavorável ao réu, admitem-se embargos infringentes e de nulidade, que poderão ser opostos dentro de 10 (dez) dias'),
    ('LEI-CPP', '609', 'Se o desacordo for parcial, os embargos serão restritos à matéria objeto de divergência')])
bz('pp-revisao', 'Direito Processual Penal', REC, 'Revisão criminal: as 3 hipóteses', 'CONTRA A LEI · PROVA FALSA · PROVA NOVA',
   [['LEI', 'Sentença condenatória contrária ao texto expresso da lei penal ou à evidência dos autos'], ['FAL', 'Fundada em depoimento, exame ou documento comprovadamente falso'],
    ['NOV', 'Depois da sentença, novas provas de inocência ou de causa de diminuição especial da pena']],
   'Revisão criminal é só a favor do condenado e só de processo findo.',
   '“Revisão criminal para condenar quem foi absolvido” = ERRADO.', 'CPP, art. 621',
   [('LEI-CPP', '621', 'A revisão dos processos findos será admitida'), ('LEI-CPP', '621', 'contrária ao texto expresso da lei penal ou à evidência dos autos'),
    ('LEI-CPP', '621', 'em depoimentos, exames ou documentos comprovadamente falsos'), ('LEI-CPP', '621', 'se descobrirem novas provas de inocência do condenado')])

# ---------------- 63ª leva (25/12/2026, rodada 16 de 100): citação no CPP e audiência preliminar no JECrim ----------------
CIT = 'CPP, arts. 351 a 372 — citações e intimações'
bz('pp-precatoria', 'Direito Processual Penal', CIT, 'Carta precatória: itinerante e réu escondido', 'RÉU EM OUTRA COMARCA = REMETE ADIANTE · OCULTO = VOLTA PARA A HORA CERTA',
   [['MAN', 'Réu no território do juiz: citação por mandado'], ['ITI', 'Réu está em outra jurisdição: o deprecado remete ao outro juiz, se houver tempo (itinerante)'],
    ['OCU', 'Oficial certifica que o réu se oculta: devolve a precatória para citação com hora certa'], ['URG', 'Urgência: precatória por via telegráfica']],
   'A precatória anda atrás do réu; se ele se esconde, volta para a citação com hora certa.',
   '“Réu oculto em outra comarca é citado por edital” = ERRADO: hora certa (art. 362).', 'CPP, arts. 351 e 355',
   [('LEI-CPP', '351', 'A citação inicial far-se-á por mandado, quando o réu estiver no território sujeito à jurisdição do juiz'),
    ('LEI-CPP', '355', 'a este remeterá o juiz deprecado os autos para efetivação da diligência, desde que haja tempo para fazer-se a citação'),
    ('LEI-CPP', '355', 'Certificado pelo oficial de justiça que o réu se oculta para não ser citado, a precatória será imediatamente devolvida, para o fim previsto no art. 362')])
bz('pp-formacao', 'Direito Processual Penal', CIT, 'Quando o processo se completa e o edital', 'COMPLETA COM A CITAÇÃO · EDITAL CONTA DA PUBLICAÇÃO · DEFENSOR PELO DIÁRIO COM O NOME DO RÉU',
   [['CIT', 'O processo completa a formação com a citação do acusado'], ['EDI', 'Não encontrado: citação por edital; o prazo conta da publicação na imprensa ou da afixação'],
    ['VOL', 'Citado por edital que comparece a qualquer tempo: segue o procedimento dos arts. 394 e seguintes'], ['INT', 'Defensor constituído é intimado por publicação, com o nome do acusado, sob pena de nulidade']],
   'Processo penal se completa com a citação; o edital conta da publicação ou da afixação.',
   '“O processo penal se completa com o recebimento da denúncia” = ERRADO.', 'CPP, arts. 363, 365 e 370',
   [('LEI-CPP', '363', 'O processo terá completada a sua formação quando realizada a citação do acusado'), ('LEI-CPP', '363', 'Não sendo encontrado o acusado, será procedida a citação por edital'),
    ('LEI-CPP', '365', 'que será contado do dia da publicação do edital na imprensa, se houver, ou da sua afixação'),
    ('LEI-CPP', '370', 'incluindo, sob pena de nulidade, o nome do acusado')])
bz('jecrim-preliminar', 'Direito Processual Penal', JEC, 'Audiência preliminar e conciliador', 'MP + AUTOR + VÍTIMA + ADVOGADOS · CONCILIADOR: BACHAREL, FORA DA JUSTIÇA CRIMINAL',
   [['QUE', 'Presentes MP, autor do fato, vítima e, se possível, responsável civil, com advogados'], ['ESC', 'O juiz esclarece sobre composição dos danos e transação penal'],
    ['CON', 'Conciliação pelo juiz ou por conciliador sob sua orientação'], ['REC', 'Conciliador: preferentemente bacharel em Direito, excluídos os que atuam na Justiça Criminal'],
    ['DAT', 'Sem audiência imediata: data próxima, da qual os dois saem cientes']],
   'Na audiência preliminar se tenta primeiro a composição dos danos, depois a transação penal.',
   '“Servidor do cartório criminal pode ser conciliador” = ERRADO: excluídos os da Justiça Criminal.', 'Lei 9.099/1995, arts. 70, 72 e 73',
   [('LEI-9099', '72', 'o Juiz esclarecerá sobre a possibilidade da composição dos danos e da aceitação da proposta de aplicação imediata de pena não privativa de liberdade'),
    ('LEI-9099', '73', 'A conciliação será conduzida pelo Juiz ou por conciliador sob sua orientação'),
    ('LEI-9099', '73', 'preferentemente entre bacharéis em Direito, excluídos os que exerçam funções na administração da Justiça Criminal'),
    ('LEI-9099', '70', 'será designada data próxima, da qual ambos sairão cientes')])

# ---------------- 64ª leva (25/12/2026, rodada 17 de 100): suspeição no CPP e rito do JECrim ----------------
bz('pp-susp-6', 'Direito Processual Penal', 'CPP, arts. 251 a 258 e 274 — juiz, Ministério Público, impedimentos e suspeições', 'As 6 suspeições do juiz', 'AMIGO · ANÁLOGO · DEMANDA · CONSELHO · CREDOR · SÓCIO',
   [['AMI', 'Amigo íntimo ou inimigo capital de qualquer das partes'], ['ANA', 'Ele, cônjuge, ascendente ou descendente responde a processo por fato análogo controvertido'],
    ['DEM', 'Ele ou parente até o 3º grau tem demanda a ser julgada por qualquer das partes'], ['CON', 'Aconselhou qualquer das partes'], ['CRE', 'Credor, devedor, tutor ou curador de parte'],
    ['SOC', 'Sócio, acionista ou administrador de sociedade interessada'], ['COL', 'Juízes parentes até o 3º grau não servem no mesmo colegiado; serventuários seguem as regras de suspeição']],
   'Suspeição é vínculo subjetivo com a parte; se o juiz não se declara, a parte pode recusá-lo.',
   '“Juiz sócio de empresa interessada é impedido” = ERRADO: é suspeito (art. 254, VI).', 'CPP, arts. 253, 254 e 274',
   [('LEI-CPP', '254', 'se for amigo íntimo ou inimigo capital de qualquer deles'), ('LEI-CPP', '254', 'estiver respondendo a processo por fato análogo, sobre cujo caráter criminoso haja controvérsia'),
    ('LEI-CPP', '254', 'se tiver aconselhado qualquer das partes'), ('LEI-CPP', '254', 'se for sócio, acionista ou administrador de sociedade interessada no processo'),
    ('LEI-CPP', '253', 'Nos juízos coletivos, não poderão servir no mesmo processo os juízes que forem entre si parentes'),
    ('LEI-CPP', '274', 'estendem-se aos serventuários e funcionários da justiça')])
bz('jecrim-rito', 'Direito Processual Penal', JEC, 'Rito do JECrim: denúncia oral até embargos', 'DENÚNCIA ORAL SEM INQUÉRITO · CÓPIA CITA · NADA SE ADIA · ED 5 DIAS INTERROMPEM',
   [['ORA', 'Sem transação: denúncia oral, com base no termo circunstanciado, sem inquérito policial'], ['CIT', 'Recebe cópia da denúncia e fica citado, já ciente da audiência'],
    ['ADI', 'Nenhum ato é adiado; se preciso, condução coercitiva'], ['ED', 'Embargos de declaração em 5 dias, escritos ou orais; interrompem o prazo do recurso']],
   'No JECrim a denúncia é oral e dispensa inquérito; os embargos interrompem o prazo.',
   '“No JECrim os embargos de declaração suspendem o prazo” = ERRADO: interrompem.', 'Lei 9.099/1995, arts. 77, 78, 80 e 83',
   [('LEI-9099', '77', 'o Ministério Público oferecerá ao Juiz, de imediato, denúncia oral'), ('LEI-9099', '77', 'com dispensa do inquérito policial'),
    ('LEI-9099', '78', 'entregando-se cópia ao acusado, que com ela ficará citado'), ('LEI-9099', '80', 'Nenhum ato será adiado'),
    ('LEI-9099', '83', 'no prazo de cinco dias, contados da ciência da decisão'), ('LEI-9099', '83', 'Os embargos de declaração interrompem o prazo para a interposição de recurso')])

# ---------------- 65ª leva (25/12/2026, rodada 18 de 100): liquidação e cumprimento de sentença no CPC ----------------
CUM = 'CPC, arts. 509 a 538 — liquidação e cumprimento de sentença'
bz('cpc-liquida', 'Direito Processual Civil', CUM, 'Liquidação: arbitramento x procedimento comum', 'FATO NOVO = COMUM · CÁLCULO = CUMPRE JÁ · LIDE NÃO SE REDISCUTE',
   [['ARB', 'Arbitramento: determinado na sentença, convencionado ou exigido pela natureza do objeto'], ['COM', 'Procedimento comum: precisa alegar e provar fato novo; contestação em 15 dias'],
    ['CAL', 'Só cálculo aritmético: não há liquidação, o credor já pede o cumprimento'], ['MIS', 'Parte líquida e parte ilíquida: executa uma e liquida a outra ao mesmo tempo'], ['VED', 'É vedado rediscutir a lide ou modificar a sentença']],
   'Liquida-se por arbitramento ou pelo procedimento comum; mero cálculo já vai direto ao cumprimento.',
   '“Na liquidação o juiz pode corrigir a sentença” = ERRADO: é vedado.', 'CPC, arts. 509 e 511',
   [('LEI-CPC', '509', 'por arbitramento, quando determinado pela sentença, convencionado pelas partes ou exigido pela natureza do objeto da liquidação'),
    ('LEI-CPC', '509', 'pelo procedimento comum, quando houver necessidade de alegar e provar fato novo'),
    ('LEI-CPC', '509', 'Quando a apuração do valor depender apenas de cálculo aritmético, o credor poderá promover, desde logo, o cumprimento da sentença'),
    ('LEI-CPC', '509', 'Na liquidação é vedado discutir de novo a lide ou modificar a sentença que a julgou'), ('LEI-CPC', '511', 'apresentar contestação no prazo de 15 (quinze) dias')])
bz('cpc-titulos-jud', 'Direito Processual Civil', CUM, 'Títulos executivos judiciais que caem', 'DECISÃO CÍVEL · ACORDO (JUDICIAL OU NÃO) · PARTILHA · PENAL TRANSITADA · ARBITRAL · ESTRANGEIRA PELO STJ',
   [['DEC', 'Decisão cível que reconhece obrigação de pagar, fazer, não fazer ou entregar'], ['HOM', 'Homologação de autocomposição judicial ou extrajudicial'],
    ['PEN', 'Sentença penal condenatória transitada em julgado'], ['ARB', 'Sentença arbitral'], ['EST', 'Sentença estrangeira homologada pelo STJ'],
    ['JUI', 'Penal, arbitral e estrangeira: cumpre-se no juízo cível competente']],
   'Sentença arbitral e sentença penal transitada são títulos JUDICIAIS, cumpridos no juízo cível.',
   '“Sentença arbitral é título extrajudicial” = ERRADO.', 'CPC, arts. 515 e 516',
   [('LEI-CPC', '515', 'a decisão homologatória de autocomposição extrajudicial de qualquer natureza'), ('LEI-CPC', '515', 'a sentença penal condenatória transitada em julgado'),
    ('LEI-CPC', '515', 'a sentença arbitral'), ('LEI-CPC', '515', 'a sentença estrangeira homologada pelo Superior Tribunal de Justiça'),
    ('LEI-CPC', '516', 'o juízo cível competente, quando se tratar de sentença penal condenatória, de sentença arbitral, de sentença estrangeira')])
bz('cpc-impugnacao', 'Direito Processual Civil', CUM, 'Impugnação ao cumprimento', '15 + 15 · SEM PENHORA · NOS PRÓPRIOS AUTOS',
   [['15', 'Não pagou em 15 dias: começa outro prazo de 15 para impugnar'], ['PEN', 'Independe de penhora ou de nova intimação'],
    ['ALE', 'Alega: citação nula na revelia, ilegitimidade, inexigibilidade, penhora incorreta, excesso, incompetência, pagamento ou prescrição supervenientes'],
    ['PRO', 'Transitada em julgado, a decisão pode ir a protesto depois dos 15 dias de pagamento voluntário']],
   'A impugnação vem nos próprios autos, 15 dias depois do prazo de pagamento, sem exigir penhora.',
   '“Impugnação só depois da penhora” = ERRADO.', 'CPC, arts. 517 e 525',
   [('LEI-CPC', '525', 'inicia-se o prazo de 15 (quinze) dias para que o executado, independentemente de penhora ou nova intimação, apresente, nos próprios autos, sua impugnação'),
    ('LEI-CPC', '525', 'excesso de execução ou cumulação indevida de execuções'), ('LEI-CPC', '525', 'desde que supervenientes à sentença'),
    ('LEI-CPC', '517', 'depois de transcorrido o prazo para pagamento voluntário previsto no art. 523')])
bz('cpc-provisorio', 'Direito Processual Civil', CUM, 'Cumprimento provisório', 'RISCO DO EXEQUENTE · REFORMOU = VOLTA AO ESTADO ANTERIOR · LEVANTAR DINHEIRO = CAUÇÃO',
   [['RES', 'Corre por iniciativa e responsabilidade do exequente, que repara os danos se a sentença cair'], ['VOL', 'Decisão que modifica ou anula: fica sem efeito e as partes voltam ao estado anterior'],
    ['PAR', 'Reforma parcial: só naquela parte'], ['CAU', 'Levantar dinheiro ou alienar bens depende de caução']],
   'Provisório funciona como o definitivo, mas o exequente responde pelos danos se a sentença cair.',
   '“No provisório, o levantamento de dinheiro dispensa caução sempre” = ERRADO.', 'CPC, art. 520',
   [('LEI-CPC', '520', 'corre por iniciativa e responsabilidade do exequente, que se obriga, se a sentença for reformada, a reparar os danos que o executado haja sofrido'),
    ('LEI-CPC', '520', 'restituindo-se as partes ao estado anterior'), ('LEI-CPC', '520', 'somente nesta ficará sem efeito a execução'), ('LEI-CPC', '520', 'o levantamento de depósito em dinheiro')])

# ---------------- 66ª leva (25/12/2026, rodada 19 de 100): cartas, citação e intimação no CPC ----------------
COMU = 'CPC, arts. 236 a 275 — comunicação dos atos: cartas, citação e intimações'
bz('cpc-cartas', 'Direito Processual Civil', COMU, 'As 4 cartas', 'ORPA: ORDEM, ROGATÓRIA, PRECATÓRIA, ARBITRAL',
   [['O', 'Ordem: do tribunal para juízo a ele vinculado'], ['R', 'Rogatória: para órgão jurisdicional estrangeiro'], ['P', 'Precatória: entre órgãos brasileiros de competência territorial diversa'],
    ['A', 'Arbitral: pedido de cooperação vindo do juízo arbitral'], ['VID', 'Também se admite ato por videoconferência']],
   'Carta é para ato fora dos limites territoriais; quem manda define o nome.',
   'Tribunal → juiz vinculado = carta de ORDEM, não precatória.', 'CPC, arts. 236 e 237',
   [('LEI-CPC', '237', 'de ordem, pelo tribunal'), ('LEI-CPC', '237', 'rogatória, para que órgão jurisdicional estrangeiro pratique ato de cooperação jurídica internacional'),
    ('LEI-CPC', '237', 'precatória, para que órgão jurisdicional brasileiro pratique ou determine o cumprimento'), ('LEI-CPC', '237', 'arbitral, para que órgão do Poder Judiciário pratique'),
    ('LEI-CPC', '236', 'Admite-se a prática de atos processuais por meio de videoconferência')])
bz('cpc-citacao-val', 'Direito Processual Civil', COMU, 'Citação: conceito, prazo e quando se dispensa', 'INTEGRA A RELAÇÃO · 45 DIAS · DISPENSA NO INDEFERIMENTO E NA IMPROCEDÊNCIA LIMINAR · COMPARECEU, SUPRIU',
   [['CON', 'Convoca réu, executado ou interessado para integrar a relação processual'], ['45', 'Efetivada em até 45 dias da propositura'],
    ['DIS', 'Indispensável, salvo indeferimento da inicial ou improcedência liminar'], ['ESP', 'Comparecimento espontâneo supre a falta ou nulidade; o prazo corre dali']],
   'Sem citação o processo não vale, salvo quando o juiz indefere a inicial ou julga improcedente de plano.',
   '“Comparecimento espontâneo não supre a nulidade da citação” = ERRADO.', 'CPC, arts. 238 e 239',
   [('LEI-CPC', '238', 'para integrar a relação processual'), ('LEI-CPC', '238', 'A citação será efetivada em até 45 (quarenta e cinco) dias a partir da propositura da ação'),
    ('LEI-CPC', '239', 'ressalvadas as hipóteses de indeferimento da petição inicial ou de improcedência liminar do pedido'),
    ('LEI-CPC', '239', 'O comparecimento espontâneo do réu ou do executado supre a falta ou a nulidade da citação')])
bz('cpc-correio-nao', 'Direito Processual Civil', COMU, 'Quando não se cita pelo correio', 'ESTADO · INCAPAZ · PÚBLICO · SEM ENTREGA · AUTOR PEDE',
   [['EST', 'Ações de estado'], ['INC', 'Citando incapaz'], ['PUB', 'Citando pessoa de direito público'], ['SEM', 'Local sem entrega domiciliar de correspondência'],
    ['AUT', 'O autor justificadamente pede outra forma'], ['OFI', 'Correio frustrado: oficial de justiça']],
   'A regra é citação eletrônica ou pelo correio; nessas 5 hipóteses, não.',
   '“Município pode ser citado pelo correio” = ERRADO.', 'CPC, arts. 247 e 249',
   [('LEI-CPC', '247', 'A citação será feita por meio eletrônico ou pelo correio para qualquer comarca do País, exceto'), ('LEI-CPC', '247', 'quando o citando for incapaz'),
    ('LEI-CPC', '247', 'quando o citando for pessoa de direito público'), ('LEI-CPC', '247', 'quando o citando residir em local não atendido pela entrega domiciliar de correspondência'),
    ('LEI-CPC', '249', 'ou quando frustrada a citação pelo correio')])
bz('cpc-intimacao', 'Direito Processual Civil', COMU, 'Intimação no CPC', 'ELETRÔNICA · SENÃO DIÁRIO COM NOMES E OAB · ENDEREÇO DOS AUTOS VALE',
   [['CON', 'Dá ciência dos atos e termos do processo'], ['ELE', 'Sempre que possível, por meio eletrônico'], ['PUB', 'Publicação: nomes das partes e dos advogados com OAB, sob pena de nulidade'],
    ['ADV', 'Advogado pode intimar o da outra parte pelo correio'], ['END', 'Mudou de endereço sem avisar: vale a intimação no endereço dos autos'], ['ENT', 'Entes públicos: pela advocacia pública']],
   'Intimação eletrônica é a regra; na publicação, faltar o nome da parte ou do advogado anula.',
   '“A parte que mudou de endereço sem comunicar não pode ser intimada no antigo” = ERRADO.', 'CPC, arts. 269, 270, 272 e 274',
   [('LEI-CPC', '269', 'Intimação é o ato pelo qual se dá ciência a alguém dos atos e dos termos do processo'), ('LEI-CPC', '270', 'As intimações realizam-se, sempre que possível, por meio eletrônico'),
    ('LEI-CPC', '272', 'Sob pena de nulidade, é indispensável que da publicação constem os nomes das partes e de seus advogados'),
    ('LEI-CPC', '269', 'É facultado aos advogados promover a intimação do advogado da outra parte por meio do correio'),
    ('LEI-CPC', '274', 'Presumem-se válidas as intimações dirigidas ao endereço constante dos autos')])

# ---------------- 67ª leva (25/12/2026, rodada 20 de 100): recursos no CPC ----------------
RCC = 'CPC, arts. 994 a 1.026 — recursos'
bz('cpc-preparo', 'Direito Processual Civil', RCC, 'Preparo e deserção', 'COMPROVA NO ATO · FALTOU UM POUCO = 5 DIAS · ENTE PÚBLICO E MP NÃO PAGAM · AUTOS ELETRÔNICOS SEM PORTE',
   [['ATO', 'Preparo comprovado no ato de interposição, sob pena de deserção'], ['INS', 'Preparo insuficiente: intimado, completa em 5 dias'],
    ['DIS', 'Dispensados: MP, União, Estados, DF, Municípios, autarquias e isentos'], ['ELE', 'Autos eletrônicos: sem porte de remessa e retorno']],
   'Preparo insuficiente não gera deserção imediata: o recorrente tem 5 dias para completar.',
   '“Preparo insuficiente = deserção na hora” = ERRADO.', 'CPC, art. 1.007',
   [('LEI-CPC', '1.007', 'o recorrente comprovará, quando exigido pela legislação pertinente, o respectivo preparo, inclusive porte de remessa e de retorno, sob pena de deserção'),
    ('LEI-CPC', '1.007', 'não vier a supri-lo no prazo de 5 (cinco) dias'), ('LEI-CPC', '1.007', 'os recursos interpostos pelo Ministério Público, pela União, pelo Distrito Federal, pelos Estados, pelos Municípios'),
    ('LEI-CPC', '1.007', 'É dispensado o recolhimento do porte de remessa e de retorno no processo em autos eletrônicos')])
bz('cpc-tempestivo', 'Direito Processual Civil', RCC, 'De quando conta o prazo do recurso', 'DA INTIMAÇÃO · DECIDIU NA AUDIÊNCIA = INTIMADO ALI · CORREIO = DATA DA POSTAGEM',
   [['INT', 'Conta da intimação do advogado, Advocacia Pública, Defensoria ou MP'], ['AUD', 'Decisão proferida em audiência: intimados na própria audiência'], ['POS', 'Recurso pelo correio: vale a data de postagem']],
   'O prazo do recurso conta da intimação; decisão na audiência já intima ali mesmo.',
   '“Recurso pelo correio: vale a data em que chegou ao fórum” = ERRADO: data de postagem.', 'CPC, art. 1.003',
   [('LEI-CPC', '1.003', 'O prazo para interposição de recurso conta-se da data em que os advogados'), ('LEI-CPC', '1.003', 'considerar-se-ão intimados em audiência quando nesta for proferida a decisão'),
    ('LEI-CPC', '1.003', 'será considerada como data de interposição a data de postagem')])
bz('cpc-devolutivo', 'Direito Processual Civil', RCC, 'Apelação: o que o tribunal julga e a causa madura', 'DEVOLVE O IMPUGNADO · CAUSA MADURA = TRIBUNAL JULGA O MÉRITO',
   [['DEV', 'Devolve a matéria impugnada e todas as questões do capítulo impugnado'], ['FUN', 'Juiz acolheu um só fundamento: os outros também sobem'],
    ['MAD', 'Processo em condições: o tribunal julga o mérito ao reformar sentença sem mérito (485), anular sentença incongruente ou suprir pedido omitido']],
   'Reformada a sentença terminativa e com a causa madura, o tribunal decide o mérito desde logo.',
   '“O tribunal sempre devolve ao juiz para julgar o mérito” = ERRADO: causa madura.', 'CPC, art. 1.013',
   [('LEI-CPC', '1.013', 'A apelação devolverá ao tribunal o conhecimento da matéria impugnada'),
    ('LEI-CPC', '1.013', 'Quando o pedido ou a defesa tiver mais de um fundamento e o juiz acolher apenas um deles, a apelação devolverá ao tribunal o conhecimento dos demais'),
    ('LEI-CPC', '1.013', 'o tribunal deve decidir desde logo o mérito quando')])
bz('cpc-agravo-interno', 'Direito Processual Civil', RCC, 'Agravo interno', 'CONTRA O RELATOR · VAI AO COLEGIADO · 15 DIAS DE RESPOSTA · NÃO PODE SÓ COPIAR',
   [['REL', 'Contra decisão do relator, para o órgão colegiado'], ['ESP', 'Impugna especificadamente os fundamentos da decisão'], ['15', 'Agravado responde em 15 dias; sem retratação, vai à pauta'],
    ['COP', 'Relator não pode só reproduzir a decisão agravada para negar'], ['ED', 'ED contra decisão do relator podem ser conhecidos como agravo interno, com 5 dias para ajustar as razões']],
   'Decisão monocrática do relator se ataca por agravo interno ao colegiado.',
   '“Contra decisão do relator cabe agravo de instrumento” = ERRADO: agravo interno.', 'CPC, arts. 1.021 e 1.024',
   [('LEI-CPC', '1.021', 'Contra decisão proferida pelo relator caberá agravo interno para o respectivo órgão colegiado'),
    ('LEI-CPC', '1.021', 'impugnará especificadamente os fundamentos da decisão agravada'), ('LEI-CPC', '1.021', 'manifestar-se sobre o recurso no prazo de 15 (quinze) dias'),
    ('LEI-CPC', '1.021', 'É vedado ao relator limitar-se à reprodução dos fundamentos da decisão agravada'),
    ('LEI-CPC', '1.024', 'O órgão julgador conhecerá dos embargos de declaração como agravo interno se entender ser este o recurso cabível')])

# ---------------- 68ª leva (25/12/2026, rodada 21 de 100): Juizado Especial Cível, arts. 3º a 19 ----------------
JEC9 = 'Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível'
bz('je-foro', 'Direito Processual Civil', JEC9, 'Foro competente no Juizado Cível', 'RÉU (SEMPRE PODE) · LUGAR DA OBRIGAÇÃO · DANO = DOMICÍLIO DO AUTOR OU LOCAL DO FATO',
   [['REU', 'Domicílio do réu, ou onde ele trabalha ou tem estabelecimento, filial ou escritório'], ['OBR', 'Lugar onde a obrigação deve ser satisfeita'],
    ['DAN', 'Reparação de dano: domicílio do autor ou local do ato ou fato'], ['SEM', 'Em qualquer caso, pode-se propor no foro do réu']],
   'O foro do réu sempre serve; na reparação de dano, o autor pode usar o próprio domicílio.',
   '“Na ação de reparação de dano, só o foro do réu” = ERRADO.', 'Lei 9.099/1995, art. 4º',
   [('LEI-9099', '4', 'do domicílio do réu ou, a critério do autor, do local onde aquele exerça atividades profissionais ou econômicas'),
    ('LEI-9099', '4', 'do lugar onde a obrigação deva ser satisfeita'), ('LEI-9099', '4', 'do domicílio do autor ou do local do ato ou fato, nas ações para reparação de dano de qualquer natureza'),
    ('LEI-9099', '4', 'Em qualquer hipótese, poderá a ação ser proposta no foro previsto no inciso I deste artigo')])
bz('je-auxiliares', 'Direito Processual Civil', JEC9, 'Conciliador, juiz leigo e terceiros', 'CONCILIADOR = BACHAREL · LEIGO = ADVOGADO COM MAIS DE 5 ANOS · SEM INTERVENÇÃO DE TERCEIRO · LITISCONSÓRCIO SIM',
   [['CON', 'Conciliador: preferentemente bacharel em Direito'], ['LEI', 'Juiz leigo: advogado com mais de 5 anos de experiência; não advoga nos Juizados enquanto exerce'],
    ['TER', 'Nenhuma intervenção de terceiro nem assistência'], ['LIT', 'Litisconsórcio é admitido']],
   'No JEC não cabe intervenção de terceiro nem assistência, mas cabe litisconsórcio.',
   '“Juiz leigo: bacharel com 2 anos” = ERRADO: advogado com mais de 5 anos.', 'Lei 9.099/1995, arts. 7º e 10',
   [('LEI-9099', '7', 'entre advogados com mais de cinco anos de experiência'), ('LEI-9099', '7', 'ficarão impedidos de exercer a advocacia perante os Juizados Especiais'),
    ('LEI-9099', '10', 'Não se admitirá, no processo, qualquer forma de intervenção de terceiro nem de assistência. Admitir-se-á o litisconsórcio')])
bz('je-pedido', 'Direito Processual Civil', JEC9, 'Pedido no Juizado Cível', 'ESCRITO OU ORAL · GENÉRICO SE NÃO DER · CUMULADO SÓ SE CONEXO E DENTRO DO TETO · CONCILIAÇÃO EM 15 DIAS',
   [['ORA', 'Pedido escrito ou oral à Secretaria; o oral é reduzido a escrito'], ['GEN', 'Pedido genérico quando não der para determinar a extensão da obrigação'],
    ['CUM', 'Alternativos ou cumulados; cumulados só se conexos e a soma dentro do limite'], ['15', 'Sessão de conciliação em 15 dias, sem distribuição e autuação'],
    ['JUN', 'As duas partes compareceram juntas: conciliação na hora, sem citação']],
   'No JEC o pedido pode ser oral; registrado, a conciliação fica em até 15 dias.',
   '“Pedido oral não é admitido no Juizado” = ERRADO.', 'Lei 9.099/1995, arts. 14 a 17',
   [('LEI-9099', '14', 'O processo instaurar-se-á com a apresentação do pedido, escrito ou oral, à Secretaria do Juizado'),
    ('LEI-9099', '14', 'É lícito formular pedido genérico quando não for possível determinar, desde logo, a extensão da obrigação'),
    ('LEI-9099', '15', 'desde que conexos e a soma não ultrapasse o limite fixado naquele dispositivo'), ('LEI-9099', '16', 'a realizar-se no prazo de quinze dias'),
    ('LEI-9099', '17', 'dispensados o registro prévio de pedido e a citação')])
bz('je-competencia', 'Direito Processual Civil', JEC9, 'O que o Juizado Cível julga', '40 SM · DESPEJO PARA USO PRÓPRIO · POSSESSÓRIA DE IMÓVEL ATÉ 40 SM · EXECUTA TÍTULO EXTRAJUDICIAL ATÉ 40',
   [['40', 'Causas até 40 salários mínimos'], ['DES', 'Ação de despejo para uso próprio'], ['POS', 'Possessórias sobre imóveis até 40 salários mínimos'],
    ['EXE', 'Executa seus julgados e títulos extrajudiciais até 40 salários mínimos'], ['JUI', 'O juiz pode dar especial valor às regras de experiência e decidir de modo justo e equânime']],
   'Despejo no JEC só para uso próprio; possessória só de imóvel dentro do teto.',
   '“Qualquer despejo cabe no Juizado” = ERRADO: só para uso próprio.', 'Lei 9.099/1995, arts. 3º, 5º e 6º',
   [('LEI-9099', '3', 'as causas cujo valor não exceda a quarenta vezes o salário mínimo'), ('LEI-9099', '3', 'a ação de despejo para uso próprio'),
    ('LEI-9099', '3', 'as ações possessórias sobre bens imóveis de valor não excedente ao fixado no inciso I deste artigo'),
    ('LEI-9099', '3', 'dos títulos executivos extrajudiciais, no valor de até quarenta vezes o salário mínimo'), ('LEI-9099', '6', 'a decisão que reputar mais justa e equânime')])

# ---------------- 69ª leva (25/12/2026, rodada 22 de 100): Juizado Especial da Fazenda Pública ----------------
JFP = 'Lei 12.153/2009 — Juizados Especiais da Fazenda Pública'
bz('jfp-leigo', 'Direito Processual Civil', JFP, 'Juiz leigo: Fazenda x Cível', 'FAZENDA = MAIS DE 2 ANOS · CÍVEL = MAIS DE 5 ANOS',
   [['FAZ', 'Juizado da Fazenda: advogado com mais de 2 anos de experiência'], ['CIV', 'Juizado Cível (9.099): advogado com mais de 5 anos'],
    ['IMP', 'Leigo da Fazenda não advoga em NENHUM Juizado da Fazenda do território nacional'], ['CON', 'Conciliador: preferentemente bacharel; conduz a conciliação e pode ouvir partes e testemunhas']],
   'A experiência do juiz leigo muda: 2 anos na Fazenda, 5 no Cível.',
   'Troca de 2 por 5 entre as leis é a pegadinha clássica.', 'Lei 12.153/2009, arts. 15 e 16; Lei 9.099/1995, art. 7º',
   [('LEI-12153', '15', 'entre advogados com mais de 2 (dois) anos de experiência'), ('LEI-9099', '7', 'entre advogados com mais de cinco anos de experiência'),
    ('LEI-12153', '15', 'perante todos os Juizados Especiais da Fazenda Pública instalados em território nacional'),
    ('LEI-12153', '16', 'ouvir as partes e testemunhas sobre os contornos fáticos da controvérsia')])
bz('jfp-turmas', 'Direito Processual Civil', JFP, 'Turma recursal e uniformização', 'JUÍZES DE 1º GRAU · MANDATO DE 2 ANOS · SEM RECONDUÇÃO · DIVERGÊNCIA = UNIFORMIZAÇÃO',
   [['COM', 'Juízes em exercício no 1º grau, preferencialmente do Sistema dos Juizados'], ['MAN', 'Mandato de 2 anos; designação por antiguidade e merecimento'],
    ['REC', 'Recondução proibida, salvo se não houver outro juiz na sede'], ['UNI', 'Divergência entre Turmas sobre direito material: pedido de uniformização'],
    ['STJ', 'Turmas de Estados diferentes ou contra súmula do STJ: julga o STJ']],
   'Turma recursal é de juízes de 1º grau, com mandato de 2 anos e sem recondução.',
   '“Turma recursal é formada por desembargadores” = ERRADO.', 'Lei 12.153/2009, arts. 17 e 18',
   [('LEI-12153', '17', 'são compostas por juízes em exercício no primeiro grau de jurisdição'), ('LEI-12153', '17', 'com mandato de 2 (dois) anos'),
    ('LEI-12153', '17', 'Não será permitida a recondução, salvo quando não houver outro juiz na sede da Turma Recursal'),
    ('LEI-12153', '18', 'quando houver divergência entre decisões proferidas por Turmas Recursais sobre questões de direito material'),
    ('LEI-12153', '18', 'em contrariedade com súmula do Superior Tribunal de Justiça')])
bz('jfp-atos', 'Direito Processual Civil', JFP, 'Laudo, acordo e cumprimento na Fazenda', 'LAUDO 5 DIAS ANTES · REPRESENTANTE PODE CONCILIAR · FAZER = OFÍCIO DO JUIZ',
   [['LAU', 'Perito nomeado entrega o laudo até 5 dias antes da audiência'], ['CON', 'O representante do ente pode conciliar, transigir ou desistir, nos termos da lei do ente'],
    ['FAZ', 'Fazer, não fazer ou entregar coisa: cumpre-se por ofício do juiz à autoridade citada'], ['INS', 'Instalados pelos Tribunais de Justiça; pode haver Juizado Adjunto']],
   'Obrigação de fazer contra a Fazenda se cumpre por ofício; laudo chega 5 dias antes da audiência.',
   '“Procurador do ente nunca pode transigir no Juizado” = ERRADO: pode, nos termos da lei do ente.', 'Lei 12.153/2009, arts. 8º, 10, 12 e 14',
   [('LEI-12153', '10', 'que apresentará o laudo até 5 (cinco) dias antes da audiência'), ('LEI-12153', '8', 'poderão conciliar, transigir ou desistir'),
    ('LEI-12153', '12', 'será efetuado mediante ofício do juiz à autoridade citada para a causa'),
    ('LEI-12153', '14', 'Os Juizados Especiais da Fazenda Pública serão instalados pelos Tribunais de Justiça dos Estados e do Distrito Federal')])

# ---------------- 70ª leva (25/12/2026, rodada 23 de 100): forma e tempo dos atos no CPC ----------------
ATO = 'CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais'
bz('cpc-negocio', 'Direito Processual Civil', ATO, 'Negócio processual e calendário', 'AUTOCOMPOSIÇÃO + PARTES CAPAZES · CALENDÁRIO VINCULA TODOS E DISPENSA INTIMAÇÃO',
   [['NEG', 'Direitos que admitem autocomposição e partes plenamente capazes: podem ajustar o procedimento, antes ou durante o processo'],
    ['CON', 'O juiz só recusa em caso de nulidade, abuso em contrato de adesão ou vulnerabilidade'], ['CAL', 'Calendário: de comum acordo, vincula partes e juiz; só muda em caso excepcional'],
    ['INT', 'Atos com data no calendário dispensam intimação'], ['FOR', 'Atos não têm forma determinada, salvo exigência expressa: vale o que cumpre a finalidade']],
   'Partes capazes podem combinar o procedimento; o calendário fixado obriga até o juiz.',
   '“O calendário processual pode ser imposto pelo juiz sozinho” = ERRADO: é de comum acordo.', 'CPC, arts. 188, 190 e 191',
   [('LEI-CPC', '190', 'é lícito às partes plenamente capazes estipular mudanças no procedimento'), ('LEI-CPC', '190', 'antes ou durante o processo'),
    ('LEI-CPC', '191', 'De comum acordo, o juiz e as partes podem fixar calendário'), ('LEI-CPC', '191', 'O calendário vincula as partes e o juiz'),
    ('LEI-CPC', '191', 'Dispensa-se a intimação das partes para a prática de ato processual ou a realização de audiência cujas datas tiverem sido designadas no calendário'),
    ('LEI-CPC', '188', 'considerando-se válidos os que, realizados de outro modo, lhe preencham a finalidade essencial')])
bz('cpc-ferias', 'Direito Processual Civil', ATO, 'Férias e feriados forenses', 'NAS FÉRIAS SÓ URGÊNCIA · CORREM NAS FÉRIAS: VOLUNTÁRIA, ALIMENTOS, TUTOR E CURADOR · SÁBADO É FERIADO',
   [['NAO', 'Em férias e feriados não se praticam atos, salvo citação, intimação e penhora (212, § 2º) e tutela de urgência'],
    ['COR', 'Correm nas férias: jurisdição voluntária, conservação de direitos, alimentos, nomeação ou remoção de tutor e curador'],
    ['FER', 'Sábados, domingos e dias sem expediente forense são feriados para efeito forense'], ['24H', 'Ato eletrônico até as 24 horas do último dia, pelo horário do juízo']],
   'Ação de alimentos corre nas férias; sábado conta como feriado forense.',
   '“Sábado é dia útil para o prazo processual” = ERRADO.', 'CPC, arts. 213 a 216',
   [('LEI-CPC', '214', 'Durante as férias forenses e nos feriados, não se praticarão atos processuais'), ('LEI-CPC', '214', 'a tutela de urgência'),
    ('LEI-CPC', '215', 'a ação de alimentos e os processos de nomeação ou remoção de tutor e curador'),
    ('LEI-CPC', '216', 'são feriados, para efeito forense, os sábados, os domingos e os dias em que não haja expediente forense'),
    ('LEI-CPC', '213', 'pode ocorrer em qualquer horário até as 24 (vinte e quatro) horas do último dia do prazo')])
bz('cpc-autos', 'Direito Processual Civil', ATO, 'Língua, autos e desistência', 'PORTUGUÊS · DOCUMENTO ESTRANGEIRO COM TRADUÇÃO · SEM RASURA NÃO RESSALVADA · DESISTÊNCIA SÓ COM HOMOLOGAÇÃO',
   [['LIN', 'Uso obrigatório da língua portuguesa; documento estrangeiro com versão por via diplomática, autoridade central ou tradutor juramentado'],
    ['ESC', 'Escrivão autua, numera e rubrica as folhas; termos de juntada, vista e conclusão datados e rubricados'],
    ['RAS', 'Sem espaços em branco, entrelinhas, emendas ou rasuras, salvo se ressalvadas'], ['DES', 'Declarações das partes valem na hora; a desistência da ação só depois de homologada']],
   'Ato da parte produz efeito imediato, exceto a desistência da ação, que depende de homologação.',
   '“A desistência da ação produz efeito assim que protocolada” = ERRADO.', 'CPC, arts. 192, 200, 206 a 208 e 211',
   [('LEI-CPC', '192', 'Em todos os atos e termos do processo é obrigatório o uso da língua portuguesa'), ('LEI-CPC', '192', 'firmada por tradutor juramentado'),
    ('LEI-CPC', '200', 'A desistência da ação só produzirá efeitos após homologação judicial'), ('LEI-CPC', '207', 'numerará e rubricará todas as folhas dos autos'),
    ('LEI-CPC', '211', 'Não se admitem nos atos e termos processuais espaços em branco')])

# ---------------- 71ª leva (25/12/2026, rodada 24 de 100): contagem de prazo e quem atrasa no CPC ----------------
bz('cpc-contagem', 'Direito Processual Civil', ATO, 'Contagem do prazo e o Diário eletrônico', 'EXCLUI O COMEÇO, INCLUI O FIM · DJE: DISPONIBILIZOU → PUBLICOU NO DIA ÚTIL SEGUINTE → CONTA NO OUTRO',
   [['EXC', 'Exclui o dia do começo e inclui o do vencimento'], ['DJE', 'Publicação = 1º dia útil depois da disponibilização no DJe'], ['INI', 'A contagem começa no 1º dia útil depois da publicação'],
    ['PRO', 'Expediente encurtado ou sistema fora do ar no começo ou no fim: passa para o dia útil seguinte'], ['REN', 'A parte pode renunciar, expressamente, ao prazo só a seu favor']],
   'Disponibilizou na segunda: publicação na terça, prazo começa na quarta.',
   '“O prazo começa no dia da disponibilização” = ERRADO.', 'CPC, arts. 224 e 225',
   [('LEI-CPC', '224', 'os prazos serão contados excluindo o dia do começo e incluindo o dia do vencimento'),
    ('LEI-CPC', '224', 'Considera-se como data de publicação o primeiro dia útil seguinte ao da disponibilização da informação no Diário da Justiça eletrônico'),
    ('LEI-CPC', '224', 'A contagem do prazo terá início no primeiro dia útil que seguir ao da publicação'), ('LEI-CPC', '224', 'houver indisponibilidade da comunicação eletrônica'),
    ('LEI-CPC', '225', 'A parte poderá renunciar ao prazo estabelecido exclusivamente em seu favor, desde que o faça de maneira expressa')])
bz('cpc-atraso', 'Direito Processual Civil', ATO, 'Quem passou do prazo: serventuário, advogado e juiz', 'SERVENTUÁRIO = PAD · ADVOGADO COM OS AUTOS: 3 DIAS OU MULTA DE MEIO SM · JUIZ = CORREGEDOR OU CNJ',
   [['JUI', 'Juiz, com motivo justificado, pode exceder por igual tempo seus prazos'], ['SER', 'Serventuário que excede sem motivo: o juiz manda instaurar processo administrativo'],
    ['ADV', 'Advogado intimado não devolve os autos em 3 dias: perde a vista fora do cartório e multa de meio salário mínimo; o juiz comunica a OAB'],
    ['REP', 'Contra juiz ou relator que atrasa: representação ao corregedor ou ao CNJ; justificativa em 15 dias']],
   'Cada atrasado tem um destino: serventuário a PAD, advogado a multa e OAB, juiz a corregedoria ou CNJ.',
   '“Advogado que retém os autos perde o direito de vista e paga 1 salário mínimo” = ERRADO: metade.', 'CPC, arts. 227, 233, 234 e 235',
   [('LEI-CPC', '227', 'pode o juiz exceder, por igual tempo, os prazos a que está submetido'), ('LEI-CPC', '233', 'o juiz ordenará a instauração de processo administrativo'),
    ('LEI-CPC', '234', 'não devolver os autos no prazo de 3 (três) dias, perderá o direito à vista fora de cartório e incorrerá em multa correspondente à metade do salário-mínimo'),
    ('LEI-CPC', '235', 'poderá representar ao corregedor do tribunal ou ao Conselho Nacional de Justiça contra juiz ou relator'),
    ('LEI-CPC', '235', 'apresentar justificativa no prazo de 15 (quinze) dias')])

# ---------------- 72ª leva (25/12/2026, rodada 25 de 100): tutela cautelar e juízes parentes no CPC ----------------
TUT = 'CPC, arts. 294 a 311 — tutela provisória'
bz('cpc-cautelar-meios', 'Direito Processual Civil', TUT, 'Cautelar: meios e onde pedir', 'ARRESTO · SEQUESTRO · ARROLAMENTO · PROTESTO CONTRA ALIENAÇÃO · QUALQUER MEDIDA IDÔNEA',
   [['ARR', 'Arresto'], ['SEQ', 'Sequestro'], ['ROL', 'Arrolamento de bens'], ['PRO', 'Registro de protesto contra alienação de bem'], ['IDO', 'Qualquer outra medida idônea (rol exemplificativo)'],
    ['JUI', 'Pede-se ao juízo da causa; antecedente, ao competente para o pedido principal; no tribunal, ao órgão do mérito']],
   'A lista de medidas cautelares é aberta: “qualquer outra medida idônea”.',
   '“O CPC/2015 só admite as cautelares nominadas” = ERRADO.', 'CPC, arts. 299 e 301',
   [('LEI-CPC', '301', 'mediante arresto, sequestro, arrolamento de bens, registro de protesto contra alienação de bem e qualquer outra medida idônea'),
    ('LEI-CPC', '299', 'quando antecedente, ao juízo competente para conhecer do pedido principal')])
bz('cpc-cautelar-rito', 'Direito Processual Civil', TUT, 'Cautelar antecedente: prazo e o que acontece', 'CONTESTA EM 5 · NÃO CONTESTOU = FATOS ACEITOS, DECIDE EM 5 · INDEFERIDA NÃO IMPEDE O PRINCIPAL',
   [['5C', 'Réu citado contesta e indica provas em 5 dias'], ['REV', 'Sem contestação: fatos presumidos aceitos; o juiz decide em 5 dias'], ['COM', 'Contestado: segue o procedimento comum'],
    ['IND', 'Indeferir a cautelar não impede nem influi no pedido principal, salvo se reconheceu decadência ou prescrição'], ['FUN', 'Juiz pode tratar como antecipada se entender que é']],
   'Cautelar indeferida não contamina o pedido principal, a não ser por decadência ou prescrição.',
   '“Indeferida a cautelar, o pedido principal fica prejudicado” = ERRADO.', 'CPC, arts. 305 a 307 e 310',
   [('LEI-CPC', '306', 'O réu será citado para, no prazo de 5 (cinco) dias, contestar o pedido'), ('LEI-CPC', '307', 'caso em que o juiz decidirá dentro de 5 (cinco) dias'),
    ('LEI-CPC', '310', 'salvo se o motivo do indeferimento for o reconhecimento de decadência ou de prescrição'), ('LEI-CPC', '305', 'o juiz observará o disposto no art. 303')])
bz('cpc-juizes-parentes', 'Direito Processual Civil', 'CPC, arts. 144 a 155 — impedimento, suspeição e auxiliares da justiça', 'Dois juízes parentes no mesmo processo', 'O PRIMEIRO IMPEDE O SEGUNDO',
   [['3G', 'Parentes até o 3º grau, consanguíneos ou afins, em linha reta ou colateral'], ['PRI', 'O primeiro que conhecer do processo impede o outro'],
    ['ESC', 'O segundo se escusa e remete ao substituto legal'], ['OFI', 'Cada juízo tem um ou mais ofícios de justiça, conforme a organização judiciária']],
   'Entre juízes parentes, quem chegou primeiro fica; o segundo se escusa.',
   '“O mais antigo na carreira prevalece” = ERRADO: prevalece quem conheceu primeiro do processo.', 'CPC, arts. 147 e 150',
   [('LEI-CPC', '147', 'o primeiro que conhecer do processo impede que o outro nele atue, caso em que o segundo se escusará, remetendo os autos ao seu substituto legal'),
    ('LEI-CPC', '150', 'Em cada juízo haverá um ou mais ofícios de justiça')])

# ---------------- 73ª leva (25/12/2026, rodada 26 de 100): inicial, contestação e julgamento antecipado no CPC ----------------
INI = 'CPC, arts. 318 a 357 — petição inicial, contestação, revelia e saneamento'
bz('cpc-generico', 'Direito Processual Civil', INI, 'Pedido genérico: quando pode', 'UNIVERSAL · CONSEQUÊNCIAS INCERTAS · DEPENDE DO RÉU',
   [['UNI', 'Ações universais, se não der para individuar os bens'], ['CON', 'Não dá para determinar desde logo as consequências do ato ou do fato'],
    ['REU', 'O valor depende de ato a ser praticado pelo réu'], ['REC', 'Vale também para a reconvenção']],
   'A regra é pedido determinado; genérico só nessas 3 hipóteses.',
   '“Pedido genérico é livre sempre que o autor preferir” = ERRADO.', 'CPC, art. 324',
   [('LEI-CPC', '324', 'O pedido deve ser determinado'), ('LEI-CPC', '324', 'nas ações universais, se o autor não puder individuar os bens demandados'),
    ('LEI-CPC', '324', 'quando não for possível determinar, desde logo, as consequências do ato ou do fato'),
    ('LEI-CPC', '324', 'quando a determinação do objeto ou do valor da condenação depender de ato que deva ser praticado pelo réu')])
bz('cpc-impugnacao-esp', 'Direito Processual Civil', INI, 'Impugnação específica e alegação depois da contestação', 'NÃO IMPUGNOU = VERDADEIRO · SALVO DEFENSOR PÚBLICO, DATIVO E CURADOR · DEPOIS SÓ FATO NOVO, DE OFÍCIO OU AUTORIZADO',
   [['VER', 'Fato não impugnado presume-se verdadeiro'], ['EXC', 'Salvo: não admite confissão, falta instrumento essencial ou contradiz a defesa no conjunto'],
    ['DPU', 'O ônus não se aplica ao defensor público, ao advogado dativo e ao curador especial'],
    ['NOV', 'Depois da contestação, só direito ou fato superveniente, matéria de ofício ou o que a lei autoriza a qualquer tempo']],
   'Defensor público, dativo e curador especial podem contestar por negativa geral.',
   '“Defensor público tem o ônus da impugnação especificada” = ERRADO.', 'CPC, arts. 341 e 342',
   [('LEI-CPC', '341', 'presumindo-se verdadeiras as não impugnadas'), ('LEI-CPC', '341', 'O ônus da impugnação especificada dos fatos não se aplica ao defensor público, ao advogado dativo e ao curador especial'),
    ('LEI-CPC', '342', 'relativas a direito ou a fato superveniente'), ('LEI-CPC', '342', 'competir ao juiz conhecer delas de ofício')])
bz('cpc-antecipado', 'Direito Processual Civil', INI, 'Julgamento antecipado total e parcial', 'SEM MAIS PROVA OU REVELIA = TOTAL · PARTE INCONTROVERSA = PARCIAL · EXECUTA SEM CAUÇÃO',
   [['TOT', 'Total: não precisa de outras provas, ou réu revel com efeito da revelia e sem pedido de prova'], ['PAR', 'Parcial: pedido ou parcela incontroversa ou pronta para julgamento'],
    ['EXE', 'Parcial: pode liquidar ou executar desde logo, sem caução, mesmo com recurso'], ['REV', 'Revel que entra a tempo pode produzir provas contra as alegações do autor']],
   'O julgamento parcial do mérito permite executar na hora, sem caução, mesmo havendo recurso.',
   '“A execução da decisão parcial de mérito exige caução” = ERRADO.', 'CPC, arts. 349, 355 e 356',
   [('LEI-CPC', '355', 'não houver necessidade de produção de outras provas'), ('LEI-CPC', '356', 'mostrar-se incontroverso'),
    ('LEI-CPC', '356', 'independentemente de caução, ainda que haja recurso contra essa interposto'),
    ('LEI-CPC', '349', 'Ao réu revel será lícita a produção de provas, contrapostas às alegações do autor')])

# ---------------- 74ª leva (25/12/2026, rodada 27 de 100): audiência e provas no CPC ----------------
PRV = 'CPC, arts. 358 a 508 — audiência, provas, sentença e coisa julgada'
bz('cpc-aij-adia', 'Direito Processual Civil', PRV, 'Audiência no CPC: conciliar e adiar', 'TENTA CONCILIAR DE NOVO · ADIA: ACORDO, AUSÊNCIA JUSTIFICADA OU ATRASO DE MAIS DE 30 MIN · DEBATE 20+10',
   [['CON', 'Instalada a audiência, o juiz tenta conciliar, mesmo que já tenha havido mediação'], ['CONV', 'Adia por convenção das partes'],
    ['AUS', 'Adia se quem deve participar não pode comparecer por motivo justificado, provado até a abertura'], ['30', 'Adia por atraso injustificado de mais de 30 minutos'],
    ['DEB', 'Debates: 20 minutos para cada um, prorrogáveis por 10']],
   'Atraso injustificado de mais de 30 minutos no início é motivo legal de adiamento.',
   '“O atraso de 15 minutos permite adiar” = ERRADO: mais de 30.', 'CPC, arts. 359, 362 e 364',
   [('LEI-CPC', '359', 'independentemente do emprego anterior de outros métodos de solução consensual de conflitos'), ('LEI-CPC', '362', 'por convenção das partes'),
    ('LEI-CPC', '362', 'por atraso injustificado de seu início em tempo superior a 30 (trinta) minutos do horário marcado'),
    ('LEI-CPC', '362', 'O impedimento deverá ser comprovado até a abertura da audiência'), ('LEI-CPC', '364', 'pelo prazo de 20 (vinte) minutos para cada um, prorrogável por 10 (dez) minutos')])
bz('cpc-confissao', 'Direito Processual Civil', PRV, 'Depoimento pessoal e confissão', 'NÃO VEIO OU NÃO QUIS DEPOR = CONFESSO · CONFISSÃO É IRREVOGÁVEL, MAS ANULÁVEL POR ERRO OU COAÇÃO',
   [['DEP', 'Intimada pessoalmente e advertida, a parte que falta ou se recusa a depor sofre a pena de confesso'], ['ASS', 'Quem ainda não depôs não assiste ao depoimento da outra parte'],
    ['CON', 'Confissão: admitir fato contrário ao próprio interesse; não prejudica os litisconsortes'], ['IMO', 'Imóvel: a confissão de um cônjuge não vale sem a do outro, salvo separação absoluta'],
    ['IRR', 'Irrevogável, mas anulável por erro de fato ou coação']],
   'A confissão não se revoga; pode ser anulada só por erro de fato ou coação.',
   '“A confissão pode ser revogada a qualquer tempo” = ERRADO.', 'CPC, arts. 385, 389, 391 e 393',
   [('LEI-CPC', '385', 'advertida da pena de confesso, não comparecer ou, comparecendo, se recusar a depor, o juiz aplicar-lhe-á a pena'),
    ('LEI-CPC', '385', 'É vedado a quem ainda não depôs assistir ao interrogatório da outra parte'), ('LEI-CPC', '391', 'não prejudicando, todavia, os litisconsortes'),
    ('LEI-CPC', '391', 'salvo se o regime de casamento for o de separação absoluta de bens'),
    ('LEI-CPC', '393', 'A confissão é irrevogável, mas pode ser anulada se decorreu de erro de fato ou de coação')])
bz('cpc-test-incapaz', 'Direito Processual Civil', PRV, 'Quem não pode ser testemunha e quando não se ouve', 'MENOR DE 16 = INCAPAZ · FATO PROVADO POR DOCUMENTO OU QUE SÓ PERÍCIA PROVA = NÃO SE OUVE',
   [['INC', 'Incapazes: interdito, quem não podia discernir os fatos, menor de 16 anos, cego e surdo quando o fato depende desses sentidos'],
    ['IND', 'O juiz indefere testemunha sobre fato já provado por documento ou confissão, ou que só documento ou perícia provam'],
    ['SED', 'Testemunhas são ouvidas na sede do juízo, salvo quem não pode comparecer'], ['ADM', 'Prova testemunhal é sempre admissível, salvo lei em contrário']],
   'Menor de 16 é incapaz para testemunhar; fato provado por documento dispensa testemunha.',
   '“Menor de 18 é incapaz para depor como testemunha” = ERRADO: menor de 16.', 'CPC, arts. 442, 443, 447 e 449',
   [('LEI-CPC', '447', 'o que tiver menos de 16 (dezesseis) anos'), ('LEI-CPC', '443', 'já provados por documento ou confissão da parte'),
    ('LEI-CPC', '443', 'que só por documento ou por exame pericial puderem ser provados'), ('LEI-CPC', '442', 'A prova testemunhal é sempre admissível'),
    ('LEI-CPC', '449', 'as testemunhas devem ser ouvidas na sede do juízo')])

# ---------------- 75ª leva (25/12/2026, rodada 28 de 100): improbidade, arts. 11 a 14 ----------------
IMPA = 'Lei 8.429/1992 (Improbidade) — atos de improbidade'
IMPS = 'Lei 8.429/1992 (Improbidade) — sanções, processo e prescrição'
bz('imp-11-rol', 'Direito Administrativo', IMPA, 'Art. 11: rol fechado e as condutas que caem', 'UMA DAS SEGUINTES CONDUTAS · SEGREDO · PUBLICIDADE NEGADA · CONCURSO FRUSTRADO · CONTAS · NEPOTISMO · PROPAGANDA PESSOAL',
   [['ROL', '“Caracterizada por uma das seguintes condutas”: só os incisos que restaram'], ['SEG', 'Revelar segredo que favorece alguém ou põe em risco a segurança'],
    ['CON', 'Frustrar o caráter concorrencial de concurso, chamamento ou licitação'], ['CTS', 'Deixar de prestar contas, podendo, para ocultar irregularidades'],
    ['NEP', 'Nepotismo: nomear cônjuge ou parente até o 3º grau, inclusive o cruzado'], ['PUB', 'Publicidade com dinheiro público para enaltecer o agente']],
   'O art. 11 só se caracteriza por uma das condutas listadas, sempre com dolo. Em 2026, o STF confirmou a lista fechada.',
   '“Qualquer violação a princípio é improbidade do art. 11” = ERRADO: só as condutas listadas.', 'Lei 8.429/1992, art. 11',
   [('LEI-8429', '11', 'caracterizada por uma das seguintes condutas'), ('LEI-8429', '11', 'frustrar, em ofensa à imparcialidade, o caráter concorrencial de concurso público'),
    ('LEI-8429', '11', 'deixar de prestar contas quando esteja obrigado a fazê-lo, desde que disponha das condições para isso, com vistas a ocultar irregularidades'),
    ('LEI-8429', '11', 'compreendido o ajuste mediante designações recíprocas'), ('LEI-8429', '11', 'de forma a promover inequívoco enaltecimento do agente público')])
bz('imp-vinculo', 'Direito Administrativo', IMPS, 'Perda da função e multa dobrada', 'PERDE TAMBÉM OS OUTROS VÍNCULOS · DEIXAR DE ESTENDER É A EXCEÇÃO · MULTA ATÉ O DOBRO',
   [['VIN', 'A perda da função alcança, como regra, também os outros vínculos com o poder público (STF, 2026)'], ['EXC', 'O juiz só deixa de estender em caráter excepcional, com fundamento'],
    ['DOB', 'Multa pode ir ao dobro se ineficaz pela situação econômica do réu'], ['ISO', 'Sanções isoladas ou cumuladas, pela gravidade do fato']],
   'Quem mudou de cargo perde também o cargo atual: a perda da função vale, como regra, para todos os vínculos.',
   '“Atinge apenas o vínculo da época do fato” = ERRADO desde 2026: o STF derrubou o “apenas”.', 'Lei 8.429/1992, art. 12, §§ 1º e 2º, e STF, ADIs 7.156 e 7.236',
   [('LEI-8429', '12', 'estendê-la aos demais vínculos, consideradas as circunstâncias do caso e a gravidade da infração'),
    ('LEI-8429', '12', 'A multa pode ser aumentada até o dobro'), ('LEI-8429', '12', 'que podem ser aplicadas isolada ou cumulativamente, de acordo com a gravidade do fato')])
bz('imp-declara', 'Direito Administrativo', IMPS, 'Declaração de bens e representação', 'POSSE SÓ COM DECLARAÇÃO DO IR · RECUSOU = DEMISSÃO · QUALQUER PESSOA REPRESENTA',
   [['DEC', 'Posse e exercício dependem da declaração de imposto de renda, atualizada todo ano e na saída'], ['DEM', 'Recusar a declaração: pena de demissão'],
    ['REP', 'Qualquer pessoa pode representar à autoridade administrativa, por escrito e assinada'], ['REJ', 'Rejeitada por falta de formalidade: ainda pode ir ao Ministério Público']],
   'Sem declaração de bens não há posse; quem se recusa a prestá-la é demitido.',
   '“Só o Ministério Público pode pedir a investigação” = ERRADO: qualquer pessoa representa.', 'Lei 8.429/1992, arts. 13 e 14',
   [('LEI-8429', '13', 'A posse e o exercício de agente público ficam condicionados à apresentação de declaração de imposto de renda'),
    ('LEI-8429', '13', 'será atualizada anualmente e na data em que o agente público deixar o exercício'), ('LEI-8429', '13', 'Será apenado com a pena de demissão'),
    ('LEI-8429', '14', 'Qualquer pessoa poderá representar à autoridade administrativa competente'), ('LEI-8429', '14', 'A rejeição não impede a representação ao Ministério Público')])

# ---------------- 76ª leva (25/12/2026, rodada 29 de 100): improbidade, arts. 2º, 3º, 9º e 10 ----------------
bz('imp-9x10', 'Direito Administrativo', IMPA, 'Preço fora do mercado: art. 9º ou art. 10?', 'LEVOU VANTAGEM = 9º (ENRIQUECIMENTO) · SÓ FACILITOU = 10 (ERÁRIO)',
   [['9', 'Recebe vantagem para facilitar compra acima ou venda abaixo do mercado: enriquecimento ilícito'], ['10', 'Permite ou facilita o negócio fora do preço de mercado, sem vantagem própria: lesão ao erário'],
    ['MAQ', 'Usar bem, máquina ou servidor público em obra particular: art. 9º, IV'], ['EFE', 'O art. 10 exige perda patrimonial efetiva e comprovada']],
   'A pergunta é: o agente embolsou vantagem? Se sim, art. 9º; se só causou o prejuízo, art. 10.',
   '“Usar caminhão da prefeitura na obra da própria casa” = art. 9º, não art. 10.', 'Lei 8.429/1992, arts. 9º e 10',
   [('LEI-8429', '9', 'perceber vantagem econômica, direta ou indireta, para facilitar a aquisição, permuta ou locação de bem móvel ou imóvel'),
    ('LEI-8429', '10', 'permitir ou facilitar a aquisição, permuta ou locação de bem ou serviço por preço superior ao de mercado'),
    ('LEI-8429', '9', 'utilizar, em obra ou serviço particular, qualquer bem móvel'), ('LEI-8429', '10', 'que enseje, efetiva e comprovadamente, perda patrimonial')])
bz('imp-quem', 'Direito Administrativo', IMPA, 'Quem responde por improbidade', 'AGENTE (ATÉ SEM PAGA) · PARTICULAR QUE INDUZ OU CONCORRE COM DOLO · SÓCIO SÓ SE PARTICIPOU',
   [['AGE', 'Agente público: inclusive transitório, sem remuneração, eleito, nomeado ou contratado'], ['CON', 'Particular que celebra convênio, contrato de repasse ou parceria com dinheiro público'],
    ['IND', 'Quem não é agente, mas induz ou concorre dolosamente'], ['SOC', 'Sócios e diretores: só com participação comprovada, nos limites dela (o STF tirou a exigência de lucro em 2026)'],
    ['ANT', 'A pessoa jurídica não leva a sanção da improbidade se o ato já for punido pela Lei Anticorrupção']],
   'Particular responde se induz ou concorre com dolo; sócio responde só pelo que participou.',
   '“O sócio responde sempre” = ERRADO: só se participou. “Só se teve benefício direto” = ERRADO desde 2026.', 'Lei 8.429/1992, arts. 2º e 3º, e STF, ADIs 7.156 e 7.236',
   [('LEI-8429', '2', 'ainda que transitoriamente ou sem remuneração, por eleição, nomeação, designação, contratação'),
    ('LEI-8429', '3', 'mesmo não sendo agente público, induza ou concorra dolosamente para a prática do ato de improbidade'),
    ('LEI-8429', '3', 'salvo se, comprovadamente, houver participação'), ('LEI-8429', '3', 'As sanções desta Lei não se aplicarão à pessoa jurídica'),
    ('LEI-8429', '2', 'convênio, contrato de repasse, contrato de gestão, termo de parceria')])

# ---------------- 77ª leva (25/12/2026, rodada 30 de 100): Lei 10.261, arts. 252 a 264 ----------------
SP2 = 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323'
bz('sp-competencia', 'Direito Administrativo', SP2, 'Quem aplica cada pena (art. 260)', 'GOVERNADOR E SECRETÁRIOS: TODAS · CHEFE DE GABINETE: ATÉ SUSPENSÃO · COORDENADOR: 60 DIAS · DIRETOR: 30 DIAS',
   [['GOV', 'Governador'], ['SEC', 'Secretários, Procurador Geral, Controlador Geral e Superintendentes de Autarquia'], ['CHE', 'Chefes de Gabinete: até suspensão'],
    ['60', 'Coordenadores: até suspensão de 60 dias'], ['30', 'Diretores de Departamento e Divisão: até suspensão de 30 dias'], ['MAI', 'Vários infratores com penas diferentes: a autoridade da pena mais grave']],
   'Quanto mais baixo o cargo, menor a suspensão que pode aplicar: 60 dias o coordenador, 30 o diretor.',
   '“Diretor de Divisão aplica suspensão de 60 dias” = ERRADO: até 30.', 'Lei 10.261/1968, art. 260',
   [('LEI-SP10261', '260', 'os Chefes de Gabinete, até a de suspensão'), ('LEI-SP10261', '260', 'os Coordenadores, até a de suspensão limitada a 60 (sessenta) dias'),
    ('LEI-SP10261', '260', 'os Diretores de Departamento e Divisão, até a de suspensão limitada a 30 (trinta) dias'),
    ('LEI-SP10261', '260', 'a competência será da autoridade responsável pela imposição da penalidade mais grave')])
bz('sp-cassacao', 'Direito Administrativo', SP2, 'Cassação de aposentadoria ou disponibilidade', 'FALTA DE DEMISSÃO NA ATIVA · CARGO ILEGAL · ESTADO ESTRANGEIRO SEM AUTORIZAÇÃO · USURA',
   [['DEM', 'Praticou na ativa falta punida com demissão ou demissão a bem do serviço público'], ['ILE', 'Aceitou ilegalmente cargo ou função pública'],
    ['EST', 'Aceitou representação de Estado estrangeiro sem autorização do Presidente da República'], ['USU', 'Praticou usura em qualquer forma']],
   'Aposentar-se não livra da punição: falta grave da ativa leva à cassação da aposentadoria.',
   '“Aposentado não pode mais ser punido” = ERRADO.', 'Lei 10.261/1968, art. 259',
   [('LEI-SP10261', '259', 'Será aplicada a pena de cassação de aposentadoria ou disponibilidade'), ('LEI-SP10261', '259', 'aceitou ilegalmente cargo ou função pública'),
    ('LEI-SP10261', '259', 'aceitou representação de Estado estrangeiro sem prévia autorização do Presidente da República'), ('LEI-SP10261', '259', 'praticou a usura em qualquer de suas formas')])
bz('sp-aplicacao', 'Direito Administrativo', SP2, 'Como a pena é aplicada e registrada', 'REPREENSÃO POR ESCRITO · DEMISSÃO CITA A LEI · TUDO NO ASSENTAMENTO · DESCUMPRIU PRAZO = VENCIMENTO SUSPENSO',
   [['GRA', 'Considera natureza, gravidade e danos ao serviço'], ['REP', 'Repreensão: por escrito, por indisciplina ou falta de cumprimento de deveres'],
    ['DEM', 'O ato de demissão cita sempre o dispositivo legal'], ['ASS', 'Todas as penas constam do assentamento individual'],
    ['VEN', 'Sem justa causa, descumpriu exigência com prazo: vencimento suspenso até cumprir (vale para aposentado)'], ['AUT', 'Ao saber de irregularidade: apuração imediata, autocomposição ou TAC']],
   'Repreensão é escrita; demissão sempre indica a lei; toda pena vai para o assentamento.',
   '“Repreensão pode ser verbal” = ERRADO na Lei 10.261.', 'Lei 10.261/1968, arts. 252, 253, 258, 262 a 264',
   [('LEI-SP10261', '253', 'A pena de repreensão será aplicada por escrito'), ('LEI-SP10261', '258', 'mencionará sempre a disposição legal em que se fundamenta'),
    ('LEI-SP10261', '263', 'Deverão constar do assentamento individual do funcionário todas as penas'),
    ('LEI-SP10261', '262', 'terá suspenso o pagamento de seu vencimento ou remuneração até que satisfaça essa exigência'),
    ('LEI-SP10261', '264', 'podendo submeter o caso às práticas autocompositivas ou propor celebração de termo de ajustamento de conduta')])

# ---------------- 78ª leva (25/12/2026, rodada 31 de 100): Lei 10.261, sindicância x processo e quem conduz ----------------
bz('sp-sind-x-pad', 'Direito Administrativo', SP2, 'Sindicância ou processo: pela pena possível', 'REPREENSÃO, SUSPENSÃO, MULTA = SINDICÂNCIA · DEMISSÃO E CASSAÇÃO = PROCESSO OBRIGATÓRIO',
   [['SIN', 'Sindicância: falta que pode levar a repreensão, suspensão ou multa'], ['PAD', 'Processo administrativo obrigatório: demissão, demissão a bem do serviço público, cassação'],
    ['NAO', 'Não se instaura sindicância contra quem já foi exonerado, aposentado, demitido ou perdeu o vínculo'], ['CA', 'Nos dois: contraditório e ampla defesa'],
    ['PRE', 'Presidente: servidor efetivo e confirmado na carreira']],
   'A pena em tese decide o rito: as leves por sindicância, as que tiram o cargo por processo administrativo.',
   '“Demissão pode ser aplicada em sindicância” = ERRADO: processo administrativo obrigatório.', 'Lei 10.261/1968, arts. 268 a 271',
   [('LEI-SP10261', '269', 'possa determinar as penas de repreensão, suspensão ou multa'),
    ('LEI-SP10261', '270', 'Será obrigatório o processo administrativo quando a falta disciplinar, por sua natureza, possa determinar as penas de demissão'),
    ('LEI-SP10261', '269', 'Não será instaurada sindicância em face de funcionário já exonerado, aposentado'), ('LEI-SP10261', '268', 'assegurados o contraditório e a ampla defesa'),
    ('LEI-SP10261', '271', 'serão presididos por servidores ocupantes de cargos efetivos e confirmados na respectiva carreira')])
bz('sp-quem-instaura', 'Direito Administrativo', SP2, 'Quem instaura e quem não pode apurar', 'SINDICÂNCIA: TODAS DO 260 · PROCESSO: ATÉ O COORDENADOR · CONTROLADOR GERAL: SEMPRE · AMIGO, PARENTE OU SUBORDINADO NÃO APURA',
   [['SIN', 'Sindicância: qualquer autoridade do art. 260 e, concorrentemente, o Controlador Geral'], ['PAD', 'Processo: autoridades do art. 260 até o inciso IV (coordenadores) e o Controlador Geral'],
    ['IMP', 'Não apura nem secretaria: amigo íntimo, inimigo, parente até o 3º grau, cônjuge ou companheiro do denunciante ou do acusado, nem subordinado do acusado'],
    ['COM', 'Impedido deve comunicar desde logo']],
   'Diretor de Departamento instaura sindicância, mas não processo administrativo.',
   '“Diretor de Divisão pode instaurar processo administrativo” = ERRADO: só até o inciso IV.', 'Lei 10.261/1968, arts. 272 e 274 a 276',
   [('LEI-SP10261', '272', 'as autoridades enumeradas no artigo 260 desta lei e, concorrentemente, o Controlador Geral do Estado'),
    ('LEI-SP10261', '274', 'as autoridades enumeradas no artigo 260 desta lei, até o inciso IV, inclusive'),
    ('LEI-SP10261', '275', 'cônjuge, companheiro ou qualquer integrante do núcleo familiar do denunciante ou do acusado, bem assim o subordinado deste'),
    ('LEI-SP10261', '276', 'deverão comunicar, desde logo, à autoridade competente, o impedimento')])
bz('sp-denunciante', 'Direito Administrativo', SP2, 'Citação, interrogatório e denunciante', 'CITAÇÃO COM A PORTARIA · DENUNCIANTE FALA ANTES DO INTERROGATÓRIO · ACUSADO NÃO ASSISTE, MAS LÊ DEPOIS',
   [['CIT', 'Citação com cópia da portaria e data do interrogatório; sem advogado, dativo'], ['DEN', 'Denunciante presta declarações entre a citação e o interrogatório'],
    ['ADV', 'A oitiva do denunciante é acompanhada pelo advogado do acusado'], ['ACU', 'O acusado não assiste, mas pode ler as declarações antes de ser interrogado']],
   'O denunciante fala antes do interrogatório, com o advogado do acusado presente e o acusado fora da sala.',
   '“O acusado assiste à inquirição do denunciante” = ERRADO.', 'Lei 10.261/1968, arts. 278 e 279',
   [('LEI-SP10261', '278', 'cópia da portaria'), ('LEI-SP10261', '278', 'esclarecimento de que o acusado será defendido por advogado dativo'),
    ('LEI-SP10261', '279', 'no interregno entre a data da citação e a fixada para o interrogatório do acusado'),
    ('LEI-SP10261', '279', 'A oitiva do denunciante deverá ser acompanhada pelo advogado do acusado'), ('LEI-SP10261', '279', 'O acusado não assistirá à inquirição do denunciante')])

# ---------------- 79ª leva (25/12/2026, rodada 32 de 100): Lei 10.261, arts. 1º a 57 ----------------
SP1 = 'Lei 10.261/1968 (Estatuto dos Funcionários Públicos Civis de SP), arts. 1º a 86'
bz('sp-conceitos', 'Direito Administrativo', SP1, 'Funcionário, cargo, carreira e quadro', 'FUNCIONÁRIO = INVESTIDO EM CARGO · CARGO = ATRIBUIÇÕES · CARREIRA = CLASSES · QUADRO = CARREIRAS + ISOLADOS',
   [['FUN', 'Funcionário: pessoa legalmente investida em cargo público'], ['CAR', 'Cargo: conjunto de atribuições e responsabilidades; isolado ou de carreira'],
    ['CLA', 'Carreira: classes da mesma natureza, escalonadas por complexidade e responsabilidade'], ['QUA', 'Quadro: conjunto de carreiras e cargos isolados'],
    ['DES', 'Vedado dar serviço diverso do cargo, salvo chefia, direção e comissões legais'], ['3P', 'Vale para os 3 Poderes e o Tribunal de Contas, salvo lei especial']],
   'Quadro reúne carreiras e cargos isolados; carreira reúne classes.',
   '“Quadro é o conjunto de classes” = ERRADO: isso é carreira.', 'Lei 10.261/1968, arts. 1º, 3º a 5º, 8º a 10',
   [('LEI-SP10261', '3', 'é a pessoa legalmente investida em cargo público'), ('LEI-SP10261', '4', 'Cargo público é o conjunto de atribuições e responsabilidades'),
    ('LEI-SP10261', '8', 'Carreira é o conjunto de classes da mesma natureza de trabalho'), ('LEI-SP10261', '9', 'Quadro é o conjunto de carreiras e de cargos isolados'),
    ('LEI-SP10261', '10', 'exceto as funções de chefia e direção e as comissões legais'), ('LEI-SP10261', '1', 'aplicam-se aos funcionários dos 3 Poderes do Estado e aos do Tribunal de Contas do Estado')])
bz('sp-nomeacao', 'Direito Administrativo', SP1, 'Nomeação e concurso', 'VITALÍCIO · COMISSÃO · EFETIVO · PROVAS 0 A 100 · TÍTULOS ATÉ 50 · SEM APROVADO = CLT POR 2 ANOS',
   [['TIP', 'Nomeação em caráter vitalício, em comissão ou efetivo'], ['CON', 'Efetivo: concurso de provas ou de provas e títulos'],
    ['PTS', 'Provas de 0 a 100 pontos; títulos no máximo 50'], ['ORD', 'Nomeação pela ordem de classificação'], ['CLT', 'Sem candidato habilitado: regime trabalhista por até 2 anos, sem recondução']],
   'Títulos valem no máximo 50 pontos, provas de 0 a 100; nomeia-se pela ordem de classificação.',
   '“Títulos valem até 100 pontos” = ERRADO: até 50.', 'Lei 10.261/1968, arts. 12 a 14 e 20',
   [('LEI-SP10261', '13', 'em caráter vitalício'), ('LEI-SP10261', '14', 'precedida de concurso público de provas ou de provas e títulos'),
    ('LEI-SP10261', '14', 'na escala de 0 (zero) a 100 (cem) pontos e aos títulos serão atribuídos, no máximo, 50 (cinqüenta) pontos'),
    ('LEI-SP10261', '20', 'A nomeação obedecerá à ordem de classificação no concurso'), ('LEI-SP10261', '12', 'até o prazo máximo de 2 (dois) anos, considerando-se findo o contrato após esse período, vedada a recondução')])
bz('sp-posse-req', 'Direito Administrativo', SP1, 'Requisitos de posse e quando o prazo para', 'BRASILEIRO · 18 · MILITAR EM DIA · DIREITOS POLÍTICOS · CONDUTA · SAÚDE · APTIDÃO · CONDIÇÕES DO CARGO',
   [['REQ', 'Brasileiro, 18 anos, obrigações militares, direitos políticos, boa conduta, boa saúde, aptidão e condições especiais'],
    ['DEF', 'Deficiência estacionária que não impede as funções não barra a posse'], ['120', 'Perícia médica pode suspender o prazo de posse por até 120 dias'],
    ['FA', 'Incorporado às Forças Armadas antes da posse: prazo conta da desincorporação'], ['COM', 'Efetivo nomeado em comissão: dispensado do atestado de saúde']],
   'Quem foi incorporado às Forças Armadas antes da posse tem o prazo contado da desincorporação.',
   '“Deficiência física impede a posse” = ERRADO, se estacionária e compatível com o cargo.', 'Lei 10.261/1968, arts. 47 e 53 a 55',
   [('LEI-SP10261', '47', 'ter completado 18 (dezoito) anos de idade'), ('LEI-SP10261', '47', 'estar em dia com as obrigações militares'),
    ('LEI-SP10261', '47', 'A deficiência da capacidade física, comprovadamente estacionária, não será considerada impedimento'),
    ('LEI-SP10261', '53', 'por até 120 (cento e vinte) dias'), ('LEI-SP10261', '54', 'será contado a partir da data da desincorporação'),
    ('LEI-SP10261', '55', 'fica dispensado, no ato da posse, da apresentação do atestado')])

# ---------------- 80ª leva (25/12/2026, rodada 33 de 100): LC 1.111/2010 ----------------
LC = 'LC 1.111/2010 — plano de cargos e carreiras do TJSP'
bz('tj-acesso-pct', 'Legislação Interna do TJSP', LC, 'Comissão reservada a efetivo (acesso)', 'CHEFE DE SEÇÃO 100% · SUPERVISOR E COORDENADOR 90% · DIRETOR 70%',
   [['100', 'Chefe de Seção Judiciário e Chefe de Seção Técnica: todos'], ['90', 'Supervisor de Serviço: no mínimo 90%; Coordenador: 90%'], ['70', 'Diretor: 70%'],
    ['ACE', 'Acesso: provimento vertical de comissão de direção, coordenação, supervisão ou chefia por efetivo']],
   'Quanto mais alto o cargo de chefia, menor a reserva para efetivos: 100, 90, 90, 70.',
   '“Diretor: 90% reservado a efetivos” = ERRADO: 70%.', 'LC 1.111/2010, arts. 29 e 30',
   [('LEI-1111', '29', 'O Acesso é a forma de provimento vertical de cargo em comissão de direção, coordenação, supervisão ou chefia'),
    ('LEI-1111', '30', 'em sua totalidade, os de Chefe de Seção Judiciário e Chefe de Seção Técnica Judiciário'), ('LEI-1111', '30', 'no mínimo 90% (noventa por cento), para os de Supervisor de Serviço'),
    ('LEI-1111', '30', '90% (noventa por cento), para os de Coordenador'), ('LEI-1111', '30', '70% (setenta por cento), para os de Diretor')])
bz('tj-intersticio', 'Legislação Interna do TJSP', LC, 'Progressão e promoção: o que precisa', '1 ANO NO GRAU (PROGRESSÃO) · 1 ANO NO ÚLTIMO GRAU + CURSOS (PROMOÇÃO) · RECURSO = COMITÊ DE RH',
   [['PRG', 'Progressão: 1 ano de efetivo exercício no mesmo cargo e grau, com avaliação anual de desempenho'],
    ['PRM', 'Promoção: 1 ano no último grau do nível, experiência, cursos de aperfeiçoamento e avaliação'],
    ['COM', 'Comitê de Recursos Humanos: normatiza a avaliação e o estágio e decide recursos de progressão e promoção'], ['CRI', 'Critérios da avaliação: conhecidos antes pelo servidor']],
   'Progressão e promoção pedem 1 ano de interstício; a promoção ainda exige cursos.',
   '“Recurso contra progressão vai ao Órgão Especial” = ERRADO: Comitê de Recursos Humanos.', 'LC 1.111/2010, arts. 14, 15, 22, 23 e 34',
   [('LEI-1111', '14', 'o interstício mínimo de 1 (um) ano de efetivo exercício'), ('LEI-1111', '22', 'no último grau do nível em que se encontrar, o interstício mínimo de 1 (um) ano de efetivo exercício'),
    ('LEI-1111', '23', 'com a participação em cursos de aperfeiçoamento específicos'), ('LEI-1111', '34', 'decidir sobre recursos referentes à Progressão e à Promoção'),
    ('LEI-1111', '15', 'Será dado conhecimento prévio, aos servidores, dos critérios')])
bz('tj-jornada', 'Legislação Interna do TJSP', LC, 'Jornadas e escolha do vencimento', '40 OU 30 HORAS · SAÚDE: AUXILIAR E ENFERMEIRO 30 · MÉDICO E DENTISTA 20 · EFETIVO EM COMISSÃO PODE OPTAR',
   [['40', 'Vencimentos para jornadas de 40 e de 30 horas semanais'], ['30', 'Auxiliar de Saúde e Enfermeiro Judiciário: 30 horas'], ['20', 'Médico e Cirurgião Dentista Judiciário: 20 horas'],
    ['OPT', 'Efetivo nomeado em comissão, ou substituindo, pode optar pelo vencimento do cargo efetivo'], ['ESC', 'Escala dos efetivos: 8 referências e 18 graus (A a R)'], ['ING', 'Ingresso por concurso, no padrão inicial da classe']],
   'Efetivo que assume comissão pode ficar com o vencimento do cargo efetivo.',
   '“Médico judiciário cumpre 30 horas” = ERRADO: 20 horas.', 'LC 1.111/2010, arts. 3º, 4º, 6º, 8º e 9º',
   [('LEI-1111', '4', 'correspondem às jornadas de 40 (quarenta) e 30 (trinta) horas semanais'),
    ('LEI-1111', '4', 'Médico Judiciário e Cirurgião Dentista Judiciário, referência "13", terão jornada de trabalho de 20 (vinte) horas semanais'),
    ('LEI-1111', '6', 'poderá optar pela percepção do vencimento do seu cargo de provimento efetivo'),
    ('LEI-1111', '3', 'constituída de 8 (oito) referências, identificadas por algarismos arábicos de 1 (um) a 8 (oito) e por 18 (dezoito) graus'),
    ('LEI-1111', '8', 'por concurso público de provas ou de provas e títulos')])

# ---------------- 81ª leva (25/12/2026, rodada 34 de 100): LC 1.111/2010, gratificações e mudança de cargo ----------------
bz('tj-gratific', 'Legislação Interna do TJSP', LC, 'Gratificações e adicional de qualificação', 'GJ MANTIDA · PESQUISADOR 75% · ESTENOTIPISTA 158% · OFICIAL = RETEJ · AQ NÃO PAGA CURSO EXIGIDO PARA O CARGO',
   [['GJ', 'Gratificação Judiciária mantida, regulamentada pelo TJ por resolução'], ['PES', 'Pesquisador: 75% do padrão 1-A (40 horas)'], ['EST', 'Estenotipista: 158% do padrão 1-A'],
    ['RET', 'Oficial de Justiça: gratificação do Regime Especial de Trabalho Externo Judicial (RETEJ)'],
    ['AQ', 'Adicional de Qualificação: graduação ou pós; não vale curso exigido ou do mesmo nível do ingresso']],
   'O Adicional de Qualificação não paga o curso que já era requisito para entrar no cargo.',
   '“O servidor recebe AQ pelo curso que já era requisito do cargo” = ERRADO.', 'LC 1.111/2010, arts. 35 a 37-A',
   [('LEI-1111', '35', 'Fica mantida a Gratificação Judiciária (GJ)'), ('LEI-1111', '36', 'Gratificação de Pesquisador - 75% (setenta e cinco por cento)'),
    ('LEI-1111', '36', 'Gratificação de Estenotipista - 158% (cento e cinquenta e oito por cento)'), ('LEI-1111', '37', 'Regime Especial de Trabalho Externo Judicial - RETEJ'),
    ('LEI-1111', '37-A', 'não será concedido quando o curso constituir requisito ou estiver no mesmo nível de escolaridade para ingresso no cargo')])
bz('tj-novo-cargo', 'Legislação Interna do TJSP', LC, 'Passou em outro concurso do TJ', 'GRAU IGUAL OU LOGO ACIMA DO ANTIGO · ESTÁGIO JÁ CUMPRIDO NÃO SE REPETE',
   [['GRA', 'O novo cargo entra no grau de vencimento igual ou imediatamente superior ao do cargo anterior'],
    ['EST', 'Dispensado do estágio probatório se já o cumpriu no cargo efetivo anterior do Quadro'], ['EXT', 'Cargos extintos: os vagos já na publicação; os providos, na vacância']],
   'Servidor do TJ aprovado em outro concurso do TJ não perde vencimento nem repete estágio probatório.',
   '“Mudou de cargo no TJ: começa no padrão inicial e faz novo estágio” = ERRADO.', 'LC 1.111/2010, arts. 38 a 40',
   [('LEI-1111', '39', 'em grau cujo valor de vencimento seja igual ou imediatamente superior ao valor do padrão do cargo anteriormente ocupado'),
    ('LEI-1111', '40', 'Fica dispensado do estágio probatório'), ('LEI-1111', '40', 'desde que já o tenha cumprido no cargo de provimento efetivo anteriormente ocupado'),
    ('LEI-1111', '38', 'os providos, na respectiva vacância')])

# ---------------- 82ª leva (25/12/2026, rodada 35 de 100): Resolução TJSP 850/2021 — teletrabalho ----------------
TEL = 'Resolução TJSP 850/2021 — teletrabalho'
bz('tj-tele-cargos', 'Legislação Interna do TJSP', TEL, 'A quem se aplica o teletrabalho de servidores', 'ESCREVENTE · GABINETE DE UPJ · ASSISTENTE JUDICIÁRIO E JURÍDICO · PSICÓLOGO E ASSISTENTE SOCIAL',
   [['ESC', 'Escreventes técnicos judiciários'], ['UPJ', 'Servidores dos gabinetes de juízes atendidos por UPJs'], ['ASS', 'Assistentes judiciários e assistentes jurídicos'],
    ['TEC', 'Psicólogos e assistentes sociais do setor técnico'], ['DEM', 'Demais cargos: pedido do servidor, justificado pelo gestor, apreciado pela Presidência'],
    ['DIS', 'Dúvidas na aplicação: decide a Presidência']],
   'Escrevente já está na lista do teletrabalho; outros cargos dependem de pedido justificado à Presidência.',
   '“O teletrabalho do escrevente depende de autorização da Corregedoria” = ERRADO pela resolução.', 'Res. 850/2021, arts. 1º, 6º e 7º',
   [('LEI-850', '7', 'O presente capítulo aplica-se aos(às) escreventes técnicos judiciários'), ('LEI-850', '7', 'bem como aos(às) psicólogos(as) e assistentes sociais do setor técnico'),
    ('LEI-850', '7', 'devidamente justificado pelo(a) gestor(a), e será apreciado pela Presidência'), ('LEI-850', '6', 'serão decididos pela Presidência'),
    ('LEI-850', '1', 'fora das dependências físicas das unidades do Tribunal de Justiça do Estado de São Paulo, por meio de ambiente virtual')])
bz('tj-tele-plano', 'Legislação Interna do TJSP', TEL, 'Plano de trabalho e acompanhamento', 'PLANO: ATIVIDADES, METAS, COMPARECIMENTO, REUNIÕES · GA-TEL AVALIA NO MÁXIMO A CADA SEMESTRE',
   [['PLA', 'Chefia e gestor elaboram com o servidor o plano: atividades, metas, periodicidade de comparecimento e reuniões'],
    ['COM', 'O gestor pode chamar o servidor à unidade ou trocar por reunião virtual'], ['GA', 'GA-Tel: avaliações no máximo semestrais e relatório anual à Presidência; sem benefício aos membros'],
    ['SGP', 'Capacitação de gestores e servidores: Secretaria de Gestão de Pessoas']],
   'O plano de trabalho é feito junto com o servidor e prevê até quando ele vai ao fórum.',
   '“O GA-Tel recebe gratificação” = ERRADO: não implica nenhum benefício.', 'Res. 850/2021, arts. 14, 16, 21 e 22',
   [('LEI-850', '14', 'elaborar, juntamente com o(a) servidor(a), o plano de trabalho'), ('LEI-850', '14', 'as metas a serem alcançadas'),
    ('LEI-850', '16', 'O comparecimento poderá ser substituído por reuniões virtuais'), ('LEI-850', '21', 'não implicará nenhum benefício aos seus membros'),
    ('LEI-850', '21', 'em avaliações com periodicidade máxima semestral'), ('LEI-850', '22', 'A Secretaria de Gestão de Pessoas - SGP promoverá a capacitação')])
bz('tj-tele-juiz', 'Legislação Interna do TJSP', TEL, 'Teletrabalho do juiz: dias no fórum', 'FINAL OU INTERMEDIÁRIA COM MAIS DE 3 VARAS = 3 DIAS · DEMAIS E SUBSTITUTOS = 4 DIAS · 1/3 PRESENTE TODO DIA',
   [['3D', 'Titular de entrância final, ou intermediária com mais de 3 varas: 3 dias úteis por semana no fórum'],
    ['4D', 'Intermediária com até 3 varas, entrância inicial e substitutos: 4 dias'], ['1/3', 'Em cada dia útil, pelo menos 1/3 dos juízes do fórum presentes'],
    ['CES', 'Corregedoria pode cessar: produtividade baixa, conclusos há mais de 100 dias, recusa a atender advogados'], ['MAI', 'E-mail funcional lido todo dia; contato pelo Teams no expediente']],
   'Comarca menor exige mais presença do juiz: 4 dias; maior, 3.',
   '“Juiz substituto em teletrabalho vai 3 dias ao fórum” = ERRADO: 4.', 'Res. 850/2021, arts. 24 a 27',
   [('LEI-850', '24', 'deverão comparecer ao fórum pelo menos 3 (três) dias úteis por semana'), ('LEI-850', '24', 'deverão comparecer ao fórum pelo menos 4 (quatro) dias úteis por semana'),
    ('LEI-850', '25', 'a presença de pelo menos 1/3 (um terço) do número total de magistrados(as) em exercício no fórum'),
    ('LEI-850', '26', 'aumento de processos conclusos há mais de cem dias'), ('LEI-850', '27', 'acessar diariamente seu e-mail funcional')])

# ---------------- 83ª leva (25/12/2026, rodada 36 de 100): Resolução TJSP 963/2025 — eproc ----------------
EPR = 'Resolução TJSP 963/2025 — sistema eproc'
bz('tj-eproc-gov', 'Legislação Interna do TJSP', EPR, 'Governança do eproc', 'CGE COORDENA · NGN = NEGÓCIO · NGT = TECNOLOGIA · EXTERNO SÓ PELO COMITÊ INTERINSTITUCIONAL',
   [['CGE', 'Comitê Gestor (CGe): coordena; no mínimo um juiz assessor da Presidência, da Vice e da Corregedoria'], ['NGN', 'Núcleo de Gestão Negocial: visão negocial'],
    ['NGT', 'Núcleo de Gestão Técnica: visão tecnológica'], ['EXT', 'Usuários externos: demandas só pelo Comitê Interinstitucional'], ['NAC', 'Princípio: aderência à versão nacional']],
   'O CGe coordena; NGN e NGT só subsidiam, um pelo negócio, outro pela tecnologia.',
   '“Advogado leva demanda do eproc direto ao CGe” = ERRADO: só pelo Comitê Interinstitucional.', 'Res. 963/2025, arts. 2º e 4º a 8º',
   [('LEI-963', '4', 'Comitê Gestor do eproc - Cge'), ('LEI-963', '5', 'um Juiz assessor da Presidência, um Juiz assessor da Vice-Presidência e um juiz Assessor da Corregedoria Geral da Justiça'),
    ('LEI-963', '6', 'pela ótica negocial do sistema eproc'), ('LEI-963', '7', 'pela ótica tecnológica do sistema eproc'),
    ('LEI-963', '8', 'exclusivamente por meio do Comitê Interinstitucional'), ('LEI-963', '2', 'aderência à versão nacional')])
bz('tj-eproc-recursos', 'Legislação Interna do TJSP', EPR, 'Recursos no eproc', 'APELAÇÃO NOS PRÓPRIOS AUTOS · AGRAVO PELO 1º GRAU, VIRA AUTOS APARTADOS · RESE EM AUTOS PRÓPRIOS',
   [['APE', 'Apelação: nos próprios autos; a origem remete eletronicamente ao tribunal'], ['AGR', 'Agravo de instrumento: interposto no sistema de 1º grau, que envia ao 2º grau em autos apartados com nova numeração'],
    ['PEÇ', 'No agravo, junta só a petição com razões, indicando a decisão agravada'], ['RESE', 'Recurso em sentido estrito julgado em 2º grau: autos próprios, por dependência']],
   'Agravo no eproc nasce no 1º grau e sobe sozinho; apelação vai nos próprios autos.',
   '“Agravo de instrumento no eproc é protocolado direto no 2º grau” = ERRADO.', 'Res. 963/2025, arts. 33 a 35',
   [('LEI-963', '33', 'serão processadas nos próprios autos'), ('LEI-963', '34', 'serão interpostos no sistema de primeiro grau, por intermédio do link apropriado'),
    ('LEI-963', '34', 'onde serão processados em autos apartados com nova numeração'), ('LEI-963', '35', 'deverão tramitar em autos próprios')])
bz('tj-eproc-peticionante', 'Legislação Interna do TJSP', EPR, 'O que é responsabilidade do peticionante', 'SISTEMA CERTO · CAMPOS · CPF OU CNPJ · CLASSE E ASSUNTO · PEÇAS ESSENCIAIS',
   [['SIS', 'Escolher o sistema processual correto: senão, o ato não produz efeitos'], ['CAM', 'Preencher os campos obrigatórios e qualificar as partes com CPF ou CNPJ'],
    ['CLA', 'Classificar a petição por classe, assunto e tipo'], ['PEÇ', 'Carregar as peças essenciais, sob pena de rejeição'], ['IND', 'Indisponibilidade: só a falha ou manutenção do TJ certificada pelo administrador']],
   'Errou o sistema processual, o ato não produz efeito: a escolha é só do peticionante.',
   '“O cartório deve migrar a petição protocolada no sistema errado” = ERRADO.', 'Res. 963/2025, arts. 14, 20 e 24',
   [('LEI-963', '14', 'competem exclusivamente ao peticionante, sob pena de não produção dos respectivos efeitos jurídicos'),
    ('LEI-963', '24', 'qualificar corretamente todas as partes e seus representantes'), ('LEI-963', '24', 'classificar corretamente a petição de acordo com a classe, o assunto e o tipo processuais'),
    ('LEI-963', '20', 'certificada pelo administrador do sistema eproc')])

# ---------------- 84ª leva (25/12/2026, rodada 37 de 100): Normas da Corregedoria, Cap. III, Seções VIII a XV ----------------
NS3 = 'Normas da Corregedoria, Tomo I, Cap. III, Seções VIII (subseções I a III) a XIX'
bz('ns-volume', 'Legislação Interna do TJSP', NS3, 'Volumes, numeração e petição fora do protocolo', '200 FOLHAS POR VOLUME · ERROU A NÚMERO: CERTIFICA, NÃO RENUMERA · REPETIU: 188-A · SÓ ENTRA PELO PROTOCOLO',
   [['200', 'Até 200 folhas por volume, salvo ordem do juiz ou para não separar peça e anexos'], ['REN', 'Erro na numeração: certifica; é vedado renumerar'],
    ['LET', 'Número repetido: acrescenta letra (188-a, 188-b) e certifica'], ['PRO', 'Petição só entra pelo protocolo, salvo procuração ou substabelecimento entregue no cartório, ou decisão do juiz']],
   'Numeração errada não se refaz: certifica-se o erro; número repetido ganha letra.',
   '“Erro de numeração: o escrevente renumera as folhas” = ERRADO.', 'Normas, arts. 89, 91 e 92',
   [('LEI-NS3B', '89', 'não excederão de 200 (duzentas) folhas em cada volume'), ('LEI-NS3B', '91', 'certificar-se-á a ocorrência, sendo vedada a renumeração'),
    ('LEI-NS3B', '91', 'acrescentar-se-á apenas uma letra do alfabeto'), ('LEI-NS3B', '92', 'É vedado aos ofícios de justiça receber e juntar petições que não tenham sido encaminhadas pelo setor de protocolo'),
    ('LEI-NS3B', '92', 'juntada de procuração ou de substabelecimento')])
bz('ns-andamento', 'Legislação Interna do TJSP', NS3, 'Ritmo do cartório', 'CONCLUSÃO 1 DIA · ATOS 5 DIAS · PUBLICAÇÃO NO DJE 3 DIAS · PARADO 30 DIAS: REITERA UMA VEZ E CONCLUI',
   [['1', 'Conclusão dos autos em 1 dia'], ['5', 'Atos processuais executados em 5 dias'], ['3', 'Despachos, decisões e sentenças vão ao DJe em até 3 dias da devolução'],
    ['30', 'Aguardando diligência há 30 dias: reitera uma única vez; sem resposta, conclusão ao juiz'], ['ORD', 'Preferência pela ordem cronológica: o juiz para sentenciar, o escrivão para publicar']],
   'Processo não fica parado mais de 30 dias à espera de diligência: reitera-se uma vez e vai ao juiz.',
   '“O cartório reitera a diligência quantas vezes precisar” = ERRADO: uma única vez.', 'Normas, arts. 97, 99 e 133',
   [('LEI-NS3B', '97', 'Deverá ser feita conclusão dos autos no prazo de 1 (um) dia e executados os atos processuais no prazo de 5 (cinco) dias'),
    ('LEI-NS3B', '133', 'dentro do prazo máximo de 3 (três) dias, a contar da devolução dos autos em cartório'),
    ('LEI-NS3B', '99', 'o ofício de justiça reiterará a diligência uma única vez e, em caso de não atendimento, será aberta conclusão ao juiz')])
bz('ns-email', 'Legislação Interna do TJSP', NS3, 'Comunicação eletrônica entre unidades', 'E-MAIL INSTITUCIONAL PESSOAL · CONFIRMAÇÃO VALE PROTOCOLO · SEM CONFIRMAÇÃO = LIDA NO DIA ÚTIL SEGUINTE · DEPOIS, APAGA',
   [['QUE', 'Transmite: dirigente, escrivão, chefe de seção e escrevente técnico judiciário'], ['EML', 'O remetente usa o próprio e-mail institucional, não o da unidade'],
    ['CON', 'Quem recebe expede confirmação de entrega e leitura, que vale como protocolo'], ['PRE', 'Sem confirmação: presume-se recebida e lida no 1º dia útil seguinte'], ['DEL', 'Cumpridas as providências, as mensagens são deletadas']],
   'Na comunicação oficial por e-mail, vale o e-mail institucional do servidor, não o da unidade.',
   '“O escrevente usa o e-mail da vara para enviar” = ERRADO.', 'Normas, arts. 114 a 118 e 121',
   [('LEI-NS3B', '114', 'será realizada por dirigente, escrivão judicial, chefe de seção e escrevente técnico judiciário'),
    ('LEI-NS3B', '115', 'utilizar seu correio eletrônico (e-mail) institucional, e não o da unidade em que lotado'), ('LEI-NS3B', '116', 'que valerão como protocolo'),
    ('LEI-NS3B', '118', 'presumir-se-ão recebidas e lidas as mensagens no primeiro dia útil subsequente ao do envio'), ('LEI-NS3B', '121', 'as mensagens eletrônicas e seus anexos serão deletados')])

# ---------------- 85ª leva (25/12/2026, rodada 38 de 100): Normas, Cap. III, Seções XVI a XIX ----------------
bz('ns-audiencia', 'Legislação Interna do TJSP', NS3, 'Audiência nas Normas', 'DESIGNAR É DO JUIZ (SALVO JUIZADOS) · CONFERE 10 DIAS ANTES · VÍDEO NÃO SE TRANSCREVE (SÓ RECURSO SEM ENVIO ELETRÔNICO)',
   [['DES', 'Designar audiência é atribuição exclusiva e indelegável do juiz, salvo nos juizados especiais'], ['10', 'O servidor confere intimações e requisições 10 dias antes da audiência'],
    ['TER', 'Termo lavrado sob ditado do juiz, rubricado em todas as folhas'], ['TRA', 'Depoimento audiovisual não é transcrito, salvo recurso e impossibilidade de envio eletrônico'],
    ['NUV', 'Gravação no sistema oficial, em nuvem']],
   'O escrevente não marca audiência: designar é ato exclusivo e indelegável do juiz.',
   '“O escrivão pode designar audiência por delegação” = ERRADO, salvo nos juizados.', 'Normas, arts. 143, 145, 148, 150 e 152',
   [('LEI-NS3B', '143', 'A designação de audiências é atribuição exclusiva e indelegável do juiz, salvo nos juizados especiais'),
    ('LEI-NS3B', '148', '10 (dez) dias antes das datas designadas para audiências'), ('LEI-NS3B', '145', 'lavrados sob ditado do juiz'),
    ('LEI-NS3B', '152', 'somente será feita pelo respectivo ofício se houver interposição de recurso e for impossível o envio da documentação eletrônica'),
    ('LEI-NS3B', '150', 'armazenadas em ambiente de nuvem')])
bz('ns-carga', 'Legislação Interna do TJSP', NS3, 'Consulta e carga dos autos', 'CARGA RÁPIDA 1 HORA · PRAZO COMUM: CÓPIAS DE 2 A 6 HORAS · SEGREDO: SÓ PARTES E PROCURADORES · DOCUMENTO DO ADVOGADO NÃO FICA RETIDO',
   [['1H', 'Carga rápida: 1 hora, pedida até 1 hora antes do fim do expediente'], ['2-6', 'Prazo comum: retirada para cópia por 2 a 6 horas'], ['SEG', 'Segredo de justiça: exame só pelas partes e procuradores constituídos'],
    ['RET', 'Vedado reter documento de identificação do advogado ou estagiário'], ['3D', 'Intimado, não devolveu em 3 dias: perde a vista fora do cartório e multa de meio salário mínimo']],
   'Carga rápida dura 1 hora; documento do advogado nunca fica retido no balcão.',
   '“O cartório retém a carteira da OAB como garantia da carga” = ERRADO.', 'Normas, arts. 160, 164 a 167',
   [('LEI-NS3B', '165', 'pelo período de uma hora'), ('LEI-NS3B', '165', 'desde que formulados até 1 (uma) hora antes do término do expediente forense'),
    ('LEI-NS3B', '164', 'pelo prazo de 2 (duas) a 6 (seis) horas'), ('LEI-NS3B', '160', 'será restrito às partes e a seus procuradores devidamente constituídos'),
    ('LEI-NS3B', '166', 'É vedada a retenção do documento de identificação do advogado ou do estagiário de Direito'), ('LEI-NS3B', '167', 'incorrerá em multa correspondente à metade do salário mínimo')])
bz('ns-arquivo', 'Legislação Interna do TJSP', NS3, 'Arquivamento e objetos dos autos', 'SÓ COM SENTENÇA OU DECISÃO TERMINATIVA · FICA 30 DIAS NO CARTÓRIO · PROVISÓRIO: EXECUÇÃO HÁ MAIS DE 1 ANO SEM BENS · OBJETOS: 30 DIAS OU DESTRUIÇÃO',
   [['SEN', 'Nenhum processo é arquivado sem sentença definitiva ou decisão terminativa'], ['30', 'Publicada a decisão de arquivar, fica 30 dias no ofício antes de ir ao arquivo'],
    ['PRV', 'Arquivo provisório: execução de título judicial há mais de 1 ano sem bens localizados'], ['OBJ', 'Objetos anexados: retirada em até 30 dias depois do trânsito, sob pena de destruição'],
    ['TER', 'Partes e advogados não consultam o Arquivo Terceirizado']],
   'Arquivo provisório só na execução parada há mais de 1 ano por falta de bens.',
   '“Processo pode ser arquivado sem sentença por falta de andamento” = ERRADO.', 'Normas, arts. 174, 176, 177, 179 e 180',
   [('LEI-NS3B', '176', 'Nenhum processo será arquivado sem sentença definitiva ou decisão terminativa'), ('LEI-NS3B', '177', 'os processos permanecerão no ofício de justiça por 30 (trinta) dias'),
    ('LEI-NS3B', '179', 'há mais de 1 (um) ano e nos quais não tenham sido localizados bens do executado'), ('LEI-NS3B', '174', 'para retirada em até 30 (trinta) dias, sob pena de destruição'),
    ('LEI-NS3B', '180', 'Fica vedada às partes e advogados a consulta ou retirada de processos nos depósitos do Arquivo Terceirizado')])

# ---------------- 86ª leva (25/12/2026, rodada 39 de 100): Normas, Cap. II, função correcional ----------------
NS2A = 'Normas da Corregedoria, Tomo I, Cap. II, Seção I (subseções I e II)'
bz('ns-correicoes', 'Legislação Interna do TJSP', NS2A, 'Correição ordinária, extraordinária e visita', 'ORDINÁRIA = PREVISTA · EXTRAORDINÁRIA = SEM AVISO · VISITA = DIRIGIDA · ASSUMIU: VISITA EM 30 DIAS (SE NÃO FOR DE NOVEMBRO EM DIANTE)',
   [['ORD', 'Ordinária: fiscalização prevista nas normas e leis de organização judiciária'], ['EXT', 'Extraordinária: excepcional, a qualquer momento, sem prévio anúncio, geral ou parcial'],
    ['VIS', 'Visita: verifica a regularidade ou o saneamento de irregularidades'], ['30', 'Assumiu a corregedoria permanente: visita correcional em até 30 dias, sem edital'],
    ['NOV', 'Assumiu a partir de novembro: a correição geral ordinária dispensa a visita'], ['ESC', 'O escrivão auxilia o juiz; pode haver escrivão ad hoc']],
   'Correição extraordinária vem sem aviso; a visita de quem assume ocorre em até 30 dias.',
   '“A correição extraordinária exige edital prévio” = ERRADO: é sem prévio anúncio.', 'Normas, arts. 6º, 9º e 10',
   [('LEI-NS2', '6', 'realizada a qualquer momento e sem prévio anúncio e poderá ser geral ou parcial'),
    ('LEI-NS2', '6', 'fiscalização direcionada à verificação da regularidade de funcionamento da unidade'),
    ('LEI-NS2', '9', 'Em até 30 (trinta) dias depois de assumir a corregedoria permanente em caráter definitivo, o juiz fará visita correcional'),
    ('LEI-NS2', '9', 'A visita correcional independe de edital'), ('LEI-NS2', '9', 'a partir do mês de novembro, a correição geral ordinária prescindirá da visita correcional'),
    ('LEI-NS2', '10', 'facultada a nomeação de escrivão ‘ad hoc’')])
bz('ns-disc-cgj', 'Legislação Interna do TJSP', NS2A, 'Procedimento disciplinar e a Corregedoria Geral', 'COMUNICA INSTAURAÇÃO, DECISÃO E CAUTELAR · DEMISSÃO SEMPRE VAI À CGJ · CGJ PODE PUNIR DIRETO E REVER ABSOLVIÇÃO',
   [['COM', 'O Juiz Corregedor Permanente comunica à CGJ instauração, decisão final e cautelares'], ['REC', 'Recurso eletrônico; mantida a decisão, sobe à CGJ'],
    ['DEM', 'Proposta de demissão ou cassação: sempre redistribuída à CGJ, mesmo sem recurso'], ['ORI', 'O Corregedor Geral pode aplicar sanção originariamente'],
    ['REV', 'Enquanto não prescrita, a CGJ pode reexaminar absolvição ou arquivamento, de ofício']],
   'Proposta de demissão sobe à Corregedoria Geral mesmo que ninguém recorra.',
   '“Sem recurso, a proposta de demissão transita no juízo” = ERRADO: vai sempre à CGJ.', 'Normas, arts. 16 a 18',
   [('LEI-NS2', '16', 'a instauração, a decisão final e as medidas cautelares impostas ou revogadas'),
    ('LEI-NS2', '17', 'os autos serão sempre redistribuídos à Corregedoria Geral para apreciação, independentemente da não interposição de recurso'),
    ('LEI-NS2', '18', 'poderá aplicar, originariamente, as sanções cabíveis'), ('LEI-NS2', '18', 'reexaminar, de ofício ou mediante provocação, decisões absolutórias ou de arquivamento')])

# ---------------- 87ª leva (25/12/2026, rodada 40 de 100): Normas, Cap. XI, processo eletrônico ----------------
NS11 = 'Normas da Corregedoria, Tomo I, Cap. XI, Seções I a VII'
bz('ns-certificado', 'Legislação Interna do TJSP', NS11, 'Certificado digital e o original eletrônico', 'ICP-BRASIL A3 · CHAVE É RESPONSABILIDADE SÓ DO TITULAR · ORIGINAL = O QUE ESTÁ NO SERVIDOR DO TJ',
   [['A3', 'Autenticidade e integridade por certificação digital ICP-Brasil, padrão A3'], ['CHA', 'Uso e sigilo da chave privada: responsabilidade exclusiva do titular; uso indevido não se alega'],
    ['ASS', 'Todos os atos do processo eletrônico assinados por certificação digital'], ['ORI', 'Original é a versão armazenada no servidor do TJ, em tramitação ou arquivado']],
   'Emprestou o token, responde por ele: o uso indevido da chave não pode ser alegado.',
   '“O advogado pode alegar uso indevido do seu certificado por terceiro” = ERRADO.', 'Normas, arts. 1.192 a 1.195',
   [('LEI-NS11', '1.192', 'mediante uso de certificação digital (ICP-Brasil – Padrão A3)'),
    ('LEI-NS11', '1.193', 'É de exclusiva responsabilidade do titular de certificação digital o uso e sigilo da chave privada'),
    ('LEI-NS11', '1.193', 'não sendo oponível, em nenhuma hipótese, alegação de seu uso indevido'),
    ('LEI-NS11', '1.195', 'Será considerada original a versão armazenada no servidor do Tribunal de Justiça')])
bz('ns-severa', 'Legislação Interna do TJSP', NS11, 'Indisponibilidade severa por 2 dias ou mais', 'SEVERA 2 DIAS SEGUIDOS = SUSPENDE A PARTIR DO 2º DIA · VOLTA NO 1º DIA ÚTIL NORMAL · NÃO TOCA OS 10 DIAS DE GRAÇA',
   [['SUS', 'Severa por 2 ou mais dias consecutivos: prazos suspensos a partir do 2º dia'], ['VOL', 'Retomam no 1º dia útil sem indisponibilidade severa'],
    ['AUD', 'A suspensão não impede audiências e outros atos'], ['GRA', 'Não alcança o período de graça de 10 dias das intimações pelo Portal e-SAJ'],
    ['PET', 'Prazos suspensos não impedem peticionar; pedidos são apreciados depois, salvo urgência']],
   'Dois dias seguidos de queda severa suspendem os prazos desde o segundo dia, mas as audiências seguem.',
   '“A suspensão começa no primeiro dia da indisponibilidade severa” = ERRADO: a partir do segundo.', 'Normas, arts. 1.201, 1.205-B e 1.205-D',
   [('LEI-NS11', '1.205-B', 'suspensão automática dos prazos processuais a partir do segundo dia de indisponibilidade'),
    ('LEI-NS11', '1.205-B', 'retomam automaticamente seu curso a partir do primeiro dia útil sem a indisponibilidade severa'),
    ('LEI-NS11', '1.205-B', 'não prejudica a realização de audiências ou outros atos processuais'), ('LEI-NS11', '1.205-D', 'período de graça (10 dias)'),
    ('LEI-NS11', '1.201', 'A suspensão dos prazos processuais não impedirá o encaminhamento de petições')])
bz('ns-sempre-digital', 'Legislação Interna do TJSP', NS11, 'Sempre digitais, mesmo com principal físico', 'EMBARGOS À EXECUÇÃO E DE TERCEIRO · CUMPRIMENTO DE SENTENÇA · RESTAURAÇÃO = DIGITAIS · SEM TERMO DE CONCLUSÃO E VISTA',
   [['DIG', 'Embargos à execução e de terceiros, cumprimento de sentença e restauração de autos: peticionamento eletrônico obrigatório'],
    ['CAP', 'No físico principal, anota-se na capa que tramitam em formato eletrônico'], ['TER', 'Autos digitais dispensam termos de conclusão e de vista: vale a movimentação na fila']],
   'Cumprimento de sentença é digital mesmo que o processo principal seja de papel.',
   '“Processo físico gera cumprimento de sentença físico” = ERRADO.', 'Normas, arts. 1.214 e 1.240',
   [('LEI-NS11', '1.214', 'Os embargos à execução e de terceiros, o cumprimento de sentença e a restauração de autos estão sujeitos'),
    ('LEI-NS11', '1.214', 'ao peticionamento eletrônico obrigatório e tramitarão no formato digital'), ('LEI-NS11', '1.240', 'São dispensados os termos de conclusão e de vista nos autos digitais')])

# ---------------- 88ª leva (25/12/2026, rodada 41 de 100): Regimento Interno, estrutura e quóruns ----------------
RI = 'Regimento Interno do TJSP'
bz('ri-camaras', 'Legislação Interna do TJSP', RI, 'Seções, Grupos e Câmaras', '3 SEÇÕES (CRIMINAL, PRIVADO, PÚBLICO) · CÂMARA = 5 · JULGA COM 3 · GRUPO = 2 CÂMARAS · PRESIDENTE DE 6 MESES A 1 ANO',
   [['SEC', 'Três Seções: Direito Criminal, Privado e Público'], ['CAM', 'Câmara com cinco desembargadores, designação ordinal'],
    ['TRÊS', 'Julgamento na Câmara: turma de três; infringentes criminais e art. 942 do CPC: os cinco'],
    ['GRU', 'Grupo de Câmaras: reunião de duas Câmaras (ímpar: o primeiro ou o último tem três)'], ['PRE', 'Presidentes eleitos pelos pares, de seis meses a um ano']],
   'Câmara tem cinco, mas julga com três; só infringentes criminais e a ampliação do art. 942 chamam os cinco.',
   '“A Câmara julga sempre com os cinco integrantes” = ERRADO: a regra é turma de três.', 'Regimento, arts. 30, 34, 36, 38 e 41',
   [('LEI-RI', '30', 'uma Seção de Direito Criminal, uma de Direito Privado e uma de Direito Público'),
    ('LEI-RI', '34', 'cada uma será composta por cinco desembargadores'), ('LEI-RI', '36', 'compostos pela reunião de duas Câmaras'),
    ('LEI-RI', '38', 'por período que acordarem, de seis meses a um ano'),
    ('LEI-RI', '41', 'Os feitos de competência das Câmaras são julgados por turma de três desembargadores'), ('LEI-RI', '41', 'pelos cinco integrantes da Câmara')])
bz('ri-quoruns', 'Legislação Interna do TJSP', RI, 'Quórum de instalação e o Ouvidor', 'ÓRGÃO ESPECIAL: 13 PRESENTES · DEMAIS: MAIORIA ABSOLUTA · CSM: 2 DA DIREÇÃO + 2 MEMBROS · OUVIDOR: 2 ANOS, 1 REELEIÇÃO',
   [['13', 'Órgão Especial se instala com no mínimo treze desembargadores'], ['MAJ', 'Órgão Especial, Turmas, Grupos e Câmaras: maioria absoluta presente'],
    ['CSM', 'Conselho Superior: ao menos dois ocupantes de direção e mais dois membros'],
    ['OUV', 'Ouvidor e substituto eleitos pelo Órgão Especial, por 2 anos, permitida uma reeleição']],
   'Treze é o número mágico do Órgão Especial: 25 membros, metade mais um presente.',
   '“O Ouvidor é eleito pelo Tribunal Pleno, sem reeleição” = ERRADO: Órgão Especial, uma reeleição.', 'Regimento, arts. 11, 29-A e 43',
   [('LEI-RI', '11', 'instalar-se-á com a presença de, no mínimo, treze desembargadores'),
    ('LEI-RI', '43', 'serão instaladas somente quando presente a maioria absoluta de seus integrantes'),
    ('LEI-RI', '43', 'presentes, ao menos, dois dos ocupantes dos cargos de direção e mais dois de seus membros'),
    ('LEI-RI', '29-A', 'serão eleitos pelo Órgão Especial, para o período de 2 (dois) anos'), ('LEI-RI', '29-A', 'permitida uma reeleição')])

# ---------------- 89ª leva (25/12/2026, rodada 42 de 100): CF, ingresso, estabilidade e acumulação ----------------
C37 = 'CF, arts. 37 e 38 — administração pública'
C39 = 'CF, arts. 39 a 41 — servidores públicos'
bz('cf-ingresso', 'Direito Constitucional', C37, 'Ingresso no serviço público', 'ESTRANGEIRO: NA FORMA DA LEI · CONCURSO DE PROVAS OU PROVAS E TÍTULOS · COMISSÃO DISPENSA · TEMPORÁRIO: EXCEPCIONAL · SEM CONCURSO = NULO + PUNIÇÃO',
   [['EST', 'Cargos acessíveis a brasileiros e a estrangeiros, na forma da lei'], ['PRO', 'Concurso de provas ou de provas e títulos, conforme a complexidade do cargo'],
    ['COM', 'Cargo em comissão: ressalvado da exigência de concurso'], ['TMP', 'Contratação por tempo determinado: necessidade temporária de excepcional interesse público'],
    ['NUL', 'Desrespeitar concurso ou validade: nulidade do ato e punição da autoridade']],
   'Nunca concurso só de títulos: é de provas, ou de provas e títulos.',
   '“O concurso pode ser apenas de títulos” = ERRADO.', 'CF, art. 37, I, II, IX e § 2º',
   [('LEI-CF', '37', 'assim como aos estrangeiros, na forma da lei'), ('LEI-CF', '37', 'concurso público de provas ou de provas e títulos'),
    ('LEI-CF', '37', 'ressalvadas as nomeações para cargo em comissão'), ('LEI-CF', '37', 'necessidade temporária de excepcional interesse público'),
    ('LEI-CF', '37', 'implicará a nulidade do ato e a punição da autoridade responsável')])
bz('cf-estab-aquis', 'Direito Constitucional', C39, 'Como se adquire a estabilidade', '3 ANOS DE EFETIVO EXERCÍCIO · CARGO EFETIVO POR CONCURSO · AVALIAÇÃO ESPECIAL POR COMISSÃO (PARA GANHAR) ≠ PERIÓDICA (PARA PERDER)',
   [['3A', 'Três anos de efetivo exercício'], ['EFE', 'Só quem foi nomeado para cargo efetivo em virtude de concurso'],
    ['ESP', 'Avaliação especial de desempenho, por comissão instituída para isso: obrigatória para adquirir'],
    ['PER', 'Avaliação periódica (lei complementar): hipótese de perda do cargo pelo estável']],
   'Avaliação especial é a porta de entrada; avaliação periódica é uma das portas de saída.',
   '“Comissionado fica estável após três anos” = ERRADO: só cargo efetivo provido por concurso.', 'CF, art. 41, caput, § 1º, III, e § 4º',
   [('LEI-CF', '41', 'São estáveis após três anos de efetivo exercício os servidores nomeados para cargo de provimento efetivo'),
    ('LEI-CF', '41', 'é obrigatória a avaliação especial de desempenho por comissão instituída para essa finalidade'),
    ('LEI-CF', '41', 'mediante procedimento de avaliação periódica de desempenho, na forma de lei complementar')])
bz('cf-acum-alcance', 'Direito Constitucional', C37, 'Até onde vai a proibição de acumular', 'VALE PARA CARGO, EMPREGO E FUNÇÃO · DIRETA E TODA A INDIRETA · EXCEÇÃO SÓ COM HORÁRIO COMPATÍVEL E DENTRO DO TETO',
   [['EMP', 'Estende-se a empregos e funções'], ['IND', 'Abrange autarquias, fundações, empresas públicas, sociedades de economia mista, subsidiárias e controladas'],
    ['HOR', 'Exceções exigem compatibilidade de horários'], ['TET', 'Mesmo acumulando, respeita o teto do inciso XI']],
   'Trocar o cargo por emprego numa estatal não escapa da proibição de acumular.',
   '“A vedação de acumular não alcança empresa pública” = ERRADO.', 'CF, art. 37, XVI e XVII',
   [('LEI-CF', '37', 'a proibição de acumular estende-se a empregos e funções e abrange autarquias, fundações, empresas públicas'),
    ('LEI-CF', '37', 'quando houver compatibilidade de horários, observado em qualquer caso o disposto no inciso XI')])

# ---------------- 90ª leva (25/12/2026, rodada 43 de 100): CF, art. 7º, mais direitos do trabalhador ----------------
C6 = 'CF, arts. 6º a 11 — direitos sociais'
bz('cf-trab-mais', 'Direito Constitucional', C6, 'Mais direitos do art. 7º', 'DESCANSO DE 2 DIAS, UM DE PREFERÊNCIA NO DOMINGO · AVISO PRÉVIO MÍNIMO 30 DIAS · CRECHE ATÉ 5 ANOS · SEGURO ACIDENTE NÃO EXCLUI INDENIZAÇÃO · AVULSO = PERMANENTE',
   [['DOM', 'Repouso semanal remunerado de 2 dias, um deles preferencialmente aos domingos (desde 16/12/2026)'], ['AVI', 'Aviso prévio proporcional ao tempo de serviço, no mínimo 30 dias'],
    ['CRE', 'Assistência gratuita aos filhos até 5 anos em creches e pré-escolas'], ['SEG', 'Seguro contra acidente, a cargo do empregador, sem excluir indenização por dolo ou culpa'],
    ['AVU', 'Igualdade entre trabalhador com vínculo permanente e avulso']],
   'Descanso semanal: 2 dias, um deles preferencialmente no domingo. “Obrigatoriamente” é a troca clássica.',
   '“O seguro contra acidentes afasta a indenização do empregador culpado” = ERRADO.', 'CF, art. 7º, XV (EC 141/2026), XXI, XXV, XXVIII e XXXIV',
   [('LEI-CF', '7', 'repouso semanal remunerado de 2 (dois) dias, um dos quais preferencialmente aos domingos'), ('LEI-CF', '7', 'aviso prévio proporcional ao tempo de serviço, sendo no mínimo de trinta dias'),
    ('LEI-CF', '7', 'desde o nascimento até 5 (cinco) anos de idade em creches e pré-escolas'),
    ('LEI-CF', '7', 'a cargo do empregador, sem excluir a indenização a que este está obrigado, quando incorrer em dolo ou culpa'),
    ('LEI-CF', '7', 'igualdade de direitos entre o trabalhador com vínculo empregatício permanente e o trabalhador avulso')])

# ---------------- 91ª leva (25/12/2026, rodada 44 de 100): Português, crase ----------------
PCR = 'Norma-padrão (crase)'
bz('pt-crase-nunca', 'Língua Portuguesa', 'Crase', 'Onde nunca há crase', 'VERBO · MASCULINO · PRONOME PESSOAL · “A” SOLTO ANTES DE PLURAL · PALAVRA REPETIDA',
   [['VB', 'Antes de verbo: “começou a chover”'], ['MAS', 'Antes de masculino: “a prazo”, “a pé” (salvo “à moda de”: “bife à milanesa”)'],
    ['PRO', 'Antes de pronome pessoal e da maioria dos de tratamento: “a ela”, “a Vossa Excelência”'],
    ['PL', '“A” no singular antes de palavra no plural: “falou a pessoas estranhas”'], ['REP', 'Entre palavras repetidas: “cara a cara”, “gota a gota”']],
   'Se o “a” está sozinho antes de um plural, é só preposição: não tem artigo para fundir.',
   '“Refiro-me à Vossa Senhoria” = ERRADO.', PCR,
   (), ['crase antes de verbo', 'crase antes de pronome', 'cara a cara', 'pronome de tratamento'])
bz('pt-crase-facult', 'Língua Portuguesa', 'Crase', 'Crase facultativa', 'NOME DE MULHER · MINHA, SUA, NOSSA (SINGULAR) · DEPOIS DE “ATÉ”',
   [['NOM', 'Antes de nome próprio feminino de pessoa: “entreguei a Maria” ou “à Maria”'],
    ['POS', 'Antes de possessivo feminino no singular: “a minha mãe” ou “à minha mãe”'], ['ATÉ', 'Depois de “até”: “foi até a porta” ou “até à porta”']],
   'No singular é sempre facultativa; no plural, depende do artigo: “às minhas irmãs” (com) ou “a minhas irmãs” (sem).',
   'Questão que diz que retirar o acento “altera o sentido” nesses três casos = ERRADO: é facultativo.', PCR,
   (), ['crase facultativa', 'facultativo o acento', 'pronome possessivo feminino'])
bz('pt-crase-horas', 'Língua Portuguesa', 'Crase', 'Crase com horas', 'HORA CERTA = “ÀS” · “DAS… ÀS” · DESDE, APÓS, ENTRE = SEM CRASE',
   [['H', 'Hora determinada: “às 14h”, “à uma hora”'], ['DA', 'Faixa com “das”: “das 9h às 17h”'],
    ['DE', 'Faixa com “de”: “de 9h a 17h” (sem artigo, sem crase)'], ['PRE', 'Outra preposição antes: “desde as 8h”, “após as 10h”, “entre as 8h e as 10h”']],
   'O par tem de combinar: “das… às” ou “de… a”; misturar os dois é erro.',
   '“Atendimento de 9h às 17h” = ERRADO na norma-padrão.', PCR,
   (), ['crase com horas', 'crase antes de horas', 'crase antes de hora'])

# ---------------- 92ª leva (25/12/2026, rodada 45 de 100): Português, concordância verbal ----------------
PCV = 'Norma-padrão (concordância)'
bz('pt-conc-casos', 'Língua Portuguesa', 'Concordância verbal e nominal', 'Concordância verbal: os casos que caem', 'MAIS DE UM = SINGULAR · A MAIORIA DE = OS DOIS · CERCA DE = NUMERAL · COMPOSTO ANTES = PLURAL',
   [['M1', '“Mais de um”: verbo no singular (“mais de um candidato faltou”)'],
    ['MAI', 'Coletivo partitivo + plural (“a maioria dos alunos”): singular ou plural'],
    ['CER', '“Cerca de”, “perto de”: concorda com o numeral (“cerca de dez pessoas chegaram”)'],
    ['COM', 'Sujeito composto antes do verbo: plural (“o juiz e o promotor saíram”)']],
   'Com “a maioria de” + plural, singular e plural estão certos: desconfie da alternativa que chama um deles de erro.',
   '“Mais de um servidor faltaram” = ERRADO.', PCV,
   (), ['mais de um', 'sujeito composto', 'coletivo partitivo', 'expressao partitiva'])
bz('pt-conc-quem', 'Língua Portuguesa', 'Concordância verbal e nominal', '“Fui eu que” x “fui eu quem”', 'QUE PUXA O PRONOME · QUEM PUXA A 3ª PESSOA (OU O PRONOME)',
   [['QUE', 'Com “que”, o verbo concorda com o pronome: “fui eu que fiz”, “fomos nós que pedimos”'],
    ['QUEM', 'Com “quem”, 3ª pessoa do singular: “fui eu quem fez”: é a forma segura na prova'],
    ['SER', 'O verbo “ser” concorda com o pronome pessoal: “fui eu”, “foram eles”']],
   'O “que” é transparente: o verbo enxerga o pronome atrás dele.',
   '“Fomos nós que pediu” = ERRADO.', PCV,
   (), ['fui eu que', 'fui eu quem', 'pronome relativo que', 'pronome relativo quem'])

# ---------------- 93ª leva (25/12/2026, rodada 46 de 100): Português, regência e pronome relativo ----------------
PRG = 'Norma-padrão (regência)'
bz('pt-regencia3', 'Língua Portuguesa', 'Regência verbal e nominal', 'Chegar, morar, pagar e esquecer', 'CHEGAR A · MORAR EM · PAGAR A QUEM, O QUÊ · ESQUECER-SE DE (COM PRONOME)',
   [['CHE', 'Chegar e ir pedem “a”: “cheguei ao fórum” (não “no fórum”)'], ['MOR', 'Morar, residir, situar-se pedem “em”: “residente na Rua X”'],
    ['PAG', 'Pagar e perdoar: “a” para a pessoa, direto para a coisa (“paguei a conta ao credor”)'],
    ['ESQ', 'Esquecer e lembrar: com pronome, “de” (“esqueci-me do prazo”); sem pronome, direto (“esqueci o prazo”)']],
   'Pronome e preposição andam juntos em esquecer/lembrar: os dois ou nenhum.',
   '“Esqueci do prazo” = ERRADO na norma-padrão; “esqueci-me do prazo” ou “esqueci o prazo”.', PRG,
   (), ['chegou ao', 'esqueci-me', 'esquecer-se', 'lembrar-se', 'residente na', 'regencia verbal'])
bz('pt-relativos', 'Língua Portuguesa', 'Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)', 'Pronomes relativos: cujo, onde e a preposição', 'CUJO SEM ARTIGO · ONDE SÓ PARA LUGAR · A PREPOSIÇÃO DO VERBO VAI ANTES DO RELATIVO',
   [['CUJ', '“Cujo” indica posse e concorda com o possuído; nunca “cujo o”'], ['OND', '“Onde” só para lugar físico; “aonde” com verbo de movimento'],
    ['PRE', 'A preposição pedida pelo verbo vem antes do relativo: “o filme a que assisti”, “a lei de que precisamos”'],
    ['QUA', '“O qual” concorda em gênero e número com o antecedente']],
   'Monte a frase “de trás para frente”: assisti A o filme → o filme A QUE assisti.',
   '“A situação onde o réu se encontra” para situação abstrata = ERRADO na norma-padrão: “em que”.', PRG,
   (), ['cujo', 'cuja', 'cujos', 'aonde', 'pronome relativo', 'pronomes relativos'])

# ---------------- 94ª leva (25/12/2026, rodada 47 de 100): Português, conjunções ----------------
PCJ = 'Norma-padrão (conjunções)'
CLS = 'Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)'
bz('pt-adversativas', 'Língua Portuguesa', CLS, 'Mas, porém, contudo: oposição', 'MAS · PORÉM · CONTUDO · TODAVIA · ENTRETANTO · NO ENTANTO = OPOSIÇÃO',
   [['ADV', 'Adversativas: mas, porém, contudo, todavia, entretanto, no entanto'],
    ['TRO', 'Trocam entre si sem mudar o sentido; trocar por “portanto” muda (vira conclusão)'],
    ['POS', 'Porém, contudo, todavia e entretanto podem vir no meio da oração, entre vírgulas; “mas” só no início']],
   'Na troca de conectivo, primeiro nomeie a relação; depois procure outro conectivo da mesma família.',
   '“Mas” substituído por “portanto” mantendo o sentido = ERRADO.', PCJ,
   (), ['adversativa', 'adversativas', 'conjuncao adversativa'])
bz('pt-como', 'Língua Portuguesa', CLS, 'Os sentidos do “como”', 'COMO NO INÍCIO = CAUSA · COMO = CONFORME · COMO = TAL QUAL · “TÃO… QUE” = CONSEQUÊNCIA',
   [['CAU', 'Causal, no início: “Como choveu, a audiência atrasou” (= porque)'], ['CNF', 'Conformativo: “Agiu como manda a lei” (= conforme)'],
    ['CMP', 'Comparativo: “Trabalha como um relógio” (= tal qual)'], ['CNS', 'Consecutiva não é “como”: “tão… que”, “tanto… que”']],
   'Teste da troca: porque, conforme ou tal qual; o que encaixa sem mudar o sentido dá a relação.',
   '“Como estava doente, faltou” classificado como comparativo = ERRADO: é causal.', PCJ,
   (), ['conjuncao como', 'valor de como', 'conformativa', 'conformativo', 'consecutiva', 'oracao causal'])

# ---------------- 95ª leva (25/12/2026, rodada 48 de 100): Português, pontuação e coesão ----------------
bz('pt-pont-outros', 'Língua Portuguesa', 'Pontuação', 'Dois-pontos, travessão e ponto e vírgula', 'DOIS-PONTOS ANUNCIAM · TRAVESSÃO DESTACA (= VÍRGULAS) · PONTO E VÍRGULA SEPARA ITENS COM VÍRGULA DENTRO',
   [['DP', 'Dois-pontos: introduzem explicação, enumeração, citação ou conclusão'],
    ['TRA', 'Travessões duplos isolam o mesmo que duas vírgulas (aposto, intercalação), com mais destaque'],
    ['PV', 'Ponto e vírgula: separa itens de uma série que já têm vírgulas, ou orações coordenadas longas']],
   'Trocar dois travessões por duas vírgulas não muda o sentido; trocar um par por uma vírgula só, muda.',
   '“A troca dos travessões por parênteses torna a frase incorreta” = em regra ERRADO: os dois isolam a intercalação.', 'Norma-padrão (pontuação)',
   (), ['dois-pontos', 'dois pontos', 'travessao', 'travessoes', 'ponto e virgula'])
bz('pt-coesao-ref', 'Língua Portuguesa', 'Relações entre ideias e recursos de coesão', 'A quem o pronome se refere', 'VOLTA NO TEXTO E TROCA · CONCORDA EM GÊNERO E NÚMERO · O MAIS PRÓXIMO NEM SEMPRE É O CERTO',
   [['VOL', 'Anáfora: o termo retoma algo dito antes'], ['ANT', 'Catáfora: anuncia algo que vem depois (“disse isto: …”)'],
    ['TRO', 'Teste: troque o pronome pelo candidato; a frase tem de manter o sentido'], ['CON', 'Gênero e número eliminam candidatos: “ela” não retoma “os réus”']],
   'Pergunta “o termo X retoma Y”: substitua X por Y no texto e leia de novo.',
   '“O pronome retoma o termo imediatamente anterior” como regra automática = ARMADILHA.', 'Norma-padrão (coesão)',
   (), ['retoma', 'referente', 'anafora', 'anaforico', 'catafora', 'elemento coesivo', 'faz referencia a'])

# ---------------- 96ª leva (25/12/2026, rodada 49 de 100): Português, colocação e significação ----------------
bz('pt-enclise-proib', 'Língua Portuguesa', 'Colocação pronominal', 'Ênclise proibida', 'FUTURO E PARTICÍPIO NÃO ACEITAM PRONOME DEPOIS · INÍCIO DE FRASE NÃO ACEITA ANTES',
   [['FUT', 'Futuro do presente e do pretérito: nunca ênclise (“farei-o” = errado; “fá-lo-ei” ou “o farei”)'],
    ['PAR', 'Particípio: nunca pronome depois (“tinha entregado-lhe” = errado; “tinha-lhe entregado”)'],
    ['INI', 'Início de frase: não se começa com pronome oblíquo átono (“Me disseram” = errado na norma-padrão)']],
   'Particípio e futuro afastam o pronome de trás; início de período afasta o pronome da frente.',
   '“Entregarei-lhe o processo” = ERRADO.', 'Norma-padrão (colocação pronominal)',
   (), ['enclise', 'pronome obliquo', 'colocacao do pronome', 'proclise', 'mesoclise'])
bz('pt-parecidas2', 'Língua Portuguesa', 'Sinônimos e antônimos', 'Pares que a banca troca', 'MAU X MAL · A FIM X AFIM · SENÃO X SE NÃO · ACERCA X HÁ CERCA',
   [['MAU', '“Mau” opõe-se a “bom”; “mal” opõe-se a “bem”'], ['FIM', '“A fim de” = para; “afim” = semelhante, parente'],
    ['SEN', '“Senão” = caso contrário, exceto; “se não” = caso não (condição)'], ['ACE', '“Acerca de” = sobre; “há cerca de” = faz aproximadamente']],
   'Troque pelo oposto: se cabe “bom”, é “mau”; se cabe “bem”, é “mal”.',
   '“Ele é um mal servidor” = ERRADO.', 'Norma-padrão (ortografia e sentido)',
   (), ['mau ou mal', 'mal ou mau', 'afim', 'ha cerca de'])

# ---------------- 97ª leva (25/12/2026, rodada 50 de 100): Informática, Word e Excel ----------------
bz('if-word-atalhos', 'Informática', 'Word: formatação, parágrafos, colunas, marcadores e numeração', 'Atalhos de formatação do Word', 'N NEGRITO · I ITÁLICO · S SUBLINHADO · CTRL+SHIFT+> AUMENTA · CTRL+1 E CTRL+2 ESPAÇAMENTO',
   [['N', 'Ctrl+N: negrito (no Word em português)'], ['I', 'Ctrl+I: itálico'], ['S', 'Ctrl+S: sublinhado'],
    ['>', 'Ctrl+Shift+> e Ctrl+Shift+<: aumentam e diminuem a fonte'], ['1/2', 'Ctrl+1: espaçamento simples; Ctrl+2: duplo']],
   'No Word em português, Ctrl+S é sublinhado; para salvar, Ctrl+B.',
   '“Ctrl+S salva o documento no Word em português” = ERRADO: sublinha.', 'Word (Microsoft)',
   (), ['negrito', 'italico', 'texto sublinhado', 'espacamento entre linhas'])
bz('if-excel-mat', 'Informática', 'Excel: células, fórmulas e funções', 'Excel: operadores e ordem das contas', 'TODA FÓRMULA COMEÇA COM = · ^ ANTES DE * E / · DEPOIS + E − · & JUNTA TEXTO · : INTERVALO · ; ARGUMENTOS',
   [['=', 'A fórmula começa com sinal de igual'], ['^', 'Potência primeiro, depois multiplicação e divisão, por último soma e subtração'],
    ['&', '& concatena textos: =A1&" "&B1'], [':', 'Dois-pontos: intervalo (A1:A10)'], [';', 'Ponto e vírgula: separa argumentos (A1;A10 = só as duas)']],
   '=SOMA(A1:A3) soma três células; =SOMA(A1;A3) soma só duas.',
   '“=2+3*2 resulta 10” = ERRADO: resulta 8.', 'Excel (Microsoft)',
   (), ['operadores do excel', 'precedencia', 'concatenar', 'intervalo de celulas', 'a1:a10', 'ordem de precedencia'])

# ---------------- 98ª leva (25/12/2026, rodada 51 de 100): Informática, Windows, e-mail e Excel ----------------
bz('if-lixeira', 'Informática', 'Windows 10 ou superior: pastas, arquivos, atalhos, área de transferência', 'Excluir, mover e copiar no Windows', 'DEL = LIXEIRA · SHIFT+DEL = SEM LIXEIRA · ARRASTAR NA MESMA UNIDADE MOVE · PARA OUTRA, COPIA',
   [['DEL', 'Delete: manda para a Lixeira (dá para restaurar)'], ['SH', 'Shift+Delete: exclui sem passar pela Lixeira'],
    ['MES', 'Arrastar para pasta da mesma unidade: move'], ['OUT', 'Arrastar para outra unidade (pendrive, outro disco): copia'],
    ['CTR', 'Ctrl ao arrastar força a cópia; Shift força mover']],
   'Arquivo de pendrive ou de rede apagado com Delete costuma não ir para a Lixeira: cuidado.',
   '“Shift+Delete envia o arquivo para a Lixeira” = ERRADO.', 'Windows (Microsoft)',
   (), ['lixeira', 'shift+delete', 'shift + delete', 'arrastar', 'mover ou copiar'])
bz('if-anexo', 'Informática', 'Correio eletrônico e internet (URL, links, busca e impressão)', 'Responder, responder a todos e encaminhar', 'RESPONDER = SÓ O REMETENTE · A TODOS = REMETENTE + PARA + CC · ENCAMINHAR LEVA O ANEXO',
   [['RES', 'Responder: só para quem enviou, sem os anexos originais'], ['TOD', 'Responder a todos: remetente e quem estava em Para e Cc (quem estava em Cco não)'],
    ['ENC', 'Encaminhar: escolhe novos destinatários e mantém os anexos']],
   'Quer reenviar o anexo recebido? Encaminhar, não responder.',
   '“Responder a todos inclui os destinatários em cópia oculta” = ERRADO.', 'Correio eletrônico',
   (), ['responder a todos', 'encaminhar', 'encaminhamento', 'anexo', 'anexos'])

# ---------------- 99ª leva (25/12/2026, rodada 52 de 100): Informática, Excel e Word ----------------
bz('if-excel-funcs', 'Informática', 'Excel: células, fórmulas e funções', 'Funções de média, maior e data', 'MÉDIA · MÁXIMO/MÍNIMO · MAIOR(;K)/MENOR(;K) · ARRED(;CASAS) · HOJE() E AGORA() SEM ARGUMENTO',
   [['MED', '=MÉDIA(A1:A10): média aritmética, ignora células vazias'], ['MAX', '=MÁXIMO e =MÍNIMO: o maior e o menor valor'],
    ['K', '=MAIOR(A1:A10;2): o 2º maior; =MENOR(A1:A10;2): o 2º menor'], ['ARR', '=ARRED(número;casas): arredonda'],
    ['HOJ', '=HOJE(): a data atual; =AGORA(): data e hora; os parênteses ficam vazios']],
   'MÁXIMO devolve o maior; MAIOR com k devolve o k-ésimo maior.',
   '“=MAIOR(A1:A5) retorna o maior valor” = ERRADO: falta o k; use =MÁXIMO.', 'Excel (Microsoft)',
   (), ['funcao media', 'funcao maximo', 'funcao minimo', 'funcao maior', 'funcao menor', 'arred', 'funcao hoje', 'funcao agora'])
bz('if-word-tabela', 'Informática', 'Word: tabelas, quebras, numeração de páginas, legendas, índices, campos e caixas de texto', 'Tabelas no Word', 'TAB NA ÚLTIMA CÉLULA CRIA LINHA · MESCLAR JUNTA · REPETIR CABEÇALHO EM CADA PÁGINA · TEXTO VIRA TABELA',
   [['TAB', 'Tab na última célula: cria uma nova linha'], ['MES', 'Mesclar células junta; Dividir células separa'],
    ['CAB', 'Repetir Linhas de Cabeçalho: o título da tabela aparece em todas as páginas'], ['CON', 'Converter Texto em Tabela usa tabulação, vírgula ou outro separador']],
   'Na última célula, Tab cria linha; Enter cria novo parágrafo na mesma célula.',
   '“Na última célula, a tecla Tab sai da tabela” = ERRADO: cria nova linha.', 'Word (Microsoft)',
   (), ['tabela no word', 'mesclar celulas', 'repetir linhas de cabecalho', 'converter texto em tabela'])

# ---------------- 100ª leva (25/12/2026, rodada 53 de 100): Matemática ----------------
bz('mt-razao-parte', 'Matemática', 'Razão, proporção e regra de três simples e composta', 'Dividir em partes proporcionais', 'SOMA AS PARTES · DIVIDE O TOTAL · MULTIPLICA CADA UMA',
   [['S', 'Some as partes da razão: 2 : 3 → 5 partes'], ['D', 'Divida o total pela soma: 500 ÷ 5 = 100 por parte'],
    ['M', 'Multiplique cada parte: 2 × 100 = 200 e 3 × 100 = 300'], ['INV', 'Inversamente proporcional: use os inversos (1/2 e 1/3) e só depois some']],
   'Confira sempre: as partes somadas têm de dar o total.',
   'Dividir 500 na razão 2 : 3 e responder 250 e 250 = ERRADO.', 'Matemática',
   (), ['partes proporcionais', 'diretamente proporcional', 'inversamente proporcional', 'divisao proporcional', 'na razao'])
bz('mt-juros-montante', 'Matemática', 'Porcentagem e juros simples', 'Juros simples: o montante de uma vez', 'M = C · (1 + i · t) · TAXA E TEMPO NA MESMA UNIDADE',
   [['M', 'Montante = capital × (1 + taxa × tempo)'], ['UNI', '2% ao mês por 1 ano: use 12 meses, não 1'],
    ['VOL', 'Achar o capital: C = M ÷ (1 + i · t)'], ['TAX', 'Achar a taxa: i = J ÷ (C · t)']],
   'R$ 1.000 a 2% ao mês por 6 meses: M = 1.000 × 1,12 = R$ 1.120.',
   'Usar t = 1 com taxa ao mês num prazo de 1 ano = ERRADO.', 'Matemática',
   (), ['montante', 'capital aplicado', 'taxa de juros', 'juros simples'])

# ---------------- 101ª leva (25/12/2026, rodada 54 de 100): Matemática, geometria e números ----------------
bz('mt-volume', 'Matemática', 'Sistemas de medidas; geometria (perímetro, área, volume, ângulo, Pitágoras)', 'Volume e capacidade', '1 dm³ = 1 L · 1 m³ = 1.000 L · VOLUME DO BLOCO = C × L × A',
   [['BLO', 'Bloco retangular: comprimento × largura × altura'], ['CUB', 'Cubo: aresta³'],
    ['DM', '1 dm³ = 1 litro'], ['M3', '1 m³ = 1.000 litros'], ['CM', '1 cm³ = 1 mL']],
   'Caixa de 2 m × 1 m × 0,5 m = 1 m³ = 1.000 L.',
   'Converter m³ em litros multiplicando por 100 = ERRADO: é por 1.000.', 'Matemática',
   (), ['volume', 'capacidade', 'litros', 'metros cubicos', 'm3', 'dm3'])
bz('mt-angulos', 'Matemática', 'Sistemas de medidas; geometria (perímetro, área, volume, ângulo, Pitágoras)', 'Ângulos que caem', 'TRIÂNGULO 180° · QUADRILÁTERO 360° · COMPLEMENTAR 90° · SUPLEMENTAR 180° · OPOSTOS PELO VÉRTICE IGUAIS',
   [['TRI', 'Soma dos ângulos internos do triângulo: 180°'], ['QUA', 'Quadrilátero: 360°'],
    ['COM', 'Complementares somam 90°; suplementares somam 180°'], ['OPV', 'Opostos pelo vértice são iguais'], ['POL', 'Polígono de n lados: (n − 2) × 180°']],
   'Complemento de 30° é 60°; suplemento de 30° é 150°.',
   'Trocar complementar (90°) por suplementar (180°) é o erro mais comum.', 'Matemática',
   (), ['angulo', 'angulos', 'complementar', 'suplementar', 'opostos pelo vertice', 'angulos internos'])

# ---------------- 102ª leva (25/12/2026, rodada 55 de 100): Matemática, equações e porcentagem ----------------
bz('mt-equacao1', 'Matemática', 'Equações do 1º e do 2º grau; sistemas do 1º grau', 'Equação do 1º grau sem erro de sinal', 'PASSOU PARA O OUTRO LADO, TROCA A OPERAÇÃO · O QUE MULTIPLICA PASSA DIVIDINDO',
   [['SOM', 'Soma vira subtração e vice-versa ao mudar de lado'], ['MUL', 'Multiplicação vira divisão e vice-versa'],
    ['NEG', '−x = 5 → x = −5: multiplique os dois lados por −1'], ['VER', 'Substitua o resultado na equação para conferir']],
   '3x + 4 = 19 → 3x = 15 → x = 5; conferindo: 3 · 5 + 4 = 19.',
   'Passar o 3 de “3x” subtraindo, em vez de dividindo = ERRADO.', 'Matemática',
   (), ['equacao do 1o grau', 'equacao do primeiro grau', 'primeiro grau', 'valor de x'])
bz('mt-pct-de', 'Matemática', 'Porcentagem e juros simples', 'Porcentagem: quanto é, quanto foi, quanto variou', 'PARTE ÷ TODO · NOVO ÷ VELHO − 1 · DESCONTO SOBRE O PREÇO ORIGINAL',
   [['PAR', 'Que porcentagem A é de B: A ÷ B × 100'], ['VAR', 'Variação: (novo ÷ antigo − 1) × 100'],
    ['VOL', 'Preço já com 25% de aumento: divida por 1,25 para voltar ao original'], ['PP', 'De 10% para 15% = 5 pontos percentuais, mas 50% de aumento']],
   'Subiu de 80 para 100: 100 ÷ 80 = 1,25 → aumento de 25%.',
   'Calcular a variação dividindo pelo valor novo = ERRADO: divide pelo antigo.', 'Matemática',
   (), ['porcentagem', 'percentual', 'pontos percentuais', 'variacao percentual', 'aumento percentual'])

# ---------------- 103ª leva (25/12/2026, rodada 56 de 100): Matemática, MMC, médias e problemas ----------------
bz('mt-mmc-conta', 'Matemática', 'Operações com números reais; MMC e MDC', 'Calcular MMC e MDC rápido', 'MMC = TODOS OS FATORES, MAIOR EXPOENTE · MDC = SÓ OS COMUNS, MENOR EXPOENTE · MMC × MDC = A × B',
   [['MMC', 'Fatores comuns e não comuns, cada um com o maior expoente'], ['MDC', 'Só os fatores comuns, com o menor expoente'],
    ['PRO', 'Para dois números: MMC × MDC = produto dos dois'], ['PRI', 'Primos entre si (MDC = 1): o MMC é o produto']],
   '12 = 2² · 3 e 18 = 2 · 3²: MMC = 2² · 3² = 36; MDC = 2 · 3 = 6; 36 × 6 = 12 × 18.',
   'Usar o maior expoente no MDC = ERRADO: no MDC vale o menor.', 'Matemática',
   (), ['fatoracao', 'decomposicao em fatores primos', 'fatores primos', 'primos entre si'])
bz('mt-media-nova', 'Matemática', 'Média aritmética simples e ponderada', 'Média que muda quando entra ou sai alguém', 'SOMA = MÉDIA × QUANTIDADE · MEXE NA SOMA · DIVIDE DE NOVO',
   [['SOM', 'Transforme a média em soma: 5 notas com média 7 = soma 35'], ['ENT', 'Entrou um valor: some à soma e divida pela nova quantidade'],
    ['SAI', 'Saiu um valor: subtraia da soma e divida pela nova quantidade'], ['FAL', 'Para achar o valor que falta: média desejada × total − soma atual']],
   'Média 7 em 5 provas e uma 6ª nota 10: (35 + 10) ÷ 6 = 7,5.',
   'Fazer a média de 7 e 10 (8,5) ignorando o peso das 5 provas = ERRADO.', 'Matemática',
   (), ['media aritmetica', 'media das notas', 'nova media', 'media passou'])

# ---------------- 104ª leva (25/12/2026, rodada 57 de 100): Raciocínio Lógico ----------------
bz('rl-tabela-v', 'Raciocínio Lógico', 'Estruturas lógicas: proposições, conectivos, negação e equivalência', 'Tabela-verdade: quantas linhas', 'LINHAS = 2 ELEVADO AO Nº DE PROPOSIÇÕES SIMPLES · CONTE AS LETRAS DIFERENTES, NÃO AS REPETIDAS',
   [['2N', 'n proposições simples distintas: 2ⁿ linhas'], ['REP', 'P aparecendo duas vezes conta uma só'],
    ['EX', 'P, Q e R: 2³ = 8 linhas'], ['TAU', 'Tautologia: verdadeira em todas as linhas; contradição: falsa em todas']],
   '(P ∧ Q) → (P ∨ R) tem três letras distintas: 8 linhas.',
   'Contar cada aparição da letra como proposição nova = ERRADO.', 'Tabela-verdade',
   (), ['numero de linhas', 'quantas linhas', 'linhas da tabela', 'tautologia', 'contingencia'])
bz('rl-silogismo', 'Raciocínio Lógico', 'Lógica de argumentação', 'Argumento válido: as duas falácias do “se… então”', 'AFIRMA A 1ª → VALE · NEGA A 2ª → VALE · AFIRMA A 2ª OU NEGA A 1ª → FALÁCIA',
   [['MP', 'Se P então Q; P. Logo Q: válido'], ['MT', 'Se P então Q; não Q. Logo não P: válido'],
    ['AC', 'Se P então Q; Q. Logo P: inválido (afirmar o consequente)'], ['NA', 'Se P então Q; não P. Logo não Q: inválido (negar o antecedente)']],
   'Válido não quer dizer verdadeiro: é a forma que garante a conclusão se as premissas forem verdadeiras.',
   '“Se chove, a rua molha. A rua está molhada. Logo, choveu” = argumento INVÁLIDO.', 'Lógica de argumentação',
   (), ['argumento valido', 'argumento invalido', 'falacia', 'modus ponens', 'modus tollens', 'validade do argumento'])

# ---------------- 105ª leva (25/12/2026, rodada 58 de 100): Raciocínio Lógico, ordenação e diagramas ----------------
bz('rl-ordenar', 'Raciocínio Lógico', 'Relações arbitrárias: associação e ordenação de pessoas, lugares e eventos', 'Fila, mesa e ordem de chegada', 'DESENHE AS POSIÇÕES · COMECE PELA PISTA FIXA · “ENTRE” NÃO É “AO LADO” · MESA REDONDA: FIXE UM',
   [['DES', 'Desenhe as posições antes de ler as pistas'], ['FIX', 'Comece pela pista que crava uma posição (“é o 3º”, “está na ponta”)'],
    ['ENT', '“Entre A e B” não diz que estão colados'], ['RED', 'Mesa redonda: fixe uma pessoa e posicione as outras em relação a ela'],
    ['TES', 'Quando houver duas saídas, teste cada uma até uma pista quebrar']],
   'Pista negativa (“não é o último”) só serve depois das fixas: guarde para o fim.',
   'Tratar “entre” como “imediatamente ao lado” = ERRADO.', 'Lógica de argumentação',
   (), ['ordenacao', 'fila', 'mesa redonda', 'ordem de chegada', 'sentados'])
bz('rl-conjuntos', 'Raciocínio Lógico', 'Diagramas lógicos', 'Conjuntos: quem faz as duas coisas', 'COMECE PELO MEIO · A ∪ B = A + B − A ∩ B · NENHUM DOS DOIS = TOTAL − UNIÃO',
   [['MEI', 'Preencha primeiro a interseção (quem está nos dois)'], ['UNI', 'União: A + B − interseção'],
    ['SÓ', 'Só A = A − interseção'], ['NEN', 'Nenhum dos dois = total − união']],
   '30 gostam de café, 20 de chá, 8 de ambos: 30 + 20 − 8 = 42 gostam de pelo menos um.',
   'Somar A e B sem descontar a interseção = ERRADO: conta duas vezes quem está nos dois.', 'Lógica de quantificadores',
   (), ['conjuntos', 'intersecao', 'diagrama de venn', 'pelo menos um dos'])

# ---------------- 106ª leva (25/12/2026, rodada 59 de 100): Raciocínio Lógico e Matemática ----------------
bz('rl-seq-fig', 'Raciocínio Lógico', 'Sequências numéricas, de letras e figurais', 'Sequência de figuras', 'OLHE UMA COISA POR VEZ: GIRO · COR · QUANTIDADE · POSIÇÃO',
   [['GIR', 'Giro: quantos graus por passo (90°, 45°) e para que lado'], ['COR', 'Cor ou preenchimento: alterna ou avança'],
    ['QTD', 'Quantidade de elementos: soma ou dobra a cada passo'], ['POS', 'Posição: o elemento anda de canto em canto'],
    ['CIC', 'Achou o ciclo? Posição n = resto de n pelo tamanho do ciclo']],
   'Cada atributo tem sua própria regra: separe giro de cor antes de decidir.',
   'Escolher a alternativa que “parece” seguir sem testar cada atributo = armadilha.', 'Sequências',
   (), ['sequencia de figuras', 'figura seguinte', 'proxima figura'])
bz('mt-tempo', 'Matemática', 'Sistemas de medidas; geometria (perímetro, área, volume, ângulo, Pitágoras)', 'Horas, minutos e velocidade', '1 H = 60 MIN · 0,5 H = 30 MIN (NÃO 50) · VELOCIDADE = DISTÂNCIA ÷ TEMPO · KM/H ÷ 3,6 = M/S',
   [['DEC', 'Hora decimal: 1,5 h = 1 h 30 min; 0,2 h = 12 min'], ['VEL', 'v = d ÷ t; d = v × t; t = d ÷ v'],
    ['CON', 'km/h para m/s: divide por 3,6; de m/s para km/h: multiplica'], ['SOM', 'Somar horários: passou de 60 min, sobe 1 hora']],
   '120 km a 80 km/h: t = 1,5 h = 1 h 30 min.',
   'Ler 1,5 h como 1 h 50 min = ERRADO.', 'Matemática',
   (), ['velocidade media', 'km/h', 'horas e minutos', 'tempo gasto'])

# ---------------- 107ª leva (25/12/2026, rodada 60 de 100): Informática e Português ----------------
bz('if-teams-reuniao', 'Informática', 'Teams: chats, chamadas, grupos, reuniões e gravação', 'Reunião no Teams: o que cada papel pode', 'ORGANIZADOR MANDA · APRESENTADOR COMPARTILHA · PARTICIPANTE ASSISTE · GRAVAÇÃO AVISA TODOS',
   [['ORG', 'Organizador: agenda, define as opções da reunião e os papéis'], ['APR', 'Apresentador: compartilha a tela e pode admitir quem está no lobby'],
    ['PAR', 'Participante: fala e conversa, mas não compartilha a tela, se a opção estiver restrita'],
    ['GRA', 'Ao iniciar a gravação, todos recebem aviso de que a reunião está sendo gravada']],
   'Quem pode compartilhar a tela é definido nas Opções da reunião pelo organizador.',
   '“A gravação no Teams é feita sem que os participantes sejam avisados” = ERRADO.', 'Teams (Microsoft)',
   (), ['organizador da reuniao', 'apresentador da reuniao', 'opcoes da reuniao', 'lobby', 'reuniao do teams'])
bz('pt-voz-reflexa', 'Língua Portuguesa', 'Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)', 'Os valores do “se”', 'APASSIVADOR (VTD) · ÍNDICE DE INDETERMINAÇÃO (VTI/VI) · REFLEXIVO (A SI MESMO) · CONDICIONAL (CASO) · INTEGRANTE (SE = ISSO)',
   [['APA', 'Apassivador: “vendem-se casas” = casas são vendidas'], ['IND', 'Índice de indeterminação: “precisa-se de técnicos”, “vive-se bem”'],
    ['REF', 'Reflexivo: “ele se feriu” = feriu a si mesmo'], ['CON', 'Conjunção condicional: “se chover” = caso chova'],
    ['INT', 'Conjunção integrante: “perguntou se viria” = perguntou isso']],
   'Teste da troca: “caso” → condicional; “isso” → integrante; “a si mesmo” → reflexivo.',
   '“Precisa-se de técnicos”: chamar o “se” de apassivador = ERRADO.', 'Norma-padrão (pronomes)',
   (), ['particula se', 'valor do se', 'funcao do se', 'indice de indeterminacao', 'conjuncao integrante', 'pronome reflexivo'])

# ---------------- 108ª leva (25/12/2026, rodada 67 de 100): CPP, procedimento comum ----------------
PRC = 'CPP, arts. 394 a 405 — procedimento comum'
bz('pp-ordem-aij', 'Direito Processual Penal', PRC, 'A ordem da audiência de instrução', 'OFENDIDO · ACUSAÇÃO · DEFESA · PERITOS · ACAREAÇÃO · RECONHECIMENTO · RÉU POR ÚLTIMO',
   [['OFE', 'Declarações do ofendido'], ['TA', 'Testemunhas da acusação, depois as da defesa, nesta ordem'],
    ['PER', 'Esclarecimentos dos peritos (só se as partes pediram antes)'], ['ACA', 'Acareações e reconhecimento de pessoas e coisas'],
    ['INT', 'Interrogatório do acusado, por último'], ['UMA', 'Tudo numa só audiência; o juiz indefere prova irrelevante, impertinente ou protelatória']],
   'O réu fala por último porque se defende de tudo o que foi produzido antes.',
   '“O interrogatório abre a audiência de instrução” = ERRADO: é o último ato.', 'CPP, art. 400',
   [('LEI-CPP', '400', 'proceder-se-á à tomada de declarações do ofendido, à inquirição das testemunhas arroladas pela acusação e pela defesa, nesta ordem'),
    ('LEI-CPP', '400', 'interrogando-se, em seguida, o acusado'), ('LEI-CPP', '400', 'Os esclarecimentos dos peritos dependerão de prévio requerimento das partes'),
    ('LEI-CPP', '400', 'podendo o juiz indeferir as consideradas irrelevantes, impertinentes ou protelatórias')],
   ['ordem da instrucao', 'interrogatorio por ultimo', 'ordem dos atos', 'art. 400', 'declaracoes do ofendido'])
bz('pp-prioridade', 'Direito Processual Penal', PRC, 'Prioridade e juiz da sentença', 'HEDIONDO E VIOLÊNCIA CONTRA A MULHER: PRIORIDADE · MULHER VÍTIMA: SEM CUSTAS (SALVO MÁ-FÉ) · QUEM INSTRUIU SENTENCIA',
   [['PRI', 'Crime hediondo ou violência contra a mulher: prioridade em todas as instâncias'],
    ['CUS', 'Violência contra a mulher: sem custas, taxas ou despesas, salvo má-fé (vale para a vítima e, se ela morreu, para os familiares que agem)'],
    ['ID', 'Identidade física: o juiz que presidiu a instrução deverá proferir a sentença'], ['PRE', 'Acusado preso é requisitado; o poder público providencia a apresentação']],
   'Isenção de custas é da vítima, não do réu.',
   '“A isenção de custas do art. 394-A beneficia o acusado” = ERRADO.', 'CPP, arts. 394-A e 399',
   [('LEI-CPP', '394-A', 'terão prioridade de tramitação em todas as instâncias'), ('LEI-CPP', '394-A', 'independerão do pagamento de custas, taxas ou despesas processuais, salvo em caso de má-fé'),
    ('LEI-CPP', '394-A', 'aplicam-se apenas à vítima'), ('LEI-CPP', '399', 'O juiz que presidiu a instrução deverá proferir a sentença')],
   ['prioridade de tramitacao', 'identidade fisica do juiz', 'violencia contra a mulher', 'crime hediondo', 'presidiu a instrucao'])

# ---------------- 109ª leva (25/12/2026, rodada 68 de 100): CP, papéis públicos ----------------
FPP = 'CP, arts. 293 a 305 — falsificação de papéis públicos e falsidade documental'
bz('cp-papel-reuso', 'Direito Penal', FPP, 'Papel público: reaproveitar, usar e petrechos', 'TIROU O CARIMBO PARA REUSAR: 1 A 4 · RECEBEU DE BOA-FÉ E REPASSOU DEPOIS DE SABER: 6 MESES A 2 ANOS · PETRECHOS: 1 A 3',
   [['REU', 'Suprimir carimbo de inutilização de papel legítimo para reusar: reclusão de 1 a 4 anos e multa (e quem usa o papel alterado)'],
    ['BOA', 'Recebeu de boa-fé, descobriu a falsidade e mesmo assim usa ou devolve à circulação: detenção de 6 meses a 2 anos, ou multa'],
    ['PET', 'Fabricar, adquirir, fornecer, possuir ou guardar objeto destinado a falsificar esses papéis: reclusão de 1 a 3 anos e multa'],
    ['FUN', 'Funcionário que se prevalece do cargo: aumenta de sexta parte']],
   'Quem recebeu de boa-fé só responde se repassar depois de conhecer a falsidade, e com pena menor.',
   '“Quem recebe de boa-fé e repassa depois de saber responde como falsificador” = ERRADO: pena própria, menor.', 'CP, arts. 293, §§ 2º a 4º, 294 e 295',
   [('LEI-CP', '293', 'com o fim de torná-los novamente utilizáveis'), ('LEI-CP', '293', 'Quem usa ou restitui à circulação, embora recebido de boa-fé'),
    ('LEI-CP', '293', 'depois de conhecer a falsidade ou alteração, incorre na pena de detenção, de seis meses a dois anos, ou multa'),
    ('LEI-CP', '294', 'Fabricar, adquirir, fornecer, possuir ou guardar objeto especialmente destinado à falsificação'),
    ('LEI-CP', '294', 'reclusão, de um a três anos, e multa'), ('LEI-CP', '295', 'aumenta-se a pena de sexta parte')],
   ['petrechos', 'restitui a circulacao', 'recebido de boa-fe', 'novamente utilizaveis', 'carimbo ou sinal'])

# ---------------- 110ª leva (25/12/2026, rodada 69 de 100): CPP, impedimentos e o serventuário ----------------
JMP = 'CPP, arts. 251 a 258 e 274 — juiz, Ministério Público, impedimentos e suspeições'
bz('pp-imp-4', 'Direito Processual Penal', JMP, 'Os 4 impedimentos do juiz', 'PARENTE ATUOU · EU ATUEI OU TESTEMUNHEI · JULGUEI EM OUTRA INSTÂNCIA · EU OU PARENTE SOU PARTE',
   [['PAR', 'Cônjuge ou parente até o 3º grau funcionou como defensor, advogado, MP, delegado, auxiliar ou perito'],
    ['EU', 'Ele próprio desempenhou qualquer dessas funções ou foi testemunha'], ['INS', 'Funcionou como juiz de outra instância e se pronunciou sobre a questão'],
    ['INT', 'Ele, cônjuge ou parente até o 3º grau é parte ou diretamente interessado']],
   'Impedimento é fato dentro do processo (quem atuou, quem é parte); suspeição é relação com as partes.',
   '“Ter sido testemunha no processo gera suspeição” = ERRADO: é impedimento.', 'CPP, art. 252',
   [('LEI-CPP', '252', 'O juiz não poderá exercer jurisdição no processo em que'), ('LEI-CPP', '252', 'ele próprio houver desempenhado qualquer dessas funções ou servido como testemunha'),
    ('LEI-CPP', '252', 'tiver funcionado como juiz de outra instância, pronunciando-se, de fato ou de direito, sobre a questão'),
    ('LEI-CPP', '252', 'for parte ou diretamente interessado no feito')],
   ['impedimento do juiz', 'impedido', 'servido como testemunha', 'outra instancia', 'art. 252'])
bz('pp-serventuario', 'Direito Processual Penal', JMP, 'Suspeição também vale para o escrevente', 'SUSPEIÇÃO DO JUIZ SE ESTENDE AO SERVENTUÁRIO E AO FUNCIONÁRIO DA JUSTIÇA, NO QUE COUBER',
   [['SER', 'As regras de suspeição dos juízes estendem-se aos serventuários e funcionários da justiça, no que for aplicável'],
    ['MP', 'Ao MP estendem-se as regras de suspeição e de impedimento dos juízes'], ['CRI', 'A parte que injuria o juiz ou cria o motivo de propósito não ganha a suspeição']],
   'Escrevente amigo íntimo do réu também se afasta: o art. 274 leva a suspeição para o cartório.',
   '“As hipóteses de suspeição se limitam ao juiz” = ERRADO.', 'CPP, arts. 256, 258 e 274',
   [('LEI-CPP', '274', 'As prescrições sobre suspeição dos juízes estendem-se aos serventuários e funcionários da justiça'),
    ('LEI-CPP', '258', 'a eles se estendem, no que Ihes for aplicável, as prescrições relativas à suspeição e aos impedimentos dos juízes'),
    ('LEI-CPP', '256', 'quando a parte injuriar o juiz ou de propósito der motivo para criá-la')],
   ['serventuarios', 'serventuario', 'funcionarios da justica', 'art. 274', 'suspeicao do escrivao'])

# ---------------- 111ª leva (25/12/2026, rodada 70 de 100): CPP, deveres do defensor ----------------
bz('pp-def-dever', 'Direito Processual Penal', 'CPP, arts. 261 a 267 — acusado e defensor', 'Deveres do defensor nomeado', 'NOMEADO NÃO RECUSA (SALVO MOTIVO RELEVANTE) · SÓ ABANDONA COM JUSTO MOTIVO COMUNICADO ANTES · SENÃO, INFRAÇÃO DISCIPLINAR',
   [['NOM', 'Advogado nomeado pelo juiz é obrigado a patrocinar o acusado, salvo motivo relevante'],
    ['ABA', 'Não pode abandonar o processo sem justo motivo, previamente comunicado ao juiz'],
    ['DIS', 'Abandono sem isso: responde por infração disciplinar perante o órgão correicional']],
   'A sanção do abandono é disciplinar, no órgão correicional, e não penal.',
   '“O defensor pode abandonar o processo bastando comunicar ao juiz depois” = ERRADO: justo motivo e comunicação prévia.', 'CPP, arts. 264 e 265',
   [('LEI-CPP', '264', 'Salvo motivo relevante, os advogados e solicitadores serão obrigados'),
    ('LEI-CPP', '265', 'O defensor não poderá abandonar o processo sem justo motivo, previamente comunicado ao juiz'),
    ('LEI-CPP', '265', 'responder por infração disciplinar perante o órgão correicional competente')],
   ['abandonar o processo', 'abandono do processo', 'justo motivo', 'infracao disciplinar', 'defensor dativo'])

# ---------------- 112ª leva (25/12/2026, rodada 71 de 100): Português, interpretação ----------------
INT = 'Interpretação: informações literais e inferências'
bz('pt-extrapola', 'Língua Portuguesa', INT, 'As 3 armadilhas da alternativa de interpretação', 'EXTRAPOLOU · GENERALIZOU · INVERTEU',
   [['EXT', 'Extrapolação: diz mais do que o texto autoriza (traz fato ou opinião de fora)'],
    ['GEN', 'Generalização: troca “alguns”, “muitos” por “todos”, “sempre”, “nunca”'],
    ['INV', 'Inversão: troca causa por consequência, ou o sujeito da ação']],
   'Para cada alternativa, aponte a frase do texto que a sustenta; sem frase, descarte.',
   'Alternativa “verdadeira no mundo real” mas ausente do texto = ERRADA.', 'Interpretação de texto',
   (), ['extrapolacao', 'extrapola', 'generalizacao', 'de acordo com o texto', 'conforme o texto', 'infere-se'])
bz('pt-tese', 'Língua Portuguesa', 'Ponto de vista do autor', 'Achar a tese do texto', 'TESE = A IDEIA QUE O AUTOR DEFENDE · ESTÁ NO 1º OU NO ÚLTIMO PARÁGRAFO · ARGUMENTO SERVE A ELA',
   [['TES', 'Tese: a opinião central que o texto todo sustenta'], ['ONDE', 'Costuma aparecer na introdução e voltar na conclusão'],
    ['ARG', 'Exemplos, dados e citações são argumentos, não a tese'], ['VOZ', 'Opinião citada de outra pessoa nem sempre é a do autor']],
   'Pergunte: “o autor escreveu tudo isso para me convencer de quê?”.',
   'Escolher como tese um exemplo ou dado do meio do texto = armadilha clássica.', 'Interpretação de texto',
   (), ['tese', 'ideia central', 'ideia principal', 'objetivo do texto', 'o autor defende'])

# ---------------- 113ª leva (25/12/2026, rodada 72 de 100): Raciocínio Lógico, sequências ----------------
SEQ = 'Sequências numéricas, de letras e figurais'
bz('rl-seq-mult', 'Raciocínio Lógico', SEQ, 'Sequência que multiplica', 'DIFERENÇA NÃO FECHA? DIVIDA UM PELO ANTERIOR · ×2, ×3 · OU “×2 +1”',
   [['RAZ', 'Divida cada termo pelo anterior: razão constante = progressão geométrica (2, 6, 18, 54 → ×3)'],
    ['MIS', 'Regra mista: ×2 + 1 (1, 3, 7, 15, 31)'], ['QUA', 'Quadrados e cubos: 1, 4, 9, 16 · 1, 8, 27, 64'],
    ['DIF2', 'Diferenças que crescem 2, 4, 6…: olhe a diferença das diferenças']],
   'Ordem dos testes: diferença; diferença da diferença; divisão; quadrados; duas sequências intercaladas.',
   'Concluir que “não há padrão” sem testar a divisão = erro comum.', 'Sequências',
   (), ['progressao geometrica', 'razao da sequencia', 'proximo termo', 'termo seguinte', 'quadrados perfeitos'])
bz('rl-seq-pa', 'Raciocínio Lógico', SEQ, 'Termo distante de uma sequência que soma sempre o mesmo', 'Aₙ = A₁ + (N − 1) · R · O 50º TERMO NÃO SE ACHA CONTANDO',
   [['FOR', 'Termo n = primeiro termo + (n − 1) × razão'], ['EX', '5, 8, 11…: termo 50 = 5 + 49 × 3 = 152'],
    ['POS', 'Que posição tem o valor X: n = (X − A₁) ÷ R + 1'], ['CON', 'Conta de “quantos termos”: (último − primeiro) ÷ razão + 1']],
   'De 10 a 100, de 5 em 5: (100 − 10) ÷ 5 + 1 = 19 termos.',
   'Esquecer o “+ 1” ao contar quantos termos há = ERRADO por um.', 'Sequências',
   (), ['progressao aritmetica', 'termo geral', 'quantos termos', 'posicao do termo', 'qual sera o termo'])

# ---------------- 114ª leva (25/12/2026, rodada 73 de 100): Matemática, razão e proporção ----------------
RZ = 'Razão, proporção e regra de três simples e composta'
bz('mt-escala', 'Matemática', RZ, 'Escala, velocidade e densidade: razões que caem', 'ESCALA = DESENHO ÷ REAL (MESMA UNIDADE) · 1 : 100 → 1 CM VALE 1 M',
   [['ESC', 'Escala 1 : 500 = 1 cm no desenho vale 500 cm (5 m) no real'], ['UNI', 'Converta para a mesma unidade antes de dividir'],
    ['ARE', 'Área na escala: o fator vai ao quadrado (escala 1 : 100 → área 1 : 10.000)'], ['PRO', 'Proporção: produto dos meios = produto dos extremos']],
   'Mapa 1 : 200.000 e 3 cm no papel: 600.000 cm = 6 km.',
   'Aplicar a escala linear direto na área = ERRADO: área usa o quadrado.', 'Matemática',
   (), ['escala', 'mapa', 'planta baixa', 'produto dos meios', 'proporcao'])
bz('mt-grandezas', 'Matemática', RZ, 'Direta ou inversamente proporcional: o teste do dobro', 'DOBRA UMA E A OUTRA DOBRA = DIRETA · DOBRA UMA E A OUTRA CAI À METADE = INVERSA',
   [['DIR', 'Direta: a razão x ÷ y é constante (preço e quantidade)'], ['INV', 'Inversa: o produto x · y é constante (velocidade e tempo, operários e dias)'],
    ['NEM', 'Idade e altura: crescem juntas, mas não na mesma razão: não são proporcionais']],
   '6 operários em 10 dias → 12 operários em 5 dias: 6 × 10 = 12 × 5.',
   '“Crescem juntas, logo são diretamente proporcionais” = ERRADO: precisa razão constante.', 'Matemática',
   (), ['diretamente proporcionais', 'inversamente proporcionais', 'grandezas proporcionais', 'grandezas'])

# ---------------- 115ª leva (25/12/2026, rodada 74 de 100): CPP, citação por mandado e edital ----------------
CI = 'CPP, arts. 351 a 372 — citações e intimações'
bz('pp-mandado-edital', 'Direito Processual Penal', CI, 'O que o mandado e o edital de citação precisam ter', 'MANDADO: LEITURA + CONTRAFÉ + CERTIDÃO · EDITAL: JUIZ, RÉU, FIM, ONDE E QUANDO, PRAZO · PORTA DO FÓRUM + IMPRENSA',
   [['MAN', 'Mandado: o oficial lê e entrega a contrafé com dia e hora; certifica a entrega e a aceitação ou recusa'],
    ['EDI', 'Edital: nome do juiz, do réu (ou sinais), o fim, o juízo, dia, hora e lugar, e o prazo'],
    ['PRA', 'O prazo conta da publicação na imprensa, se houver, ou da afixação'], ['AFI', 'Afixado à porta do fórum e publicado na imprensa, onde houver'],
    ['ROG', 'Réu no estrangeiro em lugar sabido: rogatória, e a prescrição fica suspensa até o cumprimento']],
   'Na rogatória do réu no estrangeiro, a prescrição para de correr até a carta ser cumprida.',
   '“A carta rogatória não interfere no prazo prescricional” = ERRADO: suspende.', 'CPP, arts. 357, 365 e 368',
   [('LEI-CPP', '357', 'leitura do mandado ao citando pelo oficial e entrega da contrafé'), ('LEI-CPP', '357', 'sua aceitação ou recusa'),
    ('LEI-CPP', '365', 'o prazo, que será contado do dia da publicação do edital na imprensa, se houver, ou da sua afixação'),
    ('LEI-CPP', '365', 'O edital será afixado à porta do edifício onde funcionar o juízo'),
    ('LEI-CPP', '368', 'suspendendo-se o curso do prazo de prescrição até o seu cumprimento')],
   ['contrafe', 'requisitos da citacao', 'edital de citacao', 'carta rogatoria', 'suspende a prescricao'])
bz('pp-func-adiada', 'Direito Processual Penal', CI, 'Funcionário réu e instrução adiada', 'FUNCIONÁRIO RÉU: AVISA ELE E O CHEFE · INSTRUÇÃO ADIADA: NOVA DATA NA HORA, COM TERMO',
   [['FUN', 'Funcionário público acusado: o dia do comparecimento é notificado a ele e ao chefe da repartição'],
    ['LEG', 'Citação em legação estrangeira: por carta rogatória'], ['ADI', 'Instrução adiada: o juiz marca na hora, na presença das partes e testemunhas, e lavra termo']],
   'O chefe é avisado do dia; quem é citado é o próprio funcionário.',
   '“O funcionário público réu é citado por meio do chefe da repartição” = ERRADO: o chefe é notificado do dia.', 'CPP, arts. 359, 369 e 372',
   [('LEI-CPP', '359', 'será notificado assim a ele como ao chefe de sua repartição'), ('LEI-CPP', '369', 'legações estrangeiras serão efetuadas mediante carta rogatória'),
    ('LEI-CPP', '372', 'o juiz marcará desde logo, na presença das partes e testemunhas, dia e hora para seu prosseguimento')],
   ['chefe de sua reparticao', 'funcionario publico acusado', 'legacoes estrangeiras', 'instrucao adiada'])

# ---------------- 116ª leva (25/12/2026, rodada 75 de 100): Estatuto SP, substituição, transferência e remoção ----------------
SPE = 'Lei 10.261/1968 (Estatuto dos Funcionários Públicos Civis de SP), arts. 1º a 86'
bz('sp-substitui', 'Direito Administrativo', SPE, 'Substituição na chefia', 'SÓ CHEFIA OU DIREÇÃO · SEMPRE UM FUNCIONÁRIO · GANHA O PADRÃO DO SUBSTITUÍDO · TESOUREIRO INDICA O SEU, COM A FIANÇA DELE',
   [['CHE', 'Substituição: impedimento legal e temporário de ocupante de chefia ou direção'], ['VAG', 'Vagou o cargo: o substituto responde pelo expediente até o provimento'],
    ['FUN', 'Recai sempre em funcionário público; se não for automática, depende de ato da autoridade'],
    ['VAL', 'Durante a substituição, recebe o padrão e as vantagens do cargo do substituído, mais as vantagens pessoais'],
    ['TES', 'Tesoureiro e caixa indicam substituto de confiança, respondendo a fiança deles pela gestão do substituto']],
   'O substituto recebe pelo cargo do substituído enquanto durar o impedimento.',
   '“Na substituição, o substituto mantém só o próprio vencimento” = ERRADO.', 'Lei 10.261/1968, arts. 23 a 25',
   [('LEI-SP10261', '23', 'Haverá substituição no impedimento legal e temporário do ocupante de cargo de chefia ou de direção'),
    ('LEI-SP10261', '23', 'o substituto passará a responder pelo expediente da unidade ou órgão correspondente até o provimento do cargo'),
    ('LEI-SP10261', '24', 'A substituição, que recairá sempre em funcionário público'),
    ('LEI-SP10261', '24', 'terá direito a perceber o valor do padrão e as vantagens pecuniárias inerentes ao cargo do substituído'),
    ('LEI-SP10261', '25', 'respondendo a sua fiança pela gestão do substituto')],
   ['substituicao', 'substituto', 'impedimento legal e temporario', 'cargo de chefia'])
bz('sp-remocao', 'Direito Administrativo', SPE, 'Transferência x remoção', 'TRANSFERÊNCIA = OUTRO CARGO · REMOÇÃO = OUTRO LUGAR, MESMO CARGO · ELEIÇÃO: NÃO REMOVE DE OFÍCIO 6 MESES ANTES ATÉ 3 DEPOIS',
   [['TRA', 'Transferência: de um cargo efetivo para outro, a pedido ou de ofício; mesmo padrão, salvo a pedido (pode ser menor)'],
    ['REM', 'Remoção: de uma repartição para outra da mesma Secretaria, ou de um órgão para outro da mesma repartição, respeitada a lotação'],
    ['PER', 'Permuta: a requerimento dos dois, com anuência dos chefes'],
    ['ELE', 'De ofício para fora da localidade de residência: proibido de 6 meses antes até 3 meses depois da eleição']],
   'Transferência muda o cargo; remoção muda o lugar.',
   '“A vedação eleitoral impede também a remoção a pedido” = ERRADO: o texto proíbe a de ofício.', 'Lei 10.261/1968, arts. 26 a 28 e 43 a 45',
   [('LEI-SP10261', '26', 'O funcionário poderá ser transferido de um para outro cargo de provimento efetivo'),
    ('LEI-SP10261', '28', 'ressalvados os casos de transferência a pedido, em que o vencimento ou a remuneração poderá ser inferior'),
    ('LEI-SP10261', '43', 'de uma para outra repartição, da mesma Secretaria'), ('LEI-SP10261', '44', 'com anuência dos respectivos chefes'),
    ('LEI-SP10261', '45', 'no período de 6 (seis) meses antes e até 3 (três) meses após a data das eleições')],
   ['remocao', 'transferencia', 'permuta', 'removido', 'transferido', 'ex-officio'])

# ---------------- 117ª leva (25/12/2026, rodada 76 de 100): Estatuto SP, exercício, lotação e tempo de serviço ----------------
SPE = 'Lei 10.261/1968 (Estatuto dos Funcionários Públicos Civis de SP), arts. 1º a 86'
bz('sp-exercicio', 'Direito Administrativo', SPE, 'Exercício, lotação e tempo de serviço', 'EXERCÍCIO = ASSUMIR AS ATRIBUIÇÕES · QUEM DÁ É O CHEFE DA LOTAÇÃO · LOTAÇÃO = QUANTOS DEVEM TER EXERCÍCIO ALI · TEMPO DE OUTRO ENTE: SÓ APOSENTADORIA E DISPONIBILIDADE',
   [['EXE', 'Exercício: ato pelo qual o funcionário assume as atribuições e responsabilidades do cargo'],
    ['CHE', 'Quem dá exercício: o chefe da repartição ou serviço em que foi lotado (no Interior, a autoridade a que está subordinado)'],
    ['LOT', 'Lotação: número de funcionários que devem ter exercício em cada repartição ou serviço'],
    ['TEM', 'Tempo prestado ao Estado e autarquias: conta singelamente para todos os fins'],
    ['OUT', 'Tempo na União, outros Estados e Municípios antes de ingressar: conta para aposentadoria e disponibilidade']],
   'Tempo de outro ente conta, mas só para aposentadoria e disponibilidade.',
   '“O tempo prestado a Município conta para todos os fins no Estado” = ERRADO.', 'Lei 10.261/1968, arts. 57 a 59 e 76',
   [('LEI-SP10261', '57', 'O exercício é o ato pelo qual o funcionário assume as atribuições e responsabilidades do cargo'),
    ('LEI-SP10261', '59', 'O chefe da repartição ou de serviço em que for lotado o funcionário é a autoridade competente para dar-lhe exercício'),
    ('LEI-SP10261', '58', 'Entende-se por lotação, o número de funcionários de carreira e de cargos isolados'),
    ('LEI-SP10261', '76', 'será contado singelamente para todos os fins'),
    ('LEI-SP10261', '76', 'será contado integralmente para os efeitos de aposentadoria e disponibilidade')],
   ['lotacao', 'dar exercicio', 'tempo de servico', 'contado singelamente', 'assentamento individual'])

# ---------------- 118ª leva (25/12/2026, rodada 77 de 100): Normas, Cap. III, livros e escrituração ----------------
NS3I = 'Normas da Corregedoria, Tomo I, Cap. III, Seções I, II, V, VI e VII'
bz('ns-escrita-req', 'Legislação Interna do TJSP', NS3I, 'Requisitos da escrituração', 'PAPEL BRANCO · VERNÁCULO · TINTA PRETA OU AZUL · NÚMERO EM ALGARISMO E POR EXTENSO · ESPAÇO EM BRANCO INUTILIZADO',
   [['PAP', 'Papel de fundo inteiramente branco, ou reciclado'], ['VER', 'Sempre em vernáculo, de preferência eletrônica, tinta preta ou azul indelével'],
    ['NUM', 'Numerais em algarismos e por extenso'], ['BRA', 'Espaços em branco nos livros e autos: inutilizados'],
    ['QUA', 'Qualificação: pessoa física com nome completo e CPF ou RG (sem RG, a filiação); jurídica com CNPJ e sede']],
   'Número escrito só em algarismo é falha de escrituração: vai também por extenso.',
   '“A escrituração pode ser feita em tinta vermelha para destacar” = ERRADO: preta ou azul.', 'Normas, arts. 80 e 83',
   [('LEI-NS3A', '80', 'o papel utilizado terá fundo inteiramente branco ou ser reciclado'), ('LEI-NS3A', '80', 'com tinta preta ou azul, indelével'),
    ('LEI-NS3A', '80', 'os numerais serão expressos em algarismos e por extenso'), ('LEI-NS3A', '80', 'os espaços em branco e não aproveitados, nos livros e autos de processo, serão inutilizados'),
    ('LEI-NS3A', '83', 'o nome completo e o número de inscrição no CPF ou o número do RG ou, faltante este último, a filiação')],
   ['escrituracao', 'tinta preta ou azul', 'por extenso', 'espacos em branco', 'vernaculo'])
bz('ns-livros-guarda', 'Legislação Interna do TJSP', NS3I, 'Livros obrigatórios: perda, baixa e descarte', 'SUMIU OU ESTRAGOU: AVISA O CORREGEDOR PERMANENTE NA HORA · BAIXA DA CARGA NA FRENTE DO INTERESSADO · CARGA PODE SER DESCARTADA DEPOIS DE 2 ANOS',
   [['LIV', 'Livros: Visitas e Correições; Protocolo de Autos e Papéis; Feitos Administrativos; Decisões terminativas administrativas'],
    ['SUM', 'Desaparecimento ou dano: comunicado imediatamente ao Juiz Corregedor Permanente; restauração sob supervisão dele'],
    ['BAI', 'Toda carga recebe baixa assim que devolvidos os autos ou mandados, na presença do interessado sempre que possível'],
    ['2A', 'Livros de carga de autos e mandados: depois de revisados e 2 anos do último registro, podem ser inutilizados'],
    ['CON', 'Controle rigoroso dos livros: o Corregedor Permanente coíbe abusos']],
   'Quem cuida dos livros é o cartório; quem fiscaliza e manda restaurar é o Juiz Corregedor Permanente.',
   '“O desaparecimento do livro é comunicado à Corregedoria Geral” = ERRADO: ao Juiz Corregedor Permanente.', 'Normas, arts. 63, 71, 73 e 74',
   [('LEI-NS3A', '63', 'Os ofícios de justiça em geral possuirão os seguintes livros'),
    ('LEI-NS3A', '74', 'O desaparecimento e a danificação de qualquer livro serão comunicados imediatamente ao Juiz Corregedor Permanente'),
    ('LEI-NS3A', '71', 'Todas as cargas receberão as correspondentes baixas, assim que restituídos os autos ou mandados, na presença do interessado'),
    ('LEI-NS3A', '74', 'decorridos 2 (dois) anos do último registro efetuado'), ('LEI-NS3A', '73', 'incumbindo-se o Juiz Corregedor Permanente de coibir eventuais abusos ou excessos')],
   ['livros obrigatorios', 'desaparecimento', 'danificacao', 'baixa da carga', 'livro protocolo'])

# ---------------- 119ª leva (25/12/2026, rodada 78 de 100): Matemática (gráficos) e Português (figuras) ----------------
bz('mt-setores', 'Matemática', 'Tabelas e gráficos', 'Gráfico de setores e tabela de frequência', 'SETOR = % × 360° · 90° = 25% · MÉDIA DA TABELA = Σ(VALOR × FREQUÊNCIA) ÷ Σ FREQUÊNCIA',
   [['SET', 'Ângulo do setor = porcentagem × 360° (10% = 36°; 25% = 90°; 50% = 180°)'],
    ['FRE', 'Tabela de frequência: multiplique cada valor pela frequência, some e divida pelo total de frequências'],
    ['EIX', 'Barras com eixo que não começa no zero exageram a diferença: leia os números, não o tamanho'],
    ['TOT', 'Setores somam 100% (360°): o que falta é a fatia que a questão pede']],
   'Setor de 72° = 72 ÷ 360 = 20% do total.',
   'Dividir pelo número de linhas da tabela, e não pela soma das frequências = ERRADO.', 'Matemática',
   (), ['grafico de setores', 'grafico de pizza', 'tabela de frequencia', 'frequencia', 'setor circular'])
bz('pt-figuras2', 'Língua Portuguesa', 'Sentido próprio e figurado', 'Mais figuras: personificação, eufemismo, antítese e paradoxo', 'COISA AGINDO COMO GENTE = PROSOPOPEIA · SUAVIZA = EUFEMISMO · OPOSTOS LADO A LADO = ANTÍTESE · OPOSTOS NA MESMA COISA = PARADOXO',
   [['PRO', 'Prosopopeia: coisa ou animal com ação humana (“o vento chorava”)'], ['EUF', 'Eufemismo: suaviza o que é duro (“ele nos deixou” = morreu)'],
    ['ANT', 'Antítese: ideias opostas em contraste (“riso e choro”, “dia e noite”)'], ['PAR', 'Paradoxo: opostos atribuídos à mesma coisa ao mesmo tempo (“dor que desatina sem doer”)'],
    ['COM', 'Comparação: com conectivo (“como”, “tal qual”); sem ele, metáfora']],
   'Antítese contrapõe; paradoxo funde os opostos numa coisa só.',
   '“Ele partiu desta para melhor” classificado como hipérbole = ERRADO: é eufemismo.', 'Norma-padrão (figuras de linguagem)',
   (), ['prosopopeia', 'personificacao', 'eufemismo', 'antitese', 'paradoxo'])

# ---------------- 120ª leva (25/12/2026, rodada 79 de 100): Informática, links e impressão no navegador ----------------
NAV = 'Correio eletrônico e internet (URL, links, busca e impressão)'
bz('if-imprimir', 'Informática', NAV, 'Imprimir e salvar em PDF no navegador', 'CTRL + P ABRE · “SALVAR COMO PDF” NO DESTINO · PÁGINAS: 1-5, 8, 11-13',
   [['P', 'Ctrl + P: abre a impressão no Chrome e no Edge'], ['PDF', 'Destino “Salvar como PDF” (Chrome) ou “Microsoft Print to PDF”: gera o arquivo sem imprimir'],
    ['PAG', 'Páginas personalizadas: hífen para intervalo e vírgula para separar (1-5, 8, 11-13)'], ['ORI', 'Mais configurações: orientação, margens, cabeçalho e rodapé, fundo']],
   'Hífen junta um intervalo; vírgula separa páginas soltas.',
   '“Para salvar a página em PDF é preciso instalar um programa” = ERRADO: o próprio navegador faz pela impressão.', 'Navegadores',
   (), ['imprimir', 'impressao', 'ctrl+p', 'salvar como pdf', 'intervalo de paginas'])
bz('if-links', 'Informática', NAV, 'Abrir link sem perder a página', 'CTRL + CLIQUE = NOVA GUIA ATRÁS · CTRL + SHIFT + CLIQUE = NOVA GUIA NA FRENTE · BOTÃO DO MEIO = NOVA GUIA · PASSAR O MOUSE MOSTRA O ENDEREÇO',
   [['CTR', 'Ctrl + clique: abre em nova guia, em segundo plano'], ['CSH', 'Ctrl + Shift + clique: nova guia, já em foco'],
    ['MEI', 'Clique com o botão do meio (roda): nova guia'], ['SHI', 'Shift + clique: nova janela'],
    ['VER', 'Passar o mouse sobre o link mostra o endereço real no canto inferior: confira antes de clicar']],
   'O texto do link pode mentir; o endereço que aparece ao passar o mouse, não.',
   '“Ctrl + clique abre o link na mesma guia” = ERRADO.', 'Navegadores',
   (), ['hiperlink', 'link', 'nova guia', 'ctrl+clique', 'abrir em nova guia'])

# ---------------- 121ª leva (25/12/2026, rodada 80 de 100): Informática, Windows e Word ----------------
bz('if-area-transf', 'Informática', 'Windows 10 ou superior: pastas, arquivos, atalhos, área de transferência', 'Área de transferência e capturas', 'CTRL+C COPIA · CTRL+X RECORTA · CTRL+V COLA · WIN+V HISTÓRICO · WIN+SHIFT+S RECORTE DE TELA · PRINT SCREEN = TELA TODA',
   [['CXV', 'Ctrl+C copia, Ctrl+X recorta, Ctrl+V cola'], ['HIS', 'Win+V: histórico da área de transferência (precisa estar ativado)'],
    ['RCT', 'Win+Shift+S: recorte de uma parte da tela'], ['PRT', 'Print Screen: copia a tela inteira; Alt+Print Screen: só a janela ativa'],
    ['SEL', 'Ctrl+A seleciona tudo; Shift+clique seleciona um intervalo; Ctrl+clique, itens soltos']],
   'Recortar só apaga o original quando você cola.',
   '“Alt + Print Screen copia a tela inteira” = ERRADO: só a janela ativa.', 'Windows (Microsoft)',
   (), ['area de transferencia', 'print screen', 'recortar', 'copiar e colar', 'win+shift+s'])
bz('if-word-marcadores', 'Informática', 'Word: formatação, parágrafos, colunas, marcadores e numeração', 'Colunas, marcadores e recuo no Word', 'COLUNAS EM LAYOUT · MARCADORES E NUMERAÇÃO EM PÁGINA INICIAL · TAB DESCE O NÍVEL · SHIFT+TAB SOBE',
   [['COL', 'Colunas: guia Layout > Colunas; quebra de coluna leva o texto para a próxima'],
    ['MAR', 'Marcadores e Numeração: guia Página Inicial, grupo Parágrafo'], ['TAB', 'Na lista, Tab desce um nível; Shift+Tab volta'],
    ['ENT', 'Enter duas vezes numa lista vazia encerra a lista'], ['REC', 'Recuo de primeira linha e deslocado: régua ou Parágrafo > Recuo']],
   'Tab no início de um item de lista não insere espaço: muda o nível do item.',
   '“As colunas ficam na guia Inserir” = ERRADO: Layout.', 'Word (Microsoft)',
   (), ['marcadores', 'numeracao', 'colunas', 'lista numerada', 'recuo', 'nivel da lista'])

# ---------------- 122ª leva (25/12/2026, rodada 81 de 100): Raciocínio Lógico, condicional disfarçado ----------------
EST = 'Estruturas lógicas: proposições, conectivos, negação e equivalência'
bz('rl-suficiente', 'Raciocínio Lógico', EST, 'Condicional disfarçado: suficiente, necessária, somente se', 'SUFICIENTE VAI NA FRENTE · NECESSÁRIA VAI ATRÁS · “A SOMENTE SE B” = A → B · “A SE B” = B → A',
   [['SUF', '“A é condição suficiente para B” = A → B'], ['NEC', '“A é condição necessária para B” = B → A'],
    ['SOM', '“A somente se B” = A → B'], ['SE', '“A, se B” = B → A (o “se” marca o antecedente)'], ['QUA', '“Quando A, B” e “Todo A é B” = A → B']],
   'Ache a parte que vem depois do “se”, do “quando” ou do “suficiente”: ela é o antecedente.',
   '“Ser aprovado é necessário para tomar posse” traduzido como aprovado → posse = ERRADO: posse → aprovado.', 'Tabela-verdade',
   (), ['condicao suficiente', 'condicao necessaria', 'somente se', 'suficiente', 'necessaria'])
bz('rl-ou-se', 'Raciocínio Lógico', EST, 'Transformar “ou” em “se… então”', '“A OU B” = “SE NÃO A, ENTÃO B” = “SE NÃO B, ENTÃO A”',
   [['OU1', 'A ou B ≡ ~A → B'], ['OU2', 'A ou B ≡ ~B → A (vale pelos dois lados)'],
    ['VOL', 'Volta: ~A → B ≡ A ou B; e A → B ≡ ~A ou B'], ['CUI', '“Ou… ou” exclusivo não segue essa regra']],
   'Para virar condicional, negue uma das partes do “ou” e mantenha a outra depois do “então”.',
   '“Estudo ou trabalho” ≡ “se estudo, então trabalho” = ERRADO: é “se não estudo, então trabalho”.', 'Tabela-verdade',
   (), ['disjuncao', 'ou equivale', 'equivalente a disjuncao', 'transformar em condicional'])

# ---------------- 123ª leva (25/12/2026, rodada 82 de 100): LC 1.111, interstício e recurso ----------------
LCT = 'LC 1.111/2010 — plano de cargos e carreiras do TJSP'
bz('tj-interrompe', 'Legislação Interna do TJSP', LCT, 'O que não interrompe o interstício e o recurso de 30 dias', 'AFASTOU PARA OUTRA NATUREZA: INTERROMPE · SALVO COMISSÃO, PRO LABORE, SUBSTITUIÇÃO E CURSO · RECURSO: 30 DIAS CORRIDOS AO COMITÊ',
   [['INT', 'Afastado para cargo ou função de natureza diversa: o interstício se interrompe'],
    ['EXC', 'Não interrompe: gratificação pro labore no TJ, cargo em comissão, substituição de comando, cursos do cargo ou exigidos para o Acesso'],
    ['AVA', 'Progressão só com resultado final positivo na avaliação anual de desempenho'],
    ['REC', 'Recurso ao Comitê de Recursos Humanos: até 30 dias corridos da publicação do resultado'],
    ['CHE', 'Acesso a chefia: ter exercido cargo do tipo, mesmo em substituição, ou comprovar experiência']],
   'Na LC 1.111, o prazo do recurso é de 30 dias corridos, não úteis.',
   '“Nomeação para cargo em comissão interrompe o interstício da progressão” = ERRADO.', 'LC 1.111/2010, arts. 16 a 18, 26 e 31',
   [('LEI-1111', '17', 'Interromper-se-á o interstício'), ('LEI-1111', '17', 'nomeado para cargo em comissão'),
    ('LEI-1111', '17', 'designado como substituto ou para responder por cargo vago de comando'),
    ('LEI-1111', '16', 'resultado final positivo no processo anual de Avaliação de Desempenho'),
    ('LEI-1111', '18', 'no prazo máximo de 30 (trinta) dias corridos, a contar da publicação do resultado do processo da Progressão'),
    ('LEI-1111', '31', 'ainda que em substituição, ou comprovar experiência adequada')],
   ['intersticio', 'interrompe o intersticio', 'comite de recursos humanos', 'dias corridos', 'pro labore'])

# ---------------- 124ª leva (25/12/2026, rodada 83 de 100): Res. 850, condição especial de trabalho ----------------
TEL2 = 'Resolução TJSP 850/2021 — teletrabalho'
bz('tj-cond-especial', 'Legislação Interna do TJSP', TEL2, 'Condição especial de trabalho', 'DEFICIÊNCIA, DOENÇA GRAVE OU FILHO NESSA CONDIÇÃO · PEDE À PRESIDÊNCIA · SEM COMPENSAR E SEM PERDER REMUNERAÇÃO · MUDOU O QUADRO: AVISA EM 5 DIAS',
   [['QUE', 'Para quem tem deficiência, necessidades especiais ou doença grave, ou filho ou dependente nessa condição'],
    ['PRE', 'Requer direto à Presidência do TJ, com justificação fundamentada'], ['SEM', 'Sem compensação posterior e sem prejuízo da remuneração'],
    ['REV', 'Revista se a situação mudar; o interessado comunica à Presidência em 5 dias'],
    ['SUB', 'Participa das substituições automáticas e dos plantões, na medida do possível'], ['DIS', 'Não justifica discriminação em vantagens, remoção, promoção ou comissão']],
   'A condição especial não tira o servidor das substituições automáticas, salvo dispensa fundamentada.',
   '“A condição especial exige compensação posterior das horas” = ERRADO.', 'Res. 850/2021, arts. 28 e 32 a 37',
   [('LEI-850', '28', 'com deficiência, necessidades especiais ou doença grave, bem como por quem tenha filhos(as) ou dependentes legais nas mesmas condições'),
    ('LEI-850', '32', 'poderão requerer diretamente à Presidência do Tribunal de Justiça'), ('LEI-850', '32', 'independentemente de compensação laboral posterior e sem prejuízo da remuneração'),
    ('LEI-850', '33', 'no prazo de cinco dias'), ('LEI-850', '36', 'participará das substituições automáticas previstas em regulamento do Tribunal'),
    ('LEI-850', '37', 'não justifica qualquer atitude discriminatória no trabalho')],
   ['condicao especial de trabalho', 'condicao especial', 'doenca grave', 'dependente com deficiencia', 'dependentes legais'])

# ---------------- 125ª leva (25/12/2026, rodada 84 de 100): Res. 963, uso inadequado e queda absoluta ----------------
EPR2 = 'Resolução TJSP 963/2025 — sistema eproc'
bz('tj-eproc-bloqueio', 'Legislação Interna do TJSP', EPR2, 'Uso inadequado do eproc e queda absoluta', 'ATAQUE, VAZAMENTO OU SOBRECARGA = BLOQUEIO PREVENTIVO, TEMPORÁRIO E TOTAL · ADVOGADO BLOQUEADO: AVISA A OAB · QUEDA ABSOLUTA: PAPEL SÓ PARA NÃO PERDER DIREITO OU LIBERDADE',
   [['USO', 'Uso inadequado: ataque cibernético, violação de dados ou uso desproporcional que sobrecarrega o sistema'],
    ['BLO', 'Consequência: bloqueio preventivo do usuário, temporário e total'], ['STI', 'A STI avisa o bloqueado pelo e-mail do cadastro, para pedir reativação'],
    ['OAB', 'Advogado, procurador, defensor ou promotor bloqueado: comunica-se a OAB ou a corregedoria respectiva'],
    ['PAP', 'Indisponibilidade absoluta certificada: petição em papel, só para evitar perecimento de direito ou ofensa à liberdade de locomoção'],
    ['GRA', 'Implantação e migração: gradativas, por competência, conforme cronograma da Presidência']],
   'O papel no eproc é exceção estreita: queda absoluta certificada e risco de perder o direito ou a liberdade.',
   '“Na queda do eproc, qualquer petição pode ser protocolada em papel” = ERRADO.', 'Res. 963/2025, arts. 9º, 37, 38 e 41',
   [('LEI-963', '37', 'toda atividade que evidencie ataque cibernético, violação de dados ou uso desproporcional dos ativos computacionais'),
    ('LEI-963', '37', 'proceder-se-á ao bloqueio preventivo do usuário, temporário e total'), ('LEI-963', '38', 'pelo e-mail fornecido no cadastro'),
    ('LEI-963', '38', 'Seccional da Ordem dos Advogados do Brasil ou à correspondente corregedoria'),
    ('LEI-963', '41', 'para o fim de evitar perecimento de direito ou ofensa à liberdade de locomoção'),
    ('LEI-963', '9', 'serão realizadas de forma gradativa, por competências')],
   ['uso inadequado', 'bloqueio preventivo', 'indisponibilidade absoluta', 'ataque cibernetico', 'perecimento de direito'])

# ---------------- 126ª leva (25/12/2026, rodada 85 de 100): Juizado Cível, advogado, atos e intimações ----------------
JEC3 = 'Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível'
bz('je-advogado', 'Direito Processual Civil', JEC3, 'Advogado no Juizado Cível', 'ATÉ 20 SALÁRIOS MÍNIMOS: ADVOGADO FACULTATIVO · ACIMA: OBRIGATÓRIO · OUTRO LADO COM ADVOGADO OU RÉU EMPRESA: ASSISTÊNCIA JUDICIÁRIA · MANDATO PODE SER VERBAL',
   [['20', 'Até 20 salários mínimos: a parte vai pessoalmente, advogado é facultativo'], ['MAI', 'Acima de 20: assistência por advogado obrigatória'],
    ['EQU', 'Se a outra parte veio com advogado, ou o réu é pessoa jurídica, quem está sem pode ter assistência judiciária do Juizado'],
    ['VER', 'Mandato ao advogado pode ser verbal, salvo poderes especiais'], ['PRE', 'Réu pessoa jurídica ou firma individual: pode ser representado por preposto credenciado']],
   'O número do Juizado Cível para dispensar advogado é 20; o teto da causa é 40.',
   '“Nas causas até 40 salários mínimos o advogado é facultativo” = ERRADO: até 20.', 'Lei 9.099/1995, art. 9º',
   [('LEI-9099', '9', 'Nas causas de valor até vinte salários mínimos, as partes comparecerão pessoalmente, podendo ser assistidas por advogado'),
    ('LEI-9099', '9', 'nas de valor superior, a assistência é obrigatória'), ('LEI-9099', '9', 'O mandato ao advogado poderá ser verbal, salvo quanto aos poderes especiais'),
    ('LEI-9099', '9', 'poderá ser representado por preposto credenci')],
   ['vinte salarios', '20 salarios', 'assistencia por advogado', 'preposto', 'mandato verbal'])
bz('je-atos', 'Direito Processual Civil', JEC3, 'Atos e intimações no Juizado Cível', 'ATO VALE SE CUMPRIU A FINALIDADE · SEM PREJUÍZO, SEM NULIDADE · PODE SER À NOITE · INTIMADO NA AUDIÊNCIA · MUDOU E NÃO AVISOU: VALE O ENDEREÇO ANTIGO',
   [['FIN', 'Ato válido sempre que cumprir a finalidade; nenhuma nulidade sem prejuízo'], ['NOI', 'Atos públicos, podendo ser em horário noturno'],
    ['AUD', 'Do que foi feito na audiência, as partes já saem cientes'], ['END', 'Mudança de endereço não comunicada: vale a intimação mandada para o endereço antigo'],
    ['GRA', 'Só os atos essenciais são registrados por escrito; os demais podem ser gravados']],
   'No Juizado, quem muda de endereço sem avisar assume o risco da intimação.',
   '“A intimação no endereço antigo é nula se a parte se mudou” = ERRADO, se ela não comunicou a mudança.', 'Lei 9.099/1995, arts. 12, 13 e 19',
   [('LEI-9099', '13', 'Os atos processuais serão válidos sempre que preencherem as finalidades para as quais forem realizados'),
    ('LEI-9099', '13', 'Não se pronunciará qualquer nulidade sem que tenha havido prejuízo'), ('LEI-9099', '12', 'poderão realizar-se em horário noturno'),
    ('LEI-9099', '19', 'Dos atos praticados na audiência, considerar-se-ão desde logo cientes as partes'),
    ('LEI-9099', '19', 'reputando-se eficazes as intimações enviadas ao local anteriormente indicado')],
   ['mudanca de endereco', 'horario noturno', 'cientes as partes', 'intimacoes no juizado'])

# ---------------- 127ª leva (25/12/2026, rodada 89 de 100): Português, vírgula antes do “e” e do “etc.” ----------------
bz('pt-virgula-e', 'Língua Portuguesa', 'Pontuação', 'Vírgula antes do “e”', 'MESMO SUJEITO: SEM VÍRGULA · SUJEITOS DIFERENTES: PODE · “E” COM VALOR DE “MAS”: PODE · E REPETIDO (POLISSÍNDETO): VÍRGULA',
   [['MES', 'Mesmo sujeito nas duas orações: em regra sem vírgula (“Ele leu e assinou”)'],
    ['DIF', 'Sujeitos diferentes: a vírgula é aceita (“O juiz saiu, e o escrevente fechou a sala”)'],
    ['ADV', '“E” com sentido de oposição: vírgula aceita (“Estudou muito, e não passou”)'],
    ['POL', '“E” repetido de propósito (polissíndeto): vírgulas antes de cada “e”']],
   'Vírgula antes do “e” não é proibida: depende do sujeito e do sentido.',
   '“Nunca se usa vírgula antes de ‘e’” = ERRADO.', 'Norma-padrão (pontuação)',
   (), ['virgula antes do e', 'virgula antes da conjuncao e', 'polissindeto', 'sujeitos diferentes'])

# ---------------- 128ª leva (25/12/2026, rodada 90 de 100): Português, significação contextual ----------------
bz('pt-troca-sentido', 'Língua Portuguesa', 'Significação contextual de palavras e expressões', 'Troca de palavra sem mudar o sentido', 'TROQUE NO TEXTO E LEIA A FRASE INTEIRA · O SENTIDO É O DO CONTEXTO, NÃO O DO DICIONÁRIO · CONFIRA A REGÊNCIA NOVA',
   [['CTX', 'Vale o sentido que a palavra tem naquela frase, não o mais comum'],
    ['LEI', 'Substitua e releia o período inteiro: se a ideia mudou, a troca está errada'],
    ['REG', 'Palavra nova pode pedir outra preposição ou crase (“visar ao cargo” → “almejar o cargo”)'],
    ['GRA', 'Atenção à intensidade: “irritado” não é “furioso”; “pode” não é “deve”']],
   'Sinônimo de dicionário pode trair no contexto: a prova cobra o sentido da frase.',
   'Alternativa com sinônimo “perfeito” mas que muda a intensidade ou a certeza = ERRADA.', 'Interpretação de texto',
   (), ['sem alteracao de sentido', 'sem prejuizo do sentido', 'substituicao de palavra', 'sentido contextual'])

# ---------------- 129ª leva (25/12/2026, rodada 91 de 100): Matemática, situações-problema ----------------
bz('mt-trabalho', 'Matemática', 'Resolução de situações-problema', 'Torneiras e operários juntos', 'SOME AS VELOCIDADES, NÃO OS TEMPOS · JUNTOS: 1/T = 1/A + 1/B · ATALHO PARA DOIS: A·B ÷ (A+B)',
   [['VEL', 'Cada um faz 1/tempo do serviço por hora'], ['JUN', 'Juntos: some as frações (1/A + 1/B)'],
    ['ATA', 'Dois trabalhando juntos: tempo = A × B ÷ (A + B)'], ['RAL', 'Um enche e outro esvazia: subtraia as frações']],
   'Torneira de 3 h e outra de 6 h: 3 × 6 ÷ 9 = 2 h juntas.',
   'Somar os tempos (3 + 6 = 9 h) ou tirar a média (4,5 h) = ERRADO.', 'Matemática',
   (), ['torneiras', 'torneira', 'trabalhando juntos', 'juntas enchem', 'mesmo servico'])

# ---------------- 130ª leva (25/12/2026, rodada 92 de 100): Raciocínio Lógico, associação ----------------
bz('rl-assoc-pistas', 'Raciocínio Lógico', 'Relações arbitrárias: associação e ordenação de pessoas, lugares e eventos', 'Associação: qual pista usar primeiro', 'AFIRMATIVA DIRETA PRIMEIRO · DEPOIS AS NEGATIVAS · CADA LINHA E COLUNA TEM UM SÓ “SIM” · SOBROU UM, É ELE',
   [['AFI', 'Comece pelas pistas que afirmam (“Ana é a médica”)'], ['NEG', 'Depois marque os “não” das negativas (“Bia não mora em Santos”)'],
    ['UM', 'Um “sim” numa linha elimina o resto da linha e da coluna'], ['SOB', 'Linha com uma só casa livre: é ela'],
    ['CRU', 'Pista que liga duas categorias (“quem mora em Bauru é professor”) vale para as duas tabelas']],
   'Olhe as alternativas no fim: muitas vezes uma casa resolvida já elimina quatro.',
   'Começar pelas pistas condicionais, antes das diretas, só gasta tempo.', 'Lógica de argumentação',
   (), ['associacao', 'associacoes', 'tabela de associacao', 'relacionamentos e associacoes'])

# ---------------- 131ª leva (25/12/2026, rodada 101 de 200): Raciocínio Lógico, diagramas ----------------
DIA = 'Diagramas lógicos'
bz('rl-diag-inverte', 'Raciocínio Lógico', DIA, 'Quais frases dá para inverter', '“ALGUM A É B” = “ALGUM B É A” · “NENHUM A É B” = “NENHUM B É A” · “TODO” E “ALGUM… NÃO” NÃO INVERTEM',
   [['ALG', 'Algum A é B: inverte sem problema (há alguém nos dois)'], ['NEN', 'Nenhum A é B: inverte (os círculos estão separados)'],
    ['TOD', 'Todo A é B: NÃO garante todo B é A'], ['NAO', 'Algum A não é B: NÃO garante algum B não é A']],
   'Só inverte o que é simétrico no desenho: cruzamento (algum) e separação (nenhum).',
   '“Todo juiz é bacharel, logo todo bacharel é juiz” = ERRADO.', 'Lógica de quantificadores',
   (), ['reciproca', 'algum a e b', 'nenhum a e b', 'inverter a frase'])
bz('rl-diag-cadeia', 'Raciocínio Lógico', DIA, 'Encadear duas premissas no diagrama', 'TODO A É B + TODO B É C → TODO A É C · TODO A É B + NENHUM B É C → NENHUM A É C · ALGUM + ALGUM → NADA GARANTIDO',
   [['TT', 'Todo A é B e todo B é C: todo A é C (círculo dentro de círculo)'], ['TN', 'Todo A é B e nenhum B é C: nenhum A é C'],
    ['AT', 'Algum A é B e todo B é C: algum A é C'], ['AA', 'Algum A é B e algum B é C: não dá para concluir nada sobre A e C']],
   'Desenhe a premissa com “todo” primeiro; o “algum” entra depois, no lugar que sobrar.',
   'Concluir “algum A é C” a partir de dois “algum” = ERRADO: pode não haver ninguém em comum.', 'Lógica de quantificadores',
   (), ['silogismo categorico', 'premissas com todo', 'conclusao necessaria', 'diagrama de euler'])

# ---------------- 132ª leva (25/12/2026, rodada 102 de 200): Improbidade, sentença e cumprimento ----------------
IMS = 'Lei 8.429/1992 (Improbidade) — sanções, processo e prescrição'
bz('imp-unifica', 'Direito Administrativo', IMS, 'Unificar sanções e liquidar o dano', 'CONTINUIDADE: MAIOR + 1/3 OU SOMA (O MAIS BENÉFICO) · ATOS NOVOS: SOMA · TETO DE 20 ANOS · ENTE NÃO LIQUIDOU EM 6 MESES: O MP LIQUIDA',
   [['CON', 'Continuidade de ilícito: maior sanção aumentada de 1/3, ou a soma, o que for mais benéfico ao réu'],
    ['NOV', 'Novos atos ilícitos do mesmo sujeito: as sanções se somam'], ['20', 'Suspensão de direitos políticos e proibição de contratar: no máximo 20 anos unificados'],
    ['REQ', 'Unificação a requerimento do réu, no cumprimento de sentença'],
    ['LIQ', 'Liquidação e cumprimento: cabem à pessoa jurídica lesada; parada por 6 meses do trânsito, o MP assume']],
   'Na unificação, o réu escolhe o caminho que der menos: maior + 1/3 ou a soma.',
   '“As sanções unificadas de suspensão de direitos políticos não têm limite” = ERRADO: 20 anos.', 'Lei 8.429/1992, arts. 18 e 18-A',
   [('LEI-8429', '18-A', 'o juiz promoverá a maior sanção aplicada, aumentada de 1/3 (um terço), ou a soma das penas, o que for mais benéfico ao réu'),
    ('LEI-8429', '18-A', 'no caso de prática de novos atos ilícitos pelo mesmo sujeito, o juiz somará as sanções'),
    ('LEI-8429', '18-A', 'observarão o limite máximo de 20 (vinte) anos'), ('LEI-8429', '18-A', 'A requerimento do réu, na fase de cumprimento da sentença'),
    ('LEI-8429', '18', 'no prazo de 6 (seis) meses, contado do trânsito em julgado da sentença de procedência da ação, caberá ao Ministério Público')],
   ['unificacao das sancoes', 'unificara', 'continuidade de ilicito', 'limite maximo de 20', 'liquidacao do dano'])
bz('imp-natureza', 'Direito Administrativo', IMS, 'O que a ação de improbidade é e não é', 'REPRESSIVA E SANCIONATÓRIA · NÃO SUBSTITUI A AÇÃO CIVIL PÚBLICA · SENTENÇA NÃO PRESUME O ATO',
   [['REP', 'Ação repressiva, de caráter sancionatório, para sanções pessoais'], ['NAO', 'Não pode ser usada no lugar da ação civil pública: política pública, meio ambiente, consumidor (sentido fixado pelo STF em 2026)'],
    ['SEN', 'A sentença indica com precisão os elementos dos arts. 9º, 10 e 11, que não podem ser presumidos'],
    ['DEF', 'Na apuração, o investigado pode se manifestar por escrito e juntar documentos']],
   'Para meio ambiente, consumidor e política pública, o caminho é outro (ação civil pública), não a de improbidade.',
   '“A ação de improbidade pode substituir a ação civil pública” = ERRADO.', 'Lei 8.429/1992, arts. 17-C, 17-D e 22, e STF, ADIs 7.156 e 7.236',
   [('LEI-8429', '17-D', 'A ação por improbidade administrativa é repressiva, de caráter sancionatório'), ('LEI-8429', '17-D', 'e não constitui ação civil'),
    ('LEI-8429', '17-D', 'vedado seu ajuizamento para o controle de legalidade de políticas públicas'),
    ('LEI-8429', '17-C', 'que não podem ser presumidos'), ('LEI-8429', '22', 'oportunidade de manifestação por escrito e de juntada de documentos')],
   ['carater sancionatorio', 'repressiva', 'nao constitui acao civil', 'controle de legalidade de politicas publicas'])

# ---------------- 133ª leva (25/12/2026, rodada 103 de 200): CF, art. 7º, salário ----------------
C6 = 'CF, arts. 6º a 11 — direitos sociais'
bz('cf-salario', 'Direito Constitucional', C6, 'Salário na Constituição', 'MÍNIMO NACIONAL · IRREDUTÍVEL SALVO CONVENÇÃO OU ACORDO · VARIÁVEL NUNCA ABAIXO DO MÍNIMO · RETENÇÃO DOLOSA É CRIME · SALÁRIO-FAMÍLIA PARA BAIXA RENDA',
   [['MIN', 'Salário mínimo fixado em lei e nacionalmente unificado'], ['IRR', 'Irredutível, salvo o disposto em convenção ou acordo coletivo'],
    ['VAR', 'Remuneração variável: nunca abaixo do mínimo'], ['RET', 'Retenção dolosa do salário: crime'],
    ['FAM', 'Salário-família: pago pelo dependente do trabalhador de baixa renda'], ['DIS', 'Proibida diferença de salário, função ou admissão por sexo, idade, cor ou estado civil']],
   'A irredutibilidade do salário cede à negociação coletiva.',
   '“O salário é irredutível em qualquer hipótese” = ERRADO: salvo convenção ou acordo coletivo.', 'CF, art. 7º, IV, VI, VII, X, XII e XXX',
   [('LEI-CF', '7', 'nacionalmente unificado'), ('LEI-CF', '7', 'irredutibilidade do salário, salvo o disposto em convenção ou acordo coletivo'),
    ('LEI-CF', '7', 'nunca inferior ao mínimo, para os que percebem remuneração variável'), ('LEI-CF', '7', 'constituindo crime sua retenção dolosa'),
    ('LEI-CF', '7', 'salário-família pago em razão do dependente do trabalhador de baixa renda'),
    ('LEI-CF', '7', 'por motivo de sexo, idade, cor ou estado civil')],
   ['salario minimo', 'irredutibilidade do salario', 'salario-familia', 'retencao dolosa', 'remuneracao variavel'])

# ---------------- 134ª leva (25/12/2026, rodada 104 de 200): Informática, OneDrive e Teams ----------------
bz('if-onedrive2', 'Informática', 'OneDrive: armazenamento e compartilhamento', 'OneDrive: lixeira, versões e backup de pastas', 'EXCLUIU: LIXEIRA DO ONEDRIVE (30 DIAS NA CONTA PESSOAL, 93 NA DE TRABALHO) · HISTÓRICO DE VERSÕES · BACKUP DE ÁREA DE TRABALHO, DOCUMENTOS E IMAGENS',
   [['LIX', 'Arquivo apagado vai para a Lixeira do OneDrive: dá para restaurar'], ['PRZ', 'Fica 30 dias na conta pessoal; 93 dias na conta de trabalho ou escola'],
    ['VER', 'Histórico de versões: volta o arquivo a uma versão anterior'], ['BKP', 'Backup do PC: Área de Trabalho, Documentos e Imagens sincronizados com a nuvem'],
    ['SIN', 'Apagar um arquivo sincronizado no PC também apaga na nuvem (e vice-versa)']],
   'Sincronizar não é cópia de segurança separada: apagou de um lado, apaga do outro.',
   '“Apagar o arquivo no PC não afeta a cópia do OneDrive” = ERRADO, se a pasta está sincronizada.', 'OneDrive (Microsoft)',
   (), ['lixeira do onedrive', 'historico de versoes', 'sincronizacao', 'sincronizado', 'backup de pastas'])
bz('if-teams-status', 'Informática', 'Teams: chats, chamadas, grupos, reuniões e gravação', 'Teams: status e mensagem importante', 'DISPONÍVEL · OCUPADO · NÃO INCOMODAR · VOLTO LOGO · AUSENTE · OFFLINE · URGENTE NOTIFICA DE NOVO',
   [['STA', 'Status: Disponível, Ocupado, Não incomodar, Volto logo, Ausente, Aparecer offline'],
    ['NIN', 'Não incomodar: silencia as notificações, salvo de contatos priorizados'],
    ['IMP', 'Mensagem marcada como Importante ganha destaque; Urgente notifica o destinatário repetidas vezes'],
    ['@', '@ seguido do nome: menciona e notifica a pessoa, o canal ou a equipe']],
   'Urgente é o único que insiste: notifica de novo até a pessoa ver.',
   '“Mensagem Importante notifica o destinatário repetidamente” = ERRADO: isso é a Urgente.', 'Teams (Microsoft)',
   (), ['nao incomodar', 'status no teams', 'mensagem urgente', 'mensagem importante', 'aparecer offline'])

# ---------------- 135ª leva (25/12/2026, rodada 105 de 200): Matemática, porcentagem e média ----------------
bz('mt-pct-rapida', 'Matemática', 'Porcentagem e juros simples', 'Porcentagem de cabeça', '10% = TIRA UMA CASA · 5% = METADE DE 10% · 1% = DUAS CASAS · 25% = UM QUARTO · X% DE Y = Y% DE X',
   [['10', '10% de 340 = 34 (anda a vírgula uma casa)'], ['5', '5% = metade de 10% (17)'], ['1', '1% de 340 = 3,4'],
    ['FRA', '25% = 1/4; 50% = 1/2; 20% = 1/5; 75% = 3/4'], ['TRO', '8% de 25 = 25% de 8 = 2: troque quando ficar mais fácil']],
   '15% de 340 = 10% (34) + 5% (17) = 51.',
   'Fazer a conta longa quando dá para montar com 10%, 5% e 1% gasta tempo de prova.', 'Matemática',
   (), ['calculo de porcentagem', 'por cento de', 'porcentagem de'])
bz('mt-media-falta', 'Matemática', 'Média aritmética simples e ponderada', 'Quanto preciso tirar para fechar a média', 'NOTA QUE FALTA = MÉDIA DESEJADA × Nº DE NOTAS − SOMA DAS QUE JÁ TEM · NA PONDERADA, USE OS PESOS',
   [['SIM', 'Simples: falta = média × quantidade total − soma atual'], ['EX', 'Quer média 7 em 4 provas e tem 6, 8 e 5: 28 − 19 = 9'],
    ['PON', 'Ponderada: falta = (média × soma dos pesos − soma dos produtos) ÷ peso da prova que falta'],
    ['SEN', 'Resultado acima da nota máxima: não dá mais para alcançar']],
   'Transforme a média em soma total e veja quanto falta para chegar nela.',
   'Tirar a média das notas que já tem e “completar” até 7 = ERRADO.', 'Matemática',
   (), ['nota minima', 'precisa tirar', 'media final', 'para ser aprovado'])

# ---------------- 136ª leva (25/12/2026, rodada 106 de 200): Regimento, substituições e Conselho Superior ----------------
RI = 'Regimento Interno do TJSP'
bz('ri-substituto', 'Legislação Interna do TJSP', RI, 'Quem substitui o Presidente e o que faz o Conselho Superior', 'PRESIDENTE → VICE → DECANO · VICE E CORREGEDOR → DECANO · CSM: LISTAS DE PROMOÇÃO, QUINTO CONSTITUCIONAL E SUSPEIÇÃO POR FORO ÍNTIMO DO JUIZ',
   [['PRE', 'Presidente: substituído pelo Vice-Presidente e, na falta, pelo Decano'], ['VIC', 'Vice-Presidente e Corregedor Geral: substituídos pelo Decano'],
    ['CUP', 'Cargos de direção e cúpula e o Decano só exercem a jurisdição do cargo'],
    ['CSM', 'Conselho Superior: oferece ao Órgão Especial listas de promoção de juízes e do quinto constitucional'],
    ['FOR', 'Conselho Superior: aprecia suspeição por foro íntimo de juiz de primeiro grau']],
   'Na falta do Presidente e do Vice, quem assume é o Decano, o desembargador mais antigo.',
   '“Na falta do Presidente, assume o Corregedor Geral da Justiça” = ERRADO: Vice e depois Decano.', 'Regimento, arts. 16, 24 e 25',
   [('LEI-RI', '24', 'o Presidente é substituído pelo Vice-Presidente e, na falta, pelo Decano'),
    ('LEI-RI', '24', 'o Vice-Presidente e o Corregedor Geral da Justiça serão substituídos pelo Decano'),
    ('LEI-RI', '25', 'somente exercerão a jurisdição própria do cargo'),
    ('LEI-RI', '16', 'oferecer ao Órgão Especial as listas de promoção dos juízes'),
    ('LEI-RI', '16', 'apreciar as suspeições por motivo de foro íntimo de juiz de primeiro grau')],
   ['decano', 'substituido pelo vice-presidente', 'conselho superior da magistratura', 'foro intimo', 'quinto constitucional'])

# ---------------- 137ª leva (25/12/2026, rodada 107 de 200): Regimento, desembargadores e aposentadoria ----------------
RI = 'Regimento Interno do TJSP'
bz('ri-desemb', 'Legislação Interna do TJSP', RI, 'Parentes na Câmara, afastamento e aposentadoria', 'PARENTE ATÉ 3º GRAU NÃO SENTA NA MESMA CÂMARA · AFASTAMENTO PARA MISSÃO: ATÉ 90 DIAS · 30 DIAS ANTES DE APOSENTAR: SEM DISTRIBUIÇÃO · COMPULSÓRIA: PERDE A JURISDIÇÃO NO DIA SEGUINTE',
   [['PAR', 'Cônjuges, conviventes e parentes até o 3º grau não participam do mesmo Grupo ou Câmara'],
    ['ORD', 'Antes da posse, a incompatibilidade resolve-se contra o último nomeado (mesma data: o menos idoso)'],
    ['90', 'Afastamento para missão de interesse do Tribunal: até 90 dias, por deliberação do Órgão Especial'],
    ['30', 'Nos 30 dias antes da aposentadoria do desembargador: não recebe distribuição'],
    ['APO', 'Compulsória: perde a jurisdição no dia seguinte, sem declaração; voluntária: vale da publicação do ato']],
   'Compulsória age sozinha, no dia seguinte; voluntária depende da publicação do ato.',
   '“Na compulsória, o magistrado perde a jurisdição com a publicação do ato” = ERRADO: no dia seguinte ao da idade.', 'Regimento, arts. 63, 65, 71, 91 e 92',
   [('LEI-RI', '63', 'Não poderão participar do mesmo Grupo ou Câmara cônjuges, conviventes e parentes'), ('LEI-RI', '63', 'contra o último nomeado'),
    ('LEI-RI', '65', 'por prazo não excedente a noventa dias'), ('LEI-RI', '71', 'Não haverá distribuição de feitos nos trinta dias que antecederem a aposentadoria'),
    ('LEI-RI', '91', 'perderá a jurisdição a partir do dia imediato ao do seu alcance, independentemente de declaração'),
    ('LEI-RI', '92', 'A aposentadoria voluntária produzirá efeitos a partir da publicação do ato')],
   ['mesmo grupo ou camara', 'aposentadoria compulsoria do magistrado', 'missao de relevancia', 'perdera a jurisdicao'])

# ---------------- 138ª leva (25/12/2026, rodada 108 de 200): Português, regência nominal ----------------
bz('pt-reg-nominal', 'Língua Portuguesa', 'Regência verbal e nominal', 'Regência nominal: a preposição que o nome pede', 'FAVORÁVEL A · ACESSÍVEL A · ALHEIO A · APTO A/PARA · RESIDENTE EM · SITO EM · ÁVIDO DE/POR · COMPATÍVEL COM',
   [['A', 'Favorável, contrário, acessível, alheio, obediente, preferível: pedem “a” (e aceitam crase antes de feminino)'],
    ['EM', 'Residente, domiciliado, situado, sito: pedem “em” (“residente na Rua X”)'],
    ['COM', 'Compatível, incompatível, conforme: “com” (compatível com; conforme a ou com)'],
    ['DE', 'Ávido de ou por; capaz de; cheio de; natural de'], ['PRE', 'Preferível a: nunca “do que” nem “mais preferível”']],
   'Se o nome pede “a” e vem palavra feminina com artigo, aparece a crase: “favorável à proposta”.',
   '“Residente à Rua das Flores” = ERRADO na norma-padrão: residente na Rua.', 'Norma-padrão (regência)',
   (), ['regencia nominal', 'favoravel a', 'residente na', 'compativel com', 'preferivel a', 'sito em'])

# ---------------- 139ª leva (25/12/2026, rodada 109 de 200): Português, classes de palavras ----------------
CLS = 'Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)'
bz('pt-que-func', 'Língua Portuguesa', CLS, 'As funções do “que”', 'TROCA POR “O QUAL” = RELATIVO · POR “ISSO” = INTEGRANTE · POR “PORQUE” = EXPLICATIVO · “TÃO… QUE” = CONSECUTIVO · COM ARTIGO E ACENTO = SUBSTANTIVO',
   [['REL', 'Pronome relativo: retoma um nome e troca por “o qual” (“o processo que li”)'], ['INT', 'Conjunção integrante: abre oração que vira “isso” (“disse que viria” = disse isso)'],
    ['EXP', 'Conjunção explicativa ou causal: “porque” (“saia, que vai chover”)'], ['CNS', 'Consecutiva: depois de tão, tanto, tal (“estudou tanto que passou”)'],
    ['CMP', 'Comparativa: “mais… (do) que”'], ['SUB', 'Com artigo vira substantivo e leva acento: “um quê de mistério”']],
   'Teste a troca: o qual, isso, porque. A que encaixar dá a função.',
   '“Sei que você virá”: chamar o “que” de pronome relativo = ERRADO: é conjunção integrante.', 'Norma-padrão (morfologia)',
   (), ['funcao do que', 'valor do que', 'conjuncao integrante', 'pronome relativo que', 'que consecutivo', 'o qual a qual', 'integrante x pronome relativo'])

# ---------------- 140ª leva (25/12/2026, rodada 110 de 200): Português, concordância nominal e pronome ----------------
bz('pt-conc-nom2', 'Língua Portuguesa', 'Concordância verbal e nominal', 'Mais concordância nominal: obrigado, mesmo, menos, só', 'OBRIGADO E MESMO CONCORDAM · MENOS NUNCA VARIA · SÓ = SOZINHO VARIA; SÓ = SOMENTE NÃO · ADJETIVO DEPOIS DE DOIS NOMES: PLURAL OU O MAIS PRÓXIMO',
   [['OBR', '“Obrigada”, diz a mulher; “eles mesmos”, “ela mesma”'], ['MEN', '“Menos” é invariável: “menos pessoas” (nunca “menas”)'],
    ['SO', '“Só” = sozinho varia (“elas estavam sós”); “só” = somente não varia'],
    ['ADJ', 'Adjetivo depois de dois substantivos: concorda com o mais próximo ou vai ao plural (“blusa e saia novas”)'],
    ['ANT', 'Adjetivo antes de dois substantivos: concorda com o mais próximo (“nova blusa e saia”)']],
   'Troque “só” por “sozinho”: se encaixa, varia; se cabe “somente”, fica.',
   '“Elas estavam só na sala” no sentido de sozinhas = ERRADO: “sós”.', 'Norma-padrão (concordância)',
   (), ['menas', 'elas mesmas', 'eles mesmos', 'concordancia do adjetivo', 'so ou sos'])

# ---------------- 141ª leva (25/12/2026, rodada 111 de 200): CPC, recursos ----------------
CRE = 'CPC, arts. 994 a 1.026 — recursos'
bz('cpc-rec-regras', 'Direito Processual Civil', CRE, 'Regras gerais dos recursos', 'DESPACHO NÃO TEM RECURSO · PODE RECORRER DE PARTE · RECURSO DE UM LITISCONSORTE APROVEITA A TODOS (SALVO INTERESSES OPOSTOS) · ACÓRDÃO SUBSTITUI A DECISÃO',
   [['DES', 'Dos despachos não cabe recurso'], ['PAR', 'A decisão pode ser impugnada no todo ou em parte'],
    ['LIT', 'Recurso de um litisconsorte aproveita a todos, salvo interesses distintos ou opostos'],
    ['SOL', 'Devedores solidários: aproveita quando a defesa é comum'], ['SUB', 'O julgamento do tribunal substitui a decisão no que foi objeto do recurso']],
   'Despacho só movimenta o processo; por não decidir nada, não tem recurso.',
   '“Cabe agravo contra despacho de mero expediente” = ERRADO.', 'CPC, arts. 1.001, 1.002, 1.005 e 1.008',
   [('LEI-CPC', '1.001', 'Dos despachos não cabe recurso'), ('LEI-CPC', '1.002', 'A decisão pode ser impugnada no todo ou em parte'),
    ('LEI-CPC', '1.005', 'O recurso interposto por um dos litisconsortes a todos aproveita, salvo se distintos ou opostos os seus interesses'),
    ('LEI-CPC', '1.008', 'O julgamento proferido pelo tribunal substituirá a decisão impugnada')],
   ['despachos nao cabe recurso', 'recurso contra despacho', 'litisconsortes a todos aproveita', 'efeito substitutivo'])
bz('cpc-agravo-pecas', 'Direito Processual Civil', CRE, 'Agravo de instrumento: peças e aviso ao juiz', 'OBRIGATÓRIAS: INICIAL, CONTESTAÇÃO, PETIÇÃO E DECISÃO AGRAVADA, INTIMAÇÃO E PROCURAÇÕES · AUTOS FÍSICOS: AVISA O 1º GRAU EM 3 DIAS · JUIZ REFORMOU: AGRAVO PREJUDICADO',
   [['OBR', 'Cópias obrigatórias: inicial, contestação, petição que gerou a decisão, a decisão, certidão da intimação e procurações'],
    ['DEC', 'Peça que não existe: o advogado declara a inexistência, sob responsabilidade pessoal'],
    ['3D', 'Autos não eletrônicos: juntar cópia do agravo no 1º grau em 3 dias; o descumprimento, se o agravado provar, torna o agravo inadmissível'],
    ['REF', 'Juiz comunicou que reformou inteiramente a decisão: o relator considera prejudicado o agravo']],
   'Os 3 dias para avisar o 1º grau só existem em autos de papel.',
   '“O relator declara de ofício a inadmissibilidade pela falta de juntada no 1º grau” = ERRADO: o agravado precisa arguir e provar.', 'CPC, arts. 1.017 e 1.018',
   [('LEI-CPC', '1.017', 'obrigatoriamente, com cópias da petição inicial, da contestação, da petição que ensejou a decisão agravada'),
    ('LEI-CPC', '1.017', 'sob pena de sua responsabilidade pessoal'), ('LEI-CPC', '1.018', 'no prazo de 3 (três) dias a contar da interposição do agravo de instrumento'),
    ('LEI-CPC', '1.018', 'desde que arguido e provado pelo agravado'), ('LEI-CPC', '1.018', 'o relator considerará prejudicado o agravo de instrumento')],
   ['pecas obrigatorias', 'agravo prejudicado', 'tres dias a contar da interposicao', 'pecas do agravo'])

# ---------------- 142ª leva (25/12/2026, rodada 112 de 200): CPC, impedimento x CPP ----------------
CIS = 'CPC, arts. 144 a 155 — impedimento, suspeição e auxiliares da justiça'
bz('cpc-imp-lista', 'Direito Processual Civil', CIS, 'Impedimentos do CPC que o CPP não tem', 'SÓCIO DA PJ PARTE · HERDEIRO, DONATÁRIO OU EMPREGADOR · ESCOLA ONDE DÁ AULA · CLIENTE DO ESCRITÓRIO DO PARENTE · PROCESSA A PARTE',
   [['SOC', 'Sócio ou dirigente de pessoa jurídica parte: impedimento (no CPP, sócio é suspeição)'],
    ['HER', 'Herdeiro presuntivo, donatário ou empregador de qualquer das partes'], ['ENS', 'Parte é instituição de ensino com a qual tem emprego ou contrato'],
    ['CLI', 'Parte é cliente do escritório do cônjuge ou parente até o 3º grau, mesmo com outro advogado'],
    ['ACA', 'O juiz promove ação contra a parte ou o advogado dela'], ['SUP', 'Parente que entra depois só para afastar o juiz: o impedimento não vale (fato superveniente criado é vedado)']],
   'Mesmo fato, código diferente: sócio de empresa parte é impedimento no CPC e suspeição no CPP.',
   '“No processo civil, juiz sócio de empresa que é parte é apenas suspeito” = ERRADO: é impedido.', 'CPC, art. 144',
   [('LEI-CPC', '144', 'quando for sócio ou membro de direção ou de administração de pessoa jurídica parte no processo'),
    ('LEI-CPC', '144', 'quando for herdeiro presuntivo, donatário ou empregador de qualquer das partes'),
    ('LEI-CPC', '144', 'instituição de ensino com a qual tenha relação de emprego'),
    ('LEI-CPC', '144', 'mesmo que patrocinado por advogado de outro escritório'), ('LEI-CPC', '144', 'quando promover ação contra a parte ou seu advogado'),
    ('LEI-CPC', '144', 'É vedada a criação de fato superveniente a fim de caracterizar impedimento do juiz')],
   ['impedimento do juiz no cpc', 'herdeiro presuntivo', 'instituicao de ensino', 'escritorio de advocacia', 'fato superveniente'])

# ---------------- 143ª leva (25/12/2026, rodada 113 de 200): CPC, atos eletrônicos ----------------
CFT = 'CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais'
bz('cpc-eletronico', 'Direito Processual Civil', CFT, 'Atos eletrônicos no CPC', 'QUEM REGULAMENTA: CNJ (TRIBUNAIS SUPLETIVAMENTE) · ANDAMENTO DO SITE TEM PRESUNÇÃO DE VERACIDADE · ERRO DO SISTEMA OU DO SERVIDOR = JUSTA CAUSA · FÓRUM MANTÉM EQUIPAMENTO GRÁTIS',
   [['CNJ', 'Regulamentar os atos eletrônicos: CNJ e, supletivamente, os tribunais'],
    ['VER', 'Informação do sistema na internet: presunção de veracidade e confiabilidade'],
    ['JUS', 'Problema técnico ou erro do auxiliar no registro do andamento pode configurar justa causa'],
    ['EQU', 'Unidades mantêm, de graça, equipamentos para praticar atos e consultar; sem eles, admite-se ato em papel'],
    ['ACE', 'Acessibilidade às pessoas com deficiência nos sítios, no meio eletrônico e na assinatura']],
   'Se o andamento do site estava errado e a parte perdeu o prazo por isso, ela pode alegar justa causa.',
   '“Os tribunais regulamentam os atos eletrônicos com primazia sobre o CNJ” = ERRADO: o CNJ, e os tribunais supletivamente.', 'CPC, arts. 196 a 199',
   [('LEI-CPC', '196', 'Compete ao Conselho Nacional de Justiça e, supletivamente, aos tribunais'),
    ('LEI-CPC', '197', 'gozando a divulgação de presunção de veracidade e confiabilidade'),
    ('LEI-CPC', '197', 'poderá ser configurada a justa causa prevista no art. 223'),
    ('LEI-CPC', '198', 'deverão manter gratuitamente, à disposição dos interessados, equipamentos necessários'),
    ('LEI-CPC', '199', 'assegurarão às pessoas com deficiência acessibilidade')],
   ['presuncao de veracidade', 'atos processuais eletronicos', 'meio eletronico', 'problema tecnico do sistema', 'supletivamente'])

# ---------------- 144ª leva (25/12/2026, rodada 114 de 200): CPC, cumprimento ----------------
CCU = 'CPC, arts. 509 a 538 — liquidação e cumprimento de sentença'
bz('cpc-alimentos', 'Direito Processual Civil', CCU, 'Cumprimento de alimentos e prisão civil', '3 DIAS PARA PAGAR, PROVAR OU JUSTIFICAR · PRISÃO DE 1 A 3 MESES, REGIME FECHADO · SÓ AS 3 ÚLTIMAS PRESTAÇÕES + AS QUE VENCEREM · PAGOU: SUSPENDE A PRISÃO',
   [['3D', 'Intimação pessoal: em 3 dias pagar, provar que pagou ou justificar'], ['ABS', 'Só impossibilidade absoluta justifica não pagar'],
    ['1-3', 'Não pagou: protesto e prisão de 1 a 3 meses, em regime fechado, separado dos presos comuns'],
    ['3P', 'A prisão cobre até 3 prestações anteriores ao ajuizamento e as que vencerem no processo'],
    ['DEV', 'Cumprir a prisão não apaga a dívida'], ['OPC', 'Se o credor escolher a penhora, não cabe prisão']],
   'Na prisão civil o devedor paga e sai: pagando, o juiz suspende a ordem de prisão.',
   '“A prisão civil cobre todas as prestações atrasadas” = ERRADO: só as 3 anteriores ao ajuizamento e as que vencerem depois.', 'CPC, art. 528',
   [('LEI-CPC', '528', 'em 3 (três) dias, pagar o débito, provar que o fez ou justificar a impossibilidade'),
    ('LEI-CPC', '528', 'Somente a comprovação de fato que gere a impossibilidade absoluta de pagar'),
    ('LEI-CPC', '528', 'decretar-lhe-á a prisão pelo prazo de 1 (um) a 3 (três) meses'), ('LEI-CPC', '528', 'A prisão será cumprida em regime fechado'),
    ('LEI-CPC', '528', 'até as 3 (três) prestações anteriores ao ajuizamento da execução'),
    ('LEI-CPC', '528', 'O cumprimento da pena não exime o executado do pagamento'), ('LEI-CPC', '528', 'não será admissível a prisão do executado')],
   ['prisao civil', 'prestacao alimenticia', 'alimentos', 'devedor de alimentos', 'alimentante'])
bz('cpc-multa', 'Direito Processual Civil', CCU, 'Multa para cumprir a decisão (astreinte)', 'INDEPENDE DE PEDIDO · CABE EM QUALQUER FASE · JUIZ MUDA O VALOR OU EXCLUI A VINCENDA · VAI PARA O EXEQUENTE · LEVANTA SÓ DEPOIS DO TRÂNSITO',
   [['OFI', 'A multa independe de requerimento da parte'], ['FAS', 'Cabe no conhecimento, na tutela provisória, na sentença ou na execução'],
    ['MOD', 'O juiz pode, de ofício, mudar valor ou periodicidade da multa vincenda, ou excluí-la'],
    ['EXE', 'O valor da multa é devido ao exequente'], ['DEP', 'Cumprimento provisório: deposita em juízo e levanta após o trânsito em julgado favorável'],
    ['DIA', 'Corre desde o dia do descumprimento até cumprir']],
   'O que o juiz pode mexer é a multa que ainda vai vencer (vincenda).',
   '“A multa só pode ser fixada a requerimento da parte” = ERRADO: independe de requerimento.', 'CPC, art. 537',
   [('LEI-CPC', '537', 'A multa independe de requerimento da parte'), ('LEI-CPC', '537', 'na fase de conhecimento, em tutela provisória ou na sentença, ou na fase de execução'),
    ('LEI-CPC', '537', 'modificar o valor ou a periodicidade da multa vincenda ou excluí-la'), ('LEI-CPC', '537', 'O valor da multa será devido ao exequente'),
    ('LEI-CPC', '537', 'permitido o levantamento do valor após o trânsito em julgado'),
    ('LEI-CPC', '537', 'desde o dia em que se configurar o descumprimento da decisão')],
   ['astreinte', 'astreintes', 'multa vincenda', 'multa diaria', 'multa cominatoria'])

# ---------------- 145ª leva (25/12/2026, rodada 115 de 200): CPC, cartas ----------------
CCO = 'CPC, arts. 236 a 275 — comunicação dos atos: cartas, citação e intimações'
bz('cpc-carta-req', 'Direito Processual Civil', CCO, 'Cartas: requisitos, telefone e devolução', 'REQUISITOS: JUÍZES, INTEIRO TEOR, ATO E ASSINATURA · PREFERÊNCIA PELO ELETRÔNICO · POR TELEFONE: CONFIRMA NO MESMO DIA OU NO ÚTIL SEGUINTE · CUMPRIDA, VOLTA EM 10 DIAS',
   [['REQ', 'Juízes de origem e de cumprimento, inteiro teor da petição, do despacho e da procuração, o ato e a assinatura do juiz'],
    ['ELE', 'Preferencialmente por meio eletrônico, com assinatura eletrônica do juiz'],
    ['TEL', 'Carta por telefone: o escrivão do destino confirma no mesmo dia ou no dia útil imediato, depois vai a despacho'],
    ['PER', 'Perícia em documento: vai o original, fica cópia fotográfica nos autos'],
    ['10D', 'Cumprida, a carta volta ao juízo de origem em 10 dias, sem traslado']],
   'Carta de ordem vem do tribunal; precatória vai de juiz para juiz; rogatória vai ao estrangeiro.',
   '“Cumprida a carta, será devolvida em 5 dias” = ERRADO: 10 dias.', 'CPC, arts. 260, 263, 265 e 268',
   [('LEI-CPC', '260', 'a indicação dos juízes de origem e de cumprimento do ato'), ('LEI-CPC', '260', 'o encerramento com a assinatura do juiz'),
    ('LEI-CPC', '260', 'este será remetido em original, ficando nos autos reprodução fotográfica'),
    ('LEI-CPC', '263', 'As cartas deverão, preferencialmente, ser expedidas por meio eletrônico'),
    ('LEI-CPC', '265', 'no mesmo dia ou no dia útil imediato'),
    ('LEI-CPC', '268', 'será devolvida ao juízo de origem no prazo de 10 (dez) dias')],
   ['requisitos das cartas', 'carta precatoria', 'juizo deprecante', 'devolvida ao juizo de origem', 'por telefone'])

# ---------------- 146ª leva (25/12/2026, rodada 116 de 200): Juizado da Fazenda, disposições finais ----------------
JFP = 'Lei 12.153/2009 — Juizados Especiais da Fazenda Pública'
bz('jfp-finais', 'Direito Processual Civil', JFP, 'Juizado da Fazenda: prazos de implantação e leis de apoio', 'INSTALAR EM ATÉ 2 ANOS · TJ PODE LIMITAR A COMPETÊNCIA POR ATÉ 5 ANOS · AÇÃO ANTIGA NÃO É REMETIDA · SUBSIDIÁRIAS: CPC, 9.099 E 10.259 · VIGÊNCIA: 6 MESES',
   [['2A', 'Instalação em até 2 anos da vigência, podendo aproveitar as Varas da Fazenda'],
    ['5A', 'Os Tribunais de Justiça podem limitar a competência por até 5 anos'],
    ['REM', 'Ações ajuizadas antes da instalação não são remetidas ao Juizado'],
    ['SUB', 'Aplicam-se subsidiariamente o CPC, a Lei 9.099 e a Lei 10.259'],
    ['STJ', 'Uniformização que contraria súmula do STJ: a parte pode provocar o STJ; os pedidos iguais ficam retidos aguardando'],
    ['6M', 'A lei entrou em vigor 6 meses após a publicação']],
   'Os números da lei seguem a ordem 2 (instalar), 5 (limitar) e 6 (vacatio em meses).',
   '“Os Tribunais podem limitar a competência dos Juizados da Fazenda por até 2 anos” = ERRADO: 2 anos é para instalar; limitar é por até 5.', 'Lei 12.153/2009, arts. 19, 22 a 24, 27 e 28',
   [('LEI-12153', '22', 'serão instalados no prazo de até 2 (dois) anos da vigência desta Lei'),
    ('LEI-12153', '23', 'poderão limitar, por até 5 (cinco) anos'), ('LEI-12153', '24', 'Não serão remetidas aos Juizados Especiais da Fazenda Pública as demandas ajuizadas até a data de sua instalação'),
    ('LEI-12153', '27', 'Aplica-se subsidiariamente'), ('LEI-12153', '28', 'decorridos 6 (seis) meses de sua publicação oficial'),
    ('LEI-12153', '19', 'contrariar súmula do Superior Tribunal de Justiça')],
   ['aplica-se subsidiariamente', 'limitar a competencia', 'instalados no prazo', 'sumula do superior tribunal de justica', 'demandas ajuizadas ate a data'])

# ---------------- 147ª leva (25/12/2026, rodada 117 de 200): CPP, revisão e apelação do Júri ----------------
PRE = 'CPP, arts. 574 a 646 — recursos'
bz('pp-revisao-regras', 'Direito Processual Penal', PRE, 'Revisão criminal: quando, quem e o que o tribunal faz', 'QUALQUER TEMPO, ANTES OU DEPOIS DE EXTINTA A PENA · RÉU OU PROCURADOR; MORTO: CÔNJUGE, ASCENDENTE, DESCENDENTE OU IRMÃO · NUNCA AGRAVA A PENA · PODE DAR INDENIZAÇÃO',
   [['TEM', 'Em qualquer tempo, antes da extinção da pena ou depois; repetir o pedido só com novas provas'],
    ['QUE', 'Pede o réu ou procurador habilitado; se morreu, cônjuge, ascendente, descendente ou irmão'],
    ['PRO', 'Procedente: muda a classificação, absolve, modifica a pena ou anula o processo, sem agravar a pena'],
    ['DIR', 'Absolvição restabelece todos os direitos perdidos com a condenação'],
    ['IND', 'Indenização, se pedida, liquidada no cível; não cabe se o próprio réu causou o erro (confissão, ocultar prova) ou na ação meramente privada']],
   'Revisão criminal só melhora a situação do condenado: a pena nunca pode ficar maior.',
   '“A revisão criminal só cabe enquanto a pena não for extinta” = ERRADO: cabe antes ou depois da extinção.', 'CPP, arts. 622, 623, 626, 627 e 630',
   [('LEI-CPP', '622', 'A revisão poderá ser requerida em qualquer tempo, antes da extinção da pena ou após'), ('LEI-CPP', '622', 'salvo se fundado em novas provas'),
    ('LEI-CPP', '623', 'pelo cônjuge, ascendente, descendente ou irmão'), ('LEI-CPP', '626', 'não poderá ser agravada a pena imposta pela decisão revista'),
    ('LEI-CPP', '627', 'restabelecimento de todos os direitos perdidos'), ('LEI-CPP', '630', 'se a acusação houver sido meramente privada')],
   ['revisao criminal', 'reiteracao do pedido', 'justa indenizacao', 'decisao revista'])
bz('pp-apel-juri', 'Direito Processual Penal', PRE, 'Apelação contra decisão do Júri: as 4 hipóteses', 'NULIDADE DEPOIS DA PRONÚNCIA · SENTENÇA DO JUIZ-PRESIDENTE CONTRA A LEI OU OS JURADOS · ERRO NA PENA · JURADOS CONTRA A PROVA DOS AUTOS',
   [['NUL', 'Nulidade posterior à pronúncia'], ['PRE', 'Sentença do juiz-presidente contrária à lei expressa ou à decisão dos jurados: o tribunal retifica'],
    ['PEN', 'Erro ou injustiça na aplicação da pena ou da medida de segurança: o tribunal retifica'],
    ['PRO', 'Decisão dos jurados manifestamente contrária à prova dos autos: novo júri, e não cabe segunda apelação pelo mesmo motivo']],
   'Erro do juiz-presidente o tribunal corrige; erro dos jurados contra a prova manda a novo júri.',
   '“Na decisão dos jurados contrária à prova, o tribunal reforma e absolve” = ERRADO: manda a novo julgamento.', 'CPP, art. 593, III',
   [('LEI-CPP', '593', 'ocorrer nulidade posterior à pronúncia'), ('LEI-CPP', '593', 'for a sentença do juiz-presidente contrária à lei expressa ou à decisão dos jurados'),
    ('LEI-CPP', '593', 'houver erro ou injustiça no tocante à aplicação da pena'), ('LEI-CPP', '593', 'manifestamente contrária à prova dos autos'),
    ('LEI-CPP', '593', 'o tribunal ad quem fará a devida retificação'), ('LEI-CPP', '593', 'não se admite, porém, pelo mesmo motivo, segunda apelação')],
   ['apelacao do juri', 'manifestamente contraria a prova', 'nulidade posterior a pronuncia', 'juiz-presidente'])

# ---------------- 148ª leva (25/12/2026, rodada 118 de 200): CF, art. 7º ----------------
CSO = 'CF, arts. 6º a 11 — direitos sociais'
bz('cf-trab-protecao', 'Direito Constitucional', CSO, 'Art. 7º: proteções e proibições que caem', 'ADICIONAL: PENOSA, INSALUBRE OU PERIGOSA · PROTEÇÃO CONTRA A AUTOMAÇÃO · RECONHECE CONVENÇÕES E ACORDOS · SEM DISCRIMINAR A PESSOA COM DEFICIÊNCIA · SEM DISTINGUIR MANUAL, TÉCNICO E INTELECTUAL',
   [['ADI', 'Adicional de remuneração para atividades penosas, insalubres ou perigosas, na forma da lei'],
    ['RIS', 'Redução dos riscos do trabalho por normas de saúde, higiene e segurança'],
    ['AUT', 'Proteção em face da automação, na forma da lei'], ['CON', 'Reconhecimento das convenções e acordos coletivos'],
    ['PCD', 'Proibida discriminação de salário e de admissão do trabalhador com deficiência'],
    ['MTI', 'Proibida distinção entre trabalho manual, técnico e intelectual']],
   'Os três adicionais da CF são por atividade penosa, insalubre ou perigosa: “PIP”.',
   '“A CF assegura adicional apenas para atividades insalubres e perigosas” = ERRADO: penosas também.', 'CF, art. 7º, XXII, XXIII, XXVI, XXVII, XXXI e XXXII',
   [('LEI-CF', '7', 'adicional de remuneração para as atividades penosas, insalubres ou perigosas'),
    ('LEI-CF', '7', 'redução dos riscos inerentes ao trabalho, por meio de normas de saúde, higiene e segurança'),
    ('LEI-CF', '7', 'proteção em face da automação'), ('LEI-CF', '7', 'reconhecimento das convenções e acordos coletivos de trabalho'),
    ('LEI-CF', '7', 'proibição de qualquer discriminação no tocante a salário e critérios de admissão do trabalhador portador de deficiência'),
    ('LEI-CF', '7', 'proibição de distinção entre trabalho manual, técnico e intelectual')],
   ['atividades penosas', 'insalubres ou perigosas', 'adicional de insalubridade', 'automacao', 'trabalho manual, tecnico e intelectual'])

# ---------------- 149ª leva (25/12/2026, rodada 119 de 200): CP, falsa identidade e certame ----------------
bz('cp-307-fins', 'Direito Penal', 'CP, arts. 307, 308 e 311-A — falsa identidade e fraudes em certames', 'Falsa identidade e certame: o fim que a banca troca', '307 E 308 SÃO SUBSIDIÁRIOS (SÓ SE NÃO FOR CRIME MAIS GRAVE) · 307 EXIGE FIM: VANTAGEM OU DANO · 311-A EXIGE FIM: BENEFICIAR OU COMPROMETER A CREDIBILIDADE · 311-A É RECLUSÃO; 307 E 308, DETENÇÃO',
   [['SUB', '307 e 308: só se o fato não constitui elemento de crime mais grave'],
    ['VAN', '307: para obter vantagem, própria ou alheia, ou causar dano a outrem'],
    ['TER', '307 pune também atribuir a terceiro a falsa identidade'],
    ['CRE', '311-A: com o fim de beneficiar a si ou a outrem, ou de comprometer a credibilidade do certame'],
    ['REC', '311-A é reclusão (1 a 4); 307 e 308 são detenção']],
   'Os dois de identidade são detenção e subsidiários; o do certame é reclusão.',
   '“A falsa identidade é punida com reclusão e aplica-se mesmo que o fato constitua crime mais grave” = ERRADO: detenção e subsidiária.', 'CP, arts. 307, 308 e 311-A',
   [('LEI-CP', '307', 'Atribuir-se ou atribuir a terceiro falsa identidade para obter vantagem'), ('LEI-CP', '307', 'ou para causar dano a outrem'),
    ('LEI-CP', '307', 'se o fato não constitui elemento de crime mais grave'), ('LEI-CP', '308', 'se o fato não constitui elemento de crime mais grave'),
    ('LEI-CP', '311-A', 'com o fim de beneficiar a si ou a outrem, ou de comprometer a credibilidade do certame'),
    ('LEI-CP', '311-A', 'Pena - reclusão, de 1 (um) a 4 (quatro) anos, e multa')],
   ['crime mais grave', 'subsidiario', 'credibilidade do certame', 'atribuir a terceiro'])

# ---------------- 150ª leva (25/12/2026, rodada 121 de 200): Estatuto da PcD, trabalho ----------------
PTR = 'Estatuto da Pessoa com Deficiência (Lei 13.146/2015), arts. 34 a 38'
bz('pcd-carreira', 'Atualidades', PTR, 'Trabalho da PcD: carreira, crédito e quem é obrigado', 'OBRIGADAS: PJ DE DIREITO PÚBLICO, PRIVADO OU QUALQUER NATUREZA · CURSOS, PROMOÇÕES E BONIFICAÇÕES EM IGUALDADE · EMPREENDEDORISMO E COOPERATIVISMO COM LINHAS DE CRÉDITO',
   [['PJ', 'Pessoas jurídicas de direito público, privado ou de qualquer natureza garantem ambiente acessível e inclusivo'],
    ['CAR', 'Direito a cursos, treinamentos, planos de carreira, promoções, bonificações e incentivos em igualdade'],
    ['CAP', 'Acessibilidade garantida em cursos de formação e capacitação'],
    ['FIN', 'Finalidade primordial das políticas de emprego: acesso e permanência no trabalho'],
    ['CRE', 'Programas de empreendedorismo, trabalho autônomo, cooperativismo e associativismo: participação da PcD e linhas de crédito quando necessárias']],
   'O dever de ambiente acessível vale para qualquer pessoa jurídica, não só para o poder público.',
   '“Só as pessoas jurídicas de direito público são obrigadas a garantir ambiente acessível” = ERRADO: de qualquer natureza.', 'Lei 13.146/2015, arts. 34, §§ 1º, 4º e 5º, e 35',
   [('LEI-13146', '34', 'As pessoas jurídicas de direito público, privado ou de qualquer natureza são obrigadas'),
    ('LEI-13146', '34', 'planos de carreira, promoções, bonificações e incentivos profissionais'),
    ('LEI-13146', '34', 'acessibilidade em cursos de formação e de capacitação'),
    ('LEI-13146', '35', 'É finalidade primordial das políticas públicas de trabalho e emprego'),
    ('LEI-13146', '35', 'disponibilização de linhas de crédito, quando necessárias')],
   ['linhas de credito', 'cooperativismo', 'empreendedorismo', 'planos de carreira', 'finalidade primordial'])

# ---------------- 151ª leva (25/12/2026, rodada 122 de 200): Improbidade, art. 9º ----------------
IAT = 'Lei 8.429/1992 (Improbidade) — atos de improbidade'
bz('imp-9-rol', 'Direito Administrativo', IAT, 'Art. 9º: as condutas de enriquecimento que caem', 'VANTAGEM PATRIMONIAL INDEVIDA + DOLO · PATRIMÔNIO DESPROPORCIONAL À RENDA · CONSULTORIA PARA QUEM TEM INTERESSE · INTERMEDIAR VERBA · RECEBER PARA OMITIR ATO DE OFÍCIO · INCORPORAR OU USAR BEM PÚBLICO',
   [['DOL', 'Base: auferir, mediante ato doloso, vantagem patrimonial indevida em razão do cargo'],
    ['PAT', 'Adquirir bens desproporcionais à evolução do patrimônio ou à renda, assegurada a prova da origem lícita'],
    ['CON', 'Aceitar emprego, comissão ou consultoria de quem tem interesse atingível pelas suas atribuições'],
    ['VER', 'Receber para intermediar liberação ou aplicação de verba pública'],
    ['OMI', 'Receber vantagem para omitir ato de ofício, providência ou declaração obrigatória'],
    ['ILI', 'Receber para tolerar jogo de azar, lenocínio, narcotráfico, contrabando ou usura'],
    ['INC', 'Incorporar ao seu patrimônio ou usar em proveito próprio bens ou valores das entidades']],
   'No art. 9º o agente ganha algo; sem vantagem para ele, a conduta vai para o 10 ou o 11.',
   '“Patrimônio incompatível com a renda configura improbidade, vedada a prova da origem lícita” = ERRADO: a prova é assegurada.', 'Lei 8.429/1992, art. 9º',
   [('LEI-8429', '9º', 'mediante a prática de ato doloso, qualquer tipo de vantagem patrimonial indevida'),
    ('LEI-8429', '9º', 'cujo valor seja desproporcional à evolução do patrimônio ou à renda do agente público'),
    ('LEI-8429', '9º', 'assegurada a demonstração pelo agente da licitude da origem dessa evolução'),
    ('LEI-8429', '9º', 'exercer atividade de consultoria ou assessoramento para pessoa física ou jurídica que tenha interesse'),
    ('LEI-8429', '9º', 'para intermediar a liberação ou aplicação de verba pública'),
    ('LEI-8429', '9º', 'para omitir ato de ofício, providência ou declaração a que esteja obrigado'),
    ('LEI-8429', '9º', 'de jogos de azar, de lenocínio, de narcotráfico, de contrabando, de usura'),
    ('LEI-8429', '9º', 'incorporar, por qualquer forma, ao seu patrimônio bens')],
   ['enriquecimento ilicito', 'evolucao do patrimonio', 'desproporcional', 'consultoria ou assessoramento', 'verba publica'])

# ---------------- 152ª leva (25/12/2026, rodada 123 de 200): Improbidade, art. 10 ----------------
IAT = 'Lei 8.429/1992 (Improbidade) — atos de improbidade'
bz('imp-10-rol', 'Direito Administrativo', IAT, 'Art. 10: lesão ao erário, as condutas que caem', 'AÇÃO OU OMISSÃO DOLOSA + PERDA PATRIMONIAL EFETIVA E COMPROVADA · DOAR SEM FORMALIDADE · DESPESA NÃO AUTORIZADA · FRUSTRAR LICITAÇÃO · DEIXAR TERCEIRO ENRIQUECER · PERDA DA ATIVIDADE ECONÔMICA NÃO É IMPROBIDADE',
   [['DOL', 'Base: ação ou omissão dolosa que cause, efetiva e comprovadamente, perda patrimonial'],
    ['DOA', 'Doar bens ou verbas, ainda que para fins educativos ou assistenciais, sem as formalidades'],
    ['DES', 'Ordenar ou permitir despesas não autorizadas em lei ou regulamento'],
    ['LIC', 'Frustrar a licitude de licitação ou dispensá-la indevidamente, com perda patrimonial efetiva'],
    ['TER', 'Permitir, facilitar ou concorrer para que terceiro se enriqueça ilicitamente'],
    ['RES', 'Formalidade descumprida sem perda efetiva: não há ressarcimento'],
    ['ECO', 'Mera perda da atividade econômica não é improbidade, salvo ato doloso com essa finalidade']],
   'No art. 10 o dano é do erário: quem enriquece é o terceiro, não o agente.',
   '“Permitir que terceiro enriqueça ilicitamente é enriquecimento ilícito (art. 9º)” = ERRADO: é lesão ao erário (art. 10, XII).', 'Lei 8.429/1992, art. 10',
   [('LEI-8429', '10', 'qualquer ação ou omissão dolosa, que enseje, efetiva e comprovadamente, perda patrimonial'),
    ('LEI-8429', '10', 'ainda que de fins educativos ou assistências'), ('LEI-8429', '10', 'ordenar ou permitir a realização de despesas não autorizadas em lei ou regulamento'),
    ('LEI-8429', '10', 'frustrar a licitude de processo licitatório'), ('LEI-8429', '10', 'permitir, facilitar ou concorrer para que terceiro se enriqueça ilicitamente'),
    ('LEI-8429', '10', 'não ocorrerá imposição de ressarcimento'),
    ('LEI-8429', '10', 'A mera perda patrimonial decorrente da atividade econômica não acarretará improbidade administrativa')],
   ['lesao ao erario', 'perda patrimonial', 'despesas nao autorizadas', 'frustrar a licitude', 'terceiro se enriqueca'])

# ---------------- 153ª leva (25/12/2026, rodada 124 de 200): Estatuto SP, posse e afastamento ----------------
SPA = 'Lei 10.261/1968 (Estatuto dos Funcionários Públicos Civis de SP), arts. 1º a 86'
bz('sp-posse-termo', 'Direito Administrativo', SPA, 'Posse: termo, procuração e quem responde', 'TERMO ASSINADO PROMETENDO CUMPRIR OS DEVERES · PROCURAÇÃO: AUSENTE DO ESTADO, EM COMISSÃO OU CASO ESPECIAL · QUEM DÁ POSSE VERIFICA AS CONDIÇÕES SOB PENA DE RESPONSABILIDADE',
   [['TER', 'Posse por termo em que o funcionário promete cumprir fielmente os deveres, lavrado em livro e assinado pela autoridade'],
    ['PRO', 'Posse por procuração: funcionário ausente do Estado, em comissão do Governo ou caso especial a critério da autoridade'],
    ['RES', 'A autoridade que dá posse verifica as condições da investidura, sob pena de responsabilidade'],
    ['QUE', 'Dão posse: Secretários de Estado (aos diretores e subordinados diretos) e diretores ou chefes nos demais casos'],
    ['ASS', 'Depois da posse e do exercício, entregar os dados para o assentamento individual']],
   'Quem responde por posse irregular é a autoridade que deu a posse sem conferir os requisitos.',
   '“A posse por procuração é vedada no Estatuto paulista” = ERRADO: cabe ao ausente do Estado, em comissão ou caso especial.', 'Lei 10.261/1968, arts. 48 a 51 e 62',
   [('LEI-SP10261', '49', 'mediante a assinatura de termo em que o funcionário prometa cumprir fielmente os deveres do cargo'),
    ('LEI-SP10261', '50', 'A posse poderá ser tomada por procuração quando se tratar de funcionário ausente do Estado'),
    ('LEI-SP10261', '51', 'deverá verificar, sob pena de responsabilidade'), ('LEI-SP10261', '48', 'Os Secretários de Estado, aos diretores gerais'),
    ('LEI-SP10261', '62', 'abertura do assentamento individual')],
   ['termo de posse', 'posse por procuracao', 'autoridade que der posse', 'assentamento individual'])
bz('sp-afasta-gov', 'Direito Administrativo', SPA, 'Exercício fora da lotação e afastamentos autorizados', 'EXERCÍCIO SÓ ONDE HÁ CLARO NA LOTAÇÃO · FORA DELA: SÓ CASOS DA LEI OU AUTORIZAÇÃO DO GOVERNADOR · COM FIM DETERMINADO E PRAZO CERTO · MISSÃO, ESTUDO E CONGRESSO: GOVERNADOR',
   [['CLA', 'O funcionário tem exercício na repartição em cuja lotação houver claro'],
    ['GOV', 'Exercício em outro serviço só nos casos da lei ou com autorização do Governador'],
    ['FIM', 'Afastamento autorizado: fim determinado e prazo certo, com ou sem prejuízo dos vencimentos'],
    ['REE', 'Sem prejuízo dos vencimentos: pode ser condicionado ao reembolso das despesas ao órgão de origem'],
    ['MIS', 'Ausentar-se do Estado para missão ou estudo, e congressos: autorização do Governador']],
   'Em todos os afastamentos destes artigos quem autoriza é o Governador.',
   '“O afastamento autorizado pelo Governador pode ser por prazo indeterminado” = ERRADO: fim determinado e prazo certo.', 'Lei 10.261/1968, arts. 64 a 69',
   [('LEI-SP10261', '64', 'na repartição em cuja lotação houver claro'), ('LEI-SP10261', '65', 'mediante autorização do Governador'),
    ('LEI-SP10261', '66', 'para fim determinado e prazo certo'), ('LEI-SP10261', '66', 'condicionado ao reembolso das despesas'),
    ('LEI-SP10261', '68', 'para missão ou estudo de interesse do serviço público, mediante autorização expressa do Governador'),
    ('LEI-SP10261', '69', 'participação em congressos e outros certames culturais')],
   ['autorizacao do governador', 'prazo certo', 'missao ou estudo', 'congressos', 'claro na lotacao'])

# ---------------- 154ª leva (25/12/2026, rodada 125 de 200): Estatuto SP, direito de petição e responsabilidade ----------------
SPD = 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323'
bz('sp-peticao', 'Direito Administrativo', SPD, 'Direito de petição e prazo para recorrer', 'PETIÇÃO: QUALQUER PESSOA, FÍSICA OU JURÍDICA, SEM PAGAR · A ADMINISTRAÇÃO NUNCA RECUSA PROTOCOLAR · SERVIDOR: RECONSIDERAÇÃO E RECURSO EM 30 DIAS',
   [['QUA', 'Qualquer pessoa, física ou jurídica, independentemente de pagamento, contra ilegalidade ou abuso de poder'],
    ['REC', 'Qualquer pessoa pode reclamar de abuso, erro, omissão ou conduta incompatível'],
    ['PRO', 'Em nenhuma hipótese a Administração recusa protocolar, encaminhar ou apreciar a petição, sob pena de responsabilidade'],
    ['30', 'Servidor: requerer, representar, pedir reconsideração e recorrer em 30 dias, salvo previsão específica']],
   'Na petição o prazo do servidor é de 30 dias; protocolar é obrigação da Administração.',
   '“O direito de petição depende do pagamento de taxa” = ERRADO: independe de pagamento.', 'Lei 10.261/1968, arts. 239 e 240',
   [('LEI-SP10261', '239', 'É assegurado a qualquer pessoa, física ou jurídica, independentemente de pagamento'),
    ('LEI-SP10261', '239', 'Qualquer pessoa poderá reclamar sobre abuso, erro, omissão ou conduta incompatível'),
    ('LEI-SP10261', '239', 'Em nenhuma hipótese, a Administração poderá recusar-se a protocolar, encaminhar ou apreciar a petição'),
    ('LEI-SP10261', '240', 'no prazo de 30 (trinta) dias, salvo previsão legal específica')],
   ['direito de peticao', 'reconsideracao', 'recusar-se a protocolar', 'independentemente de pagamento'])
bz('sp-resp-parente', 'Direito Administrativo', SPD, 'Parente chefe, prejuízo e comissão', 'PARENTE ATÉ 2º GRAU COMO CHEFE IMEDIATO: VEDADO, SALVO CONFIANÇA (MÁX. 2) · RESPONDE POR PREJUÍZO COM DOLO OU CULPA · MATERIAL ILEGAL: PAGA O CUSTO · COMISSÃO: PERDE O VENCIMENTO DO EFETIVO, SALVO OPÇÃO',
   [['PAR', 'Vedado trabalhar sob ordens imediatas de parente até 2º grau, salvo função de confiança e livre escolha, até 2 auxiliares'],
    ['PRE', 'Responde pelos prejuízos à Fazenda por dolo ou culpa, devidamente apurados'],
    ['MAT', 'Comprou material contra as normas: paga o custo, com desconto no vencimento, sem prejuízo da pena'],
    ['EST', 'Responde quem passa a estranhos encargos seus ou dos subordinados fora dos casos legais'],
    ['COM', 'Efetivo nomeado em comissão perde o vencimento do efetivo enquanto exerce, salvo se optar por ele']],
   'O limite de parentes sob confiança é 2; o grau também é 2.',
   '“É permitido trabalhar sob ordens imediatas de parente de 2º grau em qualquer cargo” = ERRADO: só em função de confiança e livre escolha, até 2.', 'Lei 10.261/1968, arts. 172, 244 a 246 e 249',
   [('LEI-SP10261', '244', 'É vedado ao funcionário trabalhar sob as ordens imediatas de parentes, até segundo grau'),
    ('LEI-SP10261', '244', 'não podendo exceder a 2 (dois) o número de auxiliares nessas condições'),
    ('LEI-SP10261', '245', 'por dolo ou culpa, devidamente apurados'), ('LEI-SP10261', '246', 'será responsabilizado pelo respectivo custo'),
    ('LEI-SP10261', '249', 'cometer a pessoas estranhas às repartições'), ('LEI-SP10261', '172', 'salvo se optar pelo mesmo')],
   ['ordens imediatas de parentes', 'prejuizos a fazenda', 'pessoas estranhas as reparticoes', 'parente ate segundo grau'])

# ---------------- 155ª leva (25/12/2026, rodada 126 de 200): Estatuto SP, instrução do PAD ----------------
SPD = 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323'
bz('sp-pad-instrucao', 'Direito Administrativo', SPD, 'PAD: diligência, vista e prova indeferida', 'DILIGÊNCIA A QUALQUER TEMPO, DE OFÍCIO OU A PEDIDO · CUMPRIR EM 15 DIAS, DEFESA FALA EM 5 · VISTA POR SIMPLES PEDIDO · SÓ SE INDEFERE PROVA INÚTIL, ILÍCITA, IMPERTINENTE OU PROTELATÓRIA · FATO NOVO: NOVO PROCESSO OU ADITA A PORTARIA',
   [['DIL', 'O presidente ordena diligências em qualquer fase, de ofício ou a requerimento da defesa'],
    ['15/5', 'Diligência: cumprimento em 15 dias e vista à defesa por 5'],
    ['VIS', 'Autos ficam na repartição; vista por simples solicitação, obrigatória no prazo de defesa ou recurso'],
    ['IND', 'Indefere, fundamentado, só o sem interesse e as provas ilícitas, impertinentes, desnecessárias ou protelatórias'],
    ['NOV', 'Fato novo: novo procedimento ou aditamento da portaria, reabrindo a defesa'],
    ['NUL', 'Sem nulidade de ato que não influiu na verdade substancial ou na decisão']],
   'Diligência: 15 para cumprir, 5 para a defesa falar.',
   '“O presidente pode indeferir livremente as provas requeridas pela defesa” = ERRADO: só nos casos da lei e com decisão fundamentada.', 'Lei 10.261/1968, arts. 288 a 291, 296 e 305',
   [('LEI-SP10261', '288', 'Em qualquer fase do processo, poderá o presidente, de ofício ou a requerimento da defesa'),
    ('LEI-SP10261', '289', 'mediante simples solicitação'), ('LEI-SP10261', '290', 'as provas ilícitas, impertinentes, desnecessárias ou protelatórias'),
    ('LEI-SP10261', '291', 'aditada a portaria, reabrindo-se oportunidade de defesa'),
    ('LEI-SP10261', '296', 'terá prazo de 15 (quinze) dias para seu cumprimento, abrindo vista à defesa para manifestar-se em 5 (cinco) dias'),
    ('LEI-SP10261', '305', 'que não houver influído na apuração da verdade substancial')],
   ['diligencias', 'provas ilicitas, impertinentes', 'aditada a portaria', 'verdade substancial', 'vista dos autos'])
bz('sp-pad-crime', 'Direito Administrativo', SPD, 'PAD e crime: inquérito, cópias e imprensa', 'CRIME NA ESFERA ADMINISTRATIVA: INQUÉRITO SIMULTÂNEO · FORA DELA: A POLÍCIA AVISA A ADMINISTRAÇÃO · ATO CRIMINOSO: CÓPIAS AUTENTICADAS À AUTORIDADE · NOTA À IMPRENSA: VEDADA, SALVO INTERESSE PÚBLICO',
   [['SIM', 'Crime na esfera administrativa: quem instaurou o PAD providencia o inquérito policial simultâneo'],
    ['FOR', 'Crime fora da esfera administrativa: a autoridade policial dá ciência à administrativa'],
    ['AUX', 'As autoridades do PAD e do inquérito se auxiliam para cumprir os prazos'],
    ['COP', 'Ato criminoso: remetem-se cópias autenticadas das peças essenciais'],
    ['FOL', 'A folha de serviço do indiciado sempre consta dos autos'],
    ['IMP', 'Nota à imprensa: vedada, salvo interesse da Administração, a juízo do Secretário, do Controlador Geral ou do Procurador Geral']],
   'O PAD não espera o processo penal: os dois correm ao mesmo tempo.',
   '“Imputado crime ao funcionário, o PAD fica suspenso até o fim do inquérito” = ERRADO: o inquérito é instaurado simultaneamente.', 'Lei 10.261/1968, arts. 301 a 304 e 306',
   [('LEI-SP10261', '302', 'providenciará para que se instaure, simultaneamente, o inquérito policial'),
    ('LEI-SP10261', '302', 'a autoridade policial dará ciência dele à autoridade administrativa'), ('LEI-SP10261', '303', 'se auxiliarão'),
    ('LEI-SP10261', '304', 'cópias autenticadas das peças essenciais'), ('LEI-SP10261', '301', 'a folha de serviço do indiciado'),
    ('LEI-SP10261', '306', 'É defeso fornecer à imprensa')],
   ['inquerito policial', 'simultaneamente', 'imprensa', 'folha de servico', 'pecas essenciais'])

# ---------------- 156ª leva (25/12/2026, rodada 127 de 200): Estatuto SP, inassiduidade e revisão ----------------
SPD = 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323'
bz('sp-inassid', 'Direito Administrativo', SPD, 'Processo por inassiduidade', 'CHEFE IMEDIATO COMUNICA COM FICHA E FREQUÊNCIA · PEDIU EXONERAÇÃO ANTES: NÃO INSTAURA · PEDIU ATÉ O INTERROGATÓRIO: EXTINGUE · DEFESA SÓ: FORÇA MAIOR, COAÇÃO ILEGAL OU MOTIVO LEGAL',
   [['COM', 'O superior imediato comunica, com cópia da ficha funcional e dos atestados de frequência'],
    ['NAO', 'Não se instaura processo de inassiduidade contra quem pediu exoneração'],
    ['EXT', 'Extingue-se se o indiciado pede exoneração até a data do interrogatório ou nele'],
    ['DEF', 'Defesa só pode alegar força maior, coação ilegal ou motivo legalmente justificável']],
   'Na inassiduidade, pedir exoneração até o interrogatório encerra o processo.',
   '“Pedir exoneração depois de instaurado o processo de inassiduidade não muda nada” = ERRADO: até o interrogatório, extingue.', 'Lei 10.261/1968, arts. 308 a 311',
   [('LEI-SP10261', '308', 'instruindo a representação com cópia da ficha funcional do funcionário e atestados de frequência'),
    ('LEI-SP10261', '309', 'Não será instaurado processo para apurar inassiduidade do funcionário que tiver pedido exoneração'),
    ('LEI-SP10261', '310', 'até a data designada para o interrogatório, ou por ocasião deste'),
    ('LEI-SP10261', '311', 'força maior, coação ilegal ou motivo legalmente justificável')],
   ['inassiduidade', 'atestados de frequencia', 'ficha funcional', 'faltas ao servico'])
bz('sp-revisao-pad', 'Direito Administrativo', SPD, 'Revisão da punição disciplinar', 'A QUALQUER TEMPO, SEM RECURSO CABÍVEL · FATO NOVO OU VÍCIO INSANÁVEL · SÓ ALEGAR INJUSTIÇA NÃO BASTA · SEMPRE POR ADVOGADO · CONDUZ SERVIDOR EFETIVO QUE NÃO ATUOU NO PAD · ROL EM 8 DIAS · NUNCA AGRAVA',
   [['TEM', 'A qualquer tempo, de punição da qual não cabe mais recurso'], ['FUN', 'Fatos ou circunstâncias não apreciados, ou vícios insanáveis, que justifiquem reduzir ou anular'],
    ['INJ', 'Simples alegação de injustiça não basta; não se repete pedido pelo mesmo fundamento'],
    ['QUE', 'Pede o interessado ou, falecido ou incapaz, curador, cônjuge, companheiro, ascendente, descendente ou irmão, sempre por advogado'],
    ['8D', 'Servidor efetivo, confirmado na carreira e que não atuou no PAD conduz; requerente indica testemunhas em 8 dias'],
    ['AGR', 'A pena não pode ser agravada; procedente, pode absolver, mudar a pena ou anular']],
   'Revisão administrativa e revisão criminal têm a mesma trava: nunca pioram a pena.',
   '“O próprio servidor pode pedir a revisão pessoalmente, sem advogado” = ERRADO: sempre por intermédio de advogado.', 'Lei 10.261/1968, arts. 315 a 317 e 319 a 321',
   [('LEI-SP10261', '315', 'Admitir-se-á, a qualquer tempo, a revisão de punição disciplinar de que não caiba mais recurso'),
    ('LEI-SP10261', '315', 'A simples alegação da injustiça da decisão não constitui fundamento do pedido'),
    ('LEI-SP10261', '316', 'A pena imposta não poderá ser agravada pela revisão'), ('LEI-SP10261', '317', 'sempre por intermédio de advogado'),
    ('LEI-SP10261', '319', 'que não tenha funcionado no procedimento disciplinar'), ('LEI-SP10261', '320', 'no prazo de 8 (oito) dias, oferecer rol de testemunhas'),
    ('LEI-SP10261', '321', 'absolver o punido, modificar a pena ou anular o processo')],
   ['revisao da punicao', 'processo revisional', 'vicios insanaveis', 'alegacao da injustica'])

# ---------------- 157ª leva (25/12/2026, rodada 128 de 200): LC 1.111, acesso e regras finais ----------------
L11 = 'LC 1.111/2010 — plano de cargos e carreiras do TJSP'
bz('tj-acesso-req', 'Legislação Interna do TJSP', L11, 'Acesso à chefia: o que se exige e quem substitui', 'DECLARAR INTERESSE · HABILITAÇÃO LEGAL · AVALIAÇÃO POSITIVA NAS ÚLTIMAS 3 · CURSOS DO TJ · DIRETOR, COORDENADOR E SUPERVISOR: NÍVEL SUPERIOR · NOVO CONCURSO NO TJ: NOVO INTERSTÍCIO',
   [['DEC', 'Declaração de interesse em participar do processo'], ['HAB', 'Habilitação legal correspondente'],
    ['3AV', 'Resultados positivos nos últimos 3 processos anuais de Avaliação de Desempenho'], ['CUR', 'Cursos selecionados pelo TJ para esse fim'],
    ['SUP', 'Diretor, Coordenador e Supervisor de Serviço: diploma de nível superior ou habilitação da área'],
    ['NOV', 'Passou por concurso a outro cargo efetivo: cumpre novo interstício para progressão e promoção'],
    ['SUB', 'Cabe substituição nos impedimentos de Secretário, Diretor, Coordenador, Supervisor, Chefes de Seção e Assistente Jurídico']],
   'Para a chefia contam as 3 últimas avaliações; para o escrevente, o pré-requisito do cargo é ensino médio completo.',
   '“Para o acesso basta a última avaliação de desempenho positiva” = ERRADO: as últimas 3.', 'LC 1.111/2010, arts. 5º, 19, 27, 32 e 41, § 1º',
   [('LEI-1111', '32', 'declaração de interesse em participar do processo'), ('LEI-1111', '32', 'resultados finais positivos nos últimos 3 (três) processos anuais de Avaliação de Desempenho'),
    ('LEI-1111', '32', 'participação em cursos selecionados pelo Tribunal de Justiça'),
    ('LEI-1111', '41', 'O provimento em cargos de Diretor, Coordenador e Supervisor de Serviço exigirá diploma de nível superior'),
    ('LEI-1111', '19', 'deverá cumprir novo interstício para os fins da Progressão'), ('LEI-1111', '27', 'deverá cumprir novo interstício nesse novo cargo para os fins da Promoção'),
    ('LEI-1111', '5', 'poderá haver substituição durante os impedimentos do titular')],
   ['qualificacao dos servidores', 'avaliacao de desempenho positiva', 'declaracao de interesse', 'novo intersticio', 'habilitacao legal'])

# ---------------- 158ª leva (25/12/2026, rodada 129 de 200): Resolução 963, usuários e integrações ----------------
R963 = 'Resolução TJSP 963/2025 — sistema eproc'
bz('ep-usuario-uso', 'Legislação Interna do TJSP', R963, 'eproc: deveres do usuário, integrações e quem regulamenta', 'SIGILO DAS CREDENCIAIS · CONEXÃO ESTÁVEL · SEM ADULTERAR DADOS · INTEGRAÇÃO POR MNI · VEDADO PORTAL QUE OBRIGUE DIGITAR DADOS · MIGRAÇÃO: ATO CONJUNTO PRESIDÊNCIA + CORREGEDORIA · SAJ SEGUE NA RES. 551/2011',
   [['SIG', 'Resguardar o sigilo das credenciais e dos processos sigilosos'], ['CON', 'Dispositivo dentro dos requisitos, com conexão estável e funcional'],
    ['ADU', 'Não adulterar dados nem manipular registros'], ['MNI', 'Órgãos públicos pedem integração pelo MNI (Modelo Nacional de Interoperabilidade)'],
    ['POR', 'Vedados portais de terceiros que obriguem a unidade a digitar dados'],
    ['MIG', 'Migração do legado: ato conjunto da Presidência e da Corregedoria'],
    ['DES', 'Desabilitar usuário externo: a pedido dele, do gerente do credenciamento ou por autoridade competente'],
    ['SAJ', 'Processos no SAJ continuam regidos pela Resolução 551/2011']],
   'Quase tudo do eproc se regulamenta por ato da Presidência; a migração é a exceção, em ato conjunto com a Corregedoria.',
   '“A migração para o eproc é regulada só pela Corregedoria” = ERRADO: ato conjunto da Presidência e da Corregedoria.', 'Resolução TJSP 963/2025, arts. 12, 17, 18, 22, 23 e 40',
   [('LEI-963', '18', 'resguardar o sigilo de suas credenciais de acesso'), ('LEI-963', '18', 'conexão na rede mundial de computadores estável e funcional'),
    ('LEI-963', '18', 'sem adulterar dados, manipular registros processuais'), ('LEI-963', '22', 'MNI (Modelo Nacional de Interoperabilidade)'),
    ('LEI-963', '23', 'É vedada, para o cumprimento referido no §1º, a disponibilização de portais que demandem das unidades a digitação de dados'),
    ('LEI-963', '12', 'ato conjunto da Presidência e da Corregedoria'),
    ('LEI-963', '17', 'pelo gerente responsável pelo seu credenciamento'), ('LEI-963', '40', 'permanece regulamentada pela Resolução nº 551')],
   ['credenciais de acesso', 'interoperabilidade', 'sistema legado', 'migracao', 'saj'])

# ---------------- 159ª leva (25/12/2026, rodada 130 de 200): Resolução 850, condição especial ----------------
R850 = 'Resolução TJSP 850/2021 — teletrabalho'
bz('tt-cond-especial', 'Legislação Interna do TJSP', R850, 'Condição especial de trabalho (PcD, doença grave e dependentes)', 'ALÉM DO TELETRABALHO: DESIGNAÇÃO FORA DA COMARCA · APOIO À UNIDADE · JORNADA ESPECIAL · TRATAMENTO EM OUTRO LUGAR NÃO GERA INDEFERIMENTO AUTOMÁTICO · CASO OMISSO: PRESIDÊNCIA',
   [['DES', 'Designação provisória fora da Comarca, para ficar perto do dependente ou do tratamento'],
    ['APO', 'Apoio à unidade: juiz auxiliar, mutirão ou mais servidores'], ['JOR', 'Jornada especial, nos termos da lei'],
    ['FAM', 'Considera-se a organização da família e o compartilhamento de responsabilidades'],
    ['TRA', 'Tratamento similar em outro lugar não implica necessariamente indeferimento; o interessado explica por que precisa ficar ali'],
    ['OMI', 'Situações não previstas: Presidência, ouvida a Corregedoria no capítulo dos magistrados'],
    ['VIG', 'O capítulo IV entrou em vigor na publicação; o resto, 30 dias após o fim do trabalho remoto da pandemia']],
   'Condição especial não é só teletrabalho: são mais três modalidades (designação, apoio e jornada).',
   '“Havendo tratamento semelhante mais perto, o pedido de condição especial é indeferido” = ERRADO: não implica necessariamente indeferimento.', 'Resolução TJSP 850/2021, arts. 29 a 31, 38 e 39',
   [('LEI-850', '29', 'designação provisória para atividade fora da Comarca de lotação'), ('LEI-850', '29', 'concessão de jornada especial, nos termos da lei'),
    ('LEI-850', '29', 'pela inclusão da unidade em mutirão de prestação jurisdicional'),
    ('LEI-850', '30', 'a necessidade do compartilhamento de responsabilidades'),
    ('LEI-850', '31', 'não implica necessariamente indeferimento do pleito'),
    ('LEI-850', '38', 'serão apreciadas pela Presidência do Tribunal de Justiça'),
    ('LEI-850', '39', 'com exceção do capítulo IV, que entra em vigor na data da sua publicação')],
   ['condicao especial de trabalho', 'jornada especial', 'designacao provisoria', 'doenca grave', 'dependentes legais'])

# ---------------- 160ª leva (25/12/2026, rodada 131 de 200): NSCGJ, Cap. XI ----------------
N11 = 'Normas da Corregedoria, Tomo I, Cap. XI, Seções I a VII'
bz('ns-pe-acesso', 'Legislação Interna do TJSP', N11, 'Processo eletrônico: acesso, assinatura e ordem das peças', 'ACESSO NA INTERNET COM CERTIFICADO ICP-BRASIL A3 · TODO ATO ASSINADO COM CERTIFICAÇÃO DIGITAL · ROGATÓRIA: ASSINA ELETRÔNICO E DEPOIS FÍSICO · ADVOGADO FORMA O PROCESSO: PETIÇÃO, PROCURAÇÃO, DOCUMENTOS PESSOAIS, INSTRUÇÃO, CUSTAS',
   [['A3', 'Pela internet: qualquer pessoa credenciada, com certificação digital ICP-Brasil Padrão A3'],
    ['ASS', 'Todos os atos assinados eletronicamente por certificação digital'],
    ['ROG', 'Carta rogatória: assinada eletronicamente, depois impressa para carimbo e assinatura física do juiz'],
    ['ORD', 'O advogado forma o processo nesta ordem: petição, procuração, documentos pessoais, instrução e custas'],
    ['POL', 'Expediente policial: a autoridade policial cadastra e classifica os documentos'],
    ['REC', 'O sistema dá recibo com data, hora e identificação do processo'],
    ['ININ', 'Disponível ininterruptamente, salvo nos períodos de manutenção']],
   'No processo eletrônico, a montagem certa das peças é responsabilidade de quem peticiona, não do cartório.',
   '“A correta formação do processo eletrônico cabe ao cartório” = ERRADO: cabe ao advogado ou procurador.', 'NSCGJ, Tomo I, arts. 1.191, 1.194, 1.197, 1.197-A, 1.199 e 1.200',
   [('LEI-NS11', '1.191', 'mediante uso de certificação digital (ICP-Brasil – Padrão A3)'),
    ('LEI-NS11', '1.194', 'Todos os atos processuais do processo eletrônico serão assinados eletronicamente'),
    ('LEI-NS11', '1.194', 'serão impressas para aposição de carimbo e assinatura física pelo magistrado'),
    ('LEI-NS11', '1.197', 'A correta formação do processo eletrônico constitui responsabilidade do advogado ou procurador'),
    ('LEI-NS11', '1.197-A', 'Compete à autoridade policial o correto cadastro do expediente'),
    ('LEI-NS11', '1.199', 'informações relativas à data, à hora da prática do ato e à identificação do processo'),
    ('LEI-NS11', '1.200', 'estará ininterruptamente disponível para acesso, salvo nos períodos de sua manutenção')],
   ['icp-brasil', 'padrao a3', 'certificacao digital', 'formacao do processo eletronico', 'recibo eletronico'])

# ---------------- 161ª leva (25/12/2026, rodada 132 de 200): NSCGJ, Cap. XI, exceções ao eletrônico ----------------
N11 = 'Normas da Corregedoria, Tomo I, Cap. XI, Seções I a VII'
bz('ns-pe-fisico', 'Legislação Interna do TJSP', N11, 'Quando o pedido entra em papel no processo eletrônico', 'PARTE SEM ADVOGADO, QUANDO A LEI DISPENSA: CÓPIAS LEGÍVEIS, NUNCA ORIGINAIS · ALIMENTOS DE BALCÃO: VAI AO DISTRIBUIDOR PARA DIGITALIZAR · PAPEL FICA 45 DIAS PARA RETIRADA · AUTORIDADE SEM ADVOGADO: PDF AO E-MAIL DO OFÍCIO COM O Nº DO PROCESSO NO ASSUNTO',
   [['SEM', 'Pedido em papel só quando a lei dispensa advogado e a parte não tem um'],
    ['COP', 'A parte entrega cópias legíveis; vedado receber originais, salvo ordem do juiz'],
    ['BAL', 'Alimentos de balcão: recebido ou reduzido a termo, vai ao distribuidor para cadastro e digitalização'],
    ['45', 'Depois de digitalizado, o papel aguarda 45 dias a retirada pelo autor; depois é inutilizado'],
    ['PDF', 'Autoridade ou órgão auxiliar sem advogado: PDF ao e-mail institucional do ofício, com o número do processo no assunto']],
   'No balcão, 45 dias para o autor buscar o papel; depois ele é inutilizado.',
   '“O ofício deve receber os documentos originais da parte sem advogado” = ERRADO: só cópias legíveis.', 'NSCGJ, Tomo I, arts. 1.206, 1.206-A e 1.207',
   [('LEI-NS11', '1.206', 'nas hipóteses legais em que for dispensada e não houver assistência de advogado'),
    ('LEI-NS11', '1.206', 'vedado o recebimento de documentos originais'),
    ('LEI-NS11', '1.207', 'encaminhado ao distribuidor para cadastro e digitalização'),
    ('LEI-NS11', '1.207', 'pelo prazo de 45 (quarenta e cinco) dias, a retirada pelo autor'),
    ('LEI-NS11', '1.206-A', "devendo constar no campo 'assunto' o número do processo")],
   ['alimentos de balcao', 'meio fisico', 'documentos originais', 'correio eletronico institucional', 'quarenta e cinco dias'])

# ---------------- 162ª leva (25/12/2026, rodada 133 de 200): NSCGJ, Cap. XI, distribuição, protocolo e consulta ----------------
N11 = 'Normas da Corregedoria, Tomo I, Cap. XI, Seções I a VII'
bz('ns-pe-consulta', 'Legislação Interna do TJSP', N11, 'Distribuição, petição intermediária e consulta', 'INICIAL PELO PORTAL E-SAJ · URGENTE: DISTRIBUI COM PRIORIDADE · INTERMEDIÁRIA VAI DIRETO AO OFÍCIO · PROTOCOLO NÃO RECEBE PAPEL PARA PROCESSO ELETRÔNICO · CONSULTA LIVRE A MOVIMENTOS E DECISÕES; SEGREDO SÓ PARTES E PROCURADORES',
   [['ESA', 'Petição inicial às varas digitais ou híbridas: pelo Portal e-SAJ'],
    ['URG', 'Inicial anotada como urgente ou urgente por lei: distribuição com prioridade'],
    ['INT', 'Petição intermediária: peticionamento eletrônico, direto ao ofício de justiça'],
    ['PAP', 'Protocolo não recebe papel para processo eletrônico; se recebeu, cancela e intima pelo DJE para retirada'],
    ['MAT', 'Processo materializado aceita papel; voltou ao eletrônico, não aceita mais'],
    ['LIV', 'Consulta livre no site: movimentações, inteiro teor de decisões, sentenças, votos, acórdãos e mandados de prisão do BNMP'],
    ['SEG', 'Segredo de justiça: só partes e procuradores habilitados']],
   'Advogado sem procuração nos autos vê tudo, menos sigilo e segredo de justiça.',
   '“O protocolo deve receber a petição em papel e encaminhá-la ao processo eletrônico” = ERRADO: não pode receber; cancela e intima pelo DJE.', 'NSCGJ, Tomo I, arts. 1.209, 1.211, 1.220, 1.221, 1.224 e 1.225',
   [('LEI-NS11', '1.209', 'por meio do Portal e-SAJ'), ('LEI-NS11', '1.211', 'deverão ser distribuídas com prioridade'),
    ('LEI-NS11', '1.220', 'encaminhadas diretamente ao ofício de justiça correspondente'),
    ('LEI-NS11', '1.220', 'Retomada a tramitação no meio eletrônico, não mais serão admitidas petições em meio físico'),
    ('LEI-NS11', '1.221', 'não poderão receber petições em papel dirigidas aos processos que tramitam eletronicamente'),
    ('LEI-NS11', '1.224', 'É livre a consulta'), ('LEI-NS11', '1.224', 'salvo nos casos de processos em sigilo ou segredo de justiça'),
    ('LEI-NS11', '1.225', 'só poderão ser consultados pelas partes e procuradores habilitados')],
   ['peticao intermediaria', 'portal e-saj', 'consulta livre', 'materializacao', 'bnmp'])

# ---------------- 163ª leva (25/12/2026, rodada 134 de 200): NSCGJ, Cap. XI, citação e prazo ----------------
N11 = 'Normas da Corregedoria, Tomo I, Cap. XI, Seções I a VII'
bz('ns-pe-juntada', 'Legislação Interna do TJSP', N11, 'Processo eletrônico: quando o ato conta como juntado', 'AR FÍSICO: DIGITALIZOU E LIBEROU · AR DIGITAL: OS CORREIOS DISPONIBILIZARAM · OFICIAL: LIBEROU A CERTIDÃO ASSINADA · CARTA CUMPRIDA: DIGITALIZOU E LIBEROU · MANDADO DE CITAÇÃO TEM SENHA DOS AUTOS · INTIMAÇÃO PELO DJE',
   [['ARF', 'AR físico: vale a data da digitalização e liberação pelo ofício'], ['ARD', 'AR digital: vale a data da disponibilização pelos Correios'],
    ['OFI', 'Oficial de justiça: digitaliza o mandado e libera a certidão assinada eletronicamente; dali conta o prazo'],
    ['CAR', 'Precatória ou rogatória cumprida: vale a digitalização e liberação nos autos'],
    ['SEN', 'Cartas e mandados de citação levam senha de acesso aos autos digitais'],
    ['DJE', 'Intimações e notificações pelo DJE, salvo exceções legais; pelo correio, Carta AR Digital Unipaginada'],
    ['FIL', 'Vedado controlar prazo pela fila “aguardando decurso de prazo – publicação”']],
   'No eletrônico, “juntada” é o momento em que o ofício libera o documento no sistema.',
   '“No AR digital, o prazo conta da digitalização feita pelo ofício” = ERRADO: conta da disponibilização pelos Correios.', 'NSCGJ, Tomo I, arts. 1.245, 1.246 e 1.250 a 1.253',
   [('LEI-NS11', '1.245', 'conterão senha que viabilize o acesso à íntegra dos autos digitais'), ('LEI-NS11', '1.245', 'Carta AR Digital Unipaginada'),
    ('LEI-NS11', '1.246', 'serão realizadas por meio do Diário da Justiça Eletrônico'),
    ('LEI-NS11', '1.250', 'a data da digitalização e liberação, pelo ofício de justiça'), ('LEI-NS11', '1.250', 'a data da disponibilização, pelos Correios'),
    ('LEI-NS11', '1.251', 'liberará a certidão do oficial de justiça, por este assinada eletronicamente'),
    ('LEI-NS11', '1.252', 'ao receber a carta cumprida, procederá à sua digitalização e liberação nos autos'),
    ('LEI-NS11', '1.253', 'É vedado o controle de prazos por meio da fila')],
   ['aviso de recebimento', 'ar digital', 'data de juntada', 'carta ar digital', 'decurso de prazo'])

# ---------------- 164ª leva (25/12/2026, rodada 135 de 200): NSCGJ, Cap. II, função correcional ----------------
N2 = 'Normas da Corregedoria, Tomo I, Cap. II, Seção I (subseções I e II)'
bz('ns-funcao-corr', 'Legislação Interna do TJSP', N2, 'Função correcional: o que é e quem exerce', 'ORIENTAR, REORGANIZAR E FISCALIZAR A 1ª INSTÂNCIA E OS PRESÍDIOS · EXERCEM: CORREGEDOR GERAL E JUÍZES DE 1º GRAU · MUDAR O CORREGEDOR PERMANENTE: CGJ COM APROVAÇÃO DO CSM · SEM MUDANÇA, VALE A DESIGNAÇÃO DO ANO ANTERIOR',
   [['FUN', 'Orientação, reorganização e fiscalização dos serviços de 1ª instância e dos estabelecimentos prisionais'],
    ['QUE', 'Exercem o Corregedor Geral da Justiça e, nos limites, os Juízes de Primeiro Grau'],
    ['CSM', 'O Corregedor Geral, com aprovação do Conselho Superior da Magistratura, pode mudar o Corregedor Permanente'],
    ['ANT', 'Sem alteração no início do ano judiciário, valem as designações do ano anterior'],
    ['DIS', 'Na correição, todos os funcionários ficam à disposição, sem prejuízo de auxílio externo ou força policial'],
    ['VIS', 'Livros e classificadores vão ao visto do Corregedor Permanente nas correições e quando requisitados']],
   'A correição é da 1ª instância: o 2º grau não está no conceito de função correcional.',
   '“O Corregedor Geral altera sozinho a designação do Corregedor Permanente” = ERRADO: precisa da aprovação do CSM.', 'NSCGJ, Tomo I, arts. 5º, 7º, 11 e 12',
   [('LEI-NS2', '5', 'consiste na orientação, reorganização e fiscalização dos órgãos e serviços judiciários de primeira instância'),
    ('LEI-NS2', '5', 'pelo Corregedor Geral da Justiça e, nos limites de suas atribuições, pelos Juízes de Primeiro Grau'),
    ('LEI-NS2', '7', 'com aprovação do Conselho Superior da Magistratura'), ('LEI-NS2', '7', 'prevalecerão as designações do ano anterior'),
    ('LEI-NS2', '11', 'sem prejuízo de requisição de auxílio externo ou de requisição de força policial'),
    ('LEI-NS2', '12', 'serão submetidos ao Juiz Corregedor Permanente para visto')],
   ['funcao correcional', 'corregedor permanente', 'corregedoria permanente', 'designacoes do ano anterior'])

# ---------------- 165ª leva (25/12/2026, rodada 136 de 200): NSCGJ, Cap. III, sistema informatizado ----------------
N3 = 'Normas da Corregedoria, Tomo I, Cap. III, Seções I, II, V, VI e VII'
bz('ns-sistema-senha', 'Legislação Interna do TJSP', N3, 'Sistema informatizado: senha, acesso e o que se registra', 'SAJ/PG OBRIGATÓRIO, OUTROS PROGRAMAS EXCLUÍDOS · NÍVEIS DE ACESSO: CGJ COM A STI · VEDADO CEDER A SENHA · ESCRIVÃO AVISA A STI QUANDO O QUADRO MUDA · DADO ALTERADO FICA GUARDADO E LIGADO AO USUÁRIO',
   [['SAJ', 'Iniciado o SAJ/PG, obrigatório, excluem-se os outros programas'],
    ['NIV', 'Níveis de acesso e senha: expediente da Corregedoria Geral com a Secretaria de Tecnologia da Informação'],
    ['SEN', 'Vedado ceder a senha ou deixar outro, funcionário ou não, usá-la'],
    ['STI', 'O escrivão comunica prontamente à STI mudanças no quadro, para revogar ou credenciar'],
    ['LOG', 'Dado alterado, retificado ou excluído é conservado e vinculado ao usuário que operou'],
    ['MEM', 'Inserção de dados completa: o sistema é a memória permanente do processo']],
   'No sistema, tudo deixa rastro: a alteração fica guardada com o nome de quem fez.',
   '“O funcionário pode emprestar a senha a um colega da própria unidade” = ERRADO: vedado ceder a senha a qualquer pessoa.', 'NSCGJ, Tomo I, arts. 48 a 50 e 53',
   [('LEI-NS3A', '48', 'serão excluídos todos os programas eventualmente em uso'),
    ('LEI-NS3A', '49', 'pela Corregedoria Geral da Justiça, com a participação da Secretaria de Tecnologia da Informação'),
    ('LEI-NS3A', '49', 'É vedado ao funcionário credenciado ceder a respectiva senha'),
    ('LEI-NS3A', '49', 'comunicarão prontamente à STI as alterações no quadro funcional'),
    ('LEI-NS3A', '50', 'Os dados retificados, alterados ou excluídos serão conservados pelo sistema'),
    ('LEI-NS3A', '53', 'formando banco de dados que servirá de memória permanente')],
   ['saj/pg', 'ceder a senha', 'niveis de acesso', 'credenciamento', 'memoria permanente'])

# ---------------- 166ª leva (25/12/2026, rodada 137 de 200): NSCGJ, Cap. III, juntada, termos e conclusão ----------------
N3B = 'Normas da Corregedoria, Tomo I, Cap. III, Seções VIII (subseções I a III) a XIX'
bz('ns-juntada-termo', 'Legislação Interna do TJSP', N3B, 'Termo de juntada, cotas e conclusão ao juiz', 'VÁRIAS PEÇAS JUNTAS: UM TERMO SÓ COM A RELAÇÃO · VEDADO O TERMO NA PRÓPRIA PETIÇÃO OU NO VERSO · VEDADAS COTAS MARGINAIS, SUBLINHAR E OFENSAS · TERMO SEM DATA: VEDADO · CONCLUSÃO DIÁRIA, SEM LIMITE DE NÚMERO',
   [['UM', 'Duas ou mais peças juntadas na mesma ocasião: um único termo de juntada com a relação'],
    ['VER', 'Vedado lançar o termo na própria petição ou no verso de documentos'],
    ['COT', 'Vedadas cotas marginais ou interlineares, sublinhar e expressões injuriosas; o servidor comunica o juiz'],
    ['DAT', 'Vedados termos de conclusão ou vista sem data'],
    ['CON', 'Conclusão ao juiz diariamente, sem limitação de número'],
    ['REC', 'Juiz se recusou a assinar a carga: consigna-se no assentamento'],
    ['OBJ', 'Objeto que não cabe nos autos: o escrivão confere, arrola e guarda até o fim da demanda']],
   'Juntou várias peças de uma vez: um termo só.',
   '“A conclusão dos autos ao juiz é limitada a um número diário” = ERRADO: diária e sem limitação de número.', 'NSCGJ, Tomo I, arts. 93, 95, 96 e 98',
   [('LEI-NS3B', '93', 'será confeccionado um único termo de juntada com a relação das peças'),
    ('LEI-NS3B', '93', 'É vedado o lançamento do termo de juntada na própria petição'),
    ('LEI-NS3B', '95', 'é vedado o lançamento de termos no verso de petições'),
    ('LEI-NS3B', '96', 'São vedados o lançamento de cotas marginais ou interlineares nos autos'),
    ('LEI-NS3B', '98', 'termos de conclusão ou de vista sem data'), ('LEI-NS3B', '98', 'será efetuada diariamente, sem limitação de número'),
    ('LEI-NS3B', '98', 'Se o juiz se recusar a assinar'), ('LEI-NS3B', '93', 'mantendo-os sob sua guarda e responsabilidade até encerramento da demanda')],
   ['termo de juntada', 'cotas marginais', 'interlineares', 'conclusao ao juiz', 'termo de conclusao'])

# ---------------- 167ª leva (25/12/2026, rodada 138 de 200): NSCGJ, Cap. III, precatória e intimação ----------------
N3B = 'Normas da Corregedoria, Tomo I, Cap. III, Seções VIII (subseções I a III) a XIX'
bz('ns-precatoria', 'Legislação Interna do TJSP', N3B, 'Carta precatória no cartório e intimação', '3 VIAS, UMA É CONTRAFÉ · TAXA COMPROVADA ATÉ A DISTRIBUIÇÃO · NÃO É AUTUADA · SERVE DE MANDADO · ENDEREÇO DE OUTRA JURISDIÇÃO: REMETE E AVISA (CARÁTER ITINERANTE) · VOLTA: JUNTA SÓ O ESSENCIAL · INFORMAÇÃO POR TELEFONE: VEDADA',
   [['3V', 'Confeccionada em 3 vias, uma serve de contrafé'], ['TAX', 'Taxa judiciária comprovada até a distribuição, com a 1ª via original'],
    ['AUT', 'Não é autuada e, quando possível, serve como mandado'],
    ['ITI', 'Endereço em outra jurisdição: o deprecado encaminha ao juízo competente e avisa o deprecante'],
    ['DEV', 'Mal instruída e não regularizada no prazo: devolvida sem cumprimento'],
    ['ESS', 'Cumprida: juntam-se só as peças essenciais, como certidões do oficial e termos'],
    ['TEL', 'Intimação pelo DJE sempre que possível; vedado ao servidor informar atos por telefone']],
   'O servidor fala com o outro cartório por telefone, mas não informa atos do processo ao público por telefone.',
   '“A carta precatória é autuada no juízo deprecado como processo novo” = ERRADO: não é autuada.', 'NSCGJ, Tomo I, arts. 122 a 126, 129 e 132',
   [('LEI-NS3B', '122', 'será confeccionada em 3 (três) vias, servindo, uma delas, de contrafé'),
    ('LEI-NS3B', '122', 'deverá ser demonstrado até o momento da distribuição'),
    ('LEI-NS3B', '123', 'deverá o juízo deprecado encaminhá-la ao juízo competente, comunicando tal fato ao juízo deprecante'),
    ('LEI-NS3B', '124', 'quando não devidamente instruída e não houver regularização no prazo determinado'),
    ('LEI-NS3B', '125', 'As cartas precatórias não serão autuadas'), ('LEI-NS3B', '126', 'servirão como mandado'),
    ('LEI-NS3B', '129', 'apenas as peças essenciais'), ('LEI-NS3B', '132', 'É vedado ao servidor dos ofícios de justiça prestar informações por telefone')],
   ['carta precatoria', 'juizo deprecado', 'contrafe', 'tres vias', 'informacoes por telefone'])

# ---------------- 168ª leva (25/12/2026, rodada 139 de 200): NSCGJ, Cap. III, desentranhamento ----------------
N3B = 'Normas da Corregedoria, Tomo I, Cap. III, Seções VIII (subseções I a III) a XIX'
bz('ns-desentranha', 'Legislação Interna do TJSP', N3B, 'Desentranhamento e desarquivamento', 'A PEDIDO OU DE OFÍCIO PELO JUIZ, PODENDO FICAR CÓPIA · SEM CÓPIA: INTEMPESTIVA, ESTRANHA AOS AUTOS OU QUE NÃO SERVIU DE BASE · RETIRAR EM 5 DIAS · DESARQUIVAR: TAXA; SEM GUIA, 5 DIAS PARA RECOLHER',
   [['QUE', 'Requerido pelo interessado ou determinado de ofício pelo juiz, facultada a cópia simples'],
    ['SEM', 'Sem cópia: manifestação intempestiva, documento estranho aos autos ou que não serviu de base a decisão'],
    ['5D', 'O ofício certifica, guarda e intima o interessado a retirar em 5 dias, se o juiz não marcar outro'],
    ['NUM', 'Dispensada a certificação do número do processo nas peças desentranhadas, salvo ordem do juiz e títulos de crédito'],
    ['TAX', 'Desarquivamento: com comprovante da taxa; sem guia, o advogado tem 5 dias para recolher']],
   'Desentranhamento e desarquivamento sem guia: os dois prazos são de 5 dias.',
   '“Só o juiz pode pedir o desentranhamento” = ERRADO: o interessado requer ou o juiz determina de ofício.', 'NSCGJ, Tomo I, arts. 170 a 173 e 188',
   [('LEI-NS3B', '170', 'facultada a substituição por cópia simples'), ('LEI-NS3B', '170', 'poderá ser requerido pelo interessado ou determinado de ofício pelo juiz'),
    ('LEI-NS3B', '171', 'manifestação intempestiva do peticionário'), ('LEI-NS3B', '171', 'documentação evidentemente estranha aos autos'),
    ('LEI-NS3B', '172', 'intimar o interessado a retirar a documentação no prazo de 5 (cinco) dias'),
    ('LEI-NS3B', '173', 'fica dispensada a certificação do número do processo'),
    ('LEI-NS3B', '188', 'será intimado a recolher as respectivas custas, no prazo de 5 (cinco) dias')],
   ['desentranhamento', 'desentranhados', 'desarquivamento', 'copia simples'])

# ---------------- 169ª leva (25/12/2026, rodada 140 de 200): Regimento Interno, Pleno, Mesa e vaga ----------------
RI = 'Regimento Interno do TJSP'
bz('ri-pleno-mesa', 'Legislação Interna do TJSP', RI, 'Pleno: convocação, Mesa e cargo vago na cúpula', 'PLENO CONVOCADO PELO PRESIDENTE POR EDITAL (OMISSO: VICE) · MESA: PRESIDENTE, VICE, CORREGEDOR + 1 OU 2 DOS MAIS MODERNOS · QUESTÃO DE ORDEM: PRESIDENTE, OUVIDOS VICE E CORREGEDOR · VAGA NA CÚPULA: ELEIÇÃO PARA O RESTO, SALVO MENOS DE 6 MESES · VOTO SECRETO',
   [['CON', 'Pleno: convocado pelo Presidente, com edital no órgão oficial; na omissão, pelo Vice-Presidente'],
    ['MES', 'Mesa: Presidente, Vice, Corregedor Geral e 1 ou 2 desembargadores entre os mais modernos, que secretariam'],
    ['ORD', 'Questão de ordem: o Presidente resolve na hora, ouvidos o Vice e o Corregedor'],
    ['VAG', 'Cargo de direção vago no mandato: eleição para o período restante'],
    ['6M', 'Restando menos de 6 meses: não há eleição, há substituição regimental'],
    ['SEC', 'Votação secreta e, de preferência, eletrônica']],
   'Os mais modernos secretariam a Mesa; o mais antigo senta à direita do presidente da sessão.',
   '“Vagando o cargo de Presidente a 4 meses do fim do mandato, faz-se nova eleição” = ERRADO: menos de 6 meses, há substituição.', 'Regimento Interno do TJSP, arts. 3º, 5º a 7º, 21 e 22',
   [('LEI-RI', '5', 'será convocado, previamente, pelo Presidente do Tribunal, que fará publicar edital no órgão oficial'),
    ('LEI-RI', '6', 'por um ou dois desembargadores dentre os mais modernos presentes'),
    ('LEI-RI', '7', 'ouvidos o Vice-Presidente e o Corregedor Geral da Justiça'),
    ('LEI-RI', '21', 'será convocada eleição para o período restante'), ('LEI-RI', '21', 'Não haverá eleição se restar menos de seis meses de mandato'),
    ('LEI-RI', '22', 'A votação será secreta e, preferencialmente, por meio eletrônico'),
    ('LEI-RI', '3', 'o desembargador mais antigo, segundo lista geral, ocupará, na bancada, a primeira cadeira à direita')],
   ['tribunal pleno', 'questoes de ordem', 'mais modernos', 'periodo restante', 'votacao secreta'])

# ---------------- 170ª leva (25/12/2026, rodada 166 de 200): JECrim, atos e nova tentativa de acordo ----------------
JCR = 'Lei 9.099/1995, arts. 60 a 83, 88 e 89 — Juizado Especial Criminal'
bz('jecrim-atos', 'Direito Processual Penal', JCR, 'JECrim: ato à noite, faltou alguém e acordo na AIJ', 'ATOS PÚBLICOS, À NOITE E EM QUALQUER DIA (CONFORME A ORGANIZAÇÃO JUDICIÁRIA) · FALTOU NA PRELIMINAR: A SECRETARIA INTIMA · SEM CONCILIAÇÃO ANTES: TENTA DE NOVO NA AIJ',
   [['NOI', 'Atos públicos, que podem ser em horário noturno e em qualquer dia da semana, conforme a organização judiciária'],
    ['INT', 'Faltou algum envolvido: a Secretaria intima, e também o responsável civil se for o caso'],
    ['AIJ', 'Não houve conciliação nem proposta do MP na fase preliminar: tentam-se na própria audiência de instrução']],
   'No JECrim, a chance de acordo não se perde: o que não houve na preliminar acontece no começo da AIJ.',
   '“No JECrim os atos só podem ser praticados em dias úteis, no horário do expediente” = ERRADO: noite e qualquer dia, conforme a organização judiciária.', 'Lei 9.099/1995, arts. 64, 71 e 79',
   [('LEI-9099', '64', 'poderão realizar-se em horário noturno e em qualquer dia da semana'),
    ('LEI-9099', '71', 'a Secretaria providenciará sua intimação e, se for o caso, a do responsável civil'),
    ('LEI-9099', '79', 'se na fase preliminar não tiver havido possibilidade de tentativa de conciliação')],
   ['horario noturno', 'qualquer dia da semana', 'responsavel civil', 'fase preliminar'])

# ---------------- 171ª leva (25/12/2026, rodada 167 de 200): Juizado Cível, quem pode propor ----------------
JEC = 'Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível'
bz('je-autor', 'Direito Processual Civil', JEC, 'Quem pode ser autor no Juizado Cível', 'PESSOA FÍSICA CAPAZ (NÃO O CESSIONÁRIO DE PJ) · MEI, ME E EPP · OSCIP · SOCIEDADE DE CRÉDITO AO MICROEMPREENDEDOR · MAIOR DE 18 SEM ASSISTÊNCIA · MP SÓ NOS CASOS DA LEI',
   [['PF', 'Pessoas físicas capazes, excluídos os cessionários de direito de pessoas jurídicas'],
    ['ME', 'Microempreendedores individuais, microempresas e empresas de pequeno porte'],
    ['OSC', 'Organização da Sociedade Civil de Interesse Público (OSCIP)'], ['SCM', 'Sociedades de crédito ao microempreendedor'],
    ['18', 'O maior de 18 anos pode ser autor sem assistência, inclusive para conciliar'],
    ['MP', 'O Ministério Público intervém só nos casos previstos em lei']],
   'Ser parte e ser autor são listas diferentes: o art. 8º diz quem nunca é parte e, no § 1º, quem pode propor.',
   '“Pessoa jurídica de médio porte pode propor ação no Juizado Cível” = ERRADO: só MEI, ME, EPP, OSCIP e a sociedade de crédito ao microempreendedor.', 'Lei 9.099/1995, arts. 8º, § 1º e § 2º, e 11',
   [('LEI-9099', '8', 'as pessoas físicas capazes, excluídos os cessionários de direito de pessoas jurídicas'),
    ('LEI-9099', '8', 'microempreendedores individuais, microempresas e empresas de pequeno porte'),
    ('LEI-9099', '8', 'Organização da Sociedade Civil de Interesse Público'), ('LEI-9099', '8', 'as sociedades de crédito ao microempreendedor'),
    ('LEI-9099', '8', 'O maior de dezoito anos poderá ser autor, independentemente de assistência'),
    ('LEI-9099', '11', 'O Ministério Público intervirá nos casos previstos em lei')],
   ['quem pode propor', 'microempresa', 'empresa de pequeno porte', 'oscip', 'cessionarios'])

# ---------------- 172ª leva (25/12/2026, rodada 168 de 200): Português, relações entre ideias ----------------
REI = 'Relações entre ideias e recursos de coesão'
bz('pt-relacoes', 'Língua Portuguesa', REI, 'Que relação o conectivo cria', 'CAUSA · CONCLUSÃO · CONDIÇÃO · FINALIDADE · PROPORÇÃO · CONFORMIDADE · TEMPO',
   [['CAU', 'Causa: porque, já que, visto que, uma vez que'], ['CON', 'Conclusão: portanto, logo, por isso, por conseguinte'],
    ['CND', 'Condição: se, caso, contanto que'], ['FIN', 'Finalidade: para que, a fim de que'],
    ['PRO', 'Proporção: à medida que, à proporção que, quanto mais… mais'], ['CNF', 'Conformidade: conforme, segundo, consoante'],
    ['TEM', 'Tempo: quando, assim que, logo que, enquanto']],
   'Na troca de conectivo, nomeie a relação primeiro e só aceite outro da mesma família.',
   '“À medida que” (proporção) trocado por “na medida em que” (causa) ou “uma vez que” por “desde que” sem conferir o sentido = pegadinha.', PCJ,
   (), ['relacao de sentido', 'valor semantico do conectivo', 'relacao entre as oracoes', 'conjuncao causal', 'conjuncao final', 'conjuncao proporcional', 'conformativa'])

# ---------------- 173ª leva (25/12/2026, rodada 169 de 200): Windows, janelas ----------------
WIN = 'Windows 10 ou superior: pastas, arquivos, atalhos, área de transferência'
bz('if-janelas', 'Informática', WIN, 'Alternar e organizar janelas no Windows', 'ALT+TAB ALTERNA · WIN+TAB VISÃO DE TAREFAS · WIN+SETA ENCAIXA · WIN+M MINIMIZA TUDO · WIN+I CONFIGURAÇÕES · CTRL+SHIFT+ESC GERENCIADOR',
   [['ALT', 'Alt + Tab: alterna entre as janelas abertas'], ['TAB', 'Win + Tab: Visão de Tarefas (janelas e áreas de trabalho virtuais)'],
    ['SET', 'Win + seta: encaixa a janela de um lado da tela ou maximiza'], ['M', 'Win + M: minimiza todas as janelas'],
    ['I', 'Win + I: abre as Configurações'], ['ESC', 'Ctrl + Shift + Esc: Gerenciador de Tarefas direto'], ['F4', 'Alt + F4: fecha a janela ativa']],
   'Com Alt você troca de janela; com Win você organiza a tela.',
   '“Win + Tab alterna direto entre as janelas, igual ao Alt + Tab” = ERRADO: abre a Visão de Tarefas.', 'Windows (Microsoft)',
   (), ['alt + tab', 'win + tab', 'visao de tarefas', 'gerenciador de tarefas', 'alt + f4', 'minimizar todas'])

# ---------------- 174ª leva (25/12/2026, rodada 170 de 200): Word em português, pincel e localizar ----------------
WFO = 'Word: formatação, parágrafos, colunas, marcadores e numeração'
bz('if-word-pincel', 'Informática', WFO, 'Word em português: pincel, localizar e selecionar', 'CTRL+SHIFT+C COPIA FORMATO · CTRL+SHIFT+V COLA FORMATO · CTRL+L LOCALIZA · CTRL+U SUBSTITUI · CTRL+T SELECIONA TUDO · CTRL+B SALVA',
   [['C/V', 'Ctrl+Shift+C copia a formatação e Ctrl+Shift+V a aplica (o mesmo que o Pincel de Formatação)'],
    ['L', 'Ctrl+L: Localizar'], ['U', 'Ctrl+U: Substituir'], ['T', 'Ctrl+T: selecionar tudo'], ['B', 'Ctrl+B: salvar']],
   'No Word em português: L de Localizar, U de sUbstituir, T de Tudo; para salvar é Ctrl+B, porque Ctrl+S sublinha.',
   '“Ctrl+L sublinha” ou “Ctrl+T abre uma tabela” no Word em português = ERRADO.', 'Word (Microsoft)',
   (), ['pincel de formatacao', 'localizar e substituir', 'selecionar tudo', 'copiar formatacao'])

# ---------------- 175ª leva (25/12/2026, rodada 171 de 200): CF, sindicato e participação ----------------
CSO = 'CF, arts. 6º a 11 — direitos sociais'
bz('cf-sindical2', 'Direito Constitucional', CSO, 'Sindicato: o que mais cai nos arts. 8º a 10', 'SINDICATO DEFENDE A CATEGORIA EM JUÍZO OU FORA · ASSEMBLEIA FIXA A CONTRIBUIÇÃO CONFEDERATIVA · NEGOCIAÇÃO COLETIVA COM SINDICATO É OBRIGATÓRIA · APOSENTADO VOTA E É VOTADO · GREVE: LEI DEFINE O ESSENCIAL',
   [['DEF', 'Ao sindicato cabe a defesa dos interesses coletivos ou individuais da categoria, inclusive em questões judiciais'],
    ['ASS', 'A assembleia geral fixa a contribuição confederativa, descontada em folha, além da prevista em lei'],
    ['NEG', 'É obrigatória a participação dos sindicatos nas negociações coletivas'],
    ['APO', 'O aposentado filiado vota e pode ser votado'],
    ['ESS', 'Greve: a lei define os serviços essenciais e o atendimento das necessidades inadiáveis; abusos sujeitam às penas da lei'],
    ['COL', 'Trabalhadores e empregadores participam dos colegiados de órgãos públicos que tratem de seus interesses']],
   'A CF garante a greve; o que a lei faz é definir o essencial e punir o abuso, não autorizar a greve.',
   '“A participação do sindicato nas negociações coletivas é facultativa” = ERRADO: é obrigatória.', 'CF, arts. 8º, III, IV, VI e VII, 9º, §§ 1º e 2º, e 10',
   [('LEI-CF', '8', 'ao sindicato cabe a defesa dos direitos e interesses coletivos ou individuais da categoria'),
    ('LEI-CF', '8', 'a assembléia geral fixará a contribuição'), ('LEI-CF', '8', 'é obrigatória a participação dos sindicatos nas negociações coletivas de trabalho'),
    ('LEI-CF', '8', 'o aposentado filiado tem direito a votar e ser votado'),
    ('LEI-CF', '9', 'A lei definirá os serviços ou atividades essenciais'), ('LEI-CF', '9', 'Os abusos cometidos sujeitam os responsáveis às penas da lei'),
    ('LEI-CF', '10', 'nos colegiados dos órgãos públicos')],
   ['negociacoes coletivas', 'contribuicao confederativa', 'aposentado filiado', 'servicos essenciais', 'colegiados dos orgaos publicos'])

# ---------------- 176ª leva (25/12/2026, rodada 172 de 200): CF, art. 37, licitação e fisco ----------------
CAP = 'CF, arts. 37 e 38 — administração pública'
bz('cf-37-licita', 'Direito Constitucional', CAP, 'Art. 37: licitação, fisco, usuário e contrato de metas', 'LICITAÇÃO É A REGRA (RESSALVADOS OS CASOS DA LEI) · SÓ EXIGÊNCIA TÉCNICA E ECONÔMICA INDISPENSÁVEL · FISCO TEM PRECEDÊNCIA E RECURSOS PRIORITÁRIOS · LEI REGULA A PARTICIPAÇÃO DO USUÁRIO · AUTONOMIA AMPLIADA POR CONTRATO DE METAS',
   [['LIC', 'Obras, serviços, compras e alienações: licitação com igualdade entre os concorrentes, ressalvados os casos da lei'],
    ['EXI', 'Só se exige a qualificação técnica e econômica indispensável à garantia do cumprimento'],
    ['FAZ', 'Administração fazendária e seus fiscais têm precedência sobre os demais setores'],
    ['TRI', 'Administrações tributárias: atividades essenciais, recursos prioritários, atuação integrada e cadastros compartilhados'],
    ['USU', 'A lei disciplina a participação do usuário: reclamações, acesso a registros e representação contra abuso'],
    ['MET', 'Autonomia gerencial, orçamentária e financeira pode ser ampliada por contrato de metas de desempenho']],
   'No art. 37, XXI a licitação é a regra e a contratação direta é a exceção prevista em lei.',
   '“A CF dispensa a licitação para compras da administração indireta” = ERRADO: a regra vale para toda a administração, salvo os casos da lei.', 'CF, art. 37, XVIII, XXI, XXII e §§ 3º e 8º',
   [('LEI-CF', '37', 'serão contratados mediante processo de licitação pública que assegure igualdade de condições a todos os concorrentes'),
    ('LEI-CF', '37', 'o qual somente permitirá as exigências de qualificação técnica e econômica indispensáveis à garantia do cumprimento das obrigações'),
    ('LEI-CF', '37', 'terão, dentro de suas áreas de competência e jurisdição, precedência sobre os demais setores administrativos'),
    ('LEI-CF', '37', 'terão recursos prioritários para a realização de suas atividades'),
    ('LEI-CF', '37', 'A lei disciplinará as formas de participação do usuário'),
    ('LEI-CF', '37', 'que tenha por objeto a fixação de metas de desempenho')],
   ['licitacao', 'qualificacao tecnica e economica', 'administracao fazendaria', 'participacao do usuario', 'metas de desempenho'])

# ---------------- 177ª leva (25/12/2026, rodada 173 de 200): CF, art. 5º, pena e preso ----------------
bz('cf-pena-pessoa', 'Direito Constitucional', 'CF, art. 5º — direitos e deveres individuais e coletivos', 'Pena: legalidade, pessoa do condenado e as penas admitidas', 'SEM LEI ANTERIOR, NÃO HÁ CRIME NEM PENA · A PENA NÃO PASSA DO CONDENADO; REPARAR O DANO E O PERDIMENTO VÃO AOS SUCESSORES ATÉ O PATRIMÔNIO RECEBIDO · PENAS: LIBERDADE, BENS, MULTA, PRESTAÇÃO SOCIAL, DIREITOS',
   [['LEG', 'Não há crime sem lei anterior que o defina, nem pena sem prévia cominação legal'],
    ['PES', 'Nenhuma pena passa da pessoa do condenado'],
    ['SUC', 'Reparar o dano e o perdimento de bens alcançam os sucessores, até o valor do patrimônio transferido'],
    ['PEN', 'Penas admitidas, entre outras: privação ou restrição da liberdade, perda de bens, multa, prestação social alternativa, suspensão ou interdição de direitos']],
   'O que passa aos herdeiros é a dívida de reparar e o perdimento, nunca a pena, e só até o valor da herança.',
   '“A multa penal é cobrada dos herdeiros do condenado” = ERRADO: a pena não passa da pessoa; só a reparação do dano e o perdimento, até o patrimônio transferido.', 'CF, art. 5º, XXXIX, XLV e XLVI',
   [('LEI-CF', '5', 'não há crime sem lei anterior que o defina, nem pena sem prévia cominação legal'),
    ('LEI-CF', '5', 'nenhuma pena passará da pessoa do condenado'), ('LEI-CF', '5', 'até o limite do valor do patrimônio transferido'),
    ('LEI-CF', '5', 'prestação social alternativa'), ('LEI-CF', '5', 'suspensão ou interdição de direitos')],
   ['pessoa do condenado', 'intranscendencia', 'perdimento de bens', 'previa cominacao legal', 'individualizacao da pena'])
bz('cf-preso-direitos', 'Direito Constitucional', 'CF, art. 5º — garantias processuais e remédios constitucionais', 'Direitos do preso: comunicação, identificação e relaxamento', 'PRISÃO E LOCAL COMUNICADOS NA HORA AO JUIZ E À FAMÍLIA (OU A QUEM ELE INDICAR) · DIREITO DE SABER QUEM PRENDEU E QUEM INTERROGOU · PRISÃO ILEGAL: O JUIZ RELAXA NA HORA · CABENDO LIBERDADE PROVISÓRIA, NINGUÉM FICA PRESO',
   [['COM', 'A prisão e o local são comunicados imediatamente ao juiz competente e à família ou pessoa indicada'],
    ['IDE', 'Direito à identificação dos responsáveis pela prisão ou pelo interrogatório policial'],
    ['REL', 'Prisão ilegal: imediatamente relaxada pela autoridade judiciária'],
    ['LIB', 'Ninguém é levado ou mantido preso quando a lei admite liberdade provisória, com ou sem fiança']],
   'Prisão ilegal se relaxa; prisão legal pode virar liberdade provisória: não troque as palavras.',
   '“A prisão ilegal será imediatamente relaxada pelo delegado” = ERRADO: pela autoridade judiciária.', 'CF, art. 5º, LXII, LXIV, LXV e LXVI',
   [('LEI-CF', '5', 'serão comunicados imediatamente ao juiz competente e à família do preso ou à pessoa por ele indicada'),
    ('LEI-CF', '5', 'o preso tem direito à identificação dos responsáveis por sua prisão'),
    ('LEI-CF', '5', 'a prisão ilegal será imediatamente relaxada pela autoridade judiciária'),
    ('LEI-CF', '5', 'quando a lei admitir a liberdade provisória, com ou sem fiança')],
   ['relaxada', 'relaxamento', 'liberdade provisoria', 'familia do preso', 'identificacao dos responsaveis'])

# ---------------- 178ª leva (25/12/2026, rodada 174 de 200): CF, art. 5º, cumprimento da pena e ação privada subsidiária ----------------
bz('cf-presos-ident', 'Direito Constitucional', 'CF, art. 5º — garantias processuais e remédios constitucionais', 'Presos, identificação criminal e ação privada subsidiária', 'ESTABELECIMENTO POR DELITO, IDADE E SEXO · INTEGRIDADE FÍSICA E MORAL · PRESIDIÁRIA FICA COM O FILHO NA AMAMENTAÇÃO · CIVILMENTE IDENTIFICADO NÃO É IDENTIFICADO CRIMINALMENTE, SALVO LEI · MP PERDEU O PRAZO: CABE AÇÃO PRIVADA',
   [['EST', 'Pena em estabelecimentos distintos, conforme a natureza do delito, a idade e o sexo'],
    ['INT', 'Respeito à integridade física e moral do preso'], ['AMA', 'Presidiárias podem ficar com os filhos durante a amamentação'],
    ['IDE', 'Civilmente identificado não passa por identificação criminal, salvo nas hipóteses da lei'],
    ['SUB', 'Ação pública não proposta no prazo legal: admite-se a ação privada (subsidiária)']],
   'A ação privada subsidiária nasce da inércia: a ação pública não foi proposta no prazo legal.',
   '“O civilmente identificado nunca será submetido a identificação criminal” = ERRADO: salvo nas hipóteses previstas em lei.', 'CF, art. 5º, XLVIII a L, LVIII e LIX',
   [('LEI-CF', '5', 'de acordo com a natureza do delito, a idade e o sexo do apenado'), ('LEI-CF', '5', 'é assegurado aos presos o respeito à integridade física e moral'),
    ('LEI-CF', '5', 'permanecer com seus filhos durante o período de amamentação'),
    ('LEI-CF', '5', 'o civilmente identificado não será submetido a identificação criminal, salvo nas hipóteses previstas em lei'),
    ('LEI-CF', '5', 'será admitida ação privada nos crimes de ação pública, se esta não for intentada no prazo legal')],
   ['identificacao criminal', 'civilmente identificado', 'acao privada subsidiaria', 'amamentacao', 'estabelecimentos distintos'])

# ---------------- 179ª leva (25/12/2026, rodada 175 de 200): CF, art. 5º, primeiros incisos e propriedade ----------------
bz('cf-5-inicio', 'Direito Constitucional', 'CF, art. 5º — direitos e deveres individuais e coletivos', 'Art. 5º, I a X: as liberdades e o que é vedado', 'HOMEM E MULHER IGUAIS · SÓ A LEI OBRIGA · SEM TORTURA · PENSAMENTO LIVRE, ANONIMATO VEDADO · RESPOSTA PROPORCIONAL + INDENIZAÇÃO · CRENÇA INVIOLÁVEL · EXPRESSÃO SEM CENSURA OU LICENÇA · INTIMIDADE E IMAGEM INVIOLÁVEIS',
   [['IGU', 'Homens e mulheres são iguais em direitos e obrigações, nos termos da Constituição'],
    ['LEG', 'Ninguém é obrigado a fazer ou deixar de fazer algo senão em virtude de lei'],
    ['TOR', 'Ninguém será submetido a tortura nem a tratamento desumano ou degradante'],
    ['ANO', 'Livre a manifestação do pensamento, vedado o anonimato'],
    ['RES', 'Direito de resposta proporcional ao agravo, além de indenização por dano material, moral ou à imagem'],
    ['CRE', 'Liberdade de consciência e de crença inviolável, com livre exercício dos cultos'],
    ['CEN', 'Expressão intelectual, artística, científica e de comunicação sem censura ou licença'],
    ['INT', 'Intimidade, vida privada, honra e imagem invioláveis, com indenização pelo dano']],
   'O que a CF veda no inciso IV é o anonimato, não a crítica.',
   '“É livre a manifestação do pensamento, inclusive anônima” = ERRADO: vedado o anonimato.', 'CF, art. 5º, I a VI, IX e X',
   [('LEI-CF', '5', 'homens e mulheres são iguais em direitos e obrigações'), ('LEI-CF', '5', 'ninguém será obrigado a fazer ou deixar de fazer alguma coisa senão em virtude de lei'),
    ('LEI-CF', '5', 'ninguém será submetido a tortura nem a tratamento desumano ou degradante'), ('LEI-CF', '5', 'sendo vedado o anonimato'),
    ('LEI-CF', '5', 'é assegurado o direito de resposta, proporcional ao agravo'), ('LEI-CF', '5', 'é inviolável a liberdade de consciência e de crença'),
    ('LEI-CF', '5', 'independentemente de censura ou licença'), ('LEI-CF', '5', 'são invioláveis a intimidade, a vida privada, a honra e a imagem das pessoas')],
   ['anonimato', 'direito de resposta', 'tortura', 'liberdade de crenca', 'censura ou licenca', 'vida privada'])
bz('cf-propriedade', 'Direito Constitucional', 'CF, art. 5º — direitos e deveres individuais e coletivos', 'Propriedade, desapropriação e requisição', 'PROPRIEDADE GARANTIDA COM FUNÇÃO SOCIAL · DESAPROPRIAÇÃO: NECESSIDADE OU UTILIDADE PÚBLICA OU INTERESSE SOCIAL, INDENIZAÇÃO JUSTA, PRÉVIA E EM DINHEIRO · PERIGO PÚBLICO IMINENTE: USA E INDENIZA DEPOIS, SE HOUVER DANO',
   [['FUN', 'É garantido o direito de propriedade, que atenderá à sua função social'],
    ['DES', 'Desapropriação por necessidade ou utilidade pública ou interesse social: indenização justa, prévia e em dinheiro, ressalvados os casos da CF'],
    ['REQ', 'Iminente perigo público: a autoridade usa a propriedade particular; indenização ulterior, se houver dano'],
    ['LOC', 'Locomoção livre no território em tempo de paz, podendo entrar, ficar ou sair com os bens'],
    ['FON', 'Acesso à informação, resguardado o sigilo da fonte quando necessário ao exercício profissional']],
   'Na desapropriação a indenização vem antes; na requisição (perigo público) vem depois e só se houver dano.',
   '“Na requisição por iminente perigo público, a indenização é prévia e em dinheiro” = ERRADO: é ulterior e só se houver dano.', 'CF, art. 5º, XIV, XV e XXII a XXV',
   [('LEI-CF', '5', 'é garantido o direito de propriedade'), ('LEI-CF', '5', 'a propriedade atenderá a sua função social'),
    ('LEI-CF', '5', 'mediante justa e prévia indenização em dinheiro'), ('LEI-CF', '5', 'assegurada ao proprietário indenização ulterior, se houver dano'),
    ('LEI-CF', '5', 'é livre a locomoção no território nacional em tempo de paz'), ('LEI-CF', '5', 'resguardado o sigilo da fonte, quando necessário ao exercício profissional')],
   ['desapropriacao', 'funcao social', 'iminente perigo publico', 'requisicao', 'sigilo da fonte', 'locomocao'])

# ---------------- 180ª leva (25/12/2026, rodada 176 de 200): CF, ação popular, MS coletivo e §§ do art. 5º ----------------
bz('cf-acao-popular', 'Direito Constitucional', 'CF, art. 5º — garantias processuais e remédios constitucionais', 'Ação popular, MS coletivo e os parágrafos do art. 5º', 'AÇÃO POPULAR: QUALQUER CIDADÃO, SEM CUSTAS SALVO MÁ-FÉ · MS COLETIVO: PARTIDO COM REPRESENTAÇÃO NO CONGRESSO OU SINDICATO/ENTIDADE/ASSOCIAÇÃO COM 1 ANO · DIREITO FUNDAMENTAL TEM APLICAÇÃO IMEDIATA · TRATADO DE DH COM 3/5 EM 2 TURNOS = EMENDA',
   [['POP', 'Ação popular: qualquer cidadão, contra ato lesivo ao patrimônio público, à moralidade, ao meio ambiente e ao patrimônio histórico e cultural'],
    ['CUS', 'O autor popular fica isento de custas e sucumbência, salvo comprovada má-fé'],
    ['MSC', 'MS coletivo: partido com representação no Congresso; sindicato, entidade de classe ou associação em funcionamento há pelo menos 1 ano'],
    ['IME', 'Normas de direitos e garantias fundamentais têm aplicação imediata'],
    ['3/5', 'Tratado de direitos humanos aprovado em cada Casa, em 2 turnos, por 3/5: equivale a emenda constitucional'],
    ['TPI', 'O Brasil se submete ao Tribunal Penal Internacional a cuja criação aderiu']],
   'O prazo de 1 ano de funcionamento vale só para a associação no MS coletivo; o partido precisa só ter representação no Congresso.',
   '“Tratado de direitos humanos aprovado por maioria absoluta equivale a emenda” = ERRADO: 3/5, em dois turnos, em cada Casa.', 'CF, art. 5º, LXX, LXXIII e §§ 1º a 4º',
   [('LEI-CF', '5', 'qualquer cidadão é parte legítima para propor ação popular'), ('LEI-CF', '5', 'salvo comprovada má-fé, isento de custas judiciais e do ônus da sucumbência'),
    ('LEI-CF', '5', 'partido político com representação no Congresso Nacional'), ('LEI-CF', '5', 'em funcionamento há pelo menos um ano'),
    ('LEI-CF', '5', 'têm aplicação imediata'), ('LEI-CF', '5', 'em dois turnos, por três quintos dos votos dos respectivos membros, serão equivalentes às emendas constitucionais'),
    ('LEI-CF', '5', 'O Brasil se submete à jurisdição de Tribunal Penal Internacional')],
   ['acao popular', 'mandado de seguranca coletivo', 'aplicacao imediata', 'tres quintos', 'tribunal penal internacional', 'tratados de direitos humanos'])

# ---------------- 181ª leva (25/12/2026, rodada 177 de 200): CF, art. 39, conselho e vencimentos ----------------
bz('cf-39-conselho', 'Direito Constitucional', 'CF, arts. 39 a 41 — servidores públicos', 'Art. 39: conselho de pessoal e o que pesa no vencimento', 'CONSELHO DE POLÍTICA DE ADMINISTRAÇÃO E REMUNERAÇÃO EM CADA ENTE · VENCIMENTO PELA NATUREZA, RESPONSABILIDADE E COMPLEXIDADE, REQUISITOS E PECULIARIDADES · PREVIDÊNCIA DO SERVIDOR: CONTRIBUTIVA E SOLIDÁRIA',
   [['CON', 'União, Estados, DF e Municípios instituem conselho de política de administração e remuneração, com servidores designados pelos Poderes'],
    ['VEN', 'Vencimentos consideram a natureza, o grau de responsabilidade e a complexidade dos cargos de cada carreira'],
    ['REQ', 'Também os requisitos para a investidura e as peculiaridades dos cargos'],
    ['ADM', 'A lei pode exigir requisitos diferenciados de admissão quando a natureza do cargo exigir'],
    ['PRE', 'Regime próprio de previdência: contributivo e solidário (ente, ativos, aposentados e pensionistas)']],
   'O art. 39 pede critérios objetivos para pagar; não é a antiguidade nem a vontade do chefe que fixa o vencimento.',
   '“Os aposentados e pensionistas não contribuem para o regime próprio” = ERRADO: o regime é contributivo e solidário, com ativos, aposentados e pensionistas.', 'CF, arts. 39, caput, §§ 1º e 3º, e 40, caput',
   [('LEI-CF', '39', 'instituirão conselho de política de administração e remuneração de pessoal'),
    ('LEI-CF', '39', 'a natureza, o grau de responsabilidade e a complexidade dos cargos componentes de cada carreira'),
    ('LEI-CF', '39', 'os requisitos para a investidura'), ('LEI-CF', '39', 'podendo a lei estabelecer requisitos diferenciados de admissão'),
    ('LEI-CF', '40', 'terá caráter contributivo e solidário'), ('LEI-CF', '40', 'de servidores ativos, de aposentados e de pensionistas')],
   ['conselho de politica de administracao', 'grau de responsabilidade', 'contributivo e solidario', 'regime proprio de previdencia', 'requisitos diferenciados de admissao'])

# ---------------- 182ª leva (25/12/2026, rodada 178 de 200): CPP, jurados ----------------
bz('pp-jurado-dir', 'Direito Processual Penal', 'CPP, arts. 406 a 497 — procedimento do Júri', 'Jurado: quem é isento, o que ganha e a instalação', 'ISENTOS: AUTORIDADES, MAGISTRADOS, MP, DEFENSORIA, SERVIDORES DO JUDICIÁRIO, POLICIAIS, MILITARES DA ATIVA, MAIOR DE 70 QUE PEDIR · SERVIÇO PÚBLICO RELEVANTE · PREFERÊNCIA EM LICITAÇÃO E CONCURSO · SEM DESCONTO NO SALÁRIO · INSTALA COM 15',
   [['ISE', 'Isentos: Presidente, ministros, governadores, parlamentares, prefeitos, magistrados, MP, Defensoria'],
    ['SER', 'Também servidores do Judiciário, do MP e da Defensoria, policiais, militares da ativa e maiores de 70 que pedirem'],
    ['REL', 'Jurado efetivo presta serviço público relevante, com presunção de idoneidade moral'],
    ['PRE', 'Preferência, em igualdade de condições, em licitação, concurso, promoção e remoção voluntária'],
    ['SAL', 'Nenhum desconto no salário de quem comparece'],
    ['15', 'Com pelo menos 15 jurados presentes, o juiz instala a sessão; impedidos e suspeitos contam no número'],
    ['INC', 'Sorteados, não se comunicam nem opinam sobre o processo, sob pena de exclusão e multa']],
   'Servidor do Judiciário é isento do júri: o escrevente do TJ não precisa servir como jurado.',
   '“Os jurados impedidos não contam para os 15 necessários à instalação” = ERRADO: são computados.', 'CPP, arts. 437, 439 a 441, 463 e 466',
   [('LEI-CPP', '437', 'os servidores do Poder Judiciário, do Ministério Público e da Defensoria Pública'), ('LEI-CPP', '437', 'os militares em serviço ativo'),
    ('LEI-CPP', '437', 'os cidadãos maiores de 70 (setenta) anos que requeiram sua dispensa'),
    ('LEI-CPP', '439', 'constituirá serviço público relevante e estabelecerá presunção de idoneidade moral'),
    ('LEI-CPP', '440', 'preferência, em igualdade de condições, nas licitações públicas'), ('LEI-CPP', '441', 'Nenhum desconto será feito nos vencimentos'),
    ('LEI-CPP', '463', 'Comparecendo, pelo menos, 15 (quinze) jurados'), ('LEI-CPP', '463', 'serão computados para a constituição do número legal'),
    ('LEI-CPP', '466', 'não poderão comunicar-se entre si e com outrem')],
   ['isentos do servico do juri', 'servico publico relevante', 'quinze jurados', 'incomunicabilidade', 'presuncao de idoneidade'])

# ---------------- 183ª leva (25/12/2026, rodada 179 de 200): CPP, mandado e precatória de citação ----------------
bz('pp-mandado-req', 'Direito Processual Penal', 'CPP, arts. 351 a 372 — citações e intimações', 'O que o mandado e a precatória de citação indicam', 'MANDADO: JUIZ, QUERELANTE, RÉU (OU SINAIS), RESIDÊNCIA, FIM, JUÍZO/LUGAR/DIA/HORA, ESCRIVÃO E RUBRICA · PRECATÓRIA: DEPRECADO E DEPRECANTE, SEDES, FIM E COMPARECIMENTO · URGÊNCIA: TELEGRÁFICA COM FIRMA RECONHECIDA',
   [['JUI', 'O nome do juiz'], ['QUE', 'O nome do querelante, nas ações por queixa'], ['REU', 'O nome do réu ou, desconhecido, seus sinais característicos'],
    ['FIM', 'A residência do réu, se conhecida, e o fim da citação'], ['HOR', 'O juízo, o lugar, o dia e a hora do comparecimento'],
    ['ASS', 'Subscrição do escrivão e rubrica do juiz'],
    ['PRE', 'Precatória: juiz deprecado e deprecante, sedes, fim da citação e comparecimento; urgente, por via telegráfica com firma reconhecida'],
    ['DES', 'Cabe intimação por despacho na própria petição em que foi requerida']],
   'Réu sem nome também é citado: o mandado descreve os sinais característicos.',
   '“O mandado de citação é inválido se o réu não tiver nome conhecido” = ERRADO: indicam-se os sinais característicos.', 'CPP, arts. 352, 354, 356 e 371',
   [('LEI-CPP', '352', 'o nome do réu, ou, se for desconhecido, os seus sinais característicos'), ('LEI-CPP', '352', 'a subscrição do escrivão e a rubrica do juiz'),
    ('LEI-CPP', '352', 'o juízo e o lugar, o dia e a hora em que o réu deverá comparecer'),
    ('LEI-CPP', '354', 'o juiz deprecado e o juiz deprecante'), ('LEI-CPP', '356', 'poderá ser expedida por via telegráfica, depois de reconhecida a firma do juiz'),
    ('LEI-CPP', '371', 'Será admissível a intimação por despacho na petição em que for requerida')],
   ['mandado de citacao', 'sinais caracteristicos', 'juiz deprecado', 'via telegrafica', 'requisitos do mandado'])

# ---------------- 184ª leva (25/12/2026, rodada 180 de 200): CPP, HC — competência, petição e efeitos ----------------
bz('pp-hc-peticao', 'Direito Processual Penal', 'CPP, arts. 647 a 667 — habeas corpus', 'HC: competência, petição e o que a concessão faz', 'JUIZ PERDE A COMPETÊNCIA SE A COAÇÃO VEM DE JUIZ DE IGUAL OU SUPERIOR JURISDIÇÃO · PETIÇÃO: PACIENTE E COATOR, ESPÉCIE DE CONSTRANGIMENTO, ASSINATURA · HC NÃO PÕE FIM AO PROCESSO · NULIDADE: PROCESSO RENOVADO · PRESO APRESENTADO AO JUIZ',
   [['COM', 'Cessa a competência do juiz se a coação vem de autoridade judiciária de igual ou superior jurisdição'],
    ['PET', 'A petição traz o nome do paciente e do coator, a espécie de constrangimento (ou as razões do temor) e a assinatura'],
    ['ROG', 'Quem não sabe ou não pode escrever: alguém assina a seu rogo'],
    ['APR', 'O juiz pode mandar apresentar o paciente preso; desobediência gera mandado de prisão contra o detentor'],
    ['PRO', 'A concessão não impede nem encerra o processo, se ele não conflitar com os fundamentos do HC'],
    ['NUL', 'Concedido por nulidade: o processo é renovado'],
    ['FIA', 'Ilegalidade por não admitir fiança: o próprio juiz arbitra o valor']],
   'Juiz de 1º grau não julga HC contra ato de outro juiz de mesma instância: sobe para o tribunal.',
   '“A concessão do habeas corpus extingue o processo” = ERRADO: não obsta nem põe termo ao processo; se for por nulidade, ele é renovado.', 'CPP, arts. 650, § 1º, 651, 652, 654, § 1º, 656 e 660, § 3º',
   [('LEI-CPP', '650', 'A competência do juiz cessará sempre que a violência ou coação provier de autoridade judiciária de igual ou superior jurisdição'),
    ('LEI-CPP', '651', 'A concessão do habeas corpus não obstará, nem porá termo ao processo'), ('LEI-CPP', '652', 'este será renovado'),
    ('LEI-CPP', '654', 'a declaração da espécie de constrangimento'), ('LEI-CPP', '654', 'ou de alguém a seu rogo, quando não souber ou não puder escrever'),
    ('LEI-CPP', '656', 'será expedido mandado de prisão contra o detentor'), ('LEI-CPP', '660', 'o juiz arbitrará o valor desta')],
   ['peticao de habeas corpus', 'igual ou superior jurisdicao', 'a seu rogo', 'paciente', 'concessao do habeas corpus'])

# ---------------- 185ª leva (25/12/2026, rodada 181 de 200): CPP, procedimento sumário — debates ----------------
bz('pp-sumario-debate', 'Direito Processual Penal', 'CPP, arts. 531 a 538 e 541 a 548 — procedimento sumário e restauração de autos', 'Sumário: alegações orais e nada de adiar', 'ALEGAÇÕES ORAIS: 20 MIN + 10, ACUSAÇÃO DEPOIS DEFESA · VÁRIOS RÉUS: TEMPO INDIVIDUAL DA DEFESA · ASSISTENTE: 10 MIN, DEFESA GANHA IGUAL · NENHUM ATO ADIADO, SALVO PROVA IMPRESCINDÍVEL · TESTEMUNHA PRESENTE É OUVIDA',
   [['20', 'Alegações finais orais: 20 minutos, prorrogáveis por mais 10, primeiro a acusação e depois a defesa'],
    ['IND', 'Mais de um acusado: o tempo da defesa é individual para cada um'],
    ['ASS', 'Assistente do MP: 10 minutos depois do MP, e a defesa ganha o mesmo acréscimo'],
    ['ADI', 'Nenhum ato é adiado, salvo prova imprescindível; o juiz manda conduzir quem deve comparecer'],
    ['TES', 'A testemunha que comparece é ouvida, mesmo que a audiência seja suspensa']],
   'No sumário o juiz sentencia logo após os debates; adiar é exceção, só para prova imprescindível.',
   '“Ausente uma testemunha, a audiência do sumário é sempre adiada” = ERRADO: nenhum ato é adiado, salvo prova imprescindível, com condução coercitiva.', 'CPP, arts. 534 a 536',
   [('LEI-CPP', '534', 'pelo prazo de 20 (vinte) minutos, prorrogáveis por mais 10 (dez)'), ('LEI-CPP', '534', 'o tempo previsto para a defesa de cada um será individual'),
    ('LEI-CPP', '534', 'serão concedidos 10 (dez) minutos, prorrogando-se por igual período o tempo de manifestação da defesa'),
    ('LEI-CPP', '535', 'Nenhum ato será adiado, salvo quando imprescindível a prova faltante'),
    ('LEI-CPP', '536', 'independentemente da suspensão da audiência')],
   ['procedimento sumario', 'alegacoes finais orais', 'conducao coercitiva', 'prova faltante', 'nenhum ato sera adiado'])

# ---------------- 186ª leva (25/12/2026, rodada 182 de 200): Excel, classificar, filtrar, dados externos e macro ----------------
bz('if-excel-dados', 'Informática', 'Excel: gráficos, classificação, impressão, dados externos e macros', 'Excel: classificar, filtrar, importar e gravar macro', 'DADOS > CLASSIFICAR (VÁRIOS NÍVEIS) · CTRL+SHIFT+L LIGA O FILTRO · FILTRO ESCONDE LINHAS, NÃO APAGA · OBTER DADOS: TEXTO/CSV, WEB, BANCO · ALT+F8 MACROS · ALT+F11 EDITOR VBA',
   [['CLA', 'Classificar (guia Dados): por várias colunas ao mesmo tempo, cada uma um nível, crescente ou decrescente'],
    ['FIL', 'Ctrl + Shift + L liga ou desliga o filtro do cabeçalho'],
    ['ESC', 'Filtro só esconde as linhas que não batem; os dados continuam na planilha'],
    ['OBT', 'Obter Dados (guia Dados): importa de arquivo de texto ou CSV, da web e de bancos de dados'],
    ['A8', 'Alt + F8: lista as macros para executar'], ['A11', 'Alt + F11: abre o editor do VBA, onde a macro fica escrita'],
    ['ARE', 'Área de Impressão (Layout da Página): imprime só o intervalo escolhido']],
   'A macro gravada vira código VBA; para guardá-la na pasta, salve como .xlsm.',
   '“Aplicar filtro exclui as linhas que não atendem ao critério” = ERRADO: elas ficam só ocultas.', 'Excel (Microsoft 365)', [],
   ['classificar', 'filtro', 'autofiltro', 'obter dados', 'editor vba', 'area de impressao', 'gravar macro'])

# ---------------- 187ª leva (25/12/2026, rodada 183 de 200): Word, campos, numeração, índice e caixa de texto ----------------
bz('if-word-campos', 'Informática', 'Word: tabelas, quebras, numeração de páginas, legendas, índices, campos e caixas de texto', 'Word: campos, numeração de página, índice e caixa de texto', 'NÚMERO DE PÁGINA: INSERIR · CAMPO: CTRL+F9 CRIA, F9 ATUALIZA, ALT+F9 MOSTRA CÓDIGOS · SUMÁRIO NASCE DOS ESTILOS DE TÍTULO · ÍNDICE REMISSIVO: MARCAR ENTRADA · CAIXA DE TEXTO: INSERIR',
   [['NUM', 'Número de página: guia Inserir; vai no cabeçalho ou no rodapé e é um campo'],
    ['C9', 'Ctrl + F9 cria as chaves de um campo vazio'], ['F9', 'F9 atualiza o campo selecionado (sumário, data, número)'],
    ['A9', 'Alt + F9 alterna entre o resultado e os códigos de todos os campos'],
    ['SUM', 'Sumário automático (Referências) lê os estilos Título 1, Título 2…; mudou o texto, atualize'],
    ['IDX', 'Índice remissivo: marque as entradas e depois insira o índice, na guia Referências'],
    ['CXT', 'Caixa de Texto fica na guia Inserir']],
   'Sumário desatualizado não muda sozinho: clique nele e use Atualizar Sumário ou F9.',
   '“O sumário automático se atualiza sozinho a cada alteração” = ERRADO: é preciso atualizar o campo.', 'Word (Microsoft 365)', [],
   ['campo do word', 'codigos de campo', 'indice remissivo', 'caixa de texto', 'numero de pagina', 'atualizar sumario'])

# ---------------- 188ª leva (25/12/2026, rodada 184 de 200): CP, contraste 304 x 307 x 308 x 311-A ----------------
bz('cp-doc-contraste', 'Direito Penal', 'CP, arts. 307, 308 e 311-A — falsa identidade e fraudes em certames', 'Documento falso, identidade falsa, documento alheio ou sigilo?', 'PAPEL FALSO USADO = 304 · SÓ DISSE SER OUTRO = 307 · DOCUMENTO VERDADEIRO DE OUTRA PESSOA = 308 · CONTEÚDO SIGILOSO DE CERTAME = 311-A',
   [['304', 'Usou papel falsificado ou alterado (arts. 297 a 302): pena da própria falsificação'],
    ['307', 'Atribuiu a si ou a terceiro identidade falsa, sem documento falso, para vantagem ou dano: detenção de 3 meses a 1 ano, ou multa'],
    ['308', 'Usou como próprio documento verdadeiro de outra pessoa, ou cedeu o seu: detenção de 4 meses a 2 anos, e multa'],
    ['311', 'Usou ou divulgou conteúdo sigiloso de concurso, exame ou vestibular: reclusão de 1 a 4 anos, e multa']],
   'Pergunte o que existe de falso: o papel (304), só a palavra (307), o dono do papel (308) ou o segredo da prova (311-A).',
   '“Usar o RG verdadeiro do irmão como se fosse o próprio é uso de documento falso (art. 304)” = ERRADO: o documento é verdadeiro; é o art. 308.', 'CP, arts. 304, 307, 308 e 311-A',
   [('LEI-CP', '304', 'Fazer uso de qualquer dos papéis falsificados ou alterados, a que se referem os arts. 297 a 302'), ('LEI-CP', '304', 'a cominada à falsificação ou à alteração'),
    ('LEI-CP', '307', 'Atribuir-se ou atribuir a terceiro falsa identidade'), ('LEI-CP', '307', 'detenção, de três meses a um ano, ou multa'),
    ('LEI-CP', '308', 'Usar, como próprio, passaporte, título de eleitor, caderneta de reservista ou qualquer documento de identidade alheia'), ('LEI-CP', '308', 'detenção, de quatro meses a dois anos, e multa'),
    ('LEI-CP', '311-A', 'reclusão, de 1 (um) a 4 (quatro) anos, e multa')],
   ['documento de identidade alheia', 'uso de documento falso', 'falsa identidade', 'identidade alheia', 'documento verdadeiro'])

# ---------------- 189ª leva (25/12/2026, rodada 185 de 200): Raciocínio Lógico, verdade e mentira ----------------
bz('rl-mentira', 'Raciocínio Lógico', 'Relações arbitrárias: associação e ordenação de pessoas, lugares e eventos', 'Quem mente e quem fala a verdade', 'ACHE DUAS FALAS QUE SE CONTRADIZEM: UMA É VERDADE E A OUTRA É MENTIRA · SUPONHA UM CULPADO E CONTE AS VERDADES · DEU MAIS VERDADES QUE O ENUNCIADO PERMITE? TROQUE A HIPÓTESE',
   [['CON', 'Procure duas falas opostas (“foi Ana” x “não foi Ana”): exatamente uma delas é verdadeira'],
    ['HIP', 'Sem contradição clara, suponha cada suspeito como culpado, um de cada vez'],
    ['CON2', 'Para cada hipótese, conte quantas falas ficam verdadeiras'],
    ['BAT', 'Fica a hipótese que bate com o número de verdades que o enunciado deu'],
    ['TAB', 'Monte a tabela: suspeitos nas colunas, falas nas linhas, V ou F em cada casa']],
   'Testar hipóteses é mais rápido que tentar deduzir direto; com 4 suspeitos são no máximo 4 testes.',
   '“Se só um mente, basta achar a fala mais estranha” = ERRADO: conte as verdades em cada hipótese.', 'Raciocínio lógico (verdades e mentiras)', [],
   ['quem mente', 'fala a verdade', 'mentiroso', 'verdade e mentira', 'apenas um mente', 'culpado'])

# ---------------- 190ª leva (25/12/2026, rodada 186 de 200): Windows, nomes, extensões e atalhos de arquivo ----------------
bz('if-win-nomes', 'Informática', 'Windows 10 ou superior: pastas, arquivos, atalhos, área de transferência', 'Windows: nome de arquivo, extensão e atalho', 'PROIBIDOS NO NOME: \\ / : * ? " < > | · EXTENSÃO DIZ O TIPO (.DOCX, .PDF) · ATALHO É SÓ UM PONTEIRO (.LNK): APAGAR O ATALHO NÃO APAGA O ARQUIVO · ALT+ENTER: PROPRIEDADES',
   [['PRO', 'Nome de arquivo ou pasta não aceita \\ / : * ? " < > |'],
    ['EXT', 'A extensão, depois do último ponto, indica o tipo e o programa que abre o arquivo'],
    ['EXI', 'Explorador, menu Exibir: liga a exibição das extensões e dos itens ocultos'],
    ['LNK', 'Atalho tem seta no ícone e aponta para o original; apagar o atalho não apaga o arquivo'],
    ['ALT', 'Alt + Enter: abre as Propriedades do item selecionado'],
    ['CAM', 'Caminho: unidade, pastas e arquivo separados por \\ (C:\\Users\\Ana\\Documentos)']],
   'Excluir o atalho da área de trabalho deixa o programa e o arquivo intactos.',
   '“Apagar o atalho de um documento apaga o documento” = ERRADO: o atalho só aponta para ele.', 'Windows 10 e 11', [],
   ['extensao do arquivo', 'nome de arquivo', 'caracteres proibidos', 'atalho do windows', 'propriedades do arquivo', 'itens ocultos'])

# ---------------- 191ª leva (25/12/2026, rodada 188 de 200): Português, pressuposto e subentendido ----------------
bz('pt-pressuposto', 'Língua Portuguesa', 'Interpretação: informações literais e inferências', 'Pressuposto x subentendido', 'PRESSUPOSTO: ESTÁ MARCADO NA FRASE E NÃO DÁ PARA NEGAR (“PAROU DE FUMAR” → FUMAVA) · SUBENTENDIDO: INSINUAÇÃO QUE DEPENDE DO CONTEXTO E O FALANTE PODE NEGAR',
   [['PRE', 'Pressuposto: vem de uma palavra da frase (parou, ainda, de novo, também, voltou a)'],
    ['NEG', 'Negue a frase e o pressuposto continua: “não parou de fumar” ainda diz que fumava'],
    ['SUB', 'Subentendido: o ouvinte deduz pela situação (“está calor aqui” = abra a janela)'],
    ['FAL', 'Quem fala pode recusar o subentendido (“eu só comentei”), mas não o pressuposto'],
    ['BAN', 'A banca pergunta “o trecho pressupõe”: procure a palavra que carrega a informação']],
   'Ache o verbo ou advérbio que denuncia o antes: “voltou a”, “continua”, “ainda”, “deixou de”.',
   '“Em ‘Ana ainda trabalha no fórum’, nada se diz sobre o passado” = ERRADO: “ainda” pressupõe que ela já trabalhava lá.', 'Interpretação de texto (implícitos)', [],
   ['pressuposto', 'pressupoe', 'subentendido', 'implicito', 'informacao implicita'])

# ---------------- 192ª leva (25/12/2026, rodada 189 de 200): Matemática, lucro sobre o custo x sobre a venda ----------------
bz('mt-lucro', 'Matemática', 'Porcentagem e juros simples', 'Lucro sobre o custo ou sobre a venda', 'SOBRE O CUSTO: VENDA = CUSTO × (1 + TAXA) · SOBRE A VENDA: CUSTO = VENDA × (1 − TAXA) · PREJUÍZO: TROQUE O + PELO −',
   [['CUS', 'Lucro de 25% sobre o custo de R$ 80: venda = 80 × 1,25 = R$ 100'],
    ['VEN', 'Lucro de 20% sobre a venda de R$ 100: custo = 100 × 0,80 = R$ 80'],
    ['IGU', 'O mesmo lucro de R$ 20 é 25% do custo e 20% da venda: veja sobre o quê a taxa incide'],
    ['PRE', 'Prejuízo de 10% sobre o custo de R$ 50: venda = 50 × 0,90 = R$ 45'],
    ['LUC', 'Lucro = venda − custo; taxa = lucro ÷ base (custo ou venda) × 100']],
   'Antes de multiplicar, sublinhe a palavra depois de “sobre”: custo ou venda.',
   '“Lucro de 20% sobre a venda é o mesmo que 20% sobre o custo” = ERRADO: 20% da venda equivale a 25% do custo.', 'Matemática (porcentagem)', [],
   ['lucro', 'prejuizo', 'preco de custo', 'preco de venda', 'sobre o custo', 'sobre a venda'])

# ---------------- 193ª leva (25/12/2026, rodada 190 de 200): Português, homônimos que a banca troca ----------------
bz('pt-homonimos', 'Língua Portuguesa', 'Sinônimos e antônimos', 'Homônimos: mesmo som, sentido diferente', 'SESSÃO = REUNIÃO · SEÇÃO (SECÇÃO) = DEPARTAMENTO · CESSÃO = ATO DE CEDER · CONSERTO = REPARO · CONCERTO = APRESENTAÇÃO MUSICAL, ACORDO · CELA = QUARTO DE PRESO · SELA = ARREIO',
   [['SES', 'Sessão: reunião, tempo de um evento (sessão do júri, sessão de cinema)'],
    ['SEC', 'Seção ou secção: divisão, departamento (seção de protocolo)'],
    ['CES', 'Cessão: ato de ceder (cessão de direitos, cessão de servidor)'],
    ['CON', 'Conserto: reparo · Concerto: apresentação musical ou acordo'],
    ['CEL', 'Cela: cômodo da prisão · Sela: assento do cavalo; também do verbo selar'],
    ['CAS', 'Caçar: perseguir animal · Cassar: anular (cassar o mandato)']],
   'Pense no verbo de origem: ceder → cessão; cassar → cassação; seccionar → secção.',
   '“A sessão de protocolo atende das 9h às 17h” = ERRADO: departamento é seção.', 'Língua Portuguesa (homônimos e parônimos)', [],
   ['homonimos', 'homofonos', 'sessao', 'secao', 'cessao', 'conserto', 'concerto', 'cassar'])

# ---------------- 194ª leva (25/12/2026, rodada 191 de 200): Matemática, ordem das operações, sinais e dízimas ----------------
bz('mt-reais', 'Matemática', 'Operações com números reais; MMC e MDC', 'Números reais: ordem das contas, sinais e dízimas', 'PARÊNTESES → POTÊNCIA E RAIZ → × E ÷ (DA ESQUERDA) → + E − · SINAIS IGUAIS DÃO +, DIFERENTES DÃO − · 0,333… = 3/9 = 1/3 · 0,1212… = 12/99',
   [['ORD', 'Ordem: parênteses, depois potência e raiz, depois multiplicação e divisão, por fim soma e subtração'],
    ['ESQ', 'Mesma prioridade: resolva da esquerda para a direita (12 ÷ 3 × 2 = 8, não 2)'],
    ['SIN', 'Multiplicação e divisão: sinais iguais dão +; diferentes dão −'],
    ['POT', '(−2)² = 4, mas −2² = −4: sem parênteses, o expoente não pega o sinal'],
    ['DIZ', 'Dízima periódica simples: o período sobre tantos 9 quantos algarismos tiver (0,777… = 7/9)'],
    ['DEC', 'Dividir por decimal: ande a vírgula nos dois números até o divisor ficar inteiro (1,2 ÷ 0,03 = 120 ÷ 3)']],
   'Na dúvida da ordem, escreva os parênteses que a regra coloca antes de calcular.',
   '“−3² é igual a 9” = ERRADO: sem parênteses, −3² = −9.', 'Matemática (números reais)', [],
   ['ordem das operacoes', 'regra de sinais', 'dizima periodica', 'numeros reais', 'expressao numerica', 'fracao geratriz'])

# ---------------- 195ª leva (25/12/2026, rodada 192 de 200): Matemática, traduzir o enunciado em conta ----------------
bz('mt-traduzir', 'Matemática', 'Resolução de situações-problema', 'Do português para a conta', 'O DOBRO DE X = 2X · A TERÇA PARTE = X/3 · X A MAIS QUE Y: X = Y + … · EXCEDE EM 5: X − Y = 5 · CONSECUTIVOS: X, X + 1, X + 2 · O TRIPLO DA SOMA: 3(X + Y)',
   [['DOB', 'Dobro, triplo, quádruplo: 2x, 3x, 4x; metade, terça, quarta parte: x/2, x/3, x/4'],
    ['SOM', '“O dobro da soma” = 2(x + y); “a soma do dobro” = 2x + y: a ordem das palavras manda'],
    ['EXC', '“A excede B em 5” ou “A tem 5 a mais que B”: A = B + 5'],
    ['CON', 'Consecutivos: x, x + 1, x + 2; pares ou ímpares consecutivos: x, x + 2, x + 4'],
    ['RES', '“Gastou 2/5 e sobrou R$ 90”: sobrou 3/5, logo 1/5 = 30 e o total é 150'],
    ['TES', 'Achou o valor? Volte ao enunciado e confira cada frase']],
   'Dê letra à grandeza que a pergunta pede; o resto escreva em função dela.',
   '“O triplo da soma de x com 4” = 3x + 4: ERRADO, é 3(x + 4).', 'Matemática (situações-problema)', [],
   ['dobro', 'triplo', 'terca parte', 'consecutivos', 'excede', 'montar a equacao'])

# ---------------- 196ª leva (25/12/2026, rodada 193 de 200): Improbidade, o processo do art. 17 ----------------
bz('imp-processo', 'Direito Administrativo', 'Lei 8.429/1992 (Improbidade) — sanções, processo e prescrição', 'Ação de improbidade: rito, foro, prazos e o que não se aplica', 'PROCEDIMENTO COMUM DO CPC · FORO DO DANO OU DA PESSOA JURÍDICA PREJUDICADA · CONTESTAÇÃO EM 30 DIAS · ACORDO: INTERROMPE ATÉ 90 DIAS · REVELIA NÃO PRESUME VERDADE · SEM ÔNUS DA PROVA AO RÉU · SEM REEXAME OBRIGATÓRIO DA IMPROCEDÊNCIA',
   [['RIT', 'Segue o procedimento comum do CPC, salvo o que a própria lei dispõe'],
    ['FOR', 'Proposta no foro do local do dano ou da pessoa jurídica prejudicada'],
    ['30', 'Petição em forma: citação para contestar em 30 dias, prazo comum'],
    ['90', 'Possível solução consensual: as partes podem pedir interrupção do prazo da contestação por até 90 dias'],
    ['TIP', 'O juiz não fica preso ao enquadramento feito pelo autor: o STF derrubou essa trava em 2026'],
    ['NAO', 'Não se aplicam: presunção de verdade na revelia, ônus da prova ao réu, 2ª ação pelo mesmo fato, reexame obrigatório da improcedência']],
   'A improbidade tem garantias de processo sancionador: revelia não condena e o réu não precisa provar a inocência.',
   '“Na ação de improbidade, a revelia faz presumir verdadeiros os fatos alegados” = ERRADO: o § 19 afasta essa presunção.', 'Lei 8.429/1992, art. 17, caput, §§ 4º-A, 7º, 10-A e 19, e STF, ADIs 7.156 e 7.236',
   [('LEI-8429', '17', 'seguirá o procedimento comum previsto na Lei nº 13.105'), ('LEI-8429', '17', 'perante o foro do local onde ocorrer o dano ou da pessoa jurídica prejudicada'),
    ('LEI-8429', '17', 'no prazo comum de 30 (trinta) dias'), ('LEI-8429', '17', 'por prazo não superior a 90 (noventa) dias'),
    ('LEI-8429', '17', 'a presunção de veracidade dos fatos alegados pelo autor em caso de revelia'),
    ('LEI-8429', '17', 'o reexame obrigatório da sentença de improcedência ou de extinção sem resolução de mérito')],
   ['acao de improbidade', 'procedimento comum', 'reexame obrigatorio', 'presuncao de veracidade', 'foro do local do dano', 'capitulacao legal'])

# ---------------- 197ª leva (25/12/2026, rodada 194 de 200): Português, os jeitos de retomar um termo ----------------
bz('pt-retomada', 'Língua Portuguesa', 'Relações entre ideias e recursos de coesão', 'Cinco jeitos de retomar um termo no texto', 'PRONOME (ELE, O, ESSE) · SINÔNIMO (JUIZ → MAGISTRADO) · HIPERÔNIMO (CÃO → ANIMAL) · EXPRESSÃO QUE RESUME (“ESSA DECISÃO”) · ELIPSE: O TERMO SOME E FICA SUBENTENDIDO',
   [['PRO', 'Pronome: “O juiz chegou e ele abriu a sessão”'],
    ['SIN', 'Sinônimo ou equivalente: “o juiz… o magistrado”'],
    ['HIP', 'Termo mais geral: “o cão… o animal”'],
    ['RES', 'Expressão que resume uma ideia inteira: “Os prazos foram suspensos. Essa medida…”'],
    ['ELI', 'Elipse: “Ana pegou os autos e (Ana) levou ao cartório”'],
    ['MUD', 'Trocar o termo retomado muda o sentido? Então a reescrita está errada']],
   'Na questão “a expressão X retoma”, volte ao parágrafo anterior e teste cada candidato no lugar dela.',
   '“A elipse prejudica a coesão porque o termo não aparece” = ERRADO: a elipse é um recurso de coesão.', 'Língua Portuguesa (coesão referencial)', [],
   ['retoma', 'retomada', 'elipse', 'coesao referencial', 'coesao lexical', 'termo retomado'])

# ---------------- 198ª leva (01/01/2027, v712): o que mudou na lei e os artigos que só ganharam questão agora ----------------
bz('cf-jornada', 'Direito Constitucional', 'CF, arts. 6º a 11 — direitos sociais', 'Jornada e descanso no texto novo', '8 POR DIA · 40 POR SEMANA · 2 DE DESCANSO',
   [['8', 'Horas por dia, no máximo, na jornada normal'], ['40', 'Horas por semana, no máximo'], ['2', 'Dias de repouso semanal remunerado, um deles preferencialmente aos domingos'],
    ['6', 'Horas no turno ininterrupto de revezamento, salvo negociação coletiva'], ['COL', 'Compensar horário ou reduzir jornada: acordo ou convenção coletiva']],
   'Jornada normal: até 8 horas por dia e 40 por semana, com 2 dias de repouso remunerado.',
   '“44 horas semanais” é o texto antigo. “Obrigatoriamente aos domingos” = ERRADO: é preferencialmente, e vale para um dos dias.', 'CF, art. 7º, XIII, XIV e XV',
   [('LEI-CF', '7', 'duração do trabalho normal não superior a 8 (oito) horas diárias e 40 (quarenta) horas semanais'), ('LEI-CF', '7', 'repouso semanal remunerado de 2 (dois) dias, um dos quais preferencialmente aos domingos'),
    ('LEI-CF', '7', 'jornada de seis horas para o trabalho realizado em turnos ininterruptos de revezamento, salvo negociação coletiva'), ('LEI-CF', '7', 'mediante acordo ou convenção coletiva de trabalho')],
   ['horas semanais', 'repouso semanal', 'turnos ininterruptos', 'duracao do trabalho', 'art. 7, xiii', 'art. 7, xv'])
bz('cf-vitima', 'Direito Constitucional', 'CF, art. 5º — direitos e deveres individuais e coletivos', 'Vítima de crime: as garantias da Constituição', 'PRO · IN · ASSIS · ACES · PAR',
   [['PRO', 'Proteção'], ['IN', 'Informação'], ['ASSIS', 'Assistência'], ['ACES', 'Acesso à justiça'], ['PAR', 'Participação no processo penal'], ['PENA', 'Justiça à vítima, reparação do dano e proteção da sociedade']],
   'A vítima de crime tem proteção, informação, assistência, acesso à justiça e participação no processo penal.',
   '“Somente às mulheres” = ERRADO: vale para toda vítima, especialmente as mulheres, na forma da lei.', 'CF, art. 5º, LXXX e LXXXI',
   [('LEI-CF', '5', 'compreendendo direitos à proteção, à informação, à assistência, ao acesso à justiça e à participação no processo penal, especialmente às mulheres'),
    ('LEI-CF', '5', 'a prestação de justiça à vítima, a reparação do dano causado e a proteção da sociedade')],
   ['vitimas de infracao penal', 'direitos da vitima', 'tutela judicial efetiva', 'lxxx', 'lxxxi'])
bz('cf-portal', 'Direito Constitucional', 'CF, arts. 37 e 38 — administração pública', 'O salário do agente público no portal', 'TODO VALOR · POR PESSOA · 2 PORTAIS',
   [['TODO', 'Todo e qualquer valor, seja qual for a natureza ou o nome da parcela'], ['PESSOA', 'De forma individualizada e discriminada'], ['ENTE', 'No portal da transparência do próprio ente'], ['UNIÃO', 'E no portal nacional de remunerações, gerido pela União']],
   'Todo valor pago a agente público é divulgado por pessoa, no portal do ente e no portal nacional gerido pela União.',
   '“Só as parcelas remuneratórias” = ERRADO. “Portal nacional gerido pelos Estados” = ERRADO.', 'CF, art. 37, X-A',
   [('LEI-CF', '37', 'deverá ser divulgado, de forma individualizada e discriminada, em portal da transparência do respectivo ente federativo e em portal nacional de remunerações, a ser gerido pela União')],
   ['portal da transparencia', 'portal nacional de remuneracoes', 'divulgacao da remuneracao', 'art. 37, x-a'])
bz('pp-hc-oral', 'Direito Processual Penal', 'CPP, arts. 647 a 667 — habeas corpus', 'HC: aviso da data e sustentação oral', 'PEDIU NA IMPETRAÇÃO = INTIMA + FALA',
   [['PEDE', 'O pedido vem na própria impetração'], ['INTIMA', 'Quem impetrou é intimado da data do julgamento'], ['FALA', 'A sustentação oral é assegurada'], ['AGRAVO', 'Também cabe no agravo interno contra a decisão do relator que extinguiu o HC ou negou seguimento']],
   'Pediu na impetração: é intimado da data do julgamento e pode sustentar oralmente.',
   '“Não cabe sustentação oral no agravo interno em HC” = ERRADO desde 2026.', 'CPP, art. 664, §§ 1º e 2º',
   [('LEI-CPP', '664', 'Se o impetrante o requerer na impetração, será intimado da data do julgamento do habeas corpus, no qual ser-lhe-á assegurada a sustentação oral'),
    ('LEI-CPP', '664', 'Caberá sustentação oral no agravo interno interposto contra decisão monocrática que extinguir o habeas corpus ou lhe negar seguimento')],
   ['sustentacao oral', 'agravo interno', 'data do julgamento do habeas corpus', 'art. 664'])
bz('pp-hc-oficio', 'Direito Processual Penal', 'CPP, arts. 647 a 667 — habeas corpus', 'HC de ofício: quem pode e quando', 'QUALQUER JUIZ · QUALQUER PROCESSO · MESMO SEM CONHECER',
   [['QUEM', 'Qualquer autoridade judicial, no âmbito de sua competência'], ['ONDE', 'No curso de qualquer processo judicial, até no cível'], ['TIPO', 'Individual ou coletivo'], ['MESMO', 'Ainda que não conhecidos a ação ou o recurso']],
   'Qualquer autoridade judicial concede HC de ofício, individual ou coletivo, em qualquer processo de sua competência.',
   '“Recurso não conhecido impede a ordem de ofício” = ERRADO. “Só em processo penal” = ERRADO.', 'CPP, art. 647-A',
   [('LEI-CPP', '647-A', 'qualquer autoridade judicial poderá expedir de ofício ordem de habeas corpus, individual ou coletivo'), ('LEI-CPP', '647-A', 'no curso de qualquer processo judicial'), ('LEI-CPP', '647-A', 'ainda que não conhecidos a ação ou o recurso')],
   ['habeas corpus de oficio', 'ordem de oficio', '647-a', 'habeas corpus coletivo'])
bz('pc-fazenda', 'Direito Processual Civil', 'CPC, arts. 509 a 538 — liquidação e cumprimento de sentença', 'Cobrar da Fazenda: os prazos', '30 DIAS IMPUGNA · 2 MESES PAGA O PEQUENO · O RESTO É PRECATÓRIO',
   [['30', 'Dias para a Fazenda impugnar, nos próprios autos'], ['2', 'Meses para pagar o pequeno valor, contados da entrega da requisição'], ['PRE', 'Precatório, pelo presidente do tribunal, para o valor maior'], ['PAR', 'Impugnou só parte? O resto é cumprido desde logo'], ['VAL', 'Alegou excesso sem dizer o valor certo? Não se conhece da alegação']],
   'A Fazenda impugna em 30 dias; o pequeno valor é pago em 2 meses; o maior vai a precatório.',
   '“15 dias” é o prazo do devedor particular. “Depósito só em banco oficial” = ERRADO para o STF.', 'CPC, art. 535',
   [('LEI-CPC', '535', 'no prazo de 30 (trinta) dias e nos próprios autos'), ('LEI-CPC', '535', 'no prazo de 2 (dois) meses contado da entrega da requisição'), ('LEI-CPC', '535', 'por intermédio do presidente do tribunal competente, precatório em favor do exequente'),
    ('LEI-CPC', '535', 'a parte não questionada pela executada será, desde logo, objeto de cumprimento'), ('LEI-CPC', '535', 'declarar de imediato o valor que entende correto, sob pena de não conhecimento da arguição')],
   ['fazenda publica sera intimada', 'obrigacao de pequeno valor', 'precatorio', 'art. 535', 'impugnar a execucao'])
bz('sp-autocomp', 'Direito Administrativo', 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323', 'Mediação e conciliação no processo disciplinar', 'VOLUNTÁRIO · SIGILOSO · SEM CULPA',
   [['VOL', 'A participação é voluntária, e a recusa não prejudica'], ['SIG', 'O conteúdo é sigiloso e não serve de prova'], ['FATO', 'As partes reconhecem os fatos essenciais, sem admitir culpa'], ['FASE', 'Em qualquer fase, no lugar da sindicância ou junto com ela'],
    ['FIM', 'Cumpriu: extingue a punibilidade, se não há prejuízo ao Erário e a pena seria repreensão, suspensão ou multa']],
   'Autocomposição é voluntária e sigilosa; cumprido o acordo, o Chefe de Gabinete declara extinta a punibilidade.',
   '“A recusa do funcionário agrava a pena” = ERRADO. “Vale como confissão” = ERRADO.', 'Lei 10.261/1968, arts. 267-B, 267-C e 267-D',
   [('LEI-SP10261', '267-B', 'a participação do funcionário será voluntária e a eventual recusa não poderá ser considerada em seu desfavor'), ('LEI-SP10261', '267-B', 'é sigiloso, não podendo ser utilizado como prova em processo administrativo ou judicial'),
    ('LEI-SP10261', '267-B', 'reconheçam os fatos essenciais, sem que isso implique admissão de culpa'), ('LEI-SP10261', '267-C', 'de forma alternativa ou concorrente à sindicância ou ao processo administrativo'),
    ('LEI-SP10261', '267-D', 'forem cabíveis, em tese, as penas de repreensão, suspensão e multa'), ('LEI-SP10261', '267-D', 'será declarada pelo Chefe de Gabinete, que poderá delegar esta atribuição')],
   ['praticas autocompositivas', 'autocomposicao', 'justica restaurativa', 'acordo restaurativo', 'processos circulares'])
bz('sp-sind-susp', 'Direito Administrativo', 'Lei 10.261/1968, arts. 171 a 175 e 239 a 323', 'Suspensão condicional da sindicância', '1 A 2 ANOS · MAIS DE 5 · LIMPO HÁ 5 · RELATÓRIO DE 3 EM 3 MESES',
   [['1-2', 'Anos de suspensão, proposta por quem preside, depois da portaria'], ['5+', 'Mais de 5 anos de exercício no cargo ou função'], ['5', 'Nenhuma punição disciplinar nos últimos 5 anos'], ['3', 'Relatórios trimestrais e frequência sem falta injustificada'],
    ['DOBRO', 'Novo benefício só depois do dobro do prazo anterior'], ['NÃO', 'Não corre prescrição, e não pode cargo em comissão nem função de confiança']],
   'Suspende-se a sindicância por 1 a 2 anos para quem tem mais de 5 anos de exercício e nenhuma punição nos últimos 5.',
   '“Durante a suspensão, pode ocupar cargo em comissão” = ERRADO. Outra falta = suspensão revogada.', 'Lei 10.261/1968, art. 267-N',
   [('LEI-SP10261', '267-N', 'propor sua suspensão pelo prazo de 1 (um) a 2 (dois) anos, desde que o servidor tenha mais de 5 (cinco) anos de exercício no cargo ou função e não registre punição de natureza disciplinar nos últimos 5 (cinco) anos'),
    ('LEI-SP10261', '267-N', 'relatórios trimestrais de atividades e a frequência regular sem faltas injustificadas'), ('LEI-SP10261', '267-N', 'durante o dobro do prazo da anterior suspensão'),
    ('LEI-SP10261', '267-N', 'ficando vedado ao beneficiário ocupar cargo em comissão ou exercer função de confiança')],
   ['suspensao da sindicancia', 'suspensao condicional da sindicancia', 'relatorios trimestrais', '267-n'])
bz('ri-turma-esp', LI, 'Regimento Interno do TJSP', 'Turma Especial e Órgão Especial: quem faz o quê', 'SÚMULA = ÓRGÃO ESPECIAL · ENUNCIADO = TURMA ESPECIAL',
   [['QUEM', 'Turma Especial de Direito Público e Criminal: o mais antigo de cada Câmara ordinária e um suplente'], ['PRIV', 'Em Direito Privado, a conta é por Grupo de Câmaras'], ['SÚM', 'Súmula: só o Órgão Especial'], ['ENU', 'Enunciado: também as Turmas Especiais'],
    ['CONF', 'Conflito entre Seções: Órgão Especial; dentro da mesma Seção: Turma Especial']],
   'Súmula e conflito entre Seções vão ao Órgão Especial; conflito dentro da Seção vai à Turma Especial.',
   '“Os dois desembargadores mais antigos de cada Câmara” é o texto velho. Hoje é um, mais um suplente.', 'Regimento Interno do TJSP, arts. 31, 190 e 200',
   [('LEI-RI', '31', 'serão compostas pelo desembargador mais antigo de cada Câmara ordinária da respectiva Seção e um suplente'), ('LEI-RI', '31', 'correspondente a cada Grupo de Câmaras de competência geral'),
    ('LEI-RI', '190', 'As súmulas serão aprovadas e editadas com exclusividade pelo Órgão Especial'), ('LEI-RI', '190', 'Os enunciados serão aprovados pelas Turmas Especiais'),
    ('LEI-RI', '200', 'O conflito de competência será dirimido pelo Órgão Especial, se envolver órgãos vinculados a mais de uma Seção')],
   ['turma especial', 'turmas especiais', 'sumulas do tribunal', 'conflito de competencia entre camaras', 'enunciado'])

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
for b in B:
    if b['id'] not in M and b['m']: M[b['id']] = b['m']   # v712: bizu novo já traz os gatilhos no próprio bz()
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
# 25/12/2026 (v641): onde ler na lei seca o primeiro trecho conferido ("LEI-CPC|1001", "LEI-CP|311-A"), para o botão 📖 do bizu
for b in B:
    if b['ck']:
        lei, n, _ = b['ck'][0]
        b['l'] = lei + '|' + re.sub(r'[º°o]$', '', n.replace('.', '').strip())
        # 25/12/2026 (v658): todos os artigos conferidos (sem repetir), para o bizu aparecer em cada um deles na lei seca e na busca
        la = []
        for lei2, n2, _ in b['ck']:
            k = lei2 + '|' + re.sub(r'[º°o]$', '', n2.replace('.', '').strip())
            if k not in la: la.append(k)
        if len(la) > 1: b['la'] = la
out = [{k: v for k, v in b.items() if k != 'ck' and v not in ('', [])} for b in B]
json.dump(out, open('src/bizus.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'bizus;', sum(len(b['ck']) for b in B), 'trechos conferidos no texto da lei')
