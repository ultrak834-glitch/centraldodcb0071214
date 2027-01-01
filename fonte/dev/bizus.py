#!/usr/bin/env python3
"""Bizus da Central (v725, 01/01/2027): só mnemônicos e macetes que existem, com a fonte de cada um.

Regra do dono (01/01/2027): "Eu quero bizus reais. Mnemônicos que existem mesmo. Não é pra ficar inventando coisa que não existe."
  - Bizu novo só entra com `fo` = [nome, endereço] da página, ou [aula] quando foi ensinado numa aula do Estratégia.
  - Sem fonte, não entra. Não há IA montando bizu em lugar nenhum da Central.
  - `rx`: quando o bizu aparece na correção. Lista de alternativas; cada uma é uma lista de expressões que têm de estar TODAS
    na regra da questão (sem acento, minúsculas). Vale o PRIMEIRO que servir: ponha o mais específico antes. Na lei, o artigo citado pela questão também tem de estar em `la`.

Uso: python3 dev/bizus.py           gera dev/src/bizus.json
     python3 dev/bizus.py --resumos <bizus.json antigo>   (feito uma vez) gera dev/src/resumos.json: regra de uma linha e gatilho
                                    por artigo, já conferidos palavra por palavra na lei, sem sigla nem mnemônico (`m` só liga o resumo aos erros, na Cópia à mão).
"""
import json, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
B = []
EST = ["aula do Estratégia"]
def u(nome, end): return [nome, "https://" + end]
CF = "Direito Constitucional"; PC = "Direito Processual Civil"; PP = "Direito Processual Penal"; CP = "Direito Penal"; AD = "Direito Administrativo"
PT = "Língua Portuguesa"; RL = "Raciocínio Lógico"; MT = "Matemática"; INF = "Informática"
A5 = "CF, art. 5º — direitos e deveres individuais e coletivos"
def bz(id, d, a, t, s, it, r, g, f, fo, rx, la=None, ob=""):
    b = dict(id=id, d=d, a=a, t=t, s=s, it=it, r=r, g=g, f=f, fo=fo, rx=rx)
    if la: b["l"] = la[0]; b["la"] = la
    if ob: b["ob"] = ob
    B.append(b)

# ---------------- Constituição ----------------
ORG5 = ["LEI-CF|5"]
bz("cf-limpe", CF, "CF, arts. 37 e 38 — administração pública", "Princípios do art. 37", "LIMPE",
   [["L", "Legalidade"], ["I", "Impessoalidade"], ["M", "Moralidade"], ["P", "Publicidade"], ["E", "Eficiência"]],
   "O caput do art. 37 tem exatamente 5 princípios expressos.", "Razoabilidade, proporcionalidade e supremacia do interesse público NÃO estão no caput.",
   "CF, art. 37, caput", u("Estratégia Concursos", "concursos.estrategia.com/portal/principios-da-administracao-publica"),
   [["legalidade", "impessoalidade"], ["principios?", "(im)?pessoalidade|moralidade|publicidade|eficiencia"]], ["LEI-CF|37"])
bz("cf-spira", CF, "CF, arts. 37 e 38 — administração pública", "O que a improbidade causa, segundo a Constituição", "SPIRA",
   [["S", "Suspensão dos direitos políticos"], ["P", "Perda da função pública"], ["I", "Indisponibilidade dos bens"], ["R", "Ressarcimento ao erário"], ["A", "Ação penal cabível, sem prejuízo das outras"]],
   "Improbidade SUSPENDE os direitos políticos. Não cassa.", "“Cassação dos direitos políticos” ou “perda dos direitos políticos” por improbidade = ERRADO.",
   "CF, art. 37, § 4º", EST, [["improbidade", "suspensao|cassacao|perda da funcao|indisponibilidade|ressarcimento"]], ["LEI-CF|37"], "Há quem decore RISP: as mesmas quatro consequências, sem a ação penal.")
bz("cf-nato-cargos", CF, "CF, arts. 12 e 13 — nacionalidade", "Cargos privativos de brasileiro nato", "MP3.COM",
   [["M", "Ministro do STF"], ["P", "Presidente e Vice-Presidente da República"], ["P", "Presidente da Câmara dos Deputados"], ["P", "Presidente do Senado Federal"], ["C", "Carreira diplomática"], ["O", "Oficial das Forças Armadas"], ["M", "Ministro de Estado da Defesa"]],
   "São 7 cargos, todos no art. 12, § 3º. Deputado, senador e ministro do STJ podem ser naturalizados.", "Cargo fora dessa lista = o naturalizado pode ocupar.",
   "CF, art. 12, § 3º", u("Estratégia Concursos", "www.estrategiaconcursos.com.br/blog/veja-os-10-principais-mnemonicos-para-direito-constitucional"),
   [["privativ", "nato"]], ["LEI-CF|12"])
