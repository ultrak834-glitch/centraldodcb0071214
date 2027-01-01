  // ---------- 25/12/2026 (v451): Arrume a frase. Pôr, com um toque, as vírgulas ou os acentos de crase que faltam ----------
  // Produzir a forma certa prende mais do que reconhecer. Crase: as frases certas de PT_PARES, com todo "a" sem acento.
  // Vírgula: banco próprio, só com vírgula obrigatória ou proibida (nada de adjunto curto, em que ela é livre). "|" = lugar da vírgula.
  // Agenda em est.af: {"crase.posição" ou "pont.posição": [passo, data]}, como no Caça ao erro. Frase nova só no FIM da lista.
  const AF_PONT = [
    ["Senhor diretor| o relatório está pronto.", "Vocativo separa-se sempre por vírgula.", "Chamou alguém = vírgula."],
    ["O relatório| senhor diretor| está pronto.", "Vocativo no meio da frase fica entre duas vírgulas.", "Chamamento no meio = duas vírgulas."],
    ["Aguarde na recepção| Marcelo.", "Vocativo no fim da frase: vírgula antes do nome.", "Nome de quem ouve a frase = vírgula."],
    ["O réu| porém| não compareceu à audiência.", "Conjunção adversativa deslocada fica entre vírgulas.", "PORÉM, CONTUDO, TODAVIA no meio = duas vírgulas."],
    ["A testemunha compareceu| mas nada declarou.", "Vírgula antes do MAS que liga orações.", "MAS com sentido de porém = vírgula antes."],
    ["O prazo era curto| portanto trabalhamos no sábado.", "Vírgula antes da conjunção conclusiva que abre a oração.", "PORTANTO, LOGO, POR ISSO = vírgula antes."],
    ["Não corra| que o piso está molhado.", "QUE com valor de POIS (explicação): vírgula antes.", "Ordem + QUE = pois: vírgula."],
    ["Compramos canetas| papel| envelopes e grampos.", "Itens de mesma função separam-se por vírgula; antes do E que fecha a lista, não.", "Lista = vírgula, menos antes do E final."],
    ["O advogado entrou| sentou-se| abriu a pasta e leu o contrato.", "Orações em sequência, sem conjunção, separam-se por vírgula.", "Verbo, verbo, verbo e verbo = lista."],
    ["Brasília| capital do país| foi inaugurada em 1960.", "Aposto explicativo fica entre vírgulas.", "Dá para trocar um pelo outro = aposto, duas vírgulas."],
    ["O Sol| que é uma estrela| aquece a Terra.", "Adjetiva explicativa (vale para o único Sol) fica entre vírgulas.", "Só existe um = explicativa, com vírgulas."],
    ["Machado de Assis| que fundou a Academia Brasileira de Letras| nasceu no Rio de Janeiro.", "Oração com QUE depois de nome próprio explica: entre vírgulas.", "Nome próprio + QUE = vírgulas."],
    ["Quando o juiz entrou| todos se levantaram.", "Oração adverbial antes da principal leva vírgula.", "QUANDO, SE, EMBORA no início = vírgula no fim da oração."],
    ["Se o recurso for negado| o processo voltará à origem.", "Condicional antes da principal: vírgula.", "SE no início = vírgula depois da condição."],
    ["Embora estivesse cansado| o escrevente terminou a ata.", "Concessiva antes da principal: vírgula.", "EMBORA no início = vírgula."],
    ["Como o sistema caiu| a audiência foi remarcada.", "Causal com COMO vem sempre antes e leva vírgula.", "COMO = já que, no início: vírgula."],
    ["Terminada a audiência| as partes saíram.", "Oração reduzida de particípio antes da principal: vírgula.", "Particípio abrindo a frase = vírgula."],
    ["Ao chegar ao fórum| o advogado procurou o cartório.", "Oração reduzida de infinitivo antes da principal: vírgula.", "AO + infinitivo no início = vírgula."],
    ["O pai prefere café; a mãe| chá.", "A vírgula marca o verbo que foi omitido (prefere).", "Verbo escondido = vírgula no lugar dele."],
    ["O autor pediu danos morais; o réu| a improcedência.", "Elipse do verbo PEDIU: vírgula no lugar dele.", "Verbo escondido = vírgula no lugar dele."],
    ["A decisão é provisória| isto é| pode ser alterada.", "Expressão explicativa fica entre vírgulas.", "ISTO É, OU SEJA, POR EXEMPLO = duas vírgulas."],
    ["Alguns documentos| por exemplo| exigem firma reconhecida.", "Expressão explicativa intercalada: duas vírgulas.", "POR EXEMPLO no meio = duas vírgulas."],
    ["São Paulo| 14 de março de 2027.", "Na data, vírgula depois do nome da cidade.", "Cidade, data."],
    ["O contrato| disse o advogado| é nulo.", "Oração intercalada (quem fala) fica entre vírgulas.", "DISSE FULANO no meio = duas vírgulas."],
    ["Eles queriam sair| e a chuva impediu o passeio.", "E ligando orações de sujeitos diferentes: vírgula.", "Sujeitos diferentes antes e depois do E = vírgula."],
    ["O documento chegou| não foi| porém| assinado.", "Orações sem conjunção no meio e adversativa deslocada: três vírgulas.", "Cada pausa com seu motivo: justaposição e PORÉM."],
    ["Os documentos entregues ontem no cartório pertencem ao autor da ação.", "Não se separa o sujeito do verbo, por mais longo que ele seja.", "Pergunte QUEM ao verbo: a resposta não leva vírgula."],
    ["O juiz da segunda vara cível deferiu o pedido do autor.", "Sujeito, verbo e complemento em ordem direta: sem vírgula.", "Ordem direta = nenhuma vírgula."],
    ["Todos os candidatos aprovados na primeira fase devem apresentar os documentos.", "Sujeito longo não se separa do verbo.", "Sujeito comprido é a isca: sem vírgula."],
    ["Os servidores sabem que o prazo termina amanhã.", "Não se separa o verbo da oração que o completa.", "SABER QUE, DIZER QUE = sem vírgula antes do QUE."],
    ["É necessário que as partes assinem o termo.", "A oração com QUE é o sujeito de É NECESSÁRIO: sem vírgula.", "É NECESSÁRIO QUE = ISSO é necessário: sem vírgula."],
    ["O candidato que chegar atrasado não fará a prova.", "Adjetiva restritiva (só quem chegar atrasado): sem vírgula.", "Se a parte com QUE limita o grupo, sem vírgula."],
    ["Quem perde o prazo perde o direito de recorrer.", "A oração QUEM PERDE O PRAZO é o sujeito de PERDE: sem vírgula.", "QUEM + verbo + verbo = sem vírgula no meio."],
    ["O sucesso do acordo depende de que as duas partes cedam.", "Não se separa o verbo do objeto indireto.", "DEPENDE DE = sem vírgula."],
    ["O servidor entregou a certidão ao advogado e voltou ao balcão.", "E com o mesmo sujeito: sem vírgula.", "Mesmo sujeito antes e depois do E = sem vírgula."],
    ["O advogado tem certeza de que o réu foi citado.", "Não se separa o nome do seu complemento.", "CERTEZA DE = sem vírgula."],
    ["Foram entregues ao cartório os documentos do processo.", "Sujeito depois do verbo também não se separa dele.", "Inverteu a ordem? Sujeito e verbo continuam sem vírgula."],
    ["Pedro| que é o filho mais velho de Ana| mora em Santos.", "Explicativa depois de nome próprio: entre vírgulas.", "Nome próprio + QUE = vírgulas."],
    ["Doutora Helena| posso juntar a procuração agora?", "Vocativo no início da frase: vírgula.", "Chamou alguém = vírgula."],
    ["O laudo ficou pronto; as fotos| não.", "A vírgula marca o verbo omitido (ficaram prontas).", "Verbo escondido = vírgula no lugar dele."],
    ["Caso a parte não pague| haverá multa.", "Condicional com CASO antes da principal: vírgula.", "CASO no início = vírgula no fim da condição."],
    ["Conforme determina a lei| o réu será intimado.", "Conformativa antes da principal: vírgula.", "CONFORME, SEGUNDO no início = vírgula."],
    ["Lendo a sentença| o advogado percebeu o erro.", "Reduzida de gerúndio antes da principal: vírgula.", "Gerúndio abrindo a frase = vírgula."],
    ["Estudou muito| todavia não passou.", "Vírgula antes da adversativa.", "TODAVIA, CONTUDO = vírgula antes."],
    ["Meu objetivo é que todos entendam a regra.", "O verbo SER não se separa do predicativo.", "É QUE = sem vírgula."],
    ["As provas aplicadas no domingo avaliaram a leitura dos candidatos.", "Sujeito longo, verbo e objeto: nenhuma vírgula.", "Sujeito comprido é a isca: sem vírgula."],
    ["O gerente| assim como os vendedores| participou da reunião.", "Expressão intercalada entre o sujeito e o verbo: duas vírgulas.", "ASSIM COMO, BEM COMO no meio = duas vírgulas."],
    ["Só sairei daqui quando receber a certidão.", "Adverbial depois da principal, em ordem direta e ligada ao SÓ: sem vírgula.", "SÓ… QUANDO = sem vírgula."]
  ];
  const AF_N = 10, AF_NOME = {pont:"vírgula", crase:"crase"}, AF_SEM = {"à":"a", "às":"as", "À":"A", "Às":"As", "àquele":"aquele", "àquela":"aquela", "àquilo":"aquilo", "àqueles":"aqueles", "àquelas":"aquelas"};
  // {w: palavras mostradas, pode: posições que aceitam toque, alvo: posições certas, boa: frase certa, r: regra, g: gatilho}
  function afItem(k, i){
    if (k === "pont"){ const x = AF_PONT[i]; if (!x) return null; const w = x[0].split(" "), alvo = w.map((p, n) => p.endsWith("|") ? n : -1).filter(n => n >= 0); return {id:"pont." + i, k, w:w.map(p => p.replace("|", "")), pode:w.map((_, n) => n).filter(n => n < w.length - 1 && !/;$/.test(w[n])), alvo, boa:x[0].replace(/\|/g, ","), r:x[1], g:x[2]}; }
    const x = PT_PARES.crase.it[i]; if (!x) return null; const w = x[0].split(" "), nu = p => p.replace(/[^A-Za-zÀ-ú]/g, ""), troca = p => { const n = nu(p); return AF_SEM[n] ? p.replace(n, AF_SEM[n]) : p; };
    return {id:"crase." + i, k, w:w.map(troca), pode:w.map((p, n) => /^(as?|aquel[ea]s?|aquilo)$/i.test(nu(troca(p))) ? n : -1).filter(n => n >= 0), alvo:w.map((p, n) => AF_SEM[nu(p)] ? n : -1).filter(n => n >= 0), boa:x[0], r:x[2], g:x[3]};
  }
  const afTodos = k => k === "pont" ? AF_PONT.map((_, i) => afItem(k, i)) : PT_PARES.crase.it.map((_, i) => afItem(k, i)).filter(x => x.pode.length);
  function afMonta(tema, so){
    const T = today(), out = []; (tema ? [tema] : ["pont", "crase"]).forEach(k => { const L = afTodos(k).map(x => { const s = (est.af || {})[x.id], ve = s && s[0] < 9 && s[1] <= T; return {x, ve, v:(ve ? 100 : 0) + (s && s[1] > T ? -50 : 0) + Math.random()}; }).filter(o => so ? o.ve : tema || o.v > -1).sort((a, b) => b.v - a.v); out.push(...L.slice(0, tema || so ? AF_N : AF_N / 2).map(o => o.x)); });
    return shuffle(out);
  }
  const afVence = () => { const T = today(); return Object.entries(est.af || {}).filter(([k, v]) => { const [a, i] = k.split("."); return v[0] < 9 && v[1] <= T && AF_NOME[a] && afItem(a, +i); }).length; };
  function arrumeAbre(tema, so){ const t = AF_NOME[tema] ? tema : "", f = afMonta(t, so); folhaAbrir({tipo:"arrume", tema:t, fila:f, total:f.length, pos:0, on:new Set(), viu:false, ok:0, no:[]}); }
  function afConfere(){
    const p = folha, x = p.fila[p.pos]; if (!x || p.viu) return; p.viu = true; const c = x.alvo.length === p.on.size && x.alvo.every(n => p.on.has(n)); x.certo = c;
    if (!x.volta){ if (c) p.ok++; else { p.no.push(x); p.fila.push(Object.assign({}, x, {volta:true, certo:false})); }
      if (estLoaded && !readOnly){ const m = est.af ||= {}, s = m[x.id]; if (!c) m[x.id] = [0, pmDias(1)]; else if (!s) m[x.id] = [9, pmDias(30)]; else if (s[1] <= today()){ const n = s[0] + 1; m[x.id] = n >= CA_D.length ? [9, pmDias(30)] : [n, pmDias(CA_D[n])]; } estSalvar(); } }
    folha.manter = true; folhaRender(); const b = document.querySelector("#sheet-body [data-af-prox]"); if (b) b.focus({preventScroll:true});
  }
  const afMarca = (x, w, on) => x.k === "pont" ? w + (on ? "," : "") : on ? w.replace(/[Aa]/, m => m === "A" ? "À" : "à") : w;
  function afRender(t, b){
    const p = folha; t.textContent = "Arrume a frase" + (p.tema ? ": " + AF_NOME[p.tema] : "");
    if (p.pos >= p.fila.length){ b.innerHTML = `<div class="pm pm-fim"><strong>${p.ok} de ${p.total} frases</strong><p>${p.total ? p.no.length ? "As que você errou voltam amanhã." : "Todas certas de primeira." : "Nenhuma frase para hoje."}</p>${p.no.length ? `<h4>Regras para fixar</h4><ul>${p.no.map(x => `<li><b>${esc(x.boa)}</b><span>${esc(x.g || x.r)}</span></li>`).join("")}</ul>` : ""}<div class="row"><button type="button" class="btn primary" data-af-mais="${p.tema}">Mais ${AF_N}</button>${p.tema ? "" : `<button type="button" class="btn" data-af-mais="pont">Só vírgula</button><button type="button" class="btn" data-af-mais="crase">Só crase</button>`}<button type="button" class="btn ghost" data-af-sai>Fechar</button></div></div>`; return; }
    const x = p.fila[p.pos], v = p.viu, cl = n => !v ? p.on.has(n) ? "on" : "" : x.alvo.includes(n) ? p.on.has(n) ? "bom" : "falta" : p.on.has(n) ? "sobra" : "", virg = x.k === "pont";
    const fr = x.w.map((w, n) => x.pode.includes(n) ? `<button type="button" data-af="${n}" class="${cl(n)}" aria-pressed="${p.on.has(n)}"${v ? " disabled" : ""}>${esc(afMarca(x, w, p.on.has(n) || v && x.alvo.includes(n)))}</button>` : `<span>${esc(w)}</span>`).join(" ");
    const nq = [x.alvo.filter(n => !p.on.has(n)).length, [...p.on].filter(n => !x.alvo.includes(n)).length], dz = virg ? ["vírgula", "vírgulas"] : ["crase", "crases"], q = n => `${n} ${dz[n > 1 ? 1 : 0]}`;
    b.innerHTML = `<div class="pm ca af"><div class="pm-cab"><span>${x.volta ? "de novo · " : ""}${virg ? "Ponha as vírgulas que faltam" : "Ponha a crase onde couber"}</span><span>${p.pos + 1} de ${p.fila.length}</span></div><p class="hint">${virg ? "Toque na palavra que vem antes da vírgula. Pode não faltar nenhuma." : "Toque no “a” para pôr ou tirar o acento. Pode não haver nenhum."}</p><p class="ca-f ${virg ? "" : "af-c"}">${fr}</p>
      ${v ? `<div class="pm-pq" role="status"><b>${x.certo ? "Isso." : [nq[0] && (nq[0] > 1 ? "Faltaram " : "Faltou ") + q(nq[0]), nq[1] && (nq[1] > 1 ? "sobraram " : "sobrou ") + q(nq[1])].filter(Boolean).join(" e ").replace(/^./, c => c.toUpperCase()) + "."}</b> ${x.certo ? "" : esc(x.boa) + "<br>"}${esc(x.r)}${x.g ? `<br><b>Gatilho:</b> ${esc(x.g)}` : ""}</div><button type="button" class="btn big primary" data-af-prox>${p.pos + 1 < p.fila.length ? "Próxima" : "Ver resultado"}</button>` : `<button type="button" class="btn big primary" data-af-ok>${p.on.size ? "Conferir" : virg ? "Não falta vírgula" : "Não há crase"}</button>`}</div>`;
  }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "arrume") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    if (d.af != null){ const n = +d.af; p.on.has(n) ? p.on.delete(n) : p.on.add(n); p.manter = true; folhaRender(); const b = document.querySelector(`#sheet-body [data-af="${n}"]`); if (b) b.focus({preventScroll:true}); }
    else if (d.afOk != null) afConfere(); else if (d.afProx != null){ p.pos++; p.on = new Set(); p.viu = false; folhaRender(); } else if (d.afMais != null) arrumeAbre(d.afMais); else if (d.afSai != null) folhaFechar(); });
  // na correção de um erro de vírgula ou de crase
  const afLink = it => { const k = it && /portug/i.test(it.disciplina || it.disc || "") && ptTema(it.assunto || ""); return k && AF_NOME[k] ? `<button type="button" class="btn sm" data-arrume="${k}">✎ Arrume a frase: ${AF_NOME[k]}</button>` : ""; };
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-arrume]"); if (x){ e.preventDefault(); arrumeAbre(x.dataset.arrume); } });
  if (window.__SEED) window.__af = {AF_PONT, afTodos, fila:() => folha.fila, est:() => est.af};
