# Conferir as leis da Central e escrever questões

Os scripts supõem a árvore do app em `/root/w/b` (a pasta `fonte/` mais o que só existe no artifact) e estes scripts em `/root/w/ferr`. Mudou de lugar: troque os dois caminhos.

## Conferir o texto guardado com o oficial de hoje
1. Baixe a página com `curl -L` e User-Agent de navegador para `/tmp/leg/`. Planalto: endereço da lei em minúsculas, versão compilada. Alesp: `al.sp.gov.br/repositorio/legislacao/…`. Tribunal: `GET https://esaj.tjsp.jus.br/gcn-services/api/publico/legislacao/find/<id>` (campo `deNormaHtml`).
2. `vig.py`, `vig2.py` e `vig3.py`: o que apareceu, o que sumiu e as notas novas.
3. `regen.py LEI-CPP cpp.htm` lista os artigos que mudaram; com `--grava`, troca só esses. `aplica.py` troca os artigos pedidos. `ri.py` e `ri_grava.py` fazem o mesmo com o PDF do Regimento.
4. `rec.py LEI-CP,LEI-CPP` lista, no recorte do edital, os parágrafos com nota de 2023 em diante.
5. Informativos do STF: `stf.py` vira texto; `stf2.py` acha os trechos que derrubam ou reinterpretam dispositivo do recorte.
6. Mudou alguma coisa: um item novo em `dev/mudou.py` (ele confere o trecho literal) e as questões em `dev/mudou_q.txt`.

## Questões
- `cob.py`: artigos do recorte sem questão. `lista.py LEI-CPC 144-155`: as que já existem. `art.py LEI-CPC 144,145` e `arttj.py LEI-850 2,6`: o texto.
- `incisos.py LEI-CF "5,6,7" [--tudo]`: inciso e parágrafo do recorte sem nenhuma questão. Só conta o que vem logo depois de "art. N" na citação, como a tela (mod_incisos.js). Artigo com muitas questões ainda pode ter inciso sem nenhuma.
- `novas.py arquivo.txt [--grava]`: formato curto (`# id ficha assunto`, enunciado, `* certa`, `- errada :: motivo`, `= comentário`). Confere citação literal, tamanho da certa, repetição e distribuição do gabarito.
- `maior.py arquivo.txt`: questões em que a certa é a alternativa mais longa.
- `enun.py LEI-RI [larg]`: enunciado e certa das questões de uma ficha, para não repetir.
- `faltam.py LEI-NS11 TJ-8`: artigos de uma norma do Tribunal sem questão.
- `sub.py arquivo pares.txt`: trocas exatas num arquivo (`< velho`, `> novo`). `cit.py pares.json`: troca um trecho do comentário de uma questão (`[[id, velho, novo]]`).

## Conferir se a regra cita o artigo certo
`confere_regras.py` compara a regra de cada questão do banco (ou de uma lista de erros em JSON) com o texto do artigo, inciso ou parágrafo que ela cita e mostra o que não bate. Rodar antes de gravar regra que veio de fora.
