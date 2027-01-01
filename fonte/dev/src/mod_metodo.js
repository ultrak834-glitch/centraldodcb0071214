  // ---------- 31/12/2026 (v705): Método. O que os estudos comprovam, os números dele e a comparação com as plataformas ----------
  // Pedido dele: "benchmarking nas principais plataformas" e "a nossa metodologia alinhada com o que estudos científicos comprovam". Esta é a página que mostra as duas coisas, com a fonte.
  // g = tamanho do efeito do estudo. Na tela vira gente: o aluno médio que usou a técnica fica acima de Φ(g) de cada 100 dos que não usaram (U3 de Cohen).
  const MET_T = [
    [.99, "Correção que explica", "Receber só a letra certa rende 68. Saber por que ela é a certa e por que as outras caem rende 84.", "Wisniewski e colegas, 2020", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6987456", "certeiro", "10 questões"],
    [.75, "Saber as palavras antes do artigo", "Quem conhece os nomes antes de entrar na explicação entende mais: ajudou em 13 de 15 comparações. Em cada artigo, o botão Palavras mostra as que ele traz.", "Mayer, 2019", "https://my.chartered.college/?p=6958", "palavras", "Palavras"],
    [.74, "Espalhar as revisões", "O mesmo tempo rende mais dividido em dias diferentes. Erro volta em 1, 3, 7 e 15 dias.", "Latimier e colegas, 2021", "https://link.springer.com/10.1007/s10648-020-09572-8", "revisao", "Revisar"],
    [.72, "Montar o mapa em vez de ler um pronto", "Estudar mapa pronto também ajuda, só que menos (67 de 100).", "Schroeder e colegas, 2018", "https://www.clearinghouse.edu.tum.de/wp-content/uploads/2023/10/CHU_KR-19_ENG_Schroeder-2_2017.pdf", "branca", "Folha em branco"],
    [.65, "Marcar dia e hora antes", "“Às 19h, na mesa, faço a revisão” funciona melhor do que a vontade de estudar.", "Gollwitzer e Sheeran, 2006", "https://kops.uni-konstanz.de/server/api/core/bitstreams/199a897e-9725-40af-8082-316f02722757/content", "semana", "Minha semana"],
    [.63, "Texto e pergunta lado a lado", "Ir e voltar entre os dois gasta memória, como mostram os estudos com texto e figura. No PC, o texto fica ao lado da questão; no celular, abre por cima dela.", "Schroeder e Cenkci, 2018", "https://www.clearinghouse.edu.tum.de/wp-content/uploads/2019/06/CHU_KR-23_Schroeder-2018_Lernmaterial.pdf", "", ""],
    [.62, "Escrever de memória, sem pista", "Mais difícil do que reconhecer a alternativa, e por isso segura mais.", "Adesope e colegas, 2017", "https://education.wsu.edu/documents/2018/01/rethinking-use-tests.pdf/", "branca", "Folha em branco"],
    [.55, "Explicar com as suas palavras", "No erro, a regra só aparece depois que você diz por que a certa é a certa.", "Bisra e colegas, 2018", "https://www.bps.org.uk/research-digest/self-explanation-powerful-learning-technique-according-meta-analysis-64-studies", "revisao", "Revisar"],
    [.54, "Tentar antes de estudar", "Errar antes da teoria prepara a leitura. Por isso a Sessão começa pelas questões.", "St. Hilaire e colegas, 2024", "https://doi.org/10.3758/s13423-023-02353-8", "", ""],
    [.5, "Fazer questões em vez de reler", "A técnica com mais prova a favor: 222 estudos, 48 mil alunos.", "Yang e colegas, 2021", "https://www.pubmed.gov/33683913/", "certeiro", "10 questões"],
    [.48, "Ver o exemplo resolvido primeiro", "Em conta e lógica que você ainda não monta, a resolução em passos vem antes de fazer sozinho.", "Barbieri e colegas, 2023", "https://ifp.nyu.edu/?p=1659284", "guiado", "Lógica por passos"],
    [.42, "Misturar assuntos parecidos", "O ganho vem dos assuntos que se confundem, como concussão e corrupção. Em bloco parece mais fácil e rende menos.", "Brunmair e Richter, 2019", "https://pubmed.ncbi.nlm.nih.gov/31556629/", "circuito", "Circuito"],
    [.41, "Ver o erro comum ao lado da regra", "Texto que mostra a ideia errada e diz por que ela caiu ensina mais do que só a regra certa. Por isso a lei de antes aparece ao lado da de hoje.", "Schroeder e Kucera, 2022", "https://link.springer.com/article/10.1007/s10648-021-09656-z", "mudou", "O que mudou"],
    [.25, "Escrever à mão", "Ganho pequeno sobre digitar. Vale para o que é literal: prazo, regra e gatilho.", "Flanigan e colegas, 2024", "https://scholars.georgiasouthern.edu/en/publications/typed-versus-handwritten-lecture-notes-and-college-student-achiev/", "copia", "Cópia à mão"]];
  const MET_N = [["Acertar uma vez não basta", "O que segura é acertar de novo em outros dias. Um erro só recebe alta depois de passar pelo ciclo inteiro.", "Rawson e Dunlosky, 2022", "https://journals.sagepub.com/doi/full/10.1177/09637214221100484"],
    ["Repetir logo em seguida engana", "Repetindo na hora, 23% ficaram; com quatro itens no meio, 68%. Por isso a regra errada volta no mesmo lote só oito questões depois.", "Maddox e Balota, 2015", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4480221"],
    ["Dormir entre duas sessões", "Com uma noite no meio, reaprender levou metade das tentativas.", "Mazza e colegas, 2016", "https://www.psychologicalscience.org/news/releases/sleep-makes-relearning-faster-and-longer-lasting.html"],
    ["Reler e grifar", "Estão entre as técnicas que menos rendem, embora deem a sensação de que a matéria entrou.", "Dunlosky e colegas, 2013", "https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html"],
    ["Trocar de resposta com um motivo", "“Fique com a primeira” é mito. Em 1.561 provas, 51% das trocas foram da errada para a certa e 25% da certa para a errada.", "Kruger e colegas, 2005", "https://www.apa.org/monitor/apr05/instincts"],
    ["Palavra explicada na hora", "Quem tinha a explicação à mão aprendeu 45% das palavras; quem não tinha, 27%. Rendeu mais quando era preciso escolher o sentido entre opções, e por isso a Central pergunta antes de mostrar. Os 42 estudos são de língua estrangeira.", "Yanagisawa e colegas, 2020", "https://www.cambridge.org/core/product/38124150D59DF3039EE1FF5AE88FE922"],
    ["Ouvir e ler ao mesmo tempo", "Ajuda pouco no geral e mais quando a voz dita o ritmo. Por isso o Ouvir a lei segue sozinho, com o texto na tela, e para de tempos em tempos para perguntar.", "Clinton-Lisell, 2023", "https://commons.und.edu/ehb-fac/75"],
    ["Procurar o intervalo perfeito", "Intervalo crescente ou fixo dá quase no mesmo. O que conta é voltar no dia.", "Latimier e colegas, 2021", "https://link.springer.com/10.1007/s10648-020-09572-8"]];
  // [o que é, quem faz bem, como ficou na Central, novo?, atalho, nome do atalho]
  const metExp = () => FD ? FD.questoes.filter(q => vivo(q) && q.p && q.a.every((x, i) => "ABCDE"[i] === q.gab || q.p["ABCDE"[i]])).length : 0;   // questões em que toda alternativa errada diz onde cai
  const MET_C = () => { const n = FD ? FD.questoes.filter(vivo).length : 0, k = metExp(); return [
    ["Por que cada alternativa cai", "Estratégia e TEC, com comentário de professor", `${k ? `${k.toLocaleString("pt-BR")} questões mostram, na hora, onde cada errada cai` : "Na hora, onde cada errada cai"}. Nas outras vêm a regra, o artigo e o Tirar dúvida`, 1, "certeiro", "Abrir"],
    ["Tirar dúvida na questão", "Gran e Estratégia, por IA ou fórum", "Resposta na hora, com a regra da questão, e termina perguntando de volta para você", 1, "", ""],
    ["Dica antes de responder", "AMBOSS (medicina)", "Em degraus: o jeito de pensar, a regra com lacunas e duas alternativas cortadas", 1, "", ""],
    ["Definição ao tocar na palavra", "AMBOSS (medicina)", `${GL.length} palavras, na lei e na correção. Você escolhe o sentido antes de ver a definição e, no erro, a palavra volta amanhã`, 1, "palavras", "Abrir"],
    ["Ouvir a lei", "Editora Juspodivm e Decorando a Lei Seca, em áudio", "A voz lê só os artigos do seu edital, com o texto na tela, e a cada trecho para e pergunta o prazo ou a palavra que a banca troca", 1, "ouvelei", "Abrir"],
    ["Mapas mentais", "QConcursos, com 2 mil prontos", "Você escreve de memória e o mapa acende só o que veio", 1, "branca", "Abrir"],
    ["Agenda com alarme", "Gran, Estudei e Aprovado", "Horários de cada dia na agenda do celular, com alarme e o que fazer", 1, "semana", "Abrir"],
    ["Chance de passar", "QConcursos, no Treinador", "Régua do corte, com a conta aberta: projeção de hoje contra o último corte", 1, "meta", "Abrir"],
    ["Anotar e guardar questões", "TEC e QConcursos", "A anotação vira cartão e volta na revisão; as guardadas se refazem juntas", 1, "notas", "Abrir"],
    ["Depois da prova", "Gran e Estratégia, com ranking e recurso", "Suas respostas contra o gabarito, com os mínimos do edital, o texto do recurso e os prazos contados", 1, "diaprova", "Abrir"],
    ["Riscar alternativas", "AMBOSS (medicina)", "Um toque risca. Se a riscada era a certa, o resultado avisa, e Seus números somam quantas vezes isso acontece", 1, "", ""],
    ["Troca de resposta", "UWorld (medicina)", "No fim do simulado, quantas trocas viraram certas e quantas deixaram de ser", 1, "", ""],
    ["Refazer o que errou", "QConcursos, no filtro de erradas", "Volta outra questão da mesma regra, para você acertar pela regra e não por lembrar da letra", 1, "revisao", "Abrir"],
    ["Avisar questão com erro", "Estratégia, em “Reportar erro na questão”", "Um toque tira a questão do seu treino na hora e a põe na fila de correção", 1, "", ""],
    ["Revisão espaçada", "Gran, na Revisão Inteligente", "Por erro, por artigo, por regra e por frase, em 1, 3, 7 e 15 dias", 0, "revisao", "Abrir"],
    ["Edital verticalizado", "QConcursos e Estudei", "Cada assunto com o seu acerto e quanto rende na prova. Nas leis, artigo por artigo: o que já foi certo, o que tem erro e o que falta responder", 0, "edital", "Abrir"],
    ["Lei que mudou", "Vade Mecum Direito Brasil, com o texto trocado e um resumo por semana", "Tudo o que mudou no seu edital desde 2023: antes, hoje e a pegadinha, em treino. Dentro do artigo, aviso do que o STF derrubou", 1, "mudou", "Abrir"],
    ["Lei comentada", "Gran e JurisHand", "Mapa da lei artigo por artigo e inciso por inciso, lacunas, quadro de prazos e regras de 1 linha", 0, "mapalei", "Abrir"],
    ["Simulado", "Todas", "20 questões, prova inteira no tempo do edital ou impressa em A4", 0, "sim", "Abrir"],
    ["Redação corrigida por IA", "Gran", "Pelos critérios da VUNESP, com foto da folha manuscrita", 0, "redacao", "Abrir"]].map(x => x).concat(n ? [["Questões sob medida", "", `${n.toLocaleString("pt-BR")} só do seu edital, mais as que você erra no QConcursos`, 0, "", ""]] : []); };
  const MET_L = [["QConcursos", "https://folha.qconcursos.com/n/ferramentas-de-estudo-para-concurso"], ["Gran", "https://blog.grancursosonline.com.br/revisao-inteligente/"], ["Estratégia", "https://concursos.estrategia.com/portal/nova-area-do-aluno-do-sistema-de-questoes-o-que-mudou/"], ["TEC Concursos", "https://www.tecconcursos.com.br/blog/noticias/plano-avancado-tec-2025/"], ["Estudei", "https://apps.apple.com/us/app/estudei/id6740289500"], ["Aprovado", "https://apps.apple.com/us/app/aprovado/id586767537"], ["JurisHand", "https://apps.apple.com/BR/app/id1484436552"], ["AMBOSS", "https://www.amboss.com/us/features?tab=learn"], ["Juspodivm", "https://meusitejuridico.editorajuspodivm.com.br/2021/07/07/editora-juspodivm-lanca-aplicativo-de-audios-para-estudar-o-direito/"], ["Decorando a Lei Seca", "https://apps.apple.com/app/decorando-a-lei-seca/id1610338514"], ["UWorld", "https://elitemedicalprep.com/how-i-counsel-students-based-on-their-uworld-step-1-and-step-2-qbank-performance-analysis/"]];
  const metU3 = g => Math.round((1 - corteP(g)) * 100), metBt = (k, t, a) => k ? `<button type="button" class="btn sm" data-met-ir="${k}"${a ? ` aria-label="Abrir ${esc(a)}"` : ""}>${t}</button>` : "", metFonte = (n, u) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`;
  function metodoAbre(v){ folhaAbrir({tipo:"metodo", v:v || "funciona"}); if (!FD) fdLoad().then(() => { if (folha && folha.tipo === "metodo"){ folha.manter = true; folhaRender(); } }, () => {}); }
  function metRender(t, b){
    const p = folha, y = b.scrollTop; t.textContent = "Método"; const V = [["funciona", "O que funciona"], ["numeros", "Seus números"], ["compara", "Comparação"]];
    b.innerHTML = `<div class="met"><div class="chips" role="group" aria-label="Partes">${V.map(([k, n]) => `<button type="button" class="chip${p.v === k ? " on" : ""}" data-met="${k}" aria-pressed="${p.v === k}">${n}</button>`).join("")}</div>${p.v === "numeros" ? metNumeros() : p.v === "compara" ? metCompara() : metFunciona()}</div>`;
    b.scrollTop = p.manter ? y : 0; p.manter = false;
  }
  function metFunciona(){
    return `<p class="met-i">De cada 100 pessoas que estudaram do jeito comum, quantas o aluno médio com a técnica deixa para trás. Sem efeito nenhum, seriam 50.</p>
      <ol class="met-t">${MET_T.map(([g, t, x, n, u, k, r]) => { const v = metU3(g); return `<li><div class="met-v"><b>${v}</b><i><em style="left:50%;width:${v - 50}%"></em></i></div><div><b>${t}</b><p>${x}</p></div><small>${metFonte(n, u)}</small>${metBt(k, r, r)}</li>`; }).join("")}</ol>
      <h4>Sem número, mas vale saber</h4><ul class="met-n">${MET_N.map(([t, x, n, u]) => `<li><b>${t}.</b> ${x} ${metFonte(n, u)}</li>`).join("")}</ul>
      <p class="hint">Os números vêm de estudos com alunos em aula e em laboratório, não com candidatos a concurso. Servem para escolher como gastar o tempo, não para prever nota.</p>`;
  }
  // nos dados dele: quanto lembra por intervalo, quanto vale a certeza e onde a revisão menos segura
  function metDados(){
    const c = [0, 0], D = new Map(); items.forEach(i => { if (i.exemplo || errArq(i)) return; (i.historico || []).forEach(h => { if (typeof h.acertou !== "boolean") return; if (h.certeza === "alta" || h.certeza === "certeza"){ c[1]++; if (h.acertou) c[0]++; } const d = D.get(i.disciplina) || D.set(i.disciplina, [0, 0]).get(i.disciplina); d[1]++; if (h.acertou) d[0]++; }); });
    const l = [...D].filter(([d, x]) => x[1] >= 15 && !/atualidades/i.test(d)).map(([d, [ok, n]]) => ({d, ok, n, p:ok / n})).sort((a, b) => a.p - b.p), pv = pvLista(); return {c, l, pv};
  }
  function metNumeros(){
    const d = metDados(), L = lembraHtml(), bar = (t, p, n) => `<li><span>${t}</span><i><em style="width:${Math.round(p * 100)}%"></em></i><b>${Math.round(p * 100)}%</b><small>${n}</small></li>`, m = d.pv.length >= 3 ? d.pv.slice(-6).reduce((s, x) => s + (x[2] - x[3]) / x[4] * 100, 0) / Math.min(6, d.pv.length) : null;
    const h = `${L}${d.l.length > 1 ? `<div class="lbr dd"><div class="lbr-h"><b>Acerto nas revisões, por matéria</b><span>da que menos segura para a que mais</span></div><ol>${d.l.map(x => `<li data-disc="${esc(x.d)}"><span>${esc(v5Curto(x.d))}</span><i><em style="width:${Math.round(x.p * 100)}%"></em></i><b>${Math.round(x.p * 100)}%</b></li>`).join("")}</ol></div>` : ""}
      ${d.c[1] >= 10 ? `<p class="met-f"><b>Quando você diz que tem certeza, acerta ${Math.round(d.c[0] / d.c[1] * 100)}%</b> (${d.c[1]} revisões). ${d.c[0] / d.c[1] < .8 ? "Certeza não é sinal de que dá para pular a revisão." : "Sua certeza é confiável."}</p>` : ""}${m != null ? `<p class="met-f"><b>Nos simulados, você prevê ${Math.round(Math.abs(m))} pontos percentuais a ${m > 0 ? "mais" : "menos"} do que faz.</b></p>` : ""}${rsNumeros()}${gfNumeros()}`;
    return h.trim() ? h : `<p class="hint">Aqui aparece o que as suas revisões mostram: quanto você lembra depois de 1, 7 ou 30 dias, e em que matéria a memória segura menos. Precisa de 60 revisões.</p>`;
  }
  function metCompara(){
    return `<p class="met-i">O que as grandes plataformas têm de melhor e como ficou aqui.</p><div class="met-c">${MET_C().map(([t, q, c, nv, k, r]) => `<section><div><b>${t}${nv ? `<i>novo</i>` : ""}</b>${q ? `<small>${q}</small>` : ""}</div><p>${c}</p>${metBt(k, r, t)}</section>`).join("")}</div>
      <h4>Onde elas ainda ganham</h4><ul class="met-n"><li><b>Volume.</b> O QConcursos tem 2,3 milhões de questões. Para volume, continue lá: o que você errar volta para cá.</li><li><b>Professor ao vivo e videoaula.</b> Gran e Estratégia. Aqui entram as aulas em PDF e os áudios.</li><li><b>Ranking.</b> Comparar com outros candidatos exige a nota deles. Aqui a régua é o último corte.</li></ul>
      <p class="hint">Páginas consultadas em 31/12/2026 e 01/01/2027: ${MET_L.map(([n, u]) => metFonte(n, u)).join(", ")}.</p>`;
  }
  $("sheet-body").addEventListener("click", e => {
    if (!folha || folha.tipo !== "metodo") return; const a = e.target.closest("[data-met]"), i = e.target.closest("[data-met-ir]");
    if (a){ folha.v = a.dataset.met; folhaRender(); const f = $("sheet-body").querySelector(".chip.on"); if (f) f.focus({preventScroll:true}); return; }
    if (i){ const k = i.dataset.metIr; folhaFechar(); setTimeout(() => { if (k === "semana") ssAbre(); else if (k === "meta") editalAbre("meta"); else if (k === "edital") editalAbre(); else if (k === "redacao"){ setTab("gerador"); const b = $("g-mode-red"); if (b) b.click(); window.scrollTo(0, 0); } else { const b = document.querySelector(`[data-v5ir="${k}"]`); if (b) b.click(); } }, 60); }
  });
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-metodo]"); if (b) metodoAbre(b.dataset.metodo); });
  if (window.__SEED) window.__met = {MET_T, MET_C, metU3, metDados, abre:v => metodoAbre(v)};   // só no teste
