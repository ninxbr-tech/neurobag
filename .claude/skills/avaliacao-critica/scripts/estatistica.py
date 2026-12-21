"""Recálculo estatístico dos resultados publicados (só biblioteca padrão).

Métodos e referências (detalhes em references/estatistica.md):
  proporção: IC de Wilson (escore) — Newcombe, Stat Med 1998;17:857.
  diferença de proporções: método 10 (híbrido de escore) — Newcombe, Stat Med 1998;17:873.
  RR e OR: IC no log (Katz; Woolf), correção de 0,5 se houver célula zero.
  NNT/NNH e IC: Altman, BMJ 1998;317:1309. Tempo até o evento: Altman & Andersen, BMJ 1999;319:1492.
  Fisher exato bicaudal e índice de fragilidade: Walsh et al., J Clin Epidemiol 2014;67:622.
  p a partir do IC e IC a partir do p: Altman & Bland, BMJ 2011;343:d2304 e d2090
    (aqui com a normal exata em vez da aproximação dos artigos).
  acurácia: Se, Sp, VPP e VPN com Wilson; RV com IC no log — Simel et al., J Clin Epidemiol 1991;44:763.
  metanálise: DerSimonian & Laird 1986; I² (Higgins 2003); intervalo de predição com t(k-2)
    (Higgins, Thompson & Spiegelhalter 2009).
  E-value: VanderWeele & Ding, Ann Intern Med 2017;167:268.
"""

import math
from statistics import NormalDist

N01 = NormalDist()


def z_de(nivel=0.95):
    return N01.inv_cdf(1 - (1 - nivel) / 2)


Z = z_de()


# ------------------------------------------------------------ funções especiais
def _betacf(a, b, x, it=300, eps=3e-16):
    tiny = 1e-300
    qab, qap, qam = a + b, a + 1, a - 1
    c, d = 1.0, 1 - qab * x / qap
    d = 1 / (d if abs(d) > tiny else tiny)
    h = d
    for m in range(1, it + 1):
        m2 = 2 * m
        aa = m * (b - m) * x / ((qam + m2) * (a + m2))
        d = 1 + aa * d
        d = 1 / (d if abs(d) > tiny else tiny)
        c = 1 + aa / c if abs(1 + aa / c) > tiny else tiny
        h *= d * c
        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))
        d = 1 + aa * d
        d = 1 / (d if abs(d) > tiny else tiny)
        c = 1 + aa / c if abs(1 + aa / c) > tiny else tiny
        delta = d * c
        h *= delta
        if abs(delta - 1) < eps:
            break
    return h


def beta_reg(a, b, x):
    """Beta incompleta regularizada I_x(a, b)."""
    if x <= 0:
        return 0.0
    if x >= 1:
        return 1.0
    ln = math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b) + a * math.log(x) + b * math.log(1 - x)
    if x < (a + 1) / (a + b + 2):
        return math.exp(ln) * _betacf(a, b, x) / a
    return 1 - math.exp(ln) * _betacf(b, a, 1 - x) / b


def t_cdf(t, df):
    x = df / (df + t * t)
    p = 0.5 * beta_reg(df / 2, 0.5, x)
    return 1 - p if t > 0 else p


def t_quantil(p, df):
    lo, hi = -1e3, 1e3
    for _ in range(200):
        mid = (lo + hi) / 2
        if t_cdf(mid, df) < p:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def gama_sup_reg(a, x):
    """Gama incompleta superior regularizada Q(a, x)."""
    if x <= 0:
        return 1.0
    gln = math.lgamma(a)
    if x < a + 1:
        ap, s, d = a, 1 / a, 1 / a
        for _ in range(1000):
            ap += 1
            d *= x / ap
            s += d
            if abs(d) < abs(s) * 1e-15:
                break
        return 1 - s * math.exp(-x + a * math.log(x) - gln)
    tiny = 1e-300
    b = x + 1 - a
    c, d = 1 / tiny, 1 / b
    h = d
    for i in range(1, 1000):
        an = -i * (i - a)
        b += 2
        d = an * d + b
        d = 1 / (d if abs(d) > tiny else tiny)
        c = b + an / c
        c = c if abs(c) > tiny else tiny
        delta = d * c
        h *= delta
        if abs(delta - 1) < 1e-15:
            break
    return math.exp(-x + a * math.log(x) - gln) * h


