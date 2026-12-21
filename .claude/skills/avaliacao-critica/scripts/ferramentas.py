"""Estrutura das ferramentas de risco de viés usadas pela skill.

Cada ferramenta lista domínios e perguntas sinalizadoras com:
  id     número oficial da pergunta;
  en     texto oficial em inglês (RoB 2, ROBINS-I V2 e ROBINS-E, licença
         CC BY-NC-ND 4.0, reproduzido sem alteração) ou paráfrase curta em
         inglês (QUADAS-3 e ROBIS, cujos documentos não declaram licença);
  pt     rótulo curto em português, escrito pela NeuroBag (não é tradução);
  opcoes conjunto de respostas aceitas.

Os algoritmos que transformam respostas em julgamentos ficam em algoritmos.py.
"""

# Conjuntos de respostas ---------------------------------------------------
YN = ("Y", "PY", "PN", "N", "NI")
YN4 = ("Y", "PY", "PN", "N")
NAYN = ("NA", "Y", "PY", "PN", "N", "NI")
NAYN4 = ("NA", "Y", "PY", "PN", "N")
YWS = ("Y", "PY", "WN", "SN", "NI")
NAYWS = ("NA", "Y", "PY", "WN", "SN", "NI")
NAYWS4 = ("NA", "Y", "PY", "WN", "SN")
SYWY = ("SY", "WY", "PN", "N", "NI")
NASYWY = ("NA", "SY", "WY", "PN", "N", "NI")

RESPOSTAS = {
    "Y": "Sim",
    "PY": "Provavelmente sim",
    "PN": "Provavelmente não",
    "N": "Não",
    "NI": "Sem informação",
    "NA": "Não se aplica",
    "SY": "Sim, com impacto forte",
    "WY": "Sim, com impacto pequeno",
    "WN": "Não, mas sem impacto relevante",
    "SN": "Não, com impacto relevante",
}

NIVEIS = {
    "L": ("Baixo", "Low"),
    "LE": ("Baixo, exceto confusão não controlada", "Low (except for concerns about uncontrolled confounding)"),
    "SC": ("Algumas preocupações", "Some concerns"),
    "M": ("Moderado", "Moderate"),
    "H": ("Alto", "High"),
    "S": ("Grave", "Serious"),
    "C": ("Crítico", "Critical"),
    "VH": ("Muito alto", "Very high"),
    "II": ("Informação insuficiente", "Insufficient information"),
    "U": ("Incerto", "Unclear"),
}

# Ordem de gravidade usada no julgamento geral (maior = pior).
GRAVIDADE = {"L": 0, "LE": 0, "SC": 1, "M": 1, "II": 1, "U": 1, "H": 2, "S": 2, "C": 3, "VH": 3}


def q(id_, en, pt, opcoes=YN):
    return {"id": id_, "en": en, "pt": pt, "opcoes": opcoes}


# RoB 2 ---------------------------------------------------------------------
_R_D1 = [
    q("1.1", "Was the allocation sequence random?", "Sequência de alocação aleatória"),
    q("1.2", "Was the allocation sequence concealed until participants were enrolled and assigned to interventions?",
      "Sigilo da alocação até a inclusão"),
    q("1.3", "Did baseline differences between intervention groups suggest a problem with the randomization process?",
      "Diferenças de base sugerem falha na randomização"),
]

_R_D2_ATRIB = [
    q("2.1", "Were participants aware of their assigned intervention during the trial?", "Participantes sabiam o grupo"),
    q("2.2", "Were carers and people delivering the interventions aware of participants' assigned intervention during the trial?",
      "Equipe e cuidadores sabiam o grupo"),
    q("2.3", "If Y/PY/NI to 2.1 or 2.2: Were there deviations from the intended intervention that arose because of the trial context?",
      "Desvios causados pelo contexto do ensaio", NAYN),
    q("2.4", "If Y/PY to 2.3: Were these deviations likely to have affected the outcome?",
      "Desvios provavelmente afetaram o desfecho", NAYN),
    q("2.5", "If Y/PY/NI to 2.4: Were these deviations from intended intervention balanced between groups?",
      "Desvios equilibrados entre os grupos", NAYN),
    q("2.6", "Was an appropriate analysis used to estimate the effect of assignment to intervention?",
      "Análise adequada para o efeito de atribuição"),
    q("2.7", "If N/PN/NI to 2.6: Was there potential for a substantial impact (on the result) of the failure to analyse participants in the group to which they were randomized?",
      "Impacto de analisar fora do grupo randomizado", NAYN),
]

_R_D2_ADESAO = [
    q("2.1", "Were participants aware of their assigned intervention during the trial?", "Participantes sabiam o grupo"),
    q("2.2", "Were carers and people delivering the interventions aware of participants' assigned intervention during the trial?",
      "Equipe e cuidadores sabiam o grupo"),
    q("2.3", "[If applicable:] If Y/PY/NI to 2.1 or 2.2: Were important non-protocol interventions balanced across intervention groups?",
      "Cointervenções relevantes equilibradas", NAYN),
    q("2.4", "[If applicable:] Were there failures in implementing the intervention that could have affected the outcome?",
      "Falhas de implementação que afetaram o desfecho", NAYN),
    q("2.5", "[If applicable:] Was there non-adherence to the assigned intervention regimen that could have affected participants' outcomes?",
      "Não adesão que afetou o desfecho", NAYN),
    q("2.6", "If N/PN/NI to 2.3, or Y/PY/NI to 2.4 or 2.5: Was an appropriate analysis used to estimate the effect of adhering to the intervention?",
      "Análise adequada para o efeito de adesão", NAYN),
]

