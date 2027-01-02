  // ==========================================================================
  // 21/12/2026 · CENTRAL 5 (pedido dele: "melhora a central ao máximo… quero que ela fique irreconhecível de tão melhor").
  // Casca nova: menu lateral no PC, título por tela, telas curtas (segmentos) e o Mapa da prova (70 questões) na abertura.
  // Só monta com a classe v5 no <html> (head.html). Move elementos que já existem, sem trocar id nem gravar nada no banco:
  // no visual Grafite ou no Clássico este módulo não faz nada.
  // Aparelho: cad-visual ("" = Central 5, "grafite", "classico"), v5-seg (segmento aberto por aba), v5-tudo ("1" = tela inteira, sem segmentos).
  // ==========================================================================
  const v5On = document.documentElement.classList.contains("v5");
  const V5_SEG = {
    hoje: [["estudo", "Estudo"], ["desemp", "Desempenho"], ["agenda", "Agenda"]],
    caderno: [["revisar", "Revisar"], ["raiox", "Raio-X"], ["erros", "Todos os erros"]],
    fichas: [["estudar", "Estudar"], ["biblioteca", "Biblioteca"], ["materiais", "Materiais"]],
    provas: [["provas", "Provas"], ["ajuda", "Comandos"]]
  };
  const V5_TIT = {hoje:"Hoje", caderno:"Caderno de erros", gerador:"Treino", fichas:"Fichas", provas:"Provas"};
  const v5Ico = (d, extra = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${extra}>${d}</svg>`;
  const V5_IC = {
    busca: v5Ico('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'),
    edital: v5Ico('<path d="M5 4h14v16H5z"/><path d="m8 9 1.200 1.200L11.500 8M14 9h2.500M8 15l1.200 1.200L11.500 14M14 15h2.500"/>'),
    trazer: v5Ico('<path d="M12 3.5v11M7.5 10l4.5 4.5L16.5 10"/><path d="M4 15.5v3A1.5 1.5 0 0 0 5.500 20h13a1.500 1.500 0 0 0 1.500-1.500v-3"/>'),
    audio: v5Ico('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3.500" y="13.500" width="4" height="6.500" rx="1.600"/><rect x="16.500" y="13.500" width="4" height="6.500" rx="1.600"/>'),
    painel: v5Ico('<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>'),
    pomo: v5Ico('<circle cx="12" cy="13.500" r="7"/><path d="M12 9.500v4l2.500 1.500M9.500 3h5"/>'),
    bizus: v5Ico('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.500 10.900c.600.500 1 1.200 1 2.100h5c0-.900.400-1.600 1-2.100A6 6 0 0 0 12 3z"/>'),
    mais: v5Ico('<path d="M12 5v14M5 12h14"/>'),
    backup: v5Ico('<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8.500 20v-6h7v6"/>'),
    foco: v5Ico('<path d="M9 4H5.5A1.5 1.5 0 0 0 4 5.500V9M15 4h3.500A1.500 1.500 0 0 1 20 5.500V9M20 15v3.500a1.500 1.500 0 0 1-1.500 1.500H15M9 20H5.500A1.500 1.500 0 0 1 4 18.500V15"/>'),
    ajustes: v5Ico('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>')
  };
  const v5Seg = v => { let o = {}; try { o = JSON.parse(lsGet("v5-seg") || "{}") || {}; } catch(_){} return v ? o[v] : o; };
  const v5Tudo = () => lsGet("v5-tudo") === "1";

  // ---------- segmentos: cada aba em telas curtas ----------
  function v5Abre(aba, seg, semTopo){
    const v = $("view-" + aba), ss = V5_SEG[aba]; if (!v || !ss) return;
    if (!ss.some(s => s[0] === seg)) seg = ss[0][0];
    if (v5Tudo()) delete v.dataset.seg; else v.dataset.seg = seg;
    if (aba === "hoje"){ if (v5Tudo()) delete document.body.dataset.segHoje; else document.body.dataset.segHoje = seg; }
    const nav = v.querySelector(":scope > .v5-segs"); if (nav){ nav.hidden = v5Tudo(); nav.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v5seg === seg))); }
    const o = v5Seg(); o[aba] = seg; lsSet("v5-seg", JSON.stringify(o));
    if (!semTopo) window.scrollTo(0, 0);
  }
  // alguém mandou a tela ir até um elemento que está em outro segmento: abre o segmento antes
  function v5Revela(el){
    if (el && el.closest && el.closest(".gen-grid > .panel:first-child")) document.body.classList.remove("v5-play");
    if (!el || !el.closest || v5Tudo()) return;
    const dobrado = el.closest(".dob-f"); if (dobrado) dobAbre(dobrado);
    const v = el.closest(".view"); if (!v || !v.dataset.seg) return;
    const aba = v.id.slice(5), alvoSeg = (() => {
      if (aba === "hoje"){
        if (el.closest(".nuc2-main") || el.closest("#h-checkin")) return "estudo";
        if (el.closest(".nuc-datas,.ss") || el.closest("#view-hoje > .grid") || el.closest("#view-hoje > .panel")) return "agenda";
        if (el.closest(".nuc2-side")) return "desemp";
        return null;
      }
      const p = el.closest("[data-s]"); return p ? p.dataset.s.split(" ")[0] : null;
    })();
    if (alvoSeg && alvoSeg !== v.dataset.seg) v5Abre(aba, alvoSeg, true);
  }

  // ---------- Mapa da prova: as questões da prova, uma a uma, com o que você já acertaria hoje ----------
  let v5Disc = null, v5Toque = false;
  // treino que começa com um toque, montado na página (Relâmpago): vale para as matérias com gerador próprio
  // 22/12/2026 (11ª rodada): acertou com certeza → a próxima vem sozinha em 4 s, na revisão e no Treino. Reler o que já se sabe rende
  // pouco; o tempo vai para o que falta. Qualquer toque, rolagem ou tecla cancela. Erro, dúvida e chute nunca avançam sozinhos.
  const SEG_MS = 4000, segOn = () => lsGet("v5-segue") === "1" || (lsGet("v5-segue") !== "0" && lsGet("v5-tudo") !== "1");
  let segT = 0, segK = "", segIni = 0, segNao = "";
  function segPara(){ if (!segT) return; clearTimeout(segT); segT = 0; segNao = segK; document.querySelectorAll(".v5-segue").forEach(b => { b.classList.remove("v5-segue"); b.style.animationDelay = ""; }); }
  function v5Segue(k, b){   // k = questão da vez; b = botão "Próxima" já na tela
    if (!k || !b || !segOn() || segNao === k){ if (segT && k !== segK) segPara(); return; }
    if (segK !== k || !segT){ clearTimeout(segT); segK = k; segIni = Date.now();
      segT = setTimeout(() => { segT = 0; segNao = segK; const x = document.querySelector(".v5-segue"); if (x && x.offsetParent && !document.hidden) x.click(); else if (x) x.classList.remove("v5-segue"); }, SEG_MS); }
    b.classList.add("v5-segue"); b.style.setProperty("--seg", SEG_MS + "ms"); b.style.setProperty("--ja", (segIni - Date.now()) + "ms");
  }
  function segRevisao(){ const r = reviewing; if (r && r.revealed && r.acertou && plFirme(r) && !r.showOrig && !r.showAll) v5Segue("r:" + r.id, document.querySelector("#review [data-next].btn.primary")); else if (segT && segK[0] === "r") segPara(); }
  function segTreino(){ const r = run, q = r && r.qs[r.idx]; if (q && !r.finished && r.cfg.mode !== "sim" && !r.corr && q.picked && q.picked === q.gabarito && plFirme(q) && !q.showAll && !q.wantSave && r.idx + 1 < r.plan.length) v5Segue("t:" + (r._seg ||= Math.random()) + r.idx, document.querySelector("#g-play [data-gnext]")); else if (segT && segK[0] === "t") segPara(); }
  ["pointerdown", "wheel", "keydown", "touchmove"].forEach(ev => document.addEventListener(ev, e => { if (segT && !(e.target.closest && e.target.closest(".v5-segue"))) segPara(); }, {passive:true, capture:true}));
  { const c = $("g-seg-on"); if (c){ c.checked = segOn(); c.addEventListener("change", () => { lsSet("v5-segue", c.checked ? "1" : "0"); segPara(); }); } }
  const v5Rel = d => /Portugu/i.test(d) ? "rpt" : /Racioc/i.test(d) ? "rrl" : /Inform/i.test(d) ? "rif" : /Matem/i.test(d) ? "rmt" : /^Direito/i.test(d) ? "pz" : "";
  // o que o Treino certeiro vai trazer, pelo nome curto das disciplinas
  const v5Curto = d => /Portugu/i.test(d) ? "Português" : /Racioc/i.test(d) ? "Lógica" : d.replace(/^Direito Processual (\w)/, "Proc. $1").replace(/^Direito /, "").replace(/^Noções de /, "").replace(/^Legislação Interna do TJSP$/, "Normas do TJ-SP");
  function v5Certeiro(){ try { const l = certeiroDist(10); return l.length ? l.slice(0, 4).map(x => `${x.v} de ${v5Curto(x.d)}`).join(", ") + (l.length > 4 ? ` e mais ${l.slice(4).reduce((s, x) => s + x.v, 0)}` : "") : ""; } catch(_){ return ""; } }
  function v5MapaDados(){
    let r = []; try { r = perf(); } catch(_){ return null; }
    const pa = provaDe(alvo()); if (!r.length || !pa) return null;
    const tot = r.reduce((s, x) => s + x.q, 0), est = Math.round(r.reduce((s, x) => s + x.q * x.est, 0)); if (!tot) return null;
    // questões inteiras por disciplina cuja soma é a projeção (maiores restos)
    const c = r.map(x => ({d:x.d, q:x.q, n:x.n, ok:x.ok, ab:x.abertos, pct:x.est, v:x.q * x.est, i:Math.floor(x.q * x.est)}));
    let falta = est - c.reduce((s, x) => s + x.i, 0);
    [...c].sort((a, b) => (b.v - b.i) - (a.v - a.i)).forEach(x => { if (falta > 0 && x.i < x.q){ x.i++; falta--; } });
    const m = metaDe(alvo()), bl = m ? m.blocos.map(b => ({nome:b.nome, min:b.min || 0, meta:b.meta || 0, ds:c.filter(x => b.discs.includes(x.d))})) : [{nome:pa.id, min:0, meta:0, ds:c}];
    const dentro = new Set(bl.flatMap(b => b.ds.map(x => x.d))), fora = c.filter(x => !dentro.has(x.d)); if (fora.length) bl.push({nome:"Outras", min:0, meta:0, ds:fora});
    bl.forEach(b => { b.q = b.ds.reduce((s, x) => s + x.q, 0); b.i = b.ds.reduce((s, x) => s + x.i, 0); b.ds.sort((x, y) => y.q - x.q); });
    return {pa, tot, est, c, bl:bl.filter(b => b.q), meta:m ? bl.reduce((s, b) => s + b.meta, 0) || metaQ(tot, m.pct) : 0, dias:nucDias(today(), pa.data)};
  }
  // 22/12/2026 (13ª rodada): os assuntos em que mais há erro aberto, já no nome do edital; um toque começa 10 questões só dele
  const v5AssCurto = a => { const s = a.replace(/^Lei ([\d.]+)\/\d+ \([^)]*\)/, "Lei $1").replace(/^(CF|CP|CPC|CPP), arts?\. [^—]*— /, "").split(/[:;(]/)[0].trim(); return s.length > 44 ? s.slice(0, 42).replace(/\s+\S*$/, "") + "…" : s; };
  function v5TreinaAss(b){ G.conc = alvo(); G.disc = b.dataset.d; G.sel = new Set([b.dataset.v5ass]); G.loc = true; $("g-custom").value = ""; setOpt($("g-qtd"), 10); setMode("assunto"); setTab("gerador"); renderPicker(); window.scrollTo(0, 0); startRun(); }
  // 22/12/2026 (18ª rodada): no Raio-X, os assuntos que mais custam pontos na prova inteira: questões da disciplina × incidência × erros abertos
  function v5RxFracos(){
    const cx = $("by-disc"); if (!cx) return; let l = [];
    try { const q = EDITAL[alvo()] || {}; l = perf().filter(x => x.d !== "Atualidades" && q[x.d]).flatMap(x => { const ps = certeiroPeso(x.d), t = ps.reduce((s, y) => s + y.w, 0) || 1; return ps.filter(y => y.e).map(y => ({d:x.d, a:y.a, e:y.e, v:q[x.d] * y.w / t * (1 - x.est)})); }).sort((a, b) => b.v - a.v).slice(0, 6); } catch(_){ l = []; }
    let b = $("v5-rxf"); if (!b){ b = document.createElement("div"); b.id = "v5-rxf"; b.className = "v5m-fr v5-rxf"; (cx.parentElement.querySelector(".rx-leg") || cx).before(b); b.addEventListener("click", e => { const x = e.target.closest("[data-v5ass]"); if (x) v5TreinaAss(x); }); }
    b.hidden = !l.length; setH(b, l.length ? `<span>O que mais custa pontos · toque para 10 questões</span>${l.map((x, i) => `<button type="button" data-v5ass="${esc(x.a)}" data-d="${esc(x.d)}" data-disc="${esc(x.d)}"><i>${i + 1}</i><span><b>${esc(v5AssCurto(x.a))}</b><small>${esc(v5Curto(x.d))} · ${x.e} erro${x.e > 1 ? "s" : ""} aberto${x.e > 1 ? "s" : ""}</small></span></button>`).join("")}` : "");
  }
  function v5Fracos(d){
    let l = []; try { l = certeiroPeso(d).filter(x => x.e).sort((a, b) => b.w * b.e - a.w * a.e).slice(0, 3); } catch(_){ return ""; }
    return l.length ? `<div class="v5m-fr"><span>Onde você mais erra em ${esc(v5Curto(d))} · toque para 10 questões</span>${l.map(x => `<button type="button" data-v5ass="${esc(x.a)}" data-d="${esc(d)}"><b>${esc(v5AssCurto(x.a))}</b><small>${x.e} erro${x.e > 1 ? "s" : ""}</small></button>`).join("")}</div>` : "";
  }
  function v5MapaHtml(){
    const o = v5MapaDados(); if (!o) return "";
    const maior = Math.max(...o.bl.map(b => b.q)), ganho = [...o.c].filter(x => x.d !== "Atualidades").sort((a, b) => (b.q - b.v) - (a.q - a.v))[0];
    const sel = o.c.find(x => x.d === v5Disc) || (matchMedia("(min-width:900px)").matches ? ganho : null), abaixo = o.bl.filter(b => b.min && b.i < b.min);
    const frase = abaixo.length ? `Hoje você cairia em ${esc(abaixo.map(b => b.nome).join(" e "))}: o edital exige ${abaixo.map(b => b.min).join(" e ")}.`
      : dgAgora() ? `<button type="button" class="lnk" data-edital="meta">Próximo degrau: ${dgAgora().n} em ${dgAgora().v}</button>.` : o.meta && o.est < o.meta ? `<button type="button" class="lnk" data-edital="meta">Faltam ${o.meta - o.est} para a sua meta de ${o.meta}</button>.` : o.meta ? `Acima da sua meta de ${o.meta}.` : "";
    const cd = v5Certeiro();
    return `<div class="v5m-top"><p class="v5m-n"><b>${o.est}</b><span>de ${o.tot}</span></p><div class="v5m-t"><h2>Se a prova fosse hoje</h2><p>${frase}${sel ? "" : " Toque numa matéria para treinar."}</p></div></div>
      <div class="v5m-bl">${o.bl.map(b => `<div class="v5m-b"><div class="v5m-h"><b>${esc(b.nome)}</b><span>${b.i} de ${b.q}${b.min ? ` · mínimo ${b.min}` : ""}${(d => d ? /^Direito/i.test(b.nome) && d.alvo > b.i ? ` · degrau ${d.alvo}` : "" : b.meta ? ` · meta ${b.meta}` : "")(dirInfo())}</span></div>
        <div class="v5m-c${b.q > 60 ? " fin" : ""}" style="--w:${(b.q / maior * 100).toFixed(2)}%;--n:${b.q}">${b.ds.map(x => `<button type="button" class="v5m-d" data-v5disc="${esc(x.d)}" data-disc="${esc(x.d)}" aria-pressed="${x === sel}" style="flex:${x.q}" aria-label="${esc(x.d)}: ${x.i} de ${x.q}">${'<i class="on"></i>'.repeat(x.i)}${"<i></i>".repeat(x.q - x.i)}</button>`).join("")}${b.min ? `<em style="left:${(b.min / b.q * 100).toFixed(2)}%" title="Mínimo do edital: ${b.min}"></em>` : ""}</div></div>`).join("")}</div>${v5Cel() ? "" : dgHtml()}
      ${!sel ? "" : `<div class="v5m-s" data-disc="${esc(sel.d)}"><div class="v5m-st"><b>${esc(sel.d)}</b><span>${sel.i} de ${sel.q} · ${sel.n >= 1 ? `${Math.round(sel.ok / sel.n * 100)}% em ${Math.round(sel.n)} questões` : "sem questões lançadas"}${sel.ab ? ` · ${sel.ab} ${sel.ab > 1 ? "erros abertos" : "erro aberto"}` : ""}</span></div>
        <div class="v5m-sa">${v5Rel(sel.d) ? `<button type="button" class="btn sm v5m-rel" data-v5rel="${v5Rel(sel.d)}">${v5Rel(sel.d) === "pz" ? "10 de prazos" : "10 rápidas"}</button>` : ""}<button type="button" class="btn sm" data-v5treinar="${esc(sel.d)}">Treinar</button>${sel.ab ? `<button type="button" class="btn sm" data-v5erros="${esc(sel.d)}">Ver erros</button>` : ""}</div></div>${v5Fracos(sel.d)}`}${cd && !v5Cel() ? `<button type="button" class="v5m-cert" data-v5rel="ms"><b>Treino certeiro · 10 questões</b><span>${esc(cd)}</span></button>` : ""}`;
  }
  // no celular, o Treino certeiro fica logo abaixo da ação de agora: dentro do mapa, ele empurrava a revisão para fora da 1ª tela
  const v5Cel = () => !matchMedia("(min-width:900px)").matches;
  // 34ª rodada: "Tempo livre agora": o que cabe em 3, 10 ou 40 minutos e o que dá para fazer só ouvindo, num lugar só. Cada botão já abre pronto.
  function v5Tempo(){
    const hero = document.querySelector("#h-nuc .nuc-hero"), ja = $("v5-tempo"); if (!hero || !estLoaded){ if (ja) ja.remove(); return; }
    const d = ja || document.createElement("div"); if (!ja){ d.id = "v5-tempo"; d.setAttribute("role", "group"); d.setAttribute("aria-label", "Tempo livre agora"); }
    const fz = filaHtml(), np = pmVence().length, nr = rpLista().length, nd = np || nr >= 3 ? 0 : duLista().length, cd = v5Cel() && v5Certeiro(), B = (id, at, a, b) => `<button type="button" id="${id}" ${at}><b>${a}</b><span>${esc(b)}</span></button>`;
    // 22/12 (v368): energia baixa → primeiro os bizus (o formato dele: flashcards de prazos e lei seca)
    const baixa = typeof nucEnergia !== "undefined" && nucEnergia === "baixa" ? B("v5-baixa", "data-bz-baixa", "5 min", "Energia baixa: mnemônicos") : "";
    const h = `<p>Tempo livre agora</p>` + baixa + fz + (fz ? "" : nr >= 3 ? B("v5-repasse", "data-repasse", `${Math.max(3, Math.ceil(Math.min(nr, RP_LOTE) * .7))} min`, `Repasse: ${nr} erros de hoje, até acertar`) : np ? B("v5-pares", 'data-pares-abre=""', "3 min", `${np} ${np > 1 ? "pares para rever" : "par para rever"}`) : nd >= 4 ? B("v5-duelo", "data-duelo", "3 min", `Duelo: ${Math.min(nd, DU_N)} erros vencidos`) : pmLista().length ? B("v5-pares", 'data-pares-abre=""', "3 min", "Pares que a banca troca") : "")
      + (fz ? "" : (() => { let n = 0; try { n = bzVence().length; } catch(_){} return n ? B("v5-bz", "data-bizus", `${Math.max(1, Math.ceil(Math.min(n, BZ_N) / 3))} min`, `${n} ${n > 1 ? "bizus" : "bizu"} para lembrar`) : ""; })())
      + (c => c ? B("v5-copia", 'data-cpm=""', "Papel e caneta", c) : "")(cpmHoje()) + (cd ? B("v5-cert", 'data-v5tempo="ms"', "10 min", "10 questões no que mais rende") : "") + fbTempo(B) + B("v5-circ", "data-circuito", "10 min", "Circuito: 5 ferramentas curtas, matérias intercaladas") + B("v5-sim20", 'data-v5tempo="sim"', "Até 1 h", "Simulado de 20 questões, no ritmo da prova") + (pmLista().some(f => DISC_LEGAL.test(f[1])) ? B("v5-lac", "data-lacuna", "5 min", "Lei em lacunas: artigos que você errou") : "") + (items.filter(i => !i.dominada && !errArq(i)).length < 5 ? "" : B("v5-regras", 'data-mapalei="@lote##regras"', "4 min", "Regras de 1 linha dos seus erros")) + B("v5-ouvir", "data-ouvido", "Só ouvindo", "Perguntas em voz alta");
    if (d._h !== h) d.innerHTML = d._h = h;
    if (hero.nextElementSibling !== d) hero.after(d);
    // 22/12 (v361): o ciclo de hoje à vista: os erros que vencem hoje por etapa (D+1, D+3, D+7...) e os reincidentes
    let ch = ""; try { ch = v5CicloHtml(); } catch(_){}
    let y = $("v5-ciclo"); if (!ch){ if (y) y.remove(); } else { if (!y){ y = document.createElement("div"); y.id = "v5-ciclo"; } if (y._h !== ch) y.innerHTML = y._h = ch; if (d.nextElementSibling !== y) d.after(y); }
    const ant = y && y.isConnected ? y : d;
    // 22/12: bizu do dia, logo abaixo
    let bh = ""; try { bh = bzDiaHtml(); } catch(_){}
    let z = $("v5-bzdia"); if (!bh){ if (z) z.remove(); return; }
    if (!z){ z = document.createElement("div"); z.id = "v5-bzdia"; }
    if (z._h !== bh) z.innerHTML = z._h = bh;
    if (ant.nextElementSibling !== z) ant.after(z);
  }
  // 22/12 (v387): quantos vencem amanhã (erros e bizus), para ele planejar o dia seguinte
  function v5Amanha(){
    const am = addDays(today(), 1), e = items.filter(i => !errArq(i) && i.proxima_revisao === am).length, z = (est && est.bz) || {}, b = Object.values(z).filter(v => v && v[1] === am).length;
    return {e, b, txt:[e ? `${e} ${e > 1 ? "erros" : "erro"}` : "", b ? `${b} ${b > 1 ? "bizus" : "bizu"}` : ""].filter(Boolean).join(" e ")};
  }
  function v5CicloHtml(){
    try { v5RapConta(); } catch(_){}
    const q = queue(), am = estLoaded ? v5Amanha() : {txt:""};
    if (!q.length) return am.txt ? `<p class="v5c-am v5c-so">Ciclo de hoje em dia. Amanhã vencem ${am.txt}.</p>` : "";
    const por = new Map(); let rc = 0;
    q.forEach(i => { const iv = ivDe(i), e = Math.min(+i.etapa || 0, iv.length - 1), k = iv[e] || 1; por.set(k, (por.get(k) || 0) + 1); if (isReincidente(i)) rc++; });
    const et = [...por.entries()].sort((a, b) => a[0] - b[0]).map(([k, n]) => `<span class="v5c-e"><b>D+${k}</b> ${n}</span>`).join("");
    return `<div class="v5c-w"><button type="button" class="v5-ciclo" data-v5ciclo aria-label="Revisar agora: ${q.length} ${q.length > 1 ? "erros vencem" : "erro vence"} hoje"><span class="v5c-t">Ciclo de hoje · ${q.length} ${q.length > 1 ? "erros" : "erro"}</span><span class="v5c-l">${et}${rc ? `<span class="v5c-e rc" title="Reincidentes">🔥 ${rc}</span>` : ""}</span></button><button type="button" class="v5c-ouv" data-v5ir="ouvhoje" title="Revisão do dia em áudio">🎙️ Ouvir</button></div>${am.txt ? `<p class="v5c-am">Amanhã vencem ${am.txt}.</p>` : ""}`;
  }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-v5ciclo]"); if (!b) return; setTab("caderno"); window.scrollTo(0, 0); });
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-v5tempo]"); if (!b) return; setTab("gerador"); window.scrollTo(0, 0); const x = document.querySelector(`#g-atalhos [data-gat="${b.dataset.v5tempo}"]`); if (x) x.click(); });
  function v5Mapa(){
    const el = $("v5-mapa"); if (!el) return;
    let h = ""; try { h = v5MapaHtml(); } catch(_){}
    el.hidden = !h; if (h) setH(el, h);
    v5Tempo();
  }
  function v5Topo(){
    const t = $("v5-tit"), s = $("v5-sub"); if (!t || !s) return;
    const aba = abaAtual || "hoje", pa = provaDe(alvo()), T = today(), d = pa && pa.data >= T ? nucDias(T, pa.data) : null;
    const prova = d == null ? "" : d === 0 ? `Hoje é a prova: ${pa.id}` : `${d} ${d > 1 ? "dias" : "dia"} para o ${pa.id.replace(/ Escrevente$/, "")}`;
    let tit = aba === "caderno" && window.innerWidth < 900 ? "Caderno" : V5_TIT[aba] || "Central", sub = prova;
    if (aba === "hoje" && window.innerWidth < 900) tit = new Date(T + "T12:00:00").toLocaleDateString("pt-BR", {weekday:"long"}).replace("-feira", "").replace(/^./, c => c.toUpperCase()) + ", " + br(T);
    else if (aba === "hoje") tit = new Date(T + "T12:00:00").toLocaleDateString("pt-BR", {weekday:"long", day:"numeric", month:"long"}).replace("-feira", "").replace(/^./, c => c.toUpperCase());
    if (aba === "caderno"){ const n = queue().length; sub = n ? `${n} ${n > 1 ? "erros vencidos" : "erro vencido"}` : "Nada vencido hoje"; }
    { const mb = $("v5-mais"); if (mb && mb.hidden !== (aba !== "caderno")) mb.hidden = aba !== "caderno"; if (document.body.dataset.v5aba !== aba) document.body.dataset.v5aba = aba; }
    const fb = $("v5-foco"); if (fb) fb.hidden = !(aba === "caderno" || aba === "gerador" && !$("gen-play").hidden);
    if (t.textContent !== tit) t.textContent = tit; if (s.textContent !== sub) s.textContent = sub;
    const c = $("v5-dias"); if (c && pa) setH(c, d == null ? "" : `<b>${d}</b><span>${d === 1 ? "dia" : "dias"} para a prova</span><small>${esc(pa.id)} · ${br(pa.data)}</small>`);
  }

  // 22/12 (v363): "Estudar rápido": toda ferramenta de estudo a 2 toques (menu → ferramenta), no celular e no PC
  const V5_RAP = [["revisao", "📝", "Revisão do dia"], ["fila", "⚡", "Fila rápida"], ["certeiro", "🎯", "10 questões certeiras"], ["sim", "⏱️", "Simulado de 20"], ["nivel", "◎", "Teste de nível"], ["ouvir", "🎧", "Treino de ouvido"], ["ouvhoje", "🎙️", "Revisão do dia em áudio"],
    ["branca", "🧠", "Folha em branco"], ["copia", "✍️", "Cópia à mão"], ["notas", "🗒️", "Minhas anotações"], ["metodo", "🔬", "Método: estudos e comparação"], ["diaprova", "🎫", "Dia da prova e depois"], ["pares", "⚖️", "Pares que a banca troca"], ["flash", "🃏", "Flashcards do dia"], ["duelo", "🥊", "Duelo de erros"], ["clinica", "🩺", "Clínica do reincidente"], ["repasse", "🔁", "Repasse até acertar"], ["rgerro", "🧷", "Regras que você mais erra"], ["lacunas", "📜", "Lei em lacunas"],
    ["mapalei", "🗺️", "Mapa da lei"], ["cobrir", "◧", "Trechos cobertos"], ["palavras", "Aa", "Palavras"], ["ouvelei", "🎧", "Ouvir a lei"], ["prazos", "📅", "Quadro de prazos"], ["contagem", "▥", "Conta o prazo"], ["ordem", "⇅", "Ordem do processo"], ["roteiros", "🧭", "Roteiros de decisão"], ["caca", "🔎", "Caça ao erro"], ["arrume", "✎", "Arrume a frase"], ["argumento", "⊢", "Vale ou não vale?"], ["monte", "¬", "Monte a frase"], ["associacao", "▦", "Quadro de associação"], ["planilha", "▦", "Planilha de bolso"], ["teclado", "⌨️", "Teclado de atalhos"], ["diagrama", "◯", "Diagrama do argumento"], ["fazquem", "⚖", "Quem faz?"], ["mudou", "⟳", "O que mudou na lei"], ["circuito", "↻", "Circuito de 10 min"], ["revise", "✐", "Revise o texto"], ["guiado", "➊", "Conta e lógica por passos"], ["suponha", "⊨", "Suponha e confira"], ["anatomia", "❡", "Redação por dentro"], ["provatx", "❝", "Ache a prova"], ["defeito", "≠", "O defeito da alternativa"], ["caso", "▸", "Processo do começo ao fim"], ["leitura", "◴", "Leitura com relógio"], ["contexto", "≈", "Palavra no contexto"], ["completa", "▁", "Complete o texto"], ["faixa", "▭", "Faixa de opções"], ["quem", "✉️", "Quem recebe?"], ["raio", "🩻", "Raio-X da alternativa"], ["manchete", "📰", "Manchete completa"], ["paragrafo", "¶", "Monte o parágrafo"], ["bancada", "🧮", "Bancada de lógica"], ["papel", "🖨️", "Prova no papel"], ["aulas", "📚", "Aulas do Estratégia"], ["externos", "🎧", "Áudios do NotebookLM"]];
  const v5RapHtml = () => V5_RAP.map(([k, i, n]) => `<button type="button" data-v5ir="${k}"><span class="v5r-i" aria-hidden="true">${i}</span><span>${n}</span>${["revisao", "ouvhoje", "pares"].includes(k) ? `<b class="v5q-n" data-v5cnt="${k}"></b>` : ""}${k === "ouvhoje" ? "<kbd>O</kbd>" : ""}</button>`).join("");
  // 22/12 (v395): contagens do que vence hoje no Estudar rápido (lateral do PC e menu do celular); só leitura
  function v5RapConta(){
    if (!estLoaded) return; let q = [], bz = 0, pm = 0; try { q = queue(); } catch(_){} try { bz = bzVence().length; } catch(_){} try { pm = pmVence().length; } catch(_){}
    const n = {revisao:q.length, ouvhoje:Math.min(20, q.filter(i => i.regra && i.regra.length <= 300).length) + Math.min(10, bz), pares:pm};
    document.querySelectorAll("[data-v5cnt]").forEach(e => { const v = n[e.dataset.v5cnt] || 0; e.textContent = v ? String(v) : ""; e.title = v ? v + " para hoje" : ""; });
  }
  if (v5On){
    const wrap = document.querySelector(".wrap"), top = wrap.querySelector("header.top"), nav = wrap.querySelector("nav.tabs");
    // menu lateral (PC) / barra de baixo (celular): a mesma <nav> de sempre
    const side = document.createElement("aside"); side.id = "v5-side";
    side.innerHTML = `<div class="v5-marca"><span class="v5-logo" aria-hidden="true">${v5Ico('<circle cx="6" cy="7" r="3.100" class="c"/><circle cx="14" cy="7" r="3.100"/><circle cx="6" cy="16" r="3.100"/><circle cx="14" cy="16" r="3.100" class="c"/>', 'class="lg"')}</span><b>Central</b></div>
      <div class="v5-tools" role="group" aria-label="Ferramentas">
        <button type="button" data-v5ir="busca">${V5_IC.busca}<span>Buscar</span><kbd>Ctrl K</kbd></button>
        <button type="button" data-v5ir="edital">${V5_IC.edital}<span>Edital na mão</span></button>
        <button type="button" data-v5ir="trazer">${V5_IC.trazer}<span>Trazer questões</span></button>
        <button type="button" data-v5ir="bizus">${V5_IC.bizus}<span>Bizus</span><kbd>B</kbd></button>
        <button type="button" data-v5ir="audio">${V5_IC.audio}<span>Áudios dos erros</span></button>
        <button type="button" data-v5ir="painel">${V5_IC.painel}<span>Painel de horas</span></button>
        <button type="button" data-v5ir="pomo">${V5_IC.pomo}<span>Pomodoro</span></button>
        <button type="button" data-v5ir="backup">${V5_IC.backup}<span>Backup</span></button>
        <button type="button" data-v5ir="ajustes">${V5_IC.ajustes}<span>Ajustes e links</span></button>
      </div><details class="v5-rap" id="v5-rap"><summary>Estudar rápido</summary><div class="v5-rap-g">${v5RapHtml()}</div></details><div class="v5-dias" id="v5-dias"></div>`;
    wrap.insertBefore(side, wrap.firstChild); side.insertBefore(nav, side.children[1]);
    // título da tela
    const bar = document.createElement("div"); bar.id = "v5-bar";
    bar.innerHTML = `<div class="v5-tt"><h1 id="v5-tit"></h1><p id="v5-sub"></p></div><div class="v5-ac" id="v5-ac"><button type="button" class="v5-ib sempre" id="v5-foco" data-v5ir="foco" aria-label="Modo foco" title="Modo foco: só a questão na tela (tecla F; Esc sai)" hidden>${V5_IC.foco}</button><button type="button" class="v5-ib" id="v5-mais" data-v5ir="mais" aria-label="Registrar erro" hidden>${V5_IC.mais}</button><button type="button" class="v5-ib" data-v5ir="busca" aria-label="Buscar">${V5_IC.busca}</button><button type="button" class="v5-ib" data-v5ir="menu" aria-label="Menu" aria-expanded="false" id="v5-menu">${V5_IC.ajustes}</button></div>`;
    side.after(bar); bar.after(top);
    const ac = $("v5-ac"); ["hud-streak"].forEach(id => { const e = $(id); if (e) ac.insertBefore(e, ac.firstChild); });
    // menu do celular: as ferramentas que no PC ficam na lateral
    { const r = $("v5-rap"); if (r) r.addEventListener("toggle", () => { if (r.open) try { v5RapConta(); } catch(_){} }); }
    const mm = document.createElement("div"); mm.className = "v5-mm"; mm.innerHTML = ["bizus", "edital", "trazer", "audio", "painel", "pomo", "backup"].map(k => `<button type="button" data-v5ir="${k}">${V5_IC[k]}<span>${{bizus:"Bizus", edital:"Edital na mão", trazer:"Trazer questões", audio:"Áudios dos erros", painel:"Painel de horas", pomo:"Pomodoro", backup:"Backup"}[k]}</span></button>`).join("");
    mm.insertAdjacentHTML("beforeend", `<p class="v5-rap-t">Estudar rápido</p>${v5RapHtml()}`);
    top.appendChild(mm);   // no fim: o primeiro filho do cabeçalho é onde o extra.html põe o tamanho do texto
    const cad = $("view-caderno"), acts = $("cad-actions"); cad.insertBefore(acts, cad.firstChild);
    // onde cada painel mora
    const marca = (sel, s) => document.querySelectorAll(sel).forEach(e => { e.dataset.s = s; });
    marca("#view-caderno > .grid", "revisar raiox"); marca("#view-caderno > .grid > .panel", "revisar"); marca("#view-caderno > .grid > .side", "raiox");
    marca("#termometro-box", "raiox"); marca("#stats", "raiox"); { const p = $("list").closest(".panel"); if (p) p.dataset.s = "erros"; }
    [["f-sessoes", "estudar"], ["f-grid", "biblioteca"], ["f-eco-panel", "materiais"], ["f-aulas", "materiais"]].forEach(([id, s]) => { const e = $(id), p = e && (e.classList.contains("panel") ? e : e.closest(".panel")); if (p) p.dataset.s = s; });
    marca("#view-fichas > .ent-cta", "materiais"); marca("#view-fichas > .panel:not([data-s])", "materiais");
    marca("#view-provas > *", "provas"); marca("#pv-v108-panel", "ajuda"); { const p = $("pv-cmd-det"); if (p && p.closest(".panel")) p.closest(".panel").dataset.s = "ajuda"; }
    // barra de segmentos
    for (const aba in V5_SEG){
      const v = $("view-" + aba), n = document.createElement("div"); n.className = "v5-segs"; n.setAttribute("role", "group"); n.setAttribute("aria-label", "Partes de " + V5_TIT[aba]);
      n.innerHTML = V5_SEG[aba].map(([k, r]) => `<button type="button" data-v5seg="${k}" aria-pressed="false">${r}</button>`).join("");
      n.addEventListener("click", e => { const b = e.target.closest("[data-v5seg]"); if (b) v5Abre(aba, b.dataset.v5seg); });
      v.insertBefore(n, v.firstChild); v5Abre(aba, aba === "hoje" ? "estudo" : v5Seg(aba), true);
    }
    // o painel do dia se redesenha sozinho; o botão do Treino certeiro volta para o lugar
    new MutationObserver(() => { if (!$("v5-tempo") && document.querySelector("#h-nuc .nuc-hero")) v5Tempo(); }).observe($("h-nuc"), {childList:true, subtree:true});
    // Mapa da prova
    const mp = document.createElement("section"); mp.id = "v5-mapa"; mp.className = "v5-mapa"; mp.hidden = true; mp.setAttribute("aria-label", "Mapa da prova");
    $("view-hoje").querySelector(".v5-segs").after(mp);
    mp.addEventListener("click", e => {
      const d = e.target.closest("[data-v5disc]"); if (d){ v5Disc = v5Disc === d.dataset.v5disc ? null : d.dataset.v5disc; v5Mapa(); const f = mp.querySelector(`[data-v5disc="${CSS.escape(d.dataset.v5disc)}"]`); if (f) f.focus({preventScroll:true}); return; }
      const rl = e.target.closest("[data-v5rel]"); if (rl){ v5Gat(rl.dataset.v5rel); return; }
      const fr = e.target.closest("[data-v5ass]"); if (fr){ v5TreinaAss(fr); return; }
      const t = e.target.closest("[data-v5treinar]"); if (t){ G.conc = alvo(); G.disc = t.dataset.v5treinar; G.sel = new Set(); setMode("assunto"); setTab("gerador"); window.scrollTo(0, 0); return; }
      const x = e.target.closest("[data-v5erros]"); if (x) v5Erros(x.dataset.v5erros);
    });
    const v5Erros = d => {
      setTab("caderno"); $("flt-conc").value = ""; $("flt-status").value = ""; $("flt-q").value = ""; listQ = ""; $("flt-cause").value = "";
      renderFilters(); $("flt-disc").value = d; listMax = LIST_PASSO; renderList(); v5Abre("caderno", "erros");
    };
    // modo foco: some com menu, abas e botões; fica a questão. Esc, F ou o botão saem. Tela cheia só quando o navegador deixa.
    const sair = document.createElement("button"); sair.type = "button"; sair.className = "v5-sair"; sair.textContent = "Sair do foco"; document.body.appendChild(sair);
    const foco = on => {
      document.body.classList.toggle("v5-foco", on);
      if (on && abaAtual === "caderno") v5Abre("caderno", "revisar", true);
      try { const p = on ? document.documentElement.requestFullscreen && document.documentElement.requestFullscreen() : document.fullscreenElement && document.exitFullscreen(); if (p && p.catch) p.catch(() => {}); } catch(_){}
      window.scrollTo(0, 0);
    };
    const temFoco = () => abaAtual === "caderno" || abaAtual === "gerador" && !$("gen-play").hidden;
    sair.addEventListener("click", () => foco(false));
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && document.body.classList.contains("v5-foco")) foco(false); });
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || !$("sheet").hidden && $("sheet").offsetParent !== null) return;
      const on = document.body.classList.contains("v5-foco");
      if (e.key === "Escape" && on){ foco(false); return; }
      if (e.key.toLowerCase() !== "f" || e.target.closest && e.target.closest("input,textarea,select,[contenteditable]")) return;
      if (on || temFoco()) foco(!on);
    });
    // 22/12 (v362): atalhos de uma tecla no PC (fora de campo de texto e de folha aberta): B bizus, R revisão, H Hoje, / buscar, ? lista
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.defaultPrevented) return;
      if (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]")) return;
      if (!$("sheet").hidden && $("sheet").offsetParent !== null) return;
      if (document.body.classList.contains("v5-foco") || (abaAtual === "gerador" && !$("gen-play").hidden) || (abaAtual === "caderno" && reviewing)) return;
      const k = e.key;
      if (k === "b" || k === "B"){ e.preventDefault(); bizusAbre({lista:true}); }
      else if (k === "r" || k === "R"){ e.preventDefault(); setTab("caderno"); window.scrollTo(0, 0); }
      else if (k === "h" || k === "H"){ e.preventDefault(); setTab("hoje"); window.scrollTo(0, 0); }
      else if (k === "o" || k === "O"){ e.preventDefault(); ouvidoHoje(); }   // 22/12 (v393): revisão do dia em áudio
      else if (k === "/"){ e.preventDefault(); abrirBuscaGlobal(); }
      else if (k === "?"){ e.preventDefault(); toast("Atalhos: B bizus · R revisão · H Hoje · O ouvir os de hoje · / ou Ctrl K buscar · F modo foco"); }
    });
    const bt = $("btn-v5tudo"), btR = () => { bt.textContent = v5Tudo() ? "Tudo numa página · trocar para telas curtas" : "Telas curtas · trocar para tudo numa página"; };
    if (bt){ bt.hidden = false; btR(); bt.addEventListener("click", () => { lsSet("v5-tudo", v5Tudo() ? "0" : "1"); btR(); for (const a in V5_SEG) v5Abre(a, v5Seg(a), true); }); }
    const ir = k => {
      if (k === "foco"){ foco(true); return; }
      if (k === "busca") abrirBuscaGlobal();
      else if (k === "trazer") entAbrir("qc"); else if (k === "edital") editalAbre();
      else if (k === "mais"){ const b = $("btn-add"); if (b) b.click(); }
      else if (k === "pomo"){ const b = $("pomo-fab"); if (b) b.click(); }
      else if (k === "backup") abrirModalBackup();
      else if (k === "bizus") bizusAbre({lista:true});
      else if (k === "audio"){ const b = document.querySelector("#cad-actions [data-au-abrir]"); if (b) b.click(); }
      else if (k === "painel"){ const b = $("hl-pill"); if (b) b.click(); }
      else if (V5_RAP.some(x => x[0] === k)){ document.body.classList.remove("v5-aj"); $("v5-menu").setAttribute("aria-expanded", "false"); if (v5Vai[k]) v5Vai[k](); return; }
      else if (k === "ajustes" || k === "menu"){ const on = document.body.classList.toggle("v5-aj"); $("v5-menu").setAttribute("aria-expanded", String(on)); if (on) try { v5RapConta(); } catch(_){} if (on) top.classList.add("xl-on"); return; }
      document.body.classList.remove("v5-aj"); $("v5-menu").setAttribute("aria-expanded", "false");
    };
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-v5ir]"); if (b){ ir(b.dataset.v5ir); return; }
      if (document.body.classList.contains("v5-aj") && !e.target.closest("header.top")){ document.body.classList.remove("v5-aj"); $("v5-menu").setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("v5-aj")){ document.body.classList.remove("v5-aj"); $("v5-menu").focus(); } });
    // 46ª rodada: atalhos do ícone do app (segurar o ícone) e link direto: #ir-revisao, #ir-certeiro, #ir-duelo, #ir-lacunas, #ir-edital, #ir-ouvir
    const v5Vai = {nivel:() => nivelAbre(), palavras:() => palAbre(), contexto:() => ctxAbre(), cobrir:() => cobAbre({lista:!cobVence().length}), ouvelei:() => ouveLeiAbre(""), mudou:() => mudouAbre(), copia:() => copiaAbre(), branca:() => brancoAbre(), notas:() => notasAbre(), metodo:() => metodoAbre(), diaprova:() => diaProvaAbre(), aulas:() => leitAbre(), externos:() => extAbre(), revisao:() => { setTab("caderno"); window.scrollTo(0, 0); }, certeiro:() => v5Gat("ms"), duelo:() => dueloAbre(), tese:() => teseAbre(), repertorio:() => repertAbre(), raio:() => raioAbre(), manchete:() => mancheteAbre(), monte:() => montaAbre(), planilha:() => planilhaAbre(), paragrafo:() => paragrafoAbre(), ordem:() => ordemAbre(), associacao:() => associaAbre(), papel:() => papelAbre(), faixa:() => faixaAbre(), completa:() => completaAbre(), leitura:() => leituraAbre(), caso:() => casoAbre(), defeito:() => defeitoAbre(), provatx:() => provaAbre(), anatomia:() => anatomiaAbre(), guiado:() => guiadoAbre(), suponha:() => suponhaAbre(), revise:() => reviseAbre(), circuito:() => circuitoAbre(), fazquem:() => fazAbre(), diagrama:() => diagramaAbre(), quem:() => quemAbre(), contagem:() => contagemAbre(), clinica:() => clinicaAbre(), repasse:() => repasseAbre(), lacunas:() => lacunaAbre({}), edital:() => editalAbre(), bancada:() => bancadaAbre(), mapalei:() => mapaLeiAbre(), prazos:() => prazosAbre(), contraste:() => ctAbre(), regras1:() => mapaLeiAbre("", "", "regras"), rgerro:() => rgErroAbre(), roteiros:() => roteiroAbre(), caca:() => cacaAbre(), argumento:() => argAbre(), teclado:() => tecladoAbre(), arrume:() => arrumeAbre(), fila:() => filaAbre(), ouvir:() => ouvidoAbre(), bizus:() => bizusAbre({lista:true}),
      sim:() => v5Gat("sim"), ouvhoje:() => ouvidoHoje(), pares:() => paresAbre(), flash:() => { setTab("fichas"); const b = document.querySelector("#f-sessoes .sess-dia"); if (b) b.click(); }};
    const v5Hash = () => {
      const f = v5Vai[(/^#ir-([a-z]+)$/.exec(location.hash) || [])[1]]; if (!f) return; try { history.replaceState(null, "", location.pathname + location.search); } catch(_){}
      let n = 0; const vai = () => { if ((!estLoaded || !nucLoaded ? n < 40 : !items.length && n < 8) && ++n){ setTimeout(vai, 200); return; } try { f(); } catch(e){ console.error("[Central] atalho", e); } }; vai();
    };
    addEventListener("hashchange", v5Hash); setTimeout(v5Hash, 0);
    // no app instalado, o ícone mostra quantos erros vencem hoje (onde o aparelho aceita)
    if (navigator.setAppBadge && matchMedia("(display-mode: standalone)").matches){ let b0 = -1; const sela = () => { const n = estLoaded ? queue().length : -1; if (n < 0 || n === b0) return; b0 = n; (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); }; setInterval(sela, 20000); document.addEventListener("visibilitychange", sela); setTimeout(sela, 4000); }
    // busca: antes dos resultados, as ações da Central (sem digitar nada, as principais)
    const v5Acoes = [
      ["Abrir a revisão do Caderno", "erros vencidos lote revisar", () => { setTab("caderno"); window.scrollTo(0, 0); }],
      ["Treino certeiro", "10 questoes o que mais vale ponto fraco erro", () => v5Gat("ms")],
      ["Regras de cabeça", "fecho recuperacao gatilho", () => regrasAbre()],
      ["Minha semana: dias, horários e alarme", "cronograma planejamento agenda calendario google horario lembrete alarme rotina dia semana tempo planner folga ics", () => ssAbre()],
      ["Registrar um erro", "adicionar print questao", () => { setTab("caderno"); $("add-panel").hidden || $("btn-add").click(); $("btn-add").click(); }],
      ["Fila rápida: tudo o que vence hoje fora do Caderno", "vencidos pendente pares frases artigos cartoes flashcards sequencia", () => filaAbre()],
      ["Repasse do dia: refazer os erros da revisão de hoje", "repassar errei hoje de novo reaprender caderno", () => repasseAbre()],
      ["Duelo: erros vencidos com duas alternativas", "fila atrasados vencidos rapido mutirao caderno", () => dueloAbre()],
      ["Clínica do reincidente: um assunto até acertar 3 seguidas", "erro repetido reincidencia insistir ponto fraco assunto trava", () => clinicaAbre()],
      ["Planilha de bolso: testar fórmula do Excel", "excel planilha formula funcao calcular soma media se procv cont.se somase cifrao referencia absoluta informatica", () => planilhaAbre()],
      ["Monte o parágrafo: ordem das frases", "redacao paragrafo coerencia coesao ordenar frases topico frasal conectivo desenvolvimento conclusao introducao portugues", () => paragrafoAbre()],
      ["Ordem do processo: etapas e quem fala primeiro", "direito processo ordem audiencia interrogatorio testemunhas juri quesitos debates replica treplica pad apelacao cumprimento rito procedimento", () => ordemAbre()],
      ["Conta o prazo: em que dia vence", "prazo processual contagem dias uteis calculadora calendario diario eletronico publicacao disponibilizacao juntada recesso dobro cpc 219 224 231", () => contagemAbre()],
      ["Diagrama do argumento: todo, algum, nenhum", "logica venn euler silogismo quantificador conjunto conclusao rlm", () => diagramaAbre()],
      ["Quem faz? Juiz, escrivão, oficial, MP ou parte", "atribuicao incumbe escrivao chefe de secretaria oficial de justica juiz ministerio publico auxiliares ato ordinatorio", () => fazAbre()],
      ["Ouvir a lei: a voz lê os artigos e pergunta", "audio lei seca narracao voz escutar caminhar onibus lavar louca artigos do edital ler junto", () => ouveLeiAbre("")],
      ["Palavras: o que cada termo quer dizer", "glossario dicionario vocabulario significado definicao juridiques termo tecnico preclusao litispendencia enclise cookie", () => palAbre()],
      ["O que mudou na lei, regra de hoje e de antes", "mudanca alteracao novidade legislativa lei nova atualizacao stf inconstitucional emenda constitucional 141 142 143 desatualizada vigente", () => mudouAbre()],
      ["Circuito de 10 min: 5 ferramentas em sequência", "misturado intercalado rapido sequencia treino curto", () => circuitoAbre()],
      ["Revise o texto: ache os 5 erros", "revisar reescrita corrigir redação erro concordância crase ortografia", () => reviseAbre()],
      ["Suponha e confira: verdades e mentiras", "mentira verdade mente culpado hipótese lógica quem foi", () => suponhaAbre()],
      ["Redação por dentro: função de cada frase", "redação modelo dissertação tese argumento conclusão esqueleto exemplo pronta", () => anatomiaAbre()],
      ["Ache a prova: a frase que decide", "interpretação texto evidência trecho inferência ideia central", () => provaAbre()],
      ["O defeito da alternativa: extrapola, contradiz, exagera", "defeito alternativa errada extrapola contradiz exagera generaliza interpretação inferência texto português", () => defeitoAbre()],
      ["Processo do começo ao fim: caso prático em cinco passos", "processo começo fim caso prático completo citação contestação recurso júri juizado sindicância cartório direito", () => casoAbre()],
      ["Leitura com relógio: palavras por minuto e acerto", "leitura relógio velocidade ler rápido palavras por minuto tempo interpretação texto português", () => leituraAbre()],
      ["Matemática por passos: porcentagem, regra de três, média, equação", "juros simples razão proporção sistema mmc mdc geometria área volume fração sequência conta passo a passo resolver raciocínio", () => guiadoAbre("pc")],
      ["Tamanho da letra", "letra maior menor fonte texto aumentar diminuir enxergar vista zoom acessibilidade", () => setTimeout(() => { if (!document.body.classList.contains("v5-aj")) $("v5-menu").click(); const b = $("tz-mais"); b.scrollIntoView({block:"nearest"}); (b.disabled ? $("tz-menos") : b).focus(); }, 60)],
      ["Trechos cobertos: o que você grifou na lei volta em branco", "grifar grifo marcar marca texto sublinhar destacar cobrir trecho lei seca artigo memorizar lacuna própria", () => cobAbre({lista:!cobVence().length})],
      ["Palavra no contexto: sentido, sinônimo e contrário", "significação vocabulário sinônimo antônimo sentido contextual palavra contexto portugues semantica", () => ctxAbre()],
      ["Complete o texto: lacunas de Português", "portugues lacuna crase regencia concordancia verbo porque onde aonde mal mau pronome", () => completaAbre()],
      ["Faixa de opções: em que guia fica no Word e no Excel", "informatica word excel guia recurso inserir layout referencias revisao exibir pagina inicial dados formulas", () => faixaAbre()],
      ["Quem recebe? Para, Cc, Cco e Responder a todos", "informatica correio eletronico email outlook gmail responder encaminhar copia oculta destinatario", () => quemAbre()],
      ["Prova no papel: baixar, imprimir e corrigir aqui", "imprimir prova papel pdf a4 simulado impresso cartao resposta gabarito caneta", () => papelAbre()],
      ["Quadro de associação: quem é quem", "rlm raciocinio logico associacao relacoes arbitrarias tabela pessoas cidade profissao quadro eliminar", () => associaAbre()],
      ["Monte a frase: negação e equivalência", "rlm raciocinio logico negacao equivalencia contrapositiva de morgan mane neymar condicional se entao todo algum nenhum", () => montaAbre()],
      ["Manchete completa: qual resume a notícia", "manchete titulo noticia jornal resumo portugues interpretacao", () => mancheteAbre()],
      ["Raio-X da alternativa: interpretação frase a frase", "interpretacao texto portugues extrapola contradiz exagera generaliza alternativa inferencia", () => raioAbre()],
      ["Tese certa: treino rápido de redação", "redacao tese argumento tema dissertacao opiniao introducao", () => teseAbre()],
      ["Repertório da Constituição: o que citar na redação", "redacao citacao artigo repertorio argumento tema constituicao federal citar", () => repertAbre(true)],
      ["Lei em lacunas: os artigos que você errou", "lei seca artigo lacuna completar palavra trocada pode deve prazo", () => lacunaAbre({})],
      ["Regras que você mais erra: erros juntos pela regra", "erro caderno repetido reincidente mesma regra questao nova prova", () => rgErroAbre()],
      ["Mapa da lei: cada artigo do edital, certo, errado ou falta ver", "lei seca artigos cpc cpp cp cf normas corregedoria estatuto progresso cobertura quadradinhos", () => mapaLeiAbre()],
      ["Regras de 1 linha: lei, Português, Informática e RLM com as palavras-chave cobertas", "crase concordancia excel word negacao regra uma linha gatilho lei seca cobrir lembrar memoria resumo artigos cpc cpp cp cf normas", () => mapaLeiAbre("", "", "regras")],
      ["Tabelas de contraste: institutos parecidos lado a lado", "comparar diferenca tabela quadro impedimento suspeicao concussao corrupcao recurso apelacao sindicancia crase haver negacao equivalencia pares", () => ctAbre()],
      ["Quadro de prazos: o que é de 24 horas, 5 dias, 15 dias", "prazo numero dias horas anos testemunhas multa porcentagem tabela decorar", () => prazosAbre()],
      ["Roteiros de decisão: poucas perguntas até a resposta", "arvore fluxograma passo a passo qual crime qual recurso duvida", () => roteiroAbre()],
      ...ROT.map(r => ["Roteiro: " + r[2], r[1] + " " + r[0] + " " + r[4][1].map(o => o[0]).join(" "), () => roteiroAbre(r[0])]),
      ["Folha em branco: escreva o que lembra e confira no mapa", "mapa mental mapas assunto resumo de memoria lembrar evocacao brain dump esquema recordar escrever tudo", () => brancoAbre()],
      ["Método: o que os estudos comprovam e a comparação com as plataformas", "ciencia estudo cientifico pesquisa tecnica aprendizagem qconcursos gran estrategia tec benchmarking comparar metodologia evidencia por que", () => metodoAbre()],
      ["Dia da prova: o que levar, marcas de tempo e regras da sala", "vespera documento identidade caneta relogio horario local convocacao celular folha de respostas proibido levar tempo", () => diaProvaAbre()],
      ["Depois da prova: gabarito, nota por bloco, recurso e próximas datas", "corrigir gabarito oficial recurso anular questao corte classificacao homologacao nomeacao vunesp prazo resultado", () => diaProvaAbre("depois")],
      ["Seus números: quanto você lembra depois de 1, 7 e 30 dias", "esquecimento curva memoria retencao estatistica certeza", () => metodoAbre("numeros")],
      ["Minhas anotações e questões guardadas", "anotacao nota caderno favoritas favoritos guardar estrela comentario meu", () => notasAbre()],
      ["Questões que avisei com problema", "avisada aviso reportar notificar erro na questao gabarito errado falta texto figura bandeira", () => notasAbre()],
      ["Cópia à mão: prazos, regras e gatilhos para o caderno", "copiar escrever mao papel caneta caderno folha prazo regra gatilho fixar memorizar decorar manuscrito", () => copiaAbre()],
      ["Folha dobrável dos erros: para ler ou imprimir em A4", "papel imprimir pdf baixar resumo vespera regra gatilho copiar", () => rgErroAbre()],
      ["Vale ou não vale? Argumento válido ou inválido", "rlm raciocinio logico argumento valido invalido falacia silogismo modus ponens tollens premissa conclusao todo algum nenhum", () => argAbre()],
      ["Teclado de atalhos: monte o atalho nas teclas", "informatica word excel chrome windows outlook powerpoint ctrl shift alt tecla", () => tecladoAbre()],
      ["Arrume a frase: ponha a vírgula ou a crase", "portugues crase virgula pontuacao acento gramatica frase", () => arrumeAbre()],
      ["Caça ao erro: toque na palavra errada da frase", "portugues crase virgula concordancia regencia colocacao gramatica frase", () => cacaAbre()],
      ["Bancada de lógica: negação, equivalência, tabela-verdade e argumento", "rlm raciocinio logico negar proposicao condicional contrapositiva de morgan silogismo todo algum nenhum calculadora", () => bancadaAbre()],
      ["Edital na mão: todos os assuntos e o estado de cada um", "edital verticalizado assuntos disciplinas falta ver fraco firme progresso", () => editalAbre()],
      ["Caminho até a meta: os assuntos que somam os pontos que faltam", "meta 60 pontos quanto falta prioridade rende projecao", () => editalAbre("meta")],
      ["Teste de nível: o que já está firme e o que falta, assunto por assunto", "diagnostico nivel medir varredura assuntos novos nunca vistos edital mapa competencias comecar", () => nivelAbre()],
      ["Ensaio da prova: a prova inteira no tempo do edital", "simulado completo 70 questoes prova inteira ensaio geral treino final", () => ensComeca()],
      ["Treino de ouvido: perguntas em voz alta", "ouvir audio voz maos livres caminhar onibus falar", () => ouvidoAbre()],
      ["Bizus: mnemônicos, regra de uma linha e gatilho", "bizu mnemonico sigla macete decorar gatilho regra", () => bizusAbre({lista:true})],
      ["Pares que a banca troca", "contraste parecidos concussao corrupcao impedimento suspeicao crase", () => paresAbre()],
      ["Relâmpago de Português", "10 questoes rapidas", () => v5Gat("rpt")], ["Relâmpago de Lógica", "rlm raciocinio 10 questoes", () => v5Gat("rrl")],
      ["Relâmpago de Informática", "10 questoes excel word", () => v5Gat("rif")], ["Relâmpago de prazos da lei", "direito 10 questoes", () => v5Gat("pz")], ["Relâmpago de Matemática", "10 questoes conta", () => v5Gat("rmt")],
      ["Simulado de 20 questões", "prova cronometrado", () => v5Gat("sim")], ["Certo ou Errado", "bate pronto rapido", () => v5Gat("ce")],
      ["Flashcards do dia", "cartoes fichas memoria", () => { setTab("fichas"); const b = document.querySelector("#f-sessoes .sess-dia"); if (b) b.click(); }],
      ["Treinar redação", "tema proposta texto", () => { setTab("gerador"); const b = $("g-mode-red"); if (b) b.click(); window.scrollTo(0, 0); }],
      ["Trazer questões do QConcursos", "importar erros", () => ir("trazer")], ["Áudios dos erros", "ouvir revisao", () => ir("audio")],
      ["Painel de horas", "rendimento grafico", () => ir("painel")], ["Pomodoro", "foco cronometro", () => ir("pomo")], ["Baixar o backup", "copia seguranca restaurar", () => ir("backup")],
      ["Trocar entre claro e escuro", "tema noite dia", () => $("btn-theme-toggle").click()]
    ];
    const v5Gat = k => { setTab("gerador"); window.scrollTo(0, 0); const b = document.querySelector(`#g-atalhos [data-gat="${k}"]`); if (b) b.click(); };
    const bg0 = abrirBuscaGlobal; abrirBuscaGlobal = function(){
      const r = bg0.apply(this, arguments), inp = $("cmdk-in"), res = $("cmdk-res"); if (!inp || !res) return r;
      $("sheet-t").textContent = "Buscar"; inp.placeholder = "Assunto, lei, questão, erro ou ação";
      const cx = document.createElement("div"); cx.className = "v5-cmd"; res.before(cx);
      const pinta = () => { const q = normTxt(inp.value.trim()), ps = q.split(/\s+/).filter(Boolean);
        const l = v5Acoes.map((a, i) => [a, i]).filter(([a]) => ps.every(p => normTxt(a[0] + " " + a[1]).includes(p))).slice(0, q ? 4 : 9);
        const gs = q.length > 2 ? GL.filter(o => normTxt(o.t).startsWith(q)).concat(GL.filter(o => !normTxt(o.t).startsWith(q) && normTxt(o.t).split(/[^a-z0-9]+/).some(w => w.startsWith(q)))).slice(0, 2) : [];   // v718: a palavra e a definição, direto na busca
        cx.innerHTML = gs.map(o => `<button type="button" class="v5-pal" data-v5gl="${o.id}"><span>${esc(o.t)}</span><small>${esc(o.d)}</small></button>`).join("") + l.map(([a, i]) => `<button type="button" data-v5cmd="${i}">${esc(a[0])}</button>`).join(""); res.hidden = !q; };
      inp.addEventListener("input", pinta); pinta();
      inp.addEventListener("keydown", e => { if (e.key !== "Enter") return; const b = cx.querySelector("button") || res.querySelector(".cmdk-item"); if (b && inp.value.trim()){ e.preventDefault(); b.click(); } });
      cx.addEventListener("click", e => { const g = e.target.closest("[data-v5gl]"); if (g){ e.stopPropagation(); setTimeout(() => glAbre(g.dataset.v5gl, g), 0); return; } const b = e.target.closest("[data-v5cmd]"); if (!b) return; const f = v5Acoes[+b.dataset.v5cmd][2]; if (typeof folhaFechar === "function") folhaFechar(); else $("sheet").hidden = true; setTimeout(f, 60); });
      return r;
    };
    // 22/12/2026: com só os atalhos à vista, "Gerar questões" não flutua por cima deles; volta a acompanhar quando o formulário aparece
    { const sg = document.querySelector("#g-form .seg4"), gf = $("g-form"); if (sg && typeof IntersectionObserver === "function") new IntersectionObserver(es => { const e = es[es.length - 1]; gf.classList.toggle("so-atalhos", !e.isIntersecting && e.boundingClientRect.top > 0); }, {rootMargin:"0px 0px -220px 0px"}).observe(sg); }
    // ---------- treino em tela própria e retomada (21/12/2026): com questão na tela, o formulário sai; se a página recarregar, o treino volta ----------
    const RUN_K = "v5-run", gp = $("gen-play"), novoB = document.createElement("button");
    novoB.type = "button"; novoB.id = "v5-novo"; novoB.className = "btn ghost sm"; novoB.textContent = "Montar outro";
    gp.querySelector(".panel-head .row").appendChild(novoB);
    const v5Play = on => { document.body.classList.toggle("v5-play", !!on && !v5Tudo()); };
    novoB.addEventListener("click", () => { v5Play(false); $("g-form").closest(".panel").scrollIntoView({block:"start"}); });
    const runVale = r => !!r && !r.finished && r.plan && r.idx < r.plan.length && r.qs.some(q => q && q.picked);
    let runDono = false;   // só mexe no guardado depois que esta página começou ou retomou um treino
    const runGuarda = () => {
      if (!runDono) return;
      try {
        if (run && (run.finished || run.idx >= run.plan.length)){ localStorage.removeItem(RUN_K); return; }
        if (!runVale(run)) return;   // treino novo ainda sem resposta não apaga o anterior
        const r = run; localStorage.setItem(RUN_K, JSON.stringify({t:Date.now(), cfg:r.cfg, assuntos:r.assuntos, plan:r.plan, idx:r.idx, elapsed:r.elapsed, qs:r.qs.map(q => Object.assign({}, q, {checking:false}))}));
      } catch(_){}
    };
    const runLido = () => { try { const o = JSON.parse(localStorage.getItem(RUN_K) || "null"); return o && Date.now() - o.t < 36 * 3600e3 && o.cfg && CONC[o.cfg.conc] && Array.isArray(o.qs) && Array.isArray(o.plan) && runVale(o) ? o : null; } catch(_){ return null; } };
    const runVolta = o => {
      run = {cfg:o.cfg, assuntos:o.assuntos || [], plan:o.plan, qs:o.qs, idx:Math.min(o.idx, o.qs.length), gen:false, ctl:null, err:null, elapsed:o.elapsed || 0, finished:false, confirmEnd:false};
      runDono = true; G.mode !== (o.cfg.mode === "sim" ? "sim" : "assunto") && setMode(o.cfg.mode === "sim" ? "sim" : "assunto");
      if (typeof altFechar === "function") altFechar();
      setTab("gerador"); v5Play(true); renderPlay(); retPinta(); pump(); window.scrollTo(0, 0);
    };
    let v5Pronta = false; const v5Viva = () => { if (v5Pronta) try { sessionStorage.setItem("v5-viva", abaAtual || ""); } catch(_){} };   // aba aberta, para a volta depois de recarregar
    const rets = ["hoje", "gerador"].map(a => { const d = document.createElement("section"); d.className = "v5-ret"; d.hidden = true; d.setAttribute("aria-label", "Treino em andamento"); const v = $("view-" + a), sg = v.querySelector(":scope > .v5-segs"); if (sg) sg.after(d); else v.insertBefore(d, v.firstChild); return d; });
    const retPinta = () => {
      const o = run && !run.finished ? null : runLido();
      rets.forEach(d => {
        d.hidden = !o; if (!o) return;
        const n = o.qs.filter(q => q && q.picked).length, sim = o.cfg.mode === "sim";
        d.innerHTML = `<div><b>${sim ? "Simulado em andamento" : "Treino em andamento"}</b><span>${sim ? "" : esc(o.cfg.disc) + " · "}${n} de ${o.plan.length} respondidas${sim ? " · " + fmt(o.elapsed || 0) : ""}</span></div><button type="button" class="btn primary sm" data-v5cont>Continuar</button><button type="button" class="btn ghost sm" data-v5desc>Descartar</button>`;
      });
    };
    document.addEventListener("click", e => {
      if (e.target.closest("[data-v5cont]")){ const o = runLido(); if (o) runVolta(o); }
      else if (e.target.closest("[data-v5desc]")){ try { localStorage.removeItem(RUN_K); } catch(_){} retPinta(); }
    });
    const sr0 = startRun; startRun = function(){ v5Play(true); runDono = true; const r = sr0.apply(this, arguments); retPinta(); return r; };
    const sm0 = setMode; setMode = function(){ v5Play(false); return sm0.apply(this, arguments); };
    $("g-form").addEventListener("submit", () => setTimeout(() => { if (altAtivo()) v5Play(true); }, 0));
    const rp0 = renderPlay; renderPlay = function(){ const r = rp0.apply(this, arguments); if (!run && !altAtivo()) v5Play(false); runGuarda(); segTreino(); try { passoTreino(); } catch(_){} return r; };
    addEventListener("pagehide", runGuarda); document.addEventListener("visibilitychange", () => { if (document.hidden) runGuarda(); });
    setInterval(() => { if (run && run.cfg.mode === "sim" && !run.finished && !document.hidden) runGuarda(); }, 5000);
    window.addEventListener("load", () => setTimeout(() => {
      retPinta();
      // a página recarregou sozinha (versão nova) com o treino aberto: volta direto para a questão
      let viva = false; try { viva = sessionStorage.getItem("v5-viva") === "gerador"; } catch(_){}
      const o = runLido(); if (viva && o && !run && Date.now() - o.t < 10 * 60e3) runVolta(o);
      v5Pronta = true; v5Viva();
    }, 0));
    // o formulário (HTML) com os emojis no mesmo traço da fonte da página
    { const w = document.createTreeWalker(wrap, NodeFilter.SHOW_TEXT); while (w.nextNode()){ const n = w.currentNode; if (n.data.includes("\ufe0f") && !n.parentElement.closest("script,style,textarea")) n.data = n.data.replace(/\ufe0f/g, ""); }
      wrap.querySelectorAll("[data-i]").forEach(e => { e.dataset.i = e.dataset.i.replace(/\ufe0f/g, ""); }); }
    // ---------- regras de cabeça (21/12/2026): o fecho do dia e o fim do lote puxam, uma a uma, as regras erradas hoje ----------
    // Escreve ou diz antes, confere depois. O que não veio volta uma vez no fim. Não mexe nas datas da revisão.
    const regrasDoDia = () => {
      const T = today(), ult = i => (i.historico || []).slice(-1)[0], vale = i => i.regra && !errArq(i), l = [], ja = new Set();
      const poe = xs => xs.forEach(i => { const k = i.regra.trim(); if (l.length < 5 && !ja.has(k)){ ja.add(k); l.push(i); } });
      poe(items.filter(i => vale(i) && ((i.historico || []).some(h => h.data === T && falhou(h)) || i.criado_em === T)));
      const hoje = l.length;
      if (l.length < 3){ const d = i => { const h = (i.historico || []).filter(falhou).slice(-1)[0]; return h ? h.data : i.criado_em || ""; };
        const n = 3 - l.length, antes = l.length; items.filter(i => vale(i) && !i.dominada && d(i) < T).sort((a, b) => d(b).localeCompare(d(a)) || String(a.id).localeCompare(String(b.id))).some(i => { poe([i]); return l.length >= antes + n; }); }
      return {l, hoje};
    };
    let rg = null;
    const regrasPinta = () => {
      const b = $("sheet-body"), t = $("sheet-t"); if (!b || !rg) return; t.textContent = "Regras de cabeça";
      if (rg.i >= rg.fila.length){
        const n = rg.l.length, ok = rg.ok.size;
        b.innerHTML = `<div class="v5r-fim"><b class="v5r-n">${ok}<i> de ${n}</i></b><h3>${ok === n ? "Todas vieram de cabeça" : "Vieram de cabeça na primeira"}</h3><ul>${rg.l.map(i => `<li class="${rg.ok.has(i.id) ? "ok" : "no"}"><b>${esc(i.disciplina)} · ${esc(i.assunto)}</b><span>${esc(i.gatilho || clip(i.regra, 110))}</span></li>`).join("")}</ul>${(k => k ? `<div class="v5r-rp"><b>${k} ${k > 1 ? "erros" : "erro"} de hoje ainda sem acerto</b><span>Acertar uma vez no mesmo dia muda a revisão de amanhã.</span><button type="button" class="btn" data-repasse>Refazer até acertar</button></div>` : "")(rpLista().length)}${ssFecho()}<button type="button" class="btn primary big" data-v5r="fim">Concluir</button></div>`; return;
      }
      const it = rg.l.find(i => i.id === rg.fila[rg.i]), de = rg.fila.length;
      b.innerHTML = `<div class="v5r" data-disc="${esc(it.disciplina)}"><div class="v5r-p" role="img" aria-label="${rg.i + 1} de ${de}">${rg.fila.map((_, k) => `<i class="${k < rg.i ? "f" : k === rg.i ? "a" : ""}"></i>`).join("")}</div>
        <p class="v5r-d">${esc(it.disciplina)}${rg.volta.has(it.id) ? " · de novo" : ""}</p><h3>${esc(it.assunto)}</h3>
        ${rg.ver ? `${rg.txt ? `<div class="ex-r"><div class="v5r-seu"><span>Você escreveu</span>${esc(rg.txt)}</div><p class="ex-v">${exVolta(exCompara(rg.txt, it.regra))}</p></div>` : ""}<div class="rule">${rg.txt ? exCompara(rg.txt, it.regra).html : esc(it.regra)}</div>${it.gatilho ? `<div class="gat-pill"><b>Gatilho:</b> ${esc(it.gatilho)}</div>` : ""}<div class="v5r-b"><button type="button" class="btn big" data-v5r="no">Não veio</button><button type="button" class="btn primary big" data-v5r="ok">Lembrei</button></div>`
          : `<label class="field">Qual é a regra?<textarea id="v5r-t" rows="4" placeholder="Escreva, ou diga em voz alta, antes de ver"></textarea></label><button type="button" class="btn primary big" data-v5r="ver">Ver a regra</button>`}</div>`;
      const f = b.querySelector("textarea,.btn.primary"); if (f && matchMedia("(hover:hover)").matches) f.focus();
    };
    const regrasAbre = () => {
      const {l} = regrasDoDia(); if (!l.length){ toast("Nenhuma regra registrada no Caderno ainda."); return; }
      rg = {l, fila:l.map(i => i.id), i:0, ver:false, txt:"", ok:new Set(), volta:new Set()}; folhaAbrir({tipo:"regras"}); regrasPinta();
    };
    document.addEventListener("click", e => {
      if (e.target.closest("[data-v5regras]")){ regrasAbre(); return; }
      const b = e.target.closest("[data-v5r]"); if (!b || !rg) return; const a = b.dataset.v5r, id = rg.fila[rg.i];
      if (a === "ver"){ rg.txt = $("v5r-t").value.trim(); rg.ver = true; }
      else if (a === "fim"){ rg = null; folhaFechar(); const f = document.querySelector('[data-nuc-feito="__fecho:0"]') || document.querySelector('input[data-nuc-ps="__fecho"]:not(:checked)'); if (f) f.click(); return; }
      else { if (a === "ok"){ if (!rg.volta.has(id)) rg.ok.add(id); } else if (!rg.volta.has(id)){ rg.volta.add(id); rg.fila.push(id); } rg.i++; rg.ver = false; rg.txt = ""; }
      regrasPinta(); $("sheet-body").scrollTop = 0;
    });
    // onde o botão aparece: no fim do lote do Caderno, no passo do fecho e no bloco dele no plano
    const regrasBotao = (dentro, primario) => { if (!dentro || dentro.querySelector("[data-v5regras]")) return; const b = document.createElement("button"); b.type = "button"; b.className = "btn" + (primario ? " big primary" : " sm"); b.dataset.v5regras = ""; b.textContent = "Puxar as regras de cabeça"; dentro.insertBefore(b, primario ? dentro.firstChild : dentro.querySelector(".nuc-rk")); };
    const regrasBotoes = () => { try {
      const f = document.querySelector('#view-hoje [data-nuc-feito="__fecho:0"]'); if (f) regrasBotao(f.parentElement, true);
      const nb = document.querySelector('#view-hoje [data-nb="__fecho"]:not(.done)'); if (nb) regrasBotao(nb, false);
    } catch(_){} };
    const rv0 = renderReview; renderReview = function(){ const r = rv0.apply(this, arguments); segRevisao(); if (!reviewing && feitasHoje() && document.querySelector("#review>.empty")){ let l = document.querySelector("#review [data-volta-ses]"); l = l ? l.parentElement : document.createElement("div"); if (!l.isConnected){ l.className = "row"; document.querySelector("#review>.empty").after(l); } passoBotao(l); } const v = document.querySelector("#review>.empty"); if (v && !reviewing && feitasHoje() && !$("review").querySelector("[data-v5regras]")){ const d = document.createElement("div"); d.className = "v5r-cta"; d.innerHTML = `<div><b>Antes de sair</b><span>Puxe de cabeça as regras que você errou hoje. Leva 2 minutos.</span></div><button type="button" class="btn primary" data-v5regras>Começar</button>`; $("review").appendChild(d); } return r; };
    const irPara = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function(...a){ try { v5Revela(this); } catch(_){} return irPara.apply(this, a); };
    // ---------- 19ª rodada (22/12/2026): um passo puxa o outro. No fim do lote, do treino e dos flashcards, um toque abre o próximo passo do dia, sem parar em Hoje ----------
    const passoAgora = () => { try { renderNucleo(); } catch(_){} const h = document.querySelector("#view-hoje .nuc-hero"); if (!h || h.classList.contains("fim")) return null;
      const t = h.querySelector(".nuc-ht"), b = h.querySelector(".nuc-hb .btn.primary"); return t ? {t:t.textContent.trim(), b, qc:!!(b && b.matches("a[data-qc-launch]"))} : null; };
    const passoTxt = p => `${p.qc ? "Seguir no QConcursos" : "Seguir"}: ${v5AssCurto(p.t)}`;
    const passoBotao = (onde, reg, leve) => { if (!onde || onde.querySelector("[data-v5passo]")) return; const p = passoAgora(); if (!p && !reg) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "btn v5-passo" + (leve ? "" : " primary"); b.dataset.v5passo = reg ? reg.k : ""; if (reg){ b.dataset.n = reg.n; b.dataset.ok = reg.ok; }
      b.textContent = reg ? `Registrar ${reg.ok} de ${reg.n} e seguir` : passoTxt(p); if (!leve) onde.querySelectorAll(".btn.primary").forEach(x => x.classList.remove("primary")); leve ? onde.append(b) : onde.prepend(b); };
    document.addEventListener("click", e => { const b = e.target.closest("[data-v5passo]"); if (!b) return; e.preventDefault(); e.stopPropagation();
      if (b.dataset.v5passo){ if (!nucPronto()) return; nucRegistrar(b.dataset.v5passo, +b.dataset.n, +b.dataset.ok, today()); }
      if (folha && b.closest(".pm-fim")) folhaFechar();
      if (folha && b.closest(".fl-fim")){ const s = b.closest(".fl-fim").querySelector('[data-fl="sessao"]'); if (s) s.click(); }
      setTab("hoje"); const p = passoAgora(), h = document.querySelector("#view-hoje .nuc-hero"); try { regrasBotoes(); } catch(_){}
      if (p && p.b && p.b.isConnected && !(b.dataset.v5passo && p.qc)) p.b.click(); else if (h) h.scrollIntoView({block:"start"}); }, true);   // depois de registrar, o QConcursos do assunto seguinte só abre com outro toque
    const passoTreino = () => { const res = document.querySelector("#g-play>.result"); if (!res || !run || res.querySelector("[data-v5passo]")) return; if (document.querySelector("#g-play [data-gcor],#g-play .sim-cta")) return;
      const vs = run.qs.filter(q => q.picked && !q.rep && !anulada(q)), ok = vs.filter(q => q.picked === q.gabarito).length, ses = res.querySelector(".tr-ses [data-volta-ses]"), k = ses && ses.dataset.voltaSes;
      const ls = res.querySelectorAll(":scope>.row"), l = ls[ls.length - 1]; if (l && vs.length) passoBotao(l, k && ok / vs.length >= 0.8 ? {k, n:vs.length, ok} : null, !!run.nv || run.cfg.mode === "sim" && !run.cal && !run.mix); };
    const fr0 = folhaRender; folhaRender = function(){ const r = fr0.apply(this, arguments); try { passoBotao(document.querySelector(".fl-fim .fl-acts")); passoBotao(document.querySelector(".pm-fim>.row"), null, true); filaFim(); } catch(_){} return r; };
    const rb0 = renderBars; renderBars = function(){ const r = rb0.apply(this, arguments); v5RxFracos(); return r; };
    const rh0 = renderHoje; renderHoje = function(){ return comMemo(() => { const r = rh0.apply(this, arguments); if (!$("view-hoje").hidden) v5Mapa(); v5Topo(); regrasBotoes(); return r; }); };
    const st0 = setTab; setTab = function(t){
      if (t !== abaAtual) document.body.classList.remove("v5-foco");
      if (!v5Toque) document.body.classList.remove("v5-play");
      const r = st0.apply(this, arguments);
      if (!v5Toque && V5_SEG[t]) v5Abre(t, V5_SEG[t][0][0], true);   // quem chega por um botão (Abrir a revisão, ficha…) cai na tela principal da aba; o toque no menu volta à última
      v5Topo(); v5Viva(); return r;
    };
    nav.addEventListener("click", () => { v5Toque = true; setTimeout(() => { v5Toque = false; }, 0); }, true);
    document.addEventListener("click", e => { if (e.target.closest("[data-nuc-cal]")){ e.preventDefault(); e.stopPropagation(); v5Abre("hoje", "agenda"); } }, true);
    const rs0 = renderStats; renderStats = function(){ const r = rs0.apply(this, arguments); try { v5Topo(); } catch(_){} return r; };
  }