def qui2_sf(x, df):
    return gama_sup_reg(df / 2, x / 2)


# ------------------------------------------------------------ proporções
def wilson(x, n, z=Z):
    if n <= 0:
        raise ValueError("n deve ser positivo")
    p = x / n
    den = 1 + z * z / n
    centro = (p + z * z / (2 * n)) / den
    meia = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    lo = 0.0 if x == 0 else max(0.0, centro - meia)
    hi = 1.0 if x == n else min(1.0, centro + meia)
    return p, lo, hi


def newcombe_diferenca(x1, n1, x2, n2, z=Z):
    """p1 - p2 com IC pelo método 10 de Newcombe (1998)."""
    p1, l1, u1 = wilson(x1, n1, z)
    p2, l2, u2 = wilson(x2, n2, z)
    d = p1 - p2
    lo = d - math.sqrt((p1 - l1) ** 2 + (u2 - p2) ** 2)
    hi = d + math.sqrt((u1 - p1) ** 2 + (p2 - l2) ** 2)
    return d, lo, hi


def _corrige(a, b, c, d):
    if 0 in (a, b, c, d):
        return a + 0.5, b + 0.5, c + 0.5, d + 0.5, True
    return a, b, c, d, False


def risco_relativo(x1, n1, x2, n2, z=Z):
    a, b, c, d, corr = _corrige(x1, n1 - x1, x2, n2 - x2)
    rr = (a / (a + b)) / (c / (c + d))
    se = math.sqrt(1 / a - 1 / (a + b) + 1 / c - 1 / (c + d))
    return rr, rr * math.exp(-z * se), rr * math.exp(z * se), corr


def odds_ratio(x1, n1, x2, n2, z=Z):
    a, b, c, d, corr = _corrige(x1, n1 - x1, x2, n2 - x2)
    orr = (a * d) / (b * c)
    se = math.sqrt(1 / a + 1 / b + 1 / c + 1 / d)
    return orr, orr * math.exp(-z * se), orr * math.exp(z * se), corr


# ------------------------------------------------------------ Fisher e fragilidade
def _hiper_log(a, r1, c1, n):
    """log P(X=a) na hipergeométrica com margens r1 (linha 1), c1 (coluna 1), n."""
    lc = lambda n_, k: math.lgamma(n_ + 1) - math.lgamma(k + 1) - math.lgamma(n_ - k + 1)  # noqa: E731
    return lc(c1, a) + lc(n - c1, r1 - a) - lc(n, r1)


def fisher_bicaudal(a, b, c, d):
    """p bicaudal do teste exato de Fisher para [[a, b], [c, d]]."""
    r1, c1, n = a + b, a + c, a + b + c + d
    lo, hi = max(0, r1 + c1 - n), min(r1, c1)
    lp_obs = _hiper_log(a, r1, c1, n)
    tot = 0.0
    for k in range(lo, hi + 1):
        lp = _hiper_log(k, r1, c1, n)
        if lp <= lp_obs + 1e-7:
            tot += math.exp(lp)
    return min(1.0, tot)


def indice_fragilidade(x1, n1, x2, n2, alfa=0.05):
    """Walsh 2014: soma eventos ao grupo com menos eventos (tirando não eventos do mesmo
    grupo) até p de Fisher >= alfa. Devolve None se o resultado já não é significativo."""
    p = fisher_bicaudal(x1, n1 - x1, x2, n2 - x2)
    if p >= alfa:
        return {"aplicavel": False, "p_fisher": p, "indice": None}
    menor = 1 if (x1 < x2 or (x1 == x2 and x1 / n1 <= x2 / n2)) else 2
    a, c = x1, x2
    passos = 0
    while p < alfa:
        if menor == 1:
            a += 1
            if a > n1:
                break
        else:
            c += 1
            if c > n2:
                break
        passos += 1
        p = fisher_bicaudal(a, n1 - a, c, n2 - c)
    return {"aplicavel": True, "p_fisher": fisher_bicaudal(x1, n1 - x1, x2, n2 - x2), "indice": passos,
            "grupo_alterado": "intervenção" if menor == 1 else "controle", "p_final": p}


