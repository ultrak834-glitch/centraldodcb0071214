# Conferência: todo atributo data-bz-* e data-v5* que a página emite tem quem o trate no código montado.
# Uso: python3 build.py && python3 conferir_botoes.py   (lê /tmp/_caderno_check.js, que o build.py escreve)
import re, sys
js = open('/tmp/_caderno_check.js', encoding='utf8').read()
emit = set(re.findall(r'\bdata-((?:bz|v5)[a-z0-9-]*)', js))
falta = []
for a in sorted(emit):
    camel = re.sub(r'-([a-z])', lambda m: m.group(1).upper(), a)
    if not any(p in js for p in (f'[data-{a}]', f'"data-{a}"', f'dataset.{camel}', f'data-{a}]')): falta.append(a)
print(f'{len(emit)} atributos; sem tratamento: {falta or "nenhum"}')
sys.exit(1 if falta else 0)