_R_D3 = [
    q("3.1", "Were data for this outcome available for all, or nearly all, participants randomized?",
      "Dados do desfecho para todos ou quase todos"),
    q("3.2", "If N/PN/NI to 3.1: Is there evidence that the result was not biased by missing outcome data?",
      "Evidência de que a falta não enviesou", NAYN4),
    q("3.3", "If N/PN to 3.2: Could missingness in the outcome depend on its true value?",
      "A falta pode depender do valor verdadeiro", NAYN),
    q("3.4", "If Y/PY/NI to 3.3: Is it likely that missingness in the outcome depended on its true value?",
      "Provável que a falta dependeu do valor", NAYN),
]

_R_D4 = [
    q("4.1", "Was the method of measuring the outcome inappropriate?", "Método de medida inadequado"),
    q("4.2", "Could measurement or ascertainment of the outcome have differed between intervention groups?",
      "Medida pode ter diferido entre grupos"),
    q("4.3", "If N/PN/NI to 4.1 and 4.2: Were outcome assessors aware of the intervention received by study participants?",
      "Avaliadores sabiam a intervenção", NAYN),
    q("4.4", "If Y/PY/NI to 4.3: Could assessment of the outcome have been influenced by knowledge of intervention received?",
      "Avaliação poderia ser influenciada", NAYN),
    q("4.5", "If Y/PY/NI to 4.4: Is it likely that assessment of the outcome was influenced by knowledge of intervention received?",
      "Provável que a avaliação foi influenciada", NAYN),
]

_R_D5 = [
    q("5.1", "Were the data that produced this result analysed in accordance with a pre-specified analysis plan that was finalized before unblinded outcome data were available for analysis?",
      "Análise segue plano pré-especificado"),
    q("5.2", "Is the numerical result being assessed likely to have been selected, on the basis of the results, from... multiple eligible outcome measurements (e.g. scales, definitions, time points) within the outcome domain?",
      "Escolhido entre várias medidas do desfecho"),
    q("5.3", "Is the numerical result being assessed likely to have been selected, on the basis of the results, from... multiple eligible analyses of the data?",
      "Escolhido entre várias análises"),
]


def _troca(lista, novos):
    """Copia uma lista de perguntas trocando as que têm o mesmo id."""
    por_id = {p["id"]: p for p in novos}
    return [por_id.get(p["id"], p) for p in lista]


_C_D1A = [
    q("1a.1", "Was the allocation sequence random?", "Sequência de alocação aleatória"),
    q("1a.2", "Was the allocation sequence concealed until clusters were enrolled and assigned to interventions?",
      "Sigilo da alocação até a inclusão dos clusters"),
    q("1a.3", "Did baseline differences between intervention groups suggest a problem with the randomization process?",
      "Diferenças de base sugerem falha na randomização"),
]
_C_D1B = [
    q("1b.1", "Were all the individual participants identified and recruited (if appropriate) before randomization of clusters?",
      "Participantes recrutados antes de sortear os clusters"),
    q("1b.2", "If N/PN/NI to 1b.1: Is it likely that selection of individual participants was affected by knowledge of the intervention assigned to the cluster?",
      "Seleção influenciada por saber o braço do cluster", NAYN),
    q("1b.3", "Were there baseline imbalances that suggest differential identification or recruitment of individual participants between intervention groups?",
      "Desequilíbrios sugerem recrutamento diferencial"),
]
_C_D2_ATRIB = [
    q("2.1a", "Were participants aware that they were in a trial?", "Participantes sabiam que estavam num ensaio"),
    q("2.1b", "If Y/PY/NI to 2.1a: Were participants aware of their assigned intervention during the trial?",
      "Participantes sabiam o grupo", NAYN),
    _R_D2_ATRIB[1],
    q("2.3", "If Y/PY/NI to 2.1b or 2.2: Were there deviations from the intended intervention that arose because of the trial context?",
      "Desvios causados pelo contexto do ensaio", NAYN),
] + _R_D2_ATRIB[3:]
_C_D3 = [
    q("3.1a", "Were data for this outcome available for all clusters that recruited participants?",
      "Dados de todos os clusters que recrutaram"),
    q("3.1b", "Were data for this outcome available for all, or nearly all, participants within clusters?",
      "Dados de quase todos dentro dos clusters"),
    q("3.2", "If N/PN/NI to 3.1a or 3.1b: Is there evidence that the result was not biased by missing data?",
      "Evidência de que a falta não enviesou", NAYN4),
] + _R_D3[2:]
_C_D4 = _R_D4[:2] + [
    q("4.3a", "If N/PN/NI to 4.1 and 4.2: Were outcome assessors aware that a trial was taking place?",
      "Avaliadores sabiam que havia um ensaio", NAYN),
    q("4.3b", "If Y/PY/NI to 4.3a: Were outcome assessors aware of the intervention received by study participants?",
      "Avaliadores sabiam a intervenção", NAYN),
    q("4.4", "If Y/PY/NI to 4.3b: Could assessment of the outcome have been influenced by knowledge of intervention received?",
      "Avaliação poderia ser influenciada", NAYN),
    _R_D4[4],
]