# ------------------------------------------------------------ NNT
def nnt_de_diferenca(dr, lo, hi, desfecho_ruim=True):
    """dr = risco(intervenção) - risco(controle). Devolve NNT/NNH e IC (Altman 1998)."""
    b, blo, bhi = (-dr, -hi, -lo) if desfecho_ruim else (dr, lo, hi)  # b > 0 = benefício
    inf = math.inf
    if b == 0:
        ponto = {"tipo": "nenhum", "valor": inf}
    else:
        ponto = {"tipo": "NNT" if b > 0 else "NNH", "valor": 1 / abs(b)}
    if blo > 0:
        ic = {"tipo": "NNT", "de": 1 / bhi, "ate": 1 / blo, "cruza_zero": False}
    elif bhi < 0:
        ic = {"tipo": "NNH", "de": 1 / abs(blo), "ate": 1 / abs(bhi), "cruza_zero": False}
    else:
        ic = {"tipo": "misto", "nnt_de": (1 / bhi) if bhi > 0 else inf,
              "nnh_de": (1 / abs(blo)) if blo < 0 else inf, "cruza_zero": True}
    return {**ponto, "ic": ic}


def nnt_tempo(hr, hr_lo, hr_hi, s_controle, desfecho_ruim=True):
    """Altman & Andersen 1999: NNT = 1 / (S_c(t)^HR - S_c(t)) num tempo t fixo.
    HR do evento (desfecho ruim): HR < 1 = benefício."""
    def nnt(h):
        dif = s_controle ** h - s_controle
        return math.inf if dif == 0 else 1 / dif
    v, a, b = nnt(hr), nnt(hr_lo), nnt(hr_hi)
    return {"valor": v, "limites": sorted([a, b], key=lambda x: (x < 0, abs(x))),
            "s_controle": s_controle,
            "nota": "valor positivo = NNT (benefício); negativo = NNH (dano)"}


# ------------------------------------------------------------ coerência IC x p
def p_de_ic(est, lo, hi, razao=True, z=Z):
    if razao:
        if min(est, lo, hi) <= 0:
            raise ValueError("medida de razão precisa de valores positivos")
        e, se = math.log(est), (math.log(hi) - math.log(lo)) / (2 * z)
    else:
        e, se = est, (hi - lo) / (2 * z)
    zz = e / se
    return 2 * (1 - N01.cdf(abs(zz))), se


def ic_de_p(est, p, razao=True, z=Z):
    zz = N01.inv_cdf(1 - p / 2)
    e = math.log(est) if razao else est
    se = abs(e) / zz
    lo, hi = e - z * se, e + z * se
    return (math.exp(lo), math.exp(hi)) if razao else (lo, hi)


def coerencia(est, lo, hi, p_publicado=None, razao=True):
    p_calc, se = p_de_ic(est, lo, hi, razao)
    nulo = 1 if razao else 0
    ic_exclui = not (lo <= nulo <= hi)
    alertas = []
    if razao:
        assim = abs(math.log(est) - (math.log(lo) + math.log(hi)) / 2) / se
    else:
        assim = abs(est - (lo + hi) / 2) / se
    if assim > 0.25:
        alertas.append("IC assimétrico em relação à estimativa: o método pode não ser de Wald ou há erro de transcrição.")
    if p_publicado is not None:
        if (p_publicado < 0.05) != ic_exclui:
            alertas.append("O p publicado e o IC discordam sobre a significância a 5%.")
        elif p_calc > 0 and p_publicado > 0 and abs(math.log10(p_calc) - math.log10(p_publicado)) > 1 and max(p_calc, p_publicado) > 0.001:
            alertas.append("O p recalculado pelo IC difere do publicado em mais de uma ordem de grandeza.")
    return {"p_recalculado": p_calc, "ic_exclui_nulo": ic_exclui, "alertas": alertas}


