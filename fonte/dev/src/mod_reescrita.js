  // 24/12/2026 (v434): reescrita com pronome e flexão verbal sem IA, dois pontos que voltam nos erros de Português dele.
  // rsQuestao monta a frase, troca o complemento pelo pronome e gera as erradas pela regra que cada uma quebra (o/lhe, lo, no, próclise,
  // mesóclise, pronome reto). Só verbos de regência pacífica. A flexão verbal entra em PT_PARES (tema "verb") e serve também ao Caça ao erro.
  PT_PARES.verb = {nome:"a flexão verbal está", ass:"Flexão verbal", it:[
    ["Se o advogado intervier, a audiência será suspensa.", "Se o advogado intervir, a audiência será suspensa.", "Intervir segue vir: futuro do subjuntivo “intervier”.", "Intervir = vir: se vier → se intervier."],
    ["O segurança interveio na discussão.", "O segurança interviu na discussão.", "Intervir segue vir: ele veio → ele interveio.", "“interviu” não existe: troque por “veio”."],
    ["Quando você vir o juiz, entregue o ofício.", "Quando você ver o juiz, entregue o ofício.", "Futuro do subjuntivo de VER: quando eu vir.", "“Quando/se” + ver = VIR."],
    ["Quando ele vier ao fórum, avise a diretora.", "Quando ele vir ao fórum, avise a diretora.", "Futuro do subjuntivo de VIR: quando ele vier.", "“Quando/se” + vir = VIER."],
    ["Se a testemunha se mantiver em silêncio, registre.", "Se a testemunha se manter em silêncio, registre.", "Manter segue ter: se tiver → se mantiver.", "Derivado de TER: -tiver."],
    ["O policial deteve o suspeito na porta.", "O policial deteu o suspeito na porta.", "Deter segue ter: ele teve → ele deteve.", "Derivado de TER: -teve."],
    ["Se o réu propuser um acordo, avise o autor.", "Se o réu propor um acordo, avise o autor.", "Propor segue pôr: se puser → se propuser.", "Derivado de PÔR: -puser."],
    ["Quando a banca dispuser dos dados, publicará a lista.", "Quando a banca dispor dos dados, publicará a lista.", "Dispor segue pôr: quando puser → quando dispuser.", "Derivado de PÔR: -puser."],
    ["Se couber recurso, o prazo será de quinze dias.", "Se caber recurso, o prazo será de quinze dias.", "Futuro do subjuntivo de CABER: se couber.", "“Se/quando” não usa o infinitivo dos irregulares: couber."],
    ["Quando souber o resultado, telefone.", "Quando saber o resultado, telefone.", "Futuro do subjuntivo de SABER: quando souber.", "Tire do “eles souberam”: corte o -am → souber."],
    ["Quem trouxer o documento será atendido.", "Quem trazer o documento será atendido.", "Futuro do subjuntivo de TRAZER: trouxer.", "“eles trouxeram” sem o -am = trouxer."],
    ["Se o perito fizer o laudo, junte-o aos autos.", "Se o perito fazer o laudo, junte-o aos autos.", "Futuro do subjuntivo de FAZER: fizer.", "“eles fizeram” sem o -am = fizer."],
    ["Quem quiser certidão deve pagar a taxa.", "Quem querer certidão deve pagar a taxa.", "Futuro do subjuntivo de QUERER: quiser.", "“eles quiseram” sem o -am = quiser (com S)."],
    ["O autor requereu a produção de provas.", "O autor requis a produção de provas.", "Requerer é regular no pretérito perfeito: requereu.", "REQUERER não segue querer: requereu, requeresse."],
    ["O dono reouve os bens furtados.", "O dono reaveu os bens furtados.", "Reaver segue haver, nas formas com V: houve → reouve.", "Reaver = haver de novo: houve → reouve."],
    ["A comissão previu o aumento de inscritos.", "A comissão preveu o aumento de inscritos.", "Prever segue ver: ele viu → ele previu.", "Derivado de VER: -viu."],
    ["O fundo proveu os recursos da obra.", "O fundo proviu os recursos da obra.", "Prover não segue ver no pretérito perfeito: proveu.", "PROVER: proveu. PREVER: previu."],
    ["Se as partes se ativessem ao pedido, haveria acordo.", "Se as partes se atessem ao pedido, haveria acordo.", "Ater-se segue ter: se tivessem → se ativessem.", "Derivado de TER: -tivesse."],
    ["Se o chefe retivesse os autos, haveria atraso.", "Se o chefe retesse os autos, haveria atraso.", "Reter segue ter: se tivesse → se retivesse.", "Derivado de TER: -tivesse."],
    ["Se interviessem a tempo, evitariam o dano.", "Se intervissem a tempo, evitariam o dano.", "Intervir segue vir: se viessem → se interviessem.", "Derivado de VIR: -viesse."],
    ["O acordo satisfez as duas partes.", "O acordo satisfazeu as duas partes.", "Satisfazer segue fazer: ele fez → ele satisfez.", "Troque por fazer: fez → satisfez."],
    ["As testemunhas se contradisseram na audiência.", "As testemunhas se contradizeram na audiência.", "Contradizer segue dizer: disseram → contradisseram.", "Derivado de DIZER: -disseram."],
    ["Eles vêm ao cartório toda semana.", "Eles vem ao cartório toda semana.", "Vir, 3ª pessoa do plural: eles vêm (com acento).", "Ele vem, eles vêm. Ele tem, eles têm."],
    ["O contrato contém duas cláusulas novas.", "O contrato contêm duas cláusulas novas.", "Derivado de ter no singular: contém (agudo). Plural: contêm.", "Singular = agudo (contém); plural = circunflexo (contêm)."],
    ["Eles leem as decisões com atenção.", "Eles lêm as decisões com atenção.", "Ler, 3ª pessoa do plural: leem, com EE e sem acento.", "Crer, dar, ler, ver: creem, deem, leem, veem."],
    ["Espero que vocês deem o recado ao juiz.", "Espero que vocês dão o recado ao juiz.", "Depois de “espero que” usa-se o subjuntivo: deem.", "Desejo ou dúvida + “que” = subjuntivo."],
    ["É preciso que o servidor medeie o conflito.", "É preciso que o servidor media o conflito.", "Mediar segue odiar: que ele odeie → que ele medeie.", "MARIO (mediar, ansiar, remediar, incendiar, odiar) = -eie."],
    ["Aguardamos que eles averíguem os fatos.", "Aguardamos que eles averiguam os fatos.", "Depois de “aguardamos que” usa-se o subjuntivo: averíguem.", "Verbo de espera + “que” = subjuntivo."]]};
  PT_ASS.verb = /conjuga|flex[ãa]o (do |de |dos )?verb|tempos? verb|futuro do subjuntivo/i; CA_NOME.verb = "flexão verbal";
  const RS_COISA = [["o relatório", "o"], ["a ata", "a"], ["os autos", "os"], ["as pastas", "as"], ["o documento", "o"], ["as certidões", "as"], ["os mandados", "os"], ["a planilha", "a"]];
  const RS_GENTE = [["o estagiário", "o"], ["a testemunha", "a"], ["os candidatos", "os"], ["as servidoras", "as"], ["o advogado", "o"], ["a escrivã", "a"], ["os peritos", "os"]];
  const RS_VTD = [["conferir", "conferiu", "conferiram", 0], ["localizar", "localizou", "localizaram", 0], ["revisar", "revisou", "revisaram", 0], ["corrigir", "corrigiu", "corrigiram", 0], ["guardar", "guardou", "guardaram", 0], ["ler", "leu", "leram", 0], ["receber", "recebeu", "receberam", 0],
    ["encontrar", "encontrou", "encontraram", 1], ["procurar", "procurou", "procuraram", 1], ["elogiar", "elogiou", "elogiaram", 1], ["convidar", "convidou", "convidaram", 1], ["cumprimentar", "cumprimentou", "cumprimentaram", 1]];
  const RS_VTI = [["obedecer", "obedeceu", "obedeceram"], ["responder", "respondeu", "responderam"], ["telefonar", "telefonou", "telefonaram"], ["agradecer", "agradeceu", "agradeceram"]];
  const RS_S1 = ["O escrevente", "A diretora", "O oficial", "A assistente"], RS_S3 = ["Os servidores", "As assistentes", "Os oficiais"];
  const RS_A1 = [["Ninguém", "“ninguém”"], ["Alguém", "“alguém”"], ["O escrevente não", "“não”"], ["A diretora nunca", "“nunca”"], ["O oficial já", "“já”"], ["A assistente sempre", "“sempre”"], ["Foi a diretora que", "“que”"]];
  const RS_MODO = ["atr", "atr", "neu", "nas", "nas", "inf", "inf", "ind", "iat", "bit", "mes"];
  const rsReto = {o:"ele", a:"ela", os:"eles", as:"elas"}, rsAo = {o:"ao", a:"à", os:"aos", as:"às"}, rsUm = l => l[Math.floor(Math.random() * l.length)];
  const rsInf = v => v.slice(0, -2) + ({ar:"á", er:"ê", ir:"i"})[v.slice(-2)];
  const rsA = o => rsAo[o[1]] + o[0].slice(o[1].length);
  function rsQuestao(m0){
    const m = m0 || rsUm(RS_MODO), F = {reto:"pronome reto (ele, ela) não serve de complemento", lhe:"o verbo não pede preposição: o complemento é o, a, os, as", o:"o verbo pede a preposição “a”: o complemento é lhe, lhes", num:"o pronome não concorda em número com o termo substituído"};
    const vtd = rsUm(RS_VTD), ob = rsUm(vtd[3] ? RS_GENTE : RS_COISA), p = ob[1], pl = p.length > 1, lhe = pl ? "lhes" : "lhe", vti = rsUm(RS_VTI), gen = rsUm(RS_GENTE), gp = gen[1], gpl = gp.length > 1, glhe = gpl ? "lhes" : "lhe", gout = gpl ? "lhe" : "lhes";
    if (m === "atr"){ const [s, w] = rsUm(RS_A1), v = vtd[1]; return {m, fr:`${s} ${v} ${ob[0]}.`, t:ob[0], ok:`${s} ${p} ${v}.`, err:[[`${s} ${v}-${p}.`, `${w} atrai o pronome para antes do verbo`], [`${s} ${lhe} ${v}.`, F.lhe], [`${s} ${v} ${rsReto[p]}.`, F.reto], [`${s} ${v}-${lhe}.`, `${w} atrai o pronome, e ${F.lhe}`]],
      rg:`${cxCap(vtd[0], true)} algo ou alguém: complemento sem preposição = o, a, os, as. A palavra ${w} atrai o pronome: próclise.`, gt:"Duas perguntas: o verbo pede preposição? Há palavra que atrai antes dele?"}; }
    if (m === "neu"){ const s = rsUm(RS_S1), v = vtd[1]; return {m, fr:`${s} ${v} ${ob[0]}.`, t:ob[0], ok:`${s} ${v}-${p}.`, err:[[`${s} ${v}-${lhe}.`, F.lhe], [`${s} ${v} ${rsReto[p]}.`, F.reto], [`${s} ${v}-l${p}.`, "“lo, la” só depois de verbo terminado em r, s ou z"], [`${s} ${v}-n${p}.`, "“no, na” só depois de verbo terminado em som nasal"]],
      rg:"Verbo terminado em vogal ou ditongo oral + complemento sem preposição = o, a, os, as, sem mudança.", gt:"Terminou em vogal? O pronome fica igual: conferiu-o."}; }
    if (m === "nas"){ const s = rsUm(RS_S3), v = vtd[2]; return {m, fr:`${s} ${v} ${ob[0]}.`, t:ob[0], ok:`${s} ${v}-n${p}.`, err:[[`${s} ${v}-${p}.`, "depois de som nasal, o pronome vira no, na, nos, nas"], [`${s} ${v}-l${p}.`, "“lo, la” só depois de verbo terminado em r, s ou z"], [`${s} ${v}-${lhe}.`, F.lhe], [`${s} ${v} ${rsReto[p]}.`, F.reto]],
      rg:"Verbo terminado em som nasal (-m, -ão, -õe): o pronome vira no, na, nos, nas.", gt:"Terminou em -m? Entra o N: conferiram-no."}; }
    if (m === "inf"){ const c = rsUm(["É preciso", "O chefe mandou", "Falta apenas", "Cabe ao servidor"]), v = vtd[0]; return {m, fr:`${c} ${v} ${ob[0]}.`, t:ob[0], ok:`${c} ${rsInf(v)}-l${p}.`, err:[[`${c} ${v}-l${p}.`, "o “r” do infinitivo cai antes de lo, la, los, las"], [`${c} ${v}-${p}.`, "depois de r, o pronome vira lo, la, los, las, e o “r” cai"], [`${c} ${v}-${lhe}.`, F.lhe], [`${c} ${v} ${rsReto[p]}.`, F.reto]],
      rg:"Verbo terminado em r, s ou z + o, a, os, as: cai a consoante e o pronome vira lo, la, los, las (revisá-lo, recebê-lo, conferi-lo).", gt:"Infinitivo + pronome: corta o R e põe o L."}; }
    if (m === "ind"){ const s = rsUm(RS_S1), v = vti[1]; return {m, fr:`${s} ${v} ${rsA(gen)}.`, t:rsA(gen), ok:`${s} ${v}-${glhe}.`, err:[[`${s} ${v}-${gp}.`, F.o], [`${s} ${v}-${gout}.`, F.num], [`${s} ${v} ${rsReto[gp]}.`, F.reto], [`${s} ${v}-l${gp}.`, F.o]],
      rg:`${cxCap(vti[0], true)} A alguém: complemento com preposição, pessoa = lhe, lhes.`, gt:"Tem “ao, à, aos, às” antes da pessoa? Entra LHE, no mesmo número."}; }
    if (m === "iat"){ const [s, w] = rsUm(RS_A1), v = vti[1]; return {m, fr:`${s} ${v} ${rsA(gen)}.`, t:rsA(gen), ok:`${s} ${glhe} ${v}.`, err:[[`${s} ${v}-${glhe}.`, `${w} atrai o pronome para antes do verbo`], [`${s} ${gp} ${v}.`, F.o], [`${s} ${v} ${rsReto[gp]}.`, F.reto], [`${s} ${gout} ${v}.`, F.num]],
      rg:`${cxCap(vti[0], true)} A alguém = lhe, lhes. A palavra ${w} atrai o pronome: próclise.`, gt:"“ao, à” = lhe; negativa, indefinido, advérbio ou “que” = pronome antes."}; }
    if (m === "bit"){ const s = rsUm(RS_S1), v = rsUm(["entregou", "mostrou", "enviou", "ofereceu"]), co = rsUm(RS_COISA)[0]; return {m, fr:`${s} ${v} ${co} ${rsA(gen)}.`, t:rsA(gen), ok:`${s} ${v}-${glhe} ${co}.`, err:[[`${s} ${v}-${gp} ${co}.`, "a coisa já é o objeto direto; quem recebe é lhe, lhes"], [`${s} ${v}-${gout} ${co}.`, F.num], [`${s} ${v} ${co} ${rsReto[gp]}.`, F.reto], [`${s} ${v}-l${gp} ${co}.`, "“lo, la” só depois de r, s ou z, e quem recebe é lhe, lhes"]],
      rg:"Verbo com dois complementos: a coisa = o, a, os, as; quem recebe = lhe, lhes.", gt:"Olhe o que foi pedido: trocou a pessoa com “a”? LHE."}; }
    const s = rsUm(RS_S1), v = vtd[0], f = v + "á"; return {m:"mes", fr:`${s} ${f} ${ob[0]}.`, t:ob[0], ok:`${s} ${rsInf(v)}-l${p}-á.`, err:[[`${s} ${f}-${p}.`, "verbo no futuro não aceita pronome depois dele"], [`${s} ${f}-l${p}.`, "verbo no futuro não aceita pronome depois dele"], [`${s} ${v}-l${p}-á.`, "o “r” cai antes de lo, la, los, las"], [`${s} ${f} ${rsReto[p]}.`, F.reto]],
      rg:"Futuro do presente e do pretérito: pronome no meio (mesóclise) ou antes, nunca depois do verbo.", gt:"Verbo terminado em -rá, -rão, -ria: descarte toda alternativa com pronome no fim."};
  }
  function siReescrita(r, slot){
    const L = LETTERS.slice(0, r.cfg.alts), g = rsQuestao(), alts = clMix([{s:g.ok, ok:true}].concat(g.err.slice(0, L.length - 1).map(([s, por]) => ({s, por})))), gab = L[alts.findIndex(a => a.ok)];
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, ptpar:true, ger:"pt:rs",
      disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && !slot.inc ? String(slot.assunto) : "Colocação pronominal", pedido:String(slot.assunto || ""), inc:!slot.assunto,
      texto_base:"", enunciado:`Considere a frase: “${g.fr}” Substituindo-se “${g.t}” por um pronome, de acordo com a norma-padrão, tem-se:`, alternativas:Object.fromEntries(alts.map((a, i) => [L[i], a.s])), gabarito:gab,
      comentarios:Object.fromEntries(alts.map((a, i) => [L[i], a.ok ? `Certa: ${g.rg}` : `Errada: ${a.por}.`])),
      regra:g.rg, gatilho:g.gt, fonte:"Gramática normativa (regra pacífica; frase montada pela Central)", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