bz("cf-racao", CF, A5, "Os dois crimes imprescritíveis", "RAAÇÃO É IMPRESCRITÍVEL",
   [["RA", "RAcismo (também com pena de reclusão)"], ["AÇÃO", "AÇÃO de grupos armados, civis ou militares, contra a ordem constitucional e o Estado Democrático"]],
   "Racismo e ação de grupos armados: inafiançáveis E imprescritíveis.", "Nenhum outro crime do art. 5º é imprescritível: hediondo, tortura, tráfico e terrorismo prescrevem.",
   "CF, art. 5º, XLII e XLIV", u("Estou Preparado (apostila)", "estoupreparado.com.br/assets/img/diversas/files/PM-PE-DIR-CONST-07_11%20(1).pdf"),
   [["racismo|grupos armados", "imprescrit|inafianc"]], ORG5)
bz("cf-3th", CF, A5, "Crimes sem fiança, sem graça e sem anistia", "3TH NÃO TEM GRAÇA",
   [["T", "Tortura"], ["T", "Tráfico ilícito de entorpecentes e drogas afins"], ["T", "Terrorismo"], ["H", "Hediondos, os assim definidos em lei"]],
   "São inafiançáveis e insuscetíveis de graça ou anistia. O inciso não fala em imprescritível.", "“Tortura é imprescritível” = ERRADO: imprescritíveis são o racismo e a ação de grupos armados.",
   "CF, art. 5º, XLIII", u("Estratégia Concursos", "www.estrategiaconcursos.com.br/blog/direitos-e-deveres-individuais-e-coletivos-resumo-parte-ii"),
   [["tortura|trafico|terrorismo|hediond", "graca|anistia|inafianc|imprescrit"]], ORG5)
bz("cf-penas", CF, A5, "As penas que a Constituição prevê", "PRIVA + PERMULTA + SUPRE",
   [["PRIVA", "PRIVAção ou restrição da liberdade"], ["PER", "PERda de bens"], ["MULTA", "MULTA"], ["SU", "SUspensão ou interdição de direitos"], ["PRE", "PREstação social alternativa"]],
   "A lei pode criar outras: o inciso diz “entre outras”.", "Morte (salvo guerra declarada), perpétua, trabalhos forçados, banimento e cruéis são as PROIBIDAS (inciso XLVII).",
   "CF, art. 5º, XLVI", EST, [["prestacao social alternativa"], ["perda de bens", "multa"], ["interdicao de direitos"]], ORG5)
bz("cf-ida", CF, A5, "Como separar os presos", "IDA DE SEXTA",
   [["IDA", "IDAde do apenado"], ["DE", "natureza do DElito"], ["SEXTA", "SEXo do apenado"]],
   "A pena é cumprida em estabelecimentos distintos, de acordo com a natureza do delito, a idade e o sexo.", "Alternativa que troca um dos três por “renda”, “escolaridade” ou “antecedentes” = ERRADA.",
   "CF, art. 5º, XLVIII", EST, [["estabelecimentos distintos"], ["natureza do delito", "idade"]], ORG5)
bz("cf-caput5", CF, A5, "Os cinco direitos do caput do art. 5º", "PROLIVIG-SE",
   [["PRO", "PROpriedade"], ["LI", "LIberdade"], ["V", "Vida"], ["IG", "IGualdade"], ["SE", "SEgurança"]],
   "O caput garante os cinco a brasileiros e a estrangeiros residentes no País.", "Saúde, educação e moradia não estão no caput do art. 5º: são direitos sociais do art. 6º.",
   "CF, art. 5º, caput", EST, [["igualdade", "propriedade", "liberdade|seguranca|vida"]], ORG5)
bz("cf-casa", CF, A5, "Casa: quando dá para entrar sem o morador deixar", "DJ FDP",
   [["D", "Determinação"], ["J", "Judicial: só DURANTE O DIA"], ["F", "Flagrante delito"], ["D", "Desastre"], ["P", "Prestar socorro"]],
   "Sem consentimento: flagrante, desastre ou socorro a qualquer hora; ordem judicial, só de dia.", "“À noite, por determinação judicial” = ERRADO.",
   "CF, art. 5º, XI", ["mnemônico que você mandou em 22/12/2026"],
   [["casa|domicili|morador", "flagrante|desastre|socorro|consentimento|durante o dia|determinacao judicial"]], ORG5)