_X_DS = [
    q("S.1", "Was the number of participants allocated to each of the two sequences equal or nearly equal?",
      "Sequências com números iguais ou quase"),
    q("S.2", "If N/PN/NI to S.1: Were period effects accounted for in the analysis?",
      "Efeito de período considerado na análise", NAYN),
    q("S.3", "Was there sufficient time for any carryover effects to have disappeared before outcome assessment in the second period?",
      "Tempo suficiente para o efeito residual sumir"),
]
_X_D2_ATRIB = _troca(_R_D2_ATRIB, [
    q("2.1", "Were participants aware of their assigned intervention during each period of the trial?",
      "Participantes sabiam o grupo em cada período"),
    q("2.2", "Were carers and people delivering the interventions aware of participants' assigned intervention during each period of the trial?",
      "Equipe sabia o grupo em cada período"),
])
_X_D2_ADESAO = _troca(_R_D2_ADESAO, [
    q("2.1", "Were participants aware of their assigned intervention during each period of the trial?",
      "Participantes sabiam o grupo em cada período"),
    q("2.2", "Were carers and people delivering the interventions aware of participants' assigned intervention during each period of the trial?",
      "Equipe sabia o grupo em cada período"),
    q("2.3", "[If applicable:] If Y/PY/NI to 2.1 or 2.2: Were important non-protocol interventions balanced between interventions?",
      "Cointervenções relevantes equilibradas", NAYN),
])
_X_D4 = _troca(_R_D4, [
    q("4.2", "Could measurement or ascertainment of the outcome have differed between interventions within each sequence?",
      "Medida pode ter diferido entre intervenções"),
])
_X_D5 = _R_D5 + [
    q("5.4", "Is a result based on data from both periods sought, but unavailable on the basis of carryover having been identified?",
      "Só o 1º período relatado por efeito residual"),
]


def dom(id_, nome, perguntas, nome_en=""):
    return {"id": id_, "nome": nome, "nome_en": nome_en, "perguntas": perguntas}


D_R1 = ("D1", "Processo de randomização", "Bias arising from the randomization process")
D_R2 = ("D2", "Desvios das intervenções pretendidas", "Bias due to deviations from intended interventions")
D_R3 = ("D3", "Dados faltantes do desfecho", "Bias due to missing outcome data")
D_R4 = ("D4", "Mensuração do desfecho", "Bias in measurement of the outcome")
D_R5 = ("D5", "Seleção do resultado relatado", "Bias in selection of the reported result")


def _d(t, perguntas, id_=None):
    return dom(id_ or t[0], t[1], perguntas, t[2])


ROB2 = {
    "nome": "RoB 2",
    "titulo": "Revised Cochrane risk-of-bias tool for randomized trials",
    "niveis": ("L", "SC", "H"),
    "licenca": "CC BY-NC-ND 4.0",
    "url": "https://www.riskofbias.info/welcome/rob-2-0-tool",
    "citacao": "Sterne JAC et al. RoB 2: a revised tool for assessing risk of bias in randomised trials. BMJ 2019;366:l4898. doi:10.1136/bmj.l4898",
    "variantes": {
        "paralelo": {
            "versao": "22 de agosto de 2019",
            "dominios": {
                "atribuicao": [_d(D_R1, _R_D1), _d(D_R2, _R_D2_ATRIB), _d(D_R3, _R_D3), _d(D_R4, _R_D4), _d(D_R5, _R_D5)],
                "adesao": [_d(D_R1, _R_D1), _d(D_R2, _R_D2_ADESAO), _d(D_R3, _R_D3), _d(D_R4, _R_D4), _d(D_R5, _R_D5)],
            },
        },
        "cluster": {
            "versao": "18 de março de 2021 (RoB 2 CRT)",
            "dominios": {
                "atribuicao": [
                    dom("D1a", "Processo de randomização", _C_D1A, "Bias arising from the randomization process"),
                    dom("D1b", "Momento do recrutamento dos participantes", _C_D1B,
                        "Bias arising from the timing of identification or recruitment of participants"),
                    _d(D_R2, _C_D2_ATRIB), _d(D_R3, _C_D3), _d(D_R4, _C_D4), _d(D_R5, _R_D5)],
                "adesao": [
                    dom("D1a", "Processo de randomização", _C_D1A, "Bias arising from the randomization process"),
                    dom("D1b", "Momento do recrutamento dos participantes", _C_D1B,
                        "Bias arising from the timing of identification or recruitment of participants"),
                    _d(D_R2, _R_D2_ADESAO), _d(D_R3, _C_D3), _d(D_R4, _C_D4), _d(D_R5, _R_D5)],
            },
        },
        "crossover": {
            "versao": "18 de março de 2021 (RoB 2 crossover)",
            "dominios": {
                "atribuicao": [_d(D_R1, _R_D1),
                               dom("DS", "Período e efeito residual", _X_DS, "Bias arising from period and carryover effects"),
                               _d(D_R2, _X_D2_ATRIB), _d(D_R3, _R_D3), _d(D_R4, _X_D4), _d(D_R5, _X_D5)],
                "adesao": [_d(D_R1, _R_D1),
                           dom("DS", "Período e efeito residual", _X_DS, "Bias arising from period and carryover effects"),
                           _d(D_R2, _X_D2_ADESAO), _d(D_R3, _R_D3), _d(D_R4, _X_D4), _d(D_R5, _X_D5)],
            },
        },
    },
}

