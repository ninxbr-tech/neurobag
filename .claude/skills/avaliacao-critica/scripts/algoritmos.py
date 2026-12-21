"""Algoritmos de julgamento das ferramentas de risco de viés.

Transcritos das figuras oficiais (ver references/*.md). Cada função recebe
um dicionário {id da pergunta: resposta} e devolve o nível sugerido.

Se o caminho do algoritmo precisar de uma pergunta sem resposta (ou com NA),
a função levanta FaltaResposta indicando qual pergunta falta. Respostas fora
das opções da pergunta são recusadas por validar_respostas().

Níveis: L baixo, LE baixo exceto confusão não controlada, SC algumas
preocupações, M moderado, H alto, S grave, C crítico, VH muito alto.
"""

from ferramentas import GRAVIDADE


class FaltaResposta(ValueError):
    def __init__(self, dominio, pergunta, motivo="o algoritmo precisa desta resposta"):
        self.dominio, self.pergunta = dominio, pergunta
        super().__init__(f"{dominio}: falta a resposta da pergunta {pergunta} ({motivo})")


class RespostaInvalida(ValueError):
    pass


YES = ("Y", "PY")
NO = ("N", "PN")


class R:
    """Acesso às respostas de um domínio, exigindo as que o caminho usa."""

    def __init__(self, dominio, respostas):
        self.dominio = dominio
        self.r = {k: (v.get("resposta") if isinstance(v, dict) else v) for k, v in (respostas or {}).items()}
        self.usadas = []

    def __call__(self, pid):
        v = self.r.get(pid)
        if v in (None, "", "NA"):
            raise FaltaResposta(self.dominio, pid)
        self.usadas.append(pid)
        return v

    def opt(self, pid):
        """Resposta opcional: devolve None/NA sem erro (perguntas [If applicable])."""
        v = self.r.get(pid)
        if v not in (None, ""):
            self.usadas.append(pid)
        return v


def pior(*niveis):
    return max(niveis, key=lambda n: GRAVIDADE[n])


# ---------------------------------------------------------------- RoB 2
def rob2_d1(a, base="1"):
    q2 = a(f"{base}.2")
    if q2 in YES:
        q1 = a(f"{base}.1")
        if q1 in NO:
            return "SC"
        return "SC" if a(f"{base}.3") in YES else "L"
    if q2 == "NI":
        return "H" if a(f"{base}.3") in YES else "SC"
    return "H"


def _rob2_d2_parte1_desvios(a):
    q3 = a("2.3")
    if q3 in NO:
        return "L"
    if q3 == "NI":
        return "SC"
    if a("2.4") in NO:
        return "SC"
    return "SC" if a("2.5") in YES else "H"


def _rob2_d2_parte2(a):
    if a("2.6") in YES:
        return "L"
    return "SC" if a("2.7") in NO else "H"


def _combina_partes(p1, p2):
    if p1 == "L" and p2 == "L":
        return "L"
    if "H" in (p1, p2):
        return "H"
    return "SC"


def rob2_d2_atribuicao(a):
    q1, q2 = a("2.1"), a("2.2")
    if q1 in NO and q2 in NO:
        p1 = "L"
    else:
        p1 = _rob2_d2_parte1_desvios(a)
    return _combina_partes(p1, _rob2_d2_parte2(a))


def rob2_d2_adesao(a):
    def via_24_25():
        q4, q5 = a.opt("2.4"), a.opt("2.5")
        if q4 is None or q5 is None:
            raise FaltaResposta(a.dominio, "2.4" if q4 is None else "2.5", "responda NA se não se aplica")
        if q4 in ("NA",) + NO and q5 in ("NA",) + NO:
            return "L"
        return via_26()

    def via_26():
        return "SC" if a("2.6") in YES else "H"

    q1, q2 = a("2.1"), a("2.2")
    if q1 in NO and q2 in NO:
        return via_24_25()
    q3 = a.opt("2.3")
    if q3 is None:
        raise FaltaResposta(a.dominio, "2.3", "responda NA se não se aplica")
    if q3 in ("NA",) + YES:
        return via_24_25()
    return via_26()