# ------------------------------------------------------------ desfecho binário completo
def binario(ev_int, n_int, ev_ctrl, n_ctrl, desfecho_ruim=True, ensaio_randomizado=True):
    ri, ri_lo, ri_hi = wilson(ev_int, n_int)
    rc, rc_lo, rc_hi = wilson(ev_ctrl, n_ctrl)
    dr, dr_lo, dr_hi = newcombe_diferenca(ev_int, n_int, ev_ctrl, n_ctrl)
    rr, rr_lo, rr_hi, corr = risco_relativo(ev_int, n_int, ev_ctrl, n_ctrl)
    orr, or_lo, or_hi, _ = odds_ratio(ev_int, n_int, ev_ctrl, n_ctrl)
    out = {
        "risco_intervencao": [ri, ri_lo, ri_hi],
        "risco_controle": [rc, rc_lo, rc_hi],
        "diferenca_risco": [dr, dr_lo, dr_hi],
        "rr": [rr, rr_lo, rr_hi],
        "rrr": [1 - rr, 1 - rr_hi, 1 - rr_lo],
        "or": [orr, or_lo, or_hi],
        "nnt": nnt_de_diferenca(dr, dr_lo, dr_hi, desfecho_ruim),
        "p_fisher": fisher_bicaudal(ev_int, n_int - ev_int, ev_ctrl, n_ctrl - ev_ctrl),
        "correcao_zero": corr,
    }
    if ensaio_randomizado:
        out["fragilidade"] = indice_fragilidade(ev_int, n_int, ev_ctrl, n_ctrl)
    return out


# ------------------------------------------------------------ contínuo
def diferenca_medias(m1, dp1, n1, m2, dp2, n2, z=None):
    """Diferença de médias (1 - 2) com IC de Welch."""
    v1, v2 = dp1 ** 2 / n1, dp2 ** 2 / n2
    se = math.sqrt(v1 + v2)
    gl = (v1 + v2) ** 2 / (v1 ** 2 / (n1 - 1) + v2 ** 2 / (n2 - 1))
    t = t_quantil(0.975, gl)
    d = m1 - m2
    p = 2 * (1 - t_cdf(abs(d / se), gl))
    return {"dm": [d, d - t * se, d + t * se], "gl": gl, "p": p}


def compara_mcid(est, lo, hi, mcid):
    """Compara efeito (em escala de diferença, com benefício positivo) com a MCID."""
    if lo >= mcid:
        return "IC inteiro acima da diferença clinicamente importante"
    if est >= mcid:
        return "Estimativa acima da diferença clinicamente importante, mas o IC inclui valores menores"
    if hi >= mcid:
        return "Estimativa abaixo da diferença clinicamente importante; o IC ainda a inclui"
    return "IC inteiro abaixo da diferença clinicamente importante"


# ------------------------------------------------------------ acurácia
def acuracia(vp, fp, fn, vn, pre_teste=None, z=Z):
    se = wilson(vp, vp + fn, z)
    sp = wilson(vn, vn + fp, z)
    vpp = wilson(vp, vp + fp, z) if vp + fp else None
    vpn = wilson(vn, vn + fn, z) if vn + fn else None
    a, b, c, d = vp, fp, fn, vn
    corr = 0 in (a, b, c, d)
    if corr:
        a, b, c, d = a + 0.5, b + 0.5, c + 0.5, d + 0.5
    sen, esp = a / (a + c), d / (b + d)
    rvp = sen / (1 - esp)
    rvn = (1 - sen) / esp
    se_p = math.sqrt(1 / a - 1 / (a + c) + 1 / b - 1 / (b + d))
    se_n = math.sqrt(1 / c - 1 / (a + c) + 1 / d - 1 / (b + d))
    prev = (vp + fn) / (vp + fp + fn + vn)
    p0 = prev if pre_teste is None else pre_teste
    odds0 = p0 / (1 - p0)
    pos = odds0 * rvp / (1 + odds0 * rvp)
    neg = odds0 * rvn / (1 + odds0 * rvn)
    return {
        "sensibilidade": list(se), "especificidade": list(sp),
        "vpp": list(vpp) if vpp else None, "vpn": list(vpn) if vpn else None,
        "rv_pos": [rvp, rvp * math.exp(-z * se_p), rvp * math.exp(z * se_p)],
        "rv_neg": [rvn, rvn * math.exp(-z * se_n), rvn * math.exp(z * se_n)],
        "prevalencia_amostra": prev, "pre_teste": p0,
        "pos_teste_positivo": pos, "pos_teste_negativo": neg, "correcao_zero": corr,
    }


