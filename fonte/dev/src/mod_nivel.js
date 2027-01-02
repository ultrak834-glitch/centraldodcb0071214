  // ---------- 01/01/2027 (v719): Teste de nível. Entrou no lugar da Varredura do edital ----------
  // Mede assunto por assunto e para cedo: cada resposta escolhe a próxima questão (teste adaptativo; Weiss, 1982: a mesma confiabilidade com cerca de metade das questões).
  // Cada assunto soma evidência. Certa com certeza pesa a favor; na dúvida, quase nada; chute e erro, contra. O que a Central já sabe (60 dias de respostas e os erros abertos) entra na partida.
  // Fecha em FIRME com 2 certas com certeza, em FRACO com 1 erro (se nada antes dizia o contrário) e em EM CURSO se 3 questões não decidem. No máximo 20 questões.
  // est.af["nv.<assunto>"] = [1 fraco | 2 em curso | 3 firme, data], por 45 dias. Leem daqui: o estado no Edital (asTabela), a fila da Sessão (nucFila e nucCobertura) e o caminho até a meta (camDados).
  const NV_N = 20, NV_K = 3, NV_F = 1.39, NV_B = -1.1, NV_DIAS = 45, NV_ST = ["", "fraco", "meio", "firme"], NV_P = [0, .42, .65, .88];
  let nvVer = 0;
  const nvLe = k => { const s = (est.af || {})["nv." + k]; return Array.isArray(s) && s[0] >= 1 && s[0] <= 3 && nucDias(s[1], today()) <= NV_DIAS ? s : null; }, nvFirme = k => { const s = nvLe(k); return !!s && s[0] === 3; };
  const nvMed = o => o.n >= 5 || !!nvLe(o.k), nvEst = (o, st) => { const s = nvLe(o.k); return !s ? st : st === "fraco" ? s[0] >= 2 && !(o.n >= 5 && o.p < .6) ? "meio" : st : st === "firme" ? st : s[0] === 1 && o.n >= 5 ? "meio" : NV_ST[s[0]]; };   // estado do Edital: 5 respostas ou mais vencem o teste
  const nvEv = q => q.picked !== q.gabarito ? -1.2 : plFirme(q) ? 1.3 : q.conf === "d" ? .1 : q.conf === "x" ? -.6 : .6, nvIni = o => Math.max(-1, Math.min(1, (o.n ? o.ok * .4 - (o.n - o.ok) * .9 : 0) - Math.min(3, o.err.length) * .25));
  const nvPesa = o => o.err.length >= 5 || o.reinc >= 2, nvSt = o => !o.n ? 0 : o.e >= NV_F ? o.p ? 2 : 3 : o.e <= NV_B ? 1 : o.n >= NV_K ? 2 : 0, nvPart = k => { const i = k.indexOf("|"); return [k.slice(0, i), k.slice(i + 1)]; }, nvSlot = k => { const [d, a] = nvPart(k); return {disc:d, assunto:a, inc:false, nk:k}; };
  // o que entra no teste: a matéria (ou a prova inteira), só o que falta medir; tudo = de novo, do zero
  const nvLista = (d, tudo) => [...asTabela().values()].filter(o => (!d || o.d === d) && (tudo || !nvMed(o))).sort((a, b) => b.v - a.v).map(o => [o.k, o.v, tudo ? 0 : nvIni(o), nvPesa(o) ? 1 : 0]);   // com 5 erros abertos ou 2 reincidentes, o teste não dá "firme"
  const nvConta = r => { const m = new Map(r.nv.l.map(([k, , e, p]) => [k, {e, p, n:0, ok:0, q:[]}])); r.qs.forEach((q, i) => { const o = r.plan[i] && m.get(r.plan[i].nk); if (!o || !q.picked || anulada(q)) return; o.e += nvEv(q); o.n++; if (q.picked === q.gabarito) o.ok++; o.q.push(q); }); return m; };
  // próximo assunto: o que mais cai e ainda não fechou; primeiro uma volta por todos, sem repetir o assunto em seguida
  function nvProx(r){
    if (r.qs.filter(q => q.picked && !anulada(q)).length >= NV_N) return ""; const M = nvConta(r), u = r.plan.length ? r.plan[r.plan.length - 1].nk : "", ud = nvPart(u)[0]; let m = ["", -1];
    r.nv.l.forEach(([k, v]) => { const o = M.get(k); if (nvSt(o) || r.nv.fora.includes(k)) return; const p = Math.sqrt(v + .05) * (o.n ? .7 : 1.2) * (k === u ? .2 : 1) * (!r.nv.d && nvPart(k)[0] === ud ? .6 : 1); if (p > m[1]) m = [k, p]; }); return m[0];
  }
  function nvMonta(cfg){ const l = nvLista(cfg.nvD || "", cfg.nvT), r = {qs:[], plan:[], nv:{d:cfg.nvD || "", l, g:{}, fora:[]}}, k = nvProx(r); return {nv:r.nv, plan:k ? [nvSlot(k)] : []}; }
  // questão do banco exatamente do assunto, ainda sem resposta e de outro artigo ou regra; sem mirar os erros, para a medida não sair torta (mod_mira.js)
  async function nvTirar(r, slot){
    for (let t = 0; t < 90; t++){
      let q = bancoTirar(r, slot, true, true); if (!q) try { q = await semIaTirar(r, slot); } catch(e){ if (e && e.code === "cancelled") throw e; }
      if (q && (q.pedido === slot.assunto || asCasa(q, slot))){ q.assunto = slot.assunto; q.disc = slot.disc; return q; }
      r.nv.fora.push(slot.nk); const k = nvProx(r); if (!k) break; Object.assign(slot, nvSlot(k));
    }
    r.plan.length = r.qs.length; throw {code:"cancelled"};   // não sobrou questão para medir: fecha com o que tem
  }
  function nvGrava(k, s){ const c = "nv." + k, a = (est.af ||= {})[c]; if (s ? a && a[0] === s && a[1] === today() : !a) return false; if (s) est.af[c] = [s, today()]; else delete est.af[c]; nvVer++; return true; }
  // respondeu: guarda o que fechou e escolhe a próxima (a questão só é tirada agora, porque depende da resposta)
  function nvDepois(r){
    const M = nvConta(r); let g = false; r.nv.l.forEach(([k]) => { const s = nvSt(M.get(k)); if (s && r.nv.g[k] !== s){ r.nv.g[k] = s; if (!readOnly && nvGrava(k, s)) g = true; } }); if (g) estSalvar();
    if (r.idx + 1 < r.plan.length) return; const k = nvProx(r); if (k){ r.plan.push(nvSlot(k)); setTimeout(() => { if (run === r) pump(); }, 0); }
  }
  // no alto da questão: quanto já fechou; depois da resposta, o que ela disse do assunto
  function nvTopo(r){
    const q = r.qs[r.idx], sl = r.plan[r.idx], M = nvConta(r), fe = r.nv.l.filter(([k]) => nvSt(M.get(k))).length, n = r.nv.l.length, s = q && q.picked && sl ? nvSt(M.get(sl.nk)) : 0, a = sl ? esc(v5AssCurto(sl.assunto)) : "";
    const tx = !q || !q.picked || anulada(q) ? "" : s === 1 ? `<p class="no"><b>${a}: fraco.</b> Entrou na lista do que estudar.</p>` : s === 3 ? `<p class="ok"><b>${a}: firme.</b> O teste passa adiante.</p>` : s === 2 ? `<p><b>${a}: em curso.</b> Acerta, mas ainda sem firmeza.</p>` : `<p><b>${a}:</b> mais uma, de outro ponto, para confirmar.</p>`;
    return `<div class="nv-top"><div><b>${r.nv.d ? esc(v5Curto(r.nv.d)) : "Prova inteira"}</b><span>${fe} de ${n} assunto${n > 1 ? "s" : ""} medido${n > 1 ? "s" : ""}</span><button type="button" class="lnk" data-gresult>Parar aqui</button></div><i style="--p:${n ? Math.round(fe / n * 100) : 0}%"></i>${tx}</div>`;
  }
  // ---------- resultado ----------
  function nvResultado(r, x){
    const M = nvConta(r), T = asTabela(); let g = false; const L = r.nv.l.map(([k, v]) => { const o = M.get(k), s = nvSt(o) || (o.n >= 2 ? 2 : 0); if (!readOnly && (o.n && s || r.nv.g[k]) && nvGrava(k, s)) g = true; r.nv.g[k] = s; return {k, v, o, s, a:nvPart(k)[1], d:nvPart(k)[0]}; }).filter(y => y.o.n); if (g) estSalvar();
    const de = s => L.filter(y => y.s === s), F = de(1), C = de(2), K = de(3), I = de(0), som = l => l.reduce((t, y) => t + y.v, 0), falta = nvLista(r.nv.d).length;
    if (!L.length) return `<div class="empty"><strong>Nada medido ainda</strong>${r.qs.some(q => !q.picked) ? "Responda à primeira questão para o teste começar." : "Não há questão nova para medir agora."}</div><div class="row" style="justify-content:center">${r.qs.some(q => !q.picked) ? `<button class="btn primary" type="button" data-nv-volta>Voltar à questão</button>` : ""}<button class="btn" type="button" data-nivel>Escolher outra matéria</button></div>`;
    const rg = y => { const q = y.o.q.find(z => z.picked !== z.gabarito); return q && q.regra ? clip(String(q.regra).replace(/\s+/g, " "), 170) : ""; }, mat = y => r.nv.d ? "" : esc(v5Curto(y.d)) + " · ", li = (y, tx, p) => `<li><i class="as-${NV_ST[y.s] || "novo"}"></i><div><b>${esc(y.a)}</b><small>${mat(y)}cai ${asQ(y.v)} · ${y.o.ok} de ${y.o.n}${tx ? " · " + tx : ""}</small>${p ? `<p>${esc(p)}</p>` : ""}<div class="row"><button type="button" class="btn sm" data-as-k="${esc(y.k)}">Estudar</button><button type="button" class="btn sm" data-as-tr="${esc(y.k)}">10 questões</button></div></div></li>`;
    const duv = y => y.o.p && y.o.ok === y.o.n ? "ainda com erros abertos no Caderno" : y.o.q.some(q => q.picked === q.gabarito && (q.conf === "d" || q.conf === "x")) ? "acertou no chute ou com dica" : "";
    return `<div class="result tr-res nv-res"><div class="nv-v"><h3>${r.nv.d ? "Seu nível em " + esc(v5Curto(r.nv.d)) : "Seu nível na prova"}</h3><div class="nv-b" role="img" aria-label="${K.length} firmes, ${C.length} em curso, ${F.length} fracos">${[[K, 3], [C, 2], [F, 1]].map(([l, s]) => l.length ? `<i class="as-${NV_ST[s]}" style="flex:${l.length}"></i>` : "").join("")}</div><p>${[[K, "firme"], [C, "em curso"], [F, "fraco"]].filter(z => z[0].length).map(([l, n]) => `<b>${l.length}</b> ${n}${n !== "em curso" && l.length > 1 ? "s" : ""}`).join(", ")}, em ${x.done.length} quest${x.done.length > 1 ? "ões" : "ão"}.${F.length + C.length ? ` O que falta firmar vale ${asQ(som(F) + som(C))} na prova.` : ""}</p></div>
      ${x.pendNote}${F.length ? `<h4>Comece por aqui</h4><ol class="nv-l">${F.map(y => li(y, "", rg(y))).join("")}</ol>` : ""}${C.length ? `<h4>Falta firmar</h4><ol class="nv-l">${C.map(y => li(y, duv(y), rg(y))).join("")}</ol>` : ""}
      ${K.length ? `<h4>Firme</h4><p class="nv-k">${K.map(y => esc(y.a)).join("; ")}.</p><p class="hint">Na Sessão, ${K.length > 1 ? "estes assuntos vão" : "este assunto vai"} para o fim da fila. Nas misturadas e no simulado, ${K.length > 1 ? "continuam" : "continua"}.</p>` : ""}
      ${I.length ? `<p class="hint">Com uma questão só, ainda sem conclusão: ${I.map(y => esc(y.a)).join("; ")}.</p>` : ""}
      ${trCalHtml(x.valid)}${x.pendE ? `<div class="row sim-cta"><button class="btn${F.length ? "" : " primary"}" type="button" data-gcor>Corrigir ${x.pendE > 1 ? `os ${x.pendE} erros, um por um` : "o erro"}</button></div>` : x.nErr ? `<div class="sim-ok">✓ ${x.nErr > 1 ? "Os erros já estão" : "O erro já está"} no Caderno: a primeira revisão é amanhã.</div>` : ""}
      ${gabTelHtml(x.done, false)}<div class="row">${r.qs.some(q => !q.picked) ? `<button class="btn" type="button" data-nv-volta>Voltar à questão</button>` : falta ? `<button class="btn" type="button" data-nv-vai="${esc(r.nv.d)}">Medir ${falta > 1 ? `os ${falta} que faltam` : "o que falta"}</button>` : ""}<button class="btn ghost" type="button" data-nivel>${r.nv.d ? "Outra matéria" : "Por matéria"}</button><button class="btn ghost" type="button" data-edital>Edital na mão</button></div></div>`;
  }
  // ---------- entrada: o que já tem medida, matéria por matéria ----------
  const nivelAbre = () => asAbre({tipo:"nivel", manter:false});
  function nvRender(t, b){
    t.textContent = "Teste de nível"; const L = [...asTabela().values()], ed = EDITAL[alvo()] || {}, by = new Map(); L.forEach(o => { if (!by.has(o.d)) by.set(o.d, []); by.get(o.d).push(o); });
    const falta = L.filter(o => !nvMed(o)), nq = l => Math.min(NV_N, Math.ceil(l.length * 1.7)), ds = [...by].sort((x, y) => (ed[y[0]] || 0) - (ed[x[0]] || 0)), seg = l => ["firme", "meio", "fraco", "novo"].map(s => { const n = l.filter(o => (nvMed(o) ? o.st : "novo") === s).length; return n ? `<i class="as-${s}" style="flex:${n}"></i>` : ""; }).join("");
    b.innerHTML = `<div class="nvl"><p class="nv-i">Duas certas com a palavra que decide e o assunto está firme. Um erro e ele entra na lista do que estudar. Com o nível claro, o teste passa adiante.</p>
      ${falta.length ? `<button type="button" class="btn big primary" data-nv-vai="">Medir a prova inteira</button><p class="hint">${falta.length} dos ${L.length} assuntos ainda não têm medida. Até ${nq(falta)} questões, a começar pelo que mais cai.</p><h4>Uma matéria por vez</h4>` : `<p class="nv-ok">Todos os ${L.length} assuntos têm medida.</p><h4>Medir de novo</h4>`}
      ${ds.map(([d, l]) => { const f = l.filter(o => !nvMed(o)); return `<button type="button" class="nv-d" data-nv-vai="${esc(d)}"${f.length ? "" : " data-nv-tudo"} data-disc="${esc(d)}"><b>${esc(d)}</b><span>${f.length ? `faltam ${f.length} de ${l.length} · até ${nq(f)} questões` : `tudo medido · de novo, até ${nq(l)} questões`}</span><em class="nv-b" aria-hidden="true">${seg(l)}</em></button>`; }).join("")}
      <p class="nv-g hint">${[["firme", "firme"], ["meio", "em curso"], ["fraco", "fraco"], ["novo", "sem medida"]].map(([s, n]) => `<span><i class="as-${s}"></i>${n}</span>`).join("")}</p></div>`;
  }
  function nvComeca(d, tudo){
    if (folha) folhaFechar(); if (!nvLista(d, tudo).length){ toast("Tudo já tem medida. Dá para medir de novo por matéria."); nivelAbre(); return; }
    setTab("gerador"); window.scrollTo(0, 0); G.conc = alvo(); G.sel.clear(); renderPicker(); G.rel = "nv"; G.nvD = d || ""; G.nvT = !!tudo; setMode("assunto"); startRun();
  }
  document.addEventListener("click", e => {
    const x = e.target.closest && e.target.closest("[data-nivel],[data-nv-vai],[data-nv-volta]"); if (!x) return; e.preventDefault();
    if (x.dataset.nivel != null) nivelAbre(); else if (x.dataset.nvVolta != null){ if (run){ run.idx = Math.max(0, run.qs.findIndex(q => !q.picked)); renderPlay(); } } else nvComeca(x.dataset.nvVai, x.dataset.nvTudo != null);
  });
  if (window.__SEED) window.__nv = {nvLista, nvConta, nvSt, nvEv, nvIni, nvProx, nvLe, nvFirme, nvMed, nivelAbre, nvComeca, run:() => run, af:() => est.af, fila:T => nucFila(T, new Set()), q:id => FD.questoes.find(x => x.id === id), falta:() => NUC_S.filter(s => s.fo !== false && !nucVisto(s.k) && !nvFirme(s.k)).length};   // só no teste
