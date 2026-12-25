  // ---------- 24/12/2026 (v434): Tese certa. Treino de 3 minutos para a redação, sem escrever: qual frase serve de tese? ----------
  // Para cada proposta da Central, a tese de "cam" e três frases que perdem nota: em cima do muro (m), assunto vizinho (f) e simples
  // informação, de que ninguém discorda (i). Depois da tese, qual argumento a sustenta. Não grava nada além do dia em que foi feito (tese-dia).
  const TS_POR = {m:"fica em cima do muro: mostra os dois lados e não diz o que o autor pensa", f:"foge para um assunto vizinho: a banca desconta em “tema”", i:"só informa: ninguém discordaria, então não há o que defender"};
  const TS_ERR = {
    b1:["O trabalho remoto tem vantagens e desvantagens, e cada um deve avaliar o que é melhor.", "Os computadores portáteis tornaram-se mais leves e baratos nos últimos anos.", "Muitas empresas permitem que parte dos funcionários trabalhe de casa."],
    b2:["A inteligência artificial pode ajudar ou atrapalhar o estudante, dependendo do caso.", "Os professores brasileiros merecem salários melhores e turmas menores.", "Ferramentas de inteligência artificial respondem a perguntas de várias matérias."],
    b3:["Consumir traz prazer para alguns e problemas para outros, e isso varia de pessoa para pessoa.", "As lojas virtuais precisam entregar os produtos com mais rapidez.", "As pessoas compram produtos em lojas físicas e pela internet."],
    b4:["As redes sociais têm lados bons e ruins para os jovens, e é difícil apontar responsáveis.", "O preço dos celulares impede que muitos jovens tenham aparelhos modernos.", "Grande parte dos jovens usa redes sociais todos os dias."],
    b5:["Há quem prefira o carro e há quem prefira o ônibus, e ambos têm suas razões.", "Os motoristas deveriam fazer revisões periódicas em seus veículos.", "Nas grandes cidades circulam carros, ônibus, motos e bicicletas."],
    b6:["A liberdade de expressão é importante, e o combate às notícias falsas também é.", "Os jornais impressos perderam leitores e reduziram suas equipes.", "Notícias falsas circulam em aplicativos de mensagens e redes sociais."],
    b7:["O processo digital ajudou algumas pessoas e prejudicou outras, como toda mudança.", "Os concursos para o Judiciário deveriam cobrar mais conhecimentos de informática.", "Hoje, a maior parte dos processos judiciais tramita em meio eletrônico."],
    b8:["Alguns defendem a ajuda entre cidadãos, e outros esperam pelo Estado; os dois lados têm razão.", "Os hospitais públicos precisam de mais médicos especialistas.", "Muitas pessoas participam de campanhas de doação no fim do ano."],
    b9:["Envelhecer pode ser bom ou ruim, conforme a vida que cada um levou.", "Os jovens precisam de mais oportunidades no primeiro emprego.", "A população idosa brasileira vem crescendo."],
    b10:["O reconhecimento facial tem defensores e críticos, e o debate está longe de acabar.", "Os policiais deveriam receber treinamento físico com mais frequência.", "Câmeras de reconhecimento facial comparam rostos com imagens de um banco de dados."],
    b11:["Há bons argumentos a favor e contra o celular na escola, e a decisão é complicada.", "As escolas brasileiras precisam de quadras cobertas e bibliotecas maiores.", "Muitos estudantes levam o celular para a escola."],
    b12:["Apostar é diversão para uns e problema para outros, e cada caso é um caso.", "Os clubes de futebol deveriam investir mais nas categorias de base.", "Existem muitos sites e aplicativos de apostas em funcionamento."],
    b13:["As enchentes têm causas naturais e humanas, e não se sabe qual pesa mais.", "Os meteorologistas utilizam satélites cada vez mais modernos.", "Chuvas fortes costumam atingir várias cidades durante o verão."],
    b14:["Trabalhar por aplicativo agrada a alguns e desagrada a outros, conforme a necessidade.", "Os restaurantes deveriam reduzir o uso de embalagens plásticas nas entregas.", "Muitos trabalhadores fazem entregas e corridas por meio de aplicativos."],
    b15:["Uns preferem textos formais, outros preferem textos simples, e há lugar para os dois.", "As repartições públicas deveriam ampliar o horário de atendimento.", "Os órgãos públicos enviam cartas e mensagens aos cidadãos."],
    b16:["As críticas nas redes podem ser justas ou injustas, dependendo do ponto de vista.", "A velocidade da internet ainda é baixa em muitas regiões do país.", "Usuários comentam diariamente a conduta de pessoas e empresas nas redes sociais."],
    b17:["Algumas pessoas confiam nas vacinas e outras não, e cada família sabe o que é melhor.", "Os postos de saúde precisam de mais dentistas e fisioterapeutas.", "As vacinas são aplicadas em postos de saúde de todo o país."],
    b18:["Publicar fotos dos filhos pode ser bonito ou perigoso, conforme a situação.", "As escolas infantis deveriam oferecer refeições mais saudáveis.", "Muitos pais publicam fotos e vídeos de seus filhos nas redes."],
    b19:["Cuidar de alguém é difícil para uns e gratificante para outros.", "Os cursos superiores da área da saúde deveriam ser mais curtos.", "Muitas pessoas cuidam de crianças e idosos dentro de casa."],
    b20:["A indústria e o consumidor têm seus motivos, e não é simples dizer quem está errado.", "As fábricas de eletrônicos deveriam pagar salários maiores aos operários.", "Celulares, pilhas e computadores descartados são chamados de lixo eletrônico."],
    b21:["Há quem goste de livro em papel e há quem goste de tela, e ambos estão certos.", "Os autores brasileiros merecem receber mais direitos autorais.", "Hoje é possível ler livros no telefone, no computador e em papel."],
    b22:["Praças agradam a alguns moradores, enquanto outros preferem ficar em casa.", "Os condomínios deveriam cobrar taxas menores de seus moradores.", "As cidades têm praças, parques e centros comerciais."],
    b23:["Os procedimentos estéticos podem fazer bem ou mal, e isso depende de cada um.", "Os cursos de fotografia deveriam ensinar o uso correto da iluminação.", "Clínicas oferecem diversos tipos de procedimentos estéticos."],
    b24:["O atendimento por robôs tem pontos positivos e negativos, como toda tecnologia.", "Os servidores públicos deveriam trabalhar em prédios mais modernos.", "Empresas e órgãos públicos usam robôs para responder a mensagens."]};
  const TS_N = 5;
  function teseMonta(){
    const vistos = (lsGet("tese-vistos") || "").split(",").filter(Boolean), todos = RED_BANCO.filter(p => TS_ERR[p.id] && p.cam), novos = todos.filter(p => !vistos.includes(p.id));
    const l = shuffle(novos.length >= TS_N ? novos : todos).slice(0, TS_N), out = [];
    l.forEach(p => {
      out.push({p, k:"t", ops:shuffle([{s:p.cam[0], ok:1}].concat(TS_ERR[p.id].map((s, i) => ({s, por:TS_POR["mfi"[i]]}))))});
      const ot = shuffle(l.filter(x => x !== p)).slice(0, 2);
      out.push({p, k:"a", ops:shuffle([{s:p.cam[1 + Math.floor(Math.random() * 2)], ok:1}, {s:TS_ERR[p.id][2], por:"é um dado do assunto, mas não explica por que a tese está certa"}].concat(ot.map(x => ({s:x.cam[1], por:"sustenta outra tese, sobre outro tema"}))))});
    });
    lsSet("tese-vistos", (novos.length >= TS_N ? vistos : []).concat(l.map(p => p.id)).join(","));
    return out;
  }
  function teseAbre(){ folhaAbrir({tipo:"tese", fila:teseMonta(), pos:0, esc:null, ok:0, no:[], t0:Date.now()}); }
  function teseRender(t, b){
    const p = folha; t.textContent = "Tese certa: treino de redação";
    if (p.pos >= p.fila.length){
      const c = {}; p.no.forEach(x => c[x] = (c[x] || 0) + 1);
      b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.fila.length} certas</strong><p>Tempo: ${Math.max(1, Math.round((Date.now() - p.t0) / 60000))} min.</p>${p.no.length ? `<h4>O que te enganou</h4><ul>${Object.keys(c).map(k => `<li><b>${c[k]}×</b><span>${esc(k[0].toUpperCase() + k.slice(1))}.</span></li>`).join("")}</ul>` : ""}<div class="pm-pq"><b>Regra:</b> tese = resposta à pergunta do tema, em uma frase de que alguém pode discordar.<br><b>Gatilho:</b> leu a frase e cabe “por quê?” depois dela? É tese. Cabe “e daí?”? É só informação.</div><div class="row"><button type="button" class="btn primary" data-tese>Mais ${TS_N} temas</button><button type="button" class="btn" data-ts-red="${esc(p.fila[0].p.id)}">Escrever sobre um deles</button></div></div>`; return;
    }
    const x = p.fila[p.pos], r = p.esc != null;
    b.innerHTML = `<div class="pm du ts"><div class="pm-cab"><span>${x.k === "t" ? "Qual frase serve de tese?" : "Qual argumento sustenta a tese?"}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="pm-sit"><b>${esc(x.p.tema)}</b>${x.k === "a" ? `<br><br>Tese: ${esc(x.p.cam[0])}` : ""}</p>
      <div class="pm-op" role="group" aria-label="Escolha">${x.ops.map((o, i) => `<button type="button" data-ts="${i}" class="${r ? o.ok ? "certa" : i === p.esc ? "errada" : "apaga" : ""}"${r ? " disabled" : ""}>${esc(o.s)}${r && o.ok ? " ✓" : r && i === p.esc ? " ✗" : ""}${r && !o.ok ? `<small>${esc(o.por)}</small>` : ""}</button>`).join("")}</div>
      ${r ? `<button type="button" class="btn big primary" data-ts-prox>${p.pos + 1 < p.fila.length ? "Próxima" : "Ver resultado"}</button>` : ""}</div>`;
  }
  $("sheet-body").addEventListener("click", e => {
    if (!folha || folha.tipo !== "tese") return; const x = e.target.closest("button"); if (!x) return; const p = folha;
    if (x.dataset.ts != null){ if (p.esc != null) return; p.esc = +x.dataset.ts; const o = p.fila[p.pos].ops[p.esc]; if (o.ok) p.ok++; else p.no.push(o.por); p.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-ts-prox]"); if (b) b.focus({preventScroll:true}); }
    else if (x.dataset.tsProx != null){ p.pos++; p.esc = null; folhaRender(); }
    else if (x.dataset.tsRed != null){ const pr = RED_BANCO.find(z => z.id === x.dataset.tsRed); folhaFechar(); redAbrir(null); if (pr){ R.prop = pr; R.id = null; R.fase = "proposta"; R.res = null; R.ver = null; redRender(); window.scrollTo(0, 0); } }
  });
  document.addEventListener("keydown", e => { if (!folha || folha.tipo !== "tese" || folha.esc != null || e.ctrlKey || e.metaKey || e.altKey) return; const b = /^[1-4]$/.test(e.key) && document.querySelector(`#sheet-body [data-ts="${e.key - 1}"]`); if (b){ e.preventDefault(); b.click(); } });
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-tese]"); if (x){ e.preventDefault(); teseAbre(); } });