# ROBINS-I V2 ----------------------------------------------------------------
_I_TRIAGEM = [
    q("B1", "Did the authors make any attempt to control for confounding in the result being assessed?",
      "Houve alguma tentativa de controlar confusão", YN4),
    q("B2", "If N/PN to B1: Is there sufficient potential for confounding that this result should not be considered further?",
      "Confusão tão provável que o resultado é descartado", ("NA",) + YN4),
    q("B3", "Was the method of measuring the outcome inappropriate?", "Método de medida do desfecho inadequado", YN4),
]
_I_D1A = [
    q("1.1", "Did the authors control for all the important confounding factors for which this was necessary?",
      "Controle de todos os confundidores importantes", YWS),
    q("1.2", "If Y/PY/WN to 1.1: Were confounding factors that were controlled for (and for which control was necessary) measured validly and reliably by the variables available in this study?",
      "Confundidores medidos de forma válida e confiável", NAYWS),
    q("1.3", "If Y/PY/WN to 1.1: Did the authors control for any post-intervention variables that could have been affected by the intervention?",
      "Ajuste para variáveis pós-intervenção", NAYN),
    q("1.4", "Did the use of negative controls, quantitative bias analysis, or other considerations, suggest serious uncontrolled confounding?",
      "Controles negativos sugerem confusão grave", YN4),
]
_I_D1B = [
    q("1.1", "Did the authors use an analysis method that was appropriate to control for time-varying as well as baseline confounding?",
      "Método adequado para confusão variável no tempo"),
    q("1.2", "If Y/PY to 1.1: Did the authors control for all the important baseline and time-varying confounding factors for which this was necessary?",
      "Controle dos confundidores basais e no tempo", NAYWS),
    q("1.3", "If Y/PY/WN to 1.2: Were confounding factors that were controlled for (and for which control was necessary) measured validly and reliably by the variables available in this study?",
      "Confundidores medidos de forma válida e confiável", NAYWS),
    q("1.4", "If N/PN/NI to 1.1: Did the authors control for time-varying factors or other variables measured after the start of intervention?",
      "Ajuste para variáveis medidas após o início", NAYN),
    q("1.5", "Did the use of negative controls, or other considerations, suggest serious uncontrolled confounding?",
      "Controles negativos sugerem confusão grave", YN4),
]
_I_D2 = [
    q("2.1", "Were the intervention strategies distinguishable at the time when follow-up would have started in the target trial?",
      "Estratégias distinguíveis no início do seguimento"),
    q("2.2", "If N/PN/NI to 2.1: Did all or nearly all outcome events occur after the intervention and comparator strategies could be distinguished?",
      "Eventos ocorreram depois de distinguir as estratégias", NAYN),
    q("2.3", "If N/PN/NI to 2.2: Did the analysis avoid problems arising from intervention strategies that are not distinguishable at the start of follow-up?",
      "Análise evitou o problema da indistinção inicial", NASYWY),
    q("2.4", "Was classification of intervention status influenced by knowledge of the outcome or risk of the outcome?",
      "Classificação influenciada pelo desfecho", SYWY),
    q("2.5", "Were further classification errors (not influenced by knowledge of the outcome or risk of the outcome) likely?",
      "Outros erros de classificação prováveis"),
]
_I_D3 = [
    q("3.1", "Did follow up in the analysis begin at the start of the intervention strategies being compared?",
      "Seguimento começou no início das estratégias", YWS),
    q("3.2", "If Y/PY to 3.1: Were outcome events during a period of follow-up after the start of the interventions excluded from the analysis?",
      "Eventos iniciais excluídos da análise", NAYN),
    q("3.3", "Was selection of participants into the study (or into the analysis) based on participant characteristics observed after the start of intervention (additional to the situations addressed in 3.1 and 3.2)?",
      "Seleção por características pós-intervenção"),
    q("3.4", "If Y/PY to 3.3: Were the post-intervention variables that influenced selection likely to be associated with intervention or a cause of intervention?",
      "Variáveis de seleção ligadas à intervenção", NAYN),
    q("3.5", "If Y/PY to 3.4: Were the post-intervention variables that influenced selection likely to be influenced by the outcome or a cause of the outcome?",
      "Variáveis de seleção ligadas ao desfecho", NAYN),
    q("3.6", "If SN to 3.1 or Y/PY to 3.5: Is it likely that the analysis corrected for all of the potential selection biases identified above?",
      "Análise corrigiu os vieses de seleção", NAYN),
    q("3.7", "If N/PN/NI to 3.6: Did sensitivity analyses demonstrate that the likely impact of the potential selection biases identified above was minimal?",
      "Sensibilidade mostra impacto mínimo", NAYN),
    q("3.8", "If N/PN/NI to 3.7: Were potential selection biases identified above sufficiently severe that the result should not be included in a quantitative synthesis?",
      "Viés tão grave que exclui da síntese", NAYN),
]
_I_D4 = [
    q("4.1", "Were complete data on intervention status available for all, or nearly all, participants?",
      "Dados completos da intervenção"),
    q("4.2", "Were complete data on the outcome available for all, or nearly all, participants?",
      "Dados completos do desfecho"),
    q("4.3", "Were complete data on important confounding variables available for all, or nearly all, participants?",
      "Dados completos dos confundidores"),
    q("4.4", "If N/PN/NI to 4.1, 4.4 or 4.4: Is the result based on a complete case analysis?",
      "Análise de casos completos", NAYN),
    q("4.5", "If Y/PY/NI to 4.4: Was exclusion from the analysis because of missing data (in intervention, confounders or the outcome) likely to be related to the true value of the outcome?",
      "Exclusão ligada ao valor verdadeiro do desfecho", NAYN),
    q("4.6", "If Y/PY/NI to 4.5: Is the relationship between the outcome and missingness likely to be explained by the variables in the analysis model?",
      "Modelo explica a relação entre falta e desfecho", NAYWS),
    q("4.7", "If N/PN to 4.4: Was the analysis based on imputing missing values?",
      "Análise com imputação", NAYN),
    q("4.8", "If Y/PY to 4.7: Is it reasonable to assume that data were 'missing at random' (MAR) or 'missing completely at random' (MCAR)?",
      "Razoável supor MAR ou MCAR", NAYN),
    q("4.9", "If Y/PY to 4.8: Was imputation performed appropriately?",
      "Imputação feita de forma adequada", NAYWS),
    q("4.10", "If N/PN/NI to 4.7: Was an appropriate alternative method used to correct for bias due to missing data?",
      "Outro método adequado de correção", NAYWS),
    q("4.11", "If PN/N/NI to 4.1, 4.2 or 4.3 AND (Y/PY/NI to 4.5 OR WN/SN/NI to 4.9 OR WN/SN/NI to 4.10): Is there evidence that the result was not biased by missing data?",
      "Evidência de que a falta não enviesou", NAYN4),
]
_I_D5 = [
    q("5.1", "Could measurement or ascertainment of the outcome have differed between intervention groups?",
      "Medida pode ter diferido entre grupos"),
    q("5.2", "Were outcome assessors aware of the intervention received by study participants?",
      "Avaliadores sabiam a intervenção"),
    q("5.3", "If Y/PY/NI to 5.2: Could assessment of the outcome have been influenced by knowledge of the intervention received?",
      "Avaliação influenciada por saber a intervenção", NASYWY),
]
_I_D6 = [
    q("6.1", "Was the result reported in accordance with an available, pre-determined analysis plan?",
      "Resultado segue plano de análise prévio"),
    q("6.2", "Is the numerical result being assessed likely to have been selected, on the basis of the results, from... multiple outcome measurements (e.g. scales, definitions, time points) within the outcome domain?",
      "Escolhido entre várias medidas do desfecho"),
    q("6.3", "Is the numerical result being assessed likely to have been selected, on the basis of the results, from... multiple analyses of the data?",
      "Escolhido entre várias análises"),
    q("6.4", "Is the numerical result being assessed likely to have been selected, on the basis of the results, from... multiple subgroups?",
      "Escolhido entre vários subgrupos"),
]

