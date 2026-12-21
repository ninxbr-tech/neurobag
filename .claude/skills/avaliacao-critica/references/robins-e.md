# ROBINS-E: estudos observacionais de exposição (coorte)

- **Versão em uso:** 24/03/2024.
  - O documento oficial diz que a ferramenta "is designed for cohort studies".
  - **Caso-controle não é coberto**; ver `desenhos.md`.
- **Licença:** CC BY-NC-ND 4.0. Perguntas oficiais sem alteração em `scripts/ferramentas.py`; rótulos em português da NeuroBag.
- **Citação:** Higgins JPT et al. A tool to assess risk of bias in non-randomized follow-up studies of exposure effects (ROBINS-E). Environ Int 2024;186:108602. doi:10.1016/j.envint.2024.108602 (PMID 38555664).
- **Site:** https://www.riskofbias.info/welcome/robins-e-tool
- **Perguntas:** `python3 scripts/perguntas.py coorte_exposicao --d1 a|b --d2 a|b|c`. Para escolher as variantes, ver `desenhos.md` (perguntas C5 a C8).
- **Níveis:**
  - L: baixo;
  - LE: baixo, exceto por confusão não controlada;
  - SC: algumas preocupações;
  - H: alto;
  - VH: muito alto.
- **Avaliação material:** o documento pede que se avalie o risco de viés **material**, isto é, viés capaz de mudar a direção do efeito ou a conclusão. Não é qualquer viés.

## Antes das perguntas

- **`avaliacao.alvo`:** descreva a exposição de interesse, a métrica (por exemplo, exposição acumulada), a janela e o desfecho.
- **`avaliacao.confundidores`:** liste os confundidores importantes antes de ler os resultados.
- **Em cada domínio, registre:**
  - `direcao`: a direção provável do viés;
  - `ameaca_conclusoes`: se o viés ameaça as conclusões (Sim, Não ou Não sei). É obrigatório no ROBINS-E.

## Triagem (parte B)

Se B2, B3 ou B4 for Y/PY, o resultado é **Muito alto** e os domínios não são avaliados.
- **B1:** houve tentativa de controlar a confusão?
- **B2:** só se B1 for N/PN. A confusão é tão provável que o resultado não ajustado deve ser descartado?
- **B3:** o método de medir a exposição é inadequado?
- **B4:** o método de medir o desfecho é inadequado?

## Domínios

1. **Confusão:** como no ROBINS-I, com as variantes (a) e (b).
2. **Mensuração da exposição:**
   - 2.1: a medida caracteriza bem a métrica de interesse?
   - 2.2: houve erro de medida (SY/WY)?
   - 2.3: o erro foi diferencial?
   - 2.4: o erro não diferencial enviesa o efeito?
3. **Seleção dos participantes:**
   - o seguimento começou no início da janela de exposição (3.1)?
   - o efeito é constante no tempo (3.2)?
   - a seleção usou características posteriores à exposição, ligadas à exposição e ao desfecho (3.3 a 3.5)?
   - houve correção ou análise de sensibilidade (3.6 e 3.7)?
4. **Intervenções pós-exposição:** houve intervenções influenciadas pela exposição (4.1)? A análise corrigiu (4.2)?
5. **Dados faltantes:**
   - dados completos (5.1 a 5.3)?
   - casos completos (5.4 a 5.6), imputação (5.7 e 5.8) ou outro método (5.9)?
   - há evidência de ausência de viés (5.10)?
6. **Mensuração do desfecho:** diferenças entre grupos, avaliador ciente da exposição e influência possível.
7. **Seleção do resultado relatado:** plano prévio (7.1) e seleção entre medidas de exposição, desfecho, análises ou subgrupos (7.2 a 7.5).

## Algoritmos (em `scripts/algoritmos.py`)

- **D1 (a):** como o D1-A do ROBINS-I, com M → SC, S → H e C → VH.
  - 1.1 SN/NI → H.
  - LE só se 1.1 for Y/PY, 1.3 N/PN/NI, 1.2 Y/PY e 1.4 N/PN.
- **D1 (b):** como o D1-B do ROBINS-I, com a mesma troca de níveis. 1.1 Y/PY com 1.2 SN/NI → H.
- **D2:**
  - **Caixa E** (erro de medida):
    - 2.3 SY → H;
    - 2.3 N/PN → 2.4: N/PN → L; WY/NI → SC; SY → H;
    - 2.3 WY/NI → 2.4: SY → H; senão SC.
  - **Fluxo principal:**
    - 2.1 Y/PY → 2.2:
      - N/PN → L;
      - WY/NI → E;
      - SY → E piorado um nível.
    - 2.1 WN/NI → 2.2:
      - N/PN → SC;
      - WY/NI → E piorado (L→SC; SC ou H→H);
      - SY → E: L→H; SC ou H→VH.
    - 2.1 SN → 2.2:
      - N/PN → H;
      - WY/NI → E: L→H; SC ou H→VH;
      - SY → VH.
- **D3:**
  - Parte A:
    - 3.1 Y/PY → L;
    - 3.1 NI → SC;
    - 3.1 N/PN → 3.2: N/PN → H; senão SC.
  - Parte B:
    - 3.3 N/PN → L; NI → SC;
    - Y/PY → 3.4: N/PN → L; NI → SC;
    - 3.4 Y/PY → 3.5: Y/PY → H; senão SC.
  - Combinação:
    - as duas partes L → L;
    - SC sem H → SC;
    - alguma H → 3.6:
      - Y/PY → SC;
      - senão 3.7: Y/PY → SC; WN → H; SN → VH.
- **D4:**
  - 4.1 N/PN → L;
  - 4.1 NI → SC;
  - 4.1 Y/PY → 4.2: Y/PY → SC; senão H.
- **D5:**
  - 5.1 a 5.3 todas Y/PY → L.
  - Senão, 5.4:
    - Y/PY/NI → 5.5:
      - N/PN → 5.6: SY → L; WY/NI → SC; N/PN → H;
      - WY/NI → 5.10: Y/PY → SC; senão H;
      - SY → 5.10: Y/PY → SC; senão VH.
    - N/PN → 5.7:
      - Y/PY → 5.8;
      - N/PN → 5.9.
  - 5.8 e 5.9:
    - Y/PY → SC (a figura oficial não leva a L);
    - WN/NI → 5.10: Y/PY → SC; senão H;
    - SN → 5.10: Y/PY → SC; senão VH.
- **D6:**
  - 6.1 Y/PY → H.
  - 6.1 N/PN → 6.2:
    - N/PN → L;
    - senão 6.3: N/PN → L; WY/NI → SC; SY → H.
  - 6.1 NI → 6.2:
    - N/PN → SC;
    - senão 6.3: SY → H; senão SC.
- **D7:**
  - 7.1 Y/PY → L.
  - Senão, olhar 7.2 a 7.5:
    - todas N/PN → L;
    - algum NI e nenhum Y/PY → SC;
    - uma ou duas Y/PY → H;
    - mais de duas → VH.
- **Geral:**
  - D1 LE e os demais L → LE;
  - senão, o pior domínio. O avaliador pode piorar, nunca melhorar.
- **"Ameaça as conclusões":**
  - Sim, se algum domínio for Sim;
  - Não sei, se algum for Não sei e nenhum for Sim;
  - senão, Não.
