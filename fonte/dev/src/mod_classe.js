  // ---------- Classes de palavras: emprego e sentido (22/12/2026, 25ª rodada) ----------
  // 2º assunto mais cobrado em Português no TJ-SP. Até aqui, sem IA, só saíam conjunções e pronomes; agora também o sentido de
  // preposições e advérbios e a classe da palavra no contexto. Banco fechado, só casos pacíficos; a palavra vem entre colchetes.
  const CL_SENT = {
    prep:{assunto:["Discutiram [sobre] o novo regimento.", "Conversaram [acerca de] férias.", "Fez uma palestra [sobre] redação oficial."],
      causa:["O arquivo tremeu [com] a explosão.", "Muitos morreram [de] fome naquele ano.", "Foi elogiado [por] sua pontualidade."],
      companhia:["A testemunha chegou [com] o advogado.", "Viajou [com] os colegas de cartório.", "Almoçou [com] a diretora."],
      finalidade:["Estudou [para] a prova oral.", "Saiu cedo [a fim de] descansar.", "Reservou a sala [para] a audiência."],
      instrumento:["Abriu o envelope [com] uma tesoura.", "Assinou a ata [com] caneta azul.", "Cortou o lacre [com] a faca."],
      lugar:["Os autos estão [sobre] a mesa.", "Deixou a pasta [sob] o balcão.", "O carro parou [ante] o portão."],
      "matéria":["Guardou os papéis em uma caixa [de] madeira.", "Comprou uma estante [de] aço.", "Usava um anel [de] prata."],
      meio:["Mandou o convite [por] e-mail.", "Fez a viagem [de] trem.", "Enviou os documentos [pelo] correio."],
      "oposição":["Votou [contra] a proposta.", "O time jogou [contra] o campeão.", "Protestaram [contra] o aumento."],
      origem:["Ela veio [de] Lorena ontem.", "O servidor chegou [do] interior.", "Os móveis vieram [de] outra comarca."],
      posse:["Este é o crachá [de] Marina.", "A sala [do] juiz foi pintada.", "Perdeu o casaco [da] irmã."],
      tempo:["O prédio ficou pronto [em] dois anos.", "O cartório fecha [após] as 17 horas.", "Trabalhou [durante] a madrugada."],
      "ausência":["Saiu [sem] o guarda-chuva.", "Tomou café [sem] açúcar.", "Chegou [sem] os documentos."]},
    adv:{"afirmação":["O pedido será [certamente] aceito.", "Ele [realmente] entregou os autos.", "[Sim], a audiência foi confirmada."],
      "dúvida":["[Talvez] o juiz adie a audiência.", "O pedido será [possivelmente] negado.", "[Quiçá] ela retorne amanhã."],
      intensidade:["O texto era [bastante] claro.", "Ele fala [demais] nas reuniões.", "Ficou [muito] satisfeito com o resultado.", "A sala estava [pouco] iluminada."],
      lugar:["Os documentos estão [aqui].", "O elevador fica [adiante].", "Ela mora [longe] do fórum."],
      modo:["O escrevente digita [depressa].", "Leu a sentença [calmamente].", "O recurso foi [bem] redigido."],
      "negação":["[Jamais] deixou de cumprir prazos.", "O réu [não] compareceu.", "Ela [tampouco] respondeu ao ofício."],
      tempo:["O juiz decidirá [amanhã].", "O protocolo abre [cedo].", "O sistema [já] foi atualizado.", "[Outrora], os autos eram de papel."]}};
  // pares em que a fronteira é discutível: nunca aparecem juntos como certa e errada
  const CL_FORA = {instrumento:["meio", "modo", "companhia"], meio:["instrumento", "modo", "lugar"], origem:["lugar", "posse", "causa"], lugar:["origem"], posse:["origem", "matéria"], "matéria":["posse"], causa:["origem", "assunto", "modo", "finalidade"], assunto:["causa", "lugar"], "ausência":["negação", "companhia", "modo"], companhia:["instrumento", "ausência"], finalidade:["causa"], intensidade:["modo"], modo:["intensidade"], "oposição":[], tempo:[], "negação":["tempo"]};
  const CL_DICA = {assunto:"“a respeito de” cabe no lugar", causa:"responde “por qual motivo?”", companhia:"“junto com” cabe no lugar", finalidade:"responde “para quê?”", instrumento:"é o objeto usado para fazer a ação", lugar:"responde “onde?”", "matéria":"é aquilo de que a coisa é feita", meio:"é a via ou o transporte: “por intermédio de”", "oposição":"é estar contra algo ou alguém", origem:"responde “de onde veio?”", posse:"“que pertence a” cabe no lugar", tempo:"responde “quando?” ou “por quanto tempo?”", "ausência":"“sem” é o oposto de “com”", "afirmação":"confirma: “com certeza”", "dúvida":"não garante: “pode ser que”", intensidade:"diz o grau: “muito”, “pouco”, “demais”", modo:"responde “como?”", "negação":"nega: vale por “não”, “nunca” ou “também não”"};
  // a mesma palavra em classes diferentes: [frase, classe, o que decide]
  const CL_CLA = [
    ["Ela estava [muito] cansada.", "advérbio", "modifica o adjetivo “cansada” e não varia"], ["Havia [muito] barulho no corredor.", "pronome", "acompanha o substantivo “barulho” e varia: muita gente, muitos carros"],
    ["As provas eram [bastante] claras.", "advérbio", "modifica o adjetivo “claras” e não varia"], ["Havia [bastantes] motivos para o recurso.", "pronome", "acompanha “motivos” e vai para o plural"],
    ["A porta ficou [meio] aberta.", "advérbio", "equivale a “um pouco” e não varia"], ["Comprou [meio] quilo de café.", "numeral", "indica metade e varia: meia dúzia"], ["Encontrou um [meio] de resolver o caso.", "substantivo", "vem com o artigo “um”: é o nome de uma coisa"],
    ["Começou [a] escrever a ata.", "preposição", "liga dois verbos; “a” antes de verbo nunca é artigo"], ["Entregou [a] petição ao escrivão.", "artigo", "acompanha o substantivo feminino “petição”"], ["Recebeu a petição e [a] leu com atenção.", "pronome", "substitui “a petição”: leu ela"],
    ["O processo [que] chegou é urgente.", "pronome", "retoma “processo”: “o qual” cabe no lugar"], ["O advogado disse [que] viria.", "conjunção", "liga orações: “disse isso”; não retoma nome algum"],
    ["Ele [só] assinou a última página.", "advérbio", "equivale a “somente” e não varia"], ["Depois da mudança, ela se sentia [só].", "adjetivo", "equivale a “sozinha” e varia: elas se sentiam sós"],
    ["Ela fala [alto] ao telefone.", "advérbio", "modifica o verbo “fala” e não varia"], ["O prédio [alto] abriga o arquivo.", "adjetivo", "caracteriza o substantivo “prédio” e varia: torre alta"],
    ["O [jantar] foi servido às vinte horas.", "substantivo", "o artigo “o” transforma o verbo em nome"], ["Eles vão [jantar] mais cedo hoje.", "verbo", "indica ação, com o auxiliar “vão”"],
    ["Ele dormiu [mal] na véspera da prova.", "advérbio", "modifica o verbo “dormiu”; oposto de “bem”"], ["O [mal] do atraso é a multa.", "substantivo", "vem com o artigo “o”"],
    ["Escolheu o caminho [certo].", "adjetivo", "depois do substantivo, caracteriza: “correto”"], ["[Certo] dia, chegou uma carta.", "pronome", "antes do substantivo, indetermina: “algum dia”"],
    ["O [segundo] candidato desistiu.", "numeral", "indica ordem"], ["Esperou só um [segundo] na fila.", "substantivo", "nomeia a unidade de tempo"],
    ["Caminhou [até] o fórum.", "preposição", "liga o verbo ao lugar e indica limite"], ["O [olhar] da testemunha era firme.", "substantivo", "o artigo “o” transforma o verbo em nome"],
    ["Ninguém soube [se] a audiência ocorreu.", "conjunção", "liga orações: “ninguém soube isso”"], ["O réu [se] calou.", "pronome", "acompanha o verbo e se refere ao próprio sujeito"]];
  const CL_ROT = ["advérbio", "adjetivo", "substantivo", "pronome", "preposição", "conjunção", "artigo", "numeral", "verbo"];
  const CL_ASS = /classes de palavras|adv[ée]rbi|preposi|morfolog/i, clUm = l => l[Math.floor(Math.random() * l.length)], clMix = l => l.slice().sort(() => Math.random() - 0.5), clW = f => (f.match(/\[(.+?)\]/) || ["", ""])[1];
  const CL_GAT = {"advérbio":"Não varia e modifica verbo, adjetivo ou outro advérbio = advérbio.", adjetivo:"Caracteriza o substantivo e varia com ele = adjetivo.", substantivo:"Tem artigo ou numeral antes (o, um) = substantivo.", pronome:"Substitui, retoma ou indetermina o substantivo = pronome.", "preposição":"Liga dois termos e não varia = preposição.", "conjunção":"Liga orações e cabe “isso” depois do verbo = conjunção integrante.", artigo:"Vem antes do substantivo e varia com ele (a, as, o, os) = artigo.", numeral:"Indica quantidade, ordem ou metade = numeral.", verbo:"Conjuga-se: eu janto, ele janta = verbo."};
  let clUlt = [], clTipo = "";
  function clQuestao(n, tipo, ass){
    const t = tipo || (/preposi/i.test(ass) && !/adv/i.test(ass) ? "prep" : /adv[ée]rbi/i.test(ass) && !/preposi/i.test(ass) ? "adv" : clUm(["prep", "prep", "adv", "cla", "cla"].filter(x => x !== clTipo)));
    if (!tipo) clTipo = t;
    if (t === "cla"){
      const p = clUm(CL_CLA.filter(x => !clUlt.includes(x[0]))), w = clW(p[0]).toLowerCase().replace(/s$/, ""), irm = CL_CLA.filter(x => x !== p && clW(x[0]).toLowerCase().replace(/s$/, "") === w && x[1] !== p[1]).map(x => x[1]),
        er = [...new Set(irm.concat(clMix(CL_ROT)))].filter(c => c !== p[1] && !(p[1] === "pronome" && c === "adjetivo" && !/^(que|a|se)$/.test(w))).slice(0, n - 1); clUlt = clUlt.concat(p[0]).slice(-12);
      return {t, en:`Assinale a alternativa que classifica corretamente a palavra destacada entre colchetes, no contexto da frase:\n\n${p[0]}`, alts:[{s:cxCap(p[1], true) + ".", ok:true, por:p[2]}].concat(er.map(c => ({s:cxCap(c, true) + ".", por:`aqui a palavra é ${p[1]}: ${p[2]}`}))), regra:`“${clW(p[0])}”, nesta frase, é ${p[1]}: ${p[2]}.`, gat:CL_GAT[p[1]]};
    }
    const S = CL_SENT[t], ks = Object.keys(S), k = clUm(ks.filter(x => S[x].some(f => !clUlt.includes(f)))), f = clUm(S[k].filter(x => !clUlt.includes(x))), ot = clMix(ks.filter(x => x !== k && !(CL_FORA[k] || []).includes(x) && !(CL_FORA[x] || []).includes(k))); clUlt = clUlt.concat(f).slice(-12);
    const regra = `“${clW(f)}” em “${f.replace(/[\[\]]/g, "")}” indica ${k}: ${CL_DICA[k]}.`, gat = `${cxCap(k, true)}: ${CL_DICA[k]}.`;
    if (ot.length >= n - 1 && Math.random() < 0.5) return {t, en:`Assinale a alternativa em que o termo destacado entre colchetes expressa ideia de ${k}.`, alts:[{s:f, ok:true, por:`${k}: ${CL_DICA[k]}`}].concat(ot.slice(0, n - 1).map(x => ({s:clUm(S[x]), por:`indica ${x}: ${CL_DICA[x]}`}))), regra, gat};
    return ot.length < n - 1 ? null : {t, en:`Na frase a seguir, o termo destacado entre colchetes expressa ideia de\n\n${f}`, alts:[{s:k + ".", ok:true, por:CL_DICA[k]}].concat(ot.slice(0, n - 1).map(x => ({s:x + ".", por:`${x} seria, por exemplo, “${clUm(S[x]).replace(/\.$/, "")}”`}))), regra, gat};
  }
  function siClasse(r, slot, ger){
    const L = LETTERS.slice(0, r.cfg.alts); let g = null; for (let i = 0; i < 8 && !g; i++) g = clQuestao(L.length, String(ger || "").split(":")[1], slot.assunto || ""); if (!g) return null;
    const alts = clMix(g.alts), gab = L[alts.findIndex(a => a.ok)];
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:"", banco:null, semIa:true, ptpar:true, ger:"cl:" + g.t,
      disc:slot.disc, banca:r.cfg.banca, assunto:slot.assunto && CL_ASS.test(slot.assunto) ? String(slot.assunto) : "Classes de palavras: emprego e sentido", pedido:String(slot.assunto || ""), inc:!slot.assunto,
      texto_base:"", enunciado:g.en, alternativas:Object.fromEntries(alts.map((a, i) => [L[i], a.s])), gabarito:gab,
      comentarios:Object.fromEntries(alts.map((a, i) => [L[i], `${a.ok ? "Certa" : "Errada"}: ${a.por}.`])),
      regra:g.regra, gatilho:g.gat, fonte:"Gramática normativa (regra pacífica; banco fechado da Central)", aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
