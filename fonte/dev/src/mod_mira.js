  // ---------- 25/12/2026 (v444): a questão pronta do Treino mira os erros ----------
  // Antes, a questão do banco saía por sorteio entre todas as do assunto. Agora, em até metade do treino, sai a da regra de um erro ainda aberto
  // no Caderno (uma por regra); no resto, a do artigo ou da regra que ele respondeu menos vezes. Simulado e ensaio continuam por sorteio: ali a nota
  // precisa medir a prova, e não os pontos fracos.
  let miMemo = null, miCob = null;
  function miraMapa(){   // id da questão -> [chave da regra, nome]
    const v = `${today()}|${items.length}|${items.filter(i => i.dominada).length}|${Object.keys(est.qa || {}).length}`; if (miMemo && miMemo.v === v && miMemo.fd === FD) return miMemo.m;
    const m = new Map(); try { rgLista().forEach(o => o.qs.forEach(q => { const r = est.qa && est.qa[q.id]; if (!m.has(q.id) && !(r && r[0] === q.gab)) m.set(q.id, [o.k, o.nome]); })); } catch(_){}
    if (m.size) miMemo = {v, fd:FD, m}; return m;   // vazio não fica guardado: pode ser só a página ainda carregando
  }
  const miChave = q => q.k ? "k:" + q.k : (() => { const n = artsDaQ(q)[0]; return n ? `${q.fi}#${n}` : `${q.fi}|${q.as || ""}`; })();
  // v715: a unidade é o inciso ou o parágrafo. Primeiro o artigo que nunca teve resposta; depois o ponto menos respondido, sem repetir o artigo no mesmo
  // treino enquanto houver outro. Regra sem artigo (Português, RLM) continua valendo pela chave da regra
  const miPonto = q => "@" + miChave(q) + (q.k ? "" : "|" + izPonto(q));
  const miCusto = (q, C, aqui) => { const k = miChave(q), d = miPonto(q), a = aqui.get(k) || 0; return (C.get(k) || a ? 1 : 0) + a + 2 * (C.get(d) || 0) + 6 * (aqui.get(d) || 0); };
  function miraFeitas(){   // quantas respostas cada artigo ou regra já teve
    const n = Object.keys(est.qa || {}).length; if (miCob && miCob.n === n && miCob.fd === FD) return miCob.c;
    const c = new Map(); FD.questoes.forEach(q => { if (est.qa && est.qa[q.id]) [miChave(q), miPonto(q)].forEach(k => c.set(k, (c.get(k) || 0) + 1)); }); miCob = {n, fd:FD, c}; return c;
  }
  const miVale = r => !r.cfg.ens && r.cfg.rel !== "nv" && (r.cfg.mode !== "sim" || r.cfg.rel === "ms");
  const miraJa = r => new Set((r.qs || []).map(q => q && q.mira && q.mira[0]).filter(Boolean));   // regras de erro que já saíram neste treino
  function miraTirar(r, slot){   // no Treino certeiro, o assunto da vaga foi sorteado: vale a regra errada da disciplina
    if (!miVale(r) || miraJa(r).size * 2 > (r.qs || []).length || !FD || !miraMapa().size) return null;
    r.soMira = true; try { return r.cfg.rel === "ms" ? bancoTirar(r, Object.assign({}, slot, {assunto:"", inc:true}), true) : bancoTirar(r, slot, true, !!(slot.assunto && !slot.inc)); } finally { r.soMira = false; }
  }
  function bancoEscolhe(lista, r){
    const sorteia = l => l[Math.floor(Math.random() * l.length)];
    if (r.cfg.rel === "nv"){ const ja = new Set((r.qs || []).map(q => q.banco && FD.questoes.find(x => x.id === q.banco)).filter(Boolean).map(miChave)), nova = lista.filter(q => !ja.has(miChave(q))); return sorteia(nova.length ? nova : lista); }   // v719: o teste de nível sorteia, só não repete o artigo ou a regra
    if (lista.length < 2 || !(miVale(r) || r.cfg.mix)) return sorteia(lista);   // v714: as misturadas pegam o artigo menos respondido, sem mirar o erro (a revisão do dia já faz isso)
    const qs = r.qs || [], M = miVale(r) ? miraMapa() : new Map(), ja = miraJa(r), alvo = lista.filter(q => M.has(q.id) && !ja.has(M.get(q.id)[0]));
    if (alvo.length && ja.size * 2 <= qs.length) return sorteia(alvo);
    const C = miraFeitas(), aqui = new Map(); qs.forEach(q => { const b = q.banco && FD.questoes.find(x => x.id === q.banco); if (b) [miChave(b), miPonto(b)].forEach(k => aqui.set(k, (aqui.get(k) || 0) + 1)); });
    const n = q => miCusto(q, C, aqui), min = Math.min(...lista.map(n)); return sorteia(lista.filter(q => n(q) === min));
  }
  // depois da resposta: diz que a questão era de uma regra do Caderno
  function miraAviso(q, ok){ return q.mira ? `<div class="hint mira">🎯 Regra de um erro seu do Caderno: <b>${esc(q.mira[1])}</b>. ${ok ? "Desta vez você acertou." : "Ela ainda derruba: leia a regra abaixo."}</div>` : ""; }
  if (window.__SEED) window.__mi = {miraMapa, bancoEscolhe, miChave, miPonto, miCusto, miraFeitas};   // só no teste