bz("cf-sociais", CF, "CF, arts. 6º a 11 — direitos sociais", "Os direitos sociais do art. 6º", "TTEMOS LAPIS DEMAIS",
   [["T", "Trabalho"], ["T", "Transporte"], ["E", "Educação"], ["MO", "MOradia"], ["S", "Saúde"], ["LA", "LAzer"], ["P", "Previdência social"], ["S", "Segurança"], ["DE", "assistência aos DEsamparados"], ["M", "proteção à Maternidade"], ["A", "Alimentação"], ["I", "proteção à Infância"]],
   "São os 12 do caput do art. 6º.", "Propriedade, igualdade e liberdade são do art. 5º: não entram na lista dos direitos sociais.",
   "CF, art. 6º", EST, [["direitos? socia"], ["moradia|lazer|alimentacao|transporte", "saude|educacao|trabalho|previdencia"]], ["LEI-CF|6"], "As letras que sobram só completam as palavras.")
bz("cf-emap", CF, "CF, arts. 6º a 11 — direitos sociais", "Direitos sociais em frases", "EMAP",
   [["E", "Educação + Transporte te leva para o Trabalho"], ["M", "Moradia boa tem que ter Lazer e Segurança"], ["A", "Alimentação te dá Saúde"], ["P", "Previdência protege a Maternidade, a Infância e os Desamparados"]],
   "Quatro frases guardam os 12 direitos do art. 6º.", "Se a lista da questão tem “propriedade” ou “liberdade”, ela não é a do art. 6º.",
   "CF, art. 6º", u("Estratégia Concursos", "concursos.estrategia.com/portal/direitos-sociais-e-nacionalidade-resumo-e-incidencia"),
   [["direitos? socia"]], ["LEI-CF|6"])

# ---------------- Processo Civil e Juizados ----------------
MPC = u("Estratégia Concursos", "concursos.estrategia.com/portal/mnemonicos-de-processo-civil-voce-conhece-algum")
bz("je-ceios", PC, "Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível", "Princípios dos Juizados Especiais", "CEIOS (com C mesmo)",
   [["C", "Celeridade"], ["E", "Economia processual"], ["I", "Informalidade"], ["O", "Oralidade"], ["S", "Simplicidade"]],
   "São os critérios que orientam o processo no Juizado, buscando sempre que possível a conciliação ou a transação.", "“Formalidade” ou “solenidade” como critério do Juizado = ERRADO.",
   "Lei 9.099/1995, art. 2º (o Criminal repete no art. 62)", MPC, [["oralidade|simplicidade|informalidade|celeridade", "criterio|principio|orienta|simplicidade"]], ["LEI-9099|2", "LEI-9099|62"])
bz("je-meupipi", PC, "Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível", "Quem não pode ser parte no Juizado Cível", "MEUPIPI",
   [["M", "Massa falida"], ["EU", "Empresas públicas da União"], ["P", "Preso"], ["I", "Incapaz"], ["P", "Pessoas jurídicas de direito público"], ["I", "Insolvente civil"]],
   "Nenhum deles pode ser autor nem réu no Juizado Especial Cível.", "Microempresa e empresa de pequeno porte PODEM ser autoras: não estão na lista.",
   "Lei 9.099/1995, art. 8º", MPC, [["incapaz|preso|massa falida|insolvente|empresas? publicas? da uniao"], ["nao poderao ser partes?|podem? ser partes?|propor acao"]], ["LEI-9099|8"])
bz("pc-paart", PC, "CPC, arts. 358 a 508 — audiência, provas, sentença e coisa julgada", "Ordem da prova oral na audiência", "P-A-A-R-T (com dois A)",
   [["P", "Perito"], ["A", "Assistentes técnicos"], ["A", "Autor"], ["R", "Réu"], ["T", "Testemunhas"]],
   "Primeiro a perícia, depois as partes, por último as testemunhas.", "“As testemunhas são ouvidas antes do autor e do réu” = ERRADO.",
   "CPC, art. 361", MPC, [["perito|testemunhas?", "autor|reu|ordem|partes|depoimento"]], ["LEI-CPC|361"], "Também aparece como PARTE: Peritos, Autor, Réu, TEstemunhas.")
bz("pc-susp-int", PC, "CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais", "Prazo suspenso x prazo interrompido", "INTERROMPEU = INTEIRO · SUSPENDEU = SOBROU",
   [["Interrupção", "o prazo volta INTEIRO, do zero"], ["Suspensão", "o prazo volta só pelo que SOBROU"]],
   "Embargos de declaração INTERROMPEM o prazo do recurso; o recesso de 20/12 a 20/01 SUSPENDE.", "“Os embargos de declaração suspendem o prazo” = ERRADO: interrompem, no CPC e nos Juizados.",
   "CPC, arts. 220, 221 e 1.026; Lei 9.099/1995, arts. 50 e 83", MPC, [["prazo", "interromp|interrup|suspen"]], ["LEI-CPC|1026", "LEI-CPC|220", "LEI-CPC|221", "LEI-9099|50", "LEI-9099|83"])