# ------------------------------------------------------------ metanálise
def _estudo_efeito(e, medida):
    if all(k in e for k in ("eventos_int", "n_int", "eventos_ctrl", "n_ctrl")):
        a, n1, c, n2 = e["eventos_int"], e["n_int"], e["eventos_ctrl"], e["n_ctrl"]
        b, d = n1 - a, n2 - c
        a, b, c, d, _ = _corrige(a, b, c, d)
        if medida == "RR":
            return math.log((a / (a + b)) / (c / (c + d))), 1 / a - 1 / (a + b) + 1 / c - 1 / (c + d)
        if medida == "OR":
            return math.log(a * d / (b * c)), 1 / a + 1 / b + 1 / c + 1 / d
        if medida == "DR":
            p1, p2 = a / (a + b), c / (c + d)
            return p1 - p2, p1 * (1 - p1) / (a + b) + p2 * (1 - p2) / (c + d)
        raise ValueError("para dados 2x2 use medida RR, OR ou DR")
    razao = medida in ("RR", "OR", "HR")
    est, lo, hi = e["estimativa"], e["ic_inf"], e["ic_sup"]
    if razao:
        return math.log(est), ((math.log(hi) - math.log(lo)) / (2 * Z)) ** 2
    return est, ((hi - lo) / (2 * Z)) ** 2


def metanalise(estudos, medida="RR"):
    ys, vs = zip(*[_estudo_efeito(e, medida) for e in estudos])
    k = len(ys)
    w = [1 / v for v in vs]
    sw = sum(w)
    mu_f = sum(wi * yi for wi, yi in zip(w, ys)) / sw
    se_f = math.sqrt(1 / sw)
    q = sum(wi * (yi - mu_f) ** 2 for wi, yi in zip(w, ys))
    gl = k - 1
    c = sw - sum(wi * wi for wi in w) / sw
    tau2 = max(0.0, (q - gl) / c) if c > 0 else 0.0
    ws = [1 / (v + tau2) for v in vs]
    sws = sum(ws)
    mu = sum(wi * yi for wi, yi in zip(ws, ys)) / sws
    se = math.sqrt(1 / sws)
    i2 = max(0.0, (q - gl) / q) if q > 0 else 0.0
    razao = medida in ("RR", "OR", "HR")
    tr = math.exp if razao else (lambda x: x)
    out = {
        "k": k, "medida": medida,
        "fixo": [tr(mu_f), tr(mu_f - Z * se_f), tr(mu_f + Z * se_f)],
        "aleatorio": [tr(mu), tr(mu - Z * se), tr(mu + Z * se)],
        "p_aleatorio": 2 * (1 - N01.cdf(abs(mu / se))),
        "q": q, "gl": gl, "p_q": qui2_sf(q, gl) if gl > 0 else None,
        "tau2": tau2, "i2": i2,
        "pesos": [wi / sws for wi in ws],
        "estudos": [[tr(y), tr(y - Z * math.sqrt(v)), tr(y + Z * math.sqrt(v))] for y, v in zip(ys, vs)],
    }
    if k >= 3:
        t = t_quantil(0.975, k - 2)
        m = t * math.sqrt(tau2 + se * se)
        out["predicao"] = [tr(mu - m), tr(mu + m)]
    return out


# ------------------------------------------------------------ E-value
def _rr_aprox(x, medida, desfecho_raro):
    if medida == "RR" or (medida in ("OR", "HR") and desfecho_raro):
        return x
    if medida == "OR":
        return math.sqrt(x)
    if medida == "HR":
        return (1 - 0.5 ** math.sqrt(x)) / (1 - 0.5 ** math.sqrt(1 / x))
    raise ValueError("medida deve ser RR, OR ou HR")


def _e(rr):
    rr = 1 / rr if rr < 1 else rr
    return rr + math.sqrt(rr * (rr - 1))


def e_value(est, lo=None, hi=None, medida="RR", desfecho_raro=True):
    rr = _rr_aprox(est, medida, desfecho_raro)
    out = {"e_estimativa": _e(rr)}
    if lo is not None and hi is not None:
        rlo, rhi = _rr_aprox(lo, medida, desfecho_raro), _rr_aprox(hi, medida, desfecho_raro)
        if rlo <= 1 <= rhi:
            out["e_ic"] = 1.0
        else:
            out["e_ic"] = _e(rlo if rr > 1 else rhi)
    return out


