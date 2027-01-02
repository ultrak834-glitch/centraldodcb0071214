  // ---------- 31/12/2026 (v705): régua do corte, previsão antes da nota e quanto ele lembra ----------
  // As plataformas grandes mostram "chance de passar" sem dizer de onde vem. Aqui a conta é aberta: projeção de hoje, erro padrão dela e o último corte publicado (provas.json, meta.corte).
  // A nota do dia oscila: cada questão é um sorteio com a chance da matéria, e a própria porcentagem da matéria é incerta quando há poucas questões feitas.
  function corteDados(){
    const o = v5MapaDados(), m = metaDe(alvo()), c = m && m.corte; if (!o || !c) return null; const corte = Math.round(c.v / c.max * o.tot), min = c.min ? Math.ceil(c.min / c.max * o.tot) : 0;
    const vr = o.c.reduce((s, x) => { const p = Math.min(.97, Math.max(.05, x.pct)); return s + x.q * p * (1 - p) + x.q * x.q * p * (1 - p) / (x.n + 10); }, 0), dp = Math.sqrt(vr);
    return {est:o.est, tot:o.tot, meta:o.meta, corte, c, min, dp, de:Math.max(0, Math.round(o.est - 1.28 * dp)), ate:Math.min(o.tot, Math.round(o.est + 1.28 * dp)), chance:(media => corteP((corte - .5 - media) / dp))};
  }
  // ---------- 02/01/2027 (v729): uma meta de cada vez ----------
  // 50 (corte), 75% e 60 apareciam em telas diferentes. Agora é uma escada: Direito fora da zona de corte, o corte, a nota com que 9 de 10 provas passam e a meta.
  function dgLista(){
    let d = null, x = null; try { d = corteDados(); x = dirInfo(); } catch(_){} if (!d || !x) return []; const sobe = d.corte + Math.ceil(1.28 * d.dp);
    return [{n:"Direito", v:x.alvo, h:x.i, t:`mínimo é ${x.min}`}, {n:"Total", v:d.corte, h:d.est, t:`corte de ${d.c.ano}`}, sobe < d.meta ? {n:"Total", v:sobe, h:d.est, t:"passa em 9 de 10 provas"} : null, d.meta > d.corte ? {n:"Total", v:d.meta, h:d.est, t:"topo da lista"} : null].filter(Boolean);
  }
  const dgAgora = () => dgLista().find(x => x.h < x.v) || null;
  const dgHtml = () => { const l = dgLista(), a = l.findIndex(x => x.h < x.v); return l.length ? `<ol class="dgr" aria-label="Metas em degraus">${l.map((x, i) => `<li class="${x.h >= x.v ? "ok" : i === a ? "ag" : ""}"><b>${x.n} ${x.v}</b>${x.h >= x.v ? "alcançado" : i === a ? `hoje ${x.h}` : x.t}</li>`).join("")}</ol>` : ""; };
  const corteP = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? p : 1 - p; };   // chance de ficar acima de z
  const corteDez = p => p < .03 ? "quase nenhuma" : p < .08 ? "menos de 1" : p > .97 ? "quase todas" : `${Math.round(p * 10)}`;
  function corteHtml(){
    let d = null; try { d = corteDados(); } catch(_){} if (!d) return ""; const x = v => (v / d.tot * 100).toFixed(2) + "%", dez = corteDez(d.chance(d.est));
    const mk = (v, t, c) => `<i class="crt-m ${c || ""}" style="left:${x(v)}"><b>${v}</b><small>${t}</small></i>`, sobe = d.corte + Math.ceil(1.28 * d.dp);
    return `<div class="crt"><div class="crt-r" role="img" aria-label="Hoje ${d.est} de ${d.tot}. Mínimo ${d.min}, corte de ${d.c.ano} ${d.corte}, meta ${d.meta}."><i class="crt-h" style="left:${x(d.est)}"><b>${d.est}</b><small>hoje</small></i><div class="crt-t"><i style="width:${x(d.est)}"></i><em style="left:${x(d.de)};width:${x(d.ate - d.de)}"></em></div>${d.min && d.corte - d.min > 7 ? mk(d.min, "mínimo") : ""}${mk(d.corte, "corte", "c")}${d.meta && d.meta - d.corte > 5 ? mk(d.meta, "meta") : ""}</div>
      <p>O corte de ${d.c.ano} em ${esc(d.c.nome)} foi ${String(d.c.v).replace(".", ",")}, o mesmo que <b>${d.corte} de ${d.tot}</b>. De cada 10 provas feitas como hoje, <b>${dez}</b> ${/^\d+$/.test(dez) && dez !== "1" ? "passariam" : "passaria"} desse corte${d.est < sobe ? `; com média de ${Math.min(d.tot, sobe)}, ${corteDez(d.chance(Math.min(d.tot, sobe)))} passariam` : ""}.</p>
      <p class="hint">A faixa clara é onde a nota cairia em 8 de cada 10 provas: entre ${d.de} e ${d.ate}. O corte muda a cada concurso. <a href="${esc(d.c.url)}" target="_blank" rel="noopener">Cortes de ${d.c.ano}</a></p></div>`;
  }
  // ---------- quanto ele lembra: 1ª revisão de cada erro, pelo número de dias desde que entrou ----------
  const LEMBRA = [[1, 1, "no dia seguinte"], [2, 3, "2 a 3 dias"], [4, 10, "4 a 10 dias"], [11, 30, "11 a 30 dias"], [31, 999, "mais de 30 dias"]];
  function lembraDados(){
    const b = LEMBRA.map(() => [0, 0]); let n = 0; items.forEach(i => { const h = (i.historico || [])[0]; if (i.exemplo || !h || !h.data || typeof h.acertou !== "boolean" || !i.criado_em) return; const d = nucDias(String(i.criado_em).slice(0, 10), h.data), k = LEMBRA.findIndex(x => d >= x[0] && d <= x[1]); if (k < 0) return; n++; b[k][1]++; if (h.acertou) b[k][0]++; });
    const l = b.map(([ok, t], k) => ({t:LEMBRA[k][2], ok, n:t, p:t ? ok / t : 0})).filter(x => x.n >= 12); return n >= 60 && l.length >= 3 ? {n, l, sem:items.filter(i => !i.exemplo && !i.dominada && !errArq(i) && !(i.historico || []).length).length} : null;
  }
  function lembraHtml(){
    let d = null; try { d = lembraDados(); } catch(_){} if (!d) return ""; const a = d.l[0], z = d.l[d.l.length - 1];
    return `<div class="lbr"><div class="lbr-h"><b>Quanto você lembra de um erro</b><span>${d.n} primeiras revisões</span></div><ol>${d.l.map(x => `<li><span>${x.t}</span><i><em style="width:${Math.round(x.p * 100)}%"></em></i><b>${Math.round(x.p * 100)}%</b></li>`).join("")}</ol><p class="hint">${a.p - z.p >= .08 ? `Revisto ${a.t}, você acerta ${Math.round(a.p * 10)} de cada 10; depois de ${z.t.replace(/^mais de /, "mais de ")}, ${Math.round(z.p * 10)}. ` : ""}${d.sem ? `Há ${d.sem} ${d.sem > 1 ? "erros que você ainda não reviu" : "erro que você ainda não reviu"}: os mais novos vêm primeiro na revisão.` : "Todos os seus erros já tiveram a primeira revisão."}</p></div>`;
  }
  // ---------- previsão antes da nota: no fim do simulado, quantas ele acha que acertou (calibração) ----------
  // Guarda em est.af["pv.<instante>"] = [9, data, previu, fez, questões]; passo 9 nunca vence em agenda nenhuma.
  const pvLista = () => Object.entries((est && est.af) || {}).filter(([k]) => k.startsWith("pv.")).sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]);
  const fsPv0 = finishSim; finishSim = function(){ const r = run, era = r && r.finished; if (r && !era && r.cfg.mode === "sim" && lsGet("cad-preve") !== "0" && r.qs.filter(q => q.picked).length >= 10) r.pvPede = true; return fsPv0.apply(this, arguments); };
  const pvOn = r => !!(r && r.finished && r.pvPede && r.pv === undefined && r.cfg.mode === "sim"), pvVal = r => { const v = r.qs.filter(q => !anulada(q)); return {n:v.length, ok:v.filter(q => q.picked && q.picked === q.gabarito).length}; };
  const rpPv0 = renderPlay0; renderPlay0 = function(){
    const o = rpPv0.apply(this, arguments), r = run, gp = $("gen-play"), on = pvOn(r) && G.mode !== "red" && !(typeof altAtivo === "function" && altAtivo()); if (gp) gp.classList.toggle("pv-on", on); const fim = document.querySelector("#g-play>.result"); if (!fim || !r || r.cfg.mode !== "sim") return o;
    if (on){ const n = pvVal(r).n; fim.innerHTML = `<div class="pv"><label for="pv-n">Antes da nota: quantas você acha que acertou?</label><output id="pv-o" for="pv-n">? <small>de ${n}</small></output><input type="range" id="pv-n" min="0" max="${n}" value="${Math.round(n / 2)}" step="1"><div class="row"><button type="button" class="btn primary" data-pv="ver" disabled>Ver a nota</button><button type="button" class="btn ghost" data-pv="pula">Pular</button></div></div>`; return o; }
    if (r.pv >= 0 && !fim.querySelector(".pv-r")){ const v = pvVal(r), d = r.pv - v.ok, l = pvLista().slice(-6), md = l.length >= 3 ? l.reduce((s, x) => s + (x[2] - x[3]) / x[4], 0) / l.length * v.n : null, at = fim.querySelector(".sim-ver");
      if (at) at.insertAdjacentHTML("afterend", `<p class="pv-r"><b>Você previu ${r.pv} e fez ${v.ok}.</b> ${Math.abs(d) <= Math.max(1, v.n * .05) ? "Previsão no alvo: você sabe o que sabe." : d > 0 ? "Parte do que parecia certo estava errado. Na correção, diga por que marcou cada uma." : "Você sabe mais do que acha."}${md != null && Math.abs(md) >= 1 ? ` Nas últimas ${l.length} vezes, previu em média ${Math.round(Math.abs(md))} a ${md > 0 ? "mais" : "menos"}.` : ""}</p>`); }
    return o; };
  document.addEventListener("input", e => { if (e.target.id !== "pv-n") return; $("pv-o").firstChild.nodeValue = e.target.value + " "; const b = document.querySelector('[data-pv="ver"]'); if (b) b.disabled = false; });
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-pv]"); if (!b || !pvOn(run)) return; const r = run, v = pvVal(r); r.pv = b.dataset.pv === "ver" ? +$("pv-n").value : -1; if (r.pv >= 0 && estLoaded && !readOnly){ (est.af ||= {})["pv." + Date.now().toString(36)] = [9, today(), r.pv, v.ok, v.n]; estSalvar(); } renderPlay(); $("gen-play").scrollIntoView({block:"start"}); });
  if (window.__SEED) window.__crt = {corteDados, corteHtml, corteP, lembraDados, lembraHtml, pvLista, pvOn:() => pvOn(run), r:() => run, fim:() => finishSim(), est:() => est};   // só no teste
