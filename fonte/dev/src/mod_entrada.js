  // 09/12/2026 (v216, pedido dele: "a Central como ponto único de estudo, alimentada pelo QConcursos, Drive, NotebookLM e Estratégia,
  // sem migrar para nada e sem perder qualidade"). Entrada única: ele cola (ou abre um arquivo) e a Central reconhece sozinha, SEM IA:
  //  · questões do QConcursos (botão "→ Central" nos favoritos, que lê a lista aberta no QC): erradas vão ao Caderno com o id qc-<id>
  //    (o mesmo da rotina da noite: não duplica) e todas as respondidas contam no dia em "Questões do QConcursos";
  //  · lista de questões com gabarito (aula do Estratégia, NotebookLM, texto copiado do QC): vira questão da Central (Treino e Teste);
  //    questão sem gabarito na fonte NÃO entra (nada de gabarito inventado);
  //  · flashcards (P:/R:, Frente/Verso, Anki .txt): entram nos Flashcards do dia, com as caixas de repetição;
  //  · texto de teoria (aula do Estratégia, resumo do NotebookLM, Google Docs baixado em .docx/.txt): vira ficha em Fichas → Meu material.
  // Cada importação é 1 documento em meu_banco (dá para desfazer) e entra no FD quando o fichas.json carrega (entMesclar).
  const ENT_K = "ent-espelho";
  let entLotes = (() => { try { return JSON.parse(lsGet(ENT_K) || "[]"); } catch(_){ return []; } })(), entCache = null, entFonte = "qc";
  const entNorm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
  const entData = ms => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  // questão de prova não é flashcard: frente com duas ou mais alternativas, ou com "você marcou"
  const entEhQuestao = c => (String(c.f || "").match(/^\s*\(?[A-E]\s*[).]\s/gm) || []).length > 1 || /voc[êe] marcou [A-E]\b/i.test(c.f || "");
  function entMesclar(fd){
    fd = fd || (typeof FD !== "undefined" ? FD : null); if (!fd) return;
    fd.fichas = fd.fichas.filter(f => f.g !== "MEU"); fd.cards = fd.cards.filter(c => c.g !== "MEU"); fd.questoes = fd.questoes.filter(q => q.g !== "MEU");
    const rpUlt = entLotes.filter(L => L && L.fonte === "rp").map(L => L.id).sort().pop();   // v727: do pacote diário dos erros, só o resumo mais novo vira ficha
    for (const L of entLotes){
      if (!L || !L.id || !((L.l || []).length || (L.cards || []).length || (L.qs || []).length)) continue;
      const rp = L.fonte === "rp"; if (rp && L.id !== rpUlt) continue;
      const fi = rp ? "MEU-RP" : "MEU-" + String(L.id).slice(0, 6).toUpperCase(), nq = (L.qs || []).length, nc = (L.cards || []).length;
      fd.fichas.push({id:fi, g:"MEU", d:L.d || "Meu material", t:L.t || "Material importado", l:L.fonte === "nt" ? L.cards.filter(c => !c.off).map(c => `**${c.f}** ${c.v}`) : (L.l || []).length ? L.l : [`**${nq ? nq + " questões" : ""}${nq && nc ? " e " : ""}${nc ? nc + " flashcards" : ""}** importados de ${ENT_FONTES[L.fonte] || L.fonte || "fora"}.`],
        inc:L.fonte === "nt" ? "Escritas por você nas questões" : `Importado em ${String(L.criado_em || "").split("-").reverse().join("/")} · ${ENT_FONTES[L.fonte] || ENT_FONTES_EXTRA[L.fonte] || L.fonte || ""}`});
      // v727 (01/01/2027, pedido dele): erro volta na revisão do Caderno, nunca em flashcard. Os cartões do pacote diário eram cópia dos erros (questão inteira, "você marcou D") e não entram mais
      if (!rp) (L.cards || []).forEach((c, i) => c.off || entEhQuestao(c) || fd.cards.push({id:`mc-${L.id}-${i}`, g:"MEU", t:"imp", f:c.f, v:c.v, fi}));   // off: anotação apagada, a vaga fica para não mudar a caixa das outras (mod_notas.js)
      (L.qs || []).forEach((q, i) => fd.questoes.push({id:`mq-${L.id}-${i}`, g:"MEU", fi, e:q.e, a:q.a, gab:q.gab, c:q.c || ""}));
    }
  }
  function entGuardar(lotes){
    entLotes = lotes; const s = JSON.stringify(lotes);   // espelho local: aula grande guarda só o começo (o banco devolve o resto ao abrir)
    lsSet(ENT_K, s.length < 2e6 ? s : JSON.stringify(lotes.map(L => (L.l || []).length > 20 ? Object.assign({}, L, {l:L.l.slice(0, 20)}) : L)));
    entMesclar();
  }
  const ENT_FONTES = {qc:"QConcursos", nlm:"NotebookLM", estr:"Estratégia", drive:"Drive / arquivo"}, ENT_FONTES_EXTRA = {rp:"Revisão passiva"};   // 17/12/2026: rp = flashcards diários dos erros, gravados pela tarefa das 5h47

  // ---------- leitura (sem IA) ----------
  const ENT_ALT = /^\s*\(?([A-Ea-e])\s*[).\-–—:]\s*(.*)$/, ENT_GAB = /\b(?:gabarito|resposta(?: correta)?|alternativa correta|letra correta)\s*(?:oficial)?\s*[:\-–]?\s*(?:letra\s*)?["“(]?([A-E])\b/i;
  const ENT_NUM = /^\s*(?:quest[ãa]o\s*)?(\d{1,3})\s*[.)\-–—]\s*/i;
  const ENT_LIXO = /estrategiaconcursos\.com|^\s*\d{1,4}\s*$|^\s*p[áa]gina\s+\d+|==[0-9a-f]{4,}==|\bcpf\b|\d{3}\.\d{3}\.\d{3}-\d{2}|@[a-z0-9.-]+\.[a-z]{2,}|^\s*(aula|prof\.?|professor[a]?)\s+\d*\s*$|^\s*(prof\.?|professor[a]?)\s+[^.]{2,40}$|^\s*(quest[õo]es\s+(comentadas|propostas|de\s+concursos)|lista\s+de\s+quest[õo]es|gabarito)\s*$/i;
  function entQuestoes(txt){
    const ls = String(txt).replace(/\r/g, "").split("\n"), out = [], usadas = new Set();
    // gabarito em tabela no fim ("GABARITO 1. C 2. A" / "01 - C")
    const mapa = {}; let gi = -1;
    for (let i = ls.length - 1; i >= 0; i--) if (/^\s*gabarito\b\s*:?\s*$/i.test(ls[i]) || /^\s*gabarito(s)?\s*(\d|$)/i.test(ls[i]) && !ENT_GAB.test(ls[i].replace(/^\s*gabarito/i, ""))){ gi = i; break; }
    if (gi >= 0){ const sec = ls.slice(gi).join(" "); let m; const re = /(\d{1,3})\s*[.)\-–:]?\s*([A-E])\b/g; while ((m = re.exec(sec))) mapa[+m[1]] = m[2]; if (Object.keys(mapa).length) for (let i = gi; i < ls.length; i++) usadas.add(i); }
    const altEm = i => { const m = ENT_ALT.exec(ls[i] || ""); if (m) return {l:m[1].toUpperCase(), t:m[2].trim(), n:1};
      if (/^\s*[A-E]\s*$/.test(ls[i] || "") && (ls[i + 1] || "").trim()) return {l:ls[i].trim(), t:ls[i + 1].trim(), n:2}; return null; };   // QC copiado: "A" numa linha, texto na outra
    let ini = 0;
    for (let i = 0; i < ls.length; i++){
      if (usadas.has(i)) continue;
      const a0 = altEm(i); if (!a0 || a0.l !== "A") continue;
      // sequência A, B, C, D(, E)
      const alts = {}, fim = [i]; let j = i, esp = "A";
      while (j < ls.length){
        const a = altEm(j);
        if (a && a.l === esp){ alts[esp] = a.t; j += a.n; esp = String.fromCharCode(esp.charCodeAt(0) + 1); fim[0] = j; if (esp > "E") break; continue; }
        if (!a && esp > "A" && (ls[j] || "").trim() && !ENT_GAB.test(ls[j]) && !ENT_NUM.test(ls[j]) && Object.keys(alts).length){ const k = String.fromCharCode(esp.charCodeAt(0) - 1); alts[k] += " " + ls[j].trim(); j++; continue; }   // alternativa em 2 linhas
        break;
      }
      const n = Object.keys(alts).length; if (n < 4){ continue; }
      // enunciado: da questão anterior (ou do número) até a alternativa A
      let e0 = i - 1; const lim0 = Math.max(ini, i - 60); while (e0 >= lim0 && !usadas.has(e0) && !ENT_NUM.test(ls[e0]) && !/^\s*Q\d{4,}\s*$/.test(ls[e0])) e0--;
      if (e0 < lim0 || usadas.has(e0)){ e0 = i - 1; while (e0 > lim0 && (ls[e0 - 1] || "").trim()) e0--; if (e0 > lim0 && !(ls[e0] || "").trim()) e0++; e0 = Math.max(lim0, e0); }   // sem número: o último parágrafo antes da A
      const num = ENT_NUM.exec(ls[e0] || ""), cab = [];
      let en = ls.slice(e0, i).map((x, k) => k === 0 && num ? x.replace(ENT_NUM, "") : x).filter(x => { if (/^\s*Q\d{4,}\s*$/.test(x) || /^\s*(Ano|Banca|Órgão|Prova)\s*:/.test(x)){ cab.push(x.trim()); return false; } return !ENT_LIXO.test(x); }).join("\n").trim();
      if (en.length > 3000) en = en.slice(-3000);
      // gabarito na própria questão (até a próxima) ou na tabela do fim
      let gab = null, k = fim[0], com = [];
      for (; k < ls.length && k < fim[0] + 60; k++){
        if (usadas.has(k)) break;
        const a = altEm(k); if (a && a.l === "A") break;
        const nx = ENT_NUM.exec(ls[k]); if (nx && (num ? +nx[1] === +num[1] + 1 : true) && /[A-Za-zÀ-ÿ(]{2,}/.test(ls[k])) break;   // próxima questão
        if (/^\s*Q\d{4,}\s*$/.test(ls[k])) break;
        const g = ENT_GAB.exec(ls[k]); if (g && !gab){ gab = g[1].toUpperCase(); continue; }
        if (/você errou|voce errou|você acertou|parabéns/i.test(ls[k])) continue;
        if ((ls[k] || "").trim() && !ENT_LIXO.test(ls[k])) com.push(ls[k].trim());
      }
      if (!gab && num && mapa[+num[1]]) gab = mapa[+num[1]];
      for (let x = e0; x < k; x++) usadas.add(x);
      ini = k; i = k - 1;
      const errou = /você errou|voce errou/i.test(ls.slice(fim[0], k).join(" "));
      if (!en) continue;
      out.push({e:en, alts, gab:gab && alts[gab] ? gab : null, c:com.join(" ").replace(/^coment[áa]rios?\s*:?\s*/i, "").slice(0, 1500), cab:cab.join(" · "), errou});
    }
    // a mesma questão na lista e nos comentários: fica a que tem comentário
    const vistos = new Map();
    for (const q of out){ const k = entNorm(q.e).slice(0, 160); const v = vistos.get(k); if (!v || (!v.c && q.c) || (!v.gab && q.gab)) vistos.set(k, q); }
    return {qs:[...vistos.values()], usadas};
  }
  function entCards(txt){
    const ls = String(txt).replace(/\r/g, "").split("\n"), out = [];
    const P = /^\s*(?:P|Q|Pergunta|Frente)\s*[:\-–]\s*(.+)$/i, R = /^\s*(?:R|A|Resposta|Verso)\s*[:\-–]\s*(.+)$/i;
    for (let i = 0; i < ls.length; i++){
      const p = P.exec(ls[i]); if (!p) continue;
      let f = p[1].trim(), j = i + 1; while (j < ls.length && !R.test(ls[j]) && !P.test(ls[j]) && j < i + 6){ if (ls[j].trim()) f += " " + ls[j].trim(); j++; }
      const r = R.exec(ls[j] || ""); if (!r) continue;
      let v = r[1].trim(), k = j + 1; while (k < ls.length && ls[k].trim() && !P.test(ls[k]) && k < j + 8){ v += " " + ls[k].trim(); k++; }
      out.push({f:f.slice(0, 400), v:v.slice(0, 700)}); i = k - 1;
    }
    if (out.length >= 2) return out;
    // Anki (.txt com tabulação) ou "frente | verso"
    const tab = ls.filter(l => l.trim() && !l.startsWith("#")).map(l => l.includes("\t") ? l.split("\t") : l.split(/\s+\|\s+/)).filter(p => p.length >= 2 && p[0].trim() && p[1].trim());
    if (tab.length >= 2 && tab.length >= ls.filter(l => l.trim() && !l.startsWith("#")).length * 0.7) return tab.map(p => ({f:p[0].replace(/<[^>]+>/g, " ").trim().slice(0, 400), v:p[1].replace(/<[^>]+>/g, " ").trim().slice(0, 700)}));
    return out;
  }
  function entTexto(txt, usadas){
    const ls = String(txt).replace(/\r/g, "").split("\n").map((l, i) => usadas && usadas.has(i) ? "" : l).filter(l => !ENT_LIXO.test(l));
    const par = []; let cur = "";
    const ehTit = l => l.length < 80 && !/[.;:,]$/.test(l) && (/^aula\s+\d+/i.test(l) || /^(\d+(\.\d+)*\.?\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ]|#+\s|[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9 ,\-–]{6,}$)/.test(l));
    for (const raw of ls){
      const l = raw.trim();
      if (!l){ if (cur) par.push(cur); cur = ""; continue; }
      if (ehTit(l)){ if (cur) par.push(cur); par.push("**" + l.replace(/^#+\s*/, "") + "**"); cur = ""; continue; }
      if (/^[•\-–*▪●]\s+/.test(l)){ if (cur) par.push(cur); cur = l.replace(/^[•\-–*▪●]\s+/, ""); continue; }
      cur = cur ? (/[.!?:;]$/.test(cur) || cur.length > 600 ? (par.push(cur), l) : cur + " " + l) : l;
    }
    if (cur) par.push(cur);
    const ok = par.filter(p => p.replace(/\*/g, "").trim().length > 1).map(p => p.slice(0, 1400));
    return ok.join(" ").replace(/\*\*/g, "").length >= 150 ? ok.slice(0, 4000) : [];
  }
  // .docx (Google Docs baixado, Word): zip lido com o DecompressionStream do próprio navegador, sem biblioteca
  async function entDocx(buf){
    const v = new DataView(buf), u8 = new Uint8Array(buf); let eo = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) if (v.getUint32(i, true) === 0x06054b50){ eo = i; break; }
    if (eo < 0) throw new Error("zip");
    let p = v.getUint32(eo + 16, true); const n = v.getUint16(eo + 10, true);
    for (let k = 0; k < n; k++){
      const met = v.getUint16(p + 10, true), csz = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
      const nome = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
      if (nome === "word/document.xml"){
        const d0 = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true), dados = u8.subarray(d0, d0 + csz);
        const xml = met === 0 ? new TextDecoder().decode(dados) : await new Response(new Blob([dados]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
        return xml.replace(/<w:tab\/>/g, "\t").replace(/<w:br\/>/g, "\n").replace(/<\/w:p>/g, "\n").replace(/<[^>]+>/g, "")
          .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&apos;/g, "'").replace(/&amp;/g, "&");
      }
      p += 46 + nl + xl + cl;
    }
    throw new Error("docx");
  }
  // QConcursos: o que o botão "→ Central" copia da lista aberta no QC
  function entQc(txt){
    let j = null; try { j = JSON.parse(String(txt).trim()); } catch(_){ return null; }
    return j && j.central === "qc" && Array.isArray(j.qs) ? j.qs.filter(q => q && q.id) : null;
  }
  function entDiscs(){ try { return Object.keys((CONC[G.conc] || {}).disc || {}); } catch(_){ return []; } }
  function entDiscQc(nome){
    const ds = entDiscs(), n = entNorm(nome), acha = re => ds.find(d => re.test(entNorm(d)));
    if (ds.includes(nome)) return nome;
    if (/portugu/.test(n)) return acha(/portugu/) || "Língua Portuguesa";
    if (/informatic/.test(n)) return acha(/informatic/) || "Informática";
    if (/matemat|raciocinio/.test(n)) return acha(/matemat|raciocinio/) || nome;
    if (/legisla.*tj|normas|corregedoria/.test(n)) return acha(/normas|legisla/) || nome;
    if (/atualidade/.test(n)) return acha(/atualidade/) || nome;
    return acha(new RegExp("^" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")) || nome;
  }
  // 10/12/2026 (v225): explicação dos erros trazidos sem gastar o Claude: o pedido vai ao Gemini/NotebookLM com o gabarito oficial
  // fixo e a resposta colada ("### ID: x / Regra / Gatilho / Explicação") preenche Regra e Gatilho no Caderno.
  function entExp(txt){
    if (!/^\s*#{2,3}\s*ID:\s*\S+/m.test(txt)) return null;
    const tem = new Map((typeof items !== "undefined" ? items : []).map(i => [String(i.id), i])), xs = [], fora = [];
    const blocos = String(txt).replace(/\r/g, "").split(/^\s*#{2,3}\s*ID:\s*/m).slice(1);
    for (const b of blocos){
      const id = (/^([\w.-]+)/.exec(b) || [])[1]; if (!id) continue;
      const campo = k => { const m = new RegExp(`^\\s*\\**${k}\\**\\s*:\\**\\s*([\\s\\S]*?)(?=^\\s*\\**(?:Regra|Gatilho|Explica[çc][ãa]o)\\**\\s*:|$(?![\\s\\S]))`, "mi").exec(b); return m ? m[1].replace(/\s+/g, " ").trim() : ""; };
      const x = {id, regra:campo("Regra"), gatilho:campo("Gatilho"), explicacao:campo("Explica[çc][ãa]o")};
      if (!x.regra) continue;
      if (tem.has(id)) xs.push(x); else fora.push(id);
    }
    return xs.length || fora.length ? {tipo:"exp", xs, fora} : null;
  }
  function entAnalisar(txt){
    const ex = entExp(txt); if (ex) return ex;
    const qc = entQc(txt);
    if (qc){
      const tem = new Set((typeof items !== "undefined" ? items : []).map(i => i.id)), vistos = new Set();
      entLotes.forEach(L => ((L.qc || {}).keys || []).forEach(k => vistos.add(k)));
      const resp = qc.filter(q => q.certo === true || q.certo === false), erradas = resp.filter(q => q.certo === false && q.gab && Object.keys(q.alts || {}).length);
      const novasE = erradas.filter(q => !tem.has("qc-" + q.id)), lim = entData(Date.now() - 30 * 864e5);
      const cont = resp.filter(q => q.quando && !vistos.has(q.id + "@" + q.quando) && entData(q.quando) >= lim);
      return {tipo:"qc", qc, resp, novasE, jaE:erradas.length - novasE.length, cont, semResp:qc.length - resp.length};
    }
    const Q = entQuestoes(txt), cards = Q.qs.length ? [] : entCards(txt), texto = cards.length ? [] : entTexto(txt, Q.usadas);
    return {tipo:"mat", qs:Q.qs.filter(q => q.gab), semGab:Q.qs.filter(q => !q.gab).length, errouQc:Q.qs.filter(q => q.gab && q.errou), cards, texto};
  }

  // ---------- tela ----------
  const ENT_BM = `javascript:(()=>{try{const R=window.__reactRouterDataRouter,L=R&&R.state&&R.state.loaderData||{},qs=[],vis=o=>{if(!o||typeof o!=="object")return;if(Array.isArray(o)){o.forEach(vis);return}if(o.question&&o.question.enunciado!==undefined){qs.push(o.question);return}if(o.enunciado!==undefined&&(o.alternatives||o.gabarito)){qs.push(o);return}for(const k in o)if(o[k]&&typeof o[k]==="object")vis(o[k])};vis(L);const tx=h=>{const d=document.createElement("div");d.innerHTML=String(h||"").replace(/<br\\s*\\/?>/gi,"\\n").replace(/<\\/p>/gi,"\\n");return d.textContent.replace(/\\n{3,}/g,"\\n\\n").trim()},vs=new Set(),out=qs.filter(q=>!vs.has(q.id)&&vs.add(q.id)).map(q=>{const u=q.lastUserAnswer||{};let m=null;for(const k in u){const v=u[k];if(typeof v==="string"&&/^[A-E]$/.test(v)&&!/gab/i.test(k)){m=v;break}}return{id:q.id,cod:q.codigo,ano:q.ano_publicacao,disc:q.disciplina_nome,ass:(q.subjects||[]).map(s=>typeof s==="string"?s:s&&(s.nome||s.name)||"").join(", "),banca:q.organizadora_nome||q.organizadora&&q.organizadora.nome||q.organizadora_id,enun:tx(q.enunciado),texto:tx(q.associatedText&&q.associatedText.content),alts:Object.fromEntries((q.alternatives||[]).map(a=>[a.item,tx(a.text)])),gab:q.gabarito,quando:u.answeredAt?+new Date(u.answeredAt):0,certo:u.isCorrect===undefined?null:!!u.isCorrect,marc:m}});if(!out.length){alert("Central: nenhuma questão nesta página. Abra uma lista de questões do QConcursos (caderno ou filtro) e toque de novo.");return}const s=JSON.stringify({central:"qc",v:1,em:Date.now(),qs:out}),ok=()=>alert("Central: "+out.length+" questões copiadas ("+out.filter(q=>q.certo===false).length+" erradas). Na Central: Entrada → colar."),fb=()=>{const t=document.createElement("textarea");t.value=s;t.style.cssText="position:fixed;inset:10px;z-index:99999;height:60vh";document.body.appendChild(t);t.select();try{document.execCommand("copy");t.remove();ok()}catch(e){alert("Copie o texto selecionado e cole na Central.")}};navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(s).then(ok,fb):fb()}catch(e){alert("Central: não consegui ler esta página ("+e.message+").")}})()`;
  const ENT_PROMPTS = {
    cards:"Crie flashcards só com o que está nas fontes deste caderno (nada de fora). Responda SOMENTE neste formato, um por bloco, sem nada antes ou depois:\n\nP: pergunta curta, do jeito que a VUNESP cobra\nR: resposta em até 2 linhas, com o artigo da lei quando houver\n\nFaça 20.",
    qs:"Crie 10 questões de múltipla escolha no padrão VUNESP (5 alternativas, A a E, só uma certa), usando SOMENTE as fontes deste caderno. Responda só neste formato:\n\n1. enunciado\nA) ...\nB) ...\nC) ...\nD) ...\nE) ...\nGabarito: letra\nComentário: por que ela está certa, citando a fonte\n\n2. ...",
    resumo:"Faça um resumo das fontes deste caderno em tópicos curtos, no formato:\n\nTÍTULO DO TEMA\n- Regra: a regra em 1 linha, com o artigo\n- Gatilho: a palavra do enunciado que dispara a regra\n- Pegadinha: o que a banca troca (prazo, pode/deve, exceção)\n\nUse só o que está nas fontes. Sem introdução nem conclusão."};
  // 10/12/2026 (v222): pedidos que saem do seu estudo (o assunto da Sessão de hoje e os erros do Caderno na disciplina escolhida),
  // para o NotebookLM ou o Gemini fazerem as questões-espelho sem gastar o limite do Claude. A resposta colada volta como ficha MEU.
  function entAssHoje(){
    try { const s = nucSessao(today()), ks = (s.keys || []).filter(k => !(s.done || {})[k]).concat(s.keys || []); return [...new Set(ks)].slice(0, 3).map(k => k.split("|")); } catch(_){ return []; }
  }
  function entErrosDisc(){
    const d = ($("ent-disc") || {}).value || "";
    const xs = (typeof items !== "undefined" ? items : []).filter(i => !i.dominada && !(typeof errArq === "function" && errArq(i)) && i.gabarito && (i.enunciado || i.regra));
    const dd = xs.filter(i => i.disciplina === d);
    return {d, xs:(dd.length ? dd : []).sort((a, b) => String(a.proxima_revisao || "").localeCompare(String(b.proxima_revisao || ""))).slice(0, 8)};
  }
  const ENT_FMT = "Responda só neste formato, sem nada antes ou depois:\n\n1. enunciado\nA) ...\nB) ...\nC) ...\nD) ...\nE) ...\nGabarito: letra\nComentário: a regra em 1 linha, com o artigo ou a norma, e a pegadinha\n\n2. ...";
  function entPedido(k){
    const conc = (typeof G !== "undefined" && G.conc) || "TJ-SP Escrevente", banca = ((typeof CONC !== "undefined" && CONC[conc]) || {}).banca || "VUNESP";
    if (k === "hoje"){
      const as = entAssHoje(); if (!as.length) return "";
      return `Crie ${as.length > 1 ? 4 * as.length : 10} questões de múltipla escolha no padrão ${banca} (${conc}; 5 alternativas, A a E, só uma certa), usando SOMENTE as fontes deste caderno, sobre o que eu estudo hoje:\n${as.map(([d, a]) => `- ${d}: ${a}`).join("\n")}\n\nCobre do jeito que a ${banca} cobra, com as pegadinhas dela: letra da lei, prazos, exceções e palavras que invertem a regra (pode/deve, salvo, exceto); em Português, a norma-padrão e o texto. ${ENT_FMT}`;
    }
    if (k === "erros"){
      const {d, xs} = entErrosDisc(); if (!xs.length) return "";
      const cl = (t, n) => { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
      return `Eu errei as questões abaixo (${d}, ${banca}). Para CADA erro, crie 1 questão inédita no padrão ${banca} (5 alternativas, A a E, só uma certa) que cobre a MESMA regra em outro contexto, com a pegadinha que me derrubou como alternativa errada. Confira a regra nas fontes deste caderno; se a fonte não tiver a regra, use a lei literal. ${ENT_FMT}\n\nMEUS ERROS:\n` +
        xs.map((i, n) => `${n + 1}. ${i.assunto || d}\nQuestão: ${cl(i.enunciado, 380)}\nResposta certa: ${i.gabarito}) ${cl((i.alternativas || {})[i.gabarito], 160)}${i.marcada && i.marcada !== i.gabarito ? `\nEu marquei: ${i.marcada}) ${cl((i.alternativas || {})[i.marcada], 120)}` : ""}${i.regra ? `\nRegra: ${cl(i.regra, 220)}` : ""}`).join("\n\n");
    }
    if (k === "explic" || /^explic:/.test(k)){
      const so = k.slice(7), xs = so ? (typeof items !== "undefined" ? items : []).filter(i => String(i.id) === so) : entPendentes().slice(0, 10); if (!xs.length) return "";
      return `Você é professor de concursos (${banca}). Para CADA questão abaixo, o gabarito OFICIAL está indicado: não discuta nem troque. Explique por que ele está certo. Responda SOMENTE neste formato, um bloco por questão, mantendo o ID exatamente como está:\n\n### ID: (o ID da questão)\nRegra: a regra que decide a questão, em 1 linha, com o artigo ou a norma\nGatilho: a palavra ou a armadilha do enunciado que dispara a regra, em até 12 palavras\nExplicação: por que o gabarito está certo e por que a alternativa mais tentadora está errada, em até 4 linhas\n\n` +
        xs.map(i => `### ID: ${i.id}\n${i.disciplina || ""}${i.assunto ? " · " + i.assunto : ""}\n${String(i.enunciado || "").slice(0, 900)}\n${Object.entries(i.alternativas || {}).map(([l, t]) => `${l}) ${String(t).slice(0, 200)}`).join("\n")}\nGabarito oficial: ${i.gabarito}${i.marcada && i.marcada !== i.gabarito ? ` (eu marquei ${i.marcada})` : ""}`).join("\n\n");
    }
    return ENT_PROMPTS[k] || "";
  }
  // 10/12/2026 (v228): na revisão do Caderno, o erro sem Regra/Gatilho pede a explicação ao Gemini e abre a Entrada para colar
  async function entPedExp(id){
    const tx = entPedido("explic:" + id); if (!tx){ toast("Não achei esse erro."); return; }
    let ok = true; try { await navigator.clipboard.writeText(tx); } catch(_){ ok = false; }
    entAbrir("qc"); if (!ok){ const c = $("ent-txt"); if (c){ c.value = tx; c.select(); } }
    toast(ok ? "Pedido copiado: cole no Gemini e cole a resposta nesta caixa (Regra e Gatilho vão para o Caderno)." : "Copie o pedido que ficou selecionado na caixa.");
  }
  // 10/12/2026 (v227): o Treino sem questões (Modo sem IA) pede ao Gemini/NotebookLM e já abre a Entrada na disciplina certa
  async function entPedTreino(disc, ass){
    const conc = (typeof G !== "undefined" && G.conc) || "TJ-SP Escrevente", banca = ((typeof CONC !== "undefined" && CONC[conc]) || {}).banca || "VUNESP";
    const tx = `Crie 10 questões de múltipla escolha no padrão ${banca} (${conc}; 5 alternativas, A a E, só uma certa) de ${disc}${ass ? `, sobre: ${ass}` : ", nos assuntos que a banca mais cobra"}. Use as fontes deste caderno quando houver; em lei, o texto literal. Cobre do jeito que a ${banca} cobra, com as pegadinhas dela. ${ENT_FMT}`;
    let ok = true; try { await navigator.clipboard.writeText(tx); } catch(_){ ok = false; }
    lsSet("ent-disc", disc); entAbrir("nlm");
    const sel = $("ent-disc"); if (sel && [...sel.options].some(o => o.value === disc)) sel.value = disc;
    const t = $("ent-tit"); if (t && ass) t.value = `${disc} · ${ass}`.slice(0, 80);
    if (!ok){ const c = $("ent-txt"); if (c){ c.value = tx; c.select(); } }
    toast(ok ? "Pedido copiado: cole no Gemini (ou no NotebookLM) e cole a resposta nesta caixa." : "Copie o pedido que ficou selecionado na caixa.");
  }
  function entComo(f){
    const nlm = typeof NLM_CADERNOS !== "undefined" ? NLM_CADERNOS.filter(x => x.c === "ERROS" || x.c === G.conc || !x.c).slice(0, 6) : [];
    if (f === "qc") return `<ol class="ent-passos"><li><b>Uma vez só:</b> copie o botão abaixo e salve como favorito no navegador (nome: <b>→ Central</b>; no campo do endereço, cole o que copiou).</li>
      <li>No QConcursos, abra a lista que quiser trazer (um caderno, ou <b>Minhas questões → Resolvidas</b>) e toque no favorito <b>→ Central</b>. No celular: digite “→ Central” na barra de endereço e toque no favorito.</li>
      <li>Volte aqui e cole. As <b>erradas</b> vão para o Caderno (revisão amanhã) e <b>todas as respondidas</b> contam no dia.</li></ol>
      <div class="row"><button type="button" class="btn sm primary" data-ent-copia="bm">Copiar o botão → Central</button><a class="btn sm ghost" href="${esc(nucQcProx().u)}" target="_blank" rel="noopener" title="${esc(nucQcProx().t)}">Abrir o QConcursos ↗</a></div>
      <p class="hint">Sem o botão: copie o texto da questão já respondida (com “Você errou! Resposta: C”) e cole aqui.</p>`;
    if (f === "nlm") return `<ol class="ent-passos"><li>Copie um pedido pronto abaixo e cole no chat do caderno.</li><li>Copie a resposta inteira e cole aqui: os flashcards entram nos Flashcards do dia; as questões, no Treino; o resumo vira ficha.</li></ol>
      <div class="row"><button type="button" class="btn sm primary" data-ent-copia="cards">Copiar pedido: flashcards</button><button type="button" class="btn sm" data-ent-copia="qs">Copiar pedido: questões</button><button type="button" class="btn sm" data-ent-copia="resumo">Copiar pedido: resumo</button></div>
      <div class="row ent-ped2">${entAssHoje().length ? `<button type="button" class="btn sm" data-ent-copia="hoje">🎯 Questões do assunto de hoje</button>` : ""}<button type="button" class="btn sm" data-ent-copia="erros">📕 Espelhos dos meus erros (disciplina acima)</button></div>
      <p class="hint">Os 2 pedidos de baixo saem do seu estudo: o assunto da Sessão de hoje e até 8 erros do Caderno da disciplina escolhida. Servem também no Gemini, sem gastar o limite do Claude.</p>
      ${nlm.length ? `<div class="ent-nlm">${nlm.map(n => `<a class="lnk" href="${esc(n.u)}" target="_blank" rel="noopener">${esc(n.n)} ↗</a>`).join("")}</div>` : ""}`;
    if (f === "estr") return `<div class="row"><button type="button" class="btn primary ent-pdf" data-ent-pdf>📄 Abrir o PDF da aula</button></div>
      <ol class="ent-passos"><li>Escolha o PDF baixado do Estratégia (no celular, o seletor mostra Downloads e o Drive). Pode marcar <b>várias aulas de uma vez</b>; no PC, dá para arrastar os PDFs para cá. A Central lê aqui mesmo, sem internet e sem IA, a aula inteira.</li>
      <li>A <b>teoria</b> vira ficha (aula grande fica em partes); as <b>questões com gabarito</b> (comentadas ou da lista com o gabarito no fim) viram questões da ficha. Cabeçalho, rodapé e marca d’água (nome, CPF, e-mail) saem.</li></ol>
      <p class="hint">Também dá para colar o texto copiado do PDF. PDF de imagem (escaneado) não tem texto: mande ao NotebookLM.</p>`;
    return `<ol class="ent-passos"><li>Toque em <b>Abrir arquivo</b>: no celular, o seletor mostra o Google Drive. Aceita PDF, .docx, .txt, .md, .csv e o .txt dos flashcards do Anki. Dá para escolher <b>vários de uma vez</b> (ou, no PC, arrastar para cá).</li>
      <li>Google Docs (inclusive o que o NotebookLM exporta): no Docs, Arquivo → Fazer download → .docx; ou selecione tudo, copie e cole aqui.</li></ol>`;
  }
  function entAbrir(fonte){
    if (fonte) entFonte = fonte;
    const ds = entDiscs(), dsel = lsGet("ent-disc") || (typeof G !== "undefined" ? G.disc : "");
    $("sheet-t").textContent = "📥 Trazer para a Central";
    $("sheet-body").innerHTML = `<div class="ent">
      <p class="hint" style="margin-top:0">Cole ou abra o arquivo: a Central reconhece sozinha (sem IA) questões do QConcursos, questões com gabarito, flashcards e texto de teoria.</p>
      <div class="ent-src" role="tablist">${Object.entries(ENT_FONTES).map(([k, v]) => `<button type="button" role="tab" class="ent-s${k === entFonte ? " on" : ""}" data-ent-src="${k}" aria-selected="${k === entFonte}">${{qc:"🎯", nlm:"📓", estr:"📘", drive:"📁"}[k]} ${esc(v)}</button>`).join("")}</div>
      <div class="ent-como" id="ent-como">${entComo(entFonte)}</div>
      <textarea id="ent-txt" rows="7" placeholder="Cole aqui" spellcheck="false" aria-label="Texto para trazer"></textarea>
      <div class="row ent-row"><label class="btn sm ghost ent-arq">📎 Abrir arquivo<input type="file" id="ent-file" multiple accept=".pdf,application/pdf,.docx,.txt,.md,.csv,.tsv,.json,text/plain" hidden></label>
        <label class="field ent-d"><span>Disciplina</span><select id="ent-disc">${ds.map(d => `<option${d === dsel ? " selected" : ""}>${esc(d)}</option>`).join("")}</select></label>
        <label class="field ent-t"><span>Título (opcional)</span><input id="ent-tit" type="text" placeholder="Ex.: Aula 05 · Atos processuais"></label></div>
      <div id="ent-prev" aria-live="polite"></div>
      <div id="ent-pend"></div>
      <div id="ent-lotes">${entLotesHtml()}</div></div>`;
    if (typeof folhaAbrir === "function") folhaAbrir({tipo:"entrada"}); else $("sheet").hidden = false;
    entPend();
  }
  function entLotesHtml(){
    const um = entLotes.filter(L => L.fonte !== "nt" && (!L.grupo || L.parte === 1 || !entLotes.some(x => x.grupo === L.grupo && x.parte === 1))), ls = um.slice().sort((a, b) => String(b.criado_em || "").localeCompare(String(a.criado_em || "")) || (b.at || 0) - (a.at || 0)).slice(0, 8);
    if (!ls.length) return "";
    return `<details class="nuc-d ent-hist"><summary>Já trazido (${um.length})</summary><ul class="ent-ls">${ls.map(L => {
      const p = []; if ((L.qc || {}).erros) p.push(`${L.qc.erros.length} no Caderno`); if ((L.qc || {}).n) p.push(`${L.qc.n} contadas no dia`); if ((L.qs || []).length) p.push(`${L.qs.length} questões`); if ((L.cards || []).length) p.push(`${L.cards.length} flashcards`); if ((L.l || []).length) p.push(L.partes ? `ficha em ${L.partes} partes` : "ficha");
      return `<li><span><b>${esc(L.tb || L.t || ENT_FONTES[L.fonte] || "")}</b> · ${esc(String(L.criado_em || "").split("-").reverse().slice(0, 2).join("/"))} · ${esc(p.join(", "))}</span><button type="button" class="btn sm ghost" data-ent-desf="${esc(L.id)}">Desfazer</button></li>`; }).join("")}</ul></details>`;
  }
  let entAtual = null, entT = null, entOrigem = "";
  function entPrev(){
    const txt = ($("ent-txt") || {}).value || "", box = $("ent-prev"); if (!box) return;
    if (txt.trim().length < 20){ entAtual = null; box.innerHTML = ""; return; }
    const r = entAnalisar(txt); entAtual = r;
    const li = (ic, b, s) => `<li><span class="ent-ic">${ic}</span><span><b>${b}</b>${s ? `<br><span class="hint">${s}</span>` : ""}</span></li>`, h = [];
    if (r.tipo === "exp"){
      h.push(li("💡", `${r.xs.length} explicaç${r.xs.length === 1 ? "ão" : "ões"} para erros do Caderno`, r.xs.length ? esc(clip(r.xs[0].regra, 110)) : ""));
      if (r.fora.length) h.push(li("⚠️", `${r.fora.length} sem erro correspondente`, "ficam de fora (o ID não está no seu Caderno)"));
    } else if (r.tipo === "qc"){
      h.push(li("🎯", `${r.qc.length} questões do QConcursos`, `${r.resp.length} respondidas${r.semResp ? `, ${r.semResp} sem resposta (ficam de fora)` : ""}`));
      h.push(li("📕", `${r.novasE.length} erradas novas vão para o Caderno`, r.jaE ? `${r.jaE} já estavam lá` : "revisão amanhã; a explicação sai com a IA (ou à mão na revisão)"));
      const por = {}; r.cont.forEach(q => { const d = entDiscQc(q.disc); (por[d] ||= [0, 0]); por[d][0]++; if (q.certo) por[d][1]++; });
      h.push(li("📊", `${r.cont.length} respondidas contam no dia`, Object.entries(por).map(([d, [n, ok]]) => `${d}: ${ok}/${n}`).join(" · ") || "todas já contadas antes"));
    } else {
      if (r.qs.length) h.push(li("📝", `${r.qs.length} questões com gabarito`, (r.errouQc.length ? `${r.errouQc.length} marcadas “Você errou” vão para o Caderno; ` : "") + "entram no Treino e no Teste da ficha" + (r.qs.some(q => Object.keys(q.alts).length !== 5) ? " (as de 4 alternativas ficam só no Teste da ficha)" : "")));
      if (r.semGab) h.push(li("⚠️", `${r.semGab} sem gabarito na fonte`, "ficam de fora: a Central não inventa gabarito. Cole junto a parte do gabarito."));
      if (r.cards.length) h.push(li("⚡", `${r.cards.length} flashcards`, esc(clip(r.cards[0].f, 90))));
      if (r.texto.length) h.push(li("📄", `Ficha com ${r.texto.length} trechos`, esc(clip(r.texto.find(p => !/^\*\*/.test(p)) || r.texto[0], 110))));
      if (!h.length) h.push(li("🤔", "Não reconheci nada para trazer", "Questões precisam das alternativas A a E e do gabarito; flashcards, de P: e R:; teoria, de pelo menos um parágrafo."));
    }
    if (entOrigem && r.tipo === "mat") h.unshift(li("📄", entOrigem, ""));
    if (r.tipo === "mat" && r.texto.length){ const np = entPartes({l:r.texto, qs:r.qs, cards:r.cards}).length; if (np > 1) h.push(li("🧩", `Aula grande: entra em ${np} fichas (parte 1 de ${np}, 2 de ${np}…)`, "cada parte cabe num documento do banco; Desfazer tira todas juntas")); }
    const pode = r.tipo === "exp" ? r.xs.length : r.tipo === "qc" ? r.novasE.length || r.cont.length : r.qs.length || r.cards.length || r.texto.length;
    box.innerHTML = `<ul class="ent-res">${h.join("")}</ul>${pode ? `<div class="row"><button type="button" class="btn primary" id="ent-go">Trazer para a Central</button></div>` : ""}`;
  }
  // documento do banco tem teto de 256 KiB: aula grande vai em partes (cada parte é uma ficha; Desfazer tira o grupo todo)
  const entTam = o => new TextEncoder().encode(JSON.stringify(o)).length;
  function entPartes(L, lim){
    lim = lim || 190000;
    if (entTam(L) <= lim) return [L];
    const base = Object.assign({}, L); ["l", "qs", "cards", "erros"].forEach(k => delete base[k]);
    const novo = () => Object.assign({}, base, {l:[], qs:[], cards:[]}), out = []; let cur = novo(), n = entTam(cur);
    const pos = (k, x) => { const t = entTam(x) + 1; if (n + t > lim && cur.l.length + cur.qs.length + cur.cards.length){ out.push(cur); cur = novo(); n = entTam(cur); } cur[k].push(x); n += t; };
    (L.qs || []).forEach(x => pos("qs", x)); (L.cards || []).forEach(x => pos("cards", x)); (L.l || []).forEach(x => pos("l", x));
    out.push(cur);
    const g = "g" + Date.now().toString(36);
    out.forEach((p, k) => { ["l", "qs", "cards"].forEach(x => { if (!p[x].length) delete p[x]; }); if (out.length > 1){ p.grupo = g; p.parte = k + 1; p.partes = out.length; p.tb = L.t; p.t = `${L.t} (parte ${k + 1} de ${out.length})`; } });
    if (L.erros) out[0].erros = L.erros;
    return out;
  }
  async function entImportar(opt){
    const r = entAtual; if (!r) return;
    if (!db || (typeof readOnly !== "undefined" && readOnly)){ toast("Sem conexão com o banco: não dá para gravar agora."); return; }
    const b = $("ent-go"); if (b){ b.disabled = true; b.textContent = "Trazendo…"; }
    if (r.tipo === "exp"){
      let n = 0;
      for (const x of r.xs){ try { await db.collection("erros").doc(x.id).update({regra:x.regra.slice(0, 400), gatilho:x.gatilho.slice(0, 200), explicacao:x.explicacao.slice(0, 2500), explicar:false}); n++; } catch(e){ if (typeof handleWriteError === "function") handleWriteError(e); break; } }
      $("ent-txt").value = ""; entAtual = null;
      $("ent-prev").innerHTML = `<div class="ent-ok"><b>✓ ${n} explicaç${n === 1 ? "ão" : "ões"} no Caderno</b> (Regra e Gatilho preenchidos).<div class="row"><button type="button" class="btn sm" data-ent-ir="caderno">Ver no Caderno</button></div></div>`;
      setTimeout(entPend, 600); return;
    }
    const t = today(), conc = (typeof G !== "undefined" && G.conc) || "TJ-SP Escrevente", banca = ((typeof CONC !== "undefined" && CONC[conc]) || {}).banca || "VUNESP";
    const fonte = r.tipo === "qc" ? "qc" : entFonte, disc = ($("ent-disc") || {}).value || "", tit = (($("ent-tit") || {}).value || "").trim();
    lsSet("ent-disc", disc);
    const L = {criado_em:t, at:Date.now(), fonte, d:disc, t:tit || (fonte === "qc" ? "QConcursos" : ENT_FONTES[fonte]) + (disc && fonte !== "qc" ? " · " + disc : "")};
    const erroDoc = (q, extra) => Object.assign({criado_em:t, concurso:conc, disciplina:q.disc, assunto:q.ass || q.disc, enunciado:q.enun, alternativas:q.alts, marcada:q.marc || null, gabarito:q.gab, causa:"conteudo", certeza:false,
      regra:"", gatilho:"", explicacao:"", qid:"", origem:"entrada", etapa:0, dominada:false, proxima_revisao:addDays(t, 1), historico:[], explicar:true}, extra);
    const novos = []; let nps = 1;
    try {
      if (r.tipo === "qc"){
        for (const q of r.novasE){
          const id = "qc-" + q.id, bn = typeof q.banca === "number" ? ({152:"VUNESP", 379:"AOCP"}[q.banca] || "") : String(q.banca || "");
          await db.collection("erros").doc(id).set(erroDoc({disc:entDiscQc(q.disc), ass:q.ass, enun:(q.texto ? q.texto + "\n\n" : "") + q.enun, alts:q.alts, gab:q.gab, marc:q.marc}, {banca:bn || banca,
            criado_em:q.quando ? entData(q.quando) : t, qid:"Q" + q.id, origem:"qconcursos", fonte:`Qconcursos Q${q.id} (${bn || banca} ${q.ano || ""}) https://www.qconcursos.com/questoes-de-concursos/questoes/${q.cod || ""}`.replace(/ \)/, ")")}));
          novos.push(id);
        }
        const av = {}; r.cont.forEach(q => { const k = entData(q.quando) + "|" + entDiscQc(q.disc); (av[k] ||= [0, 0]); av[k][0]++; if (q.certo) av[k][1]++; });
        L.qc = {keys:r.cont.map(q => q.id + "@" + q.quando), erros:novos, n:r.cont.length, av:Object.entries(av).map(([k, [n, ok]]) => k.split("|").concat([n, ok]))};
      } else {
        L.qs = r.qs.map(q => ({e:q.e, a:"ABCDE".split("").filter(l => q.alts[l]).map(l => q.alts[l]), gab:q.gab, c:q.c || (q.cab ? "Fonte: " + q.cab : "")}));
        L.cards = r.cards; L.l = r.texto;
        for (const q of r.errouQc){ const ref = await db.collection("erros").add(erroDoc({disc, ass:tit || disc, enun:q.e, alts:q.alts, gab:q.gab}, {banca, fonte:(q.cab || "Texto colado") + " (Entrada da Central)"})); novos.push(ref && ref.id); }
        if (novos.length) L.erros = novos.filter(Boolean);
      }
      const ps = r.tipo === "qc" ? [L] : entPartes(L), feitos = []; nps = ps.length;
      for (const P of ps){ const ref = await db.collection("meu_banco").add(P); P.id = (ref && ref.id) || ("l" + Date.now() + feitos.length); feitos.push(P); }
      L.id = ps[0].id;
      if (L.qc && L.qc.av.length) entAv(L.qc.av, L.id);
      entGuardar(entLotes.filter(x => !feitos.some(P => P.id === x.id)).concat(feitos));
    } catch(e){ if (typeof handleWriteError === "function") handleWriteError(e); else toast("Não consegui gravar."); if (b){ b.disabled = false; b.textContent = "Trazer para a Central"; } return; }
    const p = [];
    if (novos.length) p.push(`${novos.length} no Caderno`); if (L.qc && L.qc.n) p.push(`${L.qc.n} questões contadas no dia`); if ((L.qs || []).length) p.push(`${L.qs.length} questões`); if ((L.cards || []).length) p.push(`${L.cards.length} flashcards`); if ((L.l || []).length) p.push(nps > 1 ? `${nps} fichas (a aula em partes)` : "1 ficha");
    if (opt && opt.fila) return {p, L, novos};
    $("ent-txt").value = ""; entAtual = null; entOrigem = "";
    $("ent-prev").innerHTML = `<div class="ent-ok"><b>✓ Trazido:</b> ${esc(p.join(", "))}.<div class="row">${novos.length ? `<button type="button" class="btn sm" data-ent-ir="caderno">Ver no Caderno</button>` : ""}${(L.qs || []).length || (L.cards || []).length || (L.l || []).length ? `<button type="button" class="btn sm" data-ent-ficha="MEU-${esc(String(L.id).slice(0, 6).toUpperCase())}">Abrir a ficha</button>` : ""}</div></div>`;
    $("ent-lotes").innerHTML = entLotesHtml(); entPend();
    try { if (typeof renderFichas === "function" && !$("view-fichas").hidden) renderFichas(); } catch(_){}
  }
  // questões respondidas no QC contam no dia em que foram respondidas (ses[d].av, igual a "Fez questões fora da Sessão?")
  function entAv(rows, tag){
    if (typeof nucPronto !== "function" || !nucPronto()) return;
    let n0 = 0, ok0 = 0;
    for (const [T, disc, n, ok] of rows){ if (!nuc.ses[T]) nucFixar(T); nuc.ses[T].av = (nuc.ses[T].av || []).concat([[disc, n, ok, "ent:" + tag]]); n0 += n; ok0 += ok; }
    const at = nucAvTot(); nuc.avTot = [at[0] + n0, at[1] + ok0]; nucGravar();
  }
  async function entDesfazer(id){
    const L = entLotes.find(x => x.id === id); if (!L || !db) return;
    if (L.grupo){
      const gs = entLotes.filter(x => x.grupo === L.grupo);
      try { for (const P of gs.filter(x => x.id !== id)) await db.collection("meu_banco").doc(P.id).delete(); } catch(e){ if (typeof handleWriteError === "function") handleWriteError(e); return; }
      entLotes = entLotes.filter(x => x === L || x.grupo !== L.grupo);
    }
    try {
      const ids = ((L.qc || {}).erros || []).concat(L.erros || []);
      for (const e of ids){ const it = (typeof items !== "undefined" ? items : []).find(i => i.id === e); if (it && !(it.historico || []).length) await db.collection("erros").doc(e).delete(); }
      if (L.qc && typeof nucPronto === "function" && nucPronto()){
        let n0 = 0, ok0 = 0;
        for (const T in nuc.ses){ const av = nuc.ses[T].av || []; const fica = av.filter(x => x[3] !== "ent:" + id); av.filter(x => x[3] === "ent:" + id).forEach(x => { n0 += +x[1] || 0; ok0 += +x[2] || 0; }); if (fica.length !== av.length) nuc.ses[T].av = fica; }
        if (n0){ const at = nucAvTot(); nuc.avTot = [Math.max(0, at[0] - n0), Math.max(0, at[1] - ok0)]; nucGravar(); }
      }
      await db.collection("meu_banco").doc(id).delete();
    } catch(e){ if (typeof handleWriteError === "function") handleWriteError(e); return; }
    entGuardar(entLotes.filter(x => x.id !== id)); toast("Importação desfeita.");
    if ($("ent-lotes")) $("ent-lotes").innerHTML = entLotesHtml();
  }
  // erros trazidos sem explicação: a IA escreve Regra + Gatilho + explicação com o gabarito OFICIAL fixo (não rediscute o gabarito)
  function entPendentes(){ return (typeof items !== "undefined" ? items : []).filter(i => i.explicar && !i.regra && i.gabarito && !i.dominada); }
  function entPend(){
    const box = $("ent-pend"); if (!box) return;
    const n = entPendentes().length; if (!n){ box.innerHTML = ""; return; }
    box.innerHTML = `<div class="ent-pend"><span><b>${n} erro${n > 1 ? "s" : ""} trazido${n > 1 ? "s" : ""} sem explicação.</b> ${typeof semIa === "function" && semIa() ? "No Modo sem IA: copie o pedido, cole no Gemini ou no NotebookLM e cole a resposta aqui (Regra e Gatilho entram no Caderno)." : "A IA escreve Regra, Gatilho e o porquê de cada alternativa, com o gabarito do QConcursos fixo. Sem gastar o Claude: copie o pedido para o Gemini e cole a resposta aqui."}</span><button type="button" class="btn sm ghost" data-ent-copia="explic">Copiar pedido (Gemini)</button>${typeof semIa === "function" && semIa() ? "" : `<button type="button" class="btn sm" id="ent-exp">Completar as explicações</button>`}</div>`;
  }
  async function entExplicar(){
    const lista = entPendentes().slice(0, 15), b = $("ent-exp"); let feitos = 0;
    for (const it of lista){
      if (semIa() || !sample) break;
      if (b){ b.disabled = true; b.textContent = `Explicando ${feitos + 1} de ${lista.length}…`; }
      const alts = Object.entries(it.alternativas || {}).map(([l, t]) => `${l}) ${t}`).join("\n");
      const p = `Você é professor de concursos (${it.banca || "VUNESP"}). O gabarito OFICIAL desta questão é ${it.gabarito}: não discuta nem troque.\nDisciplina: ${it.disciplina}. Assunto: ${it.assunto}.\n\n${it.enunciado}\n\n${alts}\n\nResponda SOMENTE com JSON: {"regra":"a regra que decide a questão, em 1 linha","gatilho":"a palavra ou armadilha do enunciado que dispara a regra, em até 12 palavras","explicacao":"por que a ${it.gabarito} está certa e, em 1 linha cada, por que as outras estão erradas"}. Cite artigo, súmula ou número de lei SÓ se tiver certeza absoluta; na dúvida, explique sem número. Português do Brasil, direto.`;
      try {
        const j = await sample.json(p, {modelTier:"default"});
        if (!j || !j.regra) continue;
        await db.collection("erros").doc(it.id).update({regra:String(j.regra).slice(0, 400), gatilho:String(j.gatilho || "").slice(0, 200), explicacao:String(j.explicacao || "").slice(0, 2500), explicar:false});
        feitos++;
      } catch(e){ if (e && e.code === "cancelled") break; if (typeof iaErro === "function") iaErro(e); if (semIa()) break; }
    }
    toast(feitos ? `${feitos} explicaç${feitos > 1 ? "ões" : "ão"} pront${feitos > 1 ? "as" : "a"}.` : "Não deu para explicar agora.");
    setTimeout(entPend, 600);
  }
  // lê 1 arquivo (PDF, .docx, texto) e devolve {txt, origem, tit, pdf}; null (com aviso) se não deu
  async function entLer(f, prog){
    const nome = f.name.toLowerCase(), tit = f.name.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").slice(0, 80);
    try {
      if (/\.pdf$/.test(nome) || f.type === "application/pdf"){
        let r;
        try { r = await pdfTexto(await f.arrayBuffer(), prog); }
        catch(e){ toast(e && e.message === "senha" ? `${f.name}: o PDF pede senha para abrir. Abra no leitor, copie o texto e cole aqui.` : e && e.message === "naopdf" ? `${f.name} não é um PDF.` : `Não consegui ler ${f.name}. Abra, copie o texto e cole aqui.`); return null; }
        if (r.texto.replace(/\s/g, "").length < Math.max(200, r.paginas * 40) || r.vazias > r.paginas * 0.8){ toast(`${f.name} é imagem (escaneado): não tem texto para ler. Mande ao NotebookLM, que lê imagem.`); return null; }
        return {txt:r.texto, tit, pdf:true, origem:`PDF lido aqui mesmo: ${r.paginas} página${r.paginas > 1 ? "s" : ""}${r.protegido ? " (protegido, aberto sem senha)" : ""}. Cabeçalho, rodapé e marca d’água ficaram de fora.`, pags:r.paginas};
      }
      return {txt:/\.docx$/.test(nome) ? await entDocx(await f.arrayBuffer()) : await f.text(), tit, origem:""};
    } catch(_){ toast(`Não consegui ler ${f.name}. Abra, copie o texto e cole.`); return null; }
  }
  async function entArquivo(f){
    if (!f) return;
    entOrigem = ""; entFila = null;
    const box = $("ent-prev"), pdf = /\.pdf$/i.test(f.name) || f.type === "application/pdf";
    if (pdf && box) box.innerHTML = `<p class="hint ent-lendo" id="ent-lendo">📄 Lendo o PDF…</p>`;
    const r = await entLer(f, (k, n) => { const e = $("ent-lendo"); if (e) e.textContent = `📄 Lendo o PDF: página ${k} de ${n}…`; });
    if (!r){ if (pdf && box) box.innerHTML = ""; return; }
    if (r.pdf){ entOrigem = r.origem; if (entFonte === "qc" || entFonte === "nlm") entFonte = "estr"; }
    $("ent-txt").value = r.txt; if (!($("ent-tit").value || "").trim()) $("ent-tit").value = r.pdf ? r.tit : f.name.replace(/\.[a-z0-9]+$/i, "").slice(0, 80);
    entPrev();
  }
  // 10/12/2026 (v222): vários arquivos de uma vez (as aulas da semana, os PDFs de uma pasta do Drive), também arrastando para a folha.
  // Cada arquivo vira 1 importação com o nome do arquivo como título (Desfazer continua por arquivo).
  let entFila = null;
  const entResumo = r => { const p = []; if (r.qs.length) p.push(`${r.qs.length} questões`); if (r.cards.length) p.push(`${r.cards.length} flashcards`); if (r.texto.length) p.push("ficha"); if (r.errouQc.length) p.push(`${r.errouQc.length} ao Caderno`); return p.join(", "); };
  async function entArquivos(fs){
    fs = [...(fs || [])].filter(Boolean);
    if (fs.length < 2) return entArquivo(fs[0]);
    const box = $("ent-prev"), fila = [];
    entAtual = null; entOrigem = ""; $("ent-txt").value = "";
    for (let i = 0; i < fs.length; i++){
      if (box) box.innerHTML = `<p class="hint ent-lendo" id="ent-lendo">📄 Lendo ${i + 1} de ${fs.length}: ${esc(fs[i].name)}…</p>`;
      const r = await entLer(fs[i], (k, n) => { const e = $("ent-lendo"); if (e) e.textContent = `📄 Lendo ${i + 1} de ${fs.length}: ${fs[i].name} (página ${k} de ${n})…`; });
      if (!r) continue;
      const a = entAnalisar(r.txt);
      fila.push({nome:fs[i].name, tit:r.tit, pdf:!!r.pdf, r:a, ok:a.tipo !== "qc" && !!(a.qs.length || a.cards.length || a.texto.length)});
    }
    entFila = fila; entFilaHtml();
  }
  function entFilaHtml(){
    const box = $("ent-prev"); if (!box || !entFila) return;
    const vai = entFila.filter(x => x.ok);
    box.innerHTML = `<ul class="ent-res ent-fila">${entFila.map(x => `<li><span class="ent-ic">${x.ok ? (x.pdf ? "📘" : "📄") : "🤔"}</span><span><b>${esc(x.tit)}</b><br><span class="hint">${x.ok ? esc(entResumo(x.r)) : "nada reconhecido: fica de fora"}</span></span></li>`).join("")}</ul>
      ${vai.length ? `<p class="hint">Todos entram na disciplina escolhida acima, cada um com o nome do arquivo como título.</p><div class="row"><button type="button" class="btn primary" id="ent-go-fila">Trazer os ${vai.length} arquivo${vai.length > 1 ? "s" : ""}</button></div>` : ""}`;
  }
  async function entImportarFila(){
    const vai = (entFila || []).filter(x => x.ok); if (!vai.length) return;
    const b = $("ent-go-fila"); if (b){ b.disabled = true; b.textContent = "Trazendo…"; }
    const f0 = entFonte, feitos = [];
    for (const x of vai){
      if (b) b.textContent = `Trazendo ${feitos.length + 1} de ${vai.length}…`;
      entAtual = x.r; $("ent-tit").value = x.tit; if (x.pdf && (entFonte === "qc" || entFonte === "nlm")) entFonte = "estr";
      const res = await entImportar({fila:true}); entFonte = f0;
      if (!res) break;
      feitos.push({x, res});
    }
    entAtual = null; entFila = null; $("ent-tit").value = ""; $("ent-txt").value = "";
    const cad = feitos.some(f => f.res.novos.length);
    $("ent-prev").innerHTML = `<div class="ent-ok"><b>✓ Trazidos ${feitos.length} de ${vai.length} arquivos:</b><ul class="ent-fila-ok">${feitos.map(f => `<li><button type="button" class="lnk" data-ent-ficha="MEU-${esc(String(f.res.L.id).slice(0, 6).toUpperCase())}">${esc(f.x.tit)}</button> · ${esc(f.res.p.join(", "))}</li>`).join("")}</ul><div class="row">${cad ? `<button type="button" class="btn sm" data-ent-ir="caderno">Ver no Caderno</button>` : ""}<button type="button" class="btn sm" data-ent-ir="fichas">Ver em Fichas</button></div></div>`;
    $("ent-lotes").innerHTML = entLotesHtml(); entPend();
    try { if (typeof renderFichas === "function" && !$("view-fichas").hidden) renderFichas(); } catch(_){}
  }
  async function entCopiar(k){
    const s = k === "bm" ? ENT_BM : entPedido(k);
    if (!s){ toast(k === "erros" ? "Nenhum erro em estudo nesta disciplina. Troque a disciplina acima." : k === "explic" ? "Nenhum erro esperando explicação." : "Sem assunto na Sessão de hoje."); return; }
    try { await navigator.clipboard.writeText(s); toast(k === "bm" ? "Botão copiado: crie um favorito e cole no endereço." : k === "explic" ? "Pedido copiado: cole no Gemini (ou no NotebookLM) e traga a resposta para esta caixa." : "Pedido copiado: cole no chat do NotebookLM."); }
    catch(_){ const t = $("ent-txt"); if (t){ t.value = s; t.select(); } toast("Copie o texto que ficou selecionado na caixa."); }
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-ent-abrir]"); if (a){ e.preventDefault(); entAbrir(a.dataset.entAbrir || ""); return; }
    const gx = e.target.closest("[data-gemexp]"); if (gx){ e.preventDefault(); entPedExp(gx.dataset.gemexp); return; }
    if (e.target.closest("[data-gemhoje]")){ e.preventDefault(); entAbrir("nlm"); entCopiar("hoje"); return; }
    const gp = e.target.closest("[data-gemped]"); if (gp){ e.preventDefault(); entPedTreino(gp.dataset.disc || "", gp.dataset.ass || ""); return; }
    if (!e.target.closest("#sheet-body .ent, #sheet-body .ent-ok")) return;
    const s = e.target.closest("[data-ent-src]"); if (s){ entFonte = s.dataset.entSrc; document.querySelectorAll("[data-ent-src]").forEach(x => { x.classList.toggle("on", x === s); x.setAttribute("aria-selected", x === s); }); $("ent-como").innerHTML = entComo(entFonte); return; }
    const c = e.target.closest("[data-ent-copia]"); if (c){ entCopiar(c.dataset.entCopia); return; }
    if (e.target.closest("#ent-go")){ entImportar(); return; }
    if (e.target.closest("#ent-go-fila")){ entImportarFila(); return; }
    if (e.target.closest("#ent-exp")){ entExplicar(); return; }
    const d = e.target.closest("[data-ent-desf]"); if (d){ entDesfazer(d.dataset.entDesf); return; }
    if (e.target.closest("[data-ent-pdf]")){ const f = $("ent-file"); if (f){ f.value = ""; f.click(); } return; }
    const ir = e.target.closest("[data-ent-ir]"); if (ir){ folhaFechar(); setTab(ir.dataset.entIr); return; }
    const fx = e.target.closest("[data-ent-ficha]"); if (fx && typeof abrirFicha === "function"){ fdLoad().then(() => abrirFicha(fx.dataset.entFicha)); }
  });
  document.addEventListener("input", e => { if (e.target && e.target.id === "ent-txt"){ entFila = null; clearTimeout(entT); entT = setTimeout(entPrev, 350); } });
  document.addEventListener("change", e => { if (e.target && e.target.id === "ent-file") entArquivos(e.target.files); });
  // arrastar arquivos para a folha da Entrada (PC)
  document.addEventListener("dragover", e => { const z = e.target.closest && e.target.closest("#sheet-body .ent"); if (!z || ![...(e.dataTransfer || {}).types || []].includes("Files")) return; e.preventDefault(); z.classList.add("ent-drop"); });
  document.addEventListener("dragleave", e => { const z = e.target.closest && e.target.closest("#sheet-body .ent"); if (z && !z.contains(e.relatedTarget)) z.classList.remove("ent-drop"); });
  document.addEventListener("drop", e => { const z = e.target.closest && e.target.closest("#sheet-body .ent"); if (!z || !(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length)) return; e.preventDefault(); z.classList.remove("ent-drop"); entArquivos(e.dataTransfer.files); });
  // banco: meu_banco (1 doc por importação), com cópia neste aparelho para a ficha abrir antes de o banco responder
  function entOuvir(){
    if (!db || entCache) return; entCache = true;
    db.collection("meu_banco").onSnapshot(snap => { entGuardar(snap.docs.map(d => Object.assign({}, dbCopia(d.data()), {id:d.id}))); try { if (!$("view-fichas").hidden && typeof renderFichas === "function") renderFichas(); } catch(_){} }, () => {});
  }
