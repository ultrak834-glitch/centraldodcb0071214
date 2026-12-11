#!/usr/bin/env python3
"""Gera a Central de Estudos em UM arquivo HTML que abre sem servidor e sem internet.

Uso:  python3 gerar_offline.py <pasta da Central> <saida.html> [fontes_embutidas.css]

O que faz (o index.html original não muda; só a cópia de saída):
- embute fichas.json, teoria_idx.json e todos os lei/*.json em <script type="application/json" data-emb>;
- põe no <head> um script que atende fetch() desses caminhos com o conteúdo embutido
  (os demais endereços seguem para a internet normalmente);
- com fontes_embutidas.css, troca o Google Fonts pelas fontes em base64 (abre igual sem internet).
Fora do claude.ai (sem window.claude) a própria Central liga o modo local: banco no
localStorage do navegador, downloads por link e IA desligada (Modo sem IA).
"""
import hashlib, json, os, re, sys

TIPOS = ("fichas.json", "teoria_idx.json")

SHIM = """<script>/* Central de Estudos · cópia offline (%s). Atende fetch() de fichas.json, teoria_idx.json e lei/*.json com o conteúdo embutido no fim deste arquivo. */
(function(){
  var nativo = window.fetch ? window.fetch.bind(window) : null, mapa = null;
  var base = new URL(".", location.href).href;
  var pronto = new Promise(function(ok){ if (document.readyState !== "loading") ok(); else document.addEventListener("DOMContentLoaded", ok, {once: true}); });
  function chave(entrada){
    try {
      var u = new URL(typeof entrada === "string" ? entrada : (entrada && entrada.url) || String(entrada), location.href);
      u.hash = ""; u.search = "";
      return u.href.indexOf(base) === 0 ? decodeURIComponent(u.href.slice(base.length)) : null;
    } catch (e) { return null; }
  }
  window.fetch = function(entrada, opcoes){
    var k = chave(entrada);
    if (k && (k === "fichas.json" || k === "teoria_idx.json" || /^lei\\/[^\\/]+\\.json$/.test(k))) {
      return pronto.then(function(){
        if (!mapa) { mapa = {}; document.querySelectorAll('script[type="application/json"][data-emb]').forEach(function(el){ mapa[el.getAttribute("data-emb")] = el; }); }
        var el = mapa[k];
        if (!el) return nativo ? nativo(entrada, opcoes) : Promise.reject(new TypeError("sem " + k));
        (window.__embServidos = window.__embServidos || []).push(k);
        return new Response(el.textContent, {status: 200, headers: {"Content-Type": "application/json; charset=utf-8"}});
      });
    }
    return nativo ? nativo(entrada, opcoes) : Promise.reject(new TypeError("fetch indisponível"));
  };
})();
</script>"""


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    src, saida = sys.argv[1], sys.argv[2]
    fcss = sys.argv[3] if len(sys.argv) > 3 else None
    bruto = open(os.path.join(src, "index.html"), "rb").read()
    html = bruto.decode("utf-8")

    emb = {}
    def embute(rel):
        txt = open(os.path.join(src, rel), encoding="utf-8-sig").read()
        obj = json.loads(txt)
        esc = txt.replace("<", "\\u003c")          # nada de </script> dentro do bloco
        assert json.loads(esc) == obj, rel           # mesmo conteúdo depois do escape
        emb[rel] = esc
    for rel in TIPOS:
        embute(rel)
    for f in sorted(os.listdir(os.path.join(src, "lei"))):
        if f.endswith(".json"):
            embute("lei/" + f)

    refs = set(re.findall(r'"ext"\s*:\s*"([^"]+)"', open(os.path.join(src, "fichas.json"), encoding="utf-8").read()))
    faltam = sorted(r for r in refs if r not in emb)
    if faltam:
        sys.exit("fichas.json aponta para arquivos que não existem: %s" % faltam)

    marca = "<meta charset=utf8>"
    assert html.count(marca) >= 1 and html.index(marca) < 200, "não achei o <meta charset> no começo"
    i = html.index(marca) + len(marca)
    info = "index.html sha256 %s" % hashlib.sha256(bruto).hexdigest()[:16]
    html = html[:i] + SHIM % info + html[i:]

    if fcss:
        links = re.findall(r'<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>', html)
        assert links, "não achei o Google Fonts"
        for n, l in enumerate(links):
            html = html.replace(l, ("<style>\n" + open(fcss, encoding="utf-8").read() + "</style>") if "stylesheet" in l else "", 1)

    blocos = "".join('<script type="application/json" data-emb="%s">%s</script>\n' % (k, v) for k, v in emb.items())
    j = html.rindex("</body>")
    html = html[:j] + "\n" + blocos + html[j:]
    open(saida, "w", encoding="utf-8", newline="").write(html)
    print("ok: %s (%.1f MB) | %d arquivos embutidos (%d da lei) | %d referências da lei conferidas | fontes %s"
          % (saida, os.path.getsize(saida) / 1048576, len(emb), len(emb) - len(TIPOS), len(refs), "embutidas" if fcss else "pela internet"))


if __name__ == "__main__":
    main()
