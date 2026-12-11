/* Central de Estudos · sincronização na nuvem (Firebase, login Google).
   Espelha o banco local da Central (chaves cad_v108_db_<coleção> do localStorage) em
   Firestore: users/{uid}/docs/{coleção~id} = {c, i, d (JSON), t, del, dev}.
   Documento a documento, vence a gravação mais recente. Sem internet, guarda a fila e envia depois. */
(function(){
  "use strict";
  var P = "cad_v108_db_", MK = "__sync_meta", FK = "__sync_fila", SK = "__sync_since", DK = "__sync_dev";
  var LS = window.localStorage, setOrig = LS.setItem.bind(LS), getOrig = LS.getItem.bind(LS), rmOrig = LS.removeItem.bind(LS);
  function lj(k, d){ try { var v = getOrig(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
  var meta = lj(MK, {}), fila = lj(FK, {}), dev = getOrig(DK);
  if (!dev){ dev = Math.random().toString(36).slice(2, 10); setOrig(DK, dev); }
  var primeira = !getOrig(SK), puxou = false, ativo = false;
  var cache = {};   // coleção -> {id: json}
  function colDe(k){ return k && k.indexOf(P) === 0 ? k.slice(P.length) : null; }
  function lerCol(c){ var o = lj(P + c, {}); var m = {}; for (var id in o) m[id] = JSON.stringify(o[id]); return m; }
  for (var i = 0; i < LS.length; i++){ var c0 = colDe(LS.key(i)); if (c0) cache[c0] = lerCol(c0); }
  function salvarMeta(){ setOrig(MK, JSON.stringify(meta)); setOrig(FK, JSON.stringify(fila)); }
  function marcar(c, id){ var k = c + "~" + id; meta[k] = {t: (primeira && !puxou) ? 1 : Date.now()}; fila[k] = 1; }

  // Toda gravação da Central no banco local passa por aqui: descobre os documentos que mudaram.
  LS.setItem = function(k, v){
    setOrig(k, v);
    var c = colDe(k); if (!c) return;
    var ant = cache[c] || {}, nov = lerCol(c), mud = 0;
    for (var id in nov) if (nov[id] !== ant[id]){ marcar(c, id); mud++; }
    for (var id2 in ant) if (!(id2 in nov)){ marcar(c, id2); mud++; }
    cache[c] = nov;
    if (mud){ salvarMeta(); agendar(); }
  };

  var cfg = window.CENTRAL_FIREBASE || null, fb = null, user = null, tEnvio = null;
  function status(txt){ var el = document.getElementById("sync-st"); if (el) el.textContent = txt; var b = document.getElementById("sync-pill"); if (b) b.dataset.on = user ? "1" : "0"; }
  function avisar(m){ try { if (typeof toast === "function") toast(m); } catch(e){} }
  function agendar(){ if (!user) return; clearTimeout(tEnvio); tEnvio = setTimeout(enviar, 2500); }

  async function carregar(){
    if (fb) return fb;
    var V = "https://www.gstatic.com/firebasejs/12.6.0/";
    var app = await import(V + "firebase-app.js"), au = await import(V + "firebase-auth.js"), fs = await import(V + "firebase-firestore.js");
    var a = app.initializeApp(cfg);
    fb = {au: au, fs: fs, auth: au.getAuth(a), db: fs.getFirestore(a)};
    return fb;
  }
  function ref(k){ return fb.fs.doc(fb.db, "users", user.uid, "docs", encodeURIComponent(k)); }

  async function enviar(){
    if (!user || !puxou || !navigator.onLine) return;
    var ks = Object.keys(fila); if (!ks.length) return;
    try {
      for (var s = 0; s < ks.length; s += 400){
        var lote = fb.fs.writeBatch(fb.db), parte = ks.slice(s, s + 400);
        parte.forEach(function(k){
          var j = k.indexOf("~"), c = k.slice(0, j), id = k.slice(j + 1), col = lj(P + c, {}), m = meta[k] || {t: Date.now()};
          var d = col[id] === undefined ? null : JSON.stringify(col[id]);
          if (d && d.length > 900000){ console.warn("[sync] documento grande demais, fica só neste aparelho:", k); return; }
          lote.set(ref(k), {c: c, i: id, d: d, del: d === null, t: m.t || Date.now(), dev: dev});
        });
        await lote.commit();
        parte.forEach(function(k){ delete fila[k]; });
        salvarMeta();
      }
      status("Sincronizado " + new Date().toLocaleTimeString("pt-BR", {hour: "2-digit", minute: "2-digit"}));
    } catch(e){ console.warn("[sync] envio", e); status("Envio pendente (" + Object.keys(fila).length + ")"); }
  }

  function aplicar(docs){
    var mudou = {}, maxT = +(getOrig(SK) || 0);
    docs.forEach(function(r){
      var k = r.c + "~" + r.i, m = meta[k];
      if (r.t > maxT) maxT = r.t;
      if (r.dev === dev || (m && m.t >= r.t)) return;
      var col = lj(P + r.c, {});
      if (r.del || r.d === null) delete col[r.i]; else col[r.i] = JSON.parse(r.d);
      setOrig(P + r.c, JSON.stringify(col));
      cache[r.c] = lerCol(r.c); meta[k] = {t: r.t}; delete fila[k]; mudou[r.c] = 1;
    });
    salvarMeta(); setOrig(SK, String(maxT));
    var cs = Object.keys(mudou);
    if (cs.length && typeof window.__cadNotify === "function") cs.forEach(function(c){ try { window.__cadNotify(c); } catch(e){} });
    return cs.length;
  }

  var pararOuvir = null;
  async function ouvir(){
    var since = +(getOrig(SK) || 0);
    var q = fb.fs.query(fb.fs.collection(fb.db, "users", user.uid, "docs"), fb.fs.where("t", ">", since));
    // 1ª leitura completa (só o que mudou desde a última vez), depois tempo real
    var snap = await fb.fs.getDocs(q);
    var n = aplicar(snap.docs.map(function(d){ return d.data(); }));
    puxou = true; primeira = false;
    if (n) avisar("☁️ Progresso da nuvem trazido para este aparelho.");
    enviar();
    var desde = +(getOrig(SK) || 0);
    pararOuvir = fb.fs.onSnapshot(fb.fs.query(fb.fs.collection(fb.db, "users", user.uid, "docs"), fb.fs.where("t", ">", desde)), function(s){
      var ch = s.docChanges().map(function(x){ return x.doc.data(); });
      if (ch.length && aplicar(ch)) status("Atualizado pela nuvem " + new Date().toLocaleTimeString("pt-BR", {hour: "2-digit", minute: "2-digit"}));
    }, function(e){ console.warn("[sync] ouvir", e); });
    status("Sincronizado");
  }

  async function iniciar(){
    if (!cfg || !cfg.apiKey){ status("Sem configuração do Firebase"); return; }
    if (ativo) return; ativo = true;
    try {
      await carregar();
      fb.au.onAuthStateChanged(fb.auth, function(u){
        user = u || null;
        if (pararOuvir){ pararOuvir(); pararOuvir = null; }
        if (!user){ status("Desconectado"); return; }
        status("Conectando como " + (user.email || "") + "…");
        // novo dono neste aparelho: tudo o que há aqui vai para a conta (a nuvem vence onde for mais nova)
        if (getOrig("__sync_uid") !== user.uid){
          setOrig("__sync_uid", user.uid); rmOrig(SK); primeira = true; puxou = false;
          for (var c in cache) for (var id in cache[c]){ var k = c + "~" + id; if (!meta[k]) meta[k] = {t: 1}; fila[k] = 1; }
          salvarMeta();
        }
        ouvir().catch(function(e){ console.warn("[sync] leitura", e); status("Erro ao ler a nuvem: " + (e.code || e.message)); });
      });
      if (fb.au.getRedirectResult) fb.au.getRedirectResult(fb.auth).catch(function(){});
    } catch(e){ ativo = false; console.warn("[sync] firebase", e); status(navigator.onLine ? "Erro ao carregar o Firebase" : "Sem internet: sincroniza quando voltar"); }
  }
  async function entrar(){
    await iniciar(); if (!fb) return;
    var pv = new fb.au.GoogleAuthProvider();
    try { await fb.au.signInWithPopup(fb.auth, pv); }
    catch(e){ if (/popup/.test(e.code || "")) await fb.au.signInWithRedirect(fb.auth, pv); else { status("Login falhou: " + (e.code || e.message)); } }
  }
  async function sair(){ if (fb) await fb.au.signOut(fb.auth); }

  function painel(){
    var sh = document.getElementById("sync-sheet");
    if (!sh){
      sh = document.createElement("div"); sh.id = "sync-sheet";
      sh.innerHTML = '<div class="sync-box"><b>☁️ Sincronização</b><p id="sync-st">…</p>' +
        '<p class="sync-h">Entre com a mesma conta Google no celular e no PC: o progresso passa de um para o outro sozinho. Sem internet, tudo continua funcionando e sincroniza quando a conexão voltar.</p>' +
        '<div class="sync-r"><button type="button" id="sync-in">Entrar com Google</button><button type="button" id="sync-now">Sincronizar agora</button><button type="button" id="sync-out">Sair</button><button type="button" id="sync-x">Fechar</button></div></div>';
      document.body.appendChild(sh);
      sh.addEventListener("click", function(e){
        var id = e.target.id;
        if (id === "sync-x" || e.target === sh) sh.hidden = true;
        else if (id === "sync-in") entrar();
        else if (id === "sync-out") sair();
        else if (id === "sync-now"){ if (user){ enviar(); status("Enviando…"); } else entrar(); }
      });
    }
    sh.hidden = false;
    document.getElementById("sync-in").hidden = !!user; document.getElementById("sync-out").hidden = !user;
    status(user ? ("Conectado: " + (user.email || "")) + (Object.keys(fila).length ? " · " + Object.keys(fila).length + " para enviar" : "") : (cfg && cfg.apiKey ? "Desconectado" : "Sem configuração do Firebase"));
  }

  document.addEventListener("DOMContentLoaded", function(){
    var st = document.createElement("style");
    st.textContent = '#sync-pill{position:fixed;top:calc(env(safe-area-inset-top,0px) + 6px);right:6px;z-index:9998;border:1px solid #24262c;background:#111216;color:#f4f1ea;border-radius:99px;padding:3px 8px;font:12px sans-serif;opacity:.85}#sync-pill[data-on="1"]{border-color:#3ccf72}#sync-sheet{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}#sync-sheet[hidden]{display:none}.sync-box{background:#111216;color:#f4f1ea;border:1px solid #24262c;border-radius:14px;padding:16px;max-width:420px;width:100%;font:14px sans-serif}.sync-h{color:#a19c90;font-size:13px}.sync-r{display:flex;flex-wrap:wrap;gap:8px}.sync-r button{background:#17191e;color:#f4f1ea;border:1px solid #24262c;border-radius:10px;padding:8px 12px;font:600 13px sans-serif}#sync-in{background:#ffc21a!important;color:#0a0a0b!important}.sync-r button[hidden]{display:none}';
    document.head.appendChild(st);
    var b = document.createElement("button"); b.type = "button"; b.id = "sync-pill"; b.textContent = "☁️"; b.title = "Sincronização"; b.dataset.on = "0";
    b.addEventListener("click", painel); document.body.appendChild(b);
    var bk = document.getElementById("btn-backup");
    if (bk){ var l = document.createElement("button"); l.type = "button"; l.className = "lnk"; l.textContent = "☁️ Sincronizar"; l.addEventListener("click", painel); bk.after(document.createTextNode(" · "), l); }
    if (getOrig("__sync_uid")) iniciar();   // já entrou antes: reconecta sozinho
  });
  addEventListener("online", function(){ if (user) enviar(); else if (getOrig("__sync_uid")) iniciar(); });
  window.centralSync = {painel: painel, enviar: enviar, entrar: entrar};
})();
