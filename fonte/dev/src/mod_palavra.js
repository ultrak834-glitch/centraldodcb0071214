  // ---------- 02/01/2027 (v729): a palavra que decide, no lugar do botão de certeza ----------
  // De 185 marcas de certeza, 184 foram "certeza", com 53% de acerto: o botão não separava nada. Agora, depois de escolher a alternativa, ele toca
  // na palavra que decide a questão (no comando ou na alternativa) e a correção compara com a regra. conf: "p" palavra, "z" nenhuma sozinha decide,
  // "n" questão de conta (só conferir), "x" chute. "c" e "d" só existem nos registros antigos (Raio-X) e nas questões com dica.
  const plFirme = o => !!o && (o.conf === "c" || o.conf === "n" || o.conf === "p" && !!(o.pal && o.pal.ok));
  const plReg = c => ({c:"alta", d:"media", x:"chute"})[c];   // o que vai para o campo "certeza" do banco
  const plTrecho = e => { const p = String(e || "").split(/\n+/).map(x => x.trim()).filter(Boolean); let s = p.pop() || ""; while (p.length && s.length < 90) s = p.pop() + " " + s; if (s.length <= 360) return s; const f = s.split(/(?<=[.;:!?])\s+/); s = f.pop() || ""; while (f.length && s.length + f[f.length - 1].length < 340) s = f.pop() + " " + s; return s.length > 420 ? "… " + s.slice(-400).replace(/^\S*\s/, "") : s; };
  const PL_FRACA = /^(nao|sem|nem|uma?|mesm[oa]s?|ainda|antes|depois|podem?|devem?)$/;
  const plToca = (s, at) => { let u = 0, h = ""; exTermos(s).forEach(t => { if (/^uma?$/i.test(t.w)) return; h += esc(s.slice(u, t.i)) + `<button type="button" class="pld-w" ${at}="p" data-c="p" data-w="${esc(t.w)}">${esc(t.w)}</button>`; u = t.i + t.w.length; }); return h + esc(s.slice(u)); };
  // at = atributo do toque em cada tela: data-rconf (revisão), data-gconf (treino), data-tq (teste da ficha)
  function plHtml(at, l, q, disc, cls){
    const A = at === "data-tq" ? c => `data-tq="conf" data-c="${c}"` : c => `${at}="${c}"`, tq = at === "data-tq";
    if (mtDisc(disc)) return `<div class="g-conf g-acts ${cls || ""}" role="group" aria-label="Conferir"><span class="gc-t">Você marcou a <b>${esc(l)}</b>.</span><div class="gc-b pld-b"><button class="btn primary" type="button" ${A("n")}>Conferir</button><button class="btn" type="button" ${A("x")}>Foi chute</button></div></div>`;
    const fx = s => tq ? plToca(s, "data-tq").replace(/data-tq="p"/g, 'data-tq="conf"') : plToca(s, at), tx = plTrecho(q.enunciado), al = String((q.alternativas || {})[l] || "");
    return `<div class="g-conf g-acts pld ${cls || ""}" role="group" aria-label="Palavra que decide"><span class="gc-t">Toque na palavra que decide a questão.</span><div class="pld-t">${tx ? `<p>${fx(tx)}</p>` : ""}<p class="pld-a"><b>${esc(l)}</b> ${fx(al)}</p></div><div class="gc-b pld-b"><button class="btn" type="button" ${A("z")}>Nenhuma sozinha</button><button class="btn" type="button" ${A("x")}>Foi chute</button></div></div>`;
  }
  // compara com a regra, o gatilho e o motivo da certa. ok = a palavra está lá; f = a regra a trata como decisiva (número, salvo, vedado, maiúscula)
  function plVe(w, q){
    const k = (exTermos(w)[0] || {}).k, T = exTermos([q.gatilho, q.regra, (q.comentarios || {})[q.gabarito]].filter(Boolean).join(". ")); if (!k || !T.length) return {t:w, ok:null};
    const m = T.filter(t => t.k === k), vis = new Set([k]), d = [], Q = new Set(exTermos([q.enunciado, ...Object.values(q.alternativas || {})].join(" ")).map(t => t.k)), nq = t => Q.has(t.k) ? 1 : 0;
    [...T].sort((a, b) => nq(b) - nq(a) || b.p - a.p).forEach(t => { if (t.p >= 2 && !PL_FRACA.test(normTxt(t.w)) && !vis.has(t.k) && d.length < 3){ vis.add(t.k); d.push(t.w); } });
    return {t:w, ok:m.length > 0, f:m.some(t => t.p >= 2), d};
  }
  const plNegr = l => l.map(x => `<b>${esc(x)}</b>`).join(", ");
  function plMsg(o, certo){
    if (!o || !o.conf) return ""; const p = o.pal;
    if (o.conf === "p" && p && p.ok !== null && p.ok !== undefined) return p.ok ? p.f ? `<b>${esc(p.t)}</b> está na regra: é desse tipo de palavra que sai a resposta.` : `<b>${esc(p.t)}</b> está na regra.${p.d && p.d.length ? ` Repare também em ${plNegr(p.d)}.` : ""}` : `<b>${esc(p.t)}</b> não está na regra.${p.d && p.d.length ? ` Ela se decide em ${plNegr(p.d)}.` : " Ache na regra a que faltou."}`;
    if (o.conf === "x") return certo ? "<b>Acertou no chute:</b> não conta como sabida." : "Errou no chute: a regra abaixo é o que faltava.";
    return "";
  }
  // ---------- Raio-X dos erros: a palavra que decide ----------
  function plDados(){ const g = {s:[0, 0], n:[0, 0]}, add = (p, ok) => { if (!p || typeof p.ok !== "boolean") return; const a = g[p.ok ? "s" : "n"]; a[0]++; if (ok) a[1]++; }; treinos.forEach(t => { if (t.marcada && t.gabarito) add(t.palavra, t.acertou); }); items.forEach(i => (i.historico || []).forEach(h => add(h.palavra, h.acertou))); return g; }
  function plRaio(){
    const g = plDados(), n = g.s[0] + g.n[0]; if (!n) return `<p class="hint">Depois de escolher a alternativa, toque na palavra que decide a questão. Aqui aparece quantas vezes ela estava na regra e quanto você acerta em cada caso.</p>`;
    const L = (k, t) => { const a = g[k], p = a[0] ? Math.round(a[1] / a[0] * 100) : 0; return `<div class="rc-r ${k === "s" ? "alta" : "chute"}"><span class="rc-n">${t}</span><span class="rc-v">${a[0] ? `<b>${p}%</b> <small>${a[1]} de ${a[0]}</small>` : "<small>sem respostas</small>"}</span><span class="rc-t"><i style="width:${p}%"></i></span></div>`; };
    return `<p class="rc-ver ${g.s[0] / n >= .6 ? "ok" : "mei"}">Você achou a palavra da regra em ${g.s[0]} de ${n}.</p><div class="rc-g">${L("s", "Palavra da regra")}${L("n", "Outra palavra")}</div><p class="hint rc-leg">Acerto em cada caso.</p>`;
  }
  if (window.__SEED) window.__pal = {plHtml, plVe, plTrecho, plMsg, plDados, r:() => reviewing, run:() => run};
