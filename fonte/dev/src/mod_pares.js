  // ---------- Pares que a banca troca (22/12/2026, 24ª rodada) ----------
  // Uma situação curta e 2 a 4 institutos parecidos: escolher em segundos treina a discriminação, que é o que a banca cobra por contraste.
  // Direito: só do texto de lei guardado na Central (b/lei). Português, lógica e informática: norma-padrão e uso comum dos programas.
  // Errou → volta no fim da rodada e depois em D+1, D+3, D+7 e D+15 (est.pm, sincronizado com o resto dos dados).
  // [id, disciplina, título, opções, [situação, índice da certa, o que decide]]. A chave salva é "id.posição": acrescente itens só no fim.
  const PM = [
    ["fun", "Direito Penal", "Vantagem indevida e ato de ofício", ["Concussão", "Corrupção passiva", "Prevaricação", "Peculato"], [
      ["O fiscal exige R$ 500 para não multar.", 0, "EXIGIR = concussão (CP, art. 316)."],
      ["O escrevente pede um presente para adiantar o processo.", 1, "SOLICITAR = corrupção passiva (CP, art. 317)."],
      ["O servidor aceita a promessa de um emprego para o filho, em razão do cargo.", 1, "ACEITAR PROMESSA também é corrupção passiva (CP, art. 317)."],
      ["Por raiva da parte, o escrivão segura o mandado.", 2, "INTERESSE OU SENTIMENTO PESSOAL = prevaricação (CP, art. 319)."],
      ["O servidor leva para casa o notebook que está com ele em razão do cargo.", 3, "APROPRIAR-SE do bem de que tem a posse = peculato (CP, art. 312)."],
      ["O funcionário não tem a posse do bem, mas o subtrai aproveitando a facilidade do cargo.", 3, "Subtrair valendo-se da qualidade de funcionário = peculato (CP, art. 312, § 1º)."],
      ["Antes mesmo de tomar posse, mas em razão do cargo, o nomeado exige dinheiro.", 0, "Vale “ainda que fora da função ou ANTES de assumi-la” (CP, art. 316)."]]],
    ["omi", "Direito Penal", "Quem protege quem", ["Condescendência criminosa", "Advocacia administrativa", "Prevaricação"], [
      ["O chefe, com pena do subordinado, não o responsabiliza pela infração.", 0, "INDULGÊNCIA com subordinado = condescendência criminosa (CP, art. 320)."],
      ["O servidor usa o cargo para defender o interesse de um amigo em outra repartição.", 1, "PATROCINAR interesse PRIVADO perante a administração (CP, art. 321)."],
      ["Para se vingar de um vizinho, o servidor atrasa o pedido dele.", 2, "Ato de ofício + sentimento pessoal = prevaricação (CP, art. 319)."],
      ["Sem competência para punir, o servidor não comunica, por indulgência, a infração do colega à autoridade.", 0, "Falta de competência: tem de LEVAR AO CONHECIMENTO da autoridade (CP, art. 320)."],
      ["O interesse privado patrocinado pelo servidor é legítimo.", 1, "Mesmo legítimo há crime; o ilegítimo tem pena maior (CP, art. 321, parágrafo único)."]]],
    ["par", "Direito Penal", "Particular contra a administração", ["Resistência", "Desobediência", "Desacato"], [
      ["O homem ameaça o oficial de justiça para impedir a penhora.", 0, "VIOLÊNCIA OU AMEAÇA contra a execução de ato legal = resistência (CP, art. 329)."],
      ["A pessoa recebe ordem legal do funcionário e não a cumpre, sem violência nem ameaça.", 1, "Só DESCUMPRIR ordem legal = desobediência (CP, art. 330)."],
      ["No balcão, a parte humilha o escrevente em razão da função dele.", 2, "Ofender funcionário no exercício da função ou em razão dela = desacato (CP, art. 331)."],
      ["O preso agride quem ajuda o policial a cumprir a ordem.", 0, "Vale também contra quem PRESTA AUXÍLIO ao funcionário (CP, art. 329)."]]],
    ["van", "Direito Penal", "Vantagem para influir", ["Corrupção ativa", "Tráfico de influência", "Exploração de prestígio"], [
      ["O motorista oferece dinheiro ao guarda para não ser multado.", 0, "Particular OFERECE OU PROMETE = corrupção ativa (CP, art. 333)."],
      ["O homem cobra para “falar com” um fiscal da prefeitura.", 1, "Pretexto de influir em FUNCIONÁRIO PÚBLICO = tráfico de influência (CP, art. 332)."],
      ["O homem cobra para “conversar com” o juiz da causa.", 2, "Pretexto de influir em JUIZ, jurado, MP, perito, testemunha = exploração de prestígio (CP, art. 357)."],
      ["O homem recebe dinheiro a pretexto de influir em uma testemunha.", 2, "Testemunha, perito, tradutor e intérprete também estão na lista (CP, art. 357)."]]],
    ["acu", "Direito Penal", "Falsa acusação", ["Denunciação caluniosa", "Comunicação falsa de crime", "Autoacusação falsa"], [
      ["A pessoa faz abrir inquérito contra o vizinho, sabendo que ele é inocente.", 0, "Contra ALGUÉM determinado que sabe inocente (CP, art. 339)."],
      ["O dono do carro comunica à polícia um roubo que não houve, sem apontar ninguém.", 1, "Fato inexistente, SEM acusado certo (CP, art. 340)."],
      ["O pai assume perante a autoridade o crime cometido pelo filho.", 2, "Acusar A SI MESMO de crime inexistente ou de outrem (CP, art. 341)."],
      ["Com nome falso, alguém imputa ato ímprobo a um servidor inocente, e é aberto processo.", 0, "Ato ímprobo e infração disciplinar também entram; anonimato ou nome suposto aumenta a pena (CP, art. 339, § 1º)."]]],
    ["fal", "Direito Penal", "Falsidades", ["Falsidade material", "Falsidade ideológica", "Falsa identidade"], [
      ["O homem fabrica uma carteira de identidade.", 0, "O PAPEL é falso = falsificação de documento (CP, art. 297)."],
      ["O homem rasura a data de um contrato verdadeiro.", 0, "ALTERAR documento verdadeiro também é falsidade material (CP, art. 298)."],
      ["Na escritura verdadeira, o comprador faz inserir declaração falsa para prejudicar direito.", 1, "Papel verdadeiro, CONTEÚDO mentiroso = falsidade ideológica (CP, art. 299)."],
      ["O homem omite, com o fim de prejudicar direito, declaração que devia constar do documento.", 1, "OMITIR também é falsidade ideológica (CP, art. 299)."],
      ["Sem mostrar documento, o homem se apresenta com o nome do irmão para obter vantagem.", 2, "ATRIBUIR-SE identidade falsa, sem papel = falsa identidade (CP, art. 307)."]]],
    ["isc", "Direito Processual Civil", "Juiz no processo civil", ["Impedimento", "Suspeição"], [
      ["O juiz é amigo íntimo do advogado do autor.", 1, "AMIGO ÍNTIMO ou inimigo da parte ou do ADVOGADO = suspeição (CPC, art. 145, I)."],
      ["A esposa do juiz já atuava como advogada na causa.", 0, "Cônjuge ou parente até o 3º grau POSTULANDO = impedimento (CPC, art. 144, III)."],
      ["Uma das partes deve dinheiro ao juiz.", 1, "CREDORA OU DEVEDORA = suspeição (CPC, art. 145, III)."],
      ["O juiz move ação contra uma das partes.", 0, "Promover AÇÃO contra a parte ou seu advogado = impedimento (CPC, art. 144, IX)."],
      ["O juiz prestou depoimento como testemunha no processo.", 0, "Atuou antes no processo = impedimento (CPC, art. 144, I)."],
      ["O juiz aconselhou uma das partes sobre a causa.", 1, "ACONSELHAR ou receber presentes = suspeição (CPC, art. 145, II)."],
      ["O juiz é herdeiro presuntivo de uma das partes.", 0, "HERDEIRO PRESUNTIVO, donatário ou empregador = impedimento (CPC, art. 144, VI)."]]],
    ["rci", "Direito Processual Civil", "Recurso cabível", ["Apelação", "Agravo de instrumento", "Agravo interno", "Embargos de declaração"], [
      ["O juiz indefere a tutela provisória pedida pelo autor.", 1, "TUTELA PROVISÓRIA está na lista do agravo de instrumento (CPC, art. 1.015, I)."],
      ["O juiz julga improcedente o pedido, na sentença.", 0, "Da SENTENÇA cabe apelação (CPC, art. 1.009)."],
      ["O relator decide sozinho o recurso.", 2, "Decisão do RELATOR = agravo interno (CPC, art. 1.021)."],
      ["A decisão deixou de examinar um dos pedidos, e a parte quer que o próprio juiz supra a falta.", 3, "OMISSÃO, obscuridade, contradição ou erro material (CPC, art. 1.022)."],
      ["Na sentença, o juiz revoga a tutela provisória.", 0, "Capítulo da SENTENÇA que trata da tutela = apelação (CPC, art. 1.013, § 5º)."],
      ["O juiz rejeita o pedido de gratuidade da justiça.", 1, "REJEIÇÃO da gratuidade = agravo de instrumento (CPC, art. 1.015, V)."]]],
    ["tut", "Direito Processual Civil", "Tutela provisória", ["Tutela de urgência", "Tutela da evidência"], [
      ["Há probabilidade do direito e perigo de dano.", 0, "PERIGO DE DANO ou risco ao resultado útil = urgência (CPC, art. 300)."],
      ["O réu abusa do direito de defesa, e não há perigo de dano.", 1, "ABUSO DE DEFESA, sem exigir perigo = evidência (CPC, art. 311, I)."],
      ["Os fatos se provam só por documentos, e há tese firmada em casos repetitivos.", 1, "Documento + TESE firmada ou súmula vinculante = evidência (CPC, art. 311, II)."],
      ["O juiz ordena o arresto de bens para assegurar o direito.", 0, "Arresto e sequestro = urgência de natureza cautelar (CPC, art. 301)."]]],
    ["cit", "Direito Processual Civil", "Comunicação dos atos", ["Citação", "Intimação"], [
      ["O réu é convocado para integrar a relação processual.", 0, "CONVOCAR para integrar o processo = citação (CPC, art. 238)."],
      ["O advogado toma ciência da sentença.", 1, "Dar CIÊNCIA de atos e termos = intimação (CPC, art. 269)."],
      ["O ato torna litigiosa a coisa e induz litispendência.", 0, "Efeitos da CITAÇÃO válida (CPC, art. 240)."],
      ["O perito é cientificado de um prazo.", 1, "Ciência a “alguém” dos atos do processo = intimação (CPC, art. 269)."]]],
    ["teto", "Direito Processual Civil", "Salários mínimos nos Juizados", ["20", "40", "60"], [
      ["Teto do Juizado Especial Cível.", 1, "Até QUARENTA salários mínimos (Lei 9.099/1995, art. 3º, I)."],
      ["Até esse valor, a parte pode ir sem advogado ao Juizado Especial Cível.", 0, "Até VINTE, o advogado é facultativo (Lei 9.099/1995, art. 9º)."],
      ["Teto do Juizado Especial da Fazenda Pública.", 2, "Até SESSENTA salários mínimos (Lei 12.153/2009, art. 2º)."]]],
    ["juri", "Direito Processual Penal", "Fim da primeira fase do júri", ["Pronúncia", "Impronúncia", "Absolvição sumária"], [
      ["Materialidade provada e indícios suficientes de autoria.", 0, "Materialidade + INDÍCIOS de autoria = pronúncia (CPP, art. 413)."],
      ["O juiz não se convence de que haja indícios suficientes de autoria.", 1, "FALTA de convencimento = impronúncia (CPP, art. 414)."],
      ["Está provado que o acusado não é o autor.", 2, "PROVADO que não é autor = absolvição sumária (CPP, art. 415, II)."],
      ["Com prova nova, pode vir nova denúncia.", 1, "Só a impronúncia deixa a porta aberta (CPP, art. 414, parágrafo único)."],
      ["Contra essa decisão cabe recurso em sentido estrito.", 0, "Da PRONÚNCIA cabe recurso em sentido estrito (CPP, art. 581, IV); das outras duas, apelação (art. 416)."]]],
    ["rej", "Direito Processual Penal", "Fim antecipado do processo", ["Rejeição da denúncia", "Absolvição sumária"], [
      ["A denúncia é manifestamente inepta.", 0, "INÉPCIA = rejeição (CPP, art. 395, I)."],
      ["Falta justa causa para a ação penal.", 0, "Falta de JUSTA CAUSA = rejeição (CPP, art. 395, III)."],
      ["O fato narrado evidentemente não constitui crime.", 1, "Fato que NÃO É CRIME = absolvição sumária (CPP, art. 397, III)."],
      ["Está extinta a punibilidade do agente.", 1, "PUNIBILIDADE extinta = absolvição sumária (CPP, art. 397, IV)."],
      ["Falta condição para o exercício da ação penal.", 0, "Falta de CONDIÇÃO da ação ou pressuposto = rejeição (CPP, art. 395, II)."]]],
    ["rito", "Direito Processual Penal", "Qual procedimento comum", ["Ordinário", "Sumário", "Sumaríssimo"], [
      ["Pena máxima de 4 anos.", 0, "IGUAL ou superior a 4 anos = ordinário (CPP, art. 394, § 1º, I)."],
      ["Pena máxima de 3 anos.", 1, "INFERIOR a 4 anos = sumário (CPP, art. 394, § 1º, II)."],
      ["Pena máxima de 2 anos.", 2, "Máxima até 2 anos = menor potencial ofensivo, sumaríssimo (CPP, art. 394, § 1º, III; Lei 9.099/1995, art. 61)."],
      ["Contravenção penal.", 2, "Contravenção é de menor potencial ofensivo (Lei 9.099/1995, art. 61)."],
      ["Pena máxima de 8 anos.", 0, "4 anos ou MAIS = ordinário (CPP, art. 394, § 1º, I)."]]],
    ["ben", "Direito Processual Penal", "Benefícios da Lei 9.099", ["Transação penal", "Suspensão do processo"], [
      ["Exige pena mínima igual ou inferior a um ano.", 1, "Pena MÍNIMA até 1 ano = suspensão (Lei 9.099/1995, art. 89)."],
      ["Aplica de imediato pena restritiva de direitos ou multa.", 0, "PENA imediata, sem processo = transação (Lei 9.099/1995, art. 76)."],
      ["Dura de dois a quatro anos.", 1, "Período de prova de 2 a 4 anos (Lei 9.099/1995, art. 89)."],
      ["É proposta ao oferecer a denúncia.", 1, "“AO OFERECER A DENÚNCIA” = suspensão (Lei 9.099/1995, art. 89)."],
      ["Impede o mesmo benefício por cinco anos.", 0, "Registro só para impedir novo benefício em 5 anos (Lei 9.099/1995, art. 76, § 4º)."]]],
    ["rem", "Direito Constitucional", "Remédio constitucional", ["Habeas data", "Mandado de injunção", "Mandado de segurança", "Ação popular"], [
      ["Quer conhecer dado sobre a própria pessoa em banco público.", 0, "Dado DO IMPETRANTE = habeas data (CF, art. 5º, LXXII)."],
      ["Falta norma regulamentadora para exercer o direito.", 1, "FALTA DE NORMA = mandado de injunção (CF, art. 5º, LXXI)."],
      ["Cidadão quer anular ato lesivo ao patrimônio público.", 3, "CIDADÃO + ato lesivo = ação popular (CF, art. 5º, LXXIII)."],
      ["Direito líquido e certo, não amparado por habeas corpus nem habeas data.", 2, "LÍQUIDO E CERTO, por exclusão = mandado de segurança (CF, art. 5º, LXIX)."],
      ["Quer retificar um dado seu em cadastro público.", 0, "RETIFICAR dado também é habeas data (CF, art. 5º, LXXII, “b”)."]]],
    ["imp", "Direito Administrativo", "Ato de improbidade", ["Enriquecimento ilícito", "Lesão ao erário", "Contra os princípios"], [
      ["O servidor usa em obra particular a máquina do Estado.", 0, "O AGENTE usa em proveito próprio = enriquecimento (Lei 8.429/1992, art. 9º, IV)."],
      ["O servidor permite que um terceiro use em obra particular a máquina do Estado.", 1, "PERMITIR a terceiro = lesão ao erário (Lei 8.429/1992, art. 10, XIII)."],
      ["O servidor nega publicidade a ato oficial.", 2, "NEGAR PUBLICIDADE = princípios (Lei 8.429/1992, art. 11, IV)."],
      ["A autoridade nomeia o irmão para cargo em comissão.", 2, "NEPOTISMO, até o 3º grau = princípios (Lei 8.429/1992, art. 11, XI)."],
      ["O servidor recebe presente de quem tem interesse em decisão dele.", 0, "RECEBER vantagem = enriquecimento (Lei 8.429/1992, art. 9º, I)."],
      ["O servidor facilita a compra de bem por preço acima do mercado.", 1, "FACILITAR compra acima do mercado = lesão ao erário (Lei 8.429/1992, art. 10, V)."]]],
    ["est", "Direito Administrativo", "Apuração no Estatuto", ["Sindicância", "Processo administrativo"], [
      ["A falta pode levar à pena de suspensão.", 0, "Repreensão, SUSPENSÃO ou multa = sindicância (Lei 10.261/1968, art. 269)."],
      ["A falta pode levar à pena de demissão.", 1, "DEMISSÃO = processo obrigatório (Lei 10.261/1968, art. 270)."],
      ["A falta pode levar à cassação de aposentadoria.", 1, "CASSAÇÃO de aposentadoria ou disponibilidade = processo (Lei 10.261/1968, art. 270)."],
      ["A falta pode levar à pena de multa.", 0, "Multa = sindicância (Lei 10.261/1968, art. 269)."]]],
    ["dem", "Direito Administrativo", "Demissão no Estatuto", ["Demissão", "Demissão a bem do serviço público"], [
      ["Inassiduidade.", 0, "INASSIDUIDADE = demissão simples (Lei 10.261/1968, art. 256, V)."],
      ["Insubordinação grave.", 1, "INSUBORDINAÇÃO GRAVE = a bem do serviço público (Lei 10.261/1968, art. 257, IV)."],
      ["Aplicação indevida de dinheiros públicos.", 0, "APLICAÇÃO INDEVIDA = demissão simples (Lei 10.261/1968, art. 256, IV); LESAR os cofres é a bem do serviço (art. 257, VI)."],
      ["Ato definido em lei como improbidade.", 1, "IMPROBIDADE = a bem do serviço público (Lei 10.261/1968, art. 257, XIII)."],
      ["Ineficiência no serviço.", 0, "INEFICIÊNCIA = demissão simples, se não couber readaptação (Lei 10.261/1968, art. 256, III e § 2º)."],
      ["Ofensa física em serviço, sem legítima defesa.", 1, "OFENSA FÍSICA em serviço = a bem do serviço público (Lei 10.261/1968, art. 257, V)."]]],
    ["neg", "Raciocínio Lógico", "“Se chove, então saio.”", ["Negação", "Equivalente", "Nem uma nem outra"], [
      ["Chove e não saio.", 0, "Negação do “se… então”: mantém a primeira E nega a segunda."],
      ["Se não saio, então não chove.", 1, "Contrapositiva: INVERTE E NEGA as duas."],
      ["Se não chove, então não saio.", 2, "Nega sem inverter: não vale."],
      ["Não chove ou saio.", 1, "Nega a primeira OU mantém a segunda."],
      ["Se saio, então chove.", 2, "Inverte sem negar (recíproca): não vale."]]],
    ["mor", "Raciocínio Lógico", "“Todo réu recorreu.”", ["Negação", "Não é a negação"], [
      ["Algum réu não recorreu.", 0, "Nega-se TODO com “pelo menos um NÃO”."],
      ["Nenhum réu recorreu.", 1, "NENHUM é a pegadinha: vai além da negação."],
      ["Existe réu que não recorreu.", 0, "“Existe… que não” = “algum… não”."],
      ["Todo réu não recorreu.", 1, "Diz o mesmo que “nenhum réu recorreu”."]]],
    ["cra", "Língua Portuguesa", "Crase", ["Com crase", "Sem crase"], [
      ["Entregou o processo ___ servidora.", 0, "Entregar A + a servidora. No masculino: AO servidor."],
      ["Começou ___ redigir a sentença.", 1, "Antes de VERBO não há crase."],
      ["Ficaram frente ___ frente.", 1, "Entre palavras REPETIDAS não há crase."],
      ["A audiência começa ___ 14 horas.", 0, "HORA determinada: às 14 horas."],
      ["Referiu-se ___ ela com respeito.", 1, "Antes de PRONOME PESSOAL não há crase."],
      ["Saiu ___ pressas.", 0, "Locução adverbial FEMININA: às pressas."],
      ["O cartório atende de segunda ___ sexta-feira.", 1, "“De… a”: sem artigo no começo, sem artigo no fim."]]],
    ["con", "Língua Portuguesa", "Sentido do conectivo", ["Causa", "Concessão", "Condição", "Conclusão"], [
      ["Embora estivesse doente, trabalhou.", 1, "EMBORA + subjuntivo = concessão: o obstáculo não impede."],
      ["Já que estava doente, faltou.", 0, "JÁ QUE, visto que, uma vez que + indicativo = causa."],
      ["Irei, desde que você me avise.", 2, "DESDE QUE + subjuntivo = condição."],
      ["Estudou muito; portanto, passou.", 3, "PORTANTO, logo, por isso = conclusão."],
      ["Conquanto chovesse, saiu.", 1, "CONQUANTO = embora."],
      ["Estava cansado; não quis, pois, continuar.", 3, "POIS depois do verbo = conclusão."],
      ["Iria, contanto que o convidassem.", 2, "CONTANTO QUE = desde que: condição."]]],
    ["pal", "Língua Portuguesa", "Palavra que completa", ["há", "a", "à"], [
      ["Trabalha aqui ___ dez anos.", 0, "Tempo PASSADO = há (faz)."],
      ["A prova será daqui ___ dois meses.", 1, "Tempo FUTURO ou distância = a."],
      ["O fórum fica ___ dois quilômetros daqui.", 1, "DISTÂNCIA = a."],
      ["O pedido foi feito ___ diretoria.", 2, "Feito A + a diretoria. No masculino: AO diretor."]]],
    ["vir", "Língua Portuguesa", "Vírgula", ["Correta", "Incorreta"], [
      ["Os escreventes do fórum, chegaram cedo.", 1, "Vírgula NÃO separa sujeito e verbo."],
      ["Ontem à tarde, o juiz ouviu as testemunhas.", 0, "Adjunto adverbial DESLOCADO para o início."],
      ["O juiz entregou, a sentença ao escrivão.", 1, "Vírgula NÃO separa verbo e complemento."],
      ["Maria, traga o processo.", 0, "VOCATIVO sempre se isola por vírgula."],
      ["Brasília, capital do país, sedia o STF.", 0, "APOSTO explicativo fica entre vírgulas."]]],
    ["cco", "Informática", "Campos do e-mail", ["Para", "Cc", "Cco"], [
      ["Recebe a cópia sem que os outros destinatários vejam o endereço.", 2, "Cco = cópia OCULTA."],
      ["Recebe cópia, e todos veem o endereço.", 1, "Cc = cópia VISÍVEL."],
      ["Destinatário principal, a quem a mensagem se dirige.", 0, "PARA = principal."]]],
    ["ref", "Informática", "Fórmula do Excel copiada para outra célula", ["$A$1", "A$1", "$A1", "A1"], [
      ["Não muda nem a coluna nem a linha.", 0, "$ antes dos DOIS = absoluta."],
      ["Muda só a coluna.", 1, "$ antes da LINHA trava a linha."],
      ["Muda só a linha.", 2, "$ antes da COLUNA trava a coluna."],
      ["Muda a coluna e a linha.", 3, "Sem $ = relativa."]]]
  ];
  const PM_N = 12, PM_D = [1, 3, 7, 15], pmSem = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const pmFam = id => PM.find(f => f[0] === id) || ctFam(id), pmDias = n => { const d = new Date(today() + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
  const pmLista = () => { const ds = (CONC[alvo()] || {}).disc || {}; return PM.filter(f => ds[f[1]]); };
  const pmVence = () => { const t = today(), l = new Set([...pmLista(), ...ctLista()].map(f => f[0])); return Object.entries((est && est.pm) || {}).filter(([k, v]) => v[1] <= t && l.has(k.split(".")[0]) && (pmFam(k.split(".")[0])[4] || [])[+k.split(".")[1]]).map(x => x[0]); };
  // questão errada cujas alternativas trazem dois ou mais dos institutos parecidos → o par que confundiu
  function pmDaQuestao(q){
    const a = q && q.alternativas ? Object.values(q.alternativas).map(pmSem) : []; if (a.length < 2) return null;
    let m = null, n = 1;
    PM.forEach(f => { if (f[3].some(o => o.length < 7)) return; const k = f[3].filter(o => a.some(t => t.includes(pmSem(o)))).length; if (k > n){ n = k; m = f; } });
    return m;
  }
  function pmBotao(q){ const f = pmDaQuestao(q); return f ? `<div class="row"><button type="button" class="btn sm" data-pares-abre="${f[0]}">⇄ ${esc(f[3].filter(o => Object.values(q.alternativas).some(t => pmSem(t).includes(pmSem(o)))).slice(0, 2).join(" ou "))}? Treinar a diferença</button></div>` : ""; }
  function pmPeso(f){ let w = 1; items.forEach(i => { if (i.dominada || errArq(i)) return; const t = pmSem([i.assunto, i.regra, i.gatilho].join(" ")); if (f[3].filter(o => o.length > 6 && t.includes(pmSem(o))).length) w += 1; }); return Math.min(6, w); }
  function pmMonta(fam){
    if (fam){ const v = new Set(pmVence()), l = shuffle(Object.keys(fam[4]).map(i => fam[0] + "." + i)); return fam[5] ? l.sort((a, b) => v.has(b) - v.has(a)).slice(0, PM_N) : l; }   // fam[5]: tabela de contraste
    const v = shuffle(pmVence()).slice(0, PM_N), l = pmLista().map(f => ({f, r:Math.pow(Math.random(), 1 / pmPeso(f))})).sort((a, b) => b.r - a.r).slice(0, 5).map(x => x.f);
    const novos = shuffle(l.flatMap(f => shuffle(f[4].map((_, i) => f[0] + "." + i)).slice(0, 3))).filter(k => !v.includes(k));
    const out = v.concat(novos).slice(0, PM_N), r = [];   // intercalado: dois do mesmo par só se tocam quando não há outro
    while (out.length){ const u = r.length ? r[r.length - 1].split(".")[0] : "", i = Math.max(0, out.findIndex(k => k.split(".")[0] !== u)); r.push(out.splice(i, 1)[0]); }
    return r;
  }
  function paresAbre(id, so){ const f = id && pmFam(id); folhaAbrir({tipo:"pares", fam:f ? f[0] : "", fila:so ? shuffle(pmVence()).slice(0, PM_N) : pmMonta(f), pos:0, esc:null, ok:0, no:[], volta:new Set(), t0:Date.now(), tt:[]}); }
  function pmResp(i){
    const p = folha, k = p.fila[p.pos], [id, n] = k.split("."), it = pmFam(id)[4][+n], certo = i === it[1], m = est.pm ||= {}, repe = p.volta.has(k); if (p.esc != null) return;
    p.esc = i; if (!repe) p.tt.push((Date.now() - p.t0) / 1000);
    if (certo && !repe){ p.ok++; if (m[k] && m[k][1] <= today()){ const c = m[k][0] + 1; if (c >= PM_D.length) delete m[k]; else m[k] = [c, pmDias(PM_D[c])]; estSalvar(); } }
    if (!certo){ m[k] = [0, pmDias(1)]; estSalvar(); if (!repe) p.no.push(k); p.volta.add(k); p.fila.push(k); }
    folha.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-pm-prox]"); if (b) b.focus({preventScroll:true});
  }
  function pmRender(t, b){
    const p = folha; t.textContent = "Pares que a banca troca";
    if (p.pos >= p.fila.length){
      const n = p.ok + p.no.length, md = p.tt.length ? p.tt.reduce((a, x) => a + x, 0) / p.tt.length : 0;
      b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${n} de primeira</strong><p>${md.toFixed(1).replace(".", ",")} s por decisão${md <= 10 ? "" : " (na prova, o par se decide em menos de 10 s)"}</p>${p.no.length ? `<h4>Voltam amanhã</h4><ul>${p.no.map(k => { const f = pmFam(k.split(".")[0]), it = f[4][+k.split(".")[1]]; return `<li><b>${esc(f[3][it[1]])}</b><span>${esc(it[2])}</span></li>`; }).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-pm-mais>Mais uma rodada</button>${CT.some(t => t[0] === p.fam) ? `<button type="button" class="btn" data-ct="${p.fam}">Ver a tabela</button>` : ""}<button type="button" class="btn" data-ouvido>De ouvido</button><button type="button" class="btn" data-pm-sai>Fechar</button></div></div>`; return; }
    const k = p.fila[p.pos], [id, n] = k.split("."), f = pmFam(id), it = f[4][+n], r = p.esc != null;
    b.innerHTML = `<div class="pm"><div class="pm-cab"><span>${esc(f[1])} · ${esc(f[2])}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="pm-sit">${esc(it[0])}</p>
      <div class="pm-op" role="group" aria-label="Escolha">${f[3].map((o, i) => `<button type="button" data-pm="${i}" class="${r ? i === it[1] ? "certa" : i === p.esc ? "errada" : "apaga" : ""}"${r ? " disabled" : ""}>${esc(o)}${r && i === it[1] ? " ✓" : r && i === p.esc ? " ✗" : ""}</button>`).join("")}</div>
      ${r ? `<div class="pm-pq" role="status">${esc(it[2])}</div><button type="button" class="btn big primary" data-pm-prox>${p.pos + 1 < p.fila.length ? "Próximo" : "Ver resultado"}</button>${f[5] ? `<button type="button" class="btn ghost" data-ct="${f[0]}">Ver a tabela</button>` : ""}` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    if (!folha || folha.tipo !== "pares") return; const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.pm != null) pmResp(+x.dataset.pm);
    else if (x.dataset.pmProx != null){ folha.pos++; folha.esc = null; folha.t0 = Date.now(); folhaRender(); }
    else if (x.dataset.pmMais != null) paresAbre(folha.fam); else if (x.dataset.pmSai != null) folhaFechar();
  });
  document.addEventListener("keydown", e => { if (!folha || folha.tipo !== "pares" || folha.esc != null || e.ctrlKey || e.metaKey || e.altKey) return; const b = /^[1-5]$/.test(e.key) && document.querySelector(`#sheet-body [data-pm="${e.key - 1}"]`); if (b){ e.preventDefault(); b.click(); } });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-pares-abre]"); if (x){ e.preventDefault(); paresAbre(x.dataset.paresAbre); } });
