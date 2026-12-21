"""Valida a avaliação, aplica os algoritmos e a estatística e gera o JSON do PDF.

Uso:  python3 preparar.py avaliacao.json [-o avaliacao.pronta.json]

Para em erro (código 1) se:
  - faltar campo obrigatório, ou uma resposta for inválida para a pergunta;
  - o caminho do algoritmo precisar de uma resposta que não foi dada;
  - faltar justificativa num domínio, ou o julgamento escolhido diferir do
    sugerido pelo algoritmo sem justificativa;
  - no QUADAS-3 ou no ROBIS, o algoritmo não puder sugerir e não houver julgamento.
O esquema da entrada está em references/esquema.md.
"""

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import algoritmos as A  # noqa: E402
import estatistica as EST  # noqa: E402
import ferramentas as F  # noqa: E402

DESENHOS = {
    "ecr": "Ensaio clínico randomizado (grupos paralelos)",
    "ecr_cluster": "Ensaio clínico randomizado por conglomerados (cluster)",
    "ecr_crossover": "Ensaio clínico randomizado cruzado (crossover)",
    "nrsi": "Estudo não randomizado de intervenção",
    "coorte_exposicao": "Estudo observacional de exposição (coorte)",
    "caso_controle": "Estudo de caso-controle",
    "acuracia": "Estudo de acurácia diagnóstica",
    "revisao_sistematica": "Revisão sistemática / metanálise",
    "outro": "Outro desenho",
}
FERRAMENTA_DO_DESENHO = {
    "ecr": ("rob2", "paralelo"), "ecr_cluster": ("rob2", "cluster"), "ecr_crossover": ("rob2", "crossover"),
    "nrsi": ("robins-i-v2", None), "coorte_exposicao": ("robins-e", None),
    # ROBINS-E (2024) foi desenhado para coortes; o documento oficial prevê, mas ainda não tem, variante para caso-controle
    "caso_controle": ("nenhuma", None),
    "acuracia": ("quadas-3", None), "revisao_sistematica": ("robis", None), "outro": ("nenhuma", None),
}


class Erros(list):
    def add(self, msg):
        self.append(msg)


def condicional(p):
    t = p["en"]
    return t.startswith("If ") or t.startswith("[If applicable") or "If Y/PY" in t[:12]


def montar_perguntas(perguntas, respostas):
    out = []
    for p in perguntas:
        v = respostas.get(p["id"])
        if isinstance(v, str):
            v = {"resposta": v}
        v = v or {}
        r = v.get("resposta")
        out.append({"id": p["id"], "pt": p["pt"], "en": p["en"], "resposta": r,
                    "resposta_pt": F.RESPOSTAS.get(r, "—") if r else "—",
                    "evidencia": v.get("evidencia", ""), "fonte": v.get("fonte", ""),
                    "condicional": condicional(p)})
    return out


def exige_basicas(dom, perguntas, respostas, erros):
    for p in perguntas:
        if not condicional(p):
            v = respostas.get(p["id"])
            r = v.get("resposta") if isinstance(v, dict) else v
            if r in (None, ""):
                erros.add(f"{dom}: a pergunta {p['id']} é sempre respondida e está em branco")


def evidencia_obrigatoria(dom, respostas, erros):
    for pid, v in respostas.items():
        if isinstance(v, dict) and v.get("resposta") not in (None, "", "NA") and not v.get("evidencia"):
            erros.add(f"{dom}: a resposta {pid} precisa de evidência (citação curta do artigo ou motivo do NI)")
        if isinstance(v, str) and v not in ("NA",):
            erros.add(f"{dom}: a resposta {pid} precisa de evidência (use o formato {{resposta, evidencia, fonte}})")


def decidir(dom, sugerido, entrada, niveis, erros, exigir_quando_sem_sugestao=True):
    escolhido = entrada.get("julgamento") or None  # "" do esqueleto = sem escolha
    just = (entrada.get("justificativa") or "").strip()
    if not just:
        erros.add(f"{dom}: falta a justificativa do julgamento")
    if escolhido and escolhido not in niveis:
        erros.add(f"{dom}: julgamento {escolhido!r} não existe nesta ferramenta ({'/'.join(niveis)})")
    if sugerido is None:
        if not escolhido and exigir_quando_sem_sugestao:
            erros.add(f"{dom}: há resposta N/PN; escolha o julgamento (campo 'julgamento') e justifique")
        return escolhido, bool(escolhido)
    if escolhido and escolhido != sugerido:
        return escolhido, True
    return sugerido, False