ROBINS_I = {
    "nome": "ROBINS-I V2",
    "titulo": "Risk Of Bias In Non-randomized Studies - of Interventions, Version 2 (for follow-up studies)",
    "versao": "20 de novembro de 2025 (versão ainda em consulta, sujeita a mudanças)",
    "niveis": ("LE", "L", "M", "S", "C"),
    "licenca": "CC BY-NC-ND 4.0",
    "url": "https://www.riskofbias.info/welcome/robins-i-v2",
    "citacao": "Sterne JA et al. ROBINS-I: a tool for assessing risk of bias in non-randomised studies of interventions. BMJ 2016;355:i4919. doi:10.1136/bmj.i4919 (ferramenta original; a V2 ainda não tem artigo próprio)",
    "triagem": _I_TRIAGEM,
    "dominios": {
        "A": [
            dom("D1", "Confusão", _I_D1A, "Bias due to confounding (Variant A: intention-to-treat effect)"),
            dom("D2", "Classificação das intervenções", _I_D2, "Bias in classification of interventions"),
            dom("D3", "Seleção dos participantes", _I_D3, "Bias in selection of participants into the study (or into the analysis)"),
            dom("D4", "Dados faltantes", _I_D4, "Bias due to missing data"),
            dom("D5", "Mensuração do desfecho", _I_D5, "Bias in measurement of the outcome"),
            dom("D6", "Seleção do resultado relatado", _I_D6, "Bias in selection of the reported result"),
        ],
    },
}
ROBINS_I["dominios"]["B"] = [dom("D1", "Confusão", _I_D1B, "Bias due to confounding (Variant B: per-protocol effect)")] + ROBINS_I["dominios"]["A"][1:]