def rob2_d3(a, primeira=("3.1",)):
    if primeira and all(a(p) in YES for p in primeira):
        return "L"
    q2 = a("3.2")
    if q2 in YES:
        return "L"
    if q2 not in NO:
        raise RespostaInvalida(f"{a.dominio}: 3.2 aceita apenas Y/PY/PN/N")
    if a("3.3") in NO:
        return "L"
    return "SC" if a("3.4") in NO else "H"


def rob2_d3_cluster(a):
    q1a, q1b = a("3.1a"), a("3.1b")
    if q1a in YES and q1b in YES:
        return "L"
    return rob2_d3(a, primeira=())


def rob2_d4(a, pre_43=("4.3",)):
    if a("4.1") in YES:
        return "H"
    q2 = a("4.2")
    if q2 in YES:
        return "H"
    baixo = "L" if q2 in NO else "SC"   # ramo A (N/PN) ou ramo B (NI)
    for pid in pre_43:
        if a(pid) in NO:
            return baixo
    if a("4.4") in NO:
        return baixo
    return "SC" if a("4.5") in NO else "H"


def rob2_d5(a, selecao=("5.2", "5.3")):
    resp = [a(p) for p in selecao]
    if any(r in YES for r in resp):
        return "H"
    if any(r == "NI" for r in resp):
        return "SC"
    return "L" if a("5.1") in YES else "SC"


def rob2_cluster_d1b(a):
    if a("1b.1") in YES:
        return "L"
    q2 = a("1b.2")
    if q2 in YES:
        return "H"
    if q2 in NO:
        return "SC" if a("1b.3") in YES else "L"
    return "H" if a("1b.3") in YES else "SC"


def rob2_cluster_d2_atribuicao(a):
    q2 = a("2.2")
    if a("2.1a") in NO:
        p1 = "L" if q2 in NO else _rob2_d2_parte1_desvios(a)
    else:
        if a("2.1b") in NO and q2 in NO:
            p1 = "L"
        else:
            p1 = _rob2_d2_parte1_desvios(a)
    return _combina_partes(p1, _rob2_d2_parte2(a))


def rob2_crossover_ds(a):
    q3 = a("S.3")
    if q3 in NO:
        return "H"
    if q3 == "NI":
        return "SC"
    if a("S.1") in YES:
        return "L"
    return "L" if a("S.2") in YES else "SC"


def rob2_geral(niveis):
    if all(n == "L" for n in niveis):
        return "L"
    if any(n == "H" for n in niveis):
        return "H"
    return "SC"


def rob2_funcoes(variante, efeito):
    d2 = rob2_d2_atribuicao if efeito == "atribuicao" else rob2_d2_adesao
    if variante == "cluster":
        return {
            "D1a": lambda a: rob2_d1(a, "1a"),
            "D1b": rob2_cluster_d1b,
            "D2": rob2_cluster_d2_atribuicao if efeito == "atribuicao" else rob2_d2_adesao,
            "D3": rob2_d3_cluster,
            "D4": lambda a: rob2_d4(a, ("4.3a", "4.3b")),
            "D5": rob2_d5,
        }
    if variante == "crossover":
        return {"D1": rob2_d1, "DS": rob2_crossover_ds, "D2": d2, "D3": rob2_d3, "D4": rob2_d4,
                "D5": lambda a: rob2_d5(a, ("5.2", "5.3", "5.4"))}
    return {"D1": rob2_d1, "D2": d2, "D3": rob2_d3, "D4": rob2_d4, "D5": rob2_d5}


# --------------------------------------------------------- ROBINS-I V2
def triagem(a, ids_corte):
    """Parte B: 'Y/PY' nas perguntas de corte leva direto ao pior nível.
    B2 só conta quando B1 é N/PN."""
    q1 = a("B1")
    for pid in ids_corte:
        if pid == "B2" and q1 in YES:
            continue
        if a(pid) in YES:
            return True
    return False