# ---------------- Processo Penal ----------------
bz("pp-cadi", PP, "CPP, arts. 574 a 646 — recursos", "Quem fala no lugar do réu morto ou do ofendido", "CADI",
   [["C", "Cônjuge"], ["A", "Ascendente"], ["D", "Descendente"], ["I", "Irmão"]],
   "Pedem a revisão criminal se o réu morreu (art. 623) e podem apelar no lugar do ofendido se o MP não apelar no prazo (art. 598).", "“Tio”, “sobrinho” ou “primo” na lista = ERRADO.",
   "CPP, arts. 31, 598 e 623", EST, [["conjuge", "ascendente|descendente"], ["\\bcadi\\b"], ["art\\. 31\\b"]], ["LEI-CPP|623", "LEI-CPP|598"])

# ---------------- Penal ----------------
DAM = u("Damásio", "juris.damasio.com.br/artigos/crimes-contra-administracao-publica-oab")
bz("cp-verbo", CP, "CP, arts. 312 a 317 — peculato, inserção de dados falsos, concussão e corrupção passiva", "Crime de funcionário: olhe o verbo", "BUSQUE O VERBO",
   [["EXIGIR", "concussão (art. 316)"], ["SOLICITAR, RECEBER, ACEITAR PROMESSA", "corrupção passiva (art. 317)"], ["CEDER A PEDIDO ou influência de outrem", "corrupção passiva privilegiada (art. 317, § 2º)"], ["SATISFAZER interesse ou sentimento PESSOAL", "prevaricação (art. 319)"], ["INDULGÊNCIA com o subordinado", "condescendência criminosa (art. 320)"], ["PATROCINAR interesse privado", "advocacia administrativa (art. 321)"]],
   "O verbo do enunciado decide o crime; a história em volta é distração.", "“Exigiu” com a palavra “corrupção” na alternativa = ERRADO.",
   "CP, arts. 316, 317 e 319 a 321", DAM,
   [["exig", "concussao|solicit|corrupcao"], ["solicit|receb|aceit", "corrupcao passiva"], ["pedido ou influencia|influencia de outrem"], ["interesse ou sentimento"], ["indulgencia"], ["patrocin"]], ["LEI-CP|316", "LEI-CP|317", "LEI-CP|319", "LEI-CP|320", "LEI-CP|321"])

# ---------------- Improbidade ----------------
bz("imp-verbo", AD, "Lei 8.429/1992 (Improbidade) — atos de improbidade", "Art. 9º ou art. 10? Veja quem ficou com a vantagem", "PERCEBER VANTAGEM = 9º · FACILITAR PARA OUTRO = 10",
   [["PERCEBER, RECEBER, UTILIZAR em proveito próprio", "enriquecimento ilícito (art. 9º)"], ["PERMITIR, FACILITAR, CONCORRER para que terceiro se enriqueça", "prejuízo ao erário (art. 10)"]],
   "O agente ganhou: art. 9º. O agente deixou outro ganhar às custas do erário: art. 10.", "“Permitir que se utilize, em obra particular, máquina do poder público” = art. 10; usar para si = art. 9º.",
   "Lei 8.429/1992, arts. 9º e 10", u("Estratégia Concursos", "www.estrategiaconcursos.com.br/blog/ato-improbidade"),
   [["enriquec|vantagem (patrimonial|economica)|proveito proprio", "art\\. (9|10)\\b|erario|ilicito|terceiro"], ["permitir|facilitar|concorrer", "terceiro|erario"]], ["LEI-8429|9", "LEI-8429|10"])

# ---------------- Português ----------------
CRA = "Crase"; DAD = "blogs.correiobraziliense.com.br/dad/"
bz("pt-crase-lugar", PT, CRA, "Crase com nome de lugar", "VOU A, VOLTO DA: CRASE HÁ · VOU A, VOLTO DE: CRASE PRA QUÊ?",
   [["Volto DA", "Vou à Bahia"], ["Volto DE", "Vou a Brasília"]],
   "O verbo “voltar” mostra se o lugar tem artigo.", "Lugar especificado ganha artigo: “volto DA Roma antiga”, então “vou à Roma antiga”.",
   "Crase", u("Dad Squarisi, Correio Braziliense", DAD + "crase-nome-de-cidade-estado-pais"), [["crase", "nome de (cidade|lugar|estado|pais)|brasilia|curitiba|bahia|volt[oa]r? d[ea]\\b"]])
