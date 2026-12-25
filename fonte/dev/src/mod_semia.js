  // ---------- 09/12/2026: Modo sem IA (pedido dele: "fazer tudo da Central mesmo quando eu bater no limite, sem alucinar") ----------
  // Liga sozinho quando o Claude responde "limite de uso" (rate_limited) ou falha 3 vezes seguidas, e volta a tentar a IA depois
  // de 3 h (ou no botão "Tentar a IA agora"). Também pode ser ligado à mão em "Links e ajustes" (fica até desligar).
  // Sem IA, nada é escrito por modelo: o Treino e o Certo/Errado saem do banco de questões prontas e da LEI SECA LITERAL (texto
  // oficial das leis da Central): a certa é o texto do artigo; as erradas são outros dispositivos do mesmo assunto com UMA troca
  // de palavra-chave (pode/deve, prazo, reclusão/detenção, salvo...), e só entram se a frase trocada não existir no texto da lei.
  const IA_K = "ia-fora", IA_H = 3;
  let iaFalhas = 0;
  function iaFora(){ const v = lsGet(IA_K); if (v === "manual") return true; const t = +v || 0; return !!t && Date.now() - t < IA_H * 3600e3; }
  const semIa = () => (sampleChecked && !sample) || iaFora();
  const iaManual = () => lsGet(IA_K) === "manual";
  function iaMarcarFora(){ if (iaManual()) return; const era = iaFora(); lsSet(IA_K, String(Date.now())); iaBarra(); if (!era) toast("Limite do Claude atingido: a Central passou para o Modo sem IA. Tudo segue funcionando com o banco conferido e a lei seca."); }
  function iaVoltar(){ lsSet(IA_K, ""); iaFalhas = 0; iaBarra(); }
  const IA_LIMITE = /rate_limited|rate.?limit|usage.?limit|limite|quota|exceed|429|overloaded|capacity|sampling_disabled/i;
  function iaErro(e){
    const c = String((e && (e.code || e.message)) || e || "");
    if (/cancel|abort|invalid_json|refused|prompt_too_large|sem_base|sem_texto/i.test(c)) return;
    if (IA_LIMITE.test(c) || ++iaFalhas >= 3) iaMarcarFora();
  }
  function iaEnvolver(sm){
    if (!sm || sm.__semia) return sm;
    const pega = f => async (...a) => { try { const r = await f(...a); iaFalhas = 0; if (!iaManual() && lsGet(IA_K)) iaVoltar(); return r; } catch(e){ iaErro(e); throw e; } };
    const w = pega((...a) => sm(...a));
    if (typeof sm.json === "function") w.json = pega((...a) => sm.json(...a));
    for (const k of Object.keys(sm)) if (!(k in w)) w[k] = typeof sm[k] === "function" ? sm[k].bind(sm) : sm[k];
    if (typeof sm.limits === "function") w.limits = sm.limits.bind(sm);
    w.__semia = true;
    return w;
  }
  function iaBarra(){
    const b = $("ia-bar"), t = $("ia-manual");
    if (t) t.checked = iaManual();
    if (!b) return;
    const on = semIa(); b.hidden = !on; document.body.classList.toggle("semia", on);
    try { if (typeof G !== "undefined" && G.mode === "red" && typeof redFotosHtml === "function") redFotosHtml(); } catch(_){}
    try { if (typeof G !== "undefined" && G.disc && typeof renderSummary === "function") renderSummary(); } catch(_){}   // o resumo do Montar treino diz de onde vêm as questões
    if (!on) return;
    const v = lsGet(IA_K), volta = !iaManual() && +v ? new Date(+v + IA_H * 3600e3) : null;
    b.innerHTML = `<details class="ia-d"><summary><b>📴 Modo sem IA</b> <span class="hint">${volta ? `IA volta às ${String(volta.getHours()).padStart(2, "0")}h${String(volta.getMinutes()).padStart(2, "0")}` : "o que muda"}</span></summary><span>Funciona tudo o que não precisa escrever texto novo: revisão do Caderno, Treino e Certo/Errado com questões prontas e de lei seca literal, fichas, flashcards, simulados e autocorreção da redação pelo edital. Texto novo (questões de hoje, explicação de erro, correção da redação) sai do Gemini: a Central copia o pedido e lê a resposta colada.${volta ? ` A IA volta a ser tentada às ${String(volta.getHours()).padStart(2, "0")}h${String(volta.getMinutes()).padStart(2, "0")}.` : sampleChecked && !sample ? " O Claude não está disponível nesta conta agora." : ""}</span></details><button type="button" class="btn sm" data-gemhoje>Pedir questões ao Gemini</button><button type="button" class="btn sm" data-ia-volta>${iaManual() ? "Desligar" : "Tentar a IA agora"}</button>`;
  }
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-ia-volta]")){ iaVoltar(); toast("A Central volta a usar o Claude. Se o limite ainda estiver ativo, ela volta sozinha ao Modo sem IA."); } });
  document.addEventListener("change", e => { if (e.target && e.target.id === "ia-manual"){ if (e.target.checked){ lsSet(IA_K, "manual"); toast("Modo sem IA ligado: nada chama o Claude até você desligar."); } else iaVoltar(); iaBarra(); } });
  setInterval(() => { const b = $("ia-bar"); if (b && b.hidden === semIa()) iaBarra(); }, 60000);
  setTimeout(iaBarra, 0);

  // ---------- troca de palavra-chave (pegadinha de lei seca) ----------
  const SI_TROCAS = [["poderá","deverá"],["poderão","deverão"],["pode","deve"],["podem","devem"],["obrigatório","facultativo"],["obrigatória","facultativa"],["obrigatórios","facultativos"],["obrigatórias","facultativas"],
    ["vedado","permitido"],["vedada","permitida"],["vedados","permitidos"],["vedadas","permitidas"],["nulidade absoluta","nulidade relativa"],["incompetência absoluta","incompetência relativa"],["presunção absoluta","presunção relativa"],["absolutamente incapaz","relativamente incapaz"],["absolutamente incapazes","relativamente incapazes"],["reclusão","detenção"],
    ["doloso","culposo"],["dolosa","culposa"],["dolosos","culposos"],["máximo","mínimo"],["máxima","mínima"],["inafiançável","afiançável"],["inafiançáveis","afiançáveis"],
    ["Supremo Tribunal Federal","Superior Tribunal de Justiça"],["Senado Federal","Câmara dos Deputados"],["maioria absoluta","dois terços"],["três quintos","dois terços"],["privativamente","concorrentemente"],
    ["imprescritível","prescritível"],["imprescritíveis","prescritíveis"],["gratuita","onerosa"],["pública incondicionada","pública condicionada"]];
  const SI_UNI = ["se","quando","nos casos","no caso","em caso","na hipótese","nas hipóteses"].map(x => ["salvo " + x, "inclusive " + x]);   // só onde "inclusive" fica gramatical
  const SI_EXT = {1:"um",2:"dois",3:"três",4:"quatro",5:"cinco",6:"seis",7:"sete",8:"oito",9:"nove",10:"dez",12:"doze",15:"quinze",20:"vinte",24:"vinte e quatro",30:"trinta",45:"quarenta e cinco",48:"quarenta e oito",60:"sessenta",90:"noventa",120:"cento e vinte",180:"cento e oitenta"};
  const SI_FEM = {1:"uma",2:"duas"};
  const siEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const siCasa = (orig, novo) => orig[0] === orig[0].toUpperCase() && orig[0] !== orig[0].toLowerCase() ? novo[0].toUpperCase() + novo.slice(1) : novo;
  const siNorm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  // todas as trocas possíveis numa frase: [{i, len, de, para, tipo}]
  function siOpcoes(s){
    const out = [], L = "A-Za-zÀ-ÿ";
    const achar = (de, para, tipo) => { const re = new RegExp(`(?<![${L}])${siEsc(de)}(?![${L}])`, "gi"); let m;
      while ((m = re.exec(s))){ const antes = s.slice(Math.max(0, m.index - 5), m.index).toLowerCase(), depois = s.slice(m.index + m[0].length, m.index + m[0].length + 12).toLowerCase();
        if (/^m[áa]xim|^m[íi]nim/i.test(m[0]) && /sal[áa]ri[oa]s?\s+$/i.test(s.slice(Math.max(0, m.index - 12), m.index))) continue;   // "salário mínimo" não é prazo nem limite
        if (tipo === "modal" && /(?<![A-Za-zÀ-ÿ])(não|nenhum|nenhuma|nunca|jamais|nem)(?![A-Za-zÀ-ÿ])/i.test(s.slice(0, m.index))) continue;   // "não pode" ≠ "não deve" é discutível: fica de fora                     // "não pode" ≠ "não deve" é discutível: fica de fora
        if (/^\s*(artigo|inciso|parágrafo|§)/.test(depois) && /anterior|posterior/.test(de)) continue;
        out.push({i:m.index, len:m[0].length, de:m[0], para:siCasa(m[0], para), tipo}); } };
    SI_TROCAS.forEach(([a, b]) => { const t = /^(pode|deve|poder)/.test(a) ? "modal" : "troca"; achar(a, b, t); achar(b, a, t); });
    SI_UNI.forEach(([a, b]) => achar(a, b, "troca"));
    // "não" a menos (inverte a regra); fora de frases com dupla negação
    if (!/\b(nem|nenhum|nenhuma|nada|ninguém|nunca|jamais|sequer)\b|[a-zà-ÿ]{3,} algum(a|as|os)?\b/i.test(s)){ const m = /(?<![A-Za-zÀ-ÿ])não\s+(?!(?:o|a|os|as|lhe|lhes|só|somente|apenas|mais|menos|for|forem|havendo|sendo)\b)(?=[a-zà-ÿ]{3,})/i.exec(s); if (m) out.push({i:m.index, len:m[0].length, de:m[0].trim(), para:"", tipo:"nao"}); }
    // prazo/quantidade "15 (quinze)" → outro número com o extenso certo
    const reN = /(\d{1,3})\s*\(([a-zà-ÿ ]+)\)/gi; let m;
    while ((m = reN.exec(s))){ const n = +m[1], ext = m[2].trim().toLowerCase(), fem = SI_FEM[n] === ext;
      if (!(SI_EXT[n] === ext || fem)) continue;
      const alt = Object.keys(SI_EXT).map(Number).filter(k => k !== n && k / n <= 3 && n / k <= 3 && (!fem || SI_FEM[k] || k > 2));
      if (!alt.length) continue; const k = alt[Math.floor(Math.random() * alt.length)], ek = fem && SI_FEM[k] ? SI_FEM[k] : SI_EXT[k];
      const um = /^\s+(ano|anos|mês|meses|dia|dias|hora|horas)(?![A-Za-zÀ-ÿ])/.exec(s.slice(m.index + m[0].length)), SG = {anos:"ano", meses:"mês", dias:"dia", horas:"hora"}, PL = {ano:"anos", "mês":"meses", dia:"dias", hora:"horas"};
      let para = `${k} (${ek})`, len = m[0].length;
      if (um){ const u = um[1], u2 = k === 1 ? (SG[u] || u) : (PL[u] || u); if (u2 !== u){ para += um[0].replace(u, u2); len += um[0].length; } }
      out.push({i:m.index, len, de:s.slice(m.index, m.index + len), para, tipo:"numero"}); }
    const W = ["um","dois","três","quatro","cinco","seis","sete","oito","dez","doze","quinze","vinte","trinta"], wv = {um:1,dois:2,"três":3,quatro:4,cinco:5,seis:6,sete:7,oito:8,dez:10,doze:12,quinze:15,vinte:20,trinta:30};
    const reR = /(?<![A-Za-zÀ-ÿ])de (um|dois|três|quatro|cinco|seis|sete|oito|dez|doze|quinze|vinte|trinta) a (um|dois|três|quatro|cinco|seis|sete|oito|dez|doze|quinze|vinte|trinta) (anos|meses|dias)/gi;
    while ((m = reR.exec(s))){ const a = m[1].toLowerCase(), b = m[2].toLowerCase(), ehMax = Math.random() < 0.5;
      const cand = W.filter(w => ehMax ? wv[w] > wv[a] && w !== b : wv[w] < wv[b] && w !== a);
      if (!cand.length) continue; const w = cand[Math.floor(Math.random() * cand.length)];
      out.push({i:m.index, len:m[0].length, de:m[0], para:ehMax ? `de ${a} a ${w} ${m[3]}` : `de ${w} a ${b} ${m[3]}`, tipo:"numero"}); }
    return out;
  }
  function siMutar(s, proibidas){
    const ops = siOpcoes(s).sort(() => Math.random() - 0.5);
    for (const o of ops){
      let novo = s.slice(0, o.i) + o.para + s.slice(o.i + o.len); novo = novo.replace(/\s{2,}/g, " ").replace(/^\s+/, "");
      if (o.tipo === "nao" && o.i === 0) novo = novo[0].toUpperCase() + novo.slice(1);
      const n = siNorm(novo); if (!n || proibidas.some(p => p.includes(n))) continue;   // a frase trocada não pode existir no texto da lei
      return {s:novo, de:o.de, para:o.para || "(sem o “não”)", tipo:o.tipo};
    }
    return null;
  }
  // dispositivo → frase de alternativa: sem o rótulo (Art. 5º, § 1º, Parágrafo único) e sem as notas de alteração entre parênteses
  const SI_ROT = /^\s*(?:Artigo\s*[\d.]+\s*[º°o]?(?:-[A-Z]{1,2})?\s*[.:\-–]*\s*|Art\.?\s*[\d.]+\s*[º°o]?(?:-[A-Z]{1,2})?\s*[.:\-–]*\s*|§\s*\d+\s*[º°o]?(?:-[A-Z])?\.?\s*|Par[áa]grafo [úu]nico\.?\s*[-–]?\s*)/;
  const siLimpa = s => String(s || "").replace(/\s*\[nota da fonte:[^\]]*\]/g, "").replace(/\s*\(NR\)/g, "").replace(/\s*\((?:Redação|Incluíd|Acrescid|Vide|Vigência|Renumerad|Alterad|Revogad|Regulamento|Promulgação)[^)]*\)/gi, "").replace(SI_ROT, "").replace(/^[\s\-–—:.]+/, "").replace(/\s{2,}/g, " ").trim();
  // inciso (I -, II -...) só entra quando é frase completa sozinho (ex.: CF, art. 5º, XI); lista de nomes ("I - o Supremo Tribunal Federal;") fica fora
  const SI_INC = /^\s*([IVXLC]+)\s*[-–—]\s*/;
  const SI_VERBO = /(?<![A-Za-zÀ-ÿ])(é|são|será|serão|poderá|poderão|deverá|deverão|pode|podem|deve|devem|terá|terão|tem|têm|haverá|há|ninguém|nenhum|nenhuma|compete|cabe|assegura|assegurad[oa]s?|garantid[oa]s?|vedad[oa]s?|admitid[oa]s?|obrigad[oa]s?|constitui|constituem|considera-se|consideram-se|aplica-se|aplicam-se|fica|ficam|independe|depende|dependerá|incumbe|vigorará|exercerá|exercerão|responde|responderá|responderão)(?![A-Za-zÀ-ÿ])/i;
  const siIncOk = s => { const t = s.trim().replace(SI_INC, ""), m = SI_VERBO.exec(t); return t.length >= 60 && !!m && !/(?<![A-Za-zÀ-ÿ])(que|onde|cujo|cuja|quando|quem)\s+(\S+\s+){0,3}$/i.test(t.slice(0, m.index)); };   // o verbo não pode estar só numa oração "em que..."
  const siUsavel = s => (SI_INC.test(s.trim()) ? siIncOk(s) : !/^\d+\s*[-–—]\s|^[a-z]\)/.test(s.trim())) && !/revogad|vetad|\(VETADO\)|suspens[ao] .*ADI/i.test(s)
    && !/\b(par[áa]grafo|artigo|inciso|item|al[íi]nea)s? (anterior|antecedente|seguinte)\b/i.test(s)
    && !/§\s*\d+[º°o]?(?! d[oe] (art|C[óo]digo|Lei|Decreto))/.test(siLimpa(s))
    && !/\b(incisos?|al[íi]neas?) [IVXLC]+\b(?! d[oe] art)|\bal[íi]nea "?[a-z]"?\b(?! d[oe] art)/.test(s)
    && !/^(Se |Nas mesmas penas|Na mesma pena|Neste caso|Nesse caso|No caso|Nos casos|Nas hipóteses|Na hipótese|Incorre|Incide|Ainda que|O disposto|Aplica-se o disposto|Aplica-se a mesma|Aplicam-se as mesmas|Aplica-se também|Aplicam-se também|Nas mesmas)/i.test(siLimpa(s).replace(SI_INC, ""));   // trecho que depende do caput: fora
  const siCache = {};
  async function siProibidas(ids){
    const out = [];
    for (const id of ids){
      if (!siCache[id]){ const f = await leiDados(id).catch(() => null), ls = []; (f && f.arts || []).forEach(a => (a[1] || []).forEach(x => ls.push(siNorm(Array.isArray(x) ? x[0] : x)))); siCache[id] = ls; }
      out.push(...siCache[id]);
    }
    return out;
  }
  // dispositivos literais de um assunto (via a mesma âncora do Treino): [{t, rot, lei, sig}]
  async function siDispositivos(conc, disc, assunto, usados, minimo){
    const out = [], vistos = new Set(); let nomes = new Set(), ids = new Set();
    for (let k = 0; k < 10 && out.filter(d => !/:\s*$/.test(d.t)).length < minimo; k++){
      const prep = await prepararBase(conc, disc, assunto, null, usados);
      if (!prep || prep.modo !== "lei" || !prep.base || !prep.base.pegos) break;
      const { pegos, leis } = prep.base;
      for (const p of pegos){ const f = leis[p.u.lei], sig = leiSigla(f); nomes.add(leiNomeCurto(f)); ids.add(p.u.lei);
        let ult = null, uj = -9;
        for (const j of p.sel){ const bruto = p.u.all[j];
          if (/^\s*Pena\s*[-–—:]/.test(bruto)){   // preceito secundário: só faz sentido junto do caput (ou do parágrafo) logo acima
            if (ult && uj === j - 1 && !/Pena\s*[-–—:]/.test(ult.t)){ const pn = siLimpa(bruto).replace(/^Pena\s*[-–—:]\s*/, ""); if (ult.t.length + pn.length < 420){ ult.t = ult.t.replace(/[.;:]?\s*$/, "") + ". Pena: " + pn.charAt(0).toLowerCase() + pn.slice(1); } }
            continue; }
          if (!siUsavel(bruto)) continue; const inc = SI_INC.exec(bruto); let t = siLimpa(inc ? bruto.replace(SI_INC, "") : bruto);
          if (!/[.;:!?]["”»)]?$/.test(t)) continue;   // rubrica ("Falsificação de documento particular") não é dispositivo
          t = t.replace(/\s*;\s*$/, ".");
          if (inc) t = t.charAt(0).toUpperCase() + t.slice(1);
          if (t.length < 45 || t.length > 380 || vistos.has(t)) continue; vistos.add(t);
          let par = j > 0 ? ((/^\s*(§\s*\d+\s*[º°o]?|Par[áa]grafo [úu]nico)/.exec(bruto) || [""])[0].trim()) : "";
          if (inc){ par = ""; for (let i = j - 1; i > 0; i--){ const h = /^\s*(§\s*\d+\s*[º°o]?|Par[áa]grafo [úu]nico)/.exec(p.u.all[i]); if (h){ par = h[1].trim(); break; } } par = (par ? par + ", " : "") + inc[1]; }
          ult = {t, rot:(p.u.rot + (par ? `, ${par}` : "")).replace(/,\s*$/, "").replace(/^Art\./, "art.").replace(/(\d)o(?![A-Za-zÀ-ÿ])/g, "$1º").replace(/Parágrafo único/, "parágrafo único"), lei:p.u.lei, sig}; uj = j;
          out.push(ult); } }
      if (!assunto) break;
    }
    return {ds:out.filter(d => !/:\s*$/.test(d.t)), nomes:[...nomes], ids:[...ids]};   // caput que abre lista (termina em ":") sem a Pena colada: fora
  }
  // questão de 5 alternativas: 1 literal (certa) + 4 com uma troca cada
  async function semIaQuestao(r, slot){
    const L = LETTERS.slice(0, r.cfg.alts), n = L.length, us = r.usados ||= new Set();
    let D = null, certa = null, erradas = [];
    for (const minimo of [n + 3, n + 14]){   // trecho com muitos incisos: busca mais dispositivos do mesmo assunto antes de desistir
      D = await siDispositivos(r.cfg.conc, slot.disc, slot.assunto || null, us, minimo);
      if (D.ds.length < n) continue;
      const proib = await siProibidas(D.ids), ds = D.ds.slice().sort(() => Math.random() - 0.5);
      certa = null; erradas = [];
      for (const d of ds){
        if (erradas.length < n - 1){ const m = siMutar(d.t, proib); if (m){ erradas.push(Object.assign({}, d, {m})); continue; } }
        if (!certa) certa = d;
        if (certa && erradas.length >= n - 1) break;
      }
      if (certa && erradas.length >= n - 1) break;
    }
    if (!certa || erradas.length < n - 1) return null;
    const alts = [{d:certa, ok:true}].concat(erradas.map(d => ({d, ok:false}))).sort(() => Math.random() - 0.5);
    const gab = L[alts.findIndex(a => a.ok)], nome = D.nomes.join(" e ");
    const com = Object.fromEntries(alts.map((a, i) => [L[i], a.ok ? `Certa: é o texto literal do ${a.d.rot} (${a.d.sig}).` : `Errada: no ${a.d.rot} (${a.d.sig}) está «${a.d.m.de}», não «${a.d.m.para}». Texto da lei: “${clip(a.d.t, 220)}”`]));
    return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:D.ds.map(d => `${d.rot}: ${d.t}`).join("\n"), banco:null, semIa:true, ger:"lei",
      disc:slot.disc, banca:r.cfg.banca, assunto:String(slot.assunto || nome), pedido:String(slot.assunto || ""), inc:!slot.assunto,
      texto_base:"", enunciado:`De acordo com ${D.nomes.map(x => (/^(Lei|Constituição|Consolidação|Resolução|Portaria|Convenção)/i.test(x) ? "a " : /^Normas/i.test(x) ? "as " : "o ") + x).join(" e ")}, assinale a alternativa correta.`,
      alternativas:Object.fromEntries(alts.map((a, i) => [L[i], a.ok ? a.d.t : a.d.m.s])), gabarito:gab, comentarios:com,
      regra:`Lei seca literal (${certa.rot}, ${certa.sig}): ${clip(certa.t, 180)}`, gatilho:erradas.map(e => `«${e.m.para}» no lugar de «${e.m.de}»`).slice(0, 2).join("; "),
      fonte:`${certa.sig}, ${certa.rot} (texto oficial da Central)`, aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
  }
  // itens de Certo/Errado: metade literal, metade com uma troca
  async function semIaCE(o){
    const out = [];
    for (const a of (o.ancs || [{disc:o.discs[0], tema:null}])){
      if (out.length >= o.n * 2) break;
      if (/Inform/i.test(a.disc || "") && a.tema && EM_ASS.test(a.tema)){ out.push(...siEmailCE(o, a, (o.ancs || []).length > 1 ? 3 : Math.min(12, Math.max(4, o.n || 4)))); continue; }   // v244
      if (/Inform/i.test(a.disc || "")){ if (!a.tema) out.push(...siEmailCE(o, a, 2)); const soXl = a.tema && XL_ASS.test(a.tema); if (!soXl) out.push(...await siAtalhoCE(o, a).catch(() => [])); if (soXl || !a.tema) out.push(...siExcelCE(o, a, soXl && (o.ancs || []).length <= 1 ? Math.min(12, o.n || 4) : 2)); continue; }   // v223: atalhos das tabelas oficiais
      if (/Portugu/i.test(a.disc || "") && a.tema && CX_ASS.test(a.tema) && !ptTema(a.tema)){ const n = (o.ancs || []).length > 1 ? 3 : Math.min(12, Math.max(4, o.n || 4)), np = /pronome/i.test(a.tema) ? Math.round(n / 3) : 0; out.push(...siConectCE(o, a, n - np)); if (np) out.push(...siPortuguesCE(o, a, np, ["pron"])); continue; }   // v245 (16/12: "Classes de palavras" cobra pronomes também)
      if (/Portugu/i.test(a.disc || "") && !a.tema) out.push(...siConectCE(o, a, 2));
      if (/Portugu/i.test(a.disc || "") && (!a.tema || ptTema(a.tema))){ out.push(...siPortuguesCE(o, a, (o.ancs || []).length > 1 ? 3 : Math.min(12, Math.max(4, o.n || 4)))); continue; }   // v234
      if ((/Matem/i.test(a.disc || "") && (!a.tema || CT_MAT.test(a.tema))) || (/Racioc/i.test(a.disc || "") && a.tema && CT_SEQ.test(a.tema))){ out.push(...siContaCE(o, a, /Racioc/i.test(a.disc || ""), (o.ancs || []).length > 1 ? 3 : Math.min(12, Math.max(4, o.n || 4)))); continue; }   // v241
      if (/Racioc/i.test(a.disc || "") && a.tema && VM_ASS.test(a.tema)){ out.push(...siVerdadeCE(o, a, (o.ancs || []).length > 1 ? 2 : Math.min(8, Math.max(4, o.n || 4)), ["vm"])); continue; }   // 22/12
      if (/Racioc/i.test(a.disc || "") && a.tema && SG_ASS.test(a.tema)){ out.push(...siVerdadeCE(o, a, (o.ancs || []).length > 1 ? 3 : Math.min(12, Math.max(4, o.n || 4)), ["ar", "sg"])); continue; }
      if (/Racioc/i.test(a.disc || "") && a.tema && AS_ASS.test(a.tema)){ const nq = (o.ancs || []).length > 1 ? 2 : Math.min(8, Math.max(4, o.n || 4)); out.push(...siAssocCE(o, a, Math.ceil(nq / 2)), ...siVerdadeCE(o, a, Math.floor(nq / 2), ["or", "vm", "a4", "mc", "rf"])); continue; }   // v247
      if (/Racioc/i.test(a.disc || "") && a.tema && QT_ASS.test(a.tema) && !LG_ASS.test(a.tema)){ out.push(...siQuantCE(o, a, (o.ancs || []).length > 1 ? 3 : Math.min(12, Math.max(4, o.n || 4)))); continue; }   // v247
      if (/Racioc/i.test(a.disc || "") && !a.tema) out.push(...siQuantCE(o, a, 2), ...siAssocCE(o, a, 1));
      if (/Racioc/i.test(a.disc || "") && (!a.tema || LG_ASS.test(a.tema))){ out.push(...siLogicaCE(o, a)); continue; }   // v231: negação/equivalência por tabela-verdade
      const D = await siDispositivos(o.conc, a.disc, a.tema, o.usadosSI ||= new Set(), 6).catch(() => null);
      if (!D || !D.ds.length) continue;
      const proib = await siProibidas(D.ids);
      D.ds.forEach(d => { const certo = Math.random() < 0.45, m = certo ? null : siMutar(d.t, proib);
        out.push(m ? {disc:a.disc, tema:a.tema || "", af:`De acordo com o ${d.rot} (${d.sig}): ${m.s}`, gab:"E", just:`Errado: o texto diz «${m.de}», não «${m.para}». Texto da lei: “${clip(d.t, 260)}”`, regra:`${d.rot} (${d.sig}): ${clip(d.t, 180)}`, fonte:`${d.sig}, ${d.rot}`, resp:null, check:{gab:"E", semIa:true}, saved:false, base:null, ctxLei:d.t, semIa:true}
          : {disc:a.disc, tema:a.tema || "", af:`De acordo com o ${d.rot} (${d.sig}): ${d.t}`, gab:"C", just:`Certo: é o texto literal do ${d.rot} (${d.sig}).`, regra:`${d.rot} (${d.sig}): ${clip(d.t, 180)}`, fonte:`${d.sig}, ${d.rot}`, resp:null, check:{gab:"C", semIa:true}, saved:false, base:null, ctxLei:d.t, semIa:true}); });
    }
    return out.sort(() => Math.random() - 0.5).slice(0, o.n);
  }
  // 10/12/2026 (v223): Informática sem IA. Atalhos de teclado das páginas oficiais guardadas na Central (Word, Excel, Windows, Teams,
  // Chrome): a certa é o par ação–atalho literal da tabela; as erradas são atalhos de OUTRAS ações da mesma tabela. Só entram pares
  // sem ambiguidade (a ação aparece uma vez e o atalho também), sem sequência de faixa (Alt+H, A, C) e sem Ctrl+Alt+letra, que nas
  // páginas traduzidas às vezes não bate com o Office em português. Também ao contrário: "o atalho X serve para".
  const AT_REFS = {"REF-MS-WORD":"Word", "REF-MS-EXCEL":"Excel", "REF-MS-WIN":"Windows", "REF-MS-TEAMS":"Microsoft Teams", "REF-GG-CHROME":"Google Chrome"};
  const AT_KEY = /^(Ctrl|Alt|Shift|Tecla|Windows|F\d{1,2}\b|Esc|Tab|Home|End|Del|Delete|Page|Enter|Backspace|Barra|Seta|Insert)/i;
  // 24/12/2026 (v436): só os atalhos que a banca cobra. O filtro de repetidos jogava fora justamente os principais (Windows+D, Windows+E, Ctrl+N),
  // que aparecem duas vezes na página oficial, e sobravam os raros. Todos conferidos na referência de lei/ (textos com tradução de Portugal ajustados).
  const AT_CERTO = {
    "REF-MS-WORD":[["Ctrl+O", "Criar um novo documento"], ["Ctrl+A", "Abrir um documento"], ["Ctrl+B", "Salvar o documento"], ["Ctrl+W", "Fechar o documento"], ["F12", "Exibir a caixa de diálogo Salvar como"], ["Ctrl+X", "Recortar o conteúdo selecionado"], ["Ctrl+V", "Colar o conteúdo da área de transferência"], ["Ctrl+Z", "Desfazer a ação anterior"], ["Ctrl+N", "Aplicar negrito"], ["Ctrl+I", "Aplicar itálico"], ["Ctrl+S", "Aplicar sublinhado"], ["Ctrl+E", "Centralizar o texto"], ["Ctrl+Q", "Alinhar o texto à esquerda"], ["Ctrl+J", "Justificar o parágrafo"], ["Ctrl+M", "Recuar o parágrafo"], ["Ctrl+1", "Aplicar espaçamento simples ao parágrafo"], ["Ctrl+2", "Aplicar espaçamento duplo ao parágrafo"], ["Ctrl+5", "Aplicar espaçamento de 1,5 entre as linhas do parágrafo"], ["Ctrl+D", "Exibir a caixa de diálogo Fonte"], ["Ctrl+K", "Inserir um hiperlink"], ["Shift+F3", "Alternar o texto entre maiúsculas e minúsculas"], ["F7", "Verificar a ortografia e a gramática"], ["Shift+Enter", "Inserir uma quebra de linha"], ["Ctrl+Enter", "Inserir uma quebra de página"], ["Ctrl+Shift+Enter", "Inserir uma quebra de coluna"], ["Ctrl+Home", "Mover o cursor para o início do documento"], ["Ctrl+End", "Mover o cursor para o final do documento"], ["Home", "Mover o cursor para o início da linha atual"], ["End", "Mover o cursor para o final da linha atual"], ["Shift+End", "Selecionar da posição atual até o final da linha"], ["Ctrl+Shift+End", "Selecionar da posição atual até o final do documento"], ["Ctrl+Shift+Home", "Selecionar da posição atual até o início do documento"], ["Ctrl+Delete", "Excluir uma palavra à direita"], ["Ctrl+Backspace", "Excluir uma palavra à esquerda"], ["Ctrl+Barra de espaços", "Remover a formatação manual dos caracteres"]],
    "REF-MS-EXCEL":[["Ctrl+B", "Salvar a pasta de trabalho"], ["Ctrl+W", "Fechar a pasta de trabalho"], ["Ctrl+Z", "Desfazer a última ação"], ["Ctrl+N", "Aplicar ou remover negrito"], ["Ctrl+I", "Aplicar ou remover itálico"], ["Ctrl+S", "Aplicar ou remover sublinhado"], ["Ctrl+5", "Aplicar ou remover tachado"], ["Ctrl+1", "Abrir a caixa de diálogo Formatar Células"], ["Ctrl+9", "Ocultar as linhas selecionadas"], ["Ctrl+0", "Ocultar as colunas selecionadas"], ["Ctrl+Home", "Mover para o começo da planilha"], ["Ctrl+Page down", "Mover para a próxima planilha da pasta de trabalho"], ["Ctrl+Page up", "Mover para a planilha anterior da pasta de trabalho"], ["Ctrl+D", "Copiar a célula de cima para as de baixo do intervalo selecionado"], ["Ctrl+K", "Inserir um hiperlink"], ["Ctrl+Ponto-e-vírgula (;)", "Inserir a data atual"], ["Ctrl+Shift+Dois-pontos (:)", "Inserir a hora atual"], ["Ctrl+Barra de espaços", "Selecionar uma coluna inteira"], ["Shift+Barra de espaços", "Selecionar uma linha inteira"], ["Alt+Enter", "Iniciar uma nova linha dentro da mesma célula"], ["Ctrl+Enter", "Preencher o intervalo selecionado com a entrada atual"], ["Alt+Sinal de igual (=)", "Inserir a fórmula da soma"], ["Shift+F3", "Inserir uma função"], ["F2", "Editar a célula ativa"], ["F4", "Alternar entre referência absoluta e relativa na fórmula"], ["F7", "Verificar a ortografia da planilha"], ["F9", "Calcular todas as planilhas abertas"], ["F11", "Criar um gráfico em uma folha separada"], ["Alt+F1", "Criar um gráfico na planilha atual"], ["Shift+F11", "Inserir uma nova planilha"]],
    "REF-MS-WIN":[["Tecla Windows+D", "Mostrar e ocultar a área de trabalho"], ["Tecla Windows+E", "Abrir o Explorador de Arquivos"], ["Tecla Windows+L", "Bloquear o computador"], ["Tecla Windows+I", "Abrir as Configurações"], ["Tecla Windows+R", "Abrir a caixa de diálogo Executar"], ["Tecla Windows+S", "Abrir a pesquisa"], ["Tecla Windows+V", "Abrir o histórico da área de transferência"], ["Tecla Windows+M", "Minimizar todas as janelas"], ["Tecla Windows+Tab", "Abrir a Visão de Tarefas"], ["Tecla Windows+P", "Escolher como projetar a tela em outro monitor"], ["Tecla Windows+Seta para cima", "Maximizar a janela ativa"], ["Tecla Windows+Shift+S", "Capturar parte da tela"], ["Tecla Windows+PrtScn", "Capturar a tela inteira e salvar em arquivo na pasta Imagens"], ["Alt+PrtScn", "Copiar a imagem da janela ativa para a área de transferência"], ["Alt+Tab", "Alternar entre janelas abertas"], ["Alt+F4", "Fechar a janela ativa"], ["Alt+Enter", "Mostrar as propriedades do item selecionado"], ["Ctrl+Esc", "Abrir o menu Iniciar"], ["Ctrl+Shift+Esc", "Abrir o Gerenciador de Tarefas"], ["Ctrl+Shift+N", "Criar uma nova pasta"], ["Ctrl+A", "Selecionar todos os itens da janela"], ["Ctrl+X", "Recortar o item selecionado"], ["Ctrl+Z", "Desfazer a ação anterior"], ["Ctrl+Y", "Refazer a ação desfeita"], ["F2", "Renomear o item selecionado"], ["F3", "Procurar um arquivo ou uma pasta"], ["F5", "Atualizar a janela ativa"], ["Shift+Delete", "Excluir o item sem passar pela Lixeira"], ["Shift+F10", "Exibir o menu de contexto do item selecionado"]],
    "REF-MS-TEAMS":[["Ctrl+N", "Iniciar um novo chat"], ["Ctrl+Shift+M", "Ativar ou desativar o mudo do microfone"], ["Ctrl+Shift+O", "Ligar ou desligar o vídeo"], ["Ctrl+Shift+K", "Levantar ou abaixar a mão"], ["Ctrl+Shift+E", "Abrir as opções de compartilhamento de conteúdo"], ["Ctrl+Shift+H", "Encerrar a chamada"], ["Ctrl+Shift+D", "Recusar a chamada"], ["Ctrl+Shift+S", "Aceitar a chamada de áudio"], ["Alt+Shift+A", "Iniciar uma chamada de áudio"], ["Alt+Shift+V", "Iniciar uma chamada de vídeo"], ["Alt+Shift+O", "Anexar um arquivo"], ["Shift+Enter", "Iniciar uma nova linha sem enviar a mensagem"], ["Ctrl+Shift+I", "Marcar a mensagem como importante"], ["Ctrl+F", "Localizar no chat ou canal atual"], ["Ctrl+Ponto (.)", "Mostrar os atalhos de teclado"], ["F1", "Abrir a Ajuda"]]
  };
  const atCache = {}, AT_FORA = {"REF-MS-WORD":["Ctrl+F"]};   // Word: a própria página manda usar Ctrl+L para localizar (Ctrl+F é do Office em inglês)
  async function atPares(id){
    if (atCache[id]) return atCache[id];
    const f = await leiDados(id).catch(() => null), ps = [];
    if (f && AT_CERTO[id]) return atCache[id] = {f, ps:AT_CERTO[id].map(([key, act]) => ({key, act:act + ".", sec:""}))};
    const arts = (f && f.arts || []), fim = arts.findIndex(a => /^Confira também/i.test(a[0]));   // depois do 1º "Confira também" vêm Mac e Web
    (fim > 0 ? arts.slice(0, fim) : arts).forEach(a => { if (id === "REF-GG-CHROME" && !/Windows/i.test(a[0])) return; if (/\b(Mac|macOS|iPad|iOS|Android|Web|Copilot|Power Pivot|Power Query|Leste Asiático|direita para esquerda)\b/i.test(a[0])) return;
      (a[1] || []).forEach(x => { const t = String(x[0] || ""), i = t.indexOf(" — "); if (i < 0) return;
        let l = t.slice(0, i).trim(), r = t.slice(i + 3).trim(); r = r.split(" — ")[0].trim();
        let act, key; if (AT_KEY.test(l) && !AT_KEY.test(r)){ key = l; act = r; } else if (AT_KEY.test(r) && !AT_KEY.test(l)){ key = r; act = l; } else return;
        key = key.replace(/\s*\+\s*/g, "+").replace(/\s+ou\s+.*$/i, "").trim().replace(/\+([a-z])$/, (m, c) => "+" + c.toUpperCase()); act = act.replace(/\s+/g, " ").trim();
        if (/Cmd|⌘|Option|Command|Control(?!e)|depois/.test(key) || (AT_FORA[id] || []).includes(key)) return;
        if (key.length > 22 || /,|\bou\b/i.test(key) || /Ctrl\+Alt\+[A-Z0-9]$/i.test(key) || act.length < 8 || act.length > 160 || /^(pressione|para fazer)/i.test(act)) return;
        ps.push({act, key, sec:a[0]}); }); });
    const na = {}, nk = {}; ps.forEach(p => { const a = p.act.toLowerCase().replace(/[.]$/, ""), k = p.key.toLowerCase(); na[a] = (na[a] || 0) + 1; nk[k] = (nk[k] || 0) + 1; });
    return atCache[id] = {f, ps:ps.filter(p => na[p.act.toLowerCase().replace(/[.]$/, "")] === 1 && nk[p.key.toLowerCase()] === 1)};
  }
  async function siAtalhoCE(o, a){
    let ids = Object.keys(AT_REFS);
    if (a.tema){ const anc = await ancora(o.conc, a.disc, a.tema).catch(() => null); const rs = anc && anc.modo === "lei" ? anc.refs.map(x => x.lei).filter(id => AT_REFS[id]) : []; if (rs.length) ids = rs; else if (anc && anc.modo === "lei") return []; }
    const us = o.usadosSI ||= new Set(), out = [];
    for (const id of ids.slice().sort(() => Math.random() - 0.5)){
      const {f, ps} = await atPares(id); if (ps.length < 6) continue;
      const src = (/\(([^()]+)\)\s*$/.exec(f.t) || [0, "página oficial"])[1], seg = /^Ajuda/.test(src) ? "a " + src : "o " + src, prog = AT_REFS[id];
      for (const c of ps.filter(p => !us.has("at:" + id + p.key)).sort(() => Math.random() - 0.5).slice(0, 4)){
        us.add("at:" + id + c.key); const act = c.act.replace(/[.]$/, ""), certo = Math.random() < 0.45;
        const outro = certo ? null : ps.filter(p => p !== c).sort((x, y) => (y.sec === c.sec) - (x.sec === c.sec) || Math.random() - 0.5)[0];
        const k = certo ? c.key : outro.key, base = {disc:a.disc, tema:a.tema || `${prog}: atalhos de teclado`, regra:`${prog}: ${c.key} = ${act} (${f.t}).`, fonte:`${f.t}${f.url ? " — " + f.url : ""}`, resp:null, saved:false, base:null, ctxLei:`${act} — ${c.key}`, semIa:true};
        out.push(Object.assign(base, {af:`Segundo ${seg}, no ${prog}, o atalho de teclado ${k} corresponde à ação “${act}”.`, gab:certo ? "C" : "E", check:{gab:certo ? "C" : "E", semIa:true},
          just:certo ? `Certo: na tabela oficial, “${act}” = ${c.key}.` : `Errado: “${act}” é ${c.key}; ${outro.key} é “${outro.act.replace(/[.]$/, "")}”.`}));
      }
      if (out.length >= 4) break;
    }
    return out;
  }
  async function siAtalho(r, slot){
    let ids = Object.keys(AT_REFS);
    if (slot.assunto && !slot.inc){ const anc = await ancora(r.cfg.conc, slot.disc, slot.assunto).catch(() => null); const rs = anc && anc.modo === "lei" ? anc.refs.map(x => x.lei).filter(id => AT_REFS[id]) : []; if (!rs.length) return null; ids = rs; }
    const us = r.usados ||= new Set(), L = LETTERS.slice(0, r.cfg.alts), n = L.length;
    for (const id of ids.slice().sort(() => Math.random() - 0.5)){
      const {f, ps} = await atPares(id); if (ps.length < n + 2) continue;
      const livres = ps.filter(p => !us.has("at:" + id + p.key)); if (!livres.length) continue;
      const c = livres[Math.floor(Math.random() * livres.length)]; us.add("at:" + id + c.key);
      const outros = ps.filter(p => p !== c).sort((a, b) => (b.sec === c.sec) - (a.sec === c.sec) || Math.random() - 0.5).slice(0, n * 3).sort(() => Math.random() - 0.5).slice(0, n - 1);
      if (outros.length < n - 1) continue;
      const inv = Math.random() < 0.4, prog = AT_REFS[id], pr = "no ", src = (/\(([^()]+)\)\s*$/.exec(f.t) || [0, "página oficial"])[1], seg = /^Ajuda/.test(src) ? "a " + src : "o " + src;
      const alts = [{p:c, ok:true}].concat(outros.map(p => ({p, ok:false}))).sort(() => Math.random() - 0.5), gab = L[alts.findIndex(a => a.ok)];
      const actTxt = a => a.replace(/[.]$/, "");
      return {base:null, prova:"", textoProva:"", check:{gabarito:gab, semIa:true}, checks:null, doutrina:false, ctxLei:ps.slice(0, 40).map(p => `${p.act} — ${p.key}`).join("\n"), banco:null, semIa:true, atalho:true, ger:"at",
        disc:slot.disc, banca:r.cfg.banca, assunto:String(slot.assunto || `${prog}: atalhos de teclado`), pedido:String(slot.assunto || ""), inc:!slot.assunto,
        texto_base:"", enunciado:inv ? `Segundo ${seg}, ${pr}${prog} o atalho de teclado ${c.key} serve para:` : `Segundo ${seg}, ${pr}${prog} o atalho de teclado que serve para “${actTxt(c.act).charAt(0).toLowerCase() + actTxt(c.act).slice(1)}” é:`,
        alternativas:Object.fromEntries(alts.map((a, i) => [L[i], inv ? actTxt(a.p.act) + "." : a.p.key])), gabarito:gab,
        comentarios:Object.fromEntries(alts.map((a, i) => [L[i], a.ok ? `Certa: na tabela oficial (${f.t}), “${actTxt(c.act)}” = ${c.key}.` : `Errada: ${a.p.key} é “${actTxt(a.p.act)}” na mesma tabela.`])),
        regra:`${prog}: ${c.key} = ${actTxt(c.act)} (${f.t}).`, gatilho:`${c.key} ↔ ${actTxt(c.act).slice(0, 60)}`,
        fonte:`${f.t} — ${f.url || ""}`.replace(/ — $/, ""), aviso:"", picked:null, saved:false, treinoId:null, checking:false, time:0, ctx:""};
    }
    return null;
  }
  // Treino sem IA: Direito e Legislação saem da lei seca literal (sem limite) e do banco; as outras disciplinas, do banco de
  // questões prontas (primeiro as que ele ainda não viu; acabando, repete as já vistas, que também servem de recuperação ativa)
  async function semIaTirar(r, slot){
    if (typeof fdLoad === "function") await Promise.resolve(fdLoad()).catch(() => {});
    const legal = DISC_LEGAL.test(slot.disc || "") || /\b(Lei|Decreto|Estatuto|C[óo]digo)\b.*\d/.test(slot.assunto || ""), banco = () => bancoTirar(r, slot, true);
    const lei = async s => { try { return await semIaQuestao(r, s || slot); } catch(e){ if (e && e.code === "cancelled") throw e; return null; } };
    let q = miraTirar(r, slot);   // v444: até metade do treino, a regra de um erro aberto vem antes
    if (!q && legal && Math.random() < (/prazo/i.test(slot.assunto || "") ? 0.6 : 0.2)){ try { q = await siPrazo(r, slot); } catch(e){ if (e && e.code === "cancelled") throw e; q = null; } }   // v238: prazo da lei em lacuna
    if (q) {}
    else if (legal) q = slot.assunto && !slot.inc ? (Math.random() < 0.8 && bancoDoAssunto(slot.assunto) ? bancoTirar(r, slot, true, true) : null) || (await lei()) || banco() :   // 22/12: caso prático do mesmo recorte de artigos, na maioria das vezes (23ª rodada: o banco cresceu)
      Math.random() < 0.5 ? banco() || await lei() : (await lei()) || banco();
    else if (/Inform/i.test(slot.disc || "")){ const at = async () => { if (GU_ASS.test(slot.assunto || "") || (!slot.assunto && Math.random() < 0.4)){ const g = Math.random() < 0.6 && siGuia(r, slot); if (g) return g; } try { return await siAtalho(r, slot); } catch(e){ if (e && e.code === "cancelled") throw e; return null; } }, xl = () => siExcel(r, slot);
      if (slot.assunto && EM_ASS.test(slot.assunto)) q = Math.random() < 0.5 ? siEmail(r, slot) || banco() : banco() || siEmail(r, slot);   // v244 v505: o assunto sorteado pela incidência vale também no treino livre
      else if (slot.assunto && XL_ASS.test(slot.assunto) && !/gr[áa]fico|classifica|impress|macro/i.test(slot.assunto)) q = Math.random() < 0.6 ? xl() || banco() : banco() || xl();   // v232: fórmula do Excel calculada pela Central
      else { const x = Math.random(); q = !slot.assunto ? (x < 0.25 ? xl() : x < 0.45 ? siEmail(r, slot) : x < 0.7 ? (await at()) || banco() : banco() || await at()) : x < (/^Word: tab|gr[áa]fico/i.test(slot.assunto) ? 0.15 : 0.5) ? (await at()) || banco() : banco() || await at(); } }
    else if (/Portugu/i.test(slot.disc || "") && slot.assunto && !slot.inc && (CX_ASS.test(slot.assunto) || CL_ASS.test(slot.assunto)) && !ptTema(slot.assunto)){ const cx = () => cxPron(r, slot); q = Math.random() < (CL_ASS.test(slot.assunto) ? 0.8 : 0.6) ? cx() || banco() : banco() || cx(); }   // v245: conectivos (16/12: + pronomes)
    else if (/Portugu/i.test(slot.disc || "") && ((slot.assunto && !slot.inc && ptTema(slot.assunto)) || ((!slot.assunto || slot.inc) && Math.random() < 0.35))) q = slot.assunto && !slot.inc ? (Math.random() < 0.6 ? siPortugues(r, slot) || banco() : banco() || siPortugues(r, slot)) : (Math.random() < 0.25 ? siClasse(r, slot) : Math.random() < 0.4 ? siConect(r, slot) : siPortugues(r, slot)) || banco();   // v234 (+ v245 conectivos)
    else if (/Racioc/i.test(slot.disc || "") && slot.assunto && !slot.inc && VM_ASS.test(slot.assunto)) q = Math.random() < 0.85 ? siVerdade(r, slot, "vm") || banco() : banco() || siVerdade(r, slot, "vm");   // 22/12
    else if (/Racioc/i.test(slot.disc || "") && slot.assunto && !slot.inc && AS_ASS.test(slot.assunto)) q = Math.random() < 0.8 ? siArbit(r, slot) || banco() : banco() || siArbit(r, slot);   // v246
    else if (/Racioc/i.test(slot.disc || "") && slot.assunto && !slot.inc && QT_ASS.test(slot.assunto)) q = Math.random() < 0.8 ? siArgum(r, slot) || banco() : banco() || siArgum(r, slot);   // v246
    else if (/Racioc/i.test(slot.disc || "") && (!slot.assunto || slot.inc) && Math.random() < 0.35) q = (Math.random() < 0.5 ? siArbit(r, slot) : siArgum(r, Object.assign({}, slot, {assunto:slot.assunto || (Math.random() < 0.5 ? "argumentação" : "")}))) || banco();
    else if (/Racioc/i.test(slot.disc || "") && slot.assunto && !slot.inc && CT_SEQ.test(slot.assunto)) q = Math.random() < 0.6 ? siConta(r, slot, true) || banco() : banco() || siConta(r, slot, true);   // v233
    else if (/Matem/i.test(slot.disc || "") && (!slot.assunto || slot.inc || CT_MAT.test(slot.assunto))) q = Math.random() < 0.5 ? siConta(r, slot, false) || banco() : banco() || siConta(r, slot, false);   // v233
    else if (/Racioc/i.test(slot.disc || "") && (!slot.assunto || slot.inc) && Math.random() < 0.35) q = siConta(r, slot, true) || banco();
    else if (/Racioc/i.test(slot.disc || "") && (!slot.assunto || slot.inc || LG_ASS.test(slot.assunto))){ const lg = () => siEstrut(r, slot); q = !slot.assunto || slot.inc ? (Math.random() < 0.5 ? lg() || banco() : banco() || lg()) : lg() || banco(); }   // v231
    else q = banco();
    if (!q && r.cfg.loc && !semIa()) return null;   // 22/12: "Onde você mais erra" pede o assunto exato; sem ele aqui, a IA escreve
    if (!q && legal){   // assunto sem texto de lei na Central (ex.: Lei 12.153): tenta os outros assuntos da disciplina que têm a lei conferida
      const lista = incDe(r.cfg.conc, slot.disc).map(x => x[0]).concat(((CONC[r.cfg.conc] || {}).disc || {})[slot.disc] || [])
        .filter((a, i, l) => a && a !== slot.assunto && l.indexOf(a) === i).sort(() => Math.random() - 0.5);
      for (const a of lista.slice(0, 8)){ q = await lei(Object.assign({}, slot, {assunto:a, inc:true})); if (q) break; }
    }
    if (!q) q = bancoTirar(r, slot, "repete");
    if (!q && r.cfg.mode === "sim" && !slot._troca){   // 22/12: disciplina sem questão pronta (Atualidades) não para mais o simulado; entra outra, pela ordem dos pontos em risco
      for (const x of (r.cfg.ens ? ensIrmas(r.cfg.conc, slot.disc) : certeiroDist(10)).sort(() => Math.random() - 0.5)){ if (x.d === slot.disc) continue; slot._troca = true;
        try { q = await semIaTirar(r, Object.assign({}, slot, {disc:x.d, assunto:"", inc:true})); } catch(e){ if (e && e.code === "cancelled") throw e; }
        if (q){ slot.disc = x.d; slot.assunto = q.assunto; break; } } }
    if (!q) throw {code:"sem_ia_vazio"};
    return q;
  }
  // v240: com a IA ligada, parte das questões de assuntos que a página sabe montar e conferir sai daqui (menos chamadas e gabarito
  // por conta/tabela-verdade): 40% quando o assunto foi escolhido, 35% quando foi sorteado
  function localTirar(r, slot){
    const a = slot.assunto || "";
    if (a && /Portugu/i.test(slot.disc || "") && !ptTema(a) && Math.random() < 0.5){ const q = bancoTirar(r, slot, true, true); if (q && q.tx) return q; }   // 22/12: texto pronto e conferido, sem esperar a IA
    if (!a || Math.random() >= (slot.inc ? 0.35 : 0.4)) return null;
    return localPorTipo(r, slot, localTipo(slot.disc || "", a));
  }
  // 16/12/2026: qual gerador da página cobre o assunto (o mesmo serve ao espelho sem IA dos erros do QConcursos, em app.js)
  function localTipo(d, a){
    if (/Portugu/i.test(d) && ptTema(a)) return "pt";
    if (/Portugu/i.test(d) && (CX_ASS.test(a) || CL_ASS.test(a))) return "cx";
    if (/Racioc/i.test(d) && VM_ASS.test(a)) return "vm";
    if (/Racioc/i.test(d) && AS_ASS.test(a)) return "as";
    if (/Racioc/i.test(d) && QT_ASS.test(a)) return "qt";
    if (/Racioc/i.test(d) && LG_ASS.test(a)) return "lg";
    if (/Racioc/i.test(d) && CT_SEQ.test(a)) return "seq";
    if (/Matem/i.test(d) && CT_MAT.test(a)) return "mat";
    if (/Inform/i.test(d) && EM_ASS.test(a)) return "em";
    if (/Inform/i.test(d) && XL_ASS.test(a) && !/gr[áa]fico|classifica|impress|macro/i.test(a)) return "xl";
    return null;
  }
  function localPorTipo(r, slot, t){
    try {
      if (t === "pt") return siPortugues(r, slot);
      if (t === "cx") return cxPron(r, slot);
      if (t === "tx") return bancoTirar(r, slot, true, true) || bancoTirar(r, slot, "repete", true);
      if (t === "vm") return siVerdade(r, slot, Math.random() < 0.3 ? "rf" : "vm");
      if (t === "as") return siArbit(r, slot);
      if (t === "qt") return siArgum(r, slot);
      if (t === "lg") return siEstrut(r, slot);
      if (t === "seq" || t === "mat") return siConta(r, slot, t === "seq");
      if (t === "em") return siEmail(r, slot);
      if (t === "xl") return siExcel(r, slot);
    } catch(e){}
    return null;
  }
  // "Classes de palavras (conjunções, preposições, pronomes, advérbios)": 1 em 3 sai de pronomes; o resto, conectivos
  const cxPron = (r, slot) => (/classes de palavras/i.test(slot.assunto || "") && Math.random() < 0.3 && siPortugues(r, slot, Math.random() < 0.5 ? "pt:rs" : "pt:verb")) || (CL_ASS.test(slot.assunto || "") && (!CX_ASS.test(slot.assunto) || Math.random() < 0.65) && siClasse(r, slot)) || (/pronome/i.test(slot.assunto || "") && Math.random() < 0.35 && siPortugues(r, slot, "pt:pron")) || siConect(r, slot);
  // v245: Relâmpago · 10 — gira entre os geradores da disciplina (ordem sorteada no começo da bateria)
  async function relTirar(r, slot, i){
    if (r.cfg.rel === "vr") return vrTirar(r, slot);
    if (r.cfg.rel === "ms"){ try { return await semIaTirar(r, slot); } catch(e){ if (e && e.code === "cancelled") throw e; return siPortugues(r, {disc:"Língua Portuguesa", assunto:"", inc:true}); } }
    const G = {pt:[s => siPortugues(r, s), s => siConect(r, s), s => siClasse(r, s), s => bancoTirar(r, Object.assign({}, s, {assunto:"Interpretação"}), true, true)], rl:[s => siLogica(r, s), s => siQuant(r, s), s => siAssoc(r, s), s => siConta(r, s, true), s => siVerdade(r, s, "vm"), s => siVerdade(r, s, "ar"), s => siVerdade(r, s, "or"), s => siVerdade(r, s, "sg"), s => siVerdade(r, s, "vl"), s => siVerdade(r, s, "mc"), s => siVerdade(r, s, "rf"), s => siVerdade(r, s, "a4")],
      if:[s => siExcel(r, s), s => siEmail(r, s), s => siAtalho(r, Object.assign({}, s, {inc:true})), s => bancoTirar(r, Object.assign({}, s, {assunto:"internet"}), true, true), s => bancoTirar(r, Object.assign({}, s, {assunto:Math.random() < 0.5 ? "Teams" : "OneDrive"}), true, true)], mt:[s => siConta(r, s, false)]}[r.cfg.rel] || [];
    const ord = r.relOrd ||= G.map((_, j) => j).sort(() => Math.random() - 0.5);
    for (let t = 0; t < G.length; t++){ try { const q = await G[ord[(i + t) % G.length]](slot); if (q) return q; } catch(e){ if (e && e.code === "cancelled") throw e; } }
    return null;
  }