def ri_d1_a(a):
    q1 = a("1.1")

    def x():  # 1.3 Y/PY
        if a("1.4") in YES:
            return "C"
        return "S" if a("1.2") in YES else "C"

    if q1 in ("SN", "NI"):
        return "C" if a("1.4") in YES else "S"
    if q1 in YES:
        if a("1.3") in YES:
            return x()
        q2 = a("1.2")
        if q2 in YES:
            return "S" if a("1.4") in YES else "LE"
        if q2 == "WN":
            return "S" if a("1.4") in YES else "M"
        return "S"
    # WN
    if a("1.3") in YES:
        return x()
    q2 = a("1.2")
    if q2 in YES + ("WN",):
        return "S" if a("1.4") in YES else "M"
    return "S"


def ri_d1_b(a):
    q1 = a("1.1")
    if q1 not in YES:
        if a("1.4") in YES:
            return "C"
        return "C" if a("1.5") in YES else "S"
    q2 = a("1.2")
    if q2 in ("SN", "NI"):
        return "C" if a("1.5") in YES else "S"
    q3 = a("1.3")
    if q2 in YES:
        if q3 in YES:
            return "S" if a("1.5") in YES else "LE"
        if q3 == "WN":
            return "S" if a("1.5") in YES else "M"
        return "S"
    # q2 WN
    if q3 in YES + ("WN",):
        return "S" if a("1.5") in YES else "M"
    return "S"


def ri_d2(a):
    if a("2.1") in YES:
        caixa = "A"
    elif a("2.2") in YES:
        caixa = "A"
    else:
        q3 = a("2.3")
        caixa = "A" if q3 == "SY" else ("B" if q3 in ("WY", "NI") else "C")
    q4 = a("2.4")
    mapa = {
        "A": {"N": 1, "PN": 1, "WY": 2, "NI": 2, "SY": 3},
        "B": {"N": 2, "PN": 2, "WY": 3, "NI": 3, "SY": "C"},
        "C": {"N": 3, "PN": 3, "WY": "C", "NI": "C", "SY": "C"},
    }
    passo = mapa[caixa][q4]
    if passo == "C":
        return "C"
    q5 = a("2.5")
    final = {1: ("L", "M"), 2: ("M", "S"), 3: ("S", "C")}[passo]
    return final[0] if q5 in NO else final[1]


def ri_d3(a):
    q1 = a("3.1")
    if q1 in YES:
        pa = "M" if a("3.2") in YES else "L"
    elif q1 in ("WN", "NI"):
        pa = "M"
    else:  # SN
        pa = "S"
    q3 = a("3.3")
    if q3 in NO:
        pb = "L"
    elif q3 == "NI":
        pb = "M"
    else:
        q4 = a("3.4")
        if q4 in NO:
            pb = "L"
        elif q4 == "NI":
            pb = "M"
        else:
            pb = "S" if a("3.5") in YES else "M"
    if pa == "L" and pb == "L":
        return "L"
    if "S" not in (pa, pb):
        return "M"
    if a("3.6") in YES:
        return "M"
    if a("3.7") in YES:
        return "M"
    return "C" if a("3.8") in YES else "S"


def ri_d4(a):
    if all(a(p) in YES for p in ("4.1", "4.2", "4.3")):
        return "L"

    def q411(ramo):
        r = a("4.11")
        return {"a": ("L", "M"), "b": ("M", "S"), "c": ("S", "C")}[ramo][0 if r in YES else 1]

    def ramo_de(resp):
        return "b" if resp in ("WN", "NI") else "c"

    q4 = a("4.4")
    if q4 in YES + ("NI",):
        if a("4.5") in NO:
            return "L"
        q6 = a("4.6")
        return q411("a" if q6 in YES else ramo_de(q6))
    q7 = a("4.7")
    if q7 in YES:
        if a("4.8") not in YES:
            return "S"
        q9 = a("4.9")
        return "L" if q9 in YES else q411(ramo_de(q9))
    q10 = a("4.10")
    return "L" if q10 in YES else q411(ramo_de(q10))