# ------------------------------------------------------------ entrada da skill
def analisar(entrada):
    """Recebe a seção 'estatistica' do JSON da avaliação e devolve os resultados."""
    res = {"binarios": [], "estimativas": [], "continuos": [], "acuracia": [], "metanalise": [], "e_value": []}
    for b in entrada.get("binarios", []):
        r = binario(b["eventos_int"], b["n_int"], b["eventos_ctrl"], b["n_ctrl"],
                    b.get("desfecho_ruim", True), b.get("ensaio_randomizado", True))
        pub = b.get("publicado")
        if pub and all(k in pub for k in ("estimativa", "ic_inf", "ic_sup")):
            med = pub.get("medida", "RR").upper()
            ref = {"RR": r["rr"], "OR": r["or"], "DR": r["diferenca_risco"]}.get(med)
            r["comparacao"] = {"medida": med, "publicado": [pub["estimativa"], pub["ic_inf"], pub["ic_sup"]],
                               "recalculado": ref,
                               "coerencia": coerencia(pub["estimativa"], pub["ic_inf"], pub["ic_sup"],
                                                      pub.get("p"), med != "DR")}
            if ref is not None and abs(ref[0] - pub["estimativa"]) > max(0.02, 0.05 * abs(pub["estimativa"])):
                r["comparacao"]["alerta"] = ("Estimativa recalculada difere da publicada. Verifique se a publicada é "
                                             "ajustada, de outro modelo ou de outro denominador.")
        if b.get("mcid") is not None:
            dr = r["diferenca_risco"]
            sinal = -1 if b.get("desfecho_ruim", True) else 1
            lo, hi = sorted([sinal * dr[1], sinal * dr[2]])
            r["mcid"] = {"valor": b["mcid"], "leitura": compara_mcid(sinal * dr[0], lo, hi, b["mcid"])}
        res["binarios"].append({**b, "resultado": r})
    for e in entrada.get("estimativas", []):
        med = e.get("medida", "HR").upper()
        razao = med in ("RR", "OR", "HR", "IRR", "RC")
        r = {"coerencia": coerencia(e["estimativa"], e["ic_inf"], e["ic_sup"], e.get("p"), razao)}
        if e.get("s_controle") is not None and med == "HR":
            r["nnt_tempo"] = nnt_tempo(e["estimativa"], e["ic_inf"], e["ic_sup"], e["s_controle"])
        if e.get("mcid") is not None and not razao:
            lo, hi = sorted([e["ic_inf"], e["ic_sup"]])
            sinal = e.get("sinal_beneficio", 1)
            lo, hi = sorted([sinal * lo, sinal * hi])
            r["mcid"] = {"valor": e["mcid"], "leitura": compara_mcid(sinal * e["estimativa"], lo, hi, e["mcid"])}
        res["estimativas"].append({**e, "resultado": r})
    for c in entrada.get("continuos", []):
        r = diferenca_medias(c["media_int"], c["dp_int"], c["n_int"], c["media_ctrl"], c["dp_ctrl"], c["n_ctrl"])
        if c.get("mcid") is not None:
            sinal = c.get("sinal_beneficio", 1)
            lo, hi = sorted([sinal * r["dm"][1], sinal * r["dm"][2]])
            r["mcid"] = {"valor": c["mcid"], "leitura": compara_mcid(sinal * r["dm"][0], lo, hi, c["mcid"])}
        res["continuos"].append({**c, "resultado": r})
    for a in entrada.get("acuracia", []):
        res["acuracia"].append({**a, "resultado": acuracia(a["vp"], a["fp"], a["fn"], a["vn"], a.get("pre_teste"))})
    for m in entrada.get("metanalise", []):
        res["metanalise"].append({**m, "resultado": metanalise(m["estudos"], m.get("medida", "RR").upper())})
    for e in entrada.get("e_value", []):
        res["e_value"].append({**e, "resultado": e_value(e["estimativa"], e.get("ic_inf"), e.get("ic_sup"),
                                                          e.get("medida", "RR").upper(), e.get("desfecho_raro", True))})
    return res
