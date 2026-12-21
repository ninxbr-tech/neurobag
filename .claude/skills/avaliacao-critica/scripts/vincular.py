"""Grava avaliacao_pdf no artigo certo de _data/journal_club.yml, sem reformatar o arquivo.

Uso:
  python3 vincular.py --pmid 7477192 --arquivo ninds-1995-7477192.pdf
  python3 vincular.py --doi 10.1056/NEJM199512143332401 --arquivo x.pdf [--yml caminho] [--forcar]

Procura o bloco do artigo (que começa em "- titulo:") pelo PMID (campo pubmed) ou pelo DOI
e troca só a linha "  avaliacao_pdf:". Recusa se o artigo já tiver outro PDF, a menos que
--forcar seja usado. Confere que o PDF existe em assets/pdf/journal-club/.
"""

import argparse
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[4]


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


def vincular(yml, arquivo, pmid=None, doi=None, forcar=False):
    texto = Path(yml).read_text(encoding="utf-8")
    linhas = texto.split("\n")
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
    a, b = achados[0]
    i, atual = campo(linhas, a, b, "avaliacao_pdf")
    if atual and atual != arquivo and not forcar:
        raise SystemExit(f"O artigo já aponta para {atual}. Use --forcar para trocar.")
    nova = f"  avaliacao_pdf: {arquivo}"
    if i is None:
        fim = b
        while fim > a and linhas[fim - 1].strip() == "":
            fim -= 1
        linhas.insert(fim, nova)
    else:
        linhas[i] = nova
    Path(yml).write_text("\n".join(linhas), encoding="utf-8")
    return linhas[a].split(":", 1)[1].strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pmid")
    ap.add_argument("--doi")
    ap.add_argument("--arquivo", required=True)
    ap.add_argument("--yml", default=str(RAIZ / "_data" / "journal_club.yml"))
    ap.add_argument("--pdfs", default=str(RAIZ / "assets" / "pdf" / "journal-club"))
    ap.add_argument("--forcar", action="store_true")
    ap.add_argument("--sem-conferir-pdf", action="store_true")
    a = ap.parse_args()
    if not (a.pmid or a.doi):
        ap.error("informe --pmid ou --doi")
    if "/" in a.arquivo or not a.arquivo.endswith(".pdf"):
        ap.error("--arquivo deve ser só o nome do PDF, sem pasta")
    if not a.sem_conferir_pdf and not (Path(a.pdfs) / a.arquivo).is_file():
        sys.exit(f"PDF não encontrado: {Path(a.pdfs) / a.arquivo}")
    titulo = vincular(a.yml, a.arquivo, a.pmid, a.doi, a.forcar)
    print(f"avaliacao_pdf: {a.arquivo}  ->  {titulo}")


if __name__ == "__main__":
    main()