def ri_d5(a):
    q1 = a("5.1")
    if q1 in YES:
        return "S"
    if q1 in NO:
        if a("5.2") in NO:
            return "L"
        q3 = a("5.3")
        return "L" if q3 in NO else ("S" if q3 == "SY" else "M")
    if a("5.2") in NO:
        return "M"
    return "S" if a("5.3") == "SY" else "M"


def ri_d6(a):
    if a("6.1") in YES:
        return "L"
    resp = [a(p) for p in ("6.2", "6.3", "6.4")]
    sim = sum(r in YES for r in resp)
    if sim >= 2:
        return "C"
    if sim == 1 or all(r == "NI" for r in resp):
        return "S"
    if all(r in NO for r in resp):
        return "L"
    return "M"


def robins_geral(niveis):
    """Pior domínio; LE quando o pior é baixo e algum domínio é LE."""
    p = pior(*niveis)
    if GRAVIDADE[p] == 0:
        return "LE" if "LE" in niveis else "L"
    return p


def robins_i_funcoes(d1):
    return {"D1": ri_d1_a if d1 == "A" else ri_d1_b, "D2": ri_d2, "D3": ri_d3, "D4": ri_d4, "D5": ri_d5, "D6": ri_d6}


# ------------------------------------------------------------ ROBINS-E
def re_d1_a(a):
    q1 = a("1.1")
    if q1 in ("SN", "NI"):
        return "H"

    def x():
        if a("1.4") in YES:
            return "VH"
        return "H" if a("1.2") in YES else "VH"

    if a("1.3") in YES:
        return x()
    q2 = a("1.2")
    if q1 in YES:
        if q2 in YES:
            return "H" if a("1.4") in YES else "LE"
        if q2 == "WN":
            return "H" if a("1.4") in YES else "SC"
        return "H"
    if q2 in YES + ("WN",):
        return "H" if a("1.4") in YES else "SC"
    return "H"


def re_d1_b(a):
    q1 = a("1.1")
    if q1 not in YES:
        if a("1.4") in YES:
            return "VH"
        return "VH" if a("1.5") in YES else "H"
    q2 = a("1.2")
    if q2 in ("SN", "NI"):
        return "H"
    q3 = a("1.3")
    if q2 in YES:
        if q3 in YES:
            return "H" if a("1.5") in YES else "LE"
        if q3 == "WN":
            return "H" if a("1.5") in YES else "SC"
        return "H"
    if q3 in YES + ("WN",):
        return "H" if a("1.5") in YES else "SC"
    return "H"


def _re_caixa_e(a):
    q3 = a("2.3")
    if q3 == "SY":
        return "H"
    q4 = a("2.4")
    if q4 == "SY":
        return "H"
    if q3 in NO:
        return "L" if q4 in NO else "SC"
    return "SC"


def re_d2(a):
    q1, q2 = a("2.1"), a("2.2")
    sobe = {"L": "SC", "SC": "H", "H": "VH"}
    if q1 in YES:
        if q2 in NO:
            return "L"
        e = _re_caixa_e(a)
        return e if q2 in ("WY", "NI") else sobe[e]
    if q1 in ("WN", "NI"):
        if q2 in NO:
            return "SC"
        e = _re_caixa_e(a)
        if q2 in ("WY", "NI"):
            return "SC" if e == "L" else "H"
        return "H" if e == "L" else "VH"
    # SN
    if q2 in NO:
        return "H"
    if q2 == "SY":
        return "VH"
    return "H" if _re_caixa_e(a) == "L" else "VH"


def re_d3(a):
    q1 = a("3.1")
    if q1 in YES:
        pa = "L"
    elif q1 == "NI":
        pa = "SC"
    else:
        pa = "H" if a("3.2") in NO else "SC"
    q3 = a("3.3")
    if q3 in NO:
        pb = "L"
    elif q3 == "NI":
        pb = "SC"
    else:
        q4 = a("3.4")
        if q4 in NO:
            pb = "L"
        elif q4 == "NI":
            pb = "SC"
        else:
            pb = "H" if a("3.5") in YES else "SC"
    if pa == "L" and pb == "L":
        return "L"
    if "H" not in (pa, pb):
        return "SC"
    if a("3.6") in YES:
        return "SC"
    q7 = a("3.7")
    if q7 in YES:
        return "SC"
    return "VH" if q7 == "SN" else "H"


