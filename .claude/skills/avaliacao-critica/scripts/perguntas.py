"""Lista as perguntas sinalizadoras da ferramenta certa para o desenho e gera o esqueleto do JSON.

    python3 perguntas.py ecr                       # RoB 2, grupos paralelos, efeito de atribuição
    python3 perguntas.py ecr --efeito adesao
    python3 perguntas.py nrsi --d1 B               # ROBINS-I V2, D1 variante B (por protocolo)
    python3 perguntas.py coorte_exposicao --d1 a --d2 b
    python3 perguntas.py acuracia --esqueleto avaliacoes/slug.json

Sem --esqueleto, imprime as perguntas (texto oficial em inglês, opções e rótulo NeuroBag).
Com --esqueleto, grava um JSON com todos os campos a preencher (não sobrescreve arquivo existente).
"""

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import ferramentas as F  # noqa: E402
from preparar import DESENHOS, FERRAMENTA_DO_DESENHO  # noqa: E402


def estrutura(tipo, efeito="atribuicao", d1=None, d2=None):
    ferr, var = FERRAMENTA_DO_DESENHO[tipo]
    if ferr == "nenhuma":
        return ferr, None, [], None
    if ferr == "rob2":
        return ferr, F.ROB2, F.dominios_de("rob2", var, efeito), None
    if ferr == "robins-i-v2":
        return ferr, F.ROBINS_I, F.dominios_de(ferr, d1=d1 or "A"), F.ROBINS_I["triagem"]
    if ferr == "robins-e":
        return ferr, F.ROBINS_E, F.dominios_de(ferr, d1=d1 or "a", d2=d2 or "a"), F.ROBINS_E["triagem"]
    T = F.QUADAS3 if ferr == "quadas-3" else F.ROBIS
    return ferr, T, T["dominios"], None


def imprimir(tipo, efeito, d1, d2):
    ferr, T, doms, tri = estrutura(tipo, efeito, d1, d2)
    print(f"# {DESENHOS[tipo]} → {T['nome'] if T else 'nenhuma ferramenta de risco de viés'}")
    if not T:
        return
    var = FERRAMENTA_DO_DESENHO[tipo][1]
    versao = T.get("versao") or F.ROB2["variantes"][var]["versao"]
    print(f"Versão: {versao} · Licença: {T['licenca']}")
    print(f"Níveis: {', '.join(f'{n} = {F.NIVEIS[n][0]}' for n in T['niveis'])}\n")

    def linhas(titulo, perguntas):
        print(f"## {titulo}")
        for p in perguntas:
            print(f"- **{p['id']}** [{'/'.join(p['opcoes'])}] {p['en']}\n  _{p['pt']}_")
        print()

    if tri:
        linhas("Triagem (parte B)", tri)
    for d in doms:
        linhas(f"{d['id']} · {d['nome']} ({d.get('nome_en', '')})", d["perguntas"])
    if ferr == "robis":
        linhas("Fase 3", F.ROBIS["fase3"])


def esqueleto(tipo, efeito, d1, d2):
    ferr, T, doms, tri = estrutura(tipo, efeito, d1, d2)
    vazio = lambda: {"resposta": "", "evidencia": "", "fonte": ""}  # noqa: E731
    av = {
        "slug": "", "preparado_em": "",
        "artigo": {"titulo": "", "titulo_curto": "", "autores": "", "revista": "", "ano": None,
                   "doi": "", "pmid": "", "fonte_texto": "", "fontes_extras": []},
        "desenho": {"tipo": tipo, "descricao": "", "justificativa": ""},
        "ficha": {"pergunta": "", "populacao": "", "intervencao": "", "comparador": "", "desfechos": "",
                  "n": "", "seguimento": "", "local": "", "financiamento": "", "conflitos": ""},
        "avaliacao": {"ferramenta": ferr, "resultado_avaliado": "", "dominios": {}},
        "estatistica": {"binarios": [], "estimativas": [], "continuos": [], "acuracia": [], "metanalise": [],
                        "e_value": [], "revisao_metodos": [], "leitura_clinica": ""},
        "discussao": [], "conclusao": "", "referencias": [],
    }
    aval = av["avaliacao"]
    if ferr == "rob2":
        aval.update(variante=FERRAMENTA_DO_DESENHO[tipo][1], efeito=efeito)
    if ferr in ("robins-i-v2", "robins-e"):
        aval.update(alvo="", confundidores=[], d1=d1 or ("A" if ferr == "robins-i-v2" else "a"))
        if ferr == "robins-e":
            aval["d2"] = d2 or "a"
        aval["triagem"] = {p["id"]: vazio() for p in tri}
    if ferr in ("quadas-3", "robis"):
        aval["alvo"] = ""
    for d in doms:
        ent = {"respostas": {p["id"]: vazio() for p in d["perguntas"]}, "julgamento": "", "justificativa": ""}
        if ferr != "quadas-3" and ferr != "robis":
            ent["direcao"] = ""
        if ferr == "robins-e":
            ent["ameaca_conclusoes"] = ""
        if ferr == "quadas-3" and d["id"] in F.QUADAS3["aplicabilidade"]:
            ent.update(aplicabilidade="", aplicabilidade_justificativa="")
        aval["dominios"][d["id"]] = ent
    if ferr == "robis":
        aval["fase3"] = {p["id"]: vazio() for p in F.ROBIS["fase3"]}
    if ferr != "nenhuma":
        aval["geral"] = {"julgamento": "", "justificativa": "", "direcao": ""}
    return av


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("desenho", choices=list(DESENHOS))
    ap.add_argument("--efeito", default="atribuicao", choices=["atribuicao", "adesao"])
    ap.add_argument("--d1")
    ap.add_argument("--d2")
    ap.add_argument("--esqueleto", metavar="ARQUIVO.json")
    a = ap.parse_args()
    if a.esqueleto:
        destino = Path(a.esqueleto)
        if destino.exists():
            sys.exit(f"{destino} já existe; não sobrescrevo.")
        sk = esqueleto(a.desenho, a.efeito, a.d1, a.d2)
        sk["slug"] = destino.stem  # o nome do arquivo já é o slug (ex.: avaliacoes/point-2018.json)
        destino.write_text(json.dumps(sk, ensure_ascii=False, indent=1),
                           encoding="utf-8")
        print(f"Esqueleto gravado em {destino}. Campos vazios de julgamento são opcionais: "
              "o algoritmo decide e o avaliador só preenche para discordar (com justificativa).")
    else:
        imprimir(a.desenho, a.efeito, a.d1, a.d2)


if __name__ == "__main__":
    main()
