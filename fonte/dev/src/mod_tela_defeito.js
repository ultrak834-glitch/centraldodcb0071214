  // ---------- 25/12/2026 (v492): O defeito da alternativa (interpretação) ----------
  // Trecho curto e uma afirmação por vez: ela diz o que o texto diz ou tem um dos 4 defeitos que a banca usa? No fim, sai o defeito que mais engana.
  // DF = [[trecho, [[tipo, afirmação, porquê], ...]], ...]. Agenda em est.af, chave "def.<trecho>.<afirmação>": item novo só no FIM.
  const DF_T = {ok:["Está certa", "diz o mesmo com outras palavras"], ext:["Extrapola", "pode até ser verdade, mas o texto não diz"], con:["Contradiz", "diz o contrário do texto"], exa:["Exagera", "troca “muitos” por “todos”, “pode” por “sempre”"], tro:["Troca a relação", "inverte causa e efeito, quem fez ou a ordem"]};
  const DF_B = {ok:"Se cada pedaço da frase tem par no texto, marque sem medo. A certa costuma vir com sinônimos.", ext:"Pergunte: em que linha está isso? Sem linha para apontar, a frase saiu da sua cabeça, não do texto.", con:"Procure a palavra que vira a frase: não, pouco, menos, deixou de, ao contrário.", exa:"Desconfie de sempre, nunca, todos, só, apenas, qualquer e único. Veja se o texto disse “muitos”, “costuma” ou “pode”.", tro:"Os termos são os mesmos do texto, mas ligados errado. Refaça a pergunta: o que causou o quê? Quem fez? O que veio antes?"};
  const DF = [
    ["Muitos moradores do bairro passaram a usar a bicicleta depois que a prefeitura construiu a ciclovia. O comércio da avenida, que temia perder clientes por falta de vagas para carros, registrou aumento nas vendas.", [
      ["ok", "A construção da ciclovia foi seguida de crescimento das vendas no comércio da avenida.", "“Registrou aumento nas vendas” = crescimento das vendas."],
      ["tro", "A prefeitura construiu a ciclovia porque muitos moradores passaram a usar a bicicleta.", "Está invertido: a ciclovia veio ANTES, e o uso da bicicleta veio DEPOIS."],
      ["exa", "Todos os moradores do bairro trocaram o carro pela bicicleta.", "O texto diz MUITOS, não todos, e não fala em troca do carro."],
      ["con", "Como se temia, o comércio da avenida perdeu clientes.", "O temor não se confirmou: as vendas AUMENTARAM."],
      ["ext", "A ciclovia diminuiu os acidentes de trânsito no bairro.", "Parece lógico, mas nenhuma linha fala em acidentes."]]],
    ["A memória não funciona como um arquivo. Cada vez que recordamos um fato, nós o reconstruímos, e a versão nova pode trazer detalhes que não estavam na anterior. Por isso, uma testemunha sincera pode estar enganada.", [
      ["ok", "É possível errar ao relatar um fato sem ter a intenção de mentir.", "É o que quer dizer “uma testemunha SINCERA pode estar ENGANADA”."],
      ["exa", "Toda lembrança contém detalhes falsos.", "O texto diz que a versão nova PODE trazer detalhes. Pode não é sempre."],
      ["con", "A memória guarda os fatos de modo fiel, como um arquivo.", "O texto começa negando isso: NÃO funciona como um arquivo."],
      ["ext", "Os tribunais deveriam deixar de ouvir testemunhas.", "É uma proposta que o texto não faz. Ele só explica a memória."],
      ["tro", "Por estarem enganadas, as testemunhas reconstroem os fatos.", "A causa é a RECONSTRUÇÃO; o engano é o efeito."]]],
    ["O escritório adotou o trabalho a distância três vezes por semana. As reuniões ficaram mais curtas, mas os funcionários mais novos disseram sentir falta da conversa informal com os colegas, com quem aprendiam parte do serviço.", [
      ["ok", "Para os funcionários mais novos, a convivência também servia para aprender o trabalho.", "“Com quem APRENDIAM parte do serviço”."],
      ["con", "Com o trabalho a distância, as reuniões se alongaram.", "Ficaram mais CURTAS."],
      ["exa", "Os funcionários mais novos aprendiam o serviço apenas em conversas informais.", "Aprendiam PARTE do serviço. “Apenas” exagera."],
      ["ext", "Os funcionários mais antigos aprovaram o trabalho a distância.", "O texto não informa a opinião dos mais antigos."],
      ["tro", "Os colegas mais antigos disseram sentir falta de conversar com os mais novos.", "Trocou quem sente falta: são os mais NOVOS."]]],
    ["Durante anos, o rio foi tratado como depósito de lixo. Quando a nova estação de tratamento entrou em funcionamento, a água começou a melhorar, e alguns peixes voltaram. Ainda não é possível nadar.", [
      ["ok", "Apesar da melhora, o rio ainda não está próprio para banho.", "“AINDA NÃO é possível nadar.”"],
      ["exa", "Com a estação, o rio ficou totalmente limpo.", "A água COMEÇOU a melhorar. “Totalmente” exagera."],
      ["tro", "A volta dos peixes fez a água do rio melhorar.", "Foi o contrário: a água melhorou, e os peixes voltaram."],
      ["ext", "Os moradores voltaram a jogar lixo no rio depois da melhora.", "Nada no trecho fala do que os moradores fizeram depois."],
      ["con", "Os peixes desapareceram depois que a estação começou a funcionar.", "Alguns peixes VOLTARAM."]]],
    ["Ler em voz alta para crianças pequenas amplia o vocabulário delas. O efeito, segundo os pesquisadores, depende menos do número de livros da casa do que da frequência da leitura: poucos livros, relidos muitas vezes, bastam.", [
      ["ok", "A frequência da leitura pesa mais do que a quantidade de livros disponíveis.", "“Depende MENOS do número de livros DO QUE da frequência.”"],
      ["con", "Reler o mesmo livro para a criança não traz benefício.", "O texto afirma que poucos livros RELIDOS bastam."],
      ["ext", "Crianças que ouvem histórias tiram notas melhores na escola.", "O texto fala de VOCABULÁRIO, não de notas."],
      ["tro", "O número de livros da casa pesa mais do que a frequência da leitura.", "A comparação foi invertida: MENOS o número, MAIS a frequência."],
      ["exa", "Só amplia o vocabulário a criança que ouve histórias todos os dias.", "Nem “só” nem “todos os dias” estão no texto."]]],
    ["A cidade proibiu a circulação de carros no centro aos domingos. Alguns comerciantes protestaram; outros puseram mesas na rua. Um ano depois, os que protestaram pediam que a medida valesse também aos sábados.", [
      ["ok", "Comerciantes que eram contra a medida mudaram de posição.", "Os que PROTESTARAM passaram a pedir a ampliação da medida."],
      ["exa", "Todos os comerciantes do centro reagiram mal à proibição.", "ALGUNS protestaram; outros aproveitaram a rua."],
      ["con", "Depois de um ano, os que protestaram conseguiram o fim da medida.", "Eles pediram que a medida valesse em MAIS um dia."],
      ["ext", "A proibição reduziu a poluição do ar no centro.", "Provável, mas o texto não diz."],
      ["tro", "Os comerciantes que puseram mesas na rua pediram que a medida valesse aos sábados.", "Quem pediu foram os que PROTESTARAM. Trocou o grupo."]]],
    ["O humorista costuma dizer que escreve devagar porque corta muito. Das dez piadas da manhã, sobram duas à noite. “O público vê as duas”, explica, “e pensa que foi fácil.”", [
      ["ok", "O público não percebe o esforço que existe por trás do resultado.", "O público PENSA que foi fácil."],
      ["tro", "O humorista corta muito porque escreve devagar.", "É o inverso: escreve devagar PORQUE corta muito."],
      ["con", "O humorista aproveita a maior parte das piadas que escreve.", "De dez, sobram DUAS: ele descarta a maior parte."],
      ["ext", "O humorista prefere escrever pela manhã por ter mais inspiração.", "O texto não fala em preferência nem em inspiração."],
      ["exa", "O humorista nunca aproveita as piadas escritas de manhã.", "Sobram DUAS. “Nunca” exagera."]]],
    ["Dormir mal antes de uma prova prejudica menos do que se imagina, desde que o sono dos dias anteriores tenha sido regular. O que derruba o desempenho é a soma de várias noites curtas.", [
      ["ok", "Uma única noite ruim pesa menos que uma sequência de noites mal dormidas.", "“O que derruba é a SOMA de várias noites curtas.”"],
      ["exa", "Dormir mal na véspera da prova não causa nenhum prejuízo.", "Prejudica MENOS, o que não quer dizer nada."],
      ["con", "O sono dos dias anteriores não influencia o desempenho na prova.", "Influencia: a frase põe a condição “DESDE QUE o sono dos dias anteriores tenha sido regular”."],
      ["ext", "Quem estuda de madrugada aprende menos.", "O trecho não fala do horário de estudo."],
      ["tro", "O baixo desempenho nas provas provoca várias noites curtas.", "Inverteu: as noites curtas derrubam o desempenho."]]],
    ["Nas feiras de livros usados, o comprador raramente encontra o que procura. Encontra outra coisa: uma dedicatória de 1950, um bilhete esquecido entre as páginas, um autor de quem nunca ouviu falar. Volta para casa satisfeito.", [
      ["ok", "A graça das feiras de livros usados está no achado inesperado.", "Não acha o que procura, acha OUTRA COISA e volta satisfeito."],
      ["con", "O comprador sai frustrado das feiras de livros usados.", "Volta para casa SATISFEITO."],
      ["exa", "Nas feiras de livros usados, nunca se encontra o livro procurado.", "RARAMENTE não é nunca."],
      ["ext", "Os livros usados são mais baratos que os novos.", "É conhecimento seu, não informação do trecho."],
      ["ok", "É pouco comum que o comprador ache o livro que foi buscar.", "RARAMENTE encontra = é pouco comum que ache."]]],
    ["O sinal de trânsito não organiza apenas os carros. Ele lembra a cada motorista, algumas vezes por dia, que existe alguém do outro lado com o mesmo direito de passar.", [
      ["ok", "Além de ordenar o trânsito, o sinal tem um papel educativo.", "“NÃO organiza APENAS os carros”: organiza e também LEMBRA o direito do outro."],
      ["con", "O sinal de trânsito serve só para organizar a passagem dos carros.", "O texto diz NÃO APENAS: há uma segunda função."],
      ["ext", "Os motoristas que respeitam o sinal são mais felizes.", "Nada no trecho trata de felicidade."],
      ["exa", "O sinal faz com que todos os motoristas respeitem os demais.", "O sinal LEMBRA; o texto não garante que todos respeitem."],
      ["ok", "O sinal recorda ao motorista que os outros também têm direito de passagem.", "LEMBRA = recorda; MESMO DIREITO de passar = também têm direito."]]],
    ["A vacinação caiu nos últimos anos em parte porque deu certo. Quem nunca viu uma criança com paralisia infantil tende a achar que a doença não existe mais e adia a ida ao posto.", [
      ["ok", "O sucesso das vacinas contribuiu para a queda da procura por elas.", "“Caiu EM PARTE PORQUE deu certo.”"],
      ["exa", "O sucesso das vacinas é a única causa da queda da vacinação.", "EM PARTE = há outras causas. “Única” exagera."],
      ["con", "Quem não conhece a doença procura mais o posto de saúde.", "Quem nunca a viu ADIA a ida ao posto."],
      ["ext", "O governo deixou de fazer campanhas de vacinação.", "O trecho não fala em campanhas nem em governo."],
      ["tro", "A vacinação deu certo porque caiu nos últimos anos.", "Causa e efeito trocados: caiu PORQUE deu certo."]]],
    ["Meu avô consertava relógios e nunca usou um. Dizia que já passava o dia inteiro cercado de horas alheias e que, em casa, preferia saber do tempo pela fome e pelo sol.", [
      ["ok", "O avô tinha outros modos de perceber a passagem do tempo.", "Pela FOME e pelo SOL."],
      ["con", "O avô usava relógio somente em casa.", "NUNCA usou um."],
      ["ext", "O avô não gostava da profissão de relojoeiro.", "Não usar relógio não é não gostar do ofício. O texto não diz isso."],
      ["tro", "O avô tornou-se relojoeiro porque nunca usou relógio.", "O texto não liga assim: ele não usava relógio por já viver CERCADO de horas."],
      ["ok", "Por lidar com relógios no trabalho, o avô dispensava o uso deles em casa.", "“Já passava o dia cercado de horas ALHEIAS”: é a explicação que ele dava."]]],
    ["As mensagens de voz agradam a quem fala e cansam quem ouve. Gravar é rápido; ouvir exige parar, procurar o fone e, às vezes, voltar ao começo porque o essencial estava na última frase.", [
      ["ok", "A mensagem de voz facilita a vida de um lado e transfere o trabalho para o outro.", "Gravar é RÁPIDO; ouvir EXIGE parar, procurar o fone e voltar."],
      ["tro", "As mensagens de voz agradam a quem ouve e cansam quem fala.", "Os dois papéis foram trocados."],
      ["exa", "O essencial da mensagem de voz está sempre na última frase.", "ÀS VEZES é preciso voltar por isso. “Sempre” exagera."],
      ["ext", "As empresas deveriam proibir mensagens de voz no trabalho.", "O texto critica, mas não propõe proibição nem cita empresas."],
      ["con", "Ouvir uma mensagem de voz é tão simples quanto gravá-la.", "Gravar é rápido, MAS ouvir exige várias ações."]]],
    ["Quando a biblioteca deixou de cobrar multa por atraso, esperava-se que os livros demorassem mais a voltar. Aconteceu o oposto: leitores que tinham sumido com vergonha da dívida apareceram com os volumes debaixo do braço.", [
      ["ok", "A cobrança da multa afastava leitores que estavam em atraso.", "Tinham SUMIDO com vergonha da dívida."],
      ["con", "Sem a multa, os livros passaram a demorar mais para ser devolvidos.", "Era o que se ESPERAVA; aconteceu o OPOSTO."],
      ["exa", "Com o fim da multa, todos os livros atrasados foram devolvidos.", "Leitores apareceram, mas o texto não diz TODOS os livros."],
      ["ext", "A biblioteca passou a emprestar mais livros por pessoa.", "O trecho não trata do limite de empréstimos."],
      ["tro", "A biblioteca acabou com a multa porque os leitores devolveram os livros.", "A multa acabou ANTES, e a devolução foi o resultado."]]],
    ["Convém distinguir informação de conhecimento. A primeira cabe no bolso, no aparelho que todos carregam. O segundo exige tempo, porque depende de ligar uma informação a outra, e isso ninguém faz por nós.", [
      ["ok", "O conhecimento resulta de um trabalho pessoal de relacionar informações.", "LIGAR uma informação a outra, e isso NINGUÉM FAZ POR NÓS."],
      ["tro", "A informação exige tempo, e o conhecimento cabe no bolso.", "A PRIMEIRA é a informação; o SEGUNDO, o conhecimento. Foram trocados."],
      ["con", "Informação e conhecimento são a mesma coisa.", "O texto manda DISTINGUIR os dois."],
      ["ext", "O uso do celular prejudica a memória dos jovens.", "Nem memória nem jovens aparecem no trecho."],
      ["exa", "Quem usa o celular nunca chega ao conhecimento.", "O texto não nega isso a ninguém: só diz que EXIGE TEMPO."]]],
    ["A praça ganhou uma horta comunitária por insistência de duas vizinhas. No começo, só elas regavam. Hoje há escala de voluntários, e o que sobra da colheita vai para a cozinha da escola.", [
      ["ok", "O projeto começou pequeno e, com o tempo, ganhou a adesão de outras pessoas.", "SÓ ELAS no começo; HOJE há escala de voluntários."],
      ["tro", "A escola criou a horta e convidou duas vizinhas para regar.", "Quem insistiu na horta foram as VIZINHAS; a escola recebe a sobra."],
      ["exa", "Toda a colheita da horta é doada à escola.", "Vai para a escola O QUE SOBRA, não tudo."],
      ["con", "Até hoje, somente as duas vizinhas cuidam da horta.", "Isso era NO COMEÇO; hoje há voluntários."],
      ["ext", "A horta fez cair o preço das verduras no bairro.", "O trecho não fala em preço."]]],
    ["O silêncio, em uma conversa, costuma ser lido como falta de assunto. Entre velhos amigos, porém, ele pode ser sinal do contrário: quem não precisa provar nada ao outro não precisa preencher cada minuto com palavras.", [
      ["ok", "Entre pessoas íntimas, o silêncio pode indicar confiança.", "Quem não precisa PROVAR NADA ao outro não precisa falar o tempo todo."],
      ["exa", "Velhos amigos nunca conversam quando se encontram.", "O texto diz que o silêncio PODE aparecer, não que não conversam."],
      ["con", "O silêncio entre amigos antigos revela que a amizade esfriou.", "É sinal do CONTRÁRIO de falta de assunto."],
      ["ext", "As conversas por mensagem acabaram com o silêncio.", "O trecho não fala em mensagens."],
      ["tro", "É por preencher cada minuto com palavras que os velhos amigos não precisam provar nada.", "A ligação foi invertida: por NÃO precisarem provar nada, não preenchem."]]],
    ["O preço do café subiu depois da geada. Os bares do centro mantiveram o valor da xícara, mas reduziram o tamanho dela. Poucos clientes notaram; os que notaram, em geral, continuaram indo.", [
      ["ok", "Os bares repassaram o aumento de forma pouco visível.", "Mesmo preço, xícara MENOR, e POUCOS notaram."],
      ["con", "Os bares do centro aumentaram o preço da xícara.", "MANTIVERAM o valor."],
      ["exa", "Nenhum cliente percebeu a mudança.", "POUCOS notaram: alguns perceberam."],
      ["tro", "A redução da xícara fez o preço do café subir.", "A subida veio da GEADA; a xícara menor foi a reação."],
      ["ext", "Os clientes que notaram a mudança passaram a tomar café em casa.", "O texto diz que, em geral, CONTINUARAM INDO, e nada fala de café em casa."]]],
    ["Um bom revisor não é o que mais corrige. É o que sabe a hora de não mexer. Há frases tortas que têm vida e frases perfeitas que não dizem nada.", [
      ["ok", "Para o autor, a correção formal não garante a qualidade de uma frase.", "Há frases PERFEITAS que NÃO DIZEM NADA."],
      ["con", "O melhor revisor é o que faz o maior número de correções.", "NÃO é o que mais corrige."],
      ["exa", "Toda frase torta tem mais valor do que uma frase perfeita.", "HÁ frases tortas que têm vida: algumas, não todas."],
      ["ext", "Os revisores deveriam ganhar por página corrigida.", "Nada sobre pagamento."],
      ["ok", "Saber quando não intervir faz parte do trabalho do revisor.", "“Sabe a hora de NÃO MEXER.”"]]],
    ["A escola passou a servir frutas colhidas por agricultores da região. O desperdício caiu, porque a comida chega mais fresca, e a prefeitura gastou menos com transporte.", [
      ["ok", "A compra na região reduziu custos e perdas.", "Menos TRANSPORTE e menos DESPERDÍCIO."],
      ["tro", "A comida chega mais fresca porque o desperdício caiu.", "É o inverso: o desperdício caiu PORQUE a comida chega fresca."],
      ["ext", "Os alunos passaram a ter notas melhores com a nova alimentação.", "O trecho não fala de notas."],
      ["exa", "O desperdício de comida na escola acabou.", "CAIU não é acabou."],
      ["con", "A prefeitura passou a gastar mais com o transporte dos alimentos.", "Gastou MENOS."]]],
    ["Quem pede desculpas começando por “se alguém se ofendeu” não pede desculpas: transfere a culpa para quem ouviu. O “se” põe em dúvida justamente o que deveria ser reconhecido.", [
      ["ok", "A condição colocada no pedido enfraquece o reconhecimento do erro.", "O “SE” põe em DÚVIDA o que deveria ser reconhecido."],
      ["con", "Começar por “se alguém se ofendeu” é a forma mais sincera de pedir desculpas.", "Para o autor, isso NÃO é pedir desculpas."],
      ["tro", "Quem ouve transfere a culpa para quem pede desculpas.", "Quem transfere é o que PEDE; quem recebe a culpa é o que ouviu."],
      ["ext", "As empresas usam esse tipo de desculpa por orientação de advogados.", "Nem empresas nem advogados aparecem no trecho."],
      ["exa", "Nenhum pedido de desculpas é verdadeiro.", "A crítica vale para os que começam com “SE alguém se ofendeu”."]]],
    ["Antes da internet, a dúvida durava. Uma pergunta feita no jantar podia ficar dias sem resposta, e a família inteira opinava. Hoje, alguém tira o aparelho do bolso, e a conversa acaba.", [
      ["ok", "A resposta imediata encurtou conversas que antes se prolongavam.", "Alguém consulta o aparelho, e a conversa ACABA."],
      ["ext", "As famílias de antigamente eram mais unidas do que as de hoje.", "O texto fala de DÚVIDA e conversa, não de união."],
      ["con", "Com a internet, as perguntas passaram a render conversas mais longas.", "A conversa ACABA mais cedo."],
      ["exa", "Antes da internet, todas as perguntas ficavam dias sem resposta.", "PODIA ficar: possibilidade, não regra."],
      ["ok", "Antes, a falta de resposta levava a família a debater.", "Dias sem resposta, e a família INTEIRA OPINAVA."]]],
  ];
  const DF_N = 8, dfK = o => "def." + o.i + "." + o.j;
  const dfTodas = () => DF.flatMap(([tx, L], i) => L.map(([k, f, c], j) => ({i, j, tx, k, f, c})));
  const defVence = () => { const T = today(), m = est.af || {}; return dfTodas().filter(o => { const v = m[dfK(o)]; return v && v[0] < 9 && v[1] <= T; }); };
  function defeitoAbre(so){
    const T = today(), m = est.af || {}, ve = defVence(); let L;
    if (so) L = shuffle(ve.slice()).slice(0, DF_N);
    else { const nota = o => { const s = m[dfK(o)]; return (!s ? 4 : s[0] < 9 && s[1] <= T ? 9 : s[1] > T ? 0 : 2) + Math.random(); };
      // dois trechos por rodada, quatro afirmações de cada: a pessoa relê pouco
      const P = DF.map((_, i) => { const l = dfTodas().filter(o => o.i === i).map(o => [nota(o), o]).sort((a, b) => b[0] - a[0]).slice(0, DF_N / 2); return [l.reduce((s, x) => s + x[0], 0) + Math.random() * 6, l.map(x => x[1])]; }).sort((a, b) => b[0] - a[0]).slice(0, 2);
      L = P.flatMap(x => shuffle(x[1])); }
    if (!L.length){ toast("Nada vencido aqui hoje."); return; }
    folhaAbrir({tipo:"def", fila:L, pos:0, r:null, ok:0, no:[]});
  }
  function dfResp(r){ const p = folha, o = p.fila[p.pos]; if (!o || p.r) return; p.r = r; const c = r === o.k; if (c) p.ok++; else p.no.push(o);
    if (estLoaded && !readOnly){ const m = est.af ||= {}, k = dfK(o), s = m[k]; if (!c) m[k] = [0, pmDias(1)]; else if (!s) m[k] = [9, pmDias(30)]; else if (s[1] <= today()){ const n = s[0] + 1; m[k] = n >= CA_D.length ? [9, pmDias(30)] : [n, pmDias(CA_D[n])]; } estSalvar(); }
    p.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-df-px]"); if (b) b.focus(); }
  function defRender(t, b){
    const p = folha, o = p.fila[p.pos]; t.textContent = "O defeito da alternativa";
    if (!o){ const n = {}; p.no.forEach(x => n[x.k] = (n[x.k] || 0) + 1); const pior = Object.keys(n).sort((a, z) => n[z] - n[a])[0];
      b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.fila.length}</strong><p>${p.no.length ? "As que você errou voltam amanhã." : "Você viu todos os defeitos."}</p>${p.no.length ? `<h4>O que passou</h4><ul>${p.no.map(x => `<li><b>${esc(DF_T[x.k][0])}: ${esc(x.f)}</b><span>${esc(x.c)}</span></li>`).join("")}</ul>` : ""}<div class="pm-pq"><b>${pior ? esc(DF_T[pior][0]) + " foi o que mais passou." : "Na prova:"}</b> ${esc(DF_B[pior || "ext"])}</div><div class="row"><button type="button" class="btn primary" data-defeito>Mais ${DF_N}</button></div></div>`; return; }
    const v = p.r, bom = v === o.k;
    b.innerHTML = `<div class="pm tk dal"><div class="pm-cab"><span>A frase tem defeito?</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="df-tx">${esc(o.tx)}</p><p class="df-f">${esc(o.f)}</p>
      <div class="dg-o">${Object.entries(DF_T).map(([k, x]) => `<button type="button" data-df="${k}" ${v ? "disabled" : ""} class="${v ? k === o.k ? "bom" : k === v ? "ruim" : "" : ""}"><b>${x[0]}</b><small>${x[1]}</small></button>`).join("")}</div>
      ${v ? `<div class="pm-pq ${bom ? "" : "ruim"}" role="status"><b>${bom ? "Isso:" : "Não:"}</b> ${esc(o.c)}${bom ? "" : ` <span class="df-b">${esc(DF_B[o.k])}</span>`}</div><button type="button" class="btn big primary" data-df-px>${p.pos + 1 < p.fila.length ? "Próxima" : "Ver resultado"}</button>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "def") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    if (d.df) dfResp(d.df); else if (d.dfPx != null){ const a = p.fila[p.pos], n = p.fila[p.pos + 1]; p.pos++; p.r = null; p.manter = !!(n && n.i === a.i); folhaRender(); const x = document.querySelector("#sheet-body [data-df]"); if (x) x.focus({preventScroll:true}); } });
  const defLink = it => it && /portugu/i.test(it.disciplina || it.disc || "") && /interpreta|infer[êe]ncia|ideia central|compreens|posicionamento|ponto de vista|extrapol/i.test([it.assunto, it.regra].join(" ")) ? `<button type="button" class="btn sm" data-defeito>≠ O defeito da alternativa</button>` : "";
  const DEF_N = DF_N;
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-defeito]"); if (x){ e.preventDefault(); defeitoAbre(); } });
  if (window.__SEED) window.__dal = {DF, DF_T, DF_B, f:() => folha, est:() => est.af};