def re_d4(a):
    q1 = a("4.1")
    if q1 in NO:
        return "L"
    if q1 == "NI":
        return "SC"
    return "SC" if a("4.2") in YES else "H"


def re_d5(a):
    if all(a(p) in YES for p in ("5.1", "5.2", "5.3")):
        return "L"

    def q510(pior_nivel):
        return "SC" if a("5.10") in YES else pior_nivel

    def q58_59(pid):
        r = a(pid)
        if r in YES:
            return "SC"
        return q510("VH" if r == "SN" else "H")

    q4 = a("5.4")
    if q4 in YES + ("NI",):
        q5 = a("5.5")
        if q5 in NO:
            q6 = a("5.6")
            return "L" if q6 == "SY" else ("H" if q6 in NO else "SC")
        return q510("VH" if q5 == "SY" else "H")
    return q58_59("5.8" if a("5.7") in YES else "5.9")


def re_d6(a):
    q1 = a("6.1")
    if q1 in YES:
        return "H"
    if q1 in NO:
        if a("6.2") in NO:
            return "L"
        q3 = a("6.3")
        return "L" if q3 in NO else ("H" if q3 == "SY" else "SC")
    if a("6.2") in NO:
        return "SC"
    return "H" if a("6.3") == "SY" else "SC"


def re_d7(a):
    if a("7.1") in YES:
        return "L"
    resp = [a(p) for p in ("7.2", "7.3", "7.4", "7.5")]
    sim = sum(r in YES for r in resp)
    if sim > 2:
        return "VH"
    if sim >= 1:
        return "H"
    if all(r in NO for r in resp):
        return "L"
    return "SC"


def robins_e_funcoes(d1):
    return {"D1": re_d1_a if d1 == "a" else re_d1_b, "D2": re_d2, "D3": re_d3, "D4": re_d4,
            "D5": re_d5, "D6": re_d6, "D7": re_d7}


def ameaca_conclusoes(valores):
    """ROBINS-E: 'Sim' se algum domínio ameaça; 'Não sei' se algum é incerto."""
    if any(v == "Sim" for v in valores):
        return "Sim"
    if any(v == "Não sei" for v in valores):
        return "Não sei"
    return "Não"


# ----------------------------------------------- QUADAS-3 e ROBIS (sem algoritmo fechado)
def sugestao_por_sinal(a, ids, nivel_incerto):
    """Tudo Y/PY -> L sugerido. Algum N/PN -> sem sugestão (avaliador decide e justifica).
    Só NI além de Y/PY -> nível de informação insuficiente/incerto sugerido."""
    resp = [a.opt(p) for p in ids]
    faltam = [p for p, r in zip(ids, resp) if r in (None, "")]
    if faltam:
        raise FaltaResposta(a.dominio, faltam[0], "responda todas as perguntas do domínio")
    validas = [r for r in resp if r != "NA"]
    if any(r in NO for r in validas):
        return None
    if any(r == "NI" for r in validas):
        return nivel_incerto
    return "L"


def quadas_geral(niveis):
    if any(n == "H" for n in niveis):
        return "H"
    if all(n == "L" for n in niveis):
        return "L"
    return "II"


def robis_geral_sugerido(concerns, fase3):
    if all(c == "L" for c in concerns) and all(r in YES for r in fase3):
        return "L"
    return None


# ----------------------------------------------------------- validação
def validar_respostas(dominio, perguntas, respostas):
    ok = {p["id"]: p["opcoes"] for p in perguntas}
    erros = []
    for pid, v in (respostas or {}).items():
        r = v.get("resposta") if isinstance(v, dict) else v
        if pid not in ok:
            erros.append(f"{dominio}: pergunta {pid} não existe nesta ferramenta/variante")
        elif r not in ok[pid]:
            erros.append(f"{dominio}: resposta {r!r} inválida para {pid} (aceitas: {'/'.join(ok[pid])})")
    return erros