bz("pt-crase-rima", PT, CRA, "A crase em rimas", "DIANTE DE MASCULINO, CRASE É PEPINO",
   [["Diante de masculino", "crase é pepino"], ["Diante de ação", "crase é marcação (ação = verbo)"], ["Palavras repetidas", "crase proibida"], ["A + aquele", "crase nele"]],
   "Três rimas proíbem; só a última manda pôr o acento.", "“Àquele”, “àquela” e “àquilo” levam crase quando o verbo pede a preposição A.",
   "Crase", u("Dad Squarisi, Correio Braziliense", DAD + "crase-rimada-tim-tim-por-tim-tim"), [["crase|\\ba ?\\+|referir", "aquel[ea]|aquilo"]])
bz("pt-crase-nunca", PT, CRA, "Onde a crase é proibida", "PARA UM HOMEM DIZER TUDO A MULHERES CARA A CARA",
   [["PARA", "depois de preposição: para as nove"], ["UM", "antes de artigo indefinido: a uma colega"], ["HOMEM", "antes de palavra masculina: a prazo"], ["DIZER", "antes de verbo: a partir"], ["TUDO", "antes de pronome indefinido: a toda hora"], ["A MULHERES", "“a” no singular antes de plural: a pessoas"], ["CARA A CARA", "entre palavras repetidas: gota a gota"]],
   "Nesses sete casos não há artigo “a” para juntar com a preposição.", "“À partir de”, “à prazo”, “frente à frente” = ERRADO.",
   "Crase", u("QConcursos", "folha.qconcursos.com/n/voce-sabe-como-e-quando-utilizar-a-crase-confira-as-dicas"),
   [["crase|\\ba\\b sem acento", "\\bverbo\\b(?! haver)|masculin|repetid|indefinid|plural", "nunca|\\bnao\\b|proib|\\bsem\\b|jamais"]])
bz("pt-crase-ao", PT, CRA, "O teste do masculino", "VIROU “AO” NO MASCULINO? CRASE NO FEMININO",
   [["Troque", "a palavra feminina por uma masculina"], ["Deu AO", "há crase: fui à escola, fui ao colégio"], ["Deu A ou O", "não há crase: visitei a escola, visitei o colégio"]],
   "“Ao” prova que existem os dois: a preposição e o artigo.", "Dúvida entre “a” e “à” antes de palavra feminina = faça a troca.",
   "Crase", u("Dad Squarisi, Correio Braziliense", DAD + "crase-macete"), [["crase", "\\bao\\b|regencia|\\ba ?\\+ ?as?\\b|preposicao.{0,30}artigo", "^(?![\\s\\S]*(locuc|facultativ))"]])
bz("pt-mal-mau", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Mal ou mau", "MAL x BEM · MAU x BOM: O LOBO MAU",
   [["MAL", "contrário de BEM"], ["MAU", "contrário de BOM, como o lobo MAU"]],
   "Troque pelo contrário: coube “bem”, é MAL; coube “bom”, é MAU.", "“Mau humorado” = ERRADO: o contrário é bem-humorado.",
   "Ortografia", u("Dad Squarisi, Correio Braziliense", DAD + "mal-e-mau-eis-questao"), [["\\bmau\\b", "\\bmal\\b|\\bbom\\b"]])
bz("pt-mas-mais", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Mas ou mais", "MAIS x MENOS · MAS = PORÉM",
   [["MAIS", "contrário de MENOS"], ["MAS", "troca por PORÉM"]],
   "Coube “menos”, é MAIS; coube “porém”, é MAS.", "“Estudou muito, mais não passou” = ERRADO.",
   "Ortografia", u("Dad Squarisi, Correio Braziliense", DAD + "mas-ou-mais-dica-infalivel"), [["\\bmais\\b", "\\bmas\\b", "menos|porem"]])
bz("pt-ha-a", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "“Há” ou “a” para falar de tempo", "HÁ = FAZ (PASSADO) · A = FUTURO",
   [["HÁ", "troca por FAZ: há dois anos"], ["A", "tempo que ainda vem: daqui a dois anos"]],
   "Coube “faz”, escreva HÁ.", "“Daqui há dois dias” e “há dois anos atrás” = ERRADO na norma-padrão.",
   "Ortografia e concordância", u("Correio Braziliense", "www.correiobraziliense.com.br/cbradar/ha-ou-a-a-regra-de-portugues-sobre-tempo-que-muita-gente-confunde"),
   [["\\bha\\b", "\\bfaz(ia)?\\b", "tempo|impessoal|futuro"], ["passado ?[:=] ?ha\\b|\\bha\\b ?[:=] ?passado", "futuro|daqui"]])
