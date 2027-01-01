#!/usr/bin/env python3
"""Bizus da Central (v725 e v726, 01/01/2027): só mnemônicos e macetes que existem, com a fonte de cada um.

Regra do dono (01/01/2027): "Eu quero bizus reais. Mnemônicos que existem mesmo. Não é pra ficar inventando coisa que não existe."
  - Bizu novo só entra com `fo` = [nome, endereço] da página, ou [aula] quando foi ensinado numa aula do Estratégia.
  - Sem fonte, não entra. Não há IA montando bizu em lugar nenhum da Central.
  - v726 (pedido dele: "caça mais mnemônicos, que existam de verdade"): de 43 para 121. Variante da mesma sigla vai em `ob`, não vira outro bizu.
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
# páginas de onde vieram vários bizus (v726)
def siga(n): return u("Siga Escrevente", "www.sigaescrevente.com/post/%d/x" % n)
def mac(end): return u("Macetes Esquematizados", "macetesesquematizados.blogspot.com/" + end + ".html")
def bs(nome, end): return u(nome + " (cartões de concurseiro)", "www.brainscape.com/flashcards/" + end)
def rat(nome): return u("Ratão da Matemática", "rataodamatematica.com.br/blog/" + nome)
def jr(nome): return u("JR Concursos", "jrconcursos.com.br/" + nome + "/")
MEM = u("Memoriza.aí (amostra)", "memorizaai.com.br/wp-content/uploads/2024/06/AMOSTRA-memoriza.ai-Mnemonicos-compactado.pdf")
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
   "CF, art. 37, § 4º", EST, [["improbidade", "suspensao|cassacao|perda da funcao|indisponibilidade|ressarcimento"]], ["LEI-CF|37"], "Outra versão famosa: PARIS (Perda da função, Ação penal, Ressarcimento, Indisponibilidade, Suspensão). RISP são as quatro sem a ação penal.")
bz("cf-dca", CF, "CF, arts. 37 e 38 — administração pública", "Para que servem a função de confiança e o cargo em comissão", "DCA",
   [["D", "Direção"], ["C", "Chefia"], ["A", "Assessoramento"]],
   "As duas figuras só existem para essas três atribuições.", "“Atribuições técnicas” ou “operacionais” em cargo em comissão = ERRADO.",
   "CF, art. 37, V", u("Caderno Mapeado (amostra)", "cadernomapeado.com.br/wp-content/uploads/2026/10/Amostra-Caderno-Mapeado-IFPA.pdf"), [["direcao.{0,12}chefia.{0,12}assessoramento", "^(?![\\s\\S]*percentu)"]], ["LEI-CF|37"])
bz("cf-confianca", CF, "CF, arts. 37 e 38 — administração pública", "Função de confiança x cargo em comissão", "CONFIANÇA = EFETIVO (F) · COMISSÃO = CARREIRA (C)",
   [["conFiança", "só servidor de cargo eFetivo"], ["Cargo em Comissão", "servidor de Carreira nos percentuais mínimos da lei; o resto pode ser de fora"]],
   "A função de confiança é exclusiva de quem tem cargo efetivo; o cargo em comissão, não.", "“Cargo em comissão é exclusivo de servidor efetivo” = ERRADO: exclusiva é a função de confiança.",
   "CF, art. 37, V", siga(21), [["func(ao|oes) de confianca", "efetiv"], ["cargos? em comissao", "carreira|percentu"]], ["LEI-CF|37"])
bz("cf-gestao", CF, "CF, arts. 37 e 38 — administração pública", "O que a lei define no contrato de gestão", "PRA CORE",
   [["PRA", "PRAzo de duração do contrato"], ["CO", "COntroles e critérios de avaliação de desempenho, direitos, obrigações e responsabilidade dos dirigentes"], ["RE", "REmuneração do pessoal"]],
   "O contrato amplia a autonomia gerencial, orçamentária e financeira em troca de metas de desempenho.", "Lembre-se de “pra correr” atrás do contrato.",
   "CF, art. 37, § 8º", mac("2014/08/macete-diretrizes-constitucionais-para"), [["autonomia gerencial|metas de desempenho|contrato de gestao"]], ["LEI-CF|37"])
bz("cf-nato-cargos", CF, "CF, arts. 12 e 13 — nacionalidade", "Cargos privativos de brasileiro nato", "MP3.COM",
   [["M", "Ministro do STF"], ["P", "Presidente e Vice-Presidente da República"], ["P", "Presidente da Câmara dos Deputados"], ["P", "Presidente do Senado Federal"], ["C", "Carreira diplomática"], ["O", "Oficial das Forças Armadas"], ["M", "Ministro de Estado da Defesa"]],
   "São 7 cargos, todos no art. 12, § 3º. Deputado, senador e ministro do STJ podem ser naturalizados.", "Cargo fora dessa lista = o naturalizado pode ocupar.",
   "CF, art. 12, § 3º", u("Estratégia Concursos", "www.estrategiaconcursos.com.br/blog/veja-os-10-principais-mnemonicos-para-direito-constitucional"),
   [["privativ", "nato"]], ["LEI-CF|12"])
bz("cf-simbolos", CF, "CF, arts. 12 e 13 — nacionalidade", "Os símbolos da República", "BAHI-AS",
   [["BA", "BAndeira"], ["HI", "HIno"], ["A", "Armas"], ["S", "Selo nacional"]],
   "São quatro símbolos. A língua portuguesa é o idioma oficial, não é símbolo.", "Estados, Distrito Federal e Municípios também podem ter símbolos próprios (§ 2º).",
   "CF, art. 13, § 1º", siga(77), [["simbolo|bandeira|\\bhino\\b|\\bselo\\b"]], ["LEI-CF|13"])
bz("cf-racismo", CF, A5, "A pena do racismo", "RACISMO = RECLUSÃO",
   [["Racismo", "começa com R"], ["Reclusão", "também começa com R"]],
   "O racismo é inafiançável, imprescritível e sujeito à pena de reclusão.", "A prova troca “reclusão” por “detenção” = ERRADO.",
   "CF, art. 5º, XLII", siga(18), [["racismo", "reclus|detenc", "^(?![\\s\\S]*(grupos armados))"]], ORG5)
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
bz("cf-penas-nao", CF, A5, "As penas que a Constituição proíbe", "O BANIMENTO CRUEL FORÇA A MORTE PERPÉTUA",
   [["BANIMENTO", "pena de banimento"], ["CRUEL", "penas cruéis"], ["FORÇA", "trabalhos forçados"], ["MORTE", "pena de morte, salvo em guerra declarada"], ["PERPÉTUA", "pena de caráter perpétuo"]],
   "São cinco penas proibidas. Só a de morte tem exceção: guerra declarada.", "“Banimento em caso de guerra declarada” = ERRADO: a exceção é só para a morte.",
   "CF, art. 5º, XLVII", EST, [["banimento|trabalhos forcados|carater perpetuo|penas? crue|pena de morte"]], ORG5)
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
bz("cf-msc", CF, "CF, art. 5º — garantias processuais e remédios constitucionais", "Quem pode impetrar mandado de segurança coletivo", "PARESIA 1",
   [["PAR", "PARtido político com REpresentação no Congresso Nacional"], ["E", "Entidade de classe"], ["SI", "organização SIndical"], ["A", "Associação legalmente constituída"], ["1", "em funcionamento há pelo menos 1 ano"]],
   "O prazo de um ano de funcionamento vem junto da associação.", "“Partido político sem representação no Congresso” = ERRADO.",
   "CF, art. 5º, LXX", mac("2011/09/macete-legitimados-para-impetracao-de"), [["\\blxx\\b"], ["seguranca coletiv.{0,60}(impetra|legitim)|(impetra|legitim).{0,60}seguranca coletiv"]], ORG5)
bz("cf-sociais", CF, "CF, arts. 6º a 11 — direitos sociais", "Os direitos sociais do art. 6º", "TTEMOS LAPIS DEMAIS",
   [["T", "Trabalho"], ["T", "Transporte"], ["E", "Educação"], ["MO", "MOradia"], ["S", "Saúde"], ["LA", "LAzer"], ["P", "Previdência social"], ["S", "Segurança"], ["DE", "assistência aos DEsamparados"], ["M", "proteção à Maternidade"], ["A", "Alimentação"], ["I", "proteção à Infância"]],
   "São os 12 do caput do art. 6º.", "Propriedade, igualdade e liberdade são do art. 5º: não entram na lista dos direitos sociais.",
   "CF, art. 6º", EST, [["direitos? socia"], ["moradia|lazer|alimentacao|transporte", "saude|educacao|trabalho|previdencia"]], ["LEI-CF|6"], "As letras que sobram só completam as palavras. Em frase, do Siga Escrevente: EDU MORA LÁ, SAÚ TRABALHA ALI, ASSIS PROSSEG PRESO NO TRANSPORTE.")
bz("cf-emap", CF, "CF, arts. 6º a 11 — direitos sociais", "Direitos sociais em frases", "EMAP",
   [["E", "Educação + Transporte te leva para o Trabalho"], ["M", "Moradia boa tem que ter Lazer e Segurança"], ["A", "Alimentação te dá Saúde"], ["P", "Previdência protege a Maternidade, a Infância e os Desamparados"]],
   "Quatro frases guardam os 12 direitos do art. 6º.", "Se a lista da questão tem “propriedade” ou “liberdade”, ela não é a do art. 6º.",
   "CF, art. 6º", u("Estratégia Concursos", "concursos.estrategia.com/portal/direitos-sociais-e-nacionalidade-resumo-e-incidencia"),
   [["direitos? socia"]], ["LEI-CF|6"])

bz("cf-minimo", CF, "CF, arts. 6º a 11 — direitos sociais", "O que o salário mínimo tem de cobrir", "VELHAS NA TPM",
   [["V", "Vestuário"], ["E", "Educação"], ["L", "Lazer"], ["H", "Higiene"], ["A", "Alimentação"], ["S", "Saúde"], ["T", "Transporte"], ["P", "Previdência social"], ["M", "Moradia"]],
   "São nove necessidades vitais básicas, do trabalhador e da família dele.", "“Segurança” e “cultura” na lista = ERRADO. Vincular qualquer coisa ao salário mínimo também é proibido.",
   "CF, art. 7º, IV", mac("2014/10/macete-necessidades-vitais-basicas"), [["salario minimo", "vestuario|higiene|lazer|moradia|necessidades|vinculac|unificad"]], ["LEI-CF|7"])
bz("cf-domestico", CF, "CF, arts. 6º a 11 — direitos sociais", "Direitos do doméstico que dependem de condições em lei", "FAR P S3",
   [["F", "FGTS"], ["A", "Assistência gratuita aos filhos até 5 anos, em creche e pré-escola"], ["R", "Remuneração do trabalho noturno superior à do diurno"], ["P", "Proteção contra despedida arbitrária ou sem justa causa"], ["S", "Seguro-desemprego"], ["S", "Salário-família"], ["S", "Seguro contra acidentes de trabalho"]],
   "São sete. Os outros direitos do doméstico valem sem essa condição.", "Salário mínimo, 13º, férias e repouso semanal não estão na lista: valem direto.",
   "CF, art. 7º, § 1º", mac("2014/06/macete-direitos-do-empregado-domestico"), [["domestic"]], ["LEI-CF|7"], "A fonte cita o parágrafo único, que virou § 1º com a Emenda Constitucional 141/2026.")
# ---------------- Processo Civil e Juizados ----------------
MPC = u("Estratégia Concursos", "concursos.estrategia.com/portal/mnemonicos-de-processo-civil-voce-conhece-algum")
bz("je-ceios", PC, "Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível", "Princípios dos Juizados Especiais", "CEIOS (com C mesmo)",
   [["C", "Celeridade"], ["E", "Economia processual"], ["I", "Informalidade"], ["O", "Oralidade"], ["S", "Simplicidade"]],
   "São os critérios que orientam o processo no Juizado, buscando sempre que possível a conciliação ou a transação.", "“Formalidade” ou “solenidade” como critério do Juizado = ERRADO.",
   "Lei 9.099/1995, art. 2º (o Criminal repete no art. 62)", MPC, [["oralidade|simplicidade|informalidade|celeridade", "criterio|principio|orienta|simplicidade"]], ["LEI-9099|2", "LEI-9099|62"])
bz("je-fifa", PC, "Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível", "Causas que não vão para o Juizado Cível", "FAZENDA FIFA ALIMENTA AVES E ROEDORES NO ESPÍRITO SANTO",
   [["FAZENDA", "interesse da FAZENDA Pública"], ["FI", "FIscal"], ["FA", "FAlimentar"], ["ALIMENTA", "ALIMENTAr"], ["A", "Acidentes de trabalho"], ["R", "Resíduos"], ["ES", "EStado e capacidade das pessoas"]],
   "Ficam de fora ainda que só tenham cunho patrimonial.", "“Ação de alimentos de até 20 salários mínimos no Juizado” = ERRADO: a matéria exclui, não o valor.",
   "Lei 9.099/1995, art. 3º, § 2º", MEM, [["excluid|nao (se )?inclu|alimentar|falimentar|fiscal|residuos|acidentes? de trabalho|estado e (a )?capacidade"]], ["LEI-9099|3"])
bz("je-meupipi", PC, "Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível", "Quem não pode ser parte no Juizado Cível", "MEUPIPI",
   [["M", "Massa falida"], ["EU", "Empresas públicas da União"], ["P", "Preso"], ["I", "Incapaz"], ["P", "Pessoas jurídicas de direito público"], ["I", "Insolvente civil"]],
   "Nenhum deles pode ser autor nem réu no Juizado Especial Cível.", "Microempresa e empresa de pequeno porte PODEM ser autoras: não estão na lista.",
   "Lei 9.099/1995, art. 8º", MPC, [["incapaz|preso|massa falida|insolvente|empresas? publicas? da uniao"], ["nao poderao ser partes?|podem? ser partes?|propor acao"]], ["LEI-9099|8"])
bz("pc-naip", PC, "CPC, arts. 358 a 508 — audiência, provas, sentença e coisa julgada", "Fatos que não precisam de prova", "NAIP",
   [["N", "Notórios"], ["A", "Afirmados por uma parte e confessados pela outra"], ["I", "Incontroversos"], ["P", "Presunção legal de existência ou de veracidade"]],
   "Nesses quatro casos a prova é dispensada.", "“Fato controvertido” ou “negado pela outra parte” na lista = ERRADO.",
   "CPC, art. 374", MEM, [["notori|incontrovers|confessad|presuncao|dependem? de prova"]], ["LEI-CPC|374"])
bz("pc-paart", PC, "CPC, arts. 358 a 508 — audiência, provas, sentença e coisa julgada", "Ordem da prova oral na audiência", "P-A-A-R-T (com dois A)",
   [["P", "Perito"], ["A", "Assistentes técnicos"], ["A", "Autor"], ["R", "Réu"], ["T", "Testemunhas"]],
   "Primeiro a perícia, depois as partes, por último as testemunhas.", "“As testemunhas são ouvidas antes do autor e do réu” = ERRADO.",
   "CPC, art. 361", MPC, [["perito|testemunhas?", "autor|reu|ordem|partes|depoimento"]], ["LEI-CPC|361"], "Também aparece como PARTE: Peritos, Autor, Réu, TEstemunhas.")
bz("pc-juiz-prazos", PC, "CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais", "Os prazos do juiz", "DE5PACHOS · DEZCISÕES · SENTRENÇAS",
   [["DE5PACHOS", "5 dias"], ["DEZCISÕES", "decisões interlocutórias: 10 dias"], ["SENTRENÇAS", "sentenças: 30 dias"]],
   "O número está escondido dentro da palavra.", "“Sentença em 15 dias” ou “despacho em 10 dias” = ERRADO.",
   "CPC, art. 226", siga(42), [["despacho|interlocutoria|sentenca"]], ["LEI-CPC|226"])
bz("pc-japan", PC, "CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais", "O que corre mesmo nas férias forenses", "JAPAN NÃO TEM FÉRIAS",
   [["J", "Jurisdição voluntária"], ["A", "Atos necessários à conservação de direitos"], ["P", "Processos que a lei determinar"], ["A", "ação de Alimentos"], ["N", "Nomeação ou remoção de tutor e curador"]],
   "Essas causas são processadas nas férias e não se suspendem.", "Jurisdição voluntária e conservação de direitos entram quando o adiamento puder prejudicar.",
   "CPC, art. 215", bs("Brainscape, Processo Civil", "processo-civil-16371713/packs/22182794"), [["ferias|alimentos|tutor|jurisdicao voluntaria"]], ["LEI-CPC|215"], "A fonte traz só a sigla; as letras seguem os incisos do art. 215.")
bz("pc-cida", PC, "CPC, arts. 144 a 155 — impedimento, suspeição e auxiliares da justiça", "Quando o juiz é suspeito", "SUSPEITO QUE CIDA RECEBE PRESENTES INTERESSANTES PARA ACONSELHAR E SUBMINISTRAR MEIOS",
   [["C", "Credor"], ["I", "Inimigo"], ["D", "Devedor"], ["A", "Amigo íntimo"], ["RECEBE PRESENTES", "de quem tem interesse na causa"], ["INTERESSANTES", "INTERESSado no julgamento em favor de uma das partes"], ["ACONSELHAR", "aconselha uma das partes sobre a causa"], ["SUBMINISTRAR MEIOS", "ajuda a pagar as despesas do litígio"]],
   "Suspeição é laço pessoal ou interesse. Parentesco e atuação anterior no processo são impedimento (art. 144).", "“Amigo íntimo” ou “inimigo” = suspeição, nunca impedimento.",
   "CPC, art. 145", bs("Brainscape, suspeição e impedimento", "suspeicao-e-impedimento-13715818/packs/21434000"), [["suspei|amigo|inimigo|credor|presentes", "^(?![\\s\\S]*(foro intimo|ilegitim))"]], ["LEI-CPC|145"])
bz("pc-compet", PC, "CPC, arts. 318 a 357 — petição inicial, contestação, revelia e saneamento", "Incompetência relativa x absoluta", "VA TE PE FU MA (vá te perfumar)",
   [["VA", "VAlor: relativa"], ["TE", "TErritório: relativa"], ["PE", "PEssoa: absoluta"], ["FU", "FUncional: absoluta"], ["MA", "MAtéria: absoluta"]],
   "As duas primeiras são relativas; as três últimas, absolutas.", "O juiz não conhece de ofício da incompetência relativa nem da convenção de arbitragem (art. 337, § 5º).",
   "CPC, art. 337, II e § 5º", MPC, [["incompetencia", "relativa|absoluta"]], ["LEI-CPC|337"])
bz("pc-identica", PC, "CPC, arts. 318 a 357 — petição inicial, contestação, revelia e saneamento", "Quando duas ações são idênticas", "CPP",
   [["C", "Causa de pedir"], ["P", "Partes"], ["P", "Pedido"]],
   "Os três iguais: litispendência se a outra está em curso; coisa julgada se já transitou.", "“Mesmas partes e mesmo pedido” sem a causa de pedir = não é ação idêntica.",
   "CPC, art. 337, §§ 1º a 4º", MPC, [["identic|litispendencia|coisa julgada", "partes|causa de pedir|em curso|transit|reproduz|repete"]], ["LEI-CPC|337"])
bz("pc-susp-int", PC, "CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais", "Prazo suspenso x prazo interrompido", "INTERROMPEU = INTEIRO · SUSPENDEU = SOBROU",
   [["Interrupção", "o prazo volta INTEIRO, do zero"], ["Suspensão", "o prazo volta só pelo que SOBROU"]],
   "Embargos de declaração INTERROMPEM o prazo do recurso; o recesso de 20/12 a 20/01 SUSPENDE.", "“Os embargos de declaração suspendem o prazo” = ERRADO: interrompem, no CPC e nos Juizados.",
   "CPC, arts. 220, 221 e 1.026; Lei 9.099/1995, arts. 50 e 83", MPC, [["prazo", "interromp|interrup|suspen"]], ["LEI-CPC|1026", "LEI-CPC|220", "LEI-CPC|221", "LEI-9099|50", "LEI-9099|83"])

bz("pc-mma", PC, "CPC, arts. 994 a 1.026 — recursos", "Quem recorre sem pagar preparo", "DEU MMA",
   [["D", "Distrito Federal"], ["E", "Estados"], ["U", "União"], ["M", "Ministério Público"], ["M", "Municípios"], ["A", "Autarquias deles e Aqueles com isenção legal"]],
   "A dispensa vale também para o porte de remessa e de retorno.", "“Empresa pública” ou “sociedade de economia mista” na lista = ERRADO.",
   "CPC, art. 1.007, § 1º", MEM, [["dispensad|dispensa|isent|isencao", "preparo"]], ["LEI-CPC|1007"])
bz("pc-embargo5", PC, "CPC, arts. 994 a 1.026 — recursos", "Prazo dos recursos no CPC", "EMBARGO5 DE DECLARAÇÃO",
   [["EMBARGO5", "embargos de declaração: 5 dias"], ["Os outros", "15 dias para recorrer e para responder"]],
   "Só os embargos de declaração fogem dos 15 dias.", "“Agravo interno em 5 dias” = ERRADO no CPC de 2015.",
   "CPC, arts. 1.003, § 5º, e 1.023", u("Estratégia Concursos", "www.estrategiaconcursos.com.br/blog/mnemonicos-de-processo-civil-voce-conhece-algum/"), [["\\b5\\b|cinco|\\b15\\b|quinze"]], ["LEI-CPC|1003", "LEI-CPC|1023"])
bz("pc-filipe", PC, "CPC, arts. 509 a 538 — liquidação e cumprimento de sentença", "O que o executado pode alegar na impugnação", "Q FIILIPE?",
   [["Q", "Qualquer causa modificativa ou extintiva da obrigação, posterior à sentença"], ["F", "Falta ou nulidade da citação, se correu à revelia"], ["I", "Inexequibilidade do título ou Inexigibilidade da obrigação"], ["IL", "ILegitimidade de parte"], ["P", "Penhora incorreta ou avaliação errônea"], ["E", "Excesso de execução ou cumulação indevida"]],
   "O prazo é de 15 dias, nos próprios autos, sem precisar de penhora.", "Pagamento, novação ou prescrição só entram se vieram DEPOIS da sentença.",
   "CPC, art. 525, § 1º", mac("2015/06/macete-cabimento-da-impugnacao-ao"), [["impugnac|alegar", "citacao|ilegitim|penhora|inexig|inexeq|excesso|superven|extintiva|incompetencia"]], ["LEI-CPC|525"], "A sigla nasceu no CPC antigo. O atual acrescentou a Incompetência do juízo da execução, que cabe no I que sobra.")
# ---------------- Processo Penal ----------------
bz("pp-cadi", PP, "CPP, arts. 574 a 646 — recursos", "Quem fala no lugar do réu morto ou do ofendido", "CADI",
   [["C", "Cônjuge"], ["A", "Ascendente"], ["D", "Descendente"], ["I", "Irmão"]],
   "Pedem a revisão criminal se o réu morreu (art. 623) e podem apelar no lugar do ofendido se o MP não apelar no prazo (art. 598).", "“Tio”, “sobrinho” ou “primo” na lista = ERRADO.",
   "CPP, arts. 31, 598 e 623", EST, [["conjuge", "ascendente|descendente"], ["\\bcadi\\b"], ["art\\. 31\\b"]], ["LEI-CPP|623", "LEI-CPP|598"])

bz("pp-vogal", PP, "CPP, arts. 406 a 497 — procedimento do Júri", "Fim da primeira fase do Júri: qual recurso cabe", "VOGAL COM VOGAL, CONSOANTE COM CONSOANTE",
   [["Impronúncia, Absolvição sumária", "Apelação"], ["Pronúncia, Desclassificação", "Recurso em sentido estrito"]],
   "Decisão que começa com vogal: apelação. Decisão que começa com consoante: recurso em sentido estrito.", "“Da pronúncia cabe apelação” = ERRADO.",
   "CPP, arts. 416 e 581, II e IV", bs("Brainscape, recursos", "recursos-rese-6066673/packs/9009829"), [["pronunci|absolvicao sumaria|desclassific", "apela|sentido estrito|recurso"]], ["LEI-CPP|416", "LEI-CPP|581", "LEI-CPP|413", "LEI-CPP|414", "LEI-CPP|415", "LEI-CPP|419", "LEI-CPP|593"])
bz("pp-testemunhas", PP, "CPP, arts. 394 a 405 — procedimento comum", "Quantas testemunhas em cada procedimento", "O = 8 · S = 5 · SSS = 3",
   [["Ordinário", "começa com O, parecido com o 8: 8 testemunhas"], ["Sumário", "começa com S, parecido com o 5: 5 testemunhas"], ["SumaríSSimo", "tem três letras S: 3 testemunhas"]],
   "O número vale para cada lado: acusação e defesa.", "No Júri são 8 na primeira fase (art. 406) e 5 em plenário (art. 422).",
   "CPP, arts. 401 e 532; Lei 9.099/1995, art. 34", mac("2011/09/macete-numero-de-testemunhas-no"), [["testemunha", "\\b[358]\\b|oito|cinco|\\btres\\b"]], ["LEI-CPP|401", "LEI-CPP|532", "LEI-CPP|406", "LEI-CPP|422", "LEI-9099|34"])
# ---------------- Penal ----------------
DAM = u("Damásio", "juris.damasio.com.br/artigos/crimes-contra-administracao-publica-oab")
bz("cp-prestigio", CP, "CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça", "Exploração de prestígio x tráfico de influência", "JUIZ, JURADO, PERITO E TESTEMUNHA POSSUEM PRESTÍGIO",
   [["PRESTÍGIO", "art. 357: juiz, jurado, Ministério Público, funcionário de justiça, perito, tradutor, intérprete ou testemunha"], ["INFLUÊNCIA", "art. 332: qualquer outro funcionário público"]],
   "Nos dois o agente diz que vai influir; muda quem ele diz que vai influenciar.", "Pretexto de influir em testemunha ou perito = art. 357, mesmo que a pessoa não seja funcionária.",
   "CP, arts. 332 e 357", siga(32), [["pretexto|trafico de influencia|exploracao de prestigio"]], ["LEI-CP|332", "LEI-CP|357"])
bz("cp-indulgencia", CP, "CP, arts. 319 a 327 — prevaricação, condescendência, advocacia administrativa e conceito de funcionário público", "Condescendência criminosa", "CONDESCENDÊNCIA RIMA COM INDULGÊNCIA",
   [["INDULGÊNCIA", "o chefe deixa de punir o subordinado por pena dele"], ["Interesse ou sentimento pessoal", "aí já é prevaricação (art. 319)"]],
   "O funcionário não responsabiliza o subordinado ou, sem competência, não avisa a autoridade.", "Viu “por indulgência” no enunciado = condescendência criminosa.",
   "CP, art. 320", u("Trilhante", "trilhante.com.br/curso/crimes-funcionario-publico-contra-administracao/aula/art-319-a-322-2"), [["indulgencia|condescendencia"]], ["LEI-CP|320"])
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

bz("ad-volta", AD, "Lei 10.261/1968 (Estatuto dos Funcionários Públicos Civis de SP), arts. 1º a 86", "Reversão, readaptação, reintegração e recondução", "V DE VELHO · D DE DOENTE · REIN DE REINVESTIDURA · RECO DE RETORNO",
   [["ReVersão", "V de velho: volta o aposentado (art. 35)"], ["ReaDaptação", "D de doente: cargo compatível com a capacidade (art. 41)"], ["REINtegração", "REINvestidura de quem foi demitido, por decisão judicial, com ressarcimento (art. 30)"], ["REcondução", "REtorno ao cargo anterior de quem ocupava a vaga do reintegrado (art. 31, § 1º)"]],
   "Um pedaço do nome mostra de quem se trata.", "“Reversão do servidor demitido” ou “reintegração do aposentado” = ERRADO.",
   "Lei 10.261/1968, arts. 30, 31, 35 e 41; CF, art. 41, § 2º", mac("2011/09/macete-provimento-dos-cargos-publicos"), [["\\baposentado\\b", "revers", "volta\\b|reingress|ato pelo qual|extingu|reintegra"], ["reintegra", "decisao judicial|sentenca|ressarcimento|demiss|demitid"], ["readapta", "capacidade|compativel"], ["reconduzid|reconducao", "ocupante|reintegra|vaga"]], ["LEI-SP10261|30", "LEI-SP10261|31", "LEI-SP10261|35", "LEI-SP10261|36", "LEI-SP10261|41", "LEI-CF|41"], "O macete foi feito para a Lei 8.112; os artigos daqui são os do seu edital.")
# ---------------- Português ----------------
CRA = "Crase"; DAD = "blogs.correiobraziliense.com.br/dad/"
bz("pt-crase-facultativa", PT, CRA, "Onde a crase é facultativa", "ATÉ SUA MARIA",
   [["ATÉ", "depois de “até”: fui até a (à) secretaria"], ["SUA", "antes de possessivo feminino no singular: a (à) sua professora"], ["MARIA", "antes de nome próprio feminino: a (à) Maria"]],
   "Nesses três casos, com ou sem acento, está certo.", "Possessivo no plural com “a” no singular (“a suas colegas”) = sem crase, e aí não é facultativo.",
   "Crase", jr("macetes-de-crase-para-concursos-com-regras-e-exemplos"), [["crase", "facultativ|opcional"]])
bz("pt-crase-moda", PT, CRA, "Crase antes de palavra masculina", "À MODA DE VENCE O MASCULINO",
   [["À (moda de)", "bife à (moda de) Oswaldo Aranha"], ["À (Rua)", "foi à (Rua) do Ouvidor"]],
   "Há uma palavra feminina escondida, e a crase é dela.", "“Carro movido à álcool” = ERRADO: não cabe “à moda de”.",
   "Crase", jr("macetes-de-crase-para-concursos-com-regras-e-exemplos"), [["crase|acento grave", "\\bmoda d|maneira de|moda\\b"]], ob="Dad Squarisi ensina o mesmo teste: procure a palavra feminina oculta.")
bz("pt-crase-horas", PT, CRA, "Crase na indicação de horas", "TROQUE A HORA POR MEIO-DIA",
   [["Deu AO meio-dia", "há crase: começa às 8 horas"], ["Deu O meio-dia", "não há: desde as 2 horas"]],
   "“Ao meio-dia” mostra que há preposição e artigo.", "“Desde às 8 horas” e “para às 9 horas” = ERRADO.",
   "Crase", u("Dad Squarisi, Correio Braziliense", DAD + "crase-macete-na-indicacao-de-horas/"), [["crase|acento grave", "\\bhoras?\\b|meio.dia", "as \\d|hora (do relogio|com|determinad|exata)|indicacao de horas|antes de horas?"]])
bz("pt-crase-casais", PT, CRA, "De… a, da… à", "COMEÇOU COM “DA”, TERMINA COM “À” · COMEÇOU COM “DE”, TERMINA COM “A”",
   [["DE… A", "de segunda a sexta"], ["DA… À", "da página 8 à página 12"], ["DAS… ÀS", "das 8h às 18h"]],
   "Os dois lados andam iguais: com artigo nos dois ou sem artigo nos dois.", "“De segunda à sexta” e “de 7h às 20h” = ERRADO.",
   "Crase", u("Dad Squarisi, Correio Braziliense", DAD + "crase-macete-dos-casais/"), [["crase|acento grave|paralel", "\\bde\\b[^a-z]{0,8}(segunda|\\ba\\b)|\\bd[ae]s?\\b ?(\\.\\.\\.|…)|segunda a sexta|da .{1,18} a (noite|pagina|quadra)"]])
bz("pt-crase-que", PT, CRA, "“A que” ou “à que”", "DEU “AO QUE”? CRASE NO “À QUE”",
   [["Troque", "a palavra feminina anterior por uma masculina"], ["AO QUE", "há crase: proposta anterior à que chegou (projeto anterior ao que chegou)"], ["A QUE", "não há: a proposta a que me referi (o projeto a que me referi)"]],
   "Em “à que”, o “a” vale “aquela”.", "“A norma à que obedeci” = ERRADO: no masculino fica “o regulamento a que obedeci”.",
   "Crase", u("Dad Squarisi, Correio Braziliense", DAD + "crase-macete-com-os-demonstrativos/"), [["crase|acento grave", "[“\"'( ]a que\\b|antes de que|pronome relativo|\\ba qual\\b"]])
bz("pt-crase-plural", PT, CRA, "“A” no singular antes de palavra no plural", "A NO SINGULAR + PALAVRA NO PLURAL: CRASE NEM A PAU",
   [["a candidatas", "sem crase: só há a preposição"], ["às candidatas", "com crase: o S mostra o artigo “as”"]],
   "Sem o S no “a”, não há artigo, e sem artigo não há crase.", "“Referiu-se à pessoas” = ERRADO: é “a pessoas” ou “às pessoas”.",
   "Crase", bs("Brainscape, Português", "portugues-11280711/packs/19974137"), [["crase|acento grave", "plural", "singular|sem artigo|\\bas\\b|nao"]])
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
bz("pt-o-lhe", PT, "Regência verbal e nominal", "O, A ou LHE", "ALGUMA COISA = O, A · A ALGUÉM = LHE",
   [["A gente lê ALGUMA COISA", "objeto direto: O diretor o lê"], ["A gente obedece A ALGUÉM", "objeto indireto: obedeço-lhe"]],
   "O e A são objeto direto; LHE é objeto indireto.", "“Eu lhe vi” e “convidei-lhe” = ERRADO: quem vê, vê alguém.",
   "Regência", u("Dad Squarisi, Correio Braziliense", DAD + "o-ou-lhe/"), [["\\blhes?\\b", "objeto|transitiv|regencia|\\bdireto\\b|indireto", "^(?![\\s\\S]*(posse|possessiv|\\bdel[ea]s?\\b))"]])
bz("pt-proclise", PT, "Colocação pronominal", "O que puxa o pronome para antes do verbo", "NARIS DE PG",
   [["N", "palavras Negativas: não me disse"], ["A", "Advérbios sem vírgula: aqui se trabalha"], ["R", "pronomes Relativos: o livro que me deu"], ["I", "pronomes Indefinidos: tudo se resolve"], ["S", "conjunções Subordinativas: quando me viu"], ["DE", "pronomes DEmonstrativos: isso me agrada"], ["P, G", "Preposição em antes de Gerúndio: em se tratando"]],
   "Viu uma dessas palavras antes do verbo: próclise.", "“Não disse-me” e “que deu-me” = ERRADO.",
   "Colocação pronominal", bs("Brainscape, próclise, ênclise e mesóclise", "proclise-enclise-e-mesoclise-14039079/packs/21506080"),
   [["proclise", "negativ|\\bnao\\b|adverbio|relativ|indefinid|subordin|conjunc|atra|\\bque\\b|palavra"], ["\\batra(i|em|tiv[ao]s?)\\b"]])
bz("pt-conota", PT, "Sentido próprio e figurado", "Conotação x denotação", "CONOTAÇÃO = FAZ DE CONTA · DENOTAÇÃO = DE VERDADE",
   [["CONOTAção", "faz de CONTA: sentido figurado. “Eu tenho um olhar frio.”"], ["DEnotação", "DE verdade: sentido próprio. “Hoje vai fazer muito frio.”"]],
   "Próprio, literal e denotativo são a mesma coisa; figurado e conotativo também.", "Pediu “sentido figurado” = procure a palavra que, ao pé da letra, ficaria absurda.",
   "Significação das palavras", siga(43), [["conota(cao|tiv)|denotacao|sentido denotativ"], ["sentido (proprio|figurado|literal)"], ["figurad", "literal|proprio"]])
bz("pt-mandato", PT, "Significação contextual de palavras e expressões", "Mandato ou mandado", "MANDATO = CONTRATO · MANDADO = ORDEM",
   [["mandaTo", "conTraTo: poderes dados a alguém, procuração ou cargo eletivo"], ["manDaDo", "orDem: mandado de segurança, de citação, de prisão"]],
   "Os dois com T ou os dois com D.", "“Mandato de segurança” e “mandado de deputado” = ERRADO.",
   "Parônimos", mac("2011/09/macete-mandato-x-mandado"), [["\\bmandato\\b", "\\bmandado\\b"]])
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
COE = "Relações entre ideias e recursos de coesão"
bz("pt-porco", PT, COE, "Conjunções de conclusão", "APELO DE PORCO",
   [["A", "Assim"], ["P", "Portanto"], ["E", "Então"], ["LO", "LOgo"], ["DE", "DEsse modo"], ["POR", "POR isso, POR conseguinte"], ["CO", "COm isso"]],
   "Todas apresentam a conclusão do que veio antes. Entram também “pois” depois do verbo e “por conseguinte”.", "“Pois” antes do verbo explica; depois do verbo conclui.",
   "Conjunção conclusiva", jr("macetes-de-conjuncoes-para-concursos"), [["(portanto|logo|assim|por isso|por conseguinte|\\bpois\\b).{0,70}conclus|conclus.{0,70}(portanto|logo|por isso|por conseguinte|\\bpois\\b)", "^(?![\\s\\S]{0,45}(concess|embora|ainda que|oposicao|adversa|porem|contudo|condic))"]])
bz("pt-tantoque", PT, COE, "Como achar a consequência", "T4 + QUE",
   [["TÃO… QUE", "a prova era tão longa que faltou tempo"], ["TANTO… QUE", "revisou tanto que decorou"], ["TAMANHO… QUE", "foi tamanho o susto que gritou"], ["TAL… QUE", "fez tal esforço que conseguiu"]],
   "Um dos quatro T antes do “que” anuncia consequência.", "“Tão… quanto” e “tanto… quanto” são comparação, não consequência.",
   "Conjunção consecutiva", jr("macetes-de-conjuncoes-para-concursos"), [["consecutiv|consequencia", "\\btao\\b|\\btanto\\b|tamanh|\\btal\\b", "^(?![\\s\\S]*(o qual|os quais|integrante))"]])
bz("pt-se-caso", PT, COE, "Trocar “se” por “caso”", "SE ESTUDAR, CASO ESTUDE",
   [["SE", "futuro do subjuntivo: se houver recurso"], ["CASO", "presente do subjuntivo: caso haja recurso"]],
   "Trocou a conjunção, troque também o verbo.", "“Caso houver” e “caso vier” = ERRADO.",
   "Conjunção condicional", jr("macetes-de-conjuncoes-para-concursos"), [["\\bcaso\\b", "\\bse\\b", "subjuntivo|haja|houver|condic", "^(?![\\s\\S]*(integrante))"]])
bz("pt-3a", PT, COE, "As coordenadas mais cobradas", "3A",
   [["Aditiva", "soma: e, nem, não só… mas também"], ["Adversativa", "contrasta: mas, porém, contudo, todavia, entretanto, no entanto"], ["Alternativa", "escolha: ou… ou, ora… ora, quer… quer"]],
   "Com as conclusivas e as explicativas, são os cinco grupos de coordenativas.", "“Contudo” e “com tudo”: junto é adversativa, igual a “porém”.",
   "Conjunções coordenativas", jr("macetes-de-conjuncoes-para-concursos"), [["adversativ|\\baditiv"], ["(porem|contudo|todavia|entretanto|[“\"]mas[”\"]).{0,60}(oposicao|opoe|contraste|adversid)"], ["(oposicao|contraste|adversid).{0,30}(porem|contudo|todavia|entretanto|[“\"]mas[”\"])"]], ob="Nas aulas do Estratégia, a lista inteira aparece como C&A: Conclusivas, Explicativas (o &), Aditivas, Adversativas e Alternativas.")
bz("pt-6cftp", PT, COE, "Os nove tipos de oração adverbial", "6CFTP",
   [["C", "Causal: porque, já que, visto que"], ["C", "Comparativa: como, do que, tal qual"], ["C", "Condicional: se, caso, desde que"], ["C", "Concessiva: embora, ainda que, mesmo que"], ["C", "Conformativa: conforme, segundo, consoante"], ["C", "Consecutiva: tão… que"], ["F", "Final: para que, a fim de que"], ["T", "Temporal: quando, assim que, logo que"], ["P", "Proporcional: à medida que, à proporção que"]],
   "Seis começam com C; faltam Final, Temporal e Proporcional.", "“À medida que” é proporção; “na medida em que” é causa.",
   "Conjunções subordinativas adverbiais", bs("Brainscape, conjunções", "conjuncoes-13246578/packs/21343890"),
   [["concessiv|conformativ|consecutiv|\\bcausal\\b|\\bcausais\\b|condicional|comparativ|\\bproporcional\\b|\\bproporcao\\b|temporal|finalidade|concessao", "conjunc|conectivo|locuc|oracao|embora|\\bcaso\\b|medida|ainda que", "^(?![\\s\\S]*integrante)"]])
bz("pt-cujo", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "O pronome “cujo”", "CUJO = POSSE, SEM ARTIGO DEPOIS",
   [["De quem?", "a candidata cujo recurso foi aceito: recurso da candidata"], ["Concorda", "com a palavra de depois: cuja prova, cujos recursos"], ["Preposição antes", "só se o verbo pedir: a cuja defesa me referi"]],
   "Liga o dono à coisa possuída e não aceita artigo depois.", "“Cujo o recurso” e “cuja a inscrição” = ERRADO.",
   "Pronome relativo", jr("macetes-de-pronomes-para-concursos"), [["\\bcuj[oa]s?\\b", "^(?![\\s\\S]*(\\ba qual\\b))"]])
bz("pt-este-esse", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Este, esse e aquele", "ESTE AQUI · ESSE AÍ · AQUELE LÁ",
   [["ESTE, ISTO", "aqui, perto de quem fala; no texto, o que ainda vou dizer"], ["ESSE, ISSO", "aí, perto de quem ouve; no texto, o que já foi dito"], ["AQUELE, AQUILO", "lá, longe dos dois; entre dois citados, o primeiro"]],
   "No texto: “este” anuncia e “esse” retoma.", "“Isto” retomando a frase anterior = na norma-padrão é “isso”.",
   "Pronomes demonstrativos", EST, [["\\best[ea]s?\\b|\\bisto\\b", "\\bess[ea]s?\\b|\\bisso\\b|aquel", "demonstrativ|retoma|anunci|perto|proxim|anafor|catafor", "^(?![\\s\\S]*(\\ba que\\b|crase))"]])
bz("pt-mim", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Para eu ou para mim", "MIM NÃO CONJUGA VERBO",
   [["Para EU fazer", "há verbo no infinitivo depois: EU é o sujeito"], ["Para MIM", "fim da frase, sem verbo: trouxe para mim"]],
   "Antes de verbo no infinitivo, quem age é EU, não MIM.", "“Entre eu e você” = ERRADO: depois de preposição, sem verbo, é “entre mim e você”.",
   "Pronomes pessoais", u("Concursos no Brasil", "concursosnobrasil.com/artigo/para-eu-ou-para-mim-qual-e-o-certo"), [["\\bmim\\b", "preposic|infinitivo", "\\beu\\b|entre"]])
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
bz("pt-familia", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Verbos derivados", "O DERIVADO SEGUE O PRIMITIVO",
   [["MANTER segue TER", "se ele mantiver, eles mantiveram"], ["INTERVIR segue VIR", "ele interveio, quando intervier"], ["PROPOR segue PÔR", "se ele propuser"], ["PREVER segue VER", "quando ele previr"]],
   "Conjugue o verbo menor e ponha o começo na frente.", "“Interviu”, “manteu” e “se ele propor” = ERRADO.",
   "Verbos", jr("macetes-de-verbos-para-concursos"), [["\\b(manter|deter|conter|obter|reter|intervir|convir|provir|propor|compor|dispor|supor|repor|impor|prever|rever)\\b", "deriv|conjug|como (o )?(verbo )?(ter|vir|por|ver)\\b|segue|subjuntivo|interv(eio|ier)|(man|de|con|ob|re)tiver|pus(er|e)"]])
bz("pt-vier-vir", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Vier ou vir", "VIER É DE VIR · VIR É DE VER",
   [["Quando eu VIER", "verbo VIR: quando eu vier à cidade"], ["Quando eu VIR", "verbo VER: quando eu vir o resultado"]],
   "No futuro do subjuntivo, o verbo VER vira VIR.", "“Quando você ver o edital” = ERRADO: é “quando você vir”.",
   "Verbos", jr("macetes-de-verbos-para-concursos"), [["\\bvier\\b", "\\bvir\\b|\\bver\\b"], ["\\bvir\\b", "\\bver\\b"]])
bz("pt-mario", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Verbos em -iar que viram -eio", "A GANGUE DO MARIO",
   [["M", "Mediar: medeio (e intermediar: intermedeio)"], ["A", "Ansiar: anseio"], ["R", "Remediar: remedeio"], ["I", "Incendiar: incendeio"], ["O", "Odiar: odeio"]],
   "Os cinco seguem o verbo odiar. Os outros em -iar são regulares: copio, negocio.", "“Ele intermedia o acordo” = ERRADO na norma-padrão: intermedeia.",
   "Verbos", u("Dad Squarisi, Correio Braziliense", DAD + "gangue-do-mario-conjugacao/"), [["\\b(inter)?mediar\\b|ansiar|remediar|incendiar|odiar|intermedeia"]])
bz("pt-dobra", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Ele lê, eles leem", "LER, CRER, VER E DAR DOBRAM O E",
   [["LER", "ele lê, eles leem"], ["CRER", "ele crê, eles creem"], ["VER", "ele vê, eles veem"], ["DAR", "que ele dê, que eles deem"]],
   "No plural dobra o E e some o acento.", "TER e VIR não dobram: ele tem, eles têm; ele vem, eles vêm.",
   "Verbos e acentuação", u("Dad Squarisi, Correio Braziliense", DAD + "ler-crer-ver-dar/"), [["\\bcreem\\b|\\bdeem\\b|\\bleem\\b|\\bveem\\b", "acento|circunflex|dobra|\\bee\\b"]])
bz("pt-fut-subj", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Futuro do subjuntivo ou infinitivo", "TROQUE PELO VERBO FAZER",
   [["FIZER", "futuro do subjuntivo: quando eu entregar (fizer)"], ["FAZER", "infinitivo: para entregar (fazer)"], ["ELES …RAM", "tire o -RAM e ponha -R: couberam, couber; viram, vir"]],
   "“Fazer” tem formas diferentes nos dois tempos e mostra qual é.", "“Quando ele ver” = ERRADO: eles viram, quando ele VIR.",
   "Verbos", EST, [["futuro do subjuntivo", "infinitivo|\\bvir\\b|vier|fizer|tiver|couber|perfeito|puser"]])
bz("pt-pres-subj", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Presente do subjuntivo e imperativo", "SAI DO “EU” DO PRESENTE",
   [["Eu faço", "que eu faça"], ["Eu caibo", "que eu caiba"], ["Fogem do macete", "ser, estar, ir, dar, saber, querer, haver"]],
   "A irregularidade do “eu” no presente passa para todo o presente do subjuntivo.", "O imperativo negativo sai inteiro do presente do subjuntivo: não faça, não digas.",
   "Verbos", EST, [["presente do subjuntivo", "imperativ|\\bvoce\\b"]])
bz("pt-imperf", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Pretérito imperfeito do indicativo", "AVA, IA, NHA, ERA",
   [["AVA", "1ª conjugação: cantAVA"], ["IA", "2ª e 3ª conjugações: vendIA, partIA"], ["NHA", "ter e vir: tiNHA, viNHA"], ["ERA", "verbo ser: ERA"]],
   "É o passado que durava ou se repetia.", "“Cantou” é perfeito (acabou); “cantava” é imperfeito (durava).",
   "Verbos", jr("macetes-de-verbos-para-concursos"), [["preterito imperfeito(?! do subj)|imperfeito do indicativo"]])
bz("pt-modos", PT, "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", "Os três modos do verbo", "INDICATIVO AFIRMA · SUBJUNTIVO IMAGINA · IMPERATIVO ORIENTA",
   [["Indicativo", "fato, certeza: o candidato estuda"], ["Subjuntivo", "hipótese, desejo, dúvida: talvez o candidato estude"], ["Imperativo", "ordem, pedido, conselho: estude"]],
   "O modo mostra a atitude de quem fala.", "“Talvez”, “embora”, “caso” e “espero que” = subjuntivo.",
   "Verbos", jr("macetes-de-verbos-para-concursos"), [["subjuntivo", "hipotese|duvida|desejo|incerteza|possibilidade|certeza|indicativo"], ["imperativo", "ordem|pedido|conselho"]])
bz("pt-tratamento", PT, "Concordância verbal e nominal", "Concordância com Vossa Excelência", "PENSE EM “VOCÊ”",
   [["Vossa Excelência", "nomeará SEU substituto, como “você nomeará seu substituto”"], ["Adjetivo", "concorda com o sexo da pessoa, não com “Excelência”"]],
   "Pronome de tratamento leva o verbo e o possessivo para a 3ª pessoa.", "“Vossa Excelência nomeareis vosso” = ERRADO.",
   "Concordância", EST, [["pronomes? de tratamento|vossa (excelencia|senhoria)", "3.{0,2} pessoa|concord|possessiv"]])

bz("pt-haver", PT, "Concordância verbal e nominal", "Haver e fazer no singular", "HAVER = EXISTIR, FAZER = TEMPO: TUDO NO SINGULAR",
   [["HAVER (existir)", "havia muitos candidatos; deve haver vagas"], ["FAZER (tempo)", "faz dois anos; vai fazer dez dias"]],
   "São verbos impessoais: sem sujeito, ficam na 3ª pessoa do singular, com o auxiliar também.", "“Haviam pessoas”, “devem haver vagas” e “fazem dois anos” = ERRADO. Já “existir” concorda: existiam pessoas.",
   "Concordância", jr("macetes-de-verbos-para-concursos"), [["\\b(haver|havia|haviam|houve|houver|\\bha)\\b", "impessoal|existir|singular|sem sujeito"], ["\\bfaz(er|em)?\\b", "tempo", "impessoal|singular"]])
bz("pt-se-apass", PT, "Concordância verbal e nominal", "Vende-se ou vendem-se", "VIROU “SÃO VENDIDAS”? CONCORDA",
   [["Vendem-se casas", "casas são vendidas: o verbo vai para o plural"], ["Precisa-se de servidores", "não vira “são precisados”: fica no singular"]],
   "Verbo que pede objeto direto + SE = voz passiva, e o verbo concorda.", "Preposição depois do SE (precisa-se DE, trata-se DE) = verbo no singular.",
   "Concordância e voz passiva", jr("macetes-de-verbos-para-concursos"), [["apassivador|passiva sintetica", "^(?![\\s\\S]*(pronominal|reflexiv))"], ["indetermina(cao|do|dor)", "-se\\b|\\+ se\\b|\\bse\\b.{0,20}indice|indice"], ["(vende|aluga|precisa|trata|conserta)m?-se", "sujeito|singular|plural|passiva|concord"]])
bz("pt-posposto", PT, "Concordância verbal e nominal", "Sujeito depois do verbo", "TROQUE A ORDEM DOS TERMOS",
   [["Passavam… manifestantes", "manifestantes passavam: plural"], ["Faltou… o documento", "o documento faltou: singular"]],
   "Ponha o sujeito na frente do verbo e a concordância aparece.", "“Chegou os processos” e “falta dois dias” = ERRADO.",
   "Concordância", u("Dad Squarisi, Correio Braziliense", DAD + "concordancias-espinhosas-sujeito-posposto-ou-nem/"), [["posposto|depois do verbo|ordem (direta|inversa)|apos o verbo", "sujeito|concord", "concord|plural|singular|ache o sujeito|posposto|depois do verbo"]])
RED = "Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)"   # ortografia: vale para a Redação
bz("pt-hifen", PT, RED, "Hífen com prefixo", "OS DIFERENTES SE ATRAEM, OS IGUAIS SE REJEITAM",
   [["Diferentes", "juntam: autoescola, infraestrutura, semiaberto"], ["Iguais", "separam com hífen: micro-ondas, anti-inflamatório, inter-regional"], ["H", "com hífen: anti-higiênico, super-homem"]],
   "Olhe a última letra do prefixo e a primeira da palavra.", "Antes de R ou S, dobra a letra: autorretrato, antissocial. “Co” e “re” juntam sempre: coordenar, reeleição.",
   "Ortografia", u("Dad Squarisi, Correio Braziliense", DAD + "?p=2598"), [["hifen"]])
bz("pt-psiu", PT, RED, "Paroxítonas que levam acento", "PSIU! RÃ NUM LIXÃO",
   [["PS", "bícePS"], ["I, U (com ou sem S)", "júrI, vírUs"], ["R", "caráteR"], ["Ã", "ímÃ"], ["N", "hífeN"], ["UM, UNS", "álbUM"], ["L", "útiL"], ["I", "táxI"], ["X", "tóraX"], ["ÃO", "órgÃO"]],
   "Paroxítona com um desses finais leva acento; com ditongo no fim também: história, série.", "Hífen tem acento; hifens e itens não têm.",
   "Acentuação", u("Jornal da Paraíba", "jornaldaparaiba.com.br/_/59896"), [["paroxiton[^.]{0,45}(termin|final|acab)"]])
# ---------------- Raciocínio Lógico e Matemática ----------------
EQ = "Estruturas lógicas: proposições, conectivos, negação e equivalência"
EQ4 = "www.estrategiaconcursos.com.br/blog/proposicoes-equivalentes-logica-proposicional-4"
bz("rl-mane", RL, EQ, "Negar o “se… então”", "MANÉ",
   [["MA", "MAntém a primeira"], ["E", "troca o “se… então” por E"], ["NÉ", "NEga a segunda"]],
   "A negação de “Se P, então Q” é “P e não Q”.", "Alternativa que começa com “Se” não é negação do “se… então”.",
   "Negação da condicional", EST, [["\\bmane\\b", "nega"], ["mantem.{0,25}(1|primeir).{0,40}nega.{0,20}(2|segund)", "troca|neg(ar|acao)|\\bse\\b"], ["neg(ar|acao).{0,40}(\\bse\\b.{0,20}entao|condicional)", "\\be nao\\b|traicao"], ["~\\(p ?(→|->) ?q\\)"]], ob="Também chamada de regra da traição: fica com a 1ª e nega a 2ª.")
bz("rl-neymar", RL, EQ, "Trocar “se… então” por “ou”", "NEYMAR",
   [["NE", "NEga a primeira"], ["Y", "o Y vale OU: troca o “se… então” por OU"], ["MAR", "MAntém a segunda"]],
   "“Se P, então Q” equivale a “não P ou Q”. Vale na volta: “P ou Q” equivale a “se não P, então Q”.", "Pediu equivalente: alternativas com “se” = volta negando; sem “se” = Neymar.",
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
bz("rl-nenhum", RL, EQ, "Negar “nenhum”", "NENHUM TEM DOIS N: NÃO NEGA",
   [["NeNhum", "vira “algum”, “existe” ou “pelo menos um”"], ["Não Nega", "a segunda parte fica como está, sem o “não”"], ["Na volta", "negar “algum A é B” dá “nenhum A é B”"]],
   "A negação de “nenhum A é B” é “algum A é B”.", "“Algum A não é B” como negação de “nenhum A é B” = ERRADO.",
   "Negação de proposições com quantificador", rat("negacao-de-proposicoes"), [["neg(ar|acao|a)\\b.{0,45}nenhum"], ["nenhum\\b.{0,60}\\bneg(a|ar|acao)\\b"]])
bz("rl-pea", RL, EQ, "Negar “todo”", "PEA + NÃO",
   [["P", "Pelo menos um… não"], ["E", "Existe um que… não"], ["A", "Algum… não"]],
   "A negação de “todo A é B” é “algum A não é B”.", "“Nenhum A é B” como negação de “todo A é B” = ERRADO.",
   "Negação de proposições com quantificador", u("Estratégia Concursos", "www.estrategiaconcursos.com.br/blog/diagramas-logicos-concursos/"),
   [["neg(ar|acao|a)\\b", "\\btod[oa]s?\\b", "algum|pelo menos|existe|nenhum"], ["\\bpea\\b"]], ob="O Ratão da Matemática ensina como EPA, o grito da Vera Verão: Existe, Pelo menos um, Algum.")
bz("rl-bicond", RL, EQ, "O “se e somente se”", "IR E VOLTAR COM A CONDICIONAL",
   [["IR", "se P, então Q"], ["VOLTAR", "E se Q, então P"]],
   "“P se e somente se Q” é verdadeira quando as duas têm o mesmo valor.", "V com V ou F com F = verdadeira; valores diferentes = falsa.",
   "Bicondicional", EST, [["se e somente se|bicondicional", "mesmo valor|iguais|equival|ir e voltar"]])
bz("rl-volta", RL, EQ, "Contrapositiva", "VOLTA NEGANDO",
   [["VOLTA", "inverte a ordem: a segunda vira a primeira"], ["NEGANDO", "nega as duas"]],
   "“Se P, então Q” equivale a “se não Q, então não P”.", "Inverter sem negar (“se Q, então P”) = não equivale.",
   "Equivalência da condicional", u("Estratégia Concursos", EQ4), [["contrapositiva"], ["~q -> ~p|nao q, entao nao p"]])
bz("rl-palhaco", RL, EQ, "Quando o E e o OU são verdadeiros", "∧ É CHAPÉU DE PALHAÇO, E PALHAÇO É FALSO",
   [["∧ (E)", "basta uma Falsa para tudo ser falso"], ["∨ (OU)", "basta uma Verdadeira para tudo ser verdadeiro"]],
   "O E puxa para o falso; o OU puxa para o verdadeiro.", "“P ou Q” com as duas verdadeiras = verdadeira. Só o “ou… ou” exige uma só.",
   "Tabela-verdade do E e do OU", rat("tabela-verdade"), [["\\bou\\b.{0,12}so (e|fica) fals|\\bou\\b ?: basta uma|disjuncao.{0,40}(so e fals|basta)|conjuncao.{0,40}(so e verdadeir|basta)|[“\"]?\\be\\b[”\"]? so e verdadeir|[∧∨].{0,20}(verdadeir|fals)", "^(?![\\s\\S]*(exclusiva))"]])
bz("rl-tavitologia", RL, EQ, "Tautologia, contradição e contingência", "TAVITOLOGIA",
   [["TaVtologia", "troque o U por V: sempre Verdadeira"], ["Contradição", "sempre falsa"], ["Contingência", "ora verdadeira, ora falsa"]],
   "Achou um V e um F na coluna final: é contingência, pode parar.", "“P ou não P” é tautologia; “P e não P” é contradição.",
   "Tabela-verdade", rat("tautologia-contradicao-contingencia"), [["tautolog|contingenc"], ["contradicao", "sempre fals"]])
bz("rl-zero", RL, "Sequências numéricas, de letras e figurais", "Termo distante de uma sequência que se repete", "NO ÚLTIMO, ESCREVA ZERO",
   [["1", "ache o bloco que se repete"], ["2", "numere: 1, 2, 3… e no último escreva 0"], ["3", "divida a posição pedida pelo tamanho do bloco"], ["4", "o resto mostra o termo"]],
   "Resto zero é o último termo do bloco.", "“Qual a 2.027ª letra?” = não conte: divida e olhe o resto.",
   "Sequências repetitivas", rat("sequencias-logicas"), [["resto (\\d|zero|um|dois|tres)|deixa resto|\\bresto\\b.{0,30}(termo|letra|posicao|figura)"]])
bz("rl-par", RL, "Lógica de argumentação", "Quem mente e quem fala a verdade", "ACHE O PAR QUE SE CONTRADIZ",
   [["O par", "duas falas contrárias: uma é V e a outra é F"], ["Só um diz a verdade", "ele está no par; todos os outros mentem"], ["Só um mente", "ele está no par; todos os outros dizem a verdade"]],
   "A fala de quem mente vale ao contrário.", "Uma pessoa acusa e a outra diz “não fui eu” = comece por elas.",
   "Verdades e mentiras", rat("verdades-e-mentiras"), [["contradi", "ment|verdade", "fala|declara|afirma|diz|dizem|disse|par\\b"], ["um (so )?ment|so um (diz|fala|ment)|mentiros"]])
bz("rl-uniao", RL, "Diagramas lógicos", "União e interseção", "∪ É O U DE UNIR · ∩ É O U DE CABEÇA PARA BAIXO",
   [["∪", "união: um, outro ou os dois"], ["∩", "interseção: só o que está nos dois"]],
   "Total = A + B menos a interseção, que foi contada duas vezes. Comece o desenho pelo meio.", "“Só A” = total de A menos a interseção.",
   "Conjuntos", rat("conjuntos-diagrama-de-venn"), [["intersec|uniao", "total|soma|\\bso\\b|subtra|descont|duas vezes", "^(?![\\s\\S]*(silogismo|premissa))"]])
bz("mt-fracao", MT, "Operações com números reais; MMC e MDC", "Dividir frações", "REPETE A PRIMEIRA, MULTIPLICA PELO INVERSO DA SEGUNDA",
   [["Repete", "a primeira fração fica como está"], ["Inverte", "a segunda troca o de cima pelo de baixo"], ["Multiplica", "em cima com em cima, embaixo com embaixo"]],
   "3/4 dividido por 2/5 = 3/4 × 5/2 = 15/8.", "Inverter a primeira em vez da segunda = resultado trocado.",
   "Frações", EST, [["divi(dir|sao)", "frac", "invers|invert"], ["inverso da (2ª|segunda)"]])

MEDI = "Sistemas de medidas; geometria (perímetro, área, volume, ângulo, Pitágoras)"; RAZ = "Razão, proporção e regra de três simples e composta"; EQU = "Equações do 1º e do 2º grau; sistemas do 1º grau"; PORC = "Porcentagem e juros simples"; NUM = "Operações com números reais; MMC e MDC"
bz("mt-deus", MT, RAZ, "Divisão em partes proporcionais", "SÓ DEUS MUDA",
   [["SÓ", "SOme as partes"], ["DEUS", "DIvida o total pela soma"], ["MUDA", "MUltiplique pela parte de cada um"]],
   "168 na razão 2 para 5: soma 7; 168 ÷ 7 = 24; as partes são 48 e 120.", "Na divisão inversamente proporcional, inverta os números antes de somar.",
   "Divisão proporcional", rat("razao-e-proporcao"), [["partes", "cada parte|por parte|uma parte|parte (vale|=)"]])
bz("mt-ppp", MT, RAZ, "Regra de três composta", "PESSOAS, PROCESSO, PRODUTO",
   [["PESSOAS", "quem faz: operários, máquinas, torneiras"], ["PROCESSO", "o tempo: dias, horas por dia"], ["PRODUTO", "o que é feito: peças, metros, páginas"]],
   "Multiplique pessoas × processo de cada linha e cruze com o produto da outra.", "Três ou mais grandezas na questão = regra de três composta.",
   "Regra de três composta", rat("regra-de-tres-composta"), [["regra de tres composta"], ["operari|maquina|funcionari|trabalhador|torneira", "horas|dias", "pecas|produ|metros|servico"]])
bz("mt-regra3", MT, RAZ, "Regra de três direta ou inversa", "DIRETA: MULTIPLICA CRUZADO · INVERSA: MULTIPLICA RETO",
   [["Direta", "uma sobe e a outra sobe: cruzado (mais pessoas, mais arroz)"], ["Inversa", "uma sobe e a outra desce: reto (mais funcionários, menos dias)"]],
   "Pergunte antes: se um aumenta, o outro também aumenta?", "Mais gente trabalhando no mesmo serviço = menos tempo = inversa.",
   "Regra de três simples", rat("regra-de-tres-simples"), [["inversamente|grandezas? invers|= ?(direta|inversa)\\b|: inversa\\b", "proporcion|regra de tres|grandeza|tempo|dias|horas|mais|menos"], ["regra de tres"], ["diretamente proporciona(l|is)", "grandeza"]])
bz("mt-casas", MT, MEDI, "Área e volume: quantas casas a vírgula anda", "COMPRIMENTO DE 1 EM 1, ÁREA DE 2 EM 2, VOLUME DE 3 EM 3",
   [["m para cm", "1 casa por degrau: 1 m = 100 cm"], ["m² para cm²", "2 casas por degrau: 1 m² = 10.000 cm²"], ["m³ para dm³", "3 casas por degrau: 1 m³ = 1.000 dm³ = 1.000 litros"]],
   "1 dm³ é 1 litro; 1 cm³ é 1 mL.", "“1 m² = 100 cm²” = ERRADO.",
   "Conversão de unidades", rat("conversao-de-unidades"), [["(\\bm|\\bdm|\\bcm)[³3]", "litro|\\bml\\b|\\bdm[³3]"], ["\\bm[²2]", "\\bcm[²2]", "\\b10\\.000|convert"]])
bz("mt-escada", MT, MEDI, "A ordem das unidades de medida", "KAKÁ HIPER DANÇA UMA DANÇA COM MUITOS PASSOS",
   [["K", "quilo: km, kg"], ["H", "hecto: hm"], ["DA", "deca: dam"], ["U", "a unidade: m, g, L"], ["D", "deci: dm"], ["C", "centi: cm"], ["M", "mili: mm, mg, mL"]],
   "Cada degrau para a direita multiplica por 10; para a esquerda divide por 10.", "Hora e minuto não entram: 1,5 h = 1 h 30 min, e não 1 h 50 min.",
   "Conversão de unidades", u("Gênio da Matemática", "geniodamatematica.com.br/conversao-de-unidades-de-medidas-exercicios-resolvidos/"), [["convert|conversao|transform|mesma unidade", "metros?|\\bkm\\b|\\bcm\\b|\\bmm\\b|\\bkg\\b|gramas?|litros?|\\bml\\b"]], ob="O Ratão da Matemática usa a sigla KHDUDCM.")
bz("mt-ternos", MT, MEDI, "Pitágoras sem conta", "DECORE OS TERNOS: 3-4-5 · 5-12-13 · 8-15-17",
   [["3-4-5", "e os múltiplos: 6-8-10, 9-12-15, 12-16-20"], ["5-12-13", "e 10-24-26"], ["8-15-17", "e 16-30-34"]],
   "O maior número é sempre a hipotenusa, o lado oposto ao ângulo reto.", "Escada na parede, diagonal do retângulo e rampa = triângulo retângulo escondido.",
   "Teorema de Pitágoras", rat("teorema-de-pitagoras"), [["pitagoras|hipotenusa|cateto"]])
bz("mt-mmc-mdc", MT, NUM, "MMC ou MDC", "JUNTOS DE NOVO = MMC · MAIOR TAMANHO, SEM SOBRA = MDC",
   [["MMC", "coisas que se repetem e voltam a coincidir: ônibus, luzes, remédios"], ["MDC", "cortar ou repartir tudo no maior tamanho possível, sem sobrar"]],
   "MMC dá um número maior ou igual a todos; MDC, menor ou igual a todos.", "“Ao mesmo tempo outra vez” = MMC. “Maior tamanho possível” = MDC.",
   "MMC e MDC", rat("mmc-e-mdc"), [["\\bmmc\\b|\\bmdc\\b"], ["multiplo comum|divisor comum"]])
bz("mt-sinais", MT, NUM, "Regra de sinais", "O INIMIGO DO MEU INIMIGO É MEU AMIGO",
   [["Menos com menos", "dá mais: o inimigo do inimigo é amigo"], ["Mais com menos", "dá menos: o amigo do inimigo é inimigo"]],
   "Vale para multiplicar e dividir, não para somar.", "“−3 − 5” é soma de dívidas: −8, e não +8.",
   "Números reais", u("Digitei", "digitei.com/regra-de-sinal-macetes-para-soma-subtracao-e-multiplicacao/"), [["regra (de|dos) sina|menos com menos|sinais iguais|dois negativos"]])
bz("mt-soma-produto", MT, EQU, "Equação do 2º grau sem Bhaskara", "SOMA E PRODUTO",
   [["Soma", "das raízes = −b/a"], ["Produto", "das raízes = c/a"]],
   "Com a = 1, procure dois números que somam −b e multiplicam c: x² − 5x + 6 = 0 dá 2 e 3.", "Tente por dez segundos; não saiu, vá de Bhaskara.",
   "Equação do 2º grau", rat("equacao-do-segundo-grau"), [["bhaskara|raizes|2[ºo°] grau|segundo grau|soma e (o )?produto"]])
bz("mt-tracinho", MT, EQU, "Sistema de duas equações", "TRACINHO E TRAÇÃO",
   [["Em cima", "x = (c₁ × b₂ menos c₂ × b₁)"], ["Embaixo", "dividido por (a₁ × b₂ menos a₂ × b₁)"], ["Depois", "ponha o x em uma das equações e ache o y"]],
   "Acha a primeira letra direto, sem somar as linhas.", "Letra sozinha tem coeficiente 1: escreva o 1 antes de começar.",
   "Sistemas do 1º grau", rat("sistema-de-equacoes"), [["\\bsistema\\b", "equac|incognit|substitu|adicao|subtraia|some|\\d[a-z] [+−-] \\d?[a-z]"]])
bz("mt-cem", MT, PORC, "Porcentagem sem o valor total", "O MACETE DO 100",
   [["1", "faça de conta que o total é 100"], ["2", "aplique os aumentos e os descontos"], ["3", "compare com 100: deu 108, subiu 8%"]],
   "Sem total no enunciado, qualquer valor serve, e 100 é o mais fácil.", "Aumento de 20% e depois desconto de 20% = 96, e não 100.",
   "Porcentagem", rat("como-calcular-porcentagem"), [["sucessiv|seguid[ao]s|volta ao preco|supo(r|nha|ndo).{0,25}100|total (e|=|de) 100\\b", "%|porcent|aument|descont"]])
bz("mt-dez", MT, PORC, "Porcentagem de cabeça", "10% ANDA UMA CASA · 1% ANDA DUAS",
   [["10%", "vírgula uma casa para a esquerda: 10% de 350 = 35"], ["1%", "duas casas: 1% de 350 = 3,5"], ["15%", "10% mais a metade disso"], ["6%", "5% mais 1%"]],
   "Monte qualquer porcentagem com pedaços de 10%, 5% e 1%.", "35% de 200 = 3 × 20 + 10 = 70.",
   "Porcentagem", rat("como-calcular-porcentagem"), [["(^|[^\\d,.])(1|5|6|10|15|20|25|30|35|40|45)% d[eo]s? [\\dr]"]])
# ---------------- Informática ----------------
bz("if-link", INF, "Word: formatação, parágrafos, colunas, marcadores e numeração", "Inserir hiperlink", "LINK = CTRL + K",
   [["linK", "a tecla é o K do fim da palavra"]],
   "Ctrl + K abre a janela de inserir hiperlink no Word, no Excel, no PowerPoint e no Outlook.", "“Ctrl + L insere link” = ERRADO.",
   "Atalhos do Office", EST, [["ctrl ?\\+ ?k\\b"]])
WIN = "Windows 10 ou superior: pastas, arquivos, atalhos, área de transferência"; MAIL = "Correio eletrônico e internet (URL, links, busca e impressão)"; XL = "Excel: células, fórmulas e funções"
bz("if-teclawin", INF, WIN, "Atalhos com a tecla Windows", "E DE EXPLORER · R DE RUN · L DE LOCK · S DE SEARCH",
   [["Windows + E", "Explorer: abre o Explorador de Arquivos"], ["Windows + R", "Run: abre o Executar"], ["Windows + L", "Lock: bloqueia o computador"], ["Windows + S", "Search: abre a pesquisa"]],
   "A letra é a inicial da palavra em inglês.", "“Windows + L limpa a tela” ou “Windows + E exclui” = ERRADO.",
   "Atalhos do Windows", u("Gran Cursos Online", "blog.grancursosonline.com.br/atalhos-windows-para-concursos/amp/"), [["(windows|win|logotipo.{0,20}) ?\\+ ?[“\"']?[erls]\\b"]])
bz("if-proibidos", INF, WIN, "Caracteres proibidos em nome de arquivo", "BASIADO",
   [["B", "Barras: / \\ |"], ["A", "Asterisco: *"], ["S", "Setas: < >"], ["I", "Interrogação: ?"], ["A", "Aspas: \""], ["DO", "DOis pontos: :"]],
   "São nove caracteres. Ponto, vírgula, hífen, parênteses, # e & são aceitos.", "Nome com “:” ou “?” = o Windows recusa.",
   "Windows: nomes de arquivos e pastas", siga(34), [["nome", "arquivo|pasta", "caracter|simbolo", "proib|nao (pode|sao|e |permit|aceit)|reservad|invalid"]], ob="Outra versão, em desenho: beijinho :* vulcão /|\\ losango <> chuva \" e a dúvida (?).")
bz("if-imap", INF, MAIL, "IMAP x POP", "IMAP MANTÉM · POP PUXA",
   [["IMAP", "Mantém a mensagem no servidor: o mesmo e-mail em vários aparelhos"], ["POP", "Puxa a mensagem para o computador"]],
   "Os dois servem para RECEBER; quem envia é o SMTP.", "“IMAP envia mensagens” = ERRADO.",
   "Protocolos de e-mail", bs("Brainscape, exercícios de Informática", "obs-de-exercicios-7449048/packs/11452593"), [["\\bimap"], ["\\bpop3?\\b"]])
bz("if-smtp", INF, MAIL, "O protocolo que envia e-mail", "SUA MENSAGEM TÁ PARTINDO",
   [["S", "Sua"], ["M", "Mensagem"], ["T", "Tá"], ["P", "Partindo: SMTP é o protocolo de envio"]],
   "SMTP envia; POP e IMAP recebem.", "“SMTP recebe mensagens do servidor para o leitor” = ERRADO.",
   "Protocolos de e-mail", bs("Brainscape, protocolos", "ti-01-protocolos-10636901/packs/19002563"), [["\\bsmtp"]])
bz("if-quebras", INF, "Word: tabelas, quebras, numeração de páginas, legendas, índices, campos e caixas de texto", "Tipos de quebra de seção", "PAPAI CONPRO",
   [["PA", "PÁgina par"], ["PAI", "PÁgina Ímpar"], ["CON", "CONtínuo: na mesma página"], ["PRO", "PRÓxima página"]],
   "A quebra de seção deixa cada parte com margem, orientação, cabeçalho e numeração próprios.", "Uma página deitada no meio do documento = quebra de seção, não quebra de página.",
   "Word: guia Layout, Quebras", bs("Brainscape, Informática", "informatica-11495603/packs/20276104"), [["quebras? de secao|quebra.{0,40}secao"]], ob="As quebras de página são PACO: PÁgina e COluna (e a quebra automática de texto).")
bz("if-intervalo", INF, XL, "Dois-pontos ou ponto e vírgula na fórmula", ": = ATÉ · ; = E",
   [["A1:A5", "de A1 ATÉ A5: soma as cinco células"], ["A1;A5", "A1 E A5: soma só as duas"]],
   "O sinal muda quantas células entram na conta.", "=SOMA(A1;A5) “soma o intervalo de A1 a A5” = ERRADO.",
   "Excel: intervalos", u("SJ Conteúdo Digital", "sjconteudodigital.com/saiba-quando-usar-dois-pontos-e-ponto-e-virgula-na-funcao-soma-do-excel/"), [["dois.pontos|ponto.e.virgula", "\\b[a-z]\\d+ ?(:|;|e|ate) ?[a-z]\\d"]])
bz("if-procv", INF, XL, "PROCV ou PROCH", "V DE VERTICAL · H DE HORIZONTAL",
   [["PROCV", "procura na primeira COLUNA e devolve o valor de outra coluna da mesma linha"], ["PROCH", "procura na primeira LINHA e devolve o valor de outra linha da mesma coluna"]],
   "FALSO (ou 0) no fim pede o valor exato.", "O PROCV não procura em coluna à esquerda da primeira da tabela.",
   "Excel: funções de procura", u("Escola EDTI", "www.escolaedti.com.br/procv-e-proch/"), [["procv|proch"]])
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
