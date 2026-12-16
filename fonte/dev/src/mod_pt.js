  // 10/12/2026 (v234): Português sem IA — crase, regência, concordância e colocação pronominal no formato Vunesp ("assinale a
  // alternativa em que … está de acordo com a norma-padrão"). Banco fechado de pares certo/errado, só casos de regra pacífica da
  // gramática normativa (nada de uso controverso); cada frase errada traz a forma certa e a regra.
  const PT_PARES = {
    crase:{nome:"o sinal indicativo de crase está empregado", ass:"Crase", it:[
      ["Entregou o relatório à diretora do cartório.", "Entregou o relatório a diretora do cartório.", "Entregar algo A alguém + artigo A (a diretora) = À.", "Troque por masculino: “ao diretor” → no feminino é “à”."],
      ["A reunião começará às 14 horas.", "A reunião começará as 14 horas.", "Hora determinada leva crase: às 14 horas.", "Hora exata = “às”."],
      ["O escrevente começou a redigir a ata.", "O escrevente começou à redigir a ata.", "Antes de verbo não há crase.", "Verbo depois do “a” = sem crase."],
      ["O pagamento foi feito a prazo.", "O pagamento foi feito à prazo.", "Antes de palavra masculina não há crase.", "Masculino depois do “a” = sem crase."],
      ["O processo foi remetido a Vossa Excelência.", "O processo foi remetido à Vossa Excelência.", "Pronome de tratamento (exceto senhora, senhorita, dona) não aceita artigo: sem crase.", "“Vossa/Sua Excelência” = sem crase."],
      ["As partes ficaram frente a frente na audiência.", "As partes ficaram frente à frente na audiência.", "Entre palavras repetidas não há crase.", "Palavra repetida (frente a frente, cara a cara) = sem crase."],
      ["Os prazos serão contados a partir de amanhã.", "Os prazos serão contados à partir de amanhã.", "“A partir de”: “partir” é verbo, sem crase.", "“a partir de” nunca tem crase."],
      ["À medida que os autos chegavam, eram autuados.", "A medida que os autos chegavam, eram autuados.", "Locução feminina adverbial/conjuntiva leva crase: à medida que, às vezes, à noite.", "Locução feminina (à medida que, às pressas) = crase."],
      ["O advogado referiu-se a esta decisão.", "O advogado referiu-se à esta decisão.", "Antes de “esta/essa” não há crase (não aceitam artigo).", "“esta/essa” depois do “a” = sem crase."],
      ["O oficial enviou o mandado a ela.", "O oficial enviou o mandado à ela.", "Antes de pronome pessoal não há crase.", "“a ela, a mim, a você” = sem crase."],
      ["Nas férias, ela irá a Curitiba.", "Nas férias, ela irá à Curitiba.", "Cidade sem artigo (volto de Curitiba) = sem crase.", "“Volto DE” = sem crase; “volto DA” = crase."],
      ["Nas férias, ela irá à Bahia.", "Nas férias, ela irá a Bahia.", "Lugar com artigo (volto da Bahia) = crase.", "“Volto DA” = crase."],
      ["A servidora se dirigiu àquele balcão.", "A servidora se dirigiu aquele balcão.", "Dirigir-se A + aquele = àquele.", "Verbo pede “a” + aquele/aquela = àquele/àquela."],
      ["Os autos foram devolvidos a uma servidora.", "Os autos foram devolvidos à uma servidora.", "Antes de artigo indefinido (uma) não há crase.", "“a uma” = sem crase."],
      ["O réu chegou a cavalo.", "O réu chegou à cavalo.", "Antes de palavra masculina não há crase.", "Masculino = sem crase."],
      ["O advogado referiu-se às decisões anteriores.", "O advogado referiu-se as decisões anteriores.", "Referir-se A + artigo AS = ÀS.", "Plural feminino depois de verbo que pede “a” = “às”."],
      ["O servidor saiu às pressas.", "O servidor saiu as pressas.", "Locução adverbial feminina leva crase: às pressas, à noite, às vezes.", "Locução feminina = crase."],
      ["A petição fez referência à lei de 1995.", "A petição fez referência a lei de 1995.", "Referência A + a lei (determinada) = à lei.", "Troque por masculino: “ao decreto” → “à lei”."]]},
    reg:{nome:"a regência está", ass:"Regência verbal e nominal", it:[
      ["Os estudantes assistiram ao julgamento.", "Os estudantes assistiram o julgamento.", "Assistir (ver) pede preposição A: assistir ao julgamento.", "Assistir = ver → “assistir a”."],
      ["Prefiro o trabalho presencial ao remoto.", "Prefiro mais o trabalho presencial do que o remoto.", "Preferir algo A algo (sem “mais” e sem “do que”).", "Preferir = “X a Y”."],
      ["Todos devem obedecer ao regulamento.", "Todos devem obedecer o regulamento.", "Obedecer (e desobedecer) pede preposição A.", "Obedecer → “obedecer a”."],
      ["O candidato aspirava ao cargo de escrevente.", "O candidato aspirava o cargo de escrevente.", "Aspirar (desejar) pede preposição A; aspirar (sorver) não.", "Aspirar = desejar → “aspirar a”."],
      ["O atraso implicará multa.", "O atraso implicará em multa.", "Implicar (acarretar) não pede preposição.", "Implicar = acarretar → sem “em”."],
      ["Chegamos ao fórum cedo.", "Chegamos no fórum cedo.", "Chegar (e ir) pede preposição A: chegar ao, ir à.", "Chegar/ir → “a”, nunca “em”."],
      ["Esqueci o prazo da contestação.", "Esqueci do prazo da contestação.", "Esquecer sem pronome não pede preposição; esquecer-se pede DE.", "Sem “me” → sem “de”; com “me” → com “de”."],
      ["Simpatizo com o novo chefe.", "Simpatizo-me com o novo chefe.", "Simpatizar não é pronominal: simpatizar com.", "Simpatizar nunca leva “me/se”."],
      ["O cargo a que aspiro exige dedicação.", "O cargo que aspiro exige dedicação.", "O relativo leva a preposição do verbo: aspirar A → a que.", "Pergunte ao verbo: quem aspira, aspira A algo."],
      ["Este é o processo de que lhe falei.", "Este é o processo que lhe falei.", "Falar DE algo → de que.", "Quem fala, fala DE algo → “de que”."],
      ["Informei-o de que a audiência foi adiada.", "Informei-lhe de que a audiência foi adiada.", "Informar alguém DE algo (o + de) ou algo A alguém (lhe + sem de).", "“lhe” + “de que” juntos = errado."],
      ["O juiz procedeu à leitura da sentença.", "O juiz procedeu a leitura da sentença.", "Proceder (dar início) pede preposição A: procedeu à leitura.", "Proceder = iniciar → “proceder a”."],
      ["Ninguém namora uma colega de setor sem que todos saibam.", "Ninguém namora com uma colega de setor sem que todos saibam.", "Namorar não pede preposição (namorar alguém).", "Namorar → sem “com”."]]},
    conc:{nome:"a concordância está", ass:"Concordância verbal e nominal", it:[
      ["Faz dois anos que ele trabalha no fórum.", "Fazem dois anos que ele trabalha no fórum.", "Fazer indicando tempo é impessoal: fica no singular.", "Fazer + tempo decorrido = singular."],
      ["Havia muitos processos atrasados.", "Haviam muitos processos atrasados.", "Haver (existir) é impessoal: singular.", "Haver = existir → singular."],
      ["Vendem-se salas comerciais.", "Vende-se salas comerciais.", "Verbo transitivo direto + SE (voz passiva): concorda com o sujeito (salas).", "VTD + se → plural se o sujeito é plural."],
      ["Precisa-se de escreventes.", "Precisam-se de escreventes.", "Verbo com preposição + SE (índice de indeterminação): singular.", "Verbo + preposição + se → singular."],
      ["Seguem anexas as cópias do processo.", "Segue anexo as cópias do processo.", "Anexo concorda com o substantivo (as cópias anexas).", "Anexo/incluso/obrigado concordam."],
      ["A servidora ficou meio cansada.", "A servidora ficou meia cansada.", "Meio = um pouco (advérbio) é invariável.", "Meio + adjetivo = invariável."],
      ["Havia bastantes provas nos autos.", "Havia bastante provas nos autos.", "Bastante antes de substantivo é adjetivo e concorda.", "Bastante + substantivo plural = bastantes."],
      ["Devem existir outras soluções.", "Deve existir outras soluções.", "Existir é pessoal: o auxiliar concorda com o sujeito (soluções).", "Existir ≠ haver: existir vai ao plural."],
      ["Mais de um candidato faltou à prova.", "Mais de um candidato faltaram à prova.", "“Mais de um” leva o verbo ao singular.", "“Mais de um” = singular."],
      ["É proibida a entrada de animais.", "É proibido a entrada de animais.", "Com artigo (a entrada), o adjetivo concorda; sem artigo, fica invariável (é proibido entrada).", "Tem artigo? Concorda."],
      ["Já são onze horas.", "Já é onze horas.", "Ser indicando hora concorda com o número.", "Hora: “é uma hora”, “são onze horas”."],
      ["Elas mesmas assinaram o termo.", "Elas mesmo assinaram o termo.", "Mesmo (= próprio) concorda: elas mesmas.", "Mesmo = próprio → concorda."],
      ["Fui eu que assinei o ofício.", "Fui eu que assinou o ofício.", "Com “que”, o verbo concorda com o antecedente (eu assinei).", "“eu que” → verbo na 1ª pessoa."],
      ["Tratava-se de questões complexas.", "Tratavam-se de questões complexas.", "Tratar-se de é impessoal: fica no singular.", "“Trata-se de” = sempre singular."],
      ["— Muito obrigada — disse a servidora.", "— Muito obrigado — disse a servidora.", "Obrigado concorda com quem agradece (mulher: obrigada).", "Quem fala é mulher? “obrigada”."]]},
    pont:{nome:"a pontuação está", ass:"Pontuação", it:[
      ["Os servidores do cartório entregaram os relatórios.", "Os servidores do cartório, entregaram os relatórios.", "Não se separa o sujeito do verbo por vírgula.", "Vírgula entre sujeito e verbo = errado."],
      ["A decisão que o juiz proferiu ontem foi publicada.", "A decisão que o juiz proferiu ontem, foi publicada.", "Sujeito longo continua sendo sujeito: sem vírgula antes do verbo.", "Sujeito longo + vírgula + verbo = errado."],
      ["O juiz deferiu o pedido do autor.", "O juiz deferiu, o pedido do autor.", "Não se separa o verbo do complemento por vírgula.", "Vírgula entre verbo e objeto = errado."],
      ["Senhor diretor, o prazo terminou.", "Senhor diretor o prazo terminou.", "O vocativo é sempre isolado por vírgula.", "Chamou alguém (vocativo) = vírgula."],
      ["Brasília, a capital federal, sedia o Supremo.", "Brasília, a capital federal sedia o Supremo.", "Aposto explicativo vai entre vírgulas (abre e fecha).", "Abriu vírgula no aposto? Feche."],
      ["Comprou papel, canetas, grampos e envelopes.", "Comprou papel canetas, grampos e envelopes.", "Separam-se por vírgula os termos de uma enumeração.", "Lista = vírgula entre os itens."],
      ["Pedimos ao juiz que reconsiderasse a decisão.", "Pedimos ao juiz, que reconsiderasse a decisão.", "Não se separa o verbo da oração que é seu complemento.", "“que” completando o verbo = sem vírgula."],
      ["O relatório foi entregue ao juiz pela servidora.", "O relatório foi entregue, ao juiz pela servidora.", "Não se separa o verbo do complemento por vírgula.", "Vírgula entre verbo e complemento = errado."]]},
    rel:{nome:"o emprego do pronome relativo está", ass:"Pronomes relativos", it:[
      ["O processo cujo autor faleceu foi suspenso.", "O processo cujo o autor faleceu foi suspenso.", "Depois de “cujo” não se usa artigo.", "“cujo o / cuja a” = errado."],
      ["Este é o servidor a quem me referi.", "Este é o servidor que me referi.", "Referir-se A: o relativo leva a preposição (a quem / ao qual).", "Verbo pede preposição? Ela vem antes do relativo."],
      ["Esta é a decisão de que discordo.", "Esta é a decisão que discordo.", "Discordar DE: de que / da qual.", "Quem discorda, discorda DE algo."],
      ["Este é o fórum em que trabalho.", "Este é o fórum que trabalho.", "Trabalhar EM um lugar: em que / onde.", "Lugar físico + “trabalhar em” = em que / onde."],
      ["Houve um período em que os prazos ficaram suspensos.", "Houve um período onde os prazos ficaram suspensos.", "“Onde” só para lugar; tempo pede “em que”.", "“onde” com tempo = errado."],
      ["A lei a que o juiz se referiu foi revogada.", "A lei que o juiz se referiu foi revogada.", "Referir-se A: a que / à qual.", "Referir-se → “a que”."],
      ["Os candidatos cujas notas foram anuladas recorreram.", "Os candidatos cujas as notas foram anuladas recorreram.", "“Cujo” concorda com o possuído e dispensa artigo.", "“cujas as” = errado."]]},
    // 16/12/2026: pronomes (erros reincidentes dele no QC de 14/12: VTD pede o/a e nunca lhe, damo-nos, comê-lo)
    pron:{nome:"o emprego do pronome está", ass:"Pronomes oblíquos e de tratamento", it:[
      ["O juiz cumprimentou-o ao fim da audiência.", "O juiz cumprimentou-lhe ao fim da audiência.", "Cumprimentar é transitivo direto: pede o/a, nunca lhe.", "Verbo sem preposição (VTD) → o/a."],
      ["Não o vi no fórum ontem.", "Não lhe vi no fórum ontem.", "Ver é transitivo direto: ver alguém → o/a.", "Ver/encontrar/convidar alguém → o/a, nunca lhe."],
      ["Encontrei-a no corredor do fórum.", "Encontrei-lhe no corredor do fórum.", "Encontrar é transitivo direto: pede o/a.", "Encontrar alguém → o/a."],
      ["Entreguei-lhe os autos ontem.", "Entreguei-o os autos ontem.", "Entregar algo a alguém: quem recebe vira lhe.", "Já tem objeto (os autos)? A pessoa vira lhe."],
      ["O escrevente conferiu os autos e arquivou-os.", "O escrevente conferiu os autos e arquivou-lhes.", "Arquivar é transitivo direto: os autos → os.", "Coisa sem preposição → o/a/os/as."],
      ["É preciso analisá-lo com cuidado.", "É preciso analisar-lo com cuidado.", "Verbo terminado em r, s ou z perde a consoante, e o pronome vira lo/la.", "Infinitivo + o → analisá-lo, comê-lo."],
      ["Entregaram-no ao oficial de justiça.", "Entregaram-o ao oficial de justiça.", "Verbo terminado em som nasal (-m, -ão, -õe): o pronome vira no/na.", "Terminou em -m/-ão/-õe → -no/-na."],
      ["Damo-nos por satisfeitos com a decisão.", "Damos-nos por satisfeitos com a decisão.", "1ª pessoa do plural + nos: cai o -s final do verbo.", "-mos + nos → -mo-nos."],
      ["Precisamos resolvê-lo ainda hoje.", "Precisamos resolver ele ainda hoje.", "Pronome reto (ele) não é objeto direto: resolvê-lo.", "Verbo + ele/ela como objeto = errado."],
      ["Eu o vi saindo do cartório.", "Eu vi ele saindo do cartório.", "Pronome reto não funciona como objeto direto: o vi.", "“vi ele” = errado."],
      ["O processo é para eu analisar até amanhã.", "O processo é para mim analisar até amanhã.", "Sujeito de verbo no infinitivo é pronome reto: para eu fazer.", "“para mim” + infinitivo = errado."],
      ["Não há desavença entre mim e o réu.", "Não há desavença entre eu e o réu.", "Depois de preposição, pronome oblíquo tônico: entre mim e ele.", "Preposição + eu (sem infinitivo) = errado."],
      ["Vossa Excelência deve assinar o seu despacho.", "Vossa Excelência deveis assinar o vosso despacho.", "Pronome de tratamento: verbo e possessivo na 3ª pessoa.", "Vossa Excelência + vós/vosso = errado."]]},
    col:{nome:"a colocação pronominal está", ass:"Colocação pronominal", it:[
      ["Nunca se esqueça dos prazos.", "Nunca esqueça-se dos prazos.", "Palavra negativa atrai o pronome (próclise).", "Não/nunca/jamais → pronome antes do verbo."],
      ["Disseram-me que o prazo acabou.", "Me disseram que o prazo acabou.", "Não se inicia frase com pronome oblíquo átono.", "Frase começando com “me/te/se” = errado."],
      ["Espero que nos avisem a tempo.", "Espero que avisem-nos a tempo.", "Conjunção subordinativa (que) atrai o pronome.", "“que” antes do verbo → próclise."],
      ["Quem lhe entregou o mandado?", "Quem entregou-lhe o mandado?", "Pronome interrogativo atrai o pronome.", "Quem/que/onde → próclise."],
      ["Entregar-lhe-ei o ofício amanhã.", "Entregarei-lhe o ofício amanhã.", "Futuro do presente/pretérito não aceita ênclise: mesóclise ou próclise.", "Futuro → nunca pronome depois do verbo."],
      ["Não o encontrei no cartório.", "Não encontrei-o no cartório.", "Palavra negativa atrai o pronome.", "“não” → próclise."],
      ["Tudo se resolveu na audiência.", "Tudo resolveu-se na audiência.", "Pronome indefinido (tudo, ninguém) atrai o pronome.", "Tudo/ninguém/alguém → próclise."],
      ["Ninguém me avisou da mudança.", "Ninguém avisou-me da mudança.", "Pronome indefinido negativo (ninguém) atrai o pronome.", "Ninguém/nada → próclise."]]}};
  const PT_ASS = {rel:/relativ/i, pont:/pontua/i, crase:/crase/i, reg:/reg[êe]ncia/i, conc:/concord/i, pron:/obl[íi]quo|pronomes? (pessoa|reto|de tratamento)|emprego d[oe]s? pronome/i, col:/coloca[çc][ãa]o/i};
  function ptTema(ass){ const k = Object.keys(PT_ASS).find(k => PT_ASS[k].test(ass || "")); return k || null; }
  // 16/12/2026: assunto do QC com dois temas ("Colocação Pronominal, Pronomes pessoais oblíquos"): sorteia entre eles
  const ptTemas = ass => Object.keys(PT_ASS).filter(k => PT_ASS[k].test(ass || ""));
  function ptQuestao(tema, nAlts){
    const T = PT_PARES[tema], its = T.it.slice().sort(() => Math.random() - 0.5).slice(0, nAlts), inv = espDuro || Math.random() < 0.3;
    const alts = its.map((p, i) => ({p, ok:i === 0, s:(i === 0) !== inv ? p[0] : p[1]})).sort(() => Math.random() - 0.5);
    return {T, inv, alts, alvo:its[0]};
  }
  function siPortugues(r, slot, ger){
    const tg = String(ger || "").split(":")[1], ts = ptTemas(slot.assunto), TL = ["crase", "reg", "conc", "col", "pont", "rel", "pron"];
    const tema = (tg && PT_PARES[tg] ? tg : null) || (ts.length ? ts[Math.floor(Math.random() * ts.length)] : null) || (!slot.assunto || slot.inc ? TL[Math.floor(Math.random() * TL.length)] : null); if (!tema) return null;
    const L = LETTERS.slice(0, r.cfg.alts), g = ptQuestao(tema, L.length), gab = L[g.alts.findIndex(a => a.ok)], a0 = g.alvo;
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, ptpar:true, ger:`pt:${tema}`,
      disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && !slot.inc && (ts.length || (tg && PT_PARES[tg])) ? String(slot.assunto) : g.T.ass, pedido:String(slot.assunto || ""), inc:!slot.assunto,
      texto_base:"", enunciado:`Assinale a alternativa em que ${g.T.nome} ${g.inv ? "em desacordo" : "de acordo"} com a norma-padrão da língua portuguesa.`,
      alternativas:Object.fromEntries(g.alts.map((a, i) => [L[i], a.s])), gabarito:gab,
      comentarios:Object.fromEntries(g.alts.map((a, i) => [L[i], (a.ok ? "Certa. " : "Errada. ") + (a.s === a.p[0] ? "Frase correta" : `Frase errada (correto: “${a.p[0]}”)`) + `: ${a.p[2]}`])),
      regra:a0[2], gatilho:a0[3], fonte:"Gramática normativa (regra pacífica; banco fechado da Central)", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  function siPortuguesCE(o, a, n, forca){
    const tema = ptTema(a.tema) || (forca ? forca[0] : null), ks = forca || (tema ? ptTemas(a.tema) : Object.keys(PT_PARES)), out = [], us = new Set();
    for (let k = 0; k < (n || 4) * 3 && out.length < (n || 4); k++){
      const t = ks[Math.floor(Math.random() * ks.length)], p = PT_PARES[t].it[Math.floor(Math.random() * PT_PARES[t].it.length)]; if (us.has(p[0])) continue; us.add(p[0]);
      const certo = Math.random() < 0.45;
      out.push({disc:a.disc, tema:tema ? a.tema : PT_PARES[t].ass, af:`De acordo com a norma-padrão, está correta a frase: “${certo ? p[0] : p[1]}”`, gab:certo ? "C" : "E",
        just:certo ? `Certo: ${p[2]}` : `Errado: o correto é “${p[0]}”. ${p[2]}`, regra:p[2], fonte:"Gramática normativa", resp:null, check:{gab:certo ? "C" : "E", semIa:true}, saved:false, base:null, ctxLei:"", semIa:true});
    }
    return out;
  }
