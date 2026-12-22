  // ===== 22/12/2026 (Central 5, 21ª rodada): revisor da redação sem IA =====
  // Antes da correção, a página procura no texto os desvios de regra pacífica (haver, fazer, crase, próclise, regência, grafia) e mede a
  // estrutura (parágrafos, frase longa, palavra repetida, conectivo). Primeiro diz só QUANTOS achou, para a pessoa procurar; depois mostra.
  // Nada é corrigido no texto: ele precisa continuar igual à folha.
  const RV_LP = {crase:"Crase", conc:"Concordância verbal e nominal", reg:"Regência verbal e nominal", col:"Colocação pronominal", coe:"Relações entre ideias e recursos de coesão", graf:""};   // graf: sem assunto próprio no edital
  const rvRe = (s, f = "") => new RegExp(`(?<![\\p{L}\\p{N}-])(?:${s})(?![\\p{L}\\p{N}-])`, "giu" + f);
  const RV_TEMPO = "(?:\\p{L}+ ){0,2}(?:anos?|meses|m[êe]s|dias?|semanas?|s[ée]culos?|d[ée]cadas?|horas?)";
  // [tipo, expressão, regra em uma linha, sugestão (texto ou função)]
  const RV_REGRAS = [
    ["conc", rvRe("(?:haviam|houveram|haver[ãa]o|haveriam) (?:muit[oa]s?|v[áa]ri[oa]s|divers[oa]s|pessoas|casos|problemas|poucas|poucos|tant[oa]s|outr[oa]s|mais|menos|alguns|algumas|mudan[çc]as|motivos|raz[õo]es)"), "Haver com sentido de existir não vai para o plural.", m => m.replace(/^\S+/, x => ({haviam:"havia", houveram:"houve"}[x.toLowerCase()] || (/riam$/i.test(x) ? "haveria" : "haverá")))],
    ["conc", rvRe("(?:devem|podem|v[ãa]o|poderiam|deveriam) haver"), "O auxiliar de haver (= existir) também fica no singular.", m => m.replace(/^\S+/, x => ({devem:"deve", podem:"pode", poderiam:"poderia", deveriam:"deveria"}[x.toLowerCase()] || "vai"))],
    ["conc", rvRe("(?:fazem|faziam|far[ãa]o) " + RV_TEMPO), "Fazer indicando tempo decorrido fica no singular.", m => m.replace(/^\S+/, x => /^fazem$/i.test(x) ? "faz" : /^faziam$/i.test(x) ? "fazia" : "fará")],
    ["conc", rvRe("tratam-se de|precisam-se de|necessitam-se de"), "Verbo com preposição + se: sujeito indeterminado, verbo no singular.", m => m.replace(/am-se/i, x => "a-se")],
    ["conc", rvRe("existe (?:muit[oa]s|v[áa]ri[oa]s|divers[oa]s|pessoas|alguns|algumas|outr[oa]s|tant[oa]s|poucos|poucas)"), "Existir concorda com o sujeito (muitos → existem).", m => m.replace(/^existe/i, "existem")],
    ["crase", rvRe("à (?!mulher|colher|militar|popular|familiar|similar|particular)\\p{L}{2,}(?:ar|er|ir)"), "Não há crase antes de verbo.", m => m.replace(/^à/i, "a")],
    ["crase", rvRe("à (?:ele|eles|ela|elas|voc[êe]s?|mim|todos|todas|todo|cada|qualquer|quaisquer|um|uma(?! hora)|esse|esses|essa|essas|este|estes|esta|estas|algu[ée]m|ningu[ée]m|quem|cujos?|cujas?|prazo|p[ée]|cavalo|respeito|partir|longo|curto|n[íi]vel|princ[íi]pio)"), "Não há crase antes de palavra masculina, de verbo nem desses pronomes.", m => m.replace(/^à/i, "a")],
    ["crase", rvRe("(?:devido|referente|relativo) a (?:falta|necessidade|aus[êe]ncia|import[âa]ncia|viol[êe]ncia|situa[çc][ãa]o|crise|pandemia|desigualdade|sociedade|educa[çc][ãa]o|lei|tecnologia|cultura)"), "Preposição a + artigo a = crase (troque por masculino: devido ao medo).", m => m.replace(/ a /i, " à ")],
    ["crase", rvRe("em rela[çc][ãa]o a (?:falta|necessidade|aus[êe]ncia|import[âa]ncia|viol[êe]ncia|situa[çc][ãa]o|crise|pandemia|desigualdade|sociedade|educa[çc][ãa]o|lei|tecnologia|cultura)"), "Preposição a + artigo a = crase (em relação ao tema → em relação à lei).", m => m.replace(/ a /i, " à ")],
    ["crase", rvRe("à medida em que"), "São duas expressões: “à medida que” (proporção) ou “na medida em que” (causa).", "à medida que / na medida em que"],
    ["crase", rvRe("as vezes(?! em que| que)"), "Locução adverbial feminina leva crase (= de vez em quando).", "às vezes"],
    ["reg", rvRe("obedec\\p{L}+ os?"), "Obedecer pede a preposição a.", m => m.replace(/ (o|os)$/i, " a$1")],
    ["reg", rvRe("implic(?:a|am|ou|aram|ar[áa]|ar[ãa]o|aria|ando) (?:em|no|na|nos|nas|num|numa)"), "Implicar = acarretar é transitivo direto: a norma cobra sem “em”.", m => m.replace(/ (em|num|numa|nos?|nas?)$/i, (x, p) => ({em:"", no:" o", na:" a", nos:" os", nas:" as", num:" um", numa:" uma"}[p.toLowerCase()]))],
    ["reg", rvRe("prefer\\p{L}+ [^.,;:!?]{2,45}? do que"), "Preferir pede a: preferir uma coisa A outra (sem “mais” nem “do que”).", m => m.replace(/ do que$/i, " a…")],
    ["reg", rvRe("cuj[oa]s? [oa]s?"), "Cujo não aceita artigo depois.", m => m.split(" ")[0]],
    ["reg", rvRe("a n[íi]vel de"), "A expressão da norma é “em nível de” ou, melhor, “em relação a”.", "em nível de"],
    ["reg", rvRe("h[áa] (?:muito tempo|" + RV_TEMPO + ") atr[áa]s"), "Há já indica passado: “há dez anos” ou “dez anos atrás”, nunca os dois.", m => m.replace(/ atr[áa]s$/i, "")],
    ["reg", rvRe("a (?:muito tempo|" + RV_TEMPO + ") atr[áa]s"), "Tempo passado é com há (verbo haver).", m => m.replace(/^a /i, "há ").replace(/ atr[áa]s$/i, "")],
    ["col", rvRe("(?:n[ãa]o|nunca|jamais|ningu[ée]m|nada|que|quem|quando|porque|embora|conforme|tamb[ée]m|sempre|j[áa]) \\p{L}+(?<!r)-(?:me|te|se|lhes?|nos|os?|as?)"), "Palavra negativa, advérbio, pronome relativo ou conjunção subordinativa atrai o pronome para antes do verbo.", m => m.replace(/ (\S+)-(\S+)$/, " $2 $1")],
    ["col", /(?<=^|[.!?]\s+|\n)(?:Me|Te|Lhe|Lhes) \p{L}+/gu, "Não se começa frase com pronome oblíquo átono.", m => m.replace(/^(\S+) (\S+)/, (x, p, v) => v[0].toUpperCase() + v.slice(1) + "-" + p.toLowerCase())],
    ["coe", rvRe("(?:situa[çc][ãa]o|situa[çc][õo]es|momentos?|[ée]poca|per[íi]odo|casos?|contexto|maneira|forma|lei|leis|ideia) onde"), "Onde só retoma LUGAR. Nos outros casos: em que, no qual, na qual.", m => m.replace(/onde$/i, "em que")],
    ["coe", rvRe("d[oa]s? mesm[oa]s?(?=\\s*[.,;])"), "“Do mesmo” não substitui pronome: use dele, dela, seu, sua.", "dele(s) / dela(s)"],
    ["coe", rvRe("e etc"), "Etc. já significa “e outras coisas”: sem “e” antes. Em redação, melhor listar e encerrar.", "etc."],
    ["coe", /(?<=\p{L}), mais (?:n[ãa]o|tamb[ée]m|ainda assim|infelizmente)(?!\p{L})/giu, "Mais = quantidade. Para contrariar, use mas.", m => m.replace(/mais/i, "mas")],
    ["coe", rvRe("(\\p{L}{2,}) \\1"), "Palavra repetida em sequência.", m => m.split(" ")[0]]
  ];
  const RV_GRAFIA = {menas:"menos", seje:"seja", sejem:"sejam", esteje:"esteja", estejem:"estejam", concerteza:"com certeza", derrepente:"de repente", apartir:"a partir", porisso:"por isso", encima:"em cima", excessão:"exceção", previlégio:"privilégio", previlégios:"privilégios", impecilho:"empecilho", impecilhos:"empecilhos", beneficiente:"beneficente", ancioso:"ansioso", anciosos:"ansiosos", paralizar:"paralisar", paralização:"paralisação", analizar:"analisar", concenso:"consenso", espectativa:"expectativa", espectativas:"expectativas", mendingo:"mendigo", reinvidicar:"reivindicar", reinvidicação:"reivindicação", reinvidicações:"reivindicações", cidadões:"cidadãos", atravéz:"através", atraz:"atrás", extresse:"estresse", exeção:"exceção", descriminação:"discriminação (se for preconceito)", conciência:"consciência", consciencia:"consciência", nescessário:"necessário", nescessidade:"necessidade", necesário:"necessário", influênciar:"influenciar", opnião:"opinião", opniões:"opiniões", obrigatóriamente:"obrigatoriamente", dezenvolvimento:"desenvolvimento", desenvolvimeto:"desenvolvimento", infelismente:"infelizmente", atravez:"através", voce:"você", tambem:"também", porem:"porém", alem:"além", nao:"não", entao:"então", apos:"após", ninguem:"ninguém", alguem:"alguém", ha:"há", violencia:"violência", educacao:"educação", saude:"saúde", necessario:"necessário", possivel:"possível", responsavel:"responsável", dificil:"difícil", facil:"fácil", obrigacao:"obrigação", solucao:"solução", populacao:"população", informacao:"informação"};
  const RV_CON = /^(?:al[ée]m d|ademais|outrossim|por outro lado|em primeiro|em segundo|primeiramente|inicialmente|nesse|neste|dessa|desta|diante|portanto|logo,|assim|com isso|em suma|em s[íi]ntese|contudo|entretanto|todavia|no entanto|por[ée]m|n[ãa]o obstante|apesar d|embora|ainda que|outro (?:aspecto|ponto|fator)|soma-se|vale|cabe|[ée] (?:preciso|importante|necess[áa]rio|fundamental)|tamb[ée]m|por fim|conclui-se|sob|sendo assim|por conseguinte|de fato|com efeito|mas |por isso|ainda|somado|aliado|em contrapartida|isso|esse|essa|tal|tais|cumpre|convém)/i;
  const RV_FIM = /^(?:portanto|logo,|assim|dessa (?:forma|maneira)|desse modo|diante|em (?:suma|s[íi]ntese|conclus[ãa]o)|por (?:tudo isso|conseguinte|fim)|conclui-se|sendo assim|com base|pelo exposto|nesse sentido|posto isso|dado o exposto|[àa] vista d|tendo em vista|por isso)/i;
  const RV_VAZIAS = new Set("para como mais mas pela pelo pelas pelos entre sobre quando muito muitos muitas também porque isso essa esse este esta seus suas são está estão fazer pode podem deve devem forma sendo cada outros outras ainda assim onde todos todas mesmo mesma apenas parte além dessa desse dessas desses nesse nessa qual quais ser ter uma umas uns não que com dos das nos nas foram foi eram".split(" "));
  function redRevisa(txt){
    const t = String(txt || "").replace(/\r/g, ""), l = [], usado = [];
    const poe = (tp, i, m, regra, sug) => { if (usado.some(([a, b]) => i < b && i + m.length > a)) return; usado.push([i, i + m.length]); l.push({tp, i, trecho:m, regra, sug:typeof sug === "function" ? sug(m) : sug}); };
    for (const [tp, re, regra, sug] of RV_REGRAS){ re.lastIndex = 0; for (const m of t.matchAll(re)){ if (tp === "coe" && /repetida/.test(regra) && /^(?:se|bem|mal|blá)/i.test(m[0])) continue; poe(tp, m.index, m[0], regra, sug); } }
    for (const m of t.matchAll(/[\p{L}]+/gu)){ const k = m[0].toLowerCase(), g = Object.prototype.hasOwnProperty.call(RV_GRAFIA, k) ? RV_GRAFIA[k] : ""; if (g) poe("graf", m.index, m[0], "Grafia.", g); }
    l.sort((a, b) => a.i - b.i);
    const pars = t.split(/\n+/).map(s => s.trim()).filter(Boolean), est = [], add = (ok, s) => est.push([ok, s]);
    add(pars.length >= 4 && pars.length <= 5, pars.length >= 4 && pars.length <= 5 ? `${pars.length} parágrafos` : pars.length < 4 ? `Só ${pars.length} parágrafo${pars.length === 1 ? "" : "s"}: o esquema seguro é introdução, 2 de desenvolvimento e conclusão` : `${pars.length} parágrafos: junte ideias, 4 ou 5 bastam`);
    const frases = pars.flatMap(p => p.split(/(?<=[.!?])\s+/)), longa = frases.map(f => [f.split(/\s+/).length, f]).sort((a, b) => b[0] - a[0])[0];
    if (longa) add(longa[0] <= 40, longa[0] <= 40 ? `Maior frase com ${longa[0]} palavras` : `Frase de ${longa[0]} palavras (“${longa[1].split(/\s+/).slice(0, 6).join(" ")}…”): divida em duas`);
    if (pars.length > 1){ const sem = pars.slice(1).map((p, i) => [i + 2, RV_CON.test(p)]).filter(x => !x[1]).map(x => x[0] + "º"); add(!sem.length, sem.length ? `Sem ligação com o anterior no começo do ${sem.join(" e do ")} parágrafo` : "Todo parágrafo começa ligado ao anterior");
      const c = RV_FIM.test(pars[pars.length - 1]); add(c, c ? "A conclusão se anuncia" : "O último parágrafo não se anuncia como conclusão (portanto, diante disso, em suma)"); }
    const cont = {}; for (const m of t.toLowerCase().matchAll(/\p{L}{4,}/gu)) if (!RV_VAZIAS.has(m[0])){ const k = m[0].replace(/s$/, ""); (cont[k] = cont[k] || [0, m[0]])[0]++; }
    const rep = Object.values(cont).filter(x => x[0] >= 6).sort((a, b) => b[0] - a[0]).slice(0, 3); add(!rep.length, rep.length ? "Repetição: " + rep.map(x => `${x[1]} (${x[0]}×)`).join(", ") + ". Troque por sinônimo ou pronome" : "Nenhuma palavra repetida demais");
    const eu = (t.match(rvRe("eu|na minha opini[ãa]o|eu acho|ao meu ver|a meu ver|acredito que|penso que")) || [])[0]; if (eu) add(false, `Marca de 1ª pessoa (“${eu}”): afirme a tese direto, sem se citar`);
    return {l, est, pars:pars.length};
  }
  let rvAberto = false;
  function rvHtml(txt){
    const r = redRevisa(txt), n = r.l.length, ruim = r.est.filter(x => !x[0]).length, ctx = x => { const a = Math.max(0, x.i - 28), b = x.i + x.trecho.length; return (a ? "…" : "") + esc(txt.slice(a, x.i)) + `<mark>${esc(x.trecho)}</mark>` + esc(txt.slice(b, b + 22)) + "…"; };
    const trein = [...new Set(r.l.map(x => RV_LP[x.tp]).filter(Boolean))], pode = R.conc === "TJ-SP Escrevente";
    return `<div class="rv2-t"><b>${n ? `${n} desvio${n > 1 ? "s" : ""} ${n > 1 ? "prováveis" : "provável"} no texto` : "Nenhum desvio das regras que a página confere"}</b><span>${n && !rvAberto ? "Releia e tente achar antes de abrir. " : ""}Conferência automática, sem IA. Não altera o texto nem a nota.</span></div>
      <ul class="rv2-e">${r.est.map(([ok, s]) => `<li class="${ok ? "ok" : "no"}">${esc(s)}</li>`).join("")}</ul>
      ${n ? rvAberto ? `<ol class="rv2-l">${r.l.map(x => `<li><q>${ctx(x)}</q><span><b>${esc(x.sug)}</b> ${esc(x.regra)}</span></li>`).join("")}</ol>${pode && trein.length ? `<div class="row">${trein.map(a => `<button class="btn sm" type="button" data-rv2ass="${esc(a)}">Treinar ${esc(v5AssCurto(a).toLowerCase())}</button>`).join("")}</div>` : ""}` : `<div class="row"><button class="btn sm" type="button" data-rv2>Mostrar ${n > 1 ? "os " + n : "o desvio"}</button></div>` : ""}`;
  }
  // três lugares: a conferência da foto, a autocorreção e o texto digitado (que com IA vai direto para a correção)
  function rvPoe(id, txt, onde){
    let b = $(id); if (txt.trim().length < 80 || !onde){ if (b) b.remove(); return; }
    if (!b){ b = document.createElement("section"); b.id = id; b.className = "rv2"; b.setAttribute("aria-label", "Conferência automática do texto"); onde(b); }
    b.innerHTML = rvHtml(txt);
  }
  function rvPinta(){
    const c = R.fase === "conferir" && document.querySelector("#g-play .red-conf"), a = R.fase === "auto" && document.querySelector("#g-play .red-auto"), d = $("r-texto");
    if (c) rvPoe("rv2", $("rc-texto").value, b => c.insertBefore(b, c.lastElementChild)); else if (a) rvPoe("rv2", (R.tr || {}).texto || "", b => a.insertBefore(b, a.firstChild));
    if (d) rvPoe("rv2-dig", c || a || /^(?:corrigindo|lendo|resultado|ver)$/.test(R.fase) || R.fotos.length ? "" : d.value, b => d.closest("label").after(b));
  }
  { const rr0 = redRender, pinta = () => { try { rvPinta(); } catch(e){ console.error(e); } }; redRender = function(){ const r = rr0.apply(this, arguments); if (R.fase === "inicio" || R.fase === "proposta") rvAberto = false; pinta(); return r; };
    let t = 0; document.addEventListener("input", e => { if (e.target.id === "rc-texto" || e.target.id === "r-texto"){ clearTimeout(t); t = setTimeout(pinta, 500); } });
    document.addEventListener("click", e => { const m = e.target.closest && e.target.closest("[data-rv2]"), a = e.target.closest && e.target.closest("[data-rv2ass]"); if (m){ rvAberto = true; pinta(); }
      else if (a){ a.dataset.d = "Língua Portuguesa"; a.dataset.v5ass = a.dataset.rv2ass; v5TreinaAss(a); } }); }