bz("pt-onde", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Onde ou aonde", "ONDE = EM QUE LUGAR · AONDE = A QUE LUGAR",
   [["ONDE", "lugar parado: onde você está"], ["AONDE", "movimento, destino: aonde você vai"]],
   "O A de “aonde” é a preposição que o verbo de movimento pede.", "“Aonde você mora?” = ERRADO.",
   "Regência", u("Nova Concursos", "www.novaconcursos.com.br/portal/artigos/mal-ou-mau-duvidas-de-portugues-concursos"), [["\\baonde\\b", "movimento|em que|destino|lugar"]])
bz("pt-que", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "QUE: pronome relativo ou conjunção integrante", "TROCOU POR “O QUAL”? RELATIVO · A ORAÇÃO VIROU “ISSO”? INTEGRANTE",
   [["O QUAL, A QUAL", "pronome relativo: o processo que chegou"], ["ISSO", "conjunção integrante: espero que chegue (espero ISSO)"]],
   "O relativo retoma um nome; a integrante só liga a oração ao verbo.", "“Disse que viria” = disse ISSO: conjunção integrante.",
   "Funções do QUE", u("Prepara Enem", "www.preparaenem.com/portugues/a-palavra-que-conjuncao-integrante-ou-pronome-relativo.htm"),
   [["integrante"], ["pronome relativo", "\\bque\\b", "o qual|a qual|retoma"]])
bz("pt-adjetiva", PT, "Pontuação", "Vírgula na oração adjetiva", "EXPLICATIVA: COM VÍRGULA · RESTRITIVA: SEM VÍRGULA",
   [["expliCativa", "Com vírgula: vale para TODOS"], ["reStritiva", "Sem vírgula: vale só para ALGUNS"]],
   "A letra C de expliCativa é de Com; o S de reStritiva é de Sem.", "Pôr ou tirar a vírgula muda o sentido: “sem prejuízo do sentido” = desconfie.",
   "Pontuação", EST, [["explicativa", "restri|virgula"], ["restri", "virgula", "oracao|adjetiva|explica"]])
bz("pt-porques", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Por quê, com acento", "A PAUSA ATRAI O CIRCUNFLEXO",
   [["Por quê", "antes de pausa ou de ponto: Não veio. Por quê?"], ["Porquê", "substantivo, com artigo: o porquê"], ["Por que", "pergunta, ou “pelo qual”"], ["Porque", "resposta: troca por “pois”"]],
   "Bateu no ponto ou na pausa, o “que” ganha acento.", "“Não sei o por que” = ERRADO: com artigo, é substantivo, “o porquê”.",
   "Ortografia", EST, [["por que\\b", "porque\\b", "motivo|substantivo|no fim|acento|artigo|circunflexo"]])
bz("pt-fut-subj", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Futuro do subjuntivo ou infinitivo", "TROQUE PELO VERBO FAZER",
   [["FIZER", "futuro do subjuntivo: quando eu entregar (fizer)"], ["FAZER", "infinitivo: para entregar (fazer)"], ["ELES …RAM", "tire o -RAM e ponha -R: couberam, couber; viram, vir"]],
   "“Fazer” tem formas diferentes nos dois tempos e mostra qual é.", "“Quando ele ver” = ERRADO: eles viram, quando ele VIR.",
   "Verbos", EST, [["futuro do subjuntivo", "infinitivo|\\bvir\\b|vier|fizer|tiver|couber|perfeito|puser"]])
bz("pt-pres-subj", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Presente do subjuntivo e imperativo", "SAI DO “EU” DO PRESENTE",
   [["Eu faço", "que eu faça"], ["Eu caibo", "que eu caiba"], ["Fogem do macete", "ser, estar, ir, dar, saber, querer, haver"]],
   "A irregularidade do “eu” no presente passa para todo o presente do subjuntivo.", "O imperativo negativo sai inteiro do presente do subjuntivo: não faça, não digas.",
   "Verbos", EST, [["presente do subjuntivo", "imperativ|\\bvoce\\b"]])
bz("pt-tratamento", PT, "Concordância verbal e nominal", "Concordância com Vossa Excelência", "PENSE EM “VOCÊ”",
   [["Vossa Excelência", "nomeará SEU substituto, como “você nomeará seu substituto”"], ["Adjetivo", "concorda com o sexo da pessoa, não com “Excelência”"]],
   "Pronome de tratamento leva o verbo e o possessivo para a 3ª pessoa.", "“Vossa Excelência nomeareis vosso” = ERRADO.",
   "Concordância", EST, [["pronomes? de tratamento|vossa (excelencia|senhoria)", "3.{0,2} pessoa|concord|possessiv"]])

