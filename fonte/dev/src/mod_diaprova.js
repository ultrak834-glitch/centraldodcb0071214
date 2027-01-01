  // ---------- 01/01/2027 (v709): Dia da prova e depois ----------
  // Pedido dele: a Central do início ao fim. Gran e Estratégia acompanham o pós-prova com ranking e recurso; aqui entram o que levar, as marcas de tempo (relógio não entra na sala),
  // a folha de respostas corrigida pelos mínimos do edital, o texto do recurso e os prazos contados. As regras vêm do edital, em provas.json, campo "dia".
  // est.af, passo 9 (nunca vence): pd.l = [9, dia, "itens conferidos"]; pd.p = [9, dia, início, ordem da redação]; pd.r = [9, dia, respostas]; pd.g = [9, dia, gabarito]; pd.d = [9, dia, data do gabarito]; pd.q<n> = [9, dia, recurso em JSON].
  const DP_ORD = {meio:"Redação no meio", ini:"Redação primeiro", fim:"Redação por último"}, DP_MOT = [["duas", "Duas alternativas certas"], ["nenhuma", "Nenhuma alternativa certa"], ["lei", "O gabarito contraria a lei ou o texto"], ["fora", "Assunto fora do edital"], ["erro", "Enunciado com erro ou ambíguo"]];
  const DP_FATO = {duas:(m, g) => `as alternativas ${[m, g].sort().join(" e ")} respondem ao enunciado`, nenhuma:() => "nenhuma alternativa responde ao enunciado", lei:(m, g) => `a alternativa ${g}, indicada no gabarito, não está de acordo com a fonte citada abaixo`, fora:() => "o assunto cobrado não consta do conteúdo programático do edital", erro:() => "o enunciado tem erro ou permite mais de uma leitura, o que impede a resposta única"};
  const dpProva = () => PROVS.find(p => p.dia && p.id === alvo()) || PROVS.find(p => p.dia && /^(ativa|aguardando)$/.test(p.status)) || null;
  const dpLe = k => ((est && est.af) || {})["pd." + k], dpGrava = (k, ...v) => { if (!estLoaded || readOnly) return false; (est.af ||= {})["pd." + k] = [9, today(), ...v]; estSalvar(); return true; };
  // ---------- datas: dia útil sem os feriados nacionais, a Sexta-feira Santa e o Corpus Christi ----------
  const dpPascoa = a => { const g = a % 19, c = a / 100 | 0, h = (c - (c / 4 | 0) - ((8 * c + 13) / 25 | 0) + 19 * g + 15) % 30, i = h - (h / 28 | 0) * (1 - (29 / (h + 1) | 0) * ((21 - g) / 11 | 0)), j = (a + (a / 4 | 0) + i + 2 - c + (c / 4 | 0)) % 7, l = i - j, m = 3 + ((l + 40) / 44 | 0); return `${a}-${String(m).padStart(2, "0")}-${String(l + 28 - 31 * (m / 4 | 0)).padStart(2, "0")}`; };
  const dpFer = a => { const p = dpPascoa(a); return new Set([addDays(p, -2), addDays(p, 60)]); };
  const dpRec = (pub, n) => { const ini = kpProx(pub, dpFer(+pub.slice(0, 4))); return [ini, addDays(ini, (n || 5) - 1)]; };   // "5 dias corridos, contados a partir do primeiro dia útil subsequente ao da disponibilização"
  const dpPub = p => (dpLe("d") || [])[2] || p.dia.gab, dpDia = d => `${WDN[new Date(d + "T12:00:00-03:00").getUTCDay()]}, ${br(d)}`;
  // ---------- marcas de tempo: o que sobra da redação, da folha e da volta é dividido pelo ritmo dele em cada bloco ----------
  function dpMarcas(p, ini, ord){
    const c = p.id, k = p.dia.tempos, bs = ensBlocos(c) || [], rt = rtConta(c), livre = p.minutos - k.tema - k.red - k.folha - k.volta;
    const l = bs.map(b => { const q = qBloco(c, b), s = rt.l ? rt.l.filter(x => b.discs.includes(x.d)).reduce((a, x) => a + x.t, 0) : q; return {n:b.nome, q, s}; }), tot = l.reduce((a, x) => a + x.s, 0) || 1, B = l.map(x => ({n:x.n, q:x.q, m:x.s / tot * livre})), R = {n:"Redação", s:"Rascunho e texto definitivo", m:k.red};
    const seq = [{n:"Ler o tema da redação", s:"Anote a tese e dois argumentos", m:k.tema}].concat(ord === "ini" ? [R, ...B] : ord === "fim" ? [...B, R] : [...B.slice(0, -1), R, ...B.slice(-1)], [{n:"Folha de respostas", s:"Passe tudo o que já decidiu", m:k.folha}, {n:"Voltar às marcadas", s:"Direto na folha, até o fim", m:k.volta}]);
    const [h, mi] = ini.split(":").map(Number); let t = 0; const hm = x => { const y = (h * 60 + mi + x) % 1440; return `${String(y / 60 | 0).padStart(2, "0")}:${String(y % 60).padStart(2, "0")}`; };
    return seq.map((x, i) => { const a = Math.round(t / 5) * 5; t += x.m; const f = i === seq.length - 1 ? p.minutos : Math.round(t / 5) * 5; return Object.assign(x, {de:hm(a), ate:hm(f), min:f - a}); });
  }
  const dpMin = m => m < 60 ? `${m} min` : `${m / 60 | 0} h${m % 60 ? ` ${String(m % 60).padStart(2, "0")}` : ""}`;
  // ---------- correção ----------
  const dpResp = p => String((dpLe("r") || [])[2] || "").padEnd(p.questoes, " ").slice(0, p.questoes), dpGab = p => String((dpLe("g") || [])[2] || "");
  function dpAnt(p){ let n = 1; const mapa = (ensBlocos(p.id) || []).map(b => { const q = qBloco(p.id, b), x = [b.discs[0], n, n + q - 1]; n += q; return x; }); return {id:"pd", c:p.id, nome:`Prova de ${br(p.data)}`, gab:dpGab(p), mapa}; }
  function dpNota(p){ const r = dpResp(p), g = dpGab(p); if (g.length !== p.questoes || !r.trim()) return null; const a = dpAnt(p), c = corrigirAnt(a, r.replace(/ /g, "-")); return c.ok == null ? null : Object.assign(c, {a, bl:antBlocos(a, c.por)}); }
  const dpRq = n => { try { return JSON.parse((dpLe("q" + n) || [])[2] || "null"); } catch(_){ return null; } };
  function dpTexto(p, n, o){
    const r = dpResp(p)[n - 1], g = dpGab(p)[n - 1] || "", f = (DP_FATO[o.m] || (() => ""))(r, g), troca = o.p === "troca" && /[A-E]/.test(r);
    return [`Questão ${n} da prova objetiva. Cargo: ${p.cargo.replace(/\s*\(.*$/, "")}.`, `Fato: o gabarito indica a alternativa ${g}${f ? `, mas ${f}` : ""}.`, o.x ? `Razões: ${o.x.trim().replace(/\.?$/, ".")}` : "", o.f ? `Fundamento: ${o.f.trim().replace(/\.?$/, ".")}` : "", `Pedido: ${troca ? `a alteração do gabarito para a alternativa ${r}` : "a anulação da questão"}.`].filter(Boolean).join("\n\n");
  }
  // ---------- tela ----------
  function diaProvaAbre(v){ const p = dpProva(); if (!p){ toast("Nenhuma prova com o dia detalhado."); return; } folhaAbrir({tipo:"diaprova", v:v || (today() > p.data || today() === p.data && dpLe("r") ? "depois" : today() === p.data ? "sala" : "antes"), cob:false, vis:new Set()}); }
  function dpRender(t, b){
    const f = folha, p = dpProva(), y = b.scrollTop; if (!p) return; t.textContent = f.q ? `Recurso da questão ${f.q}` : "Dia da prova e depois"; const d = diffDays(today(), p.data);
    const V = [["antes", "Antes"], ["sala", "Na sala"], ["depois", "Depois"]], fonte = `<p class="hint">Regras do <a href="${esc(p.dia.edital)}" target="_blank" rel="noopener">edital</a>, capítulos IX a XVIII. Se a convocação mudar algo, vale ela.</p>`;
    b.innerHTML = f.q ? dpRecHtml(p, f.q) : `<div class="dp"><p class="dp-cab"><b>${esc(p.id)}</b><span>${esc(dpDia(p.data))}${d > 0 ? `, ${d === 1 ? "amanhã" : `em ${d} dias`}` : d === 0 ? ", hoje" : ""}</span></p><div class="chips" role="group" aria-label="Partes">${V.map(([k, n]) => `<button type="button" class="chip${f.v === k ? " on" : ""}" data-dp="v:${k}" aria-pressed="${f.v === k}">${n}</button>`).join("")}</div>${f.v === "sala" ? dpSala(p) : f.v === "depois" ? dpDepois(p) : dpAntes(p)}${fonte}</div>`;
    b.scrollTop = f.manter ? y : 0; f.manter = false;
  }
  function dpAntes(p){
    const ok = new Set(String((dpLe("l") || [])[2] || "").split(",")), n = p.dia.antes.filter(x => ok.has(x[0])).length;
    return `<div class="dp-l">${p.dia.antes.map(([k, t, x]) => `<label class="dp-i${ok.has(k) ? " ok" : ""}"><input type="checkbox" data-dp-l="${k}"${ok.has(k) ? " checked" : ""}><span><b>${esc(t)}</b><small>${esc(x)}</small></span></label>`).join("")}</div><p class="hint" role="status">${n === p.dia.antes.length ? "Tudo conferido." : `${n} de ${p.dia.antes.length} conferidos.`}</p>
      <h4>Não entra</h4><ul class="dp-n">${p.dia.nao.map(x => `<li>${esc(x)}</li>`).join("")}</ul><div class="row"><a class="btn" href="https://www.vunesp.com.br" target="_blank" rel="noopener">Site da VUNESP</a><button type="button" class="btn" data-dp="ics">Pôr as datas na agenda</button></div>`;
  }
  function dpSala(p){
    const s = dpLe("p") || [], ini = /^\d\d:\d\d$/.test(s[2] || "") ? s[2] : p.dia.ini, ord = DP_ORD[s[3]] ? s[3] : "meio", M = dpMarcas(p, ini, ord), rt = rtConta(p.id), f = folha;
    return `<div class="dp-t"><label>Início <input type="time" data-dp-ini value="${ini}"></label><div class="chips" role="group" aria-label="Lugar da redação">${Object.entries(DP_ORD).map(([k, n]) => `<button type="button" class="chip${ord === k ? " on" : ""}" data-dp="o:${k}" aria-pressed="${ord === k}">${n}</button>`).join("")}</div></div>
      <ol class="dp-m">${M.map((x, i) => `<li><button type="button" data-dp="h:${i}" class="${f.cob && !f.vis.has(i) ? "cob" : ""}"${f.cob ? "" : " disabled"} aria-label="${f.cob && !f.vis.has(i) ? `Hora coberta: ${esc(x.n)}` : x.de}">${f.cob && !f.vis.has(i) ? "?" : x.de}</button><div><b>${esc(x.n)}</b><small>${x.q ? `${x.q} questões, ${rtSeg(Math.round(x.min * 60 / x.q / 5) * 5)} cada` : esc(x.s)}</small></div><span>${dpMin(x.min)}</span></li>`).join("")}</ol>
      <button type="button" class="btn${f.cob ? "" : " primary"}" data-dp="cob">${f.cob ? "Mostrar as horas" : "Cobrir as horas e lembrar"}</button>
      <p class="hint">${s[2] ? "" : "Troque o início quando sair a convocação. "}Relógio não entra: guarde estas horas de cabeça e pergunte a hora ao fiscal. ${ord === "meio" ? "A redação fica antes das Gerais porque, se faltar tempo, dá para chutar as últimas questões, e a redação não. " : ""}${rt.l ? `O tempo de cada bloco segue o seu ritmo no Treino, em que as ${p.questoes} questões levariam ${dpMin(Math.round(rt.tot / 60))}.` : ""}</p>
      <h4>Regras da sala</h4><dl class="dp-r">${p.dia.sala.map(([k, x]) => `<dt>${esc(k)}</dt><dd>${esc(x)}</dd>`).join("")}</dl>`;
  }
  function dpEtapas(p){
    const T = today(), pub = dpPub(p), R = dpRec(pub, p.dia.rec); let px = false;
    return `<h4>O que vem depois</h4><ol class="dp-e">${p.dia.etapas.map(([d, t, x]) => { const a = d === "gab" ? pub : d === "rec" ? R[0] : d, z = d === "rec" ? R[1] : a, foi = a && z < T, ag = a && a <= T && T <= z, pr = a && !foi && !ag && !px; if (ag || pr) px = true;
      return `<li class="${foi ? "foi" : ag ? "ag" : pr ? "pr" : ""}"><span>${a ? `<b>${br(a)}</b>${z !== a ? `<small>a ${br(z)}</small>` : `<small>${esc(WDN[new Date(a + "T12:00:00-03:00").getUTCDay()].slice(0, 3))}</small>`}` : "<small>sem data</small>"}</span><div><b>${esc(t)}</b><p>${esc(x)}</p></div></li>`; }).join("")}</ol><p class="hint">Cada resultado novo (nota, redação, classificação) abre outro prazo: ${p.dia.rec} dias corridos, a partir do primeiro dia útil depois da publicação no DEJESP.</p>`;
  }
  function dpDepois(p){
    const T = today(); if (T < p.data) return `<p class="dp-f">No dia da prova, aqui aparece a folha para guardar as suas respostas. Com o gabarito, sai a nota por bloco, os mínimos do edital e o texto dos recursos.</p>${dpEtapas(p)}<button type="button" class="btn" data-dp="ics">Pôr as datas na agenda</button>`;
    const r = dpResp(p), m = r.replace(/[ ]/g, "").length, g = dpGab(p), c = dpNota(p), f = folha, pub = dpPub(p), R = dpRec(pub, p.dia.rec), prazo = T < R[0] ? `O recurso abre ${dpDia(R[0])} e vai até ${dpDia(R[1])}.` : T <= R[1] ? `<b>Recurso até ${dpDia(R[1])}.</b>` : `O prazo de recurso acabou em ${br(R[1])}.`;
    let h = ""; if (c && !f.edita){
      const nota = c.ok / c.N * 10, min = c.bl.filter(x => x.b.min && x.bo < Math.ceil(x.b.min)), ok = !min.length && c.ok >= p.dia.nota.min, co = (metaDe(p.id) || {}).corte, alto = co && nota >= co.v - 1e-9;
      h = `<div class="dp-v ${ok ? "ok" : "no"}"><strong>${c.ok}<small> de ${c.N}</small></strong><div><b>${ok ? `Nota ${nota.toFixed(2).replace(".", ",")}: passou dos mínimos` : min.length ? `Abaixo do mínimo em ${min.map(x => esc(x.b.nome)).join(" e ")}` : `Abaixo de ${p.dia.nota.min} acertos`}</b><p>${ok && co ? `${alto ? "Está acima" : "Ficou abaixo"} do corte de ${co.ano} em ${esc(co.nome)} (${String(co.v).replace(".", ",")}). A redação é corrigida para as ${p.dia.nota.corrige} melhores notas.` : ok ? "" : "Uma questão anulada vale ponto para todos: veja os recursos."}</p></div></div>
        <div class="dp-b">${c.bl.map(x => `<div class="${x.b.min && x.bo < Math.ceil(x.b.min) ? "no" : ""}"><span>${esc(x.b.nome)}</span><b>${x.bo}<small>/${x.bn}</small></b><i><em style="width:${x.bo / x.bn * 100}%"></em></i><small>${x.b.min ? `mínimo ${Math.ceil(x.b.min)}` : "sem mínimo"}</small></div>`).join("")}</div>
        <h4>Recurso</h4><p class="dp-f">${prazo} Só entra pelo site da VUNESP, um por questão, com razões e fundamento. Sem fundamento, cai sem análise. Aceito, pode subir ou baixar a nota.</p>${c.err.length ? `<div class="dp-er">${c.err.map(n => `<button type="button" data-dp="q:${n}" class="${dpRq(n) ? "tem" : ""}" aria-label="Questão ${n}: marcou ${r[n - 1].trim() || "em branco"}, gabarito ${g[n - 1]}${dpRq(n) ? ", recurso escrito" : ""}"><b>${n}</b><small>${esc(r[n - 1].trim() || "–")} › ${esc(g[n - 1])}</small></button>`).join("")}</div><p class="hint">As que você errou. Toque para escrever o recurso.</p>` : "<p class=\"hint\">Nenhuma errada.</p>"}
        <label class="dp-d">Gabarito publicado em <input type="date" data-dp-pub value="${pub}"></label><div class="row"><a class="btn primary" href="https://www.vunesp.com.br" target="_blank" rel="noopener">Abrir o site da VUNESP</a><button type="button" class="btn" data-dp="edita">Corrigir respostas ou gabarito</button></div>`;
    } else {
      const L = LETTERS.slice(0, p.alts || 5), bl = {}; let k = 0; (ensBlocos(p.id) || []).forEach(b => { bl[k] = b.nome; k += qBloco(p.id, b); });
      h = `<details class="dp-dg"${f.ga ? " open" : ""}><summary>Colar o gabarito oficial${g.length === p.questoes ? " (já está aqui)" : T < pub ? `, previsto para ${br(pub)}` : ""}</summary><textarea id="dp-gab" rows="4" spellcheck="false" autocapitalize="characters" aria-label="Gabarito oficial" placeholder="1-A 2-C 3-B… ou ACB…">${esc(g)}</textarea><p class="hint">Use X na questão anulada: ela conta como certa.</p><button type="button" class="btn primary" data-dp="gab">Corrigir</button></details>
        <h4>Suas respostas <small>${m} de ${p.questoes}</small></h4><div class="pp-g">${[...r].map((x, i) => `${bl[i] ? `<h3>${esc(bl[i])}</h3>` : ""}<div class="pp-q" role="group" aria-label="Questão ${i + 1}"><b>${i + 1}</b>${L.map(l => `<button type="button" data-dp="r:${i},${l}" aria-pressed="${x === l}">${l}</button>`).join("")}</div>`).join("")}</div>
        <details class="dp-dg"><summary>Digitar tudo de uma vez</summary><textarea id="dp-seq" rows="4" spellcheck="false" autocapitalize="characters" aria-label="Suas respostas em sequência" placeholder="ACBDE… com - nas que ficaram em branco">${esc(r.trimEnd().replace(/ /g, "-"))}</textarea><button type="button" class="btn" data-dp="seq">Usar estas respostas</button></details>${c ? `<button type="button" class="btn" data-dp="ver">Voltar à nota</button>` : ""}`;
    }
    return h + dpEtapas(p);
  }
  function dpRecHtml(p, n){
    const r = dpResp(p)[n - 1].trim(), g = dpGab(p)[n - 1], o = folha.o, tr = /[A-E]/.test(r);
    return `<div class="dp dp-rq"><p class="dp-f">Você marcou <b>${esc(r || "nenhuma")}</b>. O gabarito diz <b>${esc(g)}</b>.</p>
      <fieldset><legend>O que aconteceu</legend>${DP_MOT.filter(x => tr || x[0] !== "duas").map(([k, t]) => `<label><input type="radio" name="dp-m" value="${k}"${o.m === k ? " checked" : ""}><span>${t}</span></label>`).join("")}</fieldset>
      <fieldset><legend>O que você pede</legend><label><input type="radio" name="dp-p" value="anula"${o.p !== "troca" ? " checked" : ""}><span>Anular a questão</span></label>${tr ? `<label><input type="radio" name="dp-p" value="troca"${o.p === "troca" ? " checked" : ""}><span>Trocar o gabarito para ${esc(r)}</span></label>` : ""}</fieldset>
      <label class="field">Razões<textarea id="dp-x" rows="5" maxlength="1500" placeholder="O que a alternativa afirma, o que a fonte diz e por que as duas não batem.">${esc(o.x || "")}</textarea></label>
      <label class="field">Fundamento<input id="dp-fu" maxlength="300" value="${esc(o.f || "")}" placeholder="Artigo, súmula, item do edital ou linha do texto"></label>
      <div class="dp-tx"><b>Texto para colar no site</b><pre id="dp-pre">${esc(dpTexto(p, n, o))}</pre></div><div class="row"><button type="button" class="btn primary" data-dp="copia">Copiar</button><button type="button" class="btn" data-dp="volta">Voltar</button></div></div>`;
  }
  // ---------- agenda ----------
  function dpIcs(p){
    const di = x => x.replace(/-/g, ""), st = new Date().toISOString().replace(/[-:]|\.\d+/g, ""), tx = x => x.replace(/([\\,;])/g, "\\$1"), pub = dpPub(p), R = dpRec(pub, p.dia.rec), E = [[addDays(p.data, -1), addDays(p.data, -1), "Véspera da prova: separar documento e canetas", p.dia.antes.map(x => x[1]).join(", ")]]
      .concat(p.dia.etapas.filter(x => x[0]).map(([d, t, x]) => d === "rec" ? [R[0], R[1], t, x] : [d === "gab" ? pub : d, d === "gab" ? pub : d, t, x]));
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Central de Estudos//Dia da prova//PT", "CALSCALE:GREGORIAN"].concat(...E.map(([a, z, t, x], i) => ["BEGIN:VEVENT", `UID:dia-${st}-${i}@central`, `DTSTAMP:${st}`, `DTSTART;VALUE=DATE:${di(a)}`, `DTEND;VALUE=DATE:${di(addDays(z, 1))}`, `SUMMARY:${tx(`${p.id}: ${t}`)}`, `DESCRIPTION:${tx(x)}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${tx(t)}`, "TRIGGER:PT8H", "END:VALARM", "END:VEVENT"]), "END:VCALENDAR", "").join("\r\n");
  }
  async function dpCopia(tx){
    let ok = true; try { await navigator.clipboard.writeText(tx); } catch(_){ try { const s = getSelection(), r = document.createRange(); r.selectNodeContents($("dp-pre")); s.removeAllRanges(); s.addRange(r); ok = document.execCommand("copy"); s.removeAllRanges(); } catch(__){ ok = false; } }
    toast(ok ? "Recurso copiado. Cole no site da VUNESP." : "Este aparelho não deixou copiar.");
  }
  const dpFica = () => { folha.manter = true; folhaRender(); };
  function dpRqSalva(){ const f = folha; if (f && f.tipo === "diaprova" && f.q && (f.o.x || f.o.f || f.o.m)) dpGrava("q" + f.q, JSON.stringify(f.o)); }
  $("sheet-body").addEventListener("click", async e => {
    const f = folha; if (!f || f.tipo !== "diaprova") return; const b = e.target.closest("[data-dp]"); if (!b) return; const p = dpProva(), [k, v] = b.dataset.dp.split(/:(.*)/);
    if (k === "v"){ f.v = v; f.edita = false; folhaRender(); const x = $("sheet-body").querySelector(".chip.on"); if (x) x.focus({preventScroll:true}); }
    else if (k === "o"){ const s = dpLe("p") || []; dpGrava("p", s[2] || "", v); f.vis.clear(); dpFica(); }
    else if (k === "cob"){ f.cob = !f.cob; f.vis.clear(); dpFica(); } else if (k === "h"){ f.vis.add(+v); dpFica(); }
    else if (k === "ics"){ if (await ssBaixa("prova-tjsp.ics", dpIcs(p), "text/calendar;charset=utf-8")) toast("Abra o arquivo no celular para pôr na agenda."); }
    else if (k === "r"){ const [i, l] = v.split(","), r = [...dpResp(p)]; r[i] = r[i] === l ? " " : l; if (!dpGrava("r", r.join(""))){ toast("Sem conexão com o banco: a resposta não ficou guardada."); return; } dpFica(); const x = document.querySelector(`#sheet-body [data-dp="r:${i},${l}"]`); if (x) x.focus({preventScroll:true}); }
    else if (k === "seq"){ const r = lerCartao($("dp-seq").value, p.questoes); if (!r.filter(Boolean).length){ toast("Não achei letras de A a E no texto."); return; } dpGrava("r", r.map(x => x && x !== "-" && x !== "X" ? x : " ").join("")); dpFica(); toast(`${r.filter(x => /[A-E]/.test(x)).length} respostas guardadas.`); }
    else if (k === "gab"){ const g = lerCartao($("dp-gab").value, p.questoes), n = g.filter(x => /[A-EX]/.test(x)).length; if (n < p.questoes){ f.ga = true; toast(`O gabarito precisa das ${p.questoes} letras. Li ${n}.`); return; } if (!dpResp(p).trim()){ toast("Passe as suas respostas primeiro."); dpGrava("g", g.join("")); f.ga = false; dpFica(); return; } dpGrava("g", g.join("")); f.edita = false; f.ga = false; folhaRender(); dpAviso(); }
    else if (k === "edita"){ f.edita = true; folhaRender(); } else if (k === "ver"){ f.edita = false; folhaRender(); }
    else if (k === "q"){ f.q = +v; f.o = dpRq(+v) || {m:"", p:"anula", x:"", f:""}; folhaRender(); } else if (k === "volta"){ dpRqSalva(); f.q = 0; folhaRender(); }
    else if (k === "copia"){ if (!f.o.f || !f.o.x){ toast(!f.o.x ? "Escreva as razões." : "Falta o fundamento: sem ele o recurso cai sem análise."); const x = $(f.o.x ? "dp-fu" : "dp-x"); if (x) x.focus(); return; } dpRqSalva(); dpCopia(dpTexto(p, f.q, f.o)); }
  });
  $("sheet-body").addEventListener("change", e => {
    const f = folha; if (!f || f.tipo !== "diaprova") return; const d = e.target.dataset, p = dpProva();
    if (d.dpL){ const s = new Set(String((dpLe("l") || [])[2] || "").split(",").filter(Boolean)); e.target.checked ? s.add(d.dpL) : s.delete(d.dpL); dpGrava("l", [...s].join(",")); dpFica(); const x = document.querySelector(`#sheet-body [data-dp-l="${d.dpL}"]`); if (x) x.focus({preventScroll:true}); dpAviso(); }
    else if (d.dpIni != null){ if (/^\d\d:\d\d$/.test(e.target.value)){ dpGrava("p", e.target.value, (dpLe("p") || [])[3] || "meio"); dpFica(); } }
    else if (d.dpPub != null){ if (e.target.value > p.data){ dpGrava("d", e.target.value); dpFica(); dpAviso(); } }
    else if (e.target.name === "dp-m" || e.target.name === "dp-p"){ f.o[e.target.name.slice(3)] = e.target.value; $("dp-pre").textContent = dpTexto(p, f.q, f.o); dpRqSalva(); }
    else if (e.target.id === "dp-x" || e.target.id === "dp-fu") dpRqSalva();
  });
  $("sheet-body").addEventListener("input", e => { const f = folha; if (!f || f.tipo !== "diaprova" || !f.q) return; const k = {"dp-x":"x", "dp-fu":"f"}[e.target.id]; if (!k) return; f.o[k] = e.target.value; $("dp-pre").textContent = dpTexto(dpProva(), f.q, f.o); });
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-diaprova]"); if (b) diaProvaAbre(b.dataset.diaprova); });
  // ---------- aviso no alto de Hoje: da convocação ao fim do prazo de recurso ----------
  function dpAvisoDe(T){
    const p = dpProva(); if (!p || !estLoaded) return null; const d = diffDays(T, p.data), ok = new Set(String((dpLe("l") || [])[2] || "").split(",")), R = dpRec(dpPub(p), p.dia.rec), r = dpResp(p).trim(), g = dpGab(p);
    if (d > 20 || T > R[1]) return null;
    if (d > 7) return ok.has("conv") ? null : ["Saiu o local da prova?", "O edital de convocação traz o endereço e o horário.", "antes", "Conferir"];
    if (d > 0){ const f = p.dia.antes.filter(x => !ok.has(x[0])).map(x => x[1].replace(/^./, c => c.toLowerCase())); return [d === 1 ? "A prova é amanhã" : `A prova é em ${d} dias`, f.length ? `Falta conferir: ${f.slice(0, 2).join(" e ")}${f.length > 2 ? ` e mais ${f.length - 2}` : ""}.` : "Tudo conferido. Releia as marcas de tempo.", f.length ? "antes" : "sala", f.length ? "Conferir" : "Marcas de tempo"]; }
    if (d === 0) return ["A prova é hoje", "As marcas de tempo antes. Na volta, guarde as respostas.", r ? "depois" : "sala", "Abrir"];
    if (!r) return ["Guarde as suas respostas", "Passe o rascunho de gabarito para cá enquanto está à mão.", "depois", "Passar"];
    if (g.length !== p.questoes) return T < dpPub(p) ? ["Respostas guardadas", `O gabarito está previsto para ${dpDia(dpPub(p))}.`, "depois", "Ver"] : ["Cole o gabarito oficial", `O recurso vai até ${dpDia(R[1])}.`, "depois", "Corrigir"];
    return T >= R[0] ? [`Recurso até ${dpDia(R[1])}`, "Um por questão, no site da VUNESP.", "depois", "Abrir"] : null;
  }
  function dpAviso(){
    const at = $("h-insc"); if (!at) return; let el = $("h-dia"); const a = dpAvisoDe(today()); if (!a){ if (el) el.remove(); return; }
    if (!el){ el = document.createElement("div"); el.id = "h-dia"; el.className = "dp-av"; if (at.dataset.s) el.dataset.s = at.dataset.s; ($("h-vesp") || at).before(el); } setH(el, `<div><b>${esc(a[0])}</b><span>${esc(a[1])}</span></div><button type="button" class="btn sm" data-diaprova="${a[2]}">${esc(a[3])}</button>`);
  }
  const riDp0 = renderInscricao; renderInscricao = function(){ const o = riDp0.apply(this, arguments); try { dpAviso(); } catch(_){} return o; };
  if (window.__SEED) window.__dp = {dpRec, dpPascoa, dpMarcas, dpNota, dpTexto, dpIcs, dpAvisoDe, p:dpProva, abre:diaProvaAbre, f:() => folha, af:() => est.af, poe:(k, ...v) => dpGrava(k, ...v)};   // só no teste
