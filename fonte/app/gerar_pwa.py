#!/usr/bin/env python3
"""Gera o app instalável (PWA) da Central a partir do HTML único offline.
Uso: python3 gerar_pwa.py <Central_unico.html> <pasta_saida>
Saída: index.html, manifest.webmanifest, sw.js, sync.js, sync-config.js, icones/, .nojekyll -> subir a pasta inteira no GitHub Pages.
sync.js (ao lado deste script) liga a sincronização Firebase; sync-config.js só é criado se ainda não existir na saída."""
import sys, os, hashlib, json
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(out, "icones"), exist_ok=True)
html = open(src, encoding="utf-8").read()
_aqui = os.path.dirname(os.path.abspath(__file__))
_cf = os.path.join(out, "sync-config.js")

BG, AC = "#101116", "#2f45f5"   # Central 5
head = ('<link rel="manifest" href="manifest.webmanifest">'
        f'<meta name="theme-color" content="{BG}">'
        '<meta name="mobile-web-app-capable" content="yes">'
        '<meta name="apple-mobile-web-app-capable" content="yes">'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
        '<meta name="apple-mobile-web-app-title" content="Central">'
        '<script src="sync-config.js"></script><script src="sync.js"></script>'
        '<link rel="icon" href="icones/192.png"><link rel="apple-touch-icon" href="icones/180.png">'
        '<script>if("serviceWorker"in navigator)addEventListener("load",function(){navigator.serviceWorker.register("sw.js")});'
        # pede ao navegador para não apagar o localStorage em falta de espaço
        'if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();</script>')
i = html.find("<meta charset=utf8>")
assert i >= 0, "HTML inesperado"
i += len("<meta charset=utf8>")
html = html[:i] + head + html[i:]
# ganchos da sincronização no banco local (IndexedDB) do montarAmbienteLocal: avisa cada gravação e deixa aplicar o que vem da nuvem
G1 = "    const gravar = (name, id, data) => {\n"
G2 = "    const localDb = {"
assert html.count(G1) == 1 and html.count(G2) == 1, "montarAmbienteLocal mudou: ajuste os ganchos"
html = html.replace(G1, G1 + "      if (window.__syncHook && !window.__syncAplicando) try { window.__syncHook(name, id); } catch(_){}\n", 1)
html = html.replace(G2, "    window.__cadLocal = {pronto, mem, aplicar(n, i, d){ window.__syncAplicando = 1; try { gravar(n, i, d); } finally { window.__syncAplicando = 0; } }};\n" + G2, 1)
import re
html = re.sub(r"<title>[^<]*</title>", "<title>Central de Estudos</title>", html, count=1)
open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(html)
ver = hashlib.sha256(html.encode() + open(os.path.join(_aqui, "sync.js"), "rb").read()
                     + (open(_cf, "rb").read() if os.path.exists(_cf) else b"")).hexdigest()[:12]

json.dump({
  "name": "Central de Estudos", "short_name": "Central", "id": "./", "start_url": "./", "scope": "./",
  "display": "standalone", "orientation": "any", "background_color": BG, "theme_color": BG, "lang": "pt-BR",
  "icons": [{"src": "icones/192.png", "sizes": "192x192", "type": "image/png"},
            {"src": "icones/512.png", "sizes": "512x512", "type": "image/png"},
            {"src": "icones/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
  # segurar o ícone do app abre direto na tarefa (mod_zz5.js, v5Vai)
  "shortcuts": [{"name": n, "url": "./#ir-" + k, "icons": [{"src": "icones/192.png", "sizes": "192x192", "type": "image/png"}]}
                for n, k in [("Revisão do Caderno", "revisao"), ("Treino certeiro", "certeiro"), ("Duelo", "duelo"), ("Lei em lacunas", "lacunas")]]
}, open(os.path.join(out, "manifest.webmanifest"), "w"), ensure_ascii=False, indent=1)

# Service worker: abre do cache na hora (funciona sem internet) e, com internet, baixa a versão nova em segundo plano.
sw = f"""const C="central-{ver}",A=["./","index.html","manifest.webmanifest","icones/192.png","icones/512.png","icones/maskable-512.png","icones/180.png","sync.js","sync-config.js"];
self.addEventListener("install",e=>{{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))}});
self.addEventListener("activate",e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener("fetch",e=>{{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
const nav=r.mode==="navigate",k=nav?"index.html":r;
e.respondWith(caches.open(C).then(c=>c.match(k,{{ignoreSearch:true}}).then(h=>{{const n=fetch(r).then(x=>{{if(x.ok&&!nav)c.put(r,x.clone());return x}}).catch(()=>h);return h||n}})))}});
"""
open(os.path.join(out, "sw.js"), "w").write(sw)
open(os.path.join(out, ".nojekyll"), "w").close()
import shutil
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sync.js"), os.path.join(out, "sync.js"))
cf = os.path.join(out, "sync-config.js")
if not os.path.exists(cf):
    open(cf, "w").write("/* Cole aqui o firebaseConfig do seu projeto Firebase (Configurações do projeto > Seus apps > Web). */\nwindow.CENTRAL_FIREBASE = null;\n")

def icone(n, pad):
    im = Image.new("RGB", (n, n), BG); d = ImageDraw.Draw(im)
    m = int(n * pad); r = int((n - 2*m) * 0.22)
    d.rounded_rectangle([m, m, n-m, n-m], radius=r, fill=AC)
    c = n - 2*m; q = c * .15; v = c * .182   # o mesmo símbolo do menu: quatro peças, uma delas redonda
    for ix in (-1, 1):
        for iy in (-1, 1):
            x, y = n/2 + ix*v, n/2 + iy*v; d.rounded_rectangle([x-q, y-q, x+q, y+q], radius=q if ix == iy else q*.45, fill="#ffffff")
    return im
icone(192, .06).save(os.path.join(out, "icones/192.png"))
icone(512, .06).save(os.path.join(out, "icones/512.png"))
icone(180, .0).save(os.path.join(out, "icones/180.png"))
icone(512, .18).save(os.path.join(out, "icones/maskable-512.png"))
print("ok", ver, out)
