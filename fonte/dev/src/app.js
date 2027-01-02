  const CAUSES = {
    conteudo:{label:"Lacuna de conteúdo", tip:"Volte à teoria (lei seca, ficha da aba Fichas ou Estratégia) antes de fazer mais questões do assunto."},
    confusao:{label:"Confusão entre parecidos", tip:"Você trocou duas regras parecidas: estude as duas lado a lado e treine-as misturadas (domingo, item Contraste)."},
    interpretacao:{label:"Interpretação do enunciado", tip:"Leia o comando da questão antes das alternativas e sublinhe o que ela pede."},
    pegadinha:{label:"Pegadinha da banca", tip:"Anote o padrão da banca: é ele que se repete, não a questão."},
    desatencao:{label:"Desatenção", tip:"Você sabia o conteúdo: releia a alternativa escolhida antes de marcar."},
    chute:{label:"Chute", tip:"Chutes certos também escondem lacunas: trate como conteúdo."}
  };
  // ---------- cadastro de provas: fonte única ----------
  // As provas vêm de dev/src/provas.json (sementes conferidas nos editais) e da coleção "concursos" do banco,
  // que guarda o que a pessoa muda na aba Provas (situação, data, observação) e as provas que ele cadastra lá.
  // EDITAL, PESOQ, BANCA, PROVA_DE, CONC e FASES são montados daqui e remontados quando o banco muda.
  // Situações: "ativa" (em estudo), "aguardando" (prova feita, esperando resultado), "encerrada" e "arquivada" (fora do plano).
  const PROVAS_BASE = /*@PROVAS@*/[];
  const EDITAL = {}, PESOQ = {}, BANCA = {}, PROVA_DE = {}, CONC = {}, ABS = {}, MAPA = {}, FASES = [];
  let PROVS = [], provasDb = {}, provasV = 0;
  const SITUACOES = {ativa:"Em estudo", aguardando:"Aguardando resultado", encerrada:"Encerrada", arquivada:"Arquivada"};
  const slugProva = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "prova";
  // Família de cada disciplina: é o que liga um erro de uma prova à disciplina equivalente de outra.
  const FAMS = [["LP",/portugu/i],["PPEN",/processual penal/i],["PEN",/penal/i],["CONST",/constitucion/i],["ADM",/administrativ/i],["DH",/humanos/i],
    ["INFO",/inform[áa]tic|tecnologia|computa|cibern/i],["EST",/estat[íi]stic/i],["MAT",/matem|racioc|l[óo]gic/i],["FOR",/forens|medicina legal|criminal[íi]stic/i],
    ["CONT",/contab/i],["REAL",/realidade|atualidade|hist[óo]ria|geografia/i],["LEG",/legisla/i]];
  const famDe = nome => { const f = FAMS.find(([, re]) => re.test(nome || "")); return f ? f[0] : "OUTRA:" + nome; };
  const FAM_DIREITO = ["CONST","PEN","PPEN","ADM","DH"];
  // Prova cadastrada sem dizer o que os "Específicos" absorvem: entram os Direitos que não têm disciplina própria nela.
  function absPadrao(edital){
    const proprias = new Set(Object.keys(edital).map(famDe)), out = {};
    Object.keys(edital).forEach(d => { if (/espec[íi]fic|direito|legisla|conhecimentos/i.test(d) && !FAM_DIREITO.includes(famDe(d))) out[d] = FAM_DIREITO.filter(f => !proprias.has(f)); });
    return out;
  }
  const CAMPOS_EDITAVEIS = ["status","data","hora","nota","motivo","inscricao_paga","faz_prova"];
  function normalizarProva(d, doc){
    const edital = {}, peso = {}, disc = {};
    Object.entries(d.edital || {}).forEach(([k, v]) => { if (k && +v > 0){ edital[k] = +v; if (+((d.peso || {})[k]) > 0) peso[k] = +d.peso[k]; disc[k] = Array.isArray((d.disc || {})[k]) ? d.disc[k].filter(Boolean) : []; } });
    return {id:d.nome, nome:d.nome, orgao:d.orgao || "", cargo:d.cargo || "", banca:d.banca || "", data:d.data, hora:d.hora || "", status:d.status || "ativa",
      alts:[4,5].includes(+d.alts) ? +d.alts : 5, minutos:+d.minutos || 0, questoes:Object.values(edital).reduce((s, x) => s + x, 0),
      nota:d.nota || "", motivo:d.motivo || "", kit:d.kit || "", links:Array.isArray(d.links) ? d.links : [], inicio:d.inicio || "",
      edital, peso, disc, abs:d.abs || absPadrao(edital), doc, custom:true};
  }
  function montarProvas(){
    const out = PROVAS_BASE.map(p => Object.assign({}, p, {doc:slugProva(p.id)}));
    const byDoc = Object.fromEntries(out.map(p => [p.doc, p]));
    for (const [k, d] of Object.entries(provasDb)){
      if (!d) continue;
      if (byDoc[k]) CAMPOS_EDITAVEIS.forEach(c => { if (d[c] !== undefined && d[c] !== null) byDoc[k][c] = d[c]; });
      else if (d.nome && d.data && d.edital && !out.some(p => p.id === d.nome)) out.push(normalizarProva(d, k));
    }
    // 21/11/2026: prova arquivada que ele vai fazer mesmo assim (faz_prova, decisão de 19/11) é simulado presencial
    out.forEach(p => { if (p.status === "arquivada" && p.faz_prova) p.presencial = true; });
    PROVS = out.filter(p => p.id && /^\d{4}-\d{2}-\d{2}$/.test(p.data || "")).sort((a, b) => a.data.localeCompare(b.data) || a.id.localeCompare(b.id));
    [EDITAL, PESOQ, BANCA, PROVA_DE, CONC, ABS, MAPA].forEach(o => Object.keys(o).forEach(k => delete o[k]));
    FASES.length = 0;
    PROVS.forEach(p => {
      EDITAL[p.id] = p.edital; PESOQ[p.id] = p.peso || {}; BANCA[p.id] = p.banca; PROVA_DE[p.id] = p.data; ABS[p.id] = p.abs || {}; MAPA[p.id] = p.mapa || {};
      CONC[p.id] = {banca:p.banca, cargo:p.cargo, alts:p.alts || 5, minutos:p.minutos || 0, minObj:p.min_obj || 0, disc:p.disc || {}};
      if (p.status !== "arquivada") FASES.push([p.id, p.data, p.hora || ""]);
    });
    provasV++;
  }
  montarProvas();
  // 22/12/2026: chamada milhares de vezes por tela; o mapa só é refeito quando o cadastro muda
  let provaMapa = null, provaMapaDe = null;
  const provaDe = id => { if (provaMapaDe !== PROVS){ provaMapa = new Map(); PROVS.forEach(p => { if (!provaMapa.has(p.id)) provaMapa.set(p.id, p); }); provaMapaDe = PROVS; } return provaMapa.get(id) || null; };
  const ativas = () => PROVS.filter(p => p.status === "ativa");
  // 19/11/2026: a tag "Ciclo TJ-SP · A + PM SP B" mostrava a prova arquivada; o bloco dela já sumia do dia, a tag não
  const tagVis = t => { let s = String(t || ""); PROVS.forEach(p => { if (p.status !== "arquivada") return; const c = p.id.replace(/ (Soldado|Técnico Suporte|Escrevente|Policial)$/, ""); s = s.split(" + ").filter((x, i) => !i || !(x.startsWith(c + " ") || x.startsWith("2ª " + c + " "))).join(" + "); }); return s; };
  // 07/11/2026 (pedido dele): uma prova só até 13/12. Prova com estudo_desde no futuro continua ativa e no cadastro,
  // mas fica pausada: não vira prova da vez, não entra como segunda prova (topo e fila do Caderno) e volta sozinha na data.
  // 21/11/2026 (decisão dele): prova "presencial" é feita como simulado presencial, sem horas de estudo próprias: fica pausada até a data.
  const pausada = p => !!(p && (p.presencial || (p.estudo_desde && today() < p.estudo_desde)));
  const pausadas = () => ativas().filter(p => pausada(p) && !p.presencial && today() <= p.data);
  const presenciais = () => PROVS.filter(p => p.presencial && today() <= p.data);
  const noPlano = id => { const p = provaDe(id); return !p || p.status !== "arquivada"; };
  // 08/11/2026 (pedido dele: "remove as questões da prova da PC-PR da revisão. Dos lotes, de tudo"): erro de prova arquivada
  // não entra em revisão nenhuma (lote do Caderno, fila do Hoje, check-in, Contraste, sementes do Treino, painel de pontos).
  // Continua guardado no Caderno e volta sozinho se a prova for desarquivada na aba Provas.
  // 11/11/2026 (pedido dele ao arquivar de vez a PM SC e a GCM Guarulhos: "deixa só o que pode ser usado como material de
  // preparação comum"): prova arquivada com `arq_fora` (lista de disciplinas exclusivas dela) só tira da revisão os erros dessas
  // disciplinas; os de Português, Constitucional, Penal, Informática etc. continuam valendo. Sem `arq_fora` (PC-PR), sai tudo.
  // 22/11/2026 (pedido dele: "tira atualidades de vez das revisões e dos blocos"): ele acompanha as notícias por conta própria.
  // A disciplina sai do Caderno (revisão), da Sessão de hoje e da fila do plano. Continua no simulado e no Treino, se ele quiser.
  const DISC_FORA_ESTUDO = new Set(["Atualidades"]);
  // 28/11/2026 (pedido dele: "trf3 pode tirar tudo, não quero ver, não vou fazer"): prova que saiu da Central inteira. O cadastro saiu
  // do provas.json; os erros dela que ficaram no banco (2, de Direitos Humanos) não são carregados (boot.js): nada aparece, nada é apagado.
  const PROVAS_FORA = new Set(["TRF3 Técnico Suporte", "PM SP Soldado"]);   // 29/11/2026: PM SP fora de tudo ("quero que saia de tudo")
  const errArq = it => {
    if (!it) return false;
    if (DISC_FORA_ESTUDO.has(it.disciplina)) return true;
    // 21/11/2026 (pedido dele: "o que não for relevante pra prova deve ser arquivado"): erro marcado fora_edital sai de toda revisão,
    // de qualquer prova; continua guardado no Caderno (apagar o campo no banco traz de volta)
    if (it.fora_edital || semContexto(it) && !ctxVolta(it)) return true;
    if (!it.concurso) return false;
    const p = provaDe(it.concurso);
    if (!p || p.status !== "arquivada") return false;
    // 19/11/2026: arq_fora_ids = erros da disciplina comum com assunto fora do edital do TJ-SP (ver arq_fora_ids_nota no provas.json)
    return !Array.isArray(p.arq_fora) || p.arq_fora.includes(it.disciplina) || (Array.isArray(p.arq_fora_ids) && p.arq_fora_ids.includes(it.id));
  };
  // 11/12/2026 (pedido dele: "As duas"): erro de prova arquivada que continua valendo (disciplina comum) gera questão espelho
  // no padrão da prova da vez (hoje TJ-SP, VUNESP), não mais no da banca original (AOCP da PM SC).
  const arqv = it => { const p = it && it.concurso && provaDe(it.concurso); return !!(p && p.status === "arquivada"); };
  const concEsp = it => arqv(it) && alvo() && BANCA[alvo()] ? alvo() : it.concurso;
  const bancaEsp = it => BANCA[concEsp(it)] || it.banca || "";
  // 11/12/2026: acerto no chute fica gravado como acerto com certeza "chute", mas não é acerto firme:
  // para a ordem da fila e para a contagem de tentativas seguidas ele vale como falha
  const falhou = h => !h.acertou || h.certeza === "chute";
  // tentativas seguidas sem acerto firme no fim do histórico (desde o último acerto de verdade)
  const errosSeguidos = it => { const h = it.historico || []; let n = 0; for (let i = h.length - 1; i >= 0 && falhou(h[i]); i--) n++; return n; };
  const pesoQ = (conc, d) => (PESOQ[conc] && PESOQ[conc][d]) || 1;
  const kitDe = id => (provaDe(id) || {}).kit || "";
  // Meta de acertos da prova (campo "meta" do provas.json): % geral e, por bloco, a meta e o mínimo eliminatório em questões.
  const metaDe = id => { const p = provaDe(id); return p && p.meta && Array.isArray(p.meta.blocos) && p.meta.pct ? p.meta : null; };
  // escolhe um valor num <select>, criando a opção se ela não existir (ex.: simulado de 35 ou 70 questões)
  function setOpt(sel, v){
    v = String(v); if (!sel) return;
    if (![...sel.options].some(o => o.value === v)){ const op = document.createElement("option"); op.value = op.textContent = v; sel.insertBefore(op, [...sel.options].find(o => +o.value > +v) || null); }
    sel.value = v;
  }
  // Provas anteriores reais com gabarito (campo "anteriores" do provas.json): {id, nome, pdf, gab_url, gab, mapa:[[disciplina, de, até]]}
  function antDe(id){ for (const p of PROVS) for (const a of (p.anteriores || [])) if (a.id === id) return Object.assign({c:p.id}, a); return null; }
  const antTotal = a => a.mapa.reduce((m, x) => Math.max(m, x[2]), 0);
  const antDisc = (a, n) => (a.mapa.find(x => n >= x[1] && n <= x[2]) || [""])[0];
  // 19/10/2026: uma prova pode entrar em partes (ex.: 2024, questões 1 a 64 e 65 a 100): a parte começa em antIni; "fora" = questões
  // que o candidato digita mas não contam (atualidades velhas). Os números de erro e o "pref" do id seguem a numeração da prova.
  const antIni = a => Math.min(...a.mapa.map(x => x[1]));
  const antQtd = a => antTotal(a) - antIni(a) + 1;
  const antVale = a => antQtd(a) - (a.fora || []).length;
  const antPref = a => a.pref || a.id;
  // respostas digitadas: em sequência (ABCD…) a partir da 1ª questão da parte, ou numeradas pela prova (65-A…) ou pela parte (1-A…)
  function respAnt(a, txt){
    const ini = antIni(a), q = antQtd(a), rel = lerCartao(txt, q);
    if (ini === 1) return rel;
    const abs = lerCartao(txt, antTotal(a)).slice(ini - 1);
    return abs.filter(Boolean).length > rel.filter(Boolean).length ? abs : rel;
  }
  // corrige as respostas pelo gabarito: X no gabarito = anulada (conta para todos); "-" = em branco
  function corrigirAnt(a, txt){
    const ini = antIni(a), fim = antTotal(a), Q = fim - ini + 1, g = lerCartao(a.gab, fim), r = respAnt(a, txt), lidas = r.filter(Boolean).length;
    if (lidas < Q) return {lidas, Q, N:antVale(a)};
    const fora = new Set(a.fora || []), por = {}, err = []; let ok = 0, N = 0;
    for (let n = ini; n <= fim; n++){
      if (fora.has(n)) continue;
      const d = antDisc(a, n), rr = r[n - ini], c = g[n - 1] === "X" || (rr === g[n - 1] && rr !== "-");
      N++; (por[d] ||= [0, 0])[1]++; if (c){ por[d][0]++; ok++; } else err.push(n);
    }
    return {lidas, Q, N, ok, por, err, resp:"·".repeat(ini - 1) + r.join("")};
  }
  const qBloco = (id, b) => b.discs.reduce((s, d) => s + ((EDITAL[id] || {})[d] || 0), 0);
  const metaQ = (n, pct) => Math.ceil(n * pct / 100 - 1e-9), metaTot = (m, tot) => m.corte ? m.blocos.reduce((s, b) => s + (b.meta || 0), 0) : metaQ(tot, m.pct);   // v729: com o corte publicado, a meta é a soma dos blocos (60), e não 86% para cima (61)
  function metaTxt(id){
    const m = metaDe(id); if (!m) return "";
    const tot = Object.values(EDITAL[id] || {}).reduce((s, x) => s + x, 0), mins = m.blocos.filter(b => b.min);
    return `Meta: ${metaTot(m, tot)} de ${tot} (${m.pct}%).${mins.length ? ` Elimina: menos de ${mins.map(b => `${b.min} em ${b.nome}`).join(" ou ")}.` : ""}`;
  }
  // situação de um bloco: ok de n, comparado à meta e ao mínimo do bloco (proporcionais quando o simulado é menor que a prova)
  function situacao(id, b, ok, n){
    const q = qBloco(id, b); if (!n || !q) return "";
    return b.min && ok / n < b.min / q ? `<span class="chip warn">eliminaria</span>` : ok / n >= b.meta / q - 1e-9 ? `<span class="chip done">na meta</span>` : `<span class="chip">abaixo da meta</span>`;
  }
  const INTERVALS = [1,3,7,15,30];
  const INTERVALS_C = [1,3,5,7,15,30];   // 28/10/2026: erro cometido com certeza (Butler, Fazio & Marsh, 2011)
  // 21/11/2026 (auditoria v118, pedido dele): saída pela causa, no lugar das 5 revisões fixas.
  // Desatenção: domina com 1 acerto na revisão. As outras causas: 2 acertos seguidos e espaçados (D+1 e D+7; de preferência na
  // questão-espelho). Erro cometido com certeza ganha uma volta a mais (D+3). Errou de novo: recomeça. Erros que já estavam numa
  // etapa adiantada dominam no próximo acerto. Os intervalos antigos ficam só para referência.
  const ivDe = it => it && it.causa === "desatencao" ? [1] : it && it.certeza ? [1, 3, 7] : [1, 7];
  const nIv = it => ivDe(it).length;
  const LETTERS = ["A","B","C","D","E"];
  // Incidência histórica da FGV por assunto (Estratégia, provas de 2020 a 2025). null = novidade do edital, sem histórico.
  const INCID = /*@INCID@*/{};
  // 19/10/2026: incidência da Vunesp no TJ-SP Escrevente (2021, 2023, 2024 anulada e reaplicação, 2025), classificada questão a questão
  // pelos assuntos do edital 02/2026 (dev/raiox/raiox_tjsp.py). Legislação interna pelo modelo de 2025: uma questão por norma.
  const INCID_TJ = {"Língua Portuguesa":[["Interpretação: informações literais e inferências",20.2],["Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)",12.8],["Concordância verbal e nominal",12.3],["Relações entre ideias e recursos de coesão",10.3],["Significação contextual de palavras e expressões",7.4],["Crase",6.9],["Pontuação",6.4],["Sentido próprio e figurado",5.9],["Ponto de vista do autor",5.4],["Sinônimos e antônimos",4.4],["Regência verbal e nominal",4.4],["Colocação pronominal",3.4]],"Direito Penal":[["CP, arts. 293 a 305 — falsificação de papéis públicos e falsidade documental",30.8],["CP, arts. 307, 308 e 311-A — falsa identidade e fraudes em certames",28.8],["CP, arts. 312 a 317 — peculato, inserção de dados falsos, concussão e corrupção passiva",15.4],["CP, arts. 339 a 347, 357 e 359 — crimes contra a administração da justiça",11.5],["CP, arts. 319 a 327 — prevaricação, condescendência, advocacia administrativa e conceito de funcionário público",7.7],["CP, arts. 328 a 333, 336 e 337 — crimes de particular contra a administração",5.8]],"Direito Processual Penal":[["CPP, arts. 394 a 405 — procedimento comum",22.6],["CPP, arts. 251 a 258 e 274 — juiz, Ministério Público, impedimentos e suspeições",17.7],["CPP, arts. 351 a 372 — citações e intimações",16.1],["Lei 9.099/1995, arts. 60 a 83, 88 e 89 — Juizado Especial Criminal",16.1],["CPP, arts. 261 a 267 — acusado e defensor",11.3],["CPP, arts. 574 a 646 — recursos",8.1],["CPP, arts. 406 a 497 — procedimento do Júri",6.5],["CPP, arts. 647 a 667 — habeas corpus",1.6],["CPP, arts. 531 a 538 e 541 a 548 — procedimento sumário e restauração de autos",0.0]],"Direito Processual Civil":[["CPC, arts. 994 a 1.026 — recursos",16.1],["Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível",16.1],["Lei 12.153/2009 — Juizados Especiais da Fazenda Pública",16.1],["CPC, arts. 188 a 235 — forma, tempo, lugar e prazos dos atos processuais",11.3],["CPC, arts. 144 a 155 — impedimento, suspeição e auxiliares da justiça",9.7],["CPC, arts. 294 a 311 — tutela provisória",9.7],["CPC, arts. 509 a 538 — liquidação e cumprimento de sentença",8.1],["CPC, arts. 236 a 275 — comunicação dos atos: cartas, citação e intimações",4.8],["CPC, arts. 318 a 357 — petição inicial, contestação, revelia e saneamento",4.8],["CPC, arts. 358 a 508 — audiência, provas, sentença e coisa julgada",3.2]],"Direito Constitucional":[["CF, arts. 12 e 13 — nacionalidade",21.0],["CF, arts. 37 e 38 — administração pública",19.4],["CF, arts. 6º a 11 — direitos sociais",17.7],["CF, art. 5º — direitos e deveres individuais e coletivos",16.1],["CF, arts. 39 a 41 — servidores públicos",12.9],["CF, art. 5º — garantias processuais e remédios constitucionais",9.7],["CF, art. 92 — órgãos do Poder Judiciário",3.2]],"Direito Administrativo":[["Lei 10.261/1968, arts. 171 a 175 e 239 a 323",38.9],["Lei 8.429/1992 (Improbidade) — sanções, processo e prescrição",29.2],["Lei 10.261/1968 (Estatuto dos Funcionários Públicos Civis de SP), arts. 1º a 86",19.4],["Lei 8.429/1992 (Improbidade) — atos de improbidade",12.5]],"Legislação Interna do TJSP":[["Resolução TJSP 850/2021 — teletrabalho",20.0],["Resolução TJSP 963/2025 — sistema eproc",20.0],["LC 1.111/2010 — plano de cargos e carreiras do TJSP",20.0],["Regimento Interno do TJSP",20.0],["Normas da Corregedoria, Tomo I, Cap. III, Seções VIII (subseções I a III) a XIX",8.2],["Normas da Corregedoria, Tomo I, Cap. II, Seção I (subseções I e II)",5.3],["Normas da Corregedoria, Tomo I, Cap. XI, Seções I a VII",4.7],["Normas da Corregedoria, Tomo I, Cap. III, Seções I, II, V, VI e VII",1.8]],"Atualidades":[["Fatos políticos, econômicos, sociais e culturais a partir do 1º semestre de 2026",69.2],["Estatuto da Pessoa com Deficiência (Lei 13.146/2015), arts. 1º a 13",21.2],["Estatuto da Pessoa com Deficiência (Lei 13.146/2015), arts. 34 a 38",9.6]],"Matemática":[["Razão, proporção e regra de três simples e composta",21.2],["Sistemas de medidas; geometria (perímetro, área, volume, ângulo, Pitágoras)",21.2],["Porcentagem e juros simples",19.2],["Média aritmética simples e ponderada",9.6],["Equações do 1º e do 2º grau; sistemas do 1º grau",9.6],["Tabelas e gráficos",7.7],["Resolução de situações-problema",7.7],["Operações com números reais; MMC e MDC",3.8]],"Informática":[["Correio eletrônico e internet (URL, links, busca e impressão)",26.7],["Excel: células, fórmulas e funções",18.3],["Windows 10 ou superior: pastas, arquivos, atalhos, área de transferência",16.7],["Word: formatação, parágrafos, colunas, marcadores e numeração",12.5],["Teams: chats, chamadas, grupos, reuniões e gravação",10.0],["OneDrive: armazenamento e compartilhamento",8.3],["Word: tabelas, quebras, numeração de páginas, legendas, índices, campos e caixas de texto",5.8],["Excel: gráficos, classificação, impressão, dados externos e macros",1.7]],"Raciocínio Lógico":[["Estruturas lógicas: proposições, conectivos, negação e equivalência",27.9],["Sequências numéricas, de letras e figurais",26.7],["Lógica de argumentação",18.6],["Relações arbitrárias: associação e ordenação de pessoas, lugares e eventos",14.0],["Diagramas lógicos",12.8]]};
  // 11/11/2026: GCM Campinas (VUNESP). Qconcursos, estatisticas-filtro: VUNESP + cargos de Guarda (932 q) e Guarda de todas as bancas; peso = média das duas fatias (Projeto 1\qconcursos\incidencia_gcmcampinas.json). Legislação Municipal: sem dado.
  const INCID_GCMC = {"Conhecimentos Específicos":[["ECA (artigos do edital)",19.5],["Código Penal: crimes contra a administração pública, o patrimônio e a vida",14.6],["Estatuto Geral das Guardas Municipais (Lei 13.022/2014)",13.5],["CTB (Lei 9.503/1997)",12.9],["Estatuto da Pessoa Idosa (artigos do edital)",9.9],["Lei Maria da Penha (arts. 1 a 24-A)",5.8],["Declaração Universal dos Direitos Humanos",5.0],["Decreto 11.615/2023 (armas)",4.4],["CPP: inquérito (arts. 4 a 23) e flagrante (arts. 301 a 310-A)",4.2],["Abuso de Autoridade (Lei 13.869/2019)",3.2],["SUSP (Lei 13.675/2018)",2.4],["Geografia da Região Metropolitana de Campinas e de Campinas",2.3],["Crimes ambientais (Lei 9.605/1998, arts. 29 a 69-A)",2.1],["CTN, arts. 77 a 79 (taxas e poder de polícia)",0.3],["Lei 13.060/2014 e Decreto 12.341/2024 (instrumentos de menor potencial ofensivo)",0.1],["Lei Estadual SP 14.187/2010 (discriminação racial)",null]],"Língua Portuguesa":[["Interpretação de texto",50.6],["Sintaxe",18.6],["Morfologia",7.3],["Pronomes",7.0]],"Matemática e Raciocínio Lógico":[["Matemática",74],["Raciocínio Lógico",26]],"Legislação Municipal":[["Lei 1.399/1955 (Estatuto do Servidor de Campinas): art. 15 e arts. 184 a 204",null],["Decreto 21.019/2020 (avaliação de desempenho no estágio probatório)",null]]};
  const INCID_PRF = {"Legislação de Trânsito":[["Resoluções do CONTRAN",14.1],["Normas gerais de circulação e conduta",9.9],["Sinalização de trânsito",8.1],["Infrações",7.7],["Crimes de trânsito",7.4],["Legislação específica de trânsito",6.9],["Direção defensiva",6.5],["Habilitação",5.2],["Sistema Nacional de Trânsito",5.1],["Penalidades e medidas administrativas",6.6]],"Língua Portuguesa":[["Interpretação de textos",57.8],["Sintaxe",15.5],["Pontuação",7.6]],"Direito Penal":[["Legislação Penal Especial",22.6],["Crimes contra a administração pública",12.6],["Tipicidade e teoria do crime",16.6],["Crimes contra o patrimônio",7.2],["Culpabilidade",5.5],["Extinção da punibilidade",4.5],["Crimes contra a fé pública",3.9],["Concurso de pessoas",3.3],["Crimes contra a vida",2.7]],"Direito Constitucional":[["Organização político-administrativa",11.1],["Teoria da Constituição",9],["Poder Legislativo",7.5],["Remédios constitucionais",6.8],["Direitos individuais",6.6],["Administração pública",6.5],["Controle de constitucionalidade",6],["Ordem econômica",5.4],["Poder Judiciário",5.3],["Ordem social",4.8],["Funções essenciais à Justiça",4.6],["Processo legislativo",3.9],["Poder Executivo",3.9]],"Matemática e Raciocínio Lógico":[["Aritmética e problemas",26.3],["Funções",9.9],["Geometria plana",7.8],["Probabilidade e combinatória",9.6],["Estatística e gráficos",8.6],["Lógica proposicional (fundamentos, equivalências, argumentação)",39.6]],"Direito Administrativo":[["Agentes públicos e Lei 8.112",15.7],["Organização da administração",12.8],["Atos administrativos",10.3],["Licitações (Lei 14.133)",6.4],["Processo administrativo",6.3],["Controle",6.2],["Contratos",6.1],["Poderes",5.9],["Regime jurídico",5.3],["Serviços públicos",5.3]],"Direito Processual Penal":[["Provas",12.1],["Prisão e liberdade provisória",11.9],["Procedimento",10.5],["Inquérito policial",9.4],["Ação penal",8.2],["Competência",6.1],["Maria da Penha",4.4],["Impugnação autônoma",4.2],["Princípios",4],["Citações",4],["Recursos",3.6],["Sujeitos do processo",3.2]],"Direitos Humanos":[["Sistema global e DUDH",32.5],["Direito internacional dos DH",17.3],["DH no ordenamento nacional",12.7],["Sistema interamericano",11.7],["PNDH",8.4]],"Informática":[["Sistema operacional",14.8],["Editores de texto",11.7],["Internet",11.6],["Segurança da informação",9.7],["Planilhas",9.6],["Navegadores",8.3],["Hardware",5],["Correio eletrônico",4.7],["Software",4.4],["Redes",4.1]],"Ética e Cidadania":[["Código de Ética (Decreto 1.171/1994)",51.8],["Ética e moral",33.6]],"Física":[["Mecânica (todo o curso: o edital PRF só cobra mecânica)",null]],"Geopolítica":[["Todo o curso (7 questões PRF em 2019+2021)",null]],"Legislação Penal Especial":[["Todas as leis do curso",null]],"Língua Estrangeira":[["Inglês: interpretação",null]]};
  const INCID_PMSC = {"Direito Constitucional":[["CF, arts. 18 a 41 — organização do Estado e administração pública",22.1],["CF, art. 5º — direitos e deveres individuais e coletivos",18.0],["CF, arts. 6º a 17 — direitos sociais, nacionalidade, direitos políticos e partidos",6.8],["CF, arts. 136 a 144 — estado de defesa e de sítio, Forças Armadas e segurança pública",6.4],["CF, arts. 1º a 4º — princípios fundamentais",5.6],["CF, arts. 44 a 75 — Poder Legislativo e processo legislativo",5.2],["Constituição: conceito, estrutura, elementos e classificação",5.1],["CF, arts. 122 a 135 — Justiça Militar, Justiça dos Estados e funções essenciais à Justiça",4.7],["CF, arts. 76 a 100 — Poder Executivo e Poder Judiciário (até o art. 100)",4.3],["Poder Constituinte",2.0],["CF, art. 42 — militares dos Estados",2.0],["Constituição de SC — arts. 1º a 40, 50 a 76, 90 e 105 a 109-C (Polícia Militar no art. 107)",2.0]],"Direito Penal":[["Crimes contra a administração pública",11.6],["Penas, aplicação, concurso de crimes, sursis, livramento condicional, efeitos da condenação, reabilitação e medidas de segurança",7.7],["Teoria do crime: fato típico, dolo, culpa e preterdolo",6.6],["Crimes contra o patrimônio",6.3],["Princípios aplicáveis ao Direito Penal",4.5],["Lei penal: interpretação, analogia, lei penal em branco, no tempo e no espaço, conflito aparente de normas",4.5],["Extinção da punibilidade",4.4],["Crimes contra a pessoa",4.4],["Culpabilidade e imputabilidade",3.7],["Lei 9.605/1998 — crimes ambientais",3.0],["Erro de tipo, erro de proibição, descriminantes putativas e crimes aberrantes",1.5],["Iter criminis: tentativa, desistência voluntária, arrependimento eficaz e posterior, crime impossível",1.5],["Ilicitude: excludentes e excesso",1.5],["Concurso de pessoas; crime e contravenção penal",1.5],["Crimes contra a dignidade sexual",1.5],["Crimes contra a fé pública",1.5]],"Direito Processual Penal":[["Inquérito policial e investigações preliminares",13.6],["Provas: teoria geral, meios de prova e meios de obtenção de prova",13.2],["Ação penal e ação civil ex delicto",10.0],["Procedimento comum: ordinário, sumário e sumaríssimo",9.6],["Prisões e medidas cautelares diversas da prisão",9.0],["Jurisdição e competência",7.8],["Sentença, recursos e ações autônomas de impugnação",4.0],["Liberdade provisória",3.9],["Princípios, sistemas processuais e lei processual no tempo, no espaço e em relação às pessoas",2.0],["Questões e processos incidentes; medidas assecuratórias",2.0],["Sujeitos do processo; citações e intimações",2.0],["Acordo de não persecução penal",1.5],["Nulidades",1.5],["Lei 9.099/1995 — Juizados Especiais Criminais",1.5],["Lei 7.960/1989 — prisão temporária",1.0],["Lei 9.296/1996 — interceptação telefônica",1.0],["Controle externo da atividade policial",0.5]],"Direito Penal Militar":[["CPM, arts. 29 a 54 — crime, imputabilidade e concurso de agentes",22.6],["CPM, arts. 1º a 28 — aplicação da lei penal militar (art. 9º: crime militar em tempo de paz)",21.0],["CPM, arts. 55 a 135 — penas, medidas de segurança, ação penal e extinção da punibilidade",19.4],["CPM, arts. 205 a 297 — crimes contra a pessoa, o patrimônio e a incolumidade pública",7.7],["CPM, arts. 298 a 354 — crimes contra a administração militar e a administração da justiça militar",7.7],["CPM, arts. 136 a 182 — crimes contra a segurança externa e contra a autoridade ou disciplina militar",7.6],["CPM, arts. 183 a 204 — crimes contra o serviço militar e o dever militar",7.6]],"Legislação de Trânsito":[["CTB, arts. 26 a 67 — normas gerais de circulação e conduta",24.3],["CTB, arts. 80 a 90 — sinalização",14.4],["CTB, arts. 256 a 279-A — penalidades e medidas administrativas",12.6],["CTB, arts. 291 a 312-B — crimes de trânsito",11.7],["CTB, arts. 114 a 160 — identificação, registro e licenciamento de veículos e habilitação",9.9],["CTB, art. 23 — competência das Polícias Militares",8.1],["CTB, arts. 1º a 4º — disposições preliminares",3.0],["CTB, arts. 96 a 102 — veículos",3.0],["CTB, art. 280 — auto de infração",2.0]],"Língua Portuguesa":[["Compreensão e interpretação de textos",18.2],["Emprego das classes de palavras no texto",14.0],["Sintaxe da oração e do período",12.0],["Semântica: denotação e conotação, sinonímia e antonímia, figuras de linguagem",8.9],["Elementos de coesão",6.1],["Concordância verbal e nominal",6.0],["Pontuação",6.0],["Estrutura e formação das palavras; ortografia e acentuação",5.0],["Regência verbal e nominal",4.8],["Reescrita de orações, períodos e parágrafos",2.9],["Tipologias e gêneros textuais; elementos da comunicação e funções da linguagem",2.8],["Crase",2.8]],"Informática":[["Windows 11",14.6],["Hardware e software",12.2],["LibreOffice 7 Calc",11.1],["LibreOffice 7 Writer",10.0],["Segurança: vírus, worms e antivírus",8.9],["Navegadores Edge, Chrome e Firefox; correio eletrônico",8.2],["Nuvem e ferramentas de colaboração",6.7],["LibreOffice 7 Impress",3.0],["LGPD (Lei 13.709/2018)",3.0]]};
  const INCIDS = {"PC-PR": INCID, "TJ-SP Escrevente": INCID_TJ, "GCM Campinas": INCID_GCMC, "PRF Policial": INCID_PRF, "PM SC Soldado": INCID_PMSC};
  const FOCO_FORA = {"PM SC Soldado": {
    "Direito Penal": /^Ilicitude|^Concurso de pessoas|dignidade sexual|fé pública/,
    "Direito Processual Penal": /^Princípios, sistemas processuais|^Controle externo|^Questões e processos incidentes|^Sujeitos do processo|^Nulidades|^Lei 9\.296/,
    "Legislação de Trânsito": /^CTB, arts\. 1º a 4º —|^CTB, arts\. 96 a 102|^CTB, art\. 280/,
    "Língua Portuguesa": /^Crase/,
    "Informática": /^LibreOffice 7 Impress/
  }};
  // 19/11/2026: assuntos do plano do TJ-SP que juntam dois itens do edital (a incidência da Vunesp vem por item).
  // Sem isto, a Sessão de hoje contava cada um duas vezes (84 assuntos em vez de 76) e o selo "foco 80%" não aparecia neles.
  const ASSUNTO_PARTES = {"TJ-SP Escrevente": {
    "Matemática|Razão, proporção, regra de três e situações-problema": ["Razão, proporção e regra de três simples e composta", "Resolução de situações-problema"],
    "Matemática|Tabelas, gráficos e médias (simples e ponderada)": ["Tabelas e gráficos", "Média aritmética simples e ponderada"],
    "Direito Constitucional|CF, arts. 37 a 41 — administração pública e servidores públicos": ["CF, arts. 37 e 38 — administração pública", "CF, arts. 39 a 41 — servidores públicos"],
    "Direito Penal|CP, arts. 312 a 327 — crimes praticados por funcionário público contra a administração": ["CP, arts. 312 a 317 — peculato, inserção de dados falsos, concussão e corrupção passiva", "CP, arts. 319 a 327 — prevaricação, condescendência, advocacia administrativa e conceito de funcionário público"]
  }};
  const partesDe = (c, d, a) => ((ASSUNTO_PARTES[c] || {})[d + "|" + a]) || [a];
  // % da disciplina que a banca cobra neste assunto (soma das partes); null = sem dado
  function incAssunto(c, d, a){
    const I = INCIDS[c] && INCIDS[c][d]; if (!I) return null;
    let s = 0, achou = false;
    partesDe(c, d, a).forEach(p => { const x = I.find(y => y[0] === p); if (x && x[1] != null){ s += x[1]; achou = true; } });
    return achou ? s : null;
  }
  function focoDe(c, d, a){
    if (!c || !d || !a) return null;
    const I = INCIDS[c] && INCIDS[c][d]; if (!I) return null;
    const f = FOCO_FORA[c];
    if (f) return {in: !(f[d] && f[d].test(a))};
    const partes = partesDe(c, d, a);
    if (!partes.some(p => I.some(x => x[0] === p))) return null;
    const tot = I.reduce((s, x) => s + (x[1] || 0), 0); if (!tot) return null;
    let acc = 0; const dentro = new Set();
    for (const x of I.slice().sort((p, q) => (q[1] || 0) - (p[1] || 0))){ if (acc / tot >= 0.8) break; dentro.add(x[0]); acc += x[1] || 0; }
    return {in: partes.some(p => dentro.has(p))};
  }
  const INC_FONTE = {"PM SC Soldado": ["AOCP", "até 2026", "questões do Instituto AOCP no Qconcursos (Raio-X do curso da PM SC, de 07/11/2026)"], "PC-PR": ["FGV", "2020 a 2025", "provas da FGV de 2020 a 2025 (Estratégia)"], "TJ-SP Escrevente": ["Vunesp", "2021 a 2025", "cinco provas da Vunesp para Escrevente do TJ-SP, de 2021 a 2025, com peso 2 para a de 2025"], "GCM Campinas": ["VUNESP", "Qconcursos, coletado em 11/11/2026", "questões da VUNESP para Guarda Municipal (932) e de Guarda de todas as bancas no Qconcursos, com peso igual para as duas fatias"], "PRF Policial": ["Cebraspe", "Qconcursos, coletado em 12/11/2026", "pesos das provas PRF 2019 e 2021 (378 questões) e grupos de assuntos de todo o Cebraspe"]};
  const incDe = (c, d) => (INCIDS[c] && INCIDS[c][d]) || [];

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const pad = n => String(n).padStart(2,"0");
  const iso = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  // 19/11/2026: o dia de estudo vira às 4h, não à meia-noite (como no Anki). Antes, o bloco de 18/11 registrado às 00h38
  // entrou como estudo de 19/11 e a Sessão de 19/11 apareceu "presa" nele. Agora o que se faz de madrugada conta para o dia anterior.
  const VIRADA_H = 4;
  const today = () => iso(new Date(Date.now() - VIRADA_H * 36e5));
  const addDays = (s,n) => { const [y,m,d]=s.split("-").map(Number); const dt=new Date(y,m-1,d+n); return iso(dt); };
  const diffDays = (a,b) => { const p=s=>{const [y,m,d]=s.split("-").map(Number);return Date.UTC(y,m-1,d)}; return Math.round((p(b)-p(a))/864e5); };
  const br = s => s ? s.slice(8,10)+"/"+s.slice(5,7) : "";
  const brA = s => s ? br(s) + (s.slice(0,4) !== today().slice(0,4) ? "/" + s.slice(0,4) : "") : "";   // 19/11/2026: "errou em 17/12" de erro importado de 2025 parecia data futura
  // Prova da vez: a prova "principal" em estudo que ainda não passou (19/10/2026: TJ-SP, decisão dele);
  // sem principal, a próxima prova "em estudo" que ainda não passou; sem nenhuma, a mais recente fora do arquivo.
  const alvo = () => {
    const t = today(), at = ativas(), pr = at.find(p => p.principal && t <= p.data && !pausada(p));
    if (pr) return pr.id;
    const f = at.find(p => t <= p.data && !pausada(p)) || at.find(p => t <= p.data) || at[at.length - 1];
    if (f) return f.id;
    const fora = PROVS.filter(p => p.status !== "arquivada");
    return (fora[fora.length - 1] || PROVS[PROVS.length - 1] || {id:""}).id;
  };
  const provaAlvo = () => PROVA_DE[alvo()];
  // Outras provas em estudo que ainda não passaram (19/10/2026: GCM Guarulhos até 29/11, atrás do TJ-SP).
  const secundarias = () => { const t = today(), a = alvo(); return ativas().filter(p => p.id !== a && t <= p.data && !pausada(p)).map(p => p.id); };
  const num1 = v => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",");
  const lsGet = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch(e){} };

  let db = null, downloads = null, items = [], reviewing = null, readOnly = false;

  // topo da página e listas de provas: refeitos sempre que o cadastro de provas muda
  function renderTopo(){
    const a = alvo(), p = provaDe(a), d = p ? diffDays(today(), p.data) : null;
    const sec = secundarias().map(id => { const q = provaDe(id), n = diffDays(today(), q.data); return ` · ${esc(id)} ${n > 1 ? `em ${n} dias` : n === 1 ? "amanhã" : "hoje"}`; }).join("");
    const pz = pausadas(), pzTxt = pz.length ? ` · <span title="${esc(pz.map(q => q.id).join(", "))}: ${pz.length > 1 ? "voltam" : "volta"} em ${br(pz[0].estudo_desde)}">${pz.length > 1 ? `outras ${pz.length} em pausa` : `${esc(pz[0].id)} em pausa`} até ${br(addDays(pz[0].estudo_desde, -1))}</span>` : "";
    const pr = presenciais(), prTxt = pr.length ? ` · <span title="Feitas como simulado presencial, sem horas desviadas do TJ-SP">${pr.map(q => esc(q.id.replace(/ (Soldado|Técnico Suporte)$/, ""))).join(" e ")}: simulado presencial</span>` : "";
    $("countdown").innerHTML = !p ? "Nenhuma prova cadastrada" : `${esc(a)} · ${esc(BANCA[a] || "")} · <b>${p.status !== "ativa" ? (SITUACOES[p.status] || "").toLowerCase() || "prova feita" : d > 1 ? `prova em ${d} dias` : d === 1 ? "prova amanhã" : d === 0 ? "prova hoje" : "prova já passou: atualize na aba Provas"}</b>${sec}${pzTxt}${prTxt}`;
    const kit = kitDe(a), lk = $("lk-prompts");
    if (lk){ lk.hidden = !kit; if (kit) lk.href = kit; }
    const opts = (sel, primeira) => {
      if (!sel) return;
      const cur = sel.value, ids = PROVS.filter(x => x.status !== "arquivada" || items.some(i => i.concurso === x.id)).map(x => x.id);
      items.forEach(i => { if (i.concurso && !ids.includes(i.concurso)) ids.push(i.concurso); });
      sel.innerHTML = (primeira ? `<option value="">${primeira}</option>` : "") + ids.map(id => `<option value="${esc(id)}">${esc(id)}</option>`).join("");
      sel.value = ids.includes(cur) ? cur : (primeira ? "" : a);
    };
    opts($("f-concurso")); opts($("flt-conc"), "Todos os concursos");
    const dl = $("dl-disc");
    dl.innerHTML = [...new Set(Object.values(EDITAL).flatMap(e => Object.keys(e)))].map(n => `<option value="${esc(n)}"></option>`).join("");
  }
  (function(){
    const causeSel = $("f-causa"), fc = $("flt-cause");
    for (const [k,v] of Object.entries(CAUSES)) { causeSel.add(new Option(v.label,k)); fc.add(new Option(v.label,k)); }
    const cc = document.querySelector('#add-form .causas[data-for="f-causa"]');
    if (cc) cc.innerHTML = Object.entries(CAUSES).map(([k,v]) => `<button type="button" data-v="${k}" aria-pressed="false">${esc(v.label)}</button>`).join("");
    renderTopo();
  })();

  function toast(msg){ const t=$("toast"); t.textContent=msg; t.hidden=false; clearTimeout(toast._t); toast._t=setTimeout(()=>t.hidden=true,2600); }
  function note(msg){ const n=$("status-note"); n.textContent=msg; n.hidden=!msg; }

  // 09/12/2026 (benchmarking: reaprendizagem espaçada, Rawson & Dunlosky; intervalo ótimo cresce com a distância até a prova, Cepeda et al. 2008):
  // erro dominado volta 1 vez, 30 dias depois da última revisão (sem passar da prova). Acertou: fica dominado de vez (manut_ok). Errou: volta ao ciclo.
  const MANUT_D = 30;
  function manutDia(it){
    if (!it.dominada || it.manut_ok) return null;
    const h = it.historico || [], u = h.length ? h[h.length - 1].data : null; if (!u) return null;
    const d = addDays(u, MANUT_D), p = provaAlvo(); return p && d > p ? null : d;
  }
  function status(it){   // 22/12/2026: uma conta por erro em cada montagem de tela
    if (!memoTela) return status0(it);
    const m = memoTela.st ||= new Map(); let v = m.get(it); if (!v) m.set(it, v = status0(it)); return v;
  }
  function status0(it){
    if (it.dominada){ const m = manutDia(it); if (m && m <= today() && !errArq(it) && naVez(it)) return {k:"due", text:"Manutenção: 30 dias depois do domínio"}; return {k:"done", text:"Dominado"}; }
    // 28/11/2026: o Estatuto da Pessoa com Deficiência fica dentro de Atualidades no edital, mas é lei seca: a orientação certa é o grupo
    // de flashcards PCD (aba Fichas, desde 22/11), não "acompanhe pelas notícias"
    if (errArq(it)) return {k:"off", text:DISC_FORA_ESTUDO.has(it.disciplina) ? (/pessoa com defici|13\.146/i.test((it.assunto || "") + " " + (it.fonte || "")) ? "Estatuto da Pessoa com Deficiência: fora do Caderno. Refaça pelo Mapa da lei ou pelos flashcards do grupo Pessoa com Deficiência (aba Fichas)" : "Atualidades: fora das revisões (acompanhe pelas notícias)") : semContexto(it) || /incompleta/.test(it.fora_edital || "") ? "Questão incompleta (falta o texto, a tira ou a figura): fora da revisão" : /^avisada/.test(it.fora_edital || "") ? "Você avisou um problema nesta questão: fora da revisão" : it.fora_edital ? "Fora do edital do TJ-SP: arquivado" : "Prova arquivada: fora da revisão"};
    if (!naVez(it)) return {k:"off", text:"Fora da prova da vez"};
    const d = diffDays(today(), it.proxima_revisao || today());
    if (d <= 0) return {k:"due", text:"Revisar hoje"};
    if (typeof vespera === "function" && vespera() && (it.proxima_revisao || "") <= (provaVesp() || {data: provaAlvo()}).data) return {k:"due", text:"Antecipada (véspera)"};
    return {k:"open", text: d===1 ? "Revisar amanhã" : `Revisar em ${d} dias`};
  }
  // v270 (11/12/2026): questões do QConcursos com figura, gráfico ou expressão em imagem chegam só com o texto, e a parte
  // em imagem fica em branco (ex.: "Procedimento I:" vazio, "conforme mostra a figura" sem figura). Sem aviso, a revisão
  // parecia sem resposta possível. O aviso diz o que falta e põe o link da questão original, quando a fonte tem um.
  function faltaParte(it){
    const t = String(it.enunciado || ""); if (!t) return "";
    const fig = /\b(mostra|indica|ilustra|representa)(da)? a figura(?! d[eoa]s? )|\bn[ao] figura\s*(abaixo|acima|a seguir|ao lado|seguinte|[,.;:)]|$)|\ba figura (abaixo|a seguir|seguinte)\b|\bo gr[aá]fico (abaixo|a seguir|seguinte)\b|\bconforme (a figura(?! d[eoa]s? )|o gr[aá]fico\b)/im.test(t);
    const linhas = t.split("\n"), rotuloVazio = l => /^[^:]{1,40}:\s*$/.test(l.trim());
    let vazio = /\b(express[aã]o|equa[cç][aã]o|express[oõ]es)\s*\n/i.test(t);
    for (let i = 0; !vazio && i < linhas.length - 1; i++) if (rotuloVazio(linhas[i]) && rotuloVazio(linhas[i + 1])) vazio = true;
    if (!fig && !vazio) return "";
    const url = (String(it.fonte || "").match(/https?:\/\/[^\s<]*[^\s<.,;)]/) || [])[0] || "";
    const lk = url ? fonteHtml(url) : "";
    return `${fig ? "A figura desta questão" : "Parte desta questão (fórmula ou expressão)"} não veio com o texto. ${lk ? `Abra a original antes de responder: ${lk}` : "Se não lembrar dela, responda pela regra."}`;
  }
  // 31/12/2026 (v701, pedido dele: "some com esse tipo de questão que espera que eu adivinhe"): erro que só se responde com um texto, uma tira ou
  // uma figura que não veio junto sai de toda revisão, sem precisar de toque; continua guardado no Caderno. Fica a questão que traz no enunciado o trecho a reescrever.
  const semCtx = new WeakMap();
  function semContexto(it){
    if (semCtx.has(it)) return semCtx.get(it);
    const e = String(it.enunciado || ""), pt = /Portugu/i.test(it.disciplina || "");
    const v = !!faltaParte(it) || /texto(-base)?[^.\]]{0,80} n[ãa]o aparece/i.test(e) || (pt && e.length < 300 && (/^\s*\[Texto: [^\]]*\]/.test(e)
      || /\b(quadrinhos?|charge|tirinha)\b|(^|[^\wÀ-ÿ])(o autor|a autora|do autor|da autora)(?![\wÀ-ÿ])|\b(no|do|ao|pelo) texto\b|(º|°|o|\b(primeiro|segundo|terceiro|quarto|quinto|último)) par[áa]grafo/i.test(e)) && !/substitu[ií]|reescrit/i.test(e));
    semCtx.set(it, v); return v;
  }
  // 01/01/2027 (v727, pedido dele: "isso daí tinha que estar na revisão como erro"): o erro sem o texto volta à revisão quando o banco tem outra questão,
  // completa, da mesma regra. Na tela entra só a outra; a que veio sem o texto nunca é mostrada. A lista fica neste aparelho para valer já na abertura.
  const CTX_K = "cad-ctx-volta"; let ctxIds = new Set((() => { try { return JSON.parse(lsGet(CTX_K) || "[]"); } catch(_){ return []; } })()), ctxSemBanco = false;
  const ctxVolta = it => !ctxSemBanco && ctxIds.has(it.id);
  function ctxRefaz(){
    if (typeof FD === "undefined" || !FD || !items.length) return; const n = new Set();
    items.forEach(i => { if (i.dominada || i.exemplo || i.fora_edital || !semContexto(i)) return; try { if (espIrma(i, true)) n.add(i.id); } catch(_){} });
    if (n.size === ctxIds.size && [...n].every(x => ctxIds.has(x))) return; ctxIds = n; lsSet(CTX_K, JSON.stringify([...n])); render();
  }
  if (window.__SEED) window.__semctx = () => Object.fromEntries(items.map(i => [i.id, status(i).k]));   // só no teste
  function hasAlts(it){ return it.alternativas && LETTERS.some(l => it.alternativas[l]); }
  // item sem alternativas com gabarito C/E (alternativa dissecada, 19/11/2026) é de Certo ou Errado
  const gabTxt = it => !hasAlts(it) && /^[CE]$/.test(it.gabarito || "") ? (it.gabarito === "C" ? "Certo" : "Errado") : (it.gabarito || "");

  // ---------- render ----------
  // 31/10/2026: a lista do Caderno (com 300 erros, 89% da página) só se redesenha com a aba aberta; escondida, fica marcada
  // e se desenha quando a aba abre (setTab). renderFichas já faz o mesmo por conta própria.
  const abaVisivel = k => { const v = $("view-" + k); return !!v && !v.hidden; };
  const abaSuja = {caderno:false};
  function renderListSe(){ if (abaVisivel("caderno")){ abaSuja.caderno = false; renderList(); } else abaSuja.caderno = true; }
  // 21/11/2026 (auditoria v118): cada parte da tela é montada isolada; um dado antigo que quebre uma delas não derruba as outras
  // 21/12/2026 (Central 5): durante a montagem de uma parte da tela os dados não mudam; a fila e o desempenho saem uma vez só e são reaproveitados
  let memoTela = null;
  function comMemo(fn){ if (memoTela) return fn(); memoTela = {}; try { return fn(); } finally { memoTela = null; } }
  function isola(nome, fn){ try { comMemo(fn); } catch(e){ console.error("[Central] falhou ao montar " + nome, e); note(`Uma parte da tela (${nome}) não abriu por causa de um dado inesperado. O resto funciona; recarregue a página.`); } }
  // 22/12/2026: na abertura, com o Caderno fechado, a revisão (e as barras, filtros e lista) espera os dados pararem de chegar; abrir a aba desenha na hora.
  let cadAg = 0;
  function renderCad(){ if (cadAg){ clearTimeout(cadAg); cadAg = 0; } isola("revisão", renderReview); isola("barras", renderBars); isola("filtros", renderFilters); isola("lista", renderListSe); }
  function render(){ isola("resumo", renderStats); if (performance.now() < 9000 && $("view-caderno").hidden){ clearTimeout(cadAg); cadAg = setTimeout(renderCad, 900); } else renderCad(); if (typeof renderHoje === "function") renderHojeLogo(); if (typeof renderFichas === "function") isola("Fichas", renderFichas); if (typeof atualizarHudGamificado === "function") isola("painel", atualizarHudGamificado); }

  function renderStats(){
    const due = items.filter(i => status(i).k==="due").length;
    let tot=0, ok=0; items.forEach(i => (i.historico||[]).forEach(h => { tot++; if(h.acertou) ok++; }));
    $("s-total").textContent = items.length;
    const nb = batch().length;
    $("s-due").textContent = nb;
    $("s-due-l").textContent = due > nb ? `no lote de hoje · ${due} vencidos ao todo` : "para revisar hoje";
    $("s-rate").textContent = tot ? Math.round(ok/tot*100)+"%" : "–";
    $("s-done").textContent = items.filter(i => i.dominada).length;
    $("btn-clear-ex").hidden = readOnly || !items.some(i => i.exemplo);
  }

  // ---------- prova da vez ----------
  // Um erro (ou treino) de outra prova conta na disciplina da prova da vez que tem a mesma família
  // (Português com Português, Raciocínio Lógico com Matemática, Tecnologia com Informática) ou nos
  // "Específicos" que absorvem aquela família (Penal, Processo Penal e Constitucional nas GCMs).
  function discNoAlvo(conc, disc, assunto){ return discPara(alvo(), conc, disc, assunto); }
  // 22/10/2026: a mesma regra para qualquer prova (usada para saber se um erro de prova arquivada ainda serve a alguma prova em estudo)
  // 22/12/2026: conta pura (só depende do cadastro das provas), guardada até o cadastro mudar
  let discMemo = new Map(), discMemoV = -1;
  function discPara(a, conc, disc, assunto){
    if (!EDITAL[a]) return null; if (!conc || conc === a) return disc;
    if (discMemoV !== provasV || discMemo.size > 4000){ discMemo = new Map(); discMemoV = provasV; }
    const k = a + "|" + conc + "|" + disc + "|" + assunto; let v = discMemo.get(k);
    if (v === undefined) discMemo.set(k, v = discPara0(a, conc, disc, assunto)); return v;
  }
  function discPara0(a, conc, disc, assunto){
    const ed = EDITAL[a];
    if (!ed) return null;
    if (!conc || conc === a) return disc;
    // mapa explícito da prova da vez (19/10/2026): [disciplina de destino ou null, filtro opcional pelo assunto]
    // 19/10/2026 (noite): a regra pode ser uma lista de [destino, filtro], testada em ordem (ex.: os Específicos de Guarulhos
    // vão para Constitucional, Processo Penal, Penal ou Legislação Especial da PM SC conforme o assunto).
    const m = (MAPA[a] || {})[disc];
    if (m){
      const regras = Array.isArray(m[0]) ? m : [m];
      for (const [para, re] of regras){
        if (!para || !ed[para]) { if (regras.length === 1) return null; continue; }
        if (!re) return para;
        try { if (assunto && new RegExp(re, "i").test(assunto)) return para; } catch(e){}
      }
      return null;
    }
    if (ed[disc]) return disc;
    const f = famDe(disc), ds = Object.keys(ed);
    return ds.find(d => famDe(d) === f) || ds.find(d => ((ABS[a] || {})[d] || []).includes(f)) || null;
  }
  // Segunda prova em estudo (19/10/2026: GCM Guarulhos até 29/11): os erros dela continuam na fila mesmo sem
  // disciplina equivalente na prova da vez, num grupo próprio ("GCM Guarulhos · Conhecimentos Específicos").
  // 31/10/2026: a partir do campo fila_desde da prova secundária (04/11/2026: nenhuma prova usa mais; era da PE, que saiu),
  // erro de prova que já não está em estudo e cai numa disciplina dela entra no grupo dela (
  // ex.: Penal Militar da PM SC numa prova militar seguinte). Antes dessa data, nada muda na fila.
  const grupoFila = it => {
    if (errArq(it)) return null;
    const a = discNoAlvo(it.concurso, it.disciplina, it.assunto);
    if (a != null) return a;
    const secs = secundarias();
    if (secs.includes(it.concurso)) return it.concurso + " · " + it.disciplina;
    const t = today();
    for (const s of secs){ const p = provaDe(s); if (!p || !p.fila_desde || t < p.fila_desde) continue; const d = discPara(s, it.concurso, it.disciplina, it.assunto); if (d) return s + " · " + d; }
    return null;
  };
  const naVez = it => grupoFila(it) != null;
  // risco de um grupo da segunda prova, na escala da prova da vez: fatia dos pontos dela × total de questões da prova da vez × 50% × 0,6 (segunda prioridade)
  function riscoSec(g){
    const i = g.indexOf(" · "), c = g.slice(0, i), d = g.slice(i + 3), ed = EDITAL[c] || {}, tot = Object.keys(ed).reduce((s, k) => s + ed[k] * pesoQ(c, k), 0);
    const qa = Object.values(EDITAL[alvo()] || {}).reduce((s, x) => s + x, 0);
    return tot && ed[d] ? ed[d] * pesoQ(c, d) / tot * qa * 0.5 * 0.6 : 0.5;
  }

  // ---------- desempenho por disciplina: fonte única para a fila, o plano e o painel ----------
  // Junta simulados, questões geradas aqui e blocos de questões lançados na aba Hoje.
  // Chance de acerto com correção de Laplace: (acertos + 1) / (questões + 2); sem dados, conta 50%.
  function blocosLancados(){
    const out = [];
    for (const dia in plano){
      const r = plano[dia].res || {};
      for (const k in r){
        const x = r[k]; if (!x || !(+x.n > 0)) continue;
        out.push({dia, n:+x.n, ok:+x.ok || 0, d:x.d, c:x.c || "PC-PR", ant:x.ant, err:x.err, resp:x.resp, ii:+k});
        // prova anterior corrigida pelo gabarito: os acertos por disciplina também alimentam "Onde estão os pontos"
        if (x.por) for (const disc in x.por){ const v = x.por[disc]; if (v && +v[1] > 0) out.push({dia, n:+v[1], ok:+v[0] || 0, disc, c:x.c || "PC-PR"}); }
      }
      (plano[dia].livres || []).forEach(x => { if (x && +x.n > 0) out.push({dia, n:+x.n, ok:+x.ok || 0, disc:x.disc, c:x.c || "PC-PR"}); });
    }
    return out;
  }
  function discsDoCodigo(cod, conc){
    if (typeof cod === "string" && cod.startsWith("D:")) return [cod.slice(2)];      // plano automático: o código já é a disciplina
    if (cod === "ALL") return Object.keys(EDITAL[conc] || EDITAL[alvo()] || {});
    if (COD_DISC[cod] && (!conc || conc === "PC-PR")) return COD_DISC[cod];
    const g = GCOD[cod]; if (!g) return [];
    const ed = EDITAL[alvo()];
    const d = g.find(x => ed[x]) || g[0];
    return [d];
  }
  // 19/11/2026: treino e bloco de disciplina exclusiva de prova arquivada (a mesma regra do errArq) não contam no desempenho da prova da vez.
  // Antes, 51 treinos de Direito Penal Militar da PM SC entravam como Direito Penal do TJ-SP e 35 de Legislação Institucional como Legislação Interna.
  const foraArq = (c, d) => { const p = provaDe(c); return !!p && p.status === "arquivada" && (!Array.isArray(p.arq_fora) || p.arq_fora.includes(d)); };
  function perf(){ return (memoTela ? memoTela.perf ||= perf0() : perf0()).map(r => ({...r})); }
  function perf0(){
    const a = alvo(), ed = EDITAL[a], bl = blocosLancados(), dn = new Map();
    const discNoAlvo = (c, d, s) => { const k = c + "|" + d + "|" + s; let v = dn.get(k); if (v === undefined){ v = discPara(a, c, d, s); dn.set(k, v); } return v; };   // mesma conta da função de fora, uma vez por matéria e assunto
    // 22/12/2026 (53ª rodada): cada treino e cada erro é classificado uma vez, não uma vez por disciplina da prova
    const por = (l, serve) => { const m = {}; l.forEach(x => { if (!serve(x)) return; const k = discNoAlvo(x.concurso, x.disciplina, x.assunto); (m[k] ||= []).push(x); }); return m; };
    const trD = por(treinos, x => !x.via_nucleo && !trCE(x) && !foraArq(x.concurso, x.disciplina)), erD = por(items, i => !errArq(i));
    return Object.entries(ed).map(([d, q]) => {
      const pts = q * pesoQ(a, d);
      const t = trD[d] || [];
      const gn = t.reduce((s, x) => s + (+x.feitas > 0 ? +x.feitas : 1), 0);
      const gok = t.reduce((s, x) => s + (+x.feitas > 0 ? (+x.acertos || 0) : (x.acertou ? 1 : 0)), 0);
      let bn = 0, bok = 0;
      bl.forEach(b => {
        const ds = (b.disc ? [b.disc] : discsDoCodigo(b.d, b.c)).filter(x => !foraArq(b.c, x)).map(x => discNoAlvo(b.c, x));
        if (ds.includes(d)){ bn += b.n / ds.length; bok += b.ok / ds.length; }
      });
      if (typeof nuc !== "undefined" && nuc && nuc.tp){
        for (const [nk, rec] of Object.entries(nuc.tp)){
          const ns = (typeof NUC_POR_K !== "undefined" && NUC_POR_K.get(nk)) || {disc: nk.split("|")[0], a: nk.split("|")[1] || "", c: "TJ-SP Escrevente"};
          if (discNoAlvo(ns.c || "TJ-SP Escrevente", ns.disc, ns.a) === d){
            ((rec && rec.h) || []).forEach(h => { if (h && +h[1] > 0){ bn += +h[1]; bok += (+h[2] || 0); } });
          }
        }
      }
      // simulados da PC-PR: os Direitos vêm somados (15 questões nas 5 disciplinas), então cada uma recebe 1/5.
      const sims = []; let share = 1;
      if (a === "PC-PR"){
        const cod = Object.keys(COD_DISC).find(c => COD_DISC[c].includes(d)), m = METAS.find(x => x[1] === cod);
        share = cod ? COD_DISC[cod].length : 1;
        if (m) sims.push({nome:"Sim. 1", ok:m[3], tot:m[2]});
        if (m && sim2 && num(sim2.acertos[cod]) != null) sims.push({nome:"Sim. 2", ok:num(sim2.acertos[cod]), tot:m[2]});
      }
      const n = gn + bn + sims.reduce((s,x) => s + x.tot/share, 0), ok = gok + bok + sims.reduce((s,x) => s + x.ok/share, 0);
      const mine = erD[d] || [];
      const rev = mine.flatMap(i => i.historico || []);
      const est = (ok + 1) / (n + 2);
      return {d, q, pts, n, ok, gn, gok, bn, bok, sims, grupo: share > 1, rn: rev.length, rok: rev.filter(h => h.acertou).length, abertos: mine.filter(i => !i.dominada).length, est, risco: pts * (1 - est)};
    });
  }
  function perfMap(){ const m = {}; perf().forEach(r => m[r.d] = r); return m; }
  // risco (chance de erro) de um código de bloco do plano: média das disciplinas que ele cobre
  function riscoCod(cod, P){
    const ds = discsDoCodigo(cod, alvo() === "PC-PR" ? "PC-PR" : null).map(x => discNoAlvo(alvo() === "PC-PR" ? "PC-PR" : alvo(), x)).filter(x => P[x]);
    return ds.length ? ds.reduce((s,x) => s + (1 - P[x].est), 0) / ds.length : 0.5;
  }

  // ---------- fila de revisão com triagem ----------
  // As disciplinas se revezam na proporção dos pontos em risco de cada uma; dentro da disciplina,
  // primeiro o que você errou de novo na última revisão, depois o mais atrasado.
  // 11/12/2026: a cada três vagas da disciplina, uma é da primeira revisão mais atrasada (erro novo, nunca revisado).
  // Antes os reincidentes ocupavam o lote inteiro todo dia e os erros novos passavam semanas sem o D+1.
  let assVez = null;
  function isReincidente(it){
    if (!it || it.dominada) return false;
    if (it.reincidente) return true;
    const h = it.historico || [];
    if (h.some(x => !x.acertou)) return true;
    const k = (it.disciplina || "") + "|" + (it.assunto || "");
    const conta = memoTela && memoTela.ass || assVez || new Map();   // dentro de uma montagem de tela, conta os assuntos uma vez só
    if (!memoTela && !assVez){ assVez = conta; Promise.resolve().then(() => { assVez = null; }); }   // 53ª rodada: fora dela, uma vez por toque
    if (!conta.size) for (const x of items) if (!x.dominada){ const c = (x.disciplina || "") + "|" + (x.assunto || ""); conta.set(c, (conta.get(c) || 0) + 1); }
    if (memoTela) memoTela.ass = conta;
    return (conta.get(k) || 0) >= 2;
  }
  function emTrava48h(it){
    if (!it || it.dominada) return false;
    const t = today(), h = it.historico || [];
    if (h.length && !h[h.length - 1].acertou && diffDays(h[h.length - 1].data || it.criado_em || t, t) <= 2) return true;
    if (!h.length && isReincidente(it) && diffDays(it.criado_em || t, t) <= 2) return true;
    return false;
  }
  const reinc = it => { const h = it.historico || []; return (h.length && falhou(h[h.length - 1]) ? 2 : 0) + (isReincidente(it) ? 1 : 0) + duPeso(it); };
  const nuncaRevisado = it => !it.dominada && !(it.historico || []).length;
  // intercala: duas vagas na ordem normal, a terceira para o erro novo mais atrasado; o que sobrar de um lado segue no fim
  function intercalaNovos(lista){
    const novos = lista.filter(nuncaRevisado), resto = lista.filter(x => !nuncaRevisado(x));
    if (!novos.length) return lista;
    const lim = addDays(today(), -2), eFres = x => (x.criado_em || "") >= lim;   // entrou ontem ou anteontem
    if (!resto.length){ const a = lista.filter(eFres), b = lista.filter(x => !eFres(x)), out = []; while (a.length || b.length){ if (a.length) out.push(a.shift()); if (b.length) out.push(b.shift()); } return out; }
    novos.sort((a,b) => (a.proxima_revisao||"").localeCompare(b.proxima_revisao||"") || (a.criado_em||"").localeCompare(b.criado_em||"") || String(a.id).localeCompare(String(b.id)));
    const out = [];
    // 31/12/2026: nas 226 primeiras revisões dele, quem voltou ao erro no dia seguinte acertou 72%; depois de um mês, 40%. O erro de ontem não espera
    // atrás do antigo: enquanto houver erro de até 2 dias, uma vaga sim, outra não, é dele. Depois segue 1 em 3 para o mais atrasado.
    const fres = novos.filter(eFres); fres.forEach(x => novos.splice(novos.indexOf(x), 1));
    while (fres.length){ out.push(fres.shift()); if (resto.length) out.push(resto.shift()); }
    while (novos.length || resto.length){
      if (out.length % 3 === 2 && novos.length) out.push(novos.shift());
      else if (resto.length) out.push(resto.shift());
      else out.push(novos.shift());
    }
    return out;
  }
  function queue(){ return (memoTela ? memoTela.fila ||= queue0() : comMemo(queue0)).slice(); }
  function queue0(){
    const P = perfMap(), by = {}, rc = new Map(), reincDe = i => { let v = rc.get(i); if (v === undefined) rc.set(i, v = reinc(i)); return v; };
    items.filter(i => status(i).k === "due").forEach(i => (by[grupoFila(i)] ||= []).push(i));
    // o que já foi revisado hoje em cada disciplina empurra a vez dela para a frente: o revezamento continua de onde parou
    const t = today(), ja = {};
    items.forEach(i => { const n = (i.historico||[]).filter(h => h.data === t).length; if (n){ const d = grupoFila(i); ja[d] = (ja[d] || 0) + n; } });
    const out = [];
    for (const d in by){
      const r = Math.max(0.3, (P[d] && P[d].risco) || (d.includes(" · ") ? riscoSec(d) : 0.5));
      intercalaNovos(by[d].sort((a,b) => (reincDe(b) - reincDe(a)) || (a.proxima_revisao||"").localeCompare(b.proxima_revisao||"") || (a.criado_em||"").localeCompare(b.criado_em||"") || String(a.id).localeCompare(String(b.id))))
        .forEach((it, k) => out.push({it, key:(k + (ja[d] || 0) + 0.5) / r + (it.dominada ? 1000 : 0)}));   // manutenção depois das revisões do ciclo
    }
    return out.sort((a,b) => a.key - b.key || String(a.it.id).localeCompare(String(b.it.id))).map(o => o.it);
  }
  // 25/12/2026 (v441): uma por regra. Três erros da mesma regra no mesmo lote são repetição em massa (a resposta do primeiro ainda está na cabeça).
  // O lote leva um erro de cada regra; os outros da mesma regra, ou de regra já revista hoje, vão para o fim da fila e entram nos próximos dias.
  const rgCache = new WeakMap();
  function regraKey(it){
    const c = rgCache.get(it); if (c && c[0] === it.regra) return c[1]; let k = "";
    if (DISC_LEGAL.test(it.disciplina || "")){ const t = `${it.fonte || ""} ${it.regra || ""} ${it.assunto || ""}`, a = /\barts?\.?\s*(\d[\d.]*)\s*[º°o]?(-[A-Z])?(?:\s*,\s*(?:inc(?:iso)?\.?\s*)?([IVXLC]+)\b|\s*,?\s*(§\s*\d+))?/.exec(t); if (a) k = [it.disciplina, a[1].replace(/\./g, ""), a[2] || "", a[3] || (a[4] || "").replace(/\s/g, "")].join("|"); }
    else k = irTemas(it)[0] || "";
    rgCache.set(it, [it.regra, k]); return k;
  }
  function umaPorRegra(q, n = Infinity){   // v711: para quando já tem os n do lote (ao abrir, media a regra de todos os erros)
    const t = today(), vis = new Set(), a = [], b = []; items.forEach(i => { if ((i.historico || []).some(h => h.data === t)){ const k = regraKey(i); if (k) vis.add(k); } });
    for (const i of q){ const k = regraKey(i); if (k && vis.has(k)) b.push(i); else { if (k) vis.add(k); a.push(i); if (a.length >= n) return a; } } return a.concat(b);
  }
  // Lote do dia: com muita coisa vencida, a revisão vira um lote que cabe no tempo do plano.
  // O que sobra continua vencido e entra nos lotes dos próximos dias, na mesma ordem de valor.
  const LOTES = [15, 25, 40, 0];
  let lote = (() => { const v = lsGet("cad-lote"); return v == null || !LOTES.includes(+v) ? 25 : +v; })();
  function feitasHoje(){ const t = today(); let n = 0; items.forEach(i => (i.historico||[]).forEach(h => { if (h.data === t) n++; })); return n; }
  function loteExtra(){ const v = (lsGet("cad-lote-extra") || "").split("|"); return v[0] === today() ? (+v[1] || 0) : 0; }
  function loteMeta(){ return (typeof vespera === "function" && vespera()) ? 0 : (typeof nucVoltaHoje === "function" && nucVoltaHoje()) ? Math.min(lote || 10, 10) : lote; }   // 08/12/2026: dia de volta = lote de 10
  function batch(){
    const m = loteMeta(); if (!m) return queue();
    const n = Math.max(0, m + loteExtra() - feitasHoje()); return n ? umaPorRegra(tvCorta(queue()), n).slice(0, n) : [];
  }

  // ---------- questão espelho ----------
  // Depois de ESPELHO_APOS passagens pela questão original, a revisão troca por uma questão espelho:
  // mesma regra e mesma armadilha, com outra situação, outra redação e outra letra certa.
  const ESPELHO_APOS = 2;
  const mirrors = {};
  const passes = it => (it.historico||[]).length;
  const wantsMirror = it => !!(it.ger && espLocal(it, true)) || (passes(it) >= ESPELHO_APOS || isReincidente(it) || !!it.certeza) && !!(it.enunciado || it.regra);
  function altsFor(it){
    if (CONC[concEsp(it)]) return CONC[concEsp(it)].alts;
    const n = hasAlts(it) ? LETTERS.filter(l => it.alternativas[l]).length : 5;
    return Math.max(4, Math.min(5, n));
  }
  function buildMirrorPrompt(it, letra, L, bloco){
    const ce = concEsp(it), banca = bancaEsp(it) || "FGV", cfg = CONC[ce];
    const lines = [];
    lines.push(`Você elabora questões de concurso público no estilo da banca ${banca}. O candidato errou a questão abaixo e já passou por ela ${passes(it)} vezes na revisão, então pode estar decorando a resposta em vez de aprender a regra.`);
    lines.push(`Escreva UMA questão ESPELHO inédita, em português do Brasil: ela cobra a MESMA regra e a MESMA armadilha da original, mas com outra situação, outros personagens, outra redação e outra ordem de ideias, de modo que lembrar a letra ou a frase da questão original não ajude em nada. A alternativa correta não pode repetir a redação da alternativa correta original.`);
    lines.push(`Mude o ângulo de cobrança: se a original pedia a correta, você pode pedir a incorreta; se era conceito, faça caso prático; se era caso prático, mude os fatos de modo que a mesma regra decida a questão.`);
    lines.push(`Concurso ${ce}${cfg ? ` (cargo: ${cfg.cargo})` : ""}, disciplina ${it.disciplina}, assunto ${it.assunto}.`);
    if (ce !== it.concurso) lines.push(`O erro veio de ${it.concurso}, prova que o candidato não vai mais fazer. Escreva a questão no padrão de ${ce} e da banca ${banca}: personagens, situações e estilo de cobrança dessa prova, não os da original.`);
    if (banca) lines.push(`Estilo da banca ${banca}: ${estiloDe(banca)}`);
    lines.push(`Formato: exatamente ${L.length} alternativas (${L.join(", ")}), só uma correta. A alternativa correta deve ser a letra ${letra}. Não use "todas as anteriores" nem "nenhuma das anteriores".`);
    if (it.disciplina === "Língua Portuguesa") lines.push(`Crie um texto-base ORIGINAL e diferente do da questão original (de 6 a 14 linhas) e baseie a questão nele. Não reproduza textos de outros autores.`);
    lines.push(`\nQuestão original (NÃO copie; use só para saber qual regra e qual armadilha testar):`);
    if (it.enunciado) lines.push(clip(it.enunciado, 1400));
    if (hasAlts(it)) LETTERS.forEach(l => { if (it.alternativas[l]) lines.push(`  ${l}) ${clip(it.alternativas[l], 220)}`); });
    lines.push(`Gabarito original: ${it.gabarito}${it.marcada ? ` | o candidato marcou ${it.marcada}` : ""} | causa do erro: ${(CAUSES[it.causa]||{label:it.causa||"?"}).label}`);
    if (it.regra) lines.push(`Regra que ele precisa fixar: ${clip(it.regra, 400)}`);
    if (it.explicacao) lines.push(`Explicação da original: ${clip(it.explicacao, 700)}`);
    if (it.fonte) lines.push(`Base: ${clip(it.fonte, 160)}`);
    const fr = fichaFor(it);
    if (fr) lines.push(`Ficha de estudo do candidato (${fr.f[0]}, ${fr.f[1]}); mantenha a questão dentro do que ela cobre: ${clip(fr.f[2], 600)}`);
    const prev = (it.historico||[]).filter(h => h.tipo === "espelho" && h.enunciado);
    if (prev.length){ lines.push(`\nEle já fez estas questões espelho; a nova tem de ser diferente delas também:`); prev.slice(-4).forEach(h => lines.push(`- ${clip(h.enunciado, 220)}`)); }
    if (bloco && bloco.includes("<<<")) lines.push(bloco + `\nA questão tem de cobrar a MESMA regra da original. Se essa regra não estiver neste texto, responda {"enunciado":""}: questão de outra regra não serve.`);
    else {
      lines.push(`\nPrecisão: use apenas legislação, súmulas e doutrina reais e vigentes; nunca invente número de artigo, súmula ou prazo. Se houver divergência doutrinária ou jurisprudencial, cobre só o ponto pacífico. O gabarito tem de ser inequívoco. Se você não conhece com segurança o conteúdo de uma norma, faça a questão sobre o que é seguro e explique a limitação no campo "aviso".`);
      if (bloco) lines.push(bloco);
    }
    lines.push(COMENT_CURTO);
    lines.push(`\nResponda somente com um objeto JSON neste formato:\n{"texto_base":"texto-base ou string vazia","enunciado":"enunciado com o comando","alternativas":{${L.map(l => `"${l}":"..."`).join(",")}},"gabarito":"${letra}","comentarios":{${L.map(l => `"${l}":"por que está certa ou errada"`).join(",")}},"regra":"a regra testada, em uma linha","fonte":"dispositivo exato (ex.: art. 302, III, do CPP)","trecho":"frase copiada do texto da lei que prova o gabarito","aviso":""}`);
    return lines.join("\n");
  }
  async function genMirror(it){
    const L = LETTERS.slice(0, altsFor(it)), opts = L.filter(l => l !== it.gabarito);
    const letra = opts[Math.floor(Math.random()*opts.length)] || L[0];
    // 20/11/2026 (pedido dele: o espelho gastava limite demais): a questão é escrita no nível padrão, como no Treino desde 22/10;
    // a conferência no texto e a revisão independente (no nível do seletor "Revisão", Rigorosa por padrão) seguram o gabarito
    const tier = ($("g-tier") && $("g-tier").value) || "complex";
    // 21/10/2026: a base vem da fonte do erro ("art. 302, III, CPP"), do assunto ou das palavras da regra; sem texto da lei, sai como antes
    // 21/10/2026: a base vem da fonte do erro ("art. 302, III, CPP"), do assunto ou das palavras da regra; sem fonte na Central, a espelho não sai
    const prep = await prepararBase(it.concurso, it.disciplina, it.assunto, {fonte:it.fonte, regra:it.regra, enunciado:clip(it.enunciado, 300)});
    if (prep.modo === "falta") throw {code:"sem_texto", motivo:prep.motivo + " Revise a questão original desta vez."};
    const ruim = q => { const alts = q && q.alternativas; return !q || !q.enunciado || !alts || !L.every(l => alts[l] && String(alts[l]).trim()) || !L.includes(q.gabarito); };
    const g = await gerarConferida(bloco => buildMirrorPrompt(it, letra, L, bloco), prep, {modelTier:"default", cache:false}, q => ruim(q) ? {erro:{code:"invalid_json"}} : null, {banca:bancaEsp(it), disc:it.disciplina, tier});
    const q = g.q, base = g.base;
    const alts = q.alternativas;
    const com = q.comentarios || {};
    return {
      base, prova:g.prova, textoProva:g.textoProva, check:g.check, checks:g.checks, doutrina:g.doutrina, ctxLei: prep.modo === "lei" ? prep.base.texto : "",
      texto_base:String(q.texto_base||""), enunciado:String(q.enunciado),
      alternativas:Object.fromEntries(L.map(l => [l, String(alts[l])])), gabarito:q.gabarito,
      comentarios:Object.fromEntries(L.map(l => [l, String(com[l]||"")])),
      regra:String(q.regra||""), fonte:base ? base.disp : String(q.fonte||""), aviso:""
    };
  }
  const espPronto = it => { if (mirrors[it.id] && mirrors[it.id].q) return true; if (it.ger && espLocal(it, true)) return true; if (espIrma(it, true)) return true; if (semIa() && espAssTipo(it)) return true; const st = espLoaded && pickStored(it); return !!(st && conferida(st)); };
  function ensureMirror(it){
    const have = mirrors[it.id];
    if (have) return have;
    if (!espLoaded || mrSemBanco(it)) return {q:null, err:null, gen:false};
    const st = pickStored(it);
    // espelho guardado antes da conferência obrigatória (21/10/2026) não volta: sai outra, conferida
    if (st && conferida(st)){ const r = mirrors[it.id] = {q:st, err:null, gen:false}; if (!st.check) checkMirror(st, it, true); return r; }
    if (it.ger){
      if (/^(pt|lei|prz|at)\b/.test(it.ger)){ const b = espIrma(it); if (b && !b.ja) return mirrors[it.id] = {q:b, err:null, gen:false}; }   // v710: nestes, o gerador sorteia dentro do assunto; a questão pronta da mesma regra vem antes
      const lq = espLocal(it); if (lq && (!/^pt\b/.test(it.ger) || mrMesma(it, lq))) return mirrors[it.id] = {q:lq, err:null, gen:false};
      if (/^(lei|at|prz)$/.test(it.ger)){   // lei seca literal / atalhos: outra questão do mesmo assunto, montada na página
        const s = mirrors[it.id] = {q:null, err:null, gen:true}, r = {cfg:{alts:Math.max(2, Object.keys(it.alternativas || {}).length || 5), banca:arqv(it) ? bancaEsp(it) : it.banca || BANCA[it.concurso] || "", conc:it.concurso}}, slot = {disc:it.disciplina, assunto:it.assunto, inc:false};
        (it.ger === "lei" ? semIaQuestao(r, slot) : it.ger === "prz" ? siPrazo(r, slot).then(q => q || semIaQuestao(r, slot)) : siAtalho(r, slot)).then(q => { if (q){ q.local = true; q.check = Object.assign({}, q.check, {gabarito:q.gabarito}); } if (q && mrMesma(it, q)) s.q = Object.assign(q, {par:"regra"}); else if (!(s.q = espIrma(it) || espOrig(it))) s.err = {code:"sem_ia"}; }, () => { if (!(s.q = espOrig(it))) s.err = {code:"sem_ia"}; })
          .finally(() => { s.gen = false; if (reviewing && reviewing.id === it.id) renderReview(); });
        return s; } }   // v236: espelho gerado na página (mesmo tipo, números/frases novos), sem IA e sem custo
    { const iq = espPerto(it); if (iq) return mirrors[it.id] = {q:iq, err:null, gen:false}; }   // v725 (mod_irma5.js): só da mesma regra; sem IA e sem outra questão, a própria, com as alternativas em outra ordem
    const so = reviewing && reviewing.id === it.id && mrNova(reviewing); if (!so && (semIa() || !sample)){ const o = espOrig(it); if (o) return mirrors[it.id] = {q:o, err:null, gen:false}; }
    const s = mirrors[it.id] = {q:null, err:null, gen:false};
    if (semIa()){ s.err = {code:"sem_ia"}; delete mirrors[it.id]; return s; }
    if (!sample){ s.err = {code: sampleChecked ? "sampling_disabled" : "loading"}; return s; }
    s.gen = true;
    genMirror(it).then(q => { if (!mrMesma(it, q)) throw {code:"outra_regra"}; s.q = q; q._saving = saveMirrorDb(it, q); checkMirror(q, it, true); }).catch(e => { if (so || !(s.q = espOrig(it))) s.err = (e && e.code) ? e : {code:"upstream_error"}; })
      .finally(() => { s.gen = false; if (reviewing && reviewing.id === it.id) renderReview(); });
    return s;
  }
  // v236: erro de questão gerada na página (tabela-verdade, Excel, contas, banco fechado de Português) ganha espelho local, do mesmo tipo
  let espDuro = false;   // v243: erro reincidente → espelho mais difícil (lógica com partes negadas; Português "em desacordo")
  function espLocal(it, so){
    const g = String(it.ger || ""), k = g.split(":")[0];
    if (!/^(lg|xl|mat|seq|pt|lei|at|prz|em|cx|cl|qt|as|vm|or|sg|ar|vl|mc|rf|a4|cj|gu|cd|ci|oc)$/.test(k)) return null; if (so) return true; if (k === "lei" || k === "at" || k === "prz") return null;
    const r = {cfg:{alts:Math.max(2, Object.keys(it.alternativas || {}).length || 5), banca:arqv(it) ? bancaEsp(it) : it.banca || BANCA[it.concurso] || "", conc:it.concurso}}, slot = {disc:it.disciplina, assunto:it.assunto, inc:false, alvo:it};
    espDuro = isReincidente(it);
    try { const q = /^(vm|or|sg|ar|vl|mc|rf|a4|cd|ci|oc)$/.test(k) ? siVerdade(r, slot, g) : k === "qt" ? siQuant(r, slot) : k === "as" ? siAssoc(r, slot) : k === "cx" ? siConect(r, slot, g) : k === "cl" ? siClasse(r, slot, g) : k === "em" ? siEmail(r, slot) : k === "lg" ? siLogica(r, slot, g) : k === "xl" ? siExcel(r, slot, g) : k === "gu" ? siGuia(r, slot) : k === "pt" ? siPortugues(r, slot, g) : siConta(r, slot, k === "cj" ? "cj" : k === "seq", g);
      if (q){ q.local = true; q.check = Object.assign({}, q.check, {gabarito:q.gabarito}); } return q; } catch(e){ return null; } finally { espDuro = false; }
  }
  // 16/12/2026: erro sem gerador (QConcursos, prova antiga) no modo sem IA (o app no celular não tem IA): espelho do mesmo assunto,
  // montado na página, quando um gerador local cobre o assunto. Fica de fora o que o gerador não cobre de verdade (interpretação,
  // verdades e mentiras, coesão que não é de conectivos) e a lei seca: o assunto do QC nem sempre aponta o artigo do erro.
  const TX_ASS = /interpreta|compreens[ãa]o de texto|ponto de vista|significa[çc]|figurado|sin[ôo]nim|ant[ôo]nim/i;
  function espAssTipo(it){
    if (!it || it.ger || typeof localTipo !== "function") return null;
    const a = String(it.assunto || "");
    if (/Portugu/i.test(it.disciplina || "") && TX_ASS.test(a)){ if (typeof FD === "undefined" || !FD){ if (typeof fdLoad === "function") Promise.resolve(fdLoad()).catch(() => {}); return null; } return "tx"; }   // 22/12: texto pronto do mesmo assunto
    if (/Inform/i.test(it.disciplina || "") && !EM_ASS.test(a) && !XL_ASS.test(a) && bancoDoAssunto(a)) return typeof FD === "undefined" || !FD ? (typeof fdLoad === "function" && Promise.resolve(fdLoad()).catch(() => {}), null) : "tx";
    if (!a || /interpreta/i.test(a) || (/verdade|mentira/i.test(a) && !LG_ASS.test(a) && !VM_ASS.test(a))) return null;
    const t = localTipo(String(it.disciplina || ""), a);
    return t === "cx" && !/conjun|conect|rela[çc][õo]es entre|classes de palavras|adv[ée]rbi|preposi/i.test(a) ? null : t;
  }
  function espPorAssunto(it){
    const t = espAssTipo(it); if (!t) return null;
    const r = {cfg:{alts:Math.max(2, Object.keys(it.alternativas || {}).length || 5), banca:arqv(it) ? bancaEsp(it) : it.banca || BANCA[it.concurso] || "", conc:it.concurso}}, slot = {disc:it.disciplina, assunto:it.assunto, inc:false, alvo:it};
    espDuro = isReincidente(it);
    try { const q = localPorTipo(r, slot, t); if (q){ q.local = true; q.espAss = true; q.check = Object.assign({}, q.check, {gabarito:q.gabarito}); } return q; } catch(e){ return null; } finally { espDuro = false; }
  }
  // contraste da última escolha errada: a alternativa que ele marcou x a certa, com os comentários do espelho (ou a explicação da original)
  function preEstudoHtml(it){
    let ult = null;
    espList(it.id).filter(m => mrMesma(it, m)).forEach(m => (m.resultados || []).forEach(x => { if (!x.acertou && x.marcada && m.alternativas && m.alternativas[x.marcada] && (!ult || x.data >= ult.x.data)) ult = {m, x}; }));
    let ct = "";
    if (ult){
      const m = ult.m, mk = ult.x.marcada, cm = m.comentarios || {};
      ct = `<div class="hint"><b>Da última vez (${br(ult.x.data)}) você marcou ${esc(mk)}:</b> “${esc(clip(m.alternativas[mk], 160))}”${cm[mk] ? ` ${esc(cm[mk])}` : ""}</div>`
        + (m.gabarito !== mk && m.alternativas[m.gabarito] ? `<div class="hint"><b>A certa era ${esc(m.gabarito)}:</b> “${esc(clip(m.alternativas[m.gabarito], 160))}”${cm[m.gabarito] ? ` ${esc(cm[m.gabarito])}` : ""}</div>` : "");
    } else if (it.explicacao) ct = `<div class="hint"><b>Par mínimo / armadilha:</b> ${esc(clip(it.explicacao, 500))}</div>`;
    return `<div class="box pre-est"><b>🔁 ${errosSeguidos(it)} vezes seguidas sem acerto firme nesta regra: leia antes da questão</b>
      <div class="rule">${esc(it.regra || "")}</div>${it.gatilho ? `<div class="gat-pill"><b>⚡ Gatilho (&lt;10s):</b> ${esc(it.gatilho)}</div>` : ""}${ct}
      <div class="row rv-acts"><button class="btn primary" type="button" data-pre-ok>Li a regra: ir para a questão <span class="kb-h">(<kbd>1</kbd>)</span></button></div></div>`;
  }
  function prefetchNext(currentId){
    const nx = batch().find(i => i.id !== currentId);
    if (nx && wantsMirror(nx) && sample && !semIa()) ensureMirror(nx);
  }
  // ---------- conferência independente do gabarito ----------
  // Outra chamada resolve a questão do zero, sem ver o gabarito. Se chegar a outra letra, a questão é tratada como anulada.
  async function indepCheck(q, banca, disc, rev, tier){
    const L = Object.keys(q.alternativas);
    const p = `Resolva de forma independente esta questão de concurso (banca ${banca}, ${disc}). Não presuma que alguma alternativa está certa: verifique cada uma com base na legislação, na jurisprudência e na doutrina vigentes.${rev === 2 ? " Você é o segundo revisor: procure ativamente um motivo para a questão estar errada, ambígua, com mais de uma resposta ou contra a norma; se houver, responda ANULAR." : ""}${/Matem|Racioc/.test(disc || "") ? " Refaça as contas e a lógica você mesmo, passo a passo." : ""}${/Portugu/.test(disc || "") ? " Em Português, julgue pela norma-padrão e pelas regras dadas abaixo, sem aceitar o que for só uso coloquial." : ""}\n\n${q.texto_base ? "Texto-base:\n" + q.texto_base + "\n\n" : ""}${q.enunciado}\n${L.map(l => `${l}) ${q.alternativas[l]}`).join("\n")}${q.ctx ? "\n\nPara fatos recentes, considere verdadeiros apenas estes, pesquisados com fonte:\n" + q.ctx : ""}${baseCtx(q)}\n\nResponda somente com JSON: {"gabarito":"a letra da única alternativa correta, ou ANULAR se nenhuma ou mais de uma estiver correta","confianca":"alta, média ou baixa","justificativa":"até 3 frases, citando a base legal"}`;
    const res = await sample.json(p, {modelTier:tier || "complex", cache:false});
    const g = String((res && res.gabarito) || "").trim().toUpperCase().replace(/[^A-Z]/g, "");
    let gab;
    if (L.includes(g)) gab = g; else if (g.startsWith("ANUL")) gab = null; else throw {code:"invalid_json"};
    return {gabarito:gab, confianca:String(res.confianca||""), justificativa:String(res.justificativa||"")};
  }
  const emDuvida = q => !!(q && q.check) && q.check.gabarito !== q.gabarito;
  const anulada = q => !!(q && q.av) || emDuvida(q);   // v710: a avisada por ele (mod_aviso.js) também sai da nota
  function checkChip(q){
    if (q.checking) return `<span class="chip">conferindo gabarito…</span>`;
    if (q.check) return emDuvida(q) ? `<span class="chip warn">gabarito em dúvida</span>` : `<span class="chip done">gabarito conferido</span>`;
    return "";
  }
  function checkBox(q){
    const c = q.check, same = !emDuvida(q);
    const head = same ? `${c.semIa ? "Gabarito conferido pela Central:" : "Revisão independente confirmou o gabarito"} ${esc(q.gabarito)}`
      : c.gabarito ? `Revisão independente chegou à letra ${esc(c.gabarito)}, não à ${esc(q.gabarito)}`
      : `Revisão independente concluiu que nenhuma ou mais de uma alternativa está correta`;
    return `<b>${head}</b><span class="hint">${c.confianca ? `Confiança ${esc(c.confianca)}. ` : ""}${esc(c.justificativa || (c.semIa ? "Questão montada e conferida na própria página." : ""))}</span>`;
  }
  async function checkMirror(mq, it, silent){
    if (!sample || mq.checking || mq.check) return;
    mq.checking = true;
    const show = () => { if (reviewing && (reviewing.mq === mq || reviewing.id === it.id)) renderReview(); };
    show();
    try { mq.check = await indepCheck(mq, bancaEsp(it), it.disciplina); persistMirror(mq, {check: mq.check}); }
    catch(e){ if (e && e.code !== "cancelled" && !silent) toast(GERR[e && e.code] || GERR.upstream_error); }
    mq.checking = false; show();
  }

  function paceBadgeHtml(seg, disc){
    if (!seg || seg <= 0) return "";
    const ehExatas = /Matem|Racioc/i.test(disc || "");
    const limFast = ehExatas ? 120 : 75, limWarn = ehExatas ? 210 : 150;
    const minFmt = seg >= 60 ? `${Math.floor(seg / 60)}m${String(seg % 60).padStart(2, "0")}s` : `${seg}s`;
    if (seg <= limFast) return `<span class="chip done" title="Ritmo excelente para as 70 questões da VUNESP">⏱️ ${minFmt} · ⚡ Ritmo Aprovação</span>`;
    if (seg <= limWarn) return `<span class="chip today" title="Dentro do teto da VUNESP (${ehExatas ? "≤3m30s em Exatas" : "≤2m30s em Direito/LP/Info"})">⏱️ ${minFmt} · ⚖️ No Limite VUNESP</span>`;
    return `<span class="chip warn" title="Acima do teto recomendado para a VUNESP: treine reconhecimento por Gatilho <10s">⏱️ ${minFmt} · 🐢 Alerta de Lentidão</span>`;
  }
  // v249: movimento — a carta da revisão e a questão do Treino entram com animação só quando mudam (não a cada redesenho);
  // a resposta marcada pulsa (certa) ou treme (errada). Tudo desligado por "reduzir movimento" no sistema (só CSS).
  function anima(el, cls, ms){ if (!el) return; if (el.classList.contains(cls)){ el.classList.remove(cls); void el.offsetWidth; } el.classList.add(cls); clearTimeout(el["_a" + cls]); el["_a" + cls] = setTimeout(() => el.classList.remove(cls), ms || 520); }
  let revKey = "", revResp = "";
  // 22/12/2026 (51ª rodada): a questão da revisão (mesmo a espelho montada na hora) e a correção aberta voltam iguais se a página recarregar
  const REV_K = "v5-rev"; let revLido = false;
  function revGuarda(){
    const r = reviewing; if (!r || readOnly) return;
    try { const {it, ...x} = r; localStorage.setItem(REV_K, JSON.stringify(Object.assign(x, {t:Date.now(), dia:today(), gasto:r.startedAt ? Date.now() - r.startedAt : 0}))); } catch(_){}
  }
  function revVolta(){
    if (revLido || reviewing || !items.length) return; revLido = true;
    try {
      const o = JSON.parse(localStorage.getItem(REV_K) || "null"); if (!o || o.dia !== today() || Date.now() - o.t > 3 * 3600e3) return;
      const it = items.find(i => i.id === o.id); if (!it) return; const feita = (it.historico || []).some(h => h.data === o.dia);
      if (o.revealed ? !feita && !o.pratica : !o.pratica && status(it).k !== "due") return;
      if (!o.revealed && !o.pratica && !batch().some(i => i.id === o.id)) return;
      if (o.mode === "espelho" && !o.mq) return;
      const {t, dia, gasto, ...x} = o; reviewing = Object.assign(x, {it, startedAt:Date.now() - Math.min(gasto || 0, 600e3)});
    } catch(_){}
  }
  // 22/12/2026 (71ª rodada): nos seus dados, quase toda a prática é o lote do Caderno, e o Caderno só tem o que já foi errado:
  // Penal, Processo Penal, Processo Civil e as Normas do TJ-SP (19 das 70 questões) não têm quase nenhum registro. No fim do lote,
  // a ação principal passa a ser 10 questões novas do Treino certeiro (prontas, sem IA, o que mais vale ponto); quem errar vai para o Caderno.
  function loteNovasHtml(sec){
    let l = []; try { l = typeof certeiroDist === "function" ? certeiroDist(10) : []; } catch(_){ l = []; }
    let bz = 0; try { bz = estLoaded && typeof bzVence === "function" ? bzVence().length : 0; } catch(_){}
    const bzB = bz ? `<button class="btn" type="button" data-bizus>💡 ${bz} bizu${bz > 1 ? "s" : ""} para lembrar</button>` : "";
    if (!l.length || readOnly) return bzB ? `<div class="rv-novas"><b>Antes de sair: ${bz} bizu${bz > 1 ? "s" : ""} para lembrar</b>${bzB}</div>` : "";
    const nunca = (() => { try { return perf().filter(x => (EDITAL[alvo()] || {})[x.d] && x.d !== "Atualidades" && x.n < 1 && !x.rn).map(x => x.d); } catch(_){ return []; } })();
    const txt = typeof v5Certeiro === "function" ? v5Certeiro() : l.map(x => `${x.v} de ${x.d}`).join(", ");
    return `<div class="rv-novas"><b>Agora, 10 questões novas</b><span class="hint">Questões primeiro, do que mais vale ponto e você mais erra: ${esc(txt)}.${nunca.length ? ` Sem nenhum registro até hoje: ${esc(nunca.slice(0, 4).join(", "))}.` : ""} O que errar entra no Caderno.</span><div class="row"><button class="btn${sec ? "" : " primary"}" type="button" data-lote-novas>Começar as 10</button>${items.some(i => !i.dominada && !errArq(i)) ? `<button class="btn" type="button" data-rgerro>Seus erros em questões novas</button>` : ""}${bzB}</div></div>`;
  }
  function renderReview(){
    revVolta(); renderReview0(); exPorta(); revGuarda();
    const r = reviewing, k = r ? r.id + "|" + (r.mode || "") : "-", pr = r ? String(r.picked || "") + (r.revealed ? "!" : "") : "";
    if (k !== revKey){ revKey = k; revResp = pr; anima($("review"), "q-entra"); return; }
    if (pr !== revResp){ revResp = pr; if (r && r.revealed) anima($("review"), "resp-anima", 650); }
  }
  function renderReview0(){
    const q = batch(), box = $("review"), venc = items.filter(i => status(i).k === "due").length;
    renderLote(q.length, venc);
    if (!reviewing && !q.length){
      if (venc){
        const fh = feitasHoje(), rc = rcFim();
        const cq = loteNovasHtml(/data-repasse/.test(rc));
        box.innerHTML = `<div class="empty"><strong>Lote de hoje concluído</strong>${fh} revis${fh === 1 ? "ão feita" : "ões feitas"} hoje. Ficam ${venc} para os próximos lotes, já na ordem que mais vale pontos.</div>${rc}${cq}<div class="row" style="justify-content:center"><button class="btn${cq ? "" : " primary"}" type="button" data-volta-ses>Voltar à Sessão de hoje</button><button class="btn" type="button" data-mais="10">Fazer mais 10 agora</button></div>`;   // 08/12/2026: o fim do lote aponta o próximo passo
        revProxAtualiza(); return;
      }
      const next = items.filter(i => !i.dominada && naVez(i)).map(i => i.proxima_revisao).sort()[0], rc = rcFim();
      box.innerHTML = `<div class="empty"><strong>Fila zerada</strong>${items.length ? (next ? `Próxima revisão em ${br(next)}.` : "Todos os erros estão dominados.") : "Nenhum erro registrado ainda. Mande os prints no chat ou use “Registrar erro”."}</div>${rc}${loteNovasHtml(/data-repasse/.test(rc))}`;
      revProxAtualiza(); return;
    }
    const r = reviewing || {id:q[0].id, it:q[0], picked:null, revealed:false, startedAt:Date.now()};
    if (!r.startedAt) r.startedAt = Date.now();
    if (!reviewing) reviewing = r;
    const it = r.it, st = it.etapa||0;
    if (!r.mode) r.mode = semContexto(it) ? "espelho" : wantsMirror(it) && !(semIa() && !mrOrigPode(it) && !espPronto(it)) ? "espelho" : "original";   // v725: sem outra questão da mesma regra, a própria, em outra ordem (mrTraz)
    // 25/12: o banco de questões ainda não tinha carregado: se em seguida aparecer a questão irmã do erro de lei, ela entra no lugar (só nos primeiros segundos, antes de qualquer toque)
    if (r.mode === "original" && !r.espFd && typeof FD !== "undefined" && !FD && wantsMirror(it)){ r.espFd = 1; const t0 = Date.now(); fdLoad().then(() => { if (reviewing === r && !r.revealed && !r.pre && Date.now() - t0 < 4000 && espIrma(it, true)){ r.mode = null; renderReview(); } }, () => {}); }
    gdEntra(r);   // 31/12/2026 (v703): erro travado de RLM vem com a resolução por passos (mod_zguiado.js)
    if (!r.revealed) mrTraz(r, it);
    const esp = r.mode === "espelho", mo = esp && r.mq && r.mq.par === "original", gdP = r.gd === "passos" && !!(r.mq && r.mq.gp), gdF = gdP && !r.revealed && gdFalta(r.mq, r.gr || []);
    const _fh = feitasHoje(), _totLote = Math.max(1, _fh + q.length), _pctLote = Math.min(100, Math.round((_fh / _totLote) * 100));
    let h = `<div class="duo-prog-wrap" title="Progresso do lote de revisão de hoje (${_fh} concluídas de ${_totLote})">
      <div class="duo-prog-track"><div class="duo-prog-fill" style="width:${Math.max(6, _pctLote)}%"></div></div>
      <span class="duo-prog-lbl">⚡ ${_fh}/${_totLote} · +15 XP</span>
    </div>
    <div class="meta">${it.concurso !== alvo() ? `<span class="chip">${esc(it.concurso)} · ${esc(BANCA[it.concurso]||it.banca||"")}</span>` : ""}<span>${esc(it.disciplina)}</span><span>·</span><span>${esc(it.assunto)}</span>${isReincidente(it)?'<span class="reinc-badge">🔥 REINCIDENTE</span>':""}${emTrava48h(it)?'<span class="trava-badge">⏳ Trava 48h</span>':""}${esp && !mo?`<span class="chip today">questão espelho${arqv(it) && bancaEsp(it) !== (BANCA[it.concurso]||it.banca) ? ` no padrão ${esc(bancaEsp(it))}` : ""}</span>`:""}${it.exemplo?'<span class="chip ex">exemplo</span>':""}</div>`;
    h += r.rc ? rcTopo(r) : `<div class="hint${it.dominada ? "" : " rv-etapa"}">${it.dominada ? "Manutenção, 30 dias depois do domínio: acertou, fica dominado de vez" : `Revisão ${Math.min(st+1, nIv(it))} de ${nIv(it)}${it.certeza ? " (errou com certeza: uma revisão a mais)" : ""}`} · errou em ${brA(it.criado_em)}${it.marcada ? ` marcando ${esc(it.marcada)}` : ""}${esp && !mo && !r.pratica ? rvPassou(passes(it)) : ""}</div>`;
    // 11/12/2026 (pedido dele: "As duas"): 3 erros seguidos na mesma regra → regra, gatilho e o contraste da última escolha errada
    // ANTES da questão; ela só aparece depois de "Li a regra". Errar de novo sem rever a regra só repetia o erro.
    if (!gdP && !r.revealed && !r.preOk && !r.pratica && errosSeguidos(it) >= 3 && (it.regra || it.gatilho)){
      if (r.mode === "espelho" && !r.mq) ensureMirror(it);   // a questão já vai sendo montada enquanto ele lê
      h += preEstudoHtml(it);
      box.innerHTML = h; revProxAtualiza(); return;
    }
    const pista = esp && !mo ? r.mq ? r.mq.gatilho || mrGat(it, r.mq) : "" : it.gatilho || clip(it.regra, 95);   // v725: a dica é da questão que está na tela
    if (!gdP && !r.revealed && pista){
      h += `<div class="flash-strip"><span><b>⚡ Recuperação ativa:</b> lembre o gatilho antes de marcar <span class="hint kb-h">(<kbd>Espaço</kbd> dica · <kbd>A-E</kbd> responde)</span></span><button type="button" class="btn sm ghost" data-flash-peek>${r.peekGatilho ? "Ocultar dica" : "👁️ Dica"}</button></div>`;
      if (r.peekGatilho) h += `<div class="gat-pill"><b>⚡ Pista (&lt;10s):</b> ${esc(pista)}</div>`;
    }

    if (esp && !r.mq && rvEspera(r, it)){ box.innerHTML = h + `<p class="hint rv-esp" role="status">Escolhendo a questão da mesma regra…</p>`; revProxAtualiza(); return; }   // v710
    if (esp){
      // 22/12/2026 (12ª rodada): sem espera (mrTraz, mod_irma5.js). O espelho da IA que já estava sendo escrito fica guardado para a próxima revisão.
      const m = r.mq ? {q:r.mq} : ensureMirror(it), mq = m.q;
      if (!mq){
        if (m.err){
          const msg = m.err.code === "loading" ? "O Claude ainda está conectando. Tente de novo em alguns segundos." : errMsg(m.err);   // espelho só aparece conferida
          h += `<div class="notice">A questão espelho não saiu: ${esc(msg)}</div><div class="row"><button class="btn primary" type="button" data-mretry>Tentar de novo</button><button class="btn ghost" type="button" data-orig>Revisar a original desta vez</button></div>`;
        } else {
          h += `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div><b>Montando e conferindo a questão espelho</b><div class="hint">Mesma regra e mesma armadilha, com outra situação e outra letra certa. A fonte e a revisão independente são conferidas antes de ela aparecer: leva de 30 s a 2 min.</div></div></div><div class="row"><button class="btn ghost" type="button" data-orig>Revisar a original desta vez</button></div>`;
        }
        box.innerHTML = h;
        revProxAtualiza(); return;
      }
      r.mq = mq;
      const prevR = (mq.resultados || []).filter(x => x.data !== today()), lastR = prevR.slice(-1)[0];
      const cc = (r.gd ? `<span class="chip ex">${gdP ? "com passos" : "mesmo tipo, agora sem os passos"}</span>` : "") + (mq.par ? `<span class="chip ex">${PAR_TX[mq.par]}</span>` : mq.espAss ? `<span class="chip ex" title="Sem IA: questão nova do mesmo assunto, montada e conferida na página">espelho do assunto · sem IA</span>` : "") + baseChip(mq) + checkChip(mq) + (lastR ? `<span class="chip today">espelho guardado · errou em ${br(lastR.data)}</span>` : mq.dbId && mq.criado_em && mq.criado_em !== today() ? `<span class="chip">espelho guardado de ${br(mq.criado_em)}</span>` : "");
      if (cc) h += `<div class="meta">${cc}</div>`;
      if (mq.aviso) h += `<div class="notice">${esc(mq.aviso)}</div>`;
      if (mq.texto_base) h += `<div class="textbase">${pvTexto(mq.texto_base, Object.assign({disc:it.disciplina}, mq), r.revealed)}</div>`;
      h += `<div class="stem">${figTx(mq.enunciado)}</div>${figDe(mq.enunciado)}` + (gdP ? gdHtml(mq, r.gr || []) : "");
      if (gdF){ box.innerHTML = h; revProxAtualiza(); return; }
      if (!gdP && !r.revealed && mtFalta(r, it.disciplina, mq)){ box.innerHTML = h + mtHtml(r, mq.enunciado); prefetchNext(it.id); revProxAtualiza(); return; }   // v729
      h += mtLinha(r);
      h += `<div class="alts">` + Object.keys(mq.alternativas).map(l => {
        let cls = "";
        if (r.revealed){ if (l===mq.gabarito) cls="right"; else if (l===r.picked) cls="wrong"; } else if (l === r.pre) cls = "sel";
        const com = r.revealed && mq.comentarios[l] && (l===mq.gabarito || l===r.picked || r.showAll) ? `<span class="acom">${esc(mq.comentarios[l])}</span>` : "";
        return `<button class="alt ${cls}" data-pick="${l}" type="button" ${r.revealed||readOnly?"disabled":""}><span class="let">${l}</span><span class="abody"><span>${dfAlt(mq.alternativas, l, r.picked, mq.gabarito, r.revealed)}</span>${com}</span></button>`;
      }).join("") + `</div>` + rvConfHtml(r);
      if (r.revealed){
        h += `<div class="row" style="justify-content:space-between;align-items:center"><div class="verdict ${r.acertou?"ok":"no"}">${r.acertou?"Acertou":r.pratica?"Errou":"Errou de novo"}</div>${rvTempo(r, it.disciplina)}</div><div class="hint">${r.rc ? rcHint(r) : r.pratica ? `Treino da mesma regra${r.acertou ? "" : ": releia a regra abaixo antes de seguir"}. A revisão deste erro não muda: ele volta amanhã.` : r.gui ? "Acertou com os passos. Amanhã vem outra do mesmo tipo, sem os passos: é essa que conta para o domínio." : r.acertou ? (r.nextDone ? (r.manut ? "Manutenção feita: segue dominado." : "Erro dominado. Sai da fila.") : `Próxima revisão em ${br(r.nextDate)}.`) : r.tv ? "" : "Volta para amanhã (D+1)."}</div>`;
        h += rvCmsg(r) + tvBox(r);
        // 01/01/2027 (v710): a correção em ordem (mod_correcao.js). Só fica solto na tela o que decide: regra, gatilho, lei, próximo passo e a conversa.
        const no = r.acertou === false, outras = !r.showAll && Object.keys(mq.alternativas).some(l => l !== mq.gabarito && l !== r.picked && (mq.comentarios || {})[l]) ? `<div><button class="btn ghost sm" type="button" data-mall>Por que as outras caem</button></div>` : "";
        const o = rvTela(it, mq), fl = artCitado(o) ? "" : fichaLink(o), du = emDuvida(mq), cf = mq.check ? `<div class="box">${checkBox(mq)}${du && mq.check.gabarito === r.picked && !r.acertou ? `<div class="row"><button class="btn sm" type="button" data-mfix>Contar como acerto</button><span class="hint">Confira na lei antes.</span></div>` : ""}</div>`
          : mq.checking ? `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div class="hint">Resolvendo a questão de novo, do zero, para conferir o gabarito…</div></div>` : "";
        const teo = typeof teoriaDoErroHtml === "function" ? rvTeoria(teoriaDoErroHtml(o, no), rvTeoAbre(it, r)) : "", bz = bzHtmlErro(o);   // teoria (mod_teoria.js) e bizu (mod_bizu.js) em uma linha; um toque abre. v725: os da questão na tela (rvTela)
        if (no) h += outras;
        h += rvRegras(it, mq);   // a regra da questão respondida; a do erro, quando é outro texto, vai para a gaveta (rvAntiga)
        if (mo && mq.explicacao) h += `<div class="explain">${esc(mq.explicacao)}</div>`;
        if (!it.regra && it.explicar && !readOnly) h += `<div class="box rv-semexp"><b>A original ainda está sem Regra e Gatilho</b><span class="hint">Peça ao Gemini (sem gastar o Claude): a Central copia o pedido com o gabarito oficial e abre a Entrada para colar a resposta.</span><div class="row"><button class="btn sm" type="button" data-gemexp="${esc(it.id)}">Pedir a explicação ao Gemini</button></div></div>`;
        const bs = baseHtml(mq), bsV = no && !!mq.base && !mq.banco;   // o trecho da lei conferido fica à vista no erro
        h += (gdP ? "" : vpHtml(mq.ps, no)) + artDoErro(o, no && !mq.base) + (bsV ? bs : "") + (du || mq.checking ? cf : "") + rvAcao(it, r) + dvBar(r, Object.assign(dvDaRev(r, it, mq), {k:it.enunciado})) + rgIrmaos(r) + (no ? bz + teo : "");
        h += rvMais(r, [["as outras alternativas", no ? "" : outras], ["bizu", no ? "" : bz], ["teoria", no ? "" : teo], ["treinos desta regra", rvLinks(it, Object.assign({disc:it.disciplina}, mq), r) + (no ? pmBotao(mq) : "")],
          ["a regra do seu erro", rvAntiga(it, mq)], ["questão original", mo ? "" : r.showOrig ? `<div class="box"><b>Questão original</b>${it.enunciado ? `<div class="stem" style="font-size:14px">${figTx(it.enunciado)}</div>${figDe(it.enunciado)}` : ""}${hasAlts(it) ? `<div class="hint">${LETTERS.filter(l => it.alternativas[l]).map(l => `${l}) ${esc(it.alternativas[l])}`).join("<br>")}</div>` : ""}<span class="hint">Gabarito original: <b>${esc(it.gabarito)}</b></span>${it.explicacao ? `<div class="explain">${esc(it.explicacao)}</div>` : ""}</div>` : `<div class="row"><button class="btn ghost" type="button" data-showorig>Ver a questão original</button></div>`],
          ["ficha e gabarito", (fl ? `<div>${fl}</div>` : "") + ebComentario(ebLe(it.est)) + (bsV ? "" : bs) + (du || mq.checking ? "" : cf) + (!r.acertou && !mq.check && !mq.checking ? `<div class="row"><button class="btn ghost" type="button" data-mcheck>Conferir gabarito</button></div>` : "")], ["levar ao Caderno", rvDis(mq.alternativas)]]);
        h += `<div class="row rv-acts"><button class="btn primary" type="button" data-next>Próxima</button></div>`;
      }
      box.innerHTML = h;
      prefetchNext(it.id);
      revProxAtualiza(); return;
    }

    if (it.enunciado) h += `<div class="stem">${figTx(it.enunciado)}</div>${figDe(it.enunciado)}`;
    { const fp = faltaParte(it); if (fp) h += `<div class="hint rv-falta">🖼 ${fp}${!readOnly && passes(it) >= 2 ? `<div class="row"><button class="btn sm" type="button" data-incompleta>Tirar da revisão: questão incompleta</button></div>` : ""}</div>`; }   // 22/12 (71ª): Q3392632 passou 10 vezes pela revisão sem a parte em imagem
    if (hasAlts(it) && !r.revealed && mtFalta(r, it.disciplina, it)){ box.innerHTML = h + mtHtml(r, it.enunciado); prefetchNext(it.id); revProxAtualiza(); return; }   // v729
    if (hasAlts(it)){
      h += mtLinha(r) + `<div class="alts">` + LETTERS.filter(l => it.alternativas[l]).map(l => {
        let cls = "";
        if (r.revealed){ if (l===it.gabarito) cls="right"; else if (l===r.picked) cls="wrong"; } else if (l === r.pre) cls = "sel";
        return `<button class="alt ${cls}" data-pick="${l}" type="button" ${r.revealed||readOnly?"disabled":""}><span class="let">${l}</span><span class="abody"><span>${dfAlt(it.alternativas, l, r.picked, it.gabarito, r.revealed)}</span></span></button>`;
      }).join("") + `</div>` + rvConfHtml(r);
    } else if (!r.revealed){
      h += `<label class="field">Escreva a regra como você lembra, antes de ver (uma linha basta)<textarea id="rv-rec" rows="3" spellcheck="false">${esc(r.rec || "")}</textarea></label><div class="row"><button class="btn primary" type="button" data-show>Comparar com a resposta</button></div>`;
    }
    if (r.revealed){
      if (r.acertou !== undefined){
        h += `<div class="row" style="justify-content:space-between;align-items:center"><div class="verdict ${r.acertou?"ok":"no"}">${r.acertou?"Acertou":"Errou de novo"}</div>${rvTempo(r, it.disciplina)}</div><div class="hint">${r.acertou ? (it.dominada||r.nextDone ? (r.manut ? "Manutenção feita: segue dominado." : "Erro dominado. Sai da fila.") : `Próxima revisão em ${br(r.nextDate)}.`) : r.tv ? "" : `Volta para amanhã.`}</div>`;
      }
      if (r.acertou !== undefined) h += rvCmsg(r) + tvBox(r);
      // 01/01/2027 (v710): mesma ordem da correção do espelho (mod_correcao.js)
      const no = r.acertou === false, fl = artCitado(it) ? "" : fichaLink(it), resp = r.acertou !== undefined, bz = bzHtmlErro(it), teo = typeof teoriaDoErroHtml === "function" ? rvTeoria(teoriaDoErroHtml(it, no), rvTeoAbre(it, r)) : "";
      if (it.gabarito && !hasAlts(it)) h += `<div class="hint">Gabarito: <b>${esc(gabTxt(it))}</b></div>`;
      if (r.rec) h +=`<div class="box"><b>O que você escreveu</b><span>${esc(r.rec)}</span></div>`;
      if (it.regra) h += `<div class="rule">${esc(it.regra)}</div>`;
      else if (it.explicar && !readOnly) h += `<div class="box rv-semexp"><b>Sem Regra e Gatilho ainda</b><span class="hint">Peça ao Gemini (sem gastar o Claude): a Central copia o pedido com o gabarito oficial e abre a Entrada para colar a resposta.</span><div class="row"><button class="btn sm" type="button" data-gemexp="${esc(it.id)}">Pedir a explicação ao Gemini</button></div></div>`;   // 10/12/2026 (v228)
      if (it.gatilho) h += `<div class="gat-pill"><b>⚡ Gatilho (&lt;10s):</b> ${esc(it.gatilho)}</div>`;
      if (it.explicacao) h += `<div class="explain">${esc(it.explicacao)}</div>`;
      h += artDoErro(it, no) + rvAcao(it, r) + (resp ? dvBar(r, dvDaRev(r, it, it)) : "") + rgIrmaos(r) + (no ? bz + teo + ebComentario(ebLe(it.est), true) : "");
      h += rvMais(r, [["bizu", no ? "" : bz], ["teoria", no ? "" : teo + ebComentario(ebLe(it.est))], ["treinos desta regra", rvLinks(it, it, r) + (no ? pmBotao(it) : "")], ["ficha e fonte", (fl ? `<div>${fl}</div>` : "") + (it.fonte ? `<div class="hint">Base: ${fonteHtml(it.fonte)}</div>` : "")], ["levar ao Caderno", hasAlts(it) ? rvDis(it.alternativas) : ""]]);
      h += !resp ? `<div class="row"><button class="btn primary" type="button" data-self="1">Bateu com a regra (<kbd>1</kbd>)</button><button class="btn" type="button" data-self="0">Não bateu (<kbd>2</kbd>)</button></div>`
        : `<div class="row rv-acts"><button class="btn primary" type="button" data-next>Próxima <span class="kb-h">(<kbd>1</kbd> / <kbd>Enter</kbd>)</span></button></div>`;
    }
    box.innerHTML = h;
    prefetchNext(it.id);
    revProxAtualiza();
  }
  // 08/12/2026: no celular, depois de responder, o "Próxima" ficava lá embaixo (depois da explicação e da teoria do erro).
  // Botão flutuante "Próxima ▶" (canto inferior esquerdo) aparece na aba Caderno quando o da revisão está fora da tela.
  // 09/12/2026 (Revisão 2.0): a teoria do erro vai numa gaveta (aberta quando errou de novo); o título dela vira o rótulo da gaveta
  function rvTeoria(html, abre){
    if (!html) return "";
    const t = (/<b>([^<]+)<\/b>/.exec(html) || [0, "Teoria deste erro"])[1];
    return `<details class="rv-teo"${abre ? " open" : ""}><summary>📚 ${t}</summary>${html}</details>`;
  }
  let revProxObs = null;
  const revProxAlvo = () => document.querySelector("#review [data-next].btn.primary") || document.querySelector("#review [data-next]");
  function revProxAtualiza(){
    let b = $("rev-prox");
    if (!b){
      b = document.createElement("button"); b.type = "button"; b.id = "rev-prox"; b.className = "nuc-ir"; b.hidden = true; b.textContent = "Próxima ▶"; document.body.appendChild(b);
      b.addEventListener("click", () => { const t = revProxAlvo(); if (!t) return; t.click(); const r = $("review"); if (r) window.scrollTo({top:Math.max(0, r.getBoundingClientRect().top + window.scrollY - 90)}); });
    }
    if (revProxObs){ revProxObs.disconnect(); revProxObs = null; }
    const alvo = revProxAlvo(), view = $("view-caderno");
    if (!alvo || !view || view.hidden || typeof IntersectionObserver !== "function"){ b.hidden = true; return; }
    // 09/12/2026: no celular as abas fixas cobrem os 84 px de baixo; botão escondido atrás delas não conta como visível
    revProxObs = new IntersectionObserver(es => { const e = es[es.length - 1]; b.hidden = e.isIntersecting || $("view-caderno").hidden; }, {rootMargin: innerWidth <= 640 ? "0px 0px -90px 0px" : "0px"});
    revProxObs.observe(alvo);
  }

  // 28/10/2026: a próxima revisão nunca passa da prova a que o erro serve; se passaria, cai 3 dias antes dela
  function limiteProva(it, d){
    const t = today(), ds = [], p = PROVS.find(x => x.id === it.concurso && x.status === "ativa");
    if (p && p.data) ds.push(p.data);
    if (naVez(it) && provaAlvo()) ds.push(provaAlvo());
    const lim = ds.filter(x => x > t).sort()[0];
    if (!lim) return d;
    const cap = addDays(lim, -3);
    return d > cap && cap > t ? cap : d;
  }
  // v253 (10/12/2026): endereço dentro da "Base" vira link; erro trazido do QConcursos abre a própria questão (antes: texto solto).
  // Endereço de questão sem código ("…/questoes/") some, em vez de levar à busca geral.
  function fonteHtml(f){
    return esc(f).replace(/https?:\/\/[^\s<]*[^\s<.,;)]/g, u => {
      if (/qconcursos\.com\/questoes-de-concursos\/questoes\/?$/i.test(u)) return "";
      const qc = /qconcursos\.com\/questoes-de-concursos\/questoes\/[^/?#]+$/i.test(u);
      return `<a class="lnk" href="${u}" target="_blank" rel="noopener"${qc ? ' data-qc-q="1"' : ""}>${qc ? "abrir a questão no QConcursos" : esc(u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0])} ↗</a>`;
    }).replace(/\s+$/, "");
  }
  // 09/12/2026 (Caderno 2.0): no celular, depois de marcar, a tela desce até o veredito e a regra (ficavam abaixo das 5 alternativas).
  function rvVerdito(){
    if (window.innerWidth > 640) return;
    const v = document.querySelector("#review .verdict"); if (!v) return;
    const t = v.getBoundingClientRect().top; if (t > 90 && t < window.innerHeight * 0.45) return;
    window.scrollTo({top: Math.max(0, window.scrollY + t - Math.round(window.innerHeight * 0.28))});
  }
  // 09/12/2026 (certeza também na revisão): Certeza/Dúvida/Chute antes do gabarito. Acerto no chute não conta para o domínio
  // (volta amanhã, sem avançar); erro com certeza ganha a revisão a mais (certeza:true).
  // 02/01/2027 (v729): no lugar da certeza, a palavra que decide (mod_palavra.js)
  const rvConfHtml = r => !r.revealed && r.pre && !readOnly ? plHtml("data-rconf", r.pre, r.mode === "espelho" && r.mq ? r.mq : r.it, r.it.disciplina, "rv-conf") : "";
  const rvCmsg = r => { if (!r.conf || r.pratica || r.gui) return ""; const ok = r.acertou || r.chute, m = r.conf === "x" && ok ? "<b>Acertou no chute:</b> não conta para o domínio. Volta amanhã." : plMsg(r, ok); return m ? `<div class="g-cmsg ${r.conf === "p" ? ok || r.pal && r.pal.ok ? "" : "no" : ok && r.conf !== "x" ? "" : "no"}">${m}</div>` : ""; };
  async function grade(acertou, picked, conf){
    const r = reviewing, it = r.it, t = today(), esp = r.mode === "espelho" && r.mq, lt = esp && esp.mo ? esp.mo[picked] : picked;   // v725: lt = a letra na questão original
    const tempoSeg = r.startedAt ? Math.max(1, Math.min(900, Math.round((Date.now() - r.startedAt) / 1000))) : null;
    r.tempoSeg = tempoSeg; if (esp && esp.mapa && esp.mapa[picked] && estLoaded && !readOnly){ (est.qa ||= {})[esp.banco] = [esp.mapa[picked], t]; estSalvar(); }
    if (r.pratica){   // espelho pedida logo depois de errar: o resultado fica só na espelho; etapa, data e histórico do erro não mudam
      r.revealed = true; r.acertou = acertou; r.picked = picked; r.conf = conf || null; r.chute = acertou && conf === "x"; if (r.rc) rcGrava(r, acertou && !r.chute); renderReview();
      if (esp){ const res = (r.mq.resultados || []).concat([{data:t, acertou, marcada: picked || null, tempo_s: tempoSeg, treino:true}]); r.mq.resultados = res; persistMirror(r.mq, {resultados: res}); }
      return;
    }
    const chute = acertou && conf === "x" && !it.dominada; r.conf = conf || null; r.chute = chute;
    const gui = acertou && !chute && r.gd === "passos" && !it.dominada; r.gui = gui;   // v703: acerto com os passos à vista não avança nem recomeça
    if (chute || gui) acertou = false;
    const IV = ivDe(it), manut = !!it.dominada;
    let etapa = it.etapa||0, dominada = false, prox;
    const eraReinc = isReincidente(it);
    if (manut && acertou){ etapa = IV.length; dominada = true; prox = null; }
    else if (acertou){
      etapa += 1;
      if (etapa >= IV.length){ dominada = true; prox = null; }
      else if (eraReinc && etapa === 1){
        // Trava Algorítmica de 48h (v116): 1º acerto de item reincidente volta obrigatoriamente em 48h (D+2) com Questão-Espelho
        prox = limiteProva(it, addDays(t, 2));
      } else {
        prox = limiteProva(it, addDays(t, IV[etapa]));
      }
    } else if (chute || gui){
      prox = addDays(t, 1);   // não avança nem recomeça
    } else {
      etapa = 0; prox = addDays(t, 1);
      if (!manut && tvErros(it) + 1 >= TV_N){ r.tv = tvErros(it) + 1; prox = limiteProva(it, addDays(t, TV_DIAS)); r.tvCp = tvCopia(it); }   // v729: travado, sai do lote por 7 dias
    }
    r.revealed = true; r.acertou = acertou || chute || gui; r.picked = picked; r.nextDate = prox; r.nextDone = dominada; r.manut = manut; if ((!acertou || chute) && !r.tv && !readOnly) rcMarca(it.id, feitasHoje() + 1, 0);
    renderReview();
    if (esp){ const res = (r.mq.resultados || []).concat([{data:t, acertou, marcada: picked || null, tempo_s: tempoSeg}]); r.mq.resultados = res; persistMirror(r.mq, {resultados: res}); }
    if (readOnly) return;
    const entry = {data:t, acertou:acertou || chute || gui, marcada: lt || null};
    if (r.gd === "passos") entry.guiado = true;
    if (plReg(conf)) entry.certeza = plReg(conf);
    if (r.pal && typeof r.pal.ok === "boolean") entry.palavra = {t:r.pal.t, ok:r.pal.ok};
    if (tempoSeg) entry.tempo_s = tempoSeg;
    if (esp && !esp.mo){ entry.tipo = "espelho"; entry.enunciado = clip(r.mq.enunciado, 160); if (r.mq.banco) entry.bq = r.mq.banco; }
    const historico = (it.historico||[]).concat([entry]);
    const patch = {etapa, dominada, proxima_revisao: prox, historico};
    if (manut && acertou) patch.manut_ok = t;
    if (conf === "c" && !acertou && !chute && !gui && !it.certeza) patch.certeza = true;
    if (!acertou && !chute && !gui) patch.reincidente = true;
    else if (etapa >= 2 && it.reincidente) patch.reincidente = false;
    try { await db.collection("erros").doc(it.id).update(patch); }
    catch(e){ handleWriteError(e); }
  }

  $("review").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-volta-ses")){ setTab("hoje"); const n = document.querySelector("#h-nuc .nuc-hero, #h-nuc"); if (n) n.scrollIntoView({block:"start"}); return; }   // 09/12/2026: volta ao painel do dia
    if (b.dataset.mais){ lsSet("cad-lote-extra", today() + "|" + (loteExtra() + (+b.dataset.mais))); render(); return; }
    if (b.hasAttribute("data-lote-novas")){ setTab("gerador"); window.scrollTo(0, 0); if (G.conc !== alvo()){ G.conc = alvo(); G.sel.clear(); renderPicker(); } G.rel = "ms"; setMode("assunto"); startRun(); return; }
    if (!reviewing) return;
    const r = reviewing;
    if (b.dataset.pick){ const p = b.dataset.pick, gab = r.mode === "espelho" && r.mq ? r.mq.gabarito : r.it.gabarito;
      if (confOn() && !readOnly){ r.pre = p; renderReview(); const c = document.querySelector("#review .rv-conf"); if (c && window.innerWidth <= 640){ const bb = c.getBoundingClientRect(); if (bb.bottom > innerHeight - 70) scrollBy(0, bb.bottom - innerHeight + 90); } return; }
      grade(p===gab, p); rvVerdito(); }
    else if (b.dataset.rconf && r.pre && !r.revealed){ const p = r.pre, gab = r.mode === "espelho" && r.mq ? r.mq.gabarito : r.it.gabarito; if (b.dataset.w) r.pal = plVe(b.dataset.w, r.mode === "espelho" && r.mq ? r.mq : r.it); grade(p===gab, p, b.dataset.rconf); rvVerdito(); }
    else if (b.hasAttribute("data-show")){ const el = $("rv-rec"), v = el ? el.value.trim() : ""; if (el && v.length < 3){ toast("Escreva primeiro o que você lembra: é a tentativa de lembrar que fixa."); el.focus(); return; } r.rec = v; r.revealed = true; renderReview(); }
    else if (b.dataset.self){ r.revealed=false; grade(b.dataset.self==="1", null); }
    else if (b.hasAttribute("data-flash-peek")){ r.peekGatilho = !r.peekGatilho; renderReview(); }
    else if (b.hasAttribute("data-pre-ok")){ r.preOk = true; r.startedAt = Date.now(); renderReview(); }
    // 19/11/2026 (revisão completa): a espelho pedida logo depois de errar é TREINO da mesma regra, não uma segunda revisão do erro.
    // Antes ela reabria a revisão: o 2º grade() regravava o histórico a partir do erro antigo (o erro de agora sumia) e, se acertasse,
    // a etapa subia; ou a próxima atualização do banco (erro já fora da fila) fechava a revisão no meio. E, se a revisão já era
    // espelho, voltava a MESMA questão (r.mq não era limpo).
    else if (b.hasAttribute("data-force-mirror")){ r.mode = "espelho"; r.pratica = true; r.revealed = false; r.picked = null; r.acertou = undefined; r.mq = null; r.gd = null; r.gr = []; r.gui = false; r.showAll = false; r.showOrig = false; r.startedAt = Date.now(); delete mirrors[r.id]; renderReview(); }
    else if (b.hasAttribute("data-orig")){ r.mode = "original"; renderReview(); }
    else if (b.hasAttribute("data-mretry")){ delete mirrors[r.id]; renderReview(); }
    else if (b.hasAttribute("data-mall")){ r.showAll = true; renderReview(); }
    else if (b.hasAttribute("data-showorig")){ r.showOrig = true; renderReview(); }
    else if (b.hasAttribute("data-mcheck") && r.mq){ checkMirror(r.mq, r.it, false); }
    else if (b.hasAttribute("data-mfix")){ grade(true, r.picked); }
    else if (b.hasAttribute("data-train-rev")){ treinaErro(r.it); }
    else if (b.hasAttribute("data-incompleta")){   // 22/12 (71ª): o erro fica guardado no Caderno; apagar o campo fora_edital no banco traz de volta
      const it = r.it; b.disabled = true;
      db.collection("erros").doc(it.id).update({fora_edital:"questão incompleta: a figura ou a expressão não veio com o texto"}).then(() => {
        it.fora_edital = "questão incompleta"; toast("Tirada da revisão. Continua guardada no Caderno."); delete mirrors[it.id]; reviewing = null;
        const q = batch().filter(i => i.id !== it.id); if (q.length) reviewing = {id:q[0].id, it:q[0], picked:null, revealed:false, startedAt:Date.now()};
        renderReview(); renderStats();
      }).catch(err => { b.disabled = false; handleWriteError(err); });
    }
    else if (b.hasAttribute("data-next")){
      delete mirrors[r.id]; rcSegue(r.id);   // v710: a regra errada volta no mesmo lote (mod_repesca.js)
    }
  });

  // 15/11/2026: gatilhos (regra + gatilho <10s) das questões do lote, para copiar e fixar à mão.
  function renderGat(){
    const box = $("gat-box"); if (!box) return;
    const t = today(), vistos = new Set(), lista = [];
    const add = i => { if (!i || vistos.has(i.id) || !(i.regra || i.gatilho || "").trim()) return; vistos.add(i.id); lista.push(i); };
    items.filter(i => (i.historico || []).some(h => h.data === t)).forEach(add);
    batch().forEach(add);
    box.hidden = !lista.length;
    $("gat-n").textContent = lista.length ? `(${lista.length})` : "";
    $("gat-txt").value = lista.map((i, k) => `${k + 1}. ${isReincidente(i) ? "[🔥 REINCIDENTE] " : ""}[${i.disciplina || "—"} · ${i.assunto || "—"}] Regra: ${(i.regra || "").trim()}${i.gatilho ? " | ⚡ Gatilho: " + i.gatilho.trim() : ""}`).join("\n");
  }
  document.addEventListener("click", async e => {
    if (!e.target.closest("#gat-copy")) return;
    const ta = $("gat-txt"); let ok = false;
    try { await navigator.clipboard.writeText(ta.value); ok = true; } catch(_){ try { ta.select(); ok = document.execCommand("copy"); } catch(__){} }
    if (typeof toast === "function") toast(ok ? "Gatilhos copiados" : "Selecione o texto e copie");
  });
  function renderLote(n, venc){
    try { duBotao(); } catch(_){}
    try { clBotao(); } catch(_){}
    try { rpBotao(); } catch(_){}
    try { renderGat(); } catch(_){}
    try { tvMostra(); } catch(_){}
    const el = $("q-count");
    if (reviewing){ el.textContent = n ? `${n} no lote` : ""; }
    else el.textContent = n ? (venc > n ? `${n} no lote de hoje · ${venc} vencidos` : `${n} na fila`) : "";
    const box = $("lote-box");
    box.hidden = venc <= 15 || loteMeta() === 0 && !venc;
    if (box.hidden) return;
    box.innerHTML = `<span class="hint">Tamanho do lote</span><span class="lote-seg" role="group" aria-label="Tamanho do lote de revisão">${LOTES.map(v => `<button type="button" data-lote="${v}" aria-pressed="${v === lote}">${v || "tudo"}</button>`).join("")}</span><span class="hint">${loteMeta() === 0 && lote ? "Véspera: a fila inteira entra." : (typeof nucVoltaHoje === "function" && nucVoltaHoje() && loteMeta() < lote) ? `Dia de volta: hoje o lote é de ${loteMeta()}. Amanhã volta ao tamanho escolhido.` : "A ordem reveza as disciplinas pelo que cada uma ainda vale em pontos."}</span>`;   // 08/12/2026: o seletor mostrava 25 enquanto o lote do dia de volta era 10
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("button[data-lote]"); if (!b) return;
    lote = +b.dataset.lote; lsSet("cad-lote", String(lote)); reviewing = reviewing && reviewing.revealed ? reviewing : null; render();
  });
  // 09/12/2026 (Raio-X dos erros 2.0): "Onde" e "Por que" num painel só (abas no celular), só os erros em estudo, e cada linha
  // filtra a lista "Todos os erros" com um toque. No celular aparecem as 5 primeiras; "Ver todas" mostra o resto.
  function bars(el, rows, cls, f){
    const max = Math.max(1, ...rows.map(r => r.n));
    el.classList.remove("todas");
    el.innerHTML = rows.length ? rows.map((r, i) => {
      const x = i >= 5 ? " rx-x" : "", in_ = `<span class="name">${esc(r.name)}</span><span class="val">${r.val}</span><span class="track"><span class="fill ${cls||""}" style="width:${Math.max(4,r.n/max*100)}%"></span></span>`;
      return f && r.v != null ? `<button type="button" class="bar-row rx-r${x}" data-rx-f="${f}" data-v="${esc(r.v)}" data-disc="${f === "disc" ? esc(r.v) : ""}" title="Ver só os erros de ${esc(r.name)}">${in_}</button>` : `<div class="bar-row${x}" title="${esc(r.name)}">${in_}</div>`;
    }).join("") + (f && rows.length > 5 ? `<button type="button" class="btn ghost sm rx-mais" data-rx-mais>Ver todas (${rows.length})</button>` : "") : `<div class="hint">Aparece quando houver erros registrados.</div>`;
  }
  function renderBars(){
    const act = items.filter(i => !errArq(i));
    const byD = {}; act.forEach(i => byD[i.disciplina] = (byD[i.disciplina]||0)+1);
    const w = EDITAL[alvo()] || {};
    bars($("by-disc"), Object.entries(byD).sort((a,b)=>b[1]-a[1]).map(([name,n]) => ({name, v:name, n, val: n + (w[name] ? ` · ${w[name]}q` : "")})), "", "disc");
    const byC = {}; act.forEach(i => { const k = i.causa || ""; byC[k] = (byC[k]||0)+1; });
    const cr = Object.entries(byC).sort((a,b)=>b[1]-a[1]);
    bars($("by-cause"), cr.map(([k,n]) => ({name:CAUSES[k] ? CAUSES[k].label : k || "Sem causa marcada", v:CAUSES[k] ? k : null, n, val: n + " · " + Math.round(n/act.length*100)+"%"})), "cause", "causa");
    $("cause-tip").textContent = cr.length && CAUSES[cr[0][0]] ? "O que fazer: " + CAUSES[cr[0][0]].tip : "";
    $("rx-n").textContent = act.length ? `${act.length} erro${act.length > 1 ? "s" : ""} em estudo` : "";
    renderCert();
  }
  // 09/12/2026 (calibração acumulada): quanto você acerta quando diz Certeza, Dúvida e Chute, somando o Treino e a revisão do
  // Caderno. Ideal: Certeza 90% ou mais; Chute perto de 20% (1 em 5). "Onde a certeza engana" = erros em estudo com certeza:true.
  const CAL_N = {alta:"✔ Certeza", media:"≈ Dúvida", chute:"🎲 Chute"}, CAL_IDEAL = {alta:90, chute:20};
  function calDados(){
    const g = {alta:[0,0], media:[0,0], chute:[0,0]}, add = (c, ok) => { if (g[c]){ g[c][0]++; if (ok) g[c][1]++; } };
    treinos.forEach(t => { if (t.certeza && t.marcada && t.gabarito) add(t.certeza, t.acertou); });
    items.forEach(i => (i.historico || []).forEach(h => { if (h.certeza) add(h.certeza, h.acertou); }));
    return g;
  }
  function renderCert(){
    const el = $("rx-cert"); if (!el) return;
    const g = calDados(), n = g.alta[0] + g.media[0] + g.chute[0], pc = a => Math.round(a[1] / a[0] * 100);
    const act = items.filter(i => !errArq(i) && i.certeza), byD = {}; act.forEach(i => byD[i.disciplina] = (byD[i.disciplina] || 0) + 1);
    if (!n && !act.length){ el.innerHTML = plRaio(); return; }
    const ca = g.alta[0] ? pc(g.alta) : null, cm = g.media[0] ? pc(g.media) : null;
    const ver = n < 10 ? ["mei", `${n} resposta${n === 1 ? "" : "s"} com a certeza marcada. A partir de 10 sai o diagnóstico.`]
      : g.alta[0] >= 10 && ca < 80 ? ["no", `Excesso de confiança: com certeza você acerta ${ca}%. Antes de marcar, procure a palavra que inverte a regra.`]
      : g.media[0] >= 10 && cm >= 80 ? ["mei", `Na dúvida você acerta ${cm}%: sabe mais do que acha. Pode marcar Certeza mais vezes.`]
      : g.alta[0] >= 10 && ca >= 90 ? ["ok", `Certeza confiável: com certeza você acerta ${ca}%.`]
      : g.alta[0] >= 10 ? ["mei", `Com certeza você acerta ${ca}%: perto do ideal de 90%.`] : ["mei", "Marque Certeza quando souber: com 10 respostas assim sai o diagnóstico da sua certeza."];
    el.innerHTML = plRaio() + `<details class="nuc-d"><summary>Sua certeza, até 01/01/2027</summary><p class="rc-ver ${ver[0]}">${esc(ver[1])}</p>
      <div class="rc-g">${["alta","media","chute"].map(k => { const a = g[k], p = a[0] ? pc(a) : 0, id = CAL_IDEAL[k];
        return `<div class="rc-r ${k}"><span class="rc-n">${CAL_N[k]}</span><span class="rc-v">${a[0] ? `<b>${p}%</b> <small>${a[1]} de ${a[0]}</small>` : "<small>sem respostas</small>"}</span><span class="rc-t"><i style="width:${p}%"></i>${id ? `<em style="left:${id}%"></em>` : ""}</span></div>`; }).join("")}</div>
      <p class="hint rc-leg">O risco branco é o ideal: Certeza com 90% ou mais; Chute perto de 20% (1 em 5).</p>
      ${act.length ? `<h4 class="rc-h">Onde a certeza engana <small>${act.length} erro${act.length > 1 ? "s" : ""} com certeza em estudo</small></h4><div class="bars" id="by-cert"></div>` : ""}</details>`;
    if (act.length) bars($("by-cert"), Object.entries(byD).sort((a, b) => b[1] - a[1]).map(([name, k]) => ({name, v:name, n:k, val:String(k)})), "cert", "disc");
  }
  { const rx = $("rx"), v0 = ["causa","cert"].includes(lsGet("rx-v")) ? lsGet("rx-v") : "disc";
    const aba = v => { rx.dataset.v = v; rx.querySelectorAll("[data-rx]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.rx === v))); };
    aba(v0);
    rx.addEventListener("click", e => {
      const t = e.target.closest("[data-rx]"); if (t){ aba(t.dataset.rx); lsSet("rx-v", t.dataset.rx); return; }
      const m = e.target.closest("[data-rx-mais]");
      if (m){ const b = m.closest(".bars"), on = b.classList.toggle("todas"); m.textContent = on ? "Ver menos" : `Ver todas (${b.querySelectorAll(".bar-row").length})`; return; }
      const r = e.target.closest("[data-rx-f]"); if (!r) return;
      const f = r.dataset.rxF, v = r.dataset.v;
      $("flt-conc").value = ""; $("flt-status").value = ""; $("flt-q").value = ""; listQ = "";
      $("flt-disc").value = f === "disc" ? v : ""; $("flt-cause").value = f === "causa" ? v : "";
      listMax = LIST_PASSO; renderList();
      const lp = $("list").closest(".panel"); if (lp) lp.scrollIntoView({block:"start"});
      if (typeof toast === "function") toast(`Só os erros de ${r.querySelector(".name").textContent}. Para ver todos, toque em Filtros.`);
    });
  }

  function renderFilters(){
    const sel = $("flt-disc"), cur = sel.value;
    const discs = [...new Set(items.map(i => i.disciplina))].sort();
    sel.innerHTML = `<option value="">Todas as disciplinas</option>` + discs.map(d => `<option ${d===cur?"selected":""}>${esc(d)}</option>`).join("");
  }

  const openIds = new Set();
  // 31/10/2026: a lista mostra 60 erros por vez ("Mostrar mais" acrescenta 60), e o corpo de cada erro (enunciado, alternativas,
  // botões) só é montado quando ele abre: a página fica leve no celular mesmo com centenas de erros.
  const LIST_PASSO = 60;
  let listMax = LIST_PASSO;
  function corpoItem(it){
    const alts = hasAlts(it) ? `<div class="alts">` + LETTERS.filter(l => it.alternativas[l]).map(l => `<div class="alt ${l===it.gabarito?"right":l===it.marcada?"wrong":""}"><span class="let">${l}</span><span>${dfAlt(it.alternativas, l, it.marcada, it.gabarito, true)}</span></div>`).join("") + `</div>` : "";
    const hist = (it.historico||[]).map(h => `<span class="${h.acertou?"ok":"no"}">${br(h.data)} ${h.acertou?"✓":"✗"}${h.tipo==="espelho"?" espelho":""}</span>`).join("");
    const so = status(it);
    return `${so.k === "off" ? `<div class="hint it-off">${esc(so.text)}</div>` : ""}${it.enunciado?`<div class="stem">${figTx(it.enunciado)}</div>${figDe(it.enunciado)}`:""}
          ${alts}
          <div class="hint">${it.marcada ? `Você marcou <b>${esc(gabTxt({alternativas:it.alternativas, gabarito:it.marcada}))}</b> · gabarito` : "Gabarito"} <b>${esc(gabTxt(it))}</b>${it.qid && !/^est/.test(it.qid)?` · Qconcursos ${esc(it.qid)}`:""}</div>
          ${it.regra?`<div class="rule">${esc(it.regra)}</div>`:""}
          ${it.gatilho?`<div class="gat-pill"><b>⚡ Gatilho (&lt;10s):</b> ${esc(it.gatilho)}</div>`:""}
          ${it.explicacao?`<div class="explain">${esc(it.explicacao)}</div>`:""}
          ${bzHtmlErro(it)}
          ${it.fonte?`<div class="hint">Base: ${fonteHtml(it.fonte)}</div>`:""}
          ${hist?`<div class="hist">Revisões: ${hist}</div>`:""}
          ${espStats(it)}
          ${fichaLink(it) ? `<div>${fichaLink(it)}</div>` : ""}
          ${ebComentario(ebLe(it.est))}<div class="it-acts">${it.est ? "" : ebBtErro(it.id)}<button class="btn sm" type="button" data-train>Treinar 10 deste assunto</button>${readOnly ? "" : `<span class="it-fsel" data-fsel-row><button class="btn ghost sm" type="button" data-fsel>${it.ficha || fichaFor(it) ? "Trocar a ficha" : "Ligar a uma ficha"}</button></span><span class="it-del" data-del-row><button class="btn ghost sm" type="button" data-del>Excluir</button></span>`}</div>`;
  }
  // 09/12/2026 (Lista do Caderno 2.0): cada erro numa linha dupla com a cor da situação (antes 272 px no celular: a folhinha A–E
  // pegava o estilo da folha de leitura .sheet e saía em coluna); busca por texto, situação em toques com contagem e, no celular,
  // concurso/disciplina/causa recolhidos em "Filtros". Os selects continuam sendo a fonte do filtro (outros módulos mexem neles).
  const semAc = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const LST_CHIPS = [["", "Todos"], ["due", "Hoje"], ["reinc", "🔥 Reincidentes"], ["open", "Em revisão"], ["done", "Dominados"]];
  let listQ = "", listQT = 0, listRef = [];
  function stCurto(s){
    if (s.k === "due") return /véspera/i.test(s.text) ? "Véspera" : "Hoje";
    if (s.k === "done") return "Dominado";
    if (s.k === "off") return "Guardado";
    const t = s.text.replace(/^Revisar /, ""); return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function renderList(){
    const fc=$("flt-conc").value, fd=$("flt-disc").value, fk=$("flt-cause").value, fs=$("flt-status").value;
    // 22/10/2026: erro de prova arquivada (PC-PR) cuja matéria nenhuma prova em estudo cobra sai da lista; aparece escolhendo
    // a prova no filtro de concurso ou a situação "Fora da prova da vez". 08/11/2026: agora todo erro de prova arquivada (errArq).
    const termos = semAc(listQ).trim().split(/\s+/).filter(Boolean);
    const texto = i => semAc([i.assunto, i.disciplina, i.regra, i.gatilho, i.enunciado, i.explicacao, i.fonte, i.qid, i.concurso].join(" "));
    const base = items.filter(i => (!fc||i.concurso===fc) && (!fd||i.disciplina===fd) && (!fk||i.causa===fk) && (!termos.length || (t => termos.every(x => t.includes(x)))(texto(i))));
    const stBate = (i, v) => !v || (v === "reinc" ? isReincidente(i) : v === "fix" ? emTrava48h(i) : v === "bz" ? bzTemBizu(i) : v === "nobz" ? !bzTemBizu(i) : status(i).k === v);   // 22/12 (v394): com bizu / sem bizu
    const guarda = v => !fc && v !== "off", ocultos = {};
    const rows = base.filter(i => {
      if (!stBate(i, fs)) return false;
      if (guarda(fs) && errArq(i)){ ocultos[i.concurso] = (ocultos[i.concurso] || 0) + 1; return false; }
      return true;
    }).sort((a,b) => (b.criado_em||"").localeCompare(a.criado_em||""));
    const conta = v => v === fs ? rows.length : base.filter(i => stBate(i, v) && !(guarda(v) && errArq(i))).length;
    $("cad-chips").innerHTML = LST_CHIPS.map(([v, rot]) => { const n = conta(v); return `<button type="button" class="cad-chip${n ? "" : " z"}" data-fst="${v}" aria-pressed="${fs === v}">${rot} <b>${n}</b></button>`; }).join("")
      + (["fix", "off", "bz", "nobz"].includes(fs) ? `<button type="button" class="cad-chip" data-fst="${fs}" aria-pressed="true">${{fix:"⏳ Trava de 48h", off:"Fora da prova", bz:"💡 Com bizu", nobz:"Sem bizu"}[fs]} <b>${rows.length}</b></button>` : "");
    const nf = [fc, fd, fk].filter(Boolean).length + (fs === "fix" || fs === "off" ? 1 : 0);
    $("flt-mais").textContent = nf ? `Filtros · ${nf}` : "Filtros";
    $("flt-mais").classList.toggle("on", !!nf);
    const filtrado = termos.length || fc || fd || fk || fs;
    $("list-n").textContent = filtrado ? `${rows.length} de ${items.filter(i => !errArq(i)).length}` : String(rows.length);
    const list = $("list");
    const nOc = Object.values(ocultos).reduce((s, n) => s + n, 0);
    const avisoArq = nOc ? `<p class="hint arq-aviso">${nOc} ${nOc === 1 ? "erro guardado" : "erros guardados"} de prova arquivada (${esc(Object.keys(ocultos).join(", "))}), fora da revisão. Para ver, escolha a prova no filtro de concurso.</p>` : "";
    if (!rows.length){ list.innerHTML = avisoArq + `<div class="empty">${!items.length ? "Nenhum erro registrado ainda." : termos.length ? `Nada com “${esc(listQ.trim())}”${fs || fc || fd || fk ? " nesses filtros" : ""}.` : "Nenhum erro com esses filtros."}</div>`; return; }
    const resto = rows.length - listMax, av = alvo();
    listRef = filtrado && fs !== "due" ? rows.filter(rpDa).map(i => i.id) : [];
    let bzDsc = ""; try { const nb = fd ? bzTodos().filter(b => b.d === fd).length : 0; if (nb) bzDsc = `<div class="row bz-cad"><button class="btn sm" type="button" data-bz-disc-tr="${esc(fd)}">💡 Treinar os ${nb} bizus de ${esc(v5Curto ? v5Curto(fd) : fd)}</button></div>`; } catch(_){}   // 22/12 (v377)   // 67ª rodada: refazer o que o filtro mostra; o que vence hoje já tem a revisão
    list.innerHTML = avisoArq + bzDsc + (listRef.length ? `<div class="row rp-lista"><button class="btn primary" type="button" data-rp-lista>Refazer ${listRef.length > RP_LOTE ? `${RP_LOTE} destes ${listRef.length}` : listRef.length > 1 ? `estes ${listRef.length}` : "este"}</button><span class="hint">Até acertar uma vez, sem mudar as datas.</span></div>` : "") + rows.slice(0, listMax).map(it => {
      const s = status(it), rc = isReincidente(it);
      const sub = [it.disciplina, br(it.criado_em), (CAUSES[it.causa]||{label:it.causa}).label, it.concurso !== av ? it.concurso : "", s.k === "off" ? s.text : ""].filter(Boolean).map(esc).join(" · ");
      return `<details class="item it2 st-${s.k}${rc ? " rc" : ""}" data-disc="${esc(it.disciplina)}" data-id="${esc(it.id)}" ${openIds.has(it.id)?"open":""}>
        <summary><span class="it-m"><b>${rc ? '<span class="it-fogo" role="img" aria-label="Reincidente">🔥</span> ' : ""}${esc(it.assunto)}</b><span class="it-s">${sub}</span></span>
          <span class="it-r">${bzTemBizu(it) ? '<span class="it-bz" role="img" aria-label="Tem bizu" title="Tem bizu">💡</span>' : ""}${emTrava48h(it) ? '<span class="trava-badge">⏳ 48h</span>' : ""}${it.exemplo ? '<span class="chip ex">exemplo</span>' : ""}<span class="it-st">${stCurto(s)}</span></span>
        </summary>
        <div class="item-body">${openIds.has(it.id) ? corpoItem(it) : ""}</div></details>`;
    }).join("") + (resto > 0 ? `<div class="row list-mais"><button class="btn" type="button" data-mais>Mostrar mais ${Math.min(LIST_PASSO, resto)}</button><span class="hint">${resto} ${resto > 1 ? "erros ainda não aparecem" : "erro ainda não aparece"} nesta lista</span></div>` : "");
  }
  ["flt-conc","flt-disc","flt-cause","flt-status"].forEach(id => $(id).addEventListener("change", () => { listMax = LIST_PASSO; renderList(); }));
  $("flt-q").addEventListener("input", e => { listQ = e.target.value; clearTimeout(listQT); listQT = setTimeout(() => { listMax = LIST_PASSO; renderList(); }, 160); });
  $("cad-chips").addEventListener("click", e => {
    const b = e.target.closest("button[data-fst]"); if (!b) return;
    const v = b.dataset.fst, f = $("flt-status");
    f.value = v === f.value && v ? "" : v; listMax = LIST_PASSO; renderList();
  });
  const tabsH = () => { const n = document.querySelector("nav.tabs"); if (n && innerWidth > 640 && n.offsetHeight) document.documentElement.style.setProperty("--tabs-h", n.offsetHeight + "px"); };   // a barra da lista gruda logo abaixo das abas do PC
  addEventListener("resize", tabsH); setTimeout(tabsH, 0);
  $("flt-mais").addEventListener("click", () => { const on = $("cad-fbar").classList.toggle("mais"); $("flt-mais").setAttribute("aria-expanded", String(on)); });
  $("list").addEventListener("toggle", e => {
    const d = e.target; if (!(d.dataset && d.dataset.id)) return;
    if (d.open){ openIds.add(d.dataset.id); const b = d.querySelector(".item-body"), it = items.find(i => i.id === d.dataset.id); if (b && it && !b.childElementCount) b.innerHTML = corpoItem(it); }
    else openIds.delete(d.dataset.id);
  }, true);
  $("list").addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-rp-lista")){ repasseAbre(listRef); return; }
    if (b.hasAttribute("data-mais")){ listMax += LIST_PASSO; renderList(); return; }
    const row = b.closest("[data-del-row]"), id = b.closest("details").dataset.id;
    if (b.hasAttribute("data-train")){ const it = items.find(i => i.id===id); if (it) treinaErro(it); return; }
    if (b.hasAttribute("data-fsel")){ const it = items.find(i => i.id===id); if (it) b.closest("[data-fsel-row]").innerHTML = fichaSelect(it); return; }
    if (b.hasAttribute("data-del")){ row.innerHTML = `<span class="hint">Excluir este erro?</span><button class="btn danger sm" type="button" data-del-yes>Excluir</button><button class="btn ghost sm" type="button" data-del-no>Cancelar</button>`; }
    else if (b.hasAttribute("data-del-no")){ row.innerHTML = `<button class="btn ghost sm" type="button" data-del>Excluir</button>`; }
    else if (b.hasAttribute("data-del-yes")){
      try { await db.collection("erros").doc(id).delete(); openIds.delete(id); if (reviewing && reviewing.id===id) reviewing=null; toast("Erro excluído"); } catch(err){ handleWriteError(err); }
    }
  });

  // clear examples (inline confirm)
  $("btn-clear-ex").addEventListener("click", async e => {
    const b = e.currentTarget;
    if (!b.dataset.confirm){ b.dataset.confirm="1"; b.textContent="Confirmar remoção dos exemplos"; b.classList.add("danger"); setTimeout(()=>{ delete b.dataset.confirm; b.textContent="Remover exemplos"; b.classList.remove("danger"); },4000); return; }
    b.disabled = true;
    try { for (const it of items.filter(i => i.exemplo)) await db.collection("erros").doc(it.id).delete(); reviewing=null; toast("Exemplos removidos"); }
    catch(err){ handleWriteError(err); }
    b.disabled = false; delete b.dataset.confirm; b.textContent="Remover exemplos"; b.classList.remove("danger");
  });

  // ---------- add ----------
  // 09/12/2026 (Registrar erro 2.0): letras e causa em toques (os selects escondidos continuam sendo a fonte do valor);
  // aberto pelo passo "Corrigir no Caderno" da Sessão (addSes), o painel fica aberto para o próximo erro e "Terminei" volta ao painel do dia.
  let addSes = null;
  const toque = () => matchMedia("(pointer:coarse)").matches;
  function addSync(){ document.querySelectorAll("#add-form [data-for]").forEach(g => { const v = $(g.dataset.for).value; g.querySelectorAll("button[data-v]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v ? "true" : "false")); }); }
  function addSesRender(){
    const box = $("add-ses"), on = !!(addSes || antCor); $("f-fim").hidden = !on; box.hidden = !on;
    $("f-submit").textContent = addSes ? "Salvar e registrar outro" : antCor ? (antCor.faltam > 1 ? "Salvar e ir ao próximo erro" : "Salvar e voltar ao painel") : "Salvar erro";
    if (antCor && !addSes){ const r = ((plano[antCor.dia] || {}).res || {})[antCor.ii], an = r && antDe(r.ant); $("add-meta").hidden = true;
      box.innerHTML = `<b>Corrigindo o simulado: erro ${antCor.tot - antCor.faltam + 1} de ${antCor.tot}</b><span>Questão ${antCor.atual}${an ? ` · ${esc(antDisc(an, antCor.atual))}` : ""}. Sua marcação e o gabarito já estão aqui: cole o print e escolha a causa.${antCor.feitos.size ? ` ✓ ${antCor.feitos.size} salvo${antCor.feitos.size > 1 ? "s" : ""} agora.` : ""}</span>`;
      $("add-form").classList.remove("ses"); return; }
    // modo Sessão com disciplina e assunto já preenchidos: os dois campos somem (a faixa mostra o assunto e deixa trocar)
    const temDA = !!($("f-disciplina").value.trim() && $("f-assunto").value.trim());
    $("add-form").classList.toggle("ses", !!addSes && !addSes.troca && temDA);
    if (addSes) box.innerHTML = `<b>Corrigindo: ${esc(addSes.a || "")}</b><span>${addSes.n ? `✓ ${addSes.n} erro${addSes.n > 1 ? "s" : ""} registrado${addSes.n > 1 ? "s" : ""} agora. Registre o próximo ou toque em Terminei.` : "Cada erro e cada chute desta bateria: letras, causa e 1 alerta."}</span>${!addSes.troca && temDA ? `<button type="button" class="lnk" data-add-troca>✎ trocar disciplina ou assunto</button>` : ""}`;
  }
  $("add-ses").addEventListener("click", e => { if (e.target.closest("[data-add-troca]") && addSes){ addSes.troca = true; addSesRender(); $("f-assunto").focus(); } });
  function addSesIniciar(k, x){ addMeta = null; $("add-meta").hidden = true; addSes = {k, a:x ? x.a : "", n:0}; addSesRender(); }
  document.querySelectorAll("#add-form [data-for]").forEach(g => g.addEventListener("click", e => {
    const b = e.target.closest("button[data-v]"); if (!b) return;
    const sel = $(g.dataset.for); sel.value = sel.value === b.dataset.v && g.dataset.for !== "f-causa" ? "" : b.dataset.v; addSync();
  }));
  $("add-form").addEventListener("reset", () => setTimeout(addSync, 0));
  new MutationObserver(() => { if (!$("add-panel").hidden) addSync(); }).observe($("add-panel"), {attributes:true, attributeFilter:["hidden"]});
  $("btn-add").addEventListener("click", () => { $("export-panel").hidden = true; addMeta = null; $("add-meta").hidden = true; addSes = null; addSesRender(); $("add-panel").hidden = !$("add-panel").hidden; if (!$("add-panel").hidden && !toque()) $("f-disciplina").focus(); });
  $("f-cancel").addEventListener("click", () => { $("add-panel").hidden = true; addMeta = null; $("add-meta").hidden = true; addSes = null; antCor = null; addSesRender(); });
  $("f-fim").addEventListener("click", () => {
    const k = addSes && addSes.k, n = addSes ? addSes.n : 0, ac = antCor;
    addSes = null; antCor = null; addMeta = null; $("add-meta").hidden = true; addSesRender(); $("add-panel").hidden = true; $("add-form").reset();
    if (ac){ setTab("hoje"); if (typeof renderHoje === "function") renderHoje(); sdHeroIr(); toast(ac.feitos.size ? `${ac.feitos.size} erro${ac.feitos.size > 1 ? "s" : ""} do simulado no Caderno. Os outros continuam no painel do dia.` : "Os erros continuam no painel do dia."); return; }
    if (k && typeof nucPsSet === "function") nucPsSet(today(), k, 1, true);
    setTab("hoje"); if (typeof renderHoje === "function") renderHoje();
    const h = document.querySelector("#h-nuc .nuc-hero"); if (h) h.scrollIntoView({block:"start"});
    toast(n ? `${n} erro${n > 1 ? "s" : ""} no Caderno. Siga o próximo passo.` : "Correção marcada. Siga o próximo passo.");
  });
  $("add-form").addEventListener("submit", async e => {
    e.preventDefault();
    if (!db){ toast("Painel sem conexão com o banco de dados"); return; }
    const alternativas = {}; LETTERS.forEach(l => { const v=$("f-alt-"+l).value.trim(); if (v) alternativas[l]=v; });
    const conc = $("f-concurso").value, t = today();
    const doc = {
      criado_em:t, concurso:conc, banca:BANCA[conc],
      disciplina:$("f-disciplina").value.trim(), assunto:$("f-assunto").value.trim(),
      enunciado:$("f-enunciado").value.trim(), alternativas,
      marcada:$("f-marcada").value, gabarito:$("f-gabarito").value, causa:$("f-causa").value, certeza:$("f-certeza").checked && $("f-causa").value !== "chute",
      regra:$("f-regra").value.trim(), gatilho:($("f-gatilho") ? $("f-gatilho").value.trim() : ""), explicacao:$("f-explicacao").value.trim(), fonte:[addMeta ? addMeta.fonte : "", $("f-fonte").value.trim()].filter(Boolean).join(" · "), qid:$("f-qid").value.trim(),
      etapa:0, dominada:false, proxima_revisao:addDays(t,1), historico:[]
    };
    // 19/11/2026: colagem do QConcursos sem gabarito ou sem a letra marcada deixa o campo em branco (antes vinha A/B inventado)
    const ver = id => { const g = document.querySelector(`#add-form [data-for="${id}"]`); if (g){ g.scrollIntoView({block:"center"}); g.classList.remove("falta"); void g.offsetWidth; g.classList.add("falta"); } };
    if (!doc.gabarito){ toast("Escolha o gabarito da questão."); ver("f-gabarito"); return; }
    if (!doc.marcada){ toast("Escolha a letra que você marcou."); ver("f-marcada"); return; }
    if (doc.marcada === doc.gabarito && doc.causa !== "chute"){ toast("A marcada é igual ao gabarito. Se você acertou no chute, escolha a causa Chute."); return; }
    $("f-submit").disabled = true;
    try {
      if (addMeta) await db.collection("erros").doc(addMeta.id).set(doc); else await db.collection("erros").add(doc);
      const veio = !!addMeta; addMeta = null; $("add-meta").hidden = true;
      if (addSes && !veio){
        const fica = ["f-concurso", "f-disciplina", "f-assunto"].map(id => $(id).value);
        e.target.reset(); ["f-concurso", "f-disciplina", "f-assunto"].forEach((id, i) => { $(id).value = fica[i]; });
        $("add-mais").open = false; addSes.n++; addSesRender(); addSync();
        $("add-panel").scrollIntoView({block:"start"}); toast(`Erro ${addSes.n} salvo. Primeira revisão amanhã.`);
      } else { e.target.reset(); $("add-panel").hidden = true; toast("Erro salvo. Primeira revisão amanhã."); }
      if (veio && antCor){ antCor.feitos.add(antCor.atual); const nx = antCorProx();
        if (nx) toast(`Erro salvo. Agora a questão ${antCor.atual}.`); else { setTab("hoje"); if (typeof renderHoje === "function") renderHoje(); sdHeroIr(); toast("Todos os erros do simulado estão no Caderno. Primeira revisão amanhã."); } }
      else if (veio){ setTab("hoje"); if (nucSimHero) sdHeroIr(); else setTimeout(() => { const m = $("h-meta"); if (m && !m.hidden) m.scrollIntoView({block:"start"}); }, 60); }   // antes descia ao painel do Simulado 2 da PC-PR
      else if (typeof autoMark === "function" && false) autoMark("fech");
    }
    catch(err){ handleWriteError(err); }
    $("f-submit").disabled = false;
  });

  // ---------- export ----------
  function buildMd(){
    const scope = $("x-scope").value, disc = $("x-disc").value, kit = ($("x-kit") && $("x-kit").value) || "kit3", t = today();
    let rows = items.filter(i => !i.exemplo);
    if (disc) rows = rows.filter(i => i.disciplina === disc);
    if (scope==="delta") rows = rows.filter(i => !i.dominada && (diffDays(i.criado_em, t) <= 2 || isReincidente(i) || emTrava48h(i)));
    if (scope==="7") rows = rows.filter(i => diffDays(i.criado_em, t) <= 7);
    if (scope==="open") rows = rows.filter(i => !i.dominada);
    const by = {}; rows.forEach(i => (by[i.disciplina] ||= []).push(i));
    let md = disc
      ? `# 🚨 ERROS · ${disc} · ${br(t)}\n\n${rows.length} questões mapeadas em ${disc} (Protocolo Diretriz-Mãe v108 · Regra em 1 linha + Gatilho <10s).\n`
      : `# 🚨 ERROS · Caderno geral · ${br(t)}\n\n${rows.length} questões erradas agrupadas por disciplina (Protocolo Diretriz-Mãe v108 · Regra em 1 linha + Gatilho <10s).\n`;
    if (kit === "kit3") md += `\n## FONTE 1 — Guia de Revisão Expressa (Regra em 1 linha + Gatilho <10s)\n`;
    for (const d of Object.keys(by).sort()){
      if (!disc) md += `\n## ${d}\n`;
      for (const i of by[d]){
        const tagR = isReincidente(i) ? "[🔥 REINCIDENTE] " : "";
        md += `\n### ${tagR}${i.assunto} (${i.concurso} · ${BANCA[i.concurso]||i.banca||""}${i.qid ? " · " + i.qid : ""})\n\n`;
        if (i.enunciado) md += `${i.enunciado}\n\n`;
        if (hasAlts(i)) LETTERS.forEach(l => { if (i.alternativas[l]) md += `- ${l}) ${i.alternativas[l]}\n`; });
        md += `\n- ${i.marcada ? `Marquei: ${i.marcada} · ` : ""}Gabarito: ${i.gabarito}\n- Causa do erro: ${(CAUSES[i.causa]||{label:i.causa}).label}\n`;
        if (i.regra) md += `- **Regra (1 linha):** ${i.regra}\n`;
        if (i.gatilho) md += `- **⚡ Gatilho (<10s):** ${i.gatilho}\n`;
        if (i.explicacao) md += `- Pegadinha / Pares Mínimos: ${i.explicacao}\n`;
        if (i.fonte) md += `- Base legal: ${i.fonte}\n`;
        const fr = fichaFor(i); if (fr) md += `- Ficha do Raio-X: ${fr.f[0]} (${fr.f[1]})\n`;
      }
    }
    if (kit === "kit3" && rows.length){
      md += `\n---\n\n## FONTE 2 — Flashcards de Recuperação Ativa (Pergunta → Resposta)\n\n`;
      rows.forEach((i, idx) => {
        md += `${idx + 1}. **Frente (${i.disciplina} · ${i.assunto}):** Qual o alerta mental e o gatilho para não cair na pegadinha desta questão${i.qid ? " (" + i.qid + ")" : ""}?\n   **Verso:** Regra: ${i.regra || "—"}${i.gatilho ? " | ⚡ Gatilho: " + i.gatilho : ""}${i.fonte ? " (" + i.fonte + ")" : ""}\n\n`;
      });
      md += `---\n\n## FONTE 3 — Quiz de Revalidação (Trava de Superação de 48h)\n\n`;
      rows.forEach((i, idx) => {
        md += `### Questão de Revalidação ${idx + 1} ${isReincidente(i) ? "[🔥 REINCIDENTE]" : ""}\n`;
        md += `- **Tópico:** ${i.disciplina} > ${i.assunto}\n`;
        md += `- **Teste Rápido (Certo/Errado):** Julgue à luz da regra: "${i.regra || i.enunciado || ""}"\n`;
        md += `- **Critério de Superação:** Só arquive após acertar em 2 sessões espaçadas (48h) sem ajuda.\n\n`;
      });
    }
    return md;
  }
  function renderXDisc(){
    const sel = $("x-disc"), cur = sel.value, discs = [...new Set(items.filter(i => !i.exemplo).map(i => i.disciplina))].sort();
    sel.innerHTML = `<option value="">Todas (um caderno geral)</option>` + discs.map(d => `<option ${d===cur?"selected":""}>${esc(d)}</option>`).join("");
  }
  $("btn-export").addEventListener("click", () => { $("add-panel").hidden = true; renderXDisc(); $("export-panel").hidden = !$("export-panel").hidden; });
  $("x-close").addEventListener("click", () => { $("export-panel").hidden = true; });
  $("x-copy").addEventListener("click", () => {
    const md = buildMd();
    navigator.clipboard.writeText(md).then(() => toast("Texto copiado. Cole como fonte de texto no NotebookLM."), () => toast("Não foi possível copiar neste app."));
  });
  $("x-download").addEventListener("click", async () => {
    const d = $("x-disc").value, slug = d ? "-" + normTxt(d).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : "";
    try { await downloads.save({filename:`erros${slug}-${today()}.md`, data: buildMd()}); } catch(e){ toast("Download não concluído"); }
  });

  function handleWriteError(e){
    if (e && e.code === "invalid_argument"){ readOnly = true; note("Você pode ver este caderno, mas não editar."); render(); }
    else if (e && e.code === "quota_exceeded") toast("Limite de registros atingido: exclua erros dominados antigos.");
    else toast("Não foi possível salvar. Tente de novo.");
  }

  // ---------- gerador de questões ----------
  // O conteúdo programático de cada prova (CONC) vem do cadastro de provas (dev/src/provas.json e aba Provas).
  const STYLE = {
    FGV:"Enunciados contextualizados, muitas vezes com situação hipotética e personagens (ex.: \"Durante uma investigação, o agente João...\"), e comando claro (\"Assinale a afirmativa correta\", \"Nesse caso, é correto afirmar que\"). Às vezes usa afirmativas I, II e III com alternativas do tipo \"apenas I e II\". Distratores trocam conceitos vizinhos e detalhes de prazo, competência, verbo (pode x deve), exceção x regra. Alternativas de tamanho parecido. Em Português: texto-base curto e perguntas sobre sentido, reescrita com manutenção de sentido, coesão e o valor de um segmento destacado entre aspas.",
    IBAM:"Enunciados diretos e objetivos, com forte cobrança da letra da lei (lei seca) com pequenas trocas de palavras; comandos como \"De acordo com a Lei nº ..., assinale a alternativa correta\" ou \"assinale a alternativa INCORRETA\". Em Português: texto-base com perguntas de interpretação e gramática normativa. Em Matemática: problemas do cotidiano com contas diretas.",
    AOCP:"Instituto AOCP (PM SC 2026: 60 questões de 5 alternativas). Enunciados diretos, presos à letra da lei, com atenção às palavras-chave do comando; parte das questões pede a alternativa INCORRETA; situações-problema curtas para testar a aplicação (ex.: um policial militar em serviço, uma abordagem, um processo disciplinar). Distratores trocam prazo, autoridade, verbo (pode × deve), exceção × regra e números da lei. Em Português, texto-base e questões de interpretação e gramática normativa. Na Legislação Institucional de SC (Estatuto, PAD, Conselho de Disciplina, promoção, remuneração e organização básica), cobre só o que está no texto da norma.",
    VUNESP:"Padrão da prova Vunesp de Escrevente do TJ-SP de 2025 (70 questões, 5 alternativas). Português: texto-base (editorial, crônica, notícia ou artigo de opinião, com fonte e data) e perguntas de inferência (\"conclui-se corretamente que\", \"as informações permitem inferir\"), sentido de palavras no contexto (sinônimo, antônimo, sentido figurado, \"os termos destacados significam, correta e respectivamente\"), relação de sentido de conectivos e preposições, causa e consequência, motivo do emprego da vírgula, concordância, regência e pronome relativo, colocação pronominal e lacunas pela norma-padrão. Direito: comandos presos à letra da lei (\"De acordo com o Código de Processo Penal, é correto afirmar\") e casos práticos curtos com personagens (servidor, escrevente, partes de um processo) em que o artigo decide; distratores trocam prazo, autoridade, regra e exceção. Informática: Microsoft 365 \"em sua configuração padrão\": sequência de ações no Word, valor retornado por fórmula do Excel (SE, MAIOR, MENOR, SOMA), Para/Cc/Cco e Responder a todos no e-mail, menção no Teams, OneDrive, Explorador de Arquivos e busca no Google. Raciocínio lógico: negação e equivalência de proposições compostas, sequência com padrão e termo da posição n, associação e ordenação de pessoas, lugares e posições (inclusive mesa circular). Matemática: problemas contextualizados (porcentagem, média, conjuntos, área e perímetro).",
  };
  // Banca sem estilo descrito acima (prova cadastrada pela aba Provas): pede o padrão dela sem inventar.
  // 20/11/2026: comentário curto (o que mais pesava na resposta); cada um ainda diz a regra e o porquê
  const COMENT_CURTO = `Nos comentários, explique cada alternativa sem se referir às outras pela letra, em 1 ou 2 frases curtas (até 200 caracteres): na certa, a regra que a torna certa; nas erradas, o ponto exato do erro e como seria o certo. Sem repetir o enunciado nem a alternativa.\nA questão se basta: o enunciado diz qual regra, texto ou situação julgar e traz tudo o que é preciso para responder. Proibido comando solto ("assinale a correta", "assinale a que emprega corretamente os termos") e menção a texto, tira ou figura que não esteja na própria questão.`;
  const estiloDe = b => STYLE[b] || `Imite o padrão de enunciado, comando e distratores que a banca ${b} usa em provas de nível médio para carreiras de segurança pública. Na dúvida sobre o padrão dela, use enunciados diretos, cobrança da letra da lei com pequenas trocas de palavras e distratores que trocam conceitos vizinhos.`;
  const NIVEL = {prova:"no nível real da prova", dificil:"difícil, com pegadinhas finas típicas da banca", facil:"de fixação, cobrando o conceito central sem armadilhas"};
  const GERR = {
    not_granted:"O gerador precisa da sua permissão para usar o Claude. Recarregue a página e toque em Permitir.",
    sampling_disabled:"O Claude não está disponível para gerar questões nesta conta.",
    rate_limited:"Limite de uso atingido por agora. Espere alguns minutos e tente de novo.",
    session_expired:"Sua sessão expirou. Entre de novo no Claude e recarregue a página.",
    invalid_json:"A questão veio num formato que não deu para ler. Tente de novo.",
    refused:"O Claude recusou gerar esta questão. Troque o assunto ou escreva-o de outro jeito.",
    prompt_too_large:"Contexto grande demais. Desmarque “Explorar meus erros” e tente de novo.",
    upstream_error:"A conexão falhou no meio da geração. Tente de novo.",
    sem_base:"Duas tentativas seguidas não passaram na conferência (fonte, conta ou revisão independente) e foram descartadas: nenhuma questão sem conferência aparece. Toque em Tentar de novo.",
    sem_texto:"A Central não tem a fonte oficial deste assunto, e sem ela não sai questão conferida.",
    outra_regra:"A questão escrita era de outra regra e foi descartada. Toque em Tentar de novo.",
    sem_ia:"Modo sem IA: esta parte precisa do Claude para escrever texto novo. Use a original desta vez.",
    sem_ia_vazio:"Modo sem IA: acabaram as questões prontas e de lei seca literal para este assunto. Troque o assunto (Direito e Legislação saem da lei seca sem limite) ou use Misturadas."
  };
  const errMsg = e => (e && e.motivo) || GERR[e && e.code] || GERR.upstream_error;
  const G = {conc:alvo(), disc:"Língua Portuguesa", sel:new Set(), mode:"assunto", simDist:null};
  let sample = null, sampleChecked = false, treinos = [], run = null;
  const clip = (s,n) => { s = String(s||"").replace(/\s+/g," ").trim(); return s.length > n ? s.slice(0,n) + "…" : s; };
  const shuffle = a => { for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

  function discsFor(c){
    const base = Object.keys(CONC[c].disc);
    const extra = [...new Set(items.filter(i => i.concurso===c).map(i => i.disciplina))].filter(d => d && !base.includes(d));
    return base.concat(extra.sort());
  }
  function cadernoTopics(disc){
    const by = {};
    items.filter(i => i.disciplina===disc).forEach(i => { const b = by[i.assunto] ||= {n:0, open:0}; b.n++; if (!i.dominada) b.open++; });
    return Object.entries(by).sort((a,b) => b[1].open-a[1].open || b[1].n-a[1].n || a[0].localeCompare(b[0]));
  }
  function treinoStat(disc, a){
    const t = treinos.filter(x => x.disciplina===disc && x.assunto===a);
    return t.length ? `${t.filter(x => x.acertou).length}/${t.length} no gerador` : "";
  }

  function renderPicker(){
    const cs = $("g-conc");
    if (cs.dataset.v !== String(provasV)){
      cs.dataset.v = String(provasV);
      cs.innerHTML = PROVS.filter(p => p.status !== "arquivada" || p.id === G.conc).map(p => `<option value="${esc(p.id)}">${esc(p.id)} · ${esc(p.banca)}${p.status === "ativa" ? (p.presencial ? " (simulado presencial)" : pausada(p) ? ` (volta em ${br(p.estudo_desde)})` : "") : " (" + (SITUACOES[p.status] || p.status).toLowerCase() + ")"}</option>`).join("");
    }
    if (!CONC[G.conc]) G.conc = alvo();
    cs.value = G.conc;
    const ds = $("g-disc"), list = discsFor(G.conc);
    if (!list.includes(G.disc)) G.disc = list[0];
    ds.innerHTML = list.map(d => `<option ${d===G.disc?"selected":""}>${esc(d)}</option>`).join("");
    const cfg = CONC[G.conc];
    $("g-banca").textContent = `Banca ${cfg.banca} · ${cfg.alts} alternativas (A a ${LETTERS[cfg.alts-1]})`;   // 09/12/2026 (Montar treino 2.0): o cargo já está no nome da prova
    const cad = cadernoTopics(G.disc);
    const vesp = vespera();
    const inc = !vesp ? incDe(G.conc, G.disc) : [];
    const incNomes = new Set(inc.map(x => x[0]));
    const edital = vesp ? [] : (cfg.disc[G.disc] || []).filter(a => !cad.some(([k]) => k===a) && !incNomes.has(a));
    $("g-custom").disabled = vesp; $("g-custom").placeholder = vesp ? "Modo véspera: só assuntos do caderno" : G.mode === "soc" ? "Ex.: crase antes de pronome possessivo" : "Assunto exato (ex.: art. 302 do CPP)";
    const chip = (a, meta, cls) => { const on = G.sel.has(a); return `<button type="button" class="pick ${on?"on":""}" data-a="${esc(a)}" aria-pressed="${on}"><span>${esc(a)}</span>${meta?`<small class="${cls||""}">${esc(meta)}</small>`:""}</button>`; };
    let h = "";
    if (inc.length){
      const q = (EDITAL[G.conc] || {})[G.disc] || 0, tot = inc.reduce((t,x) => t + (x[1] || 0), 0);
      const com = inc.filter(x => x[1]), nov = inc.filter(x => !x[1]);
      h += `<div class="tgroup"><div class="tlabel">Mais cobrados pela ${INC_FONTE[G.conc][0]} (${INC_FONTE[G.conc][1]})</div><div class="picks">` + com.map(([a,p]) => chip(a, [`${String(p).replace(".", ",")}% · ≈ ${num1(q * p / tot)} q`, treinoStat(G.disc,a)].filter(Boolean).join(" · "))).join("") + `</div></div>`;
      if (nov.length) h += `<div class="tgroup"><div class="tlabel">${G.conc === "PC-PR" ? "Novidade do edital, sem histórico na banca" : `Sem questão própria nas provas da ${INC_FONTE[G.conc][0]} (${INC_FONTE[G.conc][1]})`}</div><div class="picks">` + nov.map(([a]) => chip(a, treinoStat(G.disc,a))).join("") + `</div></div>`;
    }
    if (cad.length) h += `<div class="tgroup"><div class="tlabel">Do seu caderno de erros</div><div class="picks">` + cad.map(([a,b]) => chip(a, [`${b.n} erro${b.n>1?"s":""}${b.open?` · ${b.open} em revisão`:" · dominado"}`, treinoStat(G.disc,a)].filter(Boolean).join(" · "), b.open?"err":"")).join("") + `</div></div>`;
    if (edital.length) h += `<div class="tgroup"><div class="tlabel">${inc.length ? "Outros recortes do edital" : "Do edital"}</div><div class="picks">` + edital.map(a => chip(a, treinoStat(G.disc,a))).join("") + `</div></div>`;
    const extraSel = [...G.sel].filter(a => !cad.some(([k]) => k===a) && !edital.includes(a) && !incNomes.has(a));
    if (extraSel.length) h += `<div class="tgroup"><div class="tlabel">Escolhidos antes</div><div class="picks">` + extraSel.map(a => chip(a)).join("") + `</div></div>`;
    $("g-topics").innerHTML = h || (vesp ? `<div class="hint">Modo véspera: nenhum erro desta disciplina no caderno. Sem assunto marcado, saem questões leves dos assuntos que a banca mais cobra.</div>` : `<div class="hint">Sem assuntos listados para esta disciplina. Escreva o assunto exato abaixo.</div>`);
    $("g-open-err").hidden = !cad.some(([,b]) => b.open);
    renderSummary();
  }
  // Sem assunto escolhido, a PC-PR sorteia pelos pesos da incidência da FGV (novidades do edital entram com peso 3).
  function sorteador(conc, disc){
    const inc = incDe(conc, disc);
    if (!inc.length) return () => null;
    let bag = [];
    return () => {
      if (!bag.length) bag = inc.map(([a,p]) => ({a, w:p || 3}));
      let r = Math.random() * bag.reduce((t,x) => t + x.w, 0), i = 0;
      while (i < bag.length - 1 && (r -= bag[i].w) > 0) i++;
      return bag.splice(i, 1)[0].a;
    };
  }
  function chosenAssuntos(){ const a = [...G.sel]; const c = $("g-custom").disabled ? "" : $("g-custom").value.trim(); if (c && !a.includes(c)) a.push(c); return a; }
  // ---------- simulado: distribuição proporcional ----------
  // Cada concurso usa o número de questões de cada disciplina no próprio edital.
  function simWeights(conc){
    return EDITAL[conc] ? Object.entries(EDITAL[conc]) : Object.keys(CONC[conc].disc).map(d => [d, 1]);
  }
  function makeDist(conc, n){
    const w = simWeights(conc), tot = w.reduce((s,[,x]) => s + x, 0);
    const rows = w.map(([d,x]) => { const ex = x*n/tot, k = Math.floor(ex + 1e-9); return {d, w:x, k, rem:ex - k, rnd:Math.random()}; });
    let left = n - rows.reduce((s,r) => s + r.k, 0);
    rows.slice().sort((a,b) => (b.rem - a.rem) || (b.w - a.w) || (a.rnd - b.rnd)).forEach(r => { if (left > 0 && r.rem > 1e-9){ r.k++; left--; } });
    return rows.filter(r => r.k > 0).map(r => ({d:r.d, k:r.k, w:r.w}));
  }
  // 27/10/2026: revisão cumulativa. Acertar o mesmo conteúdo em várias sessões espaçadas é o que segura a memória
  // (reaprendizado sucessivo); o Caderno só traz de volta o que foi errado, então o domingo mistura tudo o que já foi estudado.
  // 27/10/2026: intercalar rende mais entre coisas parecidas. Junta numa lista só os assuntos dos erros abertos marcados como
  // "Confusão entre parecidos" na disciplina em que eles mais se acumulam (prova ativa primeiro).
  function abrirContraste(){
    const at = new Set(ativas().filter(p => !pausada(p)).map(p => p.id)), g = {};
    items.filter(i => i.causa === "confusao" && !i.dominada && i.assunto && CONC[i.concurso] && !errArq(i)).forEach(i => {
      const k = i.concurso + "|" + i.disciplina, x = g[k] ||= {c:i.concurso, d:i.disciplina, a:new Set(), n:0, at:at.has(i.concurso) ? 1 : 0};
      x.a.add(i.assunto); x.n++;
    });
    const best = Object.values(g).sort((x, y) => (y.at - x.at) || (y.a.size - x.a.size) || (y.n - x.n))[0];
    if (!best){ toast("Ainda não há erro aberto marcado como “Confusão entre parecidos”. Quando errar por trocar duas regras parecidas, marque essa causa no Caderno."); return; }
    G.conc = best.c; G.disc = best.d; G.sel = new Set([...best.a].slice(0, 6)); $("g-custom").value = ""; setOpt($("g-qtd"), 10);
    setMode("assunto"); setTab("gerador"); window.scrollTo({top:0, behavior:"smooth"});
    if (best.a.size < 2) toast("Só um assunto com confusão nessa disciplina por enquanto: o contraste rende mais com dois ou mais.");
  }
  function estudados(conc){
    const m = {}, ed = EDITAL[conc] || {}, t = today();
    const add = (d, a) => { if (!d || !a || !ed[d]) return; (m[d] ||= new Set()).add(a); };
    PLANX.forEach(dy => { if (dy.d > t) return; dy.items.forEach((x, ii) => { if (x.k === "bloco" && x.tr && x.tr.c === conc && feitos(dy.d)[ii]) add(x.tr.d, x.tr.a); }); });
    items.forEach(i => { if (i.concurso === conc) add(i.disciplina, i.assunto); });
    if (typeof nucEstudados === "function") nucEstudados(conc).forEach(s => add(s.disc, s.a));
    return Object.fromEntries(Object.entries(m).map(([d, st]) => [d, [...st]]));
  }
  function makeDistCum(conc, n, est){
    const ed = EDITAL[conc] || {}, w = Object.keys(est || {}).map(d => [d, ed[d] || 1]), tot = w.reduce((a, [, x]) => a + x, 0);
    if (!w.length) return null;
    const rows = w.map(([d,x]) => { const ex = x*n/tot, k = Math.floor(ex + 1e-9); return {d, w:x, k, rem:ex - k, rnd:Math.random()}; });
    let left = n - rows.reduce((a,r) => a + r.k, 0);
    rows.slice().sort((a,b) => (b.rem - a.rem) || (b.w - a.w) || (a.rnd - b.rnd)).forEach(r => { if (left > 0 && r.rem > 1e-9){ r.k++; left--; } });
    return rows.filter(r => r.k > 0).map(r => ({d:r.d, k:r.k, w:r.w}));
  }
  const fmt = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60; return (h ? h + ":" + pad(m) : String(m)) + ":" + pad(x); };
  const fmtMin = m => m >= 60 ? `${Math.floor(m/60)} h${m%60 ? " " + (m%60) + " min" : ""}` : `${m} min`;
  const budget = r => r.plan.length * (r.cfg.tempo || 3) * 60;
  const relogio = r => fmt(r.elapsed) + (r.cfg.mix ? "" : " de " + fmt(budget(r)));   // v714: nas misturadas o tempo só conta, sem limite de prova

  function renderSummary(){
    if (G.mode === "sim"){
      const n = +$("g-sqtd").value, min = +$("g-stempo").value;
      const cum = $("g-cum").checked, est = cum ? estudados(G.conc) : null, dc = cum ? makeDistCum(G.conc, n, est) : null;
      G.simDist = dc || makeDist(G.conc, n); G.simEst = dc ? est : null;
      $("g-dist").innerHTML = G.simDist.map(r => `<span>${esc(r.d)} <b>${r.k}</b></span>`).join("");
      $("g-summary").textContent = (cum ? (dc ? `Só os ${Object.values(est).reduce((a, x) => a + x.length, 0)} assuntos que você já estudou. ` : `Ainda não há bloco feito nem erro no Caderno para ${G.conc}: sai do edital inteiro. `) : "") + `${n} questões na proporção e na ordem da prova, cronômetro de ${fmtMin(Math.round(n*min))}. Gabarito só no fim; todas conferidas na fonte.`;   // 09/12/2026 (Montar treino 2.0): resumo em 1 a 2 linhas
      ajTxt(); return;
    }
    const a = chosenAssuntos(), n = +$("g-qtd").value;
    if (G.mode === "ce"){
      const k = +$("g-ceqtd").value;
      $("g-summary").textContent = `${k} afirmações de Certo ou Errado de ${G.disc}, ${a.length ? (a.length === 1 ? "sobre o assunto escolhido" : `divididas entre ${a.length} assuntos`) : (incDe(G.conc, G.disc).length ? `pelo que a ${INC_FONTE[G.conc][0]} mais cobra` : "sobre os assuntos mais cobrados")}, de uma vez. ${semIa() ? (DISC_LEGAL.test(G.disc) ? "Modo sem IA: do texto da lei, com uma palavra trocada nas erradas." : "Modo sem IA: afirmações montadas e conferidas pela própria página (tabela oficial, conta, tabela-verdade ou frase da norma-padrão).") : "Gabarito conferido por um 2º julgamento."}`;
      ajTxt(); return;
    }
    if (G.mode === "soc"){ $("g-summary").textContent = "Analogia do dia a dia, a linguagem da prova e 1 questão aplicada no estilo da banca."; return; }
    $("g-summary").textContent = (a.length
      ? `${n} quest${n>1?"ões":"ão"} de ${G.disc}, ${a.length===1 ? "todas sobre o assunto escolhido" : `divididas entre ${a.length} assuntos`}.`
      : `${n} quest${n>1?"ões":"ão"} de ${G.disc}, ${incDe(G.conc, G.disc).length ? `pela incidência da ${INC_FONTE[G.conc][0]}` : "sobre os assuntos que a banca mais cobra"}.`)
      + (semIa() ? (DISC_LEGAL.test(G.disc) ? " Modo sem IA: questões prontas e lei seca literal (a certa é o texto da lei; nas erradas, uma palavra trocada)." : (/Inform/i.test(G.disc || "") ? " Modo sem IA: questões prontas, de atalhos de teclado das tabelas oficiais (Word, Excel, Windows, Teams, Chrome) de fórmulas do Excel calculadas pela Central e de Para/Cc/Cco no e-mail." : /Racioc/i.test(G.disc || "") ? " Modo sem IA: questões prontas, de negação e equivalência conferidas pela tabela-verdade, quantificadores (todo/nenhum/algum), associação lógica com solução única e sequências com a conta refeita." : /Portugu/i.test(G.disc || "") ? " Modo sem IA: questões prontas e de crase, regência, concordância, colocação pronominal, pontuação e conectivos (banco fechado de frases da norma-padrão)." : /Matem/i.test(G.disc || "") ? " Modo sem IA: questões prontas e de porcentagem, regra de três e média com a conta refeita pela Central." : " Modo sem IA: questões prontas e conferidas da Central.")) : ehMatDisc(G.disc) ? " Conta refeita na página; a que não bate sai." : DISC_LEGAL.test(G.disc) ? " Do texto literal da lei, com o artigo à vista; a que não bate sai." : " Conferidas na fonte; a que não passa sai.");
    ajTxt();
  }
  // 09/12/2026 (Montar treino 2.0): quantidade, nível, revisão e pegadinhas ficam na gaveta "Ajustes", com o resumo à vista
  function ajTxt(){
    const el = $("g-aj-txt"); if (!el) return;
    const m = G.mode, p = [], q = $("g-qtd").value, ot = id => ($("" + id).selectedOptions[0] || {}).text || "";
    if (m === "ce") p.push(`${$("g-ceqtd").value} afirmações`); else if (m !== "sim") p.push(`${q} quest${q === "1" ? "ão" : "ões"}`);
    if (m !== "ce") p.push(ot("g-nivel"));
    p.push(ot("g-tier"));
    if (!$("g-use-err").checked) p.push("sem suas pegadinhas");
    el.textContent = p.join(" · ");
  }
  // 09/12/2026 (Treino 2.0): "Começar rápido": 1 toque monta o treino (assunto da Sessão, misturadas, simulado, certo ou errado)
  // e para a tela no botão de gerar, que agora fica preso no rodapé enquanto o formulário está na tela.
  function gatAssuntoAgora(){
    try { if (typeof nucSessao !== "function" || typeof NUC_POR_K === "undefined") return null; const s = nucSessao(today()), k = s.keys.find(k => !s.done[k]); return k ? NUC_POR_K.get(k) || null : null; } catch(_){ return null; }
  }
  function renderAtalhos(){
    const el = $("g-atalhos"); if (!el) return;
    const x = gatAssuntoAgora(), at = [];
    if (x) at.push(`<button type="button" class="g-at" data-gat="ses"><b>🎯 Assunto de agora</b><span>${esc(x.a)}</span></button>`);
    at.unshift(`<button type="button" class="g-at g-circ" data-circuito><b>↻ Circuito · 10 min</b><span>Direito, Português, lógica e Informática: 5 ferramentas seguidas, escolhidas pelos seus erros</span></button>`);
    if (certeiroDist(10).length) at.unshift(`<button type="button" class="g-at g-cert" data-gat="ms"><b>🏹 Treino certeiro · 10</b><span>o que mais vale ponto e você mais erra, já misturado</span></button>`);
    { const nv = pmVence().length; if (pmLista().length) at.push(`<button type="button" class="g-at" data-pares-abre=""><b>⇄ Pares que a banca troca${nv ? ` <i class="g-vc">${nv} para rever</i>` : ""}</b><span>concussão ou corrupção? 12 decisões, 2 minutos</span></button>`); }
    { let nv = 0; try { nv = nucLoaded ? nvLista("").length : 0; } catch(_){} at.push(`<button type="button" class="g-at" data-nivel><b>◎ Teste de nível</b><span>${nv ? `${nv} assunto${nv > 1 ? "s" : ""} do edital ainda sem medida` : "tudo medido; dá para medir de novo"}</span></button>`); }
    at.push(`<button type="button" class="g-at" data-gat="mix"><b>🔀 Misturadas · 10</b><span>só do que você já estudou</span></button>`);
    at.push(`<button type="button" class="g-at" data-gat="sim"><b>⏱ Simulado · 20</b><span>na proporção da prova, cronometrado</span></button>`);
    at.push(`<button type="button" class="g-at" data-gat="ce"><b>✅ Certo ou Errado · 10</b><span>uma alternativa por vez, todas as matérias</span></button>`);
    if (Object.keys((CONC[G.conc] || {}).disc || {}).some(d => /Racioc|L[óo]gic/i.test(d))) at.push(`<button type="button" class="g-at" data-bancada><b>⇄ Bancada de lógica</b><span>cole a frase da questão: negação, equivalentes e cada alternativa conferida</span></button>`, `<button type="button" class="g-at" data-monta><b>¬ Monte a frase</b><span>monte a negação e a equivalente, peça por peça</span></button>`, `<button type="button" class="g-at" data-associa><b>▦ Quadro de associação</b><span>quem mora onde: toque, elimine e o resto se fecha sozinho</span></button>`, `<button type="button" class="g-at" data-guiado><b>➊ Conta e lógica por passos</b><span>monte a resolução passo a passo, depois faça sem ajuda</span></button>`, `<button type="button" class="g-at" data-suponha><b>⊨ Suponha e confira</b><span>verdades e mentiras: teste cada suspeito</span></button>`, `<button type="button" class="g-at" data-diagrama><b>◯ Diagrama do argumento</b><span>todo, algum, nenhum: apague, marque e veja o que é certo</span></button>`, `<button type="button" class="g-at" data-argum><b>⊢ Vale ou não vale?</b><span>argumento válido ou inválido, com o caso que derruba</span></button>`);
    if (Object.keys((CONC[G.conc] || {}).disc || {}).some(d => DISC_LEGAL.test(d))) at.push(`<button type="button" class="g-at" data-mapalei=""><b>▦ Mapa da lei</b><span>cada artigo do edital: certo, errado ou falta ver</span></button>`, `<button type="button" class="g-at" data-cobrir><b>◧ Trechos cobertos</b><span>selecione palavras de um artigo e elas voltam em branco na revisão</span></button>`, `<button type="button" class="g-at" data-ouvelei=""><b>🎧 Ouvir a lei</b><span>a voz lê os artigos do edital e pergunta no fim de cada trecho</span></button>`, `<button type="button" class="g-at" data-palavras><b>Aa Palavras</b><span>o que quer dizer cada termo da lei, do Português e da Informática</span></button>`, `<button type="button" class="g-at" data-ct=""><b>▤ Tabelas de contraste</b><span>institutos parecidos lado a lado: cubra e diga de quem é</span></button>`, `<button type="button" class="g-at" data-caso><b>▸ Processo do começo ao fim</b><span>um processo inteiro, cinco decisões em sequência</span></button>`, `<button type="button" class="g-at" data-ordem=""><b>⇅ Ordem do processo</b><span>audiência, júri, apelação, PAD: ponha as etapas na ordem</span></button>`, `<button type="button" class="g-at" data-prazos><b>◷ Quadro de prazos</b><span>24 horas, 5 dias, 15 dias: o que é de cada número</span></button>`, `<button type="button" class="g-at" data-fazquem><b>⚖ Quem faz?</b><span>juiz, escrivão, oficial, MP ou parte: ato por ato, só da lei</span></button>`, `<button type="button" class="g-at" data-mudou=""><b>⟳ O que mudou na lei</b><span>regra de hoje contra regra velha, do seu edital</span></button>`, `<button type="button" class="g-at" data-contagem><b>▥ Conta o prazo</b><span>do Diário ao vencimento: toque no dia certo do calendário</span></button>`, `<button type="button" class="g-at" data-mapalei="##regras"><b>☰ Regras de 1 linha</b><span>lei, Português, Informática e RLM com as palavras-chave cobertas</span></button>`, `<button type="button" class="g-at" data-lacuna><b>▢ Lei em lacunas</b><span>os artigos que você errou, sem as palavras que a banca troca</span></button>`);   // 22/12: mod_lacuna.js
    at.push(`<button type="button" class="g-at" data-branca=""><b>▢ Folha em branco</b><span>escreva o que lembra de um assunto e confira no mapa</span></button>`);   // 31/12: mod_tela_branco.js
    at.push(`<button type="button" class="g-at" data-cpm=""><b>✍ Cópia à mão</b><span>prazos, regras e gatilhos no papel: tente lembrar e copie só o que errar</span></button>`);   // 31/12: mod_copia.js
    if (items.some(i => !i.dominada && !errArq(i))) at.push(`<button type="button" class="g-at" data-rgerro><b>⌗ Regras que você mais erra</b><span>seus erros juntos pela regra, com outras questões de cada uma</span></button>`);   // 25/12: mod_irma3.js
    { let nv = 0; try { nv = estLoaded ? bzVence().length : 0; } catch(_){} at.push(`<button type="button" class="g-at" data-bizus><b>💡 Bizus${nv ? ` <i class="g-vc">${nv} para lembrar</i>` : ""}</b><span>mnemônico, regra de uma linha e gatilho, com revisão D+1 a D+15</span></button>`); }   // 22/12: mod_bizu.js
    { let n = 0; try { n = nucLoaded ? clLista().length : 0; } catch(_){} if (n) at.push(`<button type="button" class="g-at" data-clinica=""><b>✚ Clínica do reincidente</b><span>${n} assunto${n > 1 ? "s" : ""}: um por vez, até acertar 3 seguidas</span></button>`); }
    at.push(`<button type="button" class="g-at" data-roteiro><b>⑂ Roteiros de decisão</b><span>poucas perguntas até a resposta: crase, “que”, qual crime, qual recurso</span></button>`);
    if (Object.keys((CONC[G.conc] || {}).disc || {}).some(d => /inform/i.test(d))) at.push(`<button type="button" class="g-at" data-planilha><b>▦ Planilha de bolso</b><span>digite a fórmula do Excel: resultado, passo a passo e cópia</span></button>`, `<button type="button" class="g-at" data-faixa=""><b>▭ Faixa de opções</b><span>abra a guia e ache o recurso: Word e Excel</span></button>`, `<button type="button" class="g-at" data-quem><b>✉ Quem recebe?</b><span>Para, Cc, Cco, Responder e Encaminhar: toque em quem recebe</span></button>`, `<button type="button" class="g-at" data-teclado><b>⌨ Teclado de atalhos</b><span>monte o atalho tocando nas teclas: Word, Excel, Chrome, Windows</span></button>`);
    if ((CONC[G.conc] || {}).disc && Object.keys(CONC[G.conc].disc).some(d => /portug/i.test(d))) at.push(`<button type="button" class="g-at" data-caca><b>⌖ Caça ao erro</b><span>toque na palavra errada da frase: crase, vírgula, concordância</span></button>`, `<button type="button" class="g-at" data-revise><b>✐ Revise o texto</b><span>ache os 5 erros de um parágrafo de redação</span></button>`, `<button type="button" class="g-at" data-contexto><b>≈ Palavra no contexto</b><span>pense no sentido antes de ver as opções; o erro volta amanhã, em outra frase</span></button>`, `<button type="button" class="g-at" data-completa><b>▁ Complete o texto</b><span>crase, regência, concordância e verbo misturados em textos curtos</span></button>`, `<button type="button" class="g-at" data-arrume><b>✎ Arrume a frase</b><span>ponha você as vírgulas e as crases que faltam</span></button>`, `<button type="button" class="g-at" data-defeito><b>≠ O defeito da alternativa</b><span>certa, extrapola, contradiz, exagera ou troca?</span></button>`, `<button type="button" class="g-at" data-leitura><b>◴ Leitura com relógio</b><span>leia uma vez, com o tempo contado, e responda sem o texto</span></button>`, `<button type="button" class="g-at" data-provatx><b>❝ Ache a prova</b><span>a frase do texto que decide a questão</span></button>`, `<button type="button" class="g-at" data-raio><b>☰ Raio-X da alternativa</b><span>interpretação: por que a frase serve ou cai</span></button>`, `<button type="button" class="g-at" data-anatomia><b>❡ Redação por dentro</b><span>a função de cada frase e o esqueleto para usar</span></button>`, `<button type="button" class="g-at" data-paragrafo><b>¶ Monte o parágrafo</b><span>quatro frases fora de ordem: coerência e molde para a redação</span></button>`, `<button type="button" class="g-at" data-manchete><b>▤ Manchete completa</b><span>notícia curta: qual manchete é fiel, qual omite, qual troca</span></button>`);
    at.push(`<button type="button" class="g-at g-larg" data-ouvido><b>🎧 De ouvido</b><span>perguntas em voz alta, mãos livres</span></button>`);   // 22/12: mod_ouvido.js
    // v245: Relâmpago · 10 — baterias montadas e conferidas na página, sem IA e sem custo (prazos da lei seca e os pontos cegos)
    const dsc = Object.keys((CONC[G.conc] || {}).disc || {}), rels = [["pz", "Prazos", dsc.some(d => DISC_LEGAL.test(d))], ["rpt", "Português", dsc.some(d => /Portugu/i.test(d))], ["rrl", "Lógica", dsc.some(d => /Racioc/i.test(d))], ["rif", "Informática", dsc.some(d => /Inform/i.test(d))], ["rmt", "Matemática", dsc.some(d => /Matem/i.test(d))]].filter(x => x[2]);
    if (rels.length) at.push(`<div class="g-at g-rel"><b>⚡ Relâmpago · 10</b><span>montado e conferido na página: sem IA e sem custo</span><div class="g-rel-row">${rels.map(([k, n]) => `<button type="button" class="chip" data-gat="${k}">${n}</button>`).join("")}</div></div>`);
    // 22/12 (56ª rodada): questões em cima, com a explicação; ferramentas embaixo, só o nome e o que vence hoje
    const eFer = h => /data-(ct|contexto|cobrir|arrume|argum|monta|associa|planilha|teclado|quem|faixa|completa|leitura|caso|defeito|provatx|anatomia|suponha|revise|fazquem|mudou|diagrama|pares-abre|bancada|mapalei|prazos|contagem|rgerro|lacuna|roteiro|caca|raio|manchete|paragrafo|ordem|ouvido|bizus|cpm|branca|palavras|ouvelei)/.test(h), fer = at.filter(eFer), nq = at.filter(h => !eFer(h)); if (nq.filter(h => !/g-cert|g-circ|g-rel/.test(h)).length % 2){ const i = nq.findIndex(h => h.includes('data-gat="ce"')); nq[i] = nq[i].replace("g-at", "g-at g-larg"); }
    // 25/12 (v455): ferramentas por matéria, sempre no mesmo lugar; o que não casar com nenhum grupo cai no primeiro
    const feG = [["Dos seus erros", null, []], ["Direito", /data-(mapalei=""|cobrir|palavras|ouvelei|caso|fazquem|mudou|prazos|contagem|ordem|lacuna|roteiro)/, []], ["Português", /data-(contexto|caca|leitura|defeito|provatx|anatomia|revise|arrume|completa|raio|manchete|paragrafo)/, []], ["Lógica e Informática", /data-(bancada|suponha|diagrama|argum|monta|associa|planilha|teclado|quem|faixa)/, []]].map(g => (g[2] = fer.filter(h => g[1] && g[1].test(h)), g)); feG[0][2] = fer.filter(h => !feG.some(g => g[1] && g[1].test(h))); feG.forEach(g => g.splice(1, 1));
    el.innerHTML = `<div class="g-at-h"><span class="nuc-lbl">Começar rápido</span><span class="hint">1 toque abre a 1ª questão</span></div><div class="g-at-row">${nq.join("")}</div>${fer.length ? `<div class="g-at-h g-fer-h"><span class="nuc-lbl">Ferramentas</span></div>${indicaHtml()}${ferAbre(el)}${ferSeg(feG)}${feG.map(([n, l], i) => l.length ? `<div class="g-fbox" data-fi="${i}"${ferVe(i) ? "" : " hidden"}><h4 class="g-fer-g">${n}</h4><div class="g-at-row g-fer">${l.join("")}</div></div>` : "").join("")}${ferTudo() ? "" : "</details>"}` : ""}`;
    try { filaLista().forEach(([k, n]) => { const b = el.querySelector(k === "teclado" ? "[data-teclado] b" : k === "faixa" ? "[data-faixa] b" : k === "faz" ? "[data-fazquem] b" : k === "pal" ? "[data-palavras] b" : k === "ctx" ? "[data-contexto] b" : k === "cob" ? "[data-cobrir] b" : k === "mud" ? "[data-mudou] b" : k === "rev" ? "[data-revise] b" : k === "sup" ? "[data-suponha] b" : k === "ana" ? "[data-anatomia] b" : k === "evi" ? "[data-provatx] b" : k === "def" ? "[data-defeito] b" : k === "cas" ? "[data-caso] b" : k === "lcr" ? "[data-leitura] b" : k === "comp" ? "[data-completa] b" : k === "dia" ? "[data-diagrama] b" : k === "arg" ? "[data-argum] b" : k === "monta" ? "[data-monta] b" : k === "ord" ? "[data-ordem] b" : k === "par" ? "[data-paragrafo] b" : k === "arrume" ? "[data-arrume] b" : k === "caca" ? "[data-caca] b" : k === "lacuna" ? "[data-lacuna] b" : k === "branca" ? "[data-branca] b" : "x"); if (b) b.insertAdjacentHTML("beforeend", ` <i class="g-vc">${n}</i>`); }); } catch(_){}
    el.querySelectorAll(".g-fbox").forEach(d => { const n = [...d.querySelectorAll(".g-vc")].reduce((t, x) => t + (+x.textContent || 0), 0), c = el.querySelector(`[data-ferg="${d.dataset.fi}"]`); if (n && c) c.insertAdjacentHTML("beforeend", ` <i class="g-vc">${n}</i>`); });
    try { ferExtra(el); } catch(_){}   // 25/12: abertas há pouco e quanto já foi visto
  }
  // 25/12 (v482): as ferramentas aparecem uma matéria por vez, e a escolha fica guardada; "Todas" mostra a lista inteira
  // v729: à vista só as indicadas pelos erros dele; as outras ficam atrás de um toque e na busca
  const ferTudo = () => lsGet("v5-tudo") === "1" || !indicadas().length, ferAbre = el => ferTudo() ? "" : `<details class="nuc-d fer-all"${el.querySelector(".fer-all[open]") ? " open" : ""}><summary>Todas as ferramentas</summary>`;
  const ferQual = () => lsGet("v5-tudo") === "1" ? "t" : lsGet("g-ferg") || "0", ferVe = i => ferQual() === "t" || ferQual() === String(i);
  const ferSeg = G4 => lsGet("v5-tudo") === "1" ? "" : `<div class="g-ferseg" role="group" aria-label="Matéria das ferramentas">${[...G4.map(([n], i) => [String(i), ["Seus erros", "Direito", "Português", "Lógica e Info"][i]]), ["t", "Todas"]].map(([k, n]) => `<button type="button" data-ferg="${k}" aria-pressed="${ferQual() === k}">${n}</button>`).join("")}</div>`;
  $("g-atalhos").addEventListener("click", e => {
    const fg = e.target.closest("[data-ferg]"); if (fg){ lsSet("g-ferg", fg.dataset.ferg); $("g-atalhos").querySelectorAll("[data-ferg]").forEach(x => x.setAttribute("aria-pressed", x === fg)); $("g-atalhos").querySelectorAll(".g-fbox").forEach(d => { d.hidden = !ferVe(+d.dataset.fi); }); return; }
    const b = e.target.closest("[data-gat]"); if (!b) return;
    const k = b.dataset.gat, irGo = () => { const go = $("g-go"); if (!go) return; if (lsGet("g-monta") !== "1"){ go.click(); window.scrollTo({top:0}); } else if (go.offsetParent) go.scrollIntoView({block:"center"}); };   // 22/12 (60ª): 1 toque já abre a 1ª questão; g-monta=1 só monta o formulário
    if (k === "ses"){ const x = gatAssuntoAgora(); if (x) treinaBloco(x); return; }
    if (k === "mix" || k === "sim"){
      if (G.conc !== alvo()){ G.conc = alvo(); G.sel.clear(); renderPicker(); }
      setOpt($("g-sqtd"), k === "mix" ? G.mixN || 10 : 20); G.mixN = 0; $("g-cum").checked = k === "mix"; $("g-banco").checked = true;
      $("g-stempo").value = tempoProva(G.conc); setMode("sim"); G.mix = k === "mix"; irGo();
      if (lsGet("g-monta") === "1") toast(k === "mix" ? "Misturadas montadas: 10 questões só dos assuntos que você já estudou." : "Simulado montado: 20 questões na proporção da prova."); return;
    }
    if (k === "pz"){ G.prazos = true; setMode("assunto"); startRun(); return; }
    if (k === "ms"){ if (G.conc !== alvo()){ G.conc = alvo(); G.sel.clear(); renderPicker(); } G.rel = "ms"; setMode("assunto"); startRun(); return; }
    if (/^r(pt|rl|if|mt)$/.test(k)){ G.rel = k.slice(1); setMode("assunto"); startRun(); return; }   // v245   // v238: prazos da lei em lacuna, das disciplinas de Direito do concurso
    if (k === "ce"){ if (G.conc !== alvo()){ G.conc = alvo(); G.sel.clear(); renderPicker(); } setMode("ce"); $("g-ceqtd").value = "10"; renderSummary(); G.ceMix = true; startCE(); }
  });
  const MODOS = ["assunto","sim","ce","soc","red"];
  // 22/12 (64ª rodada): o formulário do Treino abre fechado, só com os 5 tipos à vista; tocar num tipo, ou chegar por um botão que escolhe assunto, abre
  function gFecha(v){ $("g-form").classList.toggle("g-fecha", v); let h = $("g-meu"); if (!h){ h = document.createElement("div"); h.id = "g-meu"; h.className = "g-at-h"; h.innerHTML = '<span class="nuc-lbl">Montar do seu jeito</span>'; $("g-form").prepend(h); } h.hidden = !v; }
  function setMode(m){
    G.abre = true; gFecha(false);
    G.mode = m; const sim = m === "sim", ce = m === "ce", soc = m === "soc";
    MODOS.forEach(k => $("g-mode-" + k).setAttribute("aria-pressed", String(k === m)));
    $("g-topic-fields").hidden = sim; $("g-sim-fields").hidden = !sim;
    $("g-topics-wrap").hidden = soc; $("g-custom-label").textContent = soc ? "Em que assunto você travou?" : "Assunto exato (opcional)";
    $("g-custom").required = soc; $("g-custom").setAttribute("aria-label", soc ? "Em que assunto você travou?" : "Assunto exato (opcional)");
    $("g-form").classList.toggle("soc-on", soc); $("g-ajustes").hidden = soc;
    if (!$("g-custom").disabled) $("g-custom").placeholder = soc ? "Ex.: crase antes de pronome possessivo" : "Assunto exato (ex.: art. 302 do CPP)";
    $("g-qtd-wrap").hidden = sim || ce || soc; $("g-ceqtd-wrap").hidden = !ce; $("g-nivel-wrap").hidden = ce || soc; $("g-tier-wrap").hidden = soc;
    $("g-opts").hidden = soc; $("g-opts").classList.toggle("two", sim || ce);
    $("g-use-err-wrap").hidden = soc;
    $("g-go").textContent = sim ? "Começar simulado" : ce ? "Gerar o bate-pronto" : soc ? "Explicar" : "Gerar questões";
    $("g-use-err-label").textContent = sim ? "Puxar as pegadinhas em que eu já caí em cada disciplina" : "Explorar as pegadinhas em que eu já caí nesses assuntos";
    renderSummary();
    // Redação: o formulário mostra só o corretor (o resto do Treino some) e o painel da direita é dele
    const red = m === "red";
    $("g-form").classList.toggle("red-on", red); $("g-red-fields").hidden = !red;
    $("gen-play").querySelector("h2").textContent = red ? "Redação" : "Questões"; $("gen-play").classList.toggle("red-on", red);
    if (red){ redLeft(); redRender(); return; }
    if (!run && !(typeof altAtivo === "function" && altAtivo())) renderPlay();
  }

  MODOS.forEach(k => { const b = $("g-mode-" + k), d = b.querySelector("span"); if (d && !b.title) b.title = d.textContent; b.addEventListener("click", () => setMode(k)); });
  ["g-nivel","g-tier","g-use-err","g-ceqtd"].forEach(id => $(id).addEventListener("change", ajTxt));
  { const aj = $("g-ajustes"); try { aj.open = localStorage.getItem("g-aj") === "1"; } catch(_){}
    aj.addEventListener("toggle", () => { try { localStorage.setItem("g-aj", aj.open ? "1" : "0"); } catch(_){} }); }
  // tempo por questão do simulado segue a prova de cada concurso (PC-PR e Paulínia: 3 min; Guarulhos: 5 min 15 s)
  // min_obj (PM SC, 19/10/2026): tempo da objetiva sem a redação, para o simulado não ganhar a hora da redação
  // v710: o tempo da redação sai antes da conta (TJ-SP: 5 h menos 60 min, em 70 questões = 3 min e pouco; antes eram 4)
  const tempoProva = c => { const q = Object.values(EDITAL[c] || {}).reduce((a,b) => a + b, 0); const m = q ? ensMin(c) / q : 3; return m >= 5 ? "5.25" : m >= 3.5 ? "4" : "3"; };
  $("g-conc").addEventListener("change", e => { G.conc = e.target.value; G.sel.clear(); $("g-stempo").value = tempoProva(G.conc); renderPicker(); });
  $("g-disc").addEventListener("change", e => { G.disc = e.target.value; G.sel.clear(); renderPicker(); });
  $("g-topics").addEventListener("click", e => { const b = e.target.closest(".pick"); if (!b) return; const a = b.dataset.a; G.sel.has(a) ? G.sel.delete(a) : G.sel.add(a); renderPicker(); });
  $("g-open-err").addEventListener("click", () => { cadernoTopics(G.disc).forEach(([a,b]) => { if (b.open) G.sel.add(a); }); renderPicker(); });
  $("g-clear").addEventListener("click", () => { G.sel.clear(); $("g-custom").value = ""; renderPicker(); });
  ["g-custom","g-qtd"].forEach(id => $(id).addEventListener("input", renderSummary));
  ["g-sqtd","g-stempo","g-ceqtd","g-cum"].forEach(id => $(id).addEventListener("change", renderSummary));
  $("g-form").addEventListener("submit", e => { e.preventDefault(); if (G.mode === "red") return; if (G.mode === "ce") startCE(); else if (G.mode === "soc") startSoc(); else startRun(); });

  function buildPrompt(r, slot, letra, bloco){
    const c = r.cfg, L = LETTERS.slice(0, c.alts), disc = slot.disc, assunto = slot.assunto, exato = assunto && !slot.inc;
    const lines = [];
    lines.push(`Você elabora questões de concurso público no estilo da banca ${c.banca}. Escreva UMA questão inédita de múltipla escolha, em português do Brasil, para o concurso ${c.conc}${c.cargo ? ` (cargo: ${c.cargo})` : ""}, disciplina ${disc}.`);
    lines.push(assunto ? (slot.inc ? `ASSUNTO: ${assunto}. É um dos assuntos que a banca ${c.banca} mais cobra nesta disciplina; escolha dentro dele o ponto mais típico de prova.` : `ASSUNTO EXATO: ${assunto}. A questão deve cobrar exatamente esse assunto, não temas vizinhos.`) : `Assunto: escolha um dos assuntos desta disciplina que a banca ${c.banca} mais cobra.`);
    if (c.mode === "sim") lines.push(`A questão faz parte de um simulado misto que imita a prova real: varie o assunto em relação às outras questões desta disciplina listadas abaixo.`);
    lines.push(`Nível: ${NIVEL[c.nivel]}.`);
    lines.push(`Estilo da banca ${c.banca}: ${estiloDe(c.banca)}`);
    lines.push(`Formato: exatamente ${c.alts} alternativas (${L.join(", ")}), só uma correta. A alternativa correta deve ser a letra ${letra}. Não use "todas as anteriores" nem "nenhuma das anteriores".`);
    if (disc === "Língua Portuguesa") lines.push(`Crie um texto-base ORIGINAL curto (de 6 a 14 linhas) e baseie a questão nele. Não reproduza textos de outros autores.`);
    if (disc === "Atualidades" && !/Estatuto/i.test(assunto || "")){   // 19/10/2026: fatos recentes só da coleção "atualidades" (pesquisados com fonte)
      const fx = atualTexto(6); slot.ctx = fx;
      lines.push(fx ? `${fx}\nFaça a questão sobre UM destes fatos, como a banca faz: um trecho curto de notícia, escrito por você, seguido de pergunta sobre um detalhe do fato. Use só o que está no resumo e nos detalhes; não acrescente data, número, nome ou lugar que não esteja ali.` : ATUAL_SEM);
    }
    if (c.useErr){
      const base = items.filter(i => i.disciplina===disc && (exato ? i.assunto===assunto : true) && i.regra && !errArq(i));
      let errs;
      if (exato) errs = base.sort((a,b) => (b.dominada?0:1)-(a.dominada?0:1) || (b.criado_em||"").localeCompare(a.criado_em||"")).slice(0, 4);
      else { const open = base.filter(i => !i.dominada); errs = shuffle((open.length ? open : base).slice()).slice(0, 2); }
      if (errs.length){
        lines.push(`\nErros do candidato ${exato ? "neste assunto" : "nesta disciplina"} (${exato ? "crie uma questão NOVA que teste a mesma armadilha por outro ângulo" : "se algum for do assunto pedido, teste a mesma armadilha por outro ângulo; senão, use só como retrato das armadilhas em que ele cai"}; não copie estes enunciados):`);
        errs.forEach(i => lines.push(`- ${i.assunto} | marcou ${i.marcada||"?"}, gabarito ${i.gabarito} | causa: ${(CAUSES[i.causa]||{label:i.causa}).label} | regra que ele precisa fixar: ${clip(i.regra,260)} | enunciado original: ${clip(i.enunciado,200)}`));
      }
    }
    const ex = shuffle(items.filter(i => (BANCA[i.concurso]||i.banca)===c.banca && i.disciplina===disc && hasAlts(i) && i.enunciado && !semContexto(i))).slice(0,2);
    if (ex.length){
      lines.push(`\nQuestões reais da banca que o candidato já resolveu (use só para imitar o estilo de enunciado e de distratores, não copie):`);
      ex.forEach((i,k) => { lines.push(`Exemplo ${k+1}: ${clip(i.enunciado,300)}`); LETTERS.forEach(l => { if (i.alternativas[l]) lines.push(`  ${l}) ${clip(i.alternativas[l],120)}`); }); });
    }
    const prev = r.qs.filter(q => q.disc === disc);
    if (prev.length){ lines.push(`\nNão repita nenhuma destas questões já geradas nesta sessão:`); prev.forEach(q => lines.push(`- ${q.assunto}: ${clip(q.enunciado,110)}`)); }
    if (bloco && bloco.includes("<<<")) lines.push(bloco);
    else {
      lines.push(`\nPrecisão: use apenas legislação, súmulas e doutrina reais e vigentes; nunca invente número de artigo, súmula ou prazo. Se houver divergência doutrinária ou jurisprudencial, cobre só o ponto pacífico. O gabarito tem de ser inequívoco.`);
      if (bloco) lines.push(bloco);
    }
    lines.push(COMENT_CURTO);
    lines.push(`\nResponda somente com um objeto JSON neste formato:\n{"assunto":"assunto cobrado","texto_base":"texto-base ou string vazia","enunciado":"enunciado com o comando","alternativas":{${L.map(l => `"${l}":"..."`).join(",")}},"gabarito":"${letra}","comentarios":{${L.map(l => `"${l}":"por que está certa ou errada"`).join(",")}},"regra":"a regra a fixar, em uma linha","fonte":"dispositivo exato (ex.: art. 302, III, do CPP)","trecho":"frase copiada do texto da lei que prova o gabarito","aviso":""}`);
    return lines.join("\n");
  }

  // 21/11/2026: preparo da base de uma vaga (usado por genOne e pelo lote)
  async function prepSlot(r, slot){
    // 21/10/2026: Direito e Legislação saem do texto literal da lei (mod_lei.js); a questão que não bate com o texto é descartada
    let prep = await prepararBase(r.cfg.conc, slot.disc, slot.assunto, null, r.usados ||= new Set());
    if (prep.modo === "fatos" && !atualTexto(1)) prep = await prepararBase(r.cfg.conc, slot.disc, "Estatuto da Pessoa com Deficiência (Lei 13.146/2015), arts. 1º a 13", null, r.usados);
    // 20/11/2026: no simulado o assunto é sorteado pela Central (não digitado): se ele não tem fonte conferida, troca por outro
    // assunto da mesma disciplina, em vez de parar o simulado com "Não achei esse assunto". Assunto digitado continua avisando.
    if (prep.modo === "falta" && r.cfg.mode === "sim"){
      const lista = (((CONC[r.cfg.conc] || {}).disc || {})[slot.disc] || []).filter(a => a !== slot.assunto).sort(() => Math.random() - 0.5);
      for (const a of lista.slice(0, 4).concat([null])){
        const p2 = await prepararBase(r.cfg.conc, slot.disc, a, null, r.usados);
        if (p2.modo !== "falta" && !(p2.modo === "fatos" && !atualTexto(1))){ prep = p2; if (p2.assunto || a) slot.assunto = p2.assunto || a; break; }
      }
    }
    if (prep.modo === "falta") throw {code:"sem_texto", motivo:prep.motivo};
    return prep;
  }
  const ruimDe = L => q => { const alts = q && q.alternativas; return !q || !q.enunciado || !alts || !L.every(l => alts[l] && String(alts[l]).trim()) || !L.includes(q.gabarito); };
  async function genOne(r, slot, signal){
    const L = LETTERS.slice(0, r.cfg.alts), letra = L[Math.floor(Math.random()*L.length)];
    const prep = await prepSlot(r, slot), ruim = ruimDe(L);
    // 22/10/2026: a questão é escrita no nível padrão (a conferência no texto e a revisão seguram o gabarito); o seletor "Revisão" vale para a revisão, como diz o rótulo
    const g = await gerarConferida(bloco => buildPrompt(r, slot, letra, bloco), prep, {modelTier:"default", cache:false, signal}, q => ruim(q) ? {erro:{code:"invalid_json"}} : null, {banca:r.cfg.banca, disc:slot.disc, tier:r.cfg.tier, textoFatos:() => slot.ctx || ""});
    return montarQ(r, slot, prep, g, L);
  }
  function montarQ(r, slot, prep, g, L){
    const q = g.q, base = g.base;
    const alts = q.alternativas;
    const com = q.comentarios || {};
    return {
      base, prova:g.prova, textoProva:g.textoProva, check:g.check, checks:g.checks, doutrina:g.doutrina, ctxLei: prep.modo === "lei" ? prep.base.texto : "",
      disc: slot.disc, banca: r.cfg.banca,
      assunto: String(q.assunto || slot.assunto || prep.assunto || slot.disc), pedido: slot.assunto, inc: !!slot.inc,
      texto_base: String(q.texto_base||""), enunciado: String(q.enunciado),
      alternativas: Object.fromEntries(L.map(l => [l, String(alts[l])])), gabarito: q.gabarito,
      comentarios: Object.fromEntries(L.map(l => [l, String(com[l]||"")])),
      regra: String(q.regra||""), fonte: base ? base.disp : String(q.fonte||""), aviso: "",
      picked: null, saved: false, treinoId: null, checking: false, time: 0, ctx: slot.ctx || ""
    };
  }

  // ---------- lote (21/11/2026, auditoria v118): até 5 questões da mesma disciplina numa chamada ----------
  // As instruções da banca, os exemplos e os erros do candidato vão uma vez só; cada questão leva a sua base conferida.
  // A conferência automática continua questão por questão; a revisão independente resolve as aprovadas juntas, do zero.
  const LOTE_MAX = 5;
  function buildPromptLote(r, itens, blocos){
    const c = r.cfg, L = LETTERS.slice(0, c.alts), discs = [...new Set(itens.map(it => it.slot.disc))], lines = [];
    lines.push(`Você elabora questões de concurso público no estilo da banca ${c.banca}. Escreva ${itens.length} questões inéditas de múltipla escolha, em português do Brasil, para o concurso ${c.conc}${c.cargo ? ` (cargo: ${c.cargo})` : ""}. Cada questão é independente e tem o seu próprio pedido abaixo (disciplina, assunto, letra correta e base); não repita assunto nem enunciado entre elas.`);
    if (c.mode === "sim") lines.push(`As questões fazem parte de um simulado misto que imita a prova real.`);
    lines.push(`Nível: ${NIVEL[c.nivel]}.`);
    lines.push(`Estilo da banca ${c.banca}: ${estiloDe(c.banca)}`);
    lines.push(`Formato de cada questão: exatamente ${c.alts} alternativas (${L.join(", ")}), só uma correta, na letra pedida para aquela questão. Não use "todas as anteriores" nem "nenhuma das anteriores".`);
    if (c.useErr){
      const open = items.filter(i => discs.includes(i.disciplina) && i.regra && !i.dominada && !errArq(i)), errs = shuffle(open.slice()).slice(0, 3);
      if (errs.length){
        lines.push(`\nErros do candidato (se algum for do assunto pedido numa questão, teste a mesma armadilha por outro ângulo; não copie):`);
        errs.forEach(i => lines.push(`- ${i.disciplina} · ${i.assunto} | causa: ${(CAUSES[i.causa]||{label:i.causa}).label} | regra: ${clip(i.regra,200)}`));
      }
    }
    const ex = shuffle(items.filter(i => (BANCA[i.concurso]||i.banca)===c.banca && discs.includes(i.disciplina) && hasAlts(i) && i.enunciado && !semContexto(i))).slice(0,1);
    if (ex.length){ lines.push(`\nQuestão real da banca (só para imitar o estilo, não copie): ${clip(ex[0].enunciado,300)}`); LETTERS.forEach(l => { if (ex[0].alternativas[l]) lines.push(`  ${l}) ${clip(ex[0].alternativas[l],120)}`); }); }
    const prev = r.qs.concat(Object.values(r.pre || {})).filter(q => q && discs.includes(q.disc));
    if (prev.length){ lines.push(`\nNão repita nenhuma destas questões já geradas nesta sessão:`); prev.forEach(q => lines.push(`- ${q.disc} · ${q.assunto}: ${clip(q.enunciado,110)}`)); }
    if (blocos.some(b => !(b && b.includes("<<<")))) lines.push(`\nPrecisão (nas questões sem base abaixo): use apenas legislação, súmulas e doutrina reais e vigentes; nunca invente número de artigo, súmula ou prazo. Cobre só o ponto pacífico. O gabarito tem de ser inequívoco.`);
    itens.forEach((it, k) => {
      const sl = it.slot;
      lines.push(`\n=== QUESTÃO ${k + 1} ===`);
      lines.push(`DISCIPLINA: ${sl.disc}.`);
      lines.push(sl.assunto ? (sl.inc ? `ASSUNTO: ${sl.assunto} (escolha dentro dele o ponto mais típico de prova).` : `ASSUNTO EXATO: ${sl.assunto}.`) : `Assunto: um dos que a banca ${c.banca} mais cobra nesta disciplina.`);
      lines.push(`A alternativa correta deve ser a letra ${it.letra}.`);
      if (sl.disc === "Língua Portuguesa") lines.push(`Crie um texto-base ORIGINAL curto (de 6 a 14 linhas) para esta questão. Não reproduza textos de outros autores.`);
      if (sl.disc === "Atualidades" && !/Estatuto/i.test(sl.assunto || "")){
        const fx = atualTexto(6); sl.ctx = fx;
        lines.push(fx ? `${fx}\nFaça a questão sobre UM destes fatos: um trecho curto de notícia, escrito por você, seguido de pergunta sobre um detalhe do fato. Use só o que está no resumo e nos detalhes.` : ATUAL_SEM);
      }
      if (blocos[k]) lines.push(blocos[k]);
    });
    lines.push(COMENT_CURTO);
    lines.push(`\nResponda somente com um objeto JSON: {"questoes":[ ... ${itens.length} objetos, na ordem das questões acima ... ]}, cada objeto neste formato:\n{"assunto":"assunto cobrado","texto_base":"texto-base ou string vazia","enunciado":"enunciado com o comando","alternativas":{${L.map(l => `"${l}":"..."`).join(",")}},"gabarito":"letra pedida","comentarios":{${L.map(l => `"${l}":"por que está certa ou errada"`).join(",")}},"regra":"a regra a fixar, em uma linha","fonte":"dispositivo exato (ex.: art. 302, III, do CPP)","trecho":"frase copiada do texto da lei que prova o gabarito","aviso":""}`);
    return lines.join("\n");
  }
  async function indepCheckLote(qs, banca, disc, tier, signal){
    const blocos = qs.map((q, k) => { const L = Object.keys(q.alternativas); return `=== QUESTÃO ${k + 1} (${q.disc || disc}) ===\n${q.texto_base ? "Texto-base:\n" + q.texto_base + "\n\n" : ""}${q.enunciado}\n${L.map(l => `${l}) ${q.alternativas[l]}`).join("\n")}${q.ctx ? "\n\nPara fatos recentes, considere verdadeiros apenas estes, pesquisados com fonte:\n" + q.ctx : ""}${baseCtx(q)}`; });
    const p = `Resolva de forma independente cada uma destas ${qs.length} questões de concurso (banca ${banca}). Não presuma que alguma alternativa está certa: verifique cada uma com base na legislação, na jurisprudência e na doutrina vigentes. Em Matemática e Raciocínio, refaça as contas e a lógica você mesmo, passo a passo. Em Português, julgue pela norma-padrão, sem aceitar o que for só uso coloquial. Julgue cada questão sozinha.\n\n${blocos.join("\n\n")}\n\nResponda somente com JSON: {"respostas":[{"n":1,"gabarito":"a letra da única alternativa correta, ou ANULAR se nenhuma ou mais de uma estiver correta","confianca":"alta, média ou baixa","justificativa":"até 3 frases, citando a base legal"}, ... uma por questão, na ordem]}`;
    const res = await sample.json(p, {modelTier:tier || "complex", cache:false, signal});
    const arr = res && Array.isArray(res.respostas) ? res.respostas : Array.isArray(res) ? res : [];
    return qs.map((q, k) => {
      const x = arr.find(y => +y.n === k + 1) || arr[k]; if (!x) return null;
      const g = String(x.gabarito || "").trim().toUpperCase().replace(/[^A-Z]/g, ""), L = Object.keys(q.alternativas);
      return {gabarito:L.includes(g) ? g : null, confianca:String(x.confianca || ""), justificativa:String(x.justificativa || "")};
    });
  }
  // gera as próximas vagas da mesma disciplina num lote; devolve a questão da vaga i (ou null: segue pelo caminho de uma por vez)
  async function genLote(r, i, signal){
    r.pre ||= {};
    const idxs = [i];
    for (let j = i + 1; j < r.plan.length && idxs.length < LOTE_MAX; j++){
      if (r.pre[j] || r.plan[j].rep) continue;
      const q = estTirar(r, r.plan[j]) || bancoTirar(r, r.plan[j]) || localTirar(r, r.plan[j]);
      if (q){ r.pre[j] = q; continue; }
      idxs.push(j);
    }
    if (idxs.length < 2) return null;
    const L = LETTERS.slice(0, r.cfg.alts), itens = [];
    for (const j of idxs){
      try { itens.push({j, slot:r.plan[j], prep:await prepSlot(r, r.plan[j]), letra:L[Math.floor(Math.random()*L.length)], ruim:ruimDe(L)}); }
      catch(e){ if (e && e.code === "cancelled") throw e; }
    }
    if (itens.length < 2) return null;
    let out;
    try {
      const tierLei = itens.every(it => it.prep.modo === "lei") && (r.cfg.tier || "complex") === "complex" ? "default" : r.cfg.tier;
      out = await gerarLote(itens, blocos => buildPromptLote(r, itens, blocos), {modelTier:"default", cache:false, signal},
        it => ({textoFatos:() => it.slot.ctx || ""}), qs => indepCheckLote(qs, r.cfg.banca, "", tierLei, signal));
    } catch(e){ if (e && e.code === "cancelled") throw e; return null; }
    if (run !== r) return null;
    let mine = null;
    itens.forEach((it, k) => { if (!out[k]) return; const q = montarQ(r, it.slot, it.prep, out[k], L); if (it.j === i) mine = q; else r.pre[it.j] = q; });
    return mine;
  }

  // ---------- estoque: questões conferidas que foram geradas e não chegaram a aparecer (22/10/2026) ----------
  // Ao trocar de treino ou fechar a página, as já geradas e não vistas vão para este aparelho e saem primeiro no próximo treino
  // do mesmo concurso, disciplina e assunto, sem nova chamada. Até 40; some em 14 dias.
  const EST_K = "cad-estoque";
  const estLer = () => { try { const a = JSON.parse(lsGet(EST_K) || "[]"); return Array.isArray(a) ? a.filter(x => x && x.q && x.dia >= addDays(today(), -14)) : []; } catch(e){ return []; } };
  function estGuardar(r){
    if (!r || !r.qs) return;
    // 21/11/2026: o lote guarda também as que gerou adiantado e não chegaram à tela (no simulado, só essas)
    const sim = r.cfg.mode === "sim";
    const sobra = (sim ? [] : r.qs.slice(r.idx + 1)).concat(Object.values(r.pre || {})).filter(q => q && !q.rep && !q.banco && !q.picked && !q.saved && q.check && !anulada(q));
    r.pre = {};
    if (!sobra.length) return;
    const a = estLer().concat(sobra.map(q => ({conc:r.cfg.conc, disc:q.disc, assunto:q.pedido || "", dia:today(), q:Object.assign({}, q, {picked:null, time:0, checking:false})}))).slice(-40);
    lsSet(EST_K, JSON.stringify(a));
    if (!sim) r.qs.length = Math.min(r.qs.length, r.idx + 1);
  }
  function estTirar(r, slot){
    const a = estLer(), prev = new Set(r.qs.map(q => q.enunciado));
    const i = a.findIndex(x => x.conc === r.cfg.conc && x.disc === slot.disc && (slot.inc || !slot.assunto ? true : x.assunto === slot.assunto) && !prev.has(x.q.enunciado));
    if (i < 0) return null;
    const q = a.splice(i, 1)[0].q; lsSet(EST_K, JSON.stringify(a));
    return q;
  }
  addEventListener("pagehide", () => { if (run && !run.finished) estGuardar(run); });
  // ---------- banco: questões prontas das fichas no simulado (04/11/2026) ----------
  // No simulado, a vaga de uma disciplina sai primeiro das questões-espelho das fichas (grupos PM, DIR, LP e LS) cuja ficha é
  // da mesma disciplina, que ele ainda não respondeu (Fichas → teste, est.qa) nem viu em outro simulado neste aparelho.
  // Não chama o modelo: nem para escrever nem para conferir (o botão "Conferir gabarito" continua lá, se ele quiser).
  const BANCO_K = "cad-banco-vistas", BANCO_G = new Set(["PM", "DIR", "LP", "LS", "TJ", "RLM", "MEU"]);   // MEU: questões com gabarito trazidas pela Entrada (mod_entrada.js); // LS: 26 questões de lei seca conferidas no texto (dev/gen_questoes_le.py)
  // fichas de outro grupo que servem a uma disciplina com outro nome (a TI e a LGPD da PC-PR no nível da PM SC; leis do edital da PM SC)
  const BANCO_EXTRA = {"Informática": new Set(["TI-4", "TI-7", "TI-9", "LEG-6", "TJ-6", "TJ-7", "TJ-8"]), "Noções de Informática": new Set(["TI-4", "TI-7", "TI-9", "TJ-6", "TJ-7", "TJ-8"]), "Legislação Especial": new Set(["PEN-7", "LEG-9"]), "Matemática": new Set(["RLM-2", "RLM-4", "RLMV-3", "EST-1", "EST-4"]), "Matemática e Raciocínio Lógico": new Set(["RLM-1", "RLM-2", "RLM-3", "RLM-4"]), "Raciocínio Lógico": new Set(["RLM-1", "RLM-3", "RLMV-1", "RLMV-2"]), "Conhecimentos Específicos": new Set(["PEN-1", "PEN-2", "PEN-4", "PEN-5", "PEN-7", "PP-1", "PP-2", "CF-1", "CF-2", "DH-1", "LEI-13022"])};
  const bancoVistas = () => { try { return new Set(JSON.parse(lsGet(BANCO_K) || "[]")); } catch(e){ return new Set(); } };
  // 22/12/2026: questão pronta do assunto pedido. Antes, quem escolhia "Interpretação" no modo sem IA podia receber crase.
  // "as" vem na própria questão (int, pv, sig, fig, sin, coe); sem ele, vale a ficha de que ela faz parte.
  const BANCO_ASS = [[/estruturas l[óo]gicas/i, ["est"], ["RLM-1", "RLMV-1"]], [/classes de palavras/i, ["cls", "coe", "vb", "sx"], ["LP-12", "LP-3"]], [/\bverbos?\b|conjuga[çc]|voz(?:es)? (?:verba|passiv|ativ)|(?:tempos?|modos?) verba/i, ["vb"], []], [/sintaxe|sint[áa]tic|termos? da ora/i, ["sx"], []], [/9\.099.*3º a 19/, ["j1"], []], [/9\.099.*60 a 83/, ["j2"], []], [/12\.153/, ["j3"], []], [/13\.146.*1º a 13/, ["pd1"], []], [/13\.146.*34 a 38/, ["pd2"], []], [/interpreta|compreens|infer[êe]nc/i, ["int", "pv"], ["LP-1"]], [/ponto de vista|opini[ãa]o|tese/i, ["pv"], ["LP-1"]], [/significa[çc]|vocabul/i, ["sig", "sin"], ["LP-4"]], [/figurado|figuras? de/i, ["fig"], []], [/sin[ôo]nim|ant[ôo]nim/i, ["sin"], []],
    [/coes[ãa]o|rela[çc][õo]es entre ideias|conjun|conect/i, ["coe"], ["LP-7", "LPV-3", "LP-5"]], [/crase/i, ["cra"], ["LPV-2"]], [/pontua|v[íi]rgula/i, ["pon"], ["LPV-1"]], [/concord/i, ["con"], ["LPV-4", "LP-10"]], [/reg[êe]ncia/i, ["reg"], ["LPV-5"]], [/coloca[çc][ãa]o pronominal/i, ["col"], []], [/verdade.*mentira|relacionament|arbitr/i, ["rel"], ["RLMV-2"]], [/estruturas l[óo]gicas|equival|nega[çc]/i, ["est"], ["RLM-1", "RLMV-1"]], [/argumenta.*diagram/i, ["arg", "dia"], ["RLMV-1"]], [/argumenta/i, ["arg"], ["RLMV-1"]], [/diagram/i, ["dia"], []], [/^sequ[êe]ncias/i, ["seq"], []], [/n[úu]meros reais|mmc/i, ["mn"], []], [/raz[ãa]o, propor.*situa/i, ["mp", "ms"], []], [/raz[ãa]o, propor/i, ["mp"], []], [/porcent|juros/i, ["mj"], ["RLM-4", "RLMV-3"]], [/^m[ée]dia/i, ["mm"], []], [/^equa[çc]/i, ["me"], []], [/tabelas, gr[áa]ficos e m[ée]d/i, ["mt", "mm"], []], [/tabelas e gr/i, ["mt"], []], [/geometria/i, ["mg"], []], [/^resolu[çc][ãa]o de situa/i, ["ms"], []],
    [/windows|pastas.*arquivos|explorador de arquivos/i, ["win"], []], [/excel.*gr[áa]fic|classifica[çc][ãa]o.*impress/i, ["x2"], []], [/word.*tabelas/i, ["w2"], []], [/excel|planilha|calc\b/i, ["xl"], []], [/\bword\b|editor(es)? de texto|writer/i, ["word"], []], [/teams/i, ["teams"], []], [/onedrive|nuvem/i, ["od"], []], [/correio|e-?mail|internet|navegador|busca|chrome|firefox|\bedge\b|google/i, ["net"], []],
    // 22/12/2026 (20ª rodada): Estatuto, Improbidade, garantias processuais e as regras internas do TJ-SP também têm questão pronta por assunto
    [/10\.261.*239/, ["e2"], []], [/10\.261.*86/, ["e1"], []], [/8\.429.*san[çc]/i, ["i2"], []], [/8\.429.*atos/i, ["i1"], []], [/^CF.*garantias processuais/i, ["c5g"], []],
    [/850\/2021/, [], ["TJ-2"]], [/963\/2025/, [], ["TJ-1"]], [/LC 1\.111/, [], ["TJ-4", "LEI-1111"]], [/^Regimento Interno/, [], ["TJ-6", "LEI-RI"]], [/Cap\. II, Se/, [], ["TJ-3"]], [/Cap\. III, Se[çc][õo]es VIII/, [], ["TJ-7"]], [/Cap\. III, Se[çc][õo]es I,/, [], ["TJ-5"]], [/Cap\. XI/, [], ["TJ-8"]]];
  const BANCO_ADM = new Map([["e1", "Direito Administrativo"], ["e2", "Direito Administrativo"], ["i1", "Direito Administrativo"], ["i2", "Direito Administrativo"], ["j1", "Direito Processual Civil"], ["j3", "Direito Processual Civil"], ["j2", "Direito Processual Penal"], ["pd1", "Atualidades"], ["pd2", "Atualidades"], ["seq", "Raciocínio Lógico"], ...["mn", "mp", "mj", "mm", "me", "mt", "mg", "ms"].map(k => [k, "Matemática"])]);
  const BANCO_INFO = new Set(["net", "win", "word", "xl", "teams", "od", "w2", "x2"]);
  const BANCO_AS = {pd1:"Estatuto da Pessoa com Deficiência (Lei 13.146/2015), arts. 1º a 13", pd2:"Estatuto da Pessoa com Deficiência (Lei 13.146/2015), arts. 34 a 38", j1:"Lei 9.099/1995, arts. 3º a 19 — Juizado Especial Cível", j2:"Lei 9.099/1995, arts. 60 a 83, 88 e 89 — Juizado Especial Criminal", j3:"Lei 12.153/2009 — Juizados Especiais da Fazenda Pública", int:"Interpretação: informações literais e inferências", pv:"Ponto de vista do autor", sig:"Significação contextual de palavras e expressões", fig:"Sentido próprio e figurado", sin:"Sinônimos e antônimos", vb:"Classes de palavras: verbos (tempos, modos, vozes e discurso)", sx:"Classes de palavras e termos da oração (que, se, sujeito, objeto)", coe:"Relações entre ideias e recursos de coesão", cls:"Classes de palavras: emprego e sentido (conjunções, preposições, pronomes, advérbios)", con:"Concordância verbal e nominal", cra:"Crase", pon:"Pontuação", reg:"Regência verbal e nominal", col:"Colocação pronominal", est:"Estruturas lógicas: proposições, conectivos, negação e equivalência", arg:"Lógica de argumentação", dia:"Diagramas lógicos", seq:"Sequências numéricas, de letras e figurais", mn:"Operações com números reais; MMC e MDC", mp:"Razão, proporção e regra de três simples e composta", mj:"Porcentagem e juros simples", mm:"Média aritmética simples e ponderada", me:"Equações do 1º e do 2º grau; sistemas do 1º grau", mt:"Tabelas e gráficos", mg:"Sistemas de medidas; geometria (perímetro, área, volume, ângulo, Pitágoras)", ms:"Resolução de situações-problema", rel:"Relações arbitrárias: associação e ordenação de pessoas, lugares e eventos", net:"Correio eletrônico e internet (URL, links, busca e impressão)", win:"Windows 10 ou superior: pastas, arquivos, atalhos, área de transferência", xl:"Excel: células, fórmulas e funções", word:"Word: formatação, parágrafos, colunas, marcadores e numeração", w2:"Word: tabelas, quebras, numeração de páginas, legendas, índices, campos e caixas de texto", x2:"Excel: gráficos, classificação, impressão, dados externos e macros", teams:"Teams: chats, chamadas, grupos, reuniões e gravação", od:"OneDrive: armazenamento e compartilhamento",
    e1:"Lei 10.261/1968 (Estatuto dos Funcionários Públicos Civis de SP), arts. 1º a 86", e2:"Lei 10.261/1968, arts. 171 a 175 e 239 a 323", i1:"Lei 8.429/1992 (Improbidade) — atos de improbidade", i2:"Lei 8.429/1992 (Improbidade) — sanções, processo e prescrição", c5g:"CF, art. 5º — garantias processuais e remédios constitucionais"};
  // ficha de regra interna → o nome do assunto no edital (é o que vai para o Caderno)
  const BANCO_FI = f => { const x = BANCO_ASS.find(b => !b[1].length && /^TJ-/.test(b[2][0] || "") && b[2].includes(f)); if (!x) return ""; const y = incDe("TJ-SP Escrevente", "Legislação Interna do TJSP").find(([a]) => x[0].test(a)); return y ? y[0] : ""; };
  // Direito: "CF, arts. 12 e 13 — nacionalidade" → só questão cujo artigo está nessa faixa
  const bancoDoAssunto = a => { const m = BANCO_ASS.find(x => x[0].test(a || "")), F = !m && faixaAss(a); return F && F.length ? q => { if (q.as === "c5g") return false; const ns = artsDaQ(q); return ns.length > 0 && ns.every(n => F.some(([x, y]) => n >= x && n <= y)); } : m ? q => q.as ? m[1].includes(q.as) : m[2].includes(q.fi) : null; };
  // 22/12/2026: questão pronta de Direito só entra no treino do TJ-SP se o artigo estiver no recorte do edital. Antes, o simulado podia
  // trazer inquérito, flagrante ou crimes hediondos, que são de outra prova.
  const _faixas = new Map();
  function editalFaixas(conc, disc){
    const k = conc + "|" + disc; if (_faixas.has(k)) return _faixas.get(k);
    const l = incDe(conc, disc).flatMap(([a]) => faixaAss(a)); _faixas.set(k, l); return l;
  }
  function faixaAss(a){
    const l = []; if (!/^(CP|CPP|CPC|CF), arts?\./.test(a || "")) return l; const t = a.split(" — ")[0].replace(/\./g, "");
    for (const m of t.matchAll(/(\d+)[ºo]?(-[A-Z])?(?: a (\d+))?/g)) l.push([+m[1], +(m[3] || m[1])]);
    return l;
  }
  function artsDaQ(q){ const arts = t => [...String(t || "").matchAll(/\b[Aa]rts?\. ?(\d[\d.]*)/g)].map(m => +m[1].replace(/\./g, "")); return arts(q.e).length ? arts(q.e) : arts(q.c).slice(0, 1); }
  // questão tirada do texto de um código → o assunto do edital em que o artigo está (é o nome que vai para o Caderno se ele errar)
  function assDaLei(q, conc, disc){ if (!/^LEI-(CF|CP|CPP|CPC)$/.test(q.fi || "")) return ""; const ns = artsDaQ(q); if (!ns.length) return ""; const x = incDe(conc, disc).find(([a]) => { const F = faixaAss(a); return F.length && ns.every(n => F.some(([i, j]) => n >= i && n <= j)); }); return x ? x[0] : ""; }
  // Matemática e Lógica do TJ-SP: contagem, juros compostos e desvio padrão são de outras provas
  const FORA_MAT = /desvio padr|dispers[ãa]o|juros compost|anagrama|algarismos distintos|equipes diferentes|comiss[õo]es|a vari[áa]vel|por 100 mil/i;
  function noEdital(q, disc, conc, titulo){
    if (conc === "TJ-SP Escrevente" && /Inform/i.test(disc) && q.g !== "MEU") return BANCO_INFO.has(q.as) && !/para Mac\b/.test(q.e);   // redes, firewall e nuvem IaaS/PaaS não caem no TJ-SP
    if (conc === "TJ-SP Escrevente" && /Matem|Racioc/i.test(disc) && q.g !== "MEU") return !FORA_MAT.test(q.e) && !FORA_MAT.test(q.c);
    if (conc !== "TJ-SP Escrevente" || !/^Direito (Penal|Processual Penal|Processual Civil|Constitucional|Administrativo)$/.test(disc) || q.g === "MEU") return true;
    if (BANCO_ADM.has(q.as)) return BANCO_ADM.get(q.as) === disc;
    if (/Lei \d/.test(String(titulo || "").replace(/\([^)]*\)/g, ""))) return false;
    const F = editalFaixas(conc, disc), ns = artsDaQ(q);
    return ns.length > 0 && ns.every(n => F.some(([a, b]) => n >= a && n <= b));
  }
  const bancoServe = (q, disc, fdisc) => BANCO_ADM.has(q.as) ? BANCO_ADM.get(q.as) === disc : (BANCO_G.has(q.g) && fdisc(q.fi) === disc) || !!(BANCO_EXTRA[disc] && BANCO_EXTRA[disc].has(q.fi)) || (BANCO_INFO.has(q.as) && /Inform/i.test(disc || ""));   // a questão é desta disciplina
  function bancoTirar(r, slot, livre, soAssunto){
    if (!slot || typeof FD === "undefined" || !FD) return null;
    const doBloco = r.cfg.mode === "assunto" && (r.cfg.fx || []).length;
    if (!livre && !doBloco && (!r.cfg.banco || r.cfg.mode !== "sim" || (slot.assunto && !slot.inc))) return null;
    const vistas = livre === "repete" ? new Set() : bancoVistas(), qs0 = r.qs || [], usadas = qs0.map(q => q.banco).filter(Boolean), L = LETTERS.slice(0, r.cfg.alts);
    const fdisc = id => { const f = FD.fichas.find(x => x.id === id); return f ? f.d : ""; };
    const fx = doBloco ? new Set(r.cfg.fx) : null, serve = q => fx ? fx.has(q.fi) : bancoServe(q, slot.disc, fdisc);
    let pool = FD.questoes.filter(q => !q.arq && q.a.length === L.length && serve(q) && noEdital(q, slot.disc, r.cfg.conc, (FD.fichas.find(x => x.id === q.fi) || {}).t) && !vistas.has(q.id) && !usadas.includes(q.id) && (livre === "repete" || !(est.qa && est.qa[q.id])));
    const doAss = !doBloco && slot.assunto && (!slot.inc || soAssunto) ? bancoDoAssunto(slot.assunto) : null;
    if (doAss){ const p = pool.filter(doAss); if (p.length || soAssunto || (r.cfg.loc && !semIa())) pool = p; }
    else if (r.cfg.loc && !semIa() && slot.assunto) return null;
    if (r.soMira){ const M = miraMapa(), ja = miraJa(r); pool = pool.filter(q => M.has(q.id) && !ja.has(M.get(q.id)[0])); }
    if (r.filtro) pool = pool.filter(r.filtro); if (!pool.length) return null;
    // questões do mesmo texto saem em sequência (até 3), como na prova: lê uma vez, responde várias
    const fim = qs0[qs0.length - 1], mesmo = fim && fim.tx && qs0.slice(-3).filter(q => q.tx === fim.tx).length < 3 ? pool.filter(q => q.tx === fim.tx) : [];
    const lista = mesmo.length ? mesmo : pool, q = bancoEscolhe(lista, r), mt = q.tx ? /^(Leia o texto[^\n]*)\n\n([\s\S]+)\n\n([^\n]+)$/.exec(q.e) : null, f = FD.fichas.find(x => x.id === q.fi) || {};
    vistas.add(q.id); lsSet(BANCO_K, JSON.stringify([...vistas].slice(-600)));
    return {base:null, prova:"", textoProva:"", check:null, checks:null, doutrina:false, ctxLei:"", banco:q.id, fichaBanco:q.fi, tx:q.tx || "", mira:miVale(r) && miraMapa().get(q.id) || null,
      disc:slot.disc, banca:r.cfg.banca, assunto:q.as && BANCO_AS[q.as] || (r.cfg.conc === "TJ-SP Escrevente" && BANCO_FI(q.fi)) || assDaLei(q, r.cfg.conc, slot.disc) || (doAss && doAss(q) && !slot.inc && slot.assunto) || String(f.t || slot.disc).replace(/\s*\((?:o que cai|lei seca)[^)]*\)\s*$/i, ""), pedido:doBloco || (doAss && doAss(q) && !slot.inc) ? String(slot.assunto || "") : "", inc:!doBloco && !(doAss && doAss(q) && !slot.inc),
      texto_base:mt ? mt[2] : "", enunciado:mt ? mt[3] : q.e, alternativas:Object.fromEntries(L.map((l, i) => [l, String(q.a[i])])), gabarito:q.gab,
      comentarios:Object.fromEntries(L.map(l => [l, String((q.p || {})[l] || "")])), regra:String(q.c || ""), fonte:`Questão pronta da Central (ficha ${q.fi})`, aviso:"",
      picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  if (window.__SEED) window.__mx = {mistasPlano, estudados, run:() => run, inc:INCID_TJ, perf, peso:certeiroPeso};   // só no teste
  if (window.__SEED) window.__bcoFora = () => { const T = "TJ-SP Escrevente", as = Object.keys(EDITAL[T]).flatMap(d => incDe(T, d).map(([a]) => bancoDoAssunto(a))).filter(Boolean); return FD.questoes.filter(q => !q.arq && q.a.length === 5 && !/^ls-dp|^vj-j/.test(q.id) && !as.some(f => f(q))).map(q => [q.id, q.fi, q.as || ""]); };
  if (window.__SEED) window.__bco = async (disc, assunto, n) => { await fdLoad(); const r = {cfg:{conc:"TJ-SP Escrevente", mode:"assunto", alts:5, banca:"VUNESP"}, qs:[]}; for (let i = 0; i < n; i++){ const q = bancoTirar(r, {disc, assunto}, true, true); if (q) r.qs.push(q); } return r.qs.map(q => ({id:q.banco, assunto:q.assunto, as:(FD.questoes.find(x => x.id === q.banco) || {}).as || ""})); };   // só no teste
  // 22/12/2026 (Central 5, 7ª rodada): Treino certeiro. Um toque monta 10 questões: a disciplina entra pelos pontos em risco na prova
  // (peso × chance de erro medida, no máximo 3 por disciplina) e o assunto, pela incidência na banca × os seus erros ainda abertos.
  // 22/12/2026 (13ª rodada): o assunto do erro (nome do QC, do NotebookLM ou digitado) → o assunto do edital. O primeiro par que bate decide; sem par, vale a coincidência de palavras.
  const ERRO_ASS = {
    "Língua Portuguesa":[[/crase/i, /^crase/i], [/coloca[çc][ãa]o pronominal|pr[óo]clise|[êe]nclise|pronomes? (pessoa\w+ )?obl[íi]qu/i, /^coloca/i], [/reg[êe]ncia/i, /^reg[êe]ncia/i], [/concord[âa]ncia/i, /^concord/i], [/v[íi]rgula|pontua/i, /^pontua/i], [/coes[ãa]o|conectiv|rela[çc][õo]es entre/i, /coes[ãa]o/i], [/figurado|denota|conota|met[áa]for/i, /figurado/i], [/sin[ôo]nim|ant[ôo]nim/i, /^sin[ôo]nim/i], [/posicionamento|ponto de vista|opini[ãa]o do autor/i, /ponto de vista/i],
      [/significa[çc]|vocabul[áa]rio|sentido de/i, /^significa/i], [/interpreta|compreens|infer[êe]ncia|ideia central/i, /^interpreta/i], [/morfo|pronome|adv[ée]rbi|preposi|conjun|verb|classe|palavra/i, /^classes/i]],
    "Direito Constitucional":[[/rem[ée]dio|garantias? processua|habeas|mandado de/i, /garantias processuais/i], [/nacionalidade/i, /nacionalidade/i], [/direitos sociais/i, /direitos sociais/i], [/servidor/i, /servidores/i], [/administra[çc][ãa]o p[úu]blica/i, /administra[çc][ãa]o p/i], [/direitos individuais|fundamenta|art\. ?5|aplicabilidade/i, /individuais/i], [/judici[áa]rio/i, /judici/i]],
    "Direito Administrativo":[[/10\.?261.*(proibi|penalidade|suspens|pad\b|sindic|processo|dever|responsab)/i, /10\.261.*239/i], [/10\.?261/i, /10\.261.*86/i], [/improbidade.*(san[çc]|processo|prescri|indisponib)/i, /improbidade.*san/i], [/improbidade/i, /improbidade.*atos/i]],
    "Matemática":[[/porcent|percentua|juros/i, /porcent/i], [/geometr|[áa]rea|volume|per[íi]metro|pit[áa]g/i, /geometr/i], [/m[ée]dia/i, /m[ée]dia/i], [/raz[ãa]o|propor|regra de tr/i, /raz[ãa]o/i], [/equa[çc]|sistema/i, /equa/i], [/tabela|gr[áa]fico/i, /tabela/i], [/fra[çc]|decima|mmc|mdc|aritm|n[úu]meros/i, /n[úu]meros reais/i]],
    "Informática":[[/planilha|excel|calc\b/i, /excel: c/i], [/teams/i, /teams/i], [/nuvem|drive/i, /onedrive/i], [/windows|pastas/i, /windows/i], [/\bword\b|writer|texto/i, /word: form/i], [/correio|e-?mail|internet|chrome|navegador|busca|browser/i, /correio/i]],
    "Raciocínio Lógico":[[/verdades? e mentira|relacionament|associa|mesa|ordena/i, /arbitr/i], [/contrapositiva|equival|nega[çc]|morgan|proposi/i, /^estruturas/i], [/sequ[êe]nc/i, /^sequ/i], [/argumenta/i, /argumenta/i], [/diagrama|quantific/i, /^diagramas/i]]
  };
  const erroAss = (disc, as, inc) => { const p = (ERRO_ASS[disc] || []).find(([re]) => re.test(as)), a = p && inc.find(([a]) => p[1].test(a)); return a ? a[0] : ""; };
  function certeiroPeso(disc){
    const inc = incDe(alvo(), disc), cont = {}, soltos = [];
    items.filter(i => !errArq(i) && !i.dominada && discNoAlvo(i.concurso, i.disciplina, i.assunto) === disc).forEach(i => { const a = erroAss(disc, i.assunto || "", inc); if (a) cont[a] = (cont[a] || 0) + 1; else soltos.push(new Set(toks(i.assunto || ""))); });
    return inc.map(([a, p]) => { const t = new Set(toks(a)); const e = (cont[a] || 0) + soltos.filter(x => { let n = 0; x.forEach(w => { if (t.has(w)) n++; }); return n && n >= Math.min(2, x.size); }).length; return {a, e, w:(p || 3) * (1 + Math.min(4, e) * 0.5)}; });
  }
  function certeiroDist(n){
    const ps = perf().filter(x => x.d !== "Atualidades" && x.risco > 0 && ((CONC[alvo()] || {}).disc || {})[x.d]), c = ps.map(x => ({d:x.d, v:0, r:x.risco}));
    for (let k = 0; k < n && c.length; k++){ const l = c.filter(x => x.v < Math.max(3, Math.ceil(n / c.length))); if (!l.length) break; l.sort((a, b) => b.r / (b.v + 1) - a.r / (a.v + 1))[0].v++; }
    return c.filter(x => x.v).sort((a, b) => b.v - a.v || b.r - a.r);
  }
  const certeiroPlano = n => intercala(certeiroDist(n).map(x => ({d:x.d, k:x.v, bag:certeiroPeso(x.d)})), n);
  // 01/01/2027 (v714): Misturadas de verdade. As questões vinham agrupadas por matéria, escritas uma a uma pela IA, e Atualidades podia entrar.
  // Agora: só o que ele já estudou, uma matéria depois da outra, o assunto pelo que cai × os erros abertos, e tudo sai da própria página.
  function mistasPlano(conc, n){
    const est = estudados(conc); Object.keys(est).forEach(d => { if (DISC_FORA_ESTUDO.has(d)) delete est[d]; });
    const dc = makeDistCum(conc, n, est); if (!dc) return null;
    return intercala(dc.map(x => { const inc = incDe(conc, x.d), pe = conc === alvo() ? certeiroPeso(x.d) : [], bag = new Map();
      est[x.d].forEach(a => { const e = inc.some(([y]) => y === a) ? a : erroAss(x.d, a, inc) || a; if (!bag.has(e)) bag.set(e, {a:e, w:(pe.find(p => p.a === e) || {w:3}).w, ok:inc.some(([y]) => y === e) || !!bancoDoAssunto(e)}); });
      const l = [...bag.values()], bons = l.filter(b => b.ok); return {d:x.d, k:x.k, bag:bons.length ? bons : l}; }), n);
  }
  function intercala(fila, n){
    const out = [];
    while (out.length < n){   // nunca a mesma disciplina duas vezes seguidas, enquanto houver outra
      const ult = out.length ? out[out.length - 1].disc : "", x = fila.filter(f => f.k > 0).sort((a, b) => (a.d === ult) - (b.d === ult) || b.k - a.k || Math.random() - 0.5)[0]; if (!x) break; x.k--;
      let a = ""; if (x.bag.length){ let v = Math.random() * x.bag.reduce((t, b) => t + b.w, 0), i = 0; while (i < x.bag.length - 1 && (v -= x.bag[i].w) > 0) i++; a = x.bag[i].a; if (x.bag.length > 1) x.bag.splice(i, 1); }
      out.push({disc:x.d, assunto:a, inc:false});
    }
    return out;
  }
  function startRun(same){
    G.abre = false;
    if (run && run.ctl) run.ctl.abort();
    if (run && !run.finished) estGuardar(run);
    let cfg, plan, assuntos = [];
    if (same && run) cfg = run.cfg;
    else {
      const base = {conc:G.conc, banca:CONC[G.conc].banca, cargo:CONC[G.conc].cargo, alts:CONC[G.conc].alts, nivel:$("g-nivel").value, tier:$("g-tier").value, useErr:$("g-use-err").checked};
      cfg = G.mode === "sim"
        ? Object.assign(base, {mode:"sim", disc:"Simulado", n:+$("g-sqtd").value, tempo:+$("g-stempo").value, cum:$("g-cum").checked, banco:!!($("g-banco") && $("g-banco").checked)})
        : Object.assign(base, {mode:"assunto", disc:G.disc, n:+$("g-qtd").value});
      // 04/11/2026: veio de um bloco do plano e nada mudou no formulário: as questões prontas das fichas do bloco saem primeiro
      if (G.prazos){ G.prazos = false; cfg = Object.assign(cfg, {mode:"assunto", prazos:true, disc:"Prazos da lei seca", n:10}); }
      if (G.rel){ cfg = Object.assign(cfg, {mode:"assunto", rel:G.rel, disc:{pt:"Português relâmpago", rl:"Lógica relâmpago", if:"Informática relâmpago", mt:"Matemática relâmpago", ms:"Treino certeiro", nv:"Teste de nível"}[G.rel], n:10}); if (G.rel === "nv") Object.assign(cfg, {nvD:G.nvD || "", nvT:!!G.nvT, n:NV_N}); G.rel = null; }
      if (G.loc){ G.loc = false; if (cfg.mode === "assunto") cfg.loc = true; }   // 22/12 (13ª rodada): "Onde você mais erra": questão da página na hora; a IA só entra se faltar
      if (cfg.mode === "assunto" && !cfg.prazos && G.fx && G.fx.k === G.conc + "|" + G.disc + "|" + [...G.sel].join(",") && !$("g-custom").value.trim()) cfg.fx = G.fx.fx;
    }
    if (cfg.mode === "sim"){
      const est = cfg.cum ? estudados(cfg.conc) : null, dc = est ? makeDistCum(cfg.conc, cfg.n, est) : null;
      const dist = G.ens || cfg.ens ? makeDist(cfg.conc, cfg.n) : dc ? (!same && G.simEst ? G.simDist : dc) : (same || !G.simDist) ? makeDist(cfg.conc, cfg.n) : G.simDist;
      plan = dist.flatMap(r => {
        if (dc && est[r.d]){ const pool = shuffle(est[r.d].slice()); return Array.from({length:r.k}, (_, i) => ({disc:r.d, assunto:pool[i % pool.length], inc:false})); }
        const sx = sorteador(cfg.conc, r.d); return Array.from({length:r.k}, () => { const a = sx(); return {disc:r.d, assunto:a, inc:!!a}; }); });
    } else {
      assuntos = same && run ? run.assuntos : chosenAssuntos();
      const pool = shuffle(assuntos.slice()), sx = sorteador(cfg.conc, cfg.disc);
      plan = Array.from({length:cfg.n}, (_,i) => { if (pool.length) return {disc:cfg.disc, assunto:pool[i % pool.length]}; const a = sx(); return {disc:cfg.disc, assunto:a, inc:!!a}; });
    }
    if (G.mix){ G.mix = false; if (cfg.mode === "sim" && cfg.cum && !G.ens) cfg.mix = true; }
    if (cfg.mix){ const mp = mistasPlano(cfg.conc, cfg.n); if (mp && mp.length) plan = mp; }
    if (cfg.mode === "sim" && G.ens){ cfg.ens = true; G.ens = false; }
    if (cfg.ens){ const mn = ensMin(cfg.conc); cfg.tempo = mn / cfg.n; plan = ensOrdem(plan, cfg.conc); }
    if (cfg.prazos){ const ds = Object.keys((CONC[cfg.conc] || {}).disc || {}).filter(d => DISC_LEGAL.test(d)).sort(() => Math.random() - 0.5);
      plan = Array.from({length:cfg.n}, (_, i) => { const d = ds[i % ds.length], a = sorteador(cfg.conc, d)(); return {disc:d, assunto:a, inc:!!a}; }); assuntos = []; }
    let nvm = null; if (cfg.rel === "nv"){ nvm = nvMonta(cfg); plan = nvm.plan; assuntos = []; }   // v719: mod_nivel.js
    else if (cfg.rel === "ms"){ plan = certeiroPlano(cfg.n); assuntos = []; }
    else if (cfg.rel){ const rx = {pt:/Portugu/i, rl:/Racioc/i, if:/Inform/i, mt:/Matem/i}[cfg.rel], d = Object.keys((CONC[cfg.conc] || {}).disc || {}).find(x => rx.test(x)) || cfg.disc;
      plan = Array.from({length:cfg.n}, () => ({disc:d, assunto:"", inc:false})); assuntos = []; }
    run = {cfg, assuntos, plan, qs:[], idx:0, gen:false, ctl:null, err:null, elapsed:0, finished:false, confirmEnd:false}; if (nvm) run.nv = nvm.nv;
    if (typeof altFechar === "function") altFechar();
    renderPlay();
    if ((cfg.banco || cfg.fx) && typeof fdLoad === "function") fdLoad().then(pump, pump); else pump();
    // 09/12/2026 (Questão 2.0): sem animação; a rolagem suave terminava fora do lugar quando a tela mudava no meio dela (questão cortada embaixo)
    if (matchMedia("(max-width:900px)").matches) $("gen-play").scrollIntoView({block:"start"});
  }
  const tirarQ = async (r, slot, i, si) => (r.cfg.prazos ? await prazoTirar(r, slot) : null) || (r.cfg.rel ? await relTirar(r, slot, i) : null) || await ebTirar(r, slot) || estTirar(r, slot) || (r.cfg.loc && !si ? await semIaTirar(r, slot).catch(e => { if (e && e.code === "cancelled") throw e; return null; }) : null) || (si ? await semIaTirar(r, slot) : bancoTirar(r, slot) || localTirar(r, slot) || (i > 0 && await genLote(r, i, r.ctl.signal)) || await genOne(r, slot, r.ctl.signal));   // v710: também usado para trocar a questão avisada
  async function pump(){
    const r = run;
    if (!r || r.gen || r.err || r.finished || r.qs.length >= r.plan.length || r.qs.length > r.idx + (r.cfg.mode === "sim" ? 2 : 1)) return;
    const si = semIa() || !!r.cfg.prazos || !!r.cfg.rel || !!r.cfg.cum;   // v714: só do que já estudou sai do banco e dos geradores da página
    if (!sample && !si){ r.err = {code: sampleChecked ? "sampling_disabled" : "loading"}; renderPlay(); return; }
    r.gen = true; r.ctl = new AbortController(); renderHead();
    try {
      const i = r.qs.length, slot = r.plan[i], pre = slot.rep || r.pre && r.pre[i];
      if (pre && !slot.rep) delete r.pre[i];
      // 21/11/2026: depois da 1ª questão (que sai sozinha, para começar logo), as vagas sem questão pronta saem em lote
      // 09/12/2026 (Modo sem IA): banco de questões prontas e lei seca literal; nada é escrito por modelo
      const q = pre || await tirarQ(r, slot, i, si);
      if (run === r && !r.finished){ r.qs.push(q); if (!q.banco && !q.semIa && !q.rep && !semIa()) checkGabarito(q, true); }
    }
    catch(e){ if (run===r && !r.finished && e && e.code !== "cancelled" && !(!si && semIa() && !r.semIaAuto && (r.semIaAuto = true))) r.err = e; }   // o limite estourou agora: segue sem IA, sem parar o treino
    if (run !== r) return;
    r.gen = false; r.ctl = null;
    if (r.finished || !r.qs[r.idx] || r.qs.length - 1 === r.idx || r.err) renderPlay(); else { renderHead(); renderNav(); }
    pump();
  }

  // ---------- cabeçalho, cronômetro e navegação ----------
  function renderHead(){
    const r = run, el = $("g-progress");
    $("g-stop").hidden = !(r && r.gen && !r.finished && r.cfg.mode !== "sim");
    if (!r){ el.textContent = ""; return; }
    const total = r.plan.length, sim = r.cfg.mode === "sim";
    if (r.idx >= total){ el.textContent = r.cfg.mix ? "Misturadas corrigidas" : sim ? "Simulado corrigido" : r.nv ? "Teste de nível" : "Treino concluído"; return; }
    if (r.nv){ el.textContent = `Teste de nível · ${r.idx + 1} de até ${NV_N}`; return; }
    const base = r.plan.filter(s => !s.rep).length; let t = r.idx >= base ? `Repescagem ${r.idx - base + 1} de ${total - base}` : `${r.cfg.mix ? "Misturadas · " : sim ? "Simulado · " : ""}Questão ${r.idx+1} de ${base}`;
    if (r.gen && r.qs.length > r.idx) t += ` · preparando a ${r.qs.length+1}ª`;
    el.innerHTML = esc(t) + (sim && !r.finished ? ` · <span class="clock${!r.cfg.mix && r.elapsed > budget(r) ? " over" : ""}" id="g-clock">${relogio(r)}</span>` : "");
  }
  function renderNav(){
    const r = run, nav = $("g-nav");
    if (!r || r.cfg.mode !== "sim" || !r.plan.length){ nav.hidden = true; nav.innerHTML = ""; return; }
    nav.hidden = false;
    nav.innerHTML = r.plan.map((s,i) => {
      const q = r.qs[i]; let cls = "", st = "ainda não gerada";
      if (q){
        if (r.finished){ if (anulada(q)){ cls = "nul"; st = "anulada"; } else if (!q.picked){ st = "em branco"; } else if (q.picked === q.gabarito){ cls = "ok"; st = "acertou"; } else { cls = "no"; st = "errou"; } }
        else if (q.picked){ cls = "ans"; st = "respondida"; } else st = "sem resposta";
      }
      if (i === r.idx) cls += " cur";
      return `<button type="button" class="${cls.trim()}" data-gjump="${i}" ${q ? "" : "disabled"} title="${esc(s.disc)}" aria-label="Questão ${i+1}, ${esc(s.disc)}, ${st}">${i+1}</button>`;
    }).join("");
  }
  setInterval(() => {
    const r = run;
    if (!r || r.cfg.mode !== "sim" || r.finished || r.idx >= r.plan.length || !r.qs[r.idx]) return;
    if ($("view-gerador").hidden || document.hidden) return;
    r.elapsed++; r.qs[r.idx].time++;
    const c = $("g-clock");
    if (c){ c.textContent = relogio(r); c.classList.toggle("over", !r.cfg.mix && r.elapsed > budget(r)); }
  }, 1000);

  function saveDraft(){
    const sb = $("g-savebox");
    if (!sb || !run) return;
    const q = run.qs[+sb.dataset.qi];
    if (q){ q.draftRegra = $("g-regra").value; q.draftCausa = $("g-causa").value; }
  }

  let playKey = "", playResp = "";
  function renderPlay(){
    renderPlay0();
    const r = run, q = r && r.qs[r.idx], el = $("g-play");
    const k = r ? `${r.cfg.mode}|${r.plan.length}|${r.idx}|${q ? 1 : 0}|${r.idx >= r.plan.length ? "fim" : ""}` : "m|" + G.mode, pr = q ? String(q.picked || "") : "";
    if (k !== playKey){ playKey = k; playResp = pr; anima(el, "q-entra"); return; }
    if (pr !== playResp){ playResp = pr; if (pr) anima(el, "resp-anima", 650); }
  }
  function renderPlay0(){
    saveDraft();
    const box = $("g-play"), r = run;
    if (G.mode === "red"){ redRender(); return; }
    if (typeof altAtivo === "function" && altAtivo()){ altRender(); return; }
    renderHead(); renderNav();
    if (!r){
      box.innerHTML = G.mode === "ce" ? `<div class="empty"><strong>Bate-pronto</strong>Escolha a disciplina e toque em Gerar. Saem afirmações curtas de Certo ou Errado sobre o que a banca mais cobra, com a regra e a base legal de cada uma. O que você errar vai para o caderno com um toque.</div>`
        : G.mode === "soc" ? `<div class="empty"><strong>Travou num assunto?</strong>Escreva o assunto ao lado e toque em Explicar. Vem primeiro uma analogia simples, depois a linguagem técnica que a prova usa, as pegadinhas da banca e uma questão aplicada.</div>`
        : G.mode === "sim"
        ? `<div class="empty"><strong>Monte o simulado</strong>Escolha o número de questões e o tempo por questão, e toque em Começar simulado. As questões saem na proporção da prova, uma de cada vez; o cronômetro só corre enquanto há questão na tela.</div>`
        : trRende() || `<div class="empty"><strong>Escolha os assuntos</strong>Marque um ou mais assuntos, ou escreva o assunto exato, e toque em Gerar questões. Cada questão sai no formato da banca do concurso escolhido e, se você errar, vai para o caderno com um toque.</div>`;
      return;
    }
    const total = r.plan.length, sim = r.cfg.mode === "sim";
    if (r.idx >= total){ renderResult(); return; }
    const q = r.qs[r.idx], slot = r.plan[r.idx];
    const simNav = () => {
      if (!sim || r.finished) return "";
      let s = `<div class="row g-acts">`;
      if (r.idx > 0) s += `<button class="btn" type="button" data-gprev>Anterior</button>`;
      if (q && r.idx + 1 < total) s += `<button class="btn primary" type="button" data-gnext>Próxima</button>`;
      s += `<button class="btn ${q && r.idx + 1 >= total ? "primary" : "ghost"}" type="button" data-gend>Encerrar e corrigir</button></div>`;
      if (r.confirmEnd){
        const falta = total - r.qs.filter(x => x.picked).length;
        s += `<div class="box"><b>Faltam ${falta} quest${falta>1?"ões":"ão"} sem resposta</b><span class="hint">As que não foram respondidas contam como em branco, e as que ainda não foram geradas saem do simulado.</span><div class="row"><button class="btn primary" type="button" data-gendok>Encerrar mesmo assim</button><button class="btn ghost" type="button" data-gendno>Continuar o simulado</button></div></div>`;
      }
      return s;
    };
    if (!q){
      if (r.err){
        const msg = r.err.code === "loading" ? "O gerador ainda está conectando ao Claude. Tente de novo em alguns segundos." : errMsg(r.err);
        const gp = (r.err.code === "sem_ia_vazio" || (typeof semIa === "function" && semIa())) ? `<button class="btn" type="button" data-gemped data-disc="${esc(slot.disc || r.cfg.disc || "")}" data-ass="${esc(slot.assunto || "")}">Pedir questões ao Gemini</button>` : "";   // 10/12/2026 (v227)
        box.innerHTML = `<div class="empty"><strong>Não saiu</strong>${esc(msg)}${gp ? `<span class="hint">Sem o Claude, o Gemini ou o NotebookLM fazem as questões: a Central copia o pedido e abre a Entrada para colar a resposta.</span>` : ""}</div><div class="row" style="justify-content:center"><button class="btn primary" type="button" data-retry>Tentar de novo</button>${gp}</div>` + simNav();
      } else {
        box.innerHTML = `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div><b>Gerando e conferindo a questão ${r.idx+1}</b><div class="hint">${esc(r.cfg.banca)} · ${esc(slot.disc)}${slot.assunto?` · ${esc(slot.assunto)}`:""}. Ela só aparece depois de passar na conferência da fonte (ou da conta) e da revisão independente: leva de 30 s a 2 min${sim ? "; o cronômetro fica parado enquanto isso" : "; as próximas ficam prontas enquanto você resolve"}.</div></div></div>` + simNav();
      }
      return;
    }
    const rev = sim ? r.finished : !!q.picked;
    let h = `<div class="meta"><span class="chip">${esc(r.cfg.conc)} · ${esc(r.cfg.banca)}</span><span>${esc(q.disc)}</span>${!sim || rev ? `<span>·</span><span>${esc(q.assunto)}</span>` : ""}${sim && !rev ? "" : `<span class="chip ex">${q.est ? esc(ebSelo(q)) : q.banco ? "pronta da Central" : q.atalho ? "tabela oficial de atalhos" : q.logica ? (/^(vm|or|sg|ar)/.test(q.ger || "") ? "conferida em todos os casos" : q.ger === "as" ? "solução única conferida" : q.ger === "qt" ? "conferida em todos os cenários" : "tabela-verdade") : q.excel || q.conta ? "conta refeita na página" : q.email ? "regra do e-mail (Para/Cc/Cco)" : q.ptpar ? "norma-padrão · banco fechado" : q.prazo ? "prazo da lei seca" : q.semIa ? "lei seca literal" : "gerada"}</span>${baseChip(q)}${checkChip(q)}`}</div>`;   // v710: na prova, só a disciplina (o selo de origem ocupava o lugar do Marcar)
    if ((sim || r.corr) && rev){ const es = simErros(r), pos = es.indexOf(r.idx), sv = es.filter(j => r.qs[j].saved).length; h = `<div class="sim-cor"><b>${pos >= 0 ? `Erro ${pos + 1} de ${es.length}` : anulada(q) ? `Questão ${r.idx + 1}: anulada` : `Questão ${r.idx + 1}: acertou`}</b><span>${sv} de ${es.length} no caderno</span><i style="--p:${es.length ? Math.round(sv / es.length * 100) : 100}%"></i></div>` + h; }
    if (r.nv && !r.corr) h = nvTopo(r) + h;
    if (q.rep) h = `<div class="rep-top"><b>Repescagem</b><span>${q.novo ? "outra questão, a mesma regra que você errou" : "você errou esta há pouco; a ordem das alternativas mudou"}</span></div>` + h;
    if (q.aviso && (!sim || rev)) h += `<div class="notice">${esc(q.aviso)}</div>`;
    if (q.texto_base) h += `<div class="textbase">${pvTexto(q.texto_base, q, rev)}</div>`;
    h += (q.est ? ebStem(q) : `<div class="stem">${figTx(q.enunciado)}</div>${figDe(q.enunciado)}`);
    if (!sim && !rev && !r.nv && !q.pre && mtFalta(q, q.disc, q)){ box.innerHTML = h + mtHtml(q, q.enunciado) + (q.ps && q.ps.l && q.ps.l.length > 1 ? "" : q.est ? "" : dvDicaHtml(q)); mtRola(r); return; }   // v729
    h += (sim ? "" : mtLinha(q)) + `<div class="alts">`;
    h += Object.keys(q.alternativas).map(l => {
      let cls = "";
      if (rev){ if (l===q.gabarito) cls = "right"; else if (l===q.picked) cls = "wrong"; }
      else if (sim && l === q.picked) cls = "sel";
      else if (!sim && l === q.pre) cls = "sel";
      const com = rev && q.comentarios[l] && (l===q.gabarito || l===q.picked || q.showAll) ? `<span class="acom">${esc(q.comentarios[l])}</span>` : "";
      const cut = !rev && (q.dvCorte || []).includes(l);   // dica: alternativa cortada (mod_duvida.js)
      return `<button class="alt ${cls}${cut ? " cut" : ""}" type="button" data-gpick="${l}" ${rev || cut ?"disabled":""} ${sim && !rev ? `aria-pressed="${l===q.picked}"` : ""}><span class="let">${l}</span><span class="abody"><span>${dfAlt(q.alternativas, l, q.picked, q.gabarito, rev)}</span>${com}</span></button>`;
    }).join("") + `</div>`;
    // 22/12/2026 (47ª rodada): travou na lógica? Só o 1º passo, e volta a tentar. Acerto com ajuda conta como dúvida
    if (!sim && !rev && q.ps && q.ps.l && q.ps.l.length > 1) h += q.dica ? `<div class="vp vp-1"><div class="vp-in">${q.ps.dica ? `<p class="hint">${esc(q.ps.dica)}</p>` : ""}<ol>${vpLinha(q.ps, q.ps.l[0], 0)}</ol><p class="hint">Agora continue daqui.</p></div></div>` : `<button type="button" class="btn ghost sm g-trava" data-gdica>Travei: ver só o 1º passo</button>`;
    else if (!sim && !rev && !q.est) h += dvDicaHtml(q);
    // 09/12/2026 (benchmarking: hipercorreção e calibração; Butterfield & Metcalfe 2001, Butler, Karpicke & Roediger 2008):
    // no Treino, a certeza vem ANTES do gabarito. Erro com certeza ganha 1 revisão a mais; acerto no chute vai para o Caderno.
    if (!sim && !rev && q.pre) h += plHtml("data-gconf", q.pre, q, q.disc);
    if (sim && !rev){
      h += `<div class="hint">${q.picked ? `Marcada: ${esc(q.picked)}. Toque de novo para desmarcar.` : "Sem resposta ainda."} O gabarito sai quando você encerrar.</div>`;
    }
    if (rev){
      const ok = q.picked === q.gabarito, nul = anulada(q);
      h += `<div class="verdict ${ok?"ok":"no"}">${!q.picked ? "Em branco" : ok ? q.dica ? "Acertou com ajuda" : "Acertou" : "Errou"}</div>`;
      if (!sim && !q.rep && q.conf && q.picked){ const m = q.conf === "x" && ok ? "Acertou no chute: a regra ainda não está firme. Ela vai para o Caderno (você pode cancelar)." : plMsg(q, ok); if (m) h += `<div class="g-cmsg ${q.conf === "p" ? ok || q.pal && q.pal.ok ? "" : "no" : ok ? "" : "no"}">${m}</div>`; }
      if (nul && !q.av) h += `<div class="notice">Questão anulada: a conferência independente não chegou ao mesmo gabarito, então ela fica fora da nota. Veja a justificativa abaixo e confira na lei.</div>`;
      if (sim && q.time) h += `<div class="hint">Tempo nesta questão: ${fmt(q.time)}</div>`;
      // 01/01/2027 (v710): a correção em ordem, como na revisão (mod_correcao.js): regra, gatilho, lei e a conversa; o resto em “Mais desta questão”
      const temO = !q.showAll && Object.keys(q.alternativas).some(l => l !== q.gabarito && l !== q.picked && (q.comentarios || {})[l]), outras = temO ? `<div class="row"><button class="btn ghost sm" type="button" data-gall>Por que as outras caem</button></div>` : "", du = emDuvida(q);
      const cf = q.check ? `<div class="box">${checkBox(q)}${du && q.check.gabarito ? `<div class="row"><button class="btn sm" type="button" data-gfix="${esc(q.check.gabarito)}">Usar ${esc(q.check.gabarito)} como gabarito</button><span class="hint">Confira na lei antes de fixar.</span></div>` : ""}</div>`
        : q.checking ? `<div class="gen-wait"><span class="dot" aria-hidden="true"></span><div class="hint">Resolvendo a questão de novo, do zero, para conferir o gabarito…</div></div>` : "";
      const bs = baseHtml(q) || `<div class="hint">A questão veio sem base legal indicada. Confira antes de fixar a regra.</div>`, bsV = !ok && (!!q.est || !q.banco && !(q.prova && !q.base)), bz = nul ? "" : bzHtmlErro({id:q.erroId || "", disciplina:q.disc, assunto:q.assunto, regra:q.regra, gatilho:q.gatilho, fonte:q.banco ? "" : q.fonte, concurso:r.cfg.conc}, false);
      if (sim && ok && !q.saved && !q.wantSave) h += `<div class="row"><button class="btn ghost sm" type="button" data-gchute>Acertei no chute</button></div>`;
      if (!ok) h += outras;
      h += miraAviso(q, ok);
      if (q.regra) h += `<div class="rule">${esc(q.regra)}</div>`;
      if (q.gatilho) h += `<div class="gat-pill"><b>⚡ Gatilho (&lt;10s):</b> ${esc(q.gatilho)}</div>`;
      h += vpHtml(q.ps, !ok);
      if (!q.base) h += artDoErro({fonte:q.banco ? "" : q.fonte, regra:q.regra, assunto:q.assunto, disciplina:q.disc, concurso:r.cfg.conc}, !ok);
      if (bsV) h += bs;
      if (du || q.checking) h += cf;
      if (!nul) h += dvBar(q, dvDoTreino(q));   // tirar dúvida, anotar e guardar
      if (!ok) h += bz;
      h += rvMais(q, [["as outras alternativas", ok ? outras : ""], ["bizu", ok ? bz : ""], ["treinos desta regra", (x => x && `<div class="rv-lk">${x}</div>`)([blLink(q), ok ? "" : rtLink(q), ok ? "" : pmBotao(q), !q.est && !ok ? ebBtErro("treino") : ""].join("").replace(/ ghost/g, ""))],
        [q.est ? "comentário da aula" : "ficha e gabarito", (bsV ? "" : bs) + (du || q.checking ? "" : cf) + (!q.check && !q.checking && (sim || !q.rep && !semIa()) ? `<div class="row"><button class="btn ghost sm" type="button" data-gcheck>Conferir gabarito</button></div>` : "")]]);
      if (q.rep){ h += `<div class="row g-nocad"><span class="chip${ok ? " done" : ""}">${ok ? "Recuperou a regra" : "Ainda não firmou"}${autoOn() ? " · volta amanhã no Caderno" : ""}</span></div>`;
      } else if (q.saved){
        h += `<div class="row g-nocad"><span class="chip done">No Caderno · volta amanhã</span>${q.erroId ? `<label class="g-mot"><span>Motivo</span><select data-gmot aria-label="Por que errou">${Object.entries(CAUSES).map(([k,v]) => `<option value="${k}" ${k === q.causaSal ? "selected" : ""}>${esc(v.label)}</option>`).join("")}</select></label><button class="btn ghost sm" type="button" data-gtira>Tirar</button>` : ""}</div>`;
      } else if (q.autoSal){ h += `<div class="row g-nocad"><span class="chip">Indo para o Caderno…</span></div>`;
      } else if (!ok || q.wantSave){
        const causa = q.draftCausa || (ok ? "chute" : "conteudo");
        h += `<div class="box" id="g-savebox" data-qi="${r.idx}"><b>Mandar para o caderno de erros</b>
          <label class="field">Por que errou<select id="g-causa">${Object.entries(CAUSES).map(([k,v]) => `<option value="${k}" ${k===causa?"selected":""}>${esc(v.label)}</option>`).join("")}</select></label>
          ${ok ? "" : `<label class="check"><input type="checkbox" id="g-certeza"${q.conf === "c" ? " checked" : ""}><span>Eu tinha certeza da resposta errada</span></label>`}
          <label class="field">Regra em uma linha<textarea id="g-regra">${esc(q.draftRegra != null ? q.draftRegra : q.regra)}</textarea></label>
          <label class="field">⚡ Gatilho (&lt;10s)<input id="g-gatilho" value="${esc(q.draftGatilho != null ? q.draftGatilho : (q.gatilho || ""))}" placeholder="Palavra-chave ou contraste rápido"></label>
          <div class="row"><button class="btn primary" type="button" data-gsave>${sim || r.corr ? (simProx(r, r.idx, true) >= 0 ? "Salvar e ir ao próximo erro" : "Salvar e ver o resultado") : "Salvar no caderno"}</button>${ok?`<button class="btn ghost" type="button" data-gnosave>Cancelar</button>`:""}</div></div>`;
      }
      // 09/12/2026: errou e ainda não mandou para o caderno → a barra não gruda, para o "Mandar para o caderno" vir antes da próxima
      h += `<div class="row${(sim || r.corr ? !(simErro(q) && !q.saved) : ok || q.saved || q.autoSal || q.rep) ? " g-acts" : ""}">`;
      if (sim || r.corr){
        const ant = simErros(r).filter(j => j < r.idx).pop(), prox = simProx(r, r.idx, false);
        if (ant != null) h += `<button class="btn" type="button" data-gjump="${ant}">◀ Erro anterior</button>`;
        if (prox >= 0) h += `<button class="btn primary" type="button" data-gjump="${prox}">Próximo erro ▶</button>`;
        h += `<button class="btn ${prox >= 0 ? "ghost" : "primary"}" type="button" data-gresult>${prox >= 0 ? "Resultado" : "Terminei: ver o resultado"}</button>`;
      } else {
        h += `<button class="btn primary" type="button" data-gnext>${r.idx+1 >= total ? "Ver resultado" : r.plan[r.idx+1].rep && !q.rep ? `Repescagem · ${total - r.idx - 1}` : "Próxima questão"}</button>`;
        if (r.idx+1 < total && r.plan[r.idx+1].rep) h += `<button class="btn ghost" type="button" data-gresult>Ver resultado</button>`;
      }
      if (!sim && ok && !q.saved && !q.wantSave && !q.rep) h += `<button class="btn ghost" type="button" data-gchute>Acertei no chute</button>`;
      h += `</div>`;
    }
    h += simNav();
    box.innerHTML = h;
    // 09/12/2026 (Questão 2.0): no celular, cada questão nova (começo, Próxima, salto) abre com o painel no alto da tela
    mtRola(r);
  }
  function mtRola(r){ if (r._rolou !== r.idx && matchMedia("(max-width:900px)").matches){ r._rolou = r.idx; requestAnimationFrame(() => { const t = $("gen-play").getBoundingClientRect().top; if (t < -4 || t > 40) window.scrollTo({top: Math.max(0, scrollY + t - 6)}); }); } }
  // 09/12/2026 (Questão 2.0): por assunto, depois de marcar, o veredito (Acertou/Errou) aparece sem precisar rolar
  function gVerdito(){ if (window.innerWidth > 640) return; const v = document.querySelector("#g-play .verdict"); if (!v) return; const t = v.getBoundingClientRect().top; if (t > 70 && t < window.innerHeight * 0.5) return; window.scrollTo({top: Math.max(0, scrollY + t - Math.round(window.innerHeight * 0.3))}); }

  const confOn = () => lsGet("g-conf") !== "0";
  { const c = $("g-conf-on"); if (c){ c.checked = confOn(); c.addEventListener("change", () => lsSet("g-conf", c.checked ? "1" : "0")); } }
  // 09/12/2026 (Simulado 2.0): erro = errou ou deixou em branco (anuladas ficam fora); a correção vai de erro em erro
  const simErro = q => !!q && !anulada(q) && q.picked !== q.gabarito;
  const simErros = r => r.qs.map((q, i) => !q.rep && simErro(q) ? i : -1).filter(i => i >= 0);
  function simProx(r, i, soPend){ const es = simErros(r).filter(j => !soPend || !r.qs[j].saved), d = es.find(j => j > i); return d != null ? d : soPend ? (es.find(j => j !== i) ?? -1) : -1; }

  // 09/12/2026 (Resultado do Treino 2.0): treino de um assunto que está na Sessão de hoje marca o passo "questões" (e o
  // "corrigir", quando todo erro já foi para o Caderno) e deixa o registro do painel do dia preenchido com os números.
  function trSesK(r){
    try {
      if (typeof nucSessao !== "function" || typeof NUC_POR_K === "undefined") return "";
      const as = [...new Set(r.qs.filter(q => q.picked && !q.rep).map(q => (q.pedido || q.assunto) + "|" + q.disc))]; if (as.length !== 1) return "";
      const i = as[0].lastIndexOf("|"), a = as[0].slice(0, i), d = as[0].slice(i + 1), s = nucSessao(today());
      return s.keys.find(k => { const x = NUC_POR_K.get(k); return x && x.a === a && x.disc === d && !s.done[k]; }) || "";
    } catch(_){ return ""; }
  }
  function trSesHtml(r, n, ok, pendE, pct){
    const k = trSesK(r); if (!k || !n) return "";
    try {
      nucPsSet(today(), k, 0, true); if (!pendE) nucPsSet(today(), k, 1, true);
      if (typeof nucPre !== "undefined") nucPre.set(k, [n, ok]);
      if (typeof renderHoje === "function") setTimeout(renderHoje, 0);
    } catch(_){}
    const x = NUC_POR_K.get(k), prox = pendE ? "corrigir os erros no Caderno (botão abaixo)" : pct >= 80 ? "registrar e seguir para o próximo assunto" : "ler só o que errou";
    return `<div class="tr-ses"><span class="nuc-lbl">Sessão de hoje</span><b>✓ Questões de ${esc(x.a)} feitas</b><span class="hint">Próximo passo: ${prox}. O registro do painel do dia já vem com ${n} feita${n === 1 ? "" : "s"} e ${ok} certa${ok === 1 ? "" : "s"}.</span><button class="btn sm" type="button" data-volta-ses="${esc(k)}">Voltar à Sessão de hoje</button></div>`;
  }
  // 09/12/2026 (calibração): quanto você acerta quando diz que tem certeza, que está na dúvida e que chutou
  function trCalHtml(qs){
    const g = {c:[0,0], d:[0,0], x:[0,0]}; qs.forEach(q => { if (q.conf && q.picked && g[q.conf]){ g[q.conf][0]++; if (q.picked === q.gabarito) g[q.conf][1]++; } });
    const pw = qs.filter(q => q.picked && q.pal && typeof q.pal.ok === "boolean"), ps = pw.filter(q => q.pal.ok).length;
    if (pw.length) return `<div class="tr-cal"><span class="nuc-kl">Palavra que decide</span><p>Você achou a palavra da regra em <b>${ps} de ${pw.length}</b>.${ps < pw.length ? ` Nas outras, procurar por: ${plNegr([...new Set(pw.filter(q => !q.pal.ok).flatMap(q => q.pal.d || []))].slice(0, 6)) || "a palavra que muda a regra"}.` : ""}</p></div>`;
    const n = g.c[0] + g.d[0] + g.x[0]; if (!n) return "";
    const NOME = {c:"✔ Certeza", d:"≈ Dúvida", x:"🎲 Chute"}, pc = a => Math.round(a[1] / a[0] * 100);
    const dica = g.c[0] >= 3 && pc(g.c) < 80 ? `Com certeza você acertou só ${pc(g.c)}%: desconfie da primeira impressão e leia o comando até o fim.` : g.x[1] ? `${g.x[1]} acerto${g.x[1] > 1 ? "s" : ""} no chute: ${g.x[1] > 1 ? "vão" : "vai"} para o Caderno como chute, porque a regra ainda não está firme.` : g.c[0] && pc(g.c) >= 90 ? "Sua certeza é confiável: quando diz que sabe, sabe." : "";
    return `<div class="tr-cal"><span class="nuc-kl">Sua certeza</span><div class="tc-g">${["c","d","x"].filter(k => g[k][0]).map(k => `<div class="tc-i ${k}"><b>${pc(g[k])}%</b><span>${NOME[k]}</span><small>${g[k][1]} de ${g[k][0]}</small></div>`).join("")}</div>${dica ? `<p class="hint">${esc(dica)}</p>` : ""}</div>`;
  }
  // 22/12/2026 (v366): gabarito telegráfico, uma linha por questão: número, gabarito, o que marcou, a regra e a base que decidem
  function gabTelHtml(qs, aberto){
    const l = (qs || []).filter(q => q && q.gabarito); if (!l.length) return "";
    const lin = (q, i) => { const nul = anulada(q), ok = q.picked && q.picked === q.gabarito, st = nul ? "anulada" : !q.picked ? "branco" : ok ? "✓" : "✗ " + q.picked;
      const rg = clip(String(q.regra || "").replace(/\s+/g, " "), 150), fo = q.banco ? "" : clip(String(q.fonte || "").replace(/\s+/g, " "), 60);
      return `<li class="${nul ? "nul" : ok ? "ok" : "no"}"><b>${i + 1}. ${esc(q.gabarito)}</b><span class="gt-st">${esc(st)}</span><span class="gt-r">${rg ? esc(rg) : `<i>${esc(q.disc || "")} · ${esc(clip(q.assunto || "", 60))}</i>`}${fo ? ` <small>· ${esc(fo)}</small>` : ""}</span></li>`; };
    return `<details class="gab-tel eco-det"${aberto && window.innerWidth > 640 ? " open" : ""}><summary><span class="eco-st"><b>Gabarito telegráfico</b><small class="hint">uma linha por questão: gabarito, o que você marcou e a regra</small></span></summary><ol>${l.map(lin).join("")}</ol><div class="row"><button type="button" class="btn sm ghost" data-gt-cp>📋 Copiar gabarito</button></div></details>`;
  }
  // 22/12 (v388): copiar o gabarito telegráfico em texto simples (uma linha por questão)
  document.addEventListener("click", async e => {
    const b = e.target.closest && e.target.closest("[data-gt-cp]"); if (!b) return; const d = b.closest(".gab-tel"); if (!d) return;
    const tx = [...d.querySelectorAll("ol > li")].map(li => [...li.children].map(c => c.textContent.replace(/\s+/g, " ").trim()).filter(Boolean).join(" · ")).join("\n");
    try { await navigator.clipboard.writeText("Gabarito telegráfico\n" + tx); toast("Gabarito copiado."); } catch(_){ toast("Este aparelho não deixou copiar."); }
  });
  function renderResult(){
    const r = run, sim = r.cfg.mode === "sim";
    const pend = r.qs.filter(q => q.checking).length;
    const pendNote = pend ? `<div class="notice">Conferindo o gabarito de ${pend} quest${pend>1?"ões":"ão"}. A nota pode mudar quando terminar.</div>` : "";
    if (sim){
      const valid = r.qs.filter(q => !anulada(q)), nul = r.qs.length - valid.length;
      const ok = valid.filter(q => q.picked && q.picked === q.gabarito).length, blank = valid.filter(q => !q.picked).length;
      const answered = r.qs.filter(q => q.picked).length;
      const w = EDITAL[r.cfg.conc] || null;
      const by = {}; r.qs.forEach(q => { const b = by[q.disc] ||= {n:0, ok:0, nul:0}; if (anulada(q)){ b.nul++; return; } b.n++; if (q.picked && q.picked === q.gabarito) b.ok++; });
      let h = `<div class="result">`;
      if (!r.qs.length){
        h += `<div class="empty"><strong>Nenhuma questão</strong>O simulado foi encerrado antes da primeira questão ficar pronta.</div>`;
      } else {
        // 09/12/2026 (Simulado 2.0): o veredito vem primeiro (eliminaria / abaixo da meta / meta batida), os blocos da meta em cartões,
        // um botão só para corrigir os erros um por um, e as disciplinas (piores primeiro) numa gaveta
        const pct = valid.length ? Math.round(ok / valid.length * 100) : 0;
        const mt = metaDe(r.cfg.conc), comMeta = !!mt && !r.cfg.mix && valid.length >= 10;   // v714: 10 misturadas não dizem se a prova eliminaria
        const blocos = comMeta ? mt.blocos.map(b => {
          let bo = 0, bn = 0; b.discs.forEach(d => { if (by[d]){ bo += by[d].ok; bn += by[d].n; } });
          const q = qBloco(r.cfg.conc, b), cod = !bn || !q ? "" : b.min && bo / bn < b.min / q ? "elim" : bo / bn >= b.meta / q - 1e-9 ? "meta" : "abaixo";
          return {b, bo, bn, q, cod};
        }).filter(x => x.bn) : [];
        const elim = blocos.filter(x => x.cod === "elim"), alvoQ = comMeta ? metaQ(valid.length, mt.pct) : 0, falta = alvoQ - ok;
        const ver = elim.length ? ["no", `Eliminaria em ${elim.map(x => x.b.nome).join(" e ")}`, elim.map(x => `${x.b.nome}: ${x.bo} de ${x.bn}; o mínimo seria ${metaQ(x.bn, x.b.min / x.q * 100)}.`).join(" ")]
          : r.cfg.mix && answered ? (pct >= 80 ? ["ok", "80% ou mais, sem saber o assunto antes", "É assim que a prova cobra."] : ["mid", "Misturado, o acerto cai durante o treino", "É esperado. O que fixa é corrigir cada erro agora."])
          : !comMeta ? ["", "Simulado corrigido", ""]
          : falta > 0 ? ["mid", `Passaria, mas abaixo da meta de ${mt.pct}%`, `Faltaram ${falta} acerto${falta > 1 ? "s" : ""}: a meta era ${alvoQ} de ${valid.length}.`]
          : ["ok", `Meta de ${mt.pct}% batida`, `A meta era ${alvoQ} de ${valid.length}.`];
        h += `<div class="sim-ver ${ver[0]}"><div class="sv-num"><span class="score">${ok}/${valid.length}</span><span class="sv-pct">${pct}%</span></div><div class="sv-txt"><b>${esc(ver[1])}</b>${ver[2] ? `<span>${esc(ver[2])}</span>` : ""}<small>${blank} em branco${nul ? ` · ${nul} anulada${nul>1?"s":""}` : ""} · ${relogio(r)}${answered ? ` · média ${fmt(r.elapsed/answered)} por questão` : ""}</small></div></div>`;
        h += pendNote;
        if (r.cal) h += `<div class="tr-ses"><span class="nuc-lbl">Plano de hoje</span><b>✓ Simulado lançado no calendário: ${r.cal.ok} de ${r.cal.n}</b><span class="hint">Próximo passo: corrigir os erros, um por um (botão abaixo). O painel do dia já está na correção.</span><button class="btn sm" type="button" data-volta-ses="">Voltar à Sessão de hoje</button></div>`;
        else if (r.mix) h += `<div class="tr-ses"><span class="nuc-lbl">Sessão de hoje</span><b>✓ Misturadas feitas</b><span class="hint">O passo já está marcado no painel do dia.</span><button class="btn sm" type="button" data-volta-ses="">Voltar à Sessão de hoje</button></div>`;
        if (blocos.length) h += `<div class="sim-blocos">${blocos.map(x => `<div class="sb ${x.cod}"><span class="sb-n">${esc(x.b.nome)}</span><b class="sb-v">${x.bo}/${x.bn}</b><div class="track"><div class="fill" style="width:${Math.max(4, x.bo / x.bn * 100)}%"></div></div><span class="sb-s">${x.cod === "elim" ? "eliminaria" : x.cod === "meta" ? "na meta" : "abaixo da meta"}</span><small>meta ${metaQ(x.bn, x.b.meta / x.q * 100)}${x.b.min ? ` · mín. ${metaQ(x.bn, x.b.min / x.q * 100)}` : ""}</small></div>`).join("")}</div>`;
        const es = simErros(r), pend = es.filter(i => !r.qs[i].saved);
        h += pend.length ? `<div class="row g-acts sim-cta"><button class="btn primary" type="button" data-gjump="${pend[0]}">${pend.length > 1 ? `Corrigir os ${pend.length} erros, um por um` : "Corrigir o erro"}</button><button class="btn" type="button" data-gtodos>${pend.length > 1 ? `Mandar os ${pend.length} para o Caderno` : "Mandar para o Caderno"}</button></div>`
          : `<div class="sim-ok">✓ ${es.length ? "Todos os erros já estão no caderno." : "Nenhum erro: nada para o caderno."}</div>`;
        if (nul) h += `<div class="notice">${nul} quest${nul>1?"ões ficaram":"ão ficou"} fora da nota porque a conferência independente chegou a outra resposta. Abra pelo número tracejado para ver a justificativa.</div>`;
        const ord = Object.entries(by).sort((a, b) => (a[1].n ? a[1].ok / a[1].n : 2) - (b[1].n ? b[1].ok / b[1].n : 2) || b[1].n - a[1].n);
        h += `<details class="sim-disc eco-det"${window.innerWidth > 640 ? " open" : ""}><summary><span class="eco-st"><b>Por disciplina</b><small class="hint">${ord.length} disciplina${ord.length > 1 ? "s" : ""}, as piores primeiro</small></span><span class="eco-ab" aria-hidden="true"></span></summary><div class="bars">` + ord.map(([d,b]) => `<div class="bar-row"><span class="name" title="${esc(d)}">${esc(d)}</span><span class="val">${b.ok}/${b.n}${b.nul ? ` · ${b.nul} anul.` : ""}${w && w[d] ? ` · peso ${w[d]}` : ""}</span><div class="track"><div class="fill" style="width:${b.n ? Math.max(4, b.ok/b.n*100) : 0}%"></div></div></div>`).join("") + `</div></details>`;
        h += gabTelHtml(r.qs, true);   // 22/12 (v366)
        h += `<p class="hint" style="margin:0">Os números lá em cima abrem cada questão, com a correção e os comentários.</p>`;
        h += `<div class="row"><button class="btn${pend.length ? "" : " primary"}" type="button" data-gagain>${r.cfg.mix ? `Mais ${r.cfg.n} misturadas` : "Novo simulado igual"}</button><button class="btn ghost" type="button" data-gnew>Voltar à montagem</button></div>`;
      }
      if (!r.qs.length) h += `<div class="row"><button class="btn primary" type="button" data-gagain>Começar de novo</button><button class="btn ghost" type="button" data-gnew>Voltar à montagem</button></div>`;
      $("g-play").innerHTML = h + `</div>`;
      return;
    }
    // 09/12/2026 (Resultado do Treino 2.0): veredito pela meta de 80%, "Corrigir os N erros, um por um" e ponte com a Sessão de hoje
    const done = r.qs.filter(q => q.picked && !q.rep), rps = r.qs.filter(q => q.picked && q.rep), valid = done.filter(q => !anulada(q)), nul = done.length - valid.length;
    const ok = valid.filter(q => q.picked===q.gabarito).length, pct = valid.length ? Math.round(ok / valid.length * 100) : 0;
    const by = {}; valid.forEach(q => { const b = by[q.assunto] ||= {n:0, ok:0}; b.n++; if (q.picked===q.gabarito) b.ok++; });
    const saved = done.filter(q => q.saved).length, nErr = simErros(r).length, pendE = simErros(r).filter(j => !r.qs[j].saved).length;
    if (r.nv){ $("g-play").innerHTML = nvResultado(r, {valid, done, nErr, pendE, pendNote}); return; }
    const ver = !valid.length ? ["", "Nenhuma questão respondida", ""] : pct >= 80 ? ["ok", "Meta batida: 80% ou mais", "Com 80% ou mais, só marque e siga."] : pct >= 60 ? ["mid", "Abaixo de 80%", "Releia só o que errou: a ficha ou o artigo do erro, nada do assunto inteiro."] : ["no", "Bem abaixo de 80%", "Releia só o que errou antes de fazer mais questões do assunto."];
    let h = `<div class="result tr-res"><div class="sim-ver ${ver[0]}"><div class="sv-num"><span class="score">${ok}/${valid.length}</span><span class="sv-pct">${pct}%</span></div><div class="sv-txt"><b>${esc(ver[1])}</b>${ver[2] ? `<span>${esc(ver[2])}</span>` : ""}<small>${nErr} erro${nErr === 1 ? "" : "s"}${saved ? ` · ${saved} no caderno` : ""}${nul ? ` · ${nul} anulada${nul>1?"s":""} (fora da nota)` : ""}</small></div></div>`;
    h += pendNote;
    if (rps.length){ const s = rps.filter(q => q.picked === q.gabarito).length; h += `<div class="tr-rep"><b>Repescagem: ${s} de ${rps.length}</b><span class="hint">${s === rps.length ? "O que caiu na primeira ficou de pé na segunda." : `${rps.length - s} regra${rps.length - s > 1 ? "s" : ""} ainda não firmou: ${esc([...new Set(rps.filter(q => q.picked !== q.gabarito).map(q => q.assunto))].join("; "))}.`} Fora da nota.</span></div>`; }
    h += trSesHtml(r, valid.length, ok, pendE, pct);
    h += trCalHtml(valid);
    if (Object.keys(by).length > 1) h += `<div class="bars">` + Object.entries(by).map(([a,b]) => `<div class="bar-row"><span class="name" title="${esc(a)}">${esc(a)}</span><span class="val">${b.ok}/${b.n}</span><div class="track"><div class="fill" style="width:${Math.max(4,b.ok/b.n*100)}%"></div></div></div>`).join("") + `</div>`;
    if (pendE) h += `<div class="row sim-cta"><button class="btn primary" type="button" data-gcor>Corrigir ${pendE > 1 ? `os ${pendE} erros, um por um` : "o erro"}</button><button class="btn" type="button" data-gtodos>${pendE > 1 ? `Mandar os ${pendE} para o Caderno` : "Mandar para o Caderno"}</button></div>`;
    else if (nErr) h += `<div class="sim-ok">✓ ${nErr > 1 ? "Todos os erros já estão" : "O erro já está"} no Caderno: a primeira revisão é amanhã.</div>`;
    h += gabTelHtml(done, false);   // 22/12 (v366)
    h += `<div class="row"><button class="btn${pendE ? "" : " primary"}" type="button" data-gagain>Mais ${r.cfg.n} dos mesmos assuntos</button><button class="btn ghost" type="button" data-gnew>Novo treino</button></div></div>`;
    $("g-play").innerHTML = h;
  }

  function finishSim(){
    const r = run; if (!r) return;
    if (r.ctl) r.ctl.abort();
    r.plan = r.plan.slice(0, r.qs.length); r.finished = true; r.confirmEnd = false; r.gen = false; r.err = null;
    r.idx = r.plan.length;
    r.qs.forEach(q => { if (q.picked && !q.av) logTreino(q); });
    // 01/01/2027 (v714): as misturadas do dia viram passo feito na Sessão, venham do painel ou do Treino
    if (r.cfg.mode === "sim" && r.cfg.cum && !r.cfg.ens && r.qs.filter(q => q.picked).length >= 5) try { const T = today(), s = nucSessao(T); if (nucMixTem(nucPlano(T), s) && !nucPsGet(T, "__mix")[0]){ nucPsSet(T, "__mix", 0, true); r.mix = true; setTimeout(renderHoje, 0); } } catch(_){}
    // 09/12/2026 (Dia de simulado 2.0): simulado montado pelo painel do dia entra sozinho no calendário de hoje
    if (simCal && r.cfg.mode === "sim"){ const o = achar(simCal); simCal = null;
      if (o && o.d === today() && !feitos(o.d)[o.ii]){ const val = r.qs.filter(q => !anulada(q)), ok = val.filter(q => q.picked && q.picked === q.gabarito).length;
        if (val.length >= 5){ setRes(o.d, o.ii, val.length, ok, o.x, r.cfg.conc); r.cal = {n:val.length, ok}; } } }
    renderPlay();
    $("gen-play").scrollIntoView({behavior:"smooth", block:"start"});
  }

  async function logTreino(q){
    if (!db || readOnly || q.rep) return;
    const doc = {criado_em:today(), concurso:run.cfg.conc, banca:run.cfg.banca, disciplina:q.disc, assunto:q.pedido || q.assunto, marcada:q.picked, gabarito:q.gabarito, acertou:q.picked===q.gabarito, origem:run.cfg.mode === "sim" ? "simulado" : "gerador"}; if (plReg(q.conf)) doc.certeza = plReg(q.conf); if (q.pal && typeof q.pal.ok === "boolean") doc.palavra = {t:q.pal.t, ok:q.pal.ok};
    try { const ref = await db.collection("treinos").add(doc); q.treinoId = ref && ref.id; } catch(e){}
  }
  // 22/12/2026 (9ª rodada): no Treino, errou → já vai para o Caderno, com regra, gatilho e a certeza que ele marcou (todo erro entra
  // no ciclo D+1). O motivo se ajusta em um toque e dá para tirar. Desliga em Ajustes. Nos testes antigos (v5-tudo) fica desligado.
  const autoOn = () => lsGet("g-auto") === "1" || (lsGet("g-auto") !== "0" && lsGet("v5-tudo") !== "1");
  { const c = $("g-auto-on"); if (c){ c.checked = autoOn(); c.addEventListener("change", () => lsSet("g-auto", c.checked ? "1" : "0")); } }
  // 22/12/2026 (36ª rodada): Repescagem. Errou no Treino → a mesma regra volta no fim do mesmo treino, em questão nova quando há
  // gerador da regra (espLocal), senão a mesma questão com as alternativas embaralhadas. Não entra na nota nem no registro (q.rep).
  const REP_MAX = 4, repOn = () => lsGet("g-rep") === "1" || (lsGet("g-rep") !== "0" && lsGet("v5-tudo") !== "1");
  { const c = $("g-rep-on"); if (c){ c.checked = repOn(); c.addEventListener("change", () => lsSet("g-rep", c.checked ? "1" : "0")); } }
  function repQ(q, conc){
    let n = null;
    const it = {ger:q.ger, disciplina:q.disc, assunto:q.assunto, concurso:conc, banca:q.banca, regra:q.regra, gatilho:"", fonte:q.fonte, enunciado:q.enunciado, alternativas:q.alternativas, gabarito:q.gabarito};
    n = q.ger && !/^(pt|lei|prz|at)\b/.test(q.ger) ? espLocal(it) : espIrma(it) || (q.ger ? espLocal(it) : null);   // v710: gerador amplo (frase, lei, prazo, atalho) pode cair em outra regra; a pronta da mesma regra vem antes
    if (n && n.enunciado + JSON.stringify(n.alternativas) === q.enunciado + JSON.stringify(q.alternativas)) n = null;
    if (n) n = Object.assign({base:null, prova:"", textoProva:"", ctxLei:"", texto_base:"", comentarios:{}, fonte:"", aviso:""}, n, {disc:q.disc, banca:q.banca, assunto:q.assunto, novo:true});
    else {
      const L = Object.keys(q.alternativas), fixo = !!q.est || L.length < 3 || L.some(l => /\balternativas?\b|\b[A-E] e [A-E]\b|anteriores/.test(q.alternativas[l])), m = fixo ? L.slice() : shuffle(L.slice()); if (!fixo && m.every((l, i) => l === L[i])) m.push(m.shift());   // nunca a mesma ordem
      n = Object.assign({}, q, {alternativas:Object.fromEntries(L.map((l, i) => [l, q.alternativas[m[i]]])), comentarios:Object.fromEntries(L.map((l, i) => [l, (q.comentarios || {})[m[i]] || ""])), gabarito:L[m.indexOf(q.gabarito)]});
      if (!fixo && n.regra && /\b(alternativa|letra) [A-E]\b/i.test(n.regra)) n.regra = q.regra.replace(/\b(alternativa|letra) ([A-E])\b/gi, (t, a, l) => a + " " + (L[m.indexOf(l)] || l));
      if (q.check) n.check = Object.assign({}, q.check, {gabarito:n.gabarito, justificativa:""});
    }
    return Object.assign(n, {rep:true, picked:null, pre:null, conf:"", saved:false, autoSal:false, wantSave:false, erroId:"", treinoId:null, showAll:false, checking:false, time:0, draftRegra:null, draftCausa:null, dica:false, dvD:null, dvN:0, dvCorte:null, dv:null, dvId:"", rs:null, rsOk:false, p1:null, gf:null, gfOk:false, av:"", avA:""});
  }
  function repPoe(r, q){
    if (r && r.nv){ nvDepois(r); return; }   // v719: no teste de nível, a resposta escolhe a próxima questão
    if (!r || !q || r.cfg.mode === "sim" || r.corr || q.rep || q.repQ || q.picked === q.gabarito || anulada(q) || !repOn()) return;
    if (r.plan.length - r.idx < 3 || r.plan.filter(s => s.rep).length >= REP_MAX) return;   // pelo menos 2 questões no meio: na hora, seria só memória de segundos
    try { const n = repQ(q, r.cfg.conc); if (n && n.alternativas[n.gabarito]){ q.repQ = true; r.plan.push({disc:q.disc, assunto:q.assunto, inc:false, rep:n, de:q}); } } catch(_){}
  }
  const autoVai = q => !!(q && !q.rep && q.picked && (q.picked !== q.gabarito || q.conf === "x") && !q.saved && !anulada(q) && autoOn() && db && !readOnly && run && run.cfg.mode !== "sim");
  async function autoCaderno(q){ if (!q.autoSal) return; await saveToCaderno(q, true); if (!q.saved){ q.autoSal = false; renderPlay(); } }
  async function saveToCaderno(q, auto){
    if (!db){ toast("Painel sem conexão com o banco de dados"); return; }
    const t = today(), c = run.cfg;
    const doc = {
      criado_em:t, concurso:c.conc, banca:c.banca, disciplina:q.disc, assunto:assFiel(q),
      enunciado:(q.texto_base ? q.texto_base + "\n\n" : "") + q.enunciado, alternativas:q.alternativas,
      marcada:q.picked || null, gabarito:q.gabarito, ...(auto ? {causa:q.conf === "x" ? "chute" : "conteudo", certeza:q.conf === "c", regra:q.regra || "", gatilho:q.gatilho || ""}
        : {causa:$("g-causa").value, certeza:!!($("g-certeza") && $("g-certeza").checked), regra:$("g-regra").value.trim() || q.regra, gatilho:($("g-gatilho") ? $("g-gatilho").value.trim() : "")}),
      explicacao:Object.keys(q.comentarios).filter(l => q.comentarios[l]).map(l => `${l}) ${q.comentarios[l]}`).join("\n"),
      fonte:baseFonte(q), qid:q.est ? "est" + q.est.id : "", origem:c.mode === "sim" ? "simulado" : "gerador", ...(q.est ? {est:ebRef(q)} : {}), ...(q.est && !(auto ? q.regra : $("g-regra").value.trim()) ? {explicar:true} : {}), ...(q.ger ? {ger:q.ger} : {}),
      etapa:0, dominada:false, proxima_revisao:addDays(t,1), historico:[]
    };
    try { const ref = await db.collection("erros").add(doc); q.saved = true; q.wantSave = false; q.erroId = ref && ref.id || ""; q.causaSal = doc.causa; if (!auto) toast("Salvo no caderno. Primeira revisão amanhã."); if (!auto || (run && run.qs[run.idx] === q)) renderPlay(); }
    catch(e){ handleWriteError(e); }
  }
  async function checkGabarito(q, silent){
    if (!sample || q.checking || q.check) return;
    if (semIa()){ if (!silent) toast(GERR.sem_ia.replace(" Use a original desta vez.", "")); return; }
    q.checking = true; q.checkErr = null;
    const show = () => { if (run && (run.qs[run.idx] === q || run.idx >= run.plan.length)) renderPlay(); else if (run && run.finished) renderNav(); };
    show();
    try { q.check = await indepCheck(q, q.banca || (run && run.cfg.banca) || "", q.disc || ""); }
    catch(e){ if (e && e.code !== "cancelled"){ q.checkErr = e.code || "upstream_error"; if (!silent) toast(GERR[e.code] || GERR.upstream_error); } }
    q.checking = false; show();
  }

  function jump(i){ if (!run || !run.qs[i]) return; run.idx = i; run.confirmEnd = false; renderPlay(); pump(); $("gen-play").scrollIntoView({behavior:"smooth", block:"start"}); }
  $("g-nav").addEventListener("click", e => { const b = e.target.closest("button[data-gjump]"); if (b) jump(+b.dataset.gjump); });
  $("g-play").addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b || !run) return;
    if (b.hasAttribute("data-volta-ses")){ setTab("hoje"); if (typeof nucIrBloco === "function") nucIrBloco(b.dataset.voltaSes || ""); else { const t = document.querySelector("#h-nuc .nuc-hero, #h-nuc"); if (t) t.scrollIntoView({block:"start"}); } return; }
    const q = run.qs[run.idx], sim = run.cfg.mode === "sim";
    if (b.dataset.gpick && q){
      if (sim && !run.finished){ q.picked = q.picked === b.dataset.gpick ? null : b.dataset.gpick; renderPlay(); }
      else if (!sim && !q.picked){
        if (confOn()){ q.pre = b.dataset.gpick; renderPlay(); const c = document.querySelector("#g-play .g-conf"); if (c && window.innerWidth <= 640) c.querySelector("button").focus({preventScroll:true}); }
        else { q.picked = b.dataset.gpick; q.autoSal = autoVai(q); repPoe(run, q); renderPlay(); logTreino(q); gVerdito(); autoCaderno(q); }
      }
    }
    else if (b.dataset.gconf && q && !sim && q.pre && !q.picked){
      q.conf = dvConf(q, b.dataset.gconf); q.picked = q.pre; if (b.dataset.w) q.pal = plVe(b.dataset.w, q);
      if (q.conf === "x" && q.picked === q.gabarito && !q.rep){ q.wantSave = true; q.draftCausa = "chute"; }
      q.autoSal = autoVai(q); repPoe(run, q);
      renderPlay(); logTreino(q); gVerdito(); autoCaderno(q);
    }
    else if (b.dataset.gjump){ jump(+b.dataset.gjump); }
    else if (b.hasAttribute("data-gall") && q){ q.showAll = true; renderPlay(); }
    else if (b.hasAttribute("data-gsave") && q){
      b.disabled = true; await saveToCaderno(q);
      if (q.saved && run && (sim ? run.finished : run.corr) && run.qs[run.idx] === q){ const nx = simProx(run, run.idx, true); if (nx >= 0) jump(nx); else { run.idx = run.plan.length; renderPlay(); $("gen-play").scrollIntoView({block:"start"}); } }
    }
    else if (b.hasAttribute("data-gtira") && q && q.erroId){ b.disabled = true;
      try { await db.collection("erros").doc(q.erroId).delete(); q.saved = false; q.erroId = ""; q.autoSal = false; q.wantSave = false; toast("Tirado do Caderno."); renderPlay(); } catch(err){ b.disabled = false; handleWriteError(err); } }
    else if (b.hasAttribute("data-gdica") && q){ q.dica = true; renderPlay(); }
    else if (b.hasAttribute("data-dv-dica") && q && !q.picked){ dvDica(q); renderPlay(); const n = document.querySelector("#g-play [data-dv-dica]"); if (n) n.focus({preventScroll:true}); }
    else if (b.hasAttribute("data-gchute") && q){ q.wantSave = true; renderPlay(); }
    else if (b.hasAttribute("data-gnosave") && q){ q.wantSave = false; renderPlay(); }
    else if (b.hasAttribute("data-gcheck") && q){ checkGabarito(q, false); }
    else if (b.dataset.gfix && q){
      q.gabarito = b.dataset.gfix; renderPlay();
      if (q.treinoId && db){ try { await db.collection("treinos").doc(q.treinoId).update({gabarito:q.gabarito, acertou:q.picked===q.gabarito}); } catch(err){} }
    }
    else if (b.hasAttribute("data-gnext")){ run.idx++; run.confirmEnd = false; renderPlay(); pump(); $("gen-play").scrollIntoView({behavior:"smooth", block:"start"}); }
    else if (b.hasAttribute("data-gprev")){ run.idx = Math.max(0, run.idx - 1); run.confirmEnd = false; renderPlay(); }
    else if (b.hasAttribute("data-gresult")){ run.idx = run.plan.length; renderPlay(); if (run.finished) $("gen-play").scrollIntoView({block:"start"}); }
    else if (b.hasAttribute("data-gend")){
      const falta = run.plan.length - run.qs.filter(x => x.picked).length;
      if (falta > 0){ run.confirmEnd = true; renderPlay(); } else finishSim();
    }
    else if (b.hasAttribute("data-gendok")){ finishSim(); }
    else if (b.hasAttribute("data-gendno")){ run.confirmEnd = false; renderPlay(); }
    else if (b.hasAttribute("data-gback")){ run.idx = Math.max(0, run.qs.filter(x => x.picked).length - 1); renderPlay(); }
    else if (b.hasAttribute("data-retry")){ run.err = null; renderPlay(); pump(); }
    else if (b.hasAttribute("data-gagain")){ startRun(true); }
    else if (b.hasAttribute("data-gtodos")){ b.disabled = true; let n = 0;   // 22/12: em lote, sem abrir um por um
      for (const j of simErros(run).filter(j => !run.qs[j].saved)){ await saveToCaderno(run.qs[j], true); if (!run.qs[j].saved) break; n++; }
      if (n) toast(`${n} ${n > 1 ? "erros foram" : "erro foi"} para o Caderno. Voltam amanhã.`); renderPlay(); }
    else if (b.hasAttribute("data-gcor")){ run.corr = true; const es = simErros(run).filter(j => !run.qs[j].saved); if (es.length) jump(es[0]); }
    else if (b.hasAttribute("data-gnew")){ run = null; renderPlay(); }
  });
  $("g-play").addEventListener("change", async e => {
    const s = e.target; if (!s.matches || !s.matches("[data-gmot]") || !run) return; const q = run.qs[run.idx]; if (!q || !q.erroId) return;
    try { await db.collection("erros").doc(q.erroId).update({causa:s.value}); q.causaSal = s.value; toast("Motivo ajustado."); } catch(err){ handleWriteError(err); }
  });
  $("g-stop").addEventListener("click", () => { if (run && run.ctl) run.ctl.abort(); if (run){ run.plan = run.plan.slice(0, Math.max(run.qs.length, run.idx)); } renderPlay(); });

  // ---------- aba Hoje: sessão guiada, plano que se rearruma, fila e pontos ----------
  // O plano fica no JSON da página. O que foi feito fica no db (coleção "plano", um documento por dia):
  // feitos{índice:true}, em{índice:"dia em que foi feito"}, pulados{índice:true}, res{índice:{n, ok, d, c}},
  // livres[{n, ok, disc, c}] e checkin{n, ok}. Aparece igual no celular e no computador.
  const PLAN = (() => { try { return JSON.parse($("plan").textContent); } catch(e){ return []; } })();
  const WD = ["dom","seg","ter","qua","qui","sex","sáb"];
  const CADERNO_ID = "NajS3bM5GuowQQ76psK3TG";
  let plano = {}, planoLoaded = false;
  let pmode = ["min", "plt"].includes(lsGet("cad-plano-modo")) ? lsGet("cad-plano-modo") : "full";
  // 04/11/2026: modo Plantão (dia de missão, ≈ 40 min): só o lote do Caderno, o Português diário, o fechamento com a folha de cópia e os avisos.
  const ehPlt = x => ["info", "fila", "fech"].includes(x.k) || (x.k === "q" && /^Português diário/.test(x.w || ""));
  const MODO_TXT = {full:"Completo", min:"Mínimo", plt:"Plantão"};
  const adiados = new Set();     // "depois": vale só nesta visita
  let agFoco = null;             // item escolhido à mão para o cartão Agora
  let planoTodo = false;
  const fmtT = m => m >= 60 ? `${Math.floor(m/60)}h${m%60 ? pad(m%60) : ""}` : `${m} min`;
  const wdOf = d => WD[new Date(d + "T12:00:00-03:00").getUTCDay()];
  const vis = x => !x.off && (pmode === "min" ? x.m === "min" : pmode === "plt" ? ehPlt(x) : true);
  const feitos = d => (plano[d] && plano[d].feitos) || {};
  const pulados = d => (plano[d] && plano[d].pulados) || {};
  const feitoEm = (d, ii) => feitos(d)[ii] ? ((plano[d].em && plano[d].em[ii]) || d) : null;
  const resDe = (d, ii) => plano[d] && plano[d].res && plano[d].res[ii];
  const kOf = o => o.d + "#" + o.ii;
  const tOf = x => pmode === "full" ? x.tf : x.t;
  const qOf = x => pmode === "full" ? x.qf : x.qm;
  const qNum = x => { const m = /(\d+)/.exec(qOf(x) || ""); return m ? +m[1] : 0; };
  const temFaixa = x => !!x.ln && x.m !== "extra" && !x.off;
  const setH = (el, h) => { if (el && el._h !== h){ el.innerHTML = h; el._h = h; } };
  const concDoDia = day => day.c || "PC-PR";
  function todayIdx(){
    const t = today(), i = PLANX.findIndex(d => d.d === t);
    if (i >= 0) return i;
    if (!PLANX.length) return -1;
    return t < PLANX[0].d ? 0 : PLANX.length - 1;
  }

  // ---------- marcação com identidade do bloco (21/11/2026, auditoria v118) ----------
  // As marcações continuam por índice (retrocompatível), mas cada gravação leva ids{índice:"tipo|título|assunto"} do bloco
  // como está no plano. Se o plano de um dia mudar de ordem numa versão nova, a leitura leva cada marca para o bloco certo.
  // Dias gravados antes disso (sem ids) ficam como estão.
  const PLAN_D = Object.fromEntries(PLAN.map(day => [day.d, day.items || []]));
  const blocoKey = x => x ? [x.k || "", x.w || "", x.n || ""].join("|") : "";
  const CAMPOS_II = ["feitos", "em", "pulados", "res", "ct"];
  function marcarIds(d, p){
    const its = PLAN_D[d]; if (!its) return;
    const ii = new Set(); CAMPOS_II.forEach(c => Object.keys(p[c] || {}).forEach(k => ii.add(k)));
    p.ids = {}; ii.forEach(k => { if (its[+k]) p.ids[k] = blocoKey(its[+k]); });
  }
  function remapIds(d, p){
    const its = PLAN_D[d]; if (!p || !p.ids || !its) return p;
    const mapa = {}, usados = new Set();
    Object.entries(p.ids).forEach(([k, key]) => {
      if (blocoKey(its[+k]) === key){ mapa[k] = k; usados.add(+k); return; }
      const j = its.findIndex((x, n) => !usados.has(n) && blocoKey(x) === key);
      if (j >= 0){ mapa[k] = String(j); usados.add(j); }
    });
    if (Object.entries(mapa).every(([a, b]) => a === b)) return p;
    CAMPOS_II.forEach(c => { if (!p[c]) return; const n = {}; Object.entries(p[c]).forEach(([k, v]) => { n[mapa[k] != null ? mapa[k] : k] = v; }); p[c] = n; });
    p.ids = Object.fromEntries(Object.entries(p.ids).map(([k, v]) => [mapa[k] != null ? mapa[k] : k, v]));
    return p;
  }
  // ---------- gravação: um documento por dia, uma escrita por vez ----------
  const sujo = {}, filaW = {};
  function savePlano(d, mut){
    // 19/11/2026: antes de o banco carregar, plano[d] está vazio e o set() apagaria as marcações do dia
    if (db && !planoLoaded){ toast("Ainda carregando o que você já marcou. Tente de novo em instantes."); renderHoje(); return; }
    const cur = JSON.parse(JSON.stringify(plano[d] || {}));
    mut(cur); marcarIds(d, cur); cur.atualizado = new Date().toISOString();
    plano[d] = cur; renderHoje();
    if (!db || readOnly) return;
    sujo[d] = (sujo[d] || 0) + 1;
    const body = JSON.parse(JSON.stringify(cur));
    filaW[d] = (filaW[d] || Promise.resolve()).then(() => db.collection("plano").doc(d).set(body)).catch(handleWriteError).then(() => { sujo[d]--; });
  }
  function setFeito(d, ii, on, quando){
    savePlano(d, p => {
      p.feitos = p.feitos || {}; p.em = p.em || {};
      if (on){ p.feitos[ii] = true; p.em[ii] = quando || today(); if (p.pulados) delete p.pulados[ii]; marcaCt(p, d, ii); }
      else { delete p.feitos[ii]; delete p.em[ii]; if (p.ct && !(p.pulados && p.pulados[ii])) delete p.ct[ii]; }
    });
  }
  // ---------- plano deslizante (04/11/2026) ----------
  // De 01/11 a 10/12, os blocos da PM SC (faixa P1) são uma fila: o assunto que não foi marcado num dia que passou
  // não vira atraso; ele vai para a próxima vaga livre, na mesma ordem. O que você marca (feito ou dispensado)
  // grava o assunto em ct{índice:título}, para o dia continuar mostrando o que você fez. Dentro de cada dia,
  // o assunto de maior peso no Raio-X AOCP fica no 1º bloco (o do Mínimo).
  // 09/11/2026: a PM SC foi arquivada e o TJ-SP voltou a ser a prova da vez. A fila agora é a faixa T1 (blocos do TJ-SP),
  // de 09/11 até a véspera do TJ-SP; a ordem de peso vem das questões de cada disciplina na prova Vunesp de 2025.
  const DESL = {ini:"2026-11-09", fim:"2027-03-13", ln:"T1", prova:"TJ-SP", fimTxt:"13/03"};
  const DESL_PRIO = ["Português", "Informática", "RLM", "Administrativo", "Processo Penal", "Legislação interna", "Processo Civil", "Constitucional", "Matemática", "Penal", "Atualidades"];
  const DESL_SLOT = ["t", "tf", "m", "qm", "qf"];
  const PLAN0 = (() => { try { return JSON.parse($("plan").textContent); } catch(e){ return []; } })();
  const DESL_S = [], DESL_TAG = {};
  PLAN0.forEach(dy => { if (dy.d < DESL.ini || dy.d > DESL.fim) return; DESL_TAG[dy.d] = dy.tag;
    dy.items.forEach((x, ii) => { if (x.ln === DESL.ln && x.k === "bloco") DESL_S.push({d:dy.d, ii, x0:x}); }); });
  const DESL_POR_W = new Map(DESL_S.map(s => [s.x0.w, s.x0]));
  const DESL_DIA = new Map(DESL_S.map(s => [s.x0.w, s.d]));     // dia original de cada assunto
  const emDesl = (d, x) => d >= DESL.ini && d <= DESL.fim && x && x.ln === DESL.ln;
  const dDisc = x => ((x.w || "").split(": ")[1] || "").split(",")[0];
  const dPrio = x => { const i = DESL_PRIO.indexOf(dDisc(x)); return i < 0 ? 99 : i; };
  function marcaCt(p, d, ii){
    const dy = PLANX.find(x => x.d === d), x = dy && dy.items[ii];
    if (emDesl(d, x)) (p.ct = p.ct || {})[ii] = x.w;
  }
  let deslInfo = null;
  function deslizar(){
    if (!DESL_S.length) return;
    const T = today(), dias = new Map(PLANX.map(dy => [dy.d, dy]));
    const marc = s => !!(feitos(s.d)[s.ii] || pulados(s.d)[s.ii]);
    const ctDe = s => { const w = plano[s.d] && plano[s.d].ct && plano[s.d].ct[s.ii]; return (w && DESL_POR_W.get(w)) || s.x0; };
    const usados = new Set(DESL_S.filter(marc).map(s => ctDe(s).w));
    if (typeof nucUsados === "function") nucUsados().forEach(w => usados.add(w));   // 11/11/2026: o que foi feito na Sessão de hoje sai da fila do calendário
    // 21/11/2026: vaga "vazia" (era do TRF3 ou da PM SP, agora simulados presenciais) não traz assunto: recebe o próximo da fila
    const foraEst = x => !!(x.tr && DISC_FORA_ESTUDO.has(x.tr.d));   // 22/11/2026: Atualidades fora dos blocos
    const fila = DESL_S.map(s => s.x0).filter(x => !x.vazio && !foraEst(x) && !usados.has(x.w));
    { const ff = x => { const fc = x.tr ? focoDe(x.tr.c, x.tr.d, x.tr.a) : null; return fc && !fc.in ? 1 : 0; }; const ord = fila.map((x, k) => [ff(x), k, x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]); fila.splice(0, fila.length, ...ord.map(o => o[2])); }
    const total1 = DESL_S.filter(s => s.x0.passe !== 2 && !s.x0.vazio && !foraEst(s.x0)).length;
    const feitos1 = [...usados].filter(w => !/^Segunda passagem/.test(w)).length;
    const porDia = new Map();
    DESL_S.forEach(s => { if (!porDia.has(s.d)) porDia.set(s.d, []); porDia.get(s.d).push(s); });
    const vaga = (s, x) => { const y = Object.assign({}, x); DESL_SLOT.forEach(k => { y[k] = s.x0[k]; }); y.desl = true; return y; };
    porDia.forEach((ss, d) => {
      const dy = dias.get(d); if (!dy) return;
      const livres = ss.filter(s => !marc(s));
      ss.filter(marc).forEach(s => { dy.items[s.ii] = vaga(s, ctDe(s)); });
      if (d < T){ livres.forEach(s => { dy.items[s.ii] = Object.assign(vaga(s, s.x0), {passou:true}); }); }
      else {
        // o que já foi empurrado de um dia anterior vem primeiro (senão, no Mínimo, o de menos peso nunca sairia do 2º bloco)
        const atras = x => { const o = DESL_DIA.get(x.w) || d; return o < d ? o : "9"; };
        const xs = livres.map(() => fila.shift()).filter(Boolean).sort((a, b) => atras(a).localeCompare(atras(b)) || dPrio(a) - dPrio(b));
        livres.forEach((s, k) => { dy.items[s.ii] = xs[k] ? vaga(s, xs[k]) : Object.assign(vaga(s, s.x0), {w:"Questões primeiro: mistas do TJ-SP (os assuntos que você mais errou)", n:"A fila de assuntos acabou antes do plano: use este bloco para o que o Caderno mostra como mais fraco. Banca Vunesp.", d:"ALL", k:"q", tr:null, fx:null, v:0, vn:""}); });
      }
      // a tag "Ciclo TJ-SP · A + B" acompanha o que está em cada bloco (os de outra faixa, como a PM SP, ficam como estavam)
      const t0 = DESL_TAG[d] || "";
      if (t0.startsWith("Ciclo TJ-SP · ")){
        const velhos = t0.slice(14).split(" + "), dy0 = PLAN0.find(z => z.d === d), bis = dy0 ? dy0.items.map((z, i) => z.k === "bloco" ? i : -1).filter(i => i >= 0) : [];
        const nome = x => x.k !== "bloco" ? "mistas" : (x.passe === 2 ? "2ª " : "") + dDisc(x);
        if (bis.length === velhos.length) dy.tag = "Ciclo TJ-SP · " + bis.map((i, j) => dy0.items[i].ln === DESL.ln ? nome(dy.items[i]) : velhos[j]).join(" + ");
      }
    });
    deslInfo = {feitos1, total1, sobra:fila.length};
  }
  function renderDesl(T, isToday){
    const el = $("h-desl"); if (!el) return;
    if (!deslInfo || !isToday || T < DESL.ini || T > DESL.fim){ el.hidden = true; return; }
    el.hidden = false;
    const {feitos1, total1, sobra} = deslInfo;
    el.textContent = `Plano deslizante: ${feitos1} de ${total1} blocos da 1ª passagem feitos (a contagem do edital inteiro fica na Sessão de hoje). Bloco que não for marcado passa para o próximo dia, sem virar atraso.` + (sobra ? ` No ritmo de hoje, ${sobra} bloco${sobra > 1 ? "s" : ""} do fim (2ª passagem) não cabe${sobra > 1 ? "m" : ""} até ${DESL.fimTxt}.` : "");
  }
  // ---------- constância (04/11/2026) ----------
  // Dia estudado = qualquer marcação no plano feita naquele dia (em), questão do Treino (criado_em), erro registrado
  // no Caderno (criado_em) ou revisão de erro (historico[].data). Só lê o que já está no banco; não grava nada.
  const CONST_DIAS = 14;
  function diasEstudo(){
    const m = new Map(), add = (d, k, n = 1) => { if (!d || typeof d !== "string") return; d = d.slice(0, 10); const o = m.get(d) || {plano:0, min:0, q:0, err:0, rev:0}; o[k] += n; m.set(d, o); };
    const porDia = new Map(PLANX.map(dy => [dy.d, dy]));
    for (const d in plano){
      const p = plano[d] || {}, dy = porDia.get(d), em = p.em || {};
      for (const ii in (p.feitos || {})){ const q = em[ii] || d; add(q, "plano"); const x = dy && dy.items[ii]; if (x) add(q, "min", x.t || x.tf || 0); }
    }
    treinos.forEach(t => add(t.criado_em, "q"));
    items.forEach(it => { add(it.criado_em, "err"); (it.historico || []).forEach(h => add(h.data, "rev")); });
    if (typeof nucDiasAdd === "function") nucDiasAdd(add);
    return m;
  }
  // 07/11/2026 (pedido dele): piso diário = Plantão. De 08/11 em diante, o dia só conta na constância com os itens do
  // Plantão daquele dia marcados (lote do Caderno, Português diário, fechamento; no sábado, a correção do simulado; no
  // domingo, o lote). Estudo abaixo do piso aparece como quadrado pela metade e não conta; dia sem marcação conta como não
  // estudado. Dia sem item de Plantão (prova) conta com qualquer marcação. Antes de 08/11 vale a regra antiga (qualquer marcação).
  const PISO_DESDE = "2026-11-08";
  function pisoDe(d){
    if (d < PISO_DESDE) return null;
    const dy = PLANX.find(x => x.d === d); if (!dy) return null;
    const ii = dy.items.map((x, k) => [x, k]).filter(([x]) => !x.off && x.k !== "info" && ehPlt(x)).map(([, k]) => k);
    if (!ii.length) return null;
    const f = feitos(d), falta = ii.filter(k => !f[k]).map(k => dy.items[k].w || "");
    return {tot:ii.length, ok:ii.length - falta.length, falta};
  }
  function renderConst(T, isToday){
    const el = $("h-const"); if (!el) return;
    if (!isToday || !planoLoaded || lsGet("v5-tudo") !== "1"){ el.hidden = true; return; }   // v729: contava outra coisa (0 de 6) e contradizia o Desempenho (5 de 7); o calendário ficou no lugar
    const m = diasEstudo(), estudou = d => m.has(d);
    const tem = d => { const p = pisoDe(d); return p ? p.ok >= p.tot : estudou(d); };
    let seq = 0, d0 = tem(T) ? T : addDays(T, -1);
    while (tem(d0)){ seq++; d0 = addDays(d0, -1); }
    const wd = new Date(T + "T12:00:00-03:00").getUTCDay(), seg = addDays(T, -((wd + 6) % 7));
    let semana = 0; for (let i = 0; i < 7; i++){ const d = addDays(seg, i); if (d <= T && tem(d)) semana++; }
    const ult = [...m.keys()].filter(d => d <= T && tem(d)).sort().pop();
    const dias = []; for (let i = CONST_DIAS - 1; i >= 0; i--) dias.push(addDays(T, -i));
    const desc = d => { const o = m.get(d), p = pisoDe(d), pz = p ? ` · piso ${p.ok} de ${p.tot}${p.ok >= p.tot ? " (conta)" : " (não conta)"}` : "";
      if (!o) return `${br(d)}: sem estudo${p ? " (não conta)" : ""}`;
      return br(d) + ": " + [o.plano && `${o.plano} ${o.plano > 1 ? "itens" : "item"} do plano${o.min ? ` (≈ ${fmtT(o.min)})` : ""}`, o.q && `${o.q} ${o.q > 1 ? "questões" : "questão"} no Treino`, o.err && `${o.err} ${o.err > 1 ? "erros registrados" : "erro registrado"}`, o.rev && `${o.rev} ${o.rev > 1 ? "revisões" : "revisão"}`].filter(Boolean).join(", ") + pz; };
    const quad = dias.map(d => `<span class="cq${tem(d) ? " on" : estudou(d) ? " meio" : ""}${d === T ? " hj" : ""}" title="${esc(desc(d))}"></span>`).join("");
    const ph = pisoDe(T);
    let msg;
    if (tem(T)) msg = (ph ? "Piso de hoje cumprido: hoje conta" : "Hoje já conta") + (seq > 1 ? `: ${seq} dias seguidos.` : ".");
    else if (ph) msg = `Piso de hoje (Plantão): ${ph.ok} de ${ph.tot} marcados. Falta: ${ph.falta.map(w => w.split(":")[0]).join("; ")}.` + (seq ? ` ${seq} ${seq > 1 ? "dias seguidos" : "dia seguido"} até ontem.` : "");
    else if (seq) msg = `${seq} ${seq > 1 ? "dias seguidos" : "dia seguido"} até ontem. Marque um item hoje para não zerar.`;
    else if (ult) { const n = Math.round((new Date(T + "T12:00:00Z") - new Date(ult + "T12:00:00Z")) / 864e5); msg = `Último dia com estudo: ${br(ult)} (há ${n} ${n > 1 ? "dias" : "dia"}). Dia corrido? O Plantão leva ≈ 40 min e já conta.`; }
    else msg = "Nenhum dia de estudo marcado ainda. Dia corrido? O Plantão leva ≈ 40 min e já conta.";
    const regra = T >= PISO_DESDE ? `<p class="hint" style="margin:0">O plano não é refeito: o assunto que ficou passa para a próxima vaga.</p>` : "";
    const btn = ph && !tem(T) && pmode !== "plt" && !readOnly ? `<button class="btn sm" type="button" id="h-const-plt">Abrir o Plantão</button>` : "";
    el.hidden = false;
    el.innerHTML = `<div class="const-top"><b>Constância</b><span class="hint">${semana} de ${(wd + 6) % 7 + 1} ${(wd + 6) % 7 ? "dias" : "dia"} desta semana · ${seq} seguido${seq === 1 ? "" : "s"}</span></div>
      <div class="cqs" role="img" aria-label="Últimos ${CONST_DIAS} dias: ${dias.filter(tem).length} que contam">${quad}</div>
      <p class="hint" style="margin:0">${esc(msg)}</p>${regra}${btn ? `<div class="row">${btn}</div>` : ""}`;
  }
  // 04/11/2026: fichas (fx) dos blocos já marcados no plano, de qualquer dia, mais as dos blocos de hoje: base dos flashcards "est"
  function fichasEstudadas(){
    const T = today(), s = new Set();
    PLANX.forEach(dy => { if (dy.d > T) return; dy.items.forEach((x, ii) => { if (x.k === "bloco" && (dy.d === T || feitos(dy.d)[ii]) && !x.off) (x.fx || []).forEach(f => s.add(f)); }); });
    return s;
  }
  function setPulado(d, ii){ savePlano(d, p => { p.pulados = p.pulados || {}; p.pulados[ii] = true; marcaCt(p, d, ii); }); }
  function setRes(d, ii, n, ok, x, conc){
    savePlano(d, p => {
      p.res = p.res || {}; p.res[ii] = {n, ok, d:x.d, c:conc};
      p.feitos = p.feitos || {}; p.em = p.em || {}; p.feitos[ii] = true; p.em[ii] = today(); marcaCt(p, d, ii);
    });
  }
  // marca sozinho o primeiro item pendente de um tipo no plano de hoje (ex.: o lote de revisão acabou)
  function autoMark(kind){
    const di = todayIdx(); if (di < 0 || PLANX[di].d !== today() || !planoLoaded) return;
    const o = compor(PLANX[di]).list.find(c => c.x.k === kind && !c.opt && vis(c.x) && !feitos(c.d)[c.ii]);
    if (o){ setFeito(o.d, o.ii, true); toast("Marcado no plano de hoje"); }
  }

  // ---------- plano que se rearruma ----------
  // Bloco de conteúdo que ficou sem marcar não some: entra na fila de pendentes. Em cada dia, cada
  // espaço de conteúdo (ficha de Português, ficha de Tecnologia, 3º bloco) recebe o pendente que mais
  // vale: questões da prova que ele cobre (incidência da banca) × sua chance de erro na disciplina.
  function pendentes(T, P){
    const out = [];
    PLANX.forEach(day => {
      if (day.d > T || (day.fim || day.d) < T) return;
      // 09/11/2026: bloco de prova arquivada (os dias da PM SC até 08/11) não vira pendente
      if (day.c && (provaDe(day.c) || {}).status === "arquivada") return;
      day.items.forEach((x, ii) => { if (temFaixa(x) && !emDesl(day.d, x) && !(x.tr && x.tr.c && (provaDe(x.tr.c) || {}).status === "arquivada") && !(x.fim && x.fim < T) && !feitos(day.d)[ii] && !pulados(day.d)[ii]) out.push({x, d:day.d, ii, val:(x.v || 0) * riscoCod(x.d, P)}); });
    });
    return out;
  }
  function compor(day){
    const T = day.d, base = day.items.map((x, ii) => ({x, d:T, ii}));
    if (T !== today() || pmode !== "full" || !day.items.some(temFaixa)) return {list: base.filter(o => vis(o.x)), fora: [], replan:false};
    const P = perfMap(), pend = pendentes(T, P);
    if (!pend.some(o => o.d < T)) return {list: base.filter(o => !o.x.off), fora: [], replan:false};
    const usados = new Set(), fila = {}, feitosHoje = [];
    PLANX.forEach(dy => { if (dy.d > T) return; dy.items.forEach((x, ii) => { if (temFaixa(x) && feitoEm(dy.d, ii) === T) feitosHoje.push({x, d:dy.d, ii, val:0}); }); });
    const cand = ln => (fila[ln] ||= feitosHoje.filter(o => o.x.ln === ln).concat(pend.filter(o => o.x.ln === ln).sort((a,b) => b.val - a.val || a.d.localeCompare(b.d) || a.ii - b.ii)));
    const list = [];
    base.forEach(o => {
      if (o.x.off) return;
      if (o.x.m === "extra" && !o.x.aj) return;      // com atraso, os opcionais do dia dão lugar aos próximos da fila
      if (o.x.m === "extra"){ list.push(o); return; }
      if (!temFaixa(o.x)){ list.push(o); return; }
      const pick = cand(o.x.ln).find(c => !usados.has(kOf(c)));
      if (pick){ usados.add(kOf(pick)); list.push(pick); }
    });
    const sobra = feitosHoje.filter(o => !usados.has(kOf(o)));     // feitos hoje além das vagas do dia
    sobra.forEach(o => usados.add(kOf(o)));
    const iFech = list.findIndex(o => o.x.k === "fech");
    list.splice(iFech < 0 ? list.length : iFech, 0, ...sobra);
    const fora = pend.filter(o => !usados.has(kOf(o))).sort((a,b) => b.val - a.val || a.d.localeCompare(b.d));
    fora.slice(0, 2).forEach(o => list.push(Object.assign({opt:true}, o)));
    // o bloco de questões da disciplina acompanha o assunto da ficha que entrou no lugar
    list.forEach((o, i) => {
      if (o.x.k !== "q" || o.d !== T) return;
      const fic = list.find(c => c.x.k === "ficha" && c.x.ln === o.x.d && c.d !== T && !c.opt);
      const orig = fic && (PLANX.find(dy => dy.d === fic.d) || {items:[]}).items.find(y => y.k === "q" && y.d === o.x.d);
      if (orig && orig.n) list[i] = Object.assign({}, o, {n2:orig.n});
    });
    return {list, fora, replan:true};
  }
  function dayStats(day, comp){
    const its = (comp ? comp.list : day.items.map((x, ii) => ({x, d:day.d, ii}))).filter(o => vis(o.x) && o.x.m !== "extra" && !o.opt);
    return {n: its.length, done: its.filter(o => feitos(o.d)[o.ii]).length, mins: its.reduce((a,o) => a + (tOf(o.x) || 0), 0)};
  }

  // ---------- item da lista ----------
  const valTxt = x => !x.v ? "" : x.vu === "pts" ? `≈ ${num1(x.v).replace(",0", "")} ponto${x.v >= 1.95 ? "s" : ""} na prova` : `≈ ${num1(x.v)} quest${x.v >= 1.95 ? "ões" : "ão"} da prova`;
  function fichaBtns(x){ return (x.fx || []).map(f => `<button type="button" class="lnk" data-ficha="${esc(f)}">${esc(fichaRot(f))}</button>`).join(" · "); }
  const notaCurta = n => String(n).split(/ ?(?:Roteiro: |Segunda passagem: antes de abrir qualquer coisa)/)[0].trim();
  function planItem(o, live, pfx, T){
    const x = o.x, done = !!feitos(o.d)[o.ii], pul = !!pulados(o.d)[o.ii], id = `${pfx}-${o.d}-${o.ii}`;
    const t = tOf(x), qv = qOf(x), r = resDe(o.d, o.ii);
    // 31/10/2026: na lista, o bloco mostra só o que é dele; o roteiro do método (o mesmo em todos os blocos) fica no cartão Agora
    let nota = notaCurta(o.n2 || x.n || ""), link = "";
    if (x.k === "ajuste" || x.k === "corr") link = `<button type="button" class="lnk" data-go="sim2">${x.k === "corr" ? "corrigir pelo cartão" : "lançar o Simulado 2 aqui"}</button>`;
    else if (x.k === "fila") link = `<button type="button" class="lnk" data-go="caderno">abrir a revisão</button>`;
    else if (x.k === "fech") link = `<button type="button" class="lnk" data-go="add">registrar erro</button>${x.fx && x.fx.length ? ` · <span class="fxs">folha de cópia ${fichaBtns(x)}</span>` : ""}`;   // 31/10/2026: folha de cópia ativa do dia
    else if (x.k === "flash") link = `<button type="button" class="lnk" data-flash="${esc(kOf(o))}">abrir os flashcards</button>${x.fx ? " · " + fichaBtns(x) : ""}`;
    else if (x.fx && x.fx.length) link = `<span class="fxs">${x.fx.length > 1 ? "fichas " : "ficha "}${fichaBtns(x)}</span>`;
    else if (x.href && !x.href.includes(CADERNO_ID)) link = `<a class="lnk" href="${esc(x.href)}" target="_blank" rel="noopener">${esc(x.hl)} ↗</a>`;
    else if (x.k === "simg") link = `<button type="button" class="lnk" data-simg="${esc(kOf(o))}">montar o simulado no Treino</button>`;
    else if (x.cum) link = `<button type="button" class="lnk" data-cum="${esc(kOf(o))}">montar no Treino: só o que você já estudou</button>`;
    else if (x.con) link = `<button type="button" class="lnk" data-con="${esc(kOf(o))}">misturar as confusões no Treino</button>`;
    else if (x.k === "ant" && antDe(x.ant)) link = `<a class="lnk" href="${esc(antDe(x.ant).pdf)}" target="_blank" rel="noopener">abrir a prova ↗</a>${live && !done ? ` · <button type="button" class="lnk" data-foco="${esc(kOf(o))}">corrigir pelo gabarito</button>` : ""}`;
    else if (x.red) link = `<button type="button" class="lnk" data-red="${esc(kOf(o))}">${r && r.red ? "ver a correção" : "abrir o corretor de redação"}</button>`;
    else if (x.tr) link = `<button type="button" class="lnk" data-tr="${esc(kOf(o))}">treinar no gerador</button>`;
    const kitNb = x.nb ? kitDe(concDoDia(PLANX.find(dy => dy.d === o.d) || {})) : "";
    if (kitNb) link += `${link ? " · " : ""}<a class="lnk" href="${esc(kitNb + "#" + x.nb)}" target="_blank" rel="noopener">prompts do NotebookLM ↗</a>`;
    const aul = aulasLinks(x); if (aul) link += `${link ? " · " : ""}${aul}`;
    if (typeof ponteLinksHtml === "function" && x.tr){ const pl = ponteLinksHtml(x.tr.c || concDoDia(PLANX.find(dy => dy.d === o.d) || {}), x.tr.d, x.tr.a); if (pl) link += `${link ? " · " : ""}${pl}`; }
    let chips = "";
    { const fc = x.tr ? focoDe(x.tr.c, x.tr.d, x.tr.a) : null; if (fc) chips += fc.in ? ` <span class="chip done" title="Dentro dos 80% mais cobrados pela banca nesta disciplina">foco 80%</span>` : ` <span class="chip" title="Fora dos 80% mais cobrados pela banca nesta disciplina: fica por último na fila">fora do foco 80%</span>`; }
    if (o.opt || x.m === "extra") chips += ` <span class="chip ex">se sobrar tempo</span>`;
    if (o.d !== T) chips += ` <span class="chip today" title="Bloco de ${br(o.d)} que ficou sem marcar">de ${br(o.d)}</span>`;
    if (x.aj) chips += ` <span class="chip aj" title="${esc(x.aj)}">ajuste S2</span>`;
    if (pul && !done) chips += ` <span class="chip">dispensado</span>`;
    if (x.passou && !done && !pul) chips += ` <span class="chip" title="Plano deslizante: este assunto foi para a próxima vaga livre">foi para a frente</span>`;
    if (live && x.k === "fila"){
      const nb = batch().length, venc = items.filter(i => status(i).k === "due").length;
      nota = nb ? (venc > nb ? `Lote de hoje: ${nb} dos ${venc} vencidos, na ordem que mais vale pontos.` : `${nb} para revisar hoje.`) : (venc ? "Lote de hoje concluído." : "Fila zerada.");
      chips += ` <span class="chip ${nb ? "today" : "done"}">${nb ? `${nb} no lote` : "feito"}</span>`;
    }
    const ess = pmode === "full" && x.m === "min" ? `<i class="ess" title="Essencial: fica no modo Mínimo"></i>` : "";
    const val = x.v && x.ln ? `<small class="val" title="${esc(x.vn || "Estimativa pela incidência da banca")}">${valTxt(x)}</small>` : "";
    const lancar = live && !done && !r && qNum(x) && x.k !== "ant" ? `<button type="button" class="lnk" data-foco="${esc(kOf(o))}">lançar acertos</button>` : "";
    const acoes = [link, lancar].filter(Boolean).join(" · ");
    return `<li class="pitem${x.m === "extra" || o.opt ? " extra" : ""}${done ? " done" : ""}">
      <input type="checkbox" id="${id}" data-pd="${o.d}" data-pi="${o.ii}" ${done ? "checked" : ""}>
      <span class="what"><label for="${id}"><b>${esc(x.w)}</b>${ess}${chips}</label>${(nota || acoes) ? `<small>${esc(nota)}${nota && acoes ? " " : ""}${acoes}</small>` : ""}${val}</span>
      <span class="q">${r && r.red ? `<span class="res ${r.nota >= (r.min || RED_MIN) ? "ok" : "no"}">${String(r.nota).replace(".", ",")}/${r.max || 40}</span>` : r ? `<span class="res ${r.ok / r.n >= ((x.sim && metaDe(x.sim.c)) ? metaDe(x.sim.c).pct / 100 : 0.7) - 1e-9 ? "ok" : r.ok / r.n < 0.5 ? "no" : ""}">${r.ok}/${r.n}</span>` : qv ? `<span>${esc(qv)}</span>` : ""}${t ? `<span>${fmtT(t)}</span>` : ""}</span></li>`;
  }

  // ---------- cartão Agora: o próximo passo, com o botão certo ----------
  let cron = (() => { try { const c = JSON.parse(lsGet("ag-cron") || "null"); return c && c.key && c.fim > Date.now() ? c : null; } catch(_){ return null; } })();   // {key, fim} cronômetro do bloco atual (09/12/2026: guardado no aparelho: o simulado de 3h30 não perde o tempo se a página recarregar)
  function agoraHtml(o, pos, total, T){
    const x = o.x, key = kOf(o), t = tOf(x), qv = qOf(x), nq = qNum(x);
    let titulo = x.w, nota = o.n2 || x.n || "", acts = "", form = "", concluir = true;
    const fichas = (x.fx || []).length ? `<div class="ag-fichas">${x.fx.map(f => `<button type="button" class="btn sm" data-ficha="${esc(f)}">Abrir ${esc(fichaRot(f))}</button>`).join("")}</div>` : "";
    if (x.k === "fila"){
      const nb = batch().length, venc = items.filter(i => status(i).k === "due").length, esp = batch().filter(wantsMirror).length;
      if (nb){
        titulo = `Revisar erros: lote de ${nb}`;
        nota = `${venc > nb ? `São ${venc} vencidos ao todo. O lote de hoje traz os ${nb} que mais valem pontos e reveza as disciplinas. ` : ""}${esp ? `${esp} ${esp > 1 ? "vêm" : "vem"} como questão espelho. ` : ""}Ao terminar o lote, este passo se marca sozinho.`;
        acts = `<button class="btn primary big" type="button" data-go="caderno">Começar a revisão</button>`; concluir = false;
      } else { titulo = venc ? "Lote de revisão concluído" : "Fila de revisão zerada"; nota = venc ? `Restam ${venc} para os próximos lotes.` : "Nada vencido hoje."; }
    } else if (x.k === "fech"){
      acts = `<button class="btn primary big" type="button" data-go="add">Registrar um erro</button>`;
      nota = "Cada questão errada hoje entra com a causa. Pode colar o print: o Claude lê e preenche. Sem erros novos? É só concluir.";
    } else if (x.k === "flash"){
      acts = `<button class="btn primary big" type="button" data-flash="${esc(key)}">Começar os flashcards</button>`; concluir = false;
      nota = (x.n ? x.n + " " : "") + "A sessão já vem montada: primeiro os que você errou, depois os novos das disciplinas de hoje.";
    } else if (x.k === "corr" || x.k === "ajuste"){
      acts = `<button class="btn primary big" type="button" data-go="sim2">${x.k === "corr" ? "Corrigir pelo cartão" : "Ver os ajustes do plano"}</button>`;
    } else if (x.k === "sim" && x.href){
      acts = `<a class="btn primary big" href="${esc(x.href)}" target="_blank" rel="noopener">Abrir a ordem de prova ↗</a>`;
    } else if (x.k === "ant" && antDe(x.ant)){
      const a = antDe(x.ant), Q = antQtd(a), N = antVale(a), ini = antIni(a), dr = antDraft && antDraft.key === key ? antDraft.txt : "";
      acts = `<a class="btn" href="${esc(a.pdf)}" target="_blank" rel="noopener">Abrir a prova ↗</a>`;
      const mc = metaDe(a.c);
      if (mc) nota += ` Meta de ${mc.pct}%: ${metaQ(N, mc.pct)} de ${N}.`;
      form = `<form class="ant-form" data-ant="${esc(key)}">
        <label class="field" for="ant-resp">${ini > 1 ? `Suas ${Q} respostas, da questão ${ini} à ${antTotal(a)}` : `Suas ${Q} respostas, na ordem da prova`}<textarea class="s2ta" id="ant-resp" placeholder="ABDCE… ou ${ini}-A ${ini + 1}-C… (use - para questão em branco)" spellcheck="false" autocapitalize="characters" autocomplete="off">${esc(dr)}</textarea></label>
        <span class="hint" id="ant-cont" aria-live="polite">${dr ? `Li ${respAnt(a, dr).filter(Boolean).length} de ${Q}` : `Pode digitar tudo junto (ABCDE…) ou numerado (${ini}-A ${ini + 1}-B…).`}</span>
        <div class="row"><button class="btn primary" type="submit">Corrigir e lançar</button></div>
        <p class="hint" style="margin:0">${esc(a.nome)}. ${esc(a.gab_nota || "")}${a.fora_nota ? " " + esc(a.fora_nota) : ""}</p></form>`;
    } else if (x.k === "simg"){
      acts = `<button class="btn primary big" type="button" data-simg="${esc(key)}">Montar o simulado no Treino</button>`;
      nota = (x.n ? x.n + " " : "") + "As questões saem na proporção do edital, com cronômetro e gabarito conferido. Se preferir uma prova anterior da banca, faça fora e lance os acertos aqui.";
      const mc = x.sim && metaDe(x.sim.c);
      if (mc && x.sim.n) nota += ` Meta de ${mc.pct}%: ${metaQ(x.sim.n, mc.pct)} de ${x.sim.n}.`;
    } else if (x.red){
      acts = `<button class="btn primary big" type="button" data-red="${esc(key)}">Abrir o corretor de redação</button>`;
      nota += " A proposta e a correção ficam em Treino → Redação: escreva à mão, fotografe a folha e confira a transcrição; a nota sai pelos critérios do edital da prova e entra aqui no plano.";
    } else if (x.tr){
      acts = `<button class="btn" type="button" data-tr="${esc(key)}">Treinar este assunto no gerador</button>`;
    }
    if (nq && x.k !== "ant"){
      const dr = agDraft && agDraft.key === key ? agDraft : null;
      form = `<form class="ag-form" data-res="${esc(key)}"><label for="ag-ok">Acertei</label><input id="ag-ok" type="number" inputmode="numeric" min="0" max="999" required value="${dr ? esc(dr.ok) : ""}" placeholder="0"><label for="ag-n">de</label><input id="ag-n" type="number" inputmode="numeric" min="1" max="999" required value="${dr ? esc(dr.n) : nq}"><button class="btn primary" type="submit">Lançar e concluir</button></form>
        <p class="hint ag-hint">O resultado alimenta “Onde estão os pontos” e a ordem da sua fila.${x.k === "q" ? ((x.tr && x.tr.c) || concDoDia(PLANX[todayIdx()])) === "PC-PR" ? " No QConcursos: banca FGV, a partir de 2022, só este assunto." : BANCA[(x.tr && x.tr.c) || concDoDia(PLANX[todayIdx()])] ? ` No QConcursos: banca ${BANCA[(x.tr && x.tr.c) || concDoDia(PLANX[todayIdx()])]}, só este assunto.` : "" : ""}</p>`;   // 31/10/2026: a banca do próprio item (dia da PE com Português Cebraspe num dia dos Bombeiros)
    }
    const chips = `${o.d !== T ? `<span class="chip today">de ${br(o.d)}</span>` : ""}${x.v && x.ln ? `<span class="chip" title="${esc(x.vn || "")}">${valTxt(x)}</span>` : ""}${x.aj ? `<span class="chip aj">ajuste S2</span>` : ""}`;
    const meta = [qv, t ? fmtT(t) : ""].filter(Boolean).join(" · ");
    const clock = t ? (cron && cron.key === key ? `<button type="button" class="ag-clock on" data-cron="stop" id="ag-clock" aria-label="Parar o cronômetro">${fmt(Math.max(0, Math.round((cron.fim - Date.now()) / 1000)))}</button>` : `<button type="button" class="ag-clock" data-cron="${esc(key)}" data-min="${t}">cronômetro ${fmtT(t)}${t >= 40 ? " · pausa a cada 25 min" : ""}</button>`) : "";
    return `<div class="ag-top"><span class="eyebrow">Agora · passo ${pos} de ${total}</span>${clock}</div>
      <h2 class="ag-title">${esc(titulo)}</h2>
      ${chips ? `<div class="meta">${chips}</div>` : ""}
      ${nota ? `<p class="ag-note">${esc(nota)}</p>` : ""}
      ${x.vn && x.ln ? `<p class="hint">Por que vale: ${esc(x.vn)}.</p>` : ""}
      ${fichas}${aulasBox(x)}${form}
      <div class="row ag-acts">${acts}${concluir ? `<button class="btn ${acts || form ? "" : "primary big"}" type="button" data-feito="${esc(key)}">${form ? "Concluir sem lançar" : "Concluir"}</button>` : `<button class="btn ghost" type="button" data-feito="${esc(key)}">Já fiz</button>`}<button class="btn ghost" type="button" data-adiar="${esc(key)}">Depois</button>${meta ? `<span class="hint ag-meta">${esc(meta)}</span>` : ""}</div>`;
  }
  let agDraft = null, antDraft = null;
  // ---------- Dia de simulado 2.0 (09/12/2026, pedido dele: "quero revisão e melhoria real, quero ver a diferença") ----------
  // Em dia de simulado ou de prova, o painel do dia da Sessão vira o passo do calendário: a prova (PDF), o cronômetro sem pausa,
  // a folha de respostas por toque e, depois de corrigir, o resultado pela meta com "Corrigir os N erros, um por um" (de erro em
  // erro no Caderno). Antes o painel só dizia "Ver no calendário" e levava ao plano antigo; o cartão Agora do calendário, com a
  // folha em texto corrido, ficava acima de onde o botão parava. Nesses dias o cartão antigo some e o calendário não abre sozinho.
  var simCal = null;   // item de hoje montado no Treino pelo painel (data-cum / data-simg): o resultado do simulado entra sozinho
  var antCor = null;   // correção de erro em erro de uma prova anterior: {dia, ii, feitos:Set, atual, tot, faltam}
  var fr = null;       // folha de respostas por toque: {key, r:[letra|"-"|""], i}
  function frLer(key, Q){
    if (fr && fr.key === key && fr.r.length === Q) return fr;
    let s = null; try { s = JSON.parse(lsGet("ant-fr") || "null"); } catch(_){}
    const r = s && s.key === key && Array.isArray(s.r) && s.r.length === Q ? s.r : Array(Q).fill("");
    fr = {key, r, i:Math.max(0, r.findIndex(c => !c))}; if (r.every(Boolean)) fr.i = Q - 1;
    return fr;
  }
  const frGuardar = () => { if (fr) lsSet("ant-fr", JSON.stringify({key:fr.key, r:fr.r})); };
  const frTxt = (a, r) => r.map((c, i) => c ? `${antIni(a) + i}-${c}` : "").filter(Boolean).join(" ");
  function frHtml(a, key){
    const Q = antQtd(a), ini = antIni(a), f = frLer(key, Q), m = metaDe(a.c), n = f.r.filter(Boolean).length, grupos = [];
    for (let k = 0; k < Q; k++){
      const d = antDisc(a, ini + k), g = m ? ((m.blocos.find(b => b.discs.includes(d)) || {}).nome || d) : d, u = grupos[grupos.length - 1];
      if (u && u.nome === g) u.qs.push(k); else grupos.push({nome:g, qs:[k]});
    }
    const cel = k => { const v = f.r[k]; return `<button type="button" class="fr-c${v ? " ok" : ""}${v === "-" ? " br" : ""}${k === f.i ? " cur" : ""}" data-frq="${k}" aria-label="Questão ${ini + k}${v ? ": " + (v === "-" ? "em branco" : v) : ""}"><small>${ini + k}</small>${v === "-" ? "–" : v}</button>`; };
    return `<div class="fr" data-fr="${esc(key)}">
      <div class="fr-cab"><b><i class="sd-n">3</i>Folha de respostas</b><span class="hint" id="ant-cont" aria-live="polite">${n} de ${Q} marcadas</span></div>
      <div class="fr-ent"><span class="fr-at">Questão <b>${ini + f.i}</b> · ${esc(antDisc(a, ini + f.i))}</span>
        <div class="fr-ls" role="group" aria-label="Sua resposta na questão ${ini + f.i}">${LETTERS.map(l => `<button type="button" class="fr-l${f.r[f.i] === l ? " on" : ""}" data-frl="${l}">${l}</button>`).join("")}</div>
        <div class="fr-nav"><button type="button" class="btn sm ghost" data-frv="-1"${f.i ? "" : " disabled"}>← Anterior</button><button type="button" class="btn sm ghost${f.r[f.i] === "-" ? " on" : ""}" data-frl="-">Em branco</button><button type="button" class="btn sm ghost" data-frv="1"${f.i < Q - 1 ? "" : " disabled"}>Próxima →</button></div></div>
      <div class="fr-mapa">${grupos.map(g => `<div class="fr-g"><span class="fr-gn">${esc(g.nome)} · ${ini + g.qs[0]} a ${ini + g.qs[g.qs.length - 1]}</span><div class="fr-cs">${g.qs.map(cel).join("")}</div></div>`).join("")}</div>
    </div>`;
  }
  function frPinta(form){
    const o = form && achar(form.dataset.ant), a = o && antDe(o.x.ant), box = form && form.querySelector(".fr"); if (!a || !box) return;
    box.outerHTML = frHtml(a, form.dataset.ant);
    const ta = $("ant-resp"); if (ta && document.activeElement !== ta) ta.value = frTxt(a, fr.r);
  }
  // blocos da meta numa prova anterior corrigida: {nome, bo, bn, q, cod}; o veredito segue o do Simulado 2.0 (Treino)
  function antBlocos(a, por){
    const m = metaDe(a.c); if (!m) return [];
    return m.blocos.map(b => { let bo = 0, bn = 0; b.discs.forEach(d => { if (por && por[d]){ bo += +por[d][0]; bn += +por[d][1]; } });
      const q = qBloco(a.c, b), cod = !bn || !q ? "" : b.min && bo / bn < b.min / q ? "elim" : bo / bn >= b.meta / q - 1e-9 ? "meta" : "abaixo";
      return {b, bo, bn, q, cod}; }).filter(x => x.bn);
  }
  function antVerHtml(a, r){
    const m = metaDe(a.c), bl = antBlocos(a, r.por), elim = bl.filter(x => x.cod === "elim"), pct = r.n ? Math.round(r.ok / r.n * 100) : 0, alvoQ = m ? metaQ(r.n, m.pct) : 0, falta = alvoQ - r.ok;
    const ver = elim.length ? ["no", `Eliminaria em ${elim.map(x => x.b.nome).join(" e ")}`, elim.map(x => `${x.b.nome}: ${x.bo} de ${x.bn}; o mínimo seria ${metaQ(x.bn, x.b.min / x.q * 100)}.`).join(" ")]
      : !m ? ["", "Prova corrigida", ""] : falta > 0 ? ["mid", `Passaria, mas abaixo da meta de ${m.pct}%`, `Faltaram ${falta} acerto${falta > 1 ? "s" : ""}: a meta era ${alvoQ} de ${r.n}.`] : ["ok", `Meta de ${m.pct}% batida`, `A meta era ${alvoQ} de ${r.n}.`];
    return `<div class="sim-ver ${ver[0]}"><div class="sv-num"><span class="score">${r.ok}/${r.n}</span><span class="sv-pct">${pct}%</span></div><div class="sv-txt"><b>${esc(ver[1])}</b>${ver[2] ? `<span>${esc(ver[2])}</span>` : ""}<small>${esc(a.nome)}</small></div></div>`
      + (bl.length ? `<div class="sim-blocos">${bl.map(x => `<div class="sb ${x.cod}"><span class="sb-n">${esc(x.b.nome)}</span><b class="sb-v">${x.bo}/${x.bn}</b><div class="track"><div class="fill" style="width:${Math.max(4, x.bo / x.bn * 100)}%"></div></div><span class="sb-s">${x.cod === "elim" ? "eliminaria" : x.cod === "meta" ? "na meta" : "abaixo da meta"}</span><small>meta ${metaQ(x.bn, x.b.meta / x.q * 100)}${x.b.min ? ` · mín. ${metaQ(x.bn, x.b.min / x.q * 100)}` : ""}</small></div>`).join("")}</div>` : "");
  }
  const antIdQ = (an, n) => antPref(an) + "-q" + String(n).padStart(3, "0");
  // painel do dia em dia de simulado/prova: {rot, tit, sub, acts, form, meta, passos} ou null (plano ainda carregando)
  function simHero(T){
    const di = todayIdx(); if (di < 0 || PLANX[di].d !== T || T !== today() || !planoLoaded || !db) return null;
    const day = PLANX[di], comp = compor(day), cand = comp.list.filter(o => !o.opt && o.x.m !== "extra" && vis(o.x));
    if (!cand.length) return null;
    const pend = cand.filter(c => !feitos(c.d)[c.ii]);
    let o = agFoco && comp.list.find(c => kOf(c) === agFoco && !feitos(c.d)[c.ii]);
    if (!o) o = pend.find(c => !adiados.has(kOf(c))) || pend[0];
    const nomeP = x => x.k === "fech" ? "Correção" : x.red ? "Redação" : x.k === "fila" ? "Revisão" : x.k === "info" ? "Prova" : "Simulado";
    const passos = cand.map(c => ({n:nomeP(c.x), ok:!!feitos(c.d)[c.ii], ag:c === o}));
    const res = (plano[T] || {}).res || {}, iiA = Object.keys(res).find(i => res[i] && res[i].ant && Array.isArray(res[i].err) && antDe(res[i].ant));
    const rA = iiA != null ? res[iiA] : null, anA = rA && antDe(rA.ant);
    const conc = day.c || alvo(), mc = metaDe(conc);
    const out = {rot:"Agora", tit:"", sub:"", acts:"", form:"", meta:"", passos};
    if (!o){
      out.rot = "Feito"; out.tit = day.cls === "exam" ? "Dia de prova concluído" : "Simulado do dia concluído"; out.meta = out.tit;
      out.sub = rA ? "" : "Tudo marcado no calendário de hoje. Se sobrar energia, os blocos da Sessão estão logo abaixo.";
      if (rA) out.form = antVerHtml(anA, rA);
      return out;
    }
    const x = o.x, key = kOf(o), t = tOf(x), qv = qOf(x), sp = x.k === "ant" || x.k === "simg" || !!x.cum || !!x.sim;
    const clock = !t ? "" : cron && cron.key === key ? `<span class="sd-ck on"><small>Tempo que falta</small><button type="button" class="ag-clock on" data-cron="stop" id="ag-clock" aria-label="Parar o cronômetro">${fmt(Math.max(0, Math.round((cron.fim - Date.now()) / 1000)))}</button></span>`
      : `<button type="button" class="btn" data-cron="${esc(key)}" data-min="${t}"${sp ? ` data-sp="1"` : ""}>⏱ Cronômetro ${fmtT(t)}</button>`;
    const feito = (txt, prim) => `<button type="button" class="btn${prim ? " big primary" : ""}" data-feito="${esc(key)}">✓ ${txt}</button>`;
    out.tit = esc(x.w); out.meta = x.w;
    if (x.k === "ant" && antDe(x.ant)){
      const a = antDe(x.ant), N = antVale(a), m2 = metaDe(a.c);
      out.rot = day.cls === "exam" ? "Prova" : "Simulado";
      out.sub = `Sem consulta, como no dia da prova: marque no papel e, no fim, passe para a folha abaixo.${m2 ? ` Meta de ${m2.pct}%: ${metaQ(N, m2.pct)} de ${N}.` : ""}`;
      out.acts = `<a class="btn big primary" href="${esc(a.pdf)}" target="_blank" rel="noopener"><i class="sd-n">1</i>Abrir a prova ↗</a>${clock.replace("⏱ ", `<i class="sd-n">2</i>`)}`;
      const f = frLer(key, antQtd(a));
      out.form = `<form class="ant-form sd-folha" data-ant="${esc(key)}">${frHtml(a, key)}
        <details class="fr-dig"><summary>Digitar ou colar tudo de uma vez</summary><label class="field" for="ant-resp">${antIni(a) > 1 ? `Suas ${antQtd(a)} respostas, da questão ${antIni(a)} à ${antTotal(a)}` : `Suas ${antQtd(a)} respostas, na ordem da prova`}<textarea class="s2ta" id="ant-resp" placeholder="ABDCE… ou ${antIni(a)}-A ${antIni(a) + 1}-C… (use - para questão em branco)" spellcheck="false" autocapitalize="characters" autocomplete="off">${esc(frTxt(a, f.r))}</textarea></label><span class="hint">Tudo junto (ABCDE…) ou numerado; a folha acima acompanha.</span></details>
        <div class="row sd-env"><button class="btn primary" type="submit">Corrigir e lançar</button><button type="button" class="lnk" data-feito="${esc(key)}">Fiz sem lançar</button></div>
        <p class="hint" style="margin:0">${esc(a.nome)}. ${esc(a.gab_nota || "")}${a.fora_nota ? " " + esc(a.fora_nota) : ""}</p></form>`;
      out.meta = `${x.w}: sem consulta, cronômetro de ${fmtT(t)}`;
      return out;
    }
    if (x.k === "fech" && rA){
      const feitas = new Set(items.map(i => i.id)), pe = rA.err.filter(n => !feitas.has(antIdQ(anA, n)));
      out.rot = "Agora"; out.tit = pe.length ? `Correção: ${pe.length} ${pe.length > 1 ? "erros vão" : "erro vai"} para o Caderno` : "Correção feita: os erros estão no Caderno";
      out.meta = `Corrigir no Caderno os erros do simulado (${pe.length})`;
      out.sub = pe.length ? "Um por um: sua marcação e o gabarito já vão preenchidos; cole o print da questão e escolha a causa." : "";
      out.acts = (pe.length ? `<button type="button" class="btn big primary" data-antcor="${esc(T + "|" + iiA)}">Corrigir ${pe.length > 1 ? `os ${pe.length} erros, um por um` : "o erro"}</button>` : "") + feito("Terminei a correção", !pe.length);
      out.form = antVerHtml(anA, rA) + (rA.err.length ? `<details class="sd-nums"><summary>Escolher pelo número (${rA.err.length - pe.length} de ${rA.err.length} no Caderno)</summary><div class="s2err">${rA.err.map(n => { const ok = feitas.has(antIdQ(anA, n)); return `<button type="button" class="ce-dot ${ok ? "ok" : "no"}" data-antreg="${esc(T + "|" + iiA + "|" + n)}" title="${esc(antDisc(anA, n))}"${ok ? " disabled" : ""}>${n}</button>`; }).join("")}</div></details>` : "");
      return out;
    }
    if (x.cum || x.k === "simg"){
      const nq = x.cum ? (pmode === "full" && parseInt(x.qf) ? parseInt(x.qf) : x.cum.n || 20) : (x.sim && x.sim.n) || qNum(x);
      out.rot = "Simulado"; out.tit = esc(x.w.replace(/\s*\(\d+ no [^)]*\)\s*$/, ""));   // "(30 no Mínimo, 40 no Completo)": a quantidade já vem na linha de baixo
      out.sub = `${nq} questões · ${fmtT(t)} · sem consulta, com cronômetro.${mc && nq ? ` Meta de ${mc.pct}%: ${metaQ(nq, mc.pct)} de ${nq}.` : ""} O resultado entra sozinho no calendário de hoje.`;
      out.acts = `<button type="button" class="btn big primary" data-${x.cum ? "cum" : "simg"}="${esc(key)}" data-sdn="${nq}">▶ Montar o simulado no Treino</button>`;
      const dr = agDraft && agDraft.key === key ? agDraft : null;
      out.form = `<details class="sd-fora"><summary>Fez fora da Central? Lance aqui</summary><form class="ag-form" data-res="${esc(key)}"><label for="ag-ok">Acertei</label><input id="ag-ok" type="number" inputmode="numeric" min="0" max="999" required value="${dr ? esc(dr.ok) : ""}" placeholder="0"><label for="ag-n">de</label><input id="ag-n" type="number" inputmode="numeric" min="1" max="999" required value="${dr ? esc(dr.n) : nq}"><button class="btn primary" type="submit">Lançar</button></form></details>`;
      out.meta = `Simulado: ${nq} questões, sem consulta`;
      return out;
    }
    if (x.red){ out.rot = "Redação"; out.sub = esc(clip(x.n || "", 220)); out.acts = `<button type="button" class="btn big primary" data-red="${esc(key)}">Abrir o corretor de redação</button>${clock}`; return out; }
    if (x.k === "fila"){ out.sub = "De cabeça antes de abrir a resposta."; out.acts = `<button type="button" class="btn big primary" data-go="caderno">▶ Abrir a revisão</button>${feito("Já fiz")}`; return out; }
    if (x.k === "fech"){ out.sub = "Cada questão errada do simulado vai para o Caderno, com a causa. No Treino, o resultado do simulado tem \"Corrigir os erros, um por um\"."; out.acts = `<button type="button" class="btn big primary" data-go="add">＋ Registrar um erro</button>${feito("Terminei a correção")}`; return out; }
    out.sub = esc(clip(x.n || "", 240)) + (qv ? ` <span class="hint">${esc(qv)}${t ? " · " + fmtT(t) : ""}</span>` : "");
    const pdia = x.k === "info" && day.cls === "exam" && (provaDe(conc) || {}).dia;   // 01/01/2027: mod_diaprova.js
    out.acts = (pdia ? `<button type="button" class="btn big primary" data-diaprova="">Marcas de tempo e regras da sala</button>` : x.tr ? `<button type="button" class="btn" data-tr="${esc(key)}">Treinar no gerador</button>` : "") + clock + feito(x.k === "info" ? "Feito" : "Concluir", !x.tr && !pdia);
    return out;
  }
  // 09/12/2026 (Próximas datas e redação na Sessão): a redação semanal do calendário (domingo) não aparecia na Sessão de hoje,
  // só no calendário fechado; agora a Sessão mostra o bloco, o passo na trilha e, depois dos blocos, o painel do dia.
  function redHoje(T){
    const di = todayIdx(); if (di < 0 || PLANX[di].d !== T || T !== today() || !planoLoaded) return null;
    const day = PLANX[di], ii = day.items.findIndex(x => x.red && !x.off); if (ii < 0) return null;
    const x = day.items[ii], r = resDe(T, ii);
    return {key:kOf({d:T, ii}), x, feito:!!feitos(T)[ii], nota:r && r.red ? r.nota : null, max:(r && r.max) || 40, min:(r && r.min) || RED_MIN, t:tOf(x) || x.tf || x.t || 0};
  }
  // correção de erro em erro: abre o próximo erro ainda fora do Caderno; false quando acabou
  function antCorProx(){
    if (!antCor) return false;
    const r = ((plano[antCor.dia] || {}).res || {})[antCor.ii], an = r && antDe(r.ant); if (!an){ antCor = null; return false; }
    const feitas = new Set(items.map(i => i.id)), pe = r.err.filter(n => !feitas.has(antIdQ(an, n)) && !antCor.feitos.has(n));
    if (!pe.length){ antCor = null; addSesRender(); return false; }
    antCor.atual = pe[0]; antCor.tot = r.err.length; antCor.faltam = pe.length;
    registrarDoAnt(antCor.dia, antCor.ii, pe[0]);
    return true;
  }
  const sdHeroIr = () => setTimeout(() => { const h = document.querySelector("#h-nuc .nuc-hero"); if (h) h.scrollIntoView({block:"start"}); }, 60);
  function renderAgora(day, comp, isToday){
    const el = $("h-agora");
    if (!isToday || !planoLoaded || !db || nucSimHero){ el.hidden = true; return; }   // 09/12/2026: dia de simulado: o passo está no painel do dia
    const cand = comp.list.filter(o => !o.opt && o.x.m !== "extra" && vis(o.x));
    const pend = cand.filter(c => !feitos(c.d)[c.ii]);
    let o = agFoco && comp.list.find(c => kOf(c) === agFoco && !feitos(c.d)[c.ii]);
    if (!o){ agFoco = null; o = pend.find(c => !adiados.has(kOf(c))) || pend[0]; }
    el.hidden = false;
    if (!o){
      const t = today();
      const hoje = []; for (const d in plano){ const p = plano[d]; for (const k in (p.res || {})) if (p.em && p.em[k] === t) hoje.push(p.res[k]); (p.livres || []).forEach(x => { if (d === t) hoje.push(x); }); }
      const qn = hoje.reduce((s,x) => s + (+x.n || 0), 0), qok = hoje.reduce((s,x) => s + (+x.ok || 0), 0), fh = feitasHoje();
      const opc = comp.list.filter(c => (c.opt || c.x.m === "extra") && !feitos(c.d)[c.ii]);
      const am = PLANX[todayIdx() + 1];
      setH(el, `<div class="ag-top"><span class="eyebrow">Hoje · ${cand.length} de ${cand.length} passos</span></div>
        <h2 class="ag-title ok">Dia concluído</h2>
        <p class="ag-note">${[fh ? `${fh} revis${fh === 1 ? "ão" : "ões"} de erro` : "", qn ? `${qok} de ${qn} questões certas (${Math.round(qok / qn * 100)}%)` : ""].filter(Boolean).join(" · ") || "Tudo marcado."}${am ? ` Amanhã: ${esc(am.tag)}.` : ""}</p>
        ${opc.length ? `<p class="hint">Sobrou tempo? ${opc.map(c => `<button type="button" class="lnk" data-foco="${esc(kOf(c))}">${esc(c.x.w.replace(/^Se sobrar tempo: /, ""))}</button>`).join(" · ")}</p>` : ""}`);
      return;
    }
    setH(el, agoraHtml(o, cand.indexOf(o) >= 0 ? cand.indexOf(o) + 1 : cand.length, cand.length, day.d));
  }
  setInterval(() => {
    if (!cron) return;
    const c = $("ag-clock"), s = Math.round((cron.fim - Date.now()) / 1000);
    if (c) c.textContent = s > 0 ? fmt(s) : "tempo!";
    if (s <= 0 && !cron.avisou){ cron.avisou = true; toast("Tempo do bloco esgotado. Feche e siga para o próximo."); }
    if (cron.prox && Date.now() >= cron.prox && s > 300){ cron.fim += 300000; cron.prox += 30 * 60000; toast("25 min de foco: pausa de 5 min. Levante, água, longe do celular. O cronômetro já somou os 5 min."); }
  }, 1000);

  // ---------- pendentes: o que ficou para trás ----------
  // 31/10/2026: depois de dias sem marcar, a lista passava de 30 blocos (5 mil px no celular); os 5 que mais valem ficam à vista
  const PEND_TOPO = 5;
  const pendLi = T => o => `<li><span class="pw"><b>${esc(o.x.w.replace(/^3º bloco: /, ""))}</b><small>${o.d === T ? "de hoje, cedeu a vaga" : "de " + br(o.d)} · ${esc(valTxt(o.x))} · ${num1(o.val)} em risco · ${fmtT(tOf(o.x))}</small></span><span class="row"><button type="button" class="btn sm" data-pfeito="${esc(kOf(o))}">Já fiz</button><button type="button" class="btn ghost sm" data-ppular="${esc(kOf(o))}">Dispensar</button></span></li>`;
  function renderPend(comp, isToday, T){
    const box = $("h-pend");
    if (!isToday || !comp.replan || !comp.fora.length){ box.hidden = true; return; }
    box.hidden = false;
    const fim = (PLANX.find(d => d.d === T) || {}).fim;
    const enc = comp.list.filter(o => o.d !== T && !o.opt).length;
    $("h-pend-n").textContent = `${comp.fora.length} na fila`;
    setH($("h-pend-body"), `<p class="hint" style="margin:0">Blocos de conteúdo que ficaram sem marcar. ${enc ? `${enc} já ${enc > 1 ? "entraram" : "entrou"} no plano de hoje, no lugar de blocos que valem menos. ` : ""}Os demais esperam aqui, na ordem do que mais vale: questões da prova que o bloco cobre × sua chance de erro na disciplina.${fim ? ` Depois de ${br(fim)} não entra assunto novo, então o que sobrar no fim desta lista fica de fora.` : ""}</p>
      <ul class="pend">${comp.fora.slice(0, PEND_TOPO).map(pendLi(T)).join("")}</ul>
      ${comp.fora.length > PEND_TOPO ? `<details class="pend-mais"><summary>Ver os outros ${comp.fora.length - PEND_TOPO}</summary><ul class="pend">${comp.fora.slice(PEND_TOPO).map(pendLi(T)).join("")}</ul></details>` : ""}
      <div class="row"><button type="button" class="btn ghost sm" data-pall="feito">Já fiz todos os dias anteriores</button><button type="button" class="btn ghost sm" data-pall="pular">Dispensar todos</button></div>`);
  }

  // ---------- render da aba ----------
  // 08/12/2026: na abertura chegavam 9 pinturas seguidas da aba Hoje (uma por coleção do banco); as que vêm do banco e do render()
  // geral agora se juntam numa só por quadro. Cliques continuam chamando renderHoje() direto.
  let rhAg = 0;
  // 22/12/2026: nos primeiros segundos, no máximo uma pintura a cada 400 ms (a primeira sai na hora); os dados chegam em rajada.
  let rhUlt = -1e4;
  function renderHojeLogo(){
    if (rhAg) return;
    const pinta = () => { rhAg = 0; isola("Hoje", renderHoje); rhUlt = performance.now(); }, falta = performance.now() < 9000 ? 400 - (performance.now() - rhUlt) : 0;
    rhAg = falta > 16 ? setTimeout(pinta, falta) : requestAnimationFrame(pinta);
  }
  function renderHoje(){
    if ($("view-hoje").hidden) return;
    $("h-full").setAttribute("aria-pressed", String(pmode === "full")); $("h-min").setAttribute("aria-pressed", String(pmode === "min")); $("h-plt").setAttribute("aria-pressed", String(pmode === "plt"));
    deslizar();
    if (typeof renderNucleo === "function") renderNucleo();
    const di = todayIdx();
    if (di < 0){ $("h-list").innerHTML = `<li class="hint">Plano não encontrado.</li>`; return; }
    const pa = provaDe(alvo()), passou = !!pa && pa.status === "ativa" && pa.data < today();
    const semProva = (!ativas().length || passou) && PLANX[di].d < today();
    $("h-semprova").hidden = !semProva;
    if (semProva) setH($("h-semprova-t"), passou ? `A prova ${esc(pa.id)} foi em ${br(pa.data)}. Na aba Provas, marque “Já fiz a prova” e cadastre a próxima: o plano do dia, a fila e o Treino passam a segui-la.` : "O plano abaixo é o da última prova. Cadastre a próxima na aba Provas: o plano do dia, a fila e o Treino passam a segui-la.");
    const day = PLANX[di], T = day.d, isToday = T === today(), comp = compor(day), st = dayStats(day, comp);
    $("h-date").textContent = `${isToday ? "Hoje" : today() < T ? "Primeiro dia do plano" : "Último dia do plano"} · ${wdOf(T)} ${br(T)}`;
    $("h-tag").textContent = comp.replan ? `${tagVis(day.tag)} · rearrumado` : tagVis(day.tag);
    $("h-time").textContent = st.mins ? `≈ ${fmtT(st.mins)} no modo ${MODO_TXT[pmode]}` : "";
    renderDesl(T, isToday);
    renderConst(T, isToday);
    $("h-pct").textContent = `${st.done} de ${st.n} feitos`;
    $("h-fill").style.width = (st.n ? st.done/st.n*100 : 0) + "%";
    setH($("h-list"), comp.list.map(o => planItem(o, isToday, "h", T)).join(""));
    $("h-sync").textContent = db ? (planoLoaded ? "Salvo na sua conta: aparece igual no celular e no computador." : "Carregando o que você já marcou…") : "Sem conexão com o banco: o que você marcar agora não fica salvo.";
    renderAgora(day, comp, isToday); renderPend(comp, isToday, T);
    if (typeof renderCheckin === "function") renderCheckin();
    renderDias(di);
    renderFila(); renderPontos(); renderBanca(); renderSim2(); renderVespera(); renderInscricao();
  }
  function renderDias(di){
    const t = today(), a = Math.max(0, planoTodo ? 0 : di - 3), b = Math.min(PLANX.length, planoTodo ? PLANX.length : di + 11);
    let tn = 0, td = 0;
    const rows = PLANX.map((d, i) => {
      const s = dayStats(d, i === di ? compor(d) : null);
      if (d.d <= t || i === di){ tn += s.n; td += s.done; }
      if (i < a || i >= b) return "";
      const past = d.d < t, cur = i === di;
      if (cur) return `<div class="pday-cur"><span class="pd">${br(d.d)} <span>${wdOf(d.d)}</span></span><span class="pt">${esc(tagVis(d.tag))}</span><span class="pp">${s.n ? `${s.done}/${s.n}` : ""} · no alto da página</span></div>`;
      return `<details class="pday${past ? " past" : ""}${d.cls ? " " + esc(d.cls) : ""}" data-day="${d.d}" ${diasAbertos.has(d.d) ? "open" : ""}>
        <summary><span class="pd">${br(d.d)} <span>${wdOf(d.d)}</span></span><span class="pt">${esc(tagVis(d.tag))}</span><span class="pp">${s.n ? `${s.done}/${s.n}` : ""}${s.mins ? ` · ${fmtT(s.mins)}` : ""}</span></summary>
        <ul class="plist">${d.items.map((x,ii) => vis(x) ? planItem({x, d:d.d, ii}, false, "a", d.d) : "").join("")}</ul></details>`;
    }).join("");
    setH($("h-days"), rows + (PLANX.length > b - a ? `<div class="row" style="padding-top:10px"><button type="button" class="btn ghost sm" data-ptodo>${planoTodo ? "Mostrar só os próximos dias" : `Mostrar o plano inteiro (${PLANX.length} dias)`}</button></div>` : ""));
    $("h-total").textContent = lsGet("v5-tudo") === "1" ? `${td} de ${tn} itens feitos até hoje · modo ${MODO_TXT[pmode]}` : "";
  }
  const diasAbertos = new Set();
  function renderFila(){
    const q = batch(), box = $("h-queue"), venc = items.filter(i => status(i).k === "due").length;
    $("h-qcount").textContent = q.length ? (venc > q.length ? `lote de ${q.length} · ${venc} vencidos` : `${q.length} para hoje`) : "";
    if (!q.length){
      const next = items.filter(i => !i.dominada && naVez(i)).map(i => i.proxima_revisao).sort()[0];
      setH(box, `<div class="hint">${db ? (venc ? `Lote de hoje concluído. Restam ${venc} para os próximos dias.` : items.length ? (next ? `Fila zerada. Próxima revisão em ${br(next)}.` : "Todos os erros estão dominados.") : "Nenhum erro registrado ainda.") : "Carregando o caderno…"}</div>${venc ? `<div class="row"><button class="btn sm" type="button" data-mais="10">Fazer mais 10 agora</button></div>` : ""}`);
      return;
    }
    const by = {}; q.forEach(i => by[i.disciplina] = (by[i.disciplina]||0) + 1);
    const esp = q.filter(wantsMirror).length;
    setH(box, `<div class="dist">${Object.entries(by).sort((a,b) => b[1]-a[1]).map(([d,n]) => `<span>${esc(d)} <b>${n}</b></span>`).join("")}</div>`
      + (esp ? `<div class="hint">${esp} ${esp > 1 ? "delas vêm" : "vem"} como questão espelho.</div>` : "")
      + `<div class="row"><button class="btn primary" type="button" data-go="caderno">Revisar agora</button></div>`);
  }
  // Pontos em risco = pontos da disciplina na prova × chance de erro medida (simulados, gerador e blocos lançados).
  function renderPontos(){
    const a = alvo(), rows = perf().sort((x,y) => y.risco - x.risco || y.pts - x.pts), maxW = Math.max(...rows.map(r => r.pts));
    const pct = (x,y) => Math.round(x/y*100) + "%", un = a === "PC-PR" ? "" : " pts";
    setH($("h-pontos"), rows.map(r => `<div class="prow">
      <div class="ph"><span class="name" title="${esc(r.d)}">${esc(r.d)}</span><span class="val">~${num1(r.risco)} de ${r.pts}${un}</span></div>
      <div class="ptrack" style="width:${r.pts/maxW*100}%" aria-hidden="true"><div class="pfill" style="width:${(1 - r.est)*100}%"></div></div>
      <div class="pm"><span>${[r.sims.map(x => `${x.nome} ${x.ok}/${x.tot}`).join(" · ") + (r.grupo && r.sims.length ? " (Direitos juntos)" : ""), r.bn ? `lançadas ${num1(r.bok).replace(",0","")}/${num1(r.bn).replace(",0","")} (${pct(r.bok, r.bn)})` : "", r.gn ? `gerador ${r.gok}/${r.gn}` : "", r.rn ? `revisões ${r.rok}/${r.rn}` : "", r.abertos ? `${r.abertos} erro${r.abertos > 1 ? "s" : ""} em revisão` : ""].filter(Boolean).join(" · ") || "sem dados"}${r.n < 5 ? ` · <b>poucos dados</b>` : ""}</span><button class="btn ghost sm" type="button" data-train-disc="${esc(r.d)}">Treinar</button></div>
    </div>`).join(""));
    const tot = rows.reduce((s,r) => s + r.risco, 0), soma = rows.reduce((s,r) => s + r.pts, 0);
    const coberto = rows.filter(r => r.n >= 5).reduce((s,r) => s + r.pts, 0);
    const prev = coberto >= soma * 0.6 ? `Previsão atual: cerca de ${Math.round(soma - tot)} de ${soma}${a === "PC-PR" ? " questões" : " pontos"}.` : `A previsão de nota aparece quando disciplinas que somam 60% da prova tiverem 5 ou mais questões feitas (hoje: ${coberto} de ${soma}).`;
    $("h-pontos-note").textContent = `Barra = peso da disciplina na prova; parte vermelha = chance de erro medida nos simulados, no gerador e nas questões que você lança. Com menos de 5 questões, conta como 50%. ${prev}`;
    renderMeta(rows);
    const sel = $("lv-disc");
    if (sel && sel.dataset.a !== a){ sel.dataset.a = a; sel.innerHTML = Object.keys(EDITAL[a]).map(d => `<option>${esc(d)}</option>`).join(""); }
  }
  // Meta da prova da vez: previsão por bloco (acertos esperados = questões × chance de acerto medida) e os simulados lançados.
  function renderMeta(rows){
    const a = alvo(), m = metaDe(a), box = $("h-meta");
    if (!box) return;
    box.hidden = !m; if (!m) return;
    const P = {}; rows.forEach(r => P[r.d] = r);
    const tot = Object.values(EDITAL[a]).reduce((s, x) => s + x, 0);
    const mp = (v5MapaDados() || {bl:[]}).bl;   // v729: o mesmo número do Hoje (um dizia 15, o outro 16)
    const linhas = m.blocos.map(b => {
      const q = qBloco(a, b), cob = b.discs.every(d => P[d] && P[d].n >= 5), prev = (mp.find(y => y.nome === b.nome) || {}).i ?? b.discs.reduce((s, d) => s + (P[d] ? P[d].pts - P[d].risco : 0), 0);
      return `<div class="mrow"><span class="n">${esc(b.nome)} <b>${cob ? `~${Math.round(prev)}/${q}` : `—/${q}`}</b></span><span class="v">meta ${b.meta}${b.min ? ` · mín. ${b.min}` : ""}</span>${cob ? situacao(a, b, prev, q) : `<span class="chip">poucos dados</span>`}</div>`;
    }).join("");
    const t = today(), sims = blocosLancados().filter(x => x.d === "SIM" && x.c === a && x.n >= 10).sort((x, y) => x.dia.localeCompare(y.dia));
    const prox = PLANX.find(dy => dy.d >= t && dy.items.some(i => (i.k === "simg" || i.k === "ant") && i.sim && i.sim.c === a));
    const hist = sims.length ? `Simulados: ${sims.map(s => `${br(s.dia)} <b class="${s.ok / s.n >= m.pct / 100 - 1e-9 ? "ok" : ""}">${s.ok}/${s.n}</b> (${Math.round(s.ok / s.n * 100)}%)`).join(" · ")}`
      : `Nenhum simulado lançado ainda.${prox ? ` O próximo é em ${br(prox.d)}.` : ""}`;
    const feitas = new Set(items.map(i => i.id));
    const ants = sims.filter(s => s.ant && Array.isArray(s.err) && antDe(s.ant)).map(s => {
      const an = antDe(s.ant), r = ((plano[s.dia] || {}).res || {})[s.ii] || {}, por = r.por || {};
      const blocos = m.blocos.map(b => { let bo = 0, bn = 0; b.discs.forEach(d => { if (por[d]){ bo += +por[d][0]; bn += +por[d][1]; } }); return bn ? `<div class="mrow"><span class="n">${esc(b.nome)} <b>${bo}/${bn}</b></span><span class="v">meta ${metaQ(bn, b.meta / qBloco(a, b) * 100)}${b.min ? ` · mín. ${metaQ(bn, b.min / qBloco(a, b) * 100)}` : ""}</span>${situacao(a, b, bo, bn)}</div>` : ""; }).join("");
      const ids = s.err.map(n => antPref(an) + "-q" + String(n).padStart(3, "0")), ja = ids.filter(id => feitas.has(id)).length;
      return `<details class="box antbox" ${ja < ids.length ? "open" : ""}><summary><b>${br(s.dia)} · ${esc(an.nome)}: ${s.ok} de ${s.n}</b></summary>
        <div class="mrows">${blocos}</div>
        ${s.err.length ? `<b>${s.err.length} erradas · ${ja} no Caderno</b>
        <div class="s2err">${s.err.map((n, k) => `<button type="button" class="ce-dot ${feitas.has(ids[k]) ? "ok" : "no"}" data-antreg="${esc(s.dia + "|" + s.ii + "|" + n)}" title="${esc(antDisc(an, n))} · marcou ${esc((s.resp || "")[n - 1] || "?")}, gabarito ${esc(lerCartao(an.gab, antTotal(an))[n - 1] || "?")}" ${feitas.has(ids[k]) ? "disabled" : ""}>${n}</button>`).join("")}</div>
        <span class="hint">${ja < ids.length ? "Toque no número para registrar o erro: disciplina, sua marcação e o gabarito já vão preenchidos; cole o print da questão e o Claude lê o resto." : "Todos os erros dessa prova estão no Caderno."}</span>` : `<span class="hint">Nenhum erro.</span>`}</details>`;
    }).join("");
    setH(box, `<div class="mh"><b>${dgLista().length ? "Metas em degraus" : `Meta: ${m.pct}% nos simulados`}</b><span class="hint">${metaTot(m, tot)} de ${tot}</span></div>${dgHtml()}
      <div class="mrows">${linhas}</div><p class="hint" style="margin:0">~ = acertos previstos hoje pelo que você já fez.</p>
      <p class="hint mhist">${hist}</p>${ants}
      ${m.texto ? `<p class="hint" style="margin:0">${esc(m.texto)} ${esc(metaTxt(a).replace(/^Meta: [^.]+\.\s*/, ""))}</p>` : ""}`);
  }
  // Raio-X da banca: assuntos em ordem de questões esperadas na prova (peso da disciplina × incidência histórica).
  function bancaTop(){
    const a = alvo(), ed = EDITAL[a], P = perfMap(), out = [];
    const I = INCIDS[a]; if (!I) return out;
    for (const d in I){
      const q = ed[d] || 0, tot = I[d].reduce((s,x) => s + (x[1] || 0), 0);
      I[d].forEach(([as, p]) => { if (p) out.push({d, as, p, exp: q * p / tot, risco: q * p / tot * (P[d] ? 1 - P[d].est : 0.5)}); });
    }
    return out.filter(r => !DISC_FORA_ESTUDO.has(r.d)).sort((x,y) => y.exp - x.exp);
  }
  let bancaOrd = "exp";
  function renderBanca(){
    const panel = $("h-banca-panel"), all = bancaTop();
    panel.hidden = !all.length; if (!all.length) return;
    const fz = INC_FONTE[alvo()]; if (fz) $("h-banca-note").textContent = `Questões esperadas = peso da disciplina no edital × incidência do assunto nas ${fz[2]}. A parte vermelha é a sua chance de erro na disciplina. Assunto do edital sem histórico na banca não aparece aqui.`;
    const rows = all.slice().sort((x,y) => y[bancaOrd] - x[bancaOrd]).slice(0, 10), mx = Math.max(...rows.map(r => r.exp));
    setH($("h-banca"), `<div class="lote-seg" role="group" aria-label="Ordem"><button type="button" data-bord="exp" aria-pressed="${bancaOrd === "exp"}">mais cobrados</button><button type="button" data-bord="risco" aria-pressed="${bancaOrd === "risco"}">onde eu perco mais</button></div>`
      + rows.map(r => `<div class="prow"><div class="ph"><span class="name" title="${esc(r.as)}">${esc(r.as)}</span><span class="val">≈ ${num1(r.exp)} q</span></div>
        <div class="ptrack" style="width:${Math.max(6, r.exp/mx*100)}%" aria-hidden="true"><div class="pfill" style="width:${r.exp ? r.risco/r.exp*100 : 0}%"></div></div>
        <div class="pm"><span>${esc(r.d)} · ${String(r.p).replace(".", ",")}% da disciplina · ~${num1(r.risco)} em risco${(focoDe(alvo(), r.d, r.as) || {}).in ? " · foco 80%" : ""}</span><button class="btn ghost sm" type="button" data-train-as="${esc(r.d)}|${esc(r.as)}">Treinar</button>${(() => { const b = bzDoAssunto0(r.d, r.as); return b ? `<button class="btn ghost sm" type="button" data-bz-abre-ass="${esc(r.d)}|${esc(r.as)}">💡 ${bzDoAss(r.d, r.as).length} bizu${bzDoAss(r.d, r.as).length > 1 ? "s" : ""}</button>` : ""; })()}</div></div>`).join(""));
  }
  function trainDisc(d){
    const a = alvo(); G.conc = CONC[a] ? a : Object.keys(CONC)[0]; G.disc = d; G.sel = new Set(); $("g-custom").value = ""; setMode("assunto");
    setTab("gerador"); window.scrollTo({top:0, behavior:"smooth"});
  }
  function setPMode(m){ pmode = m; lsSet("cad-plano-modo", m); renderHoje(); }
  const achar = key => { const [d, ii] = key.split("#"); const day = PLANX.find(x => x.d === d); return day && day.items[+ii] ? {x:day.items[+ii], d, ii:+ii} : null; };
  $("h-full").addEventListener("click", () => setPMode("full"));
  $("h-min").addEventListener("click", () => setPMode("min"));
  $("h-plt").addEventListener("click", () => setPMode("plt"));
  document.addEventListener("click", e => { if (e.target.closest("#h-const-plt")) setPMode("plt"); });
  $("view-hoje").addEventListener("change", e => { const b = e.target; if (b.dataset && b.dataset.pd) setFeito(b.dataset.pd, +b.dataset.pi, b.checked, b.dataset.pd < today() && !b.closest("#h-list") ? b.dataset.pd : null); });
  $("view-hoje").addEventListener("input", e => {
    const f = e.target.closest("form.ag-form"); if (f) agDraft = {key:f.dataset.res, ok:$("ag-ok").value, n:$("ag-n").value};
    const fa = e.target.closest("form.ant-form");
    if (fa){ const o = achar(fa.dataset.ant), a = o && antDe(o.x.ant); antDraft = {key:fa.dataset.ant, txt:$("ant-resp").value};
      if (a && fa.querySelector(".fr")){ const f = frLer(fa.dataset.ant, antQtd(a)); f.r = respAnt(a, antDraft.txt).map(c => c || ""); f.i = Math.max(0, f.r.findIndex(c => !c)); frGuardar(); frPinta(fa); }
      else if (a) $("ant-cont").textContent = `Li ${respAnt(a, antDraft.txt).filter(Boolean).length} de ${antQtd(a)}`; }
  });
  $("view-hoje").addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.day){ d.open ? diasAbertos.add(d.dataset.day) : diasAbertos.delete(d.dataset.day); } }, true);
  $("view-hoje").addEventListener("submit", e => {
    const f = e.target;
    if (f.classList.contains("ag-form")){
      e.preventDefault();
      const o = achar(f.dataset.res), n = +$("ag-n").value, ok = +$("ag-ok").value;
      if (!o) return;
      if (!(n >= 1) || !(ok >= 0) || ok > n || Math.floor(n) !== n || Math.floor(ok) !== ok){ toast("Confira: acertos de 0 até o total de questões."); $("ag-ok").focus(); return; }
      agDraft = null; agFoco = null; if (cron && cron.key === f.dataset.res) cron = null;
      setRes(o.d, o.ii, n, ok, o.x, (o.x.tr && o.x.tr.c) || (o.x.sim && o.x.sim.c) || concDoDia(PLANX.find(x => x.d === o.d)));
      toast(`Lançado: ${ok} de ${n} (${Math.round(ok / n * 100)}%).`);
    } else if (f.classList.contains("ant-form")){
      e.preventDefault();
      const o = achar(f.dataset.ant), a = o && antDe(o.x.ant); if (!a) return;
      const comFolha = !!f.querySelector(".fr");
      if (comFolha){ const fl = frLer(f.dataset.ant, antQtd(a)), fal = fl.r.filter(c => !c).length;
        if (fal){ fl.i = fl.r.findIndex(c => !c); frPinta(f); toast(`Faltam ${fal} ${fal > 1 ? "questões" : "questão"} na folha. Marque a letra ou toque em "Em branco".`); const at = f.querySelector(".fr-ent"); if (at) at.scrollIntoView({block:"center"}); return; }
        $("ant-resp").value = frTxt(a, fl.r); }
      const c = corrigirAnt(a, $("ant-resp").value);
      if (c.lidas < c.Q){ $("ant-cont").textContent = `Li ${c.lidas} de ${c.Q}. Complete até ${c.Q} para corrigir (use - nas que deixou em branco).`; $("ant-resp").focus(); return; }
      antDraft = null; agFoco = null; if (cron && cron.key === f.dataset.ant){ cron = null; lsSet("ag-cron", ""); }
      if (comFolha){ fr = null; lsSet("ant-fr", ""); }
      savePlano(o.d, p => {
        p.res = p.res || {}; p.res[o.ii] = {n:c.N, ok:c.ok, d:o.x.d, c:a.c, ant:a.id, por:c.por, err:c.err, resp:c.resp};
        p.feitos = p.feitos || {}; p.em = p.em || {}; p.feitos[o.ii] = true; p.em[o.ii] = today();
      });
      const mt = metaDe(a.c);
      toast(`Corrigido: ${c.ok} de ${c.N} (${Math.round(c.ok / c.N * 100)}%)${mt ? ` · meta ${metaQ(c.N, mt.pct)}` : ""}.${nucSimHero ? " Agora a correção, no painel do dia." : " Os erros estão na caixa da meta."}`);
      if (nucSimHero) sdHeroIr(); else setTimeout(() => { const m = $("h-meta"); if (m && !m.hidden) m.scrollIntoView({behavior:"smooth", block:"start"}); }, 300);
    } else if (f.id === "lv-form"){
      e.preventDefault();
      const n = +$("lv-n").value, ok = +$("lv-ok").value, disc = $("lv-disc").value;
      if (!(n >= 1) || !(ok >= 0) || ok > n){ toast("Confira: acertos de 0 até o total de questões."); return; }
      savePlano(today(), p => { (p.livres = p.livres || []).push({n, ok, disc, c:alvo()}); });
      f.reset(); toast(`Lançado em ${disc}: ${ok} de ${n}.`);
    }
  });
  $("view-hoje").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const ds = b.dataset;
    if (ds.frl || ds.frq || ds.frv){
      const form = b.closest("form.ant-form"), o = form && achar(form.dataset.ant), a = o && antDe(o.x.ant); if (!a) return;
      const f = frLer(form.dataset.ant, antQtd(a)), Q = f.r.length;
      if (ds.frl){ f.r[f.i] = f.r[f.i] === ds.frl && ds.frl !== "-" ? "" : ds.frl; frGuardar(); if (f.r[f.i] && f.i < Q - 1) f.i++; }
      else if (ds.frq) f.i = Math.min(Q - 1, Math.max(0, +ds.frq));
      else f.i = Math.min(Q - 1, Math.max(0, f.i + (+ds.frv)));
      frPinta(form); return;
    }
    if (ds.antcor){ const [dia, ii] = ds.antcor.split("|"); antCor = {dia, ii:+ii, feitos:new Set()}; if (!antCorProx()) toast("Todos os erros dessa prova já estão no Caderno."); return; }
    if (ds.go === "caderno"){ setTab("caderno"); setTimeout(() => $("review").scrollIntoView({behavior:"smooth", block:"start"}), 50); }
    else if (ds.go === "add"){ setTab("caderno"); $("export-panel").hidden = true; $("add-panel").hidden = false; setTimeout(() => $("add-panel").scrollIntoView({behavior:"smooth", block:"start"}), 50); }
    else if (ds.go === "sim2"){ if (!sim2) sim2Edit = true; renderSim2(); $("h-sim2").scrollIntoView({behavior:"smooth", block:"start"}); }
    else if (ds.trainDisc){ trainDisc(ds.trainDisc); }
    else if (ds.trainAs){ const i = ds.trainAs.indexOf("|"); treinaBloco({disc:ds.trainAs.slice(0, i), a:ds.trainAs.slice(i + 1)}); }
    else if (ds.bord){ bancaOrd = ds.bord; renderBanca(); }
    else if (ds.mais){ lsSet("cad-lote-extra", today() + "|" + (loteExtra() + (+ds.mais))); render(); }
    else if (ds.flash){ if (typeof abrirFlash === "function") abrirFlash(achar(ds.flash)); }
    else if (ds.foco){ agFoco = ds.foco; adiados.delete(ds.foco); renderHoje(); $("h-agora").scrollIntoView({behavior:"smooth", block:"center"}); }
    else if (ds.feito){ const o = achar(ds.feito); if (o){ agFoco = null; if (cron && cron.key === ds.feito) cron = null; setFeito(o.d, o.ii, true); } }
    else if (ds.adiar){ adiados.add(ds.adiar); agFoco = null; renderHoje(); }
    else if (ds.cron){ cron = ds.cron === "stop" ? null : {key:ds.cron, fim:Date.now() + (+ds.min) * 60000, prox:(+ds.min) >= 40 && !ds.sp ? Date.now() + 25 * 60000 : 0}; lsSet("ag-cron", cron ? JSON.stringify(cron) : ""); $("h-agora")._h = null; renderHoje(); }
    else if (ds.tr){ const o = achar(ds.tr); if (o && o.x.tr){ const t = o.x.tr; G.conc = CONC[t.c] ? t.c : alvo(); G.disc = t.d; G.sel = new Set(t.a ? [t.a] : []); $("g-custom").value = ""; G.fx = (o.x.fx || []).length ? {k:G.conc + "|" + t.d + "|" + (t.a || ""), fx:o.x.fx} : null; setMode("assunto"); setTab("gerador"); window.scrollTo({top:0, behavior:"smooth"}); } }
    else if (ds.red){ const o = achar(ds.red); if (o){ const r = resDe(o.d, o.ii), d = r && r.red && redDocs.find(y => y.id === r.red);
      if (d){ R.ver = JSON.parse(JSON.stringify(d)); R.conc = d.concurso || RED_CONC; R.fase = "ver"; redAbrir(null); }
      else redAbrir({key:ds.red, d:o.d, ii:o.ii, w:o.x.w, conc:o.x.rc || RED_CONC, prop:o.x.red === "nova" ? "nova" : o.x.red}); } }
    else if (ds.simg){ const o = achar(ds.simg); if (o && o.x.sim){ const m = o.x.sim; G.conc = m.c; setOpt($("g-sqtd"), +ds.sdn || m.n); simCal = ds.simg; $("g-stempo").value = String(m.t); setMode("sim"); setTab("gerador"); window.scrollTo({top:0, behavior:"smooth"}); } }
    else if (ds.cum){ const o = achar(ds.cum); if (o && o.x.cum){ const m = o.x.cum; G.conc = CONC[m.c] ? m.c : alvo(); setOpt($("g-sqtd"), +ds.sdn || m.n || 20); simCal = ds.cum; $("g-stempo").value = tempoProva(G.conc); $("g-cum").checked = true; setMode("sim"); setTab("gerador"); window.scrollTo({top:0, behavior:"smooth"}); } }
    else if (ds.con){ abrirContraste(); }
    else if (ds.pfeito){ const o = achar(ds.pfeito); if (o) setFeito(o.d, o.ii, true, o.d); }
    else if (ds.ppular){ const o = achar(ds.ppular); if (o) setPulado(o.d, o.ii); }
    else if (ds.pall){
      const di = todayIdx(), T = PLANX[di].d, pend = pendentes(T, perfMap()).filter(o => o.d < T), dias = [...new Set(pend.map(o => o.d))];
      dias.forEach(d => savePlano(d, p => { pend.filter(o => o.d === d).forEach(o => { if (ds.pall === "feito"){ (p.feitos = p.feitos || {})[o.ii] = true; (p.em = p.em || {})[o.ii] = d; } else (p.pulados = p.pulados || {})[o.ii] = true; }); }));
      toast(ds.pall === "feito" ? "Blocos anteriores marcados como feitos." : "Blocos anteriores dispensados.");
    }
    else if (b.hasAttribute("data-ptodo")){ planoTodo = !planoTodo; renderHoje(); }
  });

  // ---------- plano automático: prova cadastrada sem plano pronto ----------
  // Dias de prova arquivada (de hoje em diante) saem do plano. Cada prova "em estudo" sem dias no plano
  // pronto ganha um ciclo de estudos do dia seguinte ao fim do plano anterior até a data da prova:
  // disciplinas em rodízio pelo peso no edital (questões × pontos), assuntos na ordem do edital,
  // simulado no sábado, revisão no domingo, véspera e dia da prova. É determinístico: o mesmo cadastro
  // gera sempre os mesmos dias, então o que você marca (por índice do item) não se perde.
  const TEMPOS_Q = [2, 3, 4, 5.25];
  function rodizio(p, n){
    const w = Object.keys(p.edital).map(d => ({d, w:p.edital[d] * pesoQ(p.id, d), c:0})), tot = w.reduce((s, x) => s + x.w, 0), out = [];
    if (!w.length) return out;
    for (let i = 0; i < n; i++){ w.forEach(x => x.c += x.w); const m = w.reduce((a, b) => b.c > a.c ? b : a); m.c -= tot; out.push(m.d); }
    return out;
  }
  function planoAuto(p, ini){
    const dias = [], n = diffDays(ini, p.data) + 1;
    if (n <= 0) return dias;
    const seq = rodizio(p, n * 2), vez = {}, banca = p.banca || "da prova";
    const topico = d => { const l = (p.disc || {})[d] || [], k = vez[d] = (vez[d] || 0) + 1; return l.length ? l[(k - 1) % l.length] : "revisão geral da disciplina"; };
    const fila = tf => ({w:"Caderno de Erros: lote do dia", n:"", t:15, tf, m:"min", d:"CAD", k:"fila", qm:"", qf:""});
    const fech = () => ({w:"Fechamento: registrar os erros do dia no Caderno", n:"Com a causa: lacuna, confusão ou leitura.", t:10, tf:10, m:"min", d:"CAD", k:"fech", qm:"", qf:""});
    const qd = p.questoes || Object.values(p.edital).reduce((s, x) => s + x, 0);
    const tq = p.minutos && qd ? TEMPOS_Q.reduce((a, b) => Math.abs(b - p.minutos / qd) < Math.abs(a - p.minutos / qd) ? b : a) : 3;
    const ns = Math.min(qd || 20, 60), ms = Math.round(ns * tq);
    const top = Object.keys(p.edital).sort((a, b) => p.edital[b] * pesoQ(p.id, b) - p.edital[a] * pesoQ(p.id, a))[0];
    let si = 0;
    for (let i = 0; i < n; i++){
      const d = addDays(ini, i), wd = new Date(d + "T12:00:00-03:00").getUTCDay(), base = {d, c:p.id, f:"AUTO", auto:true, cls:""};
      if (d === p.data){
        dias.push(Object.assign(base, {tag:`Prova: ${p.id}`, cls:"exam", items:[
          {w:`${qd} questões${p.minutos ? " em " + fmtT(p.minutos) : ""}, ${p.alts || 5} alternativas`, n:Object.entries(p.edital).map(([k, v]) => `${k} ${v}${pesoQ(p.id, k) > 1 ? ` (vale ${pesoQ(p.id, k)})` : ""}`).join(" · "), t:0, tf:0, m:"min", d:"SIM", k:"info", qm:"", qf:""},
          {w:"Comece pela disciplina que mais vale", n:`${top}. Nenhuma em branco; uma marca por questão.`, t:0, tf:0, m:"min", d:"SIM", k:"info", qm:"", qf:""}]}));
      } else if (d === addDays(p.data, -1)){
        dias.push(Object.assign(base, {tag:`Véspera: ${p.id}`, items:[
          {w:"Caderno de Erros: tudo o que não está dominado", n:"O modo véspera traz para hoje as revisões que cairiam até a prova.", t:45, tf:60, m:"min", d:"CAD", k:"fila", qm:"", qf:""},
          {w:"Revisão leve: lei seca e fichas dos assuntos em que você mais erra", n:"No máximo 1 hora. Nenhum conteúdo novo.", t:30, tf:45, m:"min", d:"ALL", k:"rev", qm:"", qf:""}]}));
      } else if (wd === 6 && n - i > 2){
        si++;
        dias.push(Object.assign(base, {tag:`Simulado ${si}`, cls:"sim", items:[
          {w:`Simulado ${si}: ${ns} questões no formato da prova`, n:`Na proporção do edital, ${p.alts || 5} alternativas, banca ${banca}. O gerador monta na aba Treino.`, t:ms, tf:ms, m:"min", d:"SIM", k:"simg", qm:`${ns} q`, qf:`${ns} q`, sim:{c:p.id, n:ns, t:tq}},
          {w:"Correção ativa: cada erro no Caderno, com a causa", n:"Erro que se repete vira prioridade da semana.", t:60, tf:60, m:"min", d:"CAD", k:"fech", qm:"", qf:""}]}));
      } else if (wd === 0 && i > 0){
        dias.push(Object.assign(base, {tag:"Revisão da semana", items:[fila(30),
          {w:"Revisão espaçada: os assuntos que você errou na semana", n:"Releia a regra de cada erro e a lei seca do ponto. Nada de conteúdo novo.", t:40, tf:60, m:"min", d:"ALL", k:"rev", qm:"", qf:""},
          {w:"Questões: erros da semana", n:`Banca ${banca}, só dos assuntos em que você errou.`, t:20, tf:30, m:"min", d:"ALL", k:"q", qm:"15 q", qf:"25 q"}]}));
      } else {
        let A = seq[2 * i], B = seq[2 * i + 1];
        if (B === A){ const o = seq.slice(2 * i + 2).find(x => x !== A); if (o) B = o; }
        const ta = topico(A), tb = B !== A ? topico(B) : topico(A);
        // Método 2.0 (14/10/2026): questões ANTES da teoria; a teoria é dirigida pelo que as questões mostraram.
        // Mínimo ≈ 1h30 (fila 15 + questões 40 + teoria 25 + fechamento 10); Completo ≈ 3h (dois blocos).
        dias.push(Object.assign(base, {tag:`Ciclo · ${A}`, items:[fila(20),
          {w:`Questões primeiro: ${A}, ${ta}`, n:`Banca ${banca}, só este assunto. Antes de ler teoria: o erro mostra o que estudar. Cada erro vai para o Caderno com a causa.`, t:40, tf:50, m:"min", d:"D:" + A, k:"q", qm:"20 q", qf:"30 q"},
          {w:`Teoria dirigida: ${A}, ${ta}`, n:"Só o que as questões mostraram que você não sabe: lei seca, ficha da aba Fichas ou teoria trazida para o projeto. Regra geral, exceções e o que a banca troca.", t:25, tf:35, m:"min", d:"D:" + A, k:"base", qm:"", qf:"", tr:{c:p.id, d:A, a:ta}},
          {w:`Questões: ${B}, ${tb}`, n:`Segundo bloco do dia, só no modo Completo. Banca ${banca}, só este assunto.`, t:0, tf:40, m:"full", d:"D:" + B, k:"q", qm:"", qf:"25 q"},
          {w:`Teoria dirigida: ${B}, ${tb}`, n:"Só o que você errou no segundo bloco.", t:0, tf:25, m:"full", d:"D:" + B, k:"base", qm:"", qf:"", tr:{c:p.id, d:B, a:tb}},
          fech()]}));
      }
    }
    return dias;
  }
  // ---------- prova arquivada no meio do plano ----------
  // 31/10/2026: antes, o dia de uma prova arquivada sumia inteiro (levando junto o bloco de outra prova do mesmo dia) e a aba Hoje
  // caía no último dia do plano. Agora o item da prova arquivada fica escondido (off), sem mudar a posição dos outros (as marcações
  // são guardadas pela posição); o bloco do Completo sobe para o Mínimo se o do Mínimo saiu; e o dia que fica sem conteúdo vira
  // revisão cumulativa da prova em estudo seguinte. Prova de um item: tr.c, sim.c, rc, cum.c ou ic (aviso sobre uma prova).
  const concItem = x => (x.tr && x.tr.c) || (x.sim && x.sim.c) || x.rc || (x.cum && x.cum.c) || x.ic || "";
  const CONTEUDO = new Set(["bloco", "q", "rev", "base", "simg", "ant", "ficha", "flash", "sim"]);
  function proxEmEstudo(dd){ const at = ativas().filter(p => p.data >= dd); return (at.find(p => p.principal) || at[0] || {id:alvo()}).id; }
  function semArquivadas(d){
    const fora = c => !!c && !noPlano(c), dc = concDoDia(d), diaFora = fora(dc);
    if (!diaFora && !d.items.some(x => fora(concItem(x)))) return d;
    // 19/11/2026 (pedido dele: "vou fazer [o TRF3], só não vou dedicar tempo de estudo"): prova arquivada com `faz_prova` no banco
    // mantém a véspera e o dia da prova (avisos, tag e cor); os dias de estudo dela continuam fora do plano.
    const pf = provaDe(dc), fp = diaFora && !!pf && !!pf.faz_prova && d.d >= addDays(pf.data, -1) && d.d <= pf.data;
    const items = d.items.map(x => fora(concItem(x)) || (diaFora && x.k === "info" && !concItem(x) && !fp) ? Object.assign({}, x, {off:true}) : x);
    const vivos = items.filter(x => !x.off), cont = vivos.filter(x => CONTEUDO.has(x.k));
    const c = diaFora ? (concItem(cont.find(x => concItem(x) && !fora(concItem(x))) || {}) || proxEmEstudo(d.d)) : dc;
    if (items.some(x => x.off && x.k === "bloco" && x.m === "min") && !vivos.some(x => x.k === "bloco" && x.m === "min")){
      const i = items.findIndex(x => !x.off && x.k === "bloco");
      if (i >= 0) items[i] = Object.assign({}, items[i], {m:"min", t:Math.max(items[i].t || 0, 60), qm:items[i].qm || "20 q"});
    }
    const blocos = items.filter(x => !x.off && x.k === "bloco").map(x => x.tr ? x.tr.d : x.w);
    const out = Object.assign({}, d, {c, items});
    if (fp){ out.tag = d.tag; if (d.d !== pf.data) out.cls = ""; }
    // 19/11/2026: a tag não cita mais a prova que saiu ("Revisão · TJ-SP Escrevente (sem TRF3 Técnico Suporte)")
    else if (diaFora){ out.cls = ""; out.tag = cont.length && blocos.length ? "Ciclo · " + blocos.join(" + ") : "Revisão cumulativa · " + c; }
    // só o Português diário não segura o dia: sem bloco, simulado ou revisão, entra a revisão cumulativa
    if (!(fp && d.d === pf.data) && !vivos.some(x => ["bloco", "simg", "ant", "ficha", "flash", "sim", "rev", "base"].includes(x.k) || (x.k === "q" && x.cum))){
      const extra = [
        {w:"Revisão cumulativa: questões de tudo o que você já estudou", n:`O Treino mistura os assuntos que você já marcou como feitos no plano e os erros do Caderno, na proporção do edital de ${c}.`, t:30, tf:50, m:"min", d:"ALL", k:"q", qm:"20 q", qf:"35 q", cum:{c, n:20}},
        {w:"Recuperação: a regra de cada erro da semana, de memória", n:"Para cada erro, escreva a regra sem olhar (uma linha) e só então confira na lei seca ou na ficha.", t:20, tf:40, m:"min", d:"ALL", k:"rev", qm:"", qf:""}];
      if (!vivos.some(x => x.k === "fila")) extra.unshift({w:"Caderno de Erros: lote do dia", n:"", t:15, tf:30, m:"min", d:"CAD", k:"fila", qm:"", qf:""});
      const iF = d.d > today() ? items.findIndex(x => x.k === "fech" && !x.off) : -1;   // hoje: no fim, para não mexer na posição do que já foi marcado
      items.splice(iF < 0 ? items.length : iF, 0, ...extra);
    }
    return out;
  }
  function completarPlano(base){
    const t = today(), out = base.map(d => d.d < t ? d : semArquivadas(d));
    // 19/11/2026 (pedido dele: "dos arquivados, só não vou fazer a PM SC; o restante eu vou, mas o plano segue com o TJ exclusivo"):
    // prova arquivada com `faz_prova` não ganha dia de estudo, mas o dia dela vira dia de prova e a véspera ganha o aviso.
    PROVS.filter(p => p.status === "arquivada" && p.faz_prova && p.data >= t).forEach(p => {
      const hora = p.hora ? ` · ${p.hora}` : "";
      const info = (w, n) => ({w, n, t:0, tf:0, m:"min", d:"SIM", k:"info", qm:"", qf:"", pf:p.id});
      out.forEach((d, i) => {
        if (concDoDia(d) === p.id || concDoDia(base[i]) === p.id || d.items.some(x => x.pf === p.id)) return;
        if (d.d === p.data) out[i] = Object.assign({}, d, {tag:`Prova: ${p.id}`, cls:"exam", items:[info(`Prova da ${p.id} hoje${hora}`, "Feita com a base do TJ-SP, sem estudo dedicado. Confira local e horário no site da banca antes de sair. O que der do plano abaixo fica para depois da prova, sem culpa."), ...d.items]});
        else if (d.d === addDays(p.data, -1)) out[i] = Object.assign({}, d, {items:[info(`Prova da ${p.id} amanhã${hora}`, "Confira hoje o local e o horário no site da banca e separe documento com foto. Durma cedo: o sono também é revisão."), ...d.items]});
      });
    });
    let fim = out.length ? out[out.length - 1].d : addDays(t, -1);
    const comPlano = new Set(out.map(concDoDia));
    ativas().forEach(p => {
      if (comPlano.has(p.id) || p.data <= fim) return;
      let ini = addDays(fim, 1);
      if (p.inicio && p.inicio > ini) ini = p.inicio;
      if (ini > p.data) return;
      out.push(...planoAuto(p, ini)); fim = p.data;
    });
    return out;
  }

  // ---------- Simulado 2: lançamento e ajuste de 05 a 08/10 ----------
  // Metas e regras vêm da aba Método do Raio-X do Simulado 1: [disciplina, código, questões, acertos no Sim. 1, meta no Sim. 2].
  const METAS = [["Língua Portuguesa","LP",25,15,17],["Tecnologia","TI",25,17,19],["Ciências Forenses","FOR",10,7,8],["Contabilidade","CON",5,1,3],["Estatística","EST",5,1,3],["Legislação Estadual","LEG",5,1,3],["Raciocínio Lógico","RLM",5,3,3],["Realidade do Paraná","PR",5,2,3],["Direitos (5 disciplinas)","DIR",15,7,9]];
  // códigos dos blocos do plano das GCMs → disciplina do edital (a primeira que existir na prova da vez)
  const GCOD = {LP:["Língua Portuguesa"], MAT:["Matemática","Matemática e Raciocínio Lógico"], INFO:["Noções de Informática"], ESP:["Conhecimentos Específicos"]};
  const COD_DISC = {LP:["Língua Portuguesa"], TI:["Tecnologia e Crimes Digitais"], FOR:["Ciências Forenses"], CON:["Contabilidade Geral"], EST:["Estatística"], LEG:["Legislação Estadual e Institucional"], RLM:["Raciocínio Lógico-Matemático"], PR:["Realidade do Paraná"], DIR:["Direito Penal","Direito Processual Penal","Direito Constitucional","Direito Administrativo","Direitos Humanos"]};
  const RAIOX = "https://claude.ai/artifact/B15E7pAKxzQtkMdiTnu8VD";
  const AJ_DIAS = ["2026-10-05","2026-10-06","2026-10-07","2026-10-08"];
  const SIM2_DIA = "2026-10-03";
  const SIM1_NOTA = METAS.reduce((a,m) => a + m[3], 0);
  let sim2 = null, sim2Edit = false, PLANX = completarPlano(PLAN), ajNotes = [];
  const num = v => (v === "" || v == null || isNaN(+v)) ? null : +v;
  const joinE = a => a.length > 1 ? a.slice(0,-1).join(", ") + " e " + a[a.length-1] : (a[0] || "");

  // fichas de um código de disciplina (ex.: CON → CON-1 a CON-5); Direitos junta os cinco grupos
  const fichasDoCod = cod => FICHAS.filter(f => (cod === "DIR" ? ["DIR","PEN","PP","CF","ADM","DH"] : [cod]).includes(f[0].split("-")[0])).map(f => f[0]);
  function applyAjuste(s){
    const out = JSON.parse(JSON.stringify(PLAN)), notes = [];
    if (!s || !s.acertos) return {plan: out, notes};
    const A = s.acertos, nota = METAS.reduce((a,m) => a + (num(A[m[1]]) || 0), 0);
    const day = d => out.find(x => x.d === d);
    if (s.execucao){
      const d7 = day("2026-10-07");
      if (d7) d7.items.push({w:"Rever a ordem de prova e cronometrar cada bloco", n:"Ajuste do Simulado 2: houve erro de execução. No mini-simulado de hoje, anote o horário ao fim de cada bloco e confira a ordem da aba Prova.", t:10, tf:10, m:"min", d:"SIM", href:RAIOX + "#prova", hl:"ordem de prova", qm:"", qf:"", aj:"execução"});
      notes.push("Erro de execução: o mini-simulado de 07/10 ganhou cronometragem por bloco e revisão da ordem de prova.");
    }
    if (nota >= 70){ notes.unshift(`Nota ${nota}: pela regra, o plano fica como está.`); return {plan: out, notes}; }
    // 1. Disciplina 2 ou mais questões abaixo da meta: ganha o bloco opcional e os flashcards de 05 a 08/10.
    const fracas = METAS.filter(m => num(A[m[1]]) != null && num(A[m[1]]) <= m[4] - 2)
      .map(m => ({nome:m[0], cod:m[1], tot:m[2], ac:num(A[m[1]]), meta:m[4], gap:m[4] - num(A[m[1]])}))
      .sort((a,b) => b.gap - a.gap || b.tot - a.tot);
    if (fracas.length){
      AJ_DIAS.forEach((d, k) => {
        const dd = day(d), f = fracas[k % fracas.length]; if (!dd) return;
        const ex = dd.items.find(x => x.m === "extra");
        if (ex) Object.assign(ex, {w:`Se sobrar tempo: ${f.nome}`, n:`Ajuste do Simulado 2: ${f.ac}/${f.tot}, meta ${f.meta}. Refaça as questões dessa disciplina que você errou no simulado e depois questões FGV do mesmo assunto.`, href:`${RAIOX}#ficha-${f.cod}-1`, hl:`ficha ${f.cod}-1`, d:f.cod, qm:"8 q", qf:"8 q", aj:"abaixo da meta", fx:fichasDoCod(f.cod)});
        const fc = dd.items.find(x => x.w === "Flashcards");
        if (fc) Object.assign(fc, {n:`Só ${f.nome} (ajuste do Simulado 2).`, aj:"abaixo da meta", fc:[f.cod], fm:null});
      });
      notes.push(`${joinE(fracas.map(f => `${f.nome} (${f.ac}/${f.tot}, meta ${f.meta})`))} ${fracas.length > 1 ? "ficaram" : "ficou"} 2 ou mais questões abaixo da meta: ${fracas.length > 1 ? "revezam" : "fica com"} o bloco opcional e os flashcards de 05 a 08/10.`);
    }
    // 2. Português abaixo de 16 → 25 de Português e 15 de Tecnologia no modo Completo; Tecnologia abaixo de 18 → o contrário.
    const lp = num(A.LP), ti = num(A.TI), lpLow = lp != null && lp < 16, tiLow = ti != null && ti < 18;
    if (lpLow !== tiLow){
      AJ_DIAS.forEach(d => { const dd = day(d); if (!dd) return; dd.items.forEach(x => {
        if (x.w === "Português" && x.qf === "20 q"){ x.qf = lpLow ? "25 q" : "15 q"; x.aj = "divisão LP/TI"; }
        if (x.w === "Tecnologia / Cibernética" && x.qf === "20 q"){ x.qf = lpLow ? "15 q" : "25 q"; x.aj = "divisão LP/TI"; }
      }); });
      notes.push(lpLow ? `Português ${lp}/25, abaixo de 16: no modo Completo, 25 questões de Português e 15 de Tecnologia de 05 a 08/10.` : `Tecnologia ${ti}/25, abaixo de 18: no modo Completo, 25 questões de Tecnologia e 15 de Português de 05 a 08/10.`);
    } else if (lpLow && tiLow) notes.push(`Português e Tecnologia ficaram abaixo do corte ao mesmo tempo: a troca não se aplica e a divisão continua 20/20.`);
    // 3. Contabilidade, Estatística ou Legislação com 4 ou 5 → corta a 2ª passada dela e dá o tempo à mais fraca das três.
    const PASS2 = {CON:"2026-10-05", EST:"2026-10-06", LEG:"2026-10-07"};
    const tres = ["CON","EST","LEG"].map(c => ({c, ac:num(A[c]), m:METAS.find(m => m[1] === c)})).filter(o => o.ac != null);
    const fortes = tres.filter(o => o.ac >= 4), outras = tres.filter(o => o.ac < 4).sort((a,b) => a.ac - b.ac);
    if (fortes.length && outras.length){
      const alvo = outras[0];
      fortes.forEach(o => {
        const dd = day(PASS2[o.c]); if (!dd) return;
        const it = dd.items.find(x => x.d === o.c && /2ª passada/.test(x.w));
        if (it) Object.assign(it, {w:`3º bloco: ${alvo.m[0]} (no lugar da 2ª passada de ${o.m[0]})`, n:`Ajuste do Simulado 2: ${o.m[0]} fez ${o.ac}/5 e dispensa a 2ª passada. ${alvo.m[0]} fez ${alvo.ac}/5: fichas ${alvo.c} do Raio-X e questões FGV.`, href:`${RAIOX}#ficha-${alvo.c}-1`, hl:`ficha ${alvo.c}-1`, d:alvo.c, aj:"2ª passada trocada", fx:fichasDoCod(alvo.c), vn:""});
      });
      notes.push(`${joinE(fortes.map(o => `${o.m[0]} (${o.ac}/5)`))} ${fortes.length > 1 ? "dispensam" : "dispensa"} a 2ª passada; o tempo vai para ${alvo.m[0]} (${alvo.ac}/5).`);
    } else if (fortes.length === 3) notes.push(`Contabilidade, Estatística e Legislação fizeram 4 ou mais: as três 2ª passadas continuam como revisão.`);
    if (!notes.length) notes.push(`Nenhuma regra de ajuste disparou: o plano de 05 a 08/10 fica como está.`);
    return {plan: out, notes};
  }
  function refreshAjuste(){ const r = applyAjuste(sim2); PLANX = completarPlano(r.plan); ajNotes = r.notes; }

  function renderSim2(){
    const box = $("h-sim2"); if (!box) return;
    $("h-sim2-panel").hidden = alvo() !== "PC-PR";
    if (alvo() !== "PC-PR") return;
    const t = today();
    $("h-sim2-when").textContent = sim2 ? `lançado · Sim. 1: ${SIM1_NOTA}` : t < SIM2_DIA ? `em ${br(SIM2_DIA)}` : "falta lançar";
    if (sim2 && !sim2Edit){
      const A = sim2.acertos, nota = METAS.reduce((a,m) => a + (num(A[m[1]]) || 0), 0);
      box.innerHTML = `<div class="s2head"><span class="score">${nota}</span><span class="hint">de 100 · Simulado 1: ${SIM1_NOTA}${sim2.ranking ? ` · ranking: ${esc(sim2.ranking)}` : ""}</span></div>
        <div class="s2tab">${METAS.map(m => { const a = num(A[m[1]]); const st = a == null ? "" : a >= m[4] ? `<span class="chip done">na meta</span>` : a <= m[4] - 2 ? `<span class="chip warn">abaixo</span>` : `<span class="chip">perto</span>`; return `<span class="n">${esc(m[0])}</span><span class="v">${a == null ? "—" : a}/${m[2]}</span><span class="v">meta ${m[4]}</span><span>${st}</span>`; }).join("")}</div>
        <div class="box"><b>Ajustes no plano de 05 a 08/10</b><ul class="ajl">${ajNotes.map(n => `<li>${esc(n)}</li>`).join("")}</ul><span class="hint">Os itens mudados aparecem na aba Hoje com a marca “ajuste S2”.</span></div>
        ${s2Erradas(sim2)}
        <div class="row"><button class="btn ghost sm" type="button" data-s2="edit">Corrigir o resultado</button></div>`;
      return;
    }
    if (!sim2 && !sim2Edit && t < SIM2_DIA){
      box.innerHTML = `<p class="hint" style="margin:0">Depois do simulado, lance os acertos por disciplina aqui. O Caderno aplica as regras de ajuste do Raio-X e reescreve os dias 05 a 08/10. Metas: ${METAS.map(m => `${m[1]} ${m[4]}/${m[2]}`).join(" · ")}.</p><div class="row"><button class="btn ghost sm" type="button" data-s2="edit">Lançar resultado</button></div>`;
      return;
    }
    const A = (sim2 && sim2.acertos) || {};
    const ct = s2Cart || {gab:(sim2 && sim2.gab) || "", resp:(sim2 && sim2.resp) || ""};
    box.innerHTML = `<form class="s2form" id="s2-form">
      <details class="box" id="s2-cart" ${s2Cart ? "open" : ""}>
        <summary><b>Corrigir pelo cartão</b> <span class="hint">cole o gabarito, digite suas respostas e os acertos por disciplina saem sozinhos</span></summary>
        <label class="field" for="s2-gab">Gabarito oficial, na ordem das questões<textarea class="s2ta" id="s2-gab" placeholder="ACBDE… ou 1-A 2-C 3-B… (X = anulada)" spellcheck="false" autocapitalize="characters">${esc(ct.gab)}</textarea></label>
        <label class="field" for="s2-resp">Suas respostas, na mesma ordem<textarea class="s2ta" id="s2-resp" placeholder="ABDCE… (use - para questão em branco)" spellcheck="false" autocapitalize="characters">${esc(ct.resp)}</textarea></label>
        <span class="hint" id="s2-cont" aria-live="polite"></span>
        <p class="hint" style="margin:0">Ordem do caderno da Estratégia: ${S2MAP.map(m => `${m[0]} ${m[1]}–${m[2]}`).join(" · ")}. Se o seu simulado vier em outra ordem, lance os acertos direto nos campos abaixo.</p>
        <div class="row"><button class="btn" type="button" data-s2="calc">Calcular acertos</button></div>
      </details>
      <p class="hint" style="margin:0">Acertos por disciplina, como no seu cartão. As metas vêm do Raio-X do Simulado 1.</p>
      <div class="s2grid">${METAS.map(m => `<label class="field" for="s2-${m[1]}"><span>${esc(m[0])} <small>meta ${m[4]}</small></span><span class="s2in"><input id="s2-${m[1]}" type="number" inputmode="numeric" min="0" max="${m[2]}" step="1" required value="${A[m[1]] != null ? esc(A[m[1]]) : ""}"><span>/ ${m[2]}</span></span></label>`).join("")}</div>
      <label class="check"><input type="checkbox" id="s2-exec" ${sim2 && sim2.execucao ? "checked" : ""}><span>Tive erro de execução: marcação dupla, questão em branco ou tempo estourado num bloco</span></label>
      <label class="field" for="s2-rank">Posição no ranking (opcional)<input id="s2-rank" type="text" value="${esc(sim2 && sim2.ranking || "")}" placeholder="Ex.: 312 de 2.450"></label>
      <div class="row"><button class="btn primary" type="submit">Salvar e ajustar o plano</button>${sim2 || t < SIM2_DIA ? `<button class="btn ghost" type="button" data-s2="cancel">Cancelar</button>` : ""}</div>
    </form>`;
  }
  async function saveSim2(){
    const acertos = {};
    for (const m of METAS){
      const v = num($("s2-" + m[1]).value);
      if (v == null || v < 0 || v > m[2] || Math.floor(v) !== v){ toast(`${m[0]}: use um número de 0 a ${m[2]}`); $("s2-" + m[1]).focus(); return; }
      acertos[m[1]] = v;
    }
    const doc = {acertos, execucao:$("s2-exec").checked, ranking:$("s2-rank").value.trim(), lancado_em:today()};
    if (s2Cart && s2Cart.ok){ doc.gab = s2Cart.g.join(""); doc.resp = s2Cart.r.join(""); doc.erradas = s2Cart.erradas; }
    else if (sim2 && sim2.erradas){ doc.gab = sim2.gab; doc.resp = sim2.resp; doc.erradas = sim2.erradas; }
    s2Cart = null;
    sim2 = doc; sim2Edit = false; refreshAjuste(); renderHoje();
    if (!db || readOnly){ toast("Sem conexão com o banco: o resultado vale só até recarregar."); return; }
    try { await db.collection("simulados").doc("s2").set(doc); toast("Resultado salvo. Plano de 05 a 08/10 ajustado."); }
    catch(e){ handleWriteError(e); }
  }
  $("view-hoje").addEventListener("submit", e => { if (e.target.id === "s2-form"){ e.preventDefault(); saveSim2(); } });
  // ---------- corretor do simulado pelo cartão ----------
  // Blocos na ordem do caderno das Rodadas da Estratégia (a mesma do Simulado 1).
  const S2MAP = [["LP",1,25],["RLM",26,30],["PR",31,35],["TI",36,60],["FOR",61,70],["CON",71,75],["EST",76,80],["LEG",81,85],["DIR",86,100]];
  const S2DISC = n => n <= 25 ? "Língua Portuguesa" : n <= 30 ? "Raciocínio Lógico-Matemático" : n <= 35 ? "Realidade do Paraná" : n <= 60 ? "Tecnologia e Crimes Digitais" : n <= 70 ? "Ciências Forenses" : n <= 75 ? "Contabilidade Geral" : n <= 80 ? "Estatística" : n <= 85 ? "Legislação Estadual e Institucional" : n <= 88 ? "Direito Penal" : n <= 91 ? "Direito Processual Penal" : n <= 94 ? "Direito Constitucional" : n <= 97 ? "Direito Administrativo" : "Direitos Humanos";
  let s2Cart = null;
  // Aceita "ACBDE…" ou "1-A 2-C…". X ou * = anulada (conta para todos); - ou _ = em branco.
  function lerCartao(txt, N = 100){
    const s = String(txt || "").toUpperCase().replace(/[–—]/g, "-");
    const lim = c => c === "*" ? "X" : c === "_" ? "-" : c;
    const RE = /(\d{1,3})\s*[-.:)=]?\s*([A-EX*_]|-(?![A-Z0-9]))(?![A-Z])/g, pares = [...s.matchAll(RE)];
    // 09/12/2026: com menos de 10 pares ("1-A 2-B 3-C", folha por toque no começo) o texto caía na leitura em sequência e virava "-A-B-C"
    if (pares.length >= 10 || (pares.length && !s.replace(RE, "").replace(/[\s,;.]/g, ""))){ const arr = []; pares.forEach(m => { const n = +m[1]; if (n >= 1 && n <= N) arr[n - 1] = lim(m[2]); }); return Array.from({length:N}, (_, i) => arr[i] || ""); }
    const seq = [...s.replace(/\d+\s*-\s*\d+/g, " ").replace(/\d+/g, " ")].filter(c => /[A-EX*_-]/.test(c)).map(lim);
    return Array.from({length:N}, (_, i) => seq[i] || "");
  }
  function corrigirCartao(){
    const g = lerCartao($("s2-gab").value), r = lerCartao($("s2-resp").value);
    const ng = g.filter(Boolean).length, nr = r.filter(Boolean).length;
    s2Cart = {gab:$("s2-gab").value, resp:$("s2-resp").value, g, r, ok:false};
    if (ng < 100 || nr < 100){ $("s2-cont").textContent = `Li ${ng} de 100 no gabarito e ${nr} de 100 nas suas respostas. Complete até 100 para calcular (use - nas que deixou em branco).`; return false; }
    const erradas = [], ac = {};
    S2MAP.forEach(([cod, a, b]) => { let k = 0; for (let n = a; n <= b; n++){ const gg = g[n - 1], rr = r[n - 1]; if (gg === "X" || (rr === gg && rr !== "-")) k++; else erradas.push(n); } ac[cod] = k; });
    const mapa = {LP:"LP", TI:"TI", FOR:"FOR", CON:"CON", EST:"EST", LEG:"LEG", RLM:"RLM", PR:"PR", DIR:"DIR"};
    Object.keys(ac).forEach(c => { const el = $("s2-" + mapa[c]); if (el) el.value = ac[c]; });
    const brancos = r.filter(x => x === "-").length;
    if (brancos) $("s2-exec").checked = true;
    Object.assign(s2Cart, {ok:true, erradas, ac});
    const tot = Object.values(ac).reduce((x,y) => x + y, 0);
    $("s2-cont").textContent = `Nota ${tot} de 100 · ${erradas.length} erradas${brancos ? ` · ${brancos} em branco (marquei “erro de execução”)` : ""}. Os campos abaixo foram preenchidos: confira e salve.`;
    return true;
  }
  function s2Erradas(sm){
    if (!sm || !sm.erradas || !sm.erradas.length) return "";
    const g = lerCartao(sm.gab), r = lerCartao(sm.resp);
    const feitas = new Set(items.map(i => i.id));
    const falta = sm.erradas.filter(n => !feitas.has("sim2-q" + String(n).padStart(3, "0")));
    return `<div class="box"><b>${sm.erradas.length} erradas · ${sm.erradas.length - falta.length} já no Caderno</b>
      <div class="s2err">${sm.erradas.map(n => { const id = "sim2-q" + String(n).padStart(3, "0"), ok = feitas.has(id); return `<button type="button" class="ce-dot ${ok ? "ok" : "no"}" data-s2reg="${n}" title="${esc(S2DISC(n))} · marcou ${esc(r[n - 1] || "?")}, gabarito ${esc(g[n - 1] || "?")}" ${ok ? "disabled" : ""}>${n}</button>`; }).join("")}</div>
      <span class="hint">${falta.length ? "Toque no número para registrar o erro: disciplina, sua marcação e o gabarito já vão preenchidos; cole o print e o Claude lê o resto. Ou mande o caderno e o gabarito no chat para o Raio-X completo." : "Todos os erros do Simulado 2 estão no Caderno."}</span></div>`;
  }
  let addMeta = null;   // registro com id e fonte fixos (erros de simulado)
  function registrarDoAnt(dia, ii, n){
    const r = ((plano[dia] || {}).res || {})[ii], an = r && antDe(r.ant); if (!an) return;
    const N = antTotal(an), g = lerCartao(an.gab, N), resp = String(r.resp || "");
    addMeta = {id:antPref(an) + "-q" + String(n).padStart(3, "0"), fonte:`${an.nome}, questão ${n}`};
    setTab("caderno"); $("export-panel").hidden = true; $("add-panel").hidden = false;
    $("add-form").reset();
    setOpt($("f-concurso"), an.c); $("f-disciplina").value = antDisc(an, n);
    if (/^[A-E]$/.test(resp[n - 1] || "")) $("f-marcada").value = resp[n - 1];
    if (/^[A-E]$/.test(g[n - 1] || "")) $("f-gabarito").value = g[n - 1];
    $("add-meta").textContent = `${an.nome} · questão ${n}. Cole o print da questão para o Claude preencher o enunciado e a regra.`; $("add-meta").hidden = false;
    if (antCor && antCor.atual !== n) antCor = null;   // número escolhido à mão fora da sequência
    addSesRender();
    setTimeout(() => $("add-panel").scrollIntoView({block:"start"}), 50);
  }
  function registrarDoSim(n){
    const g = lerCartao(sim2.gab), r = lerCartao(sim2.resp);
    addMeta = {id:"sim2-q" + String(n).padStart(3, "0"), fonte:`Simulado 2 Estratégia PC-PR, questão ${n}`};
    setTab("caderno"); $("export-panel").hidden = true; $("add-panel").hidden = false;
    $("add-form").reset();
    $("f-concurso").value = "PC-PR"; $("f-disciplina").value = S2DISC(n);
    if (/^[A-E]$/.test(r[n - 1])) $("f-marcada").value = r[n - 1];
    if (/^[A-E]$/.test(g[n - 1])) $("f-gabarito").value = g[n - 1];
    $("add-meta").textContent = `Simulado 2 · questão ${n}. Cole o print da questão para o Claude preencher o enunciado e a regra.`; $("add-meta").hidden = false;
    setTimeout(() => $("add-panel").scrollIntoView({behavior:"smooth", block:"start"}), 50);
  }
  $("view-hoje").addEventListener("input", e => {
    if (e.target.id !== "s2-gab" && e.target.id !== "s2-resp") return;
    const ng = lerCartao($("s2-gab").value).filter(Boolean).length, nr = lerCartao($("s2-resp").value).filter(Boolean).length;
    s2Cart = {gab:$("s2-gab").value, resp:$("s2-resp").value, ok:false};
    $("s2-cont").textContent = `Gabarito: ${ng} de 100 · suas respostas: ${nr} de 100`;
  });
  $("view-hoje").addEventListener("click", e => {
    const reg = e.target.closest("button[data-s2reg]");
    if (reg){ registrarDoSim(+reg.dataset.s2reg); return; }
    const ar = e.target.closest("button[data-antreg]");
    if (ar){ const [dia, ii, n] = ar.dataset.antreg.split("|"); registrarDoAnt(dia, +ii, +n); return; }
    const b = e.target.closest("button[data-s2]"); if (!b) return;
    if (b.dataset.s2 === "calc"){ corrigirCartao(); return; }
    sim2Edit = b.dataset.s2 === "edit"; if (!sim2Edit) s2Cart = null; renderSim2();
    if (sim2Edit){ const f = $("s2-LP"); if (f) f.focus(); }
  });

  // ---------- modo véspera ----------
  // Nos dois dias antes de cada prova: nada de assunto novo. A fila antecipa as revisões que cairiam até a prova,
  // e o gerador fica só com assuntos do caderno, no nível Fixação.
  // 19/11/2026: "Desligar" vale só para a véspera daquela prova (antes ficava "1" para sempre no aparelho e desligava a véspera do TJ-SP também)
  const vespChave = () => { const p = provaVesp(); return p ? p.id + "|" + p.data : ""; };
  function vesperaOff(){ try { const v = localStorage.getItem("cad-vespera-off"); return !!v && v === vespChave(); } catch(e){ return false; } }
  // 27/10/2026: o modo véspera vale também para uma prova secundária quando o plano de hoje é dela (ex.: TRF3 de 29 a 31/01);
  // nos dias que o plano deu a outra prova (ex.: PM SC em 27 e 28/11, antes da GCM), segue o estudo normal
  function provaVesp(){ const t = today(), dc = (PLANX.find(d => d.d === t) || {}).c; return ativas().filter(p => p.data && t >= addDays(p.data, -2) && t <= p.data && (p.principal || dc === p.id)).sort((a, b) => a.data.localeCompare(b.data))[0] || null; }
  function vesperaPeriodo(){ return !!provaVesp(); }
  function vespera(){ return vesperaPeriodo() && !vesperaOff(); }
  function renderVespera(){
    const on = vespera(), per = vesperaPeriodo(), pv = provaVesp();
    const msg = on
      ? `<b>Modo véspera${pv ? ` · ${esc(pv.id)}, ${br(pv.data)}` : ""}</b><span>Nada de assunto novo. A fila do Caderno já inclui as revisões que cairiam até a prova, e o gerador usa só assuntos do seu caderno, no nível Fixação.</span><button class="btn ghost sm" type="button" data-vesp="off">Desligar neste aparelho</button>`
      : per ? `<b>Modo véspera desligado</b><span>Pelo plano, nos dois dias antes da prova não entra assunto novo.</span><button class="btn ghost sm" type="button" data-vesp="on">Ligar</button>` : "";
    ["h-vesp","g-vesp"].forEach(id => { const el = $(id); if (el){ el.innerHTML = msg; el.hidden = !msg; } });
    const simBtn = $("g-mode-sim");
    if (simBtn){ simBtn.disabled = on; if (on && G.mode === "sim") setMode("assunto"); }
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("button[data-vesp]"); if (!b) return;
    try { localStorage.setItem("cad-vespera-off", b.dataset.vesp === "off" ? vespChave() : ""); } catch(e){}
    if (b.dataset.vesp === "on" || vespera()) $("g-nivel").value = "facil";
    reviewing = null; render(); renderVespera(); if (!$("view-gerador").hidden) renderPicker();
  });
  if (vespera()) $("g-nivel").value = "facil";

  const FICHAS = /*@FICHAS@*/[];
  const SIM1_F = {"1":"LP-1","3":"LP-1","6":"LP-3","9":"LP-2","10":"LP-2","12":"LP-3","19":"LP-4","20":"LP-4","22":"LP-4","24":"LP-1","26":"RLM-1","30":"RLM-2","31":"PR-1","33":"PR-2","34":"PR-1","36":"TI-1","38":"TI-1","39":"TI-4","40":"TI-2","41":"TI-2","43":"TI-3","47":"TI-3","58":"TI-5","63":"FOR-1","66":"FOR-2","68":"FOR-3","71":"CON-1","72":"CON-1","73":"CON-2","75":"CON-2","76":"EST-1","78":"EST-1","79":"EST-2","80":"EST-2","81":"LEG-1","82":"LEG-1","83":"LEG-2","85":"LEG-2","87":"DIR-1","88":"DIR-1","89":"DIR-1","93":"DIR-2","94":"DIR-2","96":"DIR-3","99":"DIR-3","100":"DIR-3"};
  // ---------- fichas do Raio-X ligadas a cada erro ----------
  // Erros do Simulado 1 (ids sim1-qNNN) usam o vínculo exato do Raio-X; os demais recebem a ficha
  // sugerida pelo assunto, que pode ser trocada à mão (campo "ficha" do erro).
  const FICHA_GRUPOS = {"Língua Portuguesa":["LP","REF"], "Tecnologia e Crimes Digitais":["TI"], "Informática":["TI","REF"], "Noções de Informática":["TI","REF"], "Ciências Forenses":["FOR"], "Contabilidade Geral":["CON"], "Estatística":["EST"], "Legislação Estadual e Institucional":["LEG","LEI"], "Legislação Interna do TJSP":["TJ","LEI"], "Raciocínio Lógico-Matemático":["RLM"], "Raciocínio Lógico":["RLM"], "Matemática":["RLM","EST"], "Matemática e Raciocínio Lógico":["RLM","EST"], "Realidade do Paraná":["PR"], "Direito Penal":["PEN","DIR","LEI"], "Direito Processual Penal":["PP","DIR","TJ","LEI"], "Direito Processual Civil":["TJ","LEI","DIR"], "Direito Constitucional":["CF","DIR","LEI"], "Direito Administrativo":["ADM","DIR","TJ","LEI"], "Noções de Administração Pública":["ADM","CF","LEI"], "Direitos Humanos":["DH","DIR","LEI"], "Conhecimentos Específicos":["LEI","PEN","PP","CF","DH","DIR"], "Legislação de Trânsito":["LEI"], "Atualidades":["LEI"]};
  const fichaById = id => FICHAS.find(f => f[0] === id);
  // 31/10/2026: ficha de lei aparece com o nome curto ("Lei PE 6.783/1974", "Código Penal") no lugar do código ("LEI-6783")
  const rotCurto = t => { let x = String(t).replace(/\s*\([^()]*\)/g, "").split(/ — |: /)[0].trim(); if (x.length > 34) x = x.split(",")[0].trim(); return x; };
  const _rot = new Map();
  function fichaRot(id){
    if (!/^LEI-/.test(id)) return id;
    if (_rot.has(id)) return _rot.get(id);
    const f = fichaById(id); let r = f ? rotCurto(f[1]) : "";
    // nome curto repetido (as quatro partes das Normas da Corregedoria): fica o título inteiro, sem o "(lei seca)"
    if (r && FICHAS.some(x => x[0] !== id && /^LEI-/.test(x[0]) && rotCurto(x[1]) === r)) r = String(f[1]).replace(/\s*\([^()]*\)/g, "").trim();
    _rot.set(id, r || id); return r || id;
  }
  const normTxt = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const STOPW = new Set(["para","como","sobre","pelo","pela","pelos","pelas","quando","onde","quais","isso","esta","este","essa","esse","entre","mais","menos","questao","alternativa","texto","caso","regra","nunca","sempre","deve","pode"]);
  const toks = s => normTxt(s).split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !STOPW.has(w)).map(w => w.slice(0, 6));
  const fichaCache = new Map();
  function fichaFor(it){
    if (!it) return null;
    if (it.ficha){ const f = fichaById(it.ficha); if (f) return {f, auto:false}; }
    const m = /^sim1-q0*(\d+)$/.exec(it.id || "");
    if (m && SIM1_F[m[1]]){ const f = fichaById(SIM1_F[m[1]]); if (f) return {f, auto:false}; }
    const key = it.disciplina + "|" + it.assunto + "|" + (it.regra || "");
    if (fichaCache.has(key)) return fichaCache.get(key);
    const grupos = FICHA_GRUPOS[it.disciplina];
    let res = null;
    { const r = [it.fonte && String(it.fonte).split(/\s+—\s+“/)[0], it.assunto, it.regra].flatMap(t => refsDe(t || "")).find(r => r.lei && fichaById(r.lei)), f = r && fichaById(r.lei); if (f){ res = {f, auto:false}; fichaCache.set(key, res); return res; } }   // 22/12: a lei citada no erro vale mais que a semelhança de palavras
    { const v = isFicha(it) || (/Constitucional/.test(it.disciplina || "") && fichaById("LEI-CF") ? "LEI-CF" : ""); if (v){ res = {f:fichaById(v), auto:true}; fichaCache.set(key, res); return res; } }   // v710: a ficha das questões da mesma regra
    if (grupos){
      const q = toks(`${it.assunto} ${it.assunto} ${it.regra || ""}`);
      let bs = 0;
      FICHAS.filter(f => grupos.includes(f[0].split("-")[0]) && !((fById(f[0]) || {}).arq)).forEach(f => {
        const T = new Set(toks(f[1])), B = new Set(toks(f[2])); let sc = 0;
        q.forEach(w => { if (T.has(w)) sc += 3; else if (B.has(w)) sc += 1; });
        if (sc > bs){ bs = sc; res = {f, auto:true}; }
      });
      if (bs < 2) res = null;
    }
    fichaCache.set(key, res);
    return res;
  }
  function fichaLink(it){
    const r = fichaFor(it);
    return r ? `<button type="button" class="lnk" data-ficha="${esc(r.f[0])}">Ficha ${esc(r.f[0])}: ${esc(r.f[1])}</button>${r.auto ? ` <span class="hint">(sugerida)</span>` : ""}` : "";
  }
  function fichaSelect(it){
    const grupos = FICHA_GRUPOS[it.disciplina] || [], cur = it.ficha || "";
    const mine = FICHAS.filter(f => grupos.includes(f[0].split("-")[0])), rest = FICHAS.filter(f => !mine.includes(f) && !f[3]);   // f[3]: ficha do arquivo da PC-PR (22/10/2026)
    const opt = f => `<option value="${esc(f[0])}" ${f[0] === cur ? "selected" : ""}>${esc(f[0])} · ${esc(f[1])}</option>`;
    return `<label class="field">Ficha do Raio-X<select data-ficha><option value="" ${cur ? "" : "selected"}>Automática</option>${mine.length ? `<optgroup label="${esc(it.disciplina)}">${mine.map(opt).join("")}</optgroup>` : ""}<optgroup label="Outras disciplinas">${rest.map(opt).join("")}</optgroup></select></label>`;
  }
  $("list").addEventListener("change", async e => {
    const s = e.target; if (!s.matches || !s.matches("select[data-ficha]")) return;
    const id = s.closest("details").dataset.id;
    if (!db || readOnly){ toast("Sem permissão para salvar a ficha."); return; }
    try { await db.collection("erros").doc(id).update({ficha: s.value}); toast(s.value ? `Ficha ${s.value} ligada ao erro.` : "Ficha volta a ser escolhida sozinha."); }
    catch(err){ handleWriteError(err); }
  });

  // ---------- questões espelho guardadas ----------
  // Cada espelho gerado vai para a coleção "espelhos". Na revisão, antes de gerar outro, o Caderno reaproveita
  // um espelho ainda não respondido ou um que você errou há 3 dias ou mais. Espelho com gabarito em dúvida não volta.
  // 11/12/2026 (pedido dele: "As duas"): espelho errado 2 vezes se aposenta e sai outro (a mesma questão da manchete voltou em 23/11,
  // 03/12 e 10/12 com a mesma letra errada: ele decorava a questão, não a regra). Erro de prova arquivada só reaproveita espelho
  // já feito no padrão da prova da vez.
  const espErros = m => (m.resultados || []).filter(x => !x.acertou).length;
  let espDb = {}, espLoaded = false;
  const espList = id => espDb[id] || [];
  function pickStored(it){
    const list = espList(it.id).filter(m => m.enunciado && m.alternativas && m.gabarito && mrMesma(it, m) && !anulada(m) && espErros(m) < 2 && (!arqv(it) || m.banca === bancaEsp(it)));
    const unused = list.find(m => !(m.resultados || []).length);
    if (unused) return unused;
    const t = today(), last = m => (m.resultados || []).slice(-1)[0];
    return list.filter(m => { const l = last(m); return l && !l.acertou && l.data && diffDays(l.data, t) >= 3; })
      .sort((a,b) => last(a).data.localeCompare(last(b).data))[0] || null;
  }
  async function saveMirrorDb(it, q){
    if (!db || readOnly) return;
    const doc = {erro_id:it.id, concurso:it.concurso, banca:bancaEsp(it), disciplina:it.disciplina, assunto:it.assunto, criado_em:today(),
      texto_base:q.texto_base, enunciado:q.enunciado, alternativas:q.alternativas, gabarito:q.gabarito, comentarios:q.comentarios,
      regra:q.regra, fonte:q.fonte, aviso:q.aviso, check:q.check || null, resultados:[], base:q.base || null, doutrina:!!q.doutrina, ctxLei:q.ctxLei || "", prova:q.prova || "", textoProva:q.textoProva || "", checks:q.checks || 0};
    try { const ref = await db.collection("espelhos").add(doc); q.dbId = ref && ref.id; } catch(e){}
  }
  async function persistMirror(q, patch){
    if (!db || readOnly) return;
    try { if (!q.dbId && q._saving) await q._saving; if (q.dbId) await db.collection("espelhos").doc(q.dbId).update(patch); } catch(e){}
  }
  function espStats(it){
    const l = espList(it.id); if (!l.length) return "";
    const rs = l.flatMap(m => m.resultados || []);
    return `<div class="hint">Questões espelho guardadas: ${l.length}${rs.length ? ` · acertou ${rs.filter(r => r.acertou).length} de ${rs.length} tentativas` : ""}</div>`;
  }

  // ---------- registrar pelo print ----------
  let imgLimits = null;
  function shotStatus(msg, busy){ $("shot-status").textContent = msg || ""; $("shot").classList.toggle("busy", !!busy); $("shot-file").disabled = !!busy; }
  async function readShot(file){
    if (semIa()){ toast("Modo sem IA: o print não é lido agora. Preencha os campos abaixo (disciplina, assunto, letras e a regra) e salve: o erro entra na revisão do mesmo jeito."); const f = $("f-disciplina"); if (f) f.focus(); return; }
    if (!file) return;
    if (!sample || !imgLimits){ shotStatus("Ler imagens não está disponível neste app."); return; }
    if (imgLimits.mediaTypes && !imgLimits.mediaTypes.includes(file.type)){ shotStatus("Use uma imagem JPG, PNG, WebP ou GIF."); return; }
    if (imgLimits.maxInputBytes && file.size > imgLimits.maxInputBytes){ shotStatus("Imagem grande demais. Recorte só a questão e tente de novo."); return; }
    const conc = $("f-concurso").value, banca = BANCA[conc] || "", discs = CONC[conc] ? Object.keys(CONC[conc].disc) : [];
    const letters = LETTERS.slice(0, CONC[conc] ? CONC[conc].alts : 5);
    shotStatus("Lendo o print… leva de 10 s a 1 min.", true);
    const p = `A imagem é o print de uma questão de concurso que o candidato errou (concurso ${conc}, banca ${banca}). Transcreva a questão com fidelidade, sem corrigir nem resumir o texto, e identifique o que o print mostra.
Disciplinas possíveis: ${discs.join("; ")}.
Não invente: se o print não mostrar a letra marcada ou o gabarito, deixe o campo vazio. Só preencha "regra" se tiver segurança sobre a base legal ou teórica; nunca invente artigo, súmula ou prazo.
Se o print mostrar a letra marcada e o gabarito, explique a pegadinha: por que a alternativa marcada parece certa e qual detalhe a derruba. A "regra" deve soar como um alerta mental curto, que ele repetiria antes de marcar.
Responda somente com JSON: {"disciplina":"uma das disciplinas acima, ou outra se nenhuma servir","assunto":"assunto específico em até 8 palavras","enunciado":"texto-base (se houver) seguido do enunciado com o comando","alternativas":{${letters.map(l => `"${l}":"texto da alternativa ou vazio"`).join(",")}},"marcada":"letra marcada pelo candidato, se aparecer","gabarito":"letra correta, se aparecer","qid":"número da questão no Qconcursos (ex.: Q1234567), se aparecer","regra":"alerta mental: a regra que decide a questão, em uma linha, ou vazio","gatilho":"palavra-chave ou contraste de reconhecimento em menos de 10s, ou vazio","explicacao":"por que a alternativa marcada engana e por que a correta está certa, em até 3 frases, ou vazio","fonte":"artigo de lei ou súmula exatos, só se tiver certeza; senão vazio","causa":"uma destas: conteudo, confusao (trocou duas regras ou institutos parecidos), interpretacao, pegadinha, desatencao, chute","aviso":"o que não deu para ler, se algo"}`;
    try {
      const r = await sample.json(p, {images:file, modelTier:"default", cache:false});
      if (!r || !(r.enunciado || r.alternativas)) throw {code:"invalid_json"};
      const put = (id, v) => { if (v != null && String(v).trim()) $(id).value = String(v).trim(); };
      put("f-disciplina", r.disciplina); put("f-assunto", r.assunto); put("f-enunciado", r.enunciado);
      LETTERS.forEach(l => { $("f-alt-" + l).value = (r.alternativas && r.alternativas[l]) ? String(r.alternativas[l]).trim() : ""; });
      const L = v => { const x = String(v || "").trim().toUpperCase().replace(/[^A-E]/g, ""); return x.length === 1 ? x : ""; };
      if (L(r.marcada)) $("f-marcada").value = L(r.marcada);
      if (L(r.gabarito)) $("f-gabarito").value = L(r.gabarito);
      put("f-qid", r.qid); put("f-regra", r.regra); if ($("f-gatilho")) put("f-gatilho", r.gatilho); put("f-explicacao", r.explicacao); put("f-fonte", r.fonte);
      if (CAUSES[r.causa]) $("f-causa").value = r.causa;
      addSync(); if (r.enunciado || r.alternativas) $("add-mais").open = true;
      const falta = [!L(r.marcada) && "a letra que você marcou", !L(r.gabarito) && "o gabarito", !String(r.regra || "").trim() && "a regra"].filter(Boolean);
      shotStatus(`Campos preenchidos. Confira tudo antes de salvar${falta.length ? `; preencha ${joinE(falta)}` : ""}.${r.aviso ? " Aviso do Claude: " + r.aviso : ""}`);
      if (!falta.length && $("shot-autosave") && $("shot-autosave").checked && db && !readOnly){
        setTimeout(() => {
          if (!$("add-panel").hidden && $("f-regra").value.trim()){
            $("add-form").requestSubmit ? $("add-form").requestSubmit() : $("f-submit").click();
            toast("⚡ Zero-Form: Print lido e erro salvo automaticamente no ciclo D+1!");
          }
        }, 350);
      }
    } catch(e){
      shotStatus(e && e.code === "images_unavailable" ? "Ler imagens não está disponível neste app." : e && e.code === "image_rejected" ? "Não deu para abrir essa imagem. Tente um print em PNG ou JPG." : (GERR[e && e.code] || GERR.upstream_error));
    }
  }
  $("shot-file").addEventListener("change", e => { const f = e.target.files && e.target.files[0]; readShot(f); e.target.value = ""; });
  $("add-panel").addEventListener("paste", e => {
    if ($("shot").hidden) return;
    const it = [...((e.clipboardData && e.clipboardData.items) || [])].find(x => x.type && x.type.startsWith("image/"));
    if (it){ e.preventDefault(); readShot(it.getAsFile()); }
  });


  // ---------- Atualidades: fatos do mês pesquisados com fonte (19/10/2026) ----------
  // A tarefa agendada "Atualidades do mês — TJ-SP" pesquisa o mês anterior e grava a coleção "atualidades"
  // (um documento por mês, id AAAA-MM: {mes, titulo, gerado_em, fatos:[{t, data, r, cai:[], area, fonte, url}]}).
  // O edital do TJ-SP cobra fatos a partir do 1º semestre de 2026, que o modelo do gerador não conhece:
  // as questões de Atualidades só saem destes fatos; sem fatos, saem do Estatuto da Pessoa com Deficiência.
  let atual = [];
  const atualOk = d => d && Array.isArray(d.fatos) && d.fatos.some(f => f && f.t && f.r);
  function atualLista(){ return atual.filter(atualOk).sort((a, b) => String(b.mes || b.id).localeCompare(String(a.mes || a.id))); }
  // fatos para o prompt: dos 4 meses mais recentes, sorteados, com a fonte
  function atualTexto(n){
    const fs = []; atualLista().slice(0, 4).forEach(d => d.fatos.forEach(f => { if (f && f.t && f.r) fs.push(f); }));
    if (!fs.length) return "";
    return "FATOS PESQUISADOS NA WEB, COM FONTE (a única base aceita para fatos recentes):\n" + shuffle(fs).slice(0, n).map(f => `- ${f.data ? "[" + f.data + "] " : ""}${f.t}: ${f.r}${Array.isArray(f.cai) && f.cai.length ? " Detalhes cobráveis: " + f.cai.join("; ") + "." : ""} (fonte: ${f.fonte || "—"})`).join("\n");
  }
  const ATUAL_SEM = "A Central ainda não tem fatos recentes pesquisados com fonte: faça sobre o Estatuto da Pessoa com Deficiência (Lei 13.146/2015, arts. 1º a 13 ou 34 a 38), que também está no edital. Não invente fatos recentes.";
  function renderAtual(){
    const box = $("f-atual"); if (!box) return;
    const ms = atualLista();
    // 09/12/2026 (Fichas 2.0): Atualidades está fora do estudo (decisão de 21/11); sem fato gravado, o painel some em vez de ocupar a aba
    const sec = box.closest("section"); if (sec) sec.hidden = !ms.length;
    if (!ms.length){ box.innerHTML = ""; return; }
    const tot = ms.reduce((s, d) => s + d.fatos.length, 0);
    box.innerHTML = `<p class="hint" style="margin:0">${tot} fatos de ${ms.length} ${ms.length > 1 ? "meses" : "mês"}. O edital cobra fatos a partir do 1º semestre de 2026; a Vunesp costuma pegar notícias de 2 a 5 meses antes da prova.</p>
      <div class="row"><button class="btn sm" type="button" data-atual="treinar">Treinar Atualidades com estes fatos</button></div>
      ${ms.map((d, k) => `<details class="atual-mes" ${k === 0 ? "open" : ""}><summary><b>${esc(d.titulo || d.mes || d.id)}</b> <span class="hint">${d.fatos.length} fatos</span></summary>
        <ol class="atual-fatos">${d.fatos.filter(f => f && f.t).map(f => `<li><b>${esc(f.t)}</b>${f.data ? ` <span class="hint">${esc(f.data)}</span>` : ""}<p>${esc(f.r || "")}</p>${Array.isArray(f.cai) && f.cai.length ? `<ul>${f.cai.map(c => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}${f.url && /^https?:\/\//.test(f.url) ? `<a class="lnk" href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.fonte || "fonte")} ↗</a>` : f.fonte ? `<span class="hint">${esc(f.fonte)}</span>` : ""}</li>`).join("")}</ol></details>`).join("")}`;
  }
  $("f-atual").addEventListener("click", e => { const b = e.target.closest("[data-atual]"); if (b && b.dataset.atual === "treinar") trainDisc("Atualidades"); });