# ROBINS-E ----------------------------------------------------------------
_E_TRIAGEM = [
    q("B1", "Did the authors make any attempt to control for confounding?", "Houve alguma tentativa de controlar confusão", YN4),
    q("B2", "If N/PN to B1: Is there sufficient potential for confounding that an unadjusted result should not be considered further?",
      "Confusão tão provável que o resultado é descartado", ("NA",) + YN4),
    q("B3", "Was the method of measuring exposure inappropriate?", "Método de medida da exposição inadequado", YN4),
    q("B4", "Was the method of measuring the outcome inappropriate?", "Método de medida do desfecho inadequado", YN4),
]
_E_D1A = [
    q("1.1", "Did the authors control for all the important confounding factors for which this was necessary?",
      "Controle de todos os confundidores importantes", YWS),
    q("1.2", "If Y/PY/WN to 1.1: Were confounding factors that were controlled for (and for which control was necessary) measured validly and reliably by the variables available in this study?",
      "Confundidores medidos de forma válida e confiável", NAYWS),
    q("1.3", "If Y/PY/WN to 1.1: Did the authors control for any variables after the start of the exposure period being studied that could have been affected by the exposure?",
      "Ajuste para variáveis afetadas pela exposição", NAYN),
    q("1.4", "Did the use of negative controls, or other considerations, suggest serious uncontrolled confounding?",
      "Controles negativos sugerem confusão grave", YN4),
]
_E_D1B = [
    q("1.1", "Did the authors use an analysis method that was appropriate to control for time-varying as well as baseline confounding?",
      "Método adequado para confusão variável no tempo"),
    q("1.2", "If Y/PY to 1.1: Did the authors control for all the important baseline and time-varying confounding factors for which this was necessary?",
      "Controle dos confundidores basais e no tempo", NAYWS),
    q("1.3", "If Y/PY/WN to 1.2: Were confounding factors that were controlled for (and for which control was necessary) measured validly and reliably by the variables available in this study?",
      "Confundidores medidos de forma válida e confiável", NAYWS),
    q("1.4", "If N/PN/NI to 1.1: Did the authors control for time-varying factors or other variables measured after the start of the exposure window being studied?",
      "Ajuste para variáveis medidas após o início", NAYN),
    q("1.5", "Did the use of negative controls, or other considerations, suggest uncontrolled confounding?",
      "Controles negativos sugerem confusão", YN4),
]
_E_D2_COMUM = [
    q("2.3", "If SY/WY to 2.2: Could mismeasurement or misclassification of exposure have been differential (i.e. related to the outcome or risk of the outcome)?",
      "Erro de medida diferencial", NASYWY),
    q("2.4", "If SY/WY to 2.2 and N/PN/WY to 2.3: Is non-differential measurement error likely to bias the estimated effect of exposure on outcome?",
      "Erro não diferencial enviesa o efeito", NASYWY),
]
_E_D2 = {
    "a": [q("2.1", "Does the measured exposure well-characterize the exposure metric specified to be of interest in this study?",
            "Medida representa bem a exposição de interesse", YWS),
          q("2.2", "Was the exposure likely to be measured with error, or misclassified?",
            "Exposição medida com erro", SYWY)] + _E_D2_COMUM,
    "b": [q("2.1", "Does the measured exposure (derived from measurements at multiple time points) well-characterize the exposure metric specified to be of interest in this study?",
            "Medida repetida representa bem a exposição", YWS),
          q("2.2", "Was there error in measurement, or misclassification, of the exposure, at each single time point?",
            "Erro de medida em cada momento", SYWY)] + _E_D2_COMUM,
    "c": [q("2.1", "Does the measured exposure (including changes over time) well-characterize the exposure metric specified to be of interest in this study?",
            "Medida ao longo do tempo representa a exposição", YWS),
          q("2.2", "Was there error in measurement, or misclassification, of the exposure, at each single time point?",
            "Erro de medida em cada momento", SYWY)] + _E_D2_COMUM,
}
_E_D3 = [
    q("3.1", "Did follow-up begin at (or close to) the start of the exposure window for most participants?",
      "Seguimento começou no início da janela de exposição"),
    q("3.2", "If N/PN to 3.1: Is the effect of exposure likely to be constant over the period of follow up analysed?",
      "Efeito da exposição constante no seguimento", NAYN),
    q("3.3", "Was selection of participants into the study (or into the analysis) based on participant characteristics observed after the start of the exposure window?",
      "Seleção por características após o início da exposição"),
    q("3.4", "If Y/PY to 3.3: Were these characteristics likely to be influenced by exposure or a cause of exposure?",
      "Características ligadas à exposição", NAYN),
    q("3.5", "If Y/PY to 3.4: Were these characteristics likely to be influenced by the outcome or a cause of the outcome?",
      "Características ligadas ao desfecho", NAYN),
    q("3.6", "If N/PN to 3.2 or Y/PY to 3.5: Is it likely that the analysis corrected for all of the potential selection biases identified in A and B above?",
      "Análise corrigiu os vieses de seleção", NAYN),
    q("3.7", "If N/PN to 3.2 or Y/PY to 3.5: Did sensitivity analyses demonstrate that the likely impact of the potential selection biases identified in A or B above was minimal?",
      "Sensibilidade mostra impacto mínimo", NAYWS4),
]
_E_D4 = [
    q("4.1", "Were there post-exposure interventions that were influenced by prior exposure during the follow-up period?",
      "Intervenções pós-exposição influenciadas pela exposição"),
    q("4.2", "If Y/PY to 4.1: Is it likely that the analysis corrected for the effect of post-exposure interventions that were influenced by prior exposure?",
      "Análise corrigiu essas intervenções", NAYN),
]
_E_D5 = [
    q("5.1", "Were complete data on exposure status available for all, or nearly all, participants?", "Dados completos da exposição"),
    q("5.2", "Were complete data on the outcome available for all, or nearly all, participants?", "Dados completos do desfecho"),
    q("5.3", "Were complete data on confounding variables available for all, or nearly all, participants?", "Dados completos dos confundidores"),
    q("5.4", "If N/PN/NI to 5.1, 5.2 or 5.3: Is the result based on a complete case analysis?", "Análise de casos completos", NAYN),
    q("5.5", "If Y/PY/NI: Was exclusion from the analysis because of missing data (in exposure, confounders or the outcome) likely to be related to the true value of the outcome?",
      "Exclusão ligada ao valor verdadeiro do desfecho", NASYWY),
    q("5.6", "If N/PN to 5.5: Were all or most predictors of missingness (in exposure, confounders or the outcome) included in the analysis model?",
      "Preditores da falta incluídos no modelo", NASYWY),
    q("5.7", "If N/PN to 5.4: Was the analysis based on imputing missing values?", "Análise com imputação", NAYN4),
    q("5.8", "If Y/PY to 5.7: Was imputation performed appropriately?", "Imputação feita de forma adequada", NAYWS),
    q("5.9", "If N/PN to 5.7: Was an appropriate alternative method used to correct for bias due to missing data?",
      "Outro método adequado de correção", NAYWS),
    q("5.10", "If PN/N/NI to 5.1, 5.2 or 5.3: Is there evidence that the result was not biased by missing data?",
      "Evidência de que a falta não enviesou", NAYN4),
]
_E_D6 = [
    q("6.1", "Could measurement or ascertainment of the outcome have differed between exposure groups or levels of exposure?",
      "Medida pode ter diferido entre níveis de exposição"),
    q("6.2", "Were outcome assessors aware of study participants' exposure history?", "Avaliadores sabiam a exposição"),
    q("6.3", "If Y/PY/NI to 6.2: Could assessment of the outcome have been influenced by knowledge of participants' exposure history?",
      "Avaliação influenciada por saber a exposição", NASYWY),
]
_E_D7 = [
    q("7.1", "Was the result reported in accordance with an available, pre-determined analysis plan?",
      "Resultado segue plano de análise prévio"),
    q("7.2", "If N/PN/NI to 7.1: Is the reported effect estimate likely to be selected, based on desirability of the magnitude (or statistical significance) of the estimated effect of exposure on outcome, from multiple exposure measurements within the exposure domain?",
      "Escolhido entre várias medidas da exposição", NAYN),
    q("7.3", "Is the reported effect estimate likely to be selected, based on desirability of the magnitude (or statistical significance) of the estimated effect of exposure on outcome, from multiple outcome measurements within the outcome domain?",
      "Escolhido entre várias medidas do desfecho", NAYN),
    q("7.4", "Is the reported effect estimate likely to be selected, based on desirability of the magnitude (or statistical significance) of the estimated effect of exposure on outcome, from multiple analyses of the exposure-outcome relationship?",
      "Escolhido entre várias análises", NAYN),
    q("7.5", "Is the reported effect estimate likely to be selected, based on the basis of desirability of the results (e.g. statistical significance), from different subgroups?",
      "Escolhido entre vários subgrupos", NAYN),
]

