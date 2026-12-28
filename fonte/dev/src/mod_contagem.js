  // ---------- 25/12/2026 (v468): Conta o prazo (CPC 213 a 216, 219, 220, 224, 229 e 231) ----------
  // Desafio: a situação diz de onde o prazo parte e quem estuda toca no calendário o dia em que ele acaba. A correção mostra dia por dia e aponta o deslize
  // (contou o dia do começo, contou fim de semana, esqueceu a publicação, dobrou no processo eletrônico…). Calculadora: mesmos passos com data, prazo e feriados à escolha.
  // Só o que está no recorte do edital. Nada gravado; kp-seq (sequência de acertos) fica no aparelho.
  const KP_NAC = {"01-01":"Confraternização Universal", "04-21":"Tiradentes", "05-01":"Dia do Trabalho", "09-07":"Independência", "10-12":"Nossa Senhora Aparecida", "11-02":"Finados", "11-15":"Proclamação da República", "11-20":"Consciência Negra", "12-25":"Natal"};
  const KP_SEM = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"], KP_MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const kpMais = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10), kpDs = d => new Date(d + "T12:00:00Z").getUTCDay();
  const kpExt = d => `${KP_SEM[kpDs(d)]}, ${+d.slice(8)} de ${KP_MES[+d.slice(5, 7) - 1]}`, kpFer = (d, F) => F.has(d) || !!KP_NAC[d.slice(5)], kpUtil = (d, F) => { const s = kpDs(d); return s > 0 && s < 6 && !kpFer(d, F); };
  const kpRec = d => { const m = d.slice(5); return m >= "12-20" || m <= "01-20"; };
  const kpProx = (d, F, n) => { let x = d; for (let k = n || 1; k > 0;){ x = kpMais(x, 1); if (kpUtil(x, F)) k--; } return x; };
  // de onde o prazo parte: texto do enunciado, como se chega ao dia do começo e o artigo
  const KP_DE = {
    dje:{n:"Disponibilização no Diário eletrônico", t:"foi disponibilizada no Diário da Justiça eletrônico", c:(b, F) => kpProx(b, F), p:"Publicação = 1º dia útil DEPOIS da disponibilização (art. 224, § 2º). É o dia do começo.", dec:1},
    ar:{n:"Juntada do AR (correio)", t:"teve o aviso de recebimento da intimação, feita pelo correio, juntado aos autos", c:b => b, p:"Correio: o dia do começo é o da JUNTADA do AR, não o do recebimento (art. 231, I).", dec:1},
    man:{n:"Juntada do mandado (oficial)", t:"teve o mandado de intimação, cumprido pelo oficial de justiça, juntado aos autos", c:b => b, p:"Oficial de justiça: o dia do começo é o da JUNTADA do mandado cumprido (art. 231, II).", dec:1},
    esc:{n:"Ato do escrivão, em cartório", t:"foi comunicada à parte pelo próprio escrivão, em cartório,", c:b => b, p:"Ato do escrivão ou do chefe de secretaria: vale o dia em que a intimação OCORREU, sem juntada (art. 231, III).", dec:1},
    con:{n:"Consulta à intimação eletrônica", t:"foi consultada pela parte, no sistema de intimação eletrônica,", c:(b, F) => kpProx(b, F), p:"Eletrônica: o dia do começo é o dia útil SEGUINTE à consulta (art. 231, V).", dec:1},
    cnf:{n:"Confirmação da citação eletrônica", t:"citação eletrônica: a parte confirmou o recebimento", c:(b, F) => kpProx(b, F, 5), p:"Citação eletrônica confirmada: o dia do começo é o 5º dia útil seguinte à confirmação (art. 231, IX)."},
    crg:{n:"Carga dos autos", t:"chegou ao conhecimento da parte com a retirada dos autos em carga", c:b => b, p:"Carga: o dia do começo é o da própria CARGA (art. 231, VIII).", dec:1, fis:1}
  };
  function kpConta(o){   // {de, base, n, dobro, fer, sem:{pub, fer, rec, exc, cor}} → {com, fim, q:{dia:nº}}
    const F = o.fer || new Set(), s = o.sem || {}, vale = d => s.cor || (kpUtil(d, s.fer ? new Set() : F) && (s.rec || !kpRec(d))), com = s.pub ? o.base : KP_DE[o.de].c(o.base, F), N = o.n * (o.dobro ? 2 : 1), q = {}; let d = s.exc ? kpMais(com, -1) : com, k = 0, g = 0;
    while (k < N && g++ < 500){ d = kpMais(d, 1); if (vale(d)) q[d] = ++k; } let fim = d; while (s.cor && !kpUtil(fim, F)) fim = kpMais(fim, 1); return {com, fim, q, N};
  }
  const KP_ATO = [["opor embargos de declaração", 5, "1.023"], ["interpor apelação", 15, "1.003, § 5º"], ["interpor agravo de instrumento", 15, "1.003, § 5º"], ["interpor agravo interno", 15, "1.003, § 5º"], ["cumprir a ordem, para a qual a lei e o juiz não fixaram prazo", 5, "218, § 3º"], ["manifestar-se sobre documento juntado pela outra parte", 15, "437, § 1º"]];
  // cada deslize só é apontado quando leva a um dia diferente do certo
  const KP_ER = [[{pub:1}, o => o.de === "dje" ? "Contou da DISPONIBILIZAÇÃO. Primeiro vem a publicação, no dia útil seguinte (art. 224, § 2º)." : "Pulou a regra do dia do começo: " + KP_DE[o.de].p], [{exc:1}, () => "Contou o dia do começo. Ele fica de FORA; o do vencimento entra (art. 224)."], [{cor:1}, () => "Contou dias corridos. Prazo processual em dias = só dias ÚTEIS (art. 219)."], [{fer:1}, () => "Contou o feriado como dia útil (art. 216)."], [{rec:1}, () => "Contou dentro do recesso: de 20/12 a 20/1 o prazo fica SUSPENSO (art. 220)."], [{exc:1, pub:1}, () => "Contou da disponibilização e ainda incluiu o dia do começo."]];
  function kpDeslize(o, dia){
    const c = kpConta(o).fim; for (const [s, t] of KP_ER){ if (s.fer && !(o.fer && o.fer.size)) continue; if (kpConta(Object.assign({}, o, {sem:s})).fim === dia && dia !== c) return t(o); }
    const v = kpConta(Object.assign({}, o, {dobro:!o.dobro})).fim; if (dia === v) return o.dobro ? "Esqueceu o DOBRO: litisconsortes, procuradores de escritórios distintos e autos em papel (art. 229)." : o.eletro ? "Dobrou à toa: em autos ELETRÔNICOS não há prazo em dobro para litisconsortes (art. 229, § 2º)." : "Dobrou o prazo sem motivo.";
    return !kpUtil(dia, o.fer || new Set()) ? "O prazo nunca vence em sábado, domingo ou feriado." : dia < c ? "Acabou cedo demais: siga a contagem abaixo." : "Passou do dia: siga a contagem abaixo.";
  }
  function kpGera(tipo){
    for (let t = 0; t < 300; t++){
      const de = ctP(["dje", "dje", "dje", "dje", "ar", "man", "esc", "con", "cnf", "crg"]), rec = tipo ? tipo === "rec" : Math.random() < .12, dob = tipo ? tipo === "dob" : Math.random() < .16, [ato, n, art] = de === "cnf" ? ["contestar", 15, "335"] : ctP(KP_ATO), ano = +today().slice(0, 4) + 1;
      const base = rec ? `${ano}-12-${String(ctI(6, 18)).padStart(2, "0")}` : kpMais(`${ano}-01-25`, ctI(0, 290)); if (!kpUtil(base, new Set()) || !rec && kpRec(base)) continue; if (dob && de === "cnf") continue;
      const eletro = dob ? KP_DE[de].fis || de === "ar" || de === "man" ? false : Math.random() < .5 || de === "con" : null, o = {de, base, n, dobro:dob && !eletro, eletro:!!eletro, dob, ato, art, fer:new Set()};
      const p = kpConta(o); if (!rec && kpRec(p.fim)) continue; if (Math.random() < .55){ const cand = []; for (let d = kpMais(base, 1); d <= p.fim; d = kpMais(d, 1)) if (kpUtil(d, o.fer) && !kpRec(d)) cand.push(d); if (cand.length) o.fer.add(ctP(cand)); }
      const r = kpConta(o); if (r.fim > kpMais(base, 75)) continue; if ((o.fer.size && kpConta(Object.assign({}, o, {sem:{fer:1}})).fim === r.fim)) continue; return o;
    }
  }
  function kpTexto(o){
    const nac = []; const r = kpConta(o); for (let d = o.base; d <= r.fim; d = kpMais(d, 1)) if (KP_NAC[d.slice(5)] && !kpRec(d) && kpDs(d) % 6) nac.push(`${br(d)} (${KP_NAC[d.slice(5)]})`); const loc = [...o.fer].map(br), f = nac.concat(loc.map(x => `${x} (sem expediente no fórum)`));
    return `${KP_DE[o.de].dec ? `A decisão ${KP_DE[o.de].t}` : "Em"} ${KP_DE[o.de].dec ? "na" : ""} ${kpExt(o.base)}${KP_DE[o.de].dec ? "" : ", " + KP_DE[o.de].t.replace("citação eletrônica: ", "") + " da citação eletrônica"}.`.replace("na sábado", "no sábado").replace("na domingo", "no domingo").replace(/\s+/g, " ").replace("Em segunda", "Na segunda").replace(/^Em (terça|quarta|quinta|sexta)/, "Na $1")
      + (o.de === "cnf" ? " Não haverá audiência de conciliação." : "") + (o.dob ? ` Os réus têm procuradores de escritórios distintos, e os autos são ${o.eletro ? "ELETRÔNICOS" : "em papel"}.` : "") + (f.length ? ` Feriados no período: ${f.join(", ")}.` : " Não há feriado no período.") + ` Em que dia termina o prazo de ${o.n} dias para ${o.ato}?`;
  }
  function kpPassos(o){
    const r = kpConta(o), F = o.fer || new Set(), pri = Object.keys(r.q)[0], L = [`${KP_DE[o.de].p} Aqui: ${kpExt(r.com)}.`, `O dia do começo fica de fora: o 1º dia contado é ${kpExt(pri)} (art. 224${o.de === "dje" ? ", § 3º" : ""}).`];
    if (o.dob) L.push(o.eletro ? "Autos eletrônicos: o prazo NÃO dobra (art. 229, § 2º)." : `Escritórios distintos e autos em papel: ${o.n} × 2 = ${r.N} dias (art. 229).`); const pul = []; for (let d = kpMais(r.com, 1); d < r.fim; d = kpMais(d, 1)) if (kpFer(d, F) && kpDs(d) % 6 && !kpRec(d)) pul.push(br(d));
    L.push(`Só dias úteis: pule ${pul.length ? `sábados, domingos e ${pul.length > 1 ? "os feriados " : "o feriado de "}${pul.join(", ")}` : "sábados e domingos"} (arts. 216 e 219).`); if (kpRec(r.fim) || Object.keys(r.q).some((d, i, a) => i && d.slice(0, 4) !== a[i - 1].slice(0, 4))) L.push("De 20/12 a 20/1 o prazo fica suspenso e continua de onde parou (art. 220)."); L.push(`O ${r.N}º dia útil é ${kpExt(r.fim)}: o do vencimento ENTRA na conta. No processo eletrônico, dá para protocolar até as 24 horas (art. 213).`); return L;
  }
  function kpCal(o, ver, sel, ate){
    const r = kpConta(o), F = o.fer || new Set(), out = []; let m = o.base.slice(0, 7); const u = ate || r.fim.slice(0, 7);
    while (m <= u){ const p = m + "-01", dias = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate(), v = kpDs(p); let c = "<td></td>".repeat(v), l = "";
      for (let i = 1; i <= dias; i++){ const d = `${m}-${String(i).padStart(2, "0")}`, ut = kpUtil(d, F), k = r.q[d], cl = [!ut ? "nu" : "", F.has(d) || KP_NAC[d.slice(5)] ? "fe" : "", kpRec(d) ? "re" : "", d === o.base ? "ba" : "", ver && d === r.com && d !== o.base ? "co" : "", ver && k ? "ct" : "", ver && d === r.fim ? "fi" : "", sel === d && sel !== r.fim && ver ? "er" : "", sel === d ? "se" : ""].filter(Boolean).join(" ");
        const ro = ver ? d === r.fim ? "vence" : d === o.base ? "parte" : d === r.com ? "começo" : k ? `${k}º` : "" : d === o.base ? "parte" : ""; c += `<td class="${cl}"><button type="button" data-kp-d="${d}" aria-label="${kpExt(d)}${ro ? ", " + ro : ""}">${i}<i>${ro}</i></button></td>`; if ((v + i) % 7 === 0){ l += `<tr>${c}</tr>`; c = ""; } }
      if (c) l += `<tr>${c}</tr>`; out.push(`<table class="kp-c"><caption>${KP_MES[+m.slice(5) - 1]} de ${m.slice(0, 4)}</caption><thead><tr>${["D", "S", "T", "Q", "Q", "S", "S"].map((x, i) => `<th scope="col" aria-label="${KP_SEM[i]}">${x}</th>`).join("")}</tr></thead><tbody>${l}</tbody></table>`); m = kpMais(`${m}-28`, 5).slice(0, 7); }
    return `<div class="kp-cs">${out.join("")}</div>`;
  }
  function contagemAbre(o){ if (o && o.calc) folhaAbrir({tipo:"conta", calc:true, o:{de:"dje", base:today(), n:15, dobro:false, fer:new Set()}}); else folhaAbrir({tipo:"conta", o:kpGera(o && o.tipo), r:""}); }
  function kpRender(t, b){
    const p = folha, o = p.o, seg = `<div class="chips"><button type="button" class="chip" data-kp-m="jogo" aria-pressed="${!p.calc}">Desafio</button><button type="button" class="chip" data-kp-m="calc" aria-pressed="${!!p.calc}">Calculadora</button></div>`; t.textContent = "Conta o prazo";
    if (p.calc){ const r = kpConta(o);
      b.innerHTML = `<div class="kp">${seg}<div class="kp-f"><label>De onde o prazo parte<select data-kp-i="de">${Object.entries(KP_DE).map(([k, v]) => `<option value="${k}" ${k === o.de ? "selected" : ""}>${esc(v.n)}</option>`).join("")}</select></label><label>Data<input type="date" data-kp-i="base" value="${o.base}"></label><label>Prazo, em dias<input type="number" min="1" max="120" inputmode="numeric" data-kp-i="n" value="${o.n}"></label><label class="chk"><input type="checkbox" data-kp-i="dobro" ${o.dobro ? "checked" : ""}> Em dobro</label></div>
        <div class="pm-pq" role="status"><b>Vence ${kpDs(r.fim) % 6 ? "na" : "no"} ${kpExt(r.fim)}.</b> Começo: ${br(r.com)}. 1º dia contado: ${br(Object.keys(r.q)[0])}.</div><p class="hint">Toque em um dia para marcar ou tirar feriado. Os feriados nacionais fixos já estão marcados; Carnaval, Paixão e Corpus Christi, marque você.</p>${kpCal(o, true)}</div>`; return; }
    const seq = +(lsGet("kp-seq") || 0), r = kpConta(o), at = p.r === r.fim, u = kpMais(r.fim, 10).slice(0, 7);
    b.innerHTML = `<div class="kp">${seg}<p class="kp-e">${esc(kpTexto(o))}</p>${p.r ? `<div class="pm-pq ${at ? "" : "ruim"}" role="status"><b>${at ? `Certo.${seq > 1 ? ` ${seq} seguidas.` : ""}` : `Vence ${kpDs(r.fim) % 6 ? "na" : "no"} ${kpExt(r.fim)}.`}</b>${at ? "" : `<br>${esc(kpDeslize(o, p.r))}`}<ol>${kpPassos(o).map(x => `<li>${esc(x)}</li>`).join("")}</ol></div><button type="button" class="btn primary" data-kp-nv>Outro prazo</button>` : `<p class="hint">Toque no dia do vencimento.</p>`}${kpCal(o, !!p.r, p.r, u)}${p.r ? "" : `<p class="hint">Nesta conta valem só os dias úteis. O dia marcado com “parte” é o do enunciado.</p>`}</div>`;
  }
  $("sheet-body").addEventListener("click", e => { const p = folha; if (!p || p.tipo !== "conta") return; const z = e.target.closest("button"); if (!z) return; const d = z.dataset;
    if (d.kpM){ contagemAbre({calc:d.kpM === "calc"}); return; } if (d.kpNv != null){ contagemAbre(); $("sheet-body").scrollTop = 0; return; }
    if (d.kpD){ if (p.calc){ const F = p.o.fer; if (KP_NAC[d.kpD.slice(5)]) { toast("Feriado nacional: " + KP_NAC[d.kpD.slice(5)] + "."); return; } F.has(d.kpD) ? F.delete(d.kpD) : F.add(d.kpD); p.manter = true; folhaRender(); return; }
      if (p.r) return; if (d.kpD <= p.o.base){ toast("O prazo termina depois desse dia."); return; } p.r = d.kpD; lsSet("kp-seq", String(p.r === kpConta(p.o).fim ? +(lsGet("kp-seq") || 0) + 1 : 0)); folhaRender(); $("sheet-body").scrollTop = 0; } });
  $("sheet-body").addEventListener("change", e => { const p = folha, i = e.target.dataset && e.target.dataset.kpI; if (!p || p.tipo !== "conta" || !i) return; const v = i === "dobro" ? e.target.checked : i === "n" ? Math.min(120, Math.max(1, Math.round(+e.target.value) || 1)) : e.target.value; if (i === "base" && !/^\d{4}-\d\d-\d\d$/.test(v)) return; p.o[i] = v; setTimeout(() => { if (folha === p){ p.manter = true; folhaRender(); } }, 0); });
  const kpLink = it => it && /process(o|ual) civil/i.test(it.disciplina || it.disc || "") && /contagem|dias? [úu]te|art\.? ?(219|220|224|229|231)\b|disponibiliza|dia do começo/i.test([it.assunto, it.regra, it.gatilho].join(" ")) ? `<button type="button" class="btn sm" data-contagem>▥ Conta o prazo</button>` : "";
  document.addEventListener("click", e => { const x = e.target.closest && e.target.closest("[data-contagem]"); if (x){ e.preventDefault(); contagemAbre(); } });
  if (window.__SEED) window.__kp = {kpConta, kpGera, kpTexto, kpPassos, kpDeslize, kpLink, KP_DE, f:() => folha};
