"""Liga a avaliação crítica ao artigo certo de _data/journal_club.yml, sem reformatar o arquivo.

Uso:
  python3 vincular.py --pmid 29766750 --slug point-2018
  python3 vincular.py --pmid 29766750 --compra https://pagamento.exemplo/produto
  python3 vincular.py --doi 10.1056/NEJMoa1800410 --slug point-2018 [--yml caminho] [--forcar]

Procura o bloco do artigo (que começa em "- titulo:") pelo PMID (campo pubmed) ou pelo DOI.

--slug grava "  avaliacao: <slug>". As imagens dos slides precisam já estar em
       assets/img/jc-slides/<slug>/ (geradas por imagens.py); o site mostra a
       avaliação no visualizador /journal-club/avaliacao/?a=<slug>.
--compra grava "  avaliacao_compra: "<url>"" logo depois de "avaliacao:". É o link de
       checkout da plataforma de pagamento que vende o PPT editável; só https://.
       Exige que o artigo já tenha (ou receba na mesma chamada) o slug.

Recusa trocar um valor diferente já gravado, a menos que --forcar seja usado.
"""

import argparse
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[4]
RX_SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
RX_URL = re.compile(r"^https://[^\s\"'\\<>`]+$")


def blocos(linhas):
    inicio = None
    for i, l in enumerate(linhas):
        if l.startswith("- titulo:"):
            if inicio is not None:
                yield inicio, i
            inicio = i
    if inicio is not None:
        yield inicio, len(linhas)


def campo(linhas, a, b, nome):
    rx = re.compile(rf"^  {nome}:\s*(.*?)\s*$")
    for i in range(a, b):
        m = rx.match(linhas[i])
        if m:
            return i, m.group(1).strip().strip('"').strip("'")
    return None, None


def achar(linhas, pmid=None, doi=None, yml=""):
    achados = []
    for a, b in blocos(linhas):
        _, pm = campo(linhas, a, b, "pubmed")
        _, dd = campo(linhas, a, b, "doi")
        if (pmid and pm == str(pmid)) or (doi and dd and dd.lower() == doi.lower()):
            achados.append((a, b))
    if not achados:
        raise SystemExit(f"Artigo não encontrado em {yml} (pmid={pmid}, doi={doi}).")
    if len(achados) > 1:
        raise SystemExit(f"Mais de um artigo encontrado (linhas {[x[0] + 1 for x in achados]}); use o PMID.")
    return achados[0]


def fim_do_bloco(linhas, a, b):
    fim = b
    while fim > a and linhas[fim - 1].strip() == "":
        fim -= 1
    return fim


def gravar(linhas, a, b, nome, valor, texto, forcar, depois_de=None):
    """Troca (ou insere) a linha "  nome: texto". Devolve o novo fim do bloco."""
    i, atual = campo(linhas, a, b, nome)
    if atual and atual != valor and not forcar:
        raise SystemExit(f"O artigo já tem {nome}: {atual}. Use --forcar para trocar.")
    nova = f"  {nome}: {texto}"
    if i is not None:
        linhas[i] = nova
        return b
    pos = None
    if depois_de:
        j, _ = campo(linhas, a, b, depois_de)
        if j is not None:
            pos = j + 1
    if pos is None:
        pos = fim_do_bloco(linhas, a, b)
    linhas.insert(pos, nova)
    return b + 1


def vincular(yml, slug=None, compra=None, pmid=None, doi=None, forcar=False):
    if slug is None and compra is None:
        raise SystemExit("Nada a gravar: informe o slug, o link de compra ou os dois.")
    if slug is not None and not RX_SLUG.match(slug):
        raise SystemExit(f"Slug inválido: {slug!r} (use minúsculas, números e hífens, ex.: point-2018).")
    if compra is not None and not RX_URL.match(compra):
        raise SystemExit("O link de compra precisa começar com https:// e não pode ter espaços nem aspas.")
    linhas = Path(yml).read_text(encoding="utf-8").split("\n")
    a, b = achar(linhas, pmid, doi, yml)
    if slug is not None:
        b = gravar(linhas, a, b, "avaliacao", slug, slug, forcar)
    if compra is not None:
        _, tem = campo(linhas, a, b, "avaliacao")
        if not tem:
            raise SystemExit("O artigo ainda não tem avaliação publicada (campo avaliacao vazio); grave o slug antes.")
        b = gravar(linhas, a, b, "avaliacao_compra", compra, f'"{compra}"', forcar, depois_de="avaliacao")
    Path(yml).write_text("\n".join(linhas), encoding="utf-8")
    return linhas[a].split(":", 1)[1].strip()


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--pmid")
    ap.add_argument("--doi")
    ap.add_argument("--slug", help="nome da pasta das imagens em assets/img/jc-slides/")
    ap.add_argument("--compra", help="link https:// de checkout do PPT editável")
    ap.add_argument("--yml", default=str(RAIZ / "_data" / "journal_club.yml"))
    ap.add_argument("--imagens", default=str(RAIZ / "assets" / "img" / "jc-slides"))
    ap.add_argument("--forcar", action="store_true")
    ap.add_argument("--sem-conferir-imagens", action="store_true")
    a = ap.parse_args(argv)
    if not (a.pmid or a.doi):
        ap.error("informe --pmid ou --doi")
    if not (a.slug or a.compra):
        ap.error("informe --slug, --compra ou os dois")
    if a.slug and not a.sem_conferir_imagens:
        pasta = Path(a.imagens) / a.slug
        if not any(pasta.glob("*.webp")):
            sys.exit(f"Nenhuma imagem .webp em {pasta}. Rode imagens.py antes.")
    titulo = vincular(a.yml, a.slug, a.compra, a.pmid, a.doi, a.forcar)
    feito = []
    if a.slug:
        feito.append(f"avaliacao: {a.slug}")
    if a.compra:
        feito.append(f"avaliacao_compra: {a.compra}")
    print(f"{' · '.join(feito)}  ->  {titulo}")


if __name__ == "__main__":
    main()