_E_NOMES = {
    "D1": ("Confusão", "Bias due to confounding"),
    "D2": ("Mensuração da exposição", "Bias arising from measurement of the exposure"),
    "D3": ("Seleção dos participantes", "Bias in selection of participants into the study (or into the analysis)"),
    "D4": ("Intervenções pós-exposição", "Bias due to post-exposure interventions"),
    "D5": ("Dados faltantes", "Bias due to missing data"),
    "D6": ("Mensuração do desfecho", "Bias arising from measurement of the outcome"),
    "D7": ("Seleção do resultado relatado", "Bias in selection of the reported result"),
}


def robins_e_dominios(v1, v2):
    """Domínios do ROBINS-E para a variante (a/b) do D1 e (a/b/c) do D2."""
    per = {"D1": _E_D1A if v1 == "a" else _E_D1B, "D2": _E_D2[v2], "D3": _E_D3, "D4": _E_D4,
           "D5": _E_D5, "D6": _E_D6, "D7": _E_D7}
    return [dom(k, _E_NOMES[k][0], per[k], _E_NOMES[k][1]) for k in ("D1", "D2", "D3", "D4", "D5", "D6", "D7")]


ROBINS_E = {
    "nome": "ROBINS-E",
    "titulo": "Risk Of Bias In Non-randomized Studies - of Exposure",
    "versao": "24 de março de 2024",
    "niveis": ("LE", "L", "SC", "H", "VH"),
    "licenca": "CC BY-NC-ND 4.0",
    "url": "https://www.riskofbias.info/welcome/robins-e-tool",
    "citacao": "Higgins JPT et al. A tool to assess risk of bias in non-randomized follow-up studies of exposure effects (ROBINS-E). Environ Int 2024;186:108602. doi:10.1016/j.envint.2024.108602",
    "triagem": _E_TRIAGEM,
}

# QUADAS-3 (paráfrases: o documento não declara licença) -------------------
_YNNA = ("NA",) + YN  # NA só nas perguntas condicionais "se houve limiar"
QUADAS3 = {
    "nome": "QUADAS-3",
    "titulo": "Quality Assessment of Diagnostic Accuracy Studies, version 3",
    "versao": "v1.2",
    "niveis": ("L", "H", "II"),
    "licenca": "O documento oficial não declara licença; perguntas parafraseadas.",
    "url": "https://www.bristol.ac.uk/population-health-sciences/projects/quadas/quadas-3/",
    "citacao": "Whiting PF et al. QUADAS-3: a revised tool for the quality assessment of diagnostic accuracy studies. Ann Intern Med 2026;179(4):548-555. doi:10.7326/ANNALS-25-02104",
    "dominios": [
        dom("D1", "Participantes", [
            q("1.1", "Single-gate design?", "Desenho de porta única"),
            q("1.2", "Prospective enrolment?", "Inclusão prospectiva"),
            q("1.3", "Consecutive or random sample?", "Amostra consecutiva ou aleatória"),
            q("1.4", "Representative of the intended-use population?", "Representa a população de uso pretendido"),
        ], "Participants"),
        dom("D2", "Teste índice", [
            q("2.1", "Index test done and read per recommended instructions?", "Teste feito e lido conforme as instruções"),
            q("2.2", "Index test read blind to the reference standard?", "Leitura sem saber o padrão de referência"),
            q("2.3", "Index test read with the information available in practice?", "Leitura com a informação da prática"),
            q("2.4", "If a threshold was used, was it standard or pre-specified?", "Limiar padrão ou pré-especificado", _YNNA),
        ], "Index test"),
        dom("D3", "Condição-alvo", [
            q("3.1", "Reference standard adequately classifies the target condition?", "Padrão de referência classifica bem"),
            q("3.2", "Target condition assessed in all participants?", "Condição avaliada em todos"),
            q("3.3", "Target condition assessed the same way in all?", "Avaliada do mesmo modo em todos"),
            q("3.4", "Reference standard avoided incorporating the index test?", "Padrão não incorpora o teste índice"),
            q("3.5", "Reference standard done and read per recommended instructions?", "Padrão feito e lido conforme as instruções"),
            q("3.6", "Reference standard read blind to the index test?", "Padrão lido sem saber o teste índice"),
            q("3.7", "If a reference standard threshold was used, was it standard or pre-specified?", "Limiar do padrão pré-especificado", _YNNA),
            q("3.8", "Appropriate interval between index test and reference standard?", "Intervalo adequado entre os testes"),
        ], "Target condition"),
        dom("D4", "Análise", [
            q("4.1", "All participants included in the analysis?", "Todos incluídos na análise"),
            q("4.2", "Missing data handled appropriately?", "Dados faltantes bem tratados"),
            q("4.3", "Unit of analysis matches the ideal accuracy trial?", "Unidade de análise adequada"),
            q("4.4", "Sensitivity and specificity calculated appropriately?", "Sensibilidade e especificidade bem calculadas"),
        ], "Analysis"),
    ],
    "aplicabilidade": ("D1", "D2", "D3"),
}