def _sem_vazias(respostas):
    """Descarta perguntas deixadas em branco no esqueleto (resposta vazia): contam como não respondidas."""
    out = {}
    for pid, v in (respostas or {}).items():
        r = v.get("resposta") if isinstance(v, dict) else v
        if r not in (None, ""):
            out[pid] = v
    return out


def limpar(av):
    av = json.loads(json.dumps(av))
    aval = av.get("avaliacao") or {}
    for ent in (aval.get("dominios") or {}).values():
        ent["respostas"] = _sem_vazias(ent.get("respostas"))
    for chave in ("triagem", "fase3"):
        if chave in aval:
            aval[chave] = _sem_vazias(aval[chave])
    return av


def preparar(av):
    av = limpar(av)
    erros = Erros()
    for campo in ("slug", "artigo", "desenho", "ficha", "avaliacao"):
        if campo not in av:
            erros.add(f"falta o campo '{campo}'")
    if erros:
        return None, erros
    if not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*$", str(av["slug"])):
        erros.add("slug: use só minúsculas, números e hífens (ex.: point-2018); vira o nome da pasta das imagens do site")
    art = av["artigo"]
    for c in ("titulo", "autores", "revista", "ano", "fonte_texto"):
        if not art.get(c):
            erros.add(f"artigo: falta '{c}'")
    tipo = av["desenho"].get("tipo")
    if tipo not in DESENHOS:
        erros.add(f"desenho.tipo deve ser um de: {', '.join(DESENHOS)}")
        return None, erros
    aval = av["avaliacao"]
    ferr = aval.get("ferramenta")
    esperado, var_esperada = FERRAMENTA_DO_DESENHO[tipo]
    if ferr != esperado:
        erros.add(f"o desenho '{tipo}' pede a ferramenta '{esperado}', não '{ferr}'")
        return None, erros

    saida = dict(av)
    saida["desenho"] = {**av["desenho"], "rotulo": DESENHOS[tipo]}
    doms_out = []
    geral = {}

    if ferr == "nenhuma":
        saida["avaliacao"] = {**aval, "meta": None, "dominios_lista": [], "geral": None}
    elif ferr == "rob2":
        var = aval.get("variante") or var_esperada
        if var != var_esperada:
            erros.add(f"RoB 2: o desenho '{tipo}' usa a variante '{var_esperada}'")
        efeito = aval.get("efeito", "atribuicao")
        if efeito not in ("atribuicao", "adesao"):
            erros.add("RoB 2: efeito deve ser 'atribuicao' ou 'adesao'")
            return None, erros
        doms = F.dominios_de("rob2", var, efeito)
        funcs = A.rob2_funcoes(var, efeito)
        finais = []
        for d in doms:
            ent = aval.get("dominios", {}).get(d["id"], {})
            resp = ent.get("respostas", {})
            for e in A.validar_respostas(d["id"], d["perguntas"], resp):
                erros.add(e)
            exige_basicas(d["id"], d["perguntas"], resp, erros)
            evidencia_obrigatoria(d["id"], resp, erros)
            sug = None
            try:
                sug = funcs[d["id"]](A.R(d["id"], resp))
            except (A.FaltaResposta, A.RespostaInvalida) as e:
                erros.add(str(e))
            final, sobre = decidir(d["id"], sug, ent, F.ROB2["niveis"], erros)
            finais.append(final)
            doms_out.append({"id": d["id"], "nome": d["nome"], "nome_en": d["nome_en"],
                             "perguntas": montar_perguntas(d["perguntas"], resp),
                             "sugerido": sug, "final": final, "sobrescrito": sobre,
                             "justificativa": ent.get("justificativa", ""), "direcao": ent.get("direcao", "")})
        sug_g = A.rob2_geral(finais) if None not in finais else None
        g = aval.get("geral", {})
        final_g, sobre_g = decidir("Geral", sug_g, g, F.ROB2["niveis"], erros)
        if sobre_g and sug_g and not (sug_g == "SC" and final_g == "H"):
            erros.add("RoB 2: o julgamento geral só pode subir de 'SC' para 'H' (várias preocupações somadas)")
        geral = {"sugerido": sug_g, "final": final_g, "sobrescrito": sobre_g,
                 "justificativa": g.get("justificativa", ""), "direcao": g.get("direcao", "")}
        meta = {k: F.ROB2[k] for k in ("nome", "titulo", "licenca", "url", "citacao")}
        rotulo_var = {"paralelo": "ensaio de grupos paralelos", "cluster": "ensaio randomizado por conglomerados (cluster)",
                      "crossover": "ensaio cruzado (crossover)"}[var]
        meta.update(versao=F.ROB2["variantes"][var]["versao"], variante=rotulo_var,
                    efeito="efeito de atribuição (ITT)" if efeito == "atribuicao" else "efeito de adesão (por protocolo)",
                    niveis=F.ROB2["niveis"])
        saida["avaliacao"] = {**aval, "meta": meta, "dominios_lista": doms_out, "geral": geral}

    elif ferr in ("robins-i-v2", "robins-e"):
        eh_i = ferr == "robins-i-v2"
        T = F.ROBINS_I if eh_i else F.ROBINS_E
        corte = ("B2", "B3") if eh_i else ("B2", "B3", "B4")
        pior = "C" if eh_i else "VH"
        tri_ent = aval.get("triagem", {})
        for e in A.validar_respostas("Triagem", T["triagem"], tri_ent):
            erros.add(e)
        evidencia_obrigatoria("Triagem", tri_ent, erros)
        corta = False
        try:
            corta = A.triagem(A.R("Triagem", tri_ent), corte)
        except A.FaltaResposta as e:
            erros.add(str(e))
        d1 = aval.get("d1") or ("A" if eh_i else "a")
        d2 = aval.get("d2") or "a"
        doms = F.dominios_de(ferr, d1=d1, d2=d2)
        funcs = A.robins_i_funcoes(d1) if eh_i else A.robins_e_funcoes(d1)
        finais, ameacas = [], []
        if not aval.get("confundidores"):
            erros.add(f"{T['nome']}: liste os fatores de confusão considerados (campo 'confundidores')")
        if not corta:
            for d in doms:
                ent = aval.get("dominios", {}).get(d["id"], {})
                resp = ent.get("respostas", {})
                for e in A.validar_respostas(d["id"], d["perguntas"], resp):
                    erros.add(e)
                exige_basicas(d["id"], d["perguntas"], resp, erros)
                evidencia_obrigatoria(d["id"], resp, erros)
                sug = None
                try:
                    sug = funcs[d["id"]](A.R(d["id"], resp))
                except (A.FaltaResposta, A.RespostaInvalida) as e:
                    erros.add(str(e))
                final, sobre = decidir(d["id"], sug, ent, T["niveis"], erros)
                finais.append(final)
                am = ent.get("ameaca_conclusoes")
                if not eh_i:
                    if am not in ("Sim", "Não", "Não sei"):
                        erros.add(f"{d['id']}: responda se o viés ameaça as conclusões (Sim/Não/Não sei)")
                    ameacas.append(am)
                doms_out.append({"id": d["id"], "nome": d["nome"], "nome_en": d["nome_en"],
                                 "perguntas": montar_perguntas(d["perguntas"], resp),
                                 "sugerido": sug, "final": final, "sobrescrito": sobre,
                                 "justificativa": ent.get("justificativa", ""), "direcao": ent.get("direcao", ""),
                                 "ameaca_conclusoes": am})
            sug_g = A.robins_geral(finais) if None not in finais else None
        else:
            sug_g = pior
        g = aval.get("geral", {})
        final_g, sobre_g = decidir("Geral", sug_g, g, T["niveis"], erros)
        if sobre_g and sug_g and A.GRAVIDADE.get(final_g, 0) < A.GRAVIDADE.get(sug_g, 0):
            erros.add(f"{T['nome']}: o julgamento geral não pode ser melhor que o pior domínio")
        geral = {"sugerido": sug_g, "final": final_g, "sobrescrito": sobre_g, "triagem_corta": corta,
                 "justificativa": g.get("justificativa", ""), "direcao": g.get("direcao", "")}
        if not eh_i and ameacas and None not in ameacas:
            geral["ameaca_conclusoes"] = A.ameaca_conclusoes(ameacas)
        meta = {k: T[k] for k in ("nome", "titulo", "licenca", "url", "citacao", "versao")}
        meta["niveis"] = T["niveis"]
        meta["variante"] = (f"D1 variante {d1}" + ("" if eh_i else f"; D2 variante {d2}"))
        saida["avaliacao"] = {**aval, "meta": meta, "dominios_lista": doms_out, "geral": geral,
                              "triagem_lista": montar_perguntas(T["triagem"], tri_ent)}

    elif ferr in ("quadas-3", "robis"):
        T = F.QUADAS3 if ferr == "quadas-3" else F.ROBIS
        incerto = "II" if ferr == "quadas-3" else "U"
        finais, aplic = [], []
        for d in T["dominios"]:
            ent = aval.get("dominios", {}).get(d["id"], {})
            resp = ent.get("respostas", {})
            for e in A.validar_respostas(d["id"], d["perguntas"], resp):
                erros.add(e)
            evidencia_obrigatoria(d["id"], resp, erros)
            sug = None
            try:
                sug = A.sugestao_por_sinal(A.R(d["id"], resp), [p["id"] for p in d["perguntas"]], incerto)
            except A.FaltaResposta as e:
                erros.add(str(e))
            final, sobre = decidir(d["id"], sug, ent, T["niveis"], erros)
            finais.append(final)
            item = {"id": d["id"], "nome": d["nome"], "nome_en": d["nome_en"],
                    "perguntas": montar_perguntas(d["perguntas"], resp),
                    "sugerido": sug, "final": final, "sobrescrito": sobre,
                    "justificativa": ent.get("justificativa", "")}
            if ferr == "quadas-3" and d["id"] in T["aplicabilidade"]:
                ap = ent.get("aplicabilidade")
                if ap not in ("L", "H", "II"):
                    erros.add(f"{d['id']}: falta a preocupação de aplicabilidade (L/H/II)")
                if not ent.get("aplicabilidade_justificativa"):
                    erros.add(f"{d['id']}: justifique a aplicabilidade")
                item["aplicabilidade"] = ap
                item["aplicabilidade_justificativa"] = ent.get("aplicabilidade_justificativa", "")
                aplic.append(ap)
            doms_out.append(item)
        g = aval.get("geral", {})
        if ferr == "quadas-3":
            sug_g = A.quadas_geral(finais) if None not in finais else None
            final_g, sobre_g = decidir("Geral", sug_g, g, T["niveis"], erros)
            if sobre_g:
                erros.add("QUADAS-3: o julgamento geral segue a regra fixa (algum alto = alto; todos baixos = baixo; senão II)")
            geral = {"sugerido": sug_g, "final": sug_g, "sobrescrito": False,
                     "justificativa": g.get("justificativa", ""),
                     "aplicabilidade": A.quadas_geral(aplic) if aplic and None not in aplic else None}
        else:
            f3 = aval.get("fase3", {})
            for e in A.validar_respostas("Fase 3", T["fase3"], f3):
                erros.add(e)
            evidencia_obrigatoria("Fase 3", f3, erros)
            r3 = [(f3.get(k) or {}).get("resposta") if isinstance(f3.get(k), dict) else f3.get(k) for k in ("A", "B", "C")]
            if None in r3:
                erros.add("ROBIS: responda as perguntas A, B e C da fase 3")
            sug_g = A.robis_geral_sugerido(finais, r3) if None not in finais and None not in r3 else None
            final_g, sobre_g = decidir("Geral", sug_g, g, T["niveis"], erros)
            geral = {"sugerido": sug_g, "final": final_g, "sobrescrito": sobre_g,
                     "justificativa": g.get("justificativa", ""),
                     "fase3": montar_perguntas(T["fase3"], f3)}
        meta = {k: T[k] for k in ("nome", "titulo", "licenca", "url", "citacao", "versao")}
        meta["niveis"] = T["niveis"]
        saida["avaliacao"] = {**aval, "meta": meta, "dominios_lista": doms_out, "geral": geral}

    est = av.get("estatistica") or {}
    try:
        saida["estatistica_resultados"] = EST.analisar(est)
    except (KeyError, ValueError, ZeroDivisionError) as e:
        erros.add(f"estatística: dado ausente ou inválido ({e!r})")
    if not est.get("revisao_metodos"):
        erros.add("estatística: preencha 'revisao_metodos' (checklist dos métodos estatísticos)")
    if not est.get("leitura_clinica"):
        erros.add("estatística: preencha 'leitura_clinica'")
    if not av.get("discussao"):
        erros.add("preencha 'discussao' (pontos para o Journal Club)")
    saida["niveis_rotulos"] = {k: {"pt": v[0], "en": v[1]} for k, v in F.NIVEIS.items()}
    return saida, erros


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("entrada")
    ap.add_argument("-o", "--saida")
    a = ap.parse_args()
    av = json.loads(Path(a.entrada).read_text(encoding="utf-8"))
    saida, erros = preparar(av)
    if erros:
        print("A avaliação tem problemas a corrigir:", file=sys.stderr)
        for e in erros:
            print(" -", e, file=sys.stderr)
        sys.exit(1)
    destino = Path(a.saida or Path(a.entrada).with_suffix(".pronta.json"))
    destino.write_text(json.dumps(saida, ensure_ascii=False, indent=1), encoding="utf-8")
    g = saida["avaliacao"].get("geral") or {}
    print(f"OK: {destino}")
    for d in saida["avaliacao"].get("dominios_lista", []):
        marca = " (julgamento do avaliador)" if d["sobrescrito"] else ""
        print(f"  {d['id']:<4} sugerido={d['sugerido']}  final={d['final']}{marca}")
    if g:
        print(f"  Geral sugerido={g.get('sugerido')}  final={g.get('final')}")


if __name__ == "__main__":
    main()