# ---------------- Raciocínio Lógico e Matemática ----------------
EQ = "Estruturas lógicas: proposições, conectivos, negação e equivalência"
EQ4 = "www.estrategiaconcursos.com.br/blog/proposicoes-equivalentes-logica-proposicional-4"
bz("rl-mane", RL, EQ, "Negar o “se… então”", "MANÉ",
   [["MA", "MAntém a primeira"], ["E", "troca o “se… então” por E"], ["NÉ", "NEga a segunda"]],
   "A negação de “Se P, então Q” é “P e não Q”.", "Alternativa que começa com “Se” não é negação do “se… então”.",
   "Negação da condicional", EST, [["\\bmane\\b", "nega"], ["mantem.{0,25}(1|primeir).{0,40}nega.{0,20}(2|segund)", "troca|neg(ar|acao)|\\bse\\b"], ["neg(ar|acao).{0,40}(\\bse\\b.{0,20}entao|condicional)", "\\be nao\\b|traicao"], ["~\\(p ?(→|->) ?q\\)"]], ob="Também chamada de regra da traição: fica com a 1ª e nega a 2ª.")
bz("rl-neymar", RL, EQ, "Trocar “se… então” por “ou”", "NEYMAR",
   [["NE", "NEga a primeira"], ["Y", "o Y vale OU: troca o “se… então” por OU"], ["MAR", "MAntém a segunda"]],
   "“Se P, então Q” equivale a “não P ou Q”. Vale na volta: “P ou Q” equivale a “se não P, então Q”.", "Pediu equivalente e a alternativa tem OU = use o Neymar.",
   "Equivalência da condicional", u("Gran Cursos Online", "blog.grancursosonline.com.br/equivalencia-logica"),
   [["neymar", "nega"], ["equival|≡|vira", "\\bse\\b.{0,20}entao", "nega.{0,20}(1|primeir).{0,40}mantem|nao [ap]\\b.{0,25}\\b[bq]\\b", "\\bou\\b"]])
bz("rl-morgan", RL, EQ, "Negar o E e o OU (De Morgan)", "NEGA AS DUAS E TROCA O CONECTIVO",
   [["Negar “P e Q”", "não P OU não Q"], ["Negar “P ou Q”", "não P E não Q"]],
   "Nega cada parte e troca E por OU, ou OU por E.", "Negou as duas e deixou o mesmo conectivo = ERRADO.",
   "Leis de De Morgan", EST, [["de morgan", "nega"], ["nega(r|ndo)? (as duas|ambas|tudo|cada)", "troca"]])
bz("rl-vera", RL, EQ, "Quando o “se… então” é falso", "VERA FISCHER",
   [["V", "a primeira é Verdadeira"], ["F", "a segunda é Falsa: só aí a condicional é falsa"]],
   "A condicional só é falsa no caso V, depois F.", "Primeira parte falsa = a condicional já é verdadeira, seja qual for a segunda.",
   "Tabela-verdade da condicional", EST, [["v ?(→|->|e) ?f\\b"], ["1ª verdadeira e 2ª falsa|primeira verdadeira e (a )?segunda falsa"], ["vera fischer"], ["condicional", "so e falsa|falsa \\(v"]])
bz("rl-pea", RL, EQ, "Negar “todo”", "PEA + NÃO",
   [["P", "Pelo menos um… não"], ["E", "Existe um que… não"], ["A", "Algum… não"]],
   "A negação de “todo A é B” é “algum A não é B”.", "“Nenhum A é B” como negação de “todo A é B” = ERRADO.",
   "Negação de proposições com quantificador", u("Estratégia Concursos", "www.estrategiaconcursos.com.br/blog/diagramas-logicos-concursos/"),
   [["neg(ar|acao|a)\\b", "\\btod[oa]s?\\b", "algum|pelo menos|existe|nenhum"], ["\\bpea\\b"]])
bz("rl-bicond", RL, EQ, "O “se e somente se”", "IR E VOLTAR COM A CONDICIONAL",
   [["IR", "se P, então Q"], ["VOLTAR", "E se Q, então P"]],
   "“P se e somente se Q” é verdadeira quando as duas têm o mesmo valor.", "V com V ou F com F = verdadeira; valores diferentes = falsa.",
   "Bicondicional", EST, [["se e somente se|bicondicional", "mesmo valor|iguais|equival|ir e voltar"]])
bz("rl-volta", RL, EQ, "Contrapositiva", "VOLTA NEGANDO",
   [["VOLTA", "inverte a ordem: a segunda vira a primeira"], ["NEGANDO", "nega as duas"]],
   "“Se P, então Q” equivale a “se não Q, então não P”.", "Inverter sem negar (“se Q, então P”) = não equivale.",
   "Equivalência da condicional", u("Estratégia Concursos", EQ4), [["contrapositiva"], ["~q -> ~p|nao q, entao nao p"]])