# ROBIS (paráfrases: o documento não declara licença) ------------------------
ROBIS = {
    "nome": "ROBIS",
    "titulo": "Risk Of Bias In Systematic reviews",
    "versao": "1.2",
    "niveis": ("L", "H", "U"),
    "licenca": "O documento oficial não declara licença; perguntas parafraseadas.",
    "url": "https://www.bristol.ac.uk/population-health-sciences/projects/robis/",
    "citacao": "Whiting P et al. ROBIS: a new tool to assess risk of bias in systematic reviews was developed. J Clin Epidemiol 2016;69:225-34. doi:10.1016/j.jclinepi.2015.06.005",
    "dominios": [
        dom("D1", "Critérios de elegibilidade", [
            q("1.1", "Pre-defined objectives and eligibility criteria followed?", "Objetivos e critérios definidos antes"),
            q("1.2", "Eligibility criteria appropriate for the question?", "Critérios adequados à pergunta"),
            q("1.3", "Eligibility criteria unambiguous?", "Critérios sem ambiguidade"),
            q("1.4", "Restrictions by study characteristics appropriate?", "Restrições por características dos estudos"),
            q("1.5", "Restrictions by information source appropriate?", "Restrições por fonte de informação"),
        ], "Study eligibility criteria"),
        dom("D2", "Identificação e seleção dos estudos", [
            q("2.1", "Appropriate range of databases and sources searched?", "Bases e fontes suficientes"),
            q("2.2", "Methods beyond database searching used?", "Buscas além das bases"),
            q("2.3", "Search terms and structure likely to retrieve all eligible studies?", "Estratégia de busca sensível"),
            q("2.4", "Date, format or language restrictions appropriate?", "Restrições de data, formato ou idioma"),
            q("2.5", "Efforts to minimise error in study selection?", "Cuidado contra erro na seleção"),
        ], "Identification and selection of studies"),
        dom("D3", "Coleta de dados e avaliação dos estudos", [
            q("3.1", "Efforts to minimise error in data collection?", "Cuidado contra erro na extração"),
            q("3.2", "Enough study characteristics to interpret results?", "Características suficientes dos estudos"),
            q("3.3", "All relevant study results collected?", "Todos os resultados relevantes coletados"),
            q("3.4", "Risk of bias formally assessed with appropriate criteria?", "Risco de viés avaliado com critério adequado"),
            q("3.5", "Efforts to minimise error in risk-of-bias assessment?", "Cuidado contra erro na avaliação de viés"),
        ], "Data collection and study appraisal"),
        dom("D4", "Síntese e achados", [
            q("4.1", "Synthesis included all studies it should?", "Síntese incluiu todos os estudos devidos"),
            q("4.2", "All pre-defined analyses reported or departures explained?", "Análises previstas relatadas"),
            q("4.3", "Synthesis appropriate given similarity of questions, designs and outcomes?", "Síntese adequada à semelhança dos estudos"),
            q("4.4", "Heterogeneity minimal or addressed?", "Heterogeneidade pequena ou tratada"),
            q("4.5", "Findings robust (e.g. funnel plot, sensitivity analyses)?", "Achados robustos"),
            q("4.6", "Biases in primary studies minimal or addressed?", "Vieses dos estudos primários tratados"),
        ], "Synthesis and findings"),
    ],
    "fase3": [
        q("A", "Interpretation addressed all concerns from domains 1 to 4?", "Interpretação considera as preocupações"),
        q("B", "Relevance of included studies to the question appropriately considered?", "Relevância dos estudos considerada"),
        q("C", "Reviewers avoided emphasising results based on statistical significance?", "Sem ênfase só na significância"),
    ],
}

FERRAMENTAS = {"rob2": ROB2, "robins-i-v2": ROBINS_I, "robins-e": ROBINS_E, "quadas-3": QUADAS3, "robis": ROBIS}


def dominios_de(ferramenta, variante=None, efeito="atribuicao", d1=None, d2=None):
    """Lista de domínios a avaliar conforme a ferramenta e as variantes."""
    if ferramenta == "rob2":
        return ROB2["variantes"][variante or "paralelo"]["dominios"][efeito]
    if ferramenta == "robins-i-v2":
        return ROBINS_I["dominios"][d1 or "A"]
    if ferramenta == "robins-e":
        return robins_e_dominios(d1 or "a", d2 or "a")
    if ferramenta == "quadas-3":
        return QUADAS3["dominios"]
    if ferramenta == "robis":
        return ROBIS["dominios"]
    raise ValueError(f"ferramenta desconhecida: {ferramenta}")