bz("mt-fracao", MT, "Operações com números reais; MMC e MDC", "Dividir frações", "REPETE A PRIMEIRA, MULTIPLICA PELO INVERSO DA SEGUNDA",
   [["Repete", "a primeira fração fica como está"], ["Inverte", "a segunda troca o de cima pelo de baixo"], ["Multiplica", "em cima com em cima, embaixo com embaixo"]],
   "3/4 dividido por 2/5 = 3/4 × 5/2 = 15/8.", "Inverter a primeira em vez da segunda = resultado trocado.",
   "Frações", EST, [["divi(dir|sao)", "frac", "invers|invert"], ["inverso da (2ª|segunda)"]])

# ---------------- Informática ----------------
bz("if-link", INF, "Word: formatação, parágrafos, colunas, marcadores e numeração", "Inserir hiperlink", "LINK = CTRL + K",
   [["linK", "a tecla é o K do fim da palavra"]],
   "Ctrl + K abre a janela de inserir hiperlink no Word, no Excel, no PowerPoint e no Outlook.", "“Ctrl + L insere link” = ERRADO.",
   "Atalhos do Office", EST, [["ctrl ?\\+ ?k\\b"]])
bz("if-smartart", INF, "Word: tabelas, quebras, numeração de páginas, legendas, índices, campos e caixas de texto", "Tipos de SmartArt", "PROCIMA HILI PIREI",
   [["PRO", "PROcesso"], ["CI", "CIclo"], ["MA", "MAtriz"], ["HI", "HIerarquia"], ["LI", "LIsta"], ["PI", "PIrâmide"], ["RE", "RElação"], ["I", "Imagem"]],
   "São as categorias da galeria SmartArt, na guia Inserir.", "Organograma = categoria Hierarquia.",
   "Word, Excel e PowerPoint: SmartArt", EST, [["smartart"]])
bz("if-vf", INF, "Excel: células, fórmulas e funções", "A ordem dos argumentos da função VF", "TÔ NEM PAGANDO VOCÊ",
   [["TÔ", "Taxa"], ["NEM", "NPer: número de períodos"], ["PAGANDO", "PGTO: pagamento de cada período"], ["VOCÊ", "VP: valor presente"]],
   "=VF(taxa; nper; pgto; [vp]; [tipo]) calcula o valor futuro.", "Taxa e número de períodos têm de estar na mesma unidade: mês com mês.",
   "Excel: funções financeiras", EST, [["\\bvf\\b", "taxa|nper|futuro"]])

def gera():
    ids = [b["id"] for b in B]; assert len(ids) == len(set(ids))
    for b in B:
        assert b["fo"] and (len(b["fo"]) == 1 or b["fo"][1].startswith("https://")), b["id"]
        for g in b["rx"]:
            for x in g: re.compile(x)
        assert not re.search("[\u2013\u2014]", b["t"] + b["s"] + b["r"] + b["g"] + b.get("ob", "") + str(b["it"])), b["id"]
        if b.get("la"):
            for l in b["la"]:
                lei, n = l.split("|"); p = os.path.join(AQUI, "..", "lei", lei + ".json")
                if os.path.exists(p): assert re.search(r"Art(igo)?\.? *%s(?![\d.])" % re.escape(n if len(n) < 4 else n[:-3] + "." + n[-3:]), open(p, encoding="utf8").read()), l
    p = os.path.join(AQUI, "src", "bizus.json"); open(p, "w", encoding="utf8").write(json.dumps(B, ensure_ascii=False, separators=(",", ":")))
    print(len(B), "bizus;", sum(1 for b in B if len(b["fo"]) == 2), "com endereço;", os.path.getsize(p), "bytes")

def resumos(antigo):
    L = json.load(open(antigo, encoding="utf8")); R = []
    for b in L:
        if b["d"] == "Atualidades" or not b.get("r"): continue
        R.append({k: v for k, v in dict(id=b["id"], d=b["d"], a=b.get("a", ""), t=b["t"], r=b["r"], g=b.get("g", ""), f=b.get("f", ""), m=b.get("m"), la=b.get("la") or ([b["l"]] if b.get("l") else None), fora=b.get("fora")).items() if v})
    for b in R:
        if b["id"] == "cf-juiz": b["r"] = "Garantias: vitaliciedade, inamovibilidade e irredutibilidade de subsídio; vedações: um magistério só, sem partido e 3 anos de quarentena."
    p = os.path.join(AQUI, "src", "resumos.json"); open(p, "w", encoding="utf8").write(json.dumps(R, ensure_ascii=False, separators=(",", ":"))); print(len(R), "resumos;", os.path.getsize(p), "bytes")

if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--resumos": resumos(sys.argv[2])
    else: gera()
